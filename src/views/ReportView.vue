<template>
  <div class="report-page">

    <div class="report-header">
      <div>
        <h2>📋 Accessibility Summary Report</h2>
        <p class="subtitle">Generated on {{ today }}</p>
      </div>
      <button class="print-btn" @click="printReport">🖨️ Print / Save as PDF</button>
    </div>

    <!-- Stat cards -->
    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-number">{{ issuesStore.totalCount }}</span>
        <span class="stat-label">Total Issues Reported</span>
      </div>
      <div class="stat-card open">
        <span class="stat-number">{{ issuesStore.countOpen }}</span>
        <span class="stat-label">Open</span>
      </div>
      <div class="stat-card in-progress">
        <span class="stat-number">{{ issuesStore.countInProgress }}</span>
        <span class="stat-label">In Progress</span>
      </div>
      <div class="stat-card resolved">
        <span class="stat-number">{{ issuesStore.countResolved }}</span>
        <span class="stat-label">Resolved</span>
      </div>
    </div>

    <!-- Resolution rate bar -->
    <div class="report-section">
      <h3>Resolution Rate</h3>
      <div class="rate-row">
        <div class="progress-bar">
          <div
            class="progress-fill"
            :style="{ width: issuesStore.resolutionRate + '%' }"
          ></div>
        </div>
        <span class="rate-label">{{ issuesStore.resolutionRate }}%</span>
      </div>
      <p class="rate-note">
        {{ issuesStore.countResolved }} of {{ issuesStore.totalCount }} reported issues have been resolved.
      </p>
    </div>

    <!-- Breakdown by category -->
    <div class="report-section">
      <h3>Breakdown by Category</h3>
      <p class="top-category">
        Most reported: <strong>{{ issuesStore.topCategory }}</strong>
      </p>

      <table class="category-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Count</th>
            <th>Share</th>
            <th>Bar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(count, category) in sortedCategories" :key="category">
            <td>{{ category }}</td>
            <td>{{ count }}</td>
            <td>{{ issuesStore.totalCount > 0 ? Math.round((count / issuesStore.totalCount) * 100) : 0 }}%</td>
            <td>
              <div class="mini-bar">
                <div
                  class="mini-fill"
                  :style="{ width: issuesStore.totalCount > 0 ? (count / issuesStore.totalCount * 100) + '%' : '0%' }"
                ></div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Recent issues -->
    <div class="report-section">
      <h3>Recent Issues (Last 10)</h3>
      <table class="issues-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Description</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="issue in recentIssues" :key="issue.id">
            <td>{{ issue.category }}</td>
            <td class="description">{{ issue.description }}</td>
            <td>
              <span :class="['badge', issue.status]">
                {{ issue.status.replace('_', ' ') }}
              </span>
            </td>
            <td>{{ new Date(issue.created).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Export section -->
    <div class="report-section export-section">
      <h3>Export Data</h3>
      <p>Download the full issue dataset for offline analysis or record keeping.</p>
      <div class="export-buttons">
        <button class="export-btn csv" @click="exportCSV">⬇️ Export CSV</button>
        <button class="export-btn json" @click="exportJSON">⬇️ Export JSON</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useIssuesStore } from '../stores/issues'

const issuesStore = useIssuesStore()

// Today's date for the report header
const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
})

// Sort categories by count (highest first)
const sortedCategories = computed(() => {
  return Object.fromEntries(
    Object.entries(issuesStore.countByCategory)
      .sort((a, b) => b[1] - a[1])
  )
})

// Most recent 10 issues
const recentIssues = computed(() => {
  return [...issuesStore.issues]
    .sort((a, b) => new Date(b.created) - new Date(a.created))
    .slice(0, 10)
})

// Print uses the browser's built-in print dialog
// The user can save as PDF from there
function printReport() {
  window.print()
}

