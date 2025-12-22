# Implementation History

Structured implementation log that survives context compaction.

## Arguments

- No arguments: Show recent entries (last 10)
- `add`: Add new entry interactively
- `search {query}`: Search history by keyword, anchor, or date

## Storage

File: `docs/state/implementation-log.json`

## Instructions

### `/log` (no arguments) - Show Recent

Read `docs/state/implementation-log.json` and display last 10 entries:

```
## Implementation History (last 10)

{date} | {type} | {summary}
{date} | {type} | {summary}
...

Use `/log search {query}` for filtered view.
```

### `/log add` - Add Entry

Prompt for entry details with auto-detection:

1. **Auto-detect from git**:
   ```bash
   git log --oneline -1  # Latest commit
   git diff --stat HEAD~1  # Files changed
   ```

2. **Type selection** (yes/no for each):
   ```
   Entry type:
   - feature? [y/n]
   - bugfix? [y/n]
   - refactor? [y/n]
   - docs? [y/n]
   - decision? [y/n]
   - anchor? [y/n]
   ```

3. **Summary** (auto-suggest from commit):
   ```
   Suggested summary: "{from commit message}"
   Accept? [y/n]
   ```

4. **Anchors affected** (auto-detect from changed files or todos):
   ```
   Detected anchors: {list}
   Confirm? [y/n]
   ```

5. **Write entry** to `implementation-log.json`:
   ```json
   {
     "id": "{YYYY-MM-DD-NNN}",
     "timestamp": "{ISO}",
     "type": "{selected type}",
     "summary": "{summary}",
     "details": "{optional details}",
     "anchors": ["anchor-name-1", "anchor-name-2"],
     "commits": ["{hash}"],
     "related_adrs": [],
     "session_markers": {
       "start": "{session start from current.json}",
       "end": "{now}"
     }
   }
   ```

### `/log search {query}` - Search History

Search entries by:
- **Keyword**: Match in summary or details
- **Anchor**: Match in anchors array
- **Date**: Match entries from specific date (YYYY-MM-DD)
- **Type**: Match entry type (feature, bugfix, docs, anchor, etc.)

Output matching entries in same format as `/log`.

## Entry ID Format

`{YYYY-MM-DD}-{NNN}` where NNN is sequential for that day.

Example: `2025-12-17-001`, `2025-12-17-002`

## Integration

- `/catchdown` can call `/log add` at session end
- `/catchup` reads recent entries for context
- `/docs-audit` cross-references for ADR coverage
