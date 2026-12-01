const TIPS = [
  { icon: '⚡', title: 'Regla de los 5 minutos', min: 25, text: 'Empieza por un paso mínimo sin exigir perfección. Romper el arranque frena la procrastinación.' },
  { icon: '🧠', title: 'Recuerdo activo (Active Recall)', min: 45, text: 'Cierra tus apuntes y anota lo que recuerdas antes de releer. Refuerza la memoria de largo plazo.' },
  { icon: '🎯', title: 'Un bloque, una materia', min: 60, text: 'Evita mezclar demasiados temas en un mismo bloque para mantener claridad mental.' },
  { icon: '📵', title: 'Celular lejos', min: 25, text: 'Deja el teléfono fuera de tu alcance durante el bloque. Si no lo ves, tienes menos tentación de revisarlo.' },
  { icon: '☕', title: 'Descansos de verdad', min: 25, text: 'Entre bloques, levántate, toma agua y mira lejos 5 minutos. Evita redes sociales en el descanso.' },
  { icon: '🗣️', title: 'Explícalo en voz alta', min: 45, text: 'Cuenta el tema como si se lo enseñaras a alguien. Donde te trabes, ahí debes repasar.' },
  { icon: '🌙', title: 'Planea la noche anterior', min: 25, text: 'Elige tu primera tarea de mañana antes de dormir. Arrancar sin decidir ahorra mucha energía.' },
  { icon: '🔁', title: 'Repaso espaciado', min: 25, text: 'Repasa a los 1, 3 y 7 días en vez de todo de una vez. Se recuerda más con menos tiempo.' },
];

export default function Tips({ onUse }) {
  return (
    <section>
      <h2>Consejos Breves</h2>
      <p className="sub">Toca un consejo para aplicar su tiempo en la barra de enfoque.</p>
      <ul className="list">
        {TIPS.map((t) => (
          <li key={t.title} className="tip">
            <div className="tip-head">
              <strong>
                <span aria-hidden="true">{t.icon}</span> {t.title}
              </strong>
              <button type="button" className="chip btn strong" onClick={() => onUse(t.min)}>
                Usar {t.min}m
              </button>
            </div>
            <p>{t.text}</p>
          </li>
        ))}
      </ul>
      <p className="note">✦ Contenido generado por IA</p>
    </section>
  );
}
