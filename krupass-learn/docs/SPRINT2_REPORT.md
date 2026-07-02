# Sprint 2 Report — App.jsx Component Extraction

## Analysis

Original `App.jsx` was **464 lines**. It contained inline JSX for Header, Navigation, Search, Dashboard, and Study View all in one file.

## Extracted Components

| Component | New Path | Purpose |
|---|---|---|
| **Header** | `src/components/layout/Header.jsx` | Branding, title, planner button, search toggle, dark mode toggle |
| **NavigationBar** | `src/components/layout/NavigationBar.jsx` | Section tabs (Dashboard, ภาค ก, ภาค ข) |
| **SearchArea** | `src/features/search/SearchArea.jsx` | Search input + results wrapper |
| **Dashboard** | `src/features/lessons/Dashboard.jsx` | Study dashboard with stats, progress bars, topic list |
| **StudyView** | `src/features/lessons/StudyView.jsx` | Topic list, subtopic list, subtopic content, flashcard mode |

## Remaining App.jsx Size

**97 lines** of core logic only:
- State declarations (8 state variables)
- Progress & bookmark handlers
- Navigation handlers
- Conditional routing (planner vs main app)
- Compose extracted components

## Files Left in `src/components/` (Root)

All 7 original components were moved to `src/components/shared/`:
- `BookmarkButton.jsx`
- `DarkModeToggle.jsx`
- `ProgressBadge.jsx`
- `SearchInput.jsx`
- `SearchResults.jsx`
- `SectionTab.jsx`
- `TopicCard.jsx`

**Status: ✅ Build passes. No functionality changed. App.jsx reduced from 464 → 97 lines.**