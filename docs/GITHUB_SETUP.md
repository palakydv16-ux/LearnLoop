# Connecting LearnLoop to GitHub

Repository: `https://github.com/palakydv16-ux/LearnLoop.git`

## First-Time Push
```bash
git remote add origin https://github.com/palakydv16-ux/LearnLoop.git
git branch -M main
git push -u origin main
```

## Pre-Push Safety Check
```bash
git status
git ls-files | grep -E '(^|/)\.env$'
```
Only `.env.example` placeholder files should ever appear in Git tracking. Never commit `.env`, `server/.env`, `client/.env`, or real credentials.
