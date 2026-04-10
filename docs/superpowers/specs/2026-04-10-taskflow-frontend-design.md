# TaskFlow Frontend — Design Spec

## Context

Take-home assignment for a **Frontend Engineer** role. Build a task management system frontend with React against a mock API. No backend required — use MSW to simulate the API contract from Appendix A.

**Evaluated on:** Correctness, component design, UI/UX, Docker/DevEx, README quality, and bonus features.

---

## Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Build tool | Vite | Fast dev server, minimal config, industry standard for React SPAs |
| Language | TypeScript | Spec says "strongly preferred" |
| Framework | React 18 | Required by spec |
| Routing | React Router v7 | SPA routing with protected route support |
| Styling | Tailwind CSS | Utility-first, responsive design with minimal custom CSS |
| Components | shadcn/ui | Accessible, production-grade components copied into the project (not a dependency) |
| Mock API | MSW v2 | Intercepts real fetch calls at network level — components use real HTTP, swappable for real backend |
| Data fetching | TanStack React Query v5 | Caching, loading/error states, optimistic updates, cache invalidation |
| Auth state | React Context + localStorage | Simple, no extra library needed for a single global concern |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable | Lightweight, accessible, modern DnD for Kanban board |
| Container | Docker (multi-stage) + Nginx | Node builds, Nginx serves — small production image |

---

## Data Model (MSW In-Memory Store)

These mirror the spec exactly. Stored in a plain JS Map/object, reset on page refresh.

### User
| Field | Type | Notes |
|-------|------|-------|
| id | string (uuid) | Generated with `crypto.randomUUID()` |
| name | string | Required |
| email | string | Unique, required |
| password | string | Stored as-is in mock (no real hashing needed) |
| created_at | string (ISO 8601) | Auto-set on creation |

### Project
| Field | Type | Notes |
|-------|------|-------|
| id | string (uuid) | |
| name | string | Required |
| description | string | Optional |
| owner_id | string (uuid) | References User |
| created_at | string (ISO 8601) | |

### Task
| Field | Type | Notes |
|-------|------|-------|
| id | string (uuid) | |
| title | string | Required |
| description | string | Optional |
| status | "todo" \| "in_progress" \| "done" | Default: "todo" |
| priority | "low" \| "medium" \| "high" | Default: "medium" |
| project_id | string (uuid) | References Project |
| assignee_id | string (uuid) \| null | References User, nullable |
| due_date | string \| null | ISO date string, optional |
| created_at | string (ISO 8601) | |
| updated_at | string (ISO 8601) | |

---

## Mock API (MSW Handlers)

All handlers match the Appendix A spec exactly. MSW intercepts `fetch` calls at the service worker level — React code makes real HTTP requests.

### Auth
| Method | Endpoint | Behavior |
|--------|----------|----------|
| POST | /auth/register | Validate name/email/password, check email uniqueness, create user, return `{ token, user }` (201) |
| POST | /auth/login | Find user by email, check password, return `{ token, user }` (200) |

Token is a base64-encoded JSON string containing `{ user_id, email, exp }`. Not a real JWT — but the frontend treats it identically (stores it, sends it in Authorization header, checks expiry).

### Projects
| Method | Endpoint | Behavior |
|--------|----------|----------|
| GET | /projects | Return projects where user is owner OR has assigned tasks. Requires auth. |
| POST | /projects | Create project with owner_id = current user. Requires auth. (201) |
| GET | /projects/:id | Return project with nested tasks array. Requires auth. (200) |
| PATCH | /projects/:id | Update name/description. Owner only (403 otherwise). (200) |
| DELETE | /projects/:id | Delete project and all its tasks. Owner only. (204) |

### Tasks
| Method | Endpoint | Behavior |
|--------|----------|----------|
| GET | /projects/:id/tasks | List tasks. Support `?status=` and `?assignee=` query filters. (200) |
| POST | /projects/:id/tasks | Create task in project. Default status: "todo". (201) |
| PATCH | /tasks/:id | Update any subset of fields. Sets updated_at. (200) |
| DELETE | /tasks/:id | Delete task. (204) |

### Error Responses
All errors match the spec format:
- 400: `{ "error": "validation failed", "fields": { "email": "is required" } }`
- 401: `{ "error": "unauthorized" }` — missing or invalid token
- 403: `{ "error": "forbidden" }` — valid token but not authorized
- 404: `{ "error": "not found" }`

### Seed Data
Pre-loaded on MSW initialization:

**Users (3):**
- Test User: `test@example.com` / `password123` (required by spec for evaluator login)
- Alice Johnson: `alice@example.com` / `password123`
- Bob Smith: `bob@example.com` / `password123`

**Projects (2):**
- "Website Redesign" (owner: Test User) — has 3 tasks
- "Mobile App" (owner: Alice) — has 2 tasks, one assigned to Test User

