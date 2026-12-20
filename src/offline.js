// "Make available offline": fetches every ready lesson, question file and flashcard file once.
// The service worker (public/sw.js) stores each response, so the app works without a network.
import { loadCourseIndex, loadCourse, lessonList } from './content/loader.js';

const base = import.meta.env.BASE_URL;

export const offlineSupported = () => 'serviceWorker' in navigator && 'caches' in window;

export async function offlineUrls() {
  const idx = await loadCourseIndex();
  const urls = ['courses/index.json', 'courses/relations.json'];
  for (const c of idx.courses) {
    const course = await loadCourse(c.id);
    urls.push(`courses/${c.id}/course.json`);
    for (const m of course.modules) {
      urls.push(`courses/${c.id}/questions/${m.id}.json`);
      urls.push(`courses/${c.id}/flashcards/${m.id}.json`);
    }
    for (const l of lessonList(course)) {
      if (l.ready !== false) urls.push(`courses/${c.id}/lessons/${l.id}.json`);
    }
  }
  return urls;
}

// Returns { ok, failed, total }. onProgress(done, total) is called after each file.
export async function downloadForOffline(onProgress) {
  const urls = await offlineUrls();
  let done = 0;
  let ok = 0;
  let failed = 0;
  const queue = [...urls];
  const worker = async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        const res = await fetch(base + u, { cache: 'no-cache' });
        if (res.ok) ok += 1;
        else if (!/(questions|flashcards)\//.test(u)) failed += 1; // some modules have no such file yet
      } catch (e) {
        failed += 1;
      }
      done += 1;
      if (onProgress) onProgress(done, urls.length);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { ok, failed, total: urls.length };
}
