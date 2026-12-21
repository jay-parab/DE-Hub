# ADD_NEW_COURSE.md

A new course is only a new folder of JSON files. No app code changes.

## 1. Folder layout
```
public/courses/<course-id>/
  course.json
  lessons/<lesson-id>.json
  questions/<module-id>.json      (array of questions)
  flashcards/<module-id>.json     (array of cards)
```
Example id: `dbt-fundamentals`, lesson ids like `dbt.m01.l01`, question `dbt.m01.l01.q1`, card `dbt.m01.l01.f1`. Never renumber an id after you ship it (progress is saved by id).

## 2. Register it
Add to `public/courses/index.json`:
```
{ "id": "dbt-fundamentals", "title": "dbt Fundamentals" }
```

## 3. course.json
```
{ "id": "dbt-fundamentals", "title": "...", "modules": [
  { "id": "m01", "title": "1. ...", "lessons": [
    { "id": "dbt.m01.l01", "title": "...", "objectives": ["1.1"], "ready": true }
  ]}
]}
```
Set `"ready": false` for lessons not written yet; they show "coming soon" and are skipped everywhere.
Copy the field layout for lessons, questions and flashcards from any existing Databricks file.

## 4. Rules for content
- Every question option needs a `why`; `answer` must be one of the option ids
- 3 to 5 questions and 3 or more flashcards per ready lesson
- Base content on the official syllabus; write original questions (no exam dumps)
- Cross-lesson links go in `public/courses/relations.json` as `{ "from", "to", "note" }`

## 5. Check and publish
```
npm run validate
npm run dev
git add .
git commit -m "Add dbt course"
git push
```

## Easiest way
Ask Claude: "Add a new course <name> using ADD_NEW_COURSE.md and CONTENT_INVENTORY.md as the pattern", and work in batches of 4 to 5 lessons.
