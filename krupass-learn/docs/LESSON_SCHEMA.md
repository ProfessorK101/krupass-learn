# Lesson Schema Analysis

> **Generated:** Sprint 9  
> **Objective:** Analyze every lesson file to find the common schema, identify inconsistencies, and propose a standard.

---

## 1. Analysis Scope

| Group | Files Examined | Status |
|-------|---------------|--------|
| gor1  | `g1s1.js`, `g1s2.js`, `g1s3.js` | ✅ All analyzed |
| gor2  | `g2s1.js`, `g2s2.js`, `g2s3.js`, `g2s4.js` | ✅ All analyzed |
| gor3  | `g3s1.js`, `g3s2.js`, `g3s3.js`, `g3s4.js`, `g3s5.js`, `g3s6.js` | ✅ All analyzed |
| khor5 | `k5s1.js`, `k5s2.js`, `k5s3.js`, `k5s4.js`, `k5s5.js`, `k5s6.js` | ✅ All analyzed |
| khor6 | `k6s1.js`, `k6s2.js`, `k6s3.js`, `k6s4.js`, `k6s5.js`, `k6s6.js` | ✅ All analyzed |
| **Total** | **25 lesson files** | ✅ 100% coverage |

---

## 2. Current Common Schema

### 2.1 Export Pattern

```js
// Pattern A — Used by 24/25 files (96%)
export const lessonId = { ... };

// Pattern B — Used by 1/25 file (g3s6.js — 4%)
export const g3s6 = { ... };
export default g3s6;
```

**Recommendation:** Standardize to Pattern A. Remove `export default` from g3s6.

### 2.2 Object Fields

| # | Field | Type | Format | Files | Consistency |
|---|-------|------|--------|-------|-------------|
| 1 | `id` | `string` | `"g1s1"`, `"k5s3"`, etc. | 25/25 (100%) | ✅ Fully consistent |
| 2 | `title` | `string` | Thai or English title | 25/25 (100%) | ✅ Fully consistent |
| 3 | `quick` | `string` (template literal) | Shortest level — summary + mnemonics | 25/25 (100%) | ✅ Fully consistent |
| 4 | `easy` | `string` (template literal) | Foundation/basics explanation | 25/25 (100%) | ✅ Fully consistent |
| 5 | `medium` | `string` (template literal) | Intermediate details + techniques | 25/25 (100%) | ✅ Fully consistent |
| 6 | `hard` | `string` (template literal) | Advanced pitfalls + tricky exam points | 25/25 (100%) | ✅ Fully consistent |
| 7 | `tip` | `string` (template literal) | Mnemonics + memory tricks | 25/25 (100%) | ✅ Fully consistent |
| 8 | `subject` | `string` | Subject category | 1/25 (4%) — only g3s6 | ❌ Inconsistent |

### 2.3 Field Value Patterns

All 7 core fields are **template literal strings** (backticks) containing raw markdown-like text with:
- Emoji icons (`🔵`, `🟡`, `🟢`, `🔴`, `📌`, `💡`, `❌`, `✅`)
- Thai text mixed with English technical terms
- ASCII tables, bullet lists, numbered lists
- Multi-line content with line breaks

### 2.4 Chapter-level (index.js) Schema

```js
// Chapter-level — used in gor1/index.js...khor6/index.js
export const chapter = {
  id: String,       // required — e.g. "gor1", "khor5"
  icon: String,     // required — emoji icon
  title: String,    // required — Thai chapter title
  score: Number,    // required — exam score weight
  subtopics: Array, // required — array of lesson objects
};
```

### 2.5 Group-level (gor/index.js, khor/index.js) Schema

```js
export const gorTopics = [chapter1, chapter2, ...];

export const gorData = {
  id: String,       // required — "gor" | "khor"
  label: String,    // required — "ภาค ก" | "ภาค ข"
  fullTitle: String,// required — full Thai title
  score: Number,    // required — total score
  color: String,    // required — hex color
  lightColor: String,// required — hex color (light variant)
  bg: String,       // required — hex background color
  border: String,   // required — hex border color
  topics: Array,    // required — array of chapters
};
```

