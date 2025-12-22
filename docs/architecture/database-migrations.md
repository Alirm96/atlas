# Database Migrations

**Status:** active
**Last Updated:** 2025-12-22
**Related:** @database-schema.md, @system-architecture.md

## Overview

Migration strategy for AI Artistic Atlas database schema using TypeORM migrations. Defines initial schema creation and evolution strategy.

## Migration Tooling

**Framework:** TypeORM migrations

**Commands:**
```bash
# Generate new migration
npm run migration:generate --name=MigrationName

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Show migration status
npm run migration:show
```

---

## Initial Schema Migration

### Migration: `001_InitialSchema`

**Purpose:** Create all core tables

**Up Migration:**

```typescript
import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1704067200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create regions table
    await queryRunner.query(`
      CREATE TABLE regions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Create anchors table
    await queryRunner.query(`
      CREATE TABLE anchors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(10) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        region_id UUID NOT NULL,
        base_narrative TEXT,
        lore_constants JSONB,
        geography_constants JSONB,
        material_constants JSONB,
        mood_atmosphere JSONB,
        status VARCHAR(50) NOT NULL CHECK (status IN (
          'draft',
          'rough_sketches',
          'funnel_round_1',
          'funnel_round_2',
          'funnel_round_3',
          'funnel_round_4',
          'variant_matrix',
          'variant_generation',
          'portfolio_selection',
          'complete'
        )),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_anchors_region
          FOREIGN KEY (region_id)
          REFERENCES regions(id)
          ON DELETE CASCADE
      )
    `);

    // Create sketches table
    await queryRunner.query(`
      CREATE TABLE sketches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        anchor_id UUID NOT NULL,
        phase VARCHAR(50) NOT NULL CHECK (phase IN (
          'rough',
          'funnel_round_1',
          'funnel_round_2',
          'funnel_round_3',
          'funnel_round_4'
        )),
        composition_code VARCHAR(10),
        light_code VARCHAR(10),
        palette_code VARCHAR(10),
        style_code VARCHAR(10),
        prompt_text TEXT NOT NULL,
        prompt_search TSVECTOR,
        image_url VARCHAR(500) NOT NULL,
        selected BOOLEAN NOT NULL DEFAULT FALSE,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_sketches_anchor
          FOREIGN KEY (anchor_id)
          REFERENCES anchors(id)
          ON DELETE CASCADE
      )
    `);

    // Create variants table
    await queryRunner.query(`
      CREATE TABLE variants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        anchor_id UUID NOT NULL,
        variant_number INTEGER NOT NULL,
        composition_code VARCHAR(10) NOT NULL,
        light_code VARCHAR(10) NOT NULL,
        palette_code VARCHAR(10) NOT NULL,
        style_code VARCHAR(10) NOT NULL,
        status VARCHAR(50) NOT NULL CHECK (status IN (
          'planned',
          'iterating',
          'complete'
        )),
        final_image_url VARCHAR(500),
        in_portfolio BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_variants_anchor
          FOREIGN KEY (anchor_id)
          REFERENCES anchors(id)
          ON DELETE CASCADE,
        CONSTRAINT uq_variants_anchor_number
          UNIQUE (anchor_id, variant_number)
      )
    `);

    // Create prompt_versions table
    await queryRunner.query(`
      CREATE TABLE prompt_versions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        variant_id UUID NOT NULL,
        version_number INTEGER NOT NULL,
        prompt_text TEXT NOT NULL,
        prompt_search TSVECTOR,
        text_ai_instruction TEXT,
        image_url VARCHAR(500) NOT NULL,
        is_keeper BOOLEAN NOT NULL DEFAULT FALSE,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_prompt_versions_variant
          FOREIGN KEY (variant_id)
          REFERENCES variants(id)
          ON DELETE CASCADE,
        CONSTRAINT uq_prompt_versions_variant_number
          UNIQUE (variant_id, version_number)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS prompt_versions CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS variants CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS sketches CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS anchors CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS regions CASCADE`);
  }
}
```

---

## Index Creation Migration

### Migration: `002_CreateIndexes`

**Purpose:** Add performance indexes

**Up Migration:**

```typescript
export class CreateIndexes1704067300000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Anchors indexes
    await queryRunner.query(`CREATE INDEX idx_anchors_region_id ON anchors(region_id)`);
    await queryRunner.query(`CREATE INDEX idx_anchors_status ON anchors(status)`);

    // Sketches indexes
    await queryRunner.query(`CREATE INDEX idx_sketches_anchor_id ON sketches(anchor_id)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_phase ON sketches(phase)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_selected ON sketches(selected)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_composition_code ON sketches(composition_code)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_light_code ON sketches(light_code)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_palette_code ON sketches(palette_code)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_style_code ON sketches(style_code)`);

    // Variants indexes
    await queryRunner.query(`CREATE INDEX idx_variants_anchor_id ON variants(anchor_id)`);
    await queryRunner.query(`CREATE INDEX idx_variants_status ON variants(status)`);
    await queryRunner.query(`CREATE INDEX idx_variants_in_portfolio ON variants(in_portfolio)`);

    // Prompt versions indexes
    await queryRunner.query(`CREATE INDEX idx_prompt_versions_variant_id ON prompt_versions(variant_id)`);
    await queryRunner.query(`CREATE INDEX idx_prompt_versions_is_keeper ON prompt_versions(is_keeper)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_is_keeper`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_variant_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_in_portfolio`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_anchor_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_style_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_palette_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_light_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_composition_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_selected`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_phase`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_anchor_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_anchors_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_anchors_region_id`);
  }
}
```

---

## Full-Text Search Migration

### Migration: `003_FullTextSearch`

**Purpose:** Set up PostgreSQL full-text search

**Up Migration:**

```typescript
export class FullTextSearch1704067400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create GIN indexes for tsvector columns
    await queryRunner.query(`
      CREATE INDEX idx_sketches_prompt_search
      ON sketches
      USING GIN (prompt_search)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_prompt_versions_search
      ON prompt_versions
      USING GIN (prompt_search)
    `);

    // Create trigger function for auto-updating tsvector
    await queryRunner.query(`
      CREATE FUNCTION sketches_prompt_search_trigger() RETURNS trigger AS $$
      begin
        new.prompt_search :=
          to_tsvector('pg_catalog.english', coalesce(new.prompt_text,''));
        return new;
      end
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      CREATE FUNCTION prompt_versions_search_trigger() RETURNS trigger AS $$
      begin
        new.prompt_search :=
          to_tsvector('pg_catalog.english', coalesce(new.prompt_text,''));
        return new;
      end
      $$ LANGUAGE plpgsql;
    `);

    // Create triggers
    await queryRunner.query(`
      CREATE TRIGGER trig_sketches_prompt_search
      BEFORE INSERT OR UPDATE ON sketches
      FOR EACH ROW EXECUTE FUNCTION sketches_prompt_search_trigger()
    `);

    await queryRunner.query(`
      CREATE TRIGGER trig_prompt_versions_search
      BEFORE INSERT OR UPDATE ON prompt_versions
      FOR EACH ROW EXECUTE FUNCTION prompt_versions_search_trigger()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TRIGGER IF EXISTS trig_prompt_versions_search ON prompt_versions`);
    await queryRunner.query(`DROP TRIGGER IF EXISTS trig_sketches_prompt_search ON sketches`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS prompt_versions_search_trigger`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS sketches_prompt_search_trigger`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_search`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_prompt_search`);
  }
}
```

---

## Migration Execution Order

1. **Initial Schema** (`001_InitialSchema`) - Core tables
2. **Indexes** (`002_CreateIndexes`) - Performance indexes
3. **Full-Text Search** (`003_FullTextSearch`) - Search functionality

**Total migrations:** 3

**Execution:**
```bash
npm run migration:run
```

---

## Evolution Strategy

### Adding New Anchors/Regions

**No migration needed** - Uses existing tables with INSERTs

### Schema Changes

**Process:**
1. Generate migration: `npm run migration:generate --name=DescriptiveName`
2. Review generated migration
3. Test in development
4. Run in production

**Example:** Adding new column to anchors table

```typescript
export class AddAnchorMetadata1704067500000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE anchors
      ADD COLUMN metadata JSONB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE anchors
      DROP COLUMN metadata
    `);
  }
}
```

