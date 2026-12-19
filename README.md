# Personal To-Do App

A multi-user personal task manager built with the MERN stack (MongoDB, Express, React, Node). Every user has a private account and can only ever see and change their own tasks. That privacy is enforced on the server for every task operation, not just hidden in the UI.

Built as the GetFly Technologies internship assignment (December 2026).

## Features

- **Authentication:** register, login and logout with JWT sessions and bcrypt-hashed passwords
- **Task management:** create, edit, delete, and complete or reopen tasks
- **Task fields:** title, description, priority (low, medium, high), due date and time, and up to 5 tags
- **Overview tabs:** Pending, Completed, Overdue and Upcoming, each with a live count
- **Search, filter and sort:** search title and description, filter by priority, tag and due-date range, sort by due date, priority, created date or title
- **Profile:** update name and email, change password
- **Dark and light mode:** follows system preference, remembered between visits
- **Privacy by design:** every task query is scoped to the logged-in user on the server

## Work Completed

- Full authentication flow: register, login and logout, with hashed passwords and JWT sessions
- Complete task CRUD, plus complete and reopen
- Task overview tabs (Pending, Completed, Overdue, Upcoming) with live counts
- Search, filters (priority, tag, due-date range) and sorting
- Profile page: update details and change password
- Dark and light theme
- Server-side privacy enforcement on every task route, with tests that confirm protected routes reject unauthenticated requests
- Input validation, rate limiting and security headers on the API

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router, React Hook Form, Axios |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB (local or Atlas) |
| Auth and security | JWT, bcrypt, helmet, CORS allow-list, express-rate-limit, express-validator |
| Testing | Jest, Supertest |

## How It Works

```mermaid
flowchart LR
  A[React pages] --> B[api/*Service.js]
  B --> C[axios.js<br/>adds Bearer token]
  C -->|HTTP + JSON| D[Express app.js<br/>helmet, CORS, rate limit]
  D --> E[routes]
  E --> F[middleware<br/>protect + validate]
  F --> G[controllers]
  G --> H[Mongoose models]
  H --> I[(MongoDB)]
```

1. The user logs in. The server checks the password with bcrypt and returns a signed JWT (valid for 1 day by default).
2. The frontend stores the token in `localStorage`. An Axios interceptor attaches it to every request as `Authorization: Bearer <token>`.
3. The `protect` middleware verifies the token and loads the user into `req.user`.
4. Controllers always filter by `owner: req.user.id`. The owner is never read from the request body, so one user can't touch another user's tasks even by guessing an ID.
5. If the server ever returns `401`, the frontend clears the session and redirects to `/login`.

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB instance (local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd <repo-folder>
```

### 2. Set up the backend

```bash
cd Backend
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `.env` and set `MONGO_URI` and a long random `JWT_SECRET`, then start the server:

```bash
npm run dev               # development, auto-restarts with nodemon
# or
npm start                 # plain node
```

The API runs at `http://localhost:5000`.

### 3. Set up the frontend

In a second terminal:

```bash
cd Frontend
npm install
cp .env.example .env      # on Windows: copy .env.example .env
npm run dev
```

Open `http://localhost:5173`, register an account and start adding tasks.

### Environment variables

**`Backend/.env`**

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/todo-app` |
| `JWT_SECRET` | Secret used to sign tokens (**required**, keep it private) | none |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window in milliseconds | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Max requests per IP per window | `100` |
| `NODE_ENV` | `development` or `production` | none |

**`Frontend/.env`**

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |
| `VITE_APP_NAME` | App name | `ToDo App` |

> Never commit `.env` files. They are already covered by `.gitignore`.

## API Reference

All routes are prefixed with `/api`. Everything except register and login needs a valid token.

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create an account (name, email, password with at least 8 characters) |
| POST | `/auth/login` | Log in, returns `token` and `user` |
| POST | `/auth/logout` | Log out (the client discards the token) |

### Users (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/me` | Get the current user |
| PATCH | `/users/me` | Update name and/or email |
| PATCH | `/users/me/password` | Change password (needs `currentPassword` and `newPassword`) |
| PATCH | `/users/me/theme` | Save theme preference (`light` or `dark`) |

### Tasks (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List your tasks, with query filters (below) |
| POST | `/tasks` | Create a task |
| GET | `/tasks/summary` | Counts for pending, completed, overdue, upcoming |
| GET | `/tasks/tags` | Your distinct tags |
| GET | `/tasks/:id` | Get one task |
| PATCH | `/tasks/:id` | Update a task |
| PATCH | `/tasks/:id/complete` | Toggle complete or reopen |
| DELETE | `/tasks/:id` | Delete a task |

**Query parameters for `GET /tasks`**

| Param | Values |
|-------|--------|
| `view` | `pending`, `completed`, `overdue`, `upcoming` |
| `search` | text matched against title and description |
| `priority` | `low`, `medium`, `high` |
| `tag` | a single tag |
| `from`, `to` | due-date range (ISO dates) |
| `sort` | `dueDate` (default), `priority`, `createdAt`, `title` |
| `order` | `asc` (default) or `desc` |

**Response shape**

```json
{ "success": true, "data": { } }
```

Errors return `{ "success": false, "message": "...", "errors": [ ] }` with a suitable status code (400, 401, 404, 409, 500).

## Data Models

**User:** `name`, `email` (unique, lowercase), `passwordHash` (never returned by queries), `theme`, timestamps

**Task:** `owner` (reference to User), `title` (max 120 chars), `description` (max 1000 chars), `priority`, `dueDate`, `status` (`pending` or `completed`), `completedAt`, `tags` (max 5, lowercase, de-duplicated), timestamps

## User Accounts and Private Tasks

**Accounts**
- Registering creates a user with a unique, lowercase email. The password is hashed with bcrypt before saving, and the hash is excluded from every query by default.
- Logging in returns a JWT. The frontend keeps it in `localStorage` and sends it as a Bearer token on every request.
- On page refresh the session is restored from `localStorage`. It ends when the user logs out or the token expires.

**Private tasks**
- Every task stores an `owner` field, set on the server from the verified token. It is never taken from the request body.
- Every read, update, complete and delete query filters on both the task `_id` and `owner`, so another user's task simply returns "not found", even if its ID is known.
- Task and profile routes sit behind the `protect` middleware and return `401` without a valid token.

## Project Structure

```
.
├── Backend/
│   ├── src/
│   │   ├── server.js            # entry point: connects DB, starts server
│   │   ├── app.js               # Express setup: security, parsers, routes
│   │   ├── config/db.js         # Mongoose connection
│   │   ├── routes/              # auth, user and task routes
│   │   ├── middleware/          # auth (JWT), validate, error handler
│   │   ├── controllers/         # auth, user and task logic
│   │   └── models/              # User.js, Task.js
│   ├── __tests__/               # Jest + Supertest tests
│   ├── .env.example
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── main.jsx, App.jsx    # bootstrap, providers, routes
│   │   ├── pages/               # Login, Register, Tasks, Profile
│   │   ├── components/          # Navbar, TaskCard, TaskForm, ThemeToggle
│   │   ├── context/             # AuthContext, ThemeContext
│   │   ├── routes/              # ProtectedRoute
│   │   └── api/                 # axios instance + auth/task/user services
│   ├── .env.example
│   └── vite.config.js
└── README.md
```

## Security

- Passwords are hashed with bcrypt and never stored or returned in plain text
- JWT authentication with an expiry; all task and profile routes return `401` without a valid token
- Per-user task isolation is enforced server-side in every task query
- `helmet` security headers, a CORS allow-list, and a 10 kB request body limit
- Rate limiting on all routes (default 100 requests per 15 minutes per IP)
- Input validation with `express-validator`, plus Mongoose schema validation
- Search input is regex-escaped before it reaches MongoDB

## Testing

```bash
cd Backend
npm test
```

The current tests check that task and profile routes reject requests that have no token.

## Build for Production

```bash
cd Frontend
npm run build      # outputs to Frontend/dist
```

Set `CORS_ORIGIN` on the backend to your deployed frontend URL, and `VITE_API_URL` on the frontend to your deployed API URL.

## Known Limitations

- The JWT is stored in `localStorage`, which is simple but exposed if the site ever suffers an XSS bug. An httpOnly cookie would be safer.
- Logout is client-side only: the token stays valid until it expires.
- The theme choice is saved in the browser. The `/users/me/theme` endpoint exists but the UI doesn't call it yet.
- No password reset, email verification, or task sharing (out of scope for this assignment).

## License

Created for internship assignment purposes.