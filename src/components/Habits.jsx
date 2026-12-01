import { useState } from 'react';
import { Flame, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../state';
import { addDays, streakOf, today } from '../lib/dates';
import { activeStreak } from '../lib/stats';

export default function Habits() {
  const { data, addHabit, toggleHabit, removeHabit } = useApp();
  const [title, setTitle] = useState('');
  const t0 = today();
  const streak = activeStreak(data.habits);
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(t0, i - 6));

  const submit = async (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    setTitle('');
    await addHabit(clean);
  };

  return (
    <section>
      <div className="streak">
        <div>
          <small>RACHA ACTIVA</small>
          <strong>
            {streak} {streak === 1 ? 'día seguido' : 'días seguidos'}
          </strong>
        </div>
        <Flame size={36} aria-hidden="true" />
      </div>

      <form className="add-row" onSubmit={submit}>
        <label className="sr-only" htmlFor="new-habit">Nuevo hábito</label>
        <input
          id="new-habit"
          type="text"
          placeholder="Nuevo hábito diario…"
          maxLength={80}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          <Plus size={18} aria-hidden="true" /> Añadir
        </button>
      </form>

      {data.habits.length === 0 ? (
        <p className="empty">Crea tu primer hábito para empezar una racha.</p>
      ) : (
        <ul className="list">
          {data.habits.map((h) => {
            const done = h.days.includes(t0);
            const s = streakOf(h.days);
            return (
              <li key={h.id} className={`item habit ${done ? 'is-done' : ''}`}>
                <button
                  type="button"
                  className={`check round ${done ? 'on' : ''}`}
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`${done ? 'Desmarcar' : 'Marcar'} hoy: ${h.title}`}
                  onClick={() => toggleHabit(h)}
                />
                <div className="item-main">
                  <strong>{h.title}</strong>
                  <small>Racha: {s} {s === 1 ? 'día' : 'días'}</small>
                  <span className="week" aria-hidden="true">
                    {last7.map((d) => (
                      <i key={d} className={h.days.includes(d) ? 'on' : ''} />
                    ))}
                  </span>
                </div>
                <button type="button" className={`chip btn ${done ? 'done' : ''}`} onClick={() => toggleHabit(h)}>
                  {done ? 'Listo' : 'Marcar'}
                </button>
                <button type="button" className="icon-btn danger" aria-label={`Eliminar hábito: ${h.title}`} onClick={() => removeHabit(h.id)}>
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
