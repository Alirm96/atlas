# Application Workflows & Production Engine Pipeline Design

**Date:** 2025-12-21
**Status:** Validated through brainstorming session

## Overview

This document defines the complete application workflows and production engine pipeline for the AI Artistic Atlas system. The system is an AI-assisted solo creator workflow for producing systematic visual-narrative atlases through iterative prompt engineering and variant testing.

## Key Requirements

- **User Type:** AI-assisted solo creator
- **Primary Constraint:** Prompt engineering iteration (two AI assistants: text for prompts, image for generation)
- **Success Criteria:** Portfolio of 3-8 variants per anchor
- **Selection Method:** Emotional/intuitive (artistic judgment)
- **Anchor Dependencies:** Fully independent (work in any order)
- **Iteration Tracking:** Full history (all prompt versions, images, notes)
- **Final Deliverable:** Personal worldbuilding reference
- **Scale:** 50-100 anchors across multiple regions
- **Search Requirement:** Full-text search on prompt content

## Core Workflow: 6-Phase Anchor Production Pipeline

### Phase 1: Anchor Definition

**Purpose:** Establish anchor constants and identity

**Process:**
1. User selects region and creates new anchor
2. Define anchor constants (never change):
   - Lore identity (canon mentions, cultural ownership)
   - Geographic truth (terrain, orientation)
   - Scale relationships
   - Cultural material logic (wood/stone/metal)
3. Define mood & atmosphere by state/age
4. Initial composition/light/palette/style planning

**Output:** Anchor profile foundation
**State Transition:** → ROUGH_SKETCHES

---

### Phase 2: Rough Sketch System (20-40 Thumbnails)

**Purpose:** Shape and silhouette discovery through rapid exploration

**Process:**
1. User writes base narrative (prose passage describing the anchor)
2. System generates 20-40 quick thumbnails:
   - **Style Limitation:** Black/white or 3-value only
   - **Focus:** Anchor shape + loose binding with C# (composition) and L# (light)
   - **Speed:** 30-90 seconds per sketch
3. For each sketch:
   - Text AI generates prompt from: narrative + C# token + L# token + "quick sketch, b&w"
   - Image AI generates thumbnail
   - Auto-tag with C# and L# codes
4. User reviews to identify promising shapes/compositions

**Output:** Tagged sketch grid showing shape exploration
**State Transition:** → FUNNEL_ROUND_1

---

### Phase 3: Progressive Constraint Funnel (50-80+ Sketches)

**Purpose:** Systematic parametric testing across all 4 axes to identify winning combinations

**Four Rounds of Exploration:**

#### Round 1: Composition Exploration (8 sketches)
- **Fix:** L1/P1/S1 (baseline light/palette/style)
- **Vary:** Test all C1-C8 compositions
- **Process:**
  - Text AI: narrative + C# token + L1/P1/S1 tokens + "sketch quality"
  - Image AI: generate
  - Tag with composition code
- **Select:** 2-3 winning compositions (e.g., C1, C4, C7)

#### Round 2: Light Exploration (~16-24 sketches)
- **Fix:** P1/S1 (baseline palette/style)
- **Vary:** For EACH selected composition, test all L1-L8
- **Example:** If selected C1, C4, C7 → test 3×8 = 24 light variants
- **Select:** 2-3 best lights per composition

