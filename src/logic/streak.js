import { addDays } from './cards.js';

// Streak data lives in state.streak:
//   days: ['YYYY-MM-DD', ...]  IST days with a meaningful activity (sorted, unique)
//   frozenDays: days bridged by a streak freeze
//   freezes: freezes available (max 2), grants: milestone keys already rewarded
//   freezeEnabled: false turns the freeze feature off
export const MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365];

export function markDay(streak, day) {
  const st = streak || {};
  const days = st.days || [];
  if (days.includes(day)) return st; // one increment per day
  return { ...st, days: [...days, day].sort() };
}

// Current and longest streak. A streak stays alive through today if yesterday was covered.
export function computeStreak(st, today) {
  const active = new Set((st && st.days) || []);
  const all = [...new Set([...active, ...((st && st.frozenDays) || [])])].sort();
  const runs = [];
  for (const d of all) {
    const run = runs[runs.length - 1];
    if (run && addDays(run.end, 1) === d) {
      run.end = d;
      if (active.has(d)) run.count += 1;
    } else {
      runs.push({ start: d, end: d, count: active.has(d) ? 1 : 0 });
    }
  }
  const longest = runs.reduce((m, r) => Math.max(m, r.count), 0);
  const last = runs[runs.length - 1];
  const alive = last && (last.end === today || last.end === addDays(today, -1));
  return {
    current: alive ? last.count : 0,
    longest,
    startDay: alive ? last.start : null,
    activeToday: active.has(today),
  };
}

// Last 7 days ending today, for the weekly strip.
export function weekView(st, today) {
  const active = new Set((st && st.days) || []);
  const frozen = new Set((st && st.frozenDays) || []);
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const day = addDays(today, -i);
    const [y, m, d] = day.split('-').map(Number);
    out.push({
      day,
      label: 'SMTWTFS'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()],
      state: active.has(day) ? 'active' : frozen.has(day) ? 'frozen' : 'none',
      isToday: i === 0,
    });
  }
  return out;
}

export const nextMilestone = (n) => MILESTONES.find((m) => m > n) || null;
