# TaskFlow

A task management application built as a frontend-only submission for the TaskFlow engineering take-home assignment. Users can register, log in, create projects, manage tasks on a Kanban board, and drag-and-drop tasks between status columns.

## Tech Stack

- **React 18** with TypeScript
- **Vite** — build tool and dev server
- **Tailwind CSS** + **shadcn/ui** — styling and component library
- **MSW (Mock Service Worker)** — mock API layer simulating the full backend contract
- **TanStack React Query** — server state management with caching and optimistic updates
- **React Router v7** — client-side routing with protected routes
- **dnd-kit** — accessible drag-and-drop for the Kanban board
- **Docker** + **Nginx** — containerized production build

## Architecture Decisions

**Why MSW over json-server or in-memory services?** MSW intercepts real `fetch` calls at the service worker level. Components make actual HTTP requests with proper headers and status codes — identical to how they'd talk to a real backend. To swap in a real API, remove the MSW setup from `main.tsx` and update the base URL. No component changes needed.

**Why React Query over plain Context/Zustand for server state?** React Query gives us caching, automatic refetching, loading/error states, and optimistic updates with minimal code. The Kanban drag-and-drop uses optimistic cache updates to move cards instantly, reverting on API failure — this is built into React Query's mutation API.

**Why feature-based structure?** Each feature (`auth/`, `projects/`, `tasks/`) owns its pages, hooks, and components. This keeps related code together and avoids the "find-the-file" problem of layer-based structures (`components/`, `hooks/`, `pages/`).

**Tradeoffs:**
- The mock API stores data in-memory (resets on page refresh). This is intentional — it demonstrates the API contract without needing a real database.
- The user list for task assignment is fetched via a `GET /api/users` endpoint in the mock layer. In a real app, this might be scoped to project members.
- No automated tests included. For a production app I'd add Vitest for unit tests and Playwright for E2E flows.

## Running Locally

```bash
git clone <repo-url>
cd taskflow
cp .env.example .env
docker compose up --build
```

App available at **http://localhost:3000**

### Development mode (without Docker)

```bash
npm install
npm run dev
```

App available at **http://localhost:5173**

## Running Migrations

Not applicable — this is a frontend-only submission. The mock API (MSW) uses an in-memory data store that initializes with seed data on each page load. No database or migrations required.

## Test Credentials

| Field | Value |
|-------|-------|
| Email | `test@example.com` |
| Password | `password123` |

Additional seed users: `alice@example.com` and `bob@example.com` (same password).

## API Reference

This app mocks the full API spec from Appendix A. All endpoints are intercepted by MSW.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register with name, email, password. Returns `{ token, user }` |
| POST | `/api/auth/login` | Login with email, password. Returns `{ token, user }` |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List projects the user owns or has tasks in |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get project with nested tasks |
| PATCH | `/api/projects/:id` | Update project (owner only) |
| DELETE | `/api/projects/:id` | Delete project and tasks (owner only) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/:id/tasks` | List tasks (supports `?status=` and `?assignee=` filters) |
| POST | `/api/projects/:id/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete a task |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users (for assignee dropdown) |

### Error Responses
- `400` — `{ "error": "validation failed", "fields": { ... } }`
- `401` — `{ "error": "unauthorized" }`
- `403` — `{ "error": "forbidden" }`
- `404` — `{ "error": "not found" }`

## What I'd Do With More Time

- **Automated testing** — Vitest for unit tests on hooks and utilities, Playwright for E2E flows (login → create project → add task → drag to done).
- **Real JWT handling** — The current mock uses a base64-encoded JSON token. A real implementation would verify JWT signatures and handle token refresh.
- **Textarea for descriptions** — Currently using single-line inputs. Task and project descriptions deserve a proper textarea or rich text editor.
- **Confirmation dialogs** — Replace `window.confirm` with a proper shadcn AlertDialog for delete actions.
- **Keyboard accessibility for DnD** — dnd-kit supports keyboard sensors; adding them would improve accessibility.
- **User search/invite** — Currently the assignee dropdown shows all users. A real app would need user search and project-level permissions.
- **Pagination** — Not needed at current scale, but list endpoints should support `?page=` and `?limit=` for production use.
- **WebSocket/SSE** — Real-time task updates when collaborating with other users.
