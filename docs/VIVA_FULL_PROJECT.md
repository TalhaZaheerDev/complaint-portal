# Full Project Viva Guide — 25 Most Likely Questions & Model Answers

A concise revision sheet covering the full **PERN stack** (PostgreSQL, Express, React, Node.js) for the **Residential Complaint & Maintenance Portal**.

---

## Database Design & Transactions

**1. What are the core tables in your database and how do they relate?**  
`users`, `categories`, `locations`, `complaints`, `comments`, and `status_history`. `complaints` has foreign keys to `users` (`resident_id` and nullable `assigned_to`), `categories`, and `locations`. `comments` and `status_history` each reference `complaints` and `users`.

**2. Why is `status_history` a separate table instead of just storing `status` on `complaints`?**  
`complaints.status` only tells you the *current* state. `status_history` provides an immutable audit trail recording every transition (`old_status`, `new_status`, `note`, `changed_by`, `changed_at`) for accountability and timeline display.

**3. Why do you use PostgreSQL transactions (`BEGIN` / `COMMIT` / `ROLLBACK`) when creating complaints, assigning staff, or changing status?**  
Those operations execute multiple writes together (e.g., updating `complaints`, inserting into `status_history`, and inserting a `resolution_note` into `comments`). Wrapping them in a transaction guarantees atomicity — either all writes succeed or none are saved.

**4. What does `SELECT ... FOR UPDATE` do during assignment and status changes?**  
It locks the complaint row inside the transaction until commit, preventing race conditions where two admins or users modify the same complaint simultaneously.

**5. Why is `is_overdue` computed in SQL instead of stored as a boolean column?**  
Overdue status depends on the current time (`status <> 'resolved' AND due_at < NOW()`). Computing it dynamically ensures it is never stale and needs no cron job to flip flags.

---

## Authentication, Security & Access Control

**6. How does authentication work from login to subsequent API requests?**  
The user submits email/password to `POST /api/auth/login`. The backend verifies the password against the `bcryptjs` hash and returns a signed JWT containing `{ id, role }`. The React client stores the token in `localStorage` and attaches `Authorization: Bearer <token>` to every request via an Axios interceptor.

**7. Why do you hash passwords with `bcryptjs` instead of storing plain text or SHA-256?**  
Plain text exposes all users if the database leaks, and fast hashes like SHA-256 are vulnerable to brute-force/rainbow-table attacks. `bcryptjs` adds a unique salt per user and is intentionally slow to resist guessing attacks.

**8. How do you prevent a user from registering themselves as an admin?**  
In `POST /api/auth/register`, the server completely ignores any `role` field sent in `req.body` and lets PostgreSQL default the new user's role to `'resident'`.

**9. How does role-based access control (RBAC) work across frontend and backend?**  
On the **frontend**, `ProtectedRoute` and conditional sidebar items improve UX by showing only relevant pages. On the **backend**, `authenticate` verifies the JWT and `authorize('admin')` / `canSee(user, complaint)` strictly enforce permissions on every endpoint.

**10. How do you protect against SQL Injection?**  
Every database query uses parameterized placeholders (`$1, $2, ...`) via the `pg` library. User input is never concatenated directly into SQL strings.

**11. How do you protect against XSS (Cross-Site Scripting)?**  
React automatically escapes all text rendered inside JSX (`{value}`), so malicious `<script>` tags inside titles or comments render as harmless text. The Express backend also uses `helmet()` to set secure HTTP headers.

**12. Why does `GET /complaints/:id` return `404` instead of `403` when a resident requests another resident's complaint?**  
To avoid leaking whether a complaint with that ID exists. Returning `404` treats unauthorized records the same as nonexistent ones.

---

## REST API & Architecture

**13. Why is the API structured with HTTP verbs like `POST`, `GET`, and `PATCH`?**  
Following REST conventions: `GET` reads data without side effects, `POST` creates new resources (complaints, comments), and `PATCH` performs partial updates (assigning staff or transitioning status).

**14. Why is `due_at` calculated on the server instead of the client?**  
Client clocks and payloads can be manipulated. Calculating `due_at` from `SLA_HOURS` on the backend guarantees every complaint gets an accurate, tamper-proof deadline.

**15. How does the `router.param('id', ...)` middleware help in Express?**  
It validates that `:id` contains only digits (`^\d+$`) before any route handler runs, returning a clean `400 Invalid id` instead of letting PostgreSQL throw a `500` cast error.

**16. What is CORS and why did you configure it in Express?**  
Because the frontend (`localhost:5173`) and backend (`localhost:5000`) run on different origins (different ports), browsers block cross-origin requests unless the server allows `CLIENT_ORIGIN` via `cors()`.

**17. What happens when two complaints share the same category or location? How do you avoid repeated hardcoding?**  
Categories and locations are normalized into separate tables and served by `GET /api/meta`. Both dropdowns and filters read dynamically from that endpoint.

---

## React Frontend, State, Context & Routing

**18. Why did you choose React Context over Redux for global state?**  
Global state in this app is small and rarely changes (authenticated user, light/dark theme mode, and snackbar notifications). React Context is built-in, clean, and avoids boilerplate.

