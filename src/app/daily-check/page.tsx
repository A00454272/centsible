import Link from 'next/link'
import { LearnerShell } from '@/components/learner-ui'
import { Choices,Feedback,LearningStats,primaryButton } from '@/components/learning-ui'
import { loadLearning } from '@/lib/learning/data'
import { answerDaily } from '@/lib/learning/actions'
export default async function DailyPage({searchParams}:{searchParams:Promise<{message?:string}>}) {
 const {message}=await searchParams;const {daily,dailyResult,stats}=await loadLearning()
 return <LearnerShell active="path"><LearningStats stats={stats}/><Link href="/path" className="mt-5 block text-sm font-bold text-[#128557]">← Learning path</Link><p className="mt-5 text-xs font-extrabold text-[#128557]">⚡ DAILY QUICK CHECK · {daily.day} (UTC)</p><h1 className="my-4 text-2xl font-extrabold">{daily.question}</h1>{message&&<p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">Could not submit. Refresh if the daily question has changed.</p>}{dailyResult?<div className="space-y-4"><Feedback correct={dailyResult.correct} explanation={dailyResult.explanation} reward={5}/><p className="text-sm">Your answer: {daily.options[dailyResult.choice-1]}</p><p className="text-sm text-slate-600">You have completed today’s challenge. Come back tomorrow for another question.</p><Link className={primaryButton} href="/path">Continue to path</Link></div>:<form action={answerDaily} className="space-y-4"><input type="hidden" name="question_id" value={daily.id}/><input type="hidden" name="day" value={daily.day}/><Choices options={daily.options}/><button className={primaryButton}>Check answer</button><p className="text-xs text-slate-500">One attempt per UTC day. Correct answers earn 5 virtual cents.</p></form>}</LearnerShell>
}
