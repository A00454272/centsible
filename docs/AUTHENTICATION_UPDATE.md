# Password signup and username login

Apply `docs/backend/07-username-login.sql` once. It changes no user rows, roles or existing learning records. Do not add `centsible_auth_private` to exposed schemas. The privilege test must show false, false, true. Review Supabase Security Advisor. The restricted RPC is called only from the server using a secret key; the key is powerful and bypasses RLS. Never give it to a browser, commit it, share it, or expose it to untrusted preview deployments. Normal password validation uses the ordinary Supabase client.

## Local and production environment
- Keep existing public Supabase URL/key and site origin.
- `SUPABASE_SECRET_KEY` = a dedicated `sb_secret_...` key from Supabase Settings > API Keys. Store only in ignored `.env.local` and Vercel Secret (production; use a separate test project for previews).
- `CENTSIBLE_ENABLE_PASSWORD_SIGNUP=true` enables direct signup UI and server action.
- `CENTSIBLE_ENABLE_EMAIL_FLOWS=false` keeps self-service recovery disabled.
- Keep Supabase email confirmation ON for the public/shared project. Google enrollment followed by Profile > Set or change account password needs no SMTP. Sign in with Google again if the 10-minute recent-OAuth requirement expires. Finish onboarding to choose a username. Existing confirmed password accounts can use either their email or their case-insensitive public username. Unknown usernames and incorrect passwords receive the same generic error.
- For direct email signups with confirmation ON, a working email delivery method is still required. The built-in mail service is restricted; the registration flag does not fix delivery. Add exact local and production `/auth/confirm` redirect URLs if using verified email signup. Do not turn off email confirmation on the live/shared project: this implicitly confirms addresses and can allow identity squatting or unsafe linking with Google. If a separate isolated demo project has no real accounts/data, its owner may disable Confirm email for controlled tests; use dummy addresses and do not open the project to public registration. Restore confirmation before public use and do not migrate unverified test identities.

## Verification
1. `npm run lint`, `npm run build`, `npm run dev`.
2. Existing confirmed account: sign in by email and by username (case-insensitive; underscores are literal). Check wrong password and unknown username generic failure.
3. New Google account: sign up, finish onboarding, open Profile > Set or change account password within 10 minutes of OAuth. Save a password, log out, sign in by email and username. Verify same profile and progress. Test the expired-session guard and ensure a normal password-only session cannot use this route to reset a password.
4. Direct signup: with email confirmation enabled, confirm mail delivery using an authorized test address; otherwise test direct signup only in isolated demo project. Recovery should remain disabled. Check ordinary user cannot access login lookup via Data API (SQL privilege test).
5. Deploy via PR and add the secret in Vercel production environment before redeploying. Keep email confirmation ON on live/shared projects. Do not print or send secret keys.

Rollback: revert patch and remove new secret from deployment configuration; disable password signup flag. Existing accounts and passwords remain. To remove the unused lookup, drop public.login_email_for_username(text), then centsible_auth_private.login_email_for_username(text), then the now-empty schema; do not drop any existing tables.
