# Residential Complaint & Maintenance Portal (MaintainHub)

A full-stack **PERN** (PostgreSQL, Express, React, Node.js) web application that manages residential maintenance complaints from submission to resolution, with role-based workflows, SLA deadlines, overdue alerts, an audit trail, and analytics.

Built for **Web Engineering | BSCS Bridging (Evening) | Group 3**.

## Group Members

- Awais Ahmad
- Jasim Younis
- Talha Zaheer Malik
- Hussnain Ahmad

---

## Features

- **Three role-based portals:** Resident, Maintenance Staff, and Admin
- **Authentication & security:** JWT bearer tokens, `bcryptjs` password hashing, live `is_active` check on every request, startup environment validation, and IP-based rate limiting on login and registration
- **Complaint lifecycle with a strict state machine:**
  - Resident submits a complaint (`pending`) and the server calculates the SLA deadline automatically: **Urgent 24h, High 48h, Medium 5 days, Low 10 days**
  - Admin assigns or reassigns an unresolved complaint to an active staff member (`assigned`)
  - Assigned staff or admin starts work (`in_progress`)
  - Assigned staff or admin resolves it with a **required resolution note (10+ characters)** (`resolved`)
  - Resolved complaints can be reopened (`resolved -> in_progress`)
- **Comments and audit timeline:** discussion thread with highlighted resolution notes plus a complete status history showing who changed what and when
- **Filtering:** dropdown filters (`status`, `priority`, `category_id`), `overdue` toggle, and admin `unassigned` chip are stored in the URL query string so they survive a page refresh. Title search filters the loaded list client-side and resets on refresh
- **Admin analytics dashboard:** KPI cards, complaints-by-category bar chart with peak highlight and average line, unresolved-by-priority donut chart, and an overdue "Needs attention" list with one-click assignment
- **Admin management:** add, deactivate (soft-delete), and restore staff accounts, buildings/areas, and complaint categories
- **Dark-only editorial UI:** custom Material UI v6 dark theme (`#0A0A0C` canvas, amber & steel accents, bundled Manrope & DM Sans fonts)

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, Material UI v6, React Router v6, Axios, Recharts, dayjs |
| Backend | Node.js (ES Modules), Express 5, `pg`, `jsonwebtoken`, `bcryptjs`, `express-rate-limit`, `helmet`, `cors`, `morgan`, `dotenv` |
| Database | PostgreSQL with custom ENUMs, CHECK constraints, partial index, trigger, transactions, and a stats view |

---

## Screenshots

| Login | Resident complaints |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Resident](docs/screenshots/resident.png) |

| Complaint detail | Admin dashboard |
| --- | --- |
| ![Detail](docs/screenshots/detail.png) | ![Dashboard](docs/screenshots/admin-dashboard.png) |

---

## Quick Start

For a complete beginner walkthrough, see [SETUP_GUIDE.md](SETUP_GUIDE.md).

1. **Create the PostgreSQL database:**
   ```bash
   createdb -U postgres complaint_portal
   ```
2. **Configure and start the backend:**
   ```bash
   cd server
   cp .env.example .env   # edit DATABASE_URL and JWT_SECRET
   npm install
   npm run db:reset
   npm run dev
   ```
3. **Configure and start the frontend (in a second terminal):**
   ```bash
   cd client
   cp .env.example .env   # defaults to http://localhost:5000/api
   npm install
   npm run dev
   ```
4. **Open** `http://localhost:5173` and sign in with a demo account below.

> On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd` instead.

---

## Demo Accounts

All seeded demo accounts use the password **`Password123!`**. The login page also provides quick-fill buttons for Resident, Staff, and Admin.

| Role | Email | Landing Route |
| --- | --- | --- |
| Admin | `admin@portal.test` | `/dashboard` |
| Staff 1 | `staff1@portal.test` | `/assignments` |
| Staff 2 | `staff2@portal.test` | `/assignments` |
| Resident 1 | `resident1@portal.test` | `/my-complaints` |
| Resident 2 | `resident2@portal.test` | `/my-complaints` |

---

## Troubleshooting

| Problem | Cause & Fix |
| --- | --- |
| `Missing required environment variable(s): DATABASE_URL, JWT_SECRET` | `server/.env` is missing or incomplete. Copy `server/.env.example` to `server/.env` and fill in values. |
| `password authentication failed for user "postgres"` | Wrong password in `DATABASE_URL`. URL-encode special characters (`@` → `%40`, `#` → `%23`). |
| `database "complaint_portal" does not exist` | Run `createdb -U postgres complaint_portal` or create it in pgAdmin. |
| `connect ECONNREFUSED 127.0.0.1:5432` | PostgreSQL service is not running. Start it from Services (Windows) or `brew services start postgresql` (macOS). |
| CORS error in browser console | `CLIENT_ORIGIN` in `server/.env` must exactly match `http://localhost:5173`. Restart the server after editing. |
| `Too many authentication attempts` (HTTP 429) | Login/register rate limit is 10 requests per 15 minutes per IP. Wait 15 minutes or restart the dev server. |
| Demo data looks wrong | Run `npm run db:reset` in `server/`. **This erases all data.** |

---

## Project Structure

