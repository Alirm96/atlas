# Session Start Briefing

Load project state from last session and provide token-efficient context for continuing work on the AI Artistic Atlas.

## Instructions

Read the following files and synthesize a concise status report:

1. **Session State**: Read `docs/state/current.json` for last session's checkpoint
2. **Implementation Log**: Read `docs/state/implementation-log.json` for recent entries (last 5)
3. **Roadmap**: Read `docs/roadmap.md` for current phase and priorities
4. **Recent Commits**: Run `git log --oneline -5` for recent changes
5. **Anchor Status**: Read `docs/state/anchors-status.json` for anchor progress (if exists)

## Output Format

Generate a token-efficient summary (~200 tokens) in this format:

```
## AI Artistic Atlas Status

**Phase**: {current development phase from roadmap}
**Last session**: {date} - {summary from last_checkpoint}

**Anchors in progress**:
{list anchors currently being worked on with their states, or "None" if empty}

**Next steps**:
{numbered list from last_checkpoint.next_steps}

**Recent commits**:
{last 3-5 commits from git log}

Ready to continue. Check pipeline documentation at `docs/concept/pipeline.md` if needed.
```

## Edge Cases

- If `current.json` has no checkpoint data, indicate "No previous session data found"
- If `implementation-log.json` is empty, skip that section
- If `anchors-status.json` doesn't exist, skip anchor status section
- If roadmap cannot be parsed, indicate "Documentation phase" as default

## Do NOT

- Read code files (this is for state only)
- Make any changes to files
- Execute commands beyond git log
- Read all documentation (focus on state files)
