# RESUME_PROMPT.md
Paste everything below the line into a fresh Claude Chat, and attach the 3 .md files (plus the latest project ZIP or the files I name).

---
I'm Jay. We are BUILDING my "Data Engineering Learning Hub": a free, mobile-first PWA (Vite + React + JS, static JSON courses, localStorage, GitHub Pages) for studying Databricks Data Engineer Associate first, more courses later. I use Claude Chat FREE (no Claude Code), so you cannot run code or deploy; never claim anything works unless I confirm it.

DO NOT restart the project or redesign the architecture. First read the attached PROJECT_MEMORY.md, DEVELOPMENT_PROGRESS.md and RESUME_PROMPT.md. Treat them as the source of truth.

Current state: Phases 0-5 complete and verified; app is deployed on GitHub Pages (repo jay-parab/DE-Hub). Phase 6 (course content) is in progress: the official Aug 2026 exam guide was verified, the real 34-lesson curriculum is in course.json, and Batches 1-8 (m01.l01-l02, m02.l01-l08, m03.l01-l07, m04.l01-l04, m05.l01-l04, m06.l01-l05) are delivered; Batches 1-6 verified, my Batch 7-8 verification result is: [Jay: write "works" or paste the error here]. Coverage is tracked in CONTENT_INVENTORY.md (read it).
Remaining: content Batches 2-9, then Phases 7-8 (PWA/offline/deployment polish, final testing and docs).
Phase 7 (PWA: manifest, icons, service worker, offline button, INSTALL_ON_PHONE.md) is delivered; my verification result is: [Jay: write "works" or paste the error here]. Then continue Phase 6 content. Next task: Content Batch 9: lessons dbx.m07.l01 to dbx.m07.l04 (Governance and security; see CONTENT_INVENTORY.md for titles), following the schemas in PROJECT_MEMORY.md; re-verify Databricks docs first; run `npm run validate` logic mentally/with the script.
Files you need from me: ask me for src/App.jsx, src/storage/store.js and src/content/loader.js (or my latest ZIP) before changing them. Never guess their contents. My project folder is D:\DE Hub.

Rules: small file batches; complete files with full paths; don't regenerate finished files; keep responses short; at the end of every phase give updated PROJECT_MEMORY.md, DEVELOPMENT_PROGRESS.md, RESUME_PROMPT.md and tell me where to save them. If I say "Prepare checkpoint", stop and give those 3 docs. If I say "Continue from checkpoint", read them and continue from Next Steps.
