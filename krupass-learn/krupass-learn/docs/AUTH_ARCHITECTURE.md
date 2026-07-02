# Authentication Architecture

> **Generated:** Milestone 2, Phase 2  
> **Objective:** Design authentication architecture without implementing login yet.

---

## Architecture

```
┌───────────────────────────────────────────────────────────┐
│                      AuthProvider                          │
│  Wraps the app, provides auth state via React Context      │
├───────────────────────────────────────────────────────────┤
│                      AuthContext                           │
│  { user, session, loading, login, logout, ... }            │
├──────────────────────┬────────────────────────────────────┤
│                      │                                     │
│   PrivateRoute       │   GuestRoute                        │
│   (authenticated     │   (unauthenticated users only)      │
│    users only)       │                                     │
├──────────────────────┴────────────────────────────────────┤
│                    authService.js                          │
│  Business logic: login, logout, register, refreshSession   │
├───────────────────────────────────────────────────────────┤
│                    httpClient.js                           │
│  HTTP communication — will send auth requests to backend   │
└───────────────────────────────────────────────────────────┘
```

---

## Login Flow (Future — Milestone 3)

```
User enters email + password
        │
        ▼
LoginPage → authService.login(email, password)
        │
        ▼
httpClient.post("/auth/login", { email, password })
        │
        ▼
Backend validates credentials
        │
        ▼
Returns { user, accessToken, refreshToken }
        │
        ▼
AuthProvider stores in state + localStorage (persistent session)
        │
        ▼
User redirected to Dashboard
```

## Logout Flow (Future)

```
User clicks "Logout"
        │
        ▼
Navbar → authService.logout()
        │
        ▼
httpClient.post("/auth/logout")
        │
        ▼
Backend invalidates tokens
        │
        ▼
AuthProvider clears user + session state
        │
        ▼
User redirected to LoginPage
```

## Session Flow (Future)

```
App loads → AuthProvider checks localStorage for saved session
        │
        ├── Session found → authService.refreshSession()
        │       │
        │       ├── Valid → restore user state, render app
        │       └── Expired → clear session, show LoginPage
        │
        └── No session → show LoginPage
```

## Token Refresh (Future)

```
httpClient detects 401 response
        │
        ▼
Attempt to refresh token via /auth/refresh
        │
        ├── Success → retry original request with new token
        └── Failure → logout, redirect to LoginPage
```

## Future Supabase Compatibility

The current architecture is designed to be directly compatible with Supabase Auth:

| Current File | Supabase Equivalent |
|-------------|-------------------|
| `authService.login()` | `supabase.auth.signInWithPassword()` |
| `authService.logout()` | `supabase.auth.signOut()` |
| `authService.register()` | `supabase.auth.signUp()` |
| `authService.refreshSession()` | `supabase.auth.refreshSession()` |
| `AuthContext.user` | `supabase.auth.user()` |
| `AuthContext.session` | `supabase.auth.session()` |

**Migration path:** Replace `authService.js` methods with Supabase SDK calls — no changes needed in `AuthProvider`, `PrivateRoute`, or `GuestRoute`.

---

## Files Created

| File | Purpose |
|------|---------|
| `src/auth/AuthProvider.jsx` | React context provider wrapping the app |
| `src/auth/AuthContext.js` | Context definition with shape |
| `src/auth/authService.js` | Auth business logic (placeholder) |
| `src/auth/PrivateRoute.jsx` | Route guard for authenticated users |
| `src/auth/GuestRoute.jsx` | Route guard for unauthenticated users |