import Link from 'next/link'
import { LearnerShell } from '@/components/learner-ui'
import { loadLearning } from '@/lib/learning/data'

const iso = (date: Date) => date.toISOString().slice(0,10)
export default async function ActivityPage({searchParams}:{searchParams:Promise<{month?:string|string[]}>}) {
  const {supabase,user,stats} = await loadLearning()
  const {month} = await searchParams
  const today = iso(new Date())
  const thisMonth = today.slice(0,7)
  const selected = typeof month==='string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(month) && month<=thisMonth ? month : thisMonth
  const first = new Date(`${selected}-01T00:00:00Z`)
  const next = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,1))
  const prev = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()-1,1))
  const last = new Date(next.getTime()-86400000)
  const {data,error} = await supabase.from('daily_activity').select('day').eq('user_id',user.id).gte('day',iso(first)).lte('day',iso(last))
  if(error) throw new Error('Activity history unavailable.')
  const active = new Set(data.map(row=>row.day))
  const dates = Array.from({length:last.getUTCDate()},(_,i)=>iso(new Date(first.getTime()+i*86400000)))
  const label = first.toLocaleDateString('en-CA',{month:'long',year:'numeric',timeZone:'UTC'})
  return <LearnerShell active="profile">
    <Link href="/profile" className="text-sm font-bold text-[#128557]">← Profile</Link>
    <h1 className="mt-4 text-2xl font-extrabold">Learning activity</h1>
    <p className="mt-2 text-sm text-slate-600">Your activity is recorded by UTC day. An attempted lesson or daily challenge counts as activity.</p>
    <div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-xl bg-orange-50 p-4 font-bold">🔥 {stats.streak} day streak</div><div className="rounded-xl bg-emerald-50 p-4 font-bold">{active.size} active days this month</div></div>
    <section className="mt-6 rounded-2xl border p-3 sm:p-5" aria-label="Activity calendar">
      <div className="flex items-center justify-between gap-2"><Link aria-label="Previous month" href={`/activity?month=${iso(prev).slice(0,7)}`} className="rounded-lg border p-2 font-bold">←</Link><h2 className="font-bold">{label}</h2>{selected<thisMonth?<Link aria-label="Next month" href={`/activity?month=${iso(next).slice(0,7)}`} className="rounded-lg border p-2 font-bold">→</Link>:<span className="p-2 text-slate-400" aria-hidden="true">→</span>}</div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs sm:gap-2 sm:text-sm">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d} className="font-bold text-slate-500">{d}</span>)}{Array.from({length:first.getUTCDay()},(_,i)=><span key={`blank-${i}`} aria-hidden="true"/>)}{dates.map(d=><div key={d} aria-label={`${d}: ${active.has(d)?'active':d>today?'future':'no activity'}`} aria-current={d===today?'date':undefined} className={`rounded-lg py-2 ${active.has(d)?'bg-[#128557] font-bold text-white':'bg-slate-100 text-slate-600'} ${d===today?'ring-2 ring-amber-500':''}`}><span>{Number(d.slice(-2))}</span>{active.has(d)&&<span aria-hidden="true" className="block text-[10px]">✓</span>}</div>)}</div>
      <p className="mt-3 text-xs text-slate-600">✓ Active day · outlined: today (UTC)</p>
    </section>
    <h2 className="mt-6 font-extrabold">Current streak milestones</h2><div className="mt-2 grid grid-cols-2 gap-2">{[3,7,14,30].map(n=><p key={n} className="rounded-xl border p-3 text-sm">{stats.streak>=n?'✓':'○'} {n} days {stats.streak>=n?'reached':'target'}</p>)}</div>
  </LearnerShell>
}
