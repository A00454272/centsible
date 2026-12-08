'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getLearner, requireOnboarded } from '@/lib/learner/session'

export async function saveGoal(form: FormData) {
  const { supabase, user, profile, details } = await getLearner()
  if (!profile || !details) redirect('/dashboard')
  const id = String(form.get('goal_id') ?? '')
  if (!id || id.length > 40) redirect('/financial-goal?message=invalid')
  const { data, error: lookupError } = await supabase.from('financial_goals').select('id').eq('id', id).maybeSingle()
  if (lookupError || !data) redirect('/financial-goal?message=invalid')
  const { error } = await supabase.from('user_goals').upsert({ user_id: user.id, goal_id: id, selected_at: new Date().toISOString() }, { onConflict: 'user_id', defaultToNull: false })
  if (error) redirect('/financial-goal?message=failed')
  redirect('/path')
}

export async function saveGoalSharing(form: FormData) {
  const { supabase, user } = await requireOnboarded()
  const value = form.get('share_goal')
  if (value !== 'true' && value !== 'false') redirect('/profile?sharing=failed')
  const expectedGoal = form.get('goal_id')
  if (typeof expectedGoal !== 'string') redirect('/profile?sharing=failed')
  const { data, error } = await supabase.from('user_goals').update({ share_goal: value === 'true' }).eq('user_id', user.id).eq('goal_id', expectedGoal).select('goal_id').maybeSingle()
  if (error || !data) redirect('/profile?sharing=failed')
  revalidatePath('/profile')
  revalidatePath('/friends')
  redirect('/profile?sharing=saved')
}
