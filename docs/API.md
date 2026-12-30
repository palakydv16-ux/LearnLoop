# LearnLoop API Reference

Base URL: `http://localhost:5000/api`

All private routes require `Authorization: Bearer <JWT>`.

## Health
- `GET /health` — API status, MongoDB connection state, and Gemini configuration flag.

## Authentication (`/auth`)
- `GET /auth/capabilities` — Email delivery & Google OAuth configuration flags.
- `POST /auth/register` — Register new student account (`name`, `email`, `password`, `confirmPassword`, `timezone`).
- `POST /auth/login` — Authenticate and issue JWT.
- `GET /auth/me` — Return current authenticated user.
- `POST /auth/logout` — Log out current session.
- `POST /auth/forgot-password` — Returns `503` honestly when SMTP is unconfigured.
- `POST /auth/reset-password/:token` — Reset password using valid expiring token.
- `PUT /auth/change-password` — Update password for authenticated user.

## Users (`/users`)
- `GET /users/profile` — Profile data, learning stats, badges, recent quizzes.
- `PUT /users/profile` — Update `name`, `bio`, `timezone`.
- `POST /users/profile/avatar` — Upload avatar image (`multipart/form-data`, field `avatar`, max 2 MB).

## Dashboard (`/dashboard`)
- `GET /dashboard` — Live metrics, today's goals, continue learning, upcoming tasks, recent activities, unlocked badges, 7-day calendar.

## Subjects & Topics (`/subjects`)
- `GET /subjects` — List user subjects with topics & completion progress.
- `POST /subjects` — Create subject.
- `GET /subjects/:id` — Get single subject.
- `PUT /subjects/:id` — Update subject.
- `DELETE /subjects/:id` — Delete subject and topics.
- `POST /subjects/:id/topics` — Add topic under subject.
- `PUT /subjects/:id/topics/:topicId` — Update topic or toggle completion (records activity, streak & badge check).
- `DELETE /subjects/:id/topics/:topicId` — Delete topic.

## Goals & Study Plans (`/goals`, `/study-plans`)
- `GET /goals` — List goals (`type`, `completed`, `studyPlanId` filters).
- `POST /goals` — Create daily/weekly goal.
- `PUT /goals/:id` — Update/toggle completion (records activity, streak & badge check).
- `DELETE /goals/:id` — Delete goal.
- `GET /study-plans` — List saved study plans with linked tasks & progress.
- `POST /study-plans` — Save structured AI study plan and create linked `LearningGoal` tasks.
- `DELETE /study-plans/:id` — Delete study plan and linked tasks.

## Quizzes — MCQ Lab (`/quizzes`)
- `GET /quizzes` — List public library + user's private AI/custom quizzes (answers stripped).
- `POST /quizzes` — Create custom or save AI quiz (private by default).
- `GET /quizzes/:id` — Fetch quiz for attempt (answers stripped).
- `GET /quizzes/:id/edit` — Fetch own quiz with answers for editing.
- `PUT /quizzes/:id` — Update own quiz.
- `DELETE /quizzes/:id` — Delete own quiz.
- `POST /quizzes/generate` — Generate validated MCQs via Gemini (`1–30` questions).
- `POST /quizzes/:id/submit` — Server-side grading, streak & achievement evaluation.
- `GET /quizzes/history` — MCQ attempt history.
- `GET /quizzes/results/:resultId` — Graded review with explanations.

## Assessments & Practice Centre (`/assessments`)
- `GET /assessments` — List user's descriptive & coding assessments (server-only rubrics stripped).
- `GET /assessments/:id` — Get single assessment (sanitized for student).
- `GET /assessments/history` — Unified history combining MCQ, Descriptive, and Coding submissions.
- `GET /assessments/submissions/:id` — Get detailed evaluation / AI code review report (ownership checked).
- `GET /assessments/submissions/:id/report` — Download generated PDF evaluation report (`pdfkit`).
- `POST /assessments/descriptive/generate` — Generate `2`, `5`, `7`, or `10`-mark descriptive assessment with server-only rubric.
- `POST /assessments/descriptive/:id/submit` — Submit rich-text answers for rubric-based Gemini evaluation.
- `POST /assessments/descriptive/:id/submit-pdf` — Submit typed multi-page PDF (`pdf-parse` v2 extraction + question mapping + rubric evaluation; rejects scanned/unreadable PDFs with `422`).
- `POST /assessments/coding/generate` — Generate coding assessment (`cpp`, `python`, `java`, `javascript`).
- `POST /assessments/coding/:id/submit` — Submit code for **static AI Code Review** (`evaluationMode: "ai_code_review"`).

## Exam Question Predictor (`/predictor`)
- `GET /predictor/documents` — List uploaded study PDFs with extraction status & key terms.
- `POST /predictor/documents/upload` — Multi-PDF upload (up to 8 PDFs, 10 MB each, field `pdfs`), extracts & caches per-page text.
- `PATCH /predictor/documents/:id` — Update document type or subject label.
- `DELETE /predictor/documents/:id` — Remove uploaded document.
- `POST /predictor/generate` — Generate evidence-based questions (`1/2/3/5/7/10` marks; `10/20/30/50` count; `Easy/Medium/Hard/Mixed`; importance filter).
- `GET /predictor/sets` — List saved question banks.
- `GET /predictor/sets/:id` — Get single saved question bank.
- `DELETE /predictor/sets/:id` — Delete saved question bank.
- `PATCH /predictor/sets/:setId/questions/:questionId` — Edit question/answer or toggle bookmark/completed.
- `GET /predictor/sets/:id/export?mode=questions_only|with_answers` — Download university-exam-style PDF with page numbers.

## Loop AI (`/ai`)
- `GET /ai/status` — Gemini configuration flag.
- `GET /ai/chats` — List saved chat sessions.
- `GET /ai/chats/:id` — Load chat session.
- `POST /ai/chats/:id/clear` — Clear chat messages.
- `DELETE /ai/chats/:id` — Delete chat session.
- `POST /ai/chat` — Send message (auto-detects study-plan requests and returns interactive `planData`).
- `POST /ai/study-plan` — Generate structured study plan draft.

## Progress & Achievements (`/progress`, `/achievements`)
- `GET /progress` — Subject completion, quiz score trend, 14-day calendar, recent activities.
- `GET /achievements` — All badges with progress, locked/unlocked/claimed state.
- `POST /achievements/:key/claim` — Backend-verified badge claim endpoint (`409` on duplicate).