### 2.6 Top-level re-export (gorData.js, khorData.js)

```js
export { gorData } from "./gor/index.js";    // single line
export { khorData } from "./khor/index.js";  // single line
```

---

## 3. Required Fields

For a **lesson object** to function correctly in the current UI (StudyView, Dashboard, etc.), it must have:

```js
{
  id: String,        // Unique identifier, e.g. "g1s1"
  title: String,     // Display title
  quick: String,     // Quick summary (used in card previews)
  easy: String,      // Foundation level content
  medium: String,    // Intermediate level content
  hard: String,      // Advanced level content
  tip: String,       // Memory tips & mnemonics
}
```

**7 required fields** — all present in 100% of files ✅

---

## 4. Optional Fields

```js
{
  subject: String,   // Only in g3s6: "กฎหมายที่เกี่ยวข้องกับการปฏิบัติราชการ"
}
```

**1 optional field** — present in 4% of files ❌

---

## 5. Inconsistent Fields

| Field | Problem | File(s) Affected | Recommendation |
|-------|---------|------------------|----------------|
| `subject` | Exists in only 1/25 files; no equivalent in others | `g3s6.js` | Replace with `tags: ["กฎหมาย", "อาญา"]` or `category` in standard schema |
| `export default` | 1 file uses dual export (`export const` + `export default`) | `g3s6.js` | Remove `export default` to match the other 24 files |

---

## 6. Suggested Standard Schema

### 6.1 Lesson Schema (JS Object — Current Format)

```js
/**
 * @typedef {Object} Lesson
 * @property {string}   id          - Unique identifier (e.g. "gor1s1")
 * @property {string}   title       - Lesson display title
 * @property {string}   quick       - Quick summary + mnemonics (1-2 paragraphs)
 * @property {string}   easy        - Foundation/basics explanation
 * @property {string}   medium      - Intermediate details + exam techniques
 * @property {string}   hard        - Advanced pitfalls + tricky questions
 * @property {string}   tip         - Memory tricks / summary mnemonics
 * @property {string[]} [tags]      - Optional: subject categories (e.g. ["กฎหมาย", "อาญา"])
 * @property {number}   [order]     - Optional: explicit lesson sequence number
 */
export const lessonId = {
  id: "gor1s1",
  title: "Lesson Title",
  tags: ["tag1", "tag2"],     // ← NEW: replaces ad-hoc subject field
  order: 1,                    // ← NEW: explicit ordering
  quick: `...`,
  easy: `...`,
  medium: `...`,
  hard: `...`,
  tip: `...`,
};
```

### 6.2 Chapter Schema (index.js — Current Format)

```js
/**
 * @typedef {Object} Chapter
 * @property {string}   id        - Unique chapter ID (e.g. "gor1")
 * @property {string}   icon      - Emoji icon (e.g. "🧠")
 * @property {string}   title     - Chapter title (Thai)
 * @property {number}   score     - Exam score weight
 * @property {Lesson[]} subtopics - Array of lesson objects
 */
```

### 6.3 Group Schema (gor/index.js, khor/index.js)

```js
/**
 * @typedef {Object} Group
 * @property {string}   id         - "gor" | "khor"
 * @property {string}   label      - "ภาค ก" | "ภาค ข"
 * @property {string}   fullTitle  - Full group title
 * @property {number}   score      - Total exam score
 * @property {string}   color      - Primary hex color
 * @property {string}   lightColor - Light variant hex color
 * @property {string}   bg         - Background hex color
 * @property {string}   border     - Border hex color
 * @property {Chapter[]} topics    - Array of chapter objects
 */
```

### 6.4 Migration Target: JSON + Markdown Structure (for CMS-readiness)

For future phases, each lesson should become a folder:

```json
// lesson/meta.json
{
  "id": "gor1s1",
  "title": "การคิดวิเคราะห์เชิงภาษา",
  "tags": ["การคิดวิเคราะห์", "ภาษา"],
  "order": 1,
  "difficultyLevels": {
    "quick": true,
    "easy": true,
    "medium": true,
    "hard": true,
    "tip": true
  },
  "media": {
    "hasImages": false,
    "hasQuiz": false,
    "hasFlashcards": false,
    "hasVideo": false,
    "hasPDF": false
  }
}
```

