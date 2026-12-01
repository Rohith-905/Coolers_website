# Audit implementation plan

## Progress

- [x] Capture the remote `main` baseline and create an isolated fix branch.
- [x] Inspect application source, SQL schema, dependencies, configuration, and CI setup.
- [x] Fix confirmed backend authentication, SQL, invoice consistency, and validation defects.
- [x] Fix frontend registration, credential storage, API authentication, and duplicate submission defects.
- [x] Add regression tests and environment/setup documentation.
- [x] Re-audit cross-customer state, async response ordering, search derivation, stock submit locking, and editable invoice calculations; add regression coverage for confirmed defects.
- [x] Remove tracked installed dependencies and add ignore rules.
- [x] Run clean installs, available tests, syntax checks, production build, and dependency scans.
- [x] Review the branch diff, push only the fix branch, and verify remote `main` is unchanged.

## Applicable milestones

1. Baseline: React 18/Create React App frontend, Express 4/MySQL backend, SQL schema; no automated tests or GitHub Actions workflows at baseline.
2. Functional/security: validate inputs, parameterize SQL, protect data APIs with expiring bearer tokens, make inventory/invoice changes transactional, repair invoice lookup and registration routing.
3. Frontend: use a shared authenticated API client, stop storing plaintext passwords, prevent duplicate stock submissions, and improve small-screen navigation and invoice overflow.
4. Configuration/maintenance: use environment variables for database, JWT, CORS, API origin and port; ignore generated dependencies/logs; document setup.
5. Validation: clean dependency installs, backend/frontend tests, production build, syntax and dependency checks; inspect CI/CD and push-trigger risk.

## Final validation

- Backend tests: 5/5 pass; syntax checks pass; `npm audit` reports 0 advisories.
- Frontend tests: 8/8 pass with Jest open-handle detection; production build succeeds. Production-only dependency audit reports 0 advisories. The complete development/build tree retains 30 Create React App advisories, including one critical websocket dev-server dependency.
- CI/CD: no GitHub Actions workflows or runs exist at the audited baseline.
- Database transactions and complete customer flows were not integration-tested because no isolated MySQL database was available. Requested browser screenshots and Lighthouse metrics were not collected because no browser test target was configured.

## Remaining blockers and risks

A test database is needed to validate invoice rollback, stock locking, schema compatibility, and full customer workflows. Replacing the unmaintained Create React App toolchain is needed to remove its remaining development/build advisories. Browser automation is needed for requested viewport screenshots and Lighthouse metrics.
