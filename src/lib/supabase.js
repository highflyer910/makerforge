import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  console.error(
    '[Supabase] VITE_SUPABASE_URL is missing or invalid.\n' +
    'Please create a .env file with:\n' +
    'VITE_SUPABASE_URL=https://your-project.supabase.co\n' +
    'VITE_SUPABASE_ANON_KEY=your-anon-key'
  )
}

if (!supabaseAnonKey || supabaseAnonKey.length < 20) {
  console.error(
    '[Supabase] VITE_SUPABASE_ANON_KEY is missing or looks invalid.\n' +
    'Please create a .env file with:\n' +
    'VITE_SUPABASE_URL=https://your-project.supabase.co\n' +
    'VITE_SUPABASE_ANON_KEY=your-anon-key'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
