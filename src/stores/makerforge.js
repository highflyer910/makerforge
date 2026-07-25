import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'
import { notify } from '../lib/toast'
import * as db from '../lib/db'

// All data lives in Supabase (RLS-scoped per user). Every mutation updates local
// reactive state immediately (optimistic) so the UI stays snappy, then persists
// in the background. IDs are generated on the client (uuid) so a row and its
// optimistic copy always share the same id. There is no guest/offline mode —
// the app requires an account.

function newId() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

function logErr(label) {
  return (err) => {
    console.error(`[data] ${label} failed:`, err)
    notify('Couldn’t save your changes. Please try again.', 'error')
  }
}

// Normalizers: keep only known fields with sane defaults, so imported or
// partial objects always match the DB schema.
function normalizeIdea(i) {
  return {
    title: i.title || '',
    description: i.description || '',
    potential: i.potential || 'medium',
  }
}

function normalizeProject(p) {
  return {
    title: p.title || '',
    description: p.description || '',
    isIndieProject: !!p.isIndieProject,
    status: p.status || 'active',
    revenueGoal: p.revenueGoal || '',
    currentRevenue: p.currentRevenue || 0,
    launchDate: p.launchDate || '',
  }
}

function normalizeTask(t) {
  return {
    title: t.title || '',
    description: t.description || '',
    dueDate: t.dueDate || '',
    priority: t.priority || 'medium',
    projectId: t.projectId || '',
    completed: !!t.completed,
  }
}

