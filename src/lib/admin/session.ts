import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
export async function requireAdmin() {
  const supabase=await createClient()
  const {data:{user}}=await supabase.auth.getUser()
  if(!user) redirect('/login')
  const {data,error}=await supabase.from('user_roles').select('role').eq('user_id',user.id).maybeSingle()
  if(error || data?.role!=='admin') redirect('/path')
  return {supabase,user}
}
