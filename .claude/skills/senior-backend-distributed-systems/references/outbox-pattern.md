# Transactional Outbox Pattern

## Overview

The Outbox Pattern ensures atomic database writes and event publishing by writing events to a local outbox table within the same transaction as the business data, then publishing asynchronously.

```
┌─────────────────────────────────────────────────────┐
│                   Transaction                        │
│  ┌──────────────┐    ┌──────────────┐              │
│  │ Business     │    │ Outbox       │              │
│  │ Table Write  │ +  │ Table Write  │              │
│  └──────────────┘    └──────────────┘              │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│              Outbox Publisher (async)                │
│  1. Poll outbox table                               │
│  2. Publish to Kafka                                │
│  3. Mark as published                               │
└─────────────────────────────────────────────────────┘
```

## Database Schema

```sql
-- PostgreSQL
CREATE TABLE outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_type VARCHAR(255) NOT NULL,
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    event_version VARCHAR(10) NOT NULL DEFAULT 'v1',
    payload JSONB NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    retry_count INT NOT NULL DEFAULT 0,
    last_error TEXT,
    partition_key VARCHAR(255) -- For Kafka partitioning
);

-- Index for polling unpublished events (ORDER BY created_at for FIFO)
CREATE INDEX idx_outbox_unpublished 
ON outbox(created_at) 
WHERE published_at IS NULL;

-- Index for cleanup of old published events
CREATE INDEX idx_outbox_published 
ON outbox(published_at) 
WHERE published_at IS NOT NULL;

-- Partition key index for ordering
CREATE INDEX idx_outbox_partition 
ON outbox(partition_key, created_at) 
WHERE published_at IS NULL;
```

## Go Implementation

### Repository Layer

```go
// outbox/repository.go
package outbox

import (
    "context"
    "database/sql"
    "encoding/json"
    "time"
)

type Event struct {
    ID            string          `db:"id"`
    AggregateType string          `db:"aggregate_type"`
    AggregateID   string          `db:"aggregate_id"`
    EventType     string          `db:"event_type"`
    EventVersion  string          `db:"event_version"`
    Payload       json.RawMessage `db:"payload"`
    Metadata      json.RawMessage `db:"metadata"`
    CreatedAt     time.Time       `db:"created_at"`
    PartitionKey  string          `db:"partition_key"`
}

type Repository struct {
    db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
    return &Repository{db: db}
}

// InsertWithTx inserts an outbox event within an existing transaction
func (r *Repository) InsertWithTx(ctx context.Context, tx *sql.Tx, event Event) error {
    query := `
        INSERT INTO outbox (aggregate_type, aggregate_id, event_type, event_version, payload, metadata, partition_key)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
    `
    _, err := tx.ExecContext(ctx, query,
        event.AggregateType,
        event.AggregateID,
        event.EventType,
        event.EventVersion,
        event.Payload,
        event.Metadata,
        event.PartitionKey,
    )
    return err
}

// FetchUnpublished retrieves unpublished events for processing
func (r *Repository) FetchUnpublished(ctx context.Context, limit int) ([]Event, error) {
    query := `
        SELECT id, aggregate_type, aggregate_id, event_type, event_version, 
               payload, metadata, created_at, partition_key
        FROM outbox
        WHERE published_at IS NULL AND retry_count < 5
        ORDER BY created_at ASC
        LIMIT $1
        FOR UPDATE SKIP LOCKED
    `
    rows, err := r.db.QueryContext(ctx, query, limit)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var events []Event
    for rows.Next() {
        var e Event
        if err := rows.Scan(&e.ID, &e.AggregateType, &e.AggregateID, 
            &e.EventType, &e.EventVersion, &e.Payload, &e.Metadata, 
            &e.CreatedAt, &e.PartitionKey); err != nil {
            return nil, err
        }
        events = append(events, e)
    }
    return events, rows.Err()
}

// MarkPublished marks an event as successfully published
func (r *Repository) MarkPublished(ctx context.Context, id string) error {
    query := `UPDATE outbox SET published_at = NOW() WHERE id = $1`
    _, err := r.db.ExecContext(ctx, query, id)
    return err
}

// MarkFailed increments retry count and stores error
func (r *Repository) MarkFailed(ctx context.Context, id string, lastErr error) error {
    query := `
        UPDATE outbox 
        SET retry_count = retry_count + 1, last_error = $2 
        WHERE id = $1
    `
    _, err := r.db.ExecContext(ctx, query, id, lastErr.Error())
    return err
}

// Cleanup removes old published events
func (r *Repository) Cleanup(ctx context.Context, olderThan time.Duration) (int64, error) {
    query := `DELETE FROM outbox WHERE published_at < $1`
    result, err := r.db.ExecContext(ctx, query, time.Now().Add(-olderThan))
    if err != nil {
        return 0, err
    }
    return result.RowsAffected()
}
```

### Publisher

