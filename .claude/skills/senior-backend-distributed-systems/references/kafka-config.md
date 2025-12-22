# Kafka Configuration Reference

## Topic Configuration

### Naming Convention
```
{entity}.{action}.v{version}
```

Examples:
- `project.created.v1`
- `task.updated.v1`
- `alignment.project.updated.v1`
- `dead-letter.project.created.v1`

### Topic Settings

```bash
# Create topic with settings
kafka-topics.sh --create \
  --topic project.created.v1 \
  --partitions 12 \
  --replication-factor 3 \
  --config retention.ms=604800000 \       # 7 days
  --config cleanup.policy=delete \
  --config min.insync.replicas=2
```

**Partition count guidance:**
- Start with `expected_consumer_instances * 2`
- Hot topics (task updates): 12-24 partitions
- Low-volume topics: 3-6 partitions

## Producer Configuration (Go)

### Idempotent Producer

```go
import "github.com/IBM/sarama"

func NewIdempotentProducer(brokers []string) (sarama.SyncProducer, error) {
    config := sarama.NewConfig()
    
    // Idempotency settings (REQUIRED for exactly-once semantics)
    config.Producer.Idempotent = true
    config.Producer.RequiredAcks = sarama.WaitForAll
    config.Net.MaxOpenRequests = 1  // Required for idempotency
    
    // Reliability
    config.Producer.Retry.Max = 5
    config.Producer.Retry.Backoff = 100 * time.Millisecond
    
    // Performance
    config.Producer.Compression = sarama.CompressionSnappy
    config.Producer.Flush.Frequency = 10 * time.Millisecond
    config.Producer.Flush.Messages = 100
    
    // Return success/error
    config.Producer.Return.Successes = true
    config.Producer.Return.Errors = true
    
    return sarama.NewSyncProducer(brokers, config)
}
```

### Async Producer (High Throughput)

```go
func NewAsyncProducer(brokers []string) (sarama.AsyncProducer, error) {
    config := sarama.NewConfig()
    
    config.Producer.RequiredAcks = sarama.WaitForLocal // Faster, less durable
    config.Producer.Compression = sarama.CompressionLZ4
    config.Producer.Flush.Frequency = 5 * time.Millisecond
    config.Producer.Flush.Messages = 500
    config.Producer.Flush.MaxMessages = 1000
    
    // Channel buffer sizes
    config.ChannelBufferSize = 1024
    
    return sarama.NewAsyncProducer(brokers, config)
}

// Usage with error handling
func (p *Publisher) publishAsync(producer sarama.AsyncProducer) {
    go func() {
        for err := range producer.Errors() {
            log.Printf("publish error: %v", err)
            // Handle: retry, DLQ, alert
        }
    }()
    
    go func() {
        for success := range producer.Successes() {
            log.Printf("published: topic=%s partition=%d offset=%d",
                success.Topic, success.Partition, success.Offset)
        }
    }()
}
```

## Consumer Configuration (Go)

### Consumer Group

```go
func NewConsumerGroup(brokers []string, groupID string) (sarama.ConsumerGroup, error) {
    config := sarama.NewConfig()
    
    // Consumer group settings
    config.Consumer.Group.Rebalance.Strategy = sarama.NewBalanceStrategyRoundRobin()
    config.Consumer.Group.Session.Timeout = 30 * time.Second
    config.Consumer.Group.Heartbeat.Interval = 10 * time.Second
    
    // Offset management
    config.Consumer.Offsets.Initial = sarama.OffsetOldest // Start from beginning
    config.Consumer.Offsets.AutoCommit.Enable = false     // Manual commit for safety
    
    // Fetch settings
    config.Consumer.Fetch.Min = 1
    config.Consumer.Fetch.Default = 1024 * 1024  // 1MB
    config.Consumer.MaxWaitTime = 500 * time.Millisecond
    
    // Processing
    config.Consumer.MaxProcessingTime = 30 * time.Second
    
    return sarama.NewConsumerGroup(brokers, groupID, config)
}
```

### Consumer Handler

```go
type ConsumerHandler struct {
    repo      Repository
    processor EventProcessor
}

func (h *ConsumerHandler) Setup(sarama.ConsumerGroupSession) error   { return nil }
func (h *ConsumerHandler) Cleanup(sarama.ConsumerGroupSession) error { return nil }

func (h *ConsumerHandler) ConsumeClaim(
    session sarama.ConsumerGroupSession,
    claim sarama.ConsumerGroupClaim,
) error {
    for msg := range claim.Messages() {
        ctx := context.Background()
        
        // Parse event
        var event Event
        if err := json.Unmarshal(msg.Value, &event); err != nil {
            log.Printf("unmarshal error: %v", err)
            session.MarkMessage(msg, "") // Skip malformed
            continue
        }
        
        // Idempotency check
        if h.repo.EventProcessed(ctx, event.EventID) {
            session.MarkMessage(msg, "")
            continue
        }
        
        // Process with retries
        if err := h.processWithRetry(ctx, event); err != nil {
            // Push to DLQ after max retries
            h.pushToDLQ(ctx, msg, err)
        }
        
        // Commit offset
        session.MarkMessage(msg, "")
    }
    return nil
}

func (h *ConsumerHandler) processWithRetry(ctx context.Context, event Event) error {
    backoff := []time.Duration{
        100 * time.Millisecond,
        500 * time.Millisecond,
        1 * time.Second,
        2 * time.Second,
        5 * time.Second,
    }
    
    var lastErr error
    for attempt, delay := range backoff {
        if err := h.processor.Process(ctx, event); err != nil {
            lastErr = err
            log.Printf("attempt %d failed: %v", attempt+1, err)
            time.Sleep(delay)
            continue
        }
        return nil
    }
    return lastErr
}
```

