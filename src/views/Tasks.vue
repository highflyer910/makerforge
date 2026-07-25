<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-dark">Tasks</h2>
        <p class="text-sm text-muted mt-1">Stay on track, one task at a time ✅</p>
      </div>
      <button 
        @click="showTaskModal = true"
        class="btn btn-primary"
      >
        <Plus class="h-4 w-4" />
        Add Task
      </button>
    </div>

    <!-- Tasks List -->
    <div class="card p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-peach-light flex items-center justify-center">
            <CheckSquare class="h-4 w-4" style="color: #E8A84C;" />
          </div>
          <h3 class="text-lg font-bold text-dark">All Tasks</h3>
        </div>
        <div class="flex items-center gap-2">
          <button disabled class="btn btn-secondary text-xs py-2 opacity-50 cursor-not-allowed" aria-label="Filter tasks (coming soon)">
            <Filter class="h-3.5 w-3.5" aria-hidden="true" />
            Filter
          </button>
          <button disabled class="btn btn-secondary text-xs py-2 opacity-50 cursor-not-allowed" aria-label="Search tasks (coming soon)">
            <Search class="h-3.5 w-3.5" aria-hidden="true" />
            Search
          </button>
        </div>
      </div>

      <div class="space-y-3">
        <div 
          v-for="task in store.tasks" 
          :key="task.id" 
          class="flex items-center gap-4 p-4 rounded-2xl border-2 transition-all"
          :class="[
            task.completed ? 'bg-cream/50 dark:bg-[#1e1e36]/50 border-transparent' : 'bg-white dark:bg-[#1e1e36] border-gray-100 dark:border-gray-700 hover:border-lavender/30',
            isOverdue(task) && !task.completed ? 'border-red-200 bg-red-50/30' : ''
          ]"
        >
          <button
            @click="store.toggleTask(task.id)"
            :aria-checked="task.completed"
            role="checkbox"
            :aria-label="`Mark task ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`"
            class="flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            :class="task.completed 
              ? 'bg-mint border-mint' 
              : 'border-gray-300 hover:border-accent'"
          >
            <Check class="h-3.5 w-3.5 transition-all" :class="task.completed ? 'text-white' : 'text-transparent'" aria-hidden="true" />
          </button>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <h4 
                class="font-semibold text-dark"
                :class="{ 'line-through text-muted': task.completed }"
              >
                {{ task.title }}
              </h4>
              <div 
                class="w-2 h-2 rounded-full flex-shrink-0"
                :class="getPriorityColor(task.priority)"
                aria-hidden="true"
              ></div>
            </div>
            <p class="text-sm text-muted">{{ task.description }}</p>
            <div v-if="getProjectForTask(task)" class="text-xs text-lavender font-medium mt-1">
              <span aria-hidden="true">📁</span> {{ getProjectForTask(task).title }}
            </div>
          </div>

          <div class="text-right flex-shrink-0">
            <div v-if="task.dueDate" 
              class="text-sm font-medium"
              :class="isOverdue(task) && !task.completed ? 'text-danger' : 'text-muted'"
            >
              {{ formatDate(task.dueDate) }}
            </div>
            <span 
              class="badge mt-1"
              :class="getPriorityBadgeColor(task.priority)"
            >
              {{ task.priority }}
            </span>
          </div>

          <button
            @click="deleteTask(task.id)"
            :aria-label="`Delete task ${task.title}`"
            class="flex-shrink-0 p-2 rounded-xl text-muted hover:text-danger hover:bg-red-50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
          >
            <Trash2 class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        
        <div v-if="store.tasks.length === 0" class="text-center py-12">
          <div class="w-16 h-16 rounded-3xl bg-peach-light flex items-center justify-center mx-auto mb-4">
            <CheckSquare class="h-8 w-8 text-peach" style="color: #E8A84C;" />
          </div>
          <h3 class="text-lg font-bold text-dark mb-2">No tasks yet</h3>
          <p class="text-muted">Add your first task to start tracking your progress.</p>
        </div>
      </div>
    </div>

    <!-- Add Task Modal -->
    <div
      v-if="showTaskModal"
      class="fixed inset-0 modal-overlay flex justify-center items-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div class="relative p-8 bg-white dark:bg-[#252540] rounded-3xl shadow-cute-hover max-w-md w-full border border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-10 h-10 rounded-2xl bg-peach-light flex items-center justify-center" aria-hidden="true">
            <CheckSquare class="h-5 w-5 text-peach" style="color: #E8A84C;" aria-hidden="true" />
          </div>
          <h3 id="task-modal-title" class="text-xl font-bold text-dark">Add New Task</h3>
        </div>
        <p class="text-sm text-muted mb-6">Create a task and assign it to a project.</p>
        <form @submit.prevent="addTask">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Title</label>
              <input
                v-model="newTask.title"
                placeholder="Enter task title"
                required
                class="input"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Description</label>
              <textarea
                v-model="newTask.description"
                placeholder="Describe the task"
                rows="3"
                class="input"
              ></textarea>
            </div>
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Project</label>
              <select
                v-model="newTask.projectId"
                class="input cursor-pointer"
              >
                <option value="">Select a project</option>
                <option 
                  v-for="project in store.projects" 
                  :key="project.id" 
                  :value="project.id.toString()"
                >
                  {{ project.title }}
                </option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-dark mb-1">Priority</label>
                <select
                  v-model="newTask.priority"
                  class="input cursor-pointer"
                >
                  <option value="high">🔥 High</option>
                  <option value="medium">✨ Medium</option>
                  <option value="low">💭 Low</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-semibold text-dark mb-1">Due Date</label>
                <input
                  v-model="newTask.dueDate"
                  type="date"
                  class="input"
                />
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                @click="showTaskModal = false"
                class="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary"
              >
                Add Task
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
import { Plus, CheckSquare, Filter, Search, Check, Trash2 } from 'lucide-vue-next'
import { useMakerforgeStore } from '../stores/makerforge'

const store = useMakerforgeStore()

const showTaskModal = ref(false)
const newTask = ref({
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
  projectId: ''
})

function addTask() {
  if (newTask.value.title.trim()) {
    store.addTask(newTask.value)
    newTask.value = {
      title: '',
      description: '',
      dueDate: '',
      priority: 'medium',
      projectId: ''
    }
    showTaskModal.value = false
  }
}

function deleteTask(id) {
  if (confirm('Are you sure you want to delete this task?')) {
    store.deleteTask(id)
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'high': return 'bg-danger'
    case 'medium': return 'bg-warning'
    case 'low': return 'bg-mint'
    default: return 'bg-gray-400'
  }
}

function getPriorityBadgeColor(priority) {
  switch (priority) {
    case 'high': return 'bg-red-100 text-danger'
    case 'medium': return 'bg-peach-light text-amber-700'
    case 'low': return 'bg-mint-light text-emerald-700'
    default: return 'bg-cream-dark text-muted'
  }
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false
  return new Date(task.dueDate) < new Date()
}

function getProjectForTask(task) {
  return store.projects.find(p => p.id.toString() === task.projectId)
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric'
  })
}
</script>
