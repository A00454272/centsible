# Sprint 03 - Onboarding
Run 02-onboarding.sql once in the existing Centsible development Supabase project. Do not rerun 01-auth-schema.sql. The migration adds a read-only catalog and an owner-scoped goal record. Existing users and profiles are unchanged.

After sign-in, /dashboard routes incomplete profiles to profile setup, then /financial-goal, then /path. Existing profiles skip setup. Learners can edit their goal and profile. Navigation pages require an authenticated, onboarded learner. Rewards, lessons and friends are explicitly marked as upcoming instead of showing fake user data.

No new packages are needed. Sprint 02 auth actions, proxy, callback and environment are not replaced. Email delivery and PKCE callback remain deferred release blockers. No custom SMTP is required for this sprint.

Verify: run npm run build and npm run lint, sign in using the existing account, select a goal, navigate to Profile, refresh and confirm persistence. Inspect user_goals in Supabase and review Security Advisor.
