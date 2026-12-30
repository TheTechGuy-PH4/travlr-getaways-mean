# Engineering development record

## 2026-12-29 — Coursework preservation and maintained rebuild

- Source main: `f67660cb7170e2617148e9d0814f14cd28480824`.
- Preserved 147 original files and a byte/hash manifest, including the original reflection, templates, image assets and historical dependency manifests.
- Retained the MEAN stack and separated later maintenance from the original submission.
- Corrected routing, server-rendering, authentication, authorization, validation and error handling.
- Modernized Node/Angular/Express/Mongoose APIs and locked both install trees.
- Replaced an obsolete Handlebars wrapper with a small adapter around maintained Handlebars; removed unused deprecated dependencies.
- Added generated local credentials, non-destructive seeding, deliberate administrator provisioning and a disposable demo database.
- Added 24 database-backed application checks and five desktop/mobile browser workflows.
- Local API checks passed with an explicit MongoDB 7.0.24 override; Angular built and both production advisory scans reported zero findings.
- Browser execution is delegated to ordinary GitHub Actions infrastructure because the editing workspace blocks Chromium startup. See `VALIDATION.md` for the exact limitation.
- Proposed repository name: `travlr-getaways-mean`; visibility stays private.

CI evidence and screenshot provenance are recorded after the remote checks complete.

## Completed remote application validation

- Application commit: `f465106200762cc478935d832862b9940a4e32b9`.
- [GitHub Actions run 52686159128](https://github.com/TheTechGuy-PH4/CS465-Full-Stack-Dev/actions/runs/52686159128): success.
- All 24 API checks passed against the default MongoDB 8.3.16; all five Playwright browser workflows passed.
- Locked server/frontend installs, production advisory scans, original preservation and Angular build passed.
- Retrieved seven unaltered browser screenshots from artifact `18214670287`; desktop and mobile screens were visually inspected.
- Added README previews and machine-readable validation/screenshot provenance. No application source changed after the passing application run.
- Original main history remains the ancestor of the maintained branch; repository visibility is unchanged.
