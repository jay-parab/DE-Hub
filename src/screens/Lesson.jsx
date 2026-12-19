import { useEffect, useState } from 'react';
import {
  loadCourse,
  loadLesson,
  loadRelations,
  loadAllCourses,
  lessonList,
  loadCourseQuestions,
  loadCourseCards,
} from '../content/loader.js';
import {
  useStore,
  courseProgress,
  setCurrent,
  setCompleted,
  toggleBookmark,
  addNote,
} from '../storage/store.js';
import { navigate } from '../router.js';

function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export default function Lesson({ courseId, lessonId }) {
  const state = useStore();
  const [course, setCourse] = useState(null);
  const [lesson, setLesson] = useState(undefined); // undefined = loading, null = no content yet
  const [links, setLinks] = useState([]);
  const [error, setError] = useState(null);
  const [qCount, setQCount] = useState(0);
  const [cCount, setCCount] = useState(0);

  useEffect(() => {
    let live = true;
    window.scrollTo(0, 0);
    setCurrent(courseId, lessonId);

    loadCourse(courseId)
      .then((c) => {
        if (!live) return;
        setCourse(c);
        loadCourseCards(c)
          .then((cs) => live && setCCount(cs.filter((x) => x.lessonId === lessonId).length))
          .catch(() => {});
        loadCourseQuestions(c)
          .then((qs) => live && setQCount(qs.filter((q) => q.lessonId === lessonId).length))
          .catch(() => {});
      })
      .catch((e) => live && setError(e.message));
    loadLesson(courseId, lessonId)
      .then((l) => live && setLesson(l))
      .catch(() => live && setLesson(null));

    Promise.all([loadRelations(), loadAllCourses()])
      .then(([rels, courses]) => {
        const info = {};
        courses.forEach((c) =>
          lessonList(c).forEach((l) => {
            info[l.id] = { title: l.title, courseId: c.id };
          })
        );
        const out = [];
        rels.forEach((r) => {
          const other = r.from === lessonId ? r.to : r.to === lessonId ? r.from : null;
          if (other && info[other]) out.push({ id: other, note: r.note, ...info[other] });
        });
        if (live) setLinks(out);
      })
      .catch(() => {}); // relations are optional

    return () => {
      live = false;
    };
  }, [courseId, lessonId]);

  if (error)
    return (
      <div className="screen">
        <div className="card error">Could not load course: {error}</div>
      </div>
    );
  if (!course)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const lessons = lessonList(course);
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0)
    return (
      <div className="screen">
        <button className="back" onClick={() => navigate('/learn')}>
          ← All lessons
        </button>
        <div className="card">Lesson not found: {lessonId}</div>
      </div>
    );

  const meta = lessons[idx];
  const ready = lessons.filter((l) => l.ready !== false);
  const ridx = ready.findIndex((l) => l.id === lessonId);
  const prev = ridx > 0 ? ready[ridx - 1] : null;
  const next = ridx >= 0 ? ready[ridx + 1] : null;
  const done = !!courseProgress(state, courseId).completed[lessonId];
  const L = lesson || {};
  const go = (l) => navigate(`/lesson/${courseId}/${l.id}`);
  const lessonMarked = (state.bookmarks || []).includes('l:' + lessonId);
  const takeSaved = (state.notes || []).some((n) => n.ref === 'l:' + lessonId);
  const saveTakeaways = () =>
    addNote({
      ref: 'l:' + lessonId,
      courseId,
      lessonId,
      source: 'lesson',
      title: meta.title,
      text: (L.takeaways || []).map((t) => '• ' + t).join('\n'),
    });

  const text = (key, title) =>
    L[key] ? (
      <Card title={title}>
        <p>{L[key]}</p>
      </Card>
    ) : null;

  const list = (key, title) =>
    L[key] && L[key].length ? (
      <Card title={title}>
        <ul className="list">
          {L[key].map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </Card>
    ) : null;

  return (
    <div className="screen">
      <button className="back" onClick={() => navigate('/learn')}>
        ← All lessons
      </button>
      <div className="muted">{meta.moduleTitle}</div>
      <h1 className="greeting">{meta.title}</h1>

      {lesson === undefined && <div className="muted">Loading…</div>}
      {lesson === null && (
        <div className="card muted">
          This lesson's content has not been written yet. It will be added in Phase 6.
        </div>
      )}
      {L.domain && <span className="chip">{L.domain}</span>}

      {text('concept', 'What is it?')}
      {text('why', 'Why is it needed?')}
      {text('simple', 'Simple explanation')}
      {text('analogy', 'Real-world analogy')}

      {L.example && (
        <Card title="Practical example">
          <pre>
            <code>{L.example.code}</code>
          </pre>
          {L.example.explanation && <p>{L.example.explanation}</p>}
        </Card>
      )}

      {text('howItWorks', 'How it works')}

      {(L.connections || links.length > 0) && (
        <Card title="Connections">
          {L.connections && <p>{L.connections}</p>}
          {links.map((l) => {
            const isDone = !!state.courses[l.courseId]?.completed[l.id];
            return (
              <button
                key={l.id}
                className="lesson-row"
                onClick={() => navigate(`/lesson/${l.courseId}/${l.id}`)}
              >
                <span className="mark">{isDone ? '✅' : '○'}</span>
                <span>
                  {l.title}
                  {l.note && <span className="muted"> — {l.note}</span>}
                </span>
              </button>
            );
          })}
        </Card>
      )}

      {list('examNotes', 'Certification-relevant details')}
      {list('misconceptions', 'Common misconceptions')}

      {lesson && (
        <div className="card">
          {qCount > 0 ? (
            <button
              className="btn primary"
              style={{ marginTop: 0 }}
              onClick={() => navigate(`/practice/lesson/${courseId}/${lessonId}`)}
            >
              Practice this lesson ({qCount} questions)
            </button>
          ) : (
            <div className="muted">Practice questions for this lesson are not written yet.</div>
          )}
          {cCount > 0 && (
            <button
              className="btn accent"
              onClick={() => navigate(`/cards/lesson/${courseId}/${lessonId}`)}
            >
              Review this lesson's flashcards ({cCount})
            </button>
          )}
        </div>
      )}

      {list('takeaways', 'Key takeaways')}

      <div className="btn-row">
        <button className="btn accent small" onClick={() => toggleBookmark('l:' + lessonId)}>
          {lessonMarked ? '★ Bookmarked' : '☆ Bookmark'}
        </button>
        <button
          className="btn accent small"
          onClick={() => navigate(`/notes/new/${courseId}/${lessonId}`)}
        >
          📝 Add note
        </button>
      </div>
      {L.takeaways && L.takeaways.length > 0 && (
        <button className="btn accent small" disabled={takeSaved} onClick={saveTakeaways}>
          {takeSaved ? '📝 Takeaways saved to notes' : '📝 Save key takeaways to notes'}
        </button>
      )}

      <button className="btn primary" onClick={() => setCompleted(courseId, lessonId, !done)}>
        {done ? '✓ Completed (tap to undo)' : 'Mark lesson complete'}
      </button>
      <div className="row">
        {prev && (
          <button className="btn accent" onClick={() => go(prev)}>
            ← Previous
          </button>
        )}
        {next && (
          <button className="btn accent" onClick={() => go(next)}>
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
