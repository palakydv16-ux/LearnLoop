# Changelog

All notable changes to **LearnLoop** are documented in this file.

## [1.2.0] — Assessment & Practice Centre + Exam Question Predictor

### Added
- **Assessment & Practice Centre (`/app/assessments`)**:
  - **MCQ Practice** supporting `5`, `10`, `15`, `20`, and custom (`1–30`) question counts plus configurable timer.
  - **Descriptive Assessment** with `2`, `5`, `7`, and `10`-mark university questions, `RichTextEditor`, typed multi-page PDF upload (`pdf-parse` v2), rubric-based Gemini grading, and downloadable PDF evaluation reports (`pdfkit`).
  - **Coding Assessment** for C++, Python, Java, and JavaScript with constraints, sample cases, line-numbered syntax-highlighted `CodeEditor`, and clearly labelled static AI Code Review.
- **Assessment History (`/app/assessment-history`) & Report View (`/app/assessment-history/:id`)**:
  - Unified history combining MCQ, Descriptive, and Coding submissions with compact performance trend and PDF downloads.
- **Exam Question Predictor (`/app/predictor`)**:
  - Multi-PDF upload (up to 8 PDFs, 10 MB each) with cached per-page extraction and heuristic doc-type detection (`syllabus`, `notes`, `textbook`, `pyq`, `other`).
  - Transparent rule-based evidence engine checking syllabus coverage, term recurrence, and verifiable PYQ repetition without fabricating counts.
  - Configurable generation (`1, 2, 3, 5, 7, 10` marks; `10, 20, 30, 50` questions; `Easy/Medium/Hard/Mixed`; importance filter).
  - Persistent user question banks with edit, bookmark, completion, search, and filters.
  - Dual PDF exports: **Questions Only** and **Questions + Suggested Answers** with real `Page X of Y` footers.
- **Shared Gemini Client (`server/services/geminiClient.js`)**:
  - Centralized retry with exponential backoff + jitter for transient `429`/`503` errors and fallback to verified live models (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3-flash-preview`).
  - Safe JSON parser escaping raw unescaped control characters inside multi-line code and long answer literals.
- **Visual Preview Mode (`/preview`)**:
  - Read-only demo mode allowing visual inspection across all screens without MongoDB or Gemini credentials.

### Fixed
- Loaded repository root `.env` as fallback when `server/.env` is absent.
- Fixed JSON control-character parse failures during Coding and Descriptive AI generation.
- Fixed PDFKit trailing blank page overflow by disabling `lineBreak` when stamping footer page numbers.
- Fixed `<select>` dropdown styling, contrast, width clipping, and duplicate native arrows (`appearance: none !important` + `::-ms-expand`).
- Fixed `.ll-input` CSS cascade by moving utility rules into `@layer components`, resolving leading icon overlap on Auth & Search inputs.
- Fixed unique SVG gradient IDs in `Logo` and `LoopMascot` via `useId()`.
- Fixed Loop AI Studio empty-state mascot vertical clipping.
- Restored original LearnLoop **Dark Purple + White** palette (`#24143D`, `#382451`, `#6941A5`, `#D6BFFF`, `#F5F1FA`, `#FFFFFF`) across all frontend pages and PDF exports.

## [1.0.0] — Initial MERN Platform
- Project architecture, Vite React + Tailwind CSS v4 frontend, Express + Mongoose backend.
- Landing page, JWT + bcrypt authentication, Dashboard, Subjects & Topics CRUD, Learning Goals, Quiz Library + custom quizzes + server-side grading, Loop AI Studio & animated mascot, AI Study Planner, Learning Streaks, Achievements & Trophy Room, Progress analytics, Profile & avatar uploads, and Settings.
