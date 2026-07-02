# Milestone 13 — Adaptive Learning & Recommendation Engine

## Objective
Build a recommendation engine that personalizes study plans based on learner performance.

---

## Deliverables

### 1. `src/services/RecommendationService.js`
**Recommendation Engine** — Aggregates data from existing services (no duplication) to generate personalized recommendations:

| Method | Data Sources | Generates |
|--------|-------------|-----------|
| `getProfile()` | DashboardService, QuizService, MockExamService, BookmarkService | Learner profile summary |
| `getNextLesson()` | DashboardService.getNextLessonRecommendation(), ContentService | Next lesson with priority |
| `getNextQuiz()` | DashboardService.getNextQuizRecommendation() | Next quiz on weak topic |
| `getNextMockExam()` | DashboardService.getQuizStats(), MockExamService.getExamStats() | Mock exam suggestion |
| `getReviewRecommendation()` | QuizService.getHistory(), MockExamService.getExamHistory() | Wrong question review |
| `getRevisionReminder()` | ProgressService.getProgress() | Stale topic revision |
| `getDailyPlan()` | Combines all above | Timed daily study plan |
| `getAllRecommendations()` | All methods | Complete recommendation set |

**Recommendation Types:** Continue Learning, Review Weak Topics, Retry Wrong Questions, Mock Exam Suggestion, Revision Reminder

**Priority System:** Critical → High → Medium → Low

**Priority Rules:**
| Type | Priority Condition |
|------|-------------------|
| Continue Learning | Critical if <30%, High if <60%, Medium if <80%, Low otherwise |
| Quiz | Critical if weak topic <30%, High if <50%, Medium otherwise |
| Mock Exam | High if quiz avg ≥60% & progress ≥50% & no recent exam |
| Retry Wrong | Critical if >10 wrong, High if >5, Medium if >2 |
| Revision | High if >14 days stale, Medium if >7 days |

**History:** localStorage under `kp_recommendation_history`, append-only, max 100 entries

### 2. `src/features/recommendation/RecommendationDashboard.jsx`
Main recommendation hub with:
- Dark gradient header with "🎯 คำแนะนำเฉพาะบุคคล" title
- **Profile bar**: Overall progress %, study streak, avg score, mock exams count, lessons completed, bookmarks, estimated completion date
- **Tabs**: Overview | History
- **Daily Plan Card**: Interactive plan with checkboxes and progress bar
- **Study Path Card**: Visual learning path with arrows
- **Weak Topic Card**: Color-coded topics with thresholds
- **Recommendation grid**: All recommendations displayed as cards
- **Refresh button** and **Close button**

### 3. `src/features/recommendation/DailyPlanCard.jsx`
- Today's study plan with date and total time estimate
- Each item has: checkbox, title, reason, priority badge, time estimate, "Start" button
- Progress bar showing completion %
- Checkboxes persist to localStorage (`kp_daily_plan_YYYY-MM-DD`)
- Summary footer showing completed items and remaining time
- Empty state when no recommendations

### 4. `src/features/recommendation/WeakTopicCard.jsx`
- Color-coded threshold system:
  - 🔴 Red (<30%) — ต้องปรับปรุง
  - 🟠 Orange (30-50%) — อ่อน
  - 🟡 Yellow (50-70%) — พอใช้
  - 🟢 Green (>70%) — ดี
- Subject summary chips with percentages
- Progress bars per topic
- "เรียนต่อ" button for each topic
- Empty state when no data

### 5. `src/features/recommendation/StudyPathCard.jsx`
- Visual learning path with arrow connectors
- Up to 4 steps: "เรียนบทต่อไป" → "ทำแบบทดสอบ" → "ทบทวนข้อผิด" → "ข้อสอบจำลอง"
- Each step shows: icon, title, description, time estimate, "Start" button
- First step highlighted with active border
- Empty state when no path available

### 6. `src/features/recommendation/RecommendationHistory.jsx`
- Filterable table (by type and priority)
- Columns: #, Date, Type, Action, Priority, Details
- Stats bar: total, Critical, High, Medium, Low counts
- Color-coded priority badges
- Empty state: "ยังไม่มีประวัติคำแนะนำ"

### 7. `src/App.jsx` (Modified)
- Added `RecommendationDashboard` import
- Added `"recommendation"` page handling in hash routing
- Added navigation logic: `#/recommendation` hash
- `onNavigate` handler maps recommendation actions to hash navigation:
  - `"study"` → `#/study/{sectionId}/{topicId}/{subId}`
  - `"quiz"` → `#/quiz?mode=...&subject=...&chapter=...`
  - `"mock-exam"` → `#/mock-exam`
  - `"review"` → `#/quiz`
- Added `handlePageChange("recommendation")` routing

---

## Architecture Decisions

### No Data Duplication
The `RecommendationService` reads exclusively from existing services:
- `DashboardService`: progress, weak topics, streak, next lesson/quiz, quiz stats
- `QuizService`: quiz history, wrong answers
- `MockExamService`: exam history, stats
- `BookmarkService`: bookmark count
- `ProgressService`: completion timestamps for revision reminders
- `ContentService`: subject/topic titles for enrichment

### Priority-driven UI
- Critical recommendations appear first with red styling
- High with orange, Medium with yellow, Low with green
- Priority is computed dynamically based on learner metrics

### Ephemeral Daily Plans
- Daily plan regenerates each time the dashboard loads
- Plan completion persists in localStorage per date
- History is append-only for analytics

### Storage
- **localStorage**: Recommendation history under `kp_recommendation_history`
- **Supabase-ready**: Architecture supports future DB backend via existing service layer

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/services/RecommendationService.js` | **Created** |
| `src/features/recommendation/RecommendationDashboard.jsx` | **Created** |
| `src/features/recommendation/DailyPlanCard.jsx` | **Created** |
| `src/features/recommendation/WeakTopicCard.jsx` | **Created** |
| `src/features/recommendation/StudyPathCard.jsx` | **Created** |
| `src/features/recommendation/RecommendationHistory.jsx` | **Created** |
| `src/App.jsx` | **Modified** |
| `docs/MILESTONE13_REPORT.md` | **Created** |

---

## Data Flow

```
User Activity
     ↓
ProgressService, QuizService, MockExamService, BookmarkService
     ↓
RecommendationService (aggregates + analyzes)
     ↓
getAllRecommendations()
     ↓
{
  profile: { overallProgress, quizStats, examStats, studyStreak, ... },
  dailyPlan: { date, recommendations[], totalMinutes },
  nextLesson: { type, action, priority, data, reason },
  nextQuiz: { type, action, priority, data, reason },
  nextMockExam: { type, action, priority, data, reason },
  reviewRecommendation: { type, action, priority, data, reason },
  revisionReminder: { type, action, priority, data, reason }
}
     ↓
RecommendationDashboard renders cards
     ↓
User clicks "Start" → navigates via hash routing
```

---

## Build Verification
- [x] All files created/modified
- [x] No new npm packages required
- [x] Build verification with zero errors