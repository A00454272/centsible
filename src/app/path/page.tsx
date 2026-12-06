import { requireOnboarded } from '@/lib/learner/session'
import { LearnerShell } from '@/components/learner-ui'
const levels = ['Basics', 'Budgeting', 'Saving', 'Debit & Credit', 'Investing']
export default async function PathPage() {
  const { profile, supabase, goal } = await requireOnboarded()
  const { data: selected, error } = await supabase.from('financial_goals').select('title').eq('id', goal!.goal_id).maybeSingle()
  return <LearnerShell active="path">
    <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-slate-600"><span className="rounded-full border px-3 py-2">🔥 Streaks · Sprint 05</span><span className="rounded-full border px-3 py-2">¢ Rewards · Sprint 05</span></div>
    <h1 className="mt-5 text-2xl font-extrabold">Welcome, @{profile!.username}!</h1>
    <p className="mt-1 text-sm text-slate-600">{error ? 'Could not load your goal.' : selected?.title}</p>
    <div className="my-5 rounded-2xl border border-[#bcebd6] bg-[#e6f7ef] p-4"><h2 className="font-extrabold text-[#128557]">⚡ Daily Quick Check</h2><p className="text-sm text-slate-600">Interactive daily questions arrive in Sprint 04.</p></div>
    <h2 className="text-xs font-extrabold tracking-wider text-[#128557]">YOUR LEARNING PATH</h2>
    <ol className="mt-4 space-y-5">
      {levels.map((level,i) => <li key={level} className={'flex items-center gap-4 '+(i%2?'ml-[16%]':'ml-[5%]')}><span aria-hidden className={'grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-extrabold '+(i===0?'bg-[#f5b800] text-white shadow-[0_5px_0_#b98900]':'bg-slate-200 text-slate-500 shadow-[0_5px_0_#cbd5e1]')}>{i===0?'1':'🔒'}</span><div><p className="font-extrabold">{level}</p><p className="text-xs text-slate-500">{i===0?'Lessons arrive in Sprint 04':'Locked until previous level completed'}</p></div></li>)}
    </ol>
  </LearnerShell>
}
