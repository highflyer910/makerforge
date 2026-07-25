import { defineStore } from 'pinia'
import { ref } from 'vue'

const PROFILE_KEY = 'makerforge_profile'

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return { displayName: '', avatarUrl: '' }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch { /* ignore */ }
}

export const useProfileStore = defineStore('profile', () => {
  const displayName = ref('')
  const avatarUrl = ref('')

  function init() {
    const saved = loadProfile()
    displayName.value = saved.displayName || ''
    avatarUrl.value = saved.avatarUrl || ''
  }

  function setDisplayName(name) {
    displayName.value = name
    saveProfile({ displayName: name, avatarUrl: avatarUrl.value })
  }

  function setAvatarUrl(url) {
    avatarUrl.value = url
    saveProfile({ displayName: displayName.value, avatarUrl: url })
  }

  function clearProfile() {
    displayName.value = ''
    avatarUrl.value = ''
    localStorage.removeItem(PROFILE_KEY)
  }

  return {
    displayName,
    avatarUrl,
    init,
    setDisplayName,
    setAvatarUrl,
    clearProfile
  }
})
