import { redirect } from 'next/navigation'
import Link from 'next/link'
import { saveProfile } from '@/lib/auth/actions'
import { Shell, Notice, inputClass, buttonClass } from '@/components/auth-ui'
import { getLearner } from '@/lib/learner/session'

type Props = { searchParams: Promise<{ message?: string|string[], edit?: string|string[] }> }
export default async function Dashboard({ searchParams }: Props) {
  const { user, profile, details, goal } = await getLearner()
  const params = await searchParams
  const editing = params.edit === '1' || (typeof params.message === 'string' && ['invalid','taken','failed','logout_failed'].includes(params.message))
  if (profile && details && !editing) redirect(goal ? '/path' : '/financial-goal')
  const messages: Record<string,string> = { invalid:'Check your profile details.', taken:'That username is already taken.', failed:'Could not save your profile.', logout_failed:'Could not sign out. Try again.' }
  const message = typeof params.message === 'string' && Object.hasOwn(messages,params.message) ? messages[params.message] : undefined
  return <Shell title={profile && details ? 'Edit your profile' : 'Set up your profile!'}>
    <div className="h-2 rounded-full bg-slate-200"><div className="h-2 w-1/2 rounded-full bg-[#1fa971]"/></div>
    <p className="text-sm text-slate-600">Choose a public username. Your real name and email stay private.</p>
    <Notice text={message}/>
    <form action={saveProfile} className="space-y-4">
      <label className="block text-sm font-semibold">Username · public<input name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" defaultValue={profile?.username ?? ''} className={inputClass}/></label>
      <label className="block text-sm font-semibold">First name · private<input name="first_name" required maxLength={80} defaultValue={details?.first_name ?? ''} className={inputClass}/></label>
      <label className="block text-sm font-semibold">Last name · private<input name="last_name" required maxLength={80} defaultValue={details?.last_name ?? ''} className={inputClass}/></label>
      <p className="text-xs text-slate-500">Signed in as {user.email}</p>
      <button className={buttonClass}>{profile && details ? 'Save profile' : 'Continue →'}</button>
    </form>
    <Link href="/account/logout?from=dashboard" className="block w-full rounded-xl border border-slate-300 p-3 text-center font-semibold">Log out</Link>
  </Shell>
}
