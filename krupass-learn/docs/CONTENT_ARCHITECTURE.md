# Content Architecture Analysis

> **Generated:** Sprint 8  
> **Objective:** Analyze current learning content structure and plan for future scalability.

---

## 1. Current Folder Structure

```
krupass-learn/
├── src/
│   ├── data/
│   │   ├── gorData.js               # Re-export: gor/index.js
│   │   ├── khorData.js              # Re-export: khor/index.js
│   │   ├── plannerData.js           # Study planner schedule (standalone schema)
│   │   ├── gor/
│   │   │   ├── index.js             # Group-level export → gorTopics[], gorData
│   │   │   ├── gor1/                # Chapter 1 — "ความสามารถในการคิดวิเคราะห์"
│   │   │   │   ├── index.js         # Chapter-level export → {id, icon, title, score, subtopics[]}
│   │   │   │   ├── g1s1.js          # Lesson: การคิดวิเคราะห์เชิงภาษา
│   │   │   │   ├── g1s2.js          # Lesson: การคิดวิเคราะห์เชิงนามธรรม
│   │   │   │   └── g1s3.js          # Lesson: การคิดวิเคราะห์เชิงตัวเลข
│   │   │   ├── gor2/
│   │   │   │   ├── index.js
│   │   │   │   ├── g2s1.js          # Conversation & Communication
│   │   │   │   ├── g2s2.js          # Vocabulary & Grammar
│   │   │   │   ├── g2s3.js          # Structure & Writing
│   │   │   │   └── g2s4.js          # Reading Comprehension
│   │   │   └── gor3/
│   │   │       ├── index.js
│   │   │       ├── g3s1.js          # พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน 2534
│   │   │       ├── g3s2.js
│   │   │       ├── g3s3.js
│   │   │       ├── g3s4.js
│   │   │       ├── g3s5.js
│   │   │       └── g3s6.js          # ป.อาญา ม.147-166
│   │   └── khor/
│   │       ├── index.js             # Group-level export → khorTopics[], khorData
│   │       ├── khor5/               # Chapter 5 — "มาตรฐานความรู้ทั่วไป"
│   │       │   ├── index.js
│   │       │   ├── k5s1.js          # หลักสูตรแกนกลาง 2551
│   │       │   ├── k5s2.js          # ทฤษฎีการเรียนรู้
│   │       │   ├── k5s3.js
│   │       │   ├── k5s4.js
│   │       │   ├── k5s5.js
│   │       │   └── k5s6.js
│   │       └── khor6/               # Chapter 6 — "กฎหมายการศึกษา"
│   │           ├── index.js
│   │           ├── k6s1.js          # รัฐธรรมนูญ 2560 ด้านการศึกษา
│   │           ├── k6s2.js
│   │           ├── k6s3.js
│   │           ├── k6s4.js
│   │           ├── k6s5.js
│   │           └── k6s6.js
│   └── ... (components, features, etc.)
```

---

## 2. Number of Chapters

| Group | Chapter  | Title                                      | Lessons |
|-------|----------|--------------------------------------------|---------|
| gor   | gor1     | ความสามารถในการคิดวิเคราะห์                 | 3       |
| gor   | gor2     | ภาษาอังกฤษ                                | 4       |
| gor   | gor3     | กฎหมายที่เกี่ยวข้องกับการปฏิบัติราชการ        | 6       |
| khor  | khor5    | มาตรฐานความรู้ทั่วไปในการจัดการเรียนการสอน    | 6       |
| khor  | khor6    | กฎหมายการศึกษา                            | 6       |
| **Total** | **5** | | **25**       |

---

## 3. Number of Lessons

| Category | Count |
|----------|-------|
| gor (ภาค ก) | 13 lessons |
| khor (ภาค ข) | 12 lessons |
| **Total** | **25 lessons** |

---

## 4. Data Format

All lesson files use **ES Module JavaScript** (`.js`) with `export const`:

```js
// Pattern used by 24/25 files
export const g1s1 = {
  id: "g1s1",
  title: "...",
  quick: `...`,
  easy: `...`,
  medium: `...`,
  hard: `...`,
  tip: `...`,
};

// Pattern used by 1/25 file (g3s6.js)
export const g3s6 = { ... };
export default g3s6;

// Index files aggregate via named imports
import { g1s1 } from "./g1s1.js";
import { g1s2 } from "./g1s2.js";
// ...
export const gor1 = {
  id: "gor1",
  icon: "🧠",
  title: "...",
  score: 100,
  subtopics: [g1s1, g1s2, g1s3],
};

// Top-level data (gorData.js / khorData.js) re-export from gor|khor/index.js
export { gorData } from "./gor/index.js";
```

---

## 5. Current Strengths

| Strength | Detail |
|----------|--------|
| **Clear hierarchy** | Group (gor/khor) → Chapter (gor1..3, khor5..6) → Lesson (g1s1..g3s6) |
| **Modular imports** | Each index.js re-exports only what consumers need → tree-shakeable |
| **Consistent naming convention** | `g{chapter}s{lesson}` and `k{chapter}s{lesson}` format is predictable |
| **Self-contained lessons** | Each file contains all content (quick, easy, medium, hard, tip) |
| **Zero runtime dependencies for data** | Pure JS objects, no database/network needed |
| **plannerData.js** | Separate schema for study plan → enables features like calendar/schedule |

