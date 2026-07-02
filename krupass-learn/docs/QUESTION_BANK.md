# Question Bank System Documentation

> **Generated:** Milestone 6  
> **Objective:** Scalable question bank with advanced filtering and search capabilities.

---

## Architecture

```
src/services/
└── QuestionBankService.js    ← Core question bank service

Storage:
  Phase 1: localStorage (kp_question_bank)
  Phase 2: JSON files (src/data/questions/)
  Phase 3: Supabase database (questions table)
```

---

## Question Schema

### Full Schema

```typescript
{
  id: string;              // Unique identifier
  subject: string;         // Subject ID (e.g., "gor", "khor")
  chapter: string;         // Chapter/topic ID
  lesson: string;          // Lesson/subtopic ID
  difficulty: "easy" | "medium" | "hard";
  year: number;            // Exam year (e.g., 2024)
  exam: string;            // Exam name (e.g., "ครูผู้ช่วย 2566")
  tags: string[];          // Tags (e.g., ["vocabulary", "grammar"])
  question: string;        // Question text
  choices: string[];       // Answer choices [A, B, C, D]
  correctAnswer: string | number; // Correct answer
  explanation: string;     // Explanation text
  references: string;      // Source/reference
  images: string[];        // Image URLs
}
```

### Example Question

```json
{
  "id": "q_1234567890_abc123",
  "subject": "gor",
  "chapter": "gor1",
  "lesson": "g1s1",
  "difficulty": "medium",
  "year": 2024,
  "exam": "ครูผู้ช่วย 2566",
  "tags": ["vocabulary", "synonyms"],
  "question": "คำว่า \"สวย\" ตรงกับคำใด?",
  "choices": [
    "ไม่สวย",
    "งดงาม",
    "ดillusion",
    "น่าเกลียด"
  ],
  "correctAnswer": "งดงาม",
  "explanation": "คำว่า \"สวย\" หมายถึง \"งดงาม\"",
  "references": "หนังสือภาษาไทย ป.1",
  "images": []
}
```

---

## API Reference

### Core Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `getQuestionById(id)` | id: string | `Question \| null` | Get single question by ID |
| `getQuestions(filters)` | filters?: object | `Question[]` | Get all questions with optional filters |
| `getQuestionsBySubject(subjectId)` | subjectId: string | `Question[]` | Get questions by subject |
| `getQuestionsByChapter(chapterId)` | chapterId: string | `Question[]` | Get questions by chapter |
| `getQuestionsByDifficulty(difficulty)` | difficulty: string | `Question[]` | Get questions by difficulty |
| `getQuestionsByTag(tag)` | tag: string | `Question[]` | Get questions by tag |
| `searchQuestions(query)` | query: string | `Question[]` | Full-text search |
| `getRandomQuestions(limit, filters)` | limit, filters | `Question[]` | Get random questions |
| `getWrongQuestions()` | - | `Question[]` | Get questions answered wrong |
| `getBookmarkedQuestions()` | - | `Question[]` | Get bookmarked questions |

### Management Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `addQuestion(question)` | question: Question | `boolean` | Add single question |
| `addQuestions(questions)` | questions: Question[] | `number` | Bulk add questions |
| `updateQuestion(id, updates)` | id, updates | `boolean` | Update question |
| `deleteQuestion(id)` | id: string | `boolean` | Delete question |
| `importFromJSON(questions)` | questions: Question[] | `number` | Import from JSON |
| `exportToJSON()` | - | `Question[]` | Export to JSON |

### Metadata Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `getAllTags()` | `string[]` | Get all unique tags |
| `getAllSubjects()` | `string[]` | Get all unique subjects |
| `getAllChapters()` | `string[]` | Get all unique chapters |
| `getAllYears()` | `number[]` | Get all unique years |
| `getAllExams()` | `string[]` | Get all unique exams |
| `getStats()` | `object` | Get question bank statistics |

---

## Filtering System

### Available Filters

```javascript
{
  subject: string,      // Filter by subject
  chapter: string,      // Filter by chapter
  lesson: string,       // Filter by lesson
  difficulty: string,   // Filter by difficulty
  tags: string[],       // Filter by tags (OR logic)
  year: number,         // Filter by exam year
  exam: string          // Filter by exam name
}
```

### Usage Examples

```javascript
import questionBankService from "./services/QuestionBankService";

// Get all questions
const all = questionBankService.getQuestions();

// Get questions by subject
const gorQuestions = questionBankService.getQuestionsBySubject("gor");

// Get questions by multiple filters
const filtered = questionBankService.getQuestions({
  subject: "gor",
  chapter: "gor1",
  difficulty: "medium",
});

// Get questions by tag
const vocabQuestions = questionBankService.getQuestionsByTag("vocabulary");

// Search questions
const results = questionBankService.searchQuestions("กริยาช่อง");

// Get random questions
const random = questionBankService.getRandomQuestions(20, {
  subject: "gor",
  difficulty: "hard"
});

// Get wrong questions
const wrong = questionBankService.getWrongQuestions();

// Get bookmarked questions
const bookmarked = questionBankService.getBookmarkedQuestions();
```

---

## Storage Strategy

### Phase 1: localStorage (Current)

**Pros:**
- No backend required
- Works offline
- Fast access

**Cons:**
- Limited to ~5MB
- Not synced across devices
- No server-side validation

**Implementation:**
```javascript
const STORAGE_KEY = "kp_question_bank";
localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
```

