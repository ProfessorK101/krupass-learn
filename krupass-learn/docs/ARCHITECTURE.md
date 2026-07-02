# Architecture

## Overview

Krupass Learn is a single-page React application (Vite + React 19) for Thai teacher exam preparation. It runs entirely client-side with localStorage for persistence.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Language | JavaScript (JSX) |
| Search | Fuse.js (fuzzy search) |
| Styling | CSS classes + inline styles |
| Persistence | localStorage |
| Linting | ESLint 10 |

## Directory Structure

```
src/
  App.jsx                    — Root component (state management + routing)
  main.jsx                   — Entry point
  App.css / index.css        — Global styles

  components/
    layout/                  — Layout components (Header, NavigationBar)
    shared/                  — Reusable UI components (SectionTab, TopicCard, etc.)
    ui/                      — Reserved for future atomic components

  features/
    planner/                 — Study planner (Planner.jsx)
    lessons/                 — Dashboard + StudyView
    search/                  — SearchArea
    quiz/                    — Reserved for future quiz feature
    lessons/                 — Reserved for future lesson management

  data/
    gorData.js               — Re-exports gorData from gor/index.js
    khorData.js              — Re-exports khorData from khor/index.js
    plannerData.js           — Inline planner schedule data
    gor/                     — ภาค ก content (3 topics, 13 subtopics)
    khor/                    — ภาค ข content (2 topics, 12 subtopics)

  utils/
    analytics.js             — Event tracking
    bookmarks.js             — Bookmark CRUD (localStorage)
    darkMode.js              — Dark mode toggle (localStorage)
    search.js                — Search index builder + Fuse.js search
```

## Data Flow

```
App.jsx (state owner)
  ├── Header (props: callbacks)
  ├── NavigationBar (props: sections, active state, callbacks)
  ├── SearchArea (props: query, results, callbacks)
  ├── Dashboard (props: stats, callbacks)
  ├── StudyView (props: section, topic, sub, callbacks)
  └── Planner (props: onBack)
```

- **State lives in App.jsx** — all child components are controlled via props
- **Data is imported statically** — all content loaded at build time
- **Progress & bookmarks** persist to localStorage
- **Search index** built once via `useMemo`

## Routing

Simple state-based routing via `page` and `activeView`:
- `page === "planner"` → renders `<Planner />`
- `activeView === "dashboard"` → renders `<Dashboard />`
- `activeView === "study"` → renders `<StudyView />`