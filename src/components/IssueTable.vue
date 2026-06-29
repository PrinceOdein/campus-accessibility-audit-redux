<template>
  <div class="table-wrapper">
    <div class="table-controls">
      <h3>Issue Directory <span class="count">({{ filtered.length }})</span></h3>
      <div class="filters">

        <!-- Filter by status -->
        <select v-model="filterStatus">
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <!-- Filter by category -->
        <select v-model="filterCategory">
          <option value="">All Categories</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>

        <!-- Export buttons -->
        <button class="export-btn" @click="exportCSV">Export CSV</button>
        <button class="export-btn" @click="exportJSON">Export JSON</button>

      </div>
    </div>

    <!-- Empty state -->
    <p v-if="filtered.length === 0" class="empty">
      No issues match your filters.
    </p>

    <!-- The table -->
    <table v-else>
      <thead>
        <tr>
          <th @click="sortBy('category')" class="sortable">
            Category {{ sortIcon('category') }}
          </th>
          <th>Description</th>
          <th @click="sortBy('status')" class="sortable">
            Status {{ sortIcon('status') }}
          </th>
          <th @click="sortBy('created')" class="sortable">
            Date {{ sortIcon('created') }}
          </th>
          <th>Reported By</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="issue in sorted" :key="issue.id">
          <td>{{ issue.category }}</td>
          <td class="description">{{ issue.description }}</td>
          <td>
            <span :class="['badge', issue.status]">
              {{ issue.status.replace('_', ' ') }}
            </span>
          </td>
          <td>{{ new Date(issue.created).toLocaleDateString() }}</td>
          <td>{{ issue.reported_by || 'anonymous' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useIssuesStore } from '../stores/issues'

const issuesStore = useIssuesStore()

const categories = [
  'Broken Elevator', 'Blocked Ramp', 'Inaccessible Route',
  'Missing Signage', 'Broken Door', 'No Audio Signal', 'Other',
]

// Filter state
const filterStatus = ref('')
const filterCategory = ref('')

// Sort state
const sortColumn = ref('created')  // which column is sorted
const sortDirection = ref('desc')  // 'asc' or 'desc'

// Step 1: Apply filters
const filtered = computed(() => {
  return issuesStore.issues.filter(issue => {
    const statusMatch = !filterStatus.value || issue.status === filterStatus.value
    const categoryMatch = !filterCategory.value || issue.category === filterCategory.value
    return statusMatch && categoryMatch
  })
})

// Step 2: Apply sorting on top of the filtered list
const sorted = computed(() => {
  return [...filtered.value].sort((a, b) => {
    let valA = a[sortColumn.value] ?? ''
    let valB = b[sortColumn.value] ?? ''

    // Date comparison
    if (sortColumn.value === 'created') {
      valA = new Date(valA)
      valB = new Date(valB)
    }

    if (valA < valB) return sortDirection.value === 'asc' ? -1 : 1
    if (valA > valB) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })
})

// Toggle sort column and direction
function sortBy(column) {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
}

// Show ↑ ↓ or nothing next to column headers
function sortIcon(column) {
  if (sortColumn.value !== column) return '↕'
  return sortDirection.value === 'asc' ? '↑' : '↓'
}

// --- EXPORT ---
function exportCSV() {
  const headers = ['Category', 'Description', 'Status', 'Latitude', 'Longitude', 'Reported By', 'Date']
  const rows = issuesStore.issues.map(i => [
    i.category,
    `"${i.description.replace(/"/g, '""')}"`,  // escape quotes in description
    i.status,
    i.latitude,
    i.longitude,
    i.reported_by || 'anonymous',
    new Date(i.created).toLocaleDateString(),
  ])

  const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
  downloadFile(csv, 'issues.csv', 'text/csv')
}

function exportJSON() {
  const json = JSON.stringify(issuesStore.issues, null, 2)
  downloadFile(json, 'issues.json', 'application/json')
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
.table-wrapper {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 12px;
  padding: 1.5rem;
  overflow-x: auto;
}

.table-controls {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

h3 { font-size: 1.1rem; color: #1a1a2e; }
.count { font-weight: 400; color: #888; font-size: 0.95rem; }

.filters { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }

select {
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 0.4rem 0.7rem;
  font-size: 0.88rem;
  cursor: pointer;
}

.export-btn {
  background: #f1f3f4;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 0.4rem 0.8rem;
  font-size: 0.85rem;
  cursor: pointer;
}
.export-btn:hover { background: #e2e6ea; }

.empty { color: #888; padding: 2rem; text-align: center; }

table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }

thead th {
  text-align: left;
  padding: 0.6rem 0.75rem;
  background: #f8faff;
  color: #333;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid #dce1e7;
}

.sortable { cursor: pointer; user-select: none; }
.sortable:hover { color: #1a73e8; }

tbody td {
  padding: 0.7rem 0.75rem;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: top;
  color: #333;
}

.description {
  max-width: 260px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: capitalize;
}
.badge.open       { background: #fde8e8; color: #c62828; }
.badge.in_progress { background: #fff3e0; color: #e65100; }
.badge.resolved    { background: #e8f5e9; color: #2e7d32; }
</style>