**Tasks (5):**
- "Design homepage" — in_progress, high priority, assigned to Test User, due 2026-04-15
- "Set up CI/CD" — todo, medium priority, assigned to Alice, due 2026-04-20
- "Write landing copy" — done, low priority, unassigned
- "Build onboarding flow" — todo, high priority, assigned to Bob, due 2026-04-25
- "API integration" — in_progress, medium priority, assigned to Test User, due 2026-04-18

This ensures: the evaluator logs in as `test@example.com` and immediately sees projects (one owned, one via task assignment), tasks across all statuses/priorities, and other users in the assignee dropdown.

---

## Pages & Routes

| Route | Component | Auth | Description |
|-------|-----------|------|-------------|
| `/login` | LoginPage | Public | Email + password form, link to register |
| `/register` | RegisterPage | Public | Name + email + password form, link to login |
| `/projects` | ProjectListPage | Protected | Dashboard: project cards + create button |
| `/projects/:id` | ProjectDetailPage | Protected | Project header + Kanban task board |

**Protected routes:** Wrapper component checks auth context. If no token, redirect to `/login`. If token exists but API returns 401, clear token and redirect.

**Default redirect:** `/` redirects to `/projects` if authenticated, `/login` if not.

---

## Component Architecture

### Layout
- **AppLayout** — wraps all authenticated pages: Navbar + main content area
- **Navbar** — app name/logo, logged-in user's name, dark mode toggle, logout button
- **ProtectedRoute** — checks auth, redirects if unauthenticated

### Auth Feature
- **LoginPage** — email/password form with validation, submit calls `/auth/login`
- **RegisterPage** — name/email/password form with validation, submit calls `/auth/register`
- **AuthContext / useAuth** — provides `user`, `token`, `login()`, `register()`, `logout()`. Persists token + user in localStorage. Initializes from localStorage on mount.

### Projects Feature
- **ProjectListPage** — fetches `GET /projects`, renders grid of ProjectCards + CreateProjectDialog
- **ProjectCard** — name, description preview, task count, created date. Clickable → navigates to detail.
- **CreateProjectDialog** — shadcn Dialog with form: name (required), description (optional)
- **ProjectDetailPage** — fetches `GET /projects/:id`, renders ProjectHeader + TaskBoard
- **ProjectHeader** — project name, description, edit/delete buttons (owner only). Edit opens EditProjectDialog.
- **EditProjectDialog** — pre-filled form for name/description

### Tasks Feature
- **TaskBoard** — Kanban board with 3 columns: Todo, In Progress, Done. Uses dnd-kit for drag-and-drop between columns.
- **TaskColumn** — column header with count badge, droppable area, list of TaskCards
- **TaskCard** — title, priority badge, assignee avatar/name, due date. Clickable → opens TaskDetailDialog.
- **TaskDetailDialog** — full task view with edit form: title, description, status, priority, assignee (dropdown of project users), due date
- **CreateTaskDialog** — form for new task: title (required), description, priority, assignee, due date
- **StatusBadge** — color-coded: todo (gray), in_progress (blue), done (green)
- **PriorityBadge** — color-coded: low (gray), medium (yellow), high (red)
- **TaskFilters** — filter bar above the Kanban board: status dropdown, assignee dropdown. Filters hide non-matching cards (simple show/hide, not highlight).

### Shared
- **Toast** — shadcn Sonner for action feedback (created, updated, deleted, errors)

---

## Auth Flow

1. User submits login/register form
2. `fetch POST /auth/login` (or `/auth/register`) — MSW intercepts
3. Response: `{ token, user }` → stored in AuthContext state + localStorage
4. React Router navigates to `/projects`
5. All subsequent API calls: `api` client reads token from context, attaches `Authorization: Bearer <token>` header
6. On 401 from any request → `logout()` → clear localStorage → redirect to `/login`
7. On page refresh → AuthContext initializes from localStorage → user stays logged in

---

## Optimistic Updates

For task status changes (drag-and-drop):

1. User drags task from "Todo" to "In Progress"
2. React Query `useMutation` with `onMutate`: immediately update cache (move task to new column)
3. Fire `PATCH /tasks/:id { status: "in_progress" }`
4. On success: cache already correct, done
5. On error: `onError` callback reverts cache to previous state, show error toast

This is the specific pattern the spec calls out: "update immediately, revert on error."

---

## Client-Side Validation

### Login
- Email: required, valid email format
- Password: required, min 1 character

### Register
- Name: required, min 2 characters
- Email: required, valid email format
- Password: required, min 6 characters

### Create/Edit Project
- Name: required, min 1 character

### Create/Edit Task
- Title: required, min 1 character
- Due date: if provided, must be a valid date

Validation runs on blur and on submit. Inline field errors displayed below each input. Form-level error displayed for API errors (e.g., "email already taken").

---

## Responsive Design

