import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(url && key);

const uid = () =>
  (globalThis.crypto && crypto.randomUUID && crypto.randomUUID()) ||
  Math.random().toString(36).slice(2) + Date.now().toString(36);

/* ------------------------------------------------------------------ */
/* Backend en la nube (Supabase): cuentas reales + datos sincronizados  */
/* ------------------------------------------------------------------ */
function makeRemote() {
  const sb = createClient(url, key);
  const must = (r) => {
    if (r.error) throw r.error;
    return r.data;
  };
  return {
    mode: 'cloud',
    async getUser() {
      const { data } = await sb.auth.getSession();
      const u = data.session?.user;
      return u ? { id: u.id, email: u.email } : null;
    },
    async signUp(email, password) {
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) throw error;
      if (!data.session) return { needsConfirm: true };
      return { user: { id: data.user.id, email } };
    },
    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { user: { id: data.user.id, email } };
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async loadAll(user) {
      const [p, t, h, s] = await Promise.all([
        sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        sb.from('tasks').select('*').order('created_at'),
        sb.from('habits').select('*').order('created_at'),
        sb.from('sessions').select('*').order('created_at'),
      ]);
      return { profile: must(p), tasks: must(t), habits: must(h), sessions: must(s) };
    },
    async saveProfile(user, profile) {
      must(await sb.from('profiles').upsert({ id: user.id, ...profile }));
    },
    async insert(table, user, row) {
      return must(await sb.from(table).insert({ ...row, user_id: user.id }).select().single());
    },
    async update(table, id, patch) {
      must(await sb.from(table).update(patch).eq('id', id));
    },
    async remove(table, id) {
      must(await sb.from(table).delete().eq('id', id));
    },
  };
}

/* ------------------------------------------------------------------ */
/* Backend local (modo demo): todo queda en este navegador.            */
/* Solo para probar; la "contraseña" no es segura.                      */
/* ------------------------------------------------------------------ */
const DB_KEY = 'habtask:db';
const SESSION_KEY = 'habtask:session';

function weakHash(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i += 1) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function makeLocal() {
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY)) || { users: {}, data: {} };
    } catch {
      return { users: {}, data: {} };
    }
  };
  const write = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));
  const space = (db, id) => (db.data[id] ||= { profile: null, tasks: [], habits: [], sessions: [] });
  const tableKey = { tasks: 'tasks', habits: 'habits', sessions: 'sessions' };

  return {
    mode: 'local',
    async getUser() {
      const id = localStorage.getItem(SESSION_KEY);
      if (!id) return null;
      const db = read();
      const email = Object.keys(db.users).find((e) => db.users[e].id === id);
      return email ? { id, email } : null;
    },
    async signUp(email, password) {
      const db = read();
      const e = email.toLowerCase();
      if (db.users[e]) throw new Error('User already registered');
      const id = uid();
      db.users[e] = { id, pass: weakHash(password) };
      space(db, id);
      write(db);
      localStorage.setItem(SESSION_KEY, id);
      return { user: { id, email: e } };
    },
    async signIn(email, password) {
      const db = read();
      const e = email.toLowerCase();
      const u = db.users[e];
      if (!u || u.pass !== weakHash(password)) throw new Error('Invalid login credentials');
      localStorage.setItem(SESSION_KEY, u.id);
      return { user: { id: u.id, email: e } };
    },
    async signOut() {
      localStorage.removeItem(SESSION_KEY);
    },
    async loadAll(user) {
      return structuredClone(space(read(), user.id));
    },
    async saveProfile(user, profile) {
      const db = read();
      space(db, user.id).profile = profile;
      write(db);
    },
    async insert(table, user, row) {
      const db = read();
      const full = { id: uid(), created_at: new Date().toISOString(), ...row, user_id: user.id };
      space(db, user.id)[tableKey[table]].push(full);
      write(db);
      return full;
    },
    async update(table, id, patch) {
      const db = read();
      const uidKey = localStorage.getItem(SESSION_KEY);
      const list = space(db, uidKey)[tableKey[table]];
      const i = list.findIndex((x) => x.id === id);
      if (i >= 0) list[i] = { ...list[i], ...patch };
      write(db);
    },
    async remove(table, id) {
      const db = read();
      const uidKey = localStorage.getItem(SESSION_KEY);
      const sp = space(db, uidKey);
      sp[tableKey[table]] = sp[tableKey[table]].filter((x) => x.id !== id);
      write(db);
    },
  };
}

export const api = hasSupabase ? makeRemote() : makeLocal();
