import { useEffect, useState } from 'react';
import { loadCourseIndex, loadCourse, loadCourseCards } from '../content/loader.js';
import { useStore, istDate } from '../storage/store.js';
import { cardCounts } from '../logic/cards.js';
import { navigate } from '../router.js';

export default function Cards() {
  const state = useStore();
  const [data, setData] = useState(null); // { course, cards }
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const idx = await loadCourseIndex();
        const course = await loadCourse(idx.courses[0].id);
        const cards = await loadCourseCards(course);
        setData({ course, cards });
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  if (error)
    return (
      <div className="screen">
        <div className="card error">Could not load flashcards: {error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const { course, cards } = data;
  const c = cardCounts(cards, state.cards?.[course.id], istDate());
  const marked = cards.filter((x) => (state.bookmarks || []).includes('f:' + x.id)).length;
  const countIn = (m) => {
    const ids = new Set(m.lessons.map((l) => l.id));
    return cards.filter((x) => ids.has(x.lessonId)).length;
  };

  return (
    <div className="screen">
      <h1 className="greeting">Flashcards</h1>

      <div className="row">
        <div className="card stat">
          <div className="big">{c.due}</div>
          <div className="muted">due for revision</div>
        </div>
        <div className="card stat">
          <div className="big">{c.fresh}</div>
          <div className="muted">new</div>
        </div>
        <div className="card stat">
          <div className="big">{c.mastered}</div>
          <div className="muted">well known</div>
        </div>
      </div>

      {cards.length === 0 && (
        <div className="card muted">No flashcards are available for this course yet.</div>
      )}

      <button className="btn primary" onClick={() => navigate('/cards/daily')}>
        ⚡ Daily revision ({c.dueToday})
      </button>
      <button className="btn accent" onClick={() => navigate('/cards/bookmarked')}>
        Bookmarked ({marked})
      </button>

      <h2 style={{ marginTop: 20 }}>By module</h2>
      <div className="card">
        {course.modules.map((m) => {
          const n = countIn(m);
          return (
            <button
              key={m.id}
              className="lesson-row"
              disabled={n === 0}
              style={n === 0 ? { opacity: 0.5 } : null}
              onClick={() => navigate(`/cards/module/${course.id}/${m.id}`)}
            >
              <span className="mark">📂</span>
              <span>
                {m.title} <span className="muted">({n} cards)</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
