import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../state';
import { monthName, prettyDate, toKey, today } from '../lib/dates';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function CalendarTab() {
  const { data } = useApp();
  const t0 = today();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [sel, setSel] = useState(null);

  const byDay = useMemo(() => {
    const m = {};
    data.tasks.forEach((t) => {
      (m[t.due] ||= []).push(t);
    });
    return m;
  }, [data.tasks]);

  const y = cursor.getFullYear();
  const mo = cursor.getMonth();
  const lead = (new Date(y, mo, 1).getDay() + 6) % 7;
  const count = new Date(y, mo + 1, 0).getDate();
  const cells = [
    ...Array(lead).fill(null),
    ...Array.from({ length: count }, (_, i) => toKey(new Date(y, mo, i + 1))),
  ];

  const list = sel
    ? byDay[sel] || []
    : data.tasks
        .filter((t) => t.due >= t0 || !t.done)
        .sort((a, b) => a.due.localeCompare(b.due))
        .slice(0, 12);

  const chip = (t) => (t.done ? ['Entregado', 'done'] : t.due < t0 ? ['Vencida', 'late'] : ['Pendiente', 'strong']);

  return (
    <section>
      <div className="cal-head">
        <button type="button" className="icon-btn" aria-label="Mes anterior" onClick={() => setCursor(new Date(y, mo - 1, 1))}>
          <ChevronLeft size={18} />
        </button>
        <h2 className="cal-title">{monthName(cursor)}</h2>
        <button type="button" className="icon-btn" aria-label="Mes siguiente" onClick={() => setCursor(new Date(y, mo + 1, 1))}>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="cal-grid" role="grid" aria-label={monthName(cursor)}>
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="cal-wd" aria-hidden="true">{d}</span>
        ))}
        {cells.map((k, i) =>
          k ? (
            <button
              key={k}
              type="button"
              className={`cal-day ${k === t0 ? 'today' : ''} ${k === sel ? 'sel' : ''}`}
              aria-label={`${prettyDate(k)}${byDay[k] ? `, ${byDay[k].length} tareas` : ''}`}
              aria-pressed={k === sel}
              onClick={() => setSel(k === sel ? null : k)}
            >
              {Number(k.slice(8))}
              {byDay[k] && (
                <i className={byDay[k].every((t) => t.done) ? 'dot done' : 'dot'} aria-hidden="true" />
              )}
            </button>
          ) : (
            <span key={`e${i}`} />
          )
        )}
      </div>

      <h2 className="list-title">{sel ? prettyDate(sel) : 'Próximas Entregas y Bloques'}</h2>
      <p className="sub">{sel ? 'Toca de nuevo el día para ver todas las entregas.' : 'Vista rápida de fechas clave.'}</p>

      {list.length === 0 ? (
        <p className="empty">No hay entregas para mostrar.</p>
      ) : (
        <ul className="list">
          {list.map((t) => {
            const [text, cls] = chip(t);
            return (
              <li key={t.id} className="item cal-item">
                <div className="item-main">
                  <b className="date">{t.due}</b>
                  <strong>{t.title}</strong>
                </div>
                <span className={`chip ${cls}`}>{text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
