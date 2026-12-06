
'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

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

  const { error } = await supabase.auth.signUp({
    email: e,
    password: p,
    options: {
      emailRedirectTo: 'http://localhost:3000/auth/confirm'
    }
  })

  if (error) {
    redirect('/register?message=failed')
  }

  redirect('/login?message=verify')
}

// ==========================================
// LOGIN
// ==========================================

export async function login(form: FormData) {
  const e = email(form)
  const p = password(form)

  if (!validEmail(e) || !p || p.length > 128) {
    redirect('/login?message=failed')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: e,
    password: p
  })

  if (error) {
    redirect('/login?message=failed')
  }

  redirect('/dashboard')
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
  const e = email(form)

  if (!validEmail(e)) {
    redirect('/forgot-password?message=invalid')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.resetPasswordForEmail(e, {
    redirectTo:
      'http://localhost:3000/auth/confirm?flow=recovery'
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
