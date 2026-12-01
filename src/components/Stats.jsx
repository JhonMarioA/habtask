import { useApp } from '../state';
import { today, weekDays } from '../lib/dates';
import { minutesOn } from '../lib/stats';

const LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function Stats() {
  const { data } = useApp();
  const days = weekDays();
  const t0 = today();
  const goal = data.profile?.daily_goal || 60;
  const mins = days.map((d) => minutesOn(data.sessions, d));
  const max = Math.max(goal, ...mins, 1);
  const weekTotal = mins.reduce((a, b) => a + b, 0);
  const goalDays = mins.filter((m) => m >= goal).length;
  const doneTasks = data.tasks.filter((t) => t.done).length;
  const habitChecks = data.habits.reduce((a, h) => a + h.days.filter((d) => days.includes(d)).length, 0);
  const habitPct = data.habits.length ? Math.round((habitChecks / (data.habits.length * 7)) * 100) : 0;

  const cards = [
    ['Minutos esta semana', `${weekTotal}`],
    ['Días con meta cumplida', `${goalDays}/7`],
    ['Tareas hechas', `${doneTasks}/${data.tasks.length}`],
    ['Hábitos cumplidos', `${habitPct}%`],
  ];

  return (
    <section>
      <h2>Progreso semanal</h2>
      <p className="sub">Tu meta diaria es de {goal} min. La línea punteada la marca.</p>

      <div className="chart" role="img" aria-label={`Minutos estudiados por día: ${mins.join(', ')}`}>
        <span className="goal-line" style={{ '--r': goal / max }} aria-hidden="true" />
        {days.map((d, i) => (
          <div key={d} className={`col ${d === t0 ? 'today' : ''}`}>
            <span className="val">{mins[i] || ''}</span>
            <div className="bar-wrap">
              <i className={mins[i] >= goal ? 'met' : ''} style={{ height: `${(mins[i] / max) * 100}%` }} />
            </div>
            <span className="lbl">{LABELS[i]}</span>
          </div>
        ))}
      </div>

      <ul className="stat-cards">
        {cards.map(([label, value]) => (
          <li key={label}>
            <strong>{value}</strong>
            <small>{label}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
