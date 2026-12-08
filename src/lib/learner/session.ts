import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function getLearner() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const [profile, details, goal] = await Promise.all([
    supabase.from('profiles').select('username').eq('user_id', user.id).maybeSingle(),
    supabase.from('private_profiles').select('first_name,last_name').eq('user_id', user.id).maybeSingle(),
    supabase.from('user_goals').select('goal_id,share_goal').eq('user_id', user.id).maybeSingle(),
  ])
  if (profile.error || details.error || goal.error) {
    console.error('Learner data unavailable', { profile: profile.error?.code, details: details.error?.code, goal: goal.error?.code })
    throw new Error('Could not load learner data. Verify the onboarding SQL migration.')
  }
  return { supabase, user, profile: profile.data, details: details.data, goal: goal.data }
}

export async function requireOnboarded() {
  const learner = await getLearner()
  if (!learner.profile || !learner.details) redirect('/dashboard')
  if (!learner.goal) redirect('/financial-goal')
  return learner
}
