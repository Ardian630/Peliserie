-- Tabla de espacios compartidos
create table if not exists spaces (
  id         text primary key check (length(id) >= 24),
  name       text not null check (length(name) between 1 and 80),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Miembros de cada espacio
create table if not exists space_members (
  space_id     text not null references spaces(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 40),
  joined_at    timestamptz not null default now(),
  primary key (space_id, user_id)
);

-- Tabla de ítems
create table if not exists items (
  id          uuid primary key,
  space_id    text not null check (length(space_id) >= 24),
  source      text not null default 'tmdb' check (source in ('tmdb','manual')),
  tmdb_id     int,
  type        text not null check (type in ('movie','tv')),
  title       text not null check (length(title) between 1 and 200),
  year        int,
  poster_url  text,
  overview    text,
  status      text not null default 'pending'
              check (status in ('pending','watching','watched')),
  season      int,
  episode     int,
  ratings     jsonb not null default '{}',
  notes       text,
  added_at    timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists items_space_tmdb_uniq on items (space_id, tmdb_id) where tmdb_id is not null;
create index if not exists items_space_status_idx on items (space_id, status);

-- RLS
alter table spaces enable row level security;
alter table space_members enable row level security;
alter table items enable row level security;

-- Eliminar política anterior basada en x-space-id si existe
drop policy if exists "acceso por espacio" on items;

-- Políticas para spaces
create policy "ver espacios propios" on spaces
  for select to authenticated
  using (
    created_by = auth.uid()
    or exists (
      select 1 from space_members m
      where m.space_id = spaces.id and m.user_id = auth.uid()
    )
  );

create policy "crear espacios" on spaces
  for insert to authenticated
  with check (created_by = auth.uid());

-- Políticas para space_members
create policy "ver miembros de mis espacios" on space_members
  for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from space_members m
      where m.space_id = space_members.space_id and m.user_id = auth.uid()
    )
  );

create policy "unirse a un espacio" on space_members
  for insert to authenticated
  with check (user_id = auth.uid());

-- Políticas para items basadas en membresía
create policy "acceso a items de mis espacios" on items
  for all to authenticated
  using (
    exists (
      select 1 from space_members m
      where m.space_id = items.space_id and m.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from space_members m
      where m.space_id = items.space_id and m.user_id = auth.uid()
    )
  );
