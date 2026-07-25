<template>
  <div class="min-h-screen bg-cream dark:bg-[#1a1a2e] flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <!-- Logo & Welcome -->
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white dark:bg-[#252540] shadow-cute mb-6 animate-bounce-slow">
          <Sparkles class="h-10 w-10 text-accent" />
        </div>
        <h1 class="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
          Welcome to MakerForge
        </h1>
        <p class="text-gray-500 dark:text-gray-400 text-base">
          Where ideas become reality ✨
        </p>
      </div>

      <!-- Auth Card -->
      <div class="bg-white dark:bg-[#252540] rounded-3xl shadow-cute p-8 border border-gray-200 dark:border-gray-700">
        <!-- Email confirmation notice -->
        <div v-if="awaitingConfirmation" class="text-center space-y-4">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-mint-light">
            <MailCheck class="h-7 w-7 text-emerald-600" />
          </div>
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">Check your inbox</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            We sent a confirmation link to <span class="font-semibold text-gray-900 dark:text-white">{{ email }}</span>.
            Click it to activate your account, then come back and sign in.
          </p>
          <button
            @click="backToSignIn"
            class="w-full px-6 py-3 bg-cream dark:bg-[#1e1e36] border-2 border-gray-200 dark:border-gray-600 rounded-2xl text-gray-900 dark:text-white font-semibold hover:border-accent transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Back to sign in
          </button>
        </div>

        <div v-else class="space-y-6">
          <!-- Mode tabs -->
          <div class="flex gap-1 p-1 bg-cream dark:bg-[#1e1e36] rounded-2xl">
            <button
              v-for="m in modes"
              :key="m.value"
              @click="switchMode(m.value)"
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              :class="mode === m.value
                ? 'bg-white dark:bg-[#252540] text-gray-900 dark:text-white shadow-cute'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'"
            >
              {{ m.label }}
            </button>
          </div>

          <!-- Email / password form -->
          <form @submit.prevent="handleEmailSubmit" class="space-y-4">
            <div>
              <label for="email" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
              <input
                id="email"
                v-model="email"
                type="email"
                required
                autocomplete="email"
                placeholder="you@example.com"
                class="w-full px-4 py-3 bg-cream dark:bg-[#1e1e36] border-2 border-gray-200 dark:border-gray-600 rounded-2xl text-gray-900 dark:text-white focus:border-accent focus:outline-none transition-all"
              />
            </div>
            <div>
              <label for="password" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <input
                id="password"
                v-model="password"
                type="password"
                required
                minlength="6"
                :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'"
                placeholder="••••••••"
                class="w-full px-4 py-3 bg-cream dark:bg-[#1e1e36] border-2 border-gray-200 dark:border-gray-600 rounded-2xl text-gray-900 dark:text-white focus:border-accent focus:outline-none transition-all"
              />
              <p v-if="mode === 'signup'" class="text-xs text-gray-400 mt-1">At least 6 characters.</p>
            </div>

            <p v-if="error" class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>

            <button
              type="submit"
              :disabled="authStore.loading"
              class="w-full px-6 py-3.5 bg-gradient-to-r from-accent to-accent-dark rounded-2xl text-white font-semibold hover:shadow-cute-hover transition-all disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {{ submitLabel }}
            </button>
          </form>

          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-200 dark:border-gray-700"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-4 bg-white dark:bg-[#252540] text-gray-500 dark:text-gray-400">or</span>
            </div>
          </div>

          <!-- Google Sign In -->
          <button
            @click="handleGoogleSignIn"
            :disabled="authStore.loading"
            class="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-white dark:bg-[#1e1e36] border-2 border-gray-200 dark:border-gray-600 rounded-2xl text-gray-900 dark:text-white font-semibold hover:border-accent hover:shadow-cute-hover transition-all duration-300 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <p class="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>

      <!-- Cute Footer -->
      <div class="mt-8 text-center">
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Made with 💜 for indie makers
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Sparkles, MailCheck } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useMakerforgeStore } from '../stores/makerforge'
import { useRouter } from 'vue-router'
import { notify } from '../lib/toast'

const authStore = useAuthStore()
const store = useMakerforgeStore()
const router = useRouter()

const modes = [
  { value: 'signin', label: 'Sign In' },
  { value: 'signup', label: 'Sign Up' },
]

const mode = ref('signin')
const email = ref('')
const password = ref('')
const error = ref('')
const awaitingConfirmation = ref(false)

const submitLabel = computed(() => {
  if (authStore.loading) return 'Please wait…'
  return mode.value === 'signup' ? 'Create account' : 'Sign in'
})

function switchMode(value) {
  mode.value = value
  error.value = ''
}

function backToSignIn() {
  awaitingConfirmation.value = false
  mode.value = 'signin'
  password.value = ''
}

async function enterApp() {
  await store.loadData()
  router.push({ name: 'dashboard' })
}

async function handleEmailSubmit() {
  error.value = ''
  try {
    if (mode.value === 'signup') {
      const { needsConfirmation } = await authStore.signUpWithEmail(email.value, password.value)
      if (needsConfirmation) {
        awaitingConfirmation.value = true
        return
      }
      notify('Account created — welcome to MakerForge! 🎉', 'success')
      await enterApp()
    } else {
      await authStore.signInWithEmail(email.value, password.value)
      await enterApp()
    }
  } catch (e) {
    error.value = e?.message || 'Something went wrong. Please try again.'
  }
}

async function handleGoogleSignIn() {
  error.value = ''
  try {
    // Redirects to Google, then back to the app origin (session picked up on load).
    await authStore.signInWithGoogle()
  } catch (e) {
    error.value = e?.message || 'Google sign-in failed. Please try again.'
  }
}
</script>
