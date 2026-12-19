import { useEffect, useState } from 'react';
import { loadCourseIndex, loadCourse, lessonList } from '../content/loader.js';
import { useStore, courseProgress } from '../storage/store.js';
import { navigate } from '../router.js';

export default function Learn() {
  const state = useStore();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCourseIndex()
      .then((idx) => loadCourse(idx.courses[0].id))
      .then(setCourse)
      .catch((e) => setError(e.message));
  }, []);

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

  const prog = courseProgress(state, course.id);
  const total = lessonList(course).length;
  const all = lessonList(course).filter((l) => l.ready !== false); // lessons that are written
  const done = all.filter((l) => prog.completed[l.id]).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  const cur = all.find((l) => l.id === prog.current && !prog.completed[l.id]);
  const nextId = (cur || all.find((l) => !prog.completed[l.id]))?.id;

  const open = (lessonId) => navigate(`/lesson/${course.id}/${lessonId}`);

  return (
    <div className="screen">
      <h1 className="greeting">{course.title}</h1>
      <div className="progress">
        <div className="progress-bar" style={{ width: pct + '%' }} />
      </div>
      <div className="muted" style={{ marginBottom: 12 }}>
        {done}/{all.length} available lessons · {pct}% · {all.length} of {total} planned lessons written
      </div>

      {course.modules.map((m) => {
        const doneInModule = m.lessons.filter((l) => prog.completed[l.id]).length;
        const hasNext = m.lessons.some((l) => l.id === nextId);
        return (
          <details key={m.id} className="card module" open={hasNext}>
            <summary>
              <span>{m.title}</span>
              <span className="muted">
                {doneInModule}/{m.lessons.length}
              </span>
            </summary>
            {m.lessons.map((l) => {
              const isDone = !!prog.completed[l.id];
              const isNext = l.id === nextId;
              return (
                <button
                  key={l.id}
                  className={'lesson-row' + (isNext ? ' next' : '')}
                  onClick={() => l.ready !== false && open(l.id)}
                >
                  <span className="mark">
                    {l.ready === false ? '🚧' : isDone ? '✅' : isNext ? '▶️' : '○'}
                  </span>
                  <span style={l.ready === false ? { opacity: 0.55 } : null}>
                    {l.title}
                    {l.ready === false && <span className="muted"> · coming soon</span>}
                  </span>
                </button>
              );
            })}
          </details>
        );
      })}
    </div>
  );
}
