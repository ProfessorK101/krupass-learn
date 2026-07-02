# PROJECT MAP: KruPass Learning Platform

> **Purpose:** This document provides a complete architectural overview of the KruPass learning platform. New developers should be able to understand the entire project structure, component hierarchy, service dependencies, and key user flows within 15 minutes.

---

## 1. 📁 Folder Tree Structure

```
krupass-learn/
├── 📄 package.json                        # Project dependencies & scripts
├── 📄 vite.config.js                      # Vite build configuration
├── 📄 .env.example                        # Environment variable template
├── 📁 public/                             # Static assets
├── 📁 supabase/                           # Database configuration
│   └── 📁 migrations/                     # SQL migration files
│       ├── 📄 001_profiles.sql            # Profiles table
│       └── 📄 002_bookmarks.sql           # Bookmarks table
├── 📁 src/                                # Main application source
│   ├── 📄 main.jsx                        # Entry point
│   ├── 📄 App.jsx                         # Root component (routing + state)
│   ├── 📄 App.css                         # Global styles
│   │
│   ├── 📁 auth/                           # Authentication module
│   │   ├── 📄 authService.js              # Supabase-based auth service
│   │   ├── 📄 AuthProvider.jsx            # Auth context provider
│   │   ├── 📄 AuthContext.js              # Auth React context
│   │   ├── 📄 PrivateRoute.jsx            # Protected route wrapper
│   │   └── 📄 GuestRoute.jsx             # Guest-only route wrapper
│   │
│   ├── 📁 pages/                          # Page-level components
│   │   ├── 📄 LoginPage.jsx               # Login screen
│   │   ├── 📄 RegisterPage.jsx            # Registration screen
│   │   ├── 📄 HomePage.jsx                # Home / landing
│   │   ├── 📄 DashboardPage.jsx           # Legacy dashboard page
│   │   ├── 📄 StudyPage.jsx               # Study page wrapper
│   │   ├── 📄 SearchPage.jsx              # Search page wrapper
│   │   ├── 📄 PlannerPage.jsx             # Planner page wrapper
│   │   ├── 📄 ProfilePage.jsx             # User profile page
│   │   └── 📄 AdminPage.jsx               # Admin page
│   │
│   ├── 📁 features/                       # Feature modules (smart containers)
│   │   ├── 📁 lessons/                    # Core lesson study feature
│   │   │   ├── 📄 Dashboard.jsx           # Subject/topic dashboard
│   │   │   └── 📄 StudyView.jsx           # Lesson content viewer
│   │   ├── 📁 search/                     # Search feature
│   │   │   └── 📄 SearchArea.jsx          # Search UI + results
│   │   ├── 📁 planner/                    # Study planner feature
│   │   │   └── 📄 Planner.jsx             # Study schedule planner
│   │   ├── 📁 dashboard/                  # Analytics dashboard (new)
│   │   │   ├── 📄 DashboardPage.jsx       # Main analytics page
│   │   │   ├── 📄 OverallProgressCard.jsx # Overall completion %
│   │   │   ├── 📄 SubjectProgressCard.jsx # Per-subject progress
│   │   │   ├── 📄 ChapterProgressCard.jsx # Per-chapter progress
│   │   │   ├── 📄 StudyStreakCard.jsx     # Consecutive study days
│   │   │   ├── 📄 RecentActivityCard.jsx  # Recently studied items
│   │   │   ├── 📄 WeakTopicsCard.jsx      # Weakest topics list
│   │   │   ├── 📄 QuizHistoryCard.jsx     # Recent quiz results
│   │   │   └── 📄 StudyRecommendationCard.jsx # Next recommended lesson
│   │   ├── 📁 quiz/                       # Quiz system (new)
│   │   │   ├── 📄 QuizPage.jsx            # Quiz mode selection
│   │   │   ├── 📄 QuizEngine.jsx          # Quiz state machine
│   │   │   ├── 📄 QuizQuestion.jsx        # Question renderer
│   │   │   ├── 📄 QuizResult.jsx          # Score summary
│   │   │   ├── 📄 QuizTimer.jsx           # Countdown timer
│   │   │   ├── 📄 QuizProgress.jsx        # Progress bar
│   │   │   └── 📄 QuizReview.jsx          # Wrong answer review
│   │   └── 📁 mock-exam/                  # Mock exam system (new)
│   │       ├── 📄 MockExamPage.jsx        # Exam hub (presets)
│   │       ├── 📄 MockExamSetup.jsx       # Custom exam config
│   │       ├── 📄 MockExamEngine.jsx      # Exam state machine
│   │       ├── 📄 MockExamTimer.jsx       # Exam countdown
│   │       ├── 📄 MockExamNavigation.jsx  # Question navigator
│   │       ├── 📄 MockExamResult.jsx      # Score + pass/fail
│   │       ├── 📄 MockExamAnalysis.jsx    # Detailed analysis
│   │       └── 📄 MockExamHistory.jsx     # Past exam results
│   │
│   ├── 📁 components/                     # Reusable UI components
│   │   └── 📁 layout/                     # Layout components
│   │       ├── 📄 Header.jsx              # Top navigation bar
│   │       ├── 📄 NavigationBar.jsx       # Subject/chapter nav
│   │       └── 📄 DarkModeToggle.jsx      # Dark mode switch
│   │
│   ├── 📁 services/                       # Business logic layer
│   │   ├── 📄 ContentService.js           # Lesson content provider
│   │   ├── 📄 SearchService.js            # Fuse.js full-text search
│   │   ├── 📄 ProgressService.js          # Study progress tracker
│   │   ├── 📄 BookmarkService.js          # Bookmark manager
│   │   ├── 📄 QuizService.js              # Quiz session manager
│   │   ├── 📄 DashboardService.js         # Analytics aggregator
│   │   ├── 📄 MockExamService.js          # Mock exam manager
│   │   └── 📄 QuestionBankService.js      # Question bank CRUD
│   │
│   ├── 📁 data/                           # Static content data
│   │   ├── 📁 gor/                        # ภาค ก (Thai/English)
│   │   │   └── 📁 gor3/                   # Gor chapter 3
│   │   │       └── 📄 index.js
│   │   ├── 📁 khor/                       # ภาค ข (Math/Science)
│   │   └── 📄 plannerData.js              # Study plan data
│   │
│   ├── 📁 lib/                            # Utility libraries
│   │   └── 📄 supabase.js                 # Supabase client singleton
│   │
│   ├── 📁 utils/                          # Utility functions
│   │   ├── 📄 analytics.js                # Event tracking
│   │   └── 📄 darkMode.js                 # Dark mode helpers
│   │
│   ├── 📁 contexts/                       # React context providers
│   ├── 📁 hooks/                          # Custom React hooks
│   ├── 📁 config/                         # App configuration
│   │   ├── 📄 appConfig.js
│   │   └── 📄 features.js                 # Feature flags
│   ├── 📁 api/                            # API utilities
│   ├── 📁 constants/                      # Static constants
│   ├── 📁 assets/                         # Images & media
│   └── 📁 layouts/                        # Layout wrappers
│       ├── 📄 MainLayout.jsx
│       ├── 📄 DashboardLayout.jsx
│       ├── 📄 StudyLayout.jsx
│       └── 📄 AdminLayout.jsx
│
└── 📁 prompts/                            # AI prompt templates
    ├── 📄 teacher.md
    ├── 📄 quiz.md
    ├── 📄 review.md
    ├── 📄 developer.md
    └── 📄 seo.md
```

