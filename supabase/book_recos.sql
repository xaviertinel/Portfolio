-- Recommandations de livres envoyées depuis /bibliotheque (projet Supabase « portfolio-livre-d-or »).
-- Écriture par book_reco_add uniquement (5 par visiteur et 200 au total par jour).
-- Aucune lecture publique : les messages se lisent dans le tableau de bord Supabase.
create table if not exists public.book_recos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) between 2 and 500),
  token_hash text not null
);
create index if not exists book_recos_created_at on public.book_recos (created_at);
alter table public.book_recos enable row level security;
revoke all on public.book_recos from anon, authenticated;

create or replace function public.book_reco_add(p_message text, p_token text)
returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  m text := btrim(coalesce(p_message, ''));
  h text := encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
begin
  if char_length(coalesce(p_token, '')) < 16 then raise exception 'jeton invalide'; end if;
  if char_length(m) not between 2 and 500 then raise exception 'message invalide'; end if;
  if (select count(*) from public.book_recos where token_hash = h and created_at > now() - interval '1 day') >= 5
     or (select count(*) from public.book_recos where created_at > now() - interval '1 day') >= 200 then
    raise exception 'trop de messages';
  end if;
  insert into public.book_recos (message, token_hash) values (m, h);
end;
$$;
revoke execute on function public.book_reco_add(text, text) from public;
grant execute on function public.book_reco_add(text, text) to anon, authenticated;
