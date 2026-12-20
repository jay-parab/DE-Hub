import { istDate } from '../storage/store.js';
import { computeStreak, weekView, nextMilestone } from '../logic/streak.js';

export default function StreakCard({ streak }) {
  const today = istDate();
  const info = computeStreak(streak, today);
  const week = weekView(streak, today);
  const nm = nextMilestone(info.current);
  const freezes = (streak && streak.freezes) || 0;

  return (
    <div className="card">
      <div className="streak-top">
        <div>
          <div className="big">🔥 {info.current}</div>
          <div className="muted">day streak</div>
        </div>
        <div className="right">
          <div className="big">{info.longest}</div>
          <div className="muted">longest</div>
        </div>
      </div>

      <div className="week">
        {week.map((d) => (
          <div key={d.day} className={'day' + (d.isToday ? ' today' : '')}>
            <div className={'dot ' + d.state}>
              {d.state === 'active' ? '✓' : d.state === 'frozen' ? '❄' : ''}
            </div>
            <span>{d.label}</span>
          </div>
        ))}
      </div>

      <div className="muted">
        {info.activeToday
          ? '✅ Today is done. '
          : 'Answer a question, review a card or finish a lesson to count today. '}
        {nm ? `Next milestone: ${nm} days. ` : ''}❄️ {freezes} freeze{freezes === 1 ? '' : 's'}
      </div>
    </div>
  );
}