```markdown
<!-- lesson/lesson.md -->
# การคิดวิเคราะห์เชิงภาษา

## Quick
ทดสอบความสามารถด้านภาษาและตรรกะทางภาษา
จำ 5 รูปแบบ → "อ่าน-สรุป-เติม-อุปมา-เรียง"

## Easy
...

## Medium
...

## Hard
...

## Tip
...
```

---

## 7. Schema Validation Rules

To prevent inconsistencies in future contributions:

| Rule | Description | Enforcement |
|------|-------------|-------------|
| **R1** | Every lesson must export a single `const` (no `export default`) | Linter: `no-default-export` |
| **R2** | All 7 fields (`id`, `title`, `quick`, `easy`, `medium`, `hard`, `tip`) must be present | Schema validator |
| **R3** | Each field must be a `string` (not `number`, `object`, etc.) | TypeScript / JSDoc |
| **R4** | `id` must match the file naming pattern (`{group}{chapter}s{lesson}`) | Regex: `/^[gk]\d+s\d+$/` |
| **R5** | No extra ad-hoc fields at the root level (use `tags[]` instead) | Linter rule |
| **R6** | `score` in chapter/index.js must be a positive integer | Schema validator |

---

## 8. Quick Reference — Schema at a Glance

```
┌─────────────────────────────────────────────────────────────┐
│                        LESSON                                │
├───────────────┬─────────────────────────────────────────────┤
│  Field        │  Status                                     │
├───────────────┼─────────────────────────────────────────────┤
│  id           │  ✅ Required — string                       │
│  title        │  ✅ Required — string                       │
│  quick        │  ✅ Required — template literal string      │
│  easy         │  ✅ Required — template literal string      │
│  medium       │  ✅ Required — template literal string      │
│  hard         │  ✅ Required — template literal string      │
│  tip          │  ✅ Required — template literal string      │
│  subject      │  ❌ Inconsistent — replace with tags[]      │
│  export default│ ❌ Inconsistent — remove (1 file only)     │
├───────────────┼─────────────────────────────────────────────┤
│  PROPOSED NEW FIELDS                                        │
├───────────────┼─────────────────────────────────────────────┤
│  tags         │  🔷 Optional — string[]                     │
│  order        │  🔷 Optional — number (explicit sequence)   │
└───────────────┴─────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                        CHAPTER (index.js)                    │
├───────────────┬─────────────────────────────────────────────┤
│  id           │  ✅ Required — string                       │
│  icon         │  ✅ Required — emoji string                 │
│  title        │  ✅ Required — string                       │
│  score        │  ✅ Required — number                       │
│  subtopics    │  ✅ Required — Lesson[]                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                        GROUP (index.js)                      │
├───────────────┬─────────────────────────────────────────────┤
│  id           │  ✅ Required                                │
│  label        │  ✅ Required                                │
│  fullTitle    │  ✅ Required                                │
│  score        │  ✅ Required                                │
│  color        │  ✅ Required — hex                          │
│  lightColor   │  ✅ Required — hex                          │
│  bg           │  ✅ Required — hex                          │
│  border       │  ✅ Required — hex                          │
│  topics       │  ✅ Required — Chapter[]                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. Action Items from This Analysis

| # | Action | Priority | Sprint |
|---|--------|----------|--------|
| 1 | Remove `export default` from `g3s6.js` | Low | Sprint 10 |
| 2 | Remove redundant `gorData.js` / `khorData.js` re-export files | Low | Sprint 10 |
| 3 | Add `tags` field to all lessons (populate from `subject` in g3s6) | Medium | Sprint 11 |
| 4 | Add `order` field for explicit lesson sequencing | Medium | Sprint 11 |
| 5 | Create schema validation script (`npm run validate-schema`) | High | Sprint 11 |
| 6 | Rename lesson files to semantic names (e.g. `01-thinking-analysis.js`) | Medium | Sprint 12 |
| 7 | Generate `docs/LESSON_SCHEMA.md` (this file) ✅ | Done | Sprint 9 |