'use server'
import { redirect } from 'next/navigation'
import { getLearner } from '@/lib/learner/session'

export async function saveGoal(form: FormData) {
  const { supabase, user, profile, details } = await getLearner()
  if (!profile || !details) redirect('/dashboard')
  const id = String(form.get('goal_id') ?? '')
  if (!id || id.length > 40) redirect('/financial-goal?message=invalid')
  const { data, error: lookupError } = await supabase.from('financial_goals').select('id').eq('id', id).maybeSingle()
  if (lookupError || !data) redirect('/financial-goal?message=invalid')
  const { error } = await supabase.from('user_goals').upsert({ user_id: user.id, goal_id: id, selected_at: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) redirect('/financial-goal?message=failed')
  redirect('/path')
}