---

## 6. Current Weaknesses

| Weakness | Impact | Severity |
|----------|--------|----------|
| **File names encode no semantic info** (`g1s1.js` vs `thinking-analysis.js`) | Hard to navigate in VS Code; no at-a-glance understanding | High |
| **No auto-index generation** | Adding a lesson requires editing the index.js manually (4 import lines + 1 export array update) | Medium |
| **Re-export layer is unnecessary** (`gorData.js` → `gor/index.js` → `gorData`) | Extra indirection with no benefit; could remove `gorData.js`/`khorData.js` entirely | Low |
| **No schema validation** | Missing fields (e.g., `g3s6` has `subject` but others don't) go undetected | Medium |
| **Content embedded in JavaScript** | Non-technical editors can't contribute; hard to transform/export; cannot use markdown tooling | High |
| **No metadata for rich media** | No field for images, flashcards, quizzes, videos, PDFs — must add new structure to support these | High |
| **Inconsistent file per chapter** | gor1 has 3 lessons, gor3 has 6 — file sequence `g1s1`..`g3s6` is not obviously ordered without peeking inside | Low |
| **plannerData.js uses separate schema** | Study plan lives in `src/data/` but uses different nesting (weeks/items vs topics/subtopics) | Low |

---

## 7. Recommendation for Future Scalability

### Short-term (Sprint 8-9) — Analysis + Documentation Only
- [x] Generate `docs/CONTENT_ARCHITECTURE.md` (this file)
- [x] Generate `docs/LESSON_SCHEMA.md` (Sprint 9)
- [ ] Keep all `.js` files unchanged

### Medium-term (Sprint 10-12) — Rename & Restructure
1. **Rename lesson files** from `g1s1.js` → `01-thinking-analysis.js` (semantic, zero-impact on imports)
2. **Add `auto-index.js` generator** to automatically rebuild `index.js` files when lessons are added/removed
3. **Standardize lesson schema** across all 25 files (ensure all have same fields, drop `subject` into `tags` or `metadata`)

### Long-term (Sprint 13+) — CMS-ready Migration

**Target structure:**
```
knowledge/
├── gor/
│   ├── index.json                        # auto-generated manifest
│   ├── chapter01/
│   │   ├── meta.json                     # chapter metadata {id, title, icon, score}
│   │   ├── lesson01/
│   │   │   ├── lesson.md                 # content (markdown)
│   │   │   ├── meta.json                 # lesson metadata {id, title, tags}
│   │   │   ├── quiz.json                 # quiz questions
│   │   │   ├── summary.md                # AI-generated summary
│   │   │   ├── flashcards.json           # flashcard deck
│   │   │   └── images/                   # lesson-specific images
│   │   └── lesson02/
│   ├── chapter02/
│   └── ...
├── khor/
│   ├── index.json
│   ├── chapter05/
│   └── chapter06/
└── shared/
    ├── images/
    ├── pdfs/
    └── videos/
```

**Why this matters:**
- **Markdown** is human-readable and non-technical editors can contribute
- **JSON metadata** enables programmatic lookup without parsing JS
- **Separate quiz/images/summary files** mean each asset can be edited independently
- **`meta.json` at each level** provides self-describing structure — no need to read code to understand hierarchy

---

## 8. Migration Plan Toward a CMS-ready Structure

| Phase | Step | Description | Impact |
|-------|------|-------------|--------|
| **P1** | Rename files | `g1s1.js` → `01-thinking-analysis.js` (semantic names) | Zero — imports auto-updated via index.js |
| **P2** | Auto-index | Script scans chapter folders, generates `index.js` | Zero manual maintenance |
| **P3** | Schema Audit | Ensure all 25 lessons follow standard schema | Catch inconsistencies before migration |
| **P4** | Convert JS → JSON+MD | Extract content into `lesson.md` + `meta.json` | All consumers switch from `import` to `fetch/import` |
| **P5** | Add asset directories | `images/`, `quiz.json`, `summary.md` per lesson | Feature teams can work in parallel |
| **P6** | Deprecate `.js` layer | Remove old `src/data/` files, keep compat wrapper if needed | Clean codebase |

**Key Principle:** Each phase is **backward-compatible**. You can stop at any phase and the app still works.

---

## Appendix A: File Count Breakdown

```
src/data/
├── gor/          → 1 index + 3 chapter folders + 3 index + 13 lesson files    = 17 files
├── khor/         → 1 index + 2 chapter folders + 2 index + 12 lesson files   = 15 files
├── gorData.js    → 1 file (re-export wrapper)
├── khorData.js   → 1 file (re-export wrapper)
└── plannerData.js → 1 file (standalone)
Total: 34 files
```

## Appendix B: Data Flow

```
Lesson files (g1s1.js...k6s6.js)
        ↓ import
Chapter index.js (gor1/index.js...khor6/index.js)
        ↓ import
Group index.js (gor/index.js, khor/index.js)
        ↓ import  ↓
    gorData.js    khorData.js   ← re-export layer (redundant)
        ↓             ↓
     App.jsx / StudyView.jsx / Dashboard.jsx