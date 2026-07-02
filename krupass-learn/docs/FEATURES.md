# Features

## 1. Dashboard

Displays overall study progress across all sections.

- **Section cards** — Shows completion percentage, progress bar, and goal status for ภาค ก and ภาค ข
- **Topic progress list** — Per-topic breakdown with completion counts and scores
- **Goal tracking** — Visual markers at 60% (pass) and 100% (complete)
- **Quick navigation** — Click any topic to jump directly to study view

## 2. Study View

Three-level content browsing: Section → Topic → Subtopic.

- **Section header** — Displays section name, full title, score, and passing threshold
- **Topic cards** — Each topic shows icon, title, subtopic count, and progress badge
- **Subtopic list** — Clickable list with completion status
- **Content display** — Five content sections per subtopic:
  - 📌 Quick summary
  - 🟢 Basic content
  - 🟡 Medium/exam-frequent content
  - 🔴 Hard/confusing points
  - 💡 Memory tips

## 3. Flashcard Mode

Toggle between Normal and Flashcard study modes.

- **5 flashcard types**: Quick tips, Basic, Exam-frequent, Confusing points, Memory tips
- **Reveal mechanism** — Tap to reveal answer
- **Color-coded** — Each card type has a distinct accent color

## 4. Search

Full-text fuzzy search powered by Fuse.js.

- **Search input** — Real-time search as you type
- **Results list** — Shows section, topic, and subtitle for each match
- **Result navigation** — Click a result to jump directly to that subtopic
- **Toggle visibility** — Search bar can be shown/hidden

## 5. Bookmarks

Save and manage bookmarked subtopics.

- **Toggle bookmark** — Star icon on each subtopic
- **Persistence** — Bookmarks saved to localStorage
- **Analytics** — Bookmark events tracked

## 6. Study Planner

8-week study plan covering ภาค ก and ภาค ข.

- **Two sections** — ภาค ก (4 weeks) and ภาค ข (4 weeks)
- **Weekly breakdown** — Each week has a theme, subtitle, and item list
- **Progress tracking** — Per-week and overall completion percentage
- **Custom items** — Add your own study items to any week
- **Edit items** — Click to edit text, check off completed items
- **Delete custom items** — Remove items you added

## 7. Dark Mode

Toggle between light and dark themes.

- **Persistent** — Preference saved to localStorage
- **Toggle button** — Located in the header area

## 8. Progress Tracking

Automatic tracking of completed subtopics.

- **localStorage** — Progress saved as JSON under `kp_progress` key
- **Per-subtopic** — Each subtopic can be marked complete/incomplete
- **Stats calculation** — Real-time percentage calculation per topic and section
- **Goal tracking** — Visual indicators for 60% and 100% milestones