#### Round 3: Palette Exploration (~16-32 sketches)
- **Fix:** S1 (baseline style)
- **Vary:** For EACH (C#, L#) pair, test all P1-P8
- **Example:** If 4 (composition, light) pairs → 4×8 = 32 palette tests
- **Select:** 2-3 best palettes per (C#, L#) pair

#### Round 4: Style Exploration (~8-24 sketches)
- **Vary:** For EACH (C#, L#, P#) triple, test S1-S10 (or subset)
- **Select:** Final winning variants (5-8 complete combinations)

**Total:** ~50-80 sketches across 4 rounds
**Output:** 5-8 winning (C#, L#, P#, S#) combinations
**State Transition:** → VARIANT_MATRIX

---

### Phase 4: Variant Matrix Formalization

**Purpose:** Formalize winning combinations into structured variant matrix

**Process:**
1. System auto-populates variant matrix table from funnel winners:

| Variant | Composition | Light | Palette | Style |
|---------|-------------|-------|---------|-------|
| V1      | C1          | L7    | P1      | S5    |
| V2      | C4          | L5    | P3      | S3    |
| V3      | C6          | L4    | P7      | S2    |
| ...     | ...         | ...   | ...     | ...   |

2. User reviews and can adjust if needed
3. Matrix is recorded and comparable across anchors

**Output:** Pre-planned variant matrix (5-8 variants)
**State Transition:** → VARIANT_GENERATION

---

### Phase 5: High-Quality Variant Generation (Iteration Loop)

**Purpose:** Generate final-quality images for each variant through prompt iteration

**Two-Stage Prompt Construction:**

**Stage 1: Text AI - Prompt Generation**
- **Input:**
  - Base narrative (from Phase 2)
  - Parametric tokens (C#/L#/P#/S# from variant matrix)
  - Phase indicator (final variant, not sketch)
- **Process:**
  - Text AI receives instruction: "Generate image prompt by combining narrative with technical parameters"
  - Synthesizes narrative + token strings into cohesive prompt
- **Output:**
  - Generated prompt blending narrative + parameters
  - Example: "A cold northern lake town built on wooden pylons (narrative), low angle shot looking upward, towering vertical structures (C4), overcast sky, diffused soft light (L7), slate grey, pine green (P1), atmospheric impression, loose brushwork (S5)"

**Stage 2: Image AI - Image Generation**
- **Input:** Generated prompt from Stage 1 + "high quality, detailed, finished artwork"
- **Output:** Generated image

**Iteration Cycle (per variant):**

```
For each variant (e.g., V1: C1/L7/P1/S5):

v1: Initial Generation
├─ Text AI: narrative + C1/L7/P1/S5 tokens
├─ Image AI: generate
├─ Review: "Not quite right"
└─ Save: prompt v1 + image + notes

v2: First Refinement
├─ Adjust Text AI instruction (e.g., "emphasize atmosphere more")
├─ Image AI: regenerate
├─ Review: "Better, but..."
└─ Save: prompt v2 + image + notes

v3: Second Refinement
├─ Further adjust Text AI instruction
├─ Image AI: regenerate
├─ Review: "Perfect!" (intuitive/emotional decision)
└─ Save: prompt v3 + image + MARK AS KEEPER
```

**Full History Tracking:**
- Every prompt version (v1, v2, v3, ...) saved
- All generated images (including "failures") saved
- Notes on what changed and why
- Final "keeper" marked

**Stop Criteria:** Emotional/intuitive ("feels right")

**Output:** 5-8 completed variants, each with full iteration history
**State Transition:** → PORTFOLIO_SELECTION

---

### Phase 6: Final Portfolio Selection

**Purpose:** Select final 3-8 variants for anchor portfolio

**Process:**
1. Review all completed variants (5-8 candidates)
2. Select 3-8 for final portfolio based on:
   - Intuitive/emotional response
   - Portfolio coverage/variety
   - Atlas cohesion considerations
3. Write final narrative visualizations if needed
4. Document final AI prompts

**Output:** Complete anchor profile with 3-8 portfolio variants
**State Transition:** → COMPLETE

---

## Data Model

### Core Entities

**REGION**
- `id`, `name`, `description`
- Contains: 5-10 primary anchors, 5-15 secondary anchors
- Metadata: creation_date, status

**ANCHOR**
- `id`, `name`, `region_id`
- Constants: lore, geography, scale, material_logic
- `base_narrative` (prose)
- `status`: draft | rough_sketches | funnel_r1 | funnel_r2 | funnel_r3 | funnel_r4 | variant_matrix | variant_generation | portfolio_selection | complete
- Relationships: belongs_to Region, has_many Sketches, has_many Variants

**SKETCH** (Phases 2 & 3 outputs)
- `id`, `anchor_id`
- `phase`: rough | funnel_r1 | funnel_r2 | funnel_r3 | funnel_r4
- `composition_code` (C#), `light_code` (L#), `palette_code` (P#), `style_code` (S#)
- `prompt_text` (full-text searchable)
- `image_url`, `created_at`
- `selected` (boolean - winner or not)
- `notes`

**VARIANT** (Phase 4 matrix entries)
- `id`, `anchor_id`, `variant_number` (V1-V8)
- `composition_code`, `light_code`, `palette_code`, `style_code`
- `status`: planned | iterating | complete
- Relationships: has_many PromptVersions, has_one FinalImage

**PROMPT_VERSION** (Phase 5 iteration history)
- `id`, `variant_id`, `version_number` (v1, v2, v3, ...)
- `prompt_text` (full-text searchable)
- `text_ai_instruction` (how Text AI was prompted to generate this)
- `image_url`, `created_at`
- `is_keeper` (boolean)
- `notes` (what changed, why)

### Search Capabilities

- **Full-text search** across `prompt_text` in Sketches and PromptVersions
- **Filter by:** region, anchor, C#/L#/P#/S# codes, phase, status
- **Find iterations:** "show all v3+ prompts" or "which prompts mention 'weathered timber'"

---

## Application State Machine

```
Anchor States:

DRAFT
  ↓ (define constants, write narrative)
ROUGH_SKETCHES
  ↓ (generate 20-40 B&W thumbnails)
FUNNEL_ROUND_1
  ↓ (test compositions, select 2-3)
FUNNEL_ROUND_2
  ↓ (test lights for selected compositions)
FUNNEL_ROUND_3
  ↓ (test palettes for selected C#/L# pairs)
FUNNEL_ROUND_4
  ↓ (test styles for selected C#/L#/P# triples)
VARIANT_MATRIX
  ↓ (formalize 5-8 winning combinations)
VARIANT_GENERATION
  ↓ (iterate on each variant until satisfied)
PORTFOLIO_SELECTION
  ↓ (select final 3-8 for portfolio)
COMPLETE
```

---

## Key Workflows

### 1. Create New Anchor
- User picks region, creates anchor
- Fills in constants (lore, geography)
- Writes base narrative
- State: DRAFT → ROUGH_SKETCHES

### 2. Generate Rough Sketches
- System generates 20-40 B&W sketches
- Text AI: narrative → prompts (limited C#/L# variation)
- Image AI: sketches
- User reviews, identifies promising shapes
- State: ROUGH_SKETCHES → FUNNEL_ROUND_1

### 3. Run Progressive Funnel
- Round 1: Test compositions → select 2-3
- Round 2: Test lights → select 2-3 per composition
- Round 3: Test palettes → select 2-3 per (C#, L#) pair
- Round 4: Test styles → finalize 5-8 winners
- State: FUNNEL_ROUND_1 → ... → FUNNEL_ROUND_4 → VARIANT_MATRIX

### 4. Generate High-Quality Variants
- For each variant in matrix:
  - Iterate on prompt generation (v1, v2, v3, ...)
  - Text AI combines narrative + parameters
  - Image AI generates image
  - Save full history
  - Mark keeper when satisfied (intuitive decision)
- State: VARIANT_MATRIX → VARIANT_GENERATION → PORTFOLIO_SELECTION

### 5. Finalize Portfolio
- Review all completed variants
- Select 3-8 for final portfolio (emotional/intuitive)
- State: PORTFOLIO_SELECTION → COMPLETE

---

## Key Principles

1. **Anchors are independent:** Work on any anchor in any order, no dependencies
2. **Systematic exploration:** Progressive constraint funnel prevents combinatorial explosion
3. **Full history tracking:** All iterations saved for learning and reference
4. **Two-stage AI:** Text AI generates prompts, Image AI generates images (separate, independent)
5. **Narrative-first:** Prose written before prompts, prompts generated FROM narrative
6. **Hybrid prompts:** Generative (from narrative) + Parametric (from C#/L#/P#/S# tokens)
7. **Intuitive selection:** Emotional/"feels right" decision-making, not rubric-based
8. **Iteration at prompt generation:** When image isn't right, iterate on how Text AI combines narrative + parameters
9. **Personal reference:** Built for solo worldbuilding use, prioritizes accessibility and searchability over polish

---

## Integration with Existing Methodology

This workflow integrates with and extends the existing methodology in `docs/concept/`:

- **Respects anchor constants:** Phase 1 enforces lore, geography, scale, material constraints
- **Implements rough sketch system:** Phase 2 delivers the required 20-40 thumbnails
- **Uses variant matrix:** Phase 4 creates the pre-planned, recorded, comparable matrix
- **Applies 4 orthogonal axes:** All phases use C#/L#/P#/S# codes from composition.md, light.md, palette.md, style.md
- **Maintains evaluation criteria:** Portfolio selection considers lore resonance, emotional clarity, visual uniqueness, readability, atlas cohesion

---

## Next Steps

1. Define documentation standards and conventions
2. Create detailed pipeline.md documenting the production engine
3. Adapt existing commands/skills to anchor-centric workflows
4. Update CLAUDE.md with workflow expectations and TDD requirements
5. Implement data model and application logic
