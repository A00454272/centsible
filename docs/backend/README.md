# Backend setup — Centsible

For a fresh database only, run `01-auth-schema.sql`, `02-onboarding.sql`, `03-learning-gamification.sql`, `04-social-admin.sql` in order. Existing installations must not rerun these scripts. Keep both private schemas out of the Data API. No new migration for Sprint 08.

Use `.env.example` as a template, never commit `.env.local` or secret keys. Configure Google OAuth and exact redirect URLs as described in [deployment](../DEPLOYMENT.md). Keep email confirmation enabled; do not disable new user sign-ups globally because Google onboarding needs them. Existing confirmed password accounts are supported. Email registration/recovery UI and actions are disabled by default; optional controlled test mode does not change Supabase's underlying email limitations or disable its direct API signup endpoint.

Use the read-only `05-release-audit.sql` to inspect grants/RLS/functions, then check Supabase Security Advisor and test two separate accounts. Only a trusted SQL administrator assigns admin roles. Never expose service-role keys.

### Curriculum expansion

After the original schema scripts, run `06-dynamic-levels.sql` once. See `06-dynamic-levels.md`. The updated `05-release-audit.sql` is read-only.

## Final quality improvements

Apply `08-quality-improvements.sql` after `07-username-login.sql` on an existing database. It adds opt-in goal sharing, clears consent when the goal changes, and serializes outgoing friend requests. Run `09-quality-audit.sql` for read-only checks. See [Quality release guide](../QUALITY_RELEASE.md).
