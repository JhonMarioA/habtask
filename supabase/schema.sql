-- HabTask: ejecuta este script completo en Supabase -> SQL Editor -> New query

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  avatar text not null default '🎓',
  accent text not null default 'carmesi',
  level text not null default 'Universidad',
  career text not null default '',
  daily_goal int not null default 60,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  due date not null default current_date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  days jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  task_id uuid references public.tasks(id) on delete set null,
  minutes int not null check (minutes > 0),
  day date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_idx on public.tasks(user_id);
create index if not exists habits_user_idx on public.habits(user_id);
create index if not exists sessions_user_idx on public.sessions(user_id);

-- Seguridad: cada persona solo ve y modifica sus propios datos
alter table public.profiles enable row level security;
alter table public.tasks    enable row level security;
alter table public.habits   enable row level security;
alter table public.sessions enable row level security;

create policy "perfil propio" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "tareas propias" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habitos propios" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sesiones propias" on public.sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
