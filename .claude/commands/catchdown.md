# Session End Wrap-up

Capture session state for next session's `/catchup` using yes/no confirmations.

## Arguments

- No arguments: Full session wrap-up
- `update`: Mid-session checkpoint (accumulates to existing state)

## Instructions

### Step 1: Detect Session Activity

Run these commands to gather session data:
- `git log --oneline --since="8 hours ago"` - Recent commits
- `git status --short` - Uncommitted changes

### Step 2: Yes/No Confirmation Flow

Present auto-detected items with yes/no confirmations:

1. **Uncommitted changes** (if any):
   ```
   Uncommitted changes detected:
   {list from git status}

   Commit these changes? [y/n]
   ```

2. **Completed items** (from git commits):
   ```
   Detected completed items:
   {extracted from commit messages}

   Mark as completed? [y/n]
   ```

3. **In-progress items** (from TodoWrite if available):
   ```
   In-progress items:
   {from TodoWrite todos marked in_progress}

   Save as in-progress? [y/n]
   ```

4. **Anchors worked on** (from commits/todos):
   ```
   Anchors modified this session:
   {detect from file paths or todos}

   Update anchor status? [y/n]
   ```

5. **Next steps** (auto-suggest from roadmap):
   ```
   Suggested next steps (from roadmap):
   {extract next priorities from docs/roadmap.md}

   Accept these? [y/n]
   ```

6. **Implementation log**:
   ```
   Add entry to implementation log? [y/n]
   ```

### Step 3: Update State Files

After confirmations, update `docs/state/current.json`:

```json
{
  "session": {
    "started": "{ISO timestamp or preserve existing}",
    "checkpoints": [
      ...existing checkpoints,
      {
        "timestamp": "{now}",
        "completed": [...],
        "in_progress": [...],
        "anchors_modified": [...]
      }
    ]
  },
  "last_checkpoint": {
    "timestamp": "{now}",
    "completed": [...confirmed completed items],
    "in_progress": [...confirmed in-progress items],
    "next_steps": [...confirmed next steps],
    "blockers": [],
    "anchors_in_progress": [...anchor names/IDs]
  },
  "phase": {
    "current": {from roadmap},
    "name": "{from roadmap}"
  }
}
```

### `/catchdown update` Behavior

When called with `update` argument:
- Append to existing checkpoints (don't start new session)
- Accumulate completed items (add to existing, don't replace)
- Update in-progress items (replace if same item, add if new)
- Preserve next-steps unless explicitly changed
- Shorter confirmation flow (skip next-steps if unchanged)

## Output Format

```
## Session Wrap-up

Detected from this session:
- {N} commits: {brief list}
- TodoWrite in-progress: {items}
- Anchors worked on: {list}

**Completed**: [y] {items}
**In progress**: [y] {items}
**Anchors updated**: [y] {list}
**Next steps**: [y] {items}
**Add to log?**: [y]

✅ State saved to docs/state/current.json
Run `/catchup` next session to resume.
```

## Context Compaction Robustness

The state file is self-contained. If context is compacted:
- `/catchup` can recover from any checkpoint in `session.checkpoints[]`
- Each checkpoint has full state snapshot
- No external dependencies required
