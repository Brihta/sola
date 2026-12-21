-- Brihta — Šola: slike iger na domači strani (razdelek »🎮 Igraj in vadi«, od 21. 12. 2026)
--
-- ZAKAJ: Nino na domači strani sam dodaja in ureja igre (＋ Dodaj igro, ✎), vsaki
-- lahko naloži sliko (posnetek zaslona). Seznam iger je v sola_domov.nastavitve
-- (»igre«, supabase_domov.sql), slike v javni shrambi »sola-gradiva« pod
-- igre/<uuid>.jpg (stran jih pred nalaganjem pomanjša na največ 800 px, JPG).
-- Nalaganje in brisanje uporabljata iste kratkotrajne dovolilnice kot gradiva
-- (sola_nalaganja, supabase_gradiva.sql). Smeta samo skrbnika (teachers.admin).
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_gradiva.sql,
-- supabase_racuni_uciteljev.sql in supabase_domov.sql. Varno za ponoven zagon.

-- Korak 1: vrne pot, na katero sme stran v 15 minutah naložiti sliko igre.
create or replace function public.sola_igra_slika_zacni(p_seja uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare p text;
begin
  if public._sola_admin(p_seja) is null then return null; end if;
  delete from sola_nalaganja where potece < now();
  p := 'igre/' || gen_random_uuid()::text || '.jpg';
  insert into sola_nalaganja (pot, dejanje) values (p, 'nalozi');
  return p;
end; $$;

-- Slika, ki je ne uporablja nobena igra več: dovolilnica za brisanje iz shrambe.
create or replace function public.sola_igra_slika_izbrisi(p_seja uuid, p_pot text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if public._sola_admin(p_seja) is null then return false; end if;
  if coalesce(p_pot, '') !~ '^igre/[0-9a-f-]{36}\.jpg$' then return false; end if;
  insert into sola_nalaganja (pot, dejanje) values (p_pot, 'izbrisi') on conflict do nothing;
  return true;
end; $$;

grant execute on function public.sola_igra_slika_zacni(uuid) to anon, authenticated;
grant execute on function public.sola_igra_slika_izbrisi(uuid, text) to anon, authenticated;

notify pgrst, 'reload schema';
