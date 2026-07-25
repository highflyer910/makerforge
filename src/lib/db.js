import { supabase } from './supabase'

// Data-access layer for ideas / projects / tasks.
//
// The app uses camelCase everywhere; Postgres columns are snake_case. These
// maps translate between the two so the rest of the app never sees snake_case.
// Keep all supabase.from(...) calls in this file — stores and components stay
// out of the query business.

const IDEA_MAP = {
  title: 'title',
  description: 'description',
  potential: 'potential',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

const PROJECT_MAP = {
  title: 'title',
  description: 'description',
  isIndieProject: 'is_indie_project',
  status: 'status',
  revenueGoal: 'revenue_goal',
  currentRevenue: 'current_revenue',
  launchDate: 'launch_date',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

const TASK_MAP = {
  title: 'title',
  description: 'description',
  dueDate: 'due_date',
  priority: 'priority',
  projectId: 'project_id',
  completed: 'completed',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

// camelCase object -> snake_case DB row (only keys present in `obj`).
function toRow(obj, map) {
  const row = {}
  for (const [camel, snake] of Object.entries(map)) {
    if (obj[camel] !== undefined) row[snake] = obj[camel]
  }
  // An empty project_id means "no project" — store NULL, not '' (FK / uuid col).
  if ('project_id' in row && !row.project_id) row.project_id = null
  return row
}

// snake_case DB row -> camelCase object.
function fromRow(row, map) {
  const obj = { id: row.id }
  for (const [camel, snake] of Object.entries(map)) {
    let value = row[snake]
    // An absent project reference reads back as '' (matches the <select> value).
    if (snake === 'project_id') value = value || ''
    // Postgres `numeric` can arrive as a string — keep revenue numeric for math.
    else if (snake === 'current_revenue') value = Number(value) || 0
    obj[camel] = value
  }
  return obj
}

async function fetchAll(table, map, userId) {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map(row => fromRow(row, map))
}

async function insertRow(table, map, obj, userId) {
  const row = { id: obj.id, user_id: userId, ...toRow(obj, map) }
  const { error } = await supabase.from(table).insert(row)
  if (error) throw error
}

async function updateRow(table, map, id, updates) {
  const { error } = await supabase.from(table).update(toRow(updates, map)).eq('id', id)
  if (error) throw error
}

async function removeRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

async function clearTable(table, userId) {
  const { error } = await supabase.from(table).delete().eq('user_id', userId)
  if (error) throw error
}

// --- Ideas ---
export const fetchIdeas = (userId) => fetchAll('ideas', IDEA_MAP, userId)
export const insertIdea = (obj, userId) => insertRow('ideas', IDEA_MAP, obj, userId)
export const updateIdea = (id, updates) => updateRow('ideas', IDEA_MAP, id, updates)
export const removeIdea = (id) => removeRow('ideas', id)
export const clearIdeas = (userId) => clearTable('ideas', userId)

// --- Projects ---
export const fetchProjects = (userId) => fetchAll('projects', PROJECT_MAP, userId)
export const insertProject = (obj, userId) => insertRow('projects', PROJECT_MAP, obj, userId)
export const updateProject = (id, updates) => updateRow('projects', PROJECT_MAP, id, updates)
export const removeProject = (id) => removeRow('projects', id)
export const clearProjects = (userId) => clearTable('projects', userId)

// --- Tasks ---
export const fetchTasks = (userId) => fetchAll('tasks', TASK_MAP, userId)
export const insertTask = (obj, userId) => insertRow('tasks', TASK_MAP, obj, userId)
export const updateTask = (id, updates) => updateRow('tasks', TASK_MAP, id, updates)
export const removeTask = (id) => removeRow('tasks', id)
export const clearTasks = (userId) => clearTable('tasks', userId)
