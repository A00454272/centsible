# Centsible - Development Roadmap

## Project Goal
Build a production-ready gamified financial literacy
application with real authentication, backend, database,
interactive learning, rewards and social features.

## Technology Stack
- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- GitHub
- Vercel

## Development Sprints

- [x] Sprint 01 - Project Foundation
- [x] Sprint 02 - Backend, Database and Authentication (core implementation; email issues deferred)
- [x] Sprint 03 - UI, Navigation and Onboarding
- [x] Sprint 04 - Learning Path, Lessons and Quizzes
- [x] Sprint 05 - Gamification and Progress
- [x] Sprint 06 - Profiles and Friends
- [x] Sprint 07 - Administration
- [ ] Sprint 08 - Final Integration and Deployment

## Additional Requirements

## Open Questions

## Known Issues

## Future Improvements

## Git Workflow
1. Pull latest main.
2. Create feature branch.
3. Implement sprint.
4. Verify essential functionality.
5. Commit changes.
6. Push feature branch.
7. Create pull request.
8. Merge into main.
9. Pull updated main.

## Development Principles
- Prioritize complete functionality.
- Minimize unnecessary testing.
- Maintain essential security checks.
- Keep credentials outside Git.
- Update roadmap when requirements change.

## Sprint 08 release gate
- [ ] Google OAuth verified locally and on deployment.
- [ ] GitHub CI passes.
- [ ] Read-only database audit and two-account authorization checks pass.
- [ ] Vercel deployment verified and tagged v1.0.0.

## Known limitations
- No SMTP: public email confirmation and self-service password recovery deferred. Google recovery is external.
- Google provider setup and deployment must be completed by the operator.
- Free-tier quotas and non-commercial hosting conditions apply.
