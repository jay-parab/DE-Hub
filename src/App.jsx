import { useRoute } from './router.js';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';
import Learn from './screens/Learn.jsx';
import Lesson from './screens/Lesson.jsx';
import Practice from './screens/Practice.jsx';
import Session from './screens/Session.jsx';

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
  } else if (route === '/cards')
    screen = <Placeholder title="Flashcards" note="Flashcards arrive in Phase 4." />;
  else if (route === '/notes')
    screen = <Placeholder title="Notes" note="Notes arrive in Phase 4." />;
  else screen = <Placeholder title="Not found" note={'No screen for ' + route} />;

  const navRoute = route.startsWith('/lesson/')
    ? '/learn'
    : route.startsWith('/practice')
    ? '/practice'
    : route;

  return (
    <>
      <main>{screen}</main>
      <BottomNav route={navRoute} />
    </>
  );
}
