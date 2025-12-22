---
name: senior-backend-atlas-production
description: |
  Senior Backend Engineer skill for AI Artistic Atlas production system. Use when building NestJS backend with TypeORM, implementing workflow engine/state machine, integrating AI services (text/image generation), or developing anchor/variant management APIs. Triggers: (1) Workflow engine and state machine, (2) AI integration layer (Text AI, Image AI), (3) Anchor/variant CRUD operations, (4) Full-text search on prompts, (5) TDD for workflow transitions, (6) PostgreSQL with TypeORM, (7) File/image storage, (8) Progressive constraint funnel logic.
---

# Senior Backend: AI Artistic Atlas Production System

Build the backend for the AI Artistic Atlas production system using NestJS, TypeORM, and PostgreSQL. Implement workflow engine, AI integration, and anchor/variant management following pragmatic TDD practices.

## Project Context

This skill operates within the AI Artistic Atlas production system:
- **Backend:** TypeScript, NestJS, TypeORM, PostgreSQL, Jest
- **Frontend:** React, TanStack Query
- **AI Integration:** Text AI (prompt generation), Image AI (image generation)
- **Core Entity:** Anchors progressing through 6-phase production pipeline
- **Scale:** 50-100 anchors across multiple regions

## Core Workflows

### 1. Workflow Engine & State Machine

Anchors progress through 10 states across 6 phases:

```
DRAFT → ROUGH_SKETCHES → FUNNEL_ROUND_1 → FUNNEL_ROUND_2 →
FUNNEL_ROUND_3 → FUNNEL_ROUND_4 → VARIANT_MATRIX →
VARIANT_GENERATION → PORTFOLIO_SELECTION → COMPLETE
```

**Implementation Pattern (NestJS):**

```typescript
// src/anchors/entities/anchor.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';

export enum AnchorState {
  DRAFT = 'DRAFT',
  ROUGH_SKETCHES = 'ROUGH_SKETCHES',
  FUNNEL_ROUND_1 = 'FUNNEL_ROUND_1',
  FUNNEL_ROUND_2 = 'FUNNEL_ROUND_2',
  FUNNEL_ROUND_3 = 'FUNNEL_ROUND_3',
  FUNNEL_ROUND_4 = 'FUNNEL_ROUND_4',
  VARIANT_MATRIX = 'VARIANT_MATRIX',
  VARIANT_GENERATION = 'VARIANT_GENERATION',
  PORTFOLIO_SELECTION = 'PORTFOLIO_SELECTION',
  COMPLETE = 'COMPLETE',
}

@Entity('anchors')
export class Anchor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  regionId: string;

  @Column('text')
  baseNarrative: string;

  @Column({ type: 'enum', enum: AnchorState, default: AnchorState.DRAFT })
  state: AnchorState;

  @Column('jsonb', { nullable: true })
  constants: {
    lore: string;
    geography: string;
    scale: string;
    materialLogic: string;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Sketch, (sketch) => sketch.anchor)
  sketches: Sketch[];

  @OneToMany(() => Variant, (variant) => variant.anchor)
  variants: Variant[];
}
```

**State Machine Service (TDD Example):**

```typescript
// src/anchors/services/workflow.service.spec.ts (WRITE THIS FIRST)
describe('WorkflowService', () => {
  it('should transition from DRAFT to ROUGH_SKETCHES when narrative is written', async () => {
    const anchor = await createTestAnchor({ state: AnchorState.DRAFT });
    anchor.baseNarrative = 'A cold northern lake town...';

    const result = await workflowService.transitionToNextPhase(anchor);

    expect(result.state).toBe(AnchorState.ROUGH_SKETCHES);
  });

  it('should reject transition if required data is missing', async () => {
    const anchor = await createTestAnchor({
      state: AnchorState.DRAFT,
      baseNarrative: null, // Missing required data
    });

    await expect(
      workflowService.transitionToNextPhase(anchor)
    ).rejects.toThrow('Cannot transition: base narrative required');
  });
});

// src/anchors/services/workflow.service.ts (IMPLEMENT AFTER TEST)
@Injectable()
export class WorkflowService {
  async transitionToNextPhase(anchor: Anchor): Promise<Anchor> {
    const nextState = this.getNextState(anchor.state);
    this.validateTransition(anchor, nextState);

    anchor.state = nextState;
    return this.anchorRepository.save(anchor);
  }

  private getNextState(currentState: AnchorState): AnchorState {
    const stateOrder = Object.values(AnchorState);
    const currentIndex = stateOrder.indexOf(currentState);
    return stateOrder[currentIndex + 1];
  }

  private validateTransition(anchor: Anchor, nextState: AnchorState): void {
    switch (nextState) {
      case AnchorState.ROUGH_SKETCHES:
        if (!anchor.baseNarrative) {
          throw new BadRequestException('Cannot transition: base narrative required');
        }
        break;
      case AnchorState.FUNNEL_ROUND_1:
        // Validate rough sketches exist
        break;
      // ... other validations
    }
  }
}
```

