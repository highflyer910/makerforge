<template>
  <div id="app" class="min-h-screen bg-cream">
    <!-- Auth Loading Screen -->
    <div v-if="!authStore.initialized" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-cute mb-4 animate-bounce-slow">
          <Sparkles class="h-8 w-8 text-accent" />
        </div>
        <p class="text-muted text-sm">Loading...</p>
      </div>
    </div>

    <!-- Login View (no header) -->
    <router-view v-else-if="$route.name === 'login'" />

    <!-- Main App (authenticated) -->
    <template v-else>
      <!-- Header -->
      <header class="bg-white dark:bg-[#1e1e36] border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 sm:py-4 sticky top-0 z-40">
        <div class="flex items-center justify-between max-w-7xl mx-auto">
          <!-- Logo -->
          <button
            @click="router.push({ name: 'dashboard' })"
            class="flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-2xl"
            aria-label="Go to Dashboard"
          >
            <div class="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-accent to-accent-dark shadow-cute" aria-hidden="true">
              <Sparkles class="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div class="text-left">
              <h1 class="text-xl font-bold text-gray-900 dark:text-white">MakerForge</h1>
              <p class="text-xs text-gray-500 dark:text-gray-400 -mt-0.5">Build. Ship. Repeat.</p>
            </div>
          </button>

          <!-- Right Side -->
          <div class="flex items-center gap-3">
            <!-- Settings Button -->
            <button
              @click="router.push({ name: 'settings' })"
              :class="$route.name === 'settings' ? 'border-accent text-accent-dark bg-accent/5' : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300'"
              class="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-white dark:bg-[#252540] border-2 rounded-2xl hover:border-accent hover:text-accent-dark transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <Settings class="h-4 w-4" aria-hidden="true" />
              <span class="hidden sm:inline">Settings</span>
            </button>

            <!-- User Menu -->
            <div class="relative" ref="userMenuRef">
              <button
                @click="showUserMenu = !showUserMenu"
                :aria-expanded="showUserMenu"
                aria-haspopup="menu"
                :aria-label="`User menu for ${authStore.userDisplayName}`"
                class="flex items-center gap-2 px-3 py-2 bg-white dark:bg-[#252540] border-2 border-gray-200 dark:border-gray-600 rounded-2xl hover:border-accent transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <img
                  v-if="authStore.userAvatar"
                  :src="authStore.userAvatar"
                  :alt="authStore.userDisplayName"
                  class="h-7 w-7 rounded-full object-cover"
                />
                <div
                  v-else
                  class="h-7 w-7 rounded-full bg-gradient-to-br from-lavender to-accent flex items-center justify-center"
                >
                  <User class="h-3.5 w-3.5 text-white" />
                </div>
                <span class="text-sm font-semibold text-gray-900 dark:text-white hidden sm:inline max-w-[120px] truncate">
                  {{ authStore.userDisplayName }}
                </span>
                <ChevronDown class="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
              </button>

              <!-- Dropdown -->
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-56 bg-white dark:bg-[#252540] rounded-2xl shadow-cute-hover border border-gray-200 dark:border-gray-700 py-2 z-50"
                role="menu"
                :aria-label="`User menu`"
              >
                <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                  <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ authStore.userDisplayName }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ authStore.userEmail }}</p>
                </div>
                <div class="py-1">
                  <button
                    @click="handleSignOut"
                    role="menuitem"
                    class="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors focus:outline-none focus-visible:bg-red-50 dark:focus-visible:bg-red-900/20"
                  >
                    <LogOut class="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Navigation -->
      <nav class="bg-white dark:bg-[#1e1e36] border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6" aria-label="Main navigation">
        <div class="flex gap-1 max-w-7xl mx-auto overflow-x-auto py-2">
          <router-link
            v-for="route in navigationRoutes"
            :key="route.name"
            :to="{ name: route.name }"
            :aria-current="$route.name === route.name ? 'page' : undefined"
            class="nav-link whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            :class="$route.name === route.name ? 'nav-link-active' : ''"
          >
            <component :is="route.icon" class="h-4 w-4" aria-hidden="true" />
            {{ route.label }}
          </router-link>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="p-4 sm:p-6 max-w-7xl mx-auto" id="main-content">
        <div v-if="!store.loaded" class="flex flex-col items-center justify-center py-24">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white dark:bg-[#252540] shadow-cute mb-4 animate-bounce-slow">
            <Sparkles class="h-7 w-7 text-accent" />
          </div>
          <p class="text-muted text-sm">Loading your workspace…</p>
        </div>
        <router-view v-else />
      </main>
    </template>

    <ToastHost />
    <InstallPrompt />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Sparkles,
  Settings,
  User,
  ChevronDown,
  LogOut,
  BarChart3,
  Lightbulb,
  Target,
  CheckSquare,
  TrendingUp
} from 'lucide-vue-next'
import { useAuthStore } from './stores/auth'
import { useSettingsStore } from './stores/settings'
import { useMakerforgeStore } from './stores/makerforge'
import ToastHost from './components/ToastHost.vue'
import InstallPrompt from './components/InstallPrompt.vue'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()
const store = useMakerforgeStore()

const showUserMenu = ref(false)
const userMenuRef = ref(null)

const navigationRoutes = [
  { name: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { name: 'ideas', label: 'Ideas', icon: Lightbulb },
  { name: 'projects', label: 'Projects', icon: Target },
  { name: 'tasks', label: 'Tasks', icon: CheckSquare },
  { name: 'analytics', label: 'Analytics', icon: TrendingUp }
]

async function handleSignOut() {
  showUserMenu.value = false
  try {
    await authStore.signOut()
    // Clear the signed-in user's data and return to the login screen.
    store.reset()
    router.push({ name: 'login' })
  } catch (error) {
    console.error('Sign out failed:', error)
  }
}

// Close user menu on click outside
function handleClickOutside(event) {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target)) {
    showUserMenu.value = false
  }
}

onMounted(async () => {
  settingsStore.init()
  await authStore.init()
  await store.loadData()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
