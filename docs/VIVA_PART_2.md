# Viva Guide — Part 2: Resident Flow & Complaint Details

This guide explains the key concepts and design decisions in Part 2 of the **Residential Complaint and Maintenance Portal** frontend in simple language for viva preparation.

---

## 1. Key Concepts & Design Decisions

### Custom Hooks (`useComplaints` and `useComplaint`)
Instead of repeating `useState` + `useEffect` + `try/catch` logic inside every page component, we extracted data-fetching into two reusable hooks in `src/hooks/useComplaints.js`:
- **`useComplaints(filters)`** fetches `GET /complaints` with query parameters and returns `{ complaints, loading, error, refetch }`. It will be reused directly by Staff and Admin pages in Part 3.
- **`useComplaint(id)`** fetches `GET /complaints/:id` and returns `{ complaint, comments, history, loading, error, notFound, refetch }`, cleanly separating `404`/`400` responses into a `notFound` flag so unauthorized or missing IDs show a friendly empty state instead of a generic error banner.

### Reusable Complaint List & Responsive Switching
In `src/components/complaints/`:
- **`ComplaintsTable`** renders a full desktop data table where every row is clickable and keyboard-accessible (`tabIndex={0}`, `Enter`/`Space` opens `/complaints/:id`).
- **`ComplaintCard`** renders compact, touch-friendly cards for mobile screens.
- **`ComplaintsList`** automatically switches between the two using MUI's `useMediaQuery(theme.breakpoints.down('md'))`. Staff and Admin pages in Part 3 can drop this in unchanged.

### URL-Synced Filtering (`useSearchParams`)
Server-side filters (`status`, `priority`, `category_id`, `overdue`) are stored in the URL query string (for example: `/my-complaints?status=pending&overdue=true`) rather than plain component state:
- Refreshing the browser preserves the active filters.
- Clicking a complaint and pressing the browser **Back** button returns to the exact filtered list.
- Links to filtered views can be bookmarked or shared.

The title search box filters **client-side** on the already-fetched complaints for instant typing feedback without spamming the backend on every keystroke.

### Grouped Location Select & SLA Priority Selector
On `/complaints/new`:
- **Locations** from `GET /meta` are grouped by `building` using a `Map` and rendered with MUI `<ListSubheader>` elements so residents pick a building section and then the exact area.
- **Priority** uses an exclusive `<ToggleButtonGroup>` displaying each priority's expected resolution window (**Urgent 24h**, **High 48h**, **Medium 5 days**, **Low 10 days**), helping residents choose realistic urgency levels.
- On submit, the server computes `due_at` inside a database transaction and writes the first `"Complaint submitted"` entry to `status_history`. The frontend then redirects directly to `/complaints/:id`.

### Complaint Detail Page & Instant Comments
`/complaints/:id` is shared by all three roles (`resident`, `staff`, `admin`):
- **Authorization safety**: The route doesn't restrict by role on the frontend because ownership is determined per record on the server. If a resident enters another resident's complaint ID in the URL, the API returns `404` (not `403`, so we don't leak whether the ID exists).
- **Instant comment updates**: `POST /complaints/:id/comments` returns `{ id, body, kind, created_at }` without joining `users`. We enrich that object with `user.full_name` and `user.role` from `useAuth()` and append it to React state immediately — no full page reload needed.
- **Resolution notes**: Comments with `kind === 'resolution_note'` render inside a distinct green card with a checkmark icon and a **"Resolution note"** badge so key outcomes stand out from regular discussion.
- **Status Timeline**: Displays `status_history` chronologically (oldest at the top) with the latest step visually highlighted.
- **`ComplaintActions` slot**: Currently returns `null` for residents and acts as a clean mount point where Part 3 will add staff/admin assignment and status-transition controls.

---

## 2. Likely Viva Questions & Short Answers

**Q1. Why do you store filter values in the URL query string instead of `useState`?**  
So filters survive page refreshes and browser Back/Forward navigation, and filtered URLs can be shared or bookmarked directly.

**Q2. What is the benefit of custom hooks like `useComplaints`?**  
They separate API/loading/error logic from UI rendering, eliminate duplicated code across Resident, Staff, and Admin pages, and make components shorter and easier to read.

**Q3. Why does opening another resident's complaint ID return `404` instead of `403`?**  
Returning `404` prevents information leakage (attackers can't tell which complaint IDs exist belonging to other users). The UI displays *"Complaint not found or you do not have access"*.

**Q4. Why is the title search done client-side while status/priority/category/overdue are done server-side?**  
The backend `GET /complaints` endpoint already supports `status`, `priority`, `category_id`, and `overdue` query params in SQL. Doing title search client-side on the returned list gives instant feedback with zero extra API requests on every keystroke.

**Q5. How does the new comment appear immediately without reloading the page?**  
After `POST /complaints/:id/comments` succeeds, we take the newly created comment returned by the API, attach the logged-in user's `full_name` and `role` from `AuthContext`, and append it to the `comments` state array.

**Q6. How is a resolution note distinguished from a regular comment?**  
Each comment has a `kind` column (`'comment'` or `'resolution_note'`). When `kind === 'resolution_note'`, the UI renders it with a green background/border, checkmark avatar, and a `"Resolution note"` chip.

**Q7. Why did you create separate `ComplaintCard` and `ComplaintsTable` components?**  
Wide multi-column tables are hard to read and scroll on phones. Rendering cards on small screens (`< md`) and a table on desktops gives the best usability on every device size.

**Q8. Where is `due_at` calculated — frontend or backend?**  
On the **backend** (`server/src/utils/sla.js`), so a user can't tamper with deadlines from the browser. The frontend only displays the SLA label as guidance and renders the server-returned `due_at` using `dayjs` relative time.
