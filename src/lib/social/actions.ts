'use server'
import { redirect } from 'next/navigation'
import { requireOnboarded } from '@/lib/learner/session'
import { revalidatePath } from 'next/cache'

export async function changeFriend(form: FormData) {
  const { supabase } = await requireOnboarded()
  const target = String(form.get('target') ?? '')
  const action = String(form.get('action') ?? '')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target) || !['request','accept','reject','cancel','remove'].includes(action)) redirect('/friends?message=failed')
  const { error } = await supabase.rpc('friend_action', { p_target:target, p_action:action })
  if (error) { console.error('Friend action failed:', error.code); redirect('/friends?message=failed') }
  revalidatePath('/friends'); revalidatePath('/profile')
  redirect('/friends?message=saved')
}
