import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './lib/backend';
import { friendly } from './lib/errors';
import { today } from './lib/dates';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const EMPTY = { profile: null, tasks: [], habits: [], sessions: [] };
const DEFAULT_HABITS = [
  'Revisar pendientes al iniciar el día',
  'Completar 1 bloque sin distracciones',
  'Organizar apuntes antes de dormir',
];

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState(EMPTY);
  const [toast, setToast] = useState(null);
  const [accentOverride, setAccentOverride] = useState(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  const notify = useCallback((msg) => setToast({ msg, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('habtask:theme', theme);
    } catch {
      /* ignorado */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accentOverride || data.profile?.accent || 'carmesi';
  }, [accentOverride, data.profile]);

  const load = useCallback(async (u) => {
    const d = await api.loadAll(u);
    const full = { ...EMPTY, ...d, profile: d.profile || null };
    setData(full);
    return full;
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const u = await api.getUser();
        if (u) {
          setUser(u);
          await load(u);
        }
      } catch (e) {
        console.error(e);
      }
      setReady(true);
    })();
  }, [load]);

  /* ---------- Cuenta ---------- */
  const signIn = async (email, password) => {
    const r = await api.signIn(email, password);
    setUser(r.user);
    const d = await load(r.user);
    return d.profile ? 'app' : 'profile';
  };

  const signUp = async (email, password) => {
    const r = await api.signUp(email, password);
    if (r.needsConfirm) return { needsConfirm: true };
    setUser(r.user);
    await load(r.user);
    return { next: 'profile' };
  };

  const signOut = async () => {
    await api.signOut();
    setUser(null);
    setData(EMPTY);
    setAccentOverride(null);
  };

  /* ---------- Perfil ---------- */
  const saveProfile = async (p) => {
    const first = !data.profile;
    await api.saveProfile(user, p);
    setData((d) => ({ ...d, profile: p }));
    if (first && data.habits.length === 0) {
      const rows = [];
      for (const title of DEFAULT_HABITS) {
        rows.push(await api.insert('habits', user, { title, days: [] }));
      }
      setData((d) => ({ ...d, habits: [...d.habits, ...rows] }));
    }
  };

  /* ---------- Utilidades de datos ---------- */
  const guard = async (fn, msg = 'No se pudo completar la acción.') => {
    try {
      return await fn();
    } catch (e) {
      console.error(e);
      notify(friendly(e) || msg);
      return null;
    }
  };

  const optimistic = async (key, table, id, patch) => {
    const prev = data[key].find((x) => x.id === id);
    setData((d) => ({ ...d, [key]: d[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
    try {
      await api.update(table, id, patch);
    } catch (e) {
      console.error(e);
      notify('No se pudo guardar el cambio.');
      setData((d) => ({ ...d, [key]: d[key].map((x) => (x.id === id ? prev : x)) }));
    }
  };

  const removeRow = async (key, table, id) => {
    const prev = data[key];
    setData((d) => ({ ...d, [key]: d[key].filter((x) => x.id !== id) }));
    try {
      await api.remove(table, id);
    } catch (e) {
      console.error(e);
      notify('No se pudo eliminar.');
      setData((d) => ({ ...d, [key]: prev }));
    }
  };

  /* ---------- Tareas ---------- */
  const addTask = (title, due) =>
    guard(async () => {
      const row = await api.insert('tasks', user, { title, due, done: false });
      setData((d) => ({ ...d, tasks: [...d.tasks, row] }));
    });
  const toggleTask = (t) => optimistic('tasks', 'tasks', t.id, { done: !t.done });
  const removeTask = (id) => removeRow('tasks', 'tasks', id);

  /* ---------- Hábitos ---------- */
  const addHabit = (title) =>
    guard(async () => {
      const row = await api.insert('habits', user, { title, days: [] });
      setData((d) => ({ ...d, habits: [...d.habits, row] }));
    });
  const toggleHabit = (h) => {
    const t = today();
    const days = h.days.includes(t) ? h.days.filter((x) => x !== t) : [...h.days, t];
    return optimistic('habits', 'habits', h.id, { days });
  };
  const removeHabit = (id) => removeRow('habits', 'habits', id);

  /* ---------- Sesiones de enfoque ---------- */
  const logSession = (minutes, taskId) =>
    guard(async () => {
      const row = await api.insert('sessions', user, {
        task_id: taskId || null,
        minutes,
        day: today(),
      });
      setData((d) => ({ ...d, sessions: [...d.sessions, row] }));
    });

  const value = {
    user,
    ready,
    data,
    toast,
    notify,
    theme,
    toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    setAccentPreview: setAccentOverride,
    signIn,
    signUp,
    signOut,
    saveProfile,
    addTask,
    toggleTask,
    removeTask,
    addHabit,
    toggleHabit,
    removeHabit,
    logSession,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
