# Workflow: Running the Progressive Funnel

**Purpose:** Complete funnel walkthrough (Rounds 1-4)

**Phase:** Phase 3 (Progressive Constraint Funnel)

**State Transitions:** FUNNEL_ROUND_1 → FUNNEL_ROUND_2 → FUNNEL_ROUND_3 → FUNNEL_ROUND_4 → VARIANT_MATRIX

---

## Overview

The progressive funnel systematically narrows 5,120 possible combinations (8×8×8×10) down to 5-8 winners through 4 rounds of testing. Each round fixes previous winners and varies one parameter.

**The Funnel:**
- **Round 1:** Test compositions (C1-C8) → Select 2-3
- **Round 2:** Test lights (L1-L8) for each composition → Select 2-3 per composition
- **Round 3:** Test palettes (P1-P8) for each (C#, L#) pair → Select 2-3 per pair
- **Round 4:** Test styles (S1-S10) for each (C#, L#, P#) triple → Select 1-2 per triple

**Result:** 5-8 complete (C#, L#, P#, S#) combinations ready for high-quality iteration

---

## Funnel Round 1: Compositions

**Starting State:** FUNNEL_ROUND_1

**Goal:** Select 2-3 winning compositions

### Step 1: Start Round 1

**Screen:** Anchor View → Progressive Funnel tab

**UI shows:**
```
Progressive Funnel - Round 1: Compositions

Test all 8 composition options to find 2-3 winners

Fixed parameters:
  Light: L1 (baseline)
  Palette: P1 (baseline)
  Style: S1 (baseline)

Variable: Composition (C1-C8)
Expected sketches: 8
```

**Click "Start Round 1"**

### Step 2: Configure Round 1

**Baseline Selection:**
- **Light (L1):** Soft diffused
- **Palette (P1):** Neutral grayscale
- **Style (S1):** Clean sketch

These are fixed for Round 1 - only composition varies

**Start Generation:**
- Click "Generate Round 1 Sketches"
- 8 sketches queued (one per composition C1-C8)
- Progress: "Generating composition tests..."

### Step 3: Review Compositions

**Screen:** Round 1 Results

**8 sketches displayed:**
- C1: Front view
- C2: Side view
- C3: Three-quarter view
- C4: Aerial view
- C5: Low angle
- C6: Close-up detail
- C7: Wide establishing
- C8: Dramatic angle

**Evaluate:**
- Which compositions show the anchor best?
- Which reveal important relationships/scale?
- Which feel most compelling?

**Select 2-3 winners:**
- Click to toggle selection (green border)
- Must select 2-3 (enforced)
- Example: Select C3, C5, C7

### Step 4: Confirm Round 1 Selection

**Selected:**
- ✓ C3 (Three-quarter view)
- ✓ C5 (Low angle)
- ✓ C7 (Wide establishing)

**Click "Confirm Selection"**

**State Transition:** FUNNEL_ROUND_1 → FUNNEL_ROUND_2

---

## Funnel Round 2: Lights

**Starting State:** FUNNEL_ROUND_2

**Goal:** Select 2-3 winning lights for EACH selected composition

### Step 1: Start Round 2

**Screen:** Progressive Funnel - Round 2

**UI shows:**
```
Progressive Funnel - Round 2: Lights

Test 8 light options for each of your 3 selected compositions

Selected compositions: C3, C5, C7

Fixed parameters:
  Palette: P1 (baseline)
  Style: S1 (baseline)

Variable: Light (L1-L8) × 3 compositions
Expected sketches: 24 (8 lights × 3 compositions)
```

**Click "Start Round 2"**

### Step 2: Review Lights per Composition

**Generated:** 24 sketches organized by composition

**Section: C3 (Three-quarter view)**
- L1: Soft diffused
- L2: Strong direct
- L3: Back-lit
- L4: Side-lit
- L5: Golden hour
- L6: Overcast
- L7: Dramatic contrast
- L8: Moonlight/night

**Select 2-3 best lights for C3:**
- Example: L2, L5, L7 (strong direct, golden hour, dramatic contrast)

**Repeat for C5 and C7**

### Step 3: Confirm Round 2 Selections

**Selected:**
- C3: L2, L5, L7 (3 lights)
- C5: L1, L5, L6 (3 lights)
- C7: L4, L5 (2 lights)

**Total (C#, L#) pairs:** 8 combinations

**Click "Confirm Selection"**

**State Transition:** FUNNEL_ROUND_2 → FUNNEL_ROUND_3

---

## Funnel Round 3: Palettes

**Starting State:** FUNNEL_ROUND_3

**Goal:** Select 2-3 palettes for each (C#, L#) pair

### Step 1: Start Round 3

**Screen:** Progressive Funnel - Round 3

**UI shows:**
```
Progressive Funnel - Round 3: Palettes

Test 8 palette options for each of your 8 (C#, L#) pairs

Selected pairs:
  C3+L2, C3+L5, C3+L7
  C5+L1, C5+L5, C5+L6
  C7+L4, C7+L5

Fixed parameters:
  Style: S1 (baseline)

Variable: Palette (P1-P8) × 8 pairs
Expected sketches: 64 (8 palettes × 8 pairs)
```

**Click "Start Round 3"**

### Step 2: Review Palettes

**Generated:** 64 sketches organized by (C#, L#) pair

**Example: C3+L5 (Three-quarter + Golden hour)**
- P1: Neutral grayscale
- P2: Warm earth tones
- P3: Cool stone blues
- P4: Rich saturated
- P5: Muted pastels
- P6: High contrast B&W
- P7: Jewel tones
- P8: Monochrome sepia

**Select 2-3 palettes:**
- Example for C3+L5: P2, P4 (warm earth, rich saturated)

**Repeat for all 8 pairs**

### Step 3: Confirm Round 3 Selections

**Total (C#, L#, P#) triples:** ~16-24 combinations

**Click "Confirm Selection"**

**State Transition:** FUNNEL_ROUND_3 → FUNNEL_ROUND_4

---

## Funnel Round 4: Styles

**Starting State:** FUNNEL_ROUND_4

**Goal:** Select 1-2 styles per (C#, L#, P#) triple, resulting in 5-8 final winners

### Step 1: Start Round 4

**Screen:** Progressive Funnel - Round 4 (Final Round)

**UI shows:**
```
Progressive Funnel - Round 4: Styles (Final Round)

Test 10 style options for each of your 18 (C#, L#, P#) triples

This is the final round - selections become your variant matrix!

Variable: Style (S1-S10) × 18 triples
Expected sketches: 180 (10 styles × 18 triples)

IMPORTANT: Select 5-8 total winners across all triples
```

**Click "Start Round 4"**

### Step 2: Review Styles

**Generated:** 180 sketches organized by (C#, L#, P#) triple

**Example: C3+L5+P2 (Three-quarter + Golden hour + Warm earth)**
- S1: Clean sketch
- S2: Painterly detailed
- S3: Ink & wash
- S4: Digital concept art
- S5: Oil painting
- S6: Watercolor
- S7: Etching/engraving
- S8: Matte painting
- S9: Stylized illustration
- S10: Photorealistic

**Select 1-2 styles** (NOT per triple, but total)

### Step 3: Final Selection (5-8 Winners)

**Critical:** Select exactly 5-8 complete combinations across all triples

**UI enforces:**
- Minimum: 5 selections
- Maximum: 8 selections
- Counter shows: "Selected: 6 of 5-8"

**Example Final Selections:**
1. C3 + L5 + P2 + S2 (Three-quarter, golden hour, warm earth, painterly)
2. C3 + L5 + P4 + S5 (Three-quarter, golden hour, rich saturated, oil painting)
3. C3 + L7 + P2 + S2 (Three-quarter, dramatic, warm earth, painterly)
4. C5 + L5 + P2 + S7 (Low angle, golden hour, warm earth, etching)
5. C7 + L4 + P3 + S2 (Wide, side-lit, cool blues, painterly)
6. C7 + L5 + P2 + S8 (Wide, golden hour, warm earth, matte painting)

**6 winners selected**

### Step 4: Confirm Final Winners

**Review:**
- Each combination shown with its best sketch
- Side-by-side comparison
- Codes displayed: C3/L5/P2/S2, etc.

**Click "Finalize Variant Matrix"**

**Confirmation dialog:**
```
Create Variant Matrix?

You've selected 6 combinations. These will become your variants:
  V1: C3/L5/P2/S2
  V2: C3/L5/P4/S5
  V3: C3/L7/P2/S2
  V4: C5/L5/P2/S7
  V5: C7/L4/P3/S2
  V6: C7/L5/P2/S8

You can still make changes during variant generation.

[Cancel] [Create Variants]
```

**Click "Create Variants"**

**State Transition:** FUNNEL_ROUND_4 → VARIANT_MATRIX

---

## Result: Variant Matrix Created

**Screen:** Variant Matrix View

**6 variants created:**
- V1-V6 listed with codes
- Status: "planned"
- Ready for high-quality iteration

**Statistics:**
- Started with: 5,120 possible combinations (8×8×8×10)
- Tested: ~270 sketches across 4 rounds
- Selected: 6 winners (~0.1% of possibilities)

**What's Next:**
- High-quality variant generation (Phase 5)
- Iterate each variant to perfection
- See @variant-iteration.md

---

## Funnel Strategy Tips

**Round 1 (Compositions):**
- Look for compositions that reveal the anchor's essence
- Consider diversity (different angles/scales)
- Trust your instincts - emotional response matters

**Round 2 (Lights):**
- Light dramatically changes mood
- Don't over-select - fewer lights = fewer total combinations
- Golden hour (L5) is often a winner but don't default to it

**Round 3 (Palettes):**
- Palette + Light interaction is critical
- Warm palettes with golden hour can be redundant
- Cool palettes with dramatic light can be powerful

**Round 4 (Styles):**
- This is the final cut - be selective
- Aim for 5-8 total, not per triple
- Look for combinations that feel cohesive as a portfolio

**Overall:**
- Each round approximately 3× reduction (8 options → 2-3 selections)
- Total reduction: ~600× (5,120 → ~8)
- Trust the funnel - systematic testing beats guessing

---

## Time Investment

- **Round 1:** ~15-20 minutes (generation + review)
- **Round 2:** ~30-40 minutes (3× as many sketches)
- **Round 3:** ~45-60 minutes (8× as many sketches)
- **Round 4:** ~60-90 minutes (large batch + final decisions)

**Total:** 2.5-3.5 hours per anchor (can be split across sessions)

---

**Related Workflows:**
- @creating-anchor.md - Previous phase
- @variant-iteration.md - Next phase
- @portfolio-selection.md - Final selection
