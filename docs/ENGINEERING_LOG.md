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
