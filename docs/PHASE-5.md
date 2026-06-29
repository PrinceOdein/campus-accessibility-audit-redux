# Phase 5 — Status Management & Summary Report

**Status:** ✅ Complete
**Goal:** Add computed summary statistics to the issues store and build a dedicated report page showing resolution rates, category breakdowns, recent issues, and data export options.

---

## What Was Built

Computed statistics added directly to the issues Pinia store, a full summary report page with a resolution rate progress bar and category breakdown table, print/PDF support via the browser's native print dialog, and polished CSV/JSON exports that include a summary block.

---

## Files Created / Modified

| File | Change |
|---|---|
| `src/stores/issues.js` | Updated — added six computed summary statistics |
| `src/views/ReportView.vue` | New — full summary report page |
| `src/main.js` | Updated — added `/report` route |
| `src/App.vue` | Updated — added Summary Report nav link |

---

## Computed Statistics Added to the Store

Six new `computed()` values were added to `issues.js`:

| Name | What it returns |
|---|---|
| `totalCount` | Total number of issues |
| `countOpen` | Number of issues with status `open` |
| `countInProgress` | Number of issues with status `in_progress` |
| `countResolved` | Number of issues with status `resolved` |
| `resolutionRate` | Percentage of issues that are resolved (0–100) |
| `countByCategory` | Object mapping each category to its issue count |
| `topCategory` | The category with the most issues |

Because these are `computed()`, they automatically update whenever `issues.value` changes — no manual recalculation needed anywhere.

---

## Resolution Rate Formula

```
resolutionRate = Math.round((countResolved / totalCount) * 100)
```

Returns `0` when `totalCount` is zero to avoid dividing by zero. The result is displayed as a percentage and visualised as a green progress bar that animates when the value changes (via CSS `transition`).

---

## How the Category Breakdown Works

`countByCategory` uses `Array.reduce()` to build a count object in one pass through the issues array:

```javascript
issues.value.reduce((acc, issue) => {
  acc[issue.category] = (acc[issue.category] || 0) + 1
  return acc
}, {})
```

The report page then sorts the entries by count (highest first) before rendering, so the most reported categories appear at the top of the table.

---

## Export Format Details

**CSV export** — includes one row per issue with these columns:
`Category, Description, Status, Latitude, Longitude, Reported By, Date`

Descriptions are wrapped in double quotes and internal quotes are escaped (`""`) to handle commas and line breaks in descriptions without breaking the CSV format.

**JSON export** — includes a summary block at the top followed by the full issues array:

```json
{
  "generated": "2026-06-20T10:00:00.000Z",
  "summary": {
    "total": 12,
    "open": 5,
    "in_progress": 3,
    "resolved": 4,
    "resolution_rate": "33%"
  },
  "issues": [ ... ]
}
```

The summary block makes the JSON export immediately useful for anyone reading the file without needing to count rows manually.

---

## Key Decisions

### Why add statistics to the store rather than computing them inside the component?
The store is the single source of truth for issue data. Putting statistics there means any component — the report page, the admin dashboard, or a future widget — can access them without duplicating logic. It also means the stats are always consistent with the issues list.

### Why use the browser's print dialog instead of generating a PDF programmatically?
The browser's print-to-PDF is already available on every device with no dependencies. Generating PDFs programmatically (e.g. with jsPDF or Puppeteer) requires additional packages, adds build size, and produces PDFs that are harder to style correctly. `@media print` CSS rules hide the export buttons and print button during printing, producing a clean document.

### Why does the JSON export include a timestamp?
The report is intended to be saved and shared. A timestamp in the file makes it clear when the data was pulled, which is important if multiple exports are compared over time.

### Why show only the last 10 issues in the "Recent Issues" section?
The report is a summary document, not a full data dump. The full dataset is available via the export buttons. Showing 10 is enough to give context about recent activity without making the page overwhelming.

---

## How to Verify It Works

1. Open `/report` with no issues → all stats show 0, rate bar is empty
2. Submit several issues of different categories → counts update correctly
3. Resolve some issues in admin → resolution rate bar fills proportionally
4. Most reported category label matches what you submitted most
5. Category table is sorted highest count first
6. Click Export CSV → file downloads, all columns present
7. Click Export JSON → includes `summary` block + `issues` array
8. Click Print / Save as PDF → print dialog opens, buttons are hidden in preview
9. Navigate away and back → stats are still correct (data persists in store)

---

## What Comes Next

**Phase 6 — Testing & Accessibility Audit**
Systematically test all features across all phases, audit the tool for keyboard navigability and screen reader compatibility, run automated accessibility scans, and fix all identified issues.
