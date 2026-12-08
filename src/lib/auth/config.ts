import 'server-only'

// Use an explicit trusted origin, never a Host header supplied by a client.
export function siteOrigin() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : '')
  if (!raw) throw new Error('NEXT_PUBLIC_SITE_URL is required')
  const url = new URL(raw)
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)))) {
    throw new Error('Set NEXT_PUBLIC_SITE_URL to a trusted HTTPS origin or localhost')
  }
  return url.origin
}

// Opt in only for controlled tests using the built-in email service.
export function emailFlowsEnabled() {
  return process.env.CENTSIBLE_ENABLE_EMAIL_FLOWS === 'true'
}

// Independent of email-based password recovery.
export function passwordSignupEnabled() {
  return process.env.CENTSIBLE_ENABLE_PASSWORD_SIGNUP === 'true'
}
