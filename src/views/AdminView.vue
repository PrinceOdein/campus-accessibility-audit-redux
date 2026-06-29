<template>
  <div class="admin-page">

    <div class="admin-header">
      <div>
        <h2>⚙️ Admin Dashboard</h2>
        <p class="subtitle">Logged in as <strong>{{ authStore.user?.email }}</strong></p>
      </div>
      <button class="logout-btn" @click="handleLogout">Log Out</button>
    </div>

    <!-- Summary cards -->
    <div class="summary-cards">
      <div class="card">
        <span class="card-count">{{ countByStatus('open') }}</span>
        <span class="card-label open">Open</span>
      </div>
      <div class="card">
        <span class="card-count">{{ countByStatus('in_progress') }}</span>
        <span class="card-label in-progress">In Progress</span>
      </div>
      <div class="card">
        <span class="card-count">{{ countByStatus('resolved') }}</span>
        <span class="card-label resolved">Resolved</span>
      </div>
      <div class="card">
        <span class="card-count">{{ issuesStore.issues.length }}</span>
        <span class="card-label total">Total</span>
      </div>
    </div>

    <!-- Issues table with status controls -->
    <div class="table-wrapper">
      <h3>All Issues</h3>

      <p v-if="issuesStore.loading">⏳ Loading...</p>
      <p v-else-if="issuesStore.issues.length === 0" class="empty">No issues yet.</p>

      <table v-else>
        <thead>
          <tr>
            <th>Category</th>
            <th>Description</th>
            <th>Location</th>
            <th>Reported By</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="issue in issuesStore.issues" :key="issue.id">
            <td>{{ issue.category }}</td>
            <td class="description">{{ issue.description }}</td>
            <td class="location">{{ issue.latitude.toFixed(4) }}, {{ issue.longitude.toFixed(4) }}</td>
            <td>{{ issue.reported_by || 'anonymous' }}</td>
            <td>{{ new Date(issue.created).toLocaleDateString() }}</td>
            <td>
              <!-- Dropdown to change status inline -->
              <select
                :value="issue.status"
                @change="handleStatusChange(issue.id, $event.target.value)"
                :class="['status-select', issue.status]"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<script setup>
import { useIssuesStore } from '../stores/issues'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const issuesStore = useIssuesStore()
const authStore = useAuthStore()
const router = useRouter()

function countByStatus(status) {
  return issuesStore.issues.filter(i => i.status === status).length
}

async function handleStatusChange(id, newStatus) {
  await issuesStore.updateStatus(id, newStatus)
}

function handleLogout() {
  authStore.logout()
  router.push('/')
}
</script>

<style scoped>
.admin-page { display: flex; flex-direction: column; gap: 1.5rem; }

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

h2 { font-size: 1.4rem; }
.subtitle { color: #777; font-size: 0.88rem; margin-top: 0.2rem; }

.logout-btn {
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-size: 0.88rem;
  color: #555;
}
.logout-btn:hover { border-color: #c62828; color: #c62828; }

.summary-cards {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.card {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 10px;
  padding: 1.25rem 1.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 120px;
  flex: 1;
}
.card-count { font-size: 2rem; font-weight: 700; color: #1a1a2e; }
.card-label { font-size: 0.82rem; font-weight: 600; margin-top: 0.25rem; text-transform: uppercase; }
.card-label.open        { color: #c62828; }
.card-label.in-progress { color: #e65100; }
.card-label.resolved    { color: #2e7d32; }
.card-label.total       { color: #555; }

.table-wrapper {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 12px;
  padding: 1.5rem;
  overflow-x: auto;
}
h3 { margin-bottom: 1rem; font-size: 1.05rem; }

table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
thead th {
  text-align: left;
  padding: 0.6rem 0.75rem;
  background: #f8faff;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid #dce1e7;
}
tbody td {
  padding: 0.7rem 0.75rem;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: top;
}
.description { max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.location { font-size: 0.82rem; color: #777; }

.status-select {
  border: none;
  border-radius: 12px;
  padding: 3px 10px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  appearance: auto;
}
.status-select.open        { background: #fde8e8; color: #c62828; }
.status-select.in_progress { background: #fff3e0; color: #e65100; }
.status-select.resolved    { background: #e8f5e9; color: #2e7d32; }

.empty { color: #888; padding: 2rem; text-align: center; }
</style>