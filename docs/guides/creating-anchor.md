# Workflow: Creating an Anchor

**Purpose:** Complete walkthrough from draft → rough sketches

**Phase:** Phase 1 (Anchor Definition) + Phase 2 (Rough Sketch System)

**State Transitions:** DRAFT → ROUGH_SKETCHES

---

## Overview

This workflow covers creating a new anchor from initial concept through generating the first set of rough sketches. You'll define the anchor's constants, write the base narrative, and generate 20-40 black-and-white thumbnails for shape discovery.

---

## Step 1: Create New Anchor

**Screen:** Region View → "Create New Anchor" button

**Actions:**
1. Navigate to desired region (e.g., "Northern Highlands")
2. Click "Create New Anchor" button
3. New anchor creation form appears

**UI Elements:**
- Region selector (if creating from main view)
- Anchor name input field
- Auto-generated anchor code (e.g., A042)

---

## Step 2: Define Anchor Constants

**Screen:** Anchor Creation Form → Constants Section

**Fill in anchor constants (these never change):**

### Lore Identity
- **Canon mentions:** Key lore references
  - Example: "The siege of 1247", "Last stand of House Iron"
- **Cultural ownership:** Who built/owns this
  - Example: "Northern clans"

### Geographic Truth
- **Terrain:** Physical environment
  - Example: "Mountain peak, granite outcrop"
- **Orientation:** Cardinal direction, facing
  - Example: "South-facing, overlooking valley"
- **Elevation/Scale:** Size relationships
  - Example: "3200m elevation, visible from 20km"

### Material Logic
- **Primary materials:** Main construction
  - Example: "Stone (granite), hand-carved"
- **Secondary materials:** Reinforcement, details
  - Example: "Iron reinforcement, timber gates"

### Mood & Atmosphere
- **By state/age:** How it feels at different times
  - Example: "Active: Imposing, defensive. Abandoned: Haunting, crumbling"

**UI Elements:**
- Text inputs for each constant category
- Organized in collapsible sections
- Optional fields (can skip and fill later)

**Save Progress:**
- Click "Save Draft" button
- Anchor created with status = 'draft'

---

## Step 3: Write Base Narrative

**Screen:** Anchor Editor → Narrative Tab

**Write prose passage describing the anchor:**

**Example Narrative:**
```
Ironpeak Citadel rises from living stone at the northern edge of the Highlands,
a fortress carved directly into the mountain's peak. The southern face opens to
a commanding view of the valleys below, its hand-cut walls showing centuries of
weathering. Iron reinforcements, now rusted but still functional, bind the
granite blocks where natural fissures threatened stability.

The citadel was never merely built—it was revealed, carved away from the mountain
until fortress and peak became one. In its active days, it projected strength through
sheer immovability. Now abandoned, it stands as a weathered monument to an older age,
its empty halls echoing with mountain winds.
```

**Guidelines:**
- 2-4 paragraphs
- Focus on anchor's essence and identity
- Include sensory details (texture, light, scale)
- Reference the constants defined earlier
- This narrative becomes the foundation for ALL prompts

**UI Elements:**
- Large text editor
- Word count indicator
- Auto-save every 30 seconds
- Preview panel (optional)

**Save:**
- Click "Save Narrative"
- Narrative saved to `base_narrative` field

---

## Step 4: Review and Advance State

**Screen:** Anchor Editor → Summary View

**Review what you've created:**
- Anchor code and name
- All constants filled in
- Base narrative complete

**Ready to generate sketches?**
- Click "Advance to Rough Sketches" button
- Confirmation dialog appears:
  ```
  Ready to generate rough sketches?

  This will create 20-40 quick black-and-white thumbnails
  to explore the anchor's shape and silhouette.

  You can still edit the narrative after this step.

  [Cancel] [Generate Sketches]
  ```

**State Transition:**
- Status changes: DRAFT → ROUGH_SKETCHES
- System prepares for sketch generation

---

## Step 5: Configure Rough Sketch Generation

**Screen:** Rough Sketch Generator

**Configuration options:**

### Sketch Count
- Default: 30 sketches
- Range: 20-40
- Recommendation: Start with 30

### Style Constraint
- **Black & White Only:** Pure silhouettes (recommended for first pass)
- **3-Value:** Black, white, mid-gray (more depth)
- Selected: Black & White Only

### Composition/Light Variation
- **Limited variation:** C1-C4, L1-L4 (focused)
- **Full variation:** C1-C8, L1-L8 (exploratory)
- Selected: Limited variation

**UI Elements:**
- Slider for sketch count
- Radio buttons for style constraint
- Variation level selector
- Estimated generation time: "~5-8 minutes"

**Start Generation:**
- Click "Generate Rough Sketches" button
- Job queued (API returns job ID)
- Progress indicator appears

---

## Step 6: Monitor Generation Progress

**Screen:** Sketch Generation Progress

**UI shows:**
- Progress bar
- "Generating sketch 12 of 30..."
- Estimated time remaining
- Thumbnails appear as they're generated

**Process:**
1. Text AI generates prompts (narrative + limited C#/L# variation)
2. Image AI generates images from prompts
3. Each sketch saved to database
4. Thumbnails displayed in grid

**Timeline:**
- Text AI: ~10-15 seconds per prompt
- Image AI: ~10-20 seconds per image
- Total: ~5-10 minutes for 30 sketches

---

## Step 7: Review Rough Sketches

**Screen:** Rough Sketch Gallery

**View generated sketches:**
- Grid layout (4-6 per row)
- Hover shows C#/L# codes
- Click to enlarge

**Evaluate for shape/silhouette:**
- Which compositions feel right?
- Which lighting reveals the structure best?
- Any surprising winners?

**No selection needed yet** - Just visual review

**Notes:**
- Can add notes to individual sketches
- Flag interesting ones for reference
- This is pure exploration, no commitments

**UI Elements:**
- Image grid with hover tooltips
- Zoom modal on click
- Note-taking panel
- Filter by composition or light code

---

## Step 8: Ready for Funnel

**When satisfied with rough exploration:**

**Next step:** Begin progressive funnel (separate workflow)
- See @running-progressive-funnel.md

**Or:**
- Revise narrative if needed
- Generate more rough sketches with different settings
- Take a break and return later (anchor saved)

**Current Status:**
- Anchor: ROUGH_SKETCHES state
- 20-40 sketches generated
- Ready to start systematic funnel testing

---

## Key Takeaways

**What You Accomplished:**
1. ✅ Created anchor with constants
2. ✅ Wrote base narrative (foundation for all prompts)
3. ✅ Generated 20-40 rough B&W sketches
4. ✅ Explored shape and silhouette options
5. ✅ Ready for progressive funnel

**Time Investment:** ~30-60 minutes
- 15-20 min: Define constants and narrative
- 5-10 min: Generate sketches (mostly waiting)
- 10-20 min: Review sketches

**What's Next:**
- Progressive Constraint Funnel (4 rounds)
- Systematic testing of C#/L#/P#/S# combinations
- Narrowing from 5,120 possibilities to 5-8 winners

---

**Related Workflows:**
- @running-progressive-funnel.md - Next phase
- @variant-iteration.md - High-quality generation
- @portfolio-selection.md - Final selection
