import { useEffect, useState } from 'react';
import {
  loadCourseIndex,
  loadCourse,
  loadCourseQuestions,
  lessonList,
} from '../content/loader.js';
import { useStore, getState, recordAttempt, toggleBookmark, addNote } from '../storage/store.js';
import { buildQueue } from '../logic/practice.js';
import { navigate } from '../router.js';

const TITLES = {
  quick: 'Quick practice',
  incorrect: 'Review incorrect',
  bookmarked: 'Bookmarked questions',
  all: 'Practice all',
  lesson: 'Lesson practice',
  module: 'Module practice',
};
const TYPE_LABEL = { mcq: 'Multiple choice', scenario: 'Scenario', sql: 'SQL', pyspark: 'PySpark' };

export default function Session({ filter }) {
  const state = useStore();
  const [data, setData] = useState(null); // { course, queue }
  const [error, setError] = useState(null);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const idx = await loadCourseIndex();
        const courseId = filter.courseId || idx.courses[0].id;
        const course = await loadCourse(courseId);
        const questions = await loadCourseQuestions(course);
        const s = getState();
        const f = { ...filter };
        if (filter.kind === 'lesson') f.lessonIds = [filter.lessonId];
        if (filter.kind === 'module')
          f.lessonIds =
            course.modules.find((m) => m.id === filter.moduleId)?.lessons.map((l) => l.id) || [];
        const queue = buildQueue(questions, s.attempts, s.bookmarks, course.id, f);
        if (live) setData({ course, queue });
      } catch (e) {
        if (live) setError(e.message);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const back = (
    <button className="back" onClick={() => navigate('/practice')}>
      ← Practice
    </button>
  );

  if (error)
    return (
      <div className="screen">
        {back}
        <div className="card error">Could not load questions: {error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const { course, queue } = data;
  const title = TITLES[filter.kind] || 'Practice';

  if (queue.length === 0)
    return (
      <div className="screen">
        {back}
        <h1 className="greeting">{title}</h1>
        <div className="card">
          <p>No questions to show here right now.</p>
          {filter.kind === 'quick' && (
            <button className="btn primary" onClick={() => navigate('/practice/all')}>
              Practice all questions
            </button>
          )}
        </div>
      </div>
    );

  if (i >= queue.length)
    return (
      <div className="screen">
        {back}
        <h1 className="greeting">Session complete</h1>
        <div className="card">
          <div className="big">
            {score}/{queue.length}
          </div>
          <div className="muted">correct this session</div>
          <button className="btn primary" onClick={() => navigate('/practice')}>
            Back to Practice
          </button>
          <button className="btn accent" onClick={() => navigate('/')}>
            Home
          </button>
        </div>
      </div>
    );

  const q = queue[i];
  const lesson = lessonList(course).find((l) => l.id === q.lessonId);
  const marked = (state.bookmarks || []).includes('q:' + q.id);
  const correct = checked && sel === q.answer;
  const saved = (state.notes || []).some((n) => n.ref === 'q:' + q.id);
  const saveNote = () =>
    addNote({
      ref: 'q:' + q.id,
      courseId: course.id,
      lessonId: q.lessonId,
      source: 'quiz',
      title: q.concept,
      text:
        q.prompt +
        (q.code ? '\n\n' + q.code : '') +
        '\n\nAnswer: ' +
        (q.options.find((o) => o.id === q.answer)?.text || '') +
        '\n\n' +
        (q.explanation || ''),
    });

  const check = () => {
    const ok = recordAttempt(course.id, q, sel);
    if (ok) setScore((s) => s + 1);
    setChecked(true);
  };
  const next = () => {
    setI(i + 1);
    setSel(null);
    setChecked(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="screen">
      {back}
      <div className="muted">
        {title} · Question {i + 1} of {queue.length}
      </div>
      <div className="progress">
        <div className="progress-bar" style={{ width: (i / queue.length) * 100 + '%' }} />
      </div>

      <div className="card">
        <span className="chip">{TYPE_LABEL[q.type] || 'Question'}</span>
        <p style={{ marginTop: 0 }}>{q.prompt}</p>
        {q.code && (
          <pre>
            <code>{q.code}</code>
          </pre>
        )}

        {q.options.map((o) => {
          let cls = 'opt';
          if (checked) {
            if (o.id === q.answer) cls += ' correct';
            else if (o.id === sel) cls += ' wrong';
          } else if (o.id === sel) cls += ' selected';
          return (
            <button key={o.id} className={cls} disabled={checked} onClick={() => setSel(o.id)}>
              {o.text}
              {checked && o.why && <span className="why">{o.why}</span>}
            </button>
          );
        })}

        {!checked && (
          <button className="btn primary" disabled={!sel} onClick={check}>
            Check answer
          </button>
        )}
      </div>

      {checked && (
        <div className="card">
          <div className={'banner ' + (correct ? 'ok' : 'bad')}>
            {correct ? '✅ Correct!' : '❌ Not quite'}
          </div>
          {q.explanation && <p>{q.explanation}</p>}
          {q.concept && (
            <div className="muted">
              Concept tested: <b>{q.concept}</b>
            </div>
          )}
          {!correct && lesson && (
            <button
              className="lesson-row"
              onClick={() => navigate(`/lesson/${course.id}/${lesson.id}`)}
            >
              <span className="mark">📘</span>
              <span>Revise: {lesson.title}</span>
            </button>
          )}
          <button className="btn accent" onClick={() => toggleBookmark('q:' + q.id)}>
            {marked ? '★ Bookmarked' : '☆ Bookmark question'}
          </button>
          <button className="btn accent" disabled={saved} onClick={saveNote}>
            {saved ? '📝 Saved to notes' : '📝 Save explanation to notes'}
          </button>
          <button className="btn primary" onClick={next}>
            {i + 1 < queue.length ? 'Next question →' : 'Finish'}
          </button>
        </div>
      )}
    </div>
  );
}
