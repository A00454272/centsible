# Centsible

A gamified financial literacy demonstration built with Next.js, TypeScript, Tailwind CSS and Supabase. Learn through sequential lessons and daily quizzes, earn virtual cents, track streaks, connect with friends and administer educational content.

## Local setup
1. Install Node.js 24 and run `npm ci`.
2. Copy `.env.example` to `.env.local` and supply your Supabase publishable configuration.
3. For a new database only, follow [backend setup](docs/backend/README.md).
4. Configure Google OAuth using [deployment instructions](docs/DEPLOYMENT.md).
5. Run `npm run dev`, then visit http://localhost:3000.

## Verification
`npm run lint` and `npm run build`. Use two separate browser sessions for friends and authorization testing. CI validates lint/build; it does not test the live database. See [release checklist](docs/DEPLOYMENT.md).

## Scope
Google is the primary registration method for the no-SMTP release. Existing confirmed password accounts can sign in. Public email verification and self-service password reset are not supported without a suitable email service. No real money or financial accounts are involved. This is an academic demonstration, not a commercial financial service. Vercel Hobby is for eligible personal, non-commercial use only.
