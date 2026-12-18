// Flashcard scheduling (Leitner boxes). No imports on purpose: callers pass "today" (IST, YYYY-MM-DD).
// Record per card: { box: 0-6, due: 'YYYY-MM-DD', history: [{ t, day, rating }] }
// Ratings: 'know' -> up one box, long interval | 'revise' -> down one box, back tomorrow | 'dont' -> box 0, due today.
export const INTERVALS = [1, 2, 4, 7, 15, 30, 60]; // days, indexed by box

export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function applyRating(rec, rating, today) {
  const r = rec || { box: 0, due: today, history: [] };
  let box = r.box;
  let due;
  if (rating === 'know') {
    box = Math.min(box + 1, 6);
    due = addDays(today, INTERVALS[box]);
  } else if (rating === 'revise') {
    box = Math.max(0, box - 1);
    due = addDays(today, 1);
  } else {
    box = 0;
    due = today;
  }
  const history = [...(r.history || []), { t: new Date().toISOString(), day: today, rating }].slice(-20);
  return { box, due, history };
}

export function cardCounts(cards, recs, today, newLimit = 10) {
  const r = recs || {};
  const due = cards.filter((c) => r[c.id] && r[c.id].due <= today).length;
  const fresh = cards.filter((c) => !r[c.id]).length;
  const mastered = cards.filter((c) => r[c.id] && r[c.id].box >= 4).length;
  return { due, fresh, mastered, total: cards.length, dueToday: due + Math.min(fresh, newLimit) };
}

// filter.kind: 'daily' (due + some new), 'bookmarked', 'lesson', 'module'
export function buildCardQueue(cards, recs, bookmarks, filter, today, limit = 20, newLimit = 10) {
  const r = recs || {};
  switch (filter.kind) {
    case 'lesson':
    case 'module': {
      const ids = new Set(filter.lessonIds || []);
      return cards.filter((c) => ids.has(c.lessonId));
    }
    case 'bookmarked':
      return cards.filter((c) => (bookmarks || []).includes('f:' + c.id)).slice(0, limit);
    default: {
      const due = cards
        .filter((c) => r[c.id] && r[c.id].due <= today)
        .sort((a, b) => (r[a.id].due < r[b.id].due ? -1 : 1));
      const fresh = cards.filter((c) => !r[c.id]).slice(0, newLimit);
      return [...due, ...fresh].slice(0, limit);
    }
  }
}
