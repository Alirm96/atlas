# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Artistic Atlas is a web application for producing systematic visual-narrative atlases. The system implements a modular production pipeline where geographic/thematic regions are decomposed into **anchors** (visual nodes like landmarks or motifs), systematically explored across artistic dimensions through AI-assisted variant testing.

**Current Phase:** Documentation and foundation (preparing for implementation)

## Tech Stack

### Backend
- **Language:** TypeScript
- **Framework:** NestJS
- **ORM:** TypeORM
- **Database:** PostgreSQL
- **Testing:** Jest
- **Architecture:** Workflow engine + AI integration layer

### Frontend
- **Language:** TypeScript
- **Framework:** React
- **State Management:** TanStack Query
- **Testing:** Jest
- **UI Focus:** Anchor/variant management, image galleries, progressive funnel interface

### AI Integration
- **Text AI:** Prompt generation (narrative + parametric tokens → image prompts)
- **Image AI:** Image generation (prompts → images)

## Development Practices

### Test-Driven Development (Pragmatic Approach)

Follow pragmatic TDD with test levels:

**Unit Tests (Test-First Required)**
- Business logic and utilities
- Write test before implementation
- RED → GREEN → REFACTOR cycle
- Mock external dependencies

**Integration Tests (Test-First Recommended)**
- API endpoints
- Database operations
- Workflow engine state transitions
- Can write tests alongside implementation

**E2E Tests (After Implementation)**
- Critical user workflows
- Phase progression
- AI integration flows
- Write after feature implementation

**Testing Pyramid:**
- Many unit tests (fast, isolated)
- Some integration tests (DB, API)
- Few E2E tests (full workflows)

**Coverage Target:** 70%+ overall

### Documentation Standards

Follow minimal standards defined in `docs/standards/documentation-standards.md`:
- **File naming:** lowercase-with-hyphens.md
- **Cross-references:** Use `@filename.md` format
- **Axis codes:** Backticks for `C1`, `L7`, `P1`, `S5`
- **Front matter:** Optional but recommended (Status, Last Updated, Related)

## Production Pipeline (6 Phases)

Complete details in `docs/concept/pipeline.md`. Overview:

### Phase 1: Anchor Definition
- Define anchor constants (lore, geography, scale)
- Write base narrative (prose)
- State: `DRAFT` → `ROUGH_SKETCHES`

### Phase 2: Rough Sketch System
- Generate 20-40 B&W thumbnails
- Focus on shape/silhouette discovery
- Tag with `C#` and `L#` codes
- State: `ROUGH_SKETCHES` → `FUNNEL_ROUND_1`

