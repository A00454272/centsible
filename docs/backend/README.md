# Backend setup — Centsible

## Database
For a new development Supabase project only, execute the SQL files in order:
1. `01-auth-schema.sql`
2. `02-onboarding.sql`
3. `03-learning-gamification.sql`

Each file is an initialization migration. Do not rerun it if it has already succeeded. Keep `centsible_learning_private` out of exposed Data API schemas. Never use a service-role key in the browser.

## Environment
Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`. Keep the file outside Git. Use the dependencies in the committed lockfile (`npm ci`).

## Development authentication
- Enable email/password sign-ups and email confirmation. Minimum password length: 12.
- Site URL: `http://localhost:3000`.
- Allow `http://localhost:3000/auth/confirm` and `http://localhost:3000/auth/confirm?flow=recovery` as redirect URLs.
- Keep default email templates and the free built-in email service. No custom SMTP is required for the current development scope.
- The current callback supports PKCE codes and token hashes. Email callback and password recovery are unresolved release blockers. Use the same browser profile for the PKCE email flow and respect the provider's email restrictions.

## Verification
Run `npm run build` and `npm run lint`. Verify authentication, profile/goal persistence, quiz submissions, sequential unlocks and duplicate reward prevention with the development database. Review RLS and the Security Advisor before release.

Production URLs must replace localhost in the auth configuration and actions before deployment. The built-in email service is not suitable for unrestricted public email registration/recovery under its current restrictions.
