# PRD: Personal To-Do App

**Context:** GetFly Technologies internship assignment, December 2026\
**Stack:** React.js, Node.js + Express.js, MongoDB\
**Owner:** Trojan (solo)\
**Status:** Draft for review before implementation

## 1. Overview

A multi-user personal task manager. Each user registers and signs in to their own account and can create, edit, complete and delete only their own tasks. Task privacy is the core requirement and must be enforced on the backend for every task operation, not just hidden in the UI.

## 2. Goals and Non-Goals

**Goals**

- Working multi-user To-Do app with secure authentication.
- Strict per-user task isolation enforced server-side.
- Clean task overview (pending, completed, overdue, upcoming) with search and filters.
- Profile management including password change.
- Clear README and a GitHub repo the reviewer can run in minutes.

**Non-Goals (explicitly out of scope)**

- Admin login or admin dashboard.
- Task sharing, collaboration or assigning tasks to other users.
- Notifications, email reminders, recurring tasks, subtasks, file attachments.
- Social login, password reset via email (optional stretch only).

## 3. Target User

An individual who wants a simple, private to-do list. Each user only ever sees their own data. No user roles exist.

## 4. User Stories

**Accounts**

- As a visitor, I can register with name, email and password.
- As a user, I can log in and log out.
- As a user, my session persists across page refreshes until I log out or the token expires.

**Tasks**

- As a user, I can create a task with title, description, priority and due date/time.
- As a user, I can view a list of my tasks.
- As a user, I can edit any field of my task.
- As a user, I can delete my task (with a confirmation).
- As a user, I can mark a task complete and reopen it.

**Overview, search and filters**

- As a user, I can see my tasks grouped or tabbed as Pending, Completed, Overdue and Upcoming.
- As a user, I can search my tasks by title and description.
- As a user, I can filter by status, priority and due date range, and sort by due date or priority.

**Profile**

- As a user, I can view and update my name and email.
- As a user, I can change my password by providing my current password and a new one.

**Privacy**

- As a user, I can never view, edit, complete or delete another user’s task, even by guessing IDs or calling the API directly.

## 5. Functional Requirements

### 5.1 Authentication and Accounts

- FR-1: Registration requires name, email (unique, case-insensitive) and password (min 8 characters).
- FR-2: Passwords are hashed with bcrypt; plaintext is never stored or logged.
- FR-3: Login returns a signed JWT; the frontend sends it as a Bearer token (or httpOnly cookie).
- FR-4: Logout clears the client session. Token expiry is set (e.g. 1 day).
- FR-5: All task and profile routes require a valid token; otherwise return 401.

### 5.2 Task Management

- FR-6: Task fields: title (required, max 120 chars), description (optional, max 1000 chars), priority (Low / Medium / High, default Medium), due date/time (optional or required; decide at design review), status (pending / completed), completedAt, createdAt, updatedAt.
- FR-7: Full CRUD plus complete/reopen toggle.
- FR-8: Server validates all inputs and returns clear error messages.

### 5.3 Task Overview

- FR-9: Categories are computed from status and due date:
  - Pending: not completed.
  - Completed: status is completed.
  - Overdue: pending and due date is before now.
  - Upcoming: pending and due date is in the future (optionally within a window such as 7 days).
- FR-10: Search is a case-insensitive match on title and description.
- FR-11: Filters: status, priority, due date range. Sorting: due date, priority, created date.
- FR-12: Optional stretch: pagination for the task list.

### 5.4 Profile

- FR-13: View and update name and email (email uniqueness enforced).
- FR-14: Change password requires the current password; new password must differ and meet the minimum rules.

## 6. Privacy and Security Requirements (Critical)

- PR-1: Every task document stores an `owner` (user ID) set by the server from the authenticated token, never from the request body.
- PR-2: Every task query includes the owner. Examples: `Task.find({ owner: req.user.id })`, `Task.findOneAndUpdate({ _id, owner: req.user.id }, ...)`, `Task.findOneAndDelete({ _id, owner: req.user.id })`.
- PR-3: If a task does not exist or belongs to someone else, return the same 404 response so task existence is not leaked.
- PR-4: Request bodies are whitelisted so clients cannot overwrite `owner`, `_id` or timestamps.
- PR-5: Auth middleware is applied at the router level for all task and profile routes so no route can be added without it.
- PR-6: Secrets (JWT secret, Mongo URI) live in environment variables; `.env` is gitignored and `.env.example` is committed.
- PR-7: Additional hardening: helmet, CORS restricted to the frontend origin, rate limiting on auth routes, input validation (e.g. express-validator or zod), and never returning the password hash in responses.
- PR-8: Verification: write tests (or a manual checklist) with two users proving user B gets 404/401 on every user A task operation.

## 7. Data Model

**User**

- `_id`
- `name` (string, required)
- `email` (string, required, unique, lowercase)
- `passwordHash` (string, required, `select: false`)
- `createdAt`, `updatedAt`

**Task**

- `_id`
- `owner` (ObjectId ref User, required, indexed)
- `title` (string, required)
- `description` (string)
- `priority` (enum: low, medium, high)
- `dueDate` (Date)
- `status` (enum: pending, completed)
- `completedAt` (Date, nullable)
- `createdAt`, `updatedAt`
- Index: `{ owner: 1, status: 1, dueDate: 1 }`

## 8. API Design

Base path: `/api`

**Auth**

- `POST /auth/register`: create account
- `POST /auth/login`: returns JWT and user
- `POST /auth/logout`: optional if using cookies

**Profile** (auth required)

- `GET /users/me`
- `PATCH /users/me`: update name/email
- `PATCH /users/me/password`: change password

**Tasks** (auth required, all scoped to the current user)

- `GET /tasks`: query params `view` (pending, completed, overdue, upcoming), `search`, `priority`, `from`, `to`, `sort`
- `POST /tasks`
- `GET /tasks/:id`
- `PATCH /tasks/:id`
- `PATCH /tasks/:id/complete`: complete or reopen
- `DELETE /tasks/:id`
- `GET /tasks/summary`: counts per category for dashboard badges

**Error format:** `{ "message": "...", "errors": [...] }` with proper status codes (400, 401, 404, 409, 500).

## 9. Frontend Requirements

**Pages**

- Register
- Login
- Dashboard / Tasks (tabs for Pending, Completed, Overdue, Upcoming; search bar; filters)
- Task form (modal or page) for create and edit
- Profile (details form and change password form)

**Behavior**

- Protected routes: unauthenticated users are redirected to Login.
- Auth state in context (or Zustand/Redux); token handled via an axios interceptor; auto-logout on 401.
- Loading, empty and error states on every list and form.
- Overdue tasks visually flagged; priority shown as colored badges.
- Responsive layout (mobile and desktop).
- Suggested libraries: React Router, Axios, a form library (React Hook Form), and a styling approach (Tailwind or plain CSS modules).

## 10. Non-Functional Requirements

- Security: as in section 6.
- Performance: list endpoints respond in under 300 ms for typical data (hundreds of tasks per user).
- Usability: core flows (add task, complete task) take at most 2 to 3 clicks.
- Maintainability: separated routes, controllers, models, middleware; consistent code style (ESLint, Prettier).
- Time handling: store due dates in UTC and display in the user’s local timezone.

## 11. Suggested Project Structure

```
todo-app/
  backend/
    src/
      config/        (db connection, env)
      models/        (User.js, Task.js)
      middleware/    (auth.js, error.js, validate.js)
      controllers/   (auth, tasks, users)
      routes/        (auth.routes.js, task.routes.js, user.routes.js)
      app.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      api/           (axios instance, service calls)
      context/       (AuthContext)
      components/    (TaskCard, TaskForm, Filters, Navbar)
      pages/         (Login, Register, Tasks, Profile)
      routes/        (ProtectedRoute)
    .env.example
    package.json
  README.md
```

A single monorepo is recommended so the reviewer needs only one link.

## 12. Deliverables and Acceptance Criteria

**Deliverables**

- Public (or reviewer-accessible) GitHub repository link.
- React frontend source and Node/Express backend source.
- README.md with: project overview and features; technologies used; install, configure and run steps for both frontend and backend; environment variables (no real secrets); app structure and how accounts and private tasks are handled; screenshots.

**Acceptance criteria**

- [ ] Register, login and logout work end to end.
- [ ] Full task CRUD and complete/reopen work.
- [ ] Tasks have title, description, priority and due date/time.
- [ ] Pending, completed, overdue and upcoming views are correct.
- [ ] Search and filters work.
- [ ] Profile update and password change work.
- [ ] With two accounts, user B cannot read, edit, complete or delete user A’s tasks via the UI or direct API calls.
- [ ] No secrets committed; `.env.example` provided.
- [ ] README complete with screenshots.
- [ ] Latest code pushed to GitHub and accessible.

## 13. Selected Extra Features

Four extras are in scope: dark mode, sort options, overdue highlighting and tags. They are built only after every acceptance criterion in section 12 passes, and none of them may weaken the privacy rules in section 6.

### 13.1 Dark Mode

- A Light / Dark toggle sits in the navbar, with the system preference as the first-load default.
- The choice is saved in localStorage and applied before first paint to avoid a flash of the wrong theme.
- Built with CSS variables (or Tailwind `dark:` classes) so every component, including modals, badges and form fields, stays readable in both themes.
- Optional: store a `theme` field on the user profile so the preference follows the account across devices.

### 13.2 Sort Options

- Sort by due date (default, soonest first), priority (High to Low), created date (newest first) or title (A to Z), with an ascending/descending toggle.
- API: `GET /tasks?sort=dueDate|priority|createdAt|title&order=asc|desc`. The server accepts only these whitelisted values.
- Tasks with no due date sort last when sorting by due date. Priority sorts by rank (High, Medium, Low), not alphabetically.
- Sorting works together with the tab views, search and filters.

### 13.3 Overdue Highlighting

- A pending task past its due date shows a red due date, a red accent border and an “Overdue” badge with relative text such as “2 days overdue”.
- Completed tasks are never highlighted, and reopening an overdue task brings the highlight back.
- The Overdue tab list is decided by the server; the card styling is computed on the client and refreshed every minute.
- Color is never the only cue: the badge text and an icon carry the meaning too, and the red keeps enough contrast in dark mode.

### 13.4 Tags / Categories

- Each task can have up to 5 tags. A tag is trimmed, lowercased, at most 20 characters, and de-duplicated within the task.
- The task form offers quick picks (Work, Study, Personal) plus suggestions from the user’s own existing tags.
- Data model: add `tags: [String]` to Task with an index on `{ owner: 1, tags: 1 }`.
- API: `POST /tasks` and `PATCH /tasks/:id` accept `tags`; `GET /tasks?tag=work` filters by tag; `GET /tasks/tags` returns the current user’s distinct tags only.
- Privacy: every tag query is owner-scoped like all other task queries, and there is no global tag list.
- UI: tag chips on each task card, a tag input in the task form, and a tag filter next to the priority filter.

### 13.5 Extra Acceptance Criteria

- [ ] The theme persists after a refresh and every page is readable in both modes.
- [ ] Each sort option orders tasks correctly, including tasks without a due date.
- [ ] Overdue pending tasks are flagged and completed tasks are not.
- [ ] Tags can be added, edited, removed and filtered, and user B never sees user A’s tags.

## 14. Milestones (Suggested Plan)

1. **Setup:** repo, folder structure, Mongo connection, env config.
2. **Backend auth:** User model, register/login, JWT middleware.
3. **Backend tasks:** Task model, owner-scoped CRUD, filters and summary endpoint.
4. **Backend hardening and tests:** validation, rate limiting, two-user isolation tests.
5. **Frontend auth:** pages, context, protected routes.
6. **Frontend tasks:** list tabs, form, search and filters, complete/reopen/delete.
7. **Profile:** update details and change password.
8. **Polish and docs:** responsive UI, empty/error states, screenshots, README, final push.

## 15. Risks and Mitigations

- **Task data leak via missing owner check:** centralize owner scoping, add isolation tests.
- **Timezone bugs in overdue/upcoming logic:** use UTC storage and compare server-side with a single `now`.
- **JWT storage risks on the client:** prefer httpOnly cookie, or keep tokens short-lived if using localStorage and note the trade-off in the README.
- **Scope creep:** stick to non-goals; add stretch items only after all acceptance criteria pass.

## 16. Open Questions (for review)

1. JWT in httpOnly cookie or Authorization header?
2. Is the due date required or optional for a task?
3. What window defines “upcoming” (all future tasks, or next 7 days)?
4. Tailwind or plain CSS for the frontend?
5. Monorepo or two separate repositories?
6. Beyond the four selected extras in section 13, any further stretch goals (pagination, password reset)?