### Phase 2: JSON Files

**Pros:**
- Version control friendly
- Easy to edit
- Can be bundled with app

**Cons:**
- Requires app rebuild to update
- Not dynamic

**Implementation:**
```
src/data/questions/
├── gor/
│   ├── gor1.json
│   ├── gor2.json
│   └── ...
├── khor/
│   ├── khor1.json
│   └── ...
└── index.json
```

### Phase 3: Supabase Database (Future)

**Pros:**
- Scalable to millions of questions
- Real-time sync
- Advanced queries
- AI integration ready

**Cons:**
- Requires backend setup
- Network dependency

**Schema:**
```sql
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  lesson TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  year INTEGER,
  exam TEXT,
  tags TEXT[],
  question TEXT NOT NULL,
  choices TEXT[] NOT NULL,
  correctAnswer TEXT NOT NULL,
  explanation TEXT,
  references TEXT,
  images TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_questions_subject ON questions(subject);
CREATE INDEX idx_questions_chapter ON questions(chapter);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_tags ON questions USING GIN(tags);
CREATE INDEX idx_questions_year ON questions(year);
```

---

## Future Database Compatibility

### Migration Path

1. **localStorage → JSON**: Export using `exportToJSON()`, convert to JSON files
2. **JSON → Supabase**: Import JSON files using Supabase CLI or API
3. **Hybrid Mode**: Keep localStorage as cache, sync with Supabase

### API Compatibility Layer

```javascript
// Future: QuestionBankService will support multiple backends
class QuestionBankService {
  constructor() {
    this.backend = localStorage; // or 'json' or 'supabase'
  }
  
  async getQuestions(filters) {
    if (this.backend === 'supabase') {
      return await this._fetchFromSupabase(filters);
    }
    return this._fetchFromLocal(filters);
  }
}
```

---

## Future AI Compatibility

### 1. AI-Generated Questions

```javascript
// Future: Generate questions using AI
async function generateQuestion(topic, difficulty) {
  const prompt = `Generate a ${difficulty} question about ${topic}`;
  const question = await aiService.generate(prompt);
  return questionBankService.addQuestion(question);
}
```

### 2. AI-Powered Search

```javascript
// Future: Semantic search
searchQuestions(query) {
  const embedding = await aiService.embed(query);
  return this._vectorSearch(embedding);
}
```

### 3. AI Difficulty Adjustment

```javascript
// Future: Dynamic difficulty based on performance
getAdaptiveQuestions(userId) {
  const performance = getUserPerformance(userId);
  return this.getRandomQuestions(10, {
    difficulty: performance.suggestedDifficulty
  });
}
```

### 4. AI Explanations

```javascript
// Future: Generate explanations
async function enhanceQuestion(id) {
  const question = getQuestionById(id);
  if (!question.explanation) {
    question.explanation = await aiService.explain(
      question.question,
      question.correctAnswer
    );
    updateQuestion(id, question);
  }
}
```

---

## Integration with Quiz Engine

### Current Integration

The Question Bank is designed to work alongside the existing Quiz Engine:

```javascript
// QuizService uses ContentService (not QuestionBank yet)
// Future: QuizService can use QuestionBank for more questions

// Example: Use QuestionBank for quiz
const questions = questionBankService.getRandomQuestions(20, {
  subject: "gor",
  difficulty: "medium"
});

// Feed to QuizEngine
const session = quizService.startQuizFromQuestions(questions);
```

### Migration Path

1. Keep existing QuizEngine intact
2. Add option to use QuestionBank as question source
3. Gradually migrate questions to QuestionBank
4. Eventually replace ContentService questions with QuestionBank

---

## Statistics

### getStats() Output

```javascript
{
  total: 1000,
  bySubject: {
    "gor": 500,
    "khor": 300,
    "plato": 200
  },
  byDifficulty: {
    "easy": 300,
    "medium": 500,
    "hard": 200
  },
  byYear: {
    2024: 400,
    2023: 350,
    2022: 250
  },
  byExam: {
    "ครูผู้ช่วย 2566": 500,
    "ครูผู้ช่วย 2565": 300
  },
  withImages: 150,
  withExplanation: 800
}
```

---

## Usage Example

### Basic Usage

```javascript
import questionBankService from "./services/QuestionBankService";

// Add questions
questionBankService.addQuestion({
  id: "q_001",
  subject: "gor",
  chapter: "gor1",
  lesson: "g1s1",
  difficulty: "easy",
  year: 2024,
  exam: "ครูผู้ช่วย 2566",
  tags: ["vocabulary"],
  question: "What is...?",
  choices: ["A", "B", "C", "D"],
  correctAnswer: "A",
  explanation: "Because...",
  references: "Textbook p.1",
  images: []
});

// Query questions
const easyQuestions = questionBankService.getQuestionsByDifficulty("easy");
const gorQuestions = questionBankService.getQuestionsBySubject("gor");

// Search
const results = questionBankService.searchQuestions("คำกริยา");

// Get statistics
const stats = questionBankService.getStats();
console.log(`Total questions: ${stats.total}`);
console.log(`By subject:`, stats.bySubject);
```

---

## Build

```bash
npm run build
```

**Status:** ✅ Build successful (120 modules)

---

## Notes

- Standalone service (does not modify Quiz Engine)
- Designed for scalability from day one
- Supports multiple storage backends
- Ready for AI integration
- Fully offline-capable in Phase 1