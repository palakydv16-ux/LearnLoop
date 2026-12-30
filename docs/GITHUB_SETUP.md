# Connecting LearnLoop to GitHub

Your local Git repository is initialized with clean, cohesive commits across every development phase.

To publish to GitHub:

1. Create a new **empty** repository named `LearnLoop` on GitHub (do **not** initialize it with a README or `.gitignore`).
2. Add your remote URL and push:
   ```bash
   git remote add origin https://github.com/<your-username>/LearnLoop.git
   git branch -M main
   git push -u origin main
   ```
3. Before pushing, double-check that `server/.env` and any real API keys are **not** tracked:
   ```bash
   git status
   git ls-files | grep -E '\.env$'
   ```
   (Only `.env.example` files should ever be committed.)
