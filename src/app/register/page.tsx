import Link from 'next/link'
import { register } from '@/lib/auth/actions'
import { passwordSignupEnabled } from '@/lib/auth/config'
import { GoogleButton } from '@/components/google-button'
import { Shell, Notice, EmailField, PasswordField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'

export default async function Register({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {invalid:'Enter a valid email and matching passwords with at least 12 characters.',failed:'Could not create an account. Check your details or try again later.',rate:'Too many requests. Try again later or use Google.',unavailable:'Email registration is not available in this release.'})
  return <Shell title="Create your account">
    <Notice text={message}/><p className="text-sm text-slate-600">Start with Google (no confirmation email needed), or create an email/password account. Google learners can set a password later in Profile.</p>
    <GoogleButton/>
    {passwordSignupEnabled() ? <form action={register} className="space-y-4"><EmailField/><PasswordField isNew/><PasswordField isNew confirm/><button className={buttonClass}>Create account</button><p className="text-xs text-slate-500">Email ownership is not verified in this academic demonstration. Use an email address you control and choose a public username after signing in.</p></form> : <p className="text-sm text-slate-500">Direct email registration is not enabled. You can sign up with Google and set a password in Profile.</p>}
    <p>Already registered? <Link href="/login" className={linkClass}>Log in</Link></p>
    <Link className="text-xs text-slate-500 hover:underline" href="/privacy">Privacy notice</Link>
  </Shell>
}
