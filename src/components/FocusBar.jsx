import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { fmtClock } from '../hooks';
import { useApp } from '../state';
import { minutesOn } from '../lib/stats';
import { today } from '../lib/dates';

const OPTIONS = [25, 45, 60];

export default function FocusBar({ timer, onStart, tasks, focusId, setFocusId }) {
  const { data } = useApp();
  const idle = timer.status === 'idle';
  const running = timer.status === 'running';
  const pending = tasks.filter((t) => !t.done);
  const todayMin = minutesOn(data.sessions, today());

  return (
    <section className={`focus ${idle ? '' : 'active'}`} aria-label="Barra de tiempo de estudio">
      <div className="focus-head">
        <span className="focus-title">
          <Timer size={16} aria-hidden="true" /> BARRA DE TIEMPO DE ESTUDIO
        </span>
        <span className="pill small">Hoy: {todayMin}m</span>
      </div>

      <label className="sr-only" htmlFor="focus-task">Tarea en la que te vas a enfocar</label>
      <select id="focus-task" value={focusId} onChange={(e) => setFocusId(e.target.value)}>
        <option value="">Elige una tarea para enfocarte…</option>
        {pending.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <div className="focus-row">
        {idle && (
          <div className="seg" role="radiogroup" aria-label="Duración del bloque">
            {OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={timer.minutes === m}
                className={timer.minutes === m ? 'on' : ''}
                onClick={() => timer.choose(m)}
              >
                {m}m
              </button>
            ))}
          </div>
        )}
        <output className="clock" aria-live="off">{fmtClock(timer.remaining)}</output>
        {running ? (
          <button type="button" className="btn-primary compact" onClick={timer.pause}>
            <Pause size={16} aria-hidden="true" /> Pausar
          </button>
        ) : (
          <button type="button" className="btn-primary compact" onClick={onStart}>
            <Play size={16} aria-hidden="true" /> {timer.status === 'paused' ? 'Seguir' : 'Iniciar'}
          </button>
        )}
        {!idle && (
          <button type="button" className="icon-btn" onClick={timer.reset} aria-label="Reiniciar bloque">
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      <div
        className="bar"
        role="progressbar"
        aria-label="Progreso del bloque"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(timer.progress * 100)}
      >
        <i style={{ width: `${timer.progress * 100}%` }} />
      </div>
    </section>
  );
}
