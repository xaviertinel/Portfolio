-- Mur de pixels partagé (projet Supabase « portfolio-livre-d-or »).
-- Un tableau de 64 × 40 cases. Lecture publique ; écriture uniquement via
-- pixel_put, qui vérifie la case, la couleur et un délai par visiteur.
-- Le jeton du visiteur n'est gardé que haché.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.pixels (
  x smallint not null check (x between 0 and 63),
  y smallint not null check (y between 0 and 39),
  c smallint not null check (c between 0 and 15),
  updated_at timestamptz not null default clock_timestamp(),
  primary key (x, y)
);
create index if not exists pixels_updated_at on public.pixels (updated_at);

create table if not exists public.pixel_painters (
  token_hash text primary key,
  last_at timestamptz not null,
  total integer not null default 0
);

alter table public.pixels enable row level security;
alter table public.pixel_painters enable row level security;
drop policy if exists "lecture publique" on public.pixels;
create policy "lecture publique" on public.pixels for select to anon, authenticated using (true);

revoke all on public.pixels from anon, authenticated;
revoke all on public.pixel_painters from anon, authenticated;
grant select (x, y, c, updated_at) on public.pixels to anon, authenticated;

create or replace function public.pixel_put(p_x int, p_y int, p_c int, p_token text)
returns timestamptz
language plpgsql security definer set search_path = public, extensions as $$
declare
  h text := encode(extensions.digest(p_token, 'sha256'), 'hex');
  prev timestamptz;
  now_ts timestamptz := clock_timestamp();
begin
  if p_x not between 0 and 63 or p_y not between 0 and 39 or p_c not between 0 and 15 then
    raise exception 'case ou couleur invalide';
  end if;
  if char_length(coalesce(p_token, '')) < 16 then
    raise exception 'jeton invalide';
  end if;
  select last_at into prev from public.pixel_painters where token_hash = h for update;
  if prev is not null and now_ts - prev < interval '4 seconds' then
    raise exception 'trop rapide';
  end if;
  insert into public.pixel_painters (token_hash, last_at, total) values (h, now_ts, 1)
    on conflict (token_hash) do update set last_at = now_ts, total = public.pixel_painters.total + 1;
  insert into public.pixels (x, y, c, updated_at) values (p_x, p_y, p_c, now_ts)
    on conflict (x, y) do update set c = excluded.c, updated_at = excluded.updated_at;
  return now_ts;
end;
$$;

revoke execute on function public.pixel_put(int, int, int, text) from public;
grant execute on function public.pixel_put(int, int, int, text) to anon, authenticated;
