import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { NextRequest } from 'next/server'
import { emailFlowsEnabled, passwordSignupEnabled } from '@/lib/auth/config'

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams

  const code = params.get('code')
  const token_hash = params.get('token_hash')
  const type = params.get('type')
  const flow = params.get('flow')
  const recovery = flow === 'recovery' || type === 'recovery'
  if (recovery ? !emailFlowsEnabled() : !passwordSignupEnabled()) redirect('/login?message=unavailable')

  const supabase = await createClient()

  if (code) {
    const { error } =
      await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('AUTH CALLBACK ERROR:', {
        name: error.name,
        code: error.code,
        status: error.status
      })

      redirect('/login?message=link')
    }

    redirect(
      flow === 'recovery'
        ? '/reset-password'
        : '/dashboard'
    )
  }

  if (token_hash && (type === 'email' || type === 'recovery')) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type
    })

    if (error) {
      console.error('OTP VERIFICATION ERROR:', {
        name: error.name,
        code: error.code,
        status: error.status
      })

      redirect('/login?message=link')
    }

    redirect(
      type === 'recovery'
        ? '/reset-password'
        : '/dashboard'
    )
  }

  console.error('AUTH CALLBACK: Missing required parameters')

  redirect('/login?message=link')
}
