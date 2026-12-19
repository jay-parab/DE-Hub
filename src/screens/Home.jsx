import { useEffect, useState } from 'react';
import {
  loadCourseIndex,
  loadCourse,
  loadCourseQuestions,
  loadCourseCards,
  lessonList,
} from '../content/loader.js';
import { cardCounts } from '../logic/cards.js';
import { ensureReco } from '../logic/recommend.js';
import StreakCard from '../components/StreakCard.jsx';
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

  const lessons = course ? lessonList(course).filter((l) => l.ready !== false) : [];
  const prog = course ? courseProgress(state, course.id) : null;
  const done = prog ? lessons.filter((l) => prog.completed[l.id]).length : 0;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const cur = lessons.find((l) => l.id === prog?.current && !prog.completed[l.id]);
  const next = cur || lessons.find((l) => !prog?.completed[l.id]);

  // Daily recommendation: refreshed when the app is opened/resumed after the 10:00 IST boundary.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((t) => t + 1);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  useEffect(() => {
    if (course && prog)
      ensureReco(state, { course, lessons, progress: prog, attempts: state.attempts });
  }, [course, tick]);
  const reco = state.reco && course && state.reco.courseId === course.id ? state.reco : null;
  const recLesson = lessons.find((l) => l.id === reco?.lessonId && !prog?.completed[l.id]) || next;
  const weakLessons = (reco?.weak || []).map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
  const dueQ = course ? dueQuestions(questions, state.attempts, course.id).length : 0;
  const dueC = course ? cardCounts(cards, state.cards?.[course.id], istDate()).dueToday : 0;

  return (
    <div className="screen">
      <h1 className="greeting">{greeting()}</h1>

      <StreakCard streak={state.streak} />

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

      {course && (recLesson || dueQ > 0 || dueC > 0 || weakLessons.length > 0) && (
        <div className="card">
          <div className="muted">Today's recommended study</div>
          {recLesson && (
            <button
              className="lesson-row"
              style={{ borderTop: 0 }}
              onClick={() => navigate(`/lesson/${course.id}/${recLesson.id}`)}
            >
              <span className="mark">📘</span>
              <span>{recLesson.title}</span>
            </button>
          )}
          {dueQ > 0 && (
            <button className="lesson-row" onClick={() => navigate('/practice/quick')}>
              <span className="mark">✍️</span>
              <span>{dueQ} question{dueQ === 1 ? '' : 's'} due for revision</span>
            </button>
          )}
          {dueC > 0 && (
            <button className="lesson-row" onClick={() => navigate('/cards/daily')}>
              <span className="mark">🃏</span>
              <span>{dueC} flashcard{dueC === 1 ? '' : 's'} to review</span>
            </button>
          )}
          {weakLessons.map((l) => (
            <button
              key={l.id}
              className="lesson-row"
              onClick={() => navigate(`/practice/lesson/${course.id}/${l.id}`)}
            >
              <span className="mark">⚠️</span>
              <span>Weak topic: {l.title}</span>
            </button>
          ))}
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
