<template>
  <div id="app-wrapper">
    <header class="site-header">
      <h1>🏫 Campus Accessibility Audit</h1>
      <p>Log and track physical barriers on campus.</p>
    </header>

<nav class="site-nav">
  <RouterLink to="/">Report Issue</RouterLink>
  <RouterLink to="/map">Map & Directory</RouterLink>
  <RouterLink to="/report">Summary Report</RouterLink> 
  <RouterLink v-if="authStore.isLoggedIn" to="/admin">Admin</RouterLink>
  <RouterLink v-else to="/login" class="login-link">Admin Login</RouterLink>
</nav>

    <main>
      <RouterView />
    </main>

    <footer class="site-footer">
      <p>Built to make campus life accessible for everyone.</p>
    </footer>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useIssuesStore } from './stores/issues'
import { useAuthStore } from './stores/auth'

const issuesStore = useIssuesStore()
const authStore = useAuthStore()

onMounted(() => {
  issuesStore.fetchIssues()
})
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f7fa; }
#app-wrapper { display: flex; flex-direction: column; min-height: 100vh; }
.site-header { background: #1a73e8; color: white; padding: 1.5rem 2rem; }
main { flex: 1; padding: 2rem; max-width: 1100px; margin: 0 auto; width: 100%; }
.site-footer { background: #e8eaf6; text-align: center; padding: 1rem; font-size: 0.85rem; }
.site-nav {
  background: white;
  display: flex;
  gap: 0;
  border-bottom: 1px solid #dce1e7;
  padding: 0 2rem;
}

.site-nav a {
  padding: 0.85rem 1.25rem;
  text-decoration: none;
  color: #555;
  font-size: 0.9rem;
  font-weight: 500;
  border-bottom: 3px solid transparent;
}

.site-nav a.router-link-active {
  color: #1a73e8;
  border-bottom-color: #1a73e8;
}

.login-link { margin-left: auto; color: #888 !important; }
</style>