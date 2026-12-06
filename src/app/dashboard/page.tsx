import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout, saveProfile } from '@/lib/auth/actions'
import { Shell, Notice, inputClass, buttonClass, getMessage, type SearchProps } from '@/components/auth-ui'
export default async function Dashboard({ searchParams }: SearchProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const [profile, details] = await Promise.all([
    supabase.from('profiles').select('username').eq('user_id', user.id).maybeSingle(),
    supabase.from('private_profiles').select('first_name,last_name').eq('user_id', user.id).maybeSingle(),
  ])
  const message = await getMessage(searchParams, {invalid:'Check your profile details.',taken:'That username is already taken.',failed:'Could not save your profile.',saved:'Profile saved.',logout_failed:'Could not sign out. Try again.'})
  return <Shell title={profile.data ? `Welcome, @${profile.data.username}!` : 'Set up your profile'}><p className="text-sm text-slate-600">Signed in as {user.email}</p><Notice text={message}/><Notice text={profile.error || details.error ? 'Could not load profile. Confirm the SQL schema is installed.' : undefined}/><form action={saveProfile} className="space-y-4"><label className="block text-sm font-semibold">Username (3–24 letters, numbers or underscores)<input name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" defaultValue={profile.data?.username ?? ''} className={inputClass}/></label><label className="block text-sm font-semibold">First name — private<input name="first_name" required maxLength={80} defaultValue={details.data?.first_name ?? ''} className={inputClass}/></label><label className="block text-sm font-semibold">Last name — private<input name="last_name" required maxLength={80} defaultValue={details.data?.last_name ?? ''} className={inputClass}/></label><button className={buttonClass}>Save profile</button></form><form action={logout}><button className="w-full rounded-xl border border-slate-300 p-3 font-semibold text-slate-700 hover:bg-slate-100">Log out</button></form></Shell>
}
