import { ArrowRight, BarChart3, CalendarCheck, Download, Flame, Timer } from 'lucide-react';
import { useApp } from '../state';
import { useInstall } from '../hooks';

const FEATURES = [
  { icon: CalendarCheck, title: 'Tareas y Calendario', text: 'Prioriza materias y fechas clave sin estrés.' },
  { icon: Timer, title: 'Barra Anti-Procrastinación', text: 'Temporizador visible para estudiar por bloques.' },
  { icon: Flame, title: 'Hábitos y Consejos', text: 'Suma rachas y técnicas breves de estudio.' },
  { icon: BarChart3, title: 'Progreso semanal', text: 'Mira cuánto has estudiado y qué metas cumpliste.' },
];

export default function Welcome({ go }) {
  const { user, data } = useApp();
  const install = useInstall();
  const start = () => go(user ? (data.profile ? 'app' : 'profile') : 'auth');

  return (
    <main className="welcome">
      <div className="welcome-inner">
        <div className="brand">
          <span className="brand-mark">H</span>
          <span>HabTask</span>
        </div>
        <h1>Organiza tu estudio, vence la procrastinación.</h1>
        <p className="lead">
          Tu espacio educativo para planificar entregas, sostener hábitos diarios y estudiar en bloques
          enfocados sin abrumarte.
        </p>
        <ul className="features">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="feature-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-cream" onClick={start}>
          {user ? 'Continuar' : 'Comenzar'} <ArrowRight size={20} aria-hidden="true" />
        </button>
        {install && (
          <button type="button" className="btn-ghost-light" onClick={install}>
            <Download size={18} aria-hidden="true" /> Instalar app
          </button>
        )}
      </div>
    </main>
  );
}
