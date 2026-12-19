import { useEffect, useState } from 'react';
import {
  loadCourseIndex,
  loadCourse,
  loadCourseQuestions,
  loadCourseCards,
  lessonList,
} from '../content/loader.js';
import { useStore, courseProgress, istDate } from '../storage/store.js';
import { overall, weakTopics, dueQuestions } from '../logic/practice.js';
import { cardCounts } from '../logic/cards.js';
import { computeStreak, MILESTONES } from '../logic/streak.js';
import StreakCard from '../components/StreakCard.jsx';
import { navigate } from '../router.js';

export default function Progress() {
  const state = useStore();
  const [data, setData] = useState(null); // { course, questions, cards }
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const idx = await loadCourseIndex();
        const course = await loadCourse(idx.courses[0].id);
        const [questions, cards] = await Promise.all([
          loadCourseQuestions(course),
          loadCourseCards(course),
        ]);
        setData({ course, questions, cards });
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  if (error)
    return (
      <div className="screen">
        <div className="card error">Could not load progress: {error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const { course, questions, cards } = data;
  const lessons = lessonList(course).filter((l) => l.ready !== false); // written lessons only
  const titleOf = (id) => lessons.find((l) => l.id === id)?.title || id;
  const prog = courseProgress(state, course.id);
  const done = lessons.filter((l) => prog.completed[l.id]).length;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const current = lessons.find((l) => l.id === prog.current && !prog.completed[l.id]);
  const stats = overall(state.attempts, course.id);
  const weak = weakTopics(state.attempts, course.id);
  const dueQ = dueQuestions(questions, state.attempts, course.id).length;
  const recs = state.cards?.[course.id] || {};
  const cc = cardCounts(cards, recs, istDate());
  const started = Object.keys(recs).length;
  const info = computeStreak(state.streak, istDate());
  const recent = (state.activity || []).filter((a) => a.courseId === course.id).slice(-8).reverse();

  const label = (a) =>
    a.type === 'lesson'
      ? `📘 Completed: ${titleOf(a.id)}`
      : a.type === 'flashcard'
      ? '🃏 Reviewed a flashcard'
      : '✍️ Answered a question';

  return (
    <div className="screen">
      <h1 className="greeting">Progress</h1>

      <StreakCard streak={state.streak} />
      <div className="card">
        <div className="muted">Milestones</div>
        <div style={{ marginTop: 6 }}>
          {MILESTONES.map((m) => (
            <span key={m} className="chip" style={{ opacity: info.longest >= m ? 1 : 0.35, marginRight: 6 }}>
              {info.longest >= m ? '🏅' : '🔒'} {m}d
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="muted">{course.title}</div>
        <div className="big">{pct}%</div>
        <div className="progress">
          <div className="progress-bar" style={{ width: pct + '%' }} />
        </div>
        <div className="muted">
          {done}/{lessons.length} lessons complete
          {current ? ` · current: ${current.title}` : ''}
        </div>
        {course.modules.map((m) => {
          const ml = m.lessons.filter((l) => l.ready !== false);
          if (!ml.length) return null;
          const d = ml.filter((l) => prog.completed[l.id]).length;
          return (
            <div key={m.id} style={{ marginTop: 10 }}>
              <div className="muted">
                {m.title} ({d}/{ml.length})
              </div>
              <div className="progress">
                <div
                  className="progress-bar"
                  style={{ width: (d / ml.length) * 100 + '%' }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="row">
        <div className="card stat">
          <div className="big">{stats.accuracy === null ? '–' : stats.accuracy + '%'}</div>
          <div className="muted">quiz accuracy ({stats.total})</div>
        </div>
        <div className="card stat">
          <div className="big">{dueQ}</div>
          <div className="muted">questions due</div>
        </div>
      </div>
      <div className="row">
        <div className="card stat">
          <div className="big">{started}</div>
          <div className="muted">cards started</div>
        </div>
        <div className="card stat">
          <div className="big">{cc.mastered}</div>
          <div className="muted">well known</div>
        </div>
      </div>

      {weak.length > 0 && (
        <>
          <h2>Weak topics</h2>
          <div className="card">
            {weak.map((w) => (
              <button
                key={w.lessonId}
                className="lesson-row"
                onClick={() => navigate(`/practice/lesson/${course.id}/${w.lessonId}`)}
              >
                <span className="mark">⚠️</span>
                <span>
                  {titleOf(w.lessonId)} <span className="muted">({w.accuracy}%)</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {recent.length > 0 && (
        <>
          <h2>Recent activity</h2>
          <div className="card">
            {recent.map((a, i) => (
              <div key={i} className="lesson-row" style={{ cursor: 'default' }}>
                <span>
                  {label(a)} <span className="muted">· {a.day}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <button className="btn accent" onClick={() => navigate('/settings')}>
        ⚙️ Settings, backup and restore
      </button>
    </div>
  );
}
