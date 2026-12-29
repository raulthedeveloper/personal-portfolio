# Portfolio content API

Run `dotnet run --launch-profile http` from this folder. Swagger opens at
http://localhost:5163/swagger in Development.

## WordPress-compatible read endpoints

| Frontend environment variable | Route |
| --- | --- |
| NEXT_PUBLIC_PERSONAL_PORTFOLIO_API | /wp-json/wp/v2/personal_portfolio |
| NEXT_PUBLIC_TECH_SKILLS_API | /wp-json/wp/v2/tech_skills |
| NEXT_PUBLIC_TESTIMONIAL_API | /wp-json/wp/v2/testimonials |
| NEXT_PUBLIC_ITEM_API | /wp-json/wp/v2/portfolio_item |
| NEXT_PUBLIC_GALLERY_API | /wp-json/wp/v2/envira-gallery |

Each route returns a bare array. Append `/{id}` for one record (404 if missing).
Set the frontend variables to `http://localhost:5163` plus the corresponding
route and restart Next.js to switch from WordPress. The API must be running
while Next.js fetches data during development and production builds.

`Content/portfolio.json` contains editable placeholder content, loaded at startup.
Restart the API after editing. Replace the profile and three example projects
with real content. Skills and testimonials start empty. Image paths refer to
assets served by the frontend, not by this API.

Contracts preserve uppercase `ACF`, snake_case custom fields, rendered text
objects, image sizes, and `gallery_data.gallery`. The frontend currently expects
JSON-encoded strings for hobbies, aspirations, and features, and space-separated
technology names. Gallery titles must match project titles; the technology icon
gallery is named `Tech Icons`.

This provides the read contract consumed by the current frontend, not the full
WordPress REST API. Pagination, filtering, writes, authentication, and database
persistence are not implemented. Existing frontend component/type errors are
independent of these endpoints.

## Experience API and editor

`GET /api/experience` returns published experience records. In Development,
`/api/admin/experience` supports GET and POST, and
`/api/admin/experience/{id}` supports PUT and DELETE. Administrative routes return
404 outside Development. Add production authentication before expanding access.

Records have `id`, `details`, and `updatedAt`. Details include title, company,
start/end month (`YYYY-MM`), current-role and date-confirmation flags, description,
technologies, responsibilities, achievements, and draft/published status.

Experience is read from and atomically written to `Content/experience.json`.
This store is intended for one API process; use database persistence before
scaling to multiple instances. The records are populated from the approved professional résumé, preserving supplied dates and approximate metrics.

Run `python3 tests/experience_contracts.py` after `dotnet build` to verify CRUD,
validation, draft isolation, persistence, and production restrictions using
isolated temporary data. Set `OpenBrowserOnStart=false` to suppress automatic
Swagger browser opening during automated runs.

## Résumé aggregation and technology relationships

`GET /api/resume` returns `profile`, `experience`, `technologyCategories`,
`technologies`, `education`, and `professionalDevelopment`. Experience includes
only published roles. `GET /api/technologies` supplies the shared catalog used by
the résumé and CMS.

The normalized source records live in `Content/profile.json`, `experience.json`,
`technologies.json`, and `education.json`. Technology IDs are stable relationship
keys. The existing experience display-name field remains compatible with earlier
clients, while requests containing IDs use canonical names from the catalog.

Public profile DTOs deliberately omit phone, ZIP code, and personal email.
No database or EF Core layer is introduced. Restart after catalog edits; profile,
education, and employment changes are read on subsequent requests.

Run `python3 tests/resume_contracts.py` after building to verify public-field
exclusion, supplied dates/metrics, relationships, draft filtering, and earlier
WordPress-compatible read routes.

## One-time technology catalog import

After the existing catalog migrations have been applied, run from `Portfolio.Api/`:

```bash
dotnet run -- --import-technologies
```

Or from the monorepo root:

```bash
dotnet run --project Portfolio.Api -- --import-technologies
```

The normal development launch profile selects Development. The command uses the
existing `ConnectionStrings:PortfolioDb` configuration, including User Secrets;
confirm it identifies the intended PostgreSQL database before importing. The
command exits after the import and never starts the HTTP server or opens Swagger.
Outside Development it refuses to run. Normal API startup never invokes it.

`TechnologyImportService` is scoped, matching `AppDbContext`. It reads
`Content/technologies.json` through the existing `TechnologyCatalogDto` and maps
categories and technologies to the existing EF entities with unchanged IDs.
Validation rejects missing arrays, null records, blank/duplicate IDs, whitespace
in IDs, names outside the required 1–100 character limit, and missing category
references. It rejects invalid input rather than silently trimming or changing it.

Records are compared by ID. Exact ordinal name matches are skipped; technologies
must also have an identical `CategoryId`. A changed name or relationship is a
conflict. No matching-by-name, update, or delete is performed. Unrelated database
records are left alone. Any conflict rejects the whole import before inserting
new records, and reports the record ID and differing field names without dumping
current or incoming values.

All database comparison and insertion work takes place in one Serializable
transaction. Save failures roll back the transaction. Concurrent writers can
cause a transaction failure; resolve the issue and rerun. If a connection fails
while committing, completion can be uncertain, but a rerun safely skips rows that
were already committed.

For empty catalog tables, the current source reports five inserted categories and
36 inserted technologies (41 total). An identical rerun reports zero inserted
and 41 skipped. Output includes per-type and total inserted/skipped/conflicting
counts. On conflicts, insertion counts are zero; other missing rows are withheld.

Exit codes:

- `0`: success, including an unchanged rerun.
- `1`: conflicts or an I/O/database/runtime failure.
- `2`: semantic JSON validation failed, or the environment is not Development.

Database exception details and connection strings are omitted from CLI output.
The importer does not create schema, apply migrations, or run automatically.
The existing API contracts, JSON files, and JSON-backed services remain in place.

### Importer integration tests

With Docker running and the `postgres:17` image already available, run from the
monorepo root:

```bash
python3 tests/run_technology_import_tests.py
```

The runner builds the console test harness, starts its own temporary PostgreSQL
container with random test credentials and a tmpfs data directory, then removes
only that container. It does not use application credentials, containers, or
persistent volumes. The harness also refuses connection strings unless they
identify a loopback database named `portfolio_import_test_*`.

Tests exercise first import, unchanged reruns, partial imports and unrelated
content, category/technology conflicts, malformed and invalid input, rollback
after an actual database constraint failure, CLI counts/exit codes, and the
production guard. Existing migrations are applied only inside the disposable test
database; no new migrations are generated.
