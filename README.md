# Residential Complaint & Maintenance Portal (MaintainHub)

A full-stack **PERN** (PostgreSQL, Express, React, Node.js) web application for managing residential maintenance complaints from submission to resolution, with role-based workflows, SLA tracking, overdue alerts, audit history, and analytics.

Built as a university Web Engineering project.

## Group Members

- **Awais Ahmad**
- **Jasim Younis**
- **Talha Zaheer Malik**
- **Hussnain Ahmad**

---

## Features

- **Role-based portals** for **Residents**, **Maintenance Staff**, and **Admins**
- **Authentication & session restore** using JWT (`Authorization: Bearer <token>`) and `bcryptjs` password hashing
- **Complaint lifecycle & strict state machine**:
  - Resident submits complaint (`pending`) with auto-calculated SLA due date (**Urgent 24h**, **High 48h**, **Medium 5 days**, **Low 10 days**)
  - Admin assigns complaint to staff (`assigned`)
  - Assigned staff or admin starts work (`in_progress`)
  - Assigned staff or admin resolves with a **required resolution note** (`resolved`), highlighted in green in comments
  - Reopen support (`resolved → in_progress`) with an optional note
- **Comments & Audit Timeline**: chat-style comment thread + chronological status history
- **URL-synced filtering**: status, priority, category, overdue toggle, unassigned quick filter, and instant title search
- **Admin Analytics Dashboard**: KPI stat cards, unresolved-by-priority donut chart, complaints-by-category horizontal bar chart (Recharts), and "Needs attention" overdue table with one-click assign
- **Responsive UI & Dark Mode**: desktop tables switch to mobile cards automatically; light/dark toggle persists in `localStorage`

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Material UI (MUI v6), Emotion, React Router v6, Axios, Recharts, dayjs, `@fontsource/inter` |
| **Backend** | Node.js, Express 5, PostgreSQL (`pg`), `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `morgan`, `dotenv` |
| **Database** | PostgreSQL with relational constraints, transactions, views (`v_complaint_stats`), and audit tables |

---

## Architecture Overview

```text
+-----------------------------------------------------------------------+
|                         Browser (React 18 + Vite)                     |
|                                                                       |
|  MUI Theme (Light/Dark)  |  React Router v6 (ProtectedRoute by Role)  |
|  AuthContext + NotificationContext  |  Custom Hooks (useComplaints)   |
|  Axios Instance (JWT Request Interceptor + 401 Response Interceptor)  |
+-----------------------------------+-----------------------------------+
                                    |  HTTP / JSON  (Bearer <JWT>)
                                    v
+-----------------------------------------------------------------------+
|                      Express API Server (Port 5000)                   |
|                                                                       |
|  Middleware: helmet, cors, express.json, morgan, authenticate,        |
|              authorize(roles...)                                      |
|  Routes: /api/auth | /api/meta | /api/complaints | /api/dashboard     |
+-----------------------------------+-----------------------------------+
                                    |  Parameterized SQL / Transactions
                                    v
+-----------------------------------------------------------------------+
|                        PostgreSQL Database                            |
|                                                                       |
|  users | categories | locations | complaints | comments |             |
|  status_history | v_complaint_stats                                   |
+-----------------------------------------------------------------------+
```

---

## Database Tables Summary

| Table / View | Purpose |
| --- | --- |
| `users` | Accounts with `full_name`, `email`, `password_hash`, `role` (`resident`, `staff`, `admin`), `phone`, `is_active` |
| `categories` | Maintenance categories (e.g., Plumbing, Electrical, HVAC) |
| `locations` | Building & area pairs (e.g., Block A – Lobby, Kitchen) |
| `complaints` | Core ticket record with `priority`, `status`, `due_at`, `resolved_at`, `resident_id`, `assigned_to`, `category_id`, `location_id` |
| `comments` | Discussion entries with `kind` (`comment` or `resolution_note`) |
| `status_history` | Immutable audit log of `old_status`, `new_status`, `note`, `changed_by`, `changed_at` |
| `v_complaint_stats` | Summary view used by `/api/health` |

---

## Role Permissions Matrix

| Action / Route | Resident | Staff | Admin |
| --- | :---: | :---: | :---: |
| Register (`POST /auth/register`) | Yes (self) | — | — |
| Submit complaint (`POST /complaints`) | Yes | No | No |
| View complaints list (`GET /complaints`) | Own only | Assigned only | All |
| View complaint detail (`GET /complaints/:id`) | Own only | Assigned only | All |
| Post comment (`POST /complaints/:id/comments`) | Own only | Assigned only | All |
| Assign / Reassign staff (`PATCH /complaints/:id/assign`) | No | No | Yes (non-resolved) |
| Start work / Resolve / Reopen (`PATCH /complaints/:id/status`) | No | Assigned only | Yes |
| View `/dashboard` (Admin Analytics) | No (403) | No (403) | Yes |
| View `/complaints` (All Complaints) | No (403) | No (403) | Yes |

---

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 2. Database & Backend (`server/`)

```bash
cd complaint-portal/server
npm install

