import { useSyncExternalStore } from 'react';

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
