# TDD Patterns for Distributed Systems

## Core TDD Cycle

```
RED    → Write a failing test that defines desired behavior
GREEN  → Write minimal code to make the test pass
REFACTOR → Improve code while keeping tests green
```

## Go Testing Patterns

### Unit Test: JWT Validation

```go
// jwt_test.go - Write FIRST
func TestValidateToken_ValidToken_ReturnsUserID(t *testing.T) {
    // Arrange
    svc := NewJWTService(testSecretKey)
    token, _ := svc.Generate(UserClaims{UserID: "user-123"})
    
    // Act
    claims, err := svc.Validate(token)
    
    // Assert
    assert.NoError(t, err)
    assert.Equal(t, "user-123", claims.UserID)
}

func TestValidateToken_ExpiredToken_ReturnsError(t *testing.T) {
    svc := NewJWTService(testSecretKey)
    token := createExpiredToken(t, svc)
    
    _, err := svc.Validate(token)
    
    assert.ErrorIs(t, err, ErrTokenExpired)
}

func TestValidateToken_InvalidSignature_ReturnsError(t *testing.T) {
    svc := NewJWTService(testSecretKey)
    tamperedToken := "eyJ...tampered"
    
    _, err := svc.Validate(tamperedToken)
    
    assert.ErrorIs(t, err, ErrInvalidSignature)
}
```

### Integration Test: Outbox Publishing

```go
// outbox_integration_test.go
func TestOutboxPublisher_PublishesEventsInOrder(t *testing.T) {
    // Setup testcontainers
    ctx := context.Background()
    pgContainer := setupPostgres(t, ctx)
    kafkaContainer := setupKafka(t, ctx)
    defer pgContainer.Terminate(ctx)
    defer kafkaContainer.Terminate(ctx)
    
    db := connectDB(t, pgContainer)
    publisher := NewOutboxPublisher(db, kafkaContainer.Brokers())
    
    // Insert test events in outbox
    events := []OutboxEvent{
        {AggregateID: "proj-1", EventType: "project.created", Payload: `{"id":"proj-1"}`},
        {AggregateID: "proj-1", EventType: "project.updated", Payload: `{"id":"proj-1","title":"New"}`},
    }
    insertOutboxEvents(t, db, events)
    
    // Act
    err := publisher.ProcessBatch(ctx, 10)
    
    // Assert
    assert.NoError(t, err)
    
    // Verify Kafka messages
    messages := consumeMessages(t, kafkaContainer, "project.created.v1", 2)
    assert.Len(t, messages, 2)
    assert.Equal(t, "project.created", messages[0].EventType)
    assert.Equal(t, "project.updated", messages[1].EventType)
    
    // Verify outbox marked as published
    unpublished := countUnpublishedOutbox(t, db)
    assert.Equal(t, 0, unpublished)
}
```

### Consumer Idempotency Test

```go
func TestConsumer_DuplicateEvent_ProcessedOnce(t *testing.T) {
    db := setupTestDB(t)
    consumer := NewProjectConsumer(db)
    
    event := Event{
        EventID:   "evt-123",
        EventType: "project.created",
        Payload:   `{"project_id":"proj-1","title":"Test"}`,
    }
    
    // Process first time
    err := consumer.Process(event)
    assert.NoError(t, err)
    
    // Process duplicate
    err = consumer.Process(event)
    assert.NoError(t, err) // Should not error
    
    // Verify only one project created
    count := countProjects(t, db)
    assert.Equal(t, 1, count)
}
```

## TypeScript Testing Patterns

### Unit Test: Event Handler

