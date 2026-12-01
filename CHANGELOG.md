# Changelog

## Unreleased — comprehensive repository audit

- Parameterized credential and inventory SQL; added server-side validation.
- Added bearer-token authentication for business APIs and removed plaintext password persistence.
- Made invoice, inventory, and outstanding-balance updates transactional.
- Fixed invoice lookup crash and stock form double submission.
- Fixed stale customer due balances leaking into the next invoice; load the current customer's balance before opening the print view.
- Corrected invoice header table markup so the generated print view renders valid table structure.
- Added environment-based backend configuration, bounded DB pooling, request limits, origin allowlisting, and baseline security headers.
- Added the missing backend `npm start` script and corrected its package entry point.
- Removed tracked backend dependency installation files; added ignore rules.
- Updated vulnerable direct dependencies, moved test/build tooling to development dependencies, and removed unused `web-vitals`; production dependency audits are clean.
- Added backend regression tests, setup documentation, audit reports, and application metadata/responsive adjustments.
