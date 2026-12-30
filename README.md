# LearnLoop — Smart Learning Platform

**Learn something new. Practice. Grow every day.**

**PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE**

LearnLoop is a full-stack **MERN** educational platform featuring a sophisticated dark-purple & white interface, personalized student dashboard, subject and topic tracker, daily/weekly goals, triple-source interactive quiz lab (built-in library, AI-generated via Google Gemini, and student-created), an animated **Loop AI** study companion with an integrated study planner, verified backend learning streaks, and claimable achievement badges.

---

## Features

- **Landing Page & Auth System**: Polished SaaS landing page, registration, login, show/hide password, strength meter, remember me, logout, JWT protection, bcrypt password hashing, and honest SMTP-aware password reset flow.
- **Personalized Dashboard**: Live database-backed metrics—today's learning progress, current & longest streak, subjects, quizzes completed, average score, weekly consistency calendar, continue learning, upcoming tasks, recent activities, and unlocked badges.
- **Subject & Topic Management**: Full CRUD for subjects and topics with custom colors, icons, notes, and live completion bars.
- **Learning Goals & AI Study Planner**: Daily and weekly goals with priorities, deadlines, durations, and saved AI-generated day-wise study plans linked to individual actionable tasks.
- **Quiz Lab (3 Sources)**:
  - Curated library (Data Structures, Operating Systems, DBMS, Computer Networks, Mathematics)
  - AI-Generated MCQs via Google Gemini (preview, save, private by default)
  - Student-created custom quizzes
  - One-question-at-a-time attempt interface with timer, progress bar, confirmation modal, **server-side answer grading**, and full explanation review.
- **Loop AI & Animated Mascot**: Friendly, futuristic SVG/Framer Motion mascot with idle float, blinking eyes, waving arm, sparkles, thinking dots, and celebration bursts. Persistent multi-session chat history and structured study-plan cards with one-click **Save Study Plan**.
- **Real Learning Streaks**: Backend-validated streak tracking counted once per calendar day in the user's timezone—only triggered by meaningful activities (completing topics, goals, or quizzes).
- **Achievements & Badges**: Locked/unlocked/claimed badges verified strictly on the backend to prevent spoofing or duplicate claims, complete with reveal modal and confetti animation.
- **Profile & Progress**: Editable profile name, bio, photo upload (strict MIME & size validation), password changes, subject-wise completion bars, quiz score trend, and 14-day study consistency calendar.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS v4, React Router v7, Framer Motion, Lucide React, Axios, React Hot Toast |
| Backend | Node.js, Express.js, Helmet, CORS, Express Rate Limit, Multer |
| Database | MongoDB, Mongoose |
| Auth & Security | JWT, bcryptjs, ownership checks, rate limiting, backend quiz grading |
| AI | Google Gemini REST API (server-side only) |

---

## Architecture

```text
LearnLoop/
  client/                 # React + Vite frontend
    src/
      components/         # Logo, LoopMascot, FloatingLoopWidget, ConfettiBurst, etc.
      context/            # AuthContext (JWT session state)
      layouts/            # AppLayout (deep purple sidebar + responsive header)
      pages/              # Landing, Auth, Dashboard, Subjects, Quizzes, Goals, Progress, Achievements, LoopAI, Profile, Settings
      services/           # Axios API client & helpers
      styles/             # Theme CSS variables, utilities, mascot keyframes
      App.jsx
      main.jsx
  server/                 # Express + MongoDB backend
    config/               # Environment & Mongoose connection
    controllers/          # Route handlers for each module
    middleware/           # JWT protect, errorHandler, rateLimiter, multer upload
    models/               # 11 Mongoose models (User, Subject, Topic, Quiz, QuizResult, StudyPlan, LearningGoal, ChatHistory, LearningActivity, Achievement, UserAchievement)
    routes/               # Express routers mounted under /api/*
    services/             # geminiService, streakService, achievementService
    utils/                # asyncHandler, dateUtils, seedData, seed
    server.js
  docs/                   # API reference & GitHub connection guide
  .env.example
  .gitignore
  README.md
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 18+ (tested on Node 24)
- **MongoDB** (local MongoDB Community Server or a free MongoDB Atlas cluster)
- *(Optional)* **Google Gemini API Key** for live Loop AI chat, study plan generation, and AI quizzes

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` and fill in your real values:

```bash
cp .env.example server/.env
```

Minimum required variables in `server/.env`:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/learnloop
JWT_SECRET=generate_a_long_random_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

*(Never commit `server/.env` or expose `GEMINI_API_KEY` in frontend code.)*

### 4. Seed Sample Library Quizzes & Achievements
The server automatically seeds the default achievement catalog and curated library quizzes on startup when MongoDB is connected. You can also run it manually:
```bash
npm run seed
```

### 5. Run Development Servers
In two separate terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:client
```

---

## Security Highlights

- Passwords hashed with `bcryptjs` (salt rounds: 12).
- `correctIndex` and `explanation` are **never sent to the frontend** before a quiz is submitted; grading happens strictly on the server.
- Ownership checks prevent users from accessing another student's subjects, topics, goals, study plans, chat history, quizzes, or results.
- Badge eligibility and claiming are verified strictly on the backend.
- Rate limiting protects auth and AI endpoints.
- Profile photo uploads validate both MIME type and extension and enforce a 2 MB size limit.

---

## Screenshots

*(Add screenshots of the Landing Page, Dashboard, Loop AI Studio, Quiz Lab, and Achievements Trophy Room here once running with your MongoDB instance.)*

---

## Future Improvements

- Optional Google OAuth sign-in flow when `GOOGLE_CLIENT_ID` is configured.
- SMTP email delivery transport (`nodemailer`) for live password reset emails.
- Spaced-repetition flashcard mode connected to saved subject topics.
- Export study plans to calendar (`.ics`).
- Collaborative study groups and shared quiz links.
