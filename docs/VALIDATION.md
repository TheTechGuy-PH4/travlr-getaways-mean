# Validation record

Maintained edition, 2026-12-29 (America/Phoenix).

| Check | Evidence and scope |
|---|---|
| Original preservation | 147 archived files verified against original byte counts and SHA-256 values; reused images also match |
| API and application behavior | 24 checks passed locally with disposable MongoDB 7.0.24 and Node.js 24.24.0 |
| Angular production build | Built successfully with Angular 22 and TypeScript 6 |
| Production dependencies | Both root and Angular production dependency audits reported zero known advisories at the audit time; this is a changing registry result |
| Browser validation | GitHub Actions runs real Chromium workflows and retains screenshots and failure traces |

Local infrastructure limitation: MongoDB 8.3.16 could not start in the restricted editing workspace because its allocator needs CPU topology information unavailable there. An explicit `MONGOMS_VERSION=7.0.24` override was used for local API checks. Chromium was also blocked before page execution by the workspace's Unix-socket restriction; no local browser pass is claimed. CI uses the default MongoDB 8.3.16 and an installed Playwright Chromium on an ordinary Ubuntu runner.

The local build and API checks do not substitute for browser verification. Refer to the exact GitHub Actions run linked in the engineering log for the final browser outcome. No persistent user database or production deployment was exercised. Archived dependencies are evidence only and are excluded from maintained installs and advisory claims.
