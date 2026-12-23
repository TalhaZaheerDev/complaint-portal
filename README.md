# MaintainHub

**Residential Complaint and Maintenance Portal**

MaintainHub is a full-stack PERN application that tracks residential maintenance complaints from submission to resolution. It provides role-based workflows, SLA deadlines, overdue tracking, a complete audit trail and an analytics dashboard.

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-5FA04E?logo=nodedotjs&logoColor=white)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Complaint Workflow](#complaint-workflow)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [Roles and Permissions](#roles-and-permissions)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Scripts](#scripts)
- [Limitations](#limitations)
- [Team](#team)

## Overview

Maintenance problems in residential buildings are often reported by phone or message, where they are easily lost and hard to follow up. MaintainHub gives residents, maintenance staff and administrators one place to record, assign, track and resolve every complaint.

## Features

**Residents**

- Register, then submit complaints with a category, location and priority
- Follow the status, deadline and history of their own complaints
- Comment on their complaints

**Maintenance staff**

- See assigned complaints, with overdue and urgent items first
- Start work, resolve with a resolution note, and reopen
- Comment on assigned complaints

**Administrators**

- Monitor KPIs, category and priority charts, and overdue complaints
- Assign and reassign complaints to active staff
- Manage staff accounts, locations and categories (deactivate and restore instead of delete)

**Across the application**

- Automatic SLA deadline based on priority
- Status history showing who changed what and when
- Filtering by status, priority, category and overdue state, plus title search
- Responsive, dark-themed interface

## Complaint Workflow

```mermaid
stateDiagram-v2
    [*] --> Pending: Resident submits
    Pending --> Assigned: Admin assigns
    Assigned --> InProgress: Staff or admin starts work
    InProgress --> Resolved: Resolution note (10+ characters)
    Resolved --> InProgress: Reopen
    Assigned --> Pending: Staff member removed
    InProgress --> Pending: Staff member removed
    state "In Progress" as InProgress
```

| Priority | Resolution target |
| --- | --- |
| Urgent | 24 hours |
| High | 48 hours |
| Medium | 5 days |
| Low | 10 days |

A complaint is **overdue** when it is unresolved and past its deadline. This is calculated at query time, not stored.

## Architecture

```mermaid
flowchart LR
    A["React SPA<br/>(Vite, port 5173)"] -->|"HTTP / JSON + JWT"| B["Express REST API<br/>(port 5000)"]
    B -->|"Parameterized SQL"| C[("PostgreSQL")]
```

**Security**

- Passwords hashed with `bcryptjs`
- JWT authentication with a one-day expiry
- Account status checked in the database on every authenticated request
- Role-based authorization enforced on the server
- Rate limiting on login and registration (10 attempts per 15 minutes per IP)
- `helmet` security headers and CORS restricted to the configured client
- Server startup stops if `DATABASE_URL` or `JWT_SECRET` is missing

**Data integrity**

- Enums, foreign keys and `CHECK` constraints reject invalid states
- Transactions with row locking protect assignment and status changes

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, Material UI 6, React Router 6, Axios, Recharts, dayjs |
| Backend | Node.js (ES Modules), Express 5, `pg`, `jsonwebtoken`, `bcryptjs`, `express-rate-limit`, `helmet`, `cors`, `morgan`, `dotenv` |
| Database | PostgreSQL |

## Getting Started

**Prerequisites:** Node.js 18+, PostgreSQL 14+ and Git.

For detailed instructions, including Windows commands and troubleshooting, see the **[Setup Guide](SETUP_GUIDE.md)**.

```bash
# 1. Clone the repository
git clone https://github.com/TalhaZaheerDev/complaint-portal.git
cd complaint-portal

# 2. Create the database
createdb -U postgres complaint_portal

# 3. Start the backend
cd server
cp .env.example .env      # set DATABASE_URL and JWT_SECRET
npm install
npm run db:reset          # creates tables and demo data (erases existing data)
npm run dev
```

In a second terminal, from the project root:

```bash
# 4. Start the frontend
cd client
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Demo Accounts

All seeded accounts use the password `Password123!`. These are for local development only.

| Role | Email |
| --- | --- |
| Admin | `admin@portal.test` |
| Staff | `staff1@portal.test`, `staff2@portal.test` |
| Resident | `resident1@portal.test`, `resident2@portal.test` |

## Roles and Permissions

| Action | Resident | Staff | Admin |
| --- | :---: | :---: | :---: |
| Self-register | Yes | No | No |
| Submit a complaint | Yes | No | No |
| View complaints | Own | Assigned | All |
| Comment | Own | Assigned | All |
| Assign or reassign (unresolved only) | No | No | Yes |
| Start work, resolve, reopen | No | Assigned | All |
| Admin dashboard | No | No | Yes |
| Manage staff, locations and categories | No | No | Yes |

## API Reference

Base URL: `http://localhost:5000/api`

Protected routes require the header `Authorization: Bearer <token>`.

### Authentication and general

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API and database health check |
| `POST` | `/auth/register` | Public | Register a resident account |
| `POST` | `/auth/login` | Public | Log in and receive a token |
| `GET` | `/auth/me` | Authenticated | Current user profile |
| `GET` | `/meta` | Authenticated | Active categories and locations; staff list for admins |
| `GET` | `/dashboard` | Authenticated | Role-scoped statistics and chart data |

### Complaints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/complaints` | Authenticated | Role-scoped list; filters: `status`, `priority`, `category_id`, `overdue` |
| `POST` | `/complaints` | Resident | Create a complaint |
| `GET` | `/complaints/:id` | Owner, assignee, admin | Details, comments and history |
| `PATCH` | `/complaints/:id/assign` | Admin | Assign or reassign |
| `PATCH` | `/complaints/:id/status` | Assignee, admin | Change status |
| `POST` | `/complaints/:id/comments` | Owner, assignee, admin | Add a comment |

### Administration (admin only)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/users?role=staff` | List staff with workload counts |
| `POST` | `/users/staff` | Create a staff account |
| `PATCH` | `/users/:id/deactivate` | Deactivate staff and release open complaints |
| `PATCH` | `/users/:id/reactivate` | Restore a staff account |
| `GET`, `POST` | `/locations` | List or add locations |
| `PATCH` | `/locations/:id` | Rename a location |
| `PATCH` | `/locations/:id/deactivate`, `/locations/:id/reactivate` | Deactivate or restore a location |
| `GET`, `POST` | `/categories` | List or add categories |
| `PATCH` | `/categories/:id` | Rename a category |
| `PATCH` | `/categories/:id/deactivate`, `/categories/:id/reactivate` | Deactivate or restore a category |

## Project Structure

```text
complaint-portal/
├── client/                  React single-page application
│   └── src/
│       ├── api/             Axios instance and API modules
│       ├── components/      admin, common, complaints, layout
│       ├── context/         Authentication and notifications
│       ├── hooks/           Complaint data hooks
│       ├── pages/           auth, resident, staff, admin, shared
│       ├── routes/          Route definitions and protection
│       ├── theme/           Material UI theme
│       └── utils/           Constants and formatters
├── server/                  Express REST API
│   └── src/
│       ├── config/          Database connection
│       ├── db/              Schema, migrations and seed data
│       ├── middleware/      Authentication and authorization
│       ├── routes/          API route handlers
│       └── utils/           SLA calculation
├── SETUP_GUIDE.md
└── README.md
```

## Scripts

| Location | Command | Description |
| --- | --- | --- |
| `server/` | `npm run dev` | Start the API with auto-restart |
| `server/` | `npm start` | Start the API |
| `server/` | `npm run db:migrate` | Drop and recreate all tables (**erases data**) |
| `server/` | `npm run db:migrate:001` | Upgrade an older database without erasing data |
| `server/` | `npm run db:seed` | Insert demo data into empty tables |
| `server/` | `npm run db:reset` | Migrate, then seed (**erases data**) |
| `client/` | `npm run dev` | Start the development server |
| `client/` | `npm run build` | Create a production build |
| `client/` | `npm run preview` | Preview the production build |

## Limitations

- No automated tests
- The token is stored in `localStorage`
- Title search and pagination run in the browser
- No email or SMS notifications, and no photo attachments
- Not yet deployed to a hosting service

## Team

**Group 3**, Web Engineering, BSCS Bridging (Evening), Department of Computer Science, NUML Islamabad

- Talha Zaheer Malik (Group Head)
- Husnain Ahmad
- Awais Ahmad
- Jasim Younis