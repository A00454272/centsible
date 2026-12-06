import Link from 'next/link'
import { notFound,redirect } from 'next/navigation'
import { LearnerShell } from '@/components/learner-ui'
import { Choices,Feedback,primaryButton } from '@/components/learning-ui'
import { loadLearning,isUnlocked } from '@/lib/learning/data'
import { answerLesson } from '@/lib/learning/actions'
export default async function LessonPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{message?:string}>}) {
 const {id}=await params;const {message}=await searchParams
 const {lessons,results,levels}=await loadLearning()
 const lesson=lessons.find(l=>String(l.id)===id)
 if(!lesson) notFound()
 if(!isUnlocked(lesson.id,lessons,results)) redirect('/path')
 const result=results.find(r=>r.lesson_id===lesson.id)
 const next=lessons.find(l=>l.id>lesson.id)
 return <LearnerShell active="path"><Link href="/path" className="text-sm font-bold text-[#128557]">← Learning path</Link><p className="mt-5 text-xs font-extrabold text-[#128557]">LEVEL {lesson.level_no} · {(levels.find(l=>l.level_no===lesson.level_no)?.name??`Level ${lesson.level_no}`).toUpperCase()}</p><h1 className="mt-2 text-2xl font-extrabold">{lesson.title}</h1><p className="my-5 rounded-2xl bg-slate-50 p-4 leading-relaxed">{lesson.body}</p><h2 className="mb-4 text-lg font-bold">{lesson.question}</h2>
 {message&&<p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">Unable to submit. Select an answer and try again.</p>}
 {result&&<Feedback correct={result.last_correct} explanation={result.explanation} reward={10}/>}
 {result?.completed_at?<div className="mt-4 space-y-3"><p className="text-sm font-bold">Correct answer: {lesson.options[result.last_choice-1]}</p><Link href={next?`/lessons/${next.id}`:'/path'} className={primaryButton}>{next?'Next lesson →':'Finish learning path →'}</Link></div>:<form action={answerLesson} className="mt-4 space-y-4"><input type="hidden" name="lesson_id" value={lesson.id}/><Choices options={lesson.options}/><button className={primaryButton}>{result?'Try again':'Check answer'}</button></form>}
 </LearnerShell>
}
