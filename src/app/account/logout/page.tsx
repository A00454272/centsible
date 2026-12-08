import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/lib/auth/actions'
import { Shell, buttonClass, linkClass } from '@/components/auth-ui'

export default async function ConfirmLogout({searchParams}:{searchParams:Promise<{from?:string|string[]}>}) {
  const supabase=await createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) redirect('/login')
  const {from}=await searchParams
  const back=from==='dashboard'?'/dashboard?edit=1':'/profile'
  return <Shell title="Log out?"><p className="text-sm text-slate-600">Your learning progress is saved. You can sign in again anytime.</p><form action={logout}><button className={buttonClass}>Confirm logout</button></form><Link href={back} className={`${linkClass} block text-center`}>Cancel · stay signed in</Link></Shell>
}
