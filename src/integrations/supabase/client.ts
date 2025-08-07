'use client'

import { createClient } from '@supabase/supabase-js'
import type { Database } from './types' // Adjust this to match your types path

const SUPABASE_URL = "https://agnssklywgmfkllkuene.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFnbnNza2x5d2dtZmtsbGt1ZW5lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwNjI0NDIsImV4cCI6MjA2OTYzODQ0Mn0.hPjYEVotjI6hy7b3u927q3_AIWDHovmaNajiFhyNcPw";

let supabase: ReturnType<typeof createClient<Database>> | null = null

export function getSupabaseClient() {
  if (typeof window === 'undefined') {
    throw new Error('Supabase client must be used in the browser.')
  }

  if (!supabase) {
    supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: localStorage,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  }

  return supabase
}
