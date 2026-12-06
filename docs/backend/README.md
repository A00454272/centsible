# Sprint 02 — Auth and database foundation

1. Run `01-auth-schema.sql` once in a new Supabase development project.
2. Enable email/password sign-ups and email confirmation. Set minimum password length to 12.
3. Set Authentication URL configuration Site URL to `http://localhost:3000` for local development.
4. Update Confirm signup email template link to:
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
5. Update Reset password email template link to:
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
6. In project root, `.env.local` must contain `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
7. Disable `cacheComponents` in the existing `next.config.ts` for this sprint (request-specific authenticated routes).
8. Install packages: `npm install --save-exact @supabase/supabase-js @supabase/ssr server-only`.
9. Run `npm run build`, then `npm run dev`.

No service role key is needed. Do not commit .env.local. Default Supabase email delivery is restricted; use an organization member email for development or configure custom SMTP.

Email login only in Sprint 02; username is a profile handle. Financial goals, learning content, rewards, friends, admin and full design are implemented in following sprints. No role row means learner; role elevation is database-admin only. Profile rows are initially private to the owner; a controlled discovery policy will be introduced with friends.
