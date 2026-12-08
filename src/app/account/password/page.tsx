import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { setGooglePassword } from '@/lib/auth/actions'
import { recentGoogleSession } from '@/lib/auth/google-password'
import { Shell, Notice, PasswordField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'
import { GoogleButton } from '@/components/google-button'

export default async function AccountPassword({ searchParams }: SearchProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const eligible = await recentGoogleSession(supabase)
  const message = await getMessage(searchParams, {
    reauth: 'Sign in with your verified Google account again before setting a password.',
    invalid: 'Use matching passwords of 12 to 128 characters.',
    failed: 'Could not set a password. Check your Google session and try again.',
    saved: 'Password saved. You can now sign in with your email or public username and password.'
  })
  return <Shell title="Set account password">
    <Notice text={message}/>
    <p className="text-sm text-slate-600">Add password sign-in to your verified Google account. This keeps your existing profile and progress.</p>
    {eligible ? <form action={setGooglePassword} className="space-y-4"><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Save password</button></form> : <><p className="text-sm">For security, sign in with Google within the last 10 minutes, using the same account. Then return here from Profile.</p><GoogleButton/></>}
    <Link href="/profile" className={linkClass}>Back to profile</Link>
  </Shell>
}
