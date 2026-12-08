'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { emailFlowsEnabled, passwordSignupEnabled, siteOrigin } from '@/lib/auth/config'

import { lookupLoginEmail } from '@/lib/auth/username-login'
import { recentGoogleSession } from '@/lib/auth/google-password'

// ==========================================
// VALIDATION HELPERS
// ==========================================

function field(form: FormData, key: string) {
  return String(form.get(key) ?? '')
}

function email(form: FormData) {
  return field(form, 'email').trim()
}

function password(form: FormData) {
  return field(form, 'password')
}

function validEmail(value: string) {
  return (
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  )
}

function validPassword(value: string) {
  return value.length >= 12 && value.length <= 128
}

// ==========================================
// REGISTER
// ==========================================

export async function register(form: FormData) {
  if (!passwordSignupEnabled()) redirect('/register?message=unavailable')
  const e = email(form)
  const p = password(form)

  if (
    !validEmail(e) ||
    !validPassword(p) ||
    p !== field(form, 'confirm')
  ) {
    redirect('/register?message=invalid')
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email: e,
    password: p,
    options: {
      emailRedirectTo: `${siteOrigin()}/auth/confirm`
    }
  })

  if (error) {
    console.error('Signup failed', { status: error.status, code: error.code })
    redirect(error.status === 429 ? '/register?message=rate' : '/register?message=failed')
  }
  if (data.session) redirect('/dashboard')

  redirect('/login?message=verify')
}

// ==========================================
// LOGIN
// ==========================================

export async function login(form: FormData) {
  const identifier = field(form, 'identifier').trim()
  const p = password(form)
  const isEmail = validEmail(identifier)
  if ((!isEmail && !/^[A-Za-z0-9_]{3,24}$/.test(identifier)) || !p || p.length > 128) {
    redirect('/login?message=failed')
  }

  const e = isEmail ? identifier : await lookupLoginEmail(identifier)
  if (!e) redirect('/login?message=failed')
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email: e, password: p })
  if (error) {
    console.error('Login failed', { status: error.status, code: error.code })
    redirect(error.status === 429 ? '/login?message=rate' : '/login?message=failed')
  }
  redirect('/dashboard')
}

// Set or replace a password only after recent verified Google authentication.
// This is not an unauthenticated reset or an email verification bypass.
export async function setGooglePassword(form: FormData) {
  const supabase = await createClient()
  if (!(await recentGoogleSession(supabase))) redirect('/account/password?message=reauth')
  const p = password(form)
  if (!validPassword(p) || p !== field(form, 'confirm')) redirect('/account/password?message=invalid')
  const { error } = await supabase.auth.updateUser({ password: p })
  if (error) {
    console.error('Password setup failed', { status: error.status, code: error.code })
    redirect('/account/password?message=failed')
  }
  redirect('/account/password?message=saved')
}

// Reauthenticate with the current password before changing it. No email reset.
export async function changeAccountPassword(form: FormData) {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user?.email) redirect('/login')
  const current = field(form, 'current_password')
  const next = password(form)
  if (!current || current.length > 128 || !validPassword(next) || next !== field(form, 'confirm') || current === next) redirect('/account/password?message=invalid_change')
  const { data, error } = await supabase.auth.signInWithPassword({ email: user.email, password: current })
  if (error || !data.session || !data.user) redirect('/account/password?message=current_failed')
  if (data.user.id !== user.id) {
    await supabase.auth.signOut({scope:'local'})
    redirect('/login?message=failed')
  }
  const attributes = { password: next, current_password: current }
  const { error: updateError } = await supabase.auth.updateUser(attributes)
  if (updateError) {
    console.error('Password change failed', { status: updateError.status, code: updateError.code })
    redirect('/account/password?message=failed')
  }
  // Remove other refresh sessions after a credential change; existing JWTs expire normally.
  const {error: signOutError} = await supabase.auth.signOut({scope:'others'})
  if (signOutError) redirect('/account/password?message=saved_sessions')
  redirect('/account/password?message=saved')
}

// ==========================================
// GOOGLE OAUTH
// ==========================================

export async function googleSignIn() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${siteOrigin()}/auth/callback`, queryParams: { prompt: 'select_account' } }
  })
  if (error || !data.url) {
    console.error('Google sign-in failed', { status: error?.status, code: error?.code })
    redirect('/login?message=oauth')
  }
  redirect(data.url)
}

// ==========================================
// LOGOUT
// ==========================================

export async function logout() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut({
    scope: 'local'
  })

  if (error) {
    redirect('/dashboard?message=logout_failed')
  }

  redirect('/login')
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

export async function forgot(form: FormData) {
  if (!emailFlowsEnabled()) redirect('/forgot-password?message=unavailable')
  const e = email(form)

  if (!validEmail(e)) {
    redirect('/forgot-password?message=invalid')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.resetPasswordForEmail(e, {
    redirectTo:
      `${siteOrigin()}/auth/confirm?flow=recovery`
  })

  if (error) {
    console.error('PASSWORD RECOVERY ERROR:', {
      status: error.status,
      code: error.code,
      message: error.message
    })
  }

  // Generic response prevents account enumeration.
  redirect('/forgot-password?message=sent')
}

// ==========================================
// RESET PASSWORD
// ==========================================

export async function reset(form: FormData) {
  if (!emailFlowsEnabled()) redirect('/forgot-password?message=unavailable')
  const p = password(form)

  if (
    !validPassword(p) ||
    p !== field(form, 'confirm')
  ) {
    redirect('/reset-password?message=invalid')
  }

  const supabase = await createClient()

  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?message=link')
  }

  const { error } = await supabase.auth.updateUser({
    password: p
  })

  if (error) {
    redirect('/reset-password?message=failed')
  }

  await supabase.auth.signOut({
    scope: 'local'
  })

  redirect('/login?message=changed')
}

// ==========================================
// SAVE USER PROFILE
// ==========================================

export async function saveProfile(form: FormData) {
  const supabase = await createClient()

  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const username = field(form, 'username').trim()
  const first = field(form, 'first_name').trim()
  const last = field(form, 'last_name').trim()

  if (
    !/^[A-Za-z0-9_]{3,24}$/.test(username) ||
    !first ||
    first.length > 80 ||
    !last ||
    last.length > 80
  ) {
    redirect('/dashboard?message=invalid')
  }

  const { error } = await supabase.rpc('save_profile', {
    p_username: username,
    p_first_name: first,
    p_last_name: last
  })

  if (error) {
    redirect(
      '/dashboard?message=' +
      (error.code === '23505' ? 'taken' : 'failed')
    )
  }

  redirect('/dashboard?message=saved')
}
