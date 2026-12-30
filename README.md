# Travlr Getaways — Full-Stack Travel Catalog

A coursework-derived travel catalog with two ways to use the same data: visitors browse sample getaways on an Express/Handlebars website, while administrators maintain those trips in an Angular application. MongoDB stores the catalog and accounts; a Node.js API validates changes and enforces permissions.

Originally completed for **CS465 — Full Stack Development** during Phillip Hogan's undergraduate studies at Southern New Hampshire University. This maintained edition preserves the original submission and documents the repairs made during the portfolio audit.

## What you can do

- Browse the public catalog, search by trip or resort, and open a trip's details.
- Sign in as a locally provisioned administrator to add, edit, and delete catalog records.
- Inspect a REST API with validated inputs, distinct traveler and administrator permissions, and bounded error responses.
- Run a disposable demonstration with generated local credentials and three sample trips.

This is a **catalog demonstration**. It does not book travel, process payments, send confirmation emails, or provide real travel offers. The original 2021 departure dates are retained as historical sample data.

## Preview

The running public catalog and administrator workspace, captured by the passing browser checks:

![Public travel catalog](docs/screenshots/public-catalog.png)

![Administrator trip management](docs/screenshots/admin-catalog.png)

[Home, trip detail, editor and mobile screenshots](docs/screenshots/README.md) · [Passing validation run](https://github.com/TheTechGuy-PH4/CS465-Full-Stack-Dev/actions/runs/52686159128)

## Run locally

Use **Node.js 24.24.0** (the version in `.nvmrc`) and npm. Python 3 is needed only for the original-file verification command. On WSL, work from a Linux directory such as `~/MotherLand/travlr-getaways-mean`.

```bash
nvm install
nvm use
npm ci
npm --prefix app_admin ci
npm run setup:env
npm run build:admin
npm run demo
```

Open **http://127.0.0.1:3000** for the public site and **http://127.0.0.1:3000/admin/** for the administrator workspace. Read your generated `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the ignored `.env` file locally; do not commit or share that file. There is no shared default administrator password.

The demo downloads a MongoDB server binary on first use and starts a temporary local database. It requires network access and a platform supported by `mongodb-memory-server`. Its data is discarded when the process exits. Stop it with **Ctrl+C**. No separately installed database is required for this mode.

### Keep changes in your own MongoDB database

With a running MongoDB database, set `MONGODB_URI` in your ignored `.env`, then run:

```bash
npm run seed
npm run admin:create
npm start
```

The seed inserts missing sample codes without overwriting existing trips. Administrator provisioning leaves an existing account unchanged unless explicitly invoked as `npm run admin:create -- --reset`. That option replaces the password and grants administrator access to the configured email; use it deliberately. Back up an existing database before using the maintained application. Legacy coursework passwords are not automatically migrated.

### Work on the Angular interface

Run `npm start` from the repository root with MongoDB available. In another terminal, run `npm --prefix app_admin start` and open http://localhost:4200. The development proxy forwards API and image requests to the server on port 3000. The production build is served by Express under `/admin/`.

## How the parts connect

| Part | Responsibility |
|---|---|
| Public website | Express renders catalog pages with Handlebars and escapes catalog text. |
| Administrator interface | Angular forms and routing provide catalog editing after sign-in. |
| REST API | Express validates requests, reads the current account role, and authorizes writes. |
| Shared trip service | Supplies both public pages and API responses from the same MongoDB records. |
| MongoDB / Mongoose | Stores trips and accounts with unique trip codes and email addresses. |

The maintained stack uses **Angular 22, Express 5, Node.js 24, and Mongoose 9**. Exact dependencies are pinned in the two lockfiles. See [architecture](docs/ARCHITECTURE.md) and [API reference](docs/API.md).

## Verify the project

```bash
npm run audit:originals
npm test
npm run build:admin
npx playwright install --with-deps chromium
npm run test:e2e
npm audit --omit=dev
npm --prefix app_admin audit --omit=dev
```

Tests use disposable databases and fixture accounts. They do not connect to `MONGODB_URI` or edit your persistent catalog. Browser checks cover the public pages, actual administrator create/edit/delete requests, access restrictions, session behavior, and mobile layout. [Validation notes](docs/VALIDATION.md) distinguish local checks from GitHub Actions evidence.

## What changed after the course

The audit corrected trip-code routing, a broken server-side request, obsolete framework APIs, missing bearer authentication on writes, administrator permission checks, and error paths that could leave requests unanswered. It also replaced the Angular 6 toolchain, introduced repeatable setup and tests, and refreshed the public and administrator interfaces.

All **147 files** from the original `main` snapshot remain byte-for-byte in [`archive/coursework/`](archive/coursework/), with hashes in the [original artifact manifest](docs/original-artifacts-manifest.json). The existing Git history and course branches are retained. Do not install or deploy the archived dependency trees.

- [Audit findings](docs/AUDIT_FINDINGS.md)
- [Class-to-maintained change record](docs/CLASS_TO_MAINTAINED_CHANGES.md)
- [Engineering log](docs/ENGINEERING_LOG.md)
- [Attribution and asset provenance](NOTICE.md)

## Scope and limitations

Administrator sessions last at most one hour and live only in browser memory; reloading the page signs the administrator out. Signing out clears the browser's copy of the token, while an issued token remains valid until expiry unless the account is removed or its role is revoked. Public registration creates a traveler account with no catalog-writing permission. The public listing returns at most 100 matching trips; pagination is outside this small demonstration's scope.

The default server binds to loopback. This repository is a maintained educational portfolio application, not a claim of production certification. A hosted deployment needs environment-specific HTTPS, database access controls, operational logging, backup and account-recovery policies, and appropriately configured request limits. No hosted deployment is included.
