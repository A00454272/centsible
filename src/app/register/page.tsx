import Link from 'next/link'
import { register } from '@/lib/auth/actions'
import { Shell, Notice, EmailField, PasswordField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'
export default async function Register({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {invalid:'Enter a valid email and matching passwords with at least 12 characters.',failed:'Could not create an account. Check your details or try again later.'})
  return <Shell title="Create your account"><Notice text={message}/><form action={register} className="space-y-4"><EmailField/><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Create account</button></form><p>Already registered? <Link href="/login" className={linkClass}>Log in</Link></p></Shell>
}
