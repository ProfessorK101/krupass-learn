# Project Rules

- Never change UI without approval.
- Never remove features.
- Preserve backward compatibility.
- Every new feature must have its own folder.
- Every feature must be isolated.
- Prefer reusable components.
- Keep files under 300 lines when possible.
- Build must pass before finishing.
- ESLint warnings should be minimized.
- Generate documentation after major refactoring.
- 1 Prompt = 1 task.
- Every commit must be buildable.
- Do not fix multiple things in one commit.
- Data files should be pure data (JSON), not code.
- All state should live in App.jsx unless a feature requires its own context.
- Components receive data via props, not by importing data directly.