```text
complaint-portal/
├── .gitignore
├── README.md
├── SETUP_GUIDE.md
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js               # Express app, env validation, middleware, routes
│       ├── config/db.js           # PostgreSQL pool + withTransaction helper
│       ├── db/
│       │   ├── schema.sql         # Complete schema (includes is_active on all soft-deleted tables)
│       │   ├── migrate.js         # Recreates schema from schema.sql
│       │   ├── seed.js            # Inserts demo users, categories, locations, complaints
│       │   └── migrations/        # Incremental SQL migration scripts
│       ├── middleware/auth.js     # JWT authenticate (live is_active check) + authorize
│       ├── routes/                # auth, meta, complaints, dashboard, users, locations, categories
│       └── utils/sla.js           # SLA hours & due-date calculation
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx               # React 18 mount + @fontsource fonts
│       ├── App.jsx                # ThemeProvider, NotificationProvider, AuthProvider, BrowserRouter
│       ├── api/                   # Axios instance & domain API modules
│       ├── components/
│       │   ├── admin/             # AddStaffDialog, CategoryDialog, LocationDialog
│       │   ├── common/            # Reusable chips, headers, stat cards, dialogs, skeletons
│       │   ├── complaints/        # Filters, pill rows, table, dialogs, comments, timeline
│       │   └── layout/            # AppShell, TopNav
│       ├── context/               # AuthContext, NotificationContext
│       ├── hooks/                 # useComplaints, useComplaint
│       ├── pages/                 # auth/, resident/, staff/, admin/, shared/
│       ├── routes/                # AppRoutes, ProtectedRoute
│       ├── theme/theme.js         # Dark-only MUI design tokens & overrides
│       └── utils/                 # constants, formatters
└── docs/
    └── screenshots/
```

---

## Role Permissions Matrix

| Action | Resident | Staff | Admin |
| --- | :---: | :---: | :---: |
| Register an account | Yes (resident only) | - | - |
| Submit a complaint | Yes | No | No |
| View complaint list & details | Own only | Assigned only | All |
| Post a comment | Own only | Assigned only | All |
| Assign or reassign staff | No | No | Yes (unresolved only) |
| Start work, resolve, reopen | No | Assigned only | Yes |
| Dashboard, all complaints, staff & settings | No | No | Yes |

---

## API Endpoints

Base URL: `http://localhost:5000/api`. Protected routes require header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check & `v_complaint_stats` view |
| `POST` | `/auth/register` | Public (rate-limited) | Register a resident account |
| `POST` | `/auth/login` | Public (rate-limited) | Log in and receive a JWT |
| `GET` | `/auth/me` | Authenticated | Current user profile |
| `GET` | `/meta` | Authenticated | Active categories, active locations, and (admin only) active staff |
| `POST` | `/complaints` | Resident | Create a complaint (`title` ≤ 150 chars, active category & location required) |
| `GET` | `/complaints` | Authenticated | Role-scoped list; filters: `status`, `priority`, `category_id`, `overdue` |
| `GET` | `/complaints/:id` | Owner / Assigned / Admin | Complaint details with comments and status history |
| `PATCH` | `/complaints/:id/assign` | Admin | Assign or reassign an unresolved complaint to active staff |
| `PATCH` | `/complaints/:id/status` | Assigned staff / Admin | State transitions; resolving requires a 10+ character `note` |
| `POST` | `/complaints/:id/comments` | Anyone who can view | Add a comment |
| `GET` | `/dashboard` | Authenticated | Role-scoped KPIs, category bar data, priority donut data |
| `GET` | `/users?role=staff` | Admin | List staff with open and resolved assignment counts |
| `POST` | `/users/staff` | Admin | Create a staff account (`role` fixed to `'staff'`) |
| `PATCH` | `/users/:id/deactivate` | Admin | Soft-delete staff and return open complaints to `pending` |
| `PATCH` | `/users/:id/reactivate` | Admin | Restore a deactivated staff account |
| `GET` | `/locations` | Admin | List all locations with `is_active` and `complaint_count` |
| `POST` | `/locations` | Admin | Add location (case-insensitive duplicate check → `409`) |
| `PATCH` | `/locations/:id` | Admin | Rename location (case-insensitive duplicate check → `409`) |
| `PATCH` | `/locations/:id/deactivate` | Admin | Soft-delete a location |
| `PATCH` | `/locations/:id/reactivate` | Admin | Restore a location |
| `GET` | `/categories` | Admin | List all categories with `is_active` and `complaint_count` |
| `POST` | `/categories` | Admin | Add category (case-insensitive duplicate check → `409`) |
| `PATCH` | `/categories/:id` | Admin | Rename category (case-insensitive duplicate check → `409`) |
| `PATCH` | `/categories/:id/deactivate` | Admin | Soft-delete a category |
| `PATCH` | `/categories/:id/reactivate` | Admin | Restore a category |

---

## Available Scripts

**`server/`**

- `npm run dev` — Start the API with `--watch` auto-restart
- `npm start` — Start the API in production mode
- `npm run db:migrate` — Drop and recreate all tables (**erases data**)
- `npm run db:seed` — Insert demo users, categories, locations, and complaints
- `npm run db:reset` — Run `db:migrate` followed by `db:seed`

**`client/`**

- `npm run dev` — Start Vite dev server on `http://localhost:5173`
- `npm run build` — Build production bundle in `dist/`
- `npm run preview` — Preview the production build locally
