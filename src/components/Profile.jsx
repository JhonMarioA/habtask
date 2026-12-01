import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, LogOut, Moon, Sun } from 'lucide-react';
import { useApp } from '../state';
import { friendly } from '../lib/errors';

const AVATARS = ['🎓', '📚', '🧠', '✨'];
const ACCENTS = [
  { id: 'carmesi', label: 'Carmesí', color: '#a6283a' },
  { id: 'palo', label: 'Palo rosa', color: '#b0707c' },
  { id: 'clasico', label: 'Clásico', color: '#3a3a40' },
];
const LEVELS = ['Colegio', 'Técnico / Tecnólogo', 'Universidad', 'Posgrado', 'Autodidacta'];

export default function Profile({ go }) {
  const { data, user, saveProfile, setAccentPreview, signOut, theme, toggleTheme } = useApp();
  const existing = data.profile;
  const [form, setForm] = useState({
    avatar: existing?.avatar || '🎓',
    accent: existing?.accent || 'carmesi',
    name: existing?.name || '',
    level: existing?.level || 'Universidad',
    career: existing?.career || '',
    daily_goal: existing?.daily_goal || 60,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Vista previa del color; al salir sin guardar se restaura el del perfil
  useEffect(() => {
    setAccentPreview(form.accent);
    return () => setAccentPreview(null);
  }, [form.accent, setAccentPreview]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.career.trim()) return setError('Completa tu nombre y tu carrera o grado.');
    setBusy(true);
    try {
      await saveProfile({ ...form, name: form.name.trim(), career: form.career.trim() });
      go('app');
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell">
      <header className="topbar">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="topbar-title">TU PERFIL</span>
        <button type="button" className="link-btn" onClick={() => go('welcome')}>
          <ArrowLeft size={16} aria-hidden="true" /> Inicio
        </button>
      </header>

      <form className="page" onSubmit={submit} noValidate>
        <span className="pill">{existing ? 'EDITAR PERFIL' : 'PASO 2 · PERFIL'}</span>
        <h2>Configura tu perfil</h2>
        <p className="sub">Personaliza tus datos para entrar al panel de estudio.</p>

        <div className="card-box">
          <p className="box-label">Avatar</p>
          <div className="choice-row" role="radiogroup" aria-label="Avatar">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={form.avatar === a}
                aria-label={`Avatar ${a}`}
                className={`choice avatar ${form.avatar === a ? 'on' : ''}`}
                onClick={() => set('avatar', a)}
              >
                {a}
              </button>
            ))}
          </div>
          <p className="box-label">Tono de acento</p>
          <div className="choice-row" role="radiogroup" aria-label="Tono de acento">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={form.accent === a.id}
                className={`choice accent ${form.accent === a.id ? 'on' : ''}`}
                onClick={() => set('accent', a.id)}
              >
                <i style={{ background: a.color }} aria-hidden="true" /> {a.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>Nombre *</span>
          <input
            type="text"
            autoComplete="name"
            placeholder="Tu nombre"
            maxLength={40}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </label>
        <label className="field">
          <span>Nivel educativo *</span>
          <select value={form.level} onChange={(e) => set('level', e.target.value)}>
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Carrera o grado *</span>
          <input
            type="text"
            placeholder="Ej. 3° Semestre · Educación"
            maxLength={60}
            value={form.career}
            onChange={(e) => set('career', e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-row">
            Meta diaria de estudio <b className="pill small">{form.daily_goal} min</b>
          </span>
          <input
            type="range"
            min="15"
            max="240"
            step="5"
            value={form.daily_goal}
            onChange={(e) => set('daily_goal', Number(e.target.value))}
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <hr />
        <div className="actions">
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar y continuar'} <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button type="button" className="btn-soft" onClick={() => go(existing ? 'app' : 'welcome')}>
            <ArrowLeft size={16} aria-hidden="true" /> {existing ? 'Volver al panel' : 'Volver al inicio'}
          </button>
        </div>

        <div className="extras">
          <button type="button" className="link-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={async () => {
              await signOut();
              go('welcome');
            }}
          >
            <LogOut size={16} aria-hidden="true" /> Cerrar sesión{user ? ` (${user.email})` : ''}
          </button>
        </div>
      </form>
    </div>
  );
}
