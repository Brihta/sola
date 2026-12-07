-- Brihta — Šola: domača stran kot platno (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi domačo stran urejati brez kode: vrstni red kartic, skrij/pokaži,
-- ime, opis, ikona in barva vsake kartice (tudi Računalništvo, Fleksi, Moja besedila,
-- Programi in igre), čipi s povezavami in nove kartice s povezavami.
-- Vse je v ENI vrstici (jsonb »nastavitve«), ki jo bere vsak obiskovalec, spreminja pa
-- samo skrbnik (teachers.admin, supabase_racuni_uciteljev.sql).
--
-- Oblika nastavitev (piše jo stran, ne ročno):
--   { "red": ["racunalnistvo", "u-xxxxxxxx", "o:besedila", "k-xxxxxx", …],
--     "kartice": { "<ključ>": { "ime", "opis", "emoji", "barva", "skrito", "url", "povezave": [{ime, url, emoji}] } },
--     "nove": [ { "id": "k-xxxxxx", "ime", "opis", "emoji", "barva", "url", "povezave": […] } ] }
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_racuni_uciteljev.sql.
-- Varno za ponoven zagon.

create table if not exists sola_domov (
  id           int primary key default 1 check (id = 1),
  nastavitve   jsonb not null default '{}'::jsonb,
  posodobljeno timestamptz not null default now()
);
alter table sola_domov enable row level security;
insert into sola_domov (id) values (1) on conflict do nothing;

-- Branje: vsi (tudi brez prijave), ker je to videz domače strani.
create or replace function public.sola_domov()
returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select nastavitve from sola_domov where id = 1), '{}'::jsonb);
$$;

-- Ali je prijavljeni učitelj skrbnik (stran pokaže gumb »Uredi domačo stran«).
create or replace function public.sola_jaz_skrbnik(p_seja uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select public._sola_admin(p_seja) is not null;
$$;

-- Shrani: samo skrbnik.
create or replace function public.sola_domov_shrani(p_seja uuid, p_nastavitve jsonb)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if public._sola_admin(p_seja) is null then return false; end if;
  if p_nastavitve is null or jsonb_typeof(p_nastavitve) <> 'object' or length(p_nastavitve::text) > 200000 then return false; end if;
  update sola_domov set nastavitve = p_nastavitve, posodobljeno = now() where id = 1;
  return true;
end; $$;

grant execute on function public.sola_domov() to anon, authenticated;
grant execute on function public.sola_jaz_skrbnik(uuid) to anon, authenticated;
grant execute on function public.sola_domov_shrani(uuid, jsonb) to anon, authenticated;

notify pgrst, 'reload schema';