**19. How does session persistence work when the user refreshes the page?**  
On mount, `AuthContext` checks `localStorage` for a saved JWT and calls `GET /auth/me`. While that request is in flight, `loading` is `true`, so `ProtectedRoute` waits before deciding whether to render the page or redirect to `/login`.

**20. How do Axios interceptors improve the codebase?**  
The request interceptor attaches the JWT token to every outgoing call automatically. The response interceptor catches `401` errors globally (skipping `/auth/login` and `/auth/register`), clears stale tokens, and redirects to `/login`.

**21. Why do you store complaint filters in the URL query string (`useSearchParams`)?**  
So active filters persist across browser refreshes and Back/Forward navigation, and filtered views can be bookmarked or shared.

**22. How do custom hooks (`useComplaints` and `useComplaint`) improve maintainability?**  
They encapsulate API fetching, loading, error, `notFound`, and `refetch` logic so Resident, Staff, and Admin pages reuse the same code without duplication.

**23. How does the app handle responsiveness between desktop and mobile?**  
MUI breakpoints (`xs`, `sm`, `md`, `lg`) adapt the grid layouts, the `Sidebar` switches from a permanent drawer on desktop to a slide-out drawer on mobile, and `ComplaintsList` switches automatically between `ComplaintsTable` and `ComplaintCard`.

**24. How do you ensure a consistent light and dark theme across both MUI and Recharts?**  
`theme/theme.js` defines one centralized theme and semantic color palette (`status`, `priority`, `overdue`). Mode state is persisted in `localStorage`, and both MUI components and Recharts series/tooltips read from `useTheme()`.

**25. Why is `client/.env.example` committed while `.env` is ignored in Git?**  
`.env` stores environment-specific configuration and secrets (like `DATABASE_URL` and `JWT_SECRET`), so committing it is a security risk. `.env.example` safely documents the required variable names for anyone cloning the repository.

---

## Design System & Staff Management

The frontend uses a **dark-only editorial design system** defined once in `client/src/theme/theme.js` (`#0A0A0C` canvas, `#16181D → #0F1115` glassy cards with 1px hairline borders, warm amber `#F7C04A → #D98A0B` primary accent, steel `#A9B8D6 → #7F92B8` secondary actions, `Manrope` headings + `DM Sans` body text, and zero decorative icons). Staff management is implemented via `/api/users` with soft deletes, transactional complaint unassignment, and per-request `is_active` verification.

**26. Why do we deactivate staff (`is_active = false`) instead of running `DELETE FROM users`?**  
`status_history` and `comments` reference `users.id` via foreign keys. Hard-deleting a staff member would either fail with a foreign-key violation or destroy the complaint audit trail. Soft deletion preserves history and allows restoring the account later.

**27. Why must deactivating a staff member happen inside a single PostgreSQL transaction?**  
Deactivation performs multiple writes: setting `is_active = false`, setting `assigned_to = NULL` and `status = 'pending'` on every open complaint, and inserting a `status_history` row for each. A transaction ensures either all changes commit together or none do if an error occurs.

**28. Why does the `authenticate` middleware query `is_active` in PostgreSQL on every request even though JWTs are stateless?**  
A signed JWT remains cryptographically valid until it expires (`1d`). Without checking the database, a removed staff member could keep calling the API until their token expired. Checking `is_active` (and current `role`) revokes access immediately.

**29. What happens to a removed staff member's resolved complaints vs. open complaints?**  
Open (unresolved) complaints are automatically returned to `pending` with `assigned_to = NULL` and a history note so an admin can reassign them. Resolved complaints keep their original `assigned_to` value so historical accountability stays intact.

**30. Why did we remove the light theme and switch to a single dark-only design token file?**  
A focused dark-only palette keeps contrast predictable across cards, charts, inputs, and dot-pills, eliminates theme-switching edge cases, and centralizes all colors, radii, spacing, and typography inside `theme/theme.js`.

**31. Why are `Peak: <category>` and the dashed average line calculated on the frontend from `byCategory`?**  
The API already returns `{ name, count }` per category. Computing the max entry and arithmetic mean directly from that array avoids redundant backend queries while keeping chart annotations reactive.

---

## Reference Data & Migrations

**32. Why is reference data (locations and categories) admin-owned rather than hardcoded or user-entered?**  
Allowing residents to type free-text buildings or categories creates typos and duplicates (`"Block A"` vs. `"block-a"`), which breaks filtering and dashboard charts. Admin-owned reference tables keep data clean, normalized, and consistent.

**33. Why do we deactivate locations and categories instead of hard-deleting them?**  
`complaints` references `locations(id)` and `categories(id)` with `ON DELETE RESTRICT`. Hard-deleting an entry used by past complaints would either fail or corrupt historical records. Setting `is_active = FALSE` hides it from new submissions while keeping old complaints readable.

**34. Why did we write an incremental migration (`001_location_category_active.sql`) instead of running `npm run db:reset`?**  
`db:reset` drops and recreates all tables, erasing live user data. An incremental `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` migration safely upgrades an existing database in place while keeping `schema.sql` updated for fresh installs.

**35. Why does `GET /api/meta` filter `WHERE is_active = TRUE`?**  
`/meta` feeds the dropdowns for creating new complaints. Filtering out inactive rows ensures residents can only select valid, currently active buildings, areas, and categories, while existing complaints join directly on IDs so historical labels still display normally.
