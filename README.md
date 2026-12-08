# Finance Tracker — Angular Frontend

Angular 18 (standalone components) frontend for the Laravel `finance-backends` API.

## Features
- JWT-style Bearer token auth (Sanctum personal access tokens) — login, register, logout
- Categories: create / edit / delete income & expense categories
- Transactions: list with filters (type, category, payment mode, date range, amount range, keyword) + pagination, create/edit/delete
- Budgets: monthly budgets per expense category with usage progress bars
- Dashboard: summary cards + 4 charts (income vs expense trend, expense by category, budget vs actual, payment mode distribution) via Chart.js, month/year selector

## Setup

```bash
npm install
npm start
```

App runs at `http://localhost:4200` (matches the backend's CORS config).

## Backend

Point at your running Laravel API by editing `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
};
```

Start the Laravel backend with `php artisan serve` (default `http://localhost:8000`).
Backend CORS (`config/cors.php`) already allows `http://localhost:4200`.

## Auth

The backend issues a Sanctum personal access token (`Bearer <token>`) on `/login` and
`/register`. The token is stored in `localStorage` and attached to every request by
`auth.interceptor.ts`. A 401 response clears the session and redirects to `/login`.

## Structure

```
src/app/
  core/            # models, services, http interceptor, route guards
  layout/          # sidebar shell (shown once logged in)
  features/
    auth/          # login, register
    dashboard/     # summary cards + charts
    transactions/  # list, filters, pagination, create/edit modal
    categories/    # list, create/edit modal
    budgets/       # list, create/edit modal, progress bars
```
