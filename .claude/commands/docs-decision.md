# Record Design Decision (Automated)

Capture architectural decisions with minimal friction using auto-detection and yes/no confirmations.

## Arguments

- No arguments: Interactive decision recording
- `anchor {code}`: Associate decision with specific anchor (e.g., `/docs-decision anchor A001`)

## Instructions

### Step 1: Auto-Detect Context

Run these commands to gather context:
- `git log --oneline -5` - Recent commits
- `git diff --name-only HEAD~1` - Last changed files

**Auto-detection sources**:
- Git commits with keywords: "decision", "chose", "switched to", "replaced", "implemented"
- Implementation log entries of type "decision"
- Changed files in docs/concept/, src/, or anchor-related paths

### Step 2: Yes/No Confirmation Flow

Present auto-detected information with confirmations:

1. **Decision title** (auto-suggest from recent commits):
   ```
   Suggested title: "{from commit message}"
   Accept? [y/n]
   ```

2. **Decision type**:
   ```
   Decision type:
   - architectural? [y/n]
   - technical? [y/n]
   - process? [y/n]
   - workflow? [y/n]
   ```

3. **Context** (auto-detect from changed files):
   ```
   Detected context files:
   {list files from git diff}

   Include these? [y/n]
   ```

4. **Anchors affected** (auto-detect from file paths, todos, or command argument):
   ```
   Detected anchors:
   {list anchor codes like A001, A042 from paths/TodoWrite, or from command arg}

   Confirm? [y/n]
   ```

5. **Alternatives considered**:
   ```
   Were alternatives considered? [y/n]
   If yes: Briefly describe alternatives
   ```

### Step 3: Generate ADR

Auto-increment ADR number (read `docs/adrs/` directory, find max number from existing ADR-NNN-* files).

Create file: `docs/adrs/ADR-{NNN}-{slug}.md`

Template:
```markdown
# ADR-{NNN}: {Title}

**Status**: Accepted
**Date**: {YYYY-MM-DD}
**Type**: {architectural/technical/process/workflow}

## Context

{Auto-populated from git diff or user input}

Files affected:
{list from git diff}

## Decision

{User input - brief description}

## Consequences

{User input - what this enables/constrains}

## Alternatives Considered

{User input if applicable, or "None documented"}

## Related

- Anchors: {list anchor codes}
- Commits: {git hash from HEAD}
- Implementation Log: {latest entry ID from implementation-log.json}
```

### Step 4: Update Implementation Log

If most recent log entry exists and has no `related_adrs`:
```
Link this ADR to latest log entry? [y/n]
```

If yes, update the entry's `related_adrs` array.

### `/docs-decision anchor {code}` Behavior

When anchor code specified:
- Pre-fill "Anchors affected" with that anchor code
- Skip anchor detection step
- Otherwise same flow

## Output Format

```
## Design Decision Recorded

**ADR-{NNN}**: {title}
**Type**: {type}
**Anchors**: {list anchor codes}

✅ Created: docs/adrs/ADR-{NNN}-{slug}.md
✅ Linked to implementation log entry {ID}

Use `/docs-audit` to review ADR coverage.
```

## Kebab-Case Conversion

Title to filename:
- "Use progressive funnel for variant testing" → `ADR-0005-use-progressive-funnel-for-variant-testing.md`
- Lowercase all words
- Replace spaces with hyphens
- Remove special characters

## Integration

- Can be called from `/catchdown` at session end
- Cross-references with `/log` automatically
- Used by `/docs-audit` for coverage analysis
- Useful for documenting decisions during anchor development (workflow changes, AI integration choices, funnel algorithms, state machine transitions)
