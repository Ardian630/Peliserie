create table items (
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

create unique index items_space_tmdb_uniq on items (space_id, tmdb_id) where tmdb_id is not null;
create index items_space_status_idx on items (space_id, status);

alter table items enable row level security;

create policy "acceso por espacio" on items
  for all to anon
  using      (space_id = (current_setting('request.headers', true)::json ->> 'x-space-id'))
  with check (space_id = (current_setting('request.headers', true)::json ->> 'x-space-id'));
