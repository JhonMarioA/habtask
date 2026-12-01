const pad = (n) => String(n).padStart(2, '0');

export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => toKey(new Date());

export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (k, n) => {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

// Semana de lunes a domingo que contiene la fecha k
export const weekDays = (k = today()) => {
  const dow = (parseKey(k).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(k, i - dow));
};

export const prettyDate = (k) =>
  parseKey(k).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

export const monthName = (d) =>
  d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });

// Racha: días consecutivos hasta hoy (si hoy aún no se marca, sigue viva desde ayer)
export function streakOf(days) {
  const set = new Set(days);
  let t = today();
  if (!set.has(t)) t = addDays(t, -1);
  let n = 0;
  while (set.has(t)) {
    n += 1;
    t = addDays(t, -1);
  }
  return n;
}
