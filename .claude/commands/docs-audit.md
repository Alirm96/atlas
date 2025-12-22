# Documentation Audit

Cross-reference implementation log against ADRs to find undocumented decisions and verify documentation standards.

## Arguments

- No arguments: Full audit
- `anchor {code}`: Audit specific anchor (e.g., `/docs-audit anchor A001`)

## Instructions

### Step 1: Load Data

Read these files:
- `docs/state/implementation-log.json` - All implementation entries
- `docs/adrs/` - All ADR files (glob `*.md`)
- `docs/standards/documentation-standards.md` - Documentation standards

### Step 2: Cross-Reference Analysis

For each log entry:
1. Check if `related_adrs` is empty
2. If empty and `type` is "feature", "decision", or "anchor":
   - Flag as "Potential undocumented decision"
   - Extract summary and details

### Step 3: Check Naming Conventions

Verify all documentation files follow standards:

```bash
# Find non-kebab-case files in docs/
find docs -name "*.md" | grep -E '[A-Z_]'
```

Expected patterns:
- `docs/concept/*.md` - lowercase-with-hyphens.md
- `docs/plans/YYYY-MM-DD-*.md` - date-prefixed plans
- `docs/adrs/ADR-NNN-*.md` - ADR files

### Step 4: Generate Report

Output in this format:

```
## Documentation Audit

**Total log entries**: {N}
**Entries with ADR links**: {N}
**Potential undocumented decisions**: {N}

### Undocumented Decisions

{date} | {type} | {summary}
  Details: {details or "none"}
  Anchors: {anchor codes from anchors array}
  Suggestion: Consider creating ADR for {topic}

{repeat for each flagged entry}

### Naming Conventions

{✅/❌} All documentation files use kebab-case
{list violations if any}

### ADR Coverage by Anchor

{anchor-code}: {N} ADRs, {N} log entries
{anchor-code}: {N} ADRs, {N} log entries

### Documentation Standards Compliance

{✅/⚠️/❌} Front matter usage in plan/design docs
{✅/⚠️/❌} Cross-references use @filename.md format
{✅/⚠️/❌} Code references use backticks (`C1`, `L7`, etc.)

### Actions

{numbered list of recommended fixes}
```

### `/docs-audit anchor {code}` - Anchor-Specific Audit

Filter analysis to only log entries where:
- `anchors` array contains `{code}` (e.g., "A001", "A042")

Output same format but scoped to that anchor.

## Integration

- Can be run periodically (weekly, monthly) to maintain documentation health
- Helps identify when implementation decisions should be formalized as ADRs
- Cross-references with `/log` entries automatically
- Useful for reviewing decisions made during anchor development phases
- Checks compliance with `docs/standards/documentation-standards.md`

## Status Icons

- ✅ Complete/Compliant
- ⚠️ Partial (some issues)
- ❌ Missing/Non-compliant
