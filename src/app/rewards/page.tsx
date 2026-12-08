import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LearnerShell } from '@/components/learner-ui'
import { loadLearning } from '@/lib/learning/data'

const pageSize=25
export default async function RewardsPage({searchParams}:{searchParams:Promise<{page?:string|string[]}>}) {
  const {supabase,user,stats,lessons}=await loadLearning()
  const {page}=await searchParams
  const parsed=typeof page==='string' && /^\d{1,5}$/.test(page)?Number(page):1
  const current=Math.max(1,parsed)
  const offset=(current-1)*pageSize
  const {data,error,count}=await supabase.from('reward_transactions').select('source_key,cents,earned_at',{count:'exact'}).eq('user_id',user.id).order('earned_at',{ascending:false}).order('source_key').range(offset,offset+pageSize-1)
  if(error||count===null) throw new Error('Reward history unavailable.')
  const pages=Math.max(1,Math.ceil(count/pageSize))
  if (current>pages) redirect(`/rewards?page=${pages}`)
  const sourceName=(key:string)=>key.startsWith('lesson:') ? lessons.find(l=>String(l.id)===key.slice(7))?.title??'Lesson completion' : key.startsWith('daily:')?'Daily Quick Check':'Learning reward'
  return <LearnerShell active="profile"><Link href="/profile" className="text-sm font-bold text-[#128557]">← Profile</Link><h1 className="mt-4 text-2xl font-extrabold">Virtual cents</h1><div className="mt-4 rounded-2xl bg-amber-50 p-5"><p className="text-sm font-bold text-amber-800">Current balance</p><p className="text-3xl font-extrabold text-amber-900">¢ {stats.cents}</p></div><p className="mt-3 text-sm text-slate-600">Earn 10 virtual cents for completing a lesson and 5 for a correct Daily Quick Check. Virtual cents are learning points only; they cannot be spent, transferred or redeemed for money.</p>
  <h2 className="mt-6 font-extrabold">Earning history</h2>{data.length?<ul className="mt-3 divide-y rounded-xl border px-3">{data.map(row=><li key={row.source_key} className="flex items-center justify-between gap-3 py-3"><div><p className="font-bold">{sourceName(row.source_key)}</p><p className="text-xs text-slate-500">{new Date(row.earned_at).toLocaleString('en-CA',{timeZone:'UTC'})} UTC</p></div><span className="shrink-0 font-extrabold text-[#128557]">+{row.cents}¢</span></li>)}</ul>:<p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm">{count?'No rewards on this page.':'No rewards yet. Complete your first lesson to start earning.'}</p>}
  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-bold"><span>{current>1?<Link className="text-[#128557] underline" href={`/rewards?page=${Math.min(current-1,pages)}`}>← Previous</Link>:null}</span><span>Page {current} of {pages}</span><span>{current<pages?<Link className="text-[#128557] underline" href={`/rewards?page=${current+1}`}>Next →</Link>:null}</span></div>
  </LearnerShell>
}
