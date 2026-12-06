import Link from 'next/link'
import { requireAdmin } from '@/lib/admin/session'
import { saveContent,setVisibility,saveLevel } from '@/lib/admin/actions'

type Level = {level_no:number;name:string}
type Content = {id:number;title?:string;body?:string;level_no?:number;question:string;options:string[];correct_choice:number;explanation:string;available_from?:string;editable?:boolean}
type Learner = {user_id:string;username:string;role:string;hidden:boolean;created_at:string}
type Snapshot = {users:number;completed:number;daily_attempts:number;cents:number;learners:Learner[];lessons:Content[];questions:Content[]}
const input='mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm'
const btn='rounded-xl bg-[#128557] px-4 py-2 text-sm font-bold text-white'
function ContentForm({kind,item,level}:{kind:'lesson'|'daily';item?:Content;level?:number}) {
  const quizEditable=!item||(kind==='daily'&&item.editable)
  return <form action={saveContent} className="mt-3 space-y-3 rounded-xl bg-slate-50 p-4">
    <input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item?.id??0}/><input type="hidden" name="level_no" value={item?.level_no??level??0}/>
    {kind==='lesson'&&<><p className="text-xs text-slate-500">Level {item?.level_no??level}{!item?' · Appended to the learning path.':''}</p><label className="block text-sm font-bold">Title<input className={input} name="title" defaultValue={item?.title} required maxLength={120}/></label><label className="block text-sm font-bold">Lesson content<textarea className={input} name="body" defaultValue={item?.body} required maxLength={6000} rows={5}/></label></>}
    {quizEditable?<><label className="block text-sm font-bold">Question<textarea className={input} name="question" defaultValue={item?.question} required maxLength={500}/></label>{[1,2,3,4].map(n=><label key={n} className="block text-sm font-bold">Option {n}<input className={input} name={`option_${n}`} defaultValue={item?.options[n-1]} required maxLength={250}/></label>)}<label className="block text-sm font-bold">Correct option<select className={input} name="correct_choice" defaultValue={item?.correct_choice??1}>{[1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label className="block text-sm font-bold">Explanation<textarea className={input} name="explanation" defaultValue={item?.explanation} required maxLength={2000}/></label></>:<div className="rounded-lg border border-slate-200 p-3 text-sm"><p className="font-bold">Published quiz (read-only)</p><p className="mt-2">{item?.question}</p><ol className="ml-5 mt-2 list-decimal">{item?.options.map((o,i)=><li key={i}>{o}{i+1===item.correct_choice?' ✓':''}</li>)}</ol><p className="mt-2 text-slate-600">{item?.explanation}</p></div>}
    {(kind==='lesson'||quizEditable)&&<button className={btn}>{item?'Save changes':'Create '+kind}</button>}
  </form>
}
export default async function AdminPage({searchParams}:{searchParams:Promise<{message?:string|string[]}>}) {
  const {supabase,user}=await requireAdmin()
  const params=await searchParams
  const [{data,error},levelRows]=await Promise.all([supabase.rpc('admin_snapshot'),supabase.from('learning_levels').select('level_no,name').order('level_no')])
  if(error||!data||levelRows.error) throw new Error('Administration data unavailable. Apply 04-social-admin.sql and 06-dynamic-levels.sql and check permissions.')
  const s=data as Snapshot
  const levels=levelRows.data as Level[]
  const latest=levels.at(-1)?.level_no
  const canAppend=latest===undefined||s.lessons.some(l=>l.level_no===latest)
  return <main className="min-h-dvh bg-[#eef2f7] p-4 text-[#16253b] sm:p-8"><div className="mx-auto max-w-5xl space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-[#128557]">CENTSIBLE · ADMIN</p><h1 className="text-3xl font-extrabold">Administration</h1></div><Link href="/path" className={btn}>Back to learning</Link></header>
    {params.message==='saved'&&<p role="status" className="rounded-xl bg-green-100 p-3">Changes saved.</p>}{params.message==='failed'&&<p role="alert" className="rounded-xl bg-red-100 p-3">Could not save changes. Check the fields and permissions.</p>}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Registered accounts',s.users],['Completed lessons',s.completed],['Daily attempts',s.daily_attempts],['Cents awarded',s.cents]].map(([label,value])=><div key={label} className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs font-bold text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div>)}</div>
    <section className="rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">Learner management</h2><p className="mb-3 text-sm text-slate-500">Directory visibility only; existing friends and login access are not removed. Up to 200 profiles.</p>{s.learners.map(l=><div key={l.user_id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-3"><div><p className="font-bold">@{l.username} · {l.role}</p><p className="text-xs text-slate-500">{l.hidden?'Hidden from discovery':'Discoverable'} · Joined {l.created_at.slice(0,10)}</p></div>{l.user_id!==user.id&&<form action={setVisibility}><input type="hidden" name="target" value={l.user_id}/><input type="hidden" name="hidden" value={String(!l.hidden)}/><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold">{l.hidden?'Restore discovery':'Hide from discovery'}</button></form>}</div>)}</section>
    <section className="space-y-3 rounded-2xl bg-white p-5" id="curriculum">
      <h2 className="text-xl font-extrabold">Learning curriculum</h2>
      <p className="text-sm text-slate-500">Expand a level to manage its lessons and quizzes. New levels and lessons append to the path, preserving existing progress.</p>
      {canAppend?<details className="rounded-xl border border-green-200 p-3"><summary className="cursor-pointer font-bold text-[#128557]">+ Add level {(latest??0)+1}</summary><form action={saveLevel} className="mt-3 space-y-3"><input type="hidden" name="level_no" value="0"/><label className="block text-sm font-bold">Level name<input className={input} name="name" maxLength={60} required placeholder="e.g. Taxes and financial planning"/></label><button className={btn}>Create level</button></form></details>:<p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Add the first lesson to the newest level before creating another level.</p>}
      {levels.map(level=>{
        const lessons=s.lessons.filter(l=>l.level_no===level.level_no)
        return <details key={level.level_no} className="group rounded-xl border border-slate-200 p-3">
          <summary className="cursor-pointer break-words font-extrabold">Level {level.level_no} · {level.name} <span className="ml-2 text-xs font-medium text-slate-500">({lessons.length} {lessons.length===1?'lesson':'lessons'})</span></summary>
          <div className="ml-2 mt-3 space-y-3 border-l-2 border-slate-200 pl-3 sm:ml-4 sm:pl-4">
            <details className="rounded-lg bg-slate-50 p-3"><summary className="cursor-pointer text-sm font-bold">Rename level</summary><form action={saveLevel} className="mt-3 space-y-3"><input type="hidden" name="level_no" value={level.level_no}/><label className="block text-sm font-bold">Level name<input className={input} name="name" defaultValue={level.name} maxLength={60} required/></label><button className={btn}>Save name</button></form></details>
            {lessons.map(l=><details key={l.id} className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer break-words text-sm font-bold">{l.title}</summary><ContentForm kind="lesson" item={l}/></details>)}
            {!lessons.length&&<p className="text-sm text-slate-500">No lessons yet. Learners will see Coming soon.</p>}
            {level.level_no===latest&&<details className="rounded-xl border border-green-200 p-3"><summary className="cursor-pointer text-sm font-bold text-[#128557]">+ Add lesson and quiz</summary><ContentForm kind="lesson" level={level.level_no}/></details>}
          </div>
        </details>
      })}
    </section>
    <section className="space-y-3 rounded-2xl bg-white p-5"><h2 className="text-xl font-extrabold">Daily Quick Check</h2><p className="text-sm text-slate-500">New questions enter rotation on the next UTC day. Published answers remain unchanged.</p><details className="rounded-xl border border-green-200 p-3"><summary className="cursor-pointer font-bold text-[#128557]">+ Add daily question</summary><ContentForm kind="daily"/></details>{s.questions.map(q=><details key={q.id} className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer font-bold">#{q.id} · {q.question}</summary><p className="mt-2 text-xs text-slate-500">{q.editable?'Scheduled · editable':'Published'} · {q.available_from}</p><ContentForm kind="daily" item={q}/></details>)}</section>
  </div></main>
}
