import { useSyncExternalStore } from 'react';
import { applyRating, addDays } from '../logic/cards.js';
import { markDay, computeStreak } from '../logic/streak.js';

// Single versioned localStorage key. All progress lives in one object so
// backup/restore (later phase) is just exporting/importing this JSON.
const KEY = 'deh.v1';

function fresh() {
  return {
    v: 1,
    streak: { days: [], frozenDays: [], freezes: 0, grants: [], freezeEnabled: true },
    settings: { theme: 'auto' },
    reco: null, // stored daily recommendation (refreshed after 10:00 IST)
    courses: {}, // { [courseId]: { completed: {lessonId: isoTime}, current: lessonId|null } }
    notes: [],
    bookmarks: [],
    activity: [], // recent learning activity (capped), also used for streaks in Phase 5
    attempts: [], // question attempts: { t, day, courseId, qid, lessonId, selected, correct }
    cards: {}, // flashcard schedule: { [courseId]: { [cardId]: { box, due, history } } }
  };
}

// Fills in missing fields and seeds streak days from earlier activity.
function normalize(raw) {
  const s = { ...fresh(), ...raw };
  s.streak = { ...fresh().streak, ...(raw.streak || {}) };
  s.settings = { ...fresh().settings, ...(raw.settings || {}) };
  const days = new Set(s.streak.days || []);
  [...(s.activity || []), ...(s.attempts || [])].forEach((a) => a.day && days.add(a.day));
  s.streak.days = [...days].sort();
  return s;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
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
  const before = state.activity && state.activity[state.activity.length - 1];
  state = fn(state);
  // Any new activity entry marks that IST day as a study day (once per day).
  const after = state.activity && state.activity[state.activity.length - 1];
  if (after && after !== before && after.day) {
    state = { ...state, streak: markDay(state.streak, after.day) };
  }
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

// ---- Streak sync: apply freezes to missed days, grant freezes for 7-day streaks ----
export function syncStreak() {
  update((s) => {
    const st = s.streak || {};
    const days = st.days || [];
    if (!days.length) return s;
    const today = istDate();
    let frozenDays = st.frozenDays || [];
    let freezes = st.freezes || 0;
    let grants = st.grants || [];
    let changed = false;

    const lastActive = days[days.length - 1];
    const covered = new Set([...days, ...frozenDays]);
    const missing = [];
    for (let d = addDays(lastActive, 1); d <= addDays(today, -1); d = addDays(d, 1)) {
      if (!covered.has(d)) missing.push(d);
    }
    if (
      st.freezeEnabled !== false &&
      missing.length &&
      missing.length <= freezes &&
      computeStreak({ days, frozenDays }, lastActive).current >= 2
    ) {
      frozenDays = [...frozenDays, ...missing].sort();
      freezes -= missing.length;
      changed = true;
    }

    const { current, startDay } = computeStreak({ days, frozenDays }, today);
    for (let m = 7; m <= current; m += 7) {
      const key = startDay + ':' + m;
      if (!grants.includes(key)) {
        grants = [...grants, key];
        freezes = Math.min(2, freezes + 1);
        changed = true;
      }
    }
    if (!changed) return s;
    return { ...s, streak: { ...st, frozenDays, freezes, grants } };
  });
}

// ---- Settings ----
export function setSetting(key, value) {
  update((s) => ({ ...s, settings: { ...(s.settings || {}), [key]: value } }));
}

export function setFreezeEnabled(v) {
  update((s) => ({ ...s, streak: { ...s.streak, freezeEnabled: v } }));
}

// ---- Backup / restore ----
export function exportBackup() {
  setSetting('lastBackup', new Date().toISOString());
  return JSON.stringify(
    { kind: 'deh-backup', app: 'de-hub', exportedAt: new Date().toISOString(), data: state },
    null,
    2
  );
}

export function exportNotes() {
  return JSON.stringify(
    { kind: 'deh-notes', app: 'de-hub', exportedAt: new Date().toISOString(), notes: state.notes || [] },
    null,
    2
  );
}

// Adds notes that are not already present (matched by id); returns how many were added.
export function mergeNotes(list) {
  let added = 0;
  update((s) => {
    const have = new Set((s.notes || []).map((n) => n.id));
    const incoming = (list || []).filter((n) => n && n.id && n.text !== undefined && !have.has(n.id));
    added = incoming.length;
    return { ...s, notes: [...(s.notes || []), ...incoming] };
  });
  return added;
}

function keepSafetyCopy() {
  try {
    localStorage.setItem(KEY + '.prev', JSON.stringify(state));
  } catch (e) {
    /* ignore */
  }
}

// Returns { ok, message }. Full backups replace current data (a safety copy is kept on the device).
export function restoreBackup(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return { ok: false, message: 'That file is not valid JSON.' };
  }
  if (obj && obj.kind === 'deh-notes') {
    const n = mergeNotes(obj.notes);
    return { ok: true, message: `Imported ${n} new note${n === 1 ? '' : 's'}.` };
  }
  if (!obj || obj.kind !== 'deh-backup' || !obj.data || obj.data.v !== 1) {
    return { ok: false, message: 'This is not a Learning Hub backup file.' };
  }
  keepSafetyCopy();
  state = normalize(obj.data);
  persist();
  listeners.forEach((l) => l());
  return { ok: true, message: 'Backup restored.' };
}

export function resetAll() {
  keepSafetyCopy();
  state = fresh();
  persist();
  listeners.forEach((l) => l());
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
