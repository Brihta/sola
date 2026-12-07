-- 🎮 Igraj sam: vadba v obliki igre v živo, a samo za enega učenca (od 7. 12. 2026).
-- Nino: učenci so žalostni, ker sami ne morejo igrati v živo. Igra za enega ni prava igra v živo
-- (ni sošolcev, ni lestvice), zato strežnika skoraj ne obremeni: en klic na vprašanje.
-- Potrebuje supabase_vaja_izbor.sql (sola_vaja_izbor, sola_vaja_zacni, sola_vaja_oddaj).
--
-- Kako deluje:
--  * sola_vaja_igra_zacni: nov izbor vprašanj (prejšnji nedokončani poskus se pobriše).
--  * sola_vaja_igra_odgovori: oceni EN odgovor, si ga zapomni in vrne pravilni odgovor.
--    Na isto vprašanje se lahko odgovori samo enkrat (drugič vrne prvo oceno), zato učenec
--    ne more »tipati« pravilnih odgovorov.
--  * sola_vaja_igra_konec: odda zapomnjene odgovore kot običajno vadbo (shrani se najboljši rezultat).
--    Točke za hitrost (500 do 1000) so samo za zabavo na strani; učitelj vidi običajne točke vadbe.
-- Zaženi v Supabase SQL Editor. Ponovni zagon ni škodljiv.

alter table sola_vaja_izbor add column if not exists igra jsonb;

create or replace function public.sola_vaja_igra_zacni(p_student uuid, p_kviz text)
returns int[]
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from students s where s.id = p_student) then return null; end if;
  delete from sola_vaja_izbor x where x.kviz_id = p_kviz and x.student_id = p_student;
  return public.sola_vaja_zacni(p_student, p_kviz);
end; $$;

-- p_i = indeks vprašanja v ključu (od 0). Vrne {"ok": true/false, "resitev": {t, p}} ali null.
create or replace function public.sola_vaja_igra_odgovori(p_student uuid, p_kviz text, p_i int, p_odgovor jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare k record; iz int[]; ig jsonb; ok boolean;
begin
  if not exists (select 1 from students s where s.id = p_student) then return null; end if;
  select * into k from sola_kvizi
   where sola_kvizi.id = p_kviz and not skrit and predmet like 'u-%';
  if not found then return null; end if;
  if p_i is null or p_i < 0 or p_i >= jsonb_array_length(k.kljuc) then return null; end if;
  if length(coalesce(p_odgovor::text, '')) > 5000 then return null; end if;

  select x.izbor, coalesce(x.igra, '{}'::jsonb) into iz, ig from sola_vaja_izbor x
   where x.kviz_id = p_kviz and x.student_id = p_student;
  if iz is null or not (p_i = any(iz)) then return null; end if;

  if ig ? p_i::text then   -- že odgovorjeno: vrni prvo oceno
    return jsonb_build_object('ok', (ig -> p_i::text ->> 'ok')::boolean, 'resitev', k.kljuc -> p_i);
  end if;

  ok := coalesce((public._sola_oceni(jsonb_build_array(k.kljuc -> p_i),
                   jsonb_build_array(coalesce(p_odgovor, 'null'::jsonb))) ->> 0)::boolean, false);
  update sola_vaja_izbor x
     set igra = ig || jsonb_build_object(p_i::text, jsonb_build_object('o', coalesce(p_odgovor, 'null'::jsonb), 'ok', ok))
   where x.kviz_id = p_kviz and x.student_id = p_student;
  return jsonb_build_object('ok', ok, 'resitev', k.kljuc -> p_i);
end; $$;

create or replace function public.sola_vaja_igra_konec(p_student uuid, p_kviz text)
returns table(tocke int, vseh int, pravilni jsonb, najboljse int, poskusov int, resitve jsonb)
language plpgsql security definer set search_path = public as $$
declare k record; ig jsonb; odg jsonb;
begin
  if not exists (select 1 from students s where s.id = p_student) then return; end if;
  select * into k from sola_kvizi
   where sola_kvizi.id = p_kviz and not skrit and predmet like 'u-%';
  if not found then return; end if;
  select x.igra into ig from sola_vaja_izbor x where x.kviz_id = p_kviz and x.student_id = p_student;
  if ig is null then return; end if;
  select coalesce(jsonb_agg(coalesce(ig -> (g.i::text) -> 'o', 'null'::jsonb) order by g.i), '[]'::jsonb) into odg
    from generate_series(0, jsonb_array_length(k.kljuc) - 1) as g(i);
  return query select * from public.sola_vaja_oddaj(p_student, p_kviz, odg);
end; $$;

grant execute on function public.sola_vaja_igra_zacni(uuid, text) to anon, authenticated;
grant execute on function public.sola_vaja_igra_odgovori(uuid, text, int, jsonb) to anon, authenticated;
grant execute on function public.sola_vaja_igra_konec(uuid, text) to anon, authenticated;
