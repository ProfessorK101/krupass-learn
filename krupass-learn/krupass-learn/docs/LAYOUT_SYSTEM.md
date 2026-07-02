# Layout System

> **Generated:** Milestone 2, Phase 3  
> **Objective:** Prepare reusable layouts for different application sections.

---

## Layout Hierarchy

```
MainLayout (global — header, footer, navigation)
├── DashboardLayout (summary, progress overview)
├── StudyLayout (lesson reading, flashcard mode)
├── PlannerLayout (study schedule)
└── AdminLayout (management, analytics, content editing)
```

## When to Use Each Layout

| Layout | Purpose | Future Pages |
|--------|---------|-------------|
| `MainLayout` | Top-level wrapper around the entire app | All pages |
| `DashboardLayout` | Study progress overview | DashboardPage |
| `StudyLayout` | Lesson reading + flashcard mode | StudyPage |
| `AdminLayout` | Admin panel with restricted access | AdminPage, ContentEditor |

## Current State

All layouts are **placeholder components** that render `{children}` in a simple `<div>`. They are ready to be styled and extended once routing is implemented in Milestone 3.

## Future Enhancement

```jsx
// Example usage with React Router (Milestone 3)
<MainLayout>
  <Routes>
    <Route path="/" element={<DashboardLayout><DashboardPage /></DashboardLayout>} />
    <Route path="/study/:subject/:chapter/:lesson" element={<StudyLayout><StudyPage /></StudyLayout>} />
    <Route path="/admin/*" element={<PrivateRoute><AdminLayout><AdminPage /></AdminLayout></PrivateRoute>} />
  </Routes>
</MainLayout>
```

## Files Created

| File | Purpose |
|------|---------|
| `src/layouts/MainLayout.jsx` | Primary app wrapper |
| `src/layouts/DashboardLayout.jsx` | Dashboard section layout |
| `src/layouts/StudyLayout.jsx` | Study/reading layout |
| `src/layouts/AdminLayout.jsx` | Admin panel layout |