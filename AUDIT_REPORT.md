# Repository audit report

## Scope and baseline

- Repository: `Rohith-905/Coolers_website`
- Audited baseline: remote `main` commit `5a8ddee8a98112b86f0c439ac06faf547fdc3824`
- Audit branch: `fix/comprehensive-website-audit`
- Architecture: React 18 / Create React App frontend, Express 4 / Node.js backend, MySQL persistence.
- Main flows: login/registration; inventory listing and stock-in; customer/vendor invoice entry; invoice history; due-balance reports.
- Repository has no backend tests at baseline, no `.github/workflows` directory, and no GitHub Actions runs were reported at audit time.
- Local checkout was initially empty and contained no pre-existing work to preserve.

## Confirmed findings

The detailed severity, root cause, fix, and evidence are listed in `ISSUE_TRACKER.md` and `SECURITY_REPORT.md`. Twenty-four confirmed issues are recorded: ten P1, twelve P2, and two P3. Twenty-three are fixed. One P2 issue remains: the Create React App dev/build toolchain has unresolved npm advisories, including a critical development-server dependency; production dependency audits are clean. A follow-up state-flow review also found a customer-balance race, search results derived from already-filtered state, a duplicate stock-submit window, a pre-load autocomplete crash, stale invoice-item totals, invoice data logged to the browser console, phone usability/deployment defaults, an incomplete fresh-install schema, and invoice advance/total consistency defects; targeted fixes and regression coverage are included where applicable.

## Implemented scope

- Replaced SQL concatenation with parameterized queries and input checks.
- Added signed, expiring bearer-token authentication and protected all business-data routes.
- Replaced the single DB connection with a bounded MySQL pool and transaction-based invoice/stock changes.
- Added correct invoice-type selection, explicit insufficient-stock responses, duplicate-invoice handling, and consistent due-balance updates.
- Added request-size limits, CORS origin allowlisting, basic security headers, and generic server-error responses.
- Added a shared frontend API client, fixed the registration route, removed local password storage, and corrected duplicate stock-form submission.
- Re-audited asynchronous and derived UI state: guard stale balance/history responses, fetch invoice balances at print time, derive search results from source data, block duplicate stock submissions, initialize lookup data safely, and recalculate edited line totals.
- Added mobile drawer navigation and responsive inventory, invoice-entry, customer-card, report, and invoice layouts; added Coolers app metadata/icons.
- Made production API calls same-origin by default and configured Express to serve the built UI and its client-side routes from the same host.
- Added regression coverage and environment/setup documentation; removed the tracked installed dependency directory from Git while retaining the local install for validation.

## Limitations

No MySQL test instance, production configuration, production data, deployed URL, usable browser automation binary, or workflow history was available. Consequently database-backed happy-path flows, browser-width screenshots, and Lighthouse metrics are not asserted. The server-hosted app shell and routes were smoke-tested locally. The exact build/test/server results are in `TEST_REPORT.md`; performance measurements are in `PERFORMANCE_REPORT.md`.
