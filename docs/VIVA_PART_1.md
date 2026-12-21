# Viva Guide — Part 1: Frontend Foundation

This guide explains the architecture, concepts, and design decisions behind Part 1 of the **Residential Complaint and Maintenance Portal** frontend (`client/`), written in simple language for viva preparation.

---

## 1. Key Concepts & Design Decisions

### Project Structure (Separation of Concerns)
The `client/src/` folder is organized by responsibility so every file stays small, readable, and easy to find:
- **`api/`** — All HTTP calls live here (`axios.js` plus one module per resource: `auth.js`, `complaints.js`, `meta.js`, `dashboard.js`). Components never hardcode URLs or Axios headers.
- **`context/`** — Global React state shared across the whole app: `AuthContext` (who is logged in) and `NotificationContext` (toast/snackbar messages).
- **`components/common/`** — Reusable UI building blocks (`StatusChip`, `PriorityChip`, `OverdueBadge`, `PageHeader`, `EmptyState`, `LoadingSkeleton`, `ConfirmDialog`, `StatCard`) shared by Parts 2 and 3.
- **`components/layout/`** — The persistent shell (`AppShell`, `Sidebar`, `Topbar`).
- **`pages/`** — Grouped by role (`auth/`, `resident/`, `staff/`, `admin/`, `shared/`).
- **`routes/`** — Route definitions (`AppRoutes.jsx`) and access guard (`ProtectedRoute.jsx`).
- **`theme/theme.js`** — Central Material UI design system with light/dark mode and semantic colors.
- **`utils/`** — Shared constants (`constants.js`) and formatting helpers (`formatters.js`).

### Axios Instance & Interceptors
Instead of passing the base URL and JWT manually on every request, we created one Axios instance in `src/api/axios.js`:
- **Base URL from environment**: `import.meta.env.VITE_API_URL` lets us point the same code to localhost in development or a live server in production without editing source files.
- **Request interceptor**: Automatically reads the JWT from `localStorage` and attaches `Authorization: Bearer <token>`.
- **Response interceptor**: Watches for `401 Unauthorized` responses. If the user's token expires or is invalid (on non-login/register requests), it clears `localStorage` and redirects to `/login`.
- **Error helper (`getErrorMessage`)**: Extracts `error.response.data.message` returned by our Express API so error snackbars always show clear, human-readable messages.

### Authentication & Session Restoration (`AuthContext`)
When the app loads or the browser refreshes, React state resets to empty. To keep the user logged in:
1. On login or register, we store both the JWT and user object in `localStorage`.
2. When `AuthProvider` mounts, it checks if a token exists in `localStorage` and calls `GET /auth/me` to verify it against the backend.
3. While `GET /auth/me` is running, `loading` is `true`, so `ProtectedRoute` shows a spinner instead of prematurely redirecting to `/login`.
4. If `/auth/me` fails (expired/tampered token), `clearSession()` removes the stored auth and forces sign-in again.

### Role-Based Route Protection (`ProtectedRoute`)
`ProtectedRoute` handles two checks:
1. **Authentication**: Not logged in → redirect to `/login` (saving the requested URL in router state).
2. **Authorization**: Logged in, but role not in `allowedRoles` → render the friendly `403 Access Denied` page.

After login, users are redirected to their role's home route:
- `resident` → `/my-complaints`
- `staff` → `/assignments`
- `admin` → `/dashboard`

> **Important security note**: Frontend guards improve user experience, but **real security lives on the backend** where Express checks the JWT signature and user role on every API request.

### Responsive Layout & Design System
- **Light & dark mode**: Controlled by `ColorModeContext` (in `theme/theme.js`) and saved to `localStorage` under `portal_theme_mode`, so the user's preference persists across refreshes.
- **Typography**: `@fontsource/inter` bundles the Inter font locally so it loads fast and works offline during demos/vivas.
- **Semantic colors**: Status (`pending`=grey, `assigned`=blue, `in_progress`=amber, `resolved`=green), priority (`low`=grey, `medium`=blue, `high`=orange, `urgent`=red), and overdue (red accent) are defined once in `theme.js`.
- **Responsive shell**: On desktop (`md+`), the sidebar is a permanent `256px` drawer. On phones/tablets, it collapses into a temporary slide-out drawer toggled by the topbar menu button.

