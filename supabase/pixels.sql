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

-- ── Deuxième version (migration mur_de_pixels_grand_et_reserve) ──
-- Mur de 256 × 160 cases. Chaque visiteur a une réserve de 10 pixels qui
-- regagne un pixel toutes les 30 secondes. pixel_board renvoie tout le mur
-- en une chaîne (une lettre par case), pixel_stock la réserve du visiteur.

alter table public.pixels drop constraint if exists pixels_x_check;
alter table public.pixels drop constraint if exists pixels_y_check;
alter table public.pixels add constraint pixels_x_check check (x between 0 and 255);
alter table public.pixels add constraint pixels_y_check check (y between 0 and 159);
alter table public.pixel_painters add column if not exists charges double precision not null default 10;
drop function if exists public.pixel_put(int, int, int, text);

create or replace function public.pixel_left(h text, now_ts timestamptz)
returns double precision language sql stable set search_path = public as $$
  select coalesce((select least(10, charges + extract(epoch from (now_ts - last_at)) / 30.0)
                   from public.pixel_painters where token_hash = h), 10)
$$;
revoke execute on function public.pixel_left(text, timestamptz) from public, anon, authenticated;

create or replace function public.pixel_put(p_x int, p_y int, p_c int, p_token text)
returns json
language plpgsql security definer set search_path = public, extensions as $$
declare
  h text := encode(extensions.digest(p_token, 'sha256'), 'hex');
  now_ts timestamptz := clock_timestamp();
  avail double precision;
begin
  if p_x not between 0 and 255 or p_y not between 0 and 159 or p_c not between 0 and 15 then
    raise exception 'case ou couleur invalide';
  end if;
  if char_length(coalesce(p_token, '')) < 16 then
    raise exception 'jeton invalide';
  end if;
  perform 1 from public.pixel_painters where token_hash = h for update;
  avail := public.pixel_left(h, now_ts);
  if avail < 1 then
    raise exception 'plus de pixels';
  end if;
  insert into public.pixel_painters (token_hash, last_at, total, charges) values (h, now_ts, 1, avail - 1)
    on conflict (token_hash) do update set last_at = now_ts, total = public.pixel_painters.total + 1, charges = avail - 1;
  insert into public.pixels (x, y, c, updated_at) values (p_x, p_y, p_c, now_ts)
    on conflict (x, y) do update set c = excluded.c, updated_at = excluded.updated_at;
  return json_build_object('left', avail - 1, 't', now_ts);
end;
$$;
revoke execute on function public.pixel_put(int, int, int, text) from public;
grant execute on function public.pixel_put(int, int, int, text) to anon, authenticated;

create or replace function public.pixel_stock(p_token text)
returns json
language sql stable security definer set search_path = public, extensions as $$
  select json_build_object('left', public.pixel_left(encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex'), clock_timestamp()))
$$;
revoke execute on function public.pixel_stock(text) from public;
grant execute on function public.pixel_stock(text) to anon, authenticated;

create or replace function public.pixel_board()
returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'b', (select string_agg(coalesce(to_hex(p.c::int), '.'), '' order by g)
          from generate_series(0, 256 * 160 - 1) g
          left join public.pixels p on p.x = g % 256 and p.y = g / 256),
    't', (select max(updated_at) from public.pixels))
$$;
revoke execute on function public.pixel_board() from public;
grant execute on function public.pixel_board() to anon, authenticated;
