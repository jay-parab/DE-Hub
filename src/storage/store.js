import { useSyncExternalStore } from 'react';
import { applyRating } from '../logic/cards.js';

// Single versioned localStorage key. All progress lives in one object so
// backup/restore (later phase) is just exporting/importing this JSON.
const KEY = 'deh.v1';

function fresh() {
  return {
    v: 1,
    streak: { current: 0, longest: 0, lastDay: null, days: [], freezes: 0 },
    courses: {}, // { [courseId]: { completed: {lessonId: isoTime}, current: lessonId|null } }
    notes: [],
    bookmarks: [],
    activity: [], // recent learning activity (capped), also used for streaks in Phase 5
    attempts: [], // question attempts: { t, day, courseId, qid, lessonId, selected, correct }
    cards: {}, // flashcard schedule: { [courseId]: { [cardId]: { box, due, history } } }
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch (e) {
    /* storage unavailable or corrupt: start fresh */
  }
  return fresh();
}

let state = load();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    /* ignore quota/private-mode errors */
  }
}

export const getState = () => state;

export function update(fn) {
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const useStore = () => useSyncExternalStore(subscribe, getState);

export const courseProgress = (s, courseId) =>
  s.courses[courseId] || { completed: {}, current: null };

// ---- Lesson progress actions ----
export function setCurrent(courseId, lessonId) {
  update((s) => {
    const p = courseProgress(s, courseId);
    if (p.current === lessonId) return s;
    return { ...s, courses: { ...s.courses, [courseId]: { ...p, current: lessonId } } };
  });
}

export function setCompleted(courseId, lessonId, done) {
  update((s) => {
    const p = courseProgress(s, courseId);
    const completed = { ...p.completed };
    let activity = s.activity || [];
    if (done) {
      if (completed[lessonId]) return s;
      const t = new Date().toISOString();
      completed[lessonId] = t;
      activity = [
        ...activity,
        { t, day: istDate(), type: 'lesson', courseId, id: lessonId },
      ].slice(-300);
    } else {
      delete completed[lessonId];
    }
    return {
      ...s,
      activity,
      courses: { ...s.courses, [courseId]: { ...p, completed } },
    };
  });
}

// ---- Practice actions ----
// Records one answer; returns true if it was correct.
export function recordAttempt(courseId, q, selected) {
  const correct = selected === q.answer;
  update((s) => {
    const t = new Date().toISOString();
    const day = istDate();
    const attempts = [
      ...(s.attempts || []),
      { t, day, courseId, qid: q.id, lessonId: q.lessonId, selected, correct },
    ].slice(-5000);
    const activity = [...(s.activity || []), { t, day, type: 'question', courseId, id: q.id }].slice(-300);
    return { ...s, attempts, activity };
  });
  return correct;
}

// Bookmark keys: 'q:<questionId>', 'f:<flashcardId>', 'l:<lessonId>'
export function toggleBookmark(key) {
  update((s) => {
    const b = s.bookmarks || [];
    return { ...s, bookmarks: b.includes(key) ? b.filter((x) => x !== key) : [...b, key] };
  });
}

// ---- Flashcard actions ----
export function recordCardReview(courseId, card, rating) {
  update((s) => {
    const t = new Date().toISOString();
    const day = istDate();
    const forCourse = { ...((s.cards || {})[courseId] || {}) };
    forCourse[card.id] = applyRating(forCourse[card.id], rating, day);
    const activity = [...(s.activity || []), { t, day, type: 'flashcard', courseId, id: card.id }].slice(-300);
    return { ...s, activity, cards: { ...(s.cards || {}), [courseId]: forCourse } };
  });
}

// ---- Notes actions ----
// note: { courseId, lessonId?, title?, text, source, ref? }. A note with an existing `ref` is not added twice.
const uid = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function addNote(note) {
  let added = false;
  update((s) => {
    if (note.ref && (s.notes || []).some((n) => n.ref === note.ref)) return s;
    const t = new Date().toISOString();
    added = true;
    return {
      ...s,
      notes: [{ id: uid(), createdAt: t, updatedAt: t, source: 'personal', ...note }, ...(s.notes || [])],
    };
  });
  return added;
}

export function updateNote(id, patch) {
  update((s) => ({
    ...s,
    notes: (s.notes || []).map((n) =>
      n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
    ),
  }));
}

export function deleteNote(id) {
  update((s) => ({ ...s, notes: (s.notes || []).filter((n) => n.id !== id) }));
}

// ---- IST helpers (all date logic uses Asia/Kolkata) ----
export const istDate = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d); // YYYY-MM-DD

export const istHour = (d = new Date()) =>
  Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      hour12: false,
    }).format(d)
  ) % 24;
