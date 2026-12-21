# PROJECT_MEMORY.md
Last updated: Phase 8 docs delivered (2026-12-21). All content batches 1-9 and Phases 0-7 delivered; pending Jay's verification of Batches 8-9, Phase 7 push, and Phase 8 checklist

## 1. Project Identity
- **Name:** Data Engineering Learning Hub
- **Owner:** Jay (Windows 11 PC, Android phone, GitHub account, budget ₹0, TZ Asia/Kolkata)
- **Purpose:** Mobile-first personal learning PWA. Cycle: LEARN → UNDERSTAND → PRACTICE → REMEMBER → REVISE. Not a mock-exam platform.
- **First course:** Databricks Certified Data Engineer Associate (id: `databricks-de-associate`). Must be built from the CURRENT official exam guide (https://www.databricks.com/learn/certification/data-engineer-associate). Not yet verified; verify or ask Jay to upload the guide before authoring content (Phase 6).
- **Future courses:** dbt, Airflow, Spark, PySpark, SQL, Data Modeling. Adding one = adding a folder of JSON, no app rebuild logic changes.
- **Target platform:** Android Chrome, installed as PWA. Works offline. Laptop not needed to study.
- **Study sessions:** 15–20 min normal, 5 min short.
- **Dev environment:** Claude Chat FREE tier, no Claude Code. Sessions can be interrupted. Claude cannot run code, build, or deploy. Every phase = generated code only until Jay verifies.

## 2. Key Constraints
- ₹0: no paid hosting, APIs, DBs, backend, auth.
- No Claude/OpenAI API in the app.
- Daily streak is global across courses; progress is per course.
- Streak counts only meaningful activity (answer question / review flashcard / complete lesson). Opening app does not count. IST dates. One increment per day.
- Recommendations refresh on open/resume after 10:00 IST boundary (no server).
- Never commit personal progress backups/notes to a public repo.
- Rules: small phases, complete files only (with path), no regenerating finished files, no claiming unverified success, update the 3 memory docs at each checkpoint.

## 3. Architecture (decided in Phase 0)
- **Stack:** Vite + React (plain JavaScript) + CSS (custom properties, light/dark). No router library: tiny hash-based router (works on GitHub Pages without 404 hacks). No state library: React context + hooks.
- **Dependencies (keep minimal):** react, react-dom, vite, @vitejs/plugin-react, vite-plugin-pwa.
- **Storage:** localStorage behind one wrapper module (`src/storage/`), single versioned key `deh.v1`, namespaced by course id. Can swap to IndexedDB later without touching UI. Device-specific; app explains this and offers JSON backup/restore.
- **Content:** static JSON in `public/courses/<courseId>/`, fetched at runtime and cached by service worker. App code never contains course content.
- **Stable IDs:** `<course>.<module>.<lesson>` style, e.g. `dbx.m02.l03`; question `dbx.m02.l03.q1`; card `dbx.m02.l03.f1`. Never renumber once shipped (progress is keyed by ID).
- **Cross-course links:** `public/courses/relations.json` list of `{from, to, note}` lesson-ID pairs (explicit, no graph engine).
- **Spaced repetition:** simple Leitner boxes (1,2,4,7,15,30 days). Know → up a box; Need Revision → stay; Don't Know → box 1.
- **Recommendations:** pure function of progress + content, run when app opens/resumes and the 10:00 IST boundary has passed.
- **Deployment:** GitHub Pages via GitHub Actions workflow (builds in cloud; Jay only pushes code). Vite `base` set to repo name. PWA manifest + service worker via vite-plugin-pwa.
- **Visual direction:** white cards, teal accent, rounded corners, bottom nav, dark mode, one-handed use.

## 4. Folder Structure (target)
```
de-hub/
  PROJECT_MEMORY.md  DEVELOPMENT_PROGRESS.md  RESUME_PROMPT.md   <- checkpoint docs (keep in repo root)
  package.json  vite.config.js  index.html  .gitignore
  .github/workflows/deploy.yml
  public/
    icons/ (pwa icons)
    courses/
      index.json                      <- list of courses
      relations.json                  <- cross-lesson links
      databricks-de-associate/
        course.json                   <- modules + lesson order + exam domains
        lessons/<lessonId>.json
        questions/<moduleId>.json
        flashcards/<moduleId>.json
  src/
    main.jsx  App.jsx  styles.css
    router.js
    storage/ (store.js, streak.js, srs.js, backup.js)
    content/ (loader.js)
    logic/ (recommend.js, progress.js)
    components/ (BottomNav, Card, ...)
    screens/ (Home, Learn, Lesson, Practice, Flashcards, Notes, Progress, Settings)
```

## 5. Current Implementation
- Phase 0 complete. Phase 1 code DELIVERED (generated, not yet verified by Jay): config, app shell, hash router, bottom nav, storage wrapper, course loader, sample course JSON, Home dashboard (streak numbers read from store but streak logic not yet written; due counts hardcoded 0).
- Phase 1 VERIFIED by Jay (works locally) and deployed to GitHub Pages (repo github.com/jay-parab/DE-Hub, auto-deploys on push to main via .github/workflows/deploy.yml; Jay opened it on phone).
- Phase 2 code DELIVERED (not yet verified): Learn screen (modules, jump to any lesson), Lesson reader (`#/lesson/<courseId>/<lessonId>`), mark complete/undo, current lesson, Continue Learning, prev/next, related-lesson links from relations.json.
- Phase 2 VERIFIED by Jay ("works").
- Phase 3 code DELIVERED (not yet verified): Practice menu (accuracy, due count, modes, by-module, weak topics, recent attempts), Session runner (one question at a time, Check answer, per-option explanations, concept tested, "Revise lesson" link, bookmark, session score), attempt history, due logic, lesson page "Practice this lesson" button, Home due-questions count + Quick Study.
- Phase 3 VERIFIED by Jay ("works").
- Phase 4 code DELIVERED (not yet verified): Cards tab (due/new/well-known counts, daily revision, bookmarked, by module), flip-card session with Know / Need Revision / Don't Know (Leitner scheduling), Notes tab (My notes with add/edit/delete/search grouped by lesson, bookmarked lessons list, built-in Revision notes tab from lesson takeaways + examNotes), save-to-notes from lessons, quiz explanations and flashcards, lesson bookmark + add note + flashcards button, Home flashcards-due count.
- Phase 4 VERIFIED by Jay ("works").
- Phase 5 code DELIVERED (not yet verified; streak/week/milestone logic unit-tested in Node by Claude): streak (IST, one increment/day, current/longest, 7-day strip, milestones, auto streak freeze), daily recommendations (refresh after 10:00 IST on open/resume), Progress tab, Settings screen (theme Auto/Light/Dark, freeze toggle, export/import backup, export/import notes, reset), 6-tab bottom nav.
- Phase 5 VERIFIED by Jay ("works").
- Phase 6 IN PROGRESS. Batch 1 delivered (not yet verified by Jay): official exam guide verified (Aug 2026 version, see CONTENT_INVENTORY.md); sample content REPLACED by the real curriculum: course.json now has 7 modules / 34 planned lessons covering all 33 objectives; lessons `ready:false` show "coming soon" and are skipped by recommendations/Continue/prev-next/progress %. Written: dbx.m01.l01-l02 (Batch 1, verified) and dbx.m02.l01-l04 (Batch 2, verified) and dbx.m02.l05-l08 (Batch 3, verified) and dbx.m03.l01-l07 (Batches 4-5, verified) and dbx.m04.l01-l04 (Batch 6, verified) and dbx.m05.l01-l04 (Batch 7, delivered, not yet verified) and dbx.m06.l01-l05 (Batch 8) and dbx.m07.l01-l04 (Batch 9), both delivered, not yet verified. 34 lessons, 170 questions, 168 flashcards. All 7 sections complete. `npm run validate` (scripts/validate-content.mjs) checks all content.
- Not started: Phases 7-8 (see DEVELOPMENT_PROGRESS.md)
- Jay's project folder on Windows: `D:\DE Hub` (project files live directly in it). Deploy flow: extract ZIP, then `git add .` / `git commit -m "..."` / `git push`.

### Question JSON schema (public/courses/<courseId>/questions/<moduleId>.json = array)
`{ id ("dbx.m01.l01.q1"), lessonId, type: "mcq"|"scenario"|"sql"|"pyspark", concept, prompt, code?, options:[{id,text,why}], answer (option id), explanation }`. Single-answer only for now. Attempts stored in state.attempts `{t,day,courseId,qid,lessonId,selected,correct}` (cap 5000). Bookmark keys in state.bookmarks: 'q:<id>', 'f:<id>', 'l:<id>'. "Due" question = latest attempt wrong and made before today (IST). Weak topic = lesson with accuracy < 70%.
Routes: /practice, /practice/<quick|incorrect|bookmarked|all>, /practice/lesson/<course>/<lesson>, /practice/module/<course>/<module>.

### Flashcard + notes schema
Flashcards: public/courses/<courseId>/flashcards/<moduleId>.json = array of `{ id ("dbx.m01.l01.f1"), lessonId, front, back }`. Schedule stored in state.cards[courseId][cardId] = `{box 0-6, due 'YYYY-MM-DD' (IST), history[{t,day,rating}] (cap 20)}`. Leitner: know = box+1, due in INTERVALS[box] = [1,2,4,7,15,30,60] days; revise = box-1, due tomorrow; dont = box 0, due today (re-queued at end of the same session). Daily queue = due cards (oldest first) + up to 10 new, max 20. Logic in src/logic/cards.js (pure, no imports). Routes: /cards, /cards/<daily|bookmarked>, /cards/lesson/<c>/<l>, /cards/module/<c>/<m>.
Notes: state.notes = `[{id, courseId, lessonId?, title?, text, source: personal|quiz|flashcard|lesson, ref?, createdAt, updatedAt}]`; `ref` ('q:<id>', 'f:<id>', 'l:<id>') prevents saving the same item twice. Routes: /notes, /notes/new/<courseId>/<lessonId> (editor with lesson preselected).

### Streak, recommendations, backup (Phase 5)
- state.streak = `{days[] (IST days with activity, sorted/unique), frozenDays[], freezes (max 2), grants[] ('<startDay>:<7|14|..>'), freezeEnabled}`. A day is added automatically by `update()` whenever a new `state.activity` entry is appended (lesson completed, question answered, card reviewed). Opening the app adds nothing. Current/longest are computed (src/logic/streak.js `computeStreak`), not stored. `syncStreak()` (run from App on open/resume/new day) auto-uses freezes to bridge missed days (only protects a streak of 2+ days) and grants a freeze for each 7-day streak.
- state.reco = `{day, courseId, lessonId, weak[]}`, recomputed by `ensureReco` when `recDay()` changes (rolls over at 10:00 IST). Home shows recommended lesson + live due questions/cards + weak topics.
- state.settings = `{theme: auto|light|dark, lastBackup}`. Theme applied by App via `data-theme` on <html>.
- Backup file formats: `{kind:'deh-backup', app, exportedAt, data: <full state, v:1>}` and `{kind:'deh-notes', notes[]}`. Restore replaces all data (confirm first; previous state kept at localStorage key `deh.v1.prev`); notes import merges by id. `normalize()` fills missing fields and seeds streak days from old activity/attempts, so older saves load safely.
- Routes added: /progress, /settings.

### course.json schema (Phase 6)
`{id, title, examGuide{version,url,scoredQuestions,minutes}, modules:[{id, title (includes exam weight), lessons:[{id, title, objectives:["1.1"], ready:true|false}]}]}`. `ready:false` (or a missing lesson file) = planned, not written. To publish a lesson: write lessons/<id>.json, add questions to questions/<moduleId>.json and cards to flashcards/<moduleId>.json (append to the arrays), set `"ready": true`, update CONTENT_INVENTORY.md, run `npm run validate`.

### Lesson JSON schema (public/courses/<courseId>/lessons/<lessonId>.json)
All fields optional except id: `id, domain, concept, why, simple, analogy, example{code,explanation}, howItWorks, connections (text), examNotes[], misconceptions[], takeaways[]`. Missing file = "not written yet" message. Questions/flashcards live in separate files (Phases 3-4). Cross-lesson links: relations.json `[{from,to,note}]` (shown on both lessons, with completion tick).

## 6. Important Decisions
1. Vite+React+JS, no TypeScript: lower overhead for Jay.
2. Hash router, no library: avoids GitHub Pages deep-link 404 problem.
3. localStorage first, wrapped: simplest; swappable.
4. JSON content split per lesson/module: small files, new batches never touch app code, less to regenerate on free tier.
5. GitHub Actions deploy: Jay does not need to run builds for deployment.
6. Leitner SRS instead of SM-2: simpler, adequate.

## 7. File Inventory
- PROJECT_MEMORY.md, DEVELOPMENT_PROGRESS.md, RESUME_PROMPT.md: checkpoint docs
- package.json (react 18, vite 5, plugin-react), vite.config.js (base './'), index.html, .gitignore
- src/main.jsx: entry. src/App.jsx: route switch + placeholders for unbuilt screens. src/router.js: hash router (useRoute, navigate)
- src/storage/store.js: localStorage key `deh.v1`, getState/update/useStore, courseProgress, istDate, istHour
- src/content/loader.js: loadCourseIndex, loadCourse, loadLesson, loadRelations, loadAllCourses, lessonList
- src/screens/Learn.jsx: module/lesson list with progress ticks. src/screens/Lesson.jsx: lesson reader
- store.js also exports setCurrent, setCompleted (logs to state.activity)
- src/logic/practice.js: lastAttempts, dueQuestions, buildQueue, overall, weakTopics. src/screens/Practice.jsx (menu), src/screens/Session.jsx (question runner). store.js also exports recordAttempt, toggleBookmark. loader.js also loadCourseQuestions
- src/logic/cards.js (Leitner scheduling, queue building), src/screens/Cards.jsx (menu), src/screens/CardSession.jsx (flip viewer), src/screens/Notes.jsx (notes + revision notes). store.js also exports recordCardReview, addNote, updateNote, deleteNote. loader.js also loadCourseCards
- src/logic/streak.js (markDay, computeStreak, weekView, nextMilestone), src/logic/recommend.js (recDay, computeReco, ensureReco), src/components/StreakCard.jsx, src/screens/Progress.jsx, src/screens/Settings.jsx. store.js also exports syncStreak, setSetting, setFreezeEnabled, exportBackup, exportNotes, mergeNotes, restoreBackup, resetAll
- public/courses/databricks-de-associate/flashcards/m01.json (11 cards, lessons m01.l01-l02), questions/m01.json (10 questions), lessons/dbx.m01.l01.json and dbx.m01.l02.json, course.json (full 34-lesson plan)
- scripts/validate-content.mjs (npm run validate), CONTENT_INVENTORY.md (objective-to-lesson map + batch plan + coverage)
- public/courses/relations.json; public/courses/databricks-de-associate/lessons/dbx.m01.l01.json (SAMPLE lesson)
- src/components/BottomNav.jsx: 5-tab nav (Home, Learn, Practice, Cards, Notes)
- src/screens/Home.jsx: dashboard (greeting, streak, course progress, continue, recommended lesson, due counts, quick study)
- src/styles.css: teal theme, light/dark via prefers-color-scheme
- public/courses/index.json, public/courses/databricks-de-associate/course.json: PROVISIONAL sample structure (3 sample lessons; IDs not final)

## 8. Known Issues
- Official Databricks exam guide not yet verified (needed before Phase 6).
- Claude cannot run/build/deploy; Phase 1 not yet verified by Jay (npm install / npm run dev).
- Sample course IDs are provisional.
- Streak is only checked on app open/resume (no background job; by design).
- Local data is per-device/per-browser; the only sync is manual JSON backup/restore.

## Phase 7 (PWA) delivered, not yet verified by Jay
- public/manifest.webmanifest, icons (icon-192, icon-512, icon-maskable-512, apple-touch-icon, favicon.svg), public/sw.js (hand-written service worker: shell network-first with offline fallback, /assets/ cache-first, /courses/ network-first with cache fallback; bump VERSION to reset caches), SW registered in src/main.jsx in production builds only, src/offline.js + Settings card "Make available offline" (fetches all ready lessons/questions/cards so the SW caches them), INSTALL_ON_PHONE.md. No new dependencies.
- Lesson learned: patch ZIPs were not all applied on Jay's PC once; when errors mention missing files, send a full snapshot ZIP (everything except node_modules).

## 9. Next Steps
1. Jay verifies Batches 8-9 and Phase 7 (PWA must be pushed; install on phone): Learn shows 34 playable lessons.
2. Then **Phase 8:** final testing checklist, setup/maintenance/new-course docs, final polish. All content batches (1-9) done. Per lesson: lessons/<id>.json, 3-5 questions appended to questions/m02.json, 3-6 flashcards in flashcards/m02.json, relations.json entries, `ready:true` in course.json, update CONTENT_INVENTORY.md, run `npm run validate`. Re-verify current Databricks docs for each feature before writing (ask WebSearch/WebFetch; if unreachable ask Jay for the material). Deliver only the changed/new files as a patch ZIP (course.json is a full replacement file: send complete file). Questions must be original (no exam dumps).
