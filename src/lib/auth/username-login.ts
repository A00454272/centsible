import 'server-only'
import { createClient } from '@supabase/supabase-js'

// This client never handles browser cookies or user sessions. It is used only
// for this narrow lookup; the actual password check uses the normal SSR client.
export async function lookupLoginEmail(username: string): Promise<string | null> {
  if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return null
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key || !key.startsWith('sb_secret_')) {
    console.error('Username sign-in is not configured')
    return null
  }
  try {
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
    const { data, error } = await admin.rpc('login_email_for_username', { p_username: username })
    if (error) {
      console.error('Username lookup failed', { code: error.code })
      return null
    }
    return typeof data === 'string' && data.length > 0 ? data : null
  } catch {
    console.error('Username lookup unavailable')
    return null
  }
}
