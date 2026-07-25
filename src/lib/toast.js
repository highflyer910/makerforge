import { ref } from 'vue'

// Tiny global toast queue. Import { notify } anywhere; render with <ToastHost />.

export const toasts = ref([])
let seq = 0

export function notify(message, type = 'info', timeout = 4000) {
  const id = ++seq
  toasts.value.push({ id, message, type })
  if (timeout) setTimeout(() => dismiss(id), timeout)
  return id
}

export function dismiss(id) {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index !== -1) toasts.value.splice(index, 1)
}
