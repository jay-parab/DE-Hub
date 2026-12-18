# DEVELOPMENT_PROGRESS.md
Status legend: Delivered = code generated and given to Jay. Tested = Jay ran it and confirmed. Claude cannot test.

## Phase 0: Setup and memory
- [x] Architecture selected (Delivered; n/a to test)
- [x] Folder structure defined (Delivered)
- [x] PROJECT_MEMORY.md / DEVELOPMENT_PROGRESS.md / RESUME_PROMPT.md (Delivered)
- [x] Jay created folder D:\DE Hub (Node/Git install status unconfirmed)

## Phase 1: Foundation (all Delivered 2026-12-18; NOT yet tested by Jay)
- [x] Project config (package.json, vite.config.js, index.html, .gitignore)
- [x] App shell + hash router + bottom navigation
- [x] Storage wrapper (localStorage, versioned)
- [x] Course data structure + loader + sample course (provisional)
- [x] Home dashboard (streak/due counts are placeholders until Phases 3-5)
- [x] Jay verification: works locally (2026-12-18)
- [x] Deployed to GitHub Pages, opened on phone (Jay confirmed)

## Phase 2: Learning engine (Delivered 2026-12-18; NOT yet tested by Jay)
- [x] Module list / lesson navigation / jump to any lesson (Learn screen)
- [x] Lesson reader (sample lesson dbx.m01.l01 only)
- [x] Lesson progress + Continue Learning
- [x] Related concept links (relations.json)
- [x] Jay verification: works (2026-12-18)

## Phase 3: Practice engine (Delivered 2026-12-18; NOT yet tested by Jay)
- [x] Question renderer (MCQ, scenario, SQL, PySpark types; code block support)
- [x] Answer evaluation + explanations (per-option why, concept, revise-lesson link)
- [x] Attempt history + weak topics + due logic
- [x] Incorrect / bookmarked / module / lesson filters
- [ ] Jay verification: Practice tab shows 4 questions; Quick practice runs 4 questions; answer one wrong, see explanations + Revise link; finish; Practice shows accuracy, weak topic, recent attempts; Review incorrect and Bookmarked work; lesson 1 page has Practice this lesson button; Home Questions due shows 0 today (wrong answers become due tomorrow IST)
- (Multi-select questions not supported yet.)

## Phase 4: Flashcards and notes (Delivered 2026-12-18; NOT yet tested by Jay)
- [x] Flashcard viewer + Know/Need Revision/Don't Know
- [x] Leitner scheduling + daily queue + module/lesson filters
- [x] Bookmarks (questions, cards, lessons)
- [x] Personal notes (add/edit/delete/search, grouped by lesson) + built-in revision notes (from lesson takeaways/examNotes)
- [x] Save-to-notes from lesson takeaways, quiz explanations, flashcards
- [ ] Jay verification: Cards tab shows 5 new cards; Daily revision runs; flip a card, rate it (Don't Know repeats it at the end); Home Flashcards due updates; Notes: add, edit, search, delete a note; lesson 1: Bookmark, Add note, Save takeaways; quiz Save explanation; Notes shows bookmarked lesson and saved items; Revision notes tab lists lesson 1 takeaways
- (Known limit: no per-course filter in Notes yet since only one course exists.)

## Phase 5: Daily features
- [ ] Streak (current/longest/7-day view/milestones/freeze, IST)
- [ ] Daily recommendations (10 AM IST boundary)
- [ ] Progress dashboard
- [ ] Backup / restore JSON

## Phase 6: Course content (Databricks)
- [ ] Verify current official exam guide
- [ ] Curriculum outline + content inventory
- [ ] Lesson batches (record coverage % here)

## Phase 7: PWA and deployment
- [ ] Manifest + icons + service worker
- [ ] GitHub Actions deploy to Pages
- [ ] Android install instructions

## Phase 8: Final testing and docs
- [ ] Testing checklist
- [ ] Setup, maintenance, new-course import docs

## Development history
- 2026-11-24: Phase 0 delivered.
- 2026-12-18: Phase 1 delivered as ZIP (code generated, JSON validated by Claude; build not run). Jay verified locally, deployed to GitHub Pages.
- 2026-12-18: Phase 2 delivered as patch ZIP; Jay verified.
- 2026-12-18: Phase 3 delivered as patch ZIP; Jay verified.
- 2026-12-18: Phase 4 delivered as patch ZIP.
