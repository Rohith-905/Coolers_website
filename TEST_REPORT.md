# Test report

Commands were run after clean lockfile-based installs.

| Check | Command | Result | Evidence / limitation |
|---|---|---|---|
| Backend clean install | `cd backend && npm ci --no-audit --no-fund` | Passed | 110 packages installed. |
| Backend tests | `cd backend && npm test` | Passed (5/5) | Protected API, invalid login/registration, bcrypt UTF-8 byte limit, and request body size tests. |
| Backend syntax | `node --check server.js && node --check server.test.js` | Passed | Run from `backend/`. |
| Backend dependency audit | `cd backend && npm audit` | Passed | 0 advisories. |
| Frontend clean install | `cd frontend && npm ci --no-audit --no-fund` | Passed | 1,611 packages installed from lockfile; upstream deprecation notices remain. |
| Frontend tests | `cd frontend && CI=true npm test -- --watchAll=false --runInBand --detectOpenHandles` | Passed (4/4) | Registration route, authenticated API helper, and regression: previous customer's due amount is not reused after switching customers; no open handle reported. |
| Frontend production build | `cd frontend && npm run build` | Passed | Optimized build succeeds. Gzipped assets: main JS 351.01 kB, chunks 33.56 and 12.23 kB, CSS 23.18 kB. |
| Frontend production dependency audit | `cd frontend && npm audit --omit=dev` | Passed | 0 advisories. |
| Frontend complete dependency audit | `cd frontend && npm audit` | Conditional | 30 advisories remain in dev/build dependency chain, including one critical CRA dev-server dependency. |
| Diff whitespace check | `git diff --check` | Passed | No whitespace errors. |
| Database integration | Not available | Not run | No isolated MySQL instance/test credentials. |
| Responsive browser/screenshots | Not available | Not run | No browser automation target or configured DB-backed app. |
| Lighthouse | Not available | Not run | No deployed or browser-testable URL. |
| GitHub Actions | Not configured | Not run | No workflow files; API reported zero runs at baseline. |
