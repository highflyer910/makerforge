<template>
  <div class="space-y-8">
    <div>
      <h2 class="text-2xl font-bold text-dark">Analytics</h2>
      <p class="text-sm text-muted mt-1">Your journey, visualized 📊</p>
    </div>
    
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Ideas This Month</h3>
          <div class="w-10 h-10 rounded-2xl bg-lavender-light flex items-center justify-center">
            <Lightbulb class="h-5 w-5 text-lavender" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ ideasThisMonth }}</div>
        <p class="text-xs text-muted mt-1">
          Keep the ideas flowing! 💡
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Completion Rate</h3>
          <div class="w-10 h-10 rounded-2xl bg-mint-light flex items-center justify-center">
            <CheckSquare class="h-5 w-5 text-mint" style="color: #5BBF8E;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ completionRate }}%</div>
        <p class="text-xs text-muted mt-1">
          {{ store.completedTasks.length }} of {{ store.tasks.length }} tasks done ✅
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Revenue Goal Progress</h3>
          <div class="w-10 h-10 rounded-2xl bg-sky-light flex items-center justify-center">
            <DollarSign class="h-5 w-5 text-sky" style="color: #5BA8C4;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ revenueProgress }}%</div>
        <p class="text-xs text-muted mt-1">
          ${{ store.totalRevenue }} of ${{ store.totalRevenueGoal }} 💰
        </p>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-muted">Indie Projects</h3>
          <div class="w-10 h-10 rounded-2xl bg-peach-light flex items-center justify-center">
            <Target class="h-5 w-5 text-peach" style="color: #E8A84C;" />
          </div>
        </div>
        <div class="text-3xl font-bold text-dark">{{ store.indieProjects.length }}</div>
        <p class="text-xs text-muted mt-1">
          Average progress: {{ averageProgress }}% 🚀
        </p>
      </div>
    </div>

    <!-- Charts Placeholder -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card p-6">
        <div class="flex items-center gap-2 mb-4">
          <div class="w-8 h-8 rounded-xl bg-lavender-light flex items-center justify-center">
            <BarChart3 class="h-4 w-4 text-lavender" />
          </div>
          <div>
            <h3 class="text-lg font-bold text-dark">Ideas Over Time</h3>
            <p class="text-sm text-muted">Track your idea generation trends</p>
          </div>
        </div>
        <div class="h-64 flex items-center justify-center bg-cream dark:bg-[#1e1e36] rounded-2xl border border-pink-100/30 dark:border-gray-700">
          <div class="text-center">
            <div class="w-16 h-16 rounded-2xl bg-lavender-light flex items-center justify-center mx-auto mb-3">
              <BarChart3 class="h-8 w-8 text-lavender" />
            </div>
            <p class="text-muted font-medium">Chart visualization coming soon</p>
            <p class="text-sm text-muted mt-1">Ideas generated: {{ store.ideas.length }}</p>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center gap-2 mb-4">
          <div class="w-8 h-8 rounded-xl bg-peach-light flex items-center justify-center">
            <TrendingUp class="h-4 w-4 text-peach" style="color: #E8A84C;" />
          </div>
          <div>
            <h3 class="text-lg font-bold text-dark">Project Status Distribution</h3>
            <p class="text-sm text-muted">Overview of your project pipeline</p>
          </div>
        </div>
        <div class="h-64 flex items-center justify-center bg-cream dark:bg-[#1e1e36] rounded-2xl border border-pink-100/30 dark:border-gray-700">
          <div class="text-center">
            <div class="w-16 h-16 rounded-2xl bg-peach-light flex items-center justify-center mx-auto mb-3">
              <TrendingUp class="h-8 w-8 text-peach" style="color: #E8A84C;" />
            </div>
            <p class="text-muted font-medium">Pie chart coming soon</p>
            <p class="text-sm text-muted mt-1">Total projects: {{ store.projects.length }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Project Progress Overview -->
    <div class="card p-6">
      <div class="flex items-center gap-2 mb-6">
        <div class="w-8 h-8 rounded-xl bg-mint-light flex items-center justify-center">
          <Rocket class="h-4 w-4" style="color: #5BBF8E;" />
        </div>
        <h3 class="text-lg font-bold text-dark">Project Progress Overview</h3>
      </div>
      <div class="space-y-4">
        <div 
          v-for="project in store.indieProjects" 
          :key="project.id"
          class="flex items-center gap-4 p-4 bg-cream dark:bg-[#1e1e36] rounded-2xl"
        >
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-semibold text-dark">{{ project.title }}</h4>
              <span class="text-sm font-bold text-dark">{{ store.getProjectProgress(project.id) }}%</span>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill"
                style="background: linear-gradient(90deg, #A8E6CF, #7FCD9C);"
                :style="{ width: `${store.getProjectProgress(project.id)}%` }"
              ></div>
            </div>
          </div>
          <div class="flex-shrink-0">
            <span 
              class="badge"
              :class="getStatusColor(project.status)"
            >
              {{ project.status }}
            </span>
          </div>
        </div>
        
        <div v-if="store.indieProjects.length === 0" class="text-center py-8">
          <div class="w-16 h-16 rounded-2xl bg-mint-light flex items-center justify-center mx-auto mb-3">
            <Rocket class="h-8 w-8" style="color: #5BBF8E;" />
          </div>
          <p class="text-muted">No indie projects to track yet. Start building! 🚀</p>
        </div>
      </div>
    </div>

    <!-- Task Statistics -->
    <div class="card p-6">
      <div class="flex items-center gap-2 mb-6">
        <div class="w-8 h-8 rounded-xl bg-peach-light flex items-center justify-center">
          <CheckSquare class="h-4 w-4 text-peach" style="color: #E8A84C;" />
        </div>
        <h3 class="text-lg font-bold text-dark">Task Statistics</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="text-center p-6 bg-lavender-light/50 rounded-2xl">
          <div class="text-3xl font-bold text-lavender">{{ store.tasks.length }}</div>
          <div class="text-sm font-medium text-purple-700 mt-1">Total Tasks</div>
        </div>
        <div class="text-center p-6 bg-mint-light/50 rounded-2xl">
          <div class="text-3xl font-bold text-mint" style="color: #5BBF8E;">{{ store.completedTasks.length }}</div>
          <div class="text-sm font-medium text-emerald-700 mt-1">Completed</div>
        </div>
        <div class="text-center p-6 bg-red-50 rounded-2xl">
          <div class="text-3xl font-bold text-danger">{{ store.overdueTasks.length }}</div>
          <div class="text-sm font-medium text-red-700 mt-1">Overdue</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Lightbulb, CheckSquare, DollarSign, Target, BarChart3, TrendingUp, Rocket } from 'lucide-vue-next'
