# Phase 2 — Issue Reporting Flow

**Status:** ✅ Complete
**Goal:** Build a form that lets anyone report an accessibility issue, with input validation, GPS location detection, duplicate detection, and anonymous reporting support.

---

## What Was Built

A complete issue submission form connected to PocketBase, with client-side validation, a GPS location button, duplicate detection logic, and a success/reset flow.

---

## Files Created / Modified

| File | Change |
|---|---|
| `src/components/IssueForm.vue` | New — the full report submission form |
| `src/views/HomeView.vue` | Updated — now renders IssueForm instead of the Phase 1 test page |
| `src/App.vue` | Updated — fetches all issues on app startup for duplicate checking |

---

## How the Form Works

The form collects five fields from the user:

| Field | Required | Notes |
|---|---|---|
| Category | Yes | Dropdown of 7 predefined options |
| Description | Yes | Free text, min 10 chars, max 1000 |
| Latitude | Yes | Filled manually or via GPS button |
| Longitude | Yes | Filled manually or via GPS button |
| Your Name | No | Left blank defaults to "anonymous" |

On submit, the form runs through three steps in order:
1. **Validate** — check all required fields and value ranges
2. **Duplicate check** — compare against existing issues in the store
3. **Save** — call `createIssue()` in the Pinia store, which sends the data to PocketBase

---

## Key Decisions

### Why validate on the client side if PocketBase also validates?
Two reasons. First, client-side validation gives instant feedback without a network round trip — the user sees the error immediately without waiting. Second, PocketBase validation is the safety net for anything that bypasses the form (e.g. direct API calls). Both layers are needed.

### Why is `reported_by` optional?
Privacy-first design. Requiring a name raises the barrier to participation. Some reporters may fear retaliation or simply value anonymity. Making it optional means more issues get reported. When left blank, the value is saved as `"anonymous"`.

### How does duplicate detection work?
When the user submits, the form checks the existing issues list (already loaded in the Pinia store) for any issue that shares the same category and is within approximately 100 metres of the submitted coordinates. The threshold is 0.001 degrees in both latitude and longitude, which is roughly 100 metres at most latitudes. If a match is found, a warning is shown — but the user can still submit anyway, since two separate incidents of the same type can legitimately occur close together.

### Why use `reactive()` for the form and `ref()` for flags?
`reactive()` is used for objects with multiple related fields (the form data, the error messages) because it lets you update individual properties directly. `ref()` is used for single values like `submitted` or `loading` because it's simpler for primitives.

---

## How It Works — Data Flow

```
User fills form
      │
      ▼
validate() runs
      │
  ┌───┴────┐
fail      pass
  │         │
show       isDuplicate() checks store
errors       │
         ┌──┴──┐
      yes │     │ no
          │     │
   show warning  createIssue() called
          │           │
   user confirms    PocketBase saves record
          │           │
          └────►  store.issues updated
                      │
                 success message shown
```

---

## How to Verify It Works

1. Open the app at `http://localhost:5173`
2. Submit with all fields empty → all error messages appear
3. Type 5 characters in description and submit → "at least 10 characters" error
4. Click "Use My Location" → lat/lng auto-fill
5. Fill everything correctly and submit → success message appears
6. Check PocketBase Admin UI at `http://127.0.0.1:8090/_/` → new record appears in `issues`
7. Submit the same category and location again → duplicate warning appears
8. Leave name blank → `reported_by` saves as `"anonymous"`

---

## Problems I Ran Into

**"Failed to submit issue" error after the form connected successfully**
PocketBase's default API rules blocked unauthenticated users from creating records. Fixed by clearing the Create rule in the issues collection API Rules so anyone can submit. Update and Delete rules remain restricted to logged-in users.

---

## What Comes Next

**Phase 3 — Map & List Visualization**
Build an interactive map with colour-coded pins for each issue, and a filterable, sortable table with CSV/JSON export.
