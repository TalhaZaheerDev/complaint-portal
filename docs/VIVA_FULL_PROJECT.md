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
