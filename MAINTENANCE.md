# MAINTENANCE.md

## Backups
Settings > Export full backup. Do it weekly, and before any reset or big update. Store the file privately (phone storage or your own cloud drive). Do not put it in the GitHub repo.
Moving to a new phone: export on the old one, import on the new one.

## Updating content
1. Edit or add the JSON files
2. `npm run validate`
3. `git add .`, `git commit -m "..."`, `git push`
4. On the phone, open the app twice. The second open shows the update.

## Offline copy gets stale or broken
In `public/sw.js` change the `VERSION` value (for example v1 to v2), push, and open the app twice. Then tap "Make available offline" again.

## Exam guide changes
Databricks updates the exam guide from time to time. About two weeks before your exam, compare the official guide with CONTENT_INVENTORY.md. Lessons marked as written from general knowledge (Section 6, lesson 5) deserve a check against the docs.

## Common problems
- Missing-file error in `npm run dev`: you skipped a patch. Ask Claude for a full snapshot ZIP.
- `git push` rejected: run `git pull --rebase`, then push again.
- Actions run is red: open the run, read the first red step, and send it to Claude.
- Install button missing on the phone: the site must be https, the manifest must load, and the latest deploy must be green.

## If your folder and Claude's copy drift apart
Upload PROJECT_MEMORY.md and RESUME_PROMPT.md to a new chat and write "Continue from checkpoint".