---

## 2. 🧩 Component Hierarchy

### 2.1 Top-Level Component Tree

```mermaid
graph TD
    A["index.html / main.jsx"] --> B["<App />"]
    
    B --> C{"isAuthenticated?"}
    C -- "No" --> D["<LoginPage />"]
    C -- "No" --> E["<RegisterPage />"]
    C -- "Yes" --> F["<AuthProvider />"]
    F --> G["<StudyApp />"]
    
    G --> H["<Header />"]
    G --> I["<NavigationBar />"]
    G --> J["<SearchArea />"]
    
    G --> K{"page state"}
    K -- "learn" --> L["<Dashboard />"]
    K -- "learn" --> M["<StudyView />"]
    K -- "planner" --> N["<Planner />"]
    K -- "dashboard_analysis" --> O["<DashboardPage />"]
    K -- "quiz" --> P["<QuizPage />"]
    K -- "mock-exam" --> Q["<MockExamPage />"]
    
    O --> O1["OverallProgressCard"]
    O --> O2["SubjectProgressCard"]
    O --> O3["ChapterProgressCard"]
    O --> O4["StudyStreakCard"]
    O --> O5["RecentActivityCard"]
    O --> O6["WeakTopicsCard"]
    O --> O7["QuizHistoryCard"]
    O --> O8["StudyRecommendationCard"]
    
    P --> P1["<QuizEngine />"]
    P1 --> P2["QuizQuestion"]
    P1 --> P3["QuizTimer"]
    P1 --> P4["QuizProgress"]
    P1 --> P5["QuizResult"]
    P1 --> P6["QuizReview"]
    
    Q --> Q1["<MockExamSetup />"]
    Q --> Q2["<MockExamEngine />"]
    Q2 --> Q3["MockExamTimer"]
    Q2 --> Q4["MockExamNavigation"]
    Q2 --> Q5["MockExamResult"]
    Q2 --> Q6["MockExamAnalysis"]
    Q2 --> Q7["MockExamHistory"]
```