// --- EXPORT ---
function exportCSV() {
  const headers = ['Category', 'Description', 'Status', 'Latitude', 'Longitude', 'Reported By', 'Date']
  const rows = issuesStore.issues.map(i => [
    i.category,
    `"${i.description.replace(/"/g, '""')}"`,
    i.status,
    i.latitude,
    i.longitude,
    i.reported_by || 'anonymous',
    new Date(i.created).toLocaleDateString(),
  ])
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
  downloadFile(csv, `accessibility-report-${Date.now()}.csv`, 'text/csv')
}

function exportJSON() {
  const data = {
    generated: new Date().toISOString(),
    summary: {
      total: issuesStore.totalCount,
      open: issuesStore.countOpen,
      in_progress: issuesStore.countInProgress,
      resolved: issuesStore.countResolved,
      resolution_rate: issuesStore.resolutionRate + '%',
    },
    issues: issuesStore.issues,
  }
  downloadFile(JSON.stringify(data, null, 2), `accessibility-report-${Date.now()}.json`, 'application/json')
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.report-page { display: flex; flex-direction: column; gap: 1.75rem; }

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
}
h2 { font-size: 1.4rem; }
.subtitle { color: #777; font-size: 0.88rem; margin-top: 0.25rem; }

.print-btn {
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-size: 0.88rem;
}
.print-btn:hover { border-color: #1a73e8; color: #1a73e8; }

/* Stat cards */
.stat-grid { display: flex; gap: 1rem; flex-wrap: wrap; }
.stat-card {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 10px;
  padding: 1.25rem 1.75rem;
  flex: 1;
  min-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}
.stat-number { font-size: 2.2rem; font-weight: 700; color: #1a1a2e; }
.stat-label  { font-size: 0.82rem; font-weight: 600; text-transform: uppercase; color: #777; }
.stat-card.open        .stat-label { color: #c62828; }
.stat-card.in-progress .stat-label { color: #e65100; }
.stat-card.resolved    .stat-label { color: #2e7d32; }

/* Report sections */
.report-section {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 12px;
  padding: 1.5rem;
}
.report-section h3 { font-size: 1.05rem; margin-bottom: 1rem; color: #1a1a2e; }

/* Resolution rate */
.rate-row   { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; }
.progress-bar {
  flex: 1;
  height: 14px;
  background: #f0f0f0;
  border-radius: 7px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: #43a047;
  border-radius: 7px;
  transition: width 0.5s ease;
}
.rate-label { font-size: 1.1rem; font-weight: 700; color: #43a047; min-width: 48px; }
.rate-note  { font-size: 0.85rem; color: #777; }

/* Category table */
.top-category { font-size: 0.9rem; color: #555; margin-bottom: 0.75rem; }

.category-table, .issues-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.category-table th, .issues-table th {
  text-align: left;
  padding: 0.5rem 0.75rem;
  background: #f8faff;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid #dce1e7;
}
.category-table td, .issues-table td {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid #f0f0f0;
}
.mini-bar  { width: 100px; height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
.mini-fill { height: 100%; background: #1a73e8; border-radius: 4px; }

.description { max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}
.badge.open        { background: #fde8e8; color: #c62828; }
.badge.in_progress { background: #fff3e0; color: #e65100; }
.badge.resolved    { background: #e8f5e9; color: #2e7d32; }

/* Export section */
.export-section p { color: #555; font-size: 0.9rem; margin-bottom: 1rem; }
.export-buttons { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.export-btn {
  padding: 0.55rem 1.25rem;
  border-radius: 6px;
  border: 1px solid;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
}
.export-btn.csv  { background: #e8f5e9; color: #2e7d32; border-color: #2e7d32; }
.export-btn.json { background: #e8f0fe; color: #1a73e8; border-color: #1a73e8; }
.export-btn:hover { opacity: 0.8; }

/* Print styles — hides everything except the report content */
@media print {
  .print-btn, .export-section { display: none; }
}
</style>