### Phase 3: Progressive Constraint Funnel
- **Round 1:** Test compositions (C1-C8) → select 2-3
- **Round 2:** Test lights (L1-L8) for selected compositions → select 2-3 per composition
- **Round 3:** Test palettes (P1-P8) for selected (C#, L#) pairs → select 2-3 per pair
- **Round 4:** Test styles (S1-S10) for selected (C#, L#, P#) triples → finalize 5-8 winners
- Total: ~50-80 sketches
- State: `FUNNEL_ROUND_1` → ... → `FUNNEL_ROUND_4` → `VARIANT_MATRIX`

### Phase 4: Variant Matrix Formalization
- Formalize 5-8 winning combinations into matrix table
- Pre-planned, recorded, comparable across anchors
- State: `VARIANT_MATRIX` → `VARIANT_GENERATION`

### Phase 5: High-Quality Variant Generation
- For each variant: iterate on prompt generation until "feels right"
- **Two-stage AI:**
  1. Text AI: narrative + C#/L#/P#/S# tokens → prompt
  2. Image AI: prompt → image
- Save full iteration history (all prompt versions, all images)
- State: `VARIANT_GENERATION` → `PORTFOLIO_SELECTION`

### Phase 6: Portfolio Selection
- Select final 3-8 variants for anchor portfolio
- Intuitive/emotional selection
- State: `PORTFOLIO_SELECTION` → `COMPLETE`

## Data Model Summary

**Key Entities:**
- `Region` - Contains 5-10 primary anchors
- `Anchor` - Main work unit, progresses through pipeline states
- `Sketch` - Phase 2 & 3 outputs (rough sketches, funnel tests)
- `Variant` - Phase 4 matrix entries (5-8 per anchor)
- `PromptVersion` - Phase 5 iteration history (v1, v2, v3... per variant)

**State Machine:**
```
DRAFT → ROUGH_SKETCHES → FUNNEL_ROUND_1 → FUNNEL_ROUND_2 →
FUNNEL_ROUND_3 → FUNNEL_ROUND_4 → VARIANT_MATRIX →
VARIANT_GENERATION → PORTFOLIO_SELECTION → COMPLETE
```

**Search Requirement:** Full-text search on `prompt_text` across Sketches and PromptVersions

## The Four Orthogonal Axes

Every anchor is tested across combinations of:

| Axis | Codes | Purpose |
|------|-------|---------|
| Composition | C1-C8 | Camera angle, framing, spatial relationships |
| Light & Time | L1-L8 | Lighting state, time of day, atmosphere |
| Palette | P1-P8 | Color families, material logic |
| Style | S1-S10 | Artistic medium and rendering approach |

**Token strings** for each axis are defined in:
- `docs/concept/composition.md` - C1-C8 definitions
- `docs/concept/light.md` - L1-L8 definitions
- `docs/concept/palette.md` - P1-P8 definitions
- `docs/concept/style.md` - S1-S10 definitions

## AI Prompt Engineering Patterns

### Narrative-First Principle
1. Write base narrative (prose) first
2. Prompts are generated FROM narrative, not written before it
3. Text AI combines narrative + parametric tokens

### Two-Stage Generation
**Stage 1 - Text AI (Prompt Generation):**
- Input: narrative + C#/L#/P#/S# token strings
- Output: Synthesized prompt
- Example: "A cold northern lake town built on wooden pylons (narrative), distant establishing view, atmospheric depth (C1), overcast sky, diffused light (L7), slate grey, pine green (P1), atmospheric impression, loose brushwork (S5)"

**Stage 2 - Image AI (Image Generation):**
- Input: Prompt from Stage 1 + phase modifiers
- Phase modifiers:
  - Phase 2: + "quick sketch, black and white"
  - Phase 3: + "sketch quality, exploration"
  - Phase 5: + "high quality, detailed, finished artwork"

### Iteration Pattern
When image doesn't feel right:
1. **Don't** manually edit the prompt
2. **Do** refine how Text AI combines narrative + tokens
3. Adjust Text AI instruction (e.g., "emphasize atmosphere more")
4. Regenerate prompt → regenerate image
5. Save full version history (v1, v2, v3...)

## Key Files

**Documentation:**
- `docs/concept/pipeline.md` - **Complete 6-phase workflow**
- `docs/concept/engine.md` - Modular production pipeline definition
- `docs/concept/general.md` - Anchor profile template with example
- `docs/standards/documentation-standards.md` - Documentation conventions
- `docs/plans/2025-12-21-application-workflows-design.md` - Complete design document

**Axis Definitions:**
- `docs/concept/composition.md` - C1-C8 with token strings
- `docs/concept/light.md` - L1-L8 with token strings
- `docs/concept/palette.md` - P1-P8 with token strings
- `docs/concept/style.md` - S1-S10 with token strings

**Methodology:**
- `docs/concept/variant-matrix.md` - Variant testing framework
- `docs/concept/rough-sketch.md` - Thumbnail sketch requirements

## Working with Anchors

When implementing anchor-related features:

### Anchor Constants (Never Change)
- Geographic truth (terrain, orientation)
- Lore constraints
- Scale relationships
- Cultural material logic (wood/stone/metal)

### Variable Dimensions (Systematically Explored)
- Composition Axis (`C1-C8`)
- Light & Time Axis (`L1-L8`)
- Palette & Material Axis (`P1-P8`)
- Style & Medium Axis (`S1-S10`)

### Workflow Engine Requirements
- Implement state machine for anchor progression
- Validate state transitions
- Track progress metrics per phase
- Enable phase navigation UI

### AI Integration Requirements
- **Text AI:** API for prompt generation from structured input
- **Image AI:** API for image generation from prompts
- Batch generation for funnel rounds (50-80 images)
- Iteration mechanism for prompt refinement

### Storage Requirements
- Database: Anchors, sketches, variants, prompt versions
- File storage: Images (all iterations)
- Full-text search: Prompt content
- Metadata: Tags, selection status, notes

## Key Principles

1. **Anchors are independent** - Work on any anchor in any order
2. **Narrative-first** - Write prose before generating prompts
3. **Progressive narrowing** - Funnel prevents combinatorial explosion (5,120 → ~80 → 5-8 → 3-8)
4. **Two-stage AI** - Text AI generates prompts, Image AI generates images
5. **Hybrid prompts** - Generative (from narrative) + Parametric (from C#/L#/P#/S# tokens)
6. **Iteration at prompt generation** - Refine HOW Text AI combines elements
7. **Full history** - All iterations saved for learning and reference
8. **Intuitive selection** - Emotional/"feels right" decision-making
9. **Systematic exploration** - Phase 3 funnel is disciplined; Phase 5 iteration is flexible
10. **Test-first** - Write tests before implementation (unit tests required, integration recommended)
