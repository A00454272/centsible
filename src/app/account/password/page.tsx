import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { changeAccountPassword, setGooglePassword } from '@/lib/auth/actions'
import { recentGoogleSession } from '@/lib/auth/google-password'
import { Shell, Notice, PasswordField, buttonClass, inputClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'
import { GoogleButton } from '@/components/google-button'

export default async function AccountPassword({ searchParams }: SearchProps) {
  const supabase=await createClient()
  const { data:{user} }=await supabase.auth.getUser()
  if(!user) redirect('/login')
  const hasGoogle=user.identities?.some(i=>i.provider==='google')??false
  const eligible=hasGoogle && await recentGoogleSession(supabase)
  const message=await getMessage(searchParams,{
    reauth:'Sign in with your verified Google account again before setting a password.',
    invalid:'Use matching passwords of 12 to 128 characters.',
    invalid_change:'Use your current password and a different matching new password of 12 to 128 characters.',
    current_failed:'Could not verify the current password. Try again later if rate limited.',
    failed:'Could not save a password. Check your credentials and try again.',
    saved:'Password saved. You can sign in with your email or username and new password.',
    saved_sessions:'Password saved, but other sessions could not be revoked. Contact the project operator.'
  })
  return <Shell title="Account password"><Notice text={message}/>
    <h2 className="font-extrabold">Change an existing password</h2><p className="text-sm text-slate-600">Use your current password. No verification email is sent.</p>
    <form action={changeAccountPassword} className="space-y-4"><label className="block text-sm font-semibold">Current password<input type="password" name="current_password" autoComplete="current-password" required maxLength={128} className={inputClass}/></label><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Change password</button></form>
    {hasGoogle&&<details className="rounded-xl border p-3"><summary className="cursor-pointer font-bold">Set a password using Google</summary><div className="mt-3 space-y-3"><p className="text-sm text-slate-600">Requires a verified Google identity and OAuth sign-in within 10 minutes.</p>{eligible?<form action={setGooglePassword} className="space-y-4"><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Set password</button></form>:<><p className="text-sm">Sign in with Google using the same account, then return to Profile.</p><GoogleButton/></>}</div></details>}
    <Link href="/profile" className={linkClass}>Back to profile</Link>
  </Shell>
}
