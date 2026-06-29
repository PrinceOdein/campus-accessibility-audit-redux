<template>
  <div>
    <IssueForm />
  </div>
</template>


<script setup>
import { ref, onMounted } from 'vue'
import pb from '../lib/pocketbase'
import { useIssuesStore } from '../stores/issues'
import IssueForm from '../components/IssueForm.vue'

const issuesStore = useIssuesStore()
const loading = ref(true)
const connected = ref(false)

onMounted(async () => {
  try {
    await pb.health.check()
    connected.value = true
  } catch {
    connected.value = false
  } finally {
    loading.value = false
  }
  await issuesStore.fetchIssues()
})
</script>

<style scoped>
.card { background: white; border: 1px solid #ddd; border-radius: 8px; padding: 1rem 1.5rem; margin-bottom: 1rem; }
h2 { margin-bottom: 1rem; }
h3 { margin-bottom: 0.5rem; }
</style>