# Production Engine Pipeline

**Status:** active
**Last Updated:** 2025-12-21
**Related:** @engine.md, @general.md, @variant-matrix.md, @rough-sketch.md

## Overview

The production engine pipeline defines the systematic workflow for transforming conceptual anchors into complete visual-narrative atlas entries. This is a 6-phase process that combines systematic exploration, AI-assisted generation, and intuitive artistic selection.

## Pipeline Architecture

The pipeline operates on **anchors** as the primary work unit. Each anchor progresses through 6 phases independently, allowing flexible, inspiration-driven work patterns.

```
Phase 1: Anchor Definition
    ↓
Phase 2: Rough Sketch System (20-40 B&W thumbnails)
    ↓
Phase 3: Progressive Constraint Funnel (50-80+ parametric tests)
    ↓
Phase 4: Variant Matrix Formalization (5-8 winners)
    ↓
Phase 5: High-Quality Variant Generation (iteration to perfection)
    ↓
Phase 6: Portfolio Selection (final 3-8 variants)
```

## AI Integration Architecture

The system uses **two independent AI assistants**:

### Text AI (Prompt Generation)
- **Purpose:** Generate image prompts from narrative + parametric codes
- **Input:** Base narrative (prose) + C#/L#/P#/S# token strings
- **Output:** Synthesized prompt blending narrative intent with technical parameters
- **Iteration:** Refine HOW Text AI combines elements, not manual prompt editing

### Image AI (Image Generation)
- **Purpose:** Generate images from prompts
- **Input:** Prompt from Text AI + phase modifiers (sketch, exploration, final)
- **Output:** Generated images
- **Iteration:** Regenerate from refined prompts

**Key Principle:** Narrative comes FIRST. Prompts are generated FROM narrative, not written before it.

## Phase-by-Phase Breakdown

### Phase 1: Anchor Definition

**Purpose:** Establish anchor identity and constants

**State:** `DRAFT` → `ROUGH_SKETCHES`

**Process:**
1. User selects region and creates new anchor
2. Define **anchor constants** (never change):
   - Lore identity (canon, cultural ownership, narrative role)
   - Geographic truth (terrain, orientation)
   - Scale relationships
   - Cultural material logic (wood/stone/metal)
3. Define mood & atmosphere by state/age
4. Write **base narrative** (prose passage describing the anchor)
5. Initial planning for composition/light/palette/style preferences

**Deliverables:**
- Anchor constants documented
- Base narrative written
- Ready for exploration

**AI Integration:** None (human-driven conceptual work)

---

### Phase 2: Rough Sketch System

**Purpose:** Shape and silhouette discovery through rapid B&W exploration

**State:** `ROUGH_SKETCHES`

**Process:**
1. Generate 20-40 quick thumbnails:
   - **Style Limitation:** Black/white or 3-value only
   - **Focus:** Anchor shape + loose binding with `C#` and `L#`
   - **Speed:** 30-90 seconds per sketch
2. For each sketch:
   - Text AI: narrative + C# token + L# token + "quick sketch, b&w"
   - Image AI: generate thumbnail
   - Auto-tag with C# and L# codes
3. User reviews to identify:
   - Promising shapes/silhouettes
   - Strong compositions
   - Effective lighting states
   - Weak ideas to discard

**Deliverables:**
- 20-40 tagged B&W sketches
- Notes on winning vs. weak approaches
- Shape/composition insights

**AI Integration:**
- Text AI generates 20-40 simple prompts
- Image AI generates B&W thumbnails
- No iteration (single-pass exploration)

**Transition:** User identifies promising directions → `FUNNEL_ROUND_1`

---

### Phase 3: Progressive Constraint Funnel

**Purpose:** Systematic parametric testing across all 4 axes to identify winning combinations

**State:** `FUNNEL_ROUND_1` → `FUNNEL_ROUND_2` → `FUNNEL_ROUND_3` → `FUNNEL_ROUND_4`

**Four Rounds of Progressive Narrowing:**

#### Round 1: Composition Exploration (8 sketches)
- **Fix:** L1/P1/S1 (baseline light/palette/style)
- **Vary:** Test all `C1-C8` compositions
- **Process:**
  - Text AI: narrative + C# token + L1/P1/S1 tokens + "sketch quality"
  - Image AI: generate
  - Auto-tag with composition code
