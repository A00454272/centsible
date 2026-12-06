import { requireOnboarded } from '@/lib/learner/session'
import { LearnerShell } from '@/components/learner-ui'
export default async function FriendsPage() {
  await requireOnboarded()
  return <LearnerShell active="friends"><h1 className="text-2xl font-extrabold">Friends</h1><div className="mt-5 rounded-2xl border border-slate-200 p-6 text-center"><p className="text-4xl" aria-hidden>👥</p><p className="mt-3 font-bold">Learn together</p><p className="mt-2 text-sm text-slate-500">Learner search and friend requests arrive in Sprint 06.</p></div></LearnerShell>
}