### 2.2 Separation of Concerns

| Layer | Role | Location | Examples |
|-------|------|----------|----------|
| **Pages** | Route entry points | `src/pages/` | `LoginPage`, `StudyPage` |
| **Features** | Smart containers | `src/features/` | `QuizEngine`, `DashboardPage` |
| **Components** | Pure presentation | `src/components/` | `Header`, `NavigationBar` |
| **Services** | Business logic + data | `src/services/` | `QuizService`, `ContentService` |
| **Data** | Static content | `src/data/` | `gorData`, `khorData` |
| **Auth** | Authentication | `src/auth/` | `authService`, `AuthProvider` |
| **Lib** | Infrastructure | `src/lib/` | `supabase.js` |

---

## 3. ⚙️ Service Dependencies

```mermaid
graph LR
    subgraph "Services Layer"
        CS[ContentService]
        SS[SearchService]
        PS[ProgressService]
        BS[BookmarkService]
        QS[QuizService]
        DS[DashboardService]
        MES[MockExamService]
        QBS[QuestionBankService]
    end
    
    subgraph "Infrastructure"
        SUP[Supabase Client]
        LS[localStorage]
        DATA[Static Data Files]
    end
    
    subgraph "Feature Consumers"
        APP[App / StudyApp]
        DP[DashboardPage]
        QP[QuizPage]
        MEP[MockExamPage]
    end
    
    CS --> DATA
    SS --> CS
    PS --> LS
    BS --> LS
    QS --> CS
    QS --> LS
    DS --> PS
    DS --> QS
    DS --> BS
    DS --> CS
    MES --> QBS
    MES --> LS
    QBS --> LS
    
    SUP --> AUTH[authService]
    AUTH --> LS(demo mode fallback)
    
    APP --> CS
    APP --> SS
    APP --> AUTH
    APP --> PS
    APP --> BS
    
    DP --> DS
    QP --> QS
    MEP --> MES
    
    style CS fill:#4a90d9,color:#fff
    style DS fill:#50c878,color:#fff
    style QS fill:#ff6b6b,color:#fff
    style MES fill:#9b59b6,color:#fff
    style QBS fill:#f39c12,color:#fff
    style SUP fill:#3ecf8e,color:#fff
```

### Service Responsibility Matrix

| Service | Persistence | Key Dependencies | Consumers |
|---------|------------|-----------------|-----------|
| **ContentService** | Static files | `gorData`, `khorData` | App, NavigationBar, QuizService |
| **SearchService** | In-memory index | ContentService + Fuse.js | SearchArea, App |
| **ProgressService** | localStorage | None | App, DashboardService |
| **BookmarkService** | localStorage | None | App, DashboardService |
| **QuizService** | localStorage | ContentService (dynamic import) | QuizPage, DashboardService |
| **DashboardService** | Aggregator | ProgressService + QuizService + BookmarkService + ContentService | DashboardPage |
| **MockExamService** | localStorage | QuestionBankService | MockExamPage |
| **QuestionBankService** | localStorage | None | MockExamService |
| **authService** | Supabase Auth | supabase.js | App |

---

## 4. 📊 Data Flow Architecture

