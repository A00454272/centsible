# Sprint 04 + 05 — Learning and gamification

Run 03-learning-gamification.sql once in the existing Supabase development project's SQL Editor, after migrations 01 and 02. It is transactional. Do not add the private schema to exposed API schemas. All public tables have RLS and explicit read-only authenticated grants. Answer keys are in a non-exposed schema. The authenticated RPC wrappers call internal functions that validate the user, sequential unlocks and choice; they use fixed rewards and transactional writes. No service key or new package is needed.

- 5 levels, 10 lessons (2 each), 1 question per lesson; retry until correct.
- 7 daily questions rotate by UTC date; one attempt per day.
- First correct completion earns 10 virtual cents; correct daily answer earns 5. Duplicate requests cannot award twice.
- A valid quiz or daily submission counts as activity, even if incorrect. A streak counts consecutive UTC days including today or yesterday. Virtual cents are points only.
- Existing profiles and goals are unchanged. Path and Profile now show real statistics. Friends and content administration remain for later sprints.

Essential checks: run npm run build and npm run lint. Sign in, verify a locked lesson cannot be opened, complete lesson 1, confirm 10 cents and lesson 2 unlocked, revisit the completed lesson without another reward, answer today's daily check once, refresh and verify results and totals persist. In Supabase, verify rows in lesson_results, daily_results and reward_transactions. Check Security Advisor; confirm centsible_learning_private is not in exposed schemas. Do not release until authentication recovery and authorization are reviewed.
