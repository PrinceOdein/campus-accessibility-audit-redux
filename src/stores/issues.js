import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import pb from '../lib/pocketbase'

export const useIssuesStore = defineStore('issues', () => {

  // STATE — the data your app holds in memory
  const issues = ref([])      // list of all issues
  const loading = ref(false)  // true while waiting for the database
  const error = ref(null)     // any error message to show the user

  

  // ACTION — fetch all issues from PocketBase
  async function fetchIssues() {
    loading.value = true
    error.value = null
    try {
      const records = await pb.collection('issues').getFullList({ sort: '-created' })
      issues.value = records
    } catch (err) {
      error.value = 'Failed to load issues. Is PocketBase running?'
    } finally {
      loading.value = false
    }
  }

  // ACTION — save a new issue to the database
  async function createIssue(issueData) {
    loading.value = true
    error.value = null
    try {
      const newIssue = await pb.collection('issues').create({ ...issueData, status: 'open' })
      issues.value.unshift(newIssue) // add to top of list instantly
      return { success: true }
    } catch (err) {
      error.value = 'Failed to submit issue.'
      return { success: false }
    } finally {
      loading.value = false
    }
  }

  // ACTION — change an issue's status (admin only in Phase 4)
  async function updateStatus(id, status) {
    try {
      const updated = await pb.collection('issues').update(id, { status })
      const index = issues.value.findIndex(i => i.id === id)
      if (index !== -1) issues.value[index] = updated
      return { success: true }
    } catch (err) {
      error.value = 'Failed to update status.'
      return { success: false }
    }
  }

  // --- COMPUTED SUMMARY STATS ---
// These automatically update whenever the issues list changes

const totalCount = computed(() => issues.value.length)

const countOpen = computed(() =>
  issues.value.filter(i => i.status === 'open').length
)
const countInProgress = computed(() =>
  issues.value.filter(i => i.status === 'in_progress').length
)
const countResolved = computed(() =>
  issues.value.filter(i => i.status === 'resolved').length
)

const resolutionRate = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((countResolved.value / totalCount.value) * 100)
})

// Count issues per category — returns an object like:
// { 'Broken Elevator': 3, 'Blocked Ramp': 1, ... }
const countByCategory = computed(() => {
  return issues.value.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1
    return acc
  }, {})
})

// Most reported category
const topCategory = computed(() => {
  const counts = countByCategory.value
  if (Object.keys(counts).length === 0) return 'None'
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
})

  return { issues, loading, error, fetchIssues, createIssue, updateStatus, totalCount, countOpen, countInProgress, countResolved, resolutionRate, countByCategory, topCategory }
})