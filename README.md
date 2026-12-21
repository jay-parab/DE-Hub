# Data Engineering Learning Hub

A personal, mobile-first learning app (installable PWA). Lessons, practice questions, flashcards, notes and progress, with a daily streak. No backend, no cost.

First course: Databricks Certified Data Engineer Associate (34 lessons, 170 questions, 168 flashcards).

## Run on your PC
```
npm install        (first time only)
npm run validate   (checks all course content)
npm run dev        (opens a local preview)
```

## Publish
```
git add .
git commit -m "describe the change"
git push
```
GitHub Actions builds and deploys to GitHub Pages. Check the Actions tab for a green tick.

## Use on your phone
See INSTALL_ON_PHONE.md.

## Other docs
- TESTING_CHECKLIST.md: what to test before relying on the app
- ADD_NEW_COURSE.md: how to add dbt, Airflow, Spark and others
- MAINTENANCE.md: backups, updating content, fixing common problems
- CONTENT_INVENTORY.md: exam objective to lesson map
- PROJECT_MEMORY.md, DEVELOPMENT_PROGRESS.md, RESUME_PROMPT.md: checkpoint files for continuing work with Claude

## Privacy
Your progress and notes are stored only on the device in localStorage. Never commit backup files to this public repo.
