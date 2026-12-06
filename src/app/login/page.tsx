import Link from 'next/link'
import { login } from '@/lib/auth/actions'
import { Shell, Notice, EmailField, PasswordField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'
export default async function Login({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {failed:'Could not sign in. Check your details and verify your email.',verify:'Check your email to confirm your account, then sign in.',link:'This link is invalid or expired. Request a new link.',changed:'Password updated. Sign in with your new password.'})
  return <Shell title="Welcome back!"><p className="text-slate-600">Log in to continue learning.</p><Notice text={message}/><form action={login} className="space-y-4"><EmailField/><PasswordField/><button className={buttonClass}>Log in</button></form><Link className={linkClass} href="/forgot-password">Forgot password?</Link><p>New to Centsible? <Link className={linkClass} href="/register">Create an account</Link></p></Shell>
}
