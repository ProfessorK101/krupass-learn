# Milestone 12 — Content Validation & Publishing Workflow

## Objective
Create a publishing workflow that ensures all educational content passes validation before becoming visible to students.

---

## Deliverables

### 1. `src/services/ValidationService.js`
**Validation Service** — Core validation engine with severity-graded rules:

| Entity | Validation Rules | Severity |
|--------|-----------------|----------|
| **Subjects** | Unique ID, Unique Name (no duplicates), Missing fullTitle warning | Critical/Low |
| **Chapters** | Valid subject FK reference, Unique sort_order per subject, Title required | Critical/High |
| **Lessons** | Title required, All 5 difficulty sections exist (quick/easy/medium/hard/tip), Valid status enum, Empty section warnings | Critical/High/Medium |
| **Questions** | Min 2 choices, Exactly 1 correct answer, Explanation required, No duplicate choices, No empty text, Valid lessonId/chapterId/subjectId references | Critical/High/Medium |

**Key Methods:**
- `validateSubjects(subjects)` — Batch validate all subjects
- `validateChapters(chapters, allSubjects)` — Validate chapters with FK checks
- `validateLesson(lesson)` — Single lesson validation (sync)
- `validateLessons(lessons)` — Batch lesson validation
- `validateQuestion(question, context)` — Single question with reference validation
- `validateQuestions(questions, context)` — Batch question validation
- `validateAll()` — Full system validation sweep
- `validateEntity(type, id)` — Validate a single entity by type and ID
- `sortBySeverity(items)` / `groupBySeverity(items)` — Utility helpers

**Validation Levels:** Critical → High → Medium → Low

### 2. `src/features/admin/publishing/ValidationDashboard.jsx`
Full validation status dashboard showing:
- 6 summary cards (Critical, High, Medium, Low, Errors, Warnings counts)
- **Subjects** section — per-subject validation results
- **Chapters** section — per-chapter validation results
- **Lessons** section — per-lesson validation results
- **Questions** section — per-question validation results
- "Run Validation" button for re-validation
- Color-coded error/warning display (red background for errors, yellow for warnings)

### 3. `src/features/admin/publishing/ValidationReport.jsx`
Detailed report for a single entity:
- Groups errors by severity level
- Shows field-level details
- Displays ✅ green banner when validation passes
- Displays ⚠️ yellow banner when passing with warnings
- "Validate Again" and "Back" navigation buttons

### 4. `src/features/admin/publishing/PublishManager.jsx`
Complete 6-stage publishing workflow manager:

```
Draft → Validation → Review → Approved → Published → Archived
```

**Features:**
- Visual pipeline/stage indicator with color-coded dots and connectors
- Subject/Chapter/Lesson selector dropdowns
- Lesson list with status badges (Draft, Validation, Review, Approved, Published, Archived)
- **Validation gate**: Blocks publish when Critical errors exist
- Allows publish with warnings only
- Reviewer input field for audit trail
- **Publish History** stored in localStorage under `kp_publish_history`
- Archive functionality

**3 tabs:** Workflow | Validation Dashboard | Publish History

### 5. `src/features/admin/publishing/PublishHistory.jsx`
Publish history audit trail with:
- Table columns: #, Type, ID, Title, Version, Reviewer, Date, Status, Validation Summary
- Filter by type (lesson/subject/chapter/question)
- Filter by status (published/archived)
- Sortable by date (newest/oldest)
- Statistics summary (total, published, archived, lessons)
- Color-coded validation summary dots (C=Critical, E=Error, W=Warning)
- Responsive horizontal scroll for smaller screens

### 6. `src/features/admin/AdminDashboard.jsx` (Modified)
**New "Publishing" navigation button** — Green "📢 ตรวจสอบ & เผยแพร่" button in nav bar
- Added `page === "publishing"` render block for `PublishManager`
- Added `publishingBtn` style for green highlight button
- Added "📢 ตรวจสอบ & เผยแพร่" quick-action button on overview page

### 7. `src/features/admin/lessons/LessonEditor.jsx` (Modified)
**Validation-aware publish flow:**
- Imported `validationService`
- `handlePublish()` now runs `validationService.validateLesson()` first
- Blocks publish if Critical errors found with descriptive error message
- Directs users to the "ระบบตรวจสอบ & เผยแพร่" system for detailed validation

---

## Architecture Decisions

### Dual-mode Storage
- **localStorage**: Publish history stored under `kp_publish_history` prefix (following existing pattern from `AdminService`)
- **Supabase-ready**: The `adminService.publishLesson()` already supports Supabase, and the validation service uses the same service layer

### No New DB Migrations
- The existing `status` column on `lessons` table handles `draft`/`published`/`archived`
- Additional workflow stages (validation, review, approved) are tracked in the publish history store, not in the database

### Validation is Non-destructive
- Validation only reads content, never modifies it
- Warnings don't block publishing
- Only Critical errors block the publish workflow

### Publish History is Append-only
- Each publish creates a record with reviewer, date, version, and validation summary
- Preserves an audit trail without modifying existing data

### No New npm Packages Required
- All logic is plain JavaScript/React
- Zero new dependencies

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/services/ValidationService.js` | **Created** |
| `src/features/admin/publishing/ValidationDashboard.jsx` | **Created** |
| `src/features/admin/publishing/ValidationReport.jsx` | **Created** |
| `src/features/admin/publishing/PublishManager.jsx` | **Created** |
| `src/features/admin/publishing/PublishHistory.jsx` | **Created** |
| `src/features/admin/AdminDashboard.jsx` | **Modified** |
| `src/features/admin/lessons/LessonEditor.jsx` | **Modified** |
| `docs/MILESTONE12_REPORT.md` | **Created** |

---

## Validation Rules Summary

### Subjects
```javascript
- Unique id ✅
- Non-empty id ✅
- Unique label (name) ✅
- Non-empty label ✅
- Missing fullTitle → Warning (Low)
```

### Chapters
```javascript
- Valid subject_id reference (FK check) ✅
- Non-empty title ✅
- Unique sort_order per subject ✅
- Empty chapters list → Warning (Medium)
```

### Lessons
```javascript
- Non-empty title ✅ (Critical)
- All 5 sections exist (quick, easy, medium, hard, tip) ✅ (High)
- Valid status enum (draft/validation/review/approved/published/archived) ✅ (Medium)
- Empty sections → Warning (Medium)
```

### Questions
```javascript
- Non-empty question text ✅ (Critical)
- Minimum 2 choices ✅ (Critical)
- No empty choice text ✅ (Critical)
- No duplicate choices ✅ (High)
- Exactly one correct answer ✅ (Critical)
- Correct answer exists in choices ✅ (High)
- Non-empty explanation ✅ (Critical)
- Valid lessonId reference ✅ (High)
- Valid chapterId reference ✅ (High)
- Valid subjectId reference ✅ (High)
- Missing lessonId/chapterId/subjectId → Warning (Medium)
```

---

## Build Verification
- [x] All files created/modified
- [x] No new npm packages required
- [x] Running build to verify zero errors