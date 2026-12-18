import { useEffect, useState } from 'react';
import { loadCourseIndex, loadCourse, loadCourseCards, lessonList } from '../content/loader.js';
import {
  useStore,
  getState,
  istDate,
  recordCardReview,
  toggleBookmark,
  addNote,
} from '../storage/store.js';
import { buildCardQueue } from '../logic/cards.js';
import { navigate } from '../router.js';

const TITLES = {
  daily: 'Daily revision',
  bookmarked: 'Bookmarked cards',
  lesson: 'Lesson flashcards',
  module: 'Module flashcards',
};

export default function CardSession({ filter }) {
  const state = useStore();
  const [data, setData] = useState(null); // { course, queue }
  const [error, setError] = useState(null);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [counts, setCounts] = useState({ know: 0, revise: 0, dont: 0 });

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const idx = await loadCourseIndex();
        const courseId = filter.courseId || idx.courses[0].id;
        const course = await loadCourse(courseId);
        const cards = await loadCourseCards(course);
        const s = getState();
        const f = { ...filter };
        if (filter.kind === 'lesson') f.lessonIds = [filter.lessonId];
        if (filter.kind === 'module')
          f.lessonIds =
            course.modules.find((m) => m.id === filter.moduleId)?.lessons.map((l) => l.id) || [];
        const queue = buildCardQueue(cards, s.cards?.[course.id], s.bookmarks, f, istDate());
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
    <button className="back" onClick={() => navigate('/cards')}>
      ← Flashcards
    </button>
  );

  if (error)
    return (
      <div className="screen">
        {back}
        <div className="card error">Could not load flashcards: {error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="screen">
        <div className="muted">Loading…</div>
      </div>
    );

  const { course, queue } = data;
  const title = TITLES[filter.kind] || 'Flashcards';

  if (queue.length === 0)
    return (
      <div className="screen">
        {back}
        <h1 className="greeting">{title}</h1>
        <div className="card">No cards to show here right now. 🎉</div>
      </div>
    );

  if (i >= queue.length)
    return (
      <div className="screen">
        {back}
        <h1 className="greeting">Session complete</h1>
        <div className="card">
          <div className="big">{counts.know + counts.revise + counts.dont} reviews</div>
          <div className="muted">
            ✅ {counts.know} known · 🟡 {counts.revise} need revision · ❌ {counts.dont} don't know
          </div>
          <button className="btn primary" onClick={() => navigate('/cards')}>
            Back to Flashcards
          </button>
          <button className="btn accent" onClick={() => navigate('/')}>
            Home
          </button>
        </div>
      </div>
    );

  const card = queue[i];
  const lesson = lessonList(course).find((l) => l.id === card.lessonId);
  const marked = (state.bookmarks || []).includes('f:' + card.id);
  const saved = (state.notes || []).some((n) => n.ref === 'f:' + card.id);

  const rate = (r) => {
    recordCardReview(course.id, card, r);
    setCounts((c) => ({ ...c, [r]: c[r] + 1 }));
    if (r === 'dont') setData((d) => ({ ...d, queue: [...d.queue, card] })); // see it again this session
    setI(i + 1);
    setFlipped(false);
    window.scrollTo(0, 0);
  };

  const saveNote = () =>
    addNote({
      ref: 'f:' + card.id,
      courseId: course.id,
      lessonId: card.lessonId,
      source: 'flashcard',
      title: card.front,
      text: card.back,
    });

  return (
    <div className="screen">
      {back}
      <div className="muted">
        {title} · Card {i + 1} of {queue.length}
      </div>
      <div className="progress">
        <div className="progress-bar" style={{ width: (i / queue.length) * 100 + '%' }} />
      </div>

      <div className={'card flashcard' + (flipped ? ' back' : '')} onClick={() => setFlipped(!flipped)}>
        <div className="side">{flipped ? 'Answer' : 'Question · tap to flip'}</div>
        <div>{flipped ? card.back : card.front}</div>
      </div>
      {lesson && <div className="muted">From: {lesson.title}</div>}

      {flipped && (
        <>
          <button className="btn ok" onClick={() => rate('know')}>
            ✅ Know
          </button>
          <button className="btn warn" onClick={() => rate('revise')}>
            🟡 Need Revision
          </button>
          <button className="btn bad" onClick={() => rate('dont')}>
            ❌ Don't Know
          </button>
        </>
      )}

      <div className="btn-row">
        <button className="btn accent small" onClick={() => toggleBookmark('f:' + card.id)}>
          {marked ? '★ Bookmarked' : '☆ Bookmark'}
        </button>
        <button className="btn accent small" disabled={saved} onClick={saveNote}>
          {saved ? '📝 Saved' : '📝 Save to notes'}
        </button>
      </div>
    </div>
  );
}
