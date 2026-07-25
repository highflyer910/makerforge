<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-dark">Ideas</h2>
        <p class="text-sm text-muted mt-1">Capture your sparks of inspiration 💡</p>
      </div>
      <button 
        @click="showIdeaModal = true"
        class="btn btn-primary"
      >
        <Plus class="h-4 w-4" />
        Add Idea
      </button>
    </div>

    <!-- Ideas List -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div 
        v-for="idea in store.ideas" 
        :key="idea.id" 
        class="card p-6 group"
      >
        <div class="flex items-start justify-between mb-3">
          <h3 class="text-lg font-bold text-dark">{{ idea.title }}</h3>
          <span 
            class="badge"
            :class="getPotentialColor(idea.potential)"
          >
            {{ idea.potential }}
          </span>
        </div>
        <p class="text-sm text-muted mb-5 leading-relaxed">{{ idea.description }}</p>
        
        <div class="flex items-center justify-between">
          <span class="text-xs text-muted">
            {{ formatDate(idea.createdAt) }}
          </span>
          <div class="flex gap-2">
            <button 
              @click="promoteToProject(idea)"
              class="btn bg-mint text-emerald-800 text-xs py-2 px-3 hover:shadow-cute-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2"
              style="background: #A8E6CF; color: #1a5c3e;"
            >
              <Rocket class="h-3 w-3" aria-hidden="true" />
              Promote
            </button>
            <button 
              @click="deleteIdea(idea.id)"
              :aria-label="`Delete idea ${idea.title}`"
              class="btn bg-red-50 text-red-600 text-xs py-2 px-3 hover:bg-red-100 border-2 border-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
            >
              <Trash2 class="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="store.ideas.length === 0" class="card text-center p-12">
      <div class="w-20 h-20 rounded-3xl bg-lavender-light flex items-center justify-center mx-auto mb-4">
        <Lightbulb class="h-10 w-10 text-lavender" />
      </div>
      <h3 class="text-lg font-bold text-dark mb-2">No ideas yet</h3>
      <p class="text-muted mb-6">Start capturing your project ideas and turn them into reality.</p>
      <button 
        @click="showIdeaModal = true"
        class="btn btn-primary mx-auto"
      >
        <Plus class="h-4 w-4" />
        Add Your First Idea
      </button>
    </div>

    <!-- Add Idea Modal -->
    <div
      v-if="showIdeaModal"
      class="fixed inset-0 modal-overlay flex justify-center items-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
    >
      <div class="relative p-8 bg-white dark:bg-[#252540] rounded-3xl shadow-cute-hover max-w-md w-full border border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-10 h-10 rounded-2xl bg-lavender-light flex items-center justify-center" aria-hidden="true">
            <Lightbulb class="h-5 w-5 text-lavender" aria-hidden="true" />
          </div>
          <h3 id="idea-modal-title" class="text-xl font-bold text-dark">Add New Idea</h3>
        </div>
        <p class="text-sm text-muted mb-6">Capture your next big idea and track its potential.</p>
        <form @submit.prevent="addIdea">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Title</label>
              <input
                v-model="newIdea.title"
                placeholder="What's your idea?"
                required
                class="input"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Description</label>
              <textarea
                v-model="newIdea.description"
                placeholder="Describe your idea..."
                rows="3"
                required
                class="input"
              ></textarea>
            </div>
            <div>
              <label class="block text-sm font-semibold text-dark mb-1">Potential</label>
              <div class="flex gap-2">
                <button
                  v-for="level in ['low', 'medium', 'high']"
                  :key="level"
                  type="button"
                  @click="newIdea.potential = level"
                  class="flex-1 py-2.5 rounded-2xl text-sm font-semibold border-2 transition-all capitalize"
                  :class="newIdea.potential === level 
                    ? getPotentialActiveStyle(level) 
                    : 'border-gray-100 text-muted hover:border-gray-200'"
                >
                  {{ level === 'high' ? '🔥' : level === 'medium' ? '✨' : '💭' }} {{ level }}
                </button>
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                @click="showIdeaModal = false"
                class="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary"
              >
                Add Idea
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
import { useRouter } from 'vue-router'
import { Plus, Lightbulb, Rocket, Trash2 } from 'lucide-vue-next'
import { useMakerforgeStore } from '../stores/makerforge'

const store = useMakerforgeStore()
const router = useRouter()

const showIdeaModal = ref(false)
const newIdea = ref({
  title: '',
  description: '',
  potential: 'medium'
})

function addIdea() {
  if (newIdea.value.title.trim()) {
    store.addIdea(newIdea.value)
    newIdea.value = {
      title: '',
      description: '',
      potential: 'medium'
    }
    showIdeaModal.value = false
  }
}

function promoteToProject(idea) {
  const project = {
    title: idea.title,
    description: idea.description,
    isIndieProject: true,
    status: 'brainstorming',
    revenueGoal: '',
    launchDate: ''
  }
  store.addProject(project)
  store.deleteIdea(idea.id)
  router.push({ name: 'projects' })
}

function deleteIdea(id) {
  if (confirm('Are you sure you want to delete this idea?')) {
    store.deleteIdea(id)
  }
}

function getPotentialColor(potential) {
  switch (potential) {
    case 'high': return 'bg-mint-light text-emerald-700'
    case 'medium': return 'bg-peach-light text-amber-700'
    case 'low': return 'bg-red-100 text-red-700'
    default: return 'bg-cream-dark text-muted'
  }
}

function getPotentialActiveStyle(potential) {
  switch (potential) {
    case 'high': return 'bg-mint-light border-mint text-emerald-700'
    case 'medium': return 'bg-peach-light border-peach text-amber-700'
    case 'low': return 'bg-red-100 border-red-200 text-red-700'
    default: return ''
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
