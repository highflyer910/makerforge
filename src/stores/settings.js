import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'makerforge_settings'

const defaultSettings = {
  theme: 'system',
  accentColor: 'pink',
  animations: true,
  compactView: false,
  notifications: {
    email: false,
    taskReminders: true,
    milestoneAlerts: true,
    weeklyDigest: false
  },
  currency: 'USD',
  dateFormat: 'MM/DD/YYYY'
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...defaultSettings, ...parsed }
    }
  } catch (e) {
    console.warn('Failed to load settings:', e)
  }
  return { ...defaultSettings }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch (e) {
    console.warn('Failed to save settings:', e)
  }
}

export const useSettingsStore = defineStore('settings', () => {
  // Settings state
  const theme = ref(defaultSettings.theme)
  const accentColor = ref(defaultSettings.accentColor)
  const animations = ref(defaultSettings.animations)
  const compactView = ref(defaultSettings.compactView)
  const notifications = ref({ ...defaultSettings.notifications })
  const currency = ref(defaultSettings.currency)
  const dateFormat = ref(defaultSettings.dateFormat)

  // Initialize from localStorage
  function init() {
    const saved = loadSettings()
    theme.value = saved.theme
    accentColor.value = saved.accentColor
    animations.value = saved.animations
    compactView.value = saved.compactView
    notifications.value = { ...saved.notifications }
    currency.value = saved.currency
    dateFormat.value = saved.dateFormat
    applyTheme()
  }

  // Apply theme to document
  function applyTheme() {
    const root = document.documentElement
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = theme.value === 'dark' || (theme.value === 'system' && prefersDark)

    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    // Apply accent color
    const accentMap = {
      pink: { accent: '#FF8FA3', accentDark: '#E85D75', accentLight: '#FFB3C1' },
      lavender: { accent: '#C8B6FF', accentDark: '#9B7EF0', accentLight: '#E0D4FF' },
      mint: { accent: '#7FCD9C', accentDark: '#5BBF8E', accentLight: '#A8E6CF' },
      peach: { accent: '#FFD6A5', accentDark: '#E8A84C', accentLight: '#FFE5C7' },
      sky: { accent: '#5BA8C4', accentDark: '#3D8BA8', accentLight: '#A0D8EF' }
    }
    const colors = accentMap[accentColor.value] || accentMap.pink
    root.style.setProperty('--color-accent', colors.accent)
    root.style.setProperty('--color-accent-dark', colors.accentDark)
    root.style.setProperty('--color-accent-light', colors.accentLight)
  }

  // Watch for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (theme.value === 'system') applyTheme()
  })

  // Persist on any change
  watch([theme, accentColor, animations, compactView, notifications, currency, dateFormat], () => {
    const settings = {
      theme: theme.value,
      accentColor: accentColor.value,
      animations: animations.value,
      compactView: compactView.value,
      notifications: { ...notifications.value },
      currency: currency.value,
      dateFormat: dateFormat.value
    }
    saveSettings(settings)
    applyTheme()
  }, { deep: true })

  function setTheme(value) {
    theme.value = value
  }

  function setAccentColor(value) {
    accentColor.value = value
  }

  function toggleAnimations() {
    animations.value = !animations.value
  }

  function toggleCompactView() {
    compactView.value = !compactView.value
  }

  function setNotification(key, value) {
    notifications.value[key] = value
  }

  function setCurrency(value) {
    currency.value = value
  }

  function setDateFormat(value) {
    dateFormat.value = value
  }

  function resetSettings() {
    theme.value = defaultSettings.theme
    accentColor.value = defaultSettings.accentColor
    animations.value = defaultSettings.animations
    compactView.value = defaultSettings.compactView
    notifications.value = { ...defaultSettings.notifications }
    currency.value = defaultSettings.currency
    dateFormat.value = defaultSettings.dateFormat
    applyTheme()
  }

  return {
    theme,
    accentColor,
    animations,
    compactView,
    notifications,
    currency,
    dateFormat,
    init,
    applyTheme,
    setTheme,
    setAccentColor,
    toggleAnimations,
    toggleCompactView,
    setNotification,
    setCurrency,
    setDateFormat,
    resetSettings
  }
})
