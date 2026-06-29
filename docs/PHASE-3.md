# Phase 3 — Map & List Visualization

**Status:** ✅ Complete
**Goal:** Visualize all reported accessibility issues on an interactive map with colour-coded pins, and display them in a filterable, sortable table with export functionality.

---

## What Was Built

An interactive Leaflet map showing all issues as colour-coded pins, a filterable and sortable issue directory table, CSV/JSON export, and a new Map page accessible from the navigation bar.

---

## Files Created / Modified

| File | Change |
|---|---|
| `src/components/IssueMap.vue` | New — Leaflet map with colour-coded pins and popups |
| `src/components/IssueTable.vue` | New — filterable, sortable table with export buttons |
| `src/views/MapView.vue` | New — page that combines map, legend, and table |
| `src/main.js` | Updated — added `/map` route |
| `src/App.vue` | Updated — added Map & Directory nav link |

---

## How the Map Works

Leaflet is initialised inside Vue's `onMounted()` hook — this ensures the DOM element exists before Leaflet tries to attach to it. A `layerGroup` holds all the map pins so they can all be cleared and redrawn at once when the issues list changes.

Each pin is a custom SVG circle coloured by status:

| Status | Colour |
|---|---|
| open | Red `#e53935` |
| in_progress | Orange `#fb8c00` |
| resolved | Green `#43a047` |

Clicking a pin opens a popup showing the category, description, status badge, and date reported.

The map uses **OpenStreetMap tiles** — free, open-source, no API key required.

### Why the map stays in sync automatically

`watch()` listens to `issuesStore.issues`. Whenever the list changes (e.g. a new issue is submitted from the form on another page), `renderMarkers()` is called automatically and the map redraws all pins. No manual refresh needed.

---

## How the Table Works

Two `computed()` values chain together:

```
issuesStore.issues
      │
      ▼
filtered  (computed) ← depends on filterStatus + filterCategory
      │
      ▼
sorted    (computed) ← depends on filtered + sortColumn + sortDirection
```

`computed()` means Vue automatically recalculates these values whenever their dependencies change. Selecting a filter instantly updates the table — no button press needed.

Sorting works by toggling `sortDirection` between `'asc'` and `'desc'` when the same column header is clicked twice. Clicking a different column resets to ascending.

---

## Key Decisions

### Why Leaflet over Google Maps?
Leaflet is open-source and free with no API key required. Google Maps requires a billing account and API key, which adds cost and setup complexity for a campus project. Leaflet with OpenStreetMap tiles is functionally equivalent for this use case.

### Why colour by status rather than category?
Status is the most actionable dimension — administrators and reporters need to see at a glance which issues are unresolved. A map full of red pins communicates urgency. Colour-coding by category would require 7 colours that are harder to distinguish and less immediately meaningful.

### Why are filters separate dropdowns rather than a search box?
The issue list has a fixed set of categories and exactly three statuses. Dropdowns are faster and less error-prone than typing — particularly important for users on mobile or with motor disabilities.

### Why use `[...filtered.value].sort()` instead of `filtered.value.sort()`?
`Array.sort()` mutates the original array. Spreading into a new array (`[...filtered.value]`) first means the original filtered list is never modified, keeping the reactive data clean.

---

## How to Verify It Works

1. Submit a few issues with different categories and statuses
2. Navigate to `/map` — pins should appear at the correct locations
3. Open = red pin, In Progress = orange, Resolved = green
4. Click any pin → popup shows issue details
5. Use the Status filter → table updates instantly
6. Use the Category filter → narrows further
7. Click the Category column header → sorts A→Z, click again → Z→A
8. Click Export CSV → file downloads, opens correctly in Excel/Sheets
9. Click Export JSON → valid JSON file with all issue fields

---

## What Comes Next

**Phase 4 — Role-Based Permissions & Admin Dashboard**
Add login for administrators, protect the admin route, and allow admins to update issue statuses from a dedicated dashboard.
