import { useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { useApp } from '../state';
import { addDays, parseKey, today, weekDays } from '../lib/dates';
import { points } from '../lib/stats';

const FILTERS = [
  ['today', 'Hoy'],
  ['week', 'Esta semana'],
  ['all', 'Todas'],
];

export default function Tasks({ onFocus }) {
  const { data, addTask, toggleTask, removeTask } = useApp();
  const [filter, setFilter] = useState('today');
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(today());
  const t0 = today();
  const week = weekDays();

  const visible = data.tasks
    .filter((t) => {
      const overdue = !t.done && t.due < t0;
      if (filter === 'today') return t.due === t0 || overdue;
      if (filter === 'week') return week.includes(t.due) || overdue;
      return true;
    })
    .sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));

  const submit = async (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    setTitle('');
    await addTask(clean, due);
  };

  const label = (t) => {
    if (t.done) return ['Hecha', 'done'];
    if (t.due < t0) return ['Vencida', 'late'];
    return ['Activa', ''];
  };

  return (
    <section>
      <div className="section-head">
        <div>
          <h2>Mis Tareas</h2>
          <p className="sub">Filtra tu carga o agrega algo rápido.</p>
        </div>
        <span className="pill">{points(data.tasks, data.habits, data.sessions)} pts</span>
      </div>

      <div className="seg wide" role="tablist" aria-label="Filtro de tareas">
        {FILTERS.map(([id, text]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            className={filter === id ? 'on' : ''}
            onClick={() => setFilter(id)}
          >
            {text}
          </button>
        ))}
      </div>

      <form className="add-row" onSubmit={submit}>
        <label className="sr-only" htmlFor="new-task">Nueva tarea</label>
        <input
          id="new-task"
          type="text"
          placeholder="Nueva tarea rápida…"
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="sr-only" htmlFor="new-due">Fecha de entrega</label>
        <input id="new-due" type="date" value={due} onChange={(e) => setDue(e.target.value || today())} />
        <button type="submit" className="btn-primary">
          <Plus size={18} aria-hidden="true" /> Añadir
        </button>
      </form>

      {visible.length === 0 ? (
        <p className="empty">
          {filter === 'all' ? 'Aún no tienes tareas. ¡Agrega la primera!' : 'Nada pendiente en este filtro. 🎉'}
        </p>
      ) : (
        <ul className="list">
          {visible.map((t) => {
            const [text, cls] = label(t);
            return (
              <li key={t.id} className={`item ${t.done ? 'is-done' : ''}`}>
                <button
                  type="button"
                  className={`check ${t.done ? 'on' : ''}`}
                  role="checkbox"
                  aria-checked={t.done}
                  aria-label={`${t.done ? 'Desmarcar' : 'Marcar'}: ${t.title}`}
                  onClick={() => toggleTask(t)}
                />
                <div className="item-main">
                  <strong>{t.title}</strong>
                  <small>Entrega: {t.due}</small>
                </div>
                <span className={`chip ${cls}`}>{text}</span>
                {!t.done && (
                  <button type="button" className="icon-btn" aria-label={`Enfocar: ${t.title}`} onClick={() => onFocus(t)}>
                    <Target size={16} />
                  </button>
                )}
                <button type="button" className="icon-btn danger" aria-label={`Eliminar: ${t.title}`} onClick={() => removeTask(t.id)}>
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
