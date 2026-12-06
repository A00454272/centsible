# Centsible

A full-stack gamified financial literacy application.

## Implemented in Sprints 01–05
- Email/password registration and login, protected routes and persistent profiles.
- Financial goal selection and learner navigation.
- Five learning levels, ten lessons and interactive quizzes.
- Daily Quick Check, virtual cents, streaks and sequential progression.

## Planned
- Friends, account settings and administration.
- Final integration, authentication verification and deployment.

## Technology
Next.js, React, TypeScript, Tailwind CSS, Supabase Auth and PostgreSQL.

## Local development
1. Run `npm ci`.
2. Create `.env.local` containing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for your development project. Never commit this file.
3. For a fresh database only, run SQL scripts 01, 02 and 03 in order in the Supabase SQL Editor. Do not rerun them against an already initialized database.
4. Run `npm run dev` and open http://localhost:3000.
5. Run `npm run build` and `npm run lint` before merging.

## Documentation
- [Roadmap](docs/ROADMAP.md)
- [Backend setup](docs/backend/README.md)
- [Onboarding](docs/backend/02-onboarding.md)
- [Learning and gamification](docs/backend/03-learning-gamification.md)

## Known limitations
Email confirmation callback and password recovery still need end-to-end verification. The free built-in Supabase email service has recipient and rate restrictions. Production redirect URLs, authorization checks and deployment are outstanding. Financial goals are stored but do not yet change lesson ordering. Virtual cents are educational points, not money.
