# FlowUp

FlowUp is a full-stack task management app with a Kanban-style board. Users can create an account, sign in, and manage their own tasks by dragging them between Pending, In Progress and Completed. Every user's accounts and tasks are stored in MongoDB, and each person only ever sees their own data.

The project was built as a hands-on way to learn how a React frontend, a Node.js API and a database work together, from sign-up and password security to the requests that travel between them.

## Features

- **Authentication.** Register and log in with email and password. Passwords are hashed with bcrypt and sessions use JWT tokens that expire after one day.
- **Kanban board.** Drag and drop tasks between Pending, In Progress and Completed, and reorder them within a column.
- **Full task management.** Create, edit and delete tasks with a title, description, due date and priority (Low, Medium, High).
- **Search, filter and sort.** Find tasks by title, status, priority or due date.
- **Dashboard.** Task counts, completion rate and a productivity chart, updated as tasks change.
- **Profile.** Update your name, role title and avatar, and change your password.
- **Clear feedback.** Green and red toast notifications for success and error messages.
- **Protected pages.** Pages that need a login redirect to the login screen when there is no valid session.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Routing and state | React Router, React Context |
| UI libraries | dnd-kit (drag and drop), Recharts (charts), Motion (animation), Lucide (icons) |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Security | bcryptjs (password hashing), JSON Web Tokens |

## Project Structure

```
flowup/
├── frontend/          React + TypeScript app
│   └── src/
│       ├── components/    Reusable UI pieces (cards, columns, modals, sidebar)
│       ├── context/       Auth, task and toast state
│       ├── pages/         Login, Register, Dashboard, My Tasks, Completed, Profile
│       ├── services/      Functions that call the backend API
│       ├── types/         Shared TypeScript types
│       └── utils/         Helpers for filtering and sorting tasks
└── backend/           Express API
    └── server.js          Routes, database models and authentication
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (current LTS version)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on the default port `27017`

### 1. Clone the repository

```bash
git clone https://github.com/rathodbhumika01/flowup.git
cd flowup
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create a file named `.env` inside the `backend` folder and add a secret key of your own:

```
JWT_SECRET=your_long_random_secret_here
```

You can generate a strong value with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start the server:

```bash
node server.js
```

You should see `MongoDB connected` followed by `Server running on http://localhost:5000`.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and create an account.

Both servers need to be running at the same time.

> **Note:** the `.env` file is listed in `.gitignore` and is never committed. Never share your `JWT_SECRET`.

## API Overview

All task and profile routes require an `Authorization: Bearer <token>` header. The token is returned when you register or log in.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Create an account |
| POST | `/api/login` | Log in and receive a token |
| PATCH | `/api/me` | Update name, role title or avatar |
| PUT | `/api/password` | Change password |
| GET | `/api/tasks` | List your tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PUT | `/api/task-order` | Save the order of tasks after reordering |

## How It Works

1. When you register or log in, the backend checks your details and returns a signed JWT.
2. The frontend stores the token in the browser and sends it with every request.
3. The backend verifies the token on each protected route and only returns tasks that belong to that user.
4. Passwords are never stored in plain text, only as bcrypt hashes.

## Known Limitations

- The app is set up for local development only. The API address, port and database URL are written directly in the code, so deploying it would need those moved into environment variables.
- Appearance settings are saved in the browser, not in the database.
- There is no password reset or email verification yet.

## Possible Improvements

- Deploy the app online (for example MongoDB Atlas for the database, with the frontend and backend hosted separately)
- Automatic logout when the token expires
- Password reset by email
- Automated tests for the API

## Author

**Bhumika Rathod**
Computer Science student, Sanjivani University
GitHub: [@rathodbhumika01](https://github.com/rathodbhumika01)