- **Select:** 2-3 winning compositions (e.g., C1, C4, C7)
- **State:** `FUNNEL_ROUND_1` → `FUNNEL_ROUND_2`

#### Round 2: Light Exploration (~16-24 sketches)
- **Fix:** P1/S1 (baseline palette/style)
- **Vary:** For EACH selected composition, test all `L1-L8`
- **Example:** If selected C1, C4, C7 → test 3×8 = 24 light variants
- **Select:** 2-3 best lights per composition
- **State:** `FUNNEL_ROUND_2` → `FUNNEL_ROUND_3`

#### Round 3: Palette Exploration (~16-32 sketches)
- **Fix:** S1 (baseline style)
- **Vary:** For EACH (C#, L#) pair, test all `P1-P8`
- **Example:** If 4 (composition, light) pairs → 4×8 = 32 palette tests
- **Select:** 2-3 best palettes per (C#, L#) pair
- **State:** `FUNNEL_ROUND_3` → `FUNNEL_ROUND_4`

#### Round 4: Style Exploration (~8-24 sketches)
- **Vary:** For EACH (C#, L#, P#) triple, test `S1-S10` (or subset)
- **Select:** Final winning variants (5-8 complete combinations)
- **State:** `FUNNEL_ROUND_4` → `VARIANT_MATRIX`

**Total:** ~50-80 sketches across 4 rounds

**Deliverables:**
- 5-8 winning (C#, L#, P#, S#) combinations
- Exploration history showing what worked/didn't
- Data for variant matrix

**AI Integration:**
- Text AI generates prompts for each round systematically
- Image AI generates sketch-quality images
- No iteration within rounds (single-pass per combination)

**Transition:** 5-8 winners identified → `VARIANT_MATRIX`

---

### Phase 4: Variant Matrix Formalization

**Purpose:** Formalize winning combinations into structured variant matrix

**State:** `VARIANT_MATRIX`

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

**Deliverables:**
- Pre-planned variant matrix (5-8 variants)
- Each variant is a specific (C#, L#, P#, S#) combination

**AI Integration:** None (organizational step)

**Transition:** Matrix confirmed → `VARIANT_GENERATION`

---

### Phase 5: High-Quality Variant Generation

**Purpose:** Generate final-quality images for each variant through prompt iteration

**State:** `VARIANT_GENERATION`

**Process:**

For each variant (e.g., V1: C1/L7/P1/S5):

**Two-Stage Prompt Construction:**

**Stage 1: Text AI - Prompt Generation**
- Input:
  - Base narrative (from Phase 1)
  - Parametric tokens (C1/L7/P1/S5 from @composition.md, @light.md, @palette.md, @style.md)
  - Instruction: "Generate image prompt by combining narrative with technical parameters"
- Process: Text AI synthesizes narrative + tokens into cohesive prompt
- Output: Blended prompt
  - Example: "A cold northern lake town built on wooden pylons (narrative), distant establishing view, vast landscape, atmospheric depth (C1), overcast sky, diffused soft light (L7), slate grey, pine green, cold tones (P1), atmospheric impression, loose brushwork (S5)"

**Stage 2: Image AI - Image Generation**
- Input: Generated prompt + "high quality, detailed, finished artwork"
- Output: Generated image

**Iteration Cycle:**

```
v1: Initial Generation
├─ Text AI: narrative + C1/L7/P1/S5 tokens
├─ Image AI: generate
├─ Review: "Not quite right"
└─ Save: prompt v1 + image + notes

v2: First Refinement
├─ Adjust Text AI instruction (e.g., "emphasize atmosphere more")
├─ Text AI: regenerate prompt
├─ Image AI: regenerate image
├─ Review: "Better, but..."
└─ Save: prompt v2 + image + notes

v3: Second Refinement
├─ Further adjust Text AI instruction
├─ Text AI: regenerate prompt
├─ Image AI: regenerate image
├─ Review: "Perfect!" (intuitive/emotional decision)
└─ Save: prompt v3 + image + MARK AS KEEPER
```

**Full History Tracking:**
- Every prompt version (v1, v2, v3, ...) saved
- All generated images (including "failures") saved
- Notes on what changed and why
- Final "keeper" marked

**Stop Criteria:** Emotional/intuitive ("feels right")

**Deliverables:**
- 5-8 completed variants, each with:
  - Full iteration history (all prompt versions)
  - All generated images
  - Final "keeper" image marked
  - Notes on refinement process

**AI Integration:**
- Text AI iteratively generates prompts (main iteration point)
- Image AI regenerates from refined prompts
- Heavy iteration until satisfaction

**Transition:** All variants have keepers → `PORTFOLIO_SELECTION`

---

### Phase 6: Portfolio Selection

**Purpose:** Select final 3-8 variants for anchor portfolio

**State:** `PORTFOLIO_SELECTION` → `COMPLETE`

**Process:**
1. Review all completed variants (5-8 candidates with keepers)
2. Select 3-8 for final portfolio based on:
   - Intuitive/emotional response ("does it feel right?")
   - Portfolio coverage/variety
   - Atlas cohesion considerations
3. Write final narrative visualizations if needed
4. Document final AI prompts for each portfolio variant

**Deliverables:**
- Complete anchor profile with 3-8 portfolio variants
- Each portfolio variant includes:
  - Final image
  - Final refined prompt
  - Narrative visualization (prose)
  - Full iteration history (archived but accessible)

**AI Integration:** None (curatorial decision)

**Transition:** Portfolio finalized → `COMPLETE`

---

## State Machine

```
Anchor States:

DRAFT
  ↓ [constants defined, narrative written]
ROUGH_SKETCHES
  ↓ [20-40 B&W sketches generated, shapes identified]
FUNNEL_ROUND_1
  ↓ [compositions tested, 2-3 selected]
FUNNEL_ROUND_2
  ↓ [lights tested for compositions, 2-3 per composition selected]
FUNNEL_ROUND_3
  ↓ [palettes tested for (C#, L#) pairs, 2-3 per pair selected]
FUNNEL_ROUND_4
  ↓ [styles tested for (C#, L#, P#) triples, 5-8 winners finalized]
VARIANT_MATRIX
  ↓ [matrix formalized and confirmed]
VARIANT_GENERATION
  ↓ [all variants iterated to "keeper" status]
PORTFOLIO_SELECTION
  ↓ [3-8 final variants selected]
COMPLETE
```

## Key Principles

1. **Anchors are independent:** Work on any anchor in any order
2. **Narrative-first:** Write prose before generating prompts
3. **Progressive narrowing:** Funnel prevents combinatorial explosion (5,120 → ~80 → 5-8 → 3-8)
4. **Two-stage AI:** Text AI generates prompts, Image AI generates images (separate, independent)
5. **Hybrid prompts:** Generative (from narrative) + Parametric (from C#/L#/P#/S# tokens)
6. **Iteration at prompt generation:** Refine HOW Text AI combines elements
7. **Full history:** All iterations saved for learning and reference
8. **Intuitive selection:** Emotional/"feels right" decision-making, not rubric-based
9. **Systematic exploration:** Phase 3 funnel is disciplined; Phase 5 iteration is flexible

## Integration with Existing Methodology

This pipeline implements and extends the concepts in:
- @engine.md - Modular production pipeline definition
- @general.md - Anchor profile template and structure
- @variant-matrix.md - Pre-planned variant testing framework
- @rough-sketch.md - 20-40 thumbnail requirement
- @composition.md, @light.md, @palette.md, @style.md - Token string definitions

## Tooling Requirements

### Text AI Integration
- API or service for generating prompts from structured input
- Ability to incorporate narrative + parametric tokens
- Iteration mechanism for refining generation instructions

### Image AI Integration
- API or service for generating images from prompts
- Support for quality modifiers (sketch vs. final)
- Batch generation capability for funnel rounds

### Storage
- Database for anchors, sketches, variants, prompt versions
- File storage for images
- Full-text search on prompt content

### Workflow Engine
- State machine implementation
- Phase transition logic
- Progress tracking per anchor

### User Interface
- Anchor management (CRUD)
- Phase navigation
- Image review and selection
- Iteration controls
- Search interface

## Success Metrics

Per anchor:
- **Phase 2:** 20-40 sketches generated
- **Phase 3:** ~50-80 funnel tests completed, 5-8 winners identified
- **Phase 4:** Variant matrix populated
- **Phase 5:** All variants have keeper images
- **Phase 6:** 3-8 final portfolio variants selected

Per project:
- All anchors reach `COMPLETE` state
- Cross-anchor cohesion validated
- Full iteration history preserved
- Searchable prompt knowledge base built
