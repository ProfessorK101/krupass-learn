# Data Analysis Report

## Overview

The project has 3 data sources:

1. **gorData** — ภาค ก (General Knowledge)
2. **khorData** — ภาค ข (Professional Knowledge)
3. **plannerData** — Study planner schedule

---

## 1. gorData (ภาค ก)

### Structure
```
gorData (id, label, fullTitle, score, color, lightColor, bg, border, topics[])
  ├── gor1 (id, icon, title, score, subtopics[])
  │     ├── g1s1 (id, title, quick, easy, medium, hard, tip)
  │     ├── g1s2 (id, title, quick, easy, medium, hard, tip)
  │     └── g1s3 (id, title, quick, easy, medium, hard, tip)
  ├── gor2 (id, icon, title, score, subtopics[])
  │     ├── g2s1–g2s4 (same shape)
  └── gor3 (id, icon, title, score, subtopics[])
        ├── g3s1–g3s6 (same shape)
```

### Data Size
- **3 topics**, **13 subtopics** total
- Each subtopic: ~50 lines of JS (text content)
- Total: ~650 lines across 16 files

### Duplicated Fields
Every subtopic has the **exact same 5 content fields**:
- `quick` — summary
- `easy` — basic content
- `medium` — medium content
- `hard` — hard content
- `tip` — memory tips

This is a **consistent schema** — not duplication, but a well-defined pattern.

### Nested Structures
- 3 levels deep: `section → topic → subtopic`
- Each level has its own `id` field
- Subtopic content is stored as **multi-line strings** (template literals)

---

## 2. khorData (ภาค ข)

### Structure
```
khorData (id, label, fullTitle, score, color, lightColor, bg, border, topics[])
  ├── khor5 (id, icon, title, score, subtopics[])
  │     ├── k5s1–k5s6 (same shape as gor subtopics)
  └── khor6 (id, icon, title, score, subtopics[])
        ├── k6s1–k6s6 (same shape)
```

### Data Size
- **2 topics**, **12 subtopics** total
- Total: ~600 lines across 14 files

### Duplicated Fields
- Same 5-field content schema as gorData (`quick`, `easy`, `medium`, `hard`, `tip`)
- Same section metadata shape (`id`, `label`, `fullTitle`, `score`, `color`, etc.)

---

## 3. plannerData

### Structure
```
plannerData (object with keys: "gor", "khor")
  ├── gor (id, label, subtitle, weeks[])
  │     ├── week 1–4 (id, week, title, subtitle, items[])
  │     │     └── items[] (id, text)
  └── khor (id, label, subtitle, weeks[])
        ├── week 1–4 (same shape)
```

### Data Size
- **2 sections**, **8 weeks**, **48 items** total
- **128 lines** in a single file

### Duplicated Fields
- Week structure is identical across sections
- Item shape is identical (`id`, `text`)

---

## Key Findings

| Metric | gorData | khorData | plannerData |
|---|---|---|---|
| Format | JS (export const) | JS (export const) | JS (export const) |
| Total files | 16 | 14 | 1 |
| Total lines | ~650 | ~600 | 128 |
| Schema consistency | ✅ High | ✅ High | ✅ High |
| Nested depth | 3 levels | 3 levels | 3 levels |
| Content type | Multi-line strings | Multi-line strings | Short strings |

## Recommendation: Convert to JSON

### Why JSON is better:
1. **Data vs Code separation** — Content is pure data, not logic
2. **AI-friendly** — JSON is easier for AI to generate/modify
3. **Lazy loading** — Can load per-topic instead of all-at-once
4. **Version control** — Easier to diff content changes
5. **Validation** — Can use JSON Schema or Zod to validate structure

### Suggested JSON Schema:
```json
{
  "id": "string",
  "title": "string",
  "quick": "string (markdown)",
  "easy": "string (markdown)",
  "medium": "string (markdown)",
  "hard": "string (markdown)",
  "tip": "string (markdown)"
}
```

### Migration Strategy:
1. Convert each subtopic `.js` → `.json`
2. Keep index files as JS that imports JSON (or use dynamic fetch)
3. Convert `plannerData.js` → `plannerData.json`
4. Add Zod validation for runtime type safety

**Note: Do NOT refactor yet. This is an analysis-only report.**