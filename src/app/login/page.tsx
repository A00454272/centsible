import Link from 'next/link'
import { login } from '@/lib/auth/actions'
import { emailFlowsEnabled } from '@/lib/auth/config'
import { GoogleButton } from '@/components/google-button'
import { Shell, Notice, inputClass, PasswordField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'

export default async function Login({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {
    failed: 'Could not sign in. Check your email or username and password.',
    verify: 'Account created without an active session. Contact the project operator if you cannot sign in.',
    link: 'This link is invalid or expired.',
    changed: 'Password updated. Sign in with your new password.',
    rate: 'Too many attempts. Try again later.',
    oauth: 'Google sign-in did not complete. Please try again from this page.',
    unavailable: 'Email links are unavailable in this release. Use Google or your existing password.'
  })
  return <Shell title="Welcome back!">
    <p className="text-slate-600">Build financial confidence, one lesson at a time.</p>
    <Notice text={message}/>
    <GoogleButton/>
    <div className="flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200"/>Email or username<span className="h-px flex-1 bg-slate-200"/></div>
    <form action={login} className="space-y-4"><label className="block font-semibold text-sm">Email or username<input name="identifier" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required className={inputClass}/></label><PasswordField/><button className={buttonClass}>Log in</button></form>
    <Link className={linkClass} href="/forgot-password">{emailFlowsEnabled() ? 'Forgot password?' : 'Need help signing in?'}</Link>
    <p>New to Centsible? <Link className={linkClass} href="/register">Create an account</Link></p>
    <Link className="text-xs text-slate-500 hover:underline" href="/privacy">Privacy notice</Link>
  </Shell>
}
