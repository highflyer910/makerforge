<template>
  <transition name="install">
    <div
      v-if="visible"
      class="fixed inset-x-4 bottom-4 z-[90] mx-auto max-w-md rounded-2xl bg-white dark:bg-[#252540] shadow-cute-hover border border-gray-200 dark:border-gray-700 p-4"
      role="dialog"
      aria-label="Install MakerForge"
    >
      <div class="flex items-start gap-3">
        <img src="/pwa-192x192.png" alt="" class="w-12 h-12 rounded-2xl shrink-0" />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-gray-900 dark:text-white">Install MakerForge</p>

          <!-- iOS: no install API, show the manual steps -->
          <p v-if="isIOS" class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Tap <ShareIcon class="inline h-3.5 w-3.5 -mt-0.5" /> Share, then
            <span class="font-semibold text-gray-900 dark:text-white">Add to Home Screen</span>.
          </p>
          <p v-else class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Add it to your home screen for a full-screen, app-like experience.
          </p>

          <div v-if="!isIOS" class="flex gap-2 mt-3">
            <button
              @click="install"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent-dark text-white text-xs font-semibold hover:shadow-cute-hover transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Install
            </button>
            <button
              @click="dismiss"
              class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Not now
            </button>
          </div>
        </div>

        <button
          @click="dismiss"
          class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded shrink-0"
          aria-label="Dismiss"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Share as ShareIcon, X } from 'lucide-vue-next'

const DISMISS_KEY = 'makerforge_install_dismissed'

const visible = ref(false)
const isIOS = ref(false)
let deferredPrompt = null

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function onBeforeInstallPrompt(e) {
  // Chrome/Android: intercept the mini-infobar and drive install ourselves.
  e.preventDefault()
  deferredPrompt = e
  if (!dismissed()) visible.value = true
}

function onInstalled() {
  visible.value = false
  deferredPrompt = null
}

function dismissed() {
  return localStorage.getItem(DISMISS_KEY) === '1'
}

async function install() {
  if (!deferredPrompt) return
  deferredPrompt.prompt()
  await deferredPrompt.userChoice
  deferredPrompt = null
  visible.value = false
}

function dismiss() {
  visible.value = false
  try {
    localStorage.setItem(DISMISS_KEY, '1')
  } catch { /* ignore */ }
}

onMounted(() => {
  if (isStandalone() || dismissed()) return

  const ua = window.navigator.userAgent
  isIOS.value = /iphone|ipad|ipod/i.test(ua) && !window.MSStream

  if (isIOS.value) {
    // iOS Safari has no beforeinstallprompt — show the manual hint directly.
    visible.value = true
  } else {
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
  }
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
  window.removeEventListener('appinstalled', onInstalled)
})
</script>

<style scoped>
.install-enter-active,
.install-leave-active {
  transition: all 0.3s ease;
}
.install-enter-from,
.install-leave-to {
  opacity: 0;
  transform: translateY(1rem);
}
</style>
