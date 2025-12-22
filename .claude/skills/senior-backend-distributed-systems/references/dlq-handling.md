# Dead Letter Queue (DLQ) Handling

## Overview

DLQs capture events that failed processing after max retries. This enables investigation, fixing, and reprocessing without blocking the main event stream.

## DLQ Topic Naming

```
dead-letter.{original-topic}.v1
```

Examples:
- `dead-letter.project.created.v1`
- `dead-letter.task.updated.v1`

## DLQ Event Structure

```go
type DLQEvent struct {
    OriginalEvent   json.RawMessage `json:"original_event"`
    OriginalTopic   string          `json:"original_topic"`
    OriginalKey     string          `json:"original_key"`
    FailureReason   string          `json:"failure_reason"`
    FailureDetails  string          `json:"failure_details"`
    RetryCount      int             `json:"retry_count"`
    FirstFailedAt   time.Time       `json:"first_failed_at"`
    LastFailedAt    time.Time       `json:"last_failed_at"`
    ConsumerGroup   string          `json:"consumer_group"`
    ServiceName     string          `json:"service_name"`
}
```

## Go Implementation

### Push to DLQ

```go
type DLQProducer struct {
    producer    sarama.SyncProducer
    serviceName string
}

func (d *DLQProducer) Push(ctx context.Context, originalMsg *sarama.ConsumerMessage, err error, retryCount int) error {
    dlqEvent := DLQEvent{
        OriginalEvent:  originalMsg.Value,
        OriginalTopic:  originalMsg.Topic,
        OriginalKey:    string(originalMsg.Key),
        FailureReason:  categorizeError(err),
        FailureDetails: err.Error(),
        RetryCount:     retryCount,
        FirstFailedAt:  time.Now(), // Or track from headers
        LastFailedAt:   time.Now(),
        ServiceName:    d.serviceName,
    }

    payload, _ := json.Marshal(dlqEvent)
    
    dlqTopic := "dead-letter." + originalMsg.Topic
    msg := &sarama.ProducerMessage{
        Topic: dlqTopic,
        Key:   sarama.ByteEncoder(originalMsg.Key),
        Value: sarama.ByteEncoder(payload),
        Headers: []sarama.RecordHeader{
            {Key: []byte("original-topic"), Value: []byte(originalMsg.Topic)},
            {Key: []byte("original-partition"), Value: []byte(fmt.Sprintf("%d", originalMsg.Partition))},
            {Key: []byte("original-offset"), Value: []byte(fmt.Sprintf("%d", originalMsg.Offset))},
        },
    }

    _, _, err = d.producer.SendMessage(msg)
    return err
}

func categorizeError(err error) string {
    switch {
    case errors.Is(err, context.DeadlineExceeded):
        return "TIMEOUT"
    case errors.Is(err, sql.ErrNoRows):
        return "NOT_FOUND"
    case isValidationError(err):
        return "VALIDATION_ERROR"
    case isTransientError(err):
        return "TRANSIENT_ERROR"
    default:
        return "UNKNOWN_ERROR"
    }
}
```

### DLQ Consumer for Monitoring

```go
type DLQMonitor struct {
    alerter  Alerter
    metrics  *prometheus.CounterVec
}

func (m *DLQMonitor) ConsumeClaim(session sarama.ConsumerGroupSession, claim sarama.ConsumerGroupClaim) error {
    for msg := range claim.Messages() {
        var dlqEvent DLQEvent
        if err := json.Unmarshal(msg.Value, &dlqEvent); err != nil {
            continue
        }

        // Update metrics
        m.metrics.WithLabelValues(
            dlqEvent.OriginalTopic,
            dlqEvent.FailureReason,
            dlqEvent.ServiceName,
        ).Inc()

        // Alert on critical topics or high volume
        if m.shouldAlert(dlqEvent) {
            m.alerter.Send(Alert{
                Severity: "warning",
                Title:    fmt.Sprintf("DLQ Event: %s", dlqEvent.OriginalTopic),
                Details:  dlqEvent.FailureDetails,
            })
        }

        session.MarkMessage(msg, "")
    }
    return nil
}

func (m *DLQMonitor) shouldAlert(event DLQEvent) bool {
    criticalTopics := map[string]bool{
        "project.created.v1":   true,
        "alignment.project.v1": true,
    }
    return criticalTopics[event.OriginalTopic] || event.RetryCount > 10
}
```

