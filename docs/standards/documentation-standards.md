# Documentation Standards

**Status:** active
**Last Updated:** 2025-12-21
**Related:** @../concept/pipeline.md, @../../CLAUDE.md

## Overview

This document defines the minimal documentation standards for the AI Artistic Atlas project. These standards ensure consistency across all project documentation while remaining lightweight and practical.

## File Naming Conventions

### Standard Files
- Use lowercase with hyphens: `variant-matrix.md`, `production-pipeline.md`
- No spaces, no underscores
- Be descriptive but concise

### Plan Documents
- Include date prefix: `YYYY-MM-DD-topic.md`
- Example: `2025-12-21-application-workflows-design.md`
- Helps track chronology and evolution of plans

### Example Good Names
- ✅ `documentation-standards.md`
- ✅ `production-pipeline.md`
- ✅ `2025-12-21-workflow-design.md`
- ❌ `Documentation_Standards.md`
- ❌ `production pipeline.md`
- ❌ `WorkflowDesign.md`

## Front Matter

Front matter is **optional but recommended** for important documents:

```markdown
# Document Title

**Status:** draft | active | archived
**Last Updated:** YYYY-MM-DD
**Related:** @other-doc.md, @../path/to/doc.md
```

### Status Values
- `draft` - Work in progress, not yet complete
- `active` - Current and authoritative
- `archived` - Superseded or historical reference

## Cross-References

Use the `@` symbol for cross-references to other documentation:

### Same Directory
```markdown
See @variant-matrix.md for details.
```

### Different Directory
```markdown
See @../concept/pipeline.md for workflow details.
```

### Subdirectory
```markdown
See @./references/tdd-patterns.md for examples.
```

### Multiple References
```markdown
**Related:** @composition.md, @light.md, @palette.md, @style.md
```

## Section Hierarchy

### Document Title (H1)
- Use `#` for the document title
- Only one H1 per document
- Place at the very top

```markdown
# Documentation Standards
```

### Major Sections (H2)
- Use `##` for major sections
- These are the main organizational divisions

```markdown
## File Naming Conventions
## Front Matter
## Cross-References
```

### Subsections (H3)
- Use `###` for subsections within major sections
- Break down major sections into specific topics

```markdown
### Same Directory
### Different Directory
### Subdirectory
```

### Deep Nesting (H4) - Use Sparingly
- Use `####` rarely
- If you need H4, consider splitting into a separate document
- Indicates section may be too complex

## Code and Technical References

### Axis Codes
Wrap axis codes in backticks:
- Composition: `C1`, `C2`, `C3`, etc.
- Light: `L1`, `L2`, `L3`, etc.
- Palette: `P1`, `P2`, `P3`, etc.
- Style: `S1`, `S2`, `S3`, etc.

```markdown
The variant uses `C4` (vertical emphasis) with `L7` (overcast lighting).
```

### File Paths
Wrap file paths in backticks:

```markdown
See `docs/concept/pipeline.md` for details.
The anchor profile is in `docs/anchors/the-long-lake.md`.
```

### Commands
Wrap commands with backticks, include the slash:

```markdown
Use `/load-anchor` to load an anchor context.
Run `/docs-audit` to check documentation completeness.
```

### Code Blocks
Use triple backticks with language identifier:

````markdown
```typescript
interface Anchor {
  id: string;
  name: string;
  regionId: string;
}
```
````

## Document Structure Best Practices

### Start with Context
Begin documents with a brief overview explaining purpose and scope.

### Use Lists Appropriately
- Unordered lists for non-sequential items
- Ordered lists for steps or ranked items
- Definition lists (not commonly used in markdown, use headings instead)

### Tables for Structured Data
Use tables when comparing or organizing structured information:

```markdown
| Axis | Codes | Purpose |
|------|-------|---------|
| Composition | C1-C8 | Camera angle, framing |
| Light | L1-L8 | Lighting state, atmosphere |
```

### Examples
Include examples to clarify concepts:

```markdown
### Example Good Names
- ✅ `documentation-standards.md`
- ✅ `production-pipeline.md`
- ❌ `Documentation_Standards.md`
```

## What NOT to Include

### Avoid Generic Advice
Don't include obvious statements like:
- "Write clear documentation"
- "Use proper grammar"
- "Be consistent"

### Avoid Over-Engineering
Don't create standards for things that aren't problems yet. Start minimal, add standards as needed.

### Avoid Duplication
Don't repeat information that exists elsewhere. Use cross-references instead.

## Evolving These Standards

These standards are minimal by design. As the project evolves:

1. **Add standards when patterns emerge** - Don't preemptively standardize
2. **Document actual practices** - Formalize what's working
3. **Keep it lightweight** - Resist over-specification
4. **Update this document** - Keep standards current and relevant

## Compliance

### For New Documents
Follow these standards from the start.

### For Existing Documents
Gradually update to comply as documents are revised. No need to update everything at once.

### For Experimental Work
Draft documents can bend or ignore these standards. Formalize before marking as `active`.
