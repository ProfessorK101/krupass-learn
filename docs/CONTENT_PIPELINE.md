# Content Pipeline

## Overview

The content pipeline converts teacher-written Markdown into structured Lesson JSON that the BlockRenderer can display.

## Pipeline Flow

```
Markdown (.md)
    ↓
[MarkdownPipeline.parseMarkdown()]
    ↓
Lesson JSON (blocks schema)
    ↓
[LessonRenderer.lessonToBlocks()] (backward compatible)
    ↓
[validateSchema()] - validates against BlockRenderer types
    ↓
[BlockRenderer.renderBlocks()] - renders to React components
```

## Supported Markdown Syntax

### Headings
```markdown
## Section Title
### Subsection Title
```

### Paragraphs
```markdown
This is a regular paragraph. It can span multiple lines.
```

### Definitions
```markdown
> **Term:** Definition of the term goes here.
```

### Teacher Tips
```markdown
> 💡 Remember this trick!
> **Tip:** Alternative format for tips.
```

### Important Notes
```markdown
> ⚠️ This is critical information.
> **Important:** Alternative format.
```

### Warnings
```markdown
> ⚠️ ข้อควรระวัง Common mistake to avoid.
> **Warning:** Alternative format.
```

### Summary Items
```markdown
> ✅ First key takeaway.
> **Summary:** Alternative format.
```

### Checklist Items
```markdown
- [ ] Unchecked item
- [x] Checked item
```

### Tables
```markdown
| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |
```

### Bullet Lists
```markdown
- Item one
- Item two
* Item three
```

### Quiz References
```markdown
[quiz:mode=chapter&subject=gor&chapter=g3]
```

## Validation

The pipeline validates output against BlockRenderer types:
- `heading`, `paragraph`, `definition`, `example`
- `important`, `warning`, `tip`, `summary`
- `checklist`, `table`

Errors are returned as `{ errors: string[], warnings: string[] }`.

## Export

Lessons can be converted back to Markdown using `schemaToMarkdown()`.

## Usage

```js
import { parseMarkdown, validateSchema, schemaToMarkdown } from "../services/MarkdownPipeline.js";

const result = parseMarkdown(markdownText, {
  title: "My Lesson",
  subtitle: "Section 1"
});

if (result.errors.length === 0) {
  // Valid lesson schema
  console.log(result.blocks);
}