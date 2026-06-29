<template>
  <div class="login-wrapper">
    <div class="login-card">
      <h2>🔐 Admin Login</h2>
      <p class="subtitle">Only campus administrators can log in here.</p>

      <div class="field">
        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          v-model="email"
          placeholder="admin@campus.edu"
          @keyup.enter="handleLogin"
        />
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          v-model="password"
          placeholder="••••••••"
          @keyup.enter="handleLogin"
        />
      </div>

      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

      <button class="btn-primary" @click="handleLogin" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Log In' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

async function handleLogin() {
  // Basic validation
  if (!email.value || !password.value) {
    errorMsg.value = 'Please enter your email and password.'
    return
  }

  loading.value = true
  errorMsg.value = ''

  const result = await authStore.login(email.value, password.value)

  if (result.success) {
    // Redirect to admin dashboard after successful login
    router.push('/admin')
  } else {
    errorMsg.value = result.message
  }

  loading.value = false
}
</script>

<style scoped>
.login-wrapper {
  display: flex;
  justify-content: center;
  padding-top: 4rem;
}

.login-card {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 12px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
}

h2 { font-size: 1.4rem; margin-bottom: 0.4rem; }
.subtitle { color: #777; font-size: 0.88rem; margin-bottom: 1.75rem; }

.field { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 1.25rem; }
label { font-weight: 600; font-size: 0.9rem; }

input {
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 0.65rem 0.75rem;
  font-size: 0.95rem;
  font-family: inherit;
}
input:focus { outline: none; border-color: #1a73e8; box-shadow: 0 0 0 3px rgba(26,115,232,0.1); }

.error { color: #c62828; font-size: 0.85rem; margin-bottom: 0.75rem; }

.btn-primary {
  width: 100%;
  background: #1a73e8;
  color: white;
  border: none;
  padding: 0.7rem;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:hover:not(:disabled) { background: #1558b0; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
</style>