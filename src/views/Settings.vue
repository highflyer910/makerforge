<template>
  <div class="space-y-8 max-w-4xl mx-auto">
    <!-- Header with back button -->
    <div class="flex items-center gap-4">
      <button
        @click="router.push({ name: 'dashboard' })"
        class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white dark:bg-card border-2 border-gray-100 dark:border-gray-700 text-muted hover:text-accent-dark hover:border-accent transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        aria-label="Go back to Dashboard"
      >
        <ArrowLeft class="h-5 w-5" aria-hidden="true" />
      </button>
      <div>
        <h2 class="text-2xl font-bold text-dark">Settings</h2>
        <p class="text-sm text-muted mt-1">Customize your MakerForge experience ⚙️</p>
      </div>
    </div>

    <!-- Settings Tabs -->
    <div
      class="flex gap-2 overflow-x-auto pb-2"
      role="tablist"
      aria-label="Settings categories"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :id="`tab-${tab.id}`"
        role="tab"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
        :tabindex="activeTab === tab.id ? 0 : -1"
        @click="activeTab = tab.id"
        @keydown="handleTabKeydown($event, tab.id)"
        class="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        :class="activeTab === tab.id
          ? 'bg-gradient-to-r from-accent to-accent-dark text-white shadow-cute'
          : 'bg-white dark:bg-card text-muted hover:text-dark border border-gray-100 dark:border-gray-700'"
      >
        <component :is="tab.icon" class="h-4 w-4" aria-hidden="true" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Profile Tab -->
    <div
      v-if="activeTab === 'profile'"
      :id="`panel-profile`"
      role="tabpanel"
      aria-labelledby="tab-profile"
      class="space-y-6"
    >
      <div class="card p-6">
        <h3 class="section-title mb-1">Profile</h3>
        <p class="section-desc mb-6">Manage your account and sign-in preferences</p>

        <div class="flex items-center gap-4 mb-6">
          <!-- Avatar with upload overlay -->
          <button
            type="button"
            @click="triggerAvatarUpload"
            class="relative w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-lavender to-accent flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 group"
            aria-label="Upload profile photo"
          >
            <img
              v-if="authStore.userAvatar"
              :src="authStore.userAvatar"
              :alt="`Profile picture of ${authStore.userDisplayName}`"
              class="w-full h-full object-cover"
            />
            <User v-else class="h-8 w-8 text-white" aria-hidden="true" />
            <div class="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera class="h-5 w-5 text-white" aria-hidden="true" />
            </div>
          </button>
          <input
            ref="avatarInput"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleAvatarUpload"
            aria-hidden="true"
          />

          <div class="flex-1 min-w-0">
            <!-- Name display / edit -->
            <div v-if="!isEditingName" class="flex items-center gap-2">
              <p class="font-bold text-dark text-lg">{{ authStore.userDisplayName }}</p>
              <button
                type="button"
                @click="startEditName"
                class="text-xs text-muted hover:text-accent-dark underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded px-1"
                aria-label="Edit display name"
              >
                Edit
              </button>
            </div>
            <div v-else class="flex items-center gap-2">
              <input
                v-model="editingName"
                @keydown.enter.prevent="saveName"
                @keydown.esc="cancelEditName"
                type="text"
                class="input text-sm py-2"
                placeholder="Your name"
                autofocus
              />
              <button
                type="button"
                @click="saveName"
                class="btn btn-primary text-xs py-2 px-3"
              >
                Save
              </button>
              <button
                type="button"
                @click="cancelEditName"
                class="btn btn-secondary text-xs py-2 px-3"
              >
                Cancel
              </button>
            </div>

            <p class="text-sm text-muted">{{ authStore.userEmail }}</p>
            <span class="badge mt-1 bg-mint-light text-emerald-700">
              Connected
            </span>
          </div>
        </div>

        <div class="space-y-3">
          <button
            v-if="authStore.userAvatar || profileStore.avatarUrl"
            @click="removeAvatar"
            class="btn btn-secondary text-xs"
          >
            <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
            Remove Photo
          </button>

          <div class="flex gap-3">
            <button
              @click="handleSignOut"
              class="btn btn-secondary"
            >
              <LogOut class="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Appearance Tab -->
    <div
      v-if="activeTab === 'appearance'"
      :id="`panel-appearance`"
      role="tabpanel"
      aria-labelledby="tab-appearance"
      class="space-y-6"
    >
      <!-- Theme Mode -->
      <div class="card p-6">
        <h3 class="section-title mb-1">Theme Mode</h3>
        <p class="section-desc mb-6">Choose your preferred color scheme</p>
        <div
          class="grid grid-cols-1 sm:grid-cols-3 gap-4"
          role="radiogroup"
          aria-label="Theme mode"
        >
          <label class="radio-card cursor-pointer">
            <input
              type="radio"
              name="theme"
              value="light"
              :checked="settingsStore.theme === 'light'"
              @change="settingsStore.setTheme('light')"
              class="sr-only"
              aria-label="Light theme"
            />
            <div class="radio-card-body flex-col items-center py-4">
              <div class="w-12 h-12 rounded-2xl bg-cream border-2 border-gray-200 flex items-center justify-center mb-2" aria-hidden="true">
                <Sun class="h-6 w-6 text-warning" />
              </div>
              <span class="font-semibold text-sm">Light</span>
            </div>
          </label>
          <label class="radio-card cursor-pointer">
            <input
              type="radio"
              name="theme"
              value="dark"
              :checked="settingsStore.theme === 'dark'"
              @change="settingsStore.setTheme('dark')"
              class="sr-only"
              aria-label="Dark theme"
            />
            <div class="radio-card-body flex-col items-center py-4">
              <div class="w-12 h-12 rounded-2xl bg-[#252540] border-2 border-gray-600 flex items-center justify-center mb-2" aria-hidden="true">
                <Moon class="h-6 w-6 text-lavender" />
              </div>
              <span class="font-semibold text-sm">Dark</span>
            </div>
          </label>
          <label class="radio-card cursor-pointer">
            <input
              type="radio"
              name="theme"
              value="system"
              :checked="settingsStore.theme === 'system'"
              @change="settingsStore.setTheme('system')"
              class="sr-only"
              aria-label="System theme"
            />
            <div class="radio-card-body flex-col items-center py-4">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-cream to-[#252540] border-2 border-gray-200 flex items-center justify-center mb-2" aria-hidden="true">
                <Monitor class="h-6 w-6 text-muted" />
              </div>
              <span class="font-semibold text-sm">System</span>
            </div>
          </label>
        </div>
      </div>

      <!-- Accent Color -->
      <div class="card p-6">
        <h3 class="section-title mb-1">Accent Color</h3>
        <p class="section-desc mb-6">Pick the color that sparks joy for you</p>
        <div
          class="flex flex-wrap gap-4"
          role="radiogroup"
          aria-label="Accent color"
        >
          <button
            v-for="color in accentColors"
            :key="color.id"
            type="button"
            role="radio"
            :aria-checked="settingsStore.accentColor === color.id"
            :aria-label="`Select ${color.name} accent color`"
            @click="settingsStore.setAccentColor(color.id)"
            @keydown.space.prevent="settingsStore.setAccentColor(color.id)"
            class="relative w-14 h-14 rounded-2xl transition-all duration-200 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
            :style="{ backgroundColor: color.hex }"
            :class="settingsStore.accentColor === color.id
              ? 'ring-4 ring-offset-2 ring-gray-300 dark:ring-offset-[#1a1a2e] scale-110'
              : 'hover:scale-105'"
          >
            <Check
              v-if="settingsStore.accentColor === color.id"
              class="h-6 w-6 text-white drop-shadow-md"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <!-- Display Options -->
      <div class="card p-6">
        <h3 class="section-title mb-1">Display Options</h3>
        <p class="section-desc mb-6">Fine-tune your interface</p>
        <div class="space-y-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-animations-label">Animations</p>
              <p class="text-sm text-muted" id="toggle-animations-desc">Play cute bounce and sparkle animations</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.animations"
              aria-labelledby="toggle-animations-label"
              aria-describedby="toggle-animations-desc"
              @click="settingsStore.toggleAnimations()"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.animations ? 'bg-accent' : ''">
                <span class="sr-only">Toggle animations</span>
              </span>
            </button>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-compact-label">Compact View</p>
              <p class="text-sm text-muted" id="toggle-compact-desc">Smaller cards and tighter spacing</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.compactView"
              aria-labelledby="toggle-compact-label"
              aria-describedby="toggle-compact-desc"
              @click="settingsStore.toggleCompactView()"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.compactView ? 'bg-accent' : ''">
                <span class="sr-only">Toggle compact view</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Notifications Tab -->
    <div
      v-if="activeTab === 'notifications'"
      :id="`panel-notifications`"
      role="tabpanel"
      aria-labelledby="tab-notifications"
      class="space-y-6"
    >
      <div class="card p-6">
        <h3 class="section-title mb-1">Notifications</h3>
        <p class="section-desc mb-6">Choose what you want to be notified about</p>
        <div class="space-y-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-email-label">Email Notifications</p>
              <p class="text-sm text-muted" id="toggle-email-desc">Receive updates via email</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.notifications.email"
              aria-labelledby="toggle-email-label"
              aria-describedby="toggle-email-desc"
              @click="settingsStore.setNotification('email', !settingsStore.notifications.email)"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.notifications.email ? 'bg-accent' : ''">
                <span class="sr-only">Toggle email notifications</span>
              </span>
            </button>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-reminders-label">Task Reminders</p>
              <p class="text-sm text-muted" id="toggle-reminders-desc">Get reminded about upcoming due dates</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.notifications.taskReminders"
              aria-labelledby="toggle-reminders-label"
              aria-describedby="toggle-reminders-desc"
              @click="settingsStore.setNotification('taskReminders', !settingsStore.notifications.taskReminders)"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.notifications.taskReminders ? 'bg-accent' : ''">
                <span class="sr-only">Toggle task reminders</span>
              </span>
            </button>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-milestones-label">Milestone Alerts</p>
              <p class="text-sm text-muted" id="toggle-milestones-desc">Celebrate when projects hit key milestones</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.notifications.milestoneAlerts"
              aria-labelledby="toggle-milestones-label"
              aria-describedby="toggle-milestones-desc"
              @click="settingsStore.setNotification('milestoneAlerts', !settingsStore.notifications.milestoneAlerts)"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.notifications.milestoneAlerts ? 'bg-accent' : ''">
                <span class="sr-only">Toggle milestone alerts</span>
              </span>
            </button>
          </div>
          <div class="flex items-center justify-between">
            <div>
              <p class="font-semibold text-dark" id="toggle-digest-label">Weekly Digest</p>
              <p class="text-sm text-muted" id="toggle-digest-desc">A summary of your week every Sunday</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="settingsStore.notifications.weeklyDigest"
              aria-labelledby="toggle-digest-label"
              aria-describedby="toggle-digest-desc"
              @click="settingsStore.setNotification('weeklyDigest', !settingsStore.notifications.weeklyDigest)"
              class="toggle-switch cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-full"
            >
              <span class="slider" :class="settingsStore.notifications.weeklyDigest ? 'bg-accent' : ''">
                <span class="sr-only">Toggle weekly digest</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Tab -->
    <div
      v-if="activeTab === 'data'"
      :id="`panel-data`"
      role="tabpanel"
      aria-labelledby="tab-data"
      class="space-y-6"
    >
      <!-- Export -->
      <div class="card p-6">
        <h3 class="section-title mb-1">Export Data</h3>
        <p class="section-desc mb-6">Download a backup of your ideas, projects, and tasks</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button @click="exportData" class="btn btn-secondary justify-start">
            <Download class="h-4 w-4 text-accent" aria-hidden="true" />
            Export as JSON
          </button>
          <button @click="exportCSV" class="btn btn-secondary justify-start">
            <FileSpreadsheet class="h-4 w-4 text-mint" style="color: #5BBF8E;" aria-hidden="true" />
            Export as CSV
          </button>
        </div>
      </div>

      <!-- Import -->
      <div class="card p-6">
        <h3 class="section-title mb-1">Import Data</h3>
        <p class="section-desc mb-6">Restore your data from a previous export</p>
        <div
          role="button"
          tabindex="0"
          class="border-2 border-dashed border-accent/30 rounded-2xl p-8 text-center cursor-pointer hover:border-accent hover:bg-accent/5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          @click="triggerImport"
          @keydown.enter.prevent="triggerImport"
          @keydown.space.prevent="triggerImport"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
          :class="isDragging ? 'border-accent bg-accent/5' : ''"
          aria-label="Import data. Click or drop a JSON file here."
        >
          <Upload class="h-8 w-8 text-accent mx-auto mb-3" aria-hidden="true" />
          <p class="font-semibold text-dark">Click or drop a JSON file here</p>
          <p class="text-sm text-muted mt-1">Supports MakerForge export files</p>
          <input
            ref="importInput"
            type="file"
            accept=".json"
            class="hidden"
            @change="handleImport"
            aria-hidden="true"
            tabindex="-1"
          />
        </div>
      </div>

      <!-- Reset -->
      <div class="card p-6 border-danger/20">
        <h3 class="section-title mb-1 text-danger">Danger Zone</h3>
        <p class="section-desc mb-6" id="danger-zone-desc">These actions cannot be undone</p>
        <div class="space-y-3">
          <button
            @click="confirmResetSettings"
            class="btn btn-secondary text-danger border-danger/20 hover:bg-danger/5"
            aria-describedby="danger-zone-desc"
          >
            <RotateCcw class="h-4 w-4" aria-hidden="true" />
            Reset Settings to Default
          </button>
          <button
            @click="confirmClearAllData"
            class="btn bg-red-50 text-danger border-2 border-red-100 hover:bg-red-100 w-full sm:w-auto"
            aria-describedby="danger-zone-desc"
          >
            <Trash2 class="h-4 w-4" aria-hidden="true" />
            Clear All Data
          </button>
        </div>
      </div>
    </div>

    <!-- About Tab -->
    <div
      v-if="activeTab === 'about'"
      :id="`panel-about`"
      role="tabpanel"
      aria-labelledby="tab-about"
      class="space-y-6"
    >
      <div class="card p-6 text-center">
        <div
          class="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent to-accent-dark shadow-cute mx-auto mb-4 flex items-center justify-center"
          aria-hidden="true"
        >
          <Sparkles class="h-10 w-10 text-white" aria-hidden="true" />
        </div>
        <h3 class="text-2xl font-bold text-dark mb-1">MakerForge</h3>
        <p class="text-sm text-muted mb-2">Version 1.0.0</p>
        <p class="text-muted max-w-md mx-auto">
          A cute project tracker built for indie makers. Turn your ideas into reality, one task at a time.
        </p>
      </div>

      <div class="card p-6">
        <h3 class="section-title mb-4">Credits</h3>
        <div class="space-y-3" role="list">
          <div class="flex items-center justify-between p-3 bg-cream dark:bg-[#1e1e36] rounded-xl" role="listitem">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-sky-light flex items-center justify-center" aria-hidden="true">
                <Code class="h-5 w-5 text-sky" style="color: #5BA8C4;" />
              </div>
              <div>
                <p class="font-semibold text-dark text-sm">Vue 3</p>
                <p class="text-xs text-muted">Frontend Framework</p>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between p-3 bg-cream dark:bg-[#1e1e36] rounded-xl" role="listitem">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-peach-light flex items-center justify-center" aria-hidden="true">
                <Palette class="h-5 w-5 text-peach" style="color: #E8A84C;" />
              </div>
              <div>
                <p class="font-semibold text-dark text-sm">Tailwind CSS</p>
                <p class="text-xs text-muted">Styling</p>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between p-3 bg-cream dark:bg-[#1e1e36] rounded-xl" role="listitem">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-lavender-light flex items-center justify-center" aria-hidden="true">
                <Database class="h-5 w-5 text-lavender" />
              </div>
              <div>
                <p class="font-semibold text-dark text-sm">Supabase</p>
                <p class="text-xs text-muted">Auth & Database</p>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between p-3 bg-cream dark:bg-[#1e1e36] rounded-xl" role="listitem">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-mint-light flex items-center justify-center" aria-hidden="true">
                <Sparkles class="h-5 w-5 text-mint" style="color: #5BBF8E;" />
              </div>
              <div>
                <p class="font-semibold text-dark text-sm">Lucide Icons</p>
                <p class="text-xs text-muted">Beautiful Icons</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <h3 class="section-title mb-4">Feedback</h3>
        <p class="text-muted mb-4">Found a bug or have a feature idea? Let us know!</p>
        <a
          href="mailto:hello@makerforge.app"
          class="btn btn-primary inline-flex"
        >
          <Mail class="h-4 w-4" aria-hidden="true" />
          Send Feedback
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  User, LogOut, Sun, Moon, Monitor, Check, Camera,
  Download, Upload, FileSpreadsheet, Trash2, RotateCcw,
  Sparkles, Code, Palette, Database, Mail,
  Bell, Eye, HardDrive, Info, ArrowLeft
} from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'
import { useProfileStore } from '../stores/profile'
import { useMakerforgeStore } from '../stores/makerforge'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()
const profileStore = useProfileStore()
const store = useMakerforgeStore()

const activeTab = ref('profile')
const importInput = ref(null)
const isDragging = ref(false)
const avatarInput = ref(null)
const editingName = ref('')
const isEditingName = ref(false)

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Eye },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Data', icon: HardDrive },
  { id: 'about', label: 'About', icon: Info }
]

const accentColors = [
  { id: 'pink', hex: '#FF8FA3', name: 'Coral Pink' },
  { id: 'lavender', hex: '#C8B6FF', name: 'Lavender' },
  { id: 'mint', hex: '#7FCD9C', name: 'Mint' },
  { id: 'peach', hex: '#FFD6A5', name: 'Peach' },
  { id: 'sky', hex: '#5BA8C4', name: 'Sky' }
]

function handleTabKeydown(event, tabId) {
  const tabIds = tabs.map(t => t.id)
  const currentIndex = tabIds.indexOf(tabId)

  if (event.key === 'ArrowRight') {
    const nextIndex = (currentIndex + 1) % tabIds.length
    activeTab.value = tabIds[nextIndex]
    // Focus the new active tab after DOM update
    setTimeout(() => {
      document.getElementById(`tab-${tabIds[nextIndex]}`)?.focus()
    }, 0)
    event.preventDefault()
  } else if (event.key === 'ArrowLeft') {
    const prevIndex = (currentIndex - 1 + tabIds.length) % tabIds.length
    activeTab.value = tabIds[prevIndex]
    setTimeout(() => {
      document.getElementById(`tab-${tabIds[prevIndex]}`)?.focus()
    }, 0)
    event.preventDefault()
  } else if (event.key === 'Home') {
    activeTab.value = tabIds[0]
    setTimeout(() => {
      document.getElementById(`tab-${tabIds[0]}`)?.focus()
    }, 0)
    event.preventDefault()
  } else if (event.key === 'End') {
    activeTab.value = tabIds[tabIds.length - 1]
    setTimeout(() => {
      document.getElementById(`tab-${tabIds[tabIds.length - 1]}`)?.focus()
    }, 0)
    event.preventDefault()
  }
}

async function handleSignOut() {
  try {
    await authStore.signOut()
    store.reset()
    router.push({ name: 'login' })
  } catch (error) {
    console.error('Sign out failed:', error)
  }
}

function exportData() {
  const data = {
    ideas: store.ideas,
    projects: store.projects,
    tasks: store.tasks,
    exportedAt: new Date().toISOString()
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `makerforge-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function exportCSV() {
  const headers = 'Type,Title,Description,Status,CreatedAt\n'
  const rows = [
    ...store.ideas.map(i => `Idea,"${i.title}","${i.description || ''}",${i.potential},${i.createdAt}`),
    ...store.projects.map(p => `Project,"${p.title}","${p.description || ''}",${p.status},${p.createdAt}`),
    ...store.tasks.map(t => `Task,"${t.title}","${t.description || ''}",${t.completed ? 'Done' : 'Pending'},${t.createdAt}`)
  ].join('\n')
  const blob = new Blob([headers + rows], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `makerforge-data-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function triggerImport() {
  importInput.value?.click()
}

function handleDrop(event) {
  isDragging.value = false
  const file = event.dataTransfer.files[0]
  if (file && file.type === 'application/json') {
    processImport(file)
  }
}

function handleImport(event) {
  const file = event.target.files[0]
  if (file) {
    processImport(file)
  }
  event.target.value = ''
}

function processImport(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      if (!data.ideas && !data.projects && !data.tasks) {
        throw new Error('No MakerForge data found in file')
      }
      store.replaceAll(data)
      alert('Data imported successfully! 🎉')
    } catch {
      alert('Failed to import file. Please make sure it\'s a valid MakerForge export.')
    }
  }
  reader.readAsText(file)
}

function confirmResetSettings() {
  if (confirm('Are you sure you want to reset all settings to default?')) {
    settingsStore.resetSettings()
    alert('Settings reset to default! 🔄')
  }
}

function confirmClearAllData() {
  if (confirm('⚠️ This will permanently delete ALL your ideas, projects, and tasks. Are you sure?')) {
    store.clearAll()
    alert('All data cleared. Starting fresh! 🌱')
  }
}

/* Profile editing */
function startEditName() {
  editingName.value = profileStore.displayName || authStore.userDisplayName
  isEditingName.value = true
}

function saveName() {
  const name = editingName.value.trim()
  if (name) {
    profileStore.setDisplayName(name)
  }
  isEditingName.value = false
}

function cancelEditName() {
  isEditingName.value = false
  editingName.value = ''
}

function triggerAvatarUpload() {
  avatarInput.value?.click()
}

function handleAvatarUpload(event) {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file.')
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    alert('Image must be under 2MB.')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    profileStore.setAvatarUrl(e.target.result)
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

function removeAvatar() {
  profileStore.setAvatarUrl('')
}
</script>
