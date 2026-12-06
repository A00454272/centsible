import 'server-only'
import { requireOnboarded } from '@/lib/learner/session'
export type Level = { level_no:number; name:string }
export type Lesson = { id:number; level_no:number; title:string; body:string; question:string; options:string[] }
export type Result = { lesson_id:number; attempts:number; last_choice:number; last_correct:boolean; explanation:string; completed_at:string|null }
export type DailyQuestion = { id:number; day:string; question:string; options:string[] }
export type DailyResult = { choice:number; correct:boolean; explanation:string }
export type Stats = { cents:number; streak:number; lessons:number; levels:number }
export function isUnlocked(id:number, lessons:Lesson[], results:Result[]) {
  return lessons.filter(l=>l.id<id).every(l=>results.some(r=>r.lesson_id===l.id && r.completed_at))
}
export async function loadLearning() {
  const learner = await requireOnboarded()
  const {supabase,user} = learner
  const [lessons,results,stats,daily,levels] = await Promise.all([
    supabase.from('learning_lessons').select('*').order('id'),
    supabase.from('lesson_results').select('lesson_id,attempts,last_choice,last_correct,explanation,completed_at').eq('user_id',user.id),
    supabase.rpc('learning_stats'), supabase.rpc('current_daily_check'),
    supabase.from('learning_levels').select('level_no,name').order('level_no')
  ])
  if(levels.error || lessons.error || results.error || stats.error || daily.error || !stats.data || !daily.data) throw new Error('Learning data unavailable. Check the learning SQL migrations, including 06-dynamic-levels.sql.')
  const question = daily.data as DailyQuestion
  const attempt = await supabase.from('daily_results').select('choice,correct,explanation').eq('user_id',user.id).eq('day',question.day).maybeSingle()
  if(attempt.error) throw new Error('Could not load daily result.')
  return {...learner, levels:levels.data as Level[], lessons:lessons.data as Lesson[], results:results.data as Result[], stats:stats.data as Stats, daily:question, dailyResult:attempt.data as DailyResult|null}
}
