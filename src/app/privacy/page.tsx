import Link from 'next/link'
import { Shell, linkClass } from '@/components/auth-ui'

export default function PrivacyPage() {
  return <Shell title="Privacy notice">
    <p className="text-sm">Centsible is a financial literacy demonstration. It does not connect to bank accounts, process payments or hold real money.</p>
    <p className="text-sm">Authentication uses Supabase and, for Google sign-in, Google. Centsible stores account identifiers, email, profile details, selected learning goals, quiz results, virtual rewards and friend connections.</p>
    <p className="text-sm">Your username is discoverable by other learners unless hidden by an administrator. Accepted friends can see learning statistics and your financial goal only if you explicitly enable goal sharing. You can turn sharing off in Profile. Your real name and email are not displayed to other learners. Authorized project administrators can manage learning content and social visibility.</p>
    <p className="text-sm">Email/password signup does not verify email ownership in this demonstration, and email-based recovery is disabled. Use demonstration information where possible. Contact the project operator who provided access for account or privacy requests. The service is hosted on Vercel and Supabase; their privacy policies also apply to their services.</p>
    <p className="text-xs text-slate-500">This notice describes the demonstration scope, not a completed commercial privacy compliance review.</p>
    <Link href="/login" className={linkClass}>Back to login</Link>
  </Shell>
}
