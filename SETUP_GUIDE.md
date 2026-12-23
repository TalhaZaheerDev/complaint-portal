# MaintainHub — Complete Setup Guide

This guide walks you through running **MaintainHub** from scratch on a fresh computer.

---

## 1. Install Required Software

Install these three tools before starting:

1. **Node.js (v18 or newer)**
   - Download the **LTS** installer from https://nodejs.org
   - Verify in a terminal:
     ```bash
     node -v
     npm -v
     ```
2. **PostgreSQL (v14 or newer)**
   - Download from https://www.postgresql.org/download
   - During setup, keep the default port **`5432`** and **write down the password** you choose for the `postgres` user.
   - Verify in a terminal:
     ```bash
     psql --version
     ```
3. **Git**
   - Download from https://git-scm.com
   - Verify in a terminal:
     ```bash
     git --version
     ```

---

## 2. Clone the Repository

```bash
git clone https://github.com/TalhaZaheerDev/complaint-portal.git
cd complaint-portal
```

---

## 3. Create the Empty PostgreSQL Database

Run one of the following options:

- **Option A (`createdb`):**
  ```bash
  createdb -U postgres complaint_portal
  ```
- **Option B (`psql`):**
  ```bash
  psql -U postgres -c "CREATE DATABASE complaint_portal;"
  ```
- **Option C (pgAdmin):**
  Open **pgAdmin** → expand **Servers** → right-click **Databases** → **Create** → **Database...** → name it `complaint_portal` → click **Save**.

---

## 4. Configure Environment Files

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```bash
# macOS / Linux
cp server/.env.example server/.env

# Windows PowerShell
Copy-Item server\.env.example server\.env
```

Edit `server/.env` with your PostgreSQL password and a long random secret:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/complaint_portal
JWT_SECRET=replace-with-a-long-random-secret-string
CLIENT_ORIGIN=http://localhost:5173
```

> If your password contains special characters, URL-encode them (`@` → `%40`, `#` → `%23`, `/` → `%2F`).

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```bash
# macOS / Linux
cp client/.env.example client/.env

# Windows PowerShell
Copy-Item client\.env.example client\.env
```

Its contents should be:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 5. Install Dependencies & Initialize Database

### Terminal 1 — Backend

```bash
cd server
npm install
npm run db:reset
npm run dev
```

You should see:

```text
Schema created.
Seeded. Login: admin@portal.test / Password123!
API running on http://localhost:5000
```

Quick check: open `http://localhost:5000/api/health` in your browser. It should return JSON containing `"status":"ok"`.

### Terminal 2 — Frontend

Open a **new** terminal in the project root:

```bash
cd client
npm install
npm run dev
```

You should see Vite running at `http://localhost:5173`.

> **Windows PowerShell tip:** If you see a script execution policy error when running `npm`, use `npm.cmd` instead (for example `npm.cmd install` and `npm.cmd run dev`).

---

## 6. Open the App & Log In

Go to **http://localhost:5173**.

Every demo account uses the password **`Password123!`**.

| Role | Email | Password | Opens |
| --- | --- | --- | --- |
| Admin | `admin@portal.test` | `Password123!` | `/dashboard` |
| Staff 1 | `staff1@portal.test` | `Password123!` | `/assignments` |
| Staff 2 | `staff2@portal.test` | `Password123!` | `/assignments` |
| Resident 1 | `resident1@portal.test` | `Password123!` | `/my-complaints` |
| Resident 2 | `resident2@portal.test` | `Password123!` | `/my-complaints` |

You can also click the **Resident**, **Staff**, or **Admin** quick-fill buttons on the login card and then click **Sign in**.

---

## 7. Common Errors & Fixes

| Error Message | Cause | Fix |
| --- | --- | --- |
| `Missing required environment variable(s): DATABASE_URL, JWT_SECRET` | `server/.env` is missing or empty | Copy `server/.env.example` to `server/.env` and fill in both values |
| `password authentication failed for user "postgres"` | Incorrect database password | Double-check your password in `server/.env` and URL-encode special characters |
| `database "complaint_portal" does not exist` | Database was not created | Create `complaint_portal` using Step 3 |
| `connect ECONNREFUSED 127.0.0.1:5432` | PostgreSQL is stopped | Start the PostgreSQL service (`services.msc` on Windows, `brew services start postgresql` on macOS) |
| `createdb: command not found` | PostgreSQL `bin/` is not in PATH | Use pgAdmin (Option C in Step 3) or add PostgreSQL's `bin` folder to PATH |
| `Network Error` on login page | API is down or `VITE_API_URL` is wrong | Ensure Terminal 1 is running `npm run dev` on port `5000`; restart client after editing `client/.env` |
| CORS error in browser console | `CLIENT_ORIGIN` mismatch | Ensure `CLIENT_ORIGIN=http://localhost:5173` in `server/.env` and restart the server |
| `Port 5000 already in use` | Another process uses port 5000 | Change `PORT` in `server/.env` and update `VITE_API_URL` in `client/.env` to match |
| `Too many authentication attempts` (HTTP 429) | Exceeded 10 login/register attempts in 15 min | Wait 15 minutes or restart the backend dev server |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Windows PowerShell policy | Run `npm.cmd` instead of `npm` |
