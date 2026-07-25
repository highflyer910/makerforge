<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-dark">Projects</h2>
        <p class="text-sm text-muted mt-1">From idea to launch 🚀</p>
      </div>
      <button 
        @click="showProjectModal = true"
        class="btn btn-primary"
      >
        <Plus class="h-4 w-4" />
        Add Project
      </button>
    </div>

    <!-- Indie Projects Kanban Board -->
    <div v-if="store.indieProjects.length > 0" class="space-y-4">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-mint-light flex items-center justify-center">
          <Rocket class="h-4 w-4" style="color: #5BBF8E;" />
        </div>
        <h3 class="text-xl font-bold text-dark">Indie Projects Pipeline</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div 
          v-for="status in indieProjectStatuses" 
          :key="status" 
          class="card p-4"
        >
          <div class="flex items-center gap-2 mb-4">
            <div class="w-2.5 h-2.5 rounded-full" :class="getStatusDotColor(status)"></div>
            <h4 class="font-bold text-dark text-sm capitalize">{{ status }}</h4>
            <span class="ml-auto text-xs font-semibold text-muted">{{ getProjectsByStatus(status).length }}</span>
          </div>
          <div class="space-y-3">
            <div 
              v-for="project in getProjectsByStatus(status)" 
              :key="project.id" 
              class="bg-cream dark:bg-[#1e1e36] rounded-2xl p-4 cursor-pointer hover:bg-cream-dark transition-colors border border-transparent hover:border-mint/30"
            >
              <h5 class="font-semibold text-dark text-sm mb-1">{{ project.title }}</h5>
              <p class="text-xs text-muted mb-3 line-clamp-2">{{ project.description }}</p>
              <div class="flex items-center justify-between">
                <span class="text-xs text-muted font-medium">
                  {{ store.getProjectProgress(project.id) }}%
                </span>
                <select
                  :value="project.status"
                  @change="updateProjectStatus(project.id, $event.target.value)"
                  class="text-xs bg-white dark:bg-[#1e1e36] border-2 border-gray-100 dark:border-gray-700 rounded-xl px-2 py-1 focus:border-accent focus:outline-none cursor-pointer"
                >
                  <option value="brainstorming">Brainstorming</option>
                  <option value="validating">Validating</option>
                  <option value="developing">Developing</option>
                  <option value="launched">Launched</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Regular Projects Grid -->
    <div v-if="store.regularProjects.length > 0" class="space-y-4">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-sky-light flex items-center justify-center">
          <Folder class="h-4 w-4" style="color: #5BA8C4;" />
        </div>
        <h3 class="text-xl font-bold text-dark">Regular Projects</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="project in store.regularProjects" 
          :key="project.id" 
          class="card p-6"
        >
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-lg font-bold text-dark">{{ project.title }}</h4>
            <span 
              class="badge"
              :class="getStatusColor(project.status)"
            >
              {{ project.status }}
            </span>
          </div>
          <p class="text-sm text-muted mb-5">{{ project.description }}</p>
          <div class="space-y-4">
            <div>
              <div class="flex items-center justify-between text-sm mb-1.5">
                <span class="text-muted font-medium">Progress</span>
                <span class="font-bold text-dark">{{ store.getProjectProgress(project.id) }}%</span>
              </div>
              <div class="progress-bar">
                <div 
                  class="progress-fill"
                  style="background: linear-gradient(90deg, #5BA8C4, #A0D8EF);"
                  :style="{ width: `${store.getProjectProgress(project.id)}%` }"
                ></div>
              </div>
            </div>
            
            <div class="flex gap-2 pt-2">
              <button 
                @click="promoteToIndieProject(project.id)"
                class="btn flex-1 text-xs py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2"
                style="background: linear-gradient(135deg, #A8E6CF, #7FCD9C); color: #1a5c3e;"
              >
                <Rocket class="h-3.5 w-3.5" aria-hidden="true" />
                Make Indie
              </button>
              <button 
                @click="deleteProject(project.id)"
                :aria-label="`Delete project ${project.title}`"
                class="btn bg-red-50 text-red-600 border-2 border-red-100 hover:bg-red-100 text-xs py-2.5 px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
              >
                <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- All Indie Projects Grid -->
    <div v-if="store.indieProjects.length > 0" class="space-y-4">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-peach-light flex items-center justify-center">
          <Star class="h-4 w-4" style="color: #E8A84C;" />
        </div>
        <h3 class="text-xl font-bold text-dark">All Indie Projects</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="project in store.indieProjects" 
          :key="project.id" 
          class="card p-6"
        >
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-lg font-bold text-dark">{{ project.title }}</h4>
            <span 
              class="badge"
              :class="getStatusColor(project.status)"
            >
              {{ project.status }}
            </span>
          </div>
          <p class="text-sm text-muted mb-5">{{ project.description }}</p>
          <div class="space-y-4">
            <div>
              <div class="flex items-center justify-between text-sm mb-1.5">
                <span class="text-muted font-medium">Progress</span>
                <span class="font-bold text-dark">{{ store.getProjectProgress(project.id) }}%</span>
              </div>
              <div class="progress-bar">
                <div 
                  class="progress-fill"
                  style="background: linear-gradient(90deg, #FF8FA3, #FFB3C1);"
                  :style="{ width: `${store.getProjectProgress(project.id)}%` }"
                ></div>
              </div>
            </div>
            
            <!-- Revenue -->
            <div>
              <div class="flex items-center justify-between text-sm mb-1.5">
                <span class="text-muted font-medium">Revenue</span>
                <span class="font-bold text-dark">
                  ${{ project.currentRevenue || 0 }}<span v-if="project.revenueGoal" class="text-muted font-medium"> / ${{ project.revenueGoal }}</span>
                </span>
              </div>
              <div v-if="project.revenueGoal" class="progress-bar">
                <div
                  class="progress-fill"
                  style="background: linear-gradient(90deg, #7FCD9C, #A8E6CF);"
                  :style="{ width: `${revenuePercent(project)}%` }"
                ></div>
              </div>
              <div class="flex items-center gap-2 mt-2">
                <span class="text-xs text-muted font-medium whitespace-nowrap">Update $:</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  :value="project.currentRevenue || 0"
                  @change="updateRevenue(project.id, $event.target.value)"
                  class="input text-xs py-1.5 w-28"
                  :aria-label="`Current revenue for ${project.title}`"
                />
              </div>
            </div>

            <div v-if="project.launchDate" class="flex items-center justify-between text-sm">
              <span class="text-muted font-medium">Launch Date:</span>
              <span class="font-bold text-dark">{{ formatDate(project.launchDate) }}</span>
            </div>
            
            <div class="flex gap-2 pt-2">
              <button
                disabled
                class="btn flex-1 text-xs py-2.5 bg-sky-light text-sky-dark border-2 border-transparent hover:border-sky opacity-50 cursor-not-allowed"
                style="color: #3d8ba8; background: #E8F5FB;"
                aria-label="View tasks (coming soon)"
              >
                <Calendar class="h-3.5 w-3.5" aria-hidden="true" />
                Tasks
              </button>
              <button 
                @click="deleteProject(project.id)"
                :aria-label="`Delete project ${project.title}`"
                class="btn bg-red-50 text-red-600 border-2 border-red-100 hover:bg-red-100 text-xs py-2.5 px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
              >
                <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="store.projects.length === 0" class="card text-center p-12">
      <div class="w-20 h-20 rounded-3xl bg-peach-light flex items-center justify-center mx-auto mb-4">
        <Target class="h-10 w-10 text-peach" style="color: #E8A84C;" />
      </div>
      <h3 class="text-lg font-bold text-dark mb-2">No projects yet</h3>
      <p class="text-muted mb-6">Start your first project and track your progress from idea to income.</p>
      <button 
        @click="showProjectModal = true"
        class="btn btn-primary mx-auto"
      >
        <Plus class="h-4 w-4" />
        Create Your First Project
      </button>
    </div>

    <!-- Add Project Modal -->
    <div
      v-if="showProjectModal"
      class="fixed inset-0 modal-overlay flex justify-center items-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div class="relative p-8 bg-white dark:bg-[#252540] rounded-3xl shadow-cute-hover max-w-md w-full border border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-10 h-10 rounded-2xl bg-peach-light flex items-center justify-center" aria-hidden="true">
            <Target class="h-5 w-5 text-peach" style="color: #E8A84C;" aria-hidden="true" />
          </div>
          <h3 id="project-modal-title" class="text-xl font-bold text-dark">Add New Project</h3>
        </div>
        <p class="text-sm text-muted mb-6">Start tracking a new project from development to launch.</p>
        <form @submit.prevent="addProject">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Title</label>
              <input
                v-model="newProject.title"
                placeholder="Enter project title"
                required
                class="input"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Description</label>
              <textarea
                v-model="newProject.description"
                placeholder="Describe your project"
                rows="3"
                required
                class="input"
              ></textarea>
            </div>
            <div>
              <label class="flex items-center gap-3 p-3 bg-cream dark:bg-[#1e1e36] rounded-2xl cursor-pointer hover:bg-cream-dark transition-colors">
                <input
                  type="checkbox"
                  v-model="newProject.isIndieProject"
                  class="w-5 h-5 rounded-lg accent-accent"
                />
                <div>
                  <span class="text-sm font-semibold text-dark">This is an indie project</span>
                  <p class="text-xs text-muted">Track revenue goals and launch dates</p>
                </div>
              </label>
            </div>
            <div v-if="newProject.isIndieProject" class="space-y-4">
              <div>
                <label class="block text-sm font-semibold text-dark mb-1">Revenue Goal ($)</label>
                <input
                  v-model="newProject.revenueGoal"
                  type="number"
                  placeholder="1000"
                  class="input"
                />
              </div>
              <div>
                <label class="block text-sm font-semibold text-dark mb-1">Launch Date</label>
                <input
                  v-model="newProject.launchDate"
                  type="date"
                  class="input"
                />
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                @click="showProjectModal = false"
                class="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary"
              >
                Add Project
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Plus, Target, Rocket, Trash2, Calendar, Folder, Star } from 'lucide-vue-next'
import { useMakerforgeStore } from '../stores/makerforge'

