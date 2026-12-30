# LearnLoop — Smart Learning & Assessment Platform

**Learn something new. Practice. Grow every day.**

**PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE**

LearnLoop is a full-stack **MERN** educational platform featuring a refined Dark Purple + White interface, personalized student dashboard, subject and topic tracker, daily/weekly goals, integrated **Assessment & Practice Centre** (MCQ Practice, Descriptive Assessments with Rich Text & PDF uploads, Coding Assessments with static AI Code Review), an **Exam Question Predictor** grounded in uploaded study PDFs, an animated **Loop AI** study companion with an integrated study planner, verified backend learning streaks, and claimable achievement badges.

---

## Live Demo

[![Live on Vercel](https://img.shields.io/badge/Live%20Demo-Vercel-6941A5?style=for-the-badge&logo=vercel&logoColor=white)](https://learn-loop-coral.vercel.app/)
[![Backend API on Render](https://img.shields.io/badge/Backend%20API-Render-24143D?style=for-the-badge&logo=render&logoColor=white)](https://learnloop-8n9u.onrender.com/api/health)

**[Open Live Application → https://learn-loop-coral.vercel.app/](https://learn-loop-coral.vercel.app/)**

| Service | URL |
| --- | --- |
| **Live Application (Frontend)** | https://learn-loop-coral.vercel.app/ |
| **Backend API** | https://learnloop-8n9u.onrender.com |
| **API Health Check** | https://learnloop-8n9u.onrender.com/api/health |

> *Note: The backend is hosted on Render and may take a few seconds to wake up on the first request after inactivity.*

---

## Key Features

- **Landing Page & Auth System**: SaaS landing page, registration, login, show/hide password, password strength meter, remember me, logout, JWT authentication, `bcryptjs` hashing (cost 12), and SMTP-aware password reset guard (`503` when SMTP is unconfigured).
- **Personalized Dashboard**: Real MongoDB-backed metrics—today's progress, current & longest streak, subjects, quizzes/assessments completed, average score, weekly consistency calendar, continue learning, upcoming tasks, recent activities, and unlocked badges.
- **Subject & Topic Management**: Full CRUD for subjects and topics with custom colours, icons, notes, and live completion bars.
- **Learning Goals & AI Study Planner**: Daily and weekly goals with priorities, deadlines, durations, and saved AI-generated day-wise study plans linked to actionable `LearningGoal` tasks.
- **Assessment & Practice Centre (3 Modes)**:
  - **MCQ Practice**: Curated library (DS, OS, DBMS, Computer Networks, Mathematics), AI-generated sets (`5, 10, 15, 20`, or Custom `1–30` questions with configurable timer), custom quiz authoring, and **secure server-side grading**.
  - **Descriptive Assessment**: University-oriented `2`, `5`, `7`, and `10`-mark questions with rubric-based Gemini evaluation, two submission modes (**Rich Text Editor** or typed multi-page **PDF upload**), detailed feedback, model answers, and downloadable PDF evaluation reports.
  - **Coding Assessment**: `C++`, `Python`, `Java`, and `JavaScript` problem sets with constraints, sample cases, line-numbered syntax-highlighted code editor, and **static AI Code Review** (logic correctness, time/space complexity, quality, edge cases).
- **Exam Question Predictor**: Multi-PDF document upload (syllabus, notes, textbooks, PYQs), cached page-level text extraction via `pdf-parse`, heuristic document-type detection, rule-based evidence & verifiable PYQ overlap analysis, mark-proportional suggested answers (`1, 2, 3, 5, 7, 10` marks; `10, 20, 30, 50` questions), persistent edit/bookmark/completion controls, and **dual PDF exports** (*Questions Only* and *Questions + Suggested Answers* with page numbers).
- **Assessment History**: Unified history table combining MCQ, Descriptive, and Coding submissions with compact performance trends, detailed report views, and PDF report downloads.
- **Loop AI & Animated Mascot**: Multi-session persistent chat companion powered by Google Gemini with a subtle animated SVG mascot, typing indicator, structured study-plan cards with one-click **Save Study Plan**, and a floating quick-access widget.
- **Learning Streaks & Achievements**: Backend-verified calendar-day streaks (counted only on meaningful learning activities) and claimable badges with duplicate-claim protection (`409`) and reveal animations.
- **Profile, Progress & Settings**: Editable profile name, bio, local avatar upload (MIME/extension validated, 2 MB limit), password change, timezone selection, subject completion bars, quiz trend, and 14-day consistency calendar.
- **Visual Preview Mode (`/preview`)**: Read-only demo mode allowing full UI inspection without MongoDB or Gemini credentials.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS v4, React Router v7, Framer Motion, Lucide React, Axios, React Hot Toast |
| Backend | Node.js, Express 4, Helmet, CORS, Express Rate Limit, Multer |
| Database | MongoDB Atlas / Local MongoDB, Mongoose 8 |
| Auth & Security | JWT (`jsonwebtoken`), `bcryptjs` (cost 12), ownership checks, rate limiting, server-side quiz grading |
| AI | Google Gemini REST API via shared client (`server/services/geminiClient.js`) with retry, exponential backoff & verified model fallbacks |
| PDF Pipeline | `pdf-parse` v2 (local multi-page text extraction) & `pdfkit` (PDF evaluation reports & question paper exports) |

---

## Architecture

```text
LearnLoop/
  client/                 # React + Vite frontend
    src/
      components/         # Logo, LoopMascot, FloatingLoopWidget, RichTextEditor, CodeEditor, ConfettiBurst, etc.
      context/            # AuthContext (JWT session + read-only Preview Mode)
      layouts/            # AppLayout (deep purple #24143D sidebar + responsive top bar)
      pages/              # Landing, Auth, Dashboard, Subjects, Goals, Assessments, ExamPredictor,
                          # AssessmentHistory, AssessmentReport, QuizAttempt, QuizResult, LoopAI,
                          # Progress, Achievements, Profile, Settings
      services/           # Axios client & preview interceptor
      styles/             # Dark Purple + White design system & select/editor styles
      utils/              # Clearly labelled demo data for /preview
      App.jsx
      main.jsx
  server/                 # Express + MongoDB backend
    config/               # env.js (loads server/.env or root .env) & db.js
    controllers/          # auth, user, dashboard, subject, goal, studyPlan, quiz, assessment, predictor, ai, progress, achievement
    middleware/           # protect (JWT), errorHandler, rateLimiter, upload (avatars), pdfUpload (PDFs)
    models/               # 15 Mongoose models (User, Subject, Topic, LearningGoal, StudyPlan, Quiz, QuizResult,
                          # Assessment, AssessmentSubmission, PredictorDocument, PredictedQuestionSet,
                          # ChatHistory, LearningActivity, Achievement, UserAchievement)
    routes/               # Express routers mounted under /api/*
    services/             # geminiClient (shared retry/fallback), geminiService, assessmentAiService,
                          # predictorService, pdfService, streakService, achievementService
    utils/                # asyncHandler, dateUtils, seedData, seed
    server.js
  docs/                   # API reference, Architecture overview, GitHub setup guide
  .env.example
  .gitignore
  CHANGELOG.md
  CONTRIBUTING.md
  README.md
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 18+ (verified on Node 24)
- **MongoDB** (MongoDB Atlas cluster or local MongoDB Community Server)
- **Google Gemini API Key** (from Google AI Studio) for live AI features

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` *(or repository root `.env` — `server/config/env.js` loads `server/.env` first and falls back to root `.env`)*:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5174

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/learnloop?retryWrites=true&w=majority
JWT_SECRET=<64-char-random-hex-string>
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=<your-google-ai-studio-api-key>
GEMINI_MODEL=gemini-3.5-flash

# Optional SMTP (password-reset email transport is not yet wired)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=no-reply@learnloop.local
GOOGLE_CLIENT_ID=
```

Generate a strong `JWT_SECRET` locally:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

*(Never commit `.env`, `server/.env`, or expose `GEMINI_API_KEY` in frontend code.)*

### 4. Seed Sample Library Quizzes & Achievements
Achievements and 5 sample MCQ library quizzes seed automatically on server startup when MongoDB is connected. To run manually:
```bash
npm run seed
```

### 5. Run Development Servers
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend App (http://localhost:5173 or next available port)
npm run dev:client
```

Verify live backend health:
```bash
curl http://localhost:5000/api/health
```

---

## Gemini AI Resilience

All AI features share one backend client (`server/services/geminiClient.js`) reusing the single `GEMINI_API_KEY`:
- Tries your configured `GEMINI_MODEL` first.
- Applies exponential backoff + jitter on transient `429`, `500`, `502`, `503`, and `504` responses.
- Automatically falls back across verified live models (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3-flash-preview`) if the primary model is experiencing high demand or timeouts.
- Sanitizes error responses so API keys and raw provider JSON are never exposed to clients.
- Repairs unescaped control characters inside JSON string literals returned for multi-line code and long answers.

---

## API Overview

Full endpoint documentation lives in [docs/API.md](docs/API.md):
- `/api/health` — service, MongoDB & Gemini readiness
- `/api/auth` — register, login, logout, me, password reset/change, capabilities
- `/api/users` — profile view/edit & avatar upload
- `/api/dashboard` — live aggregated student overview
- `/api/subjects` — subjects & topics CRUD + completion tracking
- `/api/goals` & `/api/study-plans` — daily/weekly goals & saved AI study plans
- `/api/quizzes` — library, custom & AI MCQs, server-side grading, history & review
- `/api/assessments` — descriptive & coding generation/submission, PDF report downloads, unified history
- `/api/predictor` — multi-PDF upload/caching, question generation, bank edits, dual PDF exports
- `/api/ai` — Loop AI chat sessions & study-plan generation
- `/api/progress` & `/api/achievements` — analytics & backend-verified badge claims

---

## Security & Honest Limitations

- Passwords hashed with `bcryptjs` (salt rounds: 12); JWT required on all private routes.
- Answer keys, rubrics, and explanations are **stripped before submission**; grading runs server-side.
- Ownership checks isolate each student's subjects, goals, study plans, assessments, PDFs, question banks, and chat history.
- File uploads strictly validate MIME types, extensions, and size limits (2 MB images, 10 MB PDFs).
- **Honest limitations:**
  - **Scanned / image-only PDFs:** No OCR engine is integrated; unreadable PDFs return an explicit error rather than fabricated evaluations.
  - **Coding execution:** Coding assessments perform **static AI Code Review** only; arbitrary student code is never executed on the main server.
  - **Email delivery & OAuth:** SMTP password-reset transport (`nodemailer`) and Google OAuth flows are not wired yet.

---

## Screenshots

*(Add screenshots of the Landing Page, Dashboard, Assessment & Practice Centre, Exam Question Predictor, Loop AI Studio, and Achievements page here.)*

---

## Future Improvements

- Wire `nodemailer` or Resend SMTP transport for live password reset emails and login alerts.
- Add optional OCR pipeline (e.g., Tesseract / vision OCR) for handwritten PDF submissions.
- Add isolated container sandbox runner for executing coding assessment test cases.
- Upgrade `mongoose` to `9.x` (removing `next()` from `User.js` async `pre('save')`) to clear transitive driver advisories.
- Optional Google OAuth sign-in flow and `.ics` study-plan calendar export.