---

### 2. AI Integration Layer

**Two-Stage AI Architecture:**

```typescript
// src/ai/services/text-ai.service.ts
@Injectable()
export class TextAiService {
  async generatePrompt(input: {
    narrative: string;
    composition: string;  // C# token string
    light: string;        // L# token string
    palette: string;      // P# token string
    style: string;        // S# token string
    phaseModifier?: string;
  }): Promise<string> {
    // Call external Text AI API (e.g., OpenAI, Claude)
    const response = await this.httpService.post(AI_ENDPOINT, {
      instruction: 'Generate image prompt by combining narrative with technical parameters',
      narrative: input.narrative,
      parameters: {
        composition: input.composition,
        light: input.light,
        palette: input.palette,
        style: input.style,
      },
      phaseModifier: input.phaseModifier,
    });

    return response.data.prompt;
  }
}

// src/ai/services/image-ai.service.ts
@Injectable()
export class ImageAiService {
  async generateImage(prompt: string): Promise<{ imageUrl: string }> {
    // Call external Image AI API (e.g., Stable Diffusion, DALL-E)
    const response = await this.httpService.post(IMAGE_AI_ENDPOINT, {
      prompt,
      // Additional parameters (size, quality, etc.)
    });

    // Upload to storage and return URL
    const imageUrl = await this.storageService.upload(response.data.image);
    return { imageUrl };
  }
}
```

**Integration Test Example (TDD):**

```typescript
// src/ai/services/text-ai.service.spec.ts (WRITE FIRST)
describe('TextAiService - Integration', () => {
  it('should generate prompt from narrative and parameters', async () => {
    const input = {
      narrative: 'A cold northern lake town built on wooden pylons...',
      composition: 'distant establishing view, vast landscape, atmospheric depth',
      light: 'overcast sky, diffused soft light, shadowless illumination',
      palette: 'slate grey, pine green, granite tones, cold atmosphere',
      style: 'atmospheric impression, loose brushwork, soft edges',
      phaseModifier: 'high quality, detailed, finished artwork',
    };

    const prompt = await textAiService.generatePrompt(input);

    expect(prompt).toContain('lake town');
    expect(prompt).toContain('atmospheric');
    expect(prompt.length).toBeGreaterThan(50);
  });
});
```

---

### 3. Anchor/Variant CRUD Operations

**RESTful API with NestJS:**

```typescript
// src/anchors/controllers/anchors.controller.ts
@Controller('anchors')
export class AnchorsController {
  constructor(private readonly anchorsService: AnchorsService) {}

  @Post()
  async create(@Body() createAnchorDto: CreateAnchorDto): Promise<Anchor> {
    return this.anchorsService.create(createAnchorDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Anchor> {
    return this.anchorsService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAnchorDto: UpdateAnchorDto,
  ): Promise<Anchor> {
    return this.anchorsService.update(id, updateAnchorDto);
  }

  @Post(':id/transition')
  async transitionToNextPhase(@Param('id') id: string): Promise<Anchor> {
    const anchor = await this.anchorsService.findOne(id);
    return this.workflowService.transitionToNextPhase(anchor);
  }

  @Get()
  async findAll(@Query() query: QueryAnchorsDto): Promise<Anchor[]> {
    return this.anchorsService.findAll(query);
  }
}
```

**Service with TDD:**

