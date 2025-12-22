# Workflow: Variant Iteration

**Purpose:** High-quality variant iteration (Phase 5)

**Phase:** Phase 5 (High-Quality Variant Generation)

**State:** VARIANT_GENERATION

---

## Overview

With your variant matrix established (5-8 winning combinations), you now iterate each variant to high-quality perfection. This phase uses the Text AI instruction field to refine HOW the prompt combines narrative + parametric codes, generating multiple versions until you're satisfied.

**Key Principle:** You're not editing prompts manually - you're refining the *instruction* to Text AI about how to synthesize the prompt.

---

## Step 1: Select Variant to Iterate

**Screen:** Variant Matrix View

**Variants listed:**
- V1: C3/L5/P2/S2 (Three-quarter, golden hour, warm earth, painterly) - Status: planned
- V2: C3/L5/P4/S5 (Three-quarter, golden hour, rich saturated, oil) - Status: planned
- V3: C3/L7/P2/S2 (Three-quarter, dramatic, warm earth, painterly) - Status: planned
- V4: C5/L5/P2/S7 (Low angle, golden hour, warm earth, etching) - Status: planned
- V5: C7/L4/P3/S2 (Wide, side-lit, cool blues, painterly) - Status: planned
- V6: C7/L5/P2/S8 (Wide, golden hour, warm earth, matte) - Status: planned

**Click on V1** to start iteration

---

## Step 2: Generate Initial Version (v1)

**Screen:** Variant Iteration Workspace - V1

**Variant Info:**
- **Codes:** C3 / L5 / P2 / S2
- **Description:** Three-quarter view, golden hour light, warm earth tones, painterly detailed style
- **Current Version:** None (starting fresh)

**Generate v1:**

**Text AI Instruction:** (Optional for v1, leave blank for baseline)
```
[Empty - let Text AI use default synthesis]
```

**Click "Generate v1"**

**Process:**
1. Text AI combines base narrative + C3/L5/P2/S2 codes
2. Generates prompt text
3. Image AI generates image from prompt
4. v1 saved to database

**Result:**
- **Prompt Text:** "Ironpeak Citadel carved from living stone, three-quarter view emphasizing monumental scale against mountain peaks. Golden hour light bathes south-facing walls in warm amber tones. Weathered granite and rusted iron reinforcement. Detailed painterly rendering with rich atmospheric depth."
- **Image:** Generated image displayed
- **Version:** v1

---

## Step 3: Review v1 and Identify Improvements

**Evaluate v1:**
- Does it capture the anchor's essence?
- Is the composition working?
- How's the light quality?
- Palette feeling right?
- Style execution good?

**Example evaluation of v1:**
```
✓ Composition is solid - three-quarter view works well
✓ Light is beautiful - golden hour hitting correctly
✗ Weathering feels too subtle - need more age/erosion
✗ Iron reinforcement barely visible
~ Painterly style is good but could be more textured
```

**Decision:** Needs more emphasis on age and weathering

---

## Step 4: Generate v2 with Refined Instruction

**Text AI Instruction for v2:**
```
Emphasize age, erosion, and weathered textures. Make iron reinforcement more prominent and visibly rusted. Increase surface texture detail.
```

**Notes field:**
```
v1 too clean - adding weathering emphasis
```

**Click "Generate v2"**

**Process:**
1. Text AI receives same narrative + codes + NEW instruction
2. Generates refined prompt incorporating instruction
3. Image AI generates from refined prompt
4. v2 saved

**Result:**
- **Prompt Text:** "Ancient Ironpeak Citadel carved from centuries-weathered stone, three-quarter view revealing deep erosion and time-worn surfaces. Golden hour light accentuates textured granite marked by age, with prominent rusted iron reinforcements visible throughout the structure. Highly detailed painterly style emphasizing surface weathering and atmospheric depth."
- **Image:** Generated with more weathering
- **Version:** v2

---

## Step 5: Compare Versions

**Screen:** Version Comparison View

**Side-by-side:**
```
┌─────────────┬─────────────┐
│     v1      │     v2      │
├─────────────┼─────────────┤
│   [Image]   │   [Image]   │
│   "Default" │ "More age"  │
└─────────────┴─────────────┘
```

**Evaluate v2 vs v1:**
```
✓ Weathering much better - visible erosion
✓ Iron reinforcement now prominent
✓ Texture detail improved
✗ Maybe TOO weathered? Losing structural integrity feel
~ Golden hour light still good
```

**Decision:** v2 is closer, but dial back weathering slightly

---

## Step 6: Generate v3 (Final Refinement)

**Text AI Instruction for v3:**
```
Emphasize weathered textures and age, but maintain structural integrity and strength. Iron reinforcement should be rusted but still functional-looking. Balance age with endurance.
```

**Notes:**
```
v2 too weathered - finding balance between age and strength
```

**Click "Generate v3"**

**Result:**
- **Prompt Text:** "Ironpeak Citadel carved from weathered but enduring stone, three-quarter view showing centuries of erosion while maintaining monumental strength. Golden hour light reveals textured granite surfaces marked by time, rusted iron reinforcements still binding the structure. Detailed painterly style balancing age with architectural integrity."
- **Image:** Perfect balance
- **Version:** v3

