# State Machine Specification

**Status:** active
**Last Updated:** 2025-12-22
**Related:** @pipeline.md, @database-schema.md, @api-design.md

## Overview

The anchor state machine defines the 10-state progression from initial concept to completed portfolio. Each anchor progresses independently through states, allowing flexible work order.

## State Diagram

```
DRAFT
  ↓
ROUGH_SKETCHES
  ↓
FUNNEL_ROUND_1
  ↓
FUNNEL_ROUND_2
  ↓
FUNNEL_ROUND_3
  ↓
FUNNEL_ROUND_4
  ↓
VARIANT_MATRIX
  ↓
VARIANT_GENERATION
  ↓
PORTFOLIO_SELECTION
  ↓
COMPLETE
```

## States and Transitions

### DRAFT

**Purpose:** Initial anchor definition

**Activities:**
- Define anchor constants (lore, geography, materials)
- Write base narrative (prose)
- Plan initial composition/light/palette/style approach

**Required Data:**
- `name` (required)
- `base_narrative` (required)
- `lore_constants` (recommended)
- `geography_constants` (recommended)
- `material_constants` (recommended)

**Valid Transitions:**
- → `ROUGH_SKETCHES` (when narrative complete)

**Entry:** Anchor created with status = 'draft'

**Exit:** User advances state after completing narrative

---

### ROUGH_SKETCHES

**Purpose:** Shape and silhouette discovery through 20-40 B&W thumbnails

**Activities:**
- Generate 20-40 quick sketches
- Limited style/palette (B&W or 3-value)
- Loose C#/L# variation
- Focus on anchor shape/silhouette

**Required Data:**
- Base narrative (from DRAFT)

**Generated Data:**
- 20-40 SKETCH records with `phase = 'rough'`

**Valid Transitions:**
- → `FUNNEL_ROUND_1` (when rough sketches reviewed)
- ← `DRAFT` (if need to revise narrative)

**Entry:** System ready to generate rough sketches

**Exit:** User has reviewed sketches, ready for systematic exploration

---

### FUNNEL_ROUND_1

**Purpose:** Test compositions (C1-C8)

**Activities:**
- Fix: L1, P1, S1 (baseline light/palette/style)
- Vary: C1-C8 (all compositions)
- Generate 8 sketches
- User selects 2-3 winning compositions

**Required Data:**
- Base narrative
- Baseline L#/P#/S# codes

**Generated Data:**
- 8 SKETCH records with `phase = 'funnel_round_1'`
- 2-3 selected winners (`selected = true`)

**Valid Transitions:**
- → `FUNNEL_ROUND_2` (when 2-3 compositions selected)
- ← `ROUGH_SKETCHES` (if need more rough exploration)

**Transition Requirements:**
- At least 2 compositions must be selected
- At most 3 compositions selected (constraint)

**Entry:** System ready to test compositions

**Exit:** Winning compositions identified

---

### FUNNEL_ROUND_2

**Purpose:** Test lights (L1-L8) for each selected composition

**Activities:**
- Fix: P1, S1 (baseline palette/style)
- Vary: L1-L8 for EACH selected composition from Round 1
- Generate 16-24 sketches (8 per composition × 2-3 compositions)
- User selects 2-3 winning lights per composition

**Required Data:**
- Selected compositions from Round 1
- Baseline P#/S# codes

**Generated Data:**
- 16-24 SKETCH records with `phase = 'funnel_round_2'`
- 4-9 selected winners (2-3 per composition)

**Valid Transitions:**
- → `FUNNEL_ROUND_3` (when lights selected for all compositions)
- ← `FUNNEL_ROUND_1` (if need to adjust composition selection)

**Transition Requirements:**
- At least 2 lights selected per composition
- At most 3 lights per composition

**Entry:** System ready to test lights

