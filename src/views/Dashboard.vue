<template>
  <div class="space-y-8">
    <!-- Welcome Section -->
    <div class="relative overflow-hidden bg-gradient-to-br from-lavender via-accent-light to-peach dark:from-[#2d2b55] dark:via-[#3d2b45] dark:to-[#3d3545] rounded-3xl p-5 sm:p-8 text-dark shadow-cute">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full -translate-y-1/2 translate-x-1/3"></div>
      <div class="absolute bottom-0 left-0 w-32 h-32 bg-white/15 rounded-full translate-y-1/2 -translate-x-1/3"></div>
      <div class="relative">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-2xl">✨</span>
          <h2 class="text-2xl font-bold">
            Welcome back, {{ authStore.userDisplayName }}!
          </h2>
        </div>
        <p class="text-dark/70 text-base max-w-xl">
          Track your journey from idea to income. You have 
          <span class="font-semibold text-dark">{{ store.ideas.length }}</span> ideas, 
          <span class="font-semibold text-dark">{{ store.indieProjects.length }}</span> indie projects, and 
          <span class="font-semibold text-dark">{{ store.pendingTasks.length }}</span> pending tasks.
        </p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Total Ideas</h3>
          <div class="w-10 h-10 rounded-2xl bg-lavender-light flex items-center justify-center">
            <Lightbulb class="h-5 w-5 text-lavender" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ store.ideas.length }}</div>
        <p class="text-xs text-muted mt-1">
          {{ brainstormingProjects }} in brainstorming 💡
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Indie Projects</h3>
          <div class="w-10 h-10 rounded-2xl bg-mint-light flex items-center justify-center">
            <Target class="h-5 w-5 text-mint" style="color: #5BBF8E;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ store.indieProjects.length }}</div>
        <p class="text-xs text-muted mt-1">
          {{ store.projects.length }} total projects 🚀
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Pending Tasks</h3>
          <div class="w-10 h-10 rounded-2xl bg-peach-light flex items-center justify-center">
            <CheckSquare class="h-5 w-5 text-peach" style="color: #E8A84C;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ store.pendingTasks.length }}</div>
        <p class="text-xs text-muted mt-1">
          {{ store.overdueTasks.length }} overdue ⏰
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Revenue Progress</h3>
          <div class="w-10 h-10 rounded-2xl bg-sky-light flex items-center justify-center">
            <DollarSign class="h-5 w-5 text-sky" style="color: #5BA8C4;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">${{ store.totalRevenue }}</div>
        <p class="text-xs text-muted mt-1">
          of ${{ store.totalRevenueGoal }} goal 💰
        </p>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Ideas -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-lg font-bold text-dark">Recent Ideas</h3>
            <p class="text-sm text-muted">Your latest brainstorms</p>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-lavender-light flex items-center justify-center">
            <Lightbulb class="h-5 w-5 text-lavender" />
          </div>
        </div>
        <div class="space-y-3">
          <div 
            v-for="idea in recentIdeas" 
            :key="idea.id" 
            class="flex items-center justify-between p-4 bg-cream dark:bg-[#1e1e36] rounded-2xl border border-transparent hover:border-lavender/30 transition-all"
          >
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-dark truncate">{{ idea.title }}</p>
              <p class="text-sm text-muted truncate">{{ idea.description }}</p>
            </div>
            <span 
              class="badge ml-3"
              :class="getPotentialColor(idea.potential)"
            >
              {{ idea.potential }}
            </span>
          </div>
          <div v-if="store.ideas.length === 0" class="text-center py-8">
            <div class="w-16 h-16 rounded-2xl bg-lavender-light flex items-center justify-center mx-auto mb-3">
              <Lightbulb class="h-8 w-8 text-lavender" />
            </div>
            <p class="text-muted">No ideas yet. Start brainstorming! 🧠</p>
          </div>
        </div>
      </div>

      <!-- Active Indie Projects -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-lg font-bold text-dark">Active Indie Projects</h3>
            <p class="text-sm text-muted">Projects in development</p>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-mint-light flex items-center justify-center">
            <Rocket class="h-5 w-5 text-mint" style="color: #5BBF8E;" />
          </div>
        </div>
        <div class="space-y-4">
          <div 
            v-for="project in activeIndieProjects" 
            :key="project.id" 
            class="p-4 bg-cream dark:bg-[#1e1e36] rounded-2xl border border-transparent hover:border-mint/30 transition-all"
          >
            <div class="flex items-center justify-between mb-2">
              <p class="font-semibold text-dark">{{ project.title }}</p>
              <span class="text-sm font-bold text-dark">{{ store.getProjectProgress(project.id) }}%</span>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill bg-gradient-to-r from-mint to-mint-light"
                style="background: linear-gradient(90deg, #7FCD9C, #A8E6CF);"
                :style="{ width: `${store.getProjectProgress(project.id)}%` }"
              ></div>
            </div>
          </div>
          <div v-if="activeIndieProjects.length === 0" class="text-center py-8">
            <div class="w-16 h-16 rounded-2xl bg-mint-light flex items-center justify-center mx-auto mb-3">
              <Rocket class="h-8 w-8 text-mint" style="color: #5BBF8E;" />
            </div>
            <p class="text-muted">No active indie projects. Start building! 🚀</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Lightbulb, Target, CheckSquare, DollarSign, Rocket } from 'lucide-vue-next'
import { useMakerforgeStore } from '../stores/makerforge'
import { useAuthStore } from '../stores/auth'

const store = useMakerforgeStore()
const authStore = useAuthStore()

const recentIdeas = computed(() => store.ideas.slice(-3))

const activeIndieProjects = computed(() => 
  store.indieProjects.filter(p => p.status === 'active' || p.status === 'developing').slice(0, 3)
)

// Ideas have no lifecycle status — the "brainstorming" count comes from indie
// projects sitting in the brainstorming stage of the pipeline.
const brainstormingProjects = computed(() =>
  store.indieProjects.filter(project => project.status === 'brainstorming').length
)

function getPotentialColor(potential) {
  switch (potential) {
    case 'high': return 'bg-mint-light text-emerald-700'
    case 'medium': return 'bg-peach-light text-amber-700'
    case 'low': return 'bg-red-100 text-red-700'
    default: return 'bg-cream-dark text-muted'
  }
}
</script>
