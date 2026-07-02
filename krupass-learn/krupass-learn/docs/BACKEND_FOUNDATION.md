# Backend Foundation

> **Generated:** Milestone 2, Phase 1  
> **Objective:** Prepare the project for a real backend while keeping the application fully functional.

---

## Why API Layer?

The `src/api/` directory serves as the **contract boundary** between the frontend and any future backend.

```
┌──────────────────────┐
│    UI Components     │  ← only import from services/
├──────────────────────┤
│   Service Layer      │  ← business logic (already exists)
├──────────────────────┤
│   API Layer (NEW)    │  ← data access abstraction
├──────────────────────┤
│   HTTP Client (NEW)  │  ← single network communication point
├──────────────────────┤
│   Backend (future)   │  ← Supabase, REST API, or GraphQL
└──────────────────────┘
```

**Benefits:**
- When a backend is added, only `src/api/*.js` modules need to be created
- UI and Service Layer remain completely unchanged
- Each API module is independently testable
- Clear domain boundaries (`auth.js`, `content.js`, `progress.js`)

---

## Why Config Layer?

The `src/config/` directory centralizes all environment-specific values.

```
src/config/
├── appConfig.js     ← application-wide configuration
└── features.js      ← feature flag definitions (Phase 5)
```

**Without Config Layer:** Configuration is scattered across files, hard-coded, and impossible to change without modifying code.

**With Config Layer:** One file defines the base URL, environment, app version, and feature flags. Changes propagate automatically.

| Benefit | Detail |
|---------|--------|
| Single source of truth | All config values in one place |
| Environment switching | `appConfig.environment = "production"` |
| Build-time injection | `import.meta.env.VITE_API_BASE_URL` via Vite |
| Feature flagging | `appConfig.featureFlags.AI_ENABLED` — toggle features without deploys |

---

## Why HTTP Client?

The `src/lib/httpClient.js` is the **single network communication point**.

```
Without HTTP Client:
  fetch("/api/users", { headers: { Authorization: token } })
  fetch("/api/lessons", { headers: { Authorization: token } })
  fetch("/api/progress", { headers: { Authorization: token } })
  // Token management duplicated in every call

With HTTP Client:
  httpClient.get("/users")
  httpClient.get("/lessons")
  httpClient.post("/progress", { ... })
  // Token management centralized in httpClient
```

**Future capabilities when backend is added:**
- Automatic JWT token injection
- Request/response interceptors (logging, error handling)
- Automatic retry on failure
- Request timeout handling
- Base URL management

---

## Files Created

| File | Purpose |
|------|---------|
| `src/config/appConfig.js` | App name, version, environment, feature flags, API config |
| `src/lib/httpClient.js` | Reusable HTTP client with get/post/put/delete methods |
| `src/api/index.js` | Central API module export point |

## Build Result (Phase 1)

```
✓ 71 modules transformed
✓ built in 172ms
✓ 0 errors