```typescript
// src/anchors/services/anchors.service.spec.ts (WRITE FIRST)
describe('AnchorsService', () => {
  it('should create anchor with default DRAFT state', async () => {
    const createDto = {
      name: 'The Long Lake',
      regionId: 'rhovanion-id',
    };

    const anchor = await anchorsService.create(createDto);

    expect(anchor.state).toBe(AnchorState.DRAFT);
    expect(anchor.name).toBe('The Long Lake');
  });

  it('should update base narrative', async () => {
    const anchor = await createTestAnchor();

    const updated = await anchorsService.update(anchor.id, {
      baseNarrative: 'A cold northern lake town...',
    });

    expect(updated.baseNarrative).toBe('A cold northern lake town...');
  });
});
```

---

### 4. Full-Text Search on Prompts

**PostgreSQL Full-Text Search with TypeORM:**

```typescript
// src/prompts/entities/prompt-version.entity.ts
@Entity('prompt_versions')
export class PromptVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  variantId: string;

  @Column()
  versionNumber: number; // v1, v2, v3...

  @Column('text')
  promptText: string;

  @Column('text', { nullable: true })
  textAiInstruction: string;

  @Column()
  imageUrl: string;

  @Column({ default: false })
  isKeeper: boolean;

  @Column('text', { nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}

// src/prompts/services/prompt-search.service.ts
@Injectable()
export class PromptSearchService {
  async searchByText(query: string): Promise<PromptVersion[]> {
    return this.promptRepository
      .createQueryBuilder('prompt')
      .where('to_tsvector(prompt.promptText) @@ plainto_tsquery(:query)', {
        query,
      })
      .orderBy('ts_rank(to_tsvector(prompt.promptText), plainto_tsquery(:query))', 'DESC')
      .getMany();
  }
}
```

**Migration for full-text search index:**

```typescript
// migrations/xxxx-add-prompt-fulltext-index.ts
export class AddPromptFulltextIndex1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX idx_prompt_text_search
      ON prompt_versions
      USING gin(to_tsvector('english', prompt_text));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX idx_prompt_text_search;`);
  }
}
```

---

### 5. Progressive Constraint Funnel Logic

**Funnel Round Service:**

```typescript
// src/funnel/services/funnel.service.ts
@Injectable()
export class FunnelService {
  async runRound1(anchor: Anchor): Promise<Sketch[]> {
    // Round 1: Test all compositions (C1-C8) with baseline L1/P1/S1
    const compositions = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'];
    const sketches: Sketch[] = [];

    for (const comp of compositions) {
      const prompt = await this.textAiService.generatePrompt({
        narrative: anchor.baseNarrative,
        composition: this.getTokenString(comp),
        light: this.getTokenString('L1'), // baseline
        palette: this.getTokenString('P1'), // baseline
        style: this.getTokenString('S1'), // baseline
        phaseModifier: 'sketch quality, exploration',
      });

      const { imageUrl } = await this.imageAiService.generateImage(prompt);

      const sketch = await this.sketchRepository.save({
        anchorId: anchor.id,
        phase: 'funnel_r1',
        compositionCode: comp,
        lightCode: 'L1',
        paletteCode: 'P1',
        styleCode: 'S1',
        promptText: prompt,
        imageUrl,
      });

      sketches.push(sketch);
    }

    return sketches;
  }

  async selectWinners(
    anchorId: string,
    selectedIds: string[],
  ): Promise<Sketch[]> {
    // Mark selected sketches
    await this.sketchRepository.update(
      { anchorId, id: In(selectedIds) },
      { selected: true },
    );

    return this.sketchRepository.find({
      where: { anchorId, selected: true },
    });
  }

  private getTokenString(code: string): string {
    // Fetch token strings from composition/light/palette/style definitions
    // Implementation depends on how tokens are stored
    return this.tokenService.getTokenString(code);
  }
}
```

---

### 6. File/Image Storage

**Storage Service (Abstract):**

```typescript
// src/storage/services/storage.service.ts
@Injectable()
export abstract class StorageService {
  abstract upload(file: Buffer, metadata: { filename: string }): Promise<string>;
  abstract delete(url: string): Promise<void>;
  abstract getSignedUrl(url: string, expiresIn: number): Promise<string>;
}

