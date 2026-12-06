import Link from 'next/link'
import { forgot } from '@/lib/auth/actions'
import { emailFlowsEnabled } from '@/lib/auth/config'
import { Shell, Notice, EmailField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'

export default async function Forgot({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {invalid:'Enter a valid email.',sent:'If your account is eligible and the email service is available, you may receive a reset link.',unavailable:'Email recovery is unavailable in this release.'})
  return <Shell title="Account access">
    <Notice text={message}/>
    <p className="text-sm">For Google accounts, use <a className={linkClass} href="https://accounts.google.com/signin/recovery">Google account recovery</a> and then sign in again.</p>
    {emailFlowsEnabled() ? <form action={forgot} className="space-y-4"><EmailField/><button className={buttonClass}>Request reset link</button></form> : <p className="rounded-xl bg-slate-100 p-3 text-sm">Self-service email password recovery is not available. For a demonstration password account, contact the project administrator. Never share your password.</p>}
    <Link href="/login" className={linkClass}>Back to login</Link>
  </Shell>
}
