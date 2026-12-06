import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// PKCE: the server action writes the verifier cookie before redirecting to Google.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (!code || request.nextUrl.searchParams.has('error')) redirect('/login?message=oauth')
  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    console.error('OAuth callback failed', { status: error.status, code: error.code })
    redirect('/login?message=oauth')
  }
  // No user-controlled redirect parameter. New users proceed through onboarding.
  redirect('/dashboard')
}
