import { istDate, istHour, update } from '../storage/store.js';
import { addDays } from './cards.js';
import { weakTopics } from './practice.js';

// The recommendation "day" rolls over at 10:00 IST: before 10 AM we are still on yesterday's.
export function recDay(now = new Date()) {
  const d = istDate(now);
  return istHour(now) >= 10 ? d : addDays(d, -1);
}

// Picks today's recommended lesson (current/next incomplete) and up to 3 weak lessons.
export function computeReco({ course, lessons, progress, attempts }) {
  const cur = lessons.find((l) => l.id === progress.current && !progress.completed[l.id]);
  const next = cur || lessons.find((l) => !progress.completed[l.id]);
  const weak = weakTopics(attempts, course.id)
    .slice(0, 3)
    .map((w) => w.lessonId);
  return { day: recDay(), courseId: course.id, lessonId: next ? next.id : null, weak };
}

// Refreshes the stored recommendation only when the 10 AM boundary has passed (or course changed).
export function ensureReco(state, input) {
  const r = state.reco;
  if (r && r.day === recDay() && r.courseId === input.course.id) return;
  update((s) => ({ ...s, reco: computeReco(input) }));
}
