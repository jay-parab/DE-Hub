import { navigate } from '../router.js';

const ITEMS = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/learn', label: 'Learn', icon: '📘' },
  { path: '/practice', label: 'Practice', icon: '✍️' },
  { path: '/cards', label: 'Cards', icon: '🃏' },
  { path: '/notes', label: 'Notes', icon: '📝' },
  { path: '/progress', label: 'Progress', icon: '📊' },
];

export default function BottomNav({ route }) {
  return (
    <nav className="bottom-nav">
      {ITEMS.map((it) => (
        <button
          key={it.path}
          className={'nav-item' + (route === it.path ? ' active' : '')}
          onClick={() => navigate(it.path)}
        >
          <span className="nav-icon">{it.icon}</span>
          <span className="nav-label">{it.label}</span>
        </button>
      ))}
    </nav>
  );
}
