# User Workflow Guides

Complete walkthroughs for the AI Artistic Atlas production pipeline.

## Overview

These guides walk you through the complete anchor production workflow, from initial concept to final portfolio. Each guide corresponds to a specific phase in the 6-phase pipeline.

**Recommended Reading Order:**
1. Creating an Anchor (Phases 1-2)
2. Running the Progressive Funnel (Phase 3)
3. Variant Iteration (Phase 5)
4. Portfolio Selection (Phase 6)

## Workflow Guides

### [Creating an Anchor](creating-anchor.md)

**Phases:** 1 (Anchor Definition) + 2 (Rough Sketch System)

**States:** DRAFT → ROUGH_SKETCHES

**What you'll do:**
- Define anchor constants (lore, geography, materials)
- Write base narrative (prose passage)
- Generate 20-40 rough B&W sketches for shape discovery
- Review for promising shapes and silhouettes

**Time:** ~30-60 minutes

**Key Outcomes:**
- Anchor established with complete narrative
- Shape/silhouette options explored
- Ready for systematic testing

---

### [Running the Progressive Funnel](running-progressive-funnel.md)

**Phase:** 3 (Progressive Constraint Funnel)

**States:** FUNNEL_ROUND_1 → FUNNEL_ROUND_2 → FUNNEL_ROUND_3 → FUNNEL_ROUND_4 → VARIANT_MATRIX

**What you'll do:**
- **Round 1:** Test compositions (C1-C8) → Select 2-3
- **Round 2:** Test lights (L1-L8) per composition → Select 2-3 per
- **Round 3:** Test palettes (P1-P8) per (C#, L#) pair → Select 2-3 per
- **Round 4:** Test styles (S1-S10) per (C#, L#, P#) triple → Select 5-8 total winners

**Time:** ~2.5-3.5 hours (can be split across sessions)

**Key Outcomes:**
- Tested ~270 parametric combinations
- Narrowed from 5,120 possibilities to 5-8 winners
- Variant matrix established

**Strategy Tips:**
- Trust the systematic process
- Aim for diversity in selections
- Final round is the hardest cut - be selective

---

### [Variant Iteration](variant-iteration.md)

**Phase:** 5 (High-Quality Variant Generation)

**State:** VARIANT_GENERATION

**What you'll do:**
- Select a variant from the matrix
- Generate initial version (v1)
- Review and identify improvements
- Refine Text AI instruction (how to combine elements)
- Generate v2, v3, etc. until satisfied
- Repeat for all variants (5-8 total)

**Time:** ~1-2 hours (10-20 min per variant)

**Key Outcomes:**
- All variants iterated to high-quality final images
- 2-6 versions per variant (avg 3)
- Complete iteration history preserved

**Key Principle:**
- You refine the *instruction* to Text AI, not the prompt itself
- Text AI synthesizes narrative + codes based on your guidance

---

### [Portfolio Selection](portfolio-selection.md)

**Phase:** 6 (Portfolio Selection)

**States:** PORTFOLIO_SELECTION → COMPLETE

**What you'll do:**
- Review all final variants together
- Select 3-8 for final portfolio
- Order variants for presentation
- Add titles and metadata (optional)
- Preview portfolio
- Mark anchor complete

**Time:** ~45-70 minutes

**Key Outcomes:**
- Curated portfolio of 3-8 variants
- Cohesive representation of anchor
- Anchor marked COMPLETE
- Full iteration history preserved

**Philosophy:**
- Quality over quantity
- Each variant must justify its inclusion
- Portfolio should feel unified

---

## Complete Anchor Timeline

**Typical timeline for one anchor:**

| Phase | Time | Sessions |
|-------|------|----------|
| 1-2: Creating Anchor | 30-60 min | 1 session |
| 3: Progressive Funnel | 2.5-3.5 hrs | 2-4 sessions |
| 5: Variant Iteration | 1-2 hrs | 1-2 sessions |
| 6: Portfolio Selection | 45-70 min | 1 session |
| **Total** | **5-7 hours** | **5-8 sessions** |

**Calendar time:** 1-2 weeks (working at comfortable pace)

---

## Understanding the Pipeline

### The 6 Phases

```
Phase 1: Anchor Definition
   ↓
Phase 2: Rough Sketch System (20-40 B&W thumbnails)
   ↓
Phase 3: Progressive Constraint Funnel (4 rounds, ~270 sketches)
   ↓
Phase 4: Variant Matrix Formalization (5-8 winners)
   ↓
Phase 5: High-Quality Variant Generation (iteration to perfection)
   ↓
Phase 6: Portfolio Selection (final 3-8 variants)
```

### The Progressive Funnel Explained

**Start:** 5,120 possible combinations (8 compositions × 8 lights × 8 palettes × 10 styles)

**Funnel Process:**
- Round 1: 8 compositions tested → 2-3 selected (~3× reduction)
- Round 2: 8 lights × 3 compositions (24 tests) → 4-9 pairs (~2× reduction)
- Round 3: 8 palettes × 8 pairs (64 tests) → 16-24 triples (~2× reduction)
- Round 4: 10 styles × 20 triples (200 tests) → 5-8 final (~3× reduction)

**End:** 5-8 winning combinations (~600× reduction overall)

**Why this works:**
- Systematic testing beats guessing
- Each round builds on previous winners
- Manageable decision points (not overwhelming)
- Discover surprising combinations

---

## State Machine Reference

Quick reference for anchor states:

| State | Phase | Description |
|-------|-------|-------------|
| `draft` | 1 | Defining constants and narrative |
| `rough_sketches` | 2 | 20-40 B&W thumbnail generation |
| `funnel_round_1` | 3 | Testing compositions |
| `funnel_round_2` | 3 | Testing lights |
| `funnel_round_3` | 3 | Testing palettes |
| `funnel_round_4` | 3 | Testing styles |
| `variant_matrix` | 4 | Formalizing winners |
| `variant_generation` | 5 | High-quality iteration |
| `portfolio_selection` | 6 | Final curation |
| `complete` | - | Anchor finished |

---

## Additional Resources

**Architecture Documentation:**
- [System Architecture](../architecture/system-architecture.md) - Technical overview
- [Database Schema](../architecture/database-schema.md) - Data model
- [API Design](../architecture/api-design.md) - REST endpoints
- [State Machine](../architecture/state-machine.md) - Detailed state transitions
- [AI Integration](../architecture/ai-integration.md) - Two-AI architecture

**Concept Documentation:**
- [Pipeline Overview](../concept/pipeline.md) - Complete pipeline definition
- [Composition](../concept/composition.md) - C1-C8 definitions
- [Light](../concept/light.md) - L1-L8 definitions
- [Palette](../concept/palette.md) - P1-P8 definitions
- [Style](../concept/style.md) - S1-S10 definitions

**Development:**
- [CLAUDE.md](../../CLAUDE.md) - Development guidance
- [Roadmap](../roadmap.md) - Project progress

---

## Getting Help

**Questions about workflows:**
- Review the relevant guide above
- Check the concept docs for C#/L#/P#/S# definitions
- Reference the pipeline overview

**Technical questions:**
- See architecture documentation
- Check API design for endpoint details
- Review state machine for transition rules

**Feedback:**
- Document issues or suggestions
- Iterate on workflow based on experience
