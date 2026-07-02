# Quiz Engine Documentation

> **Generated:** Milestone 4  
> **Objective:** Complete quiz system with multiple modes, scoring, and localStorage persistence.

---

## Architecture

```
src/features/quiz/
├── QuizPage.jsx        ← Mode selection (subject/chapter/random)
├── QuizEngine.jsx      ← Main controller (state management)
├── QuizQuestion.jsx    ← Question display + answer selection
├── QuizResult.jsx      ← Score display + retry/exit
├── QuizReview.jsx      ← Wrong answer review
├── QuizTimer.jsx       ← Elapsed time display
└── QuizProgress.jsx    ← Progress bar

src/services/
└── QuizService.js      ← Business logic (session, scoring, history)
```

---

## Component Hierarchy

```
QuizPage
  ├── Mode Selection (subject/chapter/random)
  └── QuizEngine (when started)
      ├── QuizTimer
      ├── QuizProgress
      ├── QuizQuestion
      │   └── Options (A, B, C, D)
      │   └── Explanation (after answer)
      └── Navigation (Previous/Next/Submit)
          └── QuizResult (when completed)
              └── QuizReview (wrong answers)
```

---

## Data Flow

### 1. Start Quiz
```
User selects mode
  │
  ▼
QuizPage.startQuiz(mode, subjectId, chapterId)
  │
  ▼
QuizEngine mounts
  │
  ▼
quizService.startQuiz()
  │
  ├── _getQuestions() → extract from ContentService
  ├── _shuffle() (for random mode)
  └── Create session { id, questions, answers, ... }
```

### 2. Answer Question
```
User selects option
  │
  ▼
QuizQuestion.onSelect(answer)
  │
  ▼
User clicks "Submit"
  │
  ▼
quizService.submitAnswer(sessionId, questionId, answer)
  │
  ├── Compare with correctAnswer
  ├── Store in session.answers[questionId]
  └── Return { correct, correctAnswer }
```

### 3. Complete Quiz
```
Last question answered
  │
  ▼
User clicks "ดูผลสอบ"
  │
  ▼
quizService.completeQuiz(sessionId)
  │
  ├── Calculate score (correct/total/percentage)
  ├── Get wrong answers
  ├── Save result to localStorage
  └── Return QuizResult
```

---

## Quiz Modes

| Mode | Description | Question Source |
|------|-------------|-----------------|
| `subject` | All questions from entire subject | All chapters |
| `chapter` | Questions from specific chapter | Single chapter |
| `random` | Random 20 questions | Entire subject (shuffled) |

---

## QuizService API

### Core Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `startQuiz(mode, subjectId, chapterId, limit)` | mode, subjectId, chapterId, limit | `QuizSession` | Create new quiz session |
| `getQuestion(sessionId)` | sessionId | `Question` | Get current question |
| `submitAnswer(sessionId, questionId, answer)` | sessionId, questionId, answer | `{ correct, correctAnswer }` | Submit answer |
| `nextQuestion(sessionId)` | sessionId | `boolean` | Move to next question |
| `previousQuestion(sessionId)` | sessionId | `boolean` | Move to previous question |
| `calculateScore(sessionId)` | sessionId | `{ correct, total, percentage }` | Calculate score |
| `completeQuiz(sessionId)` | sessionId | `QuizResult` | Finish quiz and save |

### Retry & Review

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `getWrongAnswers(sessionId)` | sessionId | `WrongAnswer[]` | Get all wrong answers |
| `retryWrongAnswers(sessionId)` | sessionId | `QuizSession` | Retry only wrong questions |

### History & Bookmarks

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `saveResult(result)` | result | `void` | Save to localStorage |
| `getHistory()` | - | `QuizResult[]` | Get quiz history |
| `bookmarkQuestion(questionId)` | questionId | `void` | Bookmark question |
| `unbookmarkQuestion(questionId)` | questionId | `void` | Remove bookmark |
| `isBookmarked(questionId)` | questionId | `boolean` | Check bookmark |

---

## Data Structures

### QuizSession
```typescript
{
  id: string;              // Unique session ID
  mode: "subject" | "chapter" | "random" | "retry";
  subjectId: string;       // Subject ID
  chapterId: string | null; // Chapter ID (for chapter mode)
  questions: Question[];   // Array of questions
  currentIndex: number;    // Current question index
  answers: {               // User answers
    [questionId]: {
      answer: any;
      correct: boolean;
      correctAnswer: any;
    }
  };
  startTime: number;       // Timestamp
  endTime: number | null;  // Timestamp
  completed: boolean;
  score: Score | null;
}
```

### Question
```typescript
{
  id: string;
  type: "multiple_choice";
  question: string;
  options: string[];
  correctAnswer: any;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  topicId: string;
  subId: string;
}
```

### QuizResult
```typescript
{
  id: string;
  mode: string;
  subjectId: string;
  chapterId: string;
  score: {
    correct: number;
    total: number;
    percentage: number;
  };
  totalQuestions: number;
  duration: number;        // Milliseconds
  completedAt: number;     // Timestamp
  wrongAnswers: WrongAnswer[];
}
```

### WrongAnswer
```typescript
{
  question: Question;
  userAnswer: any;
  correctAnswer: any;
}
```

---

## Storage

### localStorage Keys

| Key | Description | Format |
|-----|-------------|--------|
| `kp_quiz_history` | Quiz results history | `QuizResult[]` (max 50) |
| `kp_quiz_bookmarks` | Bookmarked questions | `{ [questionId]: true }` |

---

## Usage Example

### Basic Quiz Flow
```jsx
import QuizPage from "./features/quiz/QuizPage";

function App() {
  return <QuizPage onBack={() => console.log("exit")} />;
}
```

### Using QuizService Directly
```jsx
import quizService from "./services/QuizService";

// Start quiz
const session = await quizService.startQuiz("random", "gor", null, 20);

// Get question
const question = quizService.getQuestion(session.id);

// Submit answer
const { correct } = quizService.submitAnswer(
  session.id,
  question.id,
  "B"
);

// Next question
quizService.nextQuestion(session.id);

// Complete quiz
const result = quizService.completeQuiz(session.id);
console.log(result.score.percentage); // 85

// Retry wrong answers
const retrySession = quizService.retryWrongAnswers(session.id);
```

---

## Features

### ✅ Implemented
- [x] Multiple quiz modes (subject/chapter/random)
- [x] Question navigation (next/previous)
- [x] Answer submission with instant feedback
- [x] Score calculation
- [x] Wrong answer tracking
- [x] Retry incorrect questions
- [x] Quiz history (localStorage)
- [x] Question bookmarks
- [x] Timer display
- [x] Progress bar
- [x] Explanation after each answer
- [x] Result summary with emoji

### 🔜 Future Enhancements
- [ ] Supabase sync for quiz history
- [ ] Leaderboard
- [ ] Streak tracking
- [] Difficulty progression
- [ ] Timed mode (countdown)
- [ ] Question flagging
- [ ] Export results as PDF

---

## Build

```bash
npm run build
```

**Status:** ✅ Build successful (120 modules)

---

## Notes

- All data stored in localStorage (no database required)
- Questions extracted from existing content structure
- Demo mode supported (works without Supabase)
- Fully offline-capable