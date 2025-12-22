# Database Schema

**Status:** active
**Last Updated:** 2025-12-22
**Related:** @system-architecture.md, @state-machine.md

## Overview

Complete PostgreSQL database schema for AI Artistic Atlas. Supports 50-100 anchors with full iteration history, full-text search on prompts, and state machine progression tracking.

## Entity Relationship Diagram

```
REGION (1) ──────< (N) ANCHOR (1) ──────< (N) SKETCH
                                   │
                                   └──────< (N) VARIANT (1) ──────< (N) PROMPT_VERSION
```

## Core Entities

### REGION

**Purpose:** Geographic or thematic grouping of anchors

**Table:** `regions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `name` | VARCHAR(255) | NOT NULL, UNIQUE | Region name |
| `description` | TEXT | | Region description |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE on `name`

**Notes:**
- Expected: 5-10 regions total
- Each region contains 10-25 anchors

---

### ANCHOR

**Purpose:** Primary work unit - visual nodes (landmarks, motifs) progressing through pipeline

**Table:** `anchors`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `code` | VARCHAR(10) | NOT NULL, UNIQUE | Anchor code (e.g., A001, A042) |
| `name` | VARCHAR(255) | NOT NULL | Anchor name |
| `region_id` | UUID | NOT NULL, FOREIGN KEY → regions(id) ON DELETE CASCADE | Parent region |
| `base_narrative` | TEXT | | Prose description (Phase 1) |
| `lore_constants` | JSONB | | Lore identity, canon mentions |
| `geography_constants` | JSONB | | Terrain, orientation, scale |
| `material_constants` | JSONB | | Wood/stone/metal logic |
| `mood_atmosphere` | JSONB | | Mood by state/age |
| `status` | VARCHAR(50) | NOT NULL, CHECK (status IN (...)) | Current state (see below) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Status Check Constraint:**
```sql
CHECK (status IN (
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
))
```

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE on `code`
- INDEX on `region_id`
- INDEX on `status`

**Foreign Keys:**
- `region_id` REFERENCES `regions(id)` ON DELETE CASCADE

**Notes:**
- `code` format: A001-A999 (3-digit zero-padded)
- JSONB columns allow flexible structure for constants
- State transitions validated by application logic (see @state-machine.md)

---

### SKETCH

**Purpose:** Generated images from Phases 2-3 (rough sketches + progressive funnel)

**Table:** `sketches`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `anchor_id` | UUID | NOT NULL, FOREIGN KEY → anchors(id) ON DELETE CASCADE | Parent anchor |
| `phase` | VARCHAR(50) | NOT NULL, CHECK (phase IN (...)) | Generation phase |
| `composition_code` | VARCHAR(10) | | C# code (C1-C8) |
| `light_code` | VARCHAR(10) | | L# code (L1-L8) |
| `palette_code` | VARCHAR(10) | | P# code (P1-P8) |
| `style_code` | VARCHAR(10) | | S# code (S1-S10) |
| `prompt_text` | TEXT | NOT NULL | Full text of prompt |
| `prompt_search` | TSVECTOR | | Full-text search vector |
| `image_url` | VARCHAR(500) | NOT NULL | Path/URL to generated image |
| `selected` | BOOLEAN | NOT NULL, DEFAULT FALSE | Winner selection flag |
| `notes` | TEXT | | User notes on this sketch |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Generation timestamp |

**Phase Check Constraint:**
```sql
CHECK (phase IN (
  'rough',
  'funnel_round_1',
  'funnel_round_2',
  'funnel_round_3',
  'funnel_round_4'
))
```

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `anchor_id`
- INDEX on `phase`
- INDEX on `selected`
- GIN INDEX on `prompt_search` (full-text search)
- INDEX on `composition_code`, `light_code`, `palette_code`, `style_code` (for filtering)

**Foreign Keys:**
- `anchor_id` REFERENCES `anchors(id)` ON DELETE CASCADE

**Triggers:**
```sql
CREATE TRIGGER sketches_prompt_search_update
BEFORE INSERT OR UPDATE ON sketches
FOR EACH ROW EXECUTE FUNCTION
tsvector_update_trigger(prompt_search, 'pg_catalog.english', prompt_text);
```

**Notes:**
- Expected: 50-100 sketches per anchor (20-40 rough + 30-60 funnel)
- `prompt_search` automatically updated from `prompt_text`
- Codes nullable because rough sketches may have limited variation

---

### VARIANT

**Purpose:** Formalized variant combinations from Phase 4 (variant matrix)

**Table:** `variants`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `anchor_id` | UUID | NOT NULL, FOREIGN KEY → anchors(id) ON DELETE CASCADE | Parent anchor |
| `variant_number` | INTEGER | NOT NULL | Variant number (1-8) |
| `composition_code` | VARCHAR(10) | NOT NULL | C# code (C1-C8) |
| `light_code` | VARCHAR(10) | NOT NULL | L# code (L1-L8) |
| `palette_code` | VARCHAR(10) | NOT NULL | P# code (P1-P8) |
| `style_code` | VARCHAR(10) | NOT NULL | S# code (S1-S10) |
| `status` | VARCHAR(50) | NOT NULL, CHECK (status IN (...)) | Iteration status |
| `final_image_url` | VARCHAR(500) | | Final selected image URL |
| `in_portfolio` | BOOLEAN | NOT NULL, DEFAULT FALSE | Selected for final portfolio |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Status Check Constraint:**
```sql
CHECK (status IN (
  'planned',
  'iterating',
  'complete'
))
```

**Unique Constraint:**
```sql
UNIQUE (anchor_id, variant_number)
```

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `anchor_id`
- UNIQUE INDEX on `(anchor_id, variant_number)`
- INDEX on `status`
- INDEX on `in_portfolio`

**Foreign Keys:**
- `anchor_id` REFERENCES `anchors(id)` ON DELETE CASCADE

**Notes:**
- Expected: 5-8 variants per anchor
- `variant_number` range: 1-8 (enforced by application logic)
- All parametric codes required (no nulls)

---

### PROMPT_VERSION

**Purpose:** Iteration history for Phase 5 (high-quality variant generation)

**Table:** `prompt_versions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `variant_id` | UUID | NOT NULL, FOREIGN KEY → variants(id) ON DELETE CASCADE | Parent variant |
| `version_number` | INTEGER | NOT NULL | Version number (1, 2, 3, ...) |
| `prompt_text` | TEXT | NOT NULL | Full text of prompt |
| `prompt_search` | TSVECTOR | | Full-text search vector |
| `text_ai_instruction` | TEXT | | How Text AI was prompted |
| `image_url` | VARCHAR(500) | NOT NULL | Generated image URL |
| `is_keeper` | BOOLEAN | NOT NULL, DEFAULT FALSE | Marked as keeper |
| `notes` | TEXT | | What changed, why |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Generation timestamp |