**Exit:** Winning (C#, L#) pairs identified

---

### FUNNEL_ROUND_3

**Purpose:** Test palettes (P1-P8) for each selected (C#, L#) pair

**Activities:**
- Fix: S1 (baseline style)
- Vary: P1-P8 for EACH (C#, L#) pair from Round 2
- Generate 32-72 sketches (8 palettes × 4-9 pairs)
- User selects 2-3 winning palettes per (C#, L#) pair

**Required Data:**
- Selected (C#, L#) pairs from Round 2
- Baseline S# code

**Generated Data:**
- 32-72 SKETCH records with `phase = 'funnel_round_3'`
- 8-27 selected winners (2-3 per pair)

**Valid Transitions:**
- → `FUNNEL_ROUND_4` (when palettes selected)
- ← `FUNNEL_ROUND_2` (if need to adjust light selection)

**Transition Requirements:**
- At least 2 palettes selected per (C#, L#) pair
- At most 3 palettes per pair

**Entry:** System ready to test palettes

**Exit:** Winning (C#, L#, P#) triples identified

---

### FUNNEL_ROUND_4

**Purpose:** Test styles (S1-S10) for each selected (C#, L#, P#) triple

**Activities:**
- Vary: S1-S10 for EACH (C#, L#, P#) triple from Round 3
- Generate 80-270 sketches (10 styles × 8-27 triples)
- User selects 1-2 winning styles per triple
- Final result: 5-8 complete (C#, L#, P#, S#) combinations

**Required Data:**
- Selected (C#, L#, P#) triples from Round 3

**Generated Data:**
- 80-270 SKETCH records with `phase = 'funnel_round_4'`
- 5-8 final winners (complete parametric combinations)

**Valid Transitions:**
- → `VARIANT_MATRIX` (when 5-8 final combinations selected)
- ← `FUNNEL_ROUND_3` (if need to adjust palette selection)

**Transition Requirements:**
- Exactly 5-8 complete combinations selected
- Each combination has unique (C#, L#, P#, S#) codes

**Entry:** System ready to test styles

**Exit:** Final 5-8 variant combinations identified

---

### VARIANT_MATRIX

**Purpose:** Formalize winning combinations as variants

**Activities:**
- Create VARIANT records for each winning combination
- Assign variant numbers (V1-V8)
- Prepare for high-quality iteration

**Required Data:**
- 5-8 winning combinations from Round 4

**Generated Data:**
- 5-8 VARIANT records with `status = 'planned'`
- Each with unique `variant_number` (1-8)

**Valid Transitions:**
- → `VARIANT_GENERATION` (when all variants created)
- ← `FUNNEL_ROUND_4` (if need to adjust final selections)

**Transition Requirements:**
- All variants must be created
- Variant numbers assigned sequentially

**Entry:** Winning combinations ready to formalize

**Exit:** Variants created and ready for iteration

---

### VARIANT_GENERATION

**Purpose:** Iterate each variant to high-quality final image

**Activities:**
- For each variant:
  - Generate initial prompt (v1)
  - Review and identify improvements
  - Adjust Text AI instruction
  - Generate v2, v3, etc.
  - Mark as complete when satisfied
- Repeat until all variants complete

**Required Data:**
- VARIANT records from VARIANT_MATRIX

**Generated Data:**
- Multiple PROMPT_VERSION records per variant
- Each variant marked `status = 'complete'` when done
- `final_image_url` set for each variant

**Valid Transitions:**
- → `PORTFOLIO_SELECTION` (when all variants complete)
- ← `VARIANT_MATRIX` (if need to adjust variant matrix)

**Transition Requirements:**
- All variants must have `status = 'complete'`
- All variants must have `final_image_url` set

**Entry:** Variants ready for iteration

**Exit:** All variants have final high-quality images

---

### PORTFOLIO_SELECTION

**Purpose:** Select final 3-8 variants for portfolio

**Activities:**
- Review all variant final images side-by-side
- Select 3-8 for final portfolio
- Add final notes/metadata
- Prepare for completion

**Required Data:**
- Completed variants with final images

**Generated Data:**
- 3-8 variants marked `in_portfolio = true`

**Valid Transitions:**
- → `COMPLETE` (when portfolio selection finalized)
- ← `VARIANT_GENERATION` (if need to regenerate any variants)

**Transition Requirements:**
- At least 3 variants selected for portfolio
- At most 8 variants selected

**Entry:** All variants complete

**Exit:** Portfolio finalized

---

### COMPLETE

**Purpose:** Anchor production finished

**Activities:**
- Anchor locked (no further changes)
- Portfolio available for export/viewing
- Iteration history preserved

**Required Data:**
- Finalized portfolio (3-8 variants)

**Valid Transitions:**
- None (terminal state)
- Can be reopened to PORTFOLIO_SELECTION if needed (rare)

**Entry:** Portfolio selection complete

**Exit:** N/A (terminal)

---

## State Validation Rules

**Transition Validation:**
- Must follow sequential order (no skipping states except backward transitions)
- Backward transitions allowed for revision (e.g., FUNNEL_ROUND_2 → FUNNEL_ROUND_1)
- Cannot skip forward (e.g., DRAFT → FUNNEL_ROUND_1 invalid)

**Data Requirements:**
- Each state has required data that must be present before transition
- Transition blocked if requirements not met

**Concurrency:**
- Anchors are fully independent
- Multiple anchors can be in different states simultaneously
- No cross-anchor dependencies

## Implementation Notes

**State Storage:**
- Stored in `anchors.status` column (VARCHAR with CHECK constraint)
- See @database-schema.md for constraint definition

**Transition API:**
- `POST /anchors/:id/advance-state` endpoint
- Validates transition before applying
- Returns error if transition invalid

**State History:**
- Not explicitly tracked (could add `state_history` JSONB column if needed)
- State transitions inferred from `updated_at` timestamps and related data creation

**Rollback Strategy:**
- Backward transitions supported for all states except COMPLETE
- Forward progress can be reversed for revision
- Data preserved (sketches/variants not deleted on rollback)
