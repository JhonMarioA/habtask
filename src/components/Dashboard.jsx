import { useEffect, useState } from 'react';
import {
  ChartColumn,
  CalendarDays,
  Flame,
  House,
  Lightbulb,
  ListChecks,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react';
import { useApp } from '../state';
import { useTimer, fmtClock } from '../hooks';
import { askNotifications, beep, prepareAudio, systemNotify } from '../lib/alerts';
import FocusBar from './FocusBar';
import Tasks from './Tasks';
import Habits from './Habits';
import Tips from './Tips';
import CalendarTab from './CalendarTab';
import Stats from './Stats';

const TABS = [
  ['tasks', 'Tareas', ListChecks],
  ['habits', 'Hábitos', Flame],
  ['tips', 'Consejos', Lightbulb],
  ['calendar', 'Calendario', CalendarDays],
  ['stats', 'Progreso', ChartColumn],
];

export default function Dashboard({ go }) {
  const { data, logSession, notify, theme, toggleTheme } = useApp();
  const [tab, setTab] = useState('tasks');
  const [focusId, setFocusId] = useState('');

  const timer = useTimer({
    onComplete: (min) => {
      beep();
      systemNotify('¡Bloque terminado!', `Completaste ${min} minutos de estudio. Toma un respiro.`);
      logSession(min, focusId);
      notify(`¡Bloque de ${min} min completado! 🎉`);
    },
  });

  // El tiempo restante también se ve en la pestaña del navegador
  useEffect(() => {
    document.title = timer.status === 'running' ? `${fmtClock(timer.remaining)} · HabTask` : 'HabTask';
    return () => {
      document.title = 'HabTask';
    };
  }, [timer.status, timer.remaining]);

  const startTimer = () => {
    prepareAudio();
    askNotifications();
    timer.start();
  };

  const profile = data.profile;

  return (
    <div className="shell">
      <header className="topbar app">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="who">
          <span aria-hidden="true">{profile?.avatar}</span> {profile?.name} · {profile?.level}
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button type="button" className="btn-outline" onClick={() => go('profile')}>
          <UserRound size={16} aria-hidden="true" /> Perfil
        </button>
      </header>

      <FocusBar
        timer={timer}
        onStart={startTimer}
        tasks={data.tasks}
        focusId={focusId}
        setFocusId={setFocusId}
      />

      <nav className="tabs" role="tablist" aria-label="Secciones">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'on' : ''}
            onClick={() => setTab(id)}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <main className="content" role="tabpanel">
        {tab === 'tasks' && (
          <Tasks
            onFocus={(t) => {
              setFocusId(t.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
              notify('Tarea lista en la barra de enfoque.');
            }}
          />
        )}
        {tab === 'habits' && <Habits />}
        {tab === 'tips' && (
          <Tips
            onUse={(m) => {
              if (timer.choose(m)) notify(`Temporizador listo: ${m} min.`);
              else notify('Termina o reinicia el bloque actual para cambiar el tiempo.');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {tab === 'calendar' && <CalendarTab />}
        {tab === 'stats' && <Stats />}
      </main>

      <footer className="foot">
        <button type="button" className="link-btn" onClick={() => go('profile')}>
          <UserRound size={16} aria-hidden="true" /> Editar perfil
        </button>
        <button type="button" className="link-btn plain" onClick={() => go('welcome')}>
          <House size={16} aria-hidden="true" /> Pantalla inicio
        </button>
      </footer>
    </div>
  );
}