```typescript
// project.handler.spec.ts
describe('ProjectEventHandler', () => {
  let handler: ProjectEventHandler;
  let mockRepo: jest.Mocked<ProjectRepository>;
  let mockOutbox: jest.Mocked<OutboxService>;

  beforeEach(() => {
    mockRepo = createMockRepository();
    mockOutbox = createMockOutbox();
    handler = new ProjectEventHandler(mockRepo, mockOutbox);
  });

  describe('createProject', () => {
    it('should create project and emit event atomically', async () => {
      const dto = { title: 'New Project', userId: 'user-1' };
      
      await handler.createProject(dto);
      
      expect(mockRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'New Project' })
      );
      expect(mockOutbox.enqueue).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: 'project.created.v1' })
      );
    });

    it('should rollback on outbox failure', async () => {
      mockOutbox.enqueue.mockRejectedValue(new Error('DB error'));
      
      await expect(handler.createProject({ title: 'Test' }))
        .rejects.toThrow('DB error');
      
      expect(mockRepo.save).not.toHaveBeenCalled();
    });
  });
});
```

### Integration Test: Full Event Flow

```typescript
// event-flow.integration.spec.ts
describe('Project Creation Event Flow', () => {
  let app: INestApplication;
  let kafka: KafkaContainer;
  let pg: PostgreSqlContainer;

  beforeAll(async () => {
    pg = await new PostgreSqlContainer().start();
    kafka = await new KafkaContainer().start();
    
    app = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(DATABASE_URL).useValue(pg.getConnectionUri())
    .overrideProvider(KAFKA_BROKERS).useValue([kafka.getBootstrapServers()])
    .compile()
    .then(m => m.createNestApplication().init());
  });

  afterAll(async () => {
    await app.close();
    await kafka.stop();
    await pg.stop();
  });

  it('should publish project.created event after API call', async () => {
    const consumer = createTestConsumer(kafka, 'project.created.v1');
    
    await request(app.getHttpServer())
      .post('/projects')
      .send({ title: 'Integration Test Project', userId: 'user-1' })
      .expect(201);
    
    // Wait for event
    const event = await consumer.waitForMessage(5000);
    
    expect(event.eventType).toBe('project.created');
    expect(event.payload.title).toBe('Integration Test Project');
  });
});
```

## Contract Testing

### Producer Contract Test

```go
// Verify producer emits valid schema
func TestProjectCreatedEvent_MatchesSchema(t *testing.T) {
    schema := loadSchema(t, "project.created.v1.json")
    
    event := ProjectCreatedEvent{
        EventID:         uuid.New().String(),
        EventType:       "project.created",
        EventVersion:    "v1",
        OriginService:   "projects-service",
        OriginTimestamp: time.Now().Format(time.RFC3339),
        Payload: ProjectPayload{
            ProjectID: uuid.New().String(),
            UserID:    uuid.New().String(),
            Title:     "Test",
        },
    }
    
    data, _ := json.Marshal(event)
    
    err := schema.Validate(data)
    assert.NoError(t, err)
}
```

### Consumer Contract Test

```go
// Verify consumer handles all valid schema variations
func TestProjectConsumer_HandlesSchemaVariations(t *testing.T) {
    testCases := []struct {
        name    string
        payload string
    }{
        {"minimal", `{"event_id":"x","event_type":"project.created","payload":{"project_id":"p1"}}`},
        {"with_optional", `{"event_id":"x","event_type":"project.created","correlation_id":"c1","payload":{"project_id":"p1","metadata":{}}}`},
    }
    
    consumer := NewProjectConsumer(mockDB)
    
    for _, tc := range testCases {
        t.Run(tc.name, func(t *testing.T) {
            err := consumer.ProcessRaw([]byte(tc.payload))
            assert.NoError(t, err)
        })
    }
}
```

## Test Organization

```
tests/
├── unit/
│   ├── jwt_test.go
│   ├── password_test.go
│   └── event_test.go
├── integration/
│   ├── outbox_test.go
│   ├── consumer_test.go
│   └── api_test.go
├── contract/
│   ├── producer_test.go
│   └── consumer_test.go
└── fixtures/
    ├── schemas/
    └── testdata/
```

## Testing Best Practices

1. **Test behavior, not implementation** - Focus on what, not how
2. **One assertion per test** - Makes failures clear
3. **Use table-driven tests** - Cover edge cases systematically
4. **Mock at boundaries** - DB, Kafka, external services
5. **Use testcontainers for integration** - Real dependencies, isolated
6. **Name tests descriptively** - `TestMethod_Condition_ExpectedResult`
