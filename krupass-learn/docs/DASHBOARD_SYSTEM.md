# Dashboard System Documentation

> **Generated:** Milestone 5  
> **Objective:** Student analytics dashboard with intelligent recommendations.

---

## Architecture

```
src/features/dashboard/
├── DashboardPage.jsx              ← Main dashboard page
├── OverallProgressCard.jsx        ← Overall progress circle
├── SubjectProgressCard.jsx        ← Progress by subject
├── ChapterProgressCard.jsx        ← Progress by chapter (table)
├── StudyStreakCard.jsx            ← Consecutive study days
├── RecentActivityCard.jsx         ← Recently studied lessons
├── WeakTopicsCard.jsx             ← Weakest topics/subjects
├── QuizHistoryCard.jsx            ← Quiz statistics
└── StudyRecommendationCard.jsx    ← AI recommendations

src/services/
└── DashboardService.js            ← Data aggregation layer
```

---

## Component Hierarchy

```
DashboardPage
  ├── OverallProgressCard
  ├── StudyStreakCard
  ├── SubjectProgressCard
  ├── QuizHistoryCard
  ├── StudyRecommendationCard
  ├── WeakTopicsCard
  ├── RecentActivityCard
  └── ChapterProgressCard
```

---

## Data Flow

```
DashboardPage mounts
  │
  ▼
dashboardService.getFullDashboard()
  │
  ├── getOverallProgress() → ProgressService
  ├── getSubjectProgress() → ProgressService + ContentService
  ├── getChapterProgress() → ProgressService + ContentService
  ├── getQuizStats() → QuizService
  ├── getWeakTopics() → DashboardService (derived)
  ├── getRecentActivity() → ProgressService
  ├── getStudyStreak() → ProgressService
  ├── getEstimatedCompletion() → ProgressService
  ├── getNextLessonRecommendation() → ProgressService + ContentService
  ├── getNextQuizRecommendation() → QuizService
  └── getBookmarkedCount() → BookmarkService
  │
  ▼
Pass data to individual cards (presentation only)
```

---

## DashboardService API

### Core Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `getOverallProgress()` | `{ percentage, completed, total }` | Overall completion % |
| `getSubjectProgress()` | `Array<SubjectProgress>` | Per-subject progress |
| `getChapterProgress()` | `Array<ChapterProgress>` | Per-chapter progress |
| `getQuizStats()` | `{ total, averageScore, totalQuestions, totalCorrect }` | Quiz statistics |
| `getWeakTopics(limit)` | `Array<WeakTopic>` | Lowest completion topics |
| `getWeakSubjects(limit)` | `Array<WeakSubject>` | Lowest completion subjects |
| `getRecentActivity(limit)` | `Array<Activity>` | Recently studied lessons |
| `getRecentQuizzes(limit)` | `Array<QuizResult>` | Recent quiz history |
| `getStudyStreak()` | `number` | Consecutive study days |
| `getEstimatedCompletion()` | `{ date, daysRemaining }` | Projected finish date |
| `getNextLessonRecommendation()` | `Lesson | null` | Next lesson to study |
| `getNextQuizRecommendation()` | `QuizRecommendation | null` | Next quiz to take |
| `getBookmarkedCount()` | `number` | Total bookmarks |
| `getFullDashboard()` | `DashboardData` | All data at once |

---

## Data Structures

### SubjectProgress
```typescript
{
  id: string;
  title: string;
  percentage: number;
  completed: number;
  total: number;
}
```

### ChapterProgress
```typescript
{
  sectionId: string;
  sectionTitle: string;
  topicId: string;
  topicTitle: string;
  percentage: number;
  completed: number;
  total: number;
}
```

### WeakTopic
```typescript
{
  sectionId: string;
  sectionTitle: string;
  topicId: string;
  topicTitle: string;
  percentage: number;
}
```

### Activity
```typescript
{
  sectionId: string;
  topicId: string;
  subId: string;
  timestamp: number;
}
```

### QuizRecommendation
```typescript
{
  mode: "subject" | "chapter" | "random";
  subjectId: string;
  chapterId: string | null;
  reason: string;
}
```

### DashboardData
```typescript
{
  overall: OverallProgress;
  subjects: SubjectProgress[];
  chapters: ChapterProgress[];
  quizStats: QuizStats;
  weakTopics: WeakTopic[];
  weakSubjects: WeakSubject[];
  recentActivity: Activity[];
  recentQuizzes: QuizResult[];
  studyStreak: number;
  estimatedCompletion: { date: string | null; daysRemaining: number | null };
  nextLesson: Lesson | null;
  nextQuiz: QuizRecommendation | null;
  bookmarkedCount: number;
}
```

---

## Features

### ✅ Implemented
- [x] Overall progress with circular indicator
- [x] Subject-wise progress bars
- [x] Chapter-wise progress table
- [x] Study streak tracking
- [x] Recent activity feed
- [x] Weak topics identification
- [x] Quiz history & statistics
- [x] Smart recommendations (next lesson + quiz)
- [x] Estimated completion date
- [x] Bookmark count

### 🔜 Future Enhancements
- [ ] Supabase sync for dashboard data
- [ ] Historical progress charts
- [ ] Learning time tracking
- [ ] Goal setting
- [ ] Export dashboard as PDF
- [ ] Share achievements
- [ ] Comparison with peers

---

## Usage Example

### Basic Usage
```jsx
import DashboardPage from "./features/dashboard/DashboardPage";

function App() {
  return <DashboardPage onBack={() => console.log("exit")} />;
}
```

### Using DashboardService Directly
```jsx
import dashboardService from "./services/DashboardService";

// Get full dashboard
const data = dashboardService.getFullDashboard();
console.log(data.overall.percentage); // 45
console.log(data.studyStreak); // 5
console.log(data.nextLesson); // { sectionId: "gor", ... }

// Get specific data
const weakTopics = dashboardService.getWeakTopics(5);
const quizStats = dashboardService.getQuizStats();
```

---

## Build

```bash
npm run build
```

**Status:** ✅ Build successful (120 modules)

---

## Notes

- All calculations done in service layer (UI is presentation-only)
- Data aggregated from existing services (Progress, Quiz, Bookmark, Content)
- Fully offline-capable
- Demo mode supported