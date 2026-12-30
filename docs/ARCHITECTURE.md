# LearnLoop Architecture Overview

## High-Level Data Flow

```text
React + Vite Frontend (client/)
  └── Axios Client (JWT Bearer Interceptor + Read-Only Preview Adapter)
        └── Express API (server/server.js)
              ├── Helmet, CORS, Rate Limiters, Error Handler
              ├── Auth Middleware (JWT verify -> req.user)
              ├── Controllers (ownership checks on every user-scoped resource)
              ├── Services
              │     ├── geminiClient.js  (retry, exponential backoff, verified model fallbacks, JSON sanitizer)
              │     ├── geminiService.js (Loop AI chat, Study Planner, MCQ generation)
              │     ├── assessmentAiService.js (Descriptive rubrics & grading, Coding static AI review)
              │     ├── predictorService.js (pdf-parse v2 extraction, rule-based evidence engine, pdfkit dual export)
              │     ├── pdfService.js (Descriptive PDF extraction & evaluation report streaming)
              │     ├── streakService.js (timezone-aware daily streak tracking)
              │     └── achievementService.js (backend-verified badge unlocking & claiming)
              └── MongoDB Atlas / Mongoose (15 Models)
```

## Security Design
- **Authentication**: `bcryptjs` (salt rounds: 12) + signed JWT tokens.
- **No Answer Leakage**: `correctIndex`, `explanation`, `rubricPoints`, `modelAnswer`, and coding `referenceApproach` are stripped before student attempts.
- **Upload Safety**: Memory-buffered PDF uploads (`.pdf` + `application/pdf`, 10 MB max) and disk-stored avatar uploads (`.jpg/.jpeg/.png/.webp/.gif`, 2 MB max).
- **AI Resilience**: All Gemini traffic flows exclusively through `server/services/geminiClient.js` so keys never reach the frontend and transient `429`/`503` spikes recover gracefully.
