import { useRoute } from './router.js';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';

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
  else if (route === '/learn')
    screen = <Placeholder title="Learn" note="Module and lesson list arrives in Phase 2." />;
  else if (route.startsWith('/lesson/'))
    screen = <Placeholder title="Lesson" note="Lesson reader arrives in Phase 2." />;
  else if (route === '/practice')
    screen = <Placeholder title="Practice" note="Practice engine arrives in Phase 3." />;
  else if (route === '/cards')
    screen = <Placeholder title="Flashcards" note="Flashcards arrive in Phase 4." />;
  else if (route === '/notes')
    screen = <Placeholder title="Notes" note="Notes arrive in Phase 4." />;
  else screen = <Placeholder title="Not found" note={'No screen for ' + route} />;

  return (
    <>
      <main>{screen}</main>
      <BottomNav route={route} />
    </>
  );
}
