# LearnLoop API Reference

Base URL: `http://localhost:5000/api`

All private routes require `Authorization: Bearer <JWT>`.

## Health
- `GET /health` — API, database connection state, and Gemini configuration status.

## Authentication (`/auth`)
- `GET /auth/capabilities` — Email delivery & Google Auth configuration flags.
- `POST /auth/register` — Register new student account (`name`, `email`, `password`, `confirmPassword`, `timezone`).
- `POST /auth/login` — Authenticate and receive JWT.
- `GET /auth/me` — Return current authenticated student profile.
- `POST /auth/logout` — Log out current session.
- `POST /auth/forgot-password` — Request expiring password reset token (honestly returns 503 if SMTP is unconfigured).
- `POST /auth/reset-password/:token` — Reset password using valid token.
- `PUT /auth/change-password` — Update password for signed-in student.

## Users (`/users`)
- `GET /users/profile` — Profile data, learning stats, badges, recent quizzes.
- `PUT /users/profile` — Update `name`, `bio`, `timezone`.
- `POST /users/profile/avatar` — Upload avatar image (`multipart/form-data`, field `avatar`, max 2 MB).

## Dashboard (`/dashboard`)
- `GET /dashboard` — Aggregated student metrics, today's goals, continue learning, upcoming tasks, recent activities, unlocked badges, and 7-day calendar.

## Subjects & Topics (`/subjects`)
- `GET /subjects` — List student subjects with topics and completion progress.
- `POST /subjects` — Create subject.
- `GET /subjects/:id` — Get single subject.
- `PUT /subjects/:id` — Update subject.
- `DELETE /subjects/:id` — Delete subject and topics.
- `POST /subjects/:id/topics` — Add topic to subject.
- `PUT /subjects/:id/topics/:topicId` — Update topic or toggle `isCompleted` (records activity, streak & badge check).
- `DELETE /subjects/:id/topics/:topicId` — Delete topic.

## Goals & Study Plans (`/goals`, `/study-plans`)
- `GET /goals` — List goals (`type`, `completed`, `studyPlanId` filters).
- `POST /goals` — Create daily/weekly goal.
- `PUT /goals/:id` — Update/toggle completion (records activity, streak & badge check).
- `DELETE /goals/:id` — Delete goal.
- `GET /study-plans` — List saved study plans with linked tasks & progress.
- `POST /study-plans` — Save structured AI study plan and generate linked `LearningGoal` tasks.
- `DELETE /study-plans/:id` — Delete study plan and linked tasks.

## Quizzes (`/quizzes`)
- `GET /quizzes` — List public library + student's private AI/custom quizzes (never exposes answers).
- `POST /quizzes` — Create custom or save AI quiz (private by default).
- `GET /quizzes/:id` — Fetch quiz for attempt (answers stripped).
- `GET /quizzes/:id/edit` — Fetch own quiz including answers for editing.
- `PUT /quizzes/:id` — Update own quiz.
- `DELETE /quizzes/:id` — Delete own quiz.
- `POST /quizzes/generate` — Generate structured MCQs via Gemini (preview only).
- `POST /quizzes/:id/submit` — Grade answers securely on server, update streak & achievements.
- `GET /quizzes/history` — Attempt history.
- `GET /quizzes/results/:resultId` — Graded review with explanations.

## Loop AI (`/ai`)
- `GET /ai/status` — Check Gemini configuration status.
- `GET /ai/chats` — List chat sessions.
- `GET /ai/chats/:id` — Load single chat session.
- `POST /ai/chats/:id/clear` — Clear chat messages.
- `DELETE /ai/chats/:id` — Delete chat session.
- `POST /ai/chat` — Send message (auto-detects study-plan requests and returns interactive `planData`).
- `POST /ai/study-plan` — Generate structured study plan draft.

## Progress & Achievements (`/progress`, `/achievements`)
- `GET /progress` — Subject completion, quiz score trend, 14-day calendar, recent activities.
- `GET /achievements` — All badges with progress, locked/unlocked/claimed state.
- `POST /achievements/:key/claim` — Backend-verified badge claim endpoint.
