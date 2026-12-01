# Coolers Inventory & Billing

A React-based internal tool for tracking cooler inventory, customer and vendor invoices, and outstanding balances. The frontend is a Create React App project; the backend is an Express API backed by MySQL.

## Requirements

- Node.js 20 or newer (React Router 7 requirement)
- MySQL 8 (or a compatible MySQL server)

## Database setup

Create a new local/test database named `Coolers`, then apply `frontend/src/components/dataBase.sql`. The schema creates the inventory, authentication, invoice, and balance tables; it is for a fresh database and will error if those tables already exist. Do not run it against a database containing data. Backend settings are read from process environment variables. `backend/.env.example` documents the variable names, but the server does not load `.env` files automatically; set the values in the shell or through the server's environment/secret manager, including a private random `JWT_SECRET` of at least 32 bytes. Never commit credentials or use production credentials for local testing.

The SQL schema is the initial schema only. Apply it to a new/test database; do not run it against a production database without reviewing its `CREATE TABLE` statements and existing data first.

## Run locally

In one terminal:

```sh
cd backend
npm ci
npm test
npm start
```

In another terminal:

```sh
cd frontend
npm ci
npm start
```

The API listens on port 5000 by default and the React development server uses port 3000. The same responsive web app serves phones, tablets and laptops; there is no separate Android/iOS client. The web app needs a network connection to the API for sign-in, inventory, invoices and reports.

## Hosting on a server

For a single server origin, build the frontend without setting `REACT_APP_API_URL` (`cd frontend && npm ci && npm run build`), then start the backend. When `frontend/build/index.html` exists, Express serves the frontend and falls back to `index.html` for client-side routes. Production builds use same-origin `/api` requests by default, so a phone and a laptop can use the same HTTPS address.

If the frontend and API use different hostnames, set `REACT_APP_API_URL` to the public HTTPS API base URL before `npm run build`, and set backend `CORS_ORIGINS` to the exact public frontend origin. Create React App embeds this value in the build, so rebuild after changing it. Never expose the MySQL port publicly; allow the backend to connect to the database over the server's private network. Set a stable `JWT_SECRET`, database credentials, and `NODE_ENV=production` through the server's secret/configuration manager. Do not reuse local credentials.

The web app manifest is configured for the Coolers name and theme. Serve the site over HTTPS for secure browser access and home-screen installation. The app does not cache invoice or customer data offline.

Create an account through `/register`, then sign in. Passwords must be at least 8 characters and no more than 72 UTF-8 bytes. API data routes require a bearer token returned by the login endpoint; tokens expire after eight hours. Local development can omit `JWT_SECRET`, which generates an ephemeral key and invalidates sessions after a backend restart. Production must set a stable secret through the deployment's secret manager.

## Validation

- Backend checks: `cd backend && npm test`
- Frontend production bundle: `cd frontend && npm run build`
- There are no GitHub Actions workflows or automated deployments in the repository at the audited baseline.

See `AUDIT_REPORT.md`, `ISSUE_TRACKER.md`, `SECURITY_REPORT.md`, `TEST_REPORT.md`, and `PERFORMANCE_REPORT.md` for the audit findings and evidence.
