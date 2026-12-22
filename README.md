# Residential Complaint & Maintenance Portal (MaintainHub)

A full-stack **PERN** (PostgreSQL, Express, React, Node.js) web application that takes residential maintenance complaints from submission to resolution, with role-based workflows, SLA deadlines, overdue alerts, an audit trail and analytics.

Built for **Web Engineering | BSCS Bridging (Evening) | Group 3**.

## Group Members

- Awais Ahmad
- Jasim Younis
- Talha Zaheer Malik
- Hussnain Ahmad

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start-5-steps)
- [Demo Accounts](#demo-accounts)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Architecture](#architecture-overview)
- [Database](#database-tables-summary)
- [Role Permissions](#role-permissions-matrix)
- [API Endpoints](#api-endpoints)
- [Adding Staff Accounts](#adding-staff-accounts)
- [Screenshots](#screenshots)
- [Viva Preparation Docs](#viva-preparation-docs)
- [Team Git Workflow](#team-git-workflow)

---

## Features

- **Three role-based portals:** Resident, Maintenance Staff, Admin
- **Secure authentication:** JWT bearer tokens, `bcryptjs` password hashing, session restore on refresh
- **Complaint lifecycle with a strict state machine:**
  - Resident submits a complaint (`pending`) and an SLA deadline is calculated automatically: **Urgent 24h, High 48h, Medium 5 days, Low 10 days**
  - Admin assigns it to a staff member (`assigned`)
  - Assigned staff or admin starts work (`in_progress`)
  - Assigned staff or admin resolves it with a **required resolution note** (`resolved`)
  - Resolved complaints can be reopened (`resolved -> in_progress`)
- **Comments and audit timeline:** chat-style comments plus a full status history showing who changed what and when
- **Filtering:** status, priority, category, overdue only, unassigned only, title search (filters live in the URL so they survive refresh)
- **Admin analytics dashboard:** KPI cards, unresolved-by-priority donut chart, complaints-by-category bar chart, and a "Needs attention" overdue table with one-click assign
- **Responsive UI with dark mode:** tables turn into cards on phones, theme choice is remembered

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Material UI, React Router v6, Axios, Recharts, dayjs |
| Backend | Node.js, Express, `pg`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `morgan`, `dotenv` |
| Database | PostgreSQL with enums, CHECK constraints, indexes, transactions and a stats view |

---

## Quick Start (5 steps)

### Prerequisites

Install these first and check the versions:

| Tool | Version | Check with | Download |
| --- | --- | --- | --- |
| Node.js | 18 or newer | `node -v` | https://nodejs.org |
| PostgreSQL | 14 or newer | `psql --version` | https://www.postgresql.org/download |
| Git | any | `git --version` | https://git-scm.com |

During the PostgreSQL install, **remember the password you set for the `postgres` user**. You will need it in step 3.

### 1. Clone the repository

```bash
git clone https://github.com/TalhaZaheerDev/complaint-portal.git
cd complaint-portal
```

### 2. Create the database

```bash
createdb -U postgres complaint_portal
```

If `createdb` is not found (common on Windows), do it with `psql` instead:

```bash
psql -U postgres -c "CREATE DATABASE complaint_portal;"
```

Or open **pgAdmin**, right-click Databases, choose Create, and name it `complaint_portal`.

### 3. Configure and start the backend

```bash
cd server
npm install
```

Create a file named `.env` inside `server/` (copy `.env.example` if it exists) with this content:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/complaint_portal
JWT_SECRET=replace-with-any-long-random-string
CLIENT_ORIGIN=http://localhost:5173
```

Replace `YOUR_PASSWORD` with your PostgreSQL password. If the password contains special characters, URL-encode them (`@` becomes `%40`, `#` becomes `%23`).

Create the tables and load the demo data, then start the API:

```bash
npm run db:reset
npm run dev
```

You should see `Schema created.`, `Seeded.` and `API running on http://localhost:5000`.
Verify it by opening http://localhost:5000/api/health. You should see `{"status":"ok", ...}`.

### 4. Configure and start the frontend

Open a **second terminal**:

```bash
cd client
npm install
```

Create `client/.env` (or copy `.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

> On Windows PowerShell, if `npm run dev` is blocked by script policy, use `npm.cmd run dev`.

### 5. Open the app

Go to **http://localhost:5173** and sign in with a demo account below.

---

## Demo Accounts

Every demo account uses the password **`Password123!`**. The login page also has one-click "Demo accounts" buttons.

| Role | Email | Lands on |
| --- | --- | --- |
| Admin | `admin@portal.test` | `/dashboard` |
| Staff 1 | `staff1@portal.test` | `/assignments` |
| Staff 2 | `staff2@portal.test` | `/assignments` |
| Resident 1 | `resident1@portal.test` | `/my-complaints` |
| Resident 2 | `resident2@portal.test` | `/my-complaints` |

**Suggested test flow:** sign in as `resident1` and submit a complaint, then as `admin` assign it to `staff1`, then as `staff1` start work and resolve it with a note, then check the timeline and the admin dashboard.

---

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `password authentication failed for user "postgres"` | Wrong password in `DATABASE_URL`. Use the password you set when installing PostgreSQL. |
| `database "complaint_portal" does not exist` | Run step 2 again to create it. |
| `connect ECONNREFUSED 127.0.0.1:5432` | PostgreSQL is not running. Start the service (Windows: Services, then postgresql; macOS: `brew services start postgresql`). |
| `createdb` is not recognized | Add PostgreSQL's `bin` folder to PATH, or use the `psql -c` command or pgAdmin from step 2. |
| `Cannot find package` / missing module | Run `npm install` inside both `server/` and `client/`. |
| Login page shows "Network Error" | The API is not running, or `VITE_API_URL` is wrong. Restart the client after editing `.env`. |
| CORS error in the browser console | `CLIENT_ORIGIN` in `server/.env` must exactly match the frontend address, `http://localhost:5173`. Restart the server. |
| `Port 5000 already in use` | Change `PORT` in `server/.env` and update `VITE_API_URL` to match. |
| Demo data looks wrong or you want a clean slate | Run `npm run db:reset` in `server/`. **This erases all data.** |

---

## Project Structure

```text
complaint-portal/
├── server/                     Express API
│   └── src/
│       ├── config/db.js        PostgreSQL pool + transaction helper
│       ├── db/                 schema.sql, migrate.js, seed.js, migrations/
│       ├── middleware/auth.js  authenticate (with is_active check) + authorize
│       ├── routes/             auth, meta, complaints, dashboard, users, locations, categories
│       ├── utils/sla.js        SLA hours and due-date calculation
│       └── index.js            app entry point
├── client/                     React app (Vite)
│   └── src/
│       ├── api/                Axios instance and API modules
│       ├── context/            Auth and notification providers
│       ├── components/         common/, complaints/, layout/
│       ├── hooks/              useComplaints, useComplaint
│       ├── pages/              auth/, resident/, staff/, admin/, shared/
│       ├── routes/             AppRoutes, ProtectedRoute
│       ├── theme/              MUI dark-only design tokens
│       └── utils/              constants, formatters
└── docs/                       viva guides and screenshots
```

## Available Scripts

**`server/`**

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the API with auto-restart on file changes |
| `npm start` | Start the API (used in production) |
| `npm run db:migrate` | Drop and recreate all tables (**erases data**) |
| `npm run db:migrate:001` | Add `is_active` to `locations` & `categories` (preserves data) |
| `npm run db:seed` | Insert demo users, categories, locations and complaints |
| `npm run db:reset` | `db:migrate` then `db:seed` |

**`client/`**

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

---

## Architecture Overview

```text
+-----------------------------------------------------------------------+
|                         Browser (React 18 + Vite)                     |
|  MUI Theme (Dark-Only)  |  React Router v6 (ProtectedRoute by Role)   |
|  AuthContext + NotificationContext  |  Custom Hooks (useComplaints)   |
|  Axios Instance (JWT Request Interceptor + 401 Response Interceptor)  |
+-----------------------------------+-----------------------------------+
                                    |  HTTP / JSON  (Bearer <JWT>)
                                    v
+-----------------------------------------------------------------------+
|                      Express API Server (Port 5000)                   |
|  Middleware: helmet, cors, express.json, morgan, authenticate,        |
|              authorize(roles...)                                      |
|  Routes: /api/auth | /api/meta | /api/complaints | /api/dashboard     |
|          /api/users                                                   |
+-----------------------------------+-----------------------------------+
                                    |  Parameterized SQL / Transactions
                                    v
+-----------------------------------------------------------------------+
|                        PostgreSQL Database                            |
|  users | categories | locations | complaints | comments |             |
|  status_history | v_complaint_stats                                   |
+-----------------------------------------------------------------------+
```

## Database Tables Summary

| Table / View | Purpose |
| --- | --- |
| `users` | Accounts with `role` (`resident`, `staff`, `admin`), bcrypt `password_hash`, `is_active` |
| `categories` | Plumbing, Electrical, Elevator, Cleaning, Security, Other |
| `locations` | Building and area pairs (for example Block A - Lobby) |
| `complaints` | Core ticket: `priority`, `status`, `due_at`, `resolved_at`, `resident_id`, `assigned_to`, `category_id`, `location_id` |
| `comments` | Discussion entries; `kind` is `comment` or `resolution_note` |
| `status_history` | Audit log of every status change (`old_status`, `new_status`, `note`, `changed_by`, `changed_at`) |
| `v_complaint_stats` | View with pending, overdue, resolved and total counts |

**Design notes:** enums and CHECK constraints make the database reject invalid states; "overdue" is computed (`due_at < NOW()` and not resolved) rather than stored, so it can never go stale; status changes and their history rows are written in one transaction with `SELECT ... FOR UPDATE` to prevent race conditions.

## Role Permissions Matrix

| Action | Resident | Staff | Admin |
| --- | :---: | :---: | :---: |
| Register an account | Yes (resident only) | - | - |
| Submit a complaint | Yes | No | No |
| View complaint list and details | Own only | Assigned only | All |
| Post a comment | Own only | Assigned only | All |
| Assign or reassign staff | No | No | Yes (if not resolved) |
| Start work, resolve, reopen | No | Assigned only | Yes |
| Admin dashboard, all complaints, staff management, and settings | No | No | Yes |

## API Endpoints

Base URL: `http://localhost:5000/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a resident account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/auth/me` | Authenticated | Current user profile |
| `GET` | `/meta` | Authenticated | Categories, locations and (admin only) staff list |
| `POST` | `/complaints` | Resident | Create a complaint with automatic SLA due date |
| `GET` | `/complaints` | Authenticated | Role-scoped list; filters: `status`, `priority`, `category_id`, `overdue` |
| `GET` | `/complaints/:id` | Authenticated | Complaint with comments and status history |
| `PATCH` | `/complaints/:id/assign` | Admin | Assign or reassign to staff |
| `PATCH` | `/complaints/:id/status` | Assigned staff / Admin | `assigned -> in_progress -> resolved`, and reopen |
| `POST` | `/complaints/:id/comments` | Anyone who can view it | Add a comment |
| `GET` | `/dashboard` | Authenticated | Role-scoped KPI numbers and chart data |
| `GET` | `/users?role=staff` | Admin | List staff with open and resolved assignment counts |
| `POST` | `/users/staff` | Admin | Create a new staff account (bcrypt password, role fixed to `staff`) |
| `PATCH` | `/users/:id/deactivate` | Admin | Soft-delete staff and return open complaints to `pending` |
| `PATCH` | `/users/:id/reactivate` | Admin | Restore a deactivated staff account |
| `GET` | `/locations` | Admin | List all locations with `is_active` and `complaint_count` |
| `POST` | `/locations` | Admin | Add a new building + area (`409` on duplicate) |
| `PATCH` | `/locations/:id` | Admin | Rename a location |
| `PATCH` | `/locations/:id/deactivate` | Admin | Deactivate a location (soft delete) |
| `PATCH` | `/locations/:id/reactivate` | Admin | Restore a deactivated location |
| `GET` | `/categories` | Admin | List all categories with `is_active` and `complaint_count` |
| `POST` | `/categories` | Admin | Add a new category (`409` on duplicate) |
| `PATCH` | `/categories/:id` | Admin | Rename a category |
| `PATCH` | `/categories/:id/deactivate` | Admin | Deactivate a category (soft delete) |
| `PATCH` | `/categories/:id/reactivate` | Admin | Restore a deactivated category |
| `GET` | `/health` | Public | API and database health check |

## Adding Staff Accounts

Public registration only creates **residents** (so nobody can sign up as staff or admin). Admins manage maintenance staff from the **Staff** tab (`/staff`):

1. Click **Add staff** and enter `full_name`, `email`, optional `phone`, and a password of 8+ characters. The server always assigns `role = 'staff'` and hashes the password with `bcryptjs`.
2. Click **Remove** to deactivate a staff member (soft delete, preserving audit history). In one transaction, their open complaints return to `pending` with `assigned_to = NULL` and a `status_history` note (`"Unassigned: staff member removed"`). Resolved complaints keep their assignee.
3. Because `authenticate` checks `is_active` in PostgreSQL on every request, removed staff members lose access immediately even if they hold an unexpired JWT.
4. Click **Restore** on a dimmed row to reactivate a previously removed staff member.

## Adding Locations & Categories

Admins manage buildings/areas and complaint categories from the **Settings** tab (`/settings`). Items can be added, renamed, removed (soft-deleted via `is_active = FALSE`), or restored. Existing complaints referencing a removed location or category keep it intact for history, while `GET /api/meta` returns only active items so new complaints cannot select removed ones.

To apply the incremental migration on an existing database without erasing data:

```bash
cd server
npm run db:migrate:001
```

---

## Screenshots

Add images to `docs/screenshots/` and they will show here.

| Login | Resident complaints |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Resident](docs/screenshots/resident.png) |

| Complaint detail | Admin dashboard |
| --- | --- |
| ![Detail](docs/screenshots/detail.png) | ![Dashboard](docs/screenshots/admin-dashboard.png) |

## Viva Preparation Docs

- [Part 1: Frontend Foundation](docs/VIVA_PART_1.md)
- [Part 2: Resident Flow and Complaint Details](docs/VIVA_PART_2.md)
- [Part 3: Staff and Admin Workflows](docs/VIVA_PART_3.md)
- [Full Project Viva Q&A (35 Questions)](docs/VIVA_FULL_PROJECT.md)

## Team Git Workflow

```bash
git pull                          # always update first
git checkout -b feature/short-name
# ...make changes...
git add .
git commit -m "feat: short description"
git push -u origin feature/short-name
```

Then open a Pull Request on GitHub for a teammate to review. Never commit `.env` files; they are listed in `.gitignore`.
