# Portfolio frontend

React + TypeScript on the existing Next.js 10 Pages Router. See the monorepo
README for setup, debugging, API contracts, and development-only CMS access.

```bash
npm run typecheck
NODE_OPTIONS=--openssl-legacy-provider npm run dev
NODE_OPTIONS=--openssl-legacy-provider npm run build
```

Public pages use shared components in `components/portfolio` and the design
system in `styles/portfolio.scss`. CMS components are in `components/cms`.
Experience content is loaded server-side from the .NET API; CMS requests pass
through `pages/api/cms/experience/[[...id]].ts`.

Experience data now contains the approved professional employment history. Skills labeled
Learning represent current exploration rather than verified professional use.

The `/resume` page consumes `GET /api/resume`. Its professional content comes
entirely from the API. The page supports responsive timelines, categorized
technology badges, education, professional development, and browser printing.
Technology relationships use shared IDs, including when a role is edited through
the CMS. A public PDF download is intentionally deferred pending separate approval.