# Create the PostgreSQL database
createdb complaint_portal

# Configure server/.env (PORT=5000, DATABASE_URL=..., JWT_SECRET=..., CLIENT_ORIGIN=http://localhost:5173)

# Run schema migration + seed demo data
npm run db:reset

# Start the API server
npm run dev
```

The API runs at `http://localhost:5000/api`.

### 3. Frontend (`client/`)

```bash
cd complaint-portal/client
npm install

# Copy env template
cp .env.example .env

# Start Vite dev server
npm run dev
```

The app runs at `http://localhost:5173`.

---

## Demo Accounts

All demo accounts share the password **`Password123!`**.

| Role | Email | Default Home Page |
| --- | --- | --- |
| Admin | `admin@portal.test` | `/dashboard` |
| Staff 1 | `staff1@portal.test` | `/assignments` |
| Staff 2 | `staff2@portal.test` | `/assignments` |
| Resident 1 | `resident1@portal.test` | `/my-complaints` |
| Resident 2 | `resident2@portal.test` | `/my-complaints` |

---

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new resident account |
| `POST` | `/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/auth/me` | Authenticated | Get current user profile |
| `GET` | `/meta` | Authenticated | Categories, locations, and (admin only) active staff |
| `POST` | `/complaints` | Resident | Create a new complaint with auto SLA due date |
| `GET` | `/complaints` | Authenticated | Scoped list with `status`, `priority`, `category_id`, `overdue` filters |
| `GET` | `/complaints/:id` | Authenticated | Complaint detail + comments + status history |
| `PATCH` | `/complaints/:id/assign` | Admin | Assign or reassign a complaint to staff |
| `PATCH` | `/complaints/:id/status` | Assigned Staff / Admin | Transition status (`assigned→in_progress`, `in_progress→resolved`, `resolved→in_progress`) |
| `POST` | `/complaints/:id/comments` | Visible Users | Add a comment to a complaint |
| `GET` | `/dashboard` | Authenticated | Role-scoped KPI stats, `byCategory`, `byPriority` |
| `GET` | `/health` | Public | Server & DB health check |

---

## Screenshots

- _Login (split-screen + dark mode)_ — `docs/screenshots/login.png` (placeholder)
- _Resident My Complaints & Detail Page_ — `docs/screenshots/resident.png` (placeholder)
- _Staff My Assignments_ — `docs/screenshots/staff.png` (placeholder)
- _Admin Dashboard (KPIs, Recharts & Needs Attention)_ — `docs/screenshots/admin-dashboard.png` (placeholder)
- _Admin All Complaints_ — `docs/screenshots/admin-complaints.png` (placeholder)

---

## Viva Preparation Docs

- [Part 1: Frontend Foundation](docs/VIVA_PART_1.md)
- [Part 2: Resident Flow & Complaint Details](docs/VIVA_PART_2.md)
- [Part 3: Staff & Admin Workflows](docs/VIVA_PART_3.md)
- [Full Project Viva Q&A (25 Questions)](docs/VIVA_FULL_PROJECT.md)