```go
// outbox/publisher.go
package outbox

import (
    "context"
    "encoding/json"
    "time"

    "github.com/IBM/sarama"
)

type KafkaEvent struct {
    EventID         string          `json:"event_id"`
    EventType       string          `json:"event_type"`
    EventVersion    string          `json:"event_version"`
    OriginService   string          `json:"origin_service"`
    OriginTimestamp string          `json:"origin_timestamp"`
    CorrelationID   *string         `json:"correlation_id,omitempty"`
    CausationID     *string         `json:"causation_id,omitempty"`
    Payload         json.RawMessage `json:"payload"`
}

type Publisher struct {
    repo          *Repository
    producer      sarama.SyncProducer
    serviceName   string
    pollInterval  time.Duration
    batchSize     int
}

func NewPublisher(repo *Repository, producer sarama.SyncProducer, serviceName string) *Publisher {
    return &Publisher{
        repo:         repo,
        producer:     producer,
        serviceName:  serviceName,
        pollInterval: 100 * time.Millisecond,
        batchSize:    100,
    }
}

// Start begins the polling loop
func (p *Publisher) Start(ctx context.Context) error {
    ticker := time.NewTicker(p.pollInterval)
    defer ticker.Stop()

    for {
        select {
        case <-ctx.Done():
            return ctx.Err()
        case <-ticker.C:
            if err := p.processBatch(ctx); err != nil {
                // Log error but continue
                log.Printf("outbox publisher error: %v", err)
            }
        }
    }
}

func (p *Publisher) processBatch(ctx context.Context) error {
    events, err := p.repo.FetchUnpublished(ctx, p.batchSize)
    if err != nil {
        return err
    }

    for _, event := range events {
        if err := p.publishEvent(ctx, event); err != nil {
            p.repo.MarkFailed(ctx, event.ID, err)
            continue
        }
        p.repo.MarkPublished(ctx, event.ID)
    }
    return nil
}

func (p *Publisher) publishEvent(ctx context.Context, event Event) error {
    kafkaEvent := KafkaEvent{
        EventID:         event.ID,
        EventType:       event.EventType,
        EventVersion:    event.EventVersion,
        OriginService:   p.serviceName,
        OriginTimestamp: event.CreatedAt.Format(time.RFC3339),
        Payload:         event.Payload,
    }

    // Extract correlation/causation from metadata
    var meta map[string]string
    if err := json.Unmarshal(event.Metadata, &meta); err == nil {
        if cid, ok := meta["correlation_id"]; ok {
            kafkaEvent.CorrelationID = &cid
        }
        if cid, ok := meta["causation_id"]; ok {
            kafkaEvent.CausationID = &cid
        }
    }

    data, err := json.Marshal(kafkaEvent)
    if err != nil {
        return err
    }

    topic := event.EventType + "." + event.EventVersion
    msg := &sarama.ProducerMessage{
        Topic: topic,
        Key:   sarama.StringEncoder(event.PartitionKey),
        Value: sarama.ByteEncoder(data),
    }

    _, _, err = p.producer.SendMessage(msg)
    return err
}
```

### Usage in Service Layer

```go
// project/service.go
func (s *ProjectService) CreateProject(ctx context.Context, dto CreateProjectDTO) (*Project, error) {
    tx, err := s.db.BeginTx(ctx, nil)
    if err != nil {
        return nil, err
    }
    defer tx.Rollback()

    // 1. Create project
    project := &Project{
        ID:     uuid.New().String(),
        UserID: dto.UserID,
        Title:  dto.Title,
    }
    if err := s.projectRepo.InsertWithTx(ctx, tx, project); err != nil {
        return nil, err
    }

    // 2. Create outbox event in SAME transaction
    payload, _ := json.Marshal(map[string]interface{}{
        "project_id": project.ID,
        "user_id":    project.UserID,
        "title":      project.Title,
    })
    
    outboxEvent := outbox.Event{
        AggregateType: "project",
        AggregateID:   project.ID,
        EventType:     "project.created",
        EventVersion:  "v1",
        Payload:       payload,
        PartitionKey:  project.ID, // Partition by project_id
        Metadata:      json.RawMessage(`{"correlation_id":"` + getCorrelationID(ctx) + `"}`),
    }
    if err := s.outboxRepo.InsertWithTx(ctx, tx, outboxEvent); err != nil {
        return nil, err
    }

    // 3. Commit both atomically
    if err := tx.Commit(); err != nil {
        return nil, err
    }

    return project, nil
}
```

## TypeScript Implementation

```typescript
// outbox/outbox.service.ts
@Injectable()
export class OutboxService {
  constructor(
    @InjectRepository(OutboxEvent)
    private outboxRepo: Repository<OutboxEvent>,
    private dataSource: DataSource,
  ) {}

  async executeWithOutbox<T>(
    operation: (queryRunner: QueryRunner) => Promise<T>,
    eventFactory: (result: T) => OutboxEventDTO,
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Execute business operation
      const result = await operation(queryRunner);

      // Create outbox event in same transaction
      const event = eventFactory(result);
      await queryRunner.manager.save(OutboxEvent, {
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        eventType: event.eventType,
        payload: event.payload,
        partitionKey: event.partitionKey,
      });

      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

// Usage
@Injectable()
export class ProjectService {
  async createProject(dto: CreateProjectDTO): Promise<Project> {
    return this.outboxService.executeWithOutbox(
      async (qr) => {
        const project = qr.manager.create(Project, dto);
        return qr.manager.save(project);
      },
      (project) => ({
        aggregateType: 'project',
        aggregateId: project.id,
        eventType: 'project.created.v1',
        payload: { project_id: project.id, title: project.title },
        partitionKey: project.id,
      }),
    );
  }
}
```

## Cleanup Job

```go
// Run daily to remove old published events
func (p *Publisher) StartCleanupJob(ctx context.Context) {
    ticker := time.NewTicker(24 * time.Hour)
    for {
        select {
        case <-ctx.Done():
            return
        case <-ticker.C:
            deleted, err := p.repo.Cleanup(ctx, 7*24*time.Hour) // 7 days
            if err != nil {
                log.Printf("cleanup error: %v", err)
            } else {
                log.Printf("cleaned up %d old outbox events", deleted)
            }
        }
    }
}
```

## Monitoring

Track these metrics:
- `outbox_events_pending` - Count of unpublished events
- `outbox_publish_latency` - Time from created_at to published_at
- `outbox_retry_count` - Events with retry_count > 0
- `outbox_dlq_count` - Events with retry_count >= 5
