import { useEffect, useRef, useState } from 'react';

// Temporizador basado en la hora de fin (no se desfasa si la pestaña queda en segundo plano)
export function useTimer({ onComplete }) {
  const [minutes, setMinutes] = useState(25);
  const [status, setStatus] = useState('idle'); // idle | running | paused
  const [remaining, setRemaining] = useState(25 * 60);
  const endAt = useRef(0);
  const done = useRef(onComplete);
  done.current = onComplete;

  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        setStatus('idle');
        setRemaining(minutes * 60);
        done.current(minutes);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [status, minutes]);

  const start = () => {
    const secs = status === 'paused' ? remaining : minutes * 60;
    endAt.current = Date.now() + secs * 1000;
    setRemaining(secs);
    setStatus('running');
  };
  const pause = () => setStatus('paused');
  const reset = () => {
    setStatus('idle');
    setRemaining(minutes * 60);
  };
  const choose = (m) => {
    if (status !== 'idle') return false;
    setMinutes(m);
    setRemaining(m * 60);
    return true;
  };

  const total = minutes * 60;
  return {
    minutes,
    status,
    remaining,
    progress: status === 'idle' ? 0 : 1 - remaining / total,
    start,
    pause,
    reset,
    choose,
  };
}

export const fmtClock = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// Captura el evento de instalación de la PWA
export function useInstall() {
  const [evt, setEvt] = useState(null);
  useEffect(() => {
    const h = (e) => {
      e.preventDefault();
      setEvt(e);
    };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  return evt
    ? async () => {
        evt.prompt();
        await evt.userChoice;
        setEvt(null);
      }
    : null;
}
