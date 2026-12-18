import { useRoute } from './router.js';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';
import Learn from './screens/Learn.jsx';
import Lesson from './screens/Lesson.jsx';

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
  } else if (route === '/practice')
    screen = <Placeholder title="Practice" note="Practice engine arrives in Phase 3." />;
  else if (route === '/cards')
    screen = <Placeholder title="Flashcards" note="Flashcards arrive in Phase 4." />;
  else if (route === '/notes')
    screen = <Placeholder title="Notes" note="Notes arrive in Phase 4." />;
  else screen = <Placeholder title="Not found" note={'No screen for ' + route} />;

  const navRoute = route.startsWith('/lesson/') ? '/learn' : route;

  return (
    <>
      <main>{screen}</main>
      <BottomNav route={navRoute} />
    </>
  );
}
