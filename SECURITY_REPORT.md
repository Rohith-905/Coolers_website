# Security report

## Confirmed vulnerabilities fixed

- SQL injection in registration, login, and invoice stock lookup was replaced with bound parameters and input validation.
- Business-data APIs now require an 8-hour HS256 bearer token. Passwords use bcryptjs hashing; invalid login responses do not reveal whether a username exists.
- Database settings and signing secret come from environment variables. Production startup requires a `JWT_SECRET` of at least 32 bytes. Password input is validated against bcrypt's 72-byte UTF-8 limit to avoid silent truncation. The former embedded DB password value is not repeated here; rotate it if it was ever real.
- JSON request size is capped at 1 MiB. CORS uses exact configured origins. Responses add content-type, frame, referrer, and permissions policy headers, plus HSTS in production.
- Inventory, invoice, and due-balance writes run in a MySQL transaction with row locks, rollback on stock conflict, and duplicate invoice handling.
- Server errors return generic bodies. Frontend no longer stores plaintext passwords and sends bearer tokens through the shared API client.
- Removed a customer-history debug log that exposed the complete selected invoice object, including identifying and purchase details, in the browser console.
- `npm audit` reports 0 backend dependency advisories and 0 frontend production dependency advisories. Full frontend dev/build dependencies report 30 advisories (9 low, 3 moderate, 17 high, 1 critical); the critical `websocket-driver` is in CRA's development-server chain. A forced automatic fix proposes invalid `react-scripts@0.0.0`, so it was not applied.

## Remaining considerations

- JWTs are stored in browser local storage. An XSS flaw could expose them. Use same-site, HttpOnly, Secure cookies before exposing the app to untrusted users, with matching CORS and CSRF controls.
- All registered accounts can access all business records. No role/tenant model exists in the schema, so finer authorization was not inferred.
- There is no rate limiter, email verification, password reset, or lockout policy. Use infrastructure rate limiting and HTTPS in deployment.
- Replace Create React App before exposing its development server or relying on the toolchain in untrusted build environments.
- Updated SQL defines `authentication.username` as a primary key for new database setups. Existing databases are not migrated automatically; check for duplicates and review a safe migration before merging.
- No penetration test or production environment review was performed.
