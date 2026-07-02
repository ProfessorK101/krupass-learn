# Mock Exam System Documentation

> **Generated:** Milestone 7  
> **Objective:** Full mock exam system simulating real exam conditions

---

## Architecture

```
src/features/mock-exam/
├── MockExamPage.jsx        ← Main page (menu, setup, exam, history)
├── MockExamSetup.jsx       ← Exam configuration
├── MockExamEngine.jsx      ← Exam session controller
├── MockExamTimer.jsx       ← Countdown timer
├── MockExamNavigation.jsx  ← Question grid + navigation
├── MockExamResult.jsx      ← Results display
├── MockExamAnalysis.jsx    ← Wrong answers review
└── MockExamHistory.jsx     ← Exam history

src/services/
└── MockExamService.js      ← Core exam logic
```

---

## Features

### 1. Exam Presets
- **ภาค ก** — วิชาภาษาไทย + ภาษาอังกฤษ (50 ข้อ, 90 นาที)
- **ภาค ข** — วิชาคณิตศาสตร์ + วิทยาศาสตร์ (50 ข้อ, 90 นาที)
- **Full Exam** — ทุกวิชา (100 ข้อ, 180 นาที)

### 2. Custom Exam
- Select subjects
- Select chapters
- Question count (10-100)
- Difficulty (easy/medium/hard)
- Years
- Randomization toggle
- Custom duration (10-180 minutes)

### 3. Timer
- Countdown display (MM:SS)
- Color changes:
  - Green: > 5 minutes
  - Orange: ≤ 5 minutes
  - Red: ≤ 1 minute
- Warning messages
- Auto-submit when time runs out

### 4. Navigation
- Question grid (answered/current/unanswered)
- Previous/Next buttons
- Jump to any question
- Progress bar
- Submit button

### 5. Results
- Score circle (percentage)
- Correct/Incorrect/Unanswered counts
- Time used
- Pass/Fail status (70% threshold)
- Emoji indicators

### 6. Analysis
- Wrong answers review
- User answer vs correct answer
- Explanations
- Difficulty tags

### 7. History
- Statistics overview
- Total exams, average score, pass rate
- Exam list with details
- Retry option

### 8. Export
- JSON export of results
- Includes questions, answers, explanations

---

## API Reference

### MockExamService

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `createPresetExam(preset)` | preset: string | MockExam | Create preset exam |
| `createCustomExam(config)` | config: object | MockExam | Create custom exam |
| `startExam(examId)` | examId: string | void | Start exam session |
| `submitAnswer(examId, qId, answer)` | ids + answer | void | Save answer |
| `submitExam(examId)` | examId: string | MockExamResult | Submit exam |
| `autoSubmit(examId)` | examId: string | MockExamResult | Auto-submit |
| `getExam(examId)` | examId: string | MockExam | Get exam |
| `getExamHistory()` | - | MockExam[] | Get history |
| `getExamStats()` | - | object | Get statistics |
| `retryExam(examId)` | examId: string | MockExam | Retry exam |
| `exportResult(examId)` | examId: string | string | Export JSON |
| `deleteExam(examId)` | examId: string | void | Delete exam |
| `clearAll()` | - | void | Clear all exams |
| `getPresets()` | - | array | Get presets |

### MockExam Object

```typescript
{
  id: string;
  preset: string; // "ภาค ก" | "ภาค ข" | "full" | "custom"
  config?: object; // custom config
  questions: Question[];
  duration: number; // minutes
  startTime: number | null;
  endTime: number | null;
  answers: Record<string, any>;
  completed: boolean;
  submitted: boolean;
  result?: MockExamResult;
}
```

### MockExamResult Object

```typescript
{
  examId: string;
  preset: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  duration: number; // ms
  completedAt: number;
  wrongAnswers: Array<{
    question: Question;
    userAnswer: any;
    correctAnswer: any;
  }>;
  passed: boolean; // percentage >= 70
}
```

---

## Usage Example

### Basic Usage

```javascript
import mockExamService from "./services/MockExamService";

// Create preset exam
const exam = mockExamService.createPresetExam("ภาค ก");

// Start exam
mockExamService.startExam(exam.id);

// Submit answers
mockExamService.submitAnswer(exam.id, "q_001", "A");
mockExamService.submitAnswer(exam.id, "q_002", "B");

// Submit exam
const result = mockExamService.submitExam(exam.id);
console.log(`Score: ${result.percentage}%`);

// Retry exam
const newExam = mockExamService.retryExam(exam.id);

// Export result
const json = mockExamService.exportResult(exam.id);
```

### Custom Exam

```javascript
const customExam = mockExamService.createCustomExam({
  subjects: ["gor"],
  chapters: ["gor1"],
  questionCount: 30,
  difficulty: "medium",
  years: [2024, 2023],
  randomize: true,
  duration: 45,
});
```

---

## Integration

### With QuestionBankService

```javascript
// MockExamService uses QuestionBankService internally
const questions = questionBankService.getRandomQuestions(50, {
  subject: "gor"
});
```

### With QuizService

```javascript
// MockExamService is standalone (does not modify QuizService)
// Can be used alongside QuizEngine
```

---

## Storage

**localStorage Key:** `kp_mock_exams`

**Structure:**
```javascript
{
  "exam_1234567890_abc123": {
    id: "exam_1234567890_abc123",
    preset: "ภาค ก",
    questions: [...],
    duration: 90,
    answers: {...},
    result: {...}
  }
}
```

---

## Build

```bash
npm run build
```

**Status:** ✅ Build successful

---

## Notes

- Standalone system (does not modify Quiz Engine)
- Uses QuestionBankService for questions
- Persists locally in localStorage
- Ready for future backend integration