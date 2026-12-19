-- Livre d'or partagé. À exécuter une fois dans l'éditeur SQL de Supabase.
-- Lecture publique ; écriture et suppression uniquement via les deux fonctions,
-- la suppression exigeant le jeton secret gardé par l'auteur dans son navigateur.

create extension if not exists pgcrypto;

create table if not exists public.guestbook (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 40),
  ops jsonb not null check (pg_column_size(ops) < 900000),
  paper text not null default '#f7f3e8' check (paper ~ '^#[0-9a-fA-F]{6}$'),
  token_hash text not null
);

alter table public.guestbook enable row level security;
drop policy if exists "lecture publique" on public.guestbook;
create policy "lecture publique" on public.guestbook for select using (true);
-- Pas de policy insert/update/delete : tout passe par les fonctions ci-dessous.
revoke select (token_hash) on public.guestbook from anon, authenticated;

create or replace function public.guestbook_add(p_name text, p_ops jsonb, p_paper text, p_token text)
returns table (id uuid, name text, date timestamptz, ops jsonb, paper text)
language sql security definer set search_path = public as $$
  insert into guestbook (name, ops, paper, token_hash)
  values (left(p_name, 40), p_ops, p_paper, encode(digest(p_token, 'sha256'), 'hex'))
  returning guestbook.id, guestbook.name, guestbook.created_at, guestbook.ops, guestbook.paper;
$$;

create or replace function public.guestbook_remove(p_id uuid, p_token text)
returns void language sql security definer set search_path = public as $$
  delete from guestbook where id = p_id and token_hash = encode(digest(p_token, 'sha256'), 'hex');
$$;

grant execute on function public.guestbook_add(text, jsonb, text, text) to anon;
grant execute on function public.guestbook_remove(uuid, text) to anon;