export const useMakerforgeStore = defineStore('makerforge', () => {
  // State
  const ideas = ref([])
  const projects = ref([])
  const tasks = ref([])
  const user = ref(null)
  const loaded = ref(false)

  // Getters
  const indieProjects = computed(() =>
    projects.value.filter(project => project.isIndieProject)
  )

  const regularProjects = computed(() =>
    projects.value.filter(project => !project.isIndieProject)
  )

  const completedTasks = computed(() =>
    tasks.value.filter(task => task.completed)
  )

  const pendingTasks = computed(() =>
    tasks.value.filter(task => !task.completed)
  )

  const overdueTasks = computed(() =>
    tasks.value.filter(task => {
      if (!task.dueDate || task.completed) return false
      return new Date(task.dueDate) < new Date()
    })
  )

  const totalRevenue = computed(() =>
    indieProjects.value.reduce((sum, project) => sum + (project.currentRevenue || 0), 0)
  )

  const totalRevenueGoal = computed(() =>
    indieProjects.value.reduce((sum, project) => sum + (parseInt(project.revenueGoal) || 0), 0)
  )

  function currentUserId() {
    return useAuthStore().user?.id || null
  }

  function reset() {
    ideas.value = []
    projects.value = []
    tasks.value = []
  }

  // Load everything for the current user. Call after auth resolves and whenever
  // the auth state changes.
  async function loadData() {
    loaded.value = false
    const userId = currentUserId()
    user.value = useAuthStore().user

    if (!userId) {
      reset()
      loaded.value = true
      return
    }

    try {
      const [i, p, t] = await Promise.all([
        db.fetchIdeas(userId),
        db.fetchProjects(userId),
        db.fetchTasks(userId),
      ])
      ideas.value = i
      projects.value = p
      tasks.value = t
    } catch (e) {
      console.error('[data] load failed:', e)
      reset()
      notify('Couldn’t load your data. Check your connection and refresh.', 'error')
    } finally {
      loaded.value = true
    }
  }

  // --- Ideas ---
  function addIdea(idea) {
    const newIdea = { id: newId(), ...normalizeIdea(idea), createdAt: now(), updatedAt: now() }
    ideas.value.push(newIdea)
    const userId = currentUserId()
    if (userId) db.insertIdea(newIdea, userId).catch(logErr('insertIdea'))
    return newIdea
  }

  function updateIdea(id, updates) {
    const index = ideas.value.findIndex(idea => idea.id === id)
    if (index === -1) return
    const patch = { ...updates, updatedAt: now() }
    ideas.value[index] = { ...ideas.value[index], ...patch }
    if (currentUserId()) db.updateIdea(id, patch).catch(logErr('updateIdea'))
  }

  function deleteIdea(id) {
    const index = ideas.value.findIndex(idea => idea.id === id)
    if (index === -1) return
    ideas.value.splice(index, 1)
    if (currentUserId()) db.removeIdea(id).catch(logErr('removeIdea'))
  }

  // --- Projects ---
  function addProject(project) {
    const newProject = { id: newId(), ...normalizeProject(project), createdAt: now(), updatedAt: now() }
    projects.value.push(newProject)
    const userId = currentUserId()
    if (userId) db.insertProject(newProject, userId).catch(logErr('insertProject'))
    return newProject
  }

  function updateProject(id, updates) {
    const index = projects.value.findIndex(project => project.id === id)
    if (index === -1) return
    const patch = { ...updates, updatedAt: now() }
    projects.value[index] = { ...projects.value[index], ...patch }
    if (currentUserId()) db.updateProject(id, patch).catch(logErr('updateProject'))
  }

  function deleteProject(id) {
    const index = projects.value.findIndex(project => project.id === id)
    if (index === -1) return
    projects.value.splice(index, 1)
    // Related tasks are removed locally; the DB removes them via ON DELETE CASCADE.
    tasks.value = tasks.value.filter(task => task.projectId !== id)
    if (currentUserId()) db.removeProject(id).catch(logErr('removeProject'))
  }

  function promoteToIndieProject(projectId) {
    updateProject(projectId, {
      isIndieProject: true,
      status: 'brainstorming', // Start in brainstorming phase for indie projects
    })
  }

  // --- Tasks ---
  function addTask(task) {
    const newTask = { id: newId(), ...normalizeTask(task), createdAt: now(), updatedAt: now() }
    tasks.value.push(newTask)
    const userId = currentUserId()
    if (userId) db.insertTask(newTask, userId).catch(logErr('insertTask'))
    return newTask
  }

  function updateTask(id, updates) {
    const index = tasks.value.findIndex(task => task.id === id)
    if (index === -1) return
    const patch = { ...updates, updatedAt: now() }
    tasks.value[index] = { ...tasks.value[index], ...patch }
    if (currentUserId()) db.updateTask(id, patch).catch(logErr('updateTask'))
  }

  function toggleTask(id) {
    const task = tasks.value.find(task => task.id === id)
    if (task) {
      updateTask(id, { completed: !task.completed })
    }
  }

  function deleteTask(id) {
    const index = tasks.value.findIndex(task => task.id === id)
    if (index === -1) return
    tasks.value.splice(index, 1)
    if (currentUserId()) db.removeTask(id).catch(logErr('removeTask'))
  }

  function getProjectProgress(projectId) {
    const projectTasks = tasks.value.filter(task => task.projectId === projectId.toString())
    if (projectTasks.length === 0) return 0
    const completed = projectTasks.filter(task => task.completed)
    return Math.round((completed.length / projectTasks.length) * 100)
  }

  // --- Bulk operations (import / clear from Settings) ---
  async function clearAll() {
    const userId = currentUserId()
    reset()
    if (userId) {
      // Order matters: tasks reference projects.
      try {
        await db.clearTasks(userId)
        await db.clearProjects(userId)
        await db.clearIdeas(userId)
      } catch (e) {
        logErr('clearAll')(e)
      }
    }
  }

  async function replaceAll(data) {
    const userId = currentUserId()
    const ts = now()

    // Regenerate all ids so imported data is valid regardless of how the source
    // generated ids, and remap task -> project references onto the new ids.
    const projectIdMap = {}
    const newProjects = (data.projects || []).map(p => {
      const id = newId()
      projectIdMap[String(p.id)] = id
      return { id, ...normalizeProject(p), createdAt: p.createdAt || ts, updatedAt: ts }
    })
    const newIdeas = (data.ideas || []).map(i => ({
      id: newId(), ...normalizeIdea(i), createdAt: i.createdAt || ts, updatedAt: ts,
    }))
    const newTasks = (data.tasks || []).map(t => ({
      id: newId(),
      ...normalizeTask(t),
      projectId: projectIdMap[String(t.projectId)] || '',
      createdAt: t.createdAt || ts,
      updatedAt: ts,
    }))

    await clearAll()
    ideas.value = newIdeas
    projects.value = newProjects
    tasks.value = newTasks

    if (userId) {
      try {
        // Projects and ideas first, then tasks (FK to projects).
        await Promise.all([
          ...newProjects.map(p => db.insertProject(p, userId)),
          ...newIdeas.map(i => db.insertIdea(i, userId)),
        ])
        await Promise.all(newTasks.map(t => db.insertTask(t, userId)))
      } catch (e) {
        logErr('replaceAll')(e)
      }
    }
  }

  return {
    // State
    ideas,
    projects,
    tasks,
    user,
    loaded,
    // Getters
    indieProjects,
    regularProjects,
    completedTasks,
    pendingTasks,
    overdueTasks,
    totalRevenue,
    totalRevenueGoal,
    // Actions
    loadData,
    reset,
    addIdea,
    updateIdea,
    deleteIdea,
    addProject,
    updateProject,
    deleteProject,
    promoteToIndieProject,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    getProjectProgress,
    clearAll,
    replaceAll,
  }
})
