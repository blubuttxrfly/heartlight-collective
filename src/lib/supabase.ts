import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// ── Production credentials from Zaria Morphoenix's Supabase project ──
const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey)
}

// Lazy client creation: only initialize when credentials are present
// so the app renders gracefully in localStorage fallback mode
let _client: SupabaseClient | null = null

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!isSupabaseConfigured()) {
      console.warn('[Supabase] Not configured. Using localStorage fallback mode.')
      return undefined
    }
    if (!_client) {
      _client = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    }
    return Reflect.get(_client, prop)
  },
})

if (!isSupabaseConfigured()) {
  console.warn('[Supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. Using localStorage fallback mode.')
}
