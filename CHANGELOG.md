# Changelog

## Unreleased — comprehensive repository audit

- Parameterized credential and inventory SQL; added server-side validation.
- Added bearer-token authentication for business APIs and removed plaintext password persistence.
- Made invoice, inventory, and outstanding-balance updates transactional.
- Fixed invoice lookup crash and stock form double submission.
- Fixed stale customer due balances leaking into the next invoice; load the current customer's balance before opening the print view.
- Corrected invoice header table markup so the generated print view renders valid table structure.
- Fixed customer and inventory search state, guarded duplicate stock submissions, made customer lookup safe while loading, and recalculated edited invoice line totals.
- Removed invoice customer and vehicle details from browser-console logging; guarded pending customer/model lookups against late responses.
- Added environment-based backend configuration, bounded DB pooling, request limits, origin allowlisting, and baseline security headers.
- Added the missing backend `npm start` script and corrected its package entry point.
- Added responsive phone/tablet navigation and layouts for invoice entry, invoice previews, inventory, customer cards and reports; added Coolers web-app icons and manifest details.
- Made production API requests same-origin by default and taught Express to serve the production frontend build with client-route fallback, allowing one hosted URL for phones and laptops.
- Added the missing `coolers_available` table to the fresh-install SQL schema so inventory and invoice flows work with a new local/test database.
- Fixed invoice handling for customer/vendor advances and validate submitted invoice totals against line items plus the prior balance.
- Removed tracked backend dependency installation files; added ignore rules.
- Updated vulnerable direct dependencies, moved test/build tooling to development dependencies, and removed unused `web-vitals`; production dependency audits are clean.
- Added backend regression tests, setup documentation, audit reports, and application metadata/responsive adjustments.
