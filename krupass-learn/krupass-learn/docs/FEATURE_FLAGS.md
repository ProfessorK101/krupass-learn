# Feature Flags

> **Generated:** Milestone 2, Phase 5  
> **Objective:** Create a Feature Flag system to control feature visibility and behavior.

---

## What Are Feature Flags?

Feature flags (or feature toggles) are boolean switches that control whether a feature is visible or accessible to users. They allow:

- **Gradual rollouts** — Enable features for specific user groups first
- **Instant kill switches** — Disable a problematic feature without deploying code
- **Environment control** — Enable features only in development/staging
- **A/B testing** — Show different features to different user segments

---

## Current Flags

| Flag | Default | Description | Planned Milestone |
|------|---------|-------------|-------------------|
| `AI_ENABLED` | `false` | AI summaries, quiz generation, content recommendations | M4 |
| `LOGIN_ENABLED` | `false` | User authentication, registration, profile | M3 |
| `SEARCH_ENABLED` | `true` | Full-text search across lessons | M1 (already live) |
| `ADMIN_ENABLED` | `false` | Admin panel, content management | M3+ |
| `QUIZ_ENABLED` | `false` | Interactive quizzes and self-assessment | M3 |
| `ANALYTICS_ENABLED` | `true` | Event tracking and usage analytics | M1 (already live) |

---

## Usage

### In Components
```jsx
import { isFeatureEnabled } from "../config/features.js";

function AdminButton() {
  if (!isFeatureEnabled("ADMIN_ENABLED")) return null;
  return <button>Admin Panel</button>;
}
```

### In Services
```js
import { isFeatureEnabled } from "../config/features.js";

class AnalyticsService {
  trackEvent(name, payload) {
    if (!isFeatureEnabled("ANALYTICS_ENABLED")) return;
    // ... send event
  }
}
```

### In Auth Guards
```jsx
// Future: Route-level feature gating
if (!isFeatureEnabled("LOGIN_ENABLED")) {
  // Skip auth, render as public
}
```

---

## Migration to Server-Side Flags (Future)

When a backend is added, feature flags can be served from an API endpoint:

```js
// Future: src/config/features.js
let flags = { ...FEATURES };

export async function loadFeatureFlags() {
  const response = await httpClient.get("/features");
  flags = { ...flags, ...response.flags };
}

export function isFeatureEnabled(name) {
  return flags[name] ?? false;
}
```

This allows changing flags without redeploying the frontend.

---

## Files Created

| File | Purpose |
|------|---------|
| `src/config/features.js` | Feature flag definitions + `isFeatureEnabled()` helper |