import { useMakerforgeStore } from '../stores/makerforge'

const store = useMakerforgeStore()

const ideasThisMonth = computed(() => {
  const now = new Date()
  return store.ideas.filter(idea => {
    const ideaDate = new Date(idea.createdAt)
    return ideaDate.getMonth() === now.getMonth() && ideaDate.getFullYear() === now.getFullYear()
  }).length
})

const completionRate = computed(() => {
  if (store.tasks.length === 0) return 0
  return Math.round((store.completedTasks.length / store.tasks.length) * 100)
})

const revenueProgress = computed(() => {
  if (store.totalRevenueGoal === 0) return 0
  return Math.round((store.totalRevenue / store.totalRevenueGoal) * 100)
})

const averageProgress = computed(() => {
  if (store.indieProjects.length === 0) return 0
  const totalProgress = store.indieProjects.reduce((sum, project) => {
    return sum + store.getProjectProgress(project.id)
  }, 0)
  return Math.round(totalProgress / store.indieProjects.length)
})

function getStatusColor(status) {
  switch (status) {
    case 'brainstorming': return 'bg-sky-light text-sky-dark'
    case 'validating': return 'bg-lavender-light text-purple-700'
    case 'developing': return 'bg-peach-light text-amber-700'
    case 'launched': return 'bg-mint-light text-emerald-700'
    case 'archived': return 'bg-cream-dark text-muted'
    default: return 'bg-cream-dark text-muted'
  }
}
</script>

<style scoped>
.text-sky-dark { color: #3d8ba8; }
</style>
