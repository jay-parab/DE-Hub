import { istDate } from '../storage/store.js';

// attempts: [{ t, day, courseId, qid, lessonId, selected, correct }] in chronological order.

// Latest attempt per question id for one course.
export function lastAttempts(attempts, courseId) {
  const m = {};
  for (const a of attempts || []) if (a.courseId === courseId) m[a.qid] = a;
  return m;
}

// A question is "due" when its latest attempt was wrong and was made before today (IST).
export function dueQuestions(questions, attempts, courseId) {
  const last = lastAttempts(attempts, courseId);
  const today = istDate();
  return questions.filter((q) => {
    const a = last[q.id];
    return a && !a.correct && a.day < today;
  });
}

// Build the list of questions for one practice session.
// filter.kind: 'quick' (due + unseen), 'incorrect', 'bookmarked', 'all', 'lesson', 'module'
export function buildQueue(questions, attempts, bookmarks, courseId, filter, limit = 10) {
  const last = lastAttempts(attempts, courseId);
  const today = istDate();

  switch (filter.kind) {
    case 'lesson':
    case 'module': {
      const ids = new Set(filter.lessonIds || []);
      return questions.filter((q) => ids.has(q.lessonId));
    }
    case 'incorrect':
      return questions.filter((q) => last[q.id] && !last[q.id].correct).slice(0, limit);
    case 'bookmarked':
      return questions.filter((q) => (bookmarks || []).includes('q:' + q.id)).slice(0, limit);
    case 'all': {
      const unseen = questions.filter((q) => !last[q.id]);
      const seen = questions
        .filter((q) => last[q.id])
        .sort((a, b) => (last[a.id].t < last[b.id].t ? -1 : 1)); // oldest attempt first
      return [...unseen, ...seen].slice(0, limit);
    }
    default: {
      const due = questions.filter((q) => last[q.id] && !last[q.id].correct && last[q.id].day < today);
      const unseen = questions.filter((q) => !last[q.id]);
      return [...due, ...unseen].slice(0, limit);
    }
  }
}

// Overall totals for a course.
export function overall(attempts, courseId) {
  const mine = (attempts || []).filter((a) => a.courseId === courseId);
  const correct = mine.filter((a) => a.correct).length;
  return {
    total: mine.length,
    correct,
    accuracy: mine.length ? Math.round((correct / mine.length) * 100) : null,
  };
}

// Per-lesson accuracy; "weak" = accuracy below 70%, weakest first.
export function weakTopics(attempts, courseId) {
  const by = {};
  for (const a of attempts || []) {
    if (a.courseId !== courseId) continue;
    const t = (by[a.lessonId] = by[a.lessonId] || { lessonId: a.lessonId, total: 0, correct: 0 });
    t.total += 1;
    if (a.correct) t.correct += 1;
  }
  return Object.values(by)
    .map((t) => ({ ...t, accuracy: Math.round((t.correct / t.total) * 100) }))
    .filter((t) => t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy);
}
