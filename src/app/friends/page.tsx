import Link from 'next/link'
import { requireOnboarded } from '@/lib/learner/session'
import { LearnerShell } from '@/components/learner-ui'
import { changeFriend } from '@/lib/social/actions'

type Learner = { user_id:string; username:string; relation:'friend'|'incoming'|'outgoing'|'none'; lessons:number|null; levels:number|null; cents:number|null; streak:number|null; shared_goal?:string|null }
const button = 'rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-[#128557] hover:bg-green-50'
function FriendButton({target,action,label}:{target:string;action:string;label:string}) {
  return <form action={changeFriend}><input type="hidden" name="target" value={target}/><input type="hidden" name="action" value={action}/><button className={button}>{label}</button></form>
}
function LearnerCard({learner:l,totalLevels}:{learner:Learner;totalLevels:number}) {
  return <article className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#e6f7ef] text-lg font-bold text-[#128557]">{l.username[0].toUpperCase()}</span><h3 className="min-w-0 flex-1 break-all font-extrabold">@{l.username}</h3>
    {l.relation==='none'&&<FriendButton target={l.user_id} action="request" label="Add friend"/>}
    {l.relation==='incoming'&&<><FriendButton target={l.user_id} action="accept" label="Accept"/><FriendButton target={l.user_id} action="reject" label="Decline"/></>}
    {l.relation==='outgoing'&&<FriendButton target={l.user_id} action="cancel" label="Cancel"/>}
    {l.relation==='friend'&&<FriendButton target={l.user_id} action="remove" label="Remove"/>}
  </div>{l.relation==='friend'&&<details className="mt-3 rounded-xl bg-slate-50 p-3"><summary className="cursor-pointer text-sm font-bold text-[#128557]">View learner profile</summary><div className="mt-3 grid grid-cols-2 gap-2 text-sm"><span>🔥 {l.streak} day streak</span><span>¢ {l.cents} virtual cents</span><span>{l.lessons} lessons</span><span>{l.levels}/{totalLevels} levels</span></div>{l.shared_goal && <p className="mt-3 border-t border-slate-200 pt-3 text-sm"><strong>Shared financial goal:</strong> {l.shared_goal}</p>}</details>}</article>
}
export default async function FriendsPage({searchParams}:{searchParams:Promise<{q?:string|string[];message?:string|string[]}>}) {
  const {supabase}=await requireOnboarded()
  const params=await searchParams
  const q=typeof params.q==='string'?params.q.trim().slice(0,24):''
  const [connections,discover,levels]=await Promise.all([supabase.rpc('social_list',{p_query:'',p_mode:'connections'}),supabase.rpc('social_list',{p_query:q,p_mode:'discover'}),supabase.from('learning_levels').select('level_no',{count:'exact',head:true})])
  if(connections.error||discover.error||levels.error||levels.count===null) throw new Error('Social data unavailable. Apply 04-social-admin.sql.')
  const list=(connections.data??[]) as Learner[], suggestions=(discover.data??[]) as Learner[]
  return <LearnerShell active="friends"><h1 className="text-2xl font-extrabold">Friends</h1><p className="mt-1 text-sm text-slate-500">Connect with other learners and celebrate progress together.</p>
    {params.message==='saved'&&<p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">Connection updated.</p>}{params.message==='failed'&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">Action unavailable. Refresh and try again.</p>}
    <form action="/friends" className="mt-5 flex gap-2"><input aria-label="Search usernames" name="q" defaultValue={q} maxLength={24} placeholder="Search usernames" className="min-w-0 flex-1 rounded-xl border border-slate-300 p-3"/><button className="rounded-xl bg-[#128557] px-4 font-bold text-white">Search</button></form>
    {q&&<Link className="mt-2 block text-sm font-bold text-[#128557]" href="/friends">Clear search</Link>}
    {([{title:'Incoming requests',items:list.filter(l=>l.relation==='incoming')},{title:'Your friends',items:list.filter(l=>l.relation==='friend')},{title:'Sent requests',items:list.filter(l=>l.relation==='outgoing')},{title:q?'Search results':'Suggested learners',items:suggestions}] as const).map(group=><section key={group.title} className="mt-6 space-y-2"><h2 className="font-extrabold">{group.title} ({group.items.length})</h2>{group.items.length?group.items.map(l=><LearnerCard key={l.user_id} learner={l} totalLevels={levels.count!}/>):<p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Nothing here yet.</p>}</section>)}
  </LearnerShell>
}
