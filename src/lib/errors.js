const MAP = [
  ['Invalid login credentials', 'Correo o contraseña incorrectos.'],
  ['User already registered', 'Ese correo ya está registrado. Inicia sesión.'],
  ['Password should be at least', 'La contraseña debe tener al menos 6 caracteres.'],
  ['Email not confirmed', 'Confirma tu correo antes de iniciar sesión (revisa tu bandeja).'],
  ['Unable to validate email', 'El correo no es válido.'],
  ['rate limit', 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'],
  ['Failed to fetch', 'Sin conexión con el servidor. Revisa tu internet.'],
];

export function friendly(e) {
  const msg = (e && (e.message || String(e))) || '';
  const hit = MAP.find(([k]) => msg.toLowerCase().includes(k.toLowerCase()));
  return hit ? hit[1] : msg || 'Ocurrió un error inesperado.';
}
