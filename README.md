# Personal Portfolio

A monorepo for Raul Rodriguez’s portfolio and its ASP.NET Core content API.

- `personal-portfolio/`: Next.js + React + TypeScript public site and local CMS.
- `Portfolio.APi/`: .NET 10 API and file-backed content persistence.
- `.vscode/`: individual and combined debug configurations.

## Run locally

Open this folder in VS Code, select **Portfolio: Full stack**, and press F5.
The recommended C# extension, Google Chrome, .NET 10, Node.js, and npm are required.

Or use separate terminals from this folder:

```bash
dotnet run --project Portfolio.APi --launch-profile http
```

```bash
NODE_OPTIONS=--openssl-legacy-provider npm --prefix personal-portfolio run dev
```

The OpenSSL option supports the existing Next.js 10 / webpack toolchain on modern
Node.js. Do not start a terminal server and an F5 server on the same port.

- Public portfolio: http://localhost:3000
- Experience editor: http://localhost:3000/admin/experience
- API / Swagger: http://localhost:5163/swagger

## Pages

The public site includes Home, Experience, Skills, Engineering Lab, About, and a
printable Resume. Old `/AllProjects` routes redirect to Engineering Lab.
The inventory panel is an in-memory browser demo; it resets on navigation.

## Content and publishing

The experience editor searches and filters roles, supports technologies and
contribution lists, and saves drafts or publishes records. Published roles appear
on Home, Experience, and Resume on the next request. Drafts are private to the
local CMS. Dates remain unconfirmed until explicitly confirmed in the editor.
Published experience is populated from the approved professional résumé, including overlapping employment periods and the supplied approximate metrics.

Experience is saved atomically in `Portfolio.APi/Content/experience.json` and
survives API restarts. This single-process file store is an initial persistence
implementation; PostgreSQL is planned. Other CMS collections currently provide
read-only previews of the existing WordPress-compatible content library.

CMS requests use a same-origin Next.js API proxy. Administrative API operations
are enabled only in ASP.NET Core Development, and the frontend proxy is enabled
only in Next.js development. Authentication must be added before enabling a
production CMS. The public experience endpoint is `GET /api/experience`.

The frontend derives its API origin from `PORTFOLIO_API_URL`, or the existing
`NEXT_PUBLIC_PERSONAL_PORTFOLIO_API` URL. See `personal-portfolio/.env.example`.
Keep local environment files out of Git. The original WordPress-compatible read
controllers remain available for the older content collections.

## Verify

```bash
dotnet build Portfolio.APi
python3 Portfolio.APi/tests/experience_contracts.py
npm --prefix personal-portfolio run typecheck
NODE_OPTIONS=--openssl-legacy-provider npm --prefix personal-portfolio run build
```

API contract tests use isolated temporary content and local API processes. They
cover validation, draft visibility, CRUD, persistence, and production restrictions.
The public pages render on the server, so a production build does not require a
running content API. A missing API displays an explicit unavailable state.

## Dynamic résumé

`GET /api/resume` aggregates the public profile, published experience, centralized
technologies, education, and professional development. `/resume` renders this
response server-side without professional content embedded in React components.

- `Portfolio.APi/Content/profile.json`: public name, title, location, and summary.
- `Portfolio.APi/Content/experience.json`: published/draft employment records.
- `Portfolio.APi/Content/technologies.json`: stable technology and category IDs.
- `Portfolio.APi/Content/education.json`: education and professional development.

Experience uses `technologyIds` relationships. Existing APIs retain the
`technologies` display-name array for compatibility; IDs determine canonical
names. The CMS selects names from `GET /api/technologies` and saves IDs. Unknown
IDs are rejected. JSON storage remains in place; database/EF Core/Docker setup
is deferred. A future relational implementation can preserve these DTOs and IDs.

The résumé preserves the supplied employment overlaps, approximate quantities,
and education status. Only public profile fields are serialized. Phone, ZIP
code, and personal email are excluded from public DTOs. Browser printing is
supported; no publicly downloadable PDF is generated or published.

Profile, education, and experience are read on each request. Restart the API
after changing the technology catalog. For changes to the .NET code, restart
**Portfolio: Full stack** to load the rebuilt API.

Additional contract tests:

```bash
python3 Portfolio.APi/tests/resume_contracts.py
```
