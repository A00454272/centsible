'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/admin/session'
function field(form:FormData,key:string) { return String(form.get(key)??'').trim() }
export async function saveContent(form:FormData) {
  const {supabase}=await requireAdmin()
  const kind=field(form,'kind'), id=Number(field(form,'id')), level=Number(field(form,'level_no')||'0')
  if(!Number.isSafeInteger(level)||level<0||level>2147483647||!['lesson','daily'].includes(kind)||!Number.isSafeInteger(id)||id<0||id>2147483647) redirect('/admin?message=failed')
  const {error}=await supabase.rpc('admin_save_level_content',{p_kind:kind,p_id:id,p_level:level,p_title:field(form,'title'),p_body:field(form,'body'),p_question:field(form,'question'),p_options:[1,2,3,4].map(n=>field(form,`option_${n}`)),p_correct:Number(field(form,'correct_choice')||'0'),p_explanation:field(form,'explanation')})
  if(error){console.error('Admin content failed:',error.code);redirect('/admin?message=failed')}
  revalidatePath('/admin');revalidatePath('/path');revalidatePath('/daily-check');revalidatePath('/profile');revalidatePath('/friends');revalidatePath('/lessons/[id]','page')
  redirect('/admin?message=saved')
}
export async function setVisibility(form:FormData) {
  const {supabase}=await requireAdmin()
  const id=field(form,'target'),hidden=field(form,'hidden')
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!['true','false'].includes(hidden)) redirect('/admin?message=failed')
  const {error}=await supabase.rpc('admin_visibility',{p_target:id,p_hidden:hidden==='true'})
  if(error){console.error('Admin visibility failed:',error.code);redirect('/admin?message=failed')}
  revalidatePath('/admin');revalidatePath('/friends');redirect('/admin?message=saved')
}

export async function saveLevel(form:FormData) {
  const {supabase}=await requireAdmin()
  const level=Number(field(form,'level_no')), name=field(form,'name')
  if(!Number.isSafeInteger(level)||level<0||level>2147483647||!name||name.length>60) redirect('/admin?message=failed')
  const {error}=await supabase.rpc('admin_save_level',{p_level:level,p_name:name})
  if(error){console.error('Admin level failed:',error.code);redirect('/admin?message=failed')}
  revalidatePath('/admin');revalidatePath('/path');revalidatePath('/profile');revalidatePath('/friends');revalidatePath('/lessons/[id]','page')
  redirect('/admin?message=saved')
}
