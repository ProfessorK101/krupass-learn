# Service Layer Architecture

> **Generated:** Phase 2, Sprint 1  
> **Objective:** Introduce a Service Layer for all learning content while preserving all existing functionality.

---

## 1. Previous Architecture

```
UI Components (App.jsx, Planner.jsx, StudyView.jsx, Dashboard.jsx, etc.)
        │
        ├── import gorData from "./data/gorData.js"
        ├── import khorData from "./data/khorData.js"
        ├── import plannerData from "./data/plannerData.js"
        ├── import { buildSearchIndex, search } from "./utils/search.js"
        ├── import { getBookmarks, toggleBookmark } from "./utils/bookmarks.js"
        │
        └── Directly manipulate localStorage for progress/bookmarks
```

**Problems:**
- UI components coupled to raw data file locations
- Business logic (search, progress, bookmarks) scattered across `utils/` and UI
- Adding a new data source (e.g., CMS API) requires changing every component
- No abstraction layer for future DB/AI/CMS integration
- Data import duplication: `App.jsx` and `Planner.jsx` both import data files directly

---

## 2. New Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     UI COMPONENTS                           │
│  App.jsx  │  Planner.jsx  │  StudyView  │  Dashboard        │
│           │               │             │                   │
│  (NO direct data imports from src/data/)                   │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                   SERVICE LAYER                             │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ ContentService│  │ SearchService│  │ ProgressService   │  │
│  │              │  │              │  │                  │  │
│  │ getSubjects()│  │ buildIndex() │  │ toggleCompleted() │  │
│  │ getChapters()│  │ search()     │  │ isCompleted()     │  │
│  │ getLessons() │  │              │  │ getChapterStats() │  │
│  │ getLesson()  │  │              │  │ getSubjectStats() │  │
│  │ getPlanner() │  │              │  │                  │  │
│  │ getSubject() │  │              │  │                  │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │            │
│  ┌──────▼─────────────────▼────────────────────▼──────────┐ │
│  │              BookmarkService                            │ │
│  │              toggleBookmark()                           │ │
│  │              isBookmarked()                             │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                    DATA LAYER                               │
│                                                             │
│  src/data/gorData.js   src/data/khorData.js                 │
│  src/data/plannerData.js   src/data/gor/   src/data/khor/   │
│                                                             │
│  localStorage (kp_progress, kp_bookmarks)                   │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User clicks "Mark Complete"
        │
        ▼
App.jsx → ProgressService.toggleCompleted(s, ch, l)
        │
        ├── Reads from localStorage
        ├── Toggles the boolean
        └── Writes back to localStorage
        │
        ▼
App.jsx → setProgress(ProgressService.getProgress())
        │
        ▼
React re-renders with new stats
```

```
User types in search box
        │
        ▼
App.jsx → SearchService.search(query)
        │
        ├── Builds Fuse index from ContentService.getAllLessonsFlat()
        ├── Runs fuzzy search
        └── Returns results array
        │
        ▼
SearchArea renders results
```

---

## 3. Files Created

| File | Purpose |
|------|---------|
| `src/services/ContentService.js` | Centralized content access — subjects, chapters, lessons, planner |
| `src/services/SearchService.js` | Full-text search using Fuse.js, delegates to ContentService |
| `src/services/ProgressService.js` | Lesson completion tracking, stats aggregation, localStorage persistence |
| `src/services/BookmarkService.js` | Bookmark toggle, check, list — localStorage persistence |

## 4. Files Modified

| File | Change |
|------|--------|
| `src/App.jsx` | Removed direct imports from `data/gorData.js`, `data/khorData.js`, `utils/search.js`, `utils/bookmarks.js`. Now imports only from `services/*`. All progress/bookmark/search logic delegates to Service Layer. |
| `src/features/planner/Planner.jsx` | Changed import from `../../data/plannerData` to `../../services/ContentService.getPlannerData()`. |

---

## 5. Benefits

| Benefit | Detail |
|---------|--------|
| **Decoupling** | UI components no longer know where data comes from (JS files, localStorage, or future API) |
| **Testability** | Each service is a pure class with clear inputs/outputs — can be unit-tested in isolation |
| **Single Responsibility** | ProgressService handles *all* progress logic; SearchService handles *all* search logic |
| **Future-proof** | To replace data source (e.g., switch to CMS API), only change `ContentService` — UI untouched |
| **Performance** | Stats calculations centralized — no redundant filter/reduce in multiple components |
| **Onboarding** | New developers see `services/` and immediately know where the core logic lives |
| **Tree-shaking** | Only imported services are bundled (Vite already does this, but now it's explicit) |

---

## 6. Future Compatibility

### Database Integration
```js
// Future: ContentService backed by IndexedDB or SQLite
class ContentService {
  async getSubjects() {
    return await db.query("SELECT * FROM subjects");
  }
}
// UI components don't change at all
```

### AI Integration
```js
// Future: SearchService with AI embeddings
class SearchService {
  async search(query) {
    const embedding = await ai.generateEmbedding(query);
    return await vectorDb.similaritySearch(embedding);
  }
}
```

### CMS Integration
```js
// Future: ContentService fetches from headless CMS (Strapi, Contentful)
class ContentService {
  async getSubjects() {
    const res = await fetch(`${CMS_URL}/api/subjects`);
    return res.json();
  }
}
```

### Content Pipeline (AI-generated summaries, quizzes)
```js
// Future: ContentPipeline writes to ContentService
class ContentPipeline {
  async generateSummary(lessonId) {
    const summary = await ai.summarize(lessonContent);
    await ContentService.saveSummary(lessonId, summary);
  }
}
```

---

## 7. API Reference

### ContentService
```js
contentService.getSubjects()           // → Array of subject groups
contentService.getSections()           // → Same as getSubjects()
contentService.getChapters(subjectId)  // → Array of chapters
contentService.getLessons(sId, chId)   // → Array of lessons
contentService.getLesson(sId, chId, lId) // → Single lesson | null
contentService.getSubjectById(id)      // → Subject | null
contentService.getPlannerData()        // → Planner schedule object
contentService.getAllLessonsFlat()     // → Flat array for search indexing
```

### SearchService
```js
searchService.buildIndex()             // → Rebuild Fuse index
searchService.search(query)            // → Matching results array
searchService.getIndex()               // → Raw index (debug)
```

### ProgressService
```js
progressService.getProgress()           // → { key: true, ... }
progressService.markCompleted(s, ch, l)
progressService.markIncomplete(s, ch, l)
progressService.toggleCompleted(s, ch, l) // → boolean (new state)
progressService.isCompleted(s, ch, l)     // → boolean
progressService.getChapterStats(sId, ch)  // → { total, completed, percent }
progressService.getSubjectStats(subject)  // → { total, completed, percent }
progressService.resetAll()
```

### BookmarkService
```js
bookmarkService.getBookmarks()          // → { key: true, ... }
bookmarkService.addBookmark(s, ch, l)
bookmarkService.removeBookmark(s, ch, l)
bookmarkService.toggleBookmark(s, ch, l) // → updated bookmarks object
bookmarkService.isBookmarked(s, ch, l)   // → boolean
bookmarkService.getAll()                 // → Array of { key, sectionId, chapterId, lessonId }