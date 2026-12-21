# Viva Guide — Part 3: Staff & Admin Workflows, Analytics & Polish

This guide explains the key concepts and design decisions in Part 3 of the **Residential Complaint and Maintenance Portal** frontend in simple language for viva preparation.

---

## 1. Key Concepts & Design Decisions

### Shared Action Dialogs (`AssignDialog` & `StatusActionDialog`)
Staff and Admin perform the same core mutations from multiple screens (`ComplaintActions` on the detail page, quick action buttons on `/assignments`, the `"Needs attention"` table on `/dashboard`, and the row menu on `/complaints`).
- We extracted **`AssignDialog.jsx`** and **`StatusActionDialog.jsx`** inside `src/components/complaints/` so validation, loading states, error snackbars, and API calls live in one place.
- **`StatusActionDialog`** enforces a **minimum 10-character resolution note** when moving to `resolved`, matching the backend rule that resolving requires a note.
- After any action succeeds, the parent calls `refetch()` so the complaint header, status timeline, comments thread (including the new green `resolution_note`), and dashboard counters stay immediately in sync.

### Role-Gated Action Panel (`ComplaintActions.jsx`)
- **Residents** always get `null` — no action card is rendered.
- **Staff** only see status buttons if `complaint.assigned_to === user.id`.
- **Admin** can assign/reassign any non-resolved complaint and also trigger valid status transitions.
- Buttons are generated strictly from `ALLOWED_STATUS_TRANSITIONS` (`assigned → in_progress`, `in_progress → resolved`, `resolved → in_progress`), so invalid transitions are never offered in the UI.

### Extending `ComplaintsTable` Without Duplication
Instead of creating separate tables for Resident, Staff, and Admin:
- Added two optional props to `ComplaintsTable`, `ComplaintCard`, and `ComplaintsList`:
  - `renderActions(complaint)` — injects row-level buttons or menus while calling `e.stopPropagation()` so clicking an action doesn't trigger row navigation.
  - `footer` — slots in MUI's `TablePagination` (10 / 25 / 50 rows per page) on `/complaints`.

### Priority & Overdue Sorting on Staff Assignments
On `/assignments`, tasks are sorted client-side so staff immediately see what matters most:
1. Overdue complaints first (`is_overdue === true`).
2. Highest priority next (`urgent` → `high` → `medium` → `low`).
3. Soonest `due_at` timestamp first.

### Theme-Aware Recharts Analytics (`/dashboard`)
- **Donut chart** (`PieChart` with `innerRadius`) shows unresolved complaints by priority using the exact semantic priority colors from `theme.js`.
- **Horizontal bar chart** (`BarChart` with `layout="vertical"`) displays complaint volume by category.
- Tooltips, gridlines, axis ticks, and legends pull directly from `theme.palette`, so charts look sharp in both light and dark mode. Empty states handle zero-data scenarios gracefully.

### Polish & Accessibility
- Subtle `<Fade>` route transitions in `AppShell.jsx`.
- Custom SVG favicon (`public/favicon.svg`) and dynamic `document.title` per route.
- Keyboard-accessible clickable table rows, tooltips on icon buttons, clear `aria-label` attributes, and high-contrast semantic chips.

---

## 2. Likely Viva Questions & Short Answers

**Q1. Why are `AssignDialog` and `StatusActionDialog` separate components instead of written inside `DashboardPage` or `ComplaintActions`?**  
They are reused across four places: `ComplaintActions`, `AssignmentsPage`, `DashboardPage`, and `AllComplaintsPage`. Extracting them avoids duplicating form validation, API calls, and error handling.

**Q2. How do you prevent clicking an "Assign" or "Resolve" button in a table row from also opening the complaint detail page?**  
The actions table cell calls `e.stopPropagation()` on both `onClick` and `onKeyDown`, stopping the event from bubbling up to the `<TableRow>` navigation handler.

**Q3. How does the app ensure invalid status transitions cannot happen?**  
The frontend only displays buttons allowed by `ALLOWED_STATUS_TRANSITIONS` (e.g., `assigned → in_progress`), and the backend independently enforces the same `TRANSITIONS` map inside a database transaction returning `409 Conflict` if violated.

**Q4. Why is the resolution note required on both frontend and backend?**  
Frontend validation (min 10 characters) gives instant user feedback and prevents unnecessary requests, while backend validation (`400 Bad Request`) guarantees data integrity even if someone calls the API directly with Postman or curl.

**Q5. How do the Recharts graphs automatically adapt to dark mode?**  
Instead of hardcoding colors like `#000` or `#fff`, we read `theme.palette.text.secondary`, `theme.palette.divider`, `theme.palette.background.paper`, and `theme.palette.semantic.priority` from MUI's `useTheme()` hook.

**Q6. Why does the Admin dashboard fetch `GET /complaints?overdue=true` separately?**  
`GET /dashboard` returns aggregated counts and chart series, while the `"Needs attention"` table needs the actual overdue complaint rows (ID, title, due date, assignee) to allow one-click assignment.

**Q7. How does client-side pagination work on `/complaints`?**  
We keep `page` and `rowsPerPage` (`10`, `25`, `50`) in state, slice the filtered array (`filtered.slice(start, start + rowsPerPage)`), and reset `page` to `0` whenever filters or search terms change.

**Q8. Why does `staff2` see no action buttons even if they somehow open `staff1`'s complaint?**  
First, the backend returns `404` for complaints not assigned to `staff2`. Second, `ComplaintActions` checks `Number(complaint.assigned_to) === Number(user.id)` before rendering staff status buttons (defense in depth).
