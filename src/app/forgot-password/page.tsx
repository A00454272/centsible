import Link from 'next/link'
import { forgot } from '@/lib/auth/actions'
import { Shell, Notice, EmailField, buttonClass, linkClass, getMessage, type SearchProps } from '@/components/auth-ui'
export default async function Forgot({ searchParams }: SearchProps) {
  const message = await getMessage(searchParams, {invalid:'Enter a valid email.',sent:'If your account exists, a reset link will be sent. Check your inbox and spam folder.'})
  return <Shell title="Reset your password"><Notice text={message}/><form action={forgot} className="space-y-4"><EmailField/><button className={buttonClass}>Send reset link</button></form><Link href="/login" className={linkClass}>Back to login</Link></Shell>
}
