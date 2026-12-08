import 'server-only'
import type { createClient } from '@/lib/supabase/server'

// Require a current user, a verified Google identity matching the Auth email,
// and a verified JWT proving a recent OAuth sign-in. No user metadata roles.
export async function recentGoogleSession(supabase: Awaited<ReturnType<typeof createClient>>): Promise<boolean> {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user?.email || !user.email_confirmed_at) return false
  const address = user.email.toLowerCase()
  const google = user.identities?.some(i =>
    i.provider === 'google' && i.identity_data?.email_verified === true &&
    typeof i.identity_data?.email === 'string' && i.identity_data.email.toLowerCase() === address
  )
  if (!google) return false
  const { data, error: claimsError } = await supabase.auth.getClaims()
  if (claimsError || data?.claims?.sub !== user.id) return false
  const amr: unknown = data.claims.amr
  const now = Math.floor(Date.now() / 1000)
  return Array.isArray(amr) && amr.some((entry: unknown) => {
    if (!entry || typeof entry !== 'object' || !('method' in entry) || !('timestamp' in entry)) return false
    return entry.method === 'oauth' && typeof entry.timestamp === 'number' &&
      entry.timestamp <= now + 60 && entry.timestamp >= now - 600
  })
}