## Partitioning Strategies

### Per-Entity Ordering

```go
// Ensure all events for same entity go to same partition
msg := &sarama.ProducerMessage{
    Topic: "project.updated.v1",
    Key:   sarama.StringEncoder(projectID), // Partition key
    Value: sarama.ByteEncoder(payload),
}
```

### User-Level Ordering

```go
// For cross-entity events that need user-level ordering
msg := &sarama.ProducerMessage{
    Topic: "recommendation.generated.v1",
    Key:   sarama.StringEncoder(userID),
    Value: sarama.ByteEncoder(payload),
}
```

### Hot Entity Sharding

```go
// For extremely hot entities, add shard suffix
func shardKey(entityID string, shards int) string {
    hash := fnv.New32a()
    hash.Write([]byte(entityID))
    shard := hash.Sum32() % uint32(shards)
    return fmt.Sprintf("%s:%d", entityID, shard)
}
```

## Schema Registry Integration

```go
import "github.com/riferrei/srclient"

func NewSchemaRegistryClient(url string) *srclient.SchemaRegistryClient {
    return srclient.CreateSchemaRegistryClient(url)
}

// Register schema
func RegisterSchema(client *srclient.SchemaRegistryClient, topic string, schema string) error {
    subject := topic + "-value"
    _, err := client.CreateSchema(subject, schema, srclient.Json)
    return err
}

// Validate before producing
func ValidateAndProduce(client *srclient.SchemaRegistryClient, producer sarama.SyncProducer, topic string, payload []byte) error {
    subject := topic + "-value"
    schema, err := client.GetLatestSchema(subject)
    if err != nil {
        return err
    }
    
    // Validate payload against schema
    if err := validateJSON(schema.Schema(), payload); err != nil {
        return fmt.Errorf("schema validation failed: %w", err)
    }
    
    msg := &sarama.ProducerMessage{
        Topic: topic,
        Value: sarama.ByteEncoder(payload),
    }
    _, _, err = producer.SendMessage(msg)
    return err
}
```

## Monitoring Metrics

```go
// Prometheus metrics
var (
    messagesProduced = prometheus.NewCounterVec(
        prometheus.CounterOpts{
            Name: "kafka_messages_produced_total",
            Help: "Total messages produced",
        },
        []string{"topic"},
    )
    
    messagesConsumed = prometheus.NewCounterVec(
        prometheus.CounterOpts{
            Name: "kafka_messages_consumed_total",
            Help: "Total messages consumed",
        },
        []string{"topic", "consumer_group"},
    )
    
    consumerLag = prometheus.NewGaugeVec(
        prometheus.GaugeOpts{
            Name: "kafka_consumer_lag",
            Help: "Consumer lag by partition",
        },
        []string{"topic", "partition", "consumer_group"},
    )
    
    processingLatency = prometheus.NewHistogramVec(
        prometheus.HistogramOpts{
            Name:    "kafka_processing_latency_seconds",
            Help:    "Event processing latency",
            Buckets: []float64{.001, .005, .01, .025, .05, .1, .25, .5, 1, 2.5, 5},
        },
        []string{"topic"},
    )
)
```

## NATS Configuration (Alternative)

For lighter messaging needs:

```go
import "github.com/nats-io/nats.go"

func NewNATSConnection(url string) (*nats.Conn, error) {
    opts := []nats.Option{
        nats.MaxReconnects(10),
        nats.ReconnectWait(time.Second),
        nats.DisconnectErrHandler(func(nc *nats.Conn, err error) {
            log.Printf("NATS disconnected: %v", err)
        }),
        nats.ReconnectHandler(func(nc *nats.Conn) {
            log.Printf("NATS reconnected to %s", nc.ConnectedUrl())
        }),
    }
    return nats.Connect(url, opts...)
}

// JetStream for persistence
func NewJetStreamContext(nc *nats.Conn) (nats.JetStreamContext, error) {
    js, err := nc.JetStream(
        nats.PublishAsyncMaxPending(256),
    )
    if err != nil {
        return nil, err
    }
    
    // Create stream
    _, err = js.AddStream(&nats.StreamConfig{
        Name:       "EVENTS",
        Subjects:   []string{"events.>"},
        Retention:  nats.LimitsPolicy,
        MaxAge:     7 * 24 * time.Hour,
        Storage:    nats.FileStorage,
        Replicas:   3,
    })
    return js, err
}
```
