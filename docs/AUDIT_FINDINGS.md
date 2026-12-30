# Coursework audit findings

Audited source: `f67660cb7170e2617148e9d0814f14cd28480824`, the original main snapshot of `TheTechGuy-PH4/CS465-Full-Stack-Dev`. This is a code audit and maintained rebuild, not evidence that the historical application was executed successfully in its original environment.

| Original finding | Effect on the project | Maintained correction |
|---|---|---|
| Trip route used `/trips/tripCode` without a parameter colon | Requests for a particular trip could not match the intended route | Parameterized route with present/missing-record tests |
| Public controller called `requrest` and used HTTPS for a local HTTP server | Public trip loading could fail before rendering | Shared database-backed service; no self-HTTP request |
| JWT middleware import/configuration did not match the installed API | Protected requests could fail during setup or authentication | Explicit library verification and database account lookup |
| Angular writes omitted bearer credentials | Signed-in edits were not reliably authenticated | Scoped HTTP interceptor and tested browser editing |
| Registration and login were not separated from administrator permission | Any account could be treated as a catalog editor | Traveler-by-default registration and server-enforced administrator role |
| Some error middleware did not respond or call the next handler | Unexpected failures could leave a browser waiting | Centralized bounded error responses and failure-path tests |
| Angular 6, deprecated HTTP APIs, callback-based Mongoose use and deprecated server dependencies | Modern installs and maintenance were fragile | Locked Angular 22 / Express 5 / Mongoose 9 toolchain |
| Trip selection depended on browser storage rather than a route identifier | Deep links and editing state could become inconsistent | Explicit trip-code routes and typed response models |
| Descriptions could be rendered as raw HTML | Catalog content could be interpreted as executable markup | Plain text with template escaping, checked with stored script-like content |
| Weak historical password configuration and no role lifecycle | Account handling was unsuitable for the maintained editor | Standard asynchronous salted password hashing and deliberate local provisioning |
| No repeatable integration or browser test suite | Successful installation did not prove useful workflows | Disposable database tests, built Angular UI, browser workflows and CI |

The course template and imagery have third-party provenance. The maintained documentation credits that material rather than claiming that the entire product was independently designed from scratch. Original image bytes and the whole submission snapshot remain verifiable.

The audit covered the original main files and the maintained application. Other historical branches remain in GitHub; no claim of a complete all-history secret review or independent penetration test is made. Repository visibility remains private.
