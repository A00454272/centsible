import Link from 'next/link'
import { loadLearning } from '@/lib/learning/data'
import { LearningStats } from '@/components/learning-ui'
import { LearnerShell } from '@/components/learner-ui'
import { saveGoalSharing } from '@/lib/learner/actions'
export default async function ProfilePage({searchParams}:{searchParams:Promise<{sharing?:string|string[]}>}) {
  const {sharing}=await searchParams
  const { user, profile, details, supabase, goal, stats, lessons, levels } = await loadLearning()
  const { data: selected } = await supabase.from('financial_goals').select('title').eq('id', goal!.goal_id).maybeSingle()
  const [role, connections] = await Promise.all([supabase.from('user_roles').select('role').eq('user_id',user.id).maybeSingle(),supabase.rpc('social_list',{p_query:'',p_mode:'connections'})])
  const friends = Array.isArray(connections.data) ? connections.data.filter((l:{relation:string})=>l.relation==='friend').length : null
  return <LearnerShell active="profile">
    <div className="text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e6f7ef] text-4xl font-extrabold text-[#128557]">{profile!.username[0].toUpperCase()}</div><h1 className="mt-3 text-2xl font-extrabold">@{profile!.username}</h1><p className="text-sm text-slate-500">Centsible learner</p></div>
    <div className="mt-5"><LearningStats stats={stats}/><div className="mt-3 grid grid-cols-2 gap-2 text-sm font-bold"><div className="rounded-xl border p-3">{stats.lessons}/{lessons.length} lessons</div><div className="rounded-xl border p-3">{stats.levels}/{levels.length} levels</div></div></div>
    <section className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"><h2 className="text-xs font-extrabold text-slate-600">ACCOUNT DETAILS · PRIVATE</h2><p className="text-sm"><strong>Full name:</strong> {details!.first_name} {details!.last_name}</p><p className="break-all text-sm"><strong>Email:</strong> {user.email}</p><Link className="block font-bold text-[#128557]" href="/dashboard?edit=1">Edit profile →</Link><Link className="block font-bold text-[#128557]" href="/account/password">Set or change account password →</Link></section>
    <section className="mt-4 rounded-2xl border border-slate-200 p-4"><h2 className="text-xs font-extrabold text-slate-600">YOUR FINANCIAL GOAL</h2><p className="my-2 font-bold">{selected?.title ?? 'Goal unavailable'}</p><Link href="/financial-goal" className="font-bold text-[#128557]">Change goal →</Link><div className="mt-3 border-t pt-3"><p className="text-sm font-bold">Share goal with accepted friends</p><p className="mt-1 text-xs text-slate-600">{goal?.share_goal?'Shared with accepted friends.':'Private by default.'} Changing your goal resets sharing to private.</p>{sharing==='saved'&&<p role="status" className="mt-2 text-sm text-emerald-700">Sharing preference saved.</p>}{sharing==='failed'&&<p role="alert" className="mt-2 text-sm text-red-700">Could not save sharing preference.</p>}<form action={saveGoalSharing} className="mt-2"><input type="hidden" name="goal_id" value={goal!.goal_id}/><input type="hidden" name="share_goal" value={String(!goal?.share_goal)}/><button className="rounded-lg border px-3 py-2 text-sm font-bold text-[#128557]">{goal?.share_goal?'Make goal private':'Share with friends'}</button></form></div></section>
    <section className="mt-4 rounded-2xl border border-slate-200 p-4"><h2 className="text-xs font-extrabold text-slate-600">SOCIAL</h2><Link href="/friends" className="mt-2 block font-bold text-[#128557]">{friends===null?'View friends':`${friends}${friends===200?'+':''} friends`} →</Link></section>
    {role.data?.role==='admin'&&<Link className="mt-4 block rounded-xl bg-[#e6f7ef] p-3 text-center font-bold text-[#128557]" href="/admin">Administration →</Link>}
    <Link href="/account/logout" className="mt-6 block w-full rounded-xl border-2 border-red-200 bg-red-50 p-3 text-center font-bold text-red-700">Log out</Link>
  </LearnerShell>
}