**Unique Constraint:**
```sql
UNIQUE (variant_id, version_number)
```

**Indexes:**
- PRIMARY KEY on `id`
- INDEX on `variant_id`
- UNIQUE INDEX on `(variant_id, version_number)`
- GIN INDEX on `prompt_search` (full-text search)
- INDEX on `is_keeper`

**Foreign Keys:**
- `variant_id` REFERENCES `variants(id)` ON DELETE CASCADE

**Triggers:**
```sql
CREATE TRIGGER prompt_versions_search_update
BEFORE INSERT OR UPDATE ON prompt_versions
FOR EACH ROW EXECUTE FUNCTION
tsvector_update_trigger(prompt_search, 'pg_catalog.english', prompt_text);
```

**Notes:**
- Expected: 3-10 versions per variant
- `version_number` starts at 1, increments sequentially
- Full iteration history preserved

---

## Full-Text Search Implementation

**Search Columns:**
- `sketches.prompt_search` (TSVECTOR)
- `prompt_versions.prompt_search` (TSVECTOR)

**Index Type:** GIN (Generalized Inverted Index)

**Query Example:**
```sql
-- Find all prompts mentioning "weathered timber"
SELECT * FROM sketches
WHERE prompt_search @@ to_tsquery('english', 'weathered & timber');

SELECT * FROM prompt_versions
WHERE prompt_search @@ to_tsquery('english', 'weathered & timber');
```

**Auto-Update:** Triggers automatically update `*_search` columns when `prompt_text` changes

---

## Relationships Summary

- **REGION** → **ANCHOR** (1:N, cascade delete)
- **ANCHOR** → **SKETCH** (1:N, cascade delete)
- **ANCHOR** → **VARIANT** (1:N, cascade delete)
- **VARIANT** → **PROMPT_VERSION** (1:N, cascade delete)

**Cascade Delete Strategy:**
- Deleting a region deletes all its anchors (and transitively all sketches/variants/prompt_versions)
- Deleting an anchor deletes all its sketches and variants
- Deleting a variant deletes all its prompt versions

---

## Data Volume Estimates

**For 100 anchors:**
- Regions: ~10
- Anchors: 100
- Sketches: ~7,500 (75 per anchor average)
- Variants: ~650 (6.5 per anchor average)
- Prompt Versions: ~4,000 (6 per variant average)

**Storage Considerations:**
- Images stored separately (file system or cloud storage)
- Database stores URLs/paths only
- JSONB columns for flexible metadata (minimal overhead)

---

## Migration Strategy

See @database-migrations.md for migration implementation details.