---

## Step 7: Mark Variant Complete

**Review v3:**
```
✓ Weathering balanced perfectly
✓ Structural integrity maintained
✓ Iron reinforcement visible and functional
✓ Golden hour light beautiful
✓ Painterly style with rich texture
✓ Composition strong
```

**This is the one!**

**Actions:**
1. **Mark v3 as keeper:** Click heart icon on v3
2. **Set as final image:** Click "Set as Final"
3. **Mark variant complete:** Status changes to "complete"

**Variant V1 Status:**
- **Final Image:** v3
- **Status:** Complete
- **Keeper versions:** v3
- **Total versions:** 3

---

## Step 8: Move to Next Variant

**Return to Variant Matrix**

**Progress:**
- V1: ✓ Complete (3 versions)
- V2: Planned
- V3: Planned
- V4: Planned
- V5: Planned
- V6: Planned

**Select V2** to continue iteration

**Repeat Steps 2-7 for each variant**

---

## Iteration Strategies

### Common Refinement Patterns

**Emphasize specific elements:**
```
Text AI Instruction: "Emphasize scale relationships - citadel should feel massive compared to surrounding peaks"
```

**Adjust mood/atmosphere:**
```
Text AI Instruction: "Shift mood from imposing to haunting - emphasize abandonment and melancholy"
```

**Refine material rendering:**
```
Text AI Instruction: "Enhance granite texture - show hand-carved chisel marks and natural fissures"
```

**Balance competing elements:**
```
Text AI Instruction: "Balance weathering with structural integrity - aged but not crumbling"
```

**Adjust composition within code:**
```
Text AI Instruction: "Three-quarter view from slightly lower angle to emphasize height"
(Note: Still C3, just refining the interpretation)
```

### When to Stop Iterating

**Good stopping points:**
- ✓ Captures anchor's essence
- ✓ All parametric codes working well (C#/L#/P#/S#)
- ✓ No obvious flaws or misses
- ✓ Emotional response feels right
- ✓ Version count: 3-6 (diminishing returns after that)

**Don't overthink:**
- Iteration is not infinite - aim for "very good" not "perfect"
- First or second version often nails it
- If hitting v6+ without satisfaction, revisit the variant matrix (wrong combo?)

---

## Iteration Workspace Features

**UI Elements:**

### Version History Panel
- List of all versions (v1, v2, v3, ...)
- Thumbnail + version number
- Keeper indicators (heart icons)
- Notes displayed on hover

### Comparison Tools
- Side-by-side view (2-4 versions)
- Swipe overlay (A/B comparison)
- Full-screen mode for detail inspection

### Text AI Instruction Editor
- Text input for refinement instruction
- Previous instructions shown for reference
- Suggestions based on common patterns

### Notes Field
- What changed in this version
- Why you made the change
- Evaluation notes

### Prompt Display
- Generated prompt text shown
- Diff view vs previous version (highlighting changes)

---

## Example: Complete V2 Iteration

**V2: C3/L5/P4/S5** (Three-quarter, golden hour, rich saturated, oil painting)

### v1: Baseline
- **Instruction:** (none)
- **Result:** Good composition and light, but colors feel too bright
- **Notes:** "Saturation too high - overwhelming"

### v2: Tone Down
- **Instruction:** "Rich saturated colors but not garish - elegant and refined color relationships"
- **Result:** Better, but lost some vibrancy
- **Notes:** "Too muted now, need middle ground"

### v3: Balance
- **Instruction:** "Rich saturated colors with depth - vibrant but sophisticated, like classical oil painting"
- **Result:** Perfect balance
- **Notes:** "This is it - sophisticated richness"
- **Action:** Mark as final

**V2 Complete:** 3 versions, v3 selected

---

## Batch vs Sequential Iteration

**Sequential (Recommended):**
- Iterate one variant at a time
- Complete each before moving to next
- Easier to focus and make decisions

**Batch (Advanced):**
- Generate v1 for all variants
- Review all v1s together
- Generate v2s based on patterns
- Useful for identifying systematic issues

---

## Time Investment Per Variant

- **v1 generation:** ~30 seconds (Text AI + Image AI)
- **Review time:** 2-5 minutes
- **v2 generation:** ~30 seconds
- **Comparison:** 2-3 minutes
- **Final decision:** 1-2 minutes

**Total per variant:** 10-20 minutes (assuming 2-4 versions)

**For 6 variants:** 1-2 hours total

---

## Completing All Variants

**When all variants are complete:**

**Screen:** Variant Matrix - All Complete

**Status:**
- V1: ✓ Complete (final: v3)
- V2: ✓ Complete (final: v2)
- V3: ✓ Complete (final: v4)
- V4: ✓ Complete (final: v2)
- V5: ✓ Complete (final: v3)
- V6: ✓ Complete (final: v1)

**Click "Advance to Portfolio Selection"**

**State Transition:** VARIANT_GENERATION → PORTFOLIO_SELECTION

**What's Next:**
- Review all final variants together
- Select 3-8 for final portfolio
- See @portfolio-selection.md

---

**Related Workflows:**
- @running-progressive-funnel.md - Previous phase
- @portfolio-selection.md - Next phase
- @creating-anchor.md - Full workflow start
