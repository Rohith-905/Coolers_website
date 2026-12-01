# Coolers Inventory & Billing

A React-based internal tool for tracking cooler inventory, customer and vendor invoices, and outstanding balances. The frontend is a Create React App project; the backend is an Express API backed by MySQL.

## Requirements

- Node.js 20 or newer (React Router 7 requirement)
- MySQL 8 (or a compatible MySQL server)

## Database setup

Create a database named `Coolers`, then apply the existing schema in `frontend/src/components/dataBase.sql`. Create a local backend environment file from `backend/.env.example` and fill in database connection values and a private, randomly generated `JWT_SECRET` of at least 32 bytes. Do not commit `.env` files or use production credentials in local development.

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

The API listens on port 5000 by default and the React development server uses port 3000. Set `REACT_APP_API_URL` in the frontend build environment when the API is hosted elsewhere. Set backend `CORS_ORIGINS` to a comma-separated list of the exact trusted frontend origins.

Create an account through `/register`, then sign in. Passwords must be at least 8 characters and no more than 72 UTF-8 bytes. API data routes require a bearer token returned by the login endpoint; tokens expire after eight hours. Local development can omit `JWT_SECRET`, which generates an ephemeral key and invalidates sessions after a backend restart. Production must set a stable secret through the deployment's secret manager.

## Validation

- Backend checks: `cd backend && npm test`
- Frontend production bundle: `cd frontend && npm run build`
- There are no GitHub Actions workflows or automated deployments in the repository at the audited baseline.

See `AUDIT_REPORT.md`, `ISSUE_TRACKER.md`, `SECURITY_REPORT.md`, `TEST_REPORT.md`, and `PERFORMANCE_REPORT.md` for the audit findings and evidence.
