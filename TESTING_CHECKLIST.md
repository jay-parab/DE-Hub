# TESTING_CHECKLIST.md

Tick each line. Anything that fails: note the screen and what you saw, then tell Claude.

## A. On PC (`npm run dev`)
- [ ] `npm run validate` prints "Content check passed" (34 lessons, 170 questions, 168 flashcards)
- [ ] Home loads, no red errors in the browser console (F12)
- [ ] Learn: all 7 modules show, no "coming soon" lessons
- [ ] Open one lesson from each module; sections render, code blocks readable
- [ ] Previous / Next lesson buttons work and mark progress
- [ ] Practice: start a session, answer right and wrong, read the explanation for each option
- [ ] Flashcards: Know / Need Revision / Don't Know all work; the card moves between boxes
- [ ] Notes: add a note on a lesson, reload the page, note is still there
- [ ] Progress: percentages move after finishing a lesson
- [ ] Streak: answering one question counts today; opening the app alone does not
- [ ] Settings: export backup, then import it back (use a test copy first)
- [ ] Dark / light mode both readable

## B. On the live site (after push, green Actions tick)
- [ ] https://jay-parab.github.io/DE-Hub/ loads on phone
- [ ] https://jay-parab.github.io/DE-Hub/manifest.webmanifest shows text, not 404
- [ ] Chrome menu offers "Install app"
- [ ] Installed app opens full screen with the teal icon

## C. Offline (phone)
- [ ] Open the installed app once with internet
- [ ] Settings > Make available offline, wait for "done"
- [ ] Turn on airplane mode, close the app fully, reopen from the icon
- [ ] Home, a lesson, a practice session and flashcards all work
- [ ] Turn airplane mode off. Study a bit; nothing breaks

## D. Safety
- [ ] Export a backup on phone and keep it somewhere private (not GitHub)
- [ ] After a future update, open the app twice (the first load fetches the new version)