// src/storage/services/local-storage.service.ts
@Injectable()
export class LocalStorageService extends StorageService {
  async upload(file: Buffer, metadata: { filename: string }): Promise<string> {
    const filepath = path.join(process.env.UPLOAD_DIR, metadata.filename);
    await fs.writeFile(filepath, file);
    return `${process.env.BASE_URL}/uploads/${metadata.filename}`;
  }

  async delete(url: string): Promise<void> {
    const filename = url.split('/').pop();
    const filepath = path.join(process.env.UPLOAD_DIR, filename);
    await fs.unlink(filepath);
  }

  async getSignedUrl(url: string, expiresIn: number): Promise<string> {
    // For local storage, just return the URL
    return url;
  }
}

// Can be swapped with S3StorageService, GCSStorageService, etc.
```

---

### 7. TDD Patterns

**Unit Test (Business Logic):**

```typescript
// Write test FIRST
describe('VariantMatrixBuilder', () => {
  it('should build matrix from funnel winners', () => {
    const winners = [
      { compositionCode: 'C1', lightCode: 'L7', paletteCode: 'P1', styleCode: 'S5' },
      { compositionCode: 'C4', lightCode: 'L5', paletteCode: 'P3', styleCode: 'S3' },
    ];

    const matrix = variantMatrixBuilder.build(winners);

    expect(matrix).toHaveLength(2);
    expect(matrix[0]).toEqual({ variant: 'V1', C: 'C1', L: 'L7', P: 'P1', S: 'S5' });
  });
});

// Then implement minimal code
class VariantMatrixBuilder {
  build(winners: Sketch[]): VariantMatrix[] {
    return winners.map((w, i) => ({
      variant: `V${i + 1}`,
      C: w.compositionCode,
      L: w.lightCode,
      P: w.paletteCode,
      S: w.styleCode,
    }));
  }
}
```

**Integration Test (Database + API):**

```typescript
// Can write alongside implementation
describe('POST /anchors/:id/transition', () => {
  it('should transition anchor to next phase', async () => {
    const anchor = await createTestAnchor({
      state: AnchorState.DRAFT,
      baseNarrative: 'Test narrative',
    });

    const response = await request(app.getHttpServer())
      .post(`/anchors/${anchor.id}/transition`)
      .expect(200);

    expect(response.body.state).toBe(AnchorState.ROUGH_SKETCHES);
  });
});
```

---

## Technology Stack

| Component | Technology |
|-----------|------------|
| Framework | NestJS |
| Language | TypeScript |
| ORM | TypeORM |
| Database | PostgreSQL 16 |
| Testing | Jest |
| Validation | class-validator, class-transformer |
| AI Integration | HTTP clients to external APIs |
| Storage | Configurable (local, S3, GCS) |

## Project Structure

```
backend/
├── src/
│   ├── anchors/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── entities/
│   │   └── dto/
│   ├── regions/
│   ├── sketches/
│   ├── variants/
│   ├── prompts/
│   ├── funnel/
│   ├── ai/
│   │   ├── text-ai.service.ts
│   │   └── image-ai.service.ts
│   ├── storage/
│   ├── workflow/
│   └── database/
│       └── migrations/
├── test/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── package.json
```

## Key Patterns

1. **Test-First for Business Logic:** Write unit tests before implementing workflow, validation, matrix building
2. **Test-Alongside for Integration:** Write integration tests with database and API implementation
3. **State Machine Validation:** Always validate state transitions with clear error messages
4. **AI Service Abstraction:** Abstract AI services for testability (mock in tests)
5. **Full History Tracking:** Never delete old data; mark as superseded
6. **Incremental Migration:** Build migrations incrementally with up/down support

## Common Pitfalls to Avoid

❌ **Don't** manually manage state transitions (use state machine service)
❌ **Don't** skip validation before state transitions
❌ **Don't** delete iteration history (sketches, prompt versions)
❌ **Don't** hardcode AI API credentials (use environment variables)
❌ **Don't** skip tests for workflow transitions (critical logic)
❌ **Don't** use synchronous AI calls in request handlers (use queues for long operations)

✅ **Do** use TypeORM repository pattern
✅ **Do** validate DTOs with class-validator
✅ **Do** write migrations for schema changes
✅ **Do** abstract storage layer (local vs. cloud)
✅ **Do** log AI API calls for debugging
✅ **Do** implement retry logic for AI services
