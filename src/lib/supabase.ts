import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY

export const supabaseConfigError =
  !supabaseUrl || !supabaseAnonKey
    ? 'Configure REACT_APP_SUPABASE_URL e REACT_APP_SUPABASE_ANON_KEY nas variáveis de ambiente da Vercel.'
    : null

export const supabase = createClient(
  supabaseUrl || 'https://invalid-project.supabase.co',
  supabaseAnonKey || 'invalid-publishable-key'
)
