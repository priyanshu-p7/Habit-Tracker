# AI Habit Tracker

A full-stack habit tracking app for building routines, recording daily progress, and reviewing consistency over time. It includes a React dashboard and an Express API backed by MongoDB, with optional AI features powered by Google Gemini.

## Features

- Create, edit, reorder, archive, and delete habits.
- Mark habits complete for today or for a chosen date.
- Review daily and date-range activity, completion statistics, streaks, and a 90-day activity heatmap.
- Register and sign in with a personal account. API routes for user data use JWT authentication.
- View weekly progress and habit insights in charts and dashboard views.
- Use optional Gemini features for weekly reports, habit suggestions, recovery plans, chat analysis, and morning motivation.
- Use the app layout and theme controls on desktop and mobile-sized screens.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS, Recharts, Lucide React |
| Backend | Node.js, Express 4, Mongoose, JSON Web Tokens, bcryptjs |
| Database | MongoDB |
| AI | Google Gemini through the `@google/genai` SDK (optional) |

## Repository layout

```text
.
├── backend/
│   ├── config/        # MongoDB connection
│   ├── controllers/   # Authentication, habits, logs, and AI request handlers
│   ├── middleware/    # JWT protection and error handling
│   ├── models/        # Mongoose user, habit, log, and insight models
│   ├── routes/        # Express API routes
│   ├── utils/         # AI service and date/streak helpers
│   ├── server.js
│   └── package.json
└── frontend/
    └── ai-habit-tracker-ui-boilerplate-code/
        ├── src/
        │   ├── api/       # Axios API client
        │   ├── components/
        │   ├── context/   # Authentication and theme state
        │   ├── pages/
        │   └── utils/
        └── package.json
```

## Requirements

- Node.js 18 or newer and npm.
- A MongoDB database. A local MongoDB server or a MongoDB Atlas connection string will work.
- A Google Gemini API key only if you want live AI-generated responses.

## Local setup

Run the backend and frontend in separate terminals from the repository root.

### 1. Configure the backend

Create `backend/.env` with the following values:

```dotenv
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/habit_tracker
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=30d
CLIENT_URL=http://localhost:5173

# Optional: omit this to run without live Gemini responses
GEMINI_API_KEY=your_gemini_api_key
# Optional; defaults to gemini-3.5-flash-lite in the current backend
GEMINI_MODEL=gemini-3.5-flash-lite
```

Use your own MongoDB connection string for `MONGO_URI` and a private random value for `JWT_SECRET`. Do not commit real credentials or API keys.

Install dependencies and start the API:

```bash
cd backend
npm install
npm run dev
```

The API listens on port `8000` by default. `npm start` runs the server without nodemon.

### 2. Configure the frontend

In a second terminal, install frontend dependencies:

```bash
cd frontend/ai-habit-tracker-ui-boilerplate-code
npm install
```

The frontend reads its API base URL from `VITE_API_URL`. Create a local `.env` in the frontend directory if you need to change the default:

```dotenv
VITE_API_URL=http://localhost:8000/api
```

The checked-in `.env.example` currently uses port `5000`; for this backend's default port, use `8000` as shown above. Then start Vite:

```bash
npm run dev
```

Open the local URL Vite prints (configured for `http://localhost:5173`). The backend allows localhost origins in development. `CLIENT_URL` is a comma-separated list for explicitly allowed non-local frontend origins.

### 3. Check the API

With MongoDB running and the backend started, open:

```text
http://localhost:8000/api/health
```

It should return a JSON response with `status: "ok"` and a timestamp. The root endpoint at `http://localhost:8000/` also returns a short API status message.

## Available scripts

### Backend (`backend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with nodemon. |
| `npm start` | Start the API with Node.js. |

### Frontend (`frontend/ai-habit-tracker-ui-boilerplate-code/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production frontend build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint on the frontend source. |

## API overview

The API base path is `/api`. Protected endpoints expect the token returned by registration or login in the header:

```http
Authorization: Bearer <token>
```

### Health and authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Check API health. |
| `POST` | `/api/auth/register` | Public | Create an account; accepts `name`, `email`, and `password`. |
| `POST` | `/api/auth/login` | Public | Sign in with `email` and `password`. |
| `GET` | `/api/auth/me` | Token required | Get the authenticated user. |
| `PUT` | `/api/auth/profile` | Token required | Update profile fields such as `name` and `morningMotivation`. |

### Habits

All habit endpoints require a token.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/habits` | List active habits; pass `?includeArchived=true` to include archived habits. |
| `POST` | `/api/habits` | Create a habit. `name` is required; optional fields include `description`, `category`, `frequency`, `targetDays`, `color`, and `icon`. |
| `PUT` | `/api/habits/:id` | Update habit fields. |
| `DELETE` | `/api/habits/:id` | Delete a habit and its completion logs. |
| `PUT` | `/api/habits/:id/archive` | Toggle a habit's archived/achieved state. |
| `PUT` | `/api/habits/reorder` | Set ordering with a JSON body such as `{ "order": ["habitId1", "habitId2"] }`. |

### Completion logs and statistics

All log endpoints require a token. Dates use `YYYY-MM-DD` strings.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/logs` | Mark complete; body accepts `habitId` and optional `date` (defaults to today). |
| `DELETE` | `/api/logs` | Remove a completion; body accepts `habitId` and optional `date` (defaults to today). |
| `GET` | `/api/logs/today` | Get today's completion logs. |
| `GET` | `/api/logs/range?start=YYYY-MM-DD&end=YYYY-MM-DD` | Get logs in an inclusive date range. |
| `GET` | `/api/logs/heatmap` | Get daily completion counts for the last 90 days. |
| `GET` | `/api/logs/stats` | Get overall habit statistics. |
| `GET` | `/api/logs/stats/:habitId` | Get statistics for one habit. |

### AI features

All AI endpoints require a token. Set `GEMINI_API_KEY` in `backend/.env` to enable live Gemini requests.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/ai/weekly-report` | Generate a report from the user's recent habit activity. |
| `POST` | `/api/ai/suggest-habits` | Suggest habits from goals and preferences. |
| `POST` | `/api/ai/recovery-plan` | Generate a short plan to restart a habit. |
| `POST` | `/api/ai/chat` | Ask for habit and progress analysis. |
| `GET` | `/api/ai/morning` | Get morning motivation and progress context. |

Without a Gemini API key, the app still runs, but AI-backed content is unavailable or falls back to the response behavior implemented by the backend. Keep the Gemini key on the backend; never put it in a `VITE_` variable, because frontend variables are shipped to the browser.

## Data and authentication

MongoDB stores user accounts, habits, completion logs, and generated AI insights. The API scopes protected habit and log operations to the authenticated user. Passwords are hashed by the user model, and signed JWTs are used for API authentication. The frontend stores the returned token in browser local storage and attaches it to API requests.

## Troubleshooting

- **MongoDB connection error:** Check that MongoDB is running and that `MONGO_URI` is valid and reachable.
- **Frontend cannot reach the API:** Confirm the backend is running on port `8000` and that `VITE_API_URL` ends with `/api`.
- **CORS error on a deployed frontend:** Add its exact origin to `CLIENT_URL` in the backend environment. Multiple origins can be separated with commas.
- **AI responses are not generated:** Confirm `GEMINI_API_KEY` is set in `backend/.env` and restart the backend after editing environment variables.
- **Changes to environment variables do not take effect:** Restart the relevant development server. Vite also needs to restart to load changed frontend environment variables.

## License

See [LICENSE](LICENSE) for the project license.