### Global Notifications (`NotificationContext`)
A single MUI `Snackbar` + `Alert` sits at the root of the app. Any component can call `useNotify()` to trigger `notify.success(...)`, `notify.error(...)`, `notify.info(...)`, or `notify.warning(...)` without duplicating snackbar state on every page.

---

## 2. Likely Viva Questions & Short Answers

**Q1. Why do we use an Axios interceptor instead of adding the JWT header in every API call?**  
Because it follows the DRY (Don't Repeat Yourself) principle. One request interceptor automatically attaches the token to every request, and one response interceptor handles expired tokens (`401`) globally in one place.

**Q2. What happens when a user refreshes the page while logged in?**  
React state is wiped on refresh, so `AuthContext` reads the token from `localStorage` and calls `GET /auth/me`. While waiting, `loading` is `true` so protected routes wait instead of redirecting. If the token is valid, the user stays logged in; otherwise they are logged out.

**Q3. If a resident edits the frontend JavaScript to bypass `ProtectedRoute` and visit `/dashboard`, can they see admin data?**  
No. `ProtectedRoute` is only for UI navigation. The Express backend verifies the JWT and checks `req.user.role` on every protected endpoint, so unauthorized API requests are still rejected with `401`/`403`.

**Q4. Why did you use React Context instead of Redux?**  
Our global client state is small and simple: the current user/auth state, theme mode, and snackbar notifications. React Context is built into React, needs zero extra dependencies, and is easier to read and maintain for a project of this size.

**Q5. How does the `401` interceptor avoid an infinite redirect loop on wrong passwords?**  
The response interceptor explicitly skips `/auth/login` and `/auth/register` requests. A wrong password during login returns `401`, which is caught by the login form and shown in an error snackbar instead of triggering a page redirect.

**Q6. How do you make sure the layout works well on both phones and desktops?**  
We use Material UI's responsive breakpoint system (`xs`, `sm`, `md`, `lg`). The sidebar renders as a temporary slide-out `Drawer` on mobile (`xs`–`sm`) and a permanent `Drawer` on desktop (`md+`). The login screen stacks vertically on small screens and splits into two columns on desktop.

**Q7. Why is `@fontsource/inter` installed instead of linking Google Fonts in `index.html`?**  
Bundling the font via npm guarantees consistent typography with zero external CDN requests — helpful for faster loading, privacy, and offline viva demos.

**Q8. Why does `client/.env.example` exist separately from `.env`?**  
`.env` files can hold environment-specific or sensitive values and are listed in `.gitignore` so they aren't pushed to GitHub. `.env.example` is committed to show other developers which environment variables the app expects (`VITE_API_URL`).

---

## 3. Auth UI Design Decisions

- **Shared, modular components (`pages/auth/components/`)**: `AuthLayout`, `BrandPanel`, `PasswordField`, and `DemoAccounts` are extracted so `LoginPage` and `RegisterPage` stay short, consistent, and easy to maintain.
- **Calm B2B SaaS layout**: A `45% / 55%` desktop split pairs a restrained deep-navy brand panel (subtle grid texture, no decorative blobs or loud gradients) with a neutral, vertically centred form column. On mobile/tablet, the brand panel collapses into a slim top bar so the form is immediately visible.
- **Practical form usability**: Labels sit above inputs for faster scanning, every input uses a consistent `44px` height and `8px` radius with a clear focus ring, `PasswordField` adds an accessible show/hide toggle and live Caps Lock detection, and API errors render both inline (clearing as the user types) and via snackbar.
- **Motion & accessibility**: Only subtle `150–190ms` transitions and a gentle form fade-in are used, both disabled automatically under `prefers-reduced-motion`. All controls support keyboard navigation and AA contrast in light and dark modes.
- **Honest scope**: No non-existent features (no "Forgot password", "Remember me", or social login buttons) are shown; instead, a compact **Demo accounts** row (`Resident`, `Staff`, `Admin`) makes viva testing effortless without auto-submitting.

