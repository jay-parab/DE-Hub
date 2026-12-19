import { useEffect, useMemo, useState } from 'react';
import { loadAllCourses, loadLesson, lessonList } from '../content/loader.js';
import { useStore, addNote, updateNote, deleteNote } from '../storage/store.js';
import { navigate } from '../router.js';

const SRC = { personal: 'My note', quiz: 'Quiz', flashcard: 'Flashcard', lesson: 'Lesson' };

export default function Notes({ prefill }) {
  const state = useStore();
  const [courses, setCourses] = useState([]);
  const [tab, setTab] = useState('mine'); // 'mine' | 'revision'
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(prefill ? 'new' : null); // null | 'new' | noteId
  const [draft, setDraft] = useState({ title: '', text: '', lessonId: prefill?.lessonId || '' });
  const [revision, setRevision] = useState(null);

  useEffect(() => {
    loadAllCourses()
      .then(setCourses)
      .catch(() => {});
  }, []);

  // lessonId -> { title, courseId, moduleTitle }
  const info = useMemo(() => {
    const m = {};
    courses.forEach((c) =>
      lessonList(c).forEach((l) => {
        m[l.id] = { id: l.id, title: l.title, courseId: c.id, moduleTitle: l.moduleTitle };
      })
    );
    return m;
  }, [courses]);

  // Built-in revision notes = lesson takeaways + exam notes, loaded when that tab is opened.
  useEffect(() => {
    if (tab !== 'revision' || revision || courses.length === 0) return;
    Promise.all(
      courses.flatMap((c) =>
        lessonList(c)
          .filter((l) => l.ready !== false)
          .map((l) =>
          loadLesson(c.id, l.id)
            .then((d) => ({ ...l, courseId: c.id, d }))
            .catch(() => null)
        )
      )
    ).then((rows) =>
      setRevision(rows.filter((r) => r && (r.d.takeaways?.length || r.d.examNotes?.length)))
    );
  }, [tab, courses, revision]);

  const startNew = () => {
    setDraft({ title: '', text: '', lessonId: '' });
    setEditing('new');
  };
  const startEdit = (n) => {
    setDraft({ title: n.title || '', text: n.text || '', lessonId: n.lessonId || '' });
    setEditing(n.id);
  };
  const save = () => {
    if (!draft.text.trim()) return;
    const courseId = info[draft.lessonId]?.courseId || courses[0]?.id;
    const body = { title: draft.title.trim(), text: draft.text, lessonId: draft.lessonId, courseId };
    if (editing === 'new') addNote({ ...body, source: 'personal' });
    else updateNote(editing, body);
    setEditing(null);
    if (prefill) navigate('/notes');
  };
  const cancel = () => {
    setEditing(null);
    if (prefill) navigate('/notes');
  };
  const remove = (n) => {
    if (window.confirm('Delete this note?')) {
      deleteNote(n.id);
      if (editing === n.id) setEditing(null);
    }
  };

  const q = query.trim().toLowerCase();
  const notes = (state.notes || []).filter((n) => {
    if (!q) return true;
    const hay = [n.title, n.text, info[n.lessonId]?.title].join(' ').toLowerCase();
    return hay.includes(q);
  });
  const groups = [];
  notes.forEach((n) => {
    const key = n.lessonId || '';
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, items: [] }));
    g.items.push(n);
  });

  const bookmarkedLessons = (state.bookmarks || [])
    .filter((b) => b.startsWith('l:'))
    .map((b) => info[b.slice(2)])
    .filter(Boolean);

  const editor = (
    <div className="card">
      <h3>{editing === 'new' ? 'New note' : 'Edit note'}</h3>
      <input
        className="field"
        placeholder="Title (optional)"
        value={draft.title}
        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
      />
      <select
        className="field"
        value={draft.lessonId}
        onChange={(e) => setDraft({ ...draft, lessonId: e.target.value })}
      >
        <option value="">General (no lesson)</option>
        {Object.values(info).map((l) => (
          <option key={l.id} value={l.id}>
            {l.title}
          </option>
        ))}
      </select>
      <textarea
        className="field"
        placeholder="Write your note…"
        value={draft.text}
        onChange={(e) => setDraft({ ...draft, text: e.target.value })}
      />
      <div className="btn-row">
        <button className="btn primary" disabled={!draft.text.trim()} onClick={save}>
          Save
        </button>
        <button className="btn accent" onClick={cancel}>
          Cancel
        </button>
      </div>
    </div>
  );

  return (
    <div className="screen">
      <h1 className="greeting">Notes</h1>

      <div className="btn-row">
        <button className={'btn ' + (tab === 'mine' ? 'primary' : 'accent')} onClick={() => setTab('mine')}>
          My notes
        </button>
        <button
          className={'btn ' + (tab === 'revision' ? 'primary' : 'accent')}
          onClick={() => setTab('revision')}
        >
          Revision notes
        </button>
      </div>

      {tab === 'mine' && (
        <>
          {editing ? (
            editor
          ) : (
            <>
              <button className="btn accent" onClick={startNew}>
                + New note
              </button>
              <input
                className="field"
                placeholder="Search notes…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </>
          )}

          {!editing && bookmarkedLessons.length > 0 && (
            <>
              <h2 style={{ marginTop: 16 }}>Bookmarked lessons</h2>
              <div className="card">
                {bookmarkedLessons.map((l) => (
                  <button
                    key={l.id}
                    className="lesson-row"
                    onClick={() => navigate(`/lesson/${l.courseId}/${l.id}`)}
                  >
                    <span className="mark">★</span>
                    <span>{l.title}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {!editing && notes.length === 0 && (
            <div className="card muted" style={{ marginTop: 12 }}>
              {q ? 'No notes match your search.' : 'No notes yet. Add one, or save from lessons, quizzes and flashcards.'}
            </div>
          )}

          {!editing &&
            groups.map((g) => (
              <div key={g.key}>
                <h2 style={{ marginTop: 16 }}>{info[g.key]?.title || 'General'}</h2>
                {g.items.map((n) => (
                  <div key={n.id} className="card">
                    <span className="chip">{SRC[n.source] || 'Note'}</span>
                    {n.title && <h3>{n.title}</h3>}
                    <div className="note-text">{n.text}</div>
                    <div className="btn-row">
                      <button className="btn accent small" onClick={() => startEdit(n)}>
                        Edit
                      </button>
                      <button className="btn danger small" onClick={() => remove(n)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </>
      )}

      {tab === 'revision' && (
        <>
          {!revision && <div className="muted">Loading…</div>}
          {revision && revision.length === 0 && (
            <div className="card muted">No revision notes yet. They appear as lessons are written.</div>
          )}
          {revision &&
            revision.map((r) => (
              <div key={r.id} className="card">
                <div className="muted">{r.moduleTitle}</div>
                <button
                  className="lesson-row"
                  style={{ border: 0, fontWeight: 600 }}
                  onClick={() => navigate(`/lesson/${r.courseId}/${r.id}`)}
                >
                  <span>{r.title}</span>
                </button>
                <ul className="list">
                  {[...(r.d.takeaways || []), ...(r.d.examNotes || [])].map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
        </>
      )}
    </div>
  );
}
