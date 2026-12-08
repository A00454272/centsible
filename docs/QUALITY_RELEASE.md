# Final quality-improvement branch

Baseline: GitHub main `91896c6f64f1e848af16cba848b1ccdb3a059490`.
Branch: `feature/final-qa-improvements`. No new npm dependencies, services or SMTP.

## What changed

- F-01: clickable streak badge, UTC monthly activity calendar with previous/next controls and current streak milestones. Existing owner-only `daily_activity` rows determine activity; no new reward rules.
- F-02: clickable balance, paginated reward ledger sourced from `reward_transactions`. Virtual cents have no real monetary value or redemption functionality.
- F-03: a confirmation page with Confirm logout and Cancel. Existing authenticated server actions and no-store proxy remain in place; browser Back and session invalidation still require testing.
- F-04: goal visibility is private by default. An owner can explicitly share the current goal with accepted friends, revoke sharing, and changing the goal clears consent in a database trigger. Discovery/pending requests never return shared goals.
- F-05: recommend a level for the selected financial goal; preserve sequential unlocks and the original winding path. No automatic reordering or unlocking. Recommendations use the seeded level IDs, even when an administrator renames a level.
- F-07: password-only or linked accounts can change a password by reauthenticating with their current password. Google-only accounts keep the recent-Google-session setup flow. Password recovery stays disabled.
- F-08: read-only permission audit; verify Vercel secret settings and runtime isolation as release gates.
- F-09: copy reflects no email verification for this demonstration. F-06 (email ownership/Google account linking) deliberately remains unresolved, per scope; use only controlled demo accounts. Do not promote this configuration as secure for arbitrary public users.
- F-10: per-requester database transaction lock before pair lock prevents simultaneous requests exceeding the existing 30 outgoing pending request cap (normal READ COMMITTED RPC transactions).
- F-11/12/13: regression and staging gates below. Admin scope remains visibility-only; new curriculum is append-only, published answers immutable. Do not test mutations on shared production data.

## Apply in order

1. Create branch from main; extract files to project root. Do not overwrite `.env.local`. Check `git diff` before committing.
2. Back up data. In an isolated Supabase development project, apply migrations 01,02,03,04,06,07 in order if not already applied. `05-release-audit.sql` is read-only. Run `08-quality-improvements.sql` once. This adds one column and replaces two private functions, plus a privacy trigger. It is additive and compatible with the old deployed client. Do not rerun older initialization scripts on an existing database.
3. Run `09-quality-audit.sql` and inspect its output, plus Supabase Security Advisor. Do not disable RLS. Verify `anon_lookup=false`, `learner_lookup=false`, `server_lookup=true`, all four access checks false and sharing defaults false. Audit output is not proof of runtime policy behavior.
4. Local `.env.local` must target the intended test project. Preserve `CENTSIBLE_ENABLE_PASSWORD_SIGNUP=true`, `CENTSIBLE_ENABLE_EMAIL_FLOWS=false`, existing publishable key and server-only secret key. Keep email confirmation disabled for this academic configuration. Google test OAuth credentials/callbacks must match the test project if using a separate project.
5. Run `npm run lint`, `npm run build`, `npm run dev`. Test the cases below. Never put a Supabase secret into a NEXT_PUBLIC variable, browser bundle, console log, GitHub workflow or committed file. Use Vercel Secret for SUPABASE_SECRET_KEY; production only, unless a trusted isolated preview is explicitly configured.
6. Apply migration 08 to the live DB before deploying the code; old client remains functional. Run audit 09 again. Push branch, merge after CI success, verify Vercel production deploy and read-only smoke checks.

## Focused acceptance and regression checklist

Record actual result and evidence in the existing expanded QA workbook. All outcomes below are expected, not observed. Two ordinary test learners A/B and an admin are required; use a disposable environment for data changes.

| Case | Expected result |
|---|---|
| Q01 Calendar from Path/Profile | Opens private monthly activity calendar; recorded days marked; today and inactive days distinguishable. |
| Q02 Month navigation | Previous and next months show correct dates; future month not linked. |
| Q03 Streak milestones | Current streak determines milestone status; no reward change. |
| Q04 Reward history | Own 10-cent lesson/5-cent daily rewards displayed with UTC timestamps; total matches profile. |
| Q05 Reward privacy/pagination | Own records only; no redemption or writes; next/previous works with >25 records. |
| Q06 Logout cancel | Cancel returns without signing out; learner data stays accessible. |
| Q07 Logout confirm/back | Logout redirects to login; reopening/refreshing protected routes after Back fails authentication. Check browser cache behavior separately. |
| Q08 Goal recommendation | Changing goals changes recommended level, never unlocks locked prerequisites. |
| Q09 Goal sharing default | A's goal is absent in B's accepted-friend profile until A opts in. |
| Q10 Sharing consent | A opts in, B sees goal after reload; discovery and pending requests never see it. |
| Q11 Revoke/change goal | A opts out or changes goal; B no longer sees it after reload. |
| Q12 Direct privacy checks | B cannot directly select/update A's user_goals, reward_transactions or daily_activity. |
| Q13 Password change | With correct current password and valid matching new password, password login works with new credentials; old password rejected. |
| Q14 Wrong current password | Existing password remains unchanged; no password mutation. |
| Q15 Password input validation | Mismatch/short/same passwords rejected; unauthenticated access rejected. |
| Q16 Google setup | Verified Google user with recent OAuth session can set password; stale OAuth session requires re-login. |
| Q17 No-email signup | New disposable password account immediately signs in; no verification mail. |
| Q18 Username/email regression | Both identifiers work; case-insensitive username; wrong password rejected. |
| Q19 Friend request quota | In isolated DB, use 29 outgoing pending requests and attempt two requests to distinct targets concurrently. At most one succeeds and total pending remains <=30. |
| Q20 Admin access and tree | Existing admin can open level/lesson toggles; ordinary learners cannot open admin or invoke privileged RPCs. |
| Q21 Dynamic curriculum | In isolated DB, create a named new level, append valid lesson, verify path/profiles and previous rewards. Check duplicate names and invalid options. |
| Q22 Daily questions | Add/edit scheduled questions; today's question and published answer keys remain unchanged. |
| Q23 Admin directory | Hide/restore test learner, verify discovery behavior and existing friendship unaffected. |
| Q24 Deployment security | Verify migration grants, RLS, secret is server-only, protected route cache headers, CI success and prod login smoke tests. |

Continue through the other cases in the 101-case QA workbook as appropriate. Keep actual results blank until executed, and update expected results for the intentionally changed workflows. Email verification and OAuth linking risks remain an explicit exception, not a pass.
