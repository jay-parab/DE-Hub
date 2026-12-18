import { useEffect, useState } from 'react';
import {
  loadCourseIndex,
  loadCourse,
  loadCourseQuestions,
  lessonList,
} from '../content/loader.js';
import { useStore } from '../storage/store.js';
import { dueQuestions, lastAttempts, overall, weakTopics } from '../logic/practice.js';
import { navigate } from '../router.js';

export default function Practice() {
  const state = useStore();
  const [data, setData] = useState(null); // { course, questions }
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const idx = await loadCourseIndex();
        const course = await loadCourse(idx.courses[0].id);
        const questions = await loadCourseQuestions(course);
        setData({ course, questions });
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  if (error)
    return (
      <div className="screen">
        <div className="card error">Could not load questions: {error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const { course, questions } = data;
  const lessons = lessonList(course);
  const titleOf = (id) => lessons.find((l) => l.id === id)?.title || id;
  const attempts = state.attempts || [];
  const last = lastAttempts(attempts, course.id);
  const stats = overall(attempts, course.id);
  const due = dueQuestions(questions, attempts, course.id).length;
  const wrong = questions.filter((q) => last[q.id] && !last[q.id].correct).length;
  const marked = questions.filter((q) => (state.bookmarks || []).includes('q:' + q.id)).length;
  const weak = weakTopics(attempts, course.id);
  const recent = attempts.filter((a) => a.courseId === course.id).slice(-5).reverse();

  const countIn = (m) => {
    const ids = new Set(m.lessons.map((l) => l.id));
    return questions.filter((q) => ids.has(q.lessonId)).length;
  };

  return (
    <div className="screen">
      <h1 className="greeting">Practice</h1>

      <div className="row">
        <div className="card stat">
          <div className="big">{stats.accuracy === null ? '–' : stats.accuracy + '%'}</div>
          <div className="muted">accuracy ({stats.total} answered)</div>
        </div>
        <div className="card stat">
          <div className="big">{due}</div>
          <div className="muted">due for revision</div>
        </div>
      </div>

      {questions.length === 0 && (
        <div className="card muted">No questions are available for this course yet.</div>
      )}

      <button className="btn primary" onClick={() => navigate('/practice/quick')}>
        ⚡ Quick practice (due + new)
      </button>
      <button className="btn accent" onClick={() => navigate('/practice/incorrect')}>
        Review incorrect ({wrong})
      </button>
      <button className="btn accent" onClick={() => navigate('/practice/bookmarked')}>
        Bookmarked ({marked})
      </button>
      <button className="btn accent" onClick={() => navigate('/practice/all')}>
        Practice all ({questions.length})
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
              onClick={() => navigate(`/practice/module/${course.id}/${m.id}`)}
            >
              <span className="mark">📂</span>
              <span>
                {m.title} <span className="muted">({n} questions)</span>
              </span>
            </button>
          );
        })}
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
          <h2>Recent attempts</h2>
          <div className="card">
            {recent.map((a, i) => (
              <div key={i} className="lesson-row" style={{ cursor: 'default' }}>
                <span className="mark">{a.correct ? '✅' : '❌'}</span>
                <span>
                  {titleOf(a.lessonId)} <span className="muted">· {a.day}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
