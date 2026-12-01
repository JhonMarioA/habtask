import { useState } from 'react';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { useApp } from '../state';
import { api } from '../lib/backend';
import { friendly } from '../lib/errors';

export default function Auth({ go }) {
  const { signIn, signUp } = useApp();
  const [mode, setMode] = useState('login'); // login | register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo válido.');
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    setBusy(true);
    try {
      if (mode === 'register') {
        const r = await signUp(email.trim(), password);
        if (r.needsConfirm) {
          setInfo('Te enviamos un correo para confirmar tu cuenta. Ábrelo y luego inicia sesión.');
          setMode('login');
        } else {
          go(r.next);
        }
      } else {
        go(await signIn(email.trim(), password));
      }
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <div className="shell">
      <header className="topbar">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="topbar-title">TU CUENTA</span>
        <button type="button" className="link-btn" onClick={() => go('welcome')}>
          <ArrowLeft size={16} aria-hidden="true" /> Inicio
        </button>
      </header>

      <form className="page" onSubmit={submit} noValidate>
        <span className="pill">PASO 1 · CUENTA</span>
        <h2>{isLogin ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
        <p className="sub">
          {isLogin ? 'Entra para ver tus tareas y hábitos.' : 'Solo necesitas un correo y una contraseña.'}
        </p>

        {api.mode === 'local' && (
          <p className="notice">
            <Info size={16} aria-hidden="true" />
            <span>Modo demostración: tus datos se guardan solo en este navegador.</span>
          </p>
        )}

        <label className="field">
          <span>Correo *</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Contraseña *</span>
          <input
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        {info && <p className="success" role="status">{info}</p>}

        <div className="actions">
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Un momento…' : isLogin ? 'Entrar' : 'Crear cuenta'} <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn-soft"
            onClick={() => {
              setMode(isLogin ? 'register' : 'login');
              setError('');
              setInfo('');
            }}
          >
            {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </form>
    </div>
  );
}
