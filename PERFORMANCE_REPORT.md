# Performance report

- No Lighthouse/browser baseline was available: there is no deployed test URL, browser automation setup, or configured database. The baseline frontend build failed on malformed CSS, so it has no valid bundle-size measurement for comparison.
- The baseline tracked 1,588 files under `backend/node_modules` (about 14 MiB in checkout). The branch removes these generated files and ignores dependency installations.
- Backend now uses a bounded MySQL pool (10 connections by default, configurable) rather than one global connection that can remain unavailable after startup failure.
- Invoice inventory checks use row locks and a transaction. This adds per-item database work to preserve stock consistency; representative database benchmarks were unavailable.
- Current production build reports gzipped main JS 356.23 kB, chunks 33.56 kB and 12.23 kB, and CSS 23.87 kB. The phone navigation and responsive layout work adds 4.83 kB of gzipped main JS and 690 B of gzipped CSS versus the preceding audit build.
- LCP, CLS, TBT, CPU, memory, and browser viewport measurements were not collected without browser automation and a running DB-backed app.
