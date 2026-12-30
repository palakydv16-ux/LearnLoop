# Contributing to LearnLoop

Thank you for contributing to **LearnLoop**. Please follow these guidelines to keep the codebase clean, secure, and maintainable.

## Local Setup
1. Install dependencies for both workspaces:
   ```bash
   npm run install:all
   ```
2. Copy `.env.example` to `server/.env` (or root `.env`) and fill in your local credentials. Never commit real `.env` files.
3. Run backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```

## Design & Theme Guidelines
- Preserve the LearnLoop **Dark Purple + White** palette:
  - Primary Dark Purple: `#24143D`
  - Secondary Purple: `#382451`
  - Accent Purple: `#6941A5`
  - Lavender: `#D6BFFF`
  - Light Lavender: `#F5F1FA`
  - White: `#FFFFFF`
- Keep reusable component styles inside `@layer components` in `client/src/styles/index.css` so Tailwind utilities always take precedence.
- Respect reduced-motion preferences for all animations.

## Code & Security Standards
- Call Google Gemini exclusively from the backend through `server/services/geminiClient.js`.
- Never expose API keys, answer keys, rubrics, or raw provider errors to the client.
- Enforce authentication (`protect`) and document ownership checks on every private route.
- Validate uploaded file MIME types, extensions, and size limits strictly.
- Run `npm --prefix client run build` and `node --check` on changed backend files before submitting a PR.

## Commit Convention
Use concise Conventional Commits:
- `feat(scope): add ...`
- `fix(scope): resolve ...`
- `refactor(scope): simplify ...`
- `docs(scope): update ...`
- `test(scope): verify ...`
- `chore(scope): ...`
