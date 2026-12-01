# Test report

Commands were run after clean lockfile-based installs.

| Check | Command | Result | Evidence / limitation |
|---|---|---|---|
| Backend clean install | `cd backend && npm ci --no-audit --no-fund` | Passed | 110 packages installed. |
| Backend tests | `cd backend && npm test` | Passed (7/7) | Includes authorization/request limits, signed advance-balance arithmetic and MySQL integer bounds, plus API rejection of inconsistent invoice totals before DB access. |
| Backend syntax | `node --check server.js && node --check server.test.js` | Passed | Run from `backend/`. |
| Backend dependency audit | `cd backend && npm audit` | Passed | 0 advisories. |
| Frontend clean install | `cd frontend && npm ci --no-audit --no-fund` | Passed | 1,611 packages installed from lockfile; upstream deprecation notices remain. |
| Frontend tests | `cd frontend && CI=true npm test -- --watchAll=false --runInBand --detectOpenHandles` | Passed (8/8) | Registration route, authenticated API helper, customer balance isolation, query replacement, inventory refresh/search persistence, duplicate stock-submit guard, pending lookup safety, edited line-total recalculation, and saved invoice markup; no open handles reported. |
| Frontend production build | `cd frontend && npm run build` | Passed | Optimized build succeeds after final accounting changes. Current gzipped assets: main JS 356.23 kB, chunks 33.56 and 12.23 kB, CSS 23.87 kB. |
| Frontend production dependency audit | `cd frontend && npm audit --omit=dev` | Passed | 0 advisories. |
| Frontend complete dependency audit | `cd frontend && npm audit` | Conditional | 30 advisories remain in dev/build dependency chain, including one critical CRA dev-server dependency. |
| Diff whitespace check | `git diff --check` | Passed | No whitespace errors. |
| Database integration | Not available | Not run | No isolated MySQL instance/test credentials. |
| Responsive browser/screenshots | Not available | Not run | No browser automation target or configured DB-backed app. |
| Lighthouse | Not available | Not run | No deployed or browser-testable URL. |
| GitHub Actions | Not configured | Not run | No workflow files; API reported zero runs at baseline. |
| Responsive browser automation | Not completed | Blocked | Playwright is present, but `/usr/bin/chromium` references a missing `/usr/lib/chromium/chromium` executable. The 360/390/768/1024/1440/1920 px visual run could not start. |
| Combined frontend/backend server smoke | Passed | Passed | With a local production build and `NODE_ENV=production`, `/`, `/home`, `/report` and `/manifest.json` returned HTTP 200; unknown protected API path returned 401 rather than frontend HTML. No MySQL-backed business flow was exercised. |
| Production API base URL | Passed | Passed | Confirmed the optimized JavaScript bundle has no `http://localhost:5000` fallback; it uses relative `/api` requests unless `REACT_APP_API_URL` is set at build time. |
| Fresh-install SQL schema | Updated; DB execution unavailable | Pending | Added `coolers_available`, required by inventory and invoice endpoints. No MySQL service was available to execute the schema in this workspace. |
| Invoice advance/total regression | Passed (unit + API validation) | Passed | Negative customer advances are accepted within MySQL integer bounds; a mismatched client grand total is rejected. Database-backed persistence of the subsequent invoice remains unverified without MySQL. |
