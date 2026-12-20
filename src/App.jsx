import { useEffect } from 'react';
import { useRoute } from './router.js';
import { useStore, syncStreak } from './storage/store.js';
import Progress from './screens/Progress.jsx';
import Settings from './screens/Settings.jsx';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';
import Learn from './screens/Learn.jsx';
import Lesson from './screens/Lesson.jsx';
import Practice from './screens/Practice.jsx';
import Session from './screens/Session.jsx';
import Cards from './screens/Cards.jsx';
import CardSession from './screens/CardSession.jsx';
import Notes from './screens/Notes.jsx';

function Placeholder({ title, note }) {
  return (
    <div className="screen">
      <h1 className="greeting">{title}</h1>
      <div className="card muted">{note}</div>
    </div>
  );
}

export default function App() {
  const route = useRoute();
  const state = useStore();

  // Apply streak freezes / grants on open, after new activity, and when the app is resumed.
  useEffect(() => {
    syncStreak();
  }, [state.streak.days.length]);
  useEffect(() => {
    const on = () => document.visibilityState === 'visible' && syncStreak();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // Theme: 'auto' follows the phone setting.
  const theme = state.settings?.theme || 'auto';
  useEffect(() => {
    const el = document.documentElement;
    if (theme === 'auto') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', theme);
  }, [theme]);

  let screen;
  if (route === '/') screen = <Home />;
  else if (route === '/learn') screen = <Learn />;
  else if (route.startsWith('/lesson/')) {
    // route format: /lesson/<courseId>/<lessonId>
    const parts = route.split('/');
    screen = <Lesson key={parts[2] + parts[3]} courseId={parts[2]} lessonId={parts[3]} />;
  } else if (route === '/practice') screen = <Practice />;
  else if (route.startsWith('/practice/')) {
    // /practice/<kind>  or  /practice/lesson/<courseId>/<lessonId>  or  /practice/module/<courseId>/<moduleId>
    const p = route.split('/');
    const filter =
      p[2] === 'lesson'
        ? { kind: 'lesson', courseId: p[3], lessonId: p[4] }
        : p[2] === 'module'
        ? { kind: 'module', courseId: p[3], moduleId: p[4] }
        : { kind: p[2] };
    screen = <Session key={route} filter={filter} />;
  } else if (route === '/cards') screen = <Cards />;
  else if (route.startsWith('/cards/')) {
    // /cards/<daily|bookmarked>  or  /cards/lesson/<courseId>/<lessonId>  or  /cards/module/<courseId>/<moduleId>
    const p = route.split('/');
    const filter =
      p[2] === 'lesson'
        ? { kind: 'lesson', courseId: p[3], lessonId: p[4] }
        : p[2] === 'module'
        ? { kind: 'module', courseId: p[3], moduleId: p[4] }
        : { kind: p[2] };
    screen = <CardSession key={route} filter={filter} />;
  } else if (route === '/progress') screen = <Progress />;
  else if (route === '/settings') screen = <Settings />;
  else if (route === '/notes') screen = <Notes />;
  else if (route.startsWith('/notes/new/')) {
    // /notes/new/<courseId>/<lessonId>: opens the editor with the lesson preselected
    const p = route.split('/');
    screen = <Notes key={route} prefill={{ courseId: p[3], lessonId: p[4] }} />;
  } else screen = <Placeholder title="Not found" note={'No screen for ' + route} />;

  const navRoute = route.startsWith('/lesson/')
    ? '/learn'
    : route.startsWith('/practice')
    ? '/practice'
    : route.startsWith('/cards')
    ? '/cards'
    : route.startsWith('/notes')
    ? '/notes'
    : route.startsWith('/settings')
    ? '/progress'
    : route;

  return (
    <>
      <main>{screen}</main>
      <BottomNav route={navRoute} />
    </>
  );
}
