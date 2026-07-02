# Code Quality Analysis

## 1. File Sizes

| File | Lines | Verdict |
|---|---|---|
| `src/App.css` | 725 | ⚠️ **Too large** — should be split by component |
| `src/App.jsx` | 97 | ✅ Good (after Sprint 2 extraction) |
| `src/features/planner/Planner.jsx` | 279 | ⚠️ Near limit (300) |
| `src/features/lessons/StudyView.jsx` | 248 | ✅ Acceptable |
| `src/index.css` | 131 | ✅ Acceptable |
| `src/features/lessons/Dashboard.jsx` | 110 | ✅ Good |
| All shared components | 12–29 | ✅ Very small |
| All utils | 12–36 | ✅ Good |

## 2. Unused Code

### `src/index.css` — Many unused styles from Vite template:
- `:root` CSS variables (`--text`, `--bg`, `--border`, `--accent`, `--accent-bg`, etc.) are defined but the app uses inline styles and `App.css` classes instead
- `#root` has `width: 1126px`, `border-inline`, `text-align: center` — overridden by app layout
- `h1`, `h2`, `code`, `.counter` styles are unused (app uses custom elements)
- Dark mode variables (`--accent`, `--accent-bg`, `--accent-border`) are unused

### `src/utils/analytics.js` — Console analytics only:
- `trackEvent()` logs to console and localStorage but no analytics dashboard reads this data
- This is partially dead code — the events are stored but never consumed

## 3. Magic Numbers

The following hardcoded values appear repeatedly:

| Value | Occurrences | Recommendation |
|---|---|---|
| `60` (pass threshold) | Multiple in App.jsx, Dashboard.jsx | Extract to constant |
| `0.6` (60% decimal) | `section.score * 0.6` in App.jsx, StudyView.jsx | Use same constant |
| `900` (max-width) | Over 10 occurrences across all components | Extract to CSS variable or constant |
| `#1a1a2e`, `#374151`, `#e5e7eb`, `#64748b` | Dozens of occurrences | Define as CSS custom properties |
| `14`, `16`, `12`, `18` (spacing) | Every component | Standardize with spacing tokens |
| `13`, `13.5`, `14`, `15`, `12` (font sizes) | Scattered across inline styles | Use CSS classes instead |
| `8`, `10`, `12`, `14` (border-radius) | Inconsistent | Standardize radius scale |

## 4. Code Duplication

### Content Structure
All 25 subtopics across `gorData` and `khorData` share identical shape:
```js
{ id, title, quick, easy, medium, hard, tip }
```
✅ This is intentional schema consistency, not duplication.

### Section Metadata
`gorData` and `khorData` have identical shape:
```js
{ id, label, fullTitle, score, color, lightColor, bg, border, topics[] }
```
✅ Consistent, but could use a type definition.

### localStorage try/catch Pattern
Repeated in every util file:
- `analytics.js` — 1 occurrence
- `bookmarks.js` — 2 occurrences  
- `darkMode.js` — 2 occurrences
- `Planner.jsx` — 2 occurrences
- `App.jsx` — 1 occurrence

**Recommendation:** Create a `safeStorage.js` helper.

### Back Navigation Logic
The pattern `setActiveTopic(null); setActiveSub(null); setRevealedCards({});` appears 3 times in `App.jsx`.

### Inline Style Duplication
Same inline style patterns (e.g., `fontFamily: "'Sarabun','Noto Sans Thai',sans-serif"`) appear in both `App.jsx` and `Planner.jsx`.

## 5. ESLint Warnings

- `src/components/layout/Header.jsx` — Fixed (removed unused `showSearch` prop)
- `src/App.jsx` — Fixed (removed unused `isBookmarked` import)
- `src/features/lessons/StudyView.jsx` — Fixed (removed unused `useState`, `ProgressBadge`)

## 6. Potential Improvements

| Issue | Severity | Suggestion |
|---|---|---|
| `App.css` is 725 lines | Medium | Split into component-level CSS files |
| `#root` width constraint in `index.css` | Low | Remove unused Vite boilerplate |
| Analytics events stored but never used | Low | Either remove or add analytics dashboard |
| Inline styles mixed with CSS classes | Medium | Migrate to CSS modules or styled components |
| No PropTypes or TypeScript | Low | Add type validation |
| No unit tests | Medium | Add tests for utils and data transformations |