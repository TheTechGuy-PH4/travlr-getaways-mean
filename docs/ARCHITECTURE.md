# Application architecture

A visitor asks Express for `/travel`. Express calls the shared trip service, reads MongoDB through Mongoose, and renders a Handlebars page. There is no HTTP request from the server back to itself.

An administrator opens `/admin/`, where Express serves Angular's production build. Angular reads `/api/trips`, submits validated changes to that API, and attaches its in-memory bearer token only to relative `/api/` requests. The API checks the signed session and looks up the current database account on every protected request. A route guard improves navigation; the server role check enforces permission.

| Directory | Contents |
|---|---|
| `app_api/` | Configuration, schemas, validation, password service, catalog service and REST routes |
| `app_server/` | Public templates and a small adapter around maintained Handlebars |
| `app_admin/` | Standalone Angular application, typed HTTP services, guarded routes and forms |
| `public/` | Public CSS and original, byte-identical course image assets |
| `scripts/` | Environment setup, seed, administrator provisioning and disposable demo |
| `test/` | Database-backed API checks and browser workflows |
| `archive/coursework/` | Entire original main snapshot, preserved without modification |

## Runtime boundaries

`createApp` accepts database models and configuration, so tests can supply isolated resources. `bin/www.js` connects before listening and closes the HTTP listener and database on termination. Configuration rejects a missing or short signing secret. Bodies are limited to 32 KB. CORS permits explicitly configured development origins; it is not the authorization mechanism.

Passwords use Node's asynchronous scrypt API with independent random salts. Sessions use the established `jsonwebtoken` library with a fixed accepted algorithm, issuer, audience and one-hour lifetime. Newly registered accounts are travelers. Administrator creation/reset is a local command, not a public role-selection field.

Catalog inputs have bounded strings, explicit fields, valid calendar dates, nonnegative prices with at most two decimal places, and local image names. Trip codes are immutable during edits. Search is treated as literal text. Descriptions are plain text and escaped on both interfaces. API responses omit credential fields and sanitize unexpected server failures.

## Database compatibility

The maintained `trips` and `users` collections retain familiar course names, but the maintained account model uses a new `passwordHash` field and explicit roles. Existing coursework password records are not silently upgraded. Provision/reset the intended administrator explicitly after backing up an existing database. Course descriptions containing HTML will display as text rather than execute markup.

Tests and the disposable demo default to MongoDB 8.3.16. `MONGOMS_VERSION` can explicitly select a supported alternate binary for a local environment; record that change when reporting validation. A persistent database's version is controlled by its operator, not by the test dependency.
