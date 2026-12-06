# Sprint 08 — deployment and release

## 1. Local configuration
Create branch `feature/final-release` from updated main, extract the patch into the project root. Preserve `.env.local`; add `NEXT_PUBLIC_SITE_URL=http://localhost:3000` and `CENTSIBLE_ENABLE_EMAIL_FLOWS=false`. No dependencies or new migrations. Run `npm ci` if needed, then `npm run lint`, `npm run build`, `npm run dev`.

## 2. Google OAuth
At https://console.cloud.google.com/ create/select a project. Google Auth Platform > Branding: Centsible, real support and developer contact emails. Audience: External; add authorized testers if in Testing mode. Clients > Create client > Web application. Authorized JavaScript origin: http://localhost:3000. Authorized redirect URI: https://vmavhntlbhknfdxjkdvj.supabase.co/auth/v1/callback (verify against the Supabase Google provider screen). Use basic identity scopes only (openid, email, profile). Copy client ID and secret into Supabase Authentication > Sign In / Providers > Google, enable Google and save. Do not put Google secret in Git, app environment, or Vercel. Google setup: https://supabase.com/docs/guides/auth/social-sign-in/auth-google

Supabase Authentication > URL Configuration: Site URL initially http://localhost:3000; allow exactly http://localhost:3000/auth/callback. Keep email confirmation enabled and new user signup allowed. If testing email links intentionally, allow /auth/confirm and /auth/confirm?flow=recovery at the test origin too and enable the local-only flag. Use the same browser/origin for PKCE. The built-in mail service is restricted and rate-limited; do not use it for public email accounts. Direct API signup is not disabled by the app flag. Review Supabase Auth settings and rate limits. https://supabase.com/docs/guides/auth/redirect-urls

Test Google sign-in in a clean browser: onboarding, existing password account, logout, second Google or confirmed demo account. A Google identity with the same verified email can be linked by Supabase according to its identity-linking rules; do not assume it is a separate test account.

## 3. CI / Git
Stage and commit the patch (`git add -A` only after checking `git status` and no credentials). Push `git push -u origin feature/final-release`, open a PR against main. GitHub Actions uses build-only placeholder values, not live secrets. Verify CI passes, merge, pull main. The workflow uses standard hosted Linux runners; monitor GitHub Actions included quota and set spending to zero. Do not enable paid overages. https://docs.github.com/en/actions/concepts/billing-and-usage

## 4. Vercel
Use a personal Hobby account for eligible non-commercial academic use; no paid upgrade. Import personal GitHub repository A00454272/centsible; grant repository access. Framework Next.js, root repository, build npm run build, install npm ci, Node 24.x, production branch main. Keep private repo private if desired (personal-owned repository; organization private repos have restrictions). Enter NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from .env.local, CENTSIBLE_ENABLE_EMAIL_FLOWS=false, and NEXT_PUBLIC_SITE_URL set to the exact assigned HTTPS production URL. If the URL is not known before initial deploy, use https://example.invalid temporarily, obtain the actual URL, correct the variable and redeploy before testing login. No service role or OAuth client secret on Vercel. Use production domain for auth; preview domains are not configured for OAuth. https://vercel.com/docs/plans/hobby

In Supabase URL Configuration set Site URL to the exact HTTPS production origin; add https://YOUR-ACTUAL-DOMAIN/auth/callback and retain localhost callback for local testing. In Google Auth Platform add the production origin if needed; Google redirect URI remains the Supabase callback, not Vercel. For public access follow Google's publishing/verification requirements, supply a real operator contact/privacy policy, and verify access with an intended account. Testing mode is sufficient for the controlled demo; do not claim unrestricted public access. No SMTP required for Google login.

## 5. Release gate
- Verify local lint/build and GitHub Actions.
- Run docs/backend/05-release-audit.sql (read-only), inspect RLS true, no anon execute for project RPCs, no direct private-table access; review Security Advisor. Investigate findings rather than disabling RLS.
- On production URL, sign in with a fresh approved Google account; complete profile and goal; sign out and sign in again. Test existing confirmed password account.
- Complete a lesson, retry/reload, ensure reward only once; daily check once per UTC day; verify statistics.
- Two accounts: request, accept, remove friend; ensure private profile details are not exposed. Ordinary account must fail admin route and admin RPC authorization; verify admin can edit lesson text.
- Confirm email signup/recovery unavailable in normal release; no false success messages. Mobile and desktop: navigation and admin forms.
- Verify no secrets committed, no paid plan enabled, and deployed privacy notice matches actual handling.
- Only after verification mark Sprint 08 complete in docs/ROADMAP.md, commit via PR, pull main and tag `git tag -a v1.0.0 -m "Centsible academic demo release"`; `git push origin v1.0.0`. Create GitHub release if desired. Keep release limitations explicit.

## Rollback
Vercel Deployments: redeploy the previous known-good release; revert code via PR if necessary. Sprint 08 does not change database schema. Do not drop tables or rerun prior migrations. If provider setup fails, existing confirmed password logins remain available. If public email flows are required later, plan a proper email service or alternative provider separately.
