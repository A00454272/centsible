'use server'
import { redirect } from 'next/navigation'
import { requireOnboarded } from '@/lib/learner/session'
import { revalidatePath } from 'next/cache'
function integer(form:FormData,key:string) { const value=String(form.get(key)??''); return /^\d+$/.test(value)?Number(value):NaN }
function validChoice(choice:number) { return Number.isInteger(choice)&&choice>=1&&choice<=4 }
export async function answerLesson(form:FormData) {
  const {supabase}=await requireOnboarded()
  const id=integer(form,'lesson_id'), choice=integer(form,'choice')
  if(!Number.isSafeInteger(id)||id<1||id>2147483647) redirect('/path')
  if(!validChoice(choice)) redirect(`/lessons/${id}?message=invalid`)
  const {error}=await supabase.rpc('submit_lesson',{p_lesson:id,p_choice:choice})
  if(error){console.error('Lesson submission failed:',error.code);redirect(`/lessons/${id}?message=failed`)}
  revalidatePath('/path');revalidatePath('/profile');revalidatePath(`/lessons/${id}`)
  redirect(`/lessons/${id}`)
}
export async function answerDaily(form:FormData) {
  const {supabase}=await requireOnboarded()
  const id=integer(form,'question_id'),choice=integer(form,'choice'),day=String(form.get('day')??'')
  if(!Number.isSafeInteger(id)||id<1||id>2147483647||!validChoice(choice)||!/^\d{4}-\d{2}-\d{2}$/.test(day)) redirect('/daily-check?message=invalid')
  const {error}=await supabase.rpc('submit_daily',{p_question:id,p_day:day,p_choice:choice})
  if(error){console.error('Daily submission failed:',error.code);redirect('/daily-check?message=failed')}
  revalidatePath('/path');revalidatePath('/profile');revalidatePath('/daily-check')
  redirect('/daily-check')
}
