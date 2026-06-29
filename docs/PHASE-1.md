# Phase 1 — Project Setup & Data Layer

**Status:** ✅ Complete  
**Goal:** Establish the project foundation — folder structure, dependencies, database schema, and a working connection between Vue and PocketBase.

---

## What Was Built

### 1. Project Scaffold
A Vue 3 project using **Vite** as the build tool. Vite is faster than the older Vue CLI and produces smaller, optimized files for production.

**Key dependencies installed:**

| Package | Version | Purpose |
|---|---|---|
| vue | ^3.4.0 | The frontend UI framework |
| pinia | ^2.1.7 | State management (shared data between components) |
| pocketbase | ^0.21.0 | SDK to talk to the PocketBase backend |
| vue-router | ^4.3.0 | Client-side page navigation |
| leaflet | ^1.9.4 | Interactive map (used in Phase 3) |

---

### 2. PocketBase Setup

**PocketBase** is a single-file backend. You download one executable, run it, and you get:
- A real-time database (SQLite under the hood)
- A built-in REST API
- A visual Admin UI at `/_/`
- Authentication system (used in Phase 4)

No server setup, no cloud accounts, no configuration files — just run `./pocketbase serve`.

---

### 3. Database Schema

One collection was defined: **`issues`**

#### `issues` Collection Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `category` | Select | ✅ | One of 7 predefined categories |
| `description` | Text | ✅ | Min 10 chars, max 1000 |
| `latitude` | Number | ✅ | Between -90 and 90 |
| `longitude` | Number | ✅ | Between -180 and 180 |
| `status` | Select | ✅ | `open` / `in_progress` / `resolved` |
| `reported_by` | Text | ❌ | Optional — supports anonymous reporting |
| `image` | File | ❌ | Optional photo of the issue (max 5MB) |
| `created` | DateTime | auto | PocketBase adds this automatically |
| `updated` | DateTime | auto | PocketBase adds this automatically |
| `id` | Text | auto | Unique record ID, added by PocketBase |

#### Issue Status Definitions

| Status | Meaning |
|---|---|
| `open` | Issue has been reported, not yet reviewed |
| `in_progress` | An admin has acknowledged the issue and work has begun |
| `resolved` | The barrier has been fixed and the issue is closed |

#### Issue Categories

- Broken Elevator
- Blocked Ramp
- Inaccessible Route
- Missing Signage
- Broken Door
- No Audio Signal
- Other

---

### 4. App Architecture

```
User's Browser (Vue 3)
       │
       │  HTTP requests via PocketBase SDK
       ▼
PocketBase Server (localhost:8090)
       │
       │  Reads/writes
       ▼
   SQLite Database
   (pb_data/data.db)
```

**How data flows:**
1. User fills out a form in Vue
2. Vue calls a function in the **Pinia store** (`issues.js`)
3. The store uses the **PocketBase client** (`pocketbase.js`) to send the data
4. PocketBase saves it to the database and returns the saved record
5. The store updates the local list so the UI refreshes instantly

---

### 5. Key Files Created

| File | Purpose |
|---|---|
| `src/lib/pocketbase.js` | Creates a single shared connection to PocketBase |
| `src/stores/issues.js` | All database operations for issues (fetch, create, update, delete) |
| `src/main.js` | Bootstraps the Vue app with Pinia and Router |
| `src/App.vue` | Root shell of the app (header, footer, page outlet) |
| `src/views/HomeView.vue` | Phase 1 test page — confirms PocketBase connection |
| `pocketbase/schema.json` | Database schema for import into PocketBase Admin UI |
| `.env.example` | Template for environment variables |

---

## Design Decisions

### Why PocketBase?
- Self-hosted: no monthly cloud costs
- Single binary: no Docker, no npm packages for the backend
- Built-in Admin UI: easy to view and edit data without writing SQL
- Real-time subscriptions: useful for the map in Phase 3

### Why Pinia over Vuex?
Pinia is the official Vue 3 state manager. It is simpler, requires less boilerplate, and has better TypeScript support. Vuex is the older Vue 2 approach.

### Why keep `reported_by` optional?
Privacy-first design. Not every user is comfortable with their name being attached to a report. Anonymous reporting lowers the barrier to participation. Admin identity enforcement comes in Phase 4.

### Why store `latitude` and `longitude` separately?
Simplicity. Individual number fields are easier to filter, sort, and validate in PocketBase than a combined coordinate string. Leaflet.js also expects them as separate values.

---

## How to Verify Phase 1 is Working

After completing setup (see README.md):

1. Run `./pocketbase serve` — you should see it start at port 8090
2. Open `http://127.0.0.1:8090/_/` and log in
3. Import `pocketbase/schema.json` — an `issues` collection should appear
4. Run `npm run dev` in the project folder
5. Open `http://localhost:5173`
6. The home page should show: **✅ Connected to PocketBase successfully!**

---

## What Comes Next

**Phase 2 — Issue Reporting Flow**
- Build the full report submission form
- Add client-side and server-side validation
- Implement duplicate detection
- Handle anonymous vs. identified reporting
