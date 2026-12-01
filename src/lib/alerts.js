let ctx;

// Debe llamarse desde un gesto del usuario (clic en "Iniciar")
export function prepareAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    /* sin audio */
  }
}

export function beep() {
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.35, 0.7].forEach((t, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = i === 2 ? 880 : 660;
    g.gain.setValueAtTime(0.0001, now + t);
    g.gain.exponentialRampToValueAtTime(0.3, now + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start(now + t);
    o.stop(now + t + 0.32);
  });
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* sin vibración */
  }
}

export async function askNotifications() {
  if ('Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      /* ignorado */
    }
  }
}

export async function systemNotify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, { body, icon: '/icon-192.png', vibrate: [200, 100, 200] });
      return;
    }
    new Notification(title, { body, icon: '/icon-192.png' });
  } catch {
    /* ignorado */
  }
}
