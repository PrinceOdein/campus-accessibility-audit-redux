# Phase 4 — Role-Based Permissions & Admin Dashboard

**Status:** ✅ Complete
**Goal:** Restrict status updates to authenticated administrators, build a login page, create a protected admin dashboard, and enforce permissions on both the frontend and the PocketBase backend.

---

## What Was Built

An admin login page, a protected admin dashboard with issue status controls and summary counts, a Vue Router navigation guard, a Pinia auth store, and PocketBase API rules that enforce permissions at the server level.

---

## Files Created / Modified

| File | Change |
|---|---|
| `src/stores/auth.js` | New — handles login, logout, and session state |
| `src/views/LoginView.vue` | New — admin login form |
| `src/views/AdminView.vue` | New — protected dashboard with status dropdowns and summary cards |
| `src/main.js` | Updated — added `/login` and `/admin` routes, added `beforeEach` route guard |
| `src/App.vue` | Updated — nav shows Admin link when logged in, Admin Login when logged out |

---

## Permission Matrix

| Action | Anonymous user | Logged-in admin |
|---|---|---|
| View issues (list/map/report) | ✅ | ✅ |
| Submit a new issue | ✅ | ✅ |
| Update issue status | ❌ | ✅ |
| Delete an issue | ❌ | ✅ |
| Access admin dashboard | ❌ (redirected to login) | ✅ |

---

## PocketBase API Rules

Rules are set in the issues collection under Settings → API Rules:

| Rule | Value | Meaning |
|---|---|---|
| List/Search | *(empty)* | Anyone can read the issue list |
| View | *(empty)* | Anyone can read a single issue |
| Create | *(empty)* | Anyone can submit a new issue |
| Update | `@request.auth.id != ""` | Only logged-in users can update |
| Delete | `@request.auth.id != ""` | Only logged-in users can delete |

An empty rule means no restriction. `@request.auth.id != ""` means the request must include a valid auth token.

---

## How Authentication Works

PocketBase has a built-in auth system. When `authWithPassword(email, password)` succeeds, PocketBase returns a token which is automatically saved to `localStorage` by the PocketBase SDK. This means the session persists across page refreshes without any extra code.

`pb.authStore.isValid` checks whether the stored token exists and hasn't expired. `pb.authStore.clear()` removes it on logout.

The `auth.js` Pinia store wraps these calls so components never interact with PocketBase directly — they just call `authStore.login()` and `authStore.logout()`.

---

## How Route Guards Work

`router.beforeEach()` runs before every page navigation. It checks two things:

```
User navigates to a route
           │
           ▼
Does the route have meta.requiresAuth?
     │              │
    Yes              No
     │              │
Is pb.authStore.isValid?   Allow navigation
     │         │
    No         Yes
     │         │
Redirect to   Allow navigation
  /login
```

A second check handles the reverse — if a logged-in admin tries to visit `/login`, they are redirected straight to `/admin`.

`meta: { requiresAuth: true }` is a custom flag attached to the route definition. The guard reads it with `to.meta.requiresAuth`.

---

## Why Permissions Live in Two Places

The Vue route guard is a **UX protection** — it prevents the admin page from rendering for logged-out users and gives a clean redirect to login. However, it can be bypassed by anyone with browser DevTools knowledge.

The **PocketBase API rules** are the real security. Even if someone bypasses the frontend entirely and sends a direct HTTP request to PocketBase, the server will reject any update or delete without a valid auth token and return `403 Forbidden`. Both layers are necessary — the frontend for experience, the backend for enforcement.

---

## Key Decisions

### Why use PocketBase's built-in users collection rather than a custom one?
PocketBase's users collection has authentication built in — password hashing, token generation, and session management are all handled. Building a custom auth system would duplicate this work and introduce security risks.

### Why does the admin dashboard show all issues rather than just unresolved ones?
Administrators need full visibility to manage issues effectively. Filtering to only open issues would hide context — for example, an admin might need to reopen a resolved issue if the fix was temporary.

### Why does the nav link change between "Admin" and "Admin Login"?
This communicates the current auth state clearly to the user and avoids a confusing situation where clicking "Admin" takes a logged-out user to a login page with no explanation.

---

## How to Verify It Works

1. While logged out, visit `/admin` → redirected to `/login`
2. Enter wrong credentials → "Invalid email or password" error
3. Enter correct credentials → redirected to `/admin`
4. Summary cards show correct open/in_progress/resolved/total counts
5. Change a status dropdown → updates instantly in the table
6. Navigate to `/map` → pin colour reflects the new status
7. Click Log Out → redirected to home, "Admin Login" appears in nav
8. Visit `/admin` again → redirected to `/login`
9. Try a direct PocketBase API update without auth → returns `403 Forbidden`

---

## What Comes Next

**Phase 5 — Status Management & Summary Report**
Add computed statistics to the issues store and build a dedicated report page with resolution rate, category breakdown, and printable/exportable output.
