import { useEffect, useState } from 'react';
import { useApp } from './state';
import Welcome from './components/Welcome';
import Auth from './components/Auth';
import Profile from './components/Profile';
import Dashboard from './components/Dashboard';

export default function App() {
  const { ready, user, data, toast } = useApp();
  const [screen, setScreen] = useState('welcome');
  const [booted, setBooted] = useState(false);

  // Al abrir, si ya hay sesión y perfil, entra directo al panel
  useEffect(() => {
    if (ready && !booted) {
      setBooted(true);
      if (user) setScreen(data.profile ? 'app' : 'profile');
    }
  }, [ready, booted, user, data.profile]);

  // Si se cierra sesión desde dentro, vuelve al inicio
  useEffect(() => {
    if (booted && !user && (screen === 'app' || screen === 'profile')) setScreen('welcome');
  }, [booted, user, screen]);

  if (!ready) {
    return (
      <div className="splash" role="status" aria-live="polite">
        <span className="brand-mark">H</span>
        <p>Cargando…</p>
      </div>
    );
  }

  return (
    <>
      {screen === 'welcome' && <Welcome go={setScreen} />}
      {screen === 'auth' && <Auth go={setScreen} />}
      {screen === 'profile' && <Profile go={setScreen} />}
      {screen === 'app' && <Dashboard go={setScreen} />}
      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          {toast.msg}
        </div>
      )}
    </>
  );
}