## Reprocessing Tool

### CLI Tool

```go
// cmd/dlq-reprocess/main.go
package main

import (
    "flag"
    "log"
)

func main() {
    var (
        dlqTopic     = flag.String("dlq-topic", "", "DLQ topic to reprocess")
        targetTopic  = flag.String("target-topic", "", "Target topic (defaults to original)")
        fromOffset   = flag.Int64("from-offset", 0, "Start offset")
        toOffset     = flag.Int64("to-offset", -1, "End offset (-1 for latest)")
        dryRun       = flag.Bool("dry-run", true, "Print events without reprocessing")
        filterReason = flag.String("filter-reason", "", "Only reprocess specific failure reason")
    )
    flag.Parse()

    consumer := newConsumer(*dlqTopic)
    producer := newProducer()

    events := consumer.Fetch(*fromOffset, *toOffset)
    
    for _, event := range events {
        var dlqEvent DLQEvent
        json.Unmarshal(event.Value, &dlqEvent)

        // Apply filters
        if *filterReason != "" && dlqEvent.FailureReason != *filterReason {
            continue
        }

        target := *targetTopic
        if target == "" {
            target = dlqEvent.OriginalTopic
        }

        if *dryRun {
            log.Printf("Would reprocess: topic=%s key=%s reason=%s",
                target, dlqEvent.OriginalKey, dlqEvent.FailureReason)
            continue
        }

        // Republish original event
        msg := &sarama.ProducerMessage{
            Topic: target,
            Key:   sarama.StringEncoder(dlqEvent.OriginalKey),
            Value: sarama.ByteEncoder(dlqEvent.OriginalEvent),
            Headers: []sarama.RecordHeader{
                {Key: []byte("reprocessed"), Value: []byte("true")},
                {Key: []byte("original-dlq-offset"), Value: []byte(fmt.Sprintf("%d", event.Offset))},
            },
        }
        producer.SendMessage(msg)
        log.Printf("Reprocessed: topic=%s key=%s", target, dlqEvent.OriginalKey)
    }
}
```

### HTTP API for Reprocessing

```go
// dlq/handler.go
type DLQHandler struct {
    consumer *DLQConsumer
    producer sarama.SyncProducer
}

// GET /dlq/events?topic=project.created.v1&limit=100
func (h *DLQHandler) ListEvents(w http.ResponseWriter, r *http.Request) {
    topic := r.URL.Query().Get("topic")
    limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
    if limit == 0 {
        limit = 100
    }

    events, err := h.consumer.FetchRecent("dead-letter."+topic, limit)
    if err != nil {
        http.Error(w, err.Error(), 500)
        return
    }

    json.NewEncoder(w).Encode(events)
}

// POST /dlq/reprocess
// Body: {"dlq_topic": "dead-letter.project.created.v1", "offsets": [1, 2, 3]}
func (h *DLQHandler) Reprocess(w http.ResponseWriter, r *http.Request) {
    var req struct {
        DLQTopic string  `json:"dlq_topic"`
        Offsets  []int64 `json:"offsets"`
    }
    json.NewDecoder(r.Body).Decode(&req)

    results := make([]ReprocessResult, 0)
    for _, offset := range req.Offsets {
        event, err := h.consumer.FetchByOffset(req.DLQTopic, offset)
        if err != nil {
            results = append(results, ReprocessResult{Offset: offset, Error: err.Error()})
            continue
        }

        var dlqEvent DLQEvent
        json.Unmarshal(event.Value, &dlqEvent)

        msg := &sarama.ProducerMessage{
            Topic: dlqEvent.OriginalTopic,
            Key:   sarama.StringEncoder(dlqEvent.OriginalKey),
            Value: sarama.ByteEncoder(dlqEvent.OriginalEvent),
        }
        
        if _, _, err := h.producer.SendMessage(msg); err != nil {
            results = append(results, ReprocessResult{Offset: offset, Error: err.Error()})
        } else {
            results = append(results, ReprocessResult{Offset: offset, Success: true})
        }
    }

    json.NewEncoder(w).Encode(results)
}
```

