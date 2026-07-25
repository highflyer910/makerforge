<template>
  <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
    <transition-group name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        role="status"
        class="flex items-start gap-3 p-4 rounded-2xl shadow-cute-hover border bg-white dark:bg-[#252540]"
        :class="borderClass(toast.type)"
      >
        <component :is="iconFor(toast.type)" class="h-5 w-5 mt-0.5 shrink-0" :class="iconClass(toast.type)" aria-hidden="true" />
        <p class="text-sm text-gray-900 dark:text-white flex-1">{{ toast.message }}</p>
        <button
          @click="dismiss(toast.id)"
          class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          aria-label="Dismiss notification"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next'
import { toasts, dismiss } from '../lib/toast'

function iconFor(type) {
  if (type === 'success') return CheckCircle2
  if (type === 'error') return AlertCircle
  return Info
}

function iconClass(type) {
  if (type === 'success') return 'text-emerald-500'
  if (type === 'error') return 'text-red-500'
  return 'text-accent'
}

function borderClass(type) {
  if (type === 'success') return 'border-emerald-200 dark:border-emerald-800'
  if (type === 'error') return 'border-red-200 dark:border-red-800'
  return 'border-gray-200 dark:border-gray-700'
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(1rem);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(1rem);
}
</style>
