import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { reset } from '@/lib/auth/actions'
import { emailFlowsEnabled } from '@/lib/auth/config'
import { Shell, Notice, PasswordField, buttonClass, getMessage, type SearchProps } from '@/components/auth-ui'
export default async function Reset({ searchParams }: SearchProps) {
  if (!emailFlowsEnabled()) redirect('/forgot-password?message=unavailable')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?message=link')
  const message = await getMessage(searchParams, {invalid:'Enter matching passwords with at least 12 characters.',failed:'Could not update password. Try requesting a new reset link.'})
  return <Shell title="Choose a new password"><Notice text={message}/><form action={reset} className="space-y-4"><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Update password</button></form></Shell>
}