**Breakpoints (Tailwind defaults):**
- Mobile: 375px — single column layouts, stacked Kanban columns, hamburger menu or simplified navbar
- Tablet: 768px — transitional layout
- Desktop: 1280px — full Kanban board side-by-side, spacious project grid

**Kanban board responsive behavior:**
- Desktop (>=1024px): 3 columns side by side
- Mobile (<1024px): vertically stacked columns (all three visible, scrollable)

**Project list:**
- Desktop: 3-column card grid
- Mobile: single column stack

---

## Dark Mode

- Tailwind `darkMode: "class"` strategy
- Toggle button in Navbar (sun/moon icon)
- On toggle: add/remove `dark` class on `<html>` element
- Persist preference in localStorage key `taskflow-theme`
- On mount: read localStorage, fall back to system preference via `prefers-color-scheme`
- shadcn/ui components support dark mode natively via CSS variables

---

## Project Structure

```
taskflow/
  docker-compose.yml
  .env.example
  .gitignore
  README.md
  Dockerfile
  nginx.conf
  src/
    main.tsx                    # App entry, MSW init
    App.tsx                     # Router setup
    components/
      layout/
        AppLayout.tsx           # Navbar + content wrapper
        Navbar.tsx              # User name, dark mode, logout
        ProtectedRoute.tsx      # Auth guard
      ui/                       # shadcn/ui components (Button, Input, Dialog, etc.)
    features/
      auth/
        AuthContext.tsx          # Auth provider + useAuth hook
        LoginPage.tsx
        RegisterPage.tsx
      projects/
        ProjectListPage.tsx
        ProjectDetailPage.tsx
        ProjectCard.tsx
        CreateProjectDialog.tsx
        EditProjectDialog.tsx
        useProjects.ts          # React Query hooks for projects
      tasks/
        TaskBoard.tsx           # Kanban board with dnd-kit
        TaskColumn.tsx
        TaskCard.tsx
        TaskDetailDialog.tsx
        CreateTaskDialog.tsx
        TaskFilters.tsx
        StatusBadge.tsx
        PriorityBadge.tsx
        useTasks.ts             # React Query hooks for tasks
    lib/
      api.ts                    # Fetch wrapper with auth header injection
      utils.ts                  # cn() helper, date formatting
      types.ts                  # TypeScript interfaces for User, Project, Task
    mocks/
      browser.ts                # MSW browser worker setup
      handlers.ts               # All request handlers (or split by domain)
      data.ts                   # Seed data + in-memory store
  public/
    mockServiceWorker.js        # MSW service worker (generated)
```

---

## Docker

### Dockerfile (multi-stage)
```
# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### nginx.conf
- Serve static files from `/usr/share/nginx/html`
- SPA fallback: `try_files $uri $uri/ /index.html`
- Gzip compression enabled

### docker-compose.yml
```yaml
services:
  frontend:
    build: .
    ports:
      - "${PORT:-3000}:80"
    env_file:
      - .env
```

### .env.example
```
PORT=3000
```

Single `docker compose up` builds and serves the app on `http://localhost:3000`.

---

## README Sections (required by spec)

1. **Overview** — What TaskFlow is, tech stack, that it's a frontend-only submission using MSW
2. **Architecture Decisions** — Why Vite, why MSW over json-server, why React Query, component structure rationale, tradeoffs
3. **Running Locally** — `git clone` → `cp .env.example .env` → `docker compose up` → open `http://localhost:3000`
4. **Running Migrations** — N/A for frontend, note that MSW uses in-memory data
5. **Test Credentials** — `test@example.com` / `password123`
6. **API Reference** — Document mock API endpoints or reference the spec
7. **What You'd Do With More Time** — Honest reflection on shortcuts and improvements

---

## What We're NOT Building

- Real JWT verification (mock token is a base64 string)
- Real password hashing (mock stores plaintext, irrelevant for frontend)
- WebSocket/SSE real-time updates (requires backend support)
- User profile/settings page (not in spec)
- Project member management (assignee dropdown shows all users from the in-memory store — simple and sufficient for mock scope)
- Pagination (data set is small)
- Unit/integration tests (not required for frontend role, but would mention in "more time" section)

---

## Rubric Alignment

| Area | Points | How We Score |
|------|--------|-------------|
| Correctness (5) | Auth works, CRUD works, core flows complete | MSW implements full spec, all pages functional |
| UI/UX (5) | Loading, error, empty states, responsive | React Query states, Tailwind responsive, empty states |
| Component design (5) | Sensible breakdown, state at right level | Feature-based structure, hooks for data, context for auth |
| Docker & DevEx (5) | docker compose up works, multi-stage, .env.example | Multi-stage Dockerfile, nginx, .env.example |
| README quality (5) | All 7 sections, architecture reasoning, honest reflection | Complete README with all required sections |
| Bonus (+5) | Drag-and-drop, dark mode | Kanban DnD with dnd-kit, dark mode with localStorage persistence |
