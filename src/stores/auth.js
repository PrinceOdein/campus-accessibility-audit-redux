import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import pb from '../lib/pocketbase'

export const useAuthStore = defineStore('auth', () => {

  // PocketBase automatically restores the logged-in user from
  // localStorage when the app loads — we just read it here
  const user = ref(pb.authStore.model)
  const isLoggedIn = computed(() => pb.authStore.isValid)

  async function login(email, password) {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password)
      user.value = authData.record
      return { success: true }
    } catch (err) {
      return { success: false, message: 'Invalid email or password.' }
    }
  }

  function logout() {
    pb.authStore.clear()
    user.value = null
  }

  return { user, isLoggedIn, login, logout }
})