```mermaid
sequenceDiagram
    participant User as User
    participant UI as React UI
    participant Ctx as App State
    participant Svc as Service Layer
    participant Store as Persistence
    
    User->>UI: Click / Interact
    UI->>Ctx: setState / callback
    Ctx->>Svc: Service method call
    alt localStorage Service
        Svc->>Store: Read/write localStorage
        Store-->>Svc: Data
    else Static Data
        Svc->>Store: Import JS module
        Store-->>Svc: Content objects
    else Supabase
        Svc->>Store: Supabase query
        Store-->>Svc: Response
    end
    Svc-->>Ctx: Return result
    Ctx-->>UI: Re-render with new data
    UI-->>User: Display updated view
```

### Primary Data Flow Patterns

```
Feature/Page → Service Layer → Storage → State Update → Re-render
```

1. **Static Content** (lessons): `ContentService` → imports `gorData` / `khorData` → returns objects
2. **User Progress**: `ProgressService` → localStorage `kp_progress` key → React state in `App`
3. **Quiz Sessions**: `QuizService` → in-memory `Map` + localStorage history → results
4. **Exam Sessions**: `MockExamService` → localStorage `kp_mock_exams` → exam results
5. **Auth Sessions**: `authService` → Supabase `auth.getSession()` → React `useState` in `App`

---

## 5. 🔐 Authentication Flow

```mermaid
sequenceDiagram
    participant User as Browser User
    participant App as App Component
    participant Auth as authService
    participant Supa as Supabase Auth
    participant LS as localStorage
    
    Note over App: App mounts → check session
    App->>Auth: getSession()
    Auth->>Supa: supabase.auth.getSession()
    
    alt No Session
        Supa-->>Auth: null
        Auth-->>App: { user: null, session: null }
        App-->>User: Show LoginPage / RegisterPage
    else Has Session
        Supa-->>Auth: Session token
        Auth-->>App: { user, session }
        App->>App: setIsAuthenticated(true)
        App-->>User: Show StudyApp (dashboard)
    end
    
    Note over User,App: Login Flow
    User->>App: Enter email + password
    App->>Auth: login(email, password)
    
    alt Demo Mode (no Supabase keys)
        Auth->>Auth: Create fake user/session
        Auth-->>App: { user: demo-user, session: demo-token }
    else Real Supabase
        Auth->>Supa: supabase.auth.signInWithPassword()
        Supa-->>Auth: Session + User
        Auth-->>App: { user, session }
    end
    
    App->>App: setIsAuthenticated(true)
    App-->>User: Redirect to Dashboard
    
    Note over User,App: Logout Flow
    User->>App: Click logout
    App->>Auth: logout()
    Auth->>Supa: supabase.auth.signOut()
    Auth->>Auth: Clear user/session
    Auth-->>App: { error: null }
    App->>App: setIsAuthenticated(false)
    App-->>User: Show LoginPage
```

### Key Authentication Decisions

- **Auth Strategy**: Simple `useState` in `App` (no Context-based auth token management)
- **Routing**: Hash-based (`#/dashboard`, `#/quiz`, etc.) via `window.location.hash` + `hashchange` listener
- **Auth Wrapper**: `<AuthProvider>` wraps `<StudyApp>` but does NOT handle login/logout (that's in `App`)
- **Demo Mode**: If `VITE_SUPABASE_URL` is unset, uses fake users (no real auth)
- **Database Tables**: `profiles` and `bookmarks` tables exist in migration scripts but are only accessed by `authService.createProfileIfMissing()`

---

## 6. 📈 Dashboard Flow

```mermaid
graph TD
    A["DashboardPage mounts"] --> B["useEffect: loadData()"]
    B --> C["dashboardService.getFullDashboard()"]
    
    C --> D1["getOverallProgress()"]
    C --> D2["getSubjectProgress()"]
    C --> D3["getChapterProgress()"]
    C --> D4["getQuizStats()"]
    C --> D5["getWeakTopics(5)"]
    C --> D6["getWeakSubjects(3)"]
    C --> D7["getRecentActivity(10)"]
    C --> D8["getRecentQuizzes(5)"]
    C --> D9["getStudyStreak()"]
    C --> D10["getEstimatedCompletion()"]
    C --> D11["getNextLessonRecommendation()"]
    C --> D12["getNextQuizRecommendation()"]
    C --> D13["getBookmarkedCount()"]
    
    D1 --> PS1[ProgressService]
    D2 --> PS2[ProgressService]
    D3 --> PS3[ProgressService]
    D4 --> QS1[QuizService]
    D7 --> PS4[ProgressService]
    D8 --> QS2[QuizService]
    D13 --> BS1[BookmarkService]
    
    PS1 --> CS1[ContentService]
    PS2 --> CS2[ContentService]
    PS3 --> CS3[ContentService]
    
    C --> E["Return aggregate object"]
    E --> F["setData(dashboardData)"]
    F --> G["Re-render 8 Dashboard Cards"]
    
    G --> H1["<OverallProgressCard />"]
    G --> H2["<SubjectProgressCard />"]
    G --> H3["<ChapterProgressCard />"]
    G --> H4["<StudyStreakCard />"]
    G --> H5["<RecentActivityCard />"]
    G --> H6["<WeakTopicsCard />"]
    G --> H7["<QuizHistoryCard />"]
    G --> H8["<StudyRecommendationCard />"]
```

### Dashboard Data Sources

| Card Component | Data Method | Source Service |
|---------------|------------|----------------|
| OverallProgressCard | `getOverallProgress()` | ProgressService |
| SubjectProgressCard | `getSubjectProgress()` | ProgressService |
| ChapterProgressCard | `getChapterProgress()` | ProgressService |
| StudyStreakCard | `getStudyStreak()` | ProgressService |
| RecentActivityCard | `getRecentActivity()` | ProgressService |
| WeakTopicsCard | `getWeakTopics()` | ProgressService |
| QuizHistoryCard | `getRecentQuizzes()` | QuizService |
| StudyRecommendationCard | `getNextLessonRecommendation()` + `getNextQuizRecommendation()` | ProgressService + QuizService |

---

## 7. 📝 Quiz Flow

```mermaid
sequenceDiagram
    participant User as User
    participant QP as QuizPage
    participant QE as QuizEngine
    participant QS as QuizService
    participant CS as ContentService
    
    User->>QP: Select mode (subject/chapter/random)
    QP->>QE: <QuizEngine config={...} />
    QE->>QS: startQuiz(mode, subjectId, chapterId)
    
    Note over QS: Generate session ID
    QS->>CS: _getQuestions(mode, subjectId, chapterId)
    CS->>CS: Import ContentService (dynamic)
    CS-->>QS: Array of questions
    QS->>QS: Normalize + shuffle
    QS-->>QE: QuizSession object
    
    loop For each question
        QE->>QE: Display current question
        User->>QE: Select answer
        QE->>QS: submitAnswer(sessionId, questionId, answer)
        QS->>QS: Check correctness
        QS-->>QE: { correct: bool, correctAnswer }
        QE->>QE: Show feedback
        User->>QE: Next question
        QE->>QS: nextQuestion(sessionId)
    end
    
    Note over QE,QS: Last question → Complete
    QE->>QS: completeQuiz(sessionId)
    QS->>QS: calculateScore()
    QS->>QS: getWrongAnswers()
    QS->>QS: saveResult() → localStorage
    QS-->>QE: QuizResult object
    
    QE->>QE: Show <QuizResult /> screen
    User->>QE: View wrong answers
    QE->>QE: Show <QuizReview />
    User->>QE: Retry wrong answers
    QE->>QS: retryWrongAnswers(sessionId)
    QS-->>QE: New session (wrong q's only)
    
    User->>QE: Exit
    QE-->>QP: onExit callback
    QP-->>User: Back to quiz selection
```

### Quiz Service Session Lifecycle

```mermaid
stateDiagram-v2
    [*] --> SELECTION: Open QuizPage
    SELECTION --> ACTIVE: startQuiz()
    ACTIVE --> ANSWERED: submitAnswer()
    ANSWERED --> ACTIVE: nextQuestion()
    ACTIVE --> COMPLETED: completeQuiz() / last question
    COMPLETED --> REVIEW: Show QuizReview
    REVIEW --> ACTIVE: retryWrongAnswers()
    REVIEW --> SELECTION: Exit
    COMPLETED --> SELECTION: Exit
```

### Quiz Data Model

```javascript
QuizSession = {
  id: "quiz_1234567890_abc123",
  mode: "subject" | "chapter" | "random" | "retry",
  subjectId: "gor",
  chapterId: "gor3" | null,
  questions: [{ id, type, question, options, correctAnswer, explanation, difficulty }],
  currentIndex: 0,
  answers: { "q_0": { answer: "A", correct: true, correctAnswer: "A" } },
  startTime: 1700000000000,
  endTime: 1700000300000 | null,
  completed: false,
  score: null | { correct: 15, total: 20, percentage: 75 }
}
```

---

## 8. 📋 Mock Exam Flow

```mermaid
sequenceDiagram
    participant User as User
    participant MEP as MockExamPage
    participant MES as MockExamService
    participant QBS as QuestionBankService
    participant LS as localStorage
    
    User->>MEP: Select exam preset
    Note over MEP: Presets: "ภาค ก", "ภาค ข", "Full Exam"
    MEP->>MES: createPresetExam("ภาค ก")
    MES->>QBS: getRandomQuestions(50, { subject: "gor" })
    QBS->>LS: Read question bank
    LS-->>QBS: Question[]
    QBS-->>MES: 50 random questions
    MES->>MES: Generate exam ID
    MES->>MES: Save exam to storage
    MES-->>MEP: Exam object
    
    MEP->>MEP: <MockExamEngine exam={exam} />
    MEP->>MES: startExam(examId)
    MES->>MES: Set startTime, calculate endTime
    
    Note over MEP,User: Exam in progress
    par Timer
        MEP->>MEP: MockExamTimer counts down
        MEP->>MES: autoSubmit(examId) when time expires
    and Navigation
        User->>MEP: Navigate questions
        MEP->>MES: submitAnswer(examId, qId, answer)
    end
    
    User->>MEP: Submit exam
    MEP->>MES: submitExam(examId)
    MES->>MES: Calculate results
    Note over MES: Correct / Incorrect / Unanswered
    MES->>MES: Pass threshold: >= 70%
    MES->>LS: Save result
    MES-->>MEP: MockExamResult
    
    MEP->>MEP: Show result screen
    User->>MEP: View analysis
    MEP->>MEP: <MockExamAnalysis />
    User->>MEP: View history
    MEP->>MEP: <MockExamHistory />
    MES-->>MEP: getExamHistory()
    
    User->>MEP: Retry exam
    MEP->>MES: retryExam(examId)
    MES-->>MEP: New exam with same config
```

### Mock Exam Presets

| Preset | Subject | Questions | Duration (min) |
|--------|---------|-----------|----------------|
| ภาค ก | gor (Thai/English) | 50 | 90 |
| ภาค ข | khor (Math/Science) | 50 | 90 |
| Full Exam | All | 100 | 180 |

### Mock Exam State Machine

```mermaid
stateDiagram-v2
    [*] --> SELECTION: Open MockExamPage
    SELECTION --> SETUP: Custom exam
    SELECTION --> CONFIGURED: Preset exam
    SETUP --> CONFIGURED: Configure & create
    CONFIGURED --> ACTIVE: startExam()
    ACTIVE --> ACTIVE: submitAnswer() / navigate()
    ACTIVE --> SUBMITTED: submitExam() / autoSubmit() (timeout)
    SUBMITTED --> RESULT: Show MockExamResult
    RESULT --> ANALYSIS: Show MockExamAnalysis
    RESULT --> HISTORY: Show MockExamHistory
    RESULT --> CONFIGURED: retryExam()
    ANALYSIS --> SELECTION: Exit
    HISTORY --> SELECTION: Exit
    RESULT --> SELECTION: Exit
```

---

## 9. ❓ Question Bank Flow

```mermaid
graph TD
    subgraph "QuestionBankService API"
        QB["QuestionBankService (singleton)"]
        QB --> CRUD["CRUD Operations"]
        QB --> FILTER["Filtering"]
        QB --> SEARCH["Search"]
        QB --> STATS["Statistics"]
    end
    
    subgraph "CRUD"
        C1["getQuestionById(id)"]
        C2["addQuestion(q)"]
        C3["addQuestions([q])"]
        C4["updateQuestion(id, updates)"]
        C5["deleteQuestion(id)"]
        C6["clearAll()"]
        C7["importFromJSON([])"]
        C8["exportToJSON()"]
    end
    
    subgraph "Filtering"
        F1["getQuestions(filters)"]
        F2["getQuestionsBySubject()"]
        F3["getQuestionsByChapter()"]
        F4["getQuestionsByDifficulty()"]
        F5["getQuestionsByTag()"]
        F6["getRandomQuestions(limit, filters)"]
    end
    
    subgraph "Search"
        S1["searchQuestions(query)"]
        S2["getWrongQuestions()"]
        S3["getBookmarkedQuestions()"]
    end
    
    subgraph "Persistence"
        LS["localStorage<br/>key: kp_question_bank"]
        QH["localStorage<br/>key: kp_quiz_history"]
        BKM["localStorage<br/>key: kp_quiz_bookmarks"]
    end
    
    C1 -.-> LS
    C2 --> LS
    C4 --> LS
    C5 --> LS
    S2 -.-> QH
    S3 -.-> BKM
    
    subgraph "Question Schema"
        QSCHEMA["{
          id: string,
          subject: 'gor' | 'khor',
          chapter: string,
          lesson: string,
          difficulty: 'easy' | 'medium' | 'hard',
          year: number,
          exam: string,
          tags: string[],
          question: string,
          choices: string[],
          correctAnswer: string,
          explanation: string,
          references: string,
          images: string[]
        }"]
    end
    
    subgraph "Storage Phases"
        P1["Phase 1: localStorage ✅"]
        P2["Phase 2: JSON files 📋"]
        P3["Phase 3: Supabase DB 🚀"]
    end
    
    QB --> QSCHEMA
    QB --> P1
    P1 -.-> P2
    P2 -.-> P3
    
    style QB fill:#f39c12,color:#fff
    style QSCHEMA fill:#e74c3c,color:#fff
```

### Filter Capabilities

| Filter | Parameter | Example |
|--------|-----------|---------|
| Subject | `filters.subject` | `"gor"` |
| Chapter | `filters.chapter` | `"gor3"` |
| Lesson | `filters.lesson` | `"g3s1"` |
| Difficulty | `filters.difficulty` | `"hard"` |
| Tags | `filters.tags` | `["grammar", "vocab"]` |
| Year | `filters.year` | `2567` |
| Exam | `filters.exam` | `"teacher_pro"` |

---

## 10. ☁️ Supabase Flow

```mermaid
graph TB
    subgraph "Supabase Client Setup"
        ENV["VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY"]
        CLIENT["createClient(url, key)"]
        DM{"isDemoMode?"}
        
        ENV --> CLIENT
        CLIENT --> DM
        DM -- "Valid keys" --> REAL["Production Mode"]
        DM -- "Missing keys" --> DEMO["Demo Mode: placeholder client"]
    end
    
    subgraph "Current Auth Flow"
        LOGIN["authService.login()"]
        REG["authService.register()"]
        SESSION["authService.getSession()"]
        LOGOUT["authService.logout()"]
        PROFILE["authService.createProfileIfMissing()"]
        
        LOGIN --> SA["supabase.auth.signInWithPassword()"]
        REG --> SA2["supabase.auth.signUp()"]
        SESSION --> SA3["supabase.auth.getSession()"]
        LOGOUT --> SA4["supabase.auth.signOut()"]
        PROFILE --> SB["supabase.from('profiles').select()"]
    end
    
    subgraph "Future / Planned Supabase Tables"
        T1["profiles
           ├── id (uuid, PK)
           ├── email
           ├── display_name
           └── created_at"]
        
        T2["bookmarks
           ├── id (uuid, PK)
           ├── user_id (FK → profiles)
           ├── section_id
           ├── topic_id
           ├── sub_id
           └── created_at"]
        
        T3["quiz_results
           ├── id (uuid, PK)
           ├── user_id (FK → profiles)
           ├── score
           ├── total_questions
           └── created_at"]
        
        T4["question_bank
           ├── id (uuid, PK)
           ├── subject
           ├── chapter
           ├── question
           ├── choices
           ├── correct_answer
           └── difficulty"]
    end
    
    subgraph "Migration Files"
        M1["001_profiles.sql"]
        M2["002_bookmarks.sql"]
    end
    
    M1 --> T1
    M2 --> T2
    
    REAL --> LOGIN
    REAL --> REG
    REAL --> SESSION
    
    DEMO --> DLOGIN["Fake user/session (no DB)"]
    
    style CLIENT fill:#3ecf8e,color:#fff
    style DM fill:#f39c12,color:#fff
    style REAL fill:#27ae60,color:#fff
    style DEMO fill:#e74c3c,color:#fff
```

### Current Supabase Status

| Feature | Status | Location |
|---------|--------|----------|
| Auth (login/register) | ✅ Working | `authService.js` |
| Session persistence | ✅ Working | `authService.js` |
| Demo mode fallback | ✅ Working | `authService.js` |
| Profiles table (migration) | ✅ Created | `001_profiles.sql` |
| Bookmarks table (migration) | ✅ Created | `002_bookmarks.sql` |
| Profile auto-creation | ✅ Implemented | `authService.createProfileIfMissing()` |
| Quiz results → DB | ❌ localStorage | `QuizService` |
| Progress → DB | ❌ localStorage | `ProgressService` |
| Question bank → DB | ❌ localStorage | `QuestionBankService` |
| Mock exams → DB | ❌ localStorage | `MockExamService` |

### Data Currently Stored in localStorage

| Key | Service | Content |
|-----|---------|---------|
| `kp_progress` | ProgressService | Completed lessons with timestamps |
| `kp_bookmarks` | BookmarkService | Bookmarked lesson IDs |
| `kp_quiz_history` | QuizService | Last 50 quiz results |
| `kp_quiz_bookmarks` | QuizService | Bookmarked question IDs |
| `kp_question_bank` | QuestionBankService | All question objects |
| `kp_mock_exams` | MockExamService | Exam sessions and results |

---

## 11. 🔄 Complete System Overview

```mermaid
graph TB
    subgraph "Presentation Layer"
        USER[("User / Browser")]
        UI["React UI<br/>(Hash Router)"]
    end
    
    subgraph "Application Layer"
        APP["App.jsx<br/>State: useState"]
        PAGES["Pages<br/>LoginPage, RegisterPage, StudyApp"]
        FEATURES["Features<br/>Dashboard, StudyView, QuizEngine,<br/>MockExamEngine, Planner"]
        COMPONENTS["Components<br/>Header, NavigationBar, SearchArea"]
    end
    
    subgraph "Service Layer"
        CS["ContentService"]
        SS["SearchService (Fuse.js)"]
        PS["ProgressService"]
        BS["BookmarkService"]
        QS["QuizService"]
        DS["DashboardService"]
        MES["MockExamService"]
        QBS["QuestionBankService"]
        AUTH["authService"]
    end
    
    subgraph "Persistence Layer"
        STATIC["Static .js Files<br/>gorData, khorData"]
        LS["localStorage<br/>6 keys"]
        SUPABASE["Supabase<br/>(Auth only)"]
    end
    
    USER <--> UI
    UI <--> APP
    APP <--> PAGES
    PAGES <--> FEATURES
    FEATURES <--> COMPONENTS
    
    APP <--> AUTH
    APP <--> CS
    APP <--> SS
    APP <--> PS
    APP <--> BS
    FEATURES <--> QS
    FEATURES <--> DS
    FEATURES <--> MES
    
    QS <--> CS
    DS <--> PS
    DS <--> QS
    DS <--> BS
    DS <--> CS
    MES <--> QBS
    
    CS <--> STATIC
    PS <--> LS
    BS <--> LS
    QS <--> LS
    QBS <--> LS
    MES <--> LS
    AUTH <--> SUPABASE
    
    style CS fill:#4a90d9,color:#fff
    style DS fill:#50c878,color:#fff
    style QS fill:#ff6b6b,color:#fff
    style MES fill:#9b59b6,color:#fff
    style QBS fill:#f39c12,color:#fff
    style AUTH fill:#2c3e50,color:#fff
    style SUPABASE fill:#3ecf8e,color:#fff
```

---

## 12. 🔑 Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Singleton services** | All services export a single instance (no DI) |
| **Hash routing** | No React Router dependency — uses `hashchange` events |
| **State in App.jsx** | All shared state lives in `App` component (not Context/Redux) |
| **localStorage persistence** | Quick MVP — no database setup required |
| **Static content data** | Lessons stored as JS objects, imported at build time |
| **Dynamic import in QuizService** | `ContentService` dynamically imported to avoid circular deps |
| **Demo mode** | Allows development without Supabase credentials |
| **Feature-based folders** | Each feature (quiz, mock-exam, dashboard) is self-contained |

---

*End of Document — Generated from actual codebase analysis.*