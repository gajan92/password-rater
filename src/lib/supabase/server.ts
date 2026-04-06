import { createClient } from '@supabase/supabase-js'

// Server-side Supabase client using the service role key.
// This bypasses RLS and is used exclusively in API routes and Server Components.
// NEVER expose SUPABASE_SERVICE_ROLE_KEY to the browser.
export function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      'Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    )
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  })
}
