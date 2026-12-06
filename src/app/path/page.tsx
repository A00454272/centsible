import Link from 'next/link'
import { LearnerShell } from '@/components/learner-ui'
import { LearningStats } from '@/components/learning-ui'
import { loadLearning,levelNames,isUnlocked } from '@/lib/learning/data'
export default async function PathPage() {
 const {profile,lessons,results,stats,dailyResult}=await loadLearning()
 return <LearnerShell active="path"><LearningStats stats={stats}/>
 <h1 className="mt-5 text-2xl font-extrabold">Welcome, @{profile!.username}!</h1><p className="mt-1 text-sm text-slate-600">Build financial confidence, one lesson at a time.</p>
 <Link href="/daily-check" className="my-5 block rounded-2xl border-2 border-[#bcebd6] bg-[#e6f7ef] p-4"><h2 className="font-extrabold text-[#128557]">⚡ Daily Quick Check</h2><p className="text-sm text-slate-600">{dailyResult?'Completed today · View result':'Answer today’s question and earn 5 virtual cents →'}</p></Link>
 <div className="flex justify-between text-xs font-extrabold text-[#128557]"><h2>YOUR LEARNING PATH</h2><span>{stats.lessons}/{lessons.length} lessons</span></div>
 <div className="mt-3 h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-[#1fa971]" style={{width:`${lessons.length?stats.lessons/lessons.length*100:0}%`}}/></div>
 <ol className="mt-6 space-y-5">{levelNames.map((name,i)=>{const group=lessons.filter(l=>l.level_no===i+1);const done=group.length>0&&group.every(l=>results.some(r=>r.lesson_id===l.id&&r.completed_at));const open=group.some(l=>isUnlocked(l.id,lessons,results));return <li key={name} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-center gap-3"><span className={'grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg font-extrabold '+(done?'bg-[#1fa971] text-white':open?'bg-[#f5b800] text-[#16253b]':'bg-slate-200 text-slate-500')}>{done?'✓':open?i+1:'🔒'}</span><div><h3 className="font-extrabold">{name}</h3><p className="text-xs text-slate-500">{done?'Completed':open?'Available':'Complete previous lessons to unlock'}</p></div></div>{group.map(l=>{const complete=results.some(r=>r.lesson_id===l.id&&r.completed_at);const unlocked=isUnlocked(l.id,lessons,results);return unlocked?<Link key={l.id} href={`/lessons/${l.id}`} className="mt-3 flex items-center justify-between rounded-xl bg-[#e6f7ef] p-3 text-sm font-bold text-[#128557]">{l.title}<span>{complete?'✓ Review':'Start →'}</span></Link>:<div key={l.id} className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">🔒 {l.title}</div>})}</li>})}</ol>
 </LearnerShell>
}
