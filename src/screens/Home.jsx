import { useEffect, useState } from 'react';
import {
  loadCourseIndex,
  loadCourse,
  loadCourseQuestions,
  loadCourseCards,
  lessonList,
} from '../content/loader.js';
import { cardCounts } from '../logic/cards.js';
import { dueQuestions } from '../logic/practice.js';
import { useStore, courseProgress, istHour, istDate } from '../storage/store.js';
import { navigate } from '../router.js';

function greeting() {
  const h = istHour();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return `${part}, Jay!`;
}

export default function Home() {
  const state = useStore();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [cards, setCards] = useState([]);

  useEffect(() => {
    if (course) {
      loadCourseQuestions(course).then(setQuestions).catch(() => {});
      loadCourseCards(course).then(setCards).catch(() => {});
    }
  }, [course]);

  useEffect(() => {
    loadCourseIndex()
      .then((idx) => loadCourse(idx.courses[0].id))
      .then(setCourse)
      .catch((e) => setError(e.message));
  }, []);

  const lessons = course ? lessonList(course) : [];
  const prog = course ? courseProgress(state, course.id) : null;
  const done = prog ? lessons.filter((l) => prog.completed[l.id]).length : 0;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const cur = lessons.find((l) => l.id === prog?.current && !prog.completed[l.id]);
  const next = cur || lessons.find((l) => !prog?.completed[l.id]);

  return (
    <div className="screen">
      <h1 className="greeting">{greeting()}</h1>

      <div className="card streak-card">
        <div>
          <div className="big">🔥 {state.streak.current}</div>
          <div className="muted">day streak</div>
        </div>
        <div className="right">
          <div className="big">{state.streak.longest}</div>
          <div className="muted">longest</div>
        </div>
      </div>

      {error && <div className="card error">Could not load course: {error}</div>}

      {course && (
        <div className="card">
          <div className="muted">Current course</div>
          <h2>{course.title}</h2>
          <div className="progress">
            <div className="progress-bar" style={{ width: pct + '%' }} />
          </div>
          <div className="muted">
            {done}/{lessons.length} lessons · {pct}% complete
          </div>
          {next && (
            <button className="btn primary" onClick={() => navigate('/lesson/' + course.id + '/' + next.id)}>
              Continue Learning
            </button>
          )}
        </div>
      )}

      {next && (
        <div className="card">
          <div className="muted">Today's recommended lesson</div>
          <h3>{next.title}</h3>
          <div className="muted">{next.moduleTitle}</div>
        </div>
      )}

      <div className="row">
        <div className="card stat">
          <div className="big">
            {course ? cardCounts(cards, state.cards?.[course.id], istDate()).dueToday : 0}
          </div>
          <div className="muted">Flashcards due</div>
        </div>
        <div className="card stat">
          <div className="big">
            {course ? dueQuestions(questions, state.attempts, course.id).length : 0}
          </div>
          <div className="muted">Questions due</div>
        </div>
      </div>

      <button className="btn accent" onClick={() => navigate('/practice/quick')}>
        ⚡ Quick Study
      </button>
    </div>
  );
}