## Database-Backed DLQ (Alternative)

For smaller scale or when Kafka DLQ topics are overkill:

```sql
CREATE TABLE dlq_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_topic VARCHAR(255) NOT NULL,
    original_key VARCHAR(255),
    original_payload JSONB NOT NULL,
    failure_reason VARCHAR(50) NOT NULL,
    failure_details TEXT,
    retry_count INT NOT NULL DEFAULT 0,
    first_failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reprocessed_at TIMESTAMPTZ,
    service_name VARCHAR(100) NOT NULL,
    consumer_group VARCHAR(100)
);

CREATE INDEX idx_dlq_pending ON dlq_events(original_topic, first_failed_at) 
WHERE reprocessed_at IS NULL;

CREATE INDEX idx_dlq_reason ON dlq_events(failure_reason);
```

```go
type DBDLQRepository struct {
    db *sql.DB
}

func (r *DBDLQRepository) Insert(ctx context.Context, event DLQEvent) error {
    query := `
        INSERT INTO dlq_events 
        (original_topic, original_key, original_payload, failure_reason, 
         failure_details, retry_count, service_name, consumer_group)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `
    _, err := r.db.ExecContext(ctx, query,
        event.OriginalTopic, event.OriginalKey, event.OriginalEvent,
        event.FailureReason, event.FailureDetails, event.RetryCount,
        event.ServiceName, event.ConsumerGroup,
    )
    return err
}

func (r *DBDLQRepository) FetchPending(ctx context.Context, topic string, limit int) ([]DLQEvent, error) {
    query := `
        SELECT id, original_topic, original_key, original_payload, failure_reason,
               failure_details, retry_count, first_failed_at, last_failed_at
        FROM dlq_events
        WHERE original_topic = $1 AND reprocessed_at IS NULL
        ORDER BY first_failed_at ASC
        LIMIT $2
    `
    // ... scan rows
}

func (r *DBDLQRepository) MarkReprocessed(ctx context.Context, id string) error {
    query := `UPDATE dlq_events SET reprocessed_at = NOW() WHERE id = $1`
    _, err := r.db.ExecContext(ctx, query, id)
    return err
}
```

## Monitoring & Alerting

```yaml
# Prometheus alerts
groups:
  - name: dlq
    rules:
      - alert: DLQHighVolume
        expr: increase(dlq_events_total[1h]) > 100
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High DLQ volume for {{ $labels.topic }}"

      - alert: DLQCriticalTopic
        expr: dlq_events_total{topic=~"project.*|alignment.*"} > 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "DLQ events for critical topic {{ $labels.topic }}"

      - alert: DLQStaleEvents
        expr: time() - dlq_oldest_event_timestamp > 86400
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "DLQ has unprocessed events older than 24h"
```

## Best Practices

1. **Always log before pushing to DLQ** - Include correlation_id for tracing
2. **Categorize failure reasons** - Enables filtered reprocessing
3. **Set retention policies** - Don't let DLQs grow unbounded
4. **Automate reprocessing for transient errors** - After a delay
5. **Alert on critical topic DLQs** - Some events can't be lost
6. **Include original headers** - Preserve context for debugging
7. **Test DLQ flow** - Part of integration test suite
