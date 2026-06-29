import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import MapView from './views/MapView.vue'
import LoginView from './views/LoginView.vue'
import AdminView from './views/AdminView.vue'
import ReportView from './views/ReportView.vue'
import pb from './lib/pocketbase'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/',       name: 'home',  component: HomeView },
    { path: '/map',    name: 'map',   component: MapView },
    { path: '/login',  name: 'login', component: LoginView },
    {
      path: '/admin',
      name: 'admin',
      component: AdminView,
      meta: { requiresAuth: true }  // this marks the route as protected
    },
    { path: '/report', name: 'report', component: ReportView }
  ],
})

// This runs before every page navigation
router.beforeEach((to) => {
  const isLoggedIn = pb.authStore.isValid

  // If the route requires auth and user isn't logged in → redirect to login
  if (to.meta.requiresAuth && !isLoggedIn) {
    return { name: 'login' }
  }

  // If the user is already logged in and tries to visit /login → redirect to admin
  if (to.name === 'login' && isLoggedIn) {
    return { name: 'admin' }
  }
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')