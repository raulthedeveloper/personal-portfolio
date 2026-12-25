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