### Rollback Strategy

**Revert last migration:**
```bash
npm run migration:revert
```

**Revert multiple migrations:**
```bash
# Revert one at a time
npm run migration:revert
npm run migration:revert
```

**WARNING:** Reverting migrations may cause data loss. Always backup before reverting.

---

## Development Workflow

### Local Development

1. **Create database:**
```bash
createdb atlas_dev
```

2. **Run migrations:**
```bash
npm run migration:run
```

3. **Seed data (optional):**
```bash
npm run seed
```

### Testing

1. **Create test database:**
```bash
createdb atlas_test
```

2. **Run migrations in test mode:**
```bash
NODE_ENV=test npm run migration:run
```

3. **Reset between tests:**
```bash
npm run migration:revert-all
npm run migration:run
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] All migrations tested in development
- [ ] Database backup created
- [ ] Migration rollback plan ready
- [ ] Downtime window scheduled (if needed)

### Deployment Steps

1. **Backup production database:**
```bash
pg_dump atlas_prod > backup_$(date +%Y%m%d_%H%M%S).sql
```

2. **Run migrations:**
```bash
NODE_ENV=production npm run migration:run
```

3. **Verify migration success:**
```bash
npm run migration:show
```

4. **Monitor application health**

### Rollback Plan

If migration fails:

1. **Stop application**
2. **Revert migration:**
```bash
NODE_ENV=production npm run migration:revert
```

3. **Restore from backup if needed:**
```bash
psql atlas_prod < backup_TIMESTAMP.sql
```

4. **Restart application**
5. **Investigate failure**

---

## Configuration

**TypeORM Config:** `ormconfig.ts`

```typescript
export default {
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USER || "atlas",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "atlas_dev",
  entities: ["src/**/*.entity.ts"],
  migrations: ["src/migrations/*.ts"],
  migrationsTableName: "migrations",
  synchronize: false, // Always false - use migrations only
  logging: process.env.NODE_ENV === "development",
};
```

**Environment Variables:**

```bash
DB_HOST=localhost
DB_PORT=5432
DB_USER=atlas
DB_PASSWORD=secret
DB_NAME=atlas_dev
```

---

## Best Practices

**DO:**
- ✅ Always use migrations (never `synchronize: true` in production)
- ✅ Test migrations in development first
- ✅ Backup before running migrations in production
- ✅ Keep migrations small and focused
- ✅ Write both `up` and `down` migrations

**DON'T:**
- ❌ Edit existing migrations after they've been run
- ❌ Skip migrations (run them in order)
- ❌ Use `synchronize: true` in production
- ❌ Forget to add indexes for foreign keys
- ❌ Run untested migrations in production
