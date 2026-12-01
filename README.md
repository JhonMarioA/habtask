# HabTask

App web para organizar tareas, sostener hábitos y estudiar en bloques enfocados.
React + Vite · Cuentas y datos en Supabase · Instalable (PWA) · Responsive · Modo oscuro.

## Qué incluye

- **Inicio → Cuenta → Perfil → Panel**, igual que tu prototipo de Marvel.
- **Login sencillo** con correo y contraseña (Supabase Auth).
- **Tareas** con fecha, filtros Hoy / Esta semana / Todas, puntos y botón para enfocarte en una tarea.
- **Barra de estudio** (25 / 45 / 60 min) siempre visible, con pausa, reinicio, barra de progreso, sonido y notificación al terminar, y el tiempo en la pestaña del navegador.
- **Hábitos** con racha global, racha por hábito y vista de los últimos 7 días.
- **Consejos** que cargan su tiempo en la barra de enfoque.
- **Calendario** mensual con puntos en los días con entregas.
- **Progreso semanal** (nuevo): minutos por día contra tu meta, días de meta cumplidos, tareas y hábitos.
- **Modo oscuro** (se recuerda) y **3 acentos** de color (Carmesí, Palo rosa, Clásico).
- **PWA**: se puede instalar en el celular y abrir como app.

## 1. Probarla en tu computador

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Sin configurar nada funciona en **modo demo**
(los datos se guardan solo en ese navegador; sirve para probar, no para producción).

Para abrirla desde tu celular en la misma red Wi-Fi: el comando `npm run dev` ya expone la red;
usa la dirección `Network` que muestra la terminal (ej. `http://192.168.1.20:5173`).

## 2. Conectar Supabase (cuentas reales y datos sincronizados)

1. Crea un proyecto gratis en https://supabase.com
2. Entra a **SQL Editor → New query**, pega todo el contenido de `supabase/schema.sql` y ejecútalo.
   Esto crea las tablas y las reglas de seguridad (cada persona solo ve sus propios datos).
3. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon public` key
4. Copia `.env.example` como `.env` y pega los dos valores:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
5. Reinicia `npm run dev`. Ahora el registro crea cuentas reales.

**Recomendado mientras desarrollas:** en **Authentication → Providers → Email** desactiva
"Confirm email" para no tener que confirmar cada correo de prueba. Si lo dejas activo, la app
avisa que debes revisar el correo antes de iniciar sesión.

> La `anon key` es pública por diseño; la seguridad la dan las reglas RLS del script SQL.
> Nunca uses la `service_role` key en este proyecto.

## 3. Publicar en Vercel o Netlify

Sube la carpeta a un repositorio de GitHub y luego:

**Vercel:** *Add New → Project* → elige el repositorio. Vercel detecta Vite solo.
**Netlify:** *Add new site → Import from Git* → el `netlify.toml` ya trae la configuración.

En ambos, antes de desplegar agrega las variables de entorno
`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Settings → Environment Variables).

Después del primer despliegue, en Supabase ve a **Authentication → URL Configuration** y pon
tu dirección pública (ej. `https://habtask.vercel.app`) en **Site URL**, para que los correos de
confirmación apunten bien.

## 4. Instalar como app

- **Android / Chrome / Edge:** botón "Instalar app" en la pantalla de inicio, o menú → *Instalar*.
- **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*.

## Notas

- El temporizador calcula el tiempo con la hora real, así que no se atrasa si cambias de pestaña.
  Los navegadores pueden retrasar la alarma si la pestaña lleva mucho tiempo en segundo plano;
  en el celular funciona mejor con la app instalada y abierta.
- Las notificaciones requieren permiso del navegador (se pide al pulsar *Iniciar* por primera vez).
- Los consejos de estudio son contenido general generado con IA.

## Estructura

```
src/
  App.jsx, main.jsx, state.jsx   # navegación, arranque y datos
  hooks.js                       # temporizador e instalación PWA
  lib/                           # backend (Supabase / local), fechas, estadísticas, alertas
  components/                    # pantallas y pestañas
  styles.css                     # estilos y temas
public/                          # manifest, service worker e íconos
supabase/schema.sql              # tablas y seguridad
```