const store = useMakerforgeStore()

const showProjectModal = ref(false)
const newProject = ref({
  title: '',
  description: '',
  isIndieProject: false,
  revenueGoal: '',
  launchDate: ''
})

const indieProjectStatuses = ['brainstorming', 'validating', 'developing', 'launched', 'archived']

function addProject() {
  if (newProject.value.title.trim()) {
    store.addProject(newProject.value)
    newProject.value = {
      title: '',
      description: '',
      isIndieProject: false,
      revenueGoal: '',
      launchDate: ''
    }
    showProjectModal.value = false
  }
}

function promoteToIndieProject(projectId) {
  store.promoteToIndieProject(projectId)
}

function deleteProject(id) {
  if (confirm('Are you sure you want to delete this project?')) {
    store.deleteProject(id)
  }
}

function updateProjectStatus(projectId, newStatus) {
  store.updateProject(projectId, { status: newStatus })
}

function updateRevenue(projectId, value) {
  const amount = Math.max(0, Number(value) || 0)
  store.updateProject(projectId, { currentRevenue: amount })
}

function revenuePercent(project) {
  const goal = parseInt(project.revenueGoal) || 0
  if (!goal) return 0
  return Math.min(100, Math.round(((project.currentRevenue || 0) / goal) * 100))
}

function getProjectsByStatus(status) {
  return store.indieProjects.filter(project => project.status === status)
}

function getStatusColor(status) {
  switch (status) {
    case 'brainstorming': return 'bg-sky-light text-sky-dark'
    case 'validating': return 'bg-lavender-light text-purple-700'
    case 'developing': return 'bg-peach-light text-amber-700'
    case 'launched': return 'bg-mint-light text-emerald-700'
    case 'archived': return 'bg-cream-dark text-muted'
    case 'active': return 'bg-sky-light text-sky-dark'
    default: return 'bg-cream-dark text-muted'
  }
}

function getStatusDotColor(status) {
  switch (status) {
    case 'brainstorming': return 'bg-sky'
    case 'validating': return 'bg-lavender'
    case 'developing': return 'bg-peach'
    case 'launched': return 'bg-mint'
    case 'archived': return 'bg-gray-300'
    default: return 'bg-gray-300'
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  })
}
</script>

<style scoped>
.text-sky-dark { color: #3d8ba8; }
</style>
