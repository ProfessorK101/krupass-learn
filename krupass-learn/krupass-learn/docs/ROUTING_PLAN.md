# Routing Plan

> **Generated:** Milestone 2, Phase 4  
> **Objective:** Prepare routing structure without installing React Router.

---

## Future Routing Strategy

React Router will be used to manage navigation. The routing structure is designed to be flat enough for simplicity but deep enough for scalability.

### Route Map (Planned)

```
/                              → HomePage (landing)
/dashboard                     → DashboardPage (study progress)
/study/:subject                → StudyPage (chapter list)
/study/:subject/:chapter       → StudyPage (lesson list)
/study/:subject/:chapter/:lesson → StudyPage (lesson content)
/search?q=:query               → SearchPage (search results)
/planner                       → PlannerPage (study schedule)
/profile                       → ProfilePage (user settings)
/admin                         → AdminPage (content management)
/admin/users                   → AdminPage (user management)
/admin/content                 → AdminPage (content editor)
/login                         → LoginPage (authentication)
/register                      → RegisterPage (new user)
```

### Route Protection

| Route | Guard | Condition |
|-------|-------|-----------|
| `/dashboard` | `PrivateRoute` | Must be logged in |
| `/study/*` | `PrivateRoute` | Must be logged in |
| `/profile` | `PrivateRoute` | Must be logged in |
| `/admin/*` | `PrivateRoute` | Must be admin |
| `/login` | `GuestRoute` | Must NOT be logged in |
| `/register` | `GuestRoute` | Must NOT be logged in |
| `/` | Public | Everyone |

### Layout Mapping

```
<MainLayout>
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/dashboard" element={<PrivateRoute><DashboardLayout><DashboardPage /></DashboardLayout></PrivateRoute>} />
    <Route path="/study/*" element={<PrivateRoute><StudyLayout><StudyPage /></StudyLayout></PrivateRoute>} />
    <Route path="/search" element={<SearchPage />} />
    <Route path="/planner" element={<PlannerPage />} />
    <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
    <Route path="/admin/*" element={<PrivateRoute><AdminLayout><AdminPage /></AdminLayout></PrivateRoute>} />
  </Routes>
</MainLayout>
```

### When to Install React Router

React Router will be installed in **Milestone 3** when:
1. Supabase integration begins
2. Login/Register pages are implemented
3. Navigation becomes state-driven instead of conditional rendering

Until then, `App.jsx` continues to use the existing `activeView` state pattern.

---

## Files Created

| File | Purpose |
|------|---------|
| `src/pages/HomePage.jsx` | Landing page |
| `src/pages/DashboardPage.jsx` | Dashboard page |
| `src/pages/StudyPage.jsx` | Study/Lesson page |
| `src/pages/SearchPage.jsx` | Search results page |
| `src/pages/PlannerPage.jsx` | Study planner page |
| `src/pages/ProfilePage.jsx` | User profile page |
| `src/pages/AdminPage.jsx` | Admin panel page |