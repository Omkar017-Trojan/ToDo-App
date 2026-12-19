# GetFly Personal To-Do App

A multi-user personal task manager with secure authentication and strict privacy controls.

## ✨ Features

- 🔐 **Secure Authentication** - JWT-based with bcrypt password hashing
- 📝 **Task Management** - Create, edit, complete, delete tasks
- 📋 **Task Overview** - Pending, Completed, Overdue, Upcoming tabs
- 🔍 **Search & Filters** - Search by title/description, filter by priority
- 🎨 **Dark/Light Mode** - iOS-style theme with system preference detection
- 🏷️ **Tags Support** - Up to 5 tags per task with filtering
- 🛡️ **Privacy First** - Server-side enforcement of per-user task isolation

## 🛠️ Tech Stack

- **Frontend**: React 18, React Router, React Hook Form, Axios, Vite
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT
- **Database**: MongoDB (local or Atlas)

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- npm or yarn
- MongoDB (local or Atlas)

### Setup

```bash
# Clone and enter project
cd "C:\Users\Omkar_Shinolikar\Documents\CODING\ToDo App"

# Backend setup
cd Backend
# Create .env file from .env.example
# (edit MONGO_URI with your MongoDB connection string)

# Install dependencies
npm install

# Start backend (port 5000)
npm run dev
```

```bash
# Frontend setup
cd Frontend
npm install

# Start frontend (port 5173)
npm run dev
```

### Environment Variables

**Backend `.env`:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/todo-app
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

**Frontend `.env`:**
```
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=ToDo App
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/users/me | Get current user |
| PATCH | /api/users/me | Update profile |
| PATCH | /api/users/me/password | Change password |
| GET | /api/tasks | Get tasks (with filters) |
| GET | /api/tasks/summary | Get task category counts |
| GET | /api/tasks/tags | Get the current user's distinct tags |
| POST | /api/tasks | Create task |
| GET | /api/tasks/:id | Get task |
| PATCH | /api/tasks/:id | Update task |
| PATCH | /api/tasks/:id/complete | Toggle complete |
| DELETE | /api/tasks/:id | Delete task |

## 🔒 Security Features

- Passwords hashed with bcrypt
- JWT authentication with 1-day expiry
- Per-user task isolation (enforced server-side)
- Rate limiting on auth routes
- Helmet headers for security
- Input validation with express-validator

## 📖 Usage

1. Open browser to `http://localhost:5173`
2. Register or Login
3. Add tasks with title, description, priority, due date, and tags
4. Use tabs to filter: Pending, Completed, Overdue, Upcoming
5. Toggle theme with the button in bottom-right corner
6. Manage profile from the Profile page

## 📁 Project Structure

```
├── Backend/
│   ├── src/
│   │   ├── config/     (db.js)
│   │   ├── models/     (User.js, Task.js)
│   │   ├── middleware/ (auth.js, error.js, validate.js)
│   │   ├── controllers/ (authController.js, taskController.js, userController.js)
│   │   ├── routes/     (auth.routes.js, task.routes.js, user.routes.js)
│   │   └── app.js
│   └── .env
├── Frontend/
│   ├── src/
│   │   ├── api/       (axios, authService, taskService, userService)
│   │   ├── components/ (Navbar, TaskCard, TaskForm, ThemeToggle)
│   │   ├── context/   (AuthContext, ThemeContext)
│   │   ├── pages/     (Login, Register, Tasks, Profile)
│   │   ├── routes/    (ProtectedRoute.jsx)
│   │   └── App.jsx
│   └── .env
└── README.md
```

## ✅ Acceptance Criteria

- [x] Register, login, and logout work end to end
- [x] Full task CRUD and complete/reopen functionality
- [x] Tasks have title, description, priority, and due date
- [x] Pending, completed, overdue, and upcoming views work correctly
- [x] Search and filters work
- [x] Profile update and password change work
- [x] User isolation enforced server-side
- [x] No secrets in repository
- [x] README complete

## 🎨 Design

- iOS-style design system
- Clean, minimal interface
- Dark/light mode with system preference
- Responsive layout

## 📝 License

For internship assignment purposes only.