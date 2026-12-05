-- Vadba (predmeti učiteljev, u-…): po oddaji učenec pri zgrešenih vprašanjih vidi pravilni odgovor.
-- Od 5. 12. 2026 (Nino: brez tega učenci pri vadbi ugibajo, dokler ni vse zeleno).
--
-- sola_vaja_oddaj dobi stolpec "resitve": jsonb seznam, enako dolg kot ključ;
-- pri pravilno rešenem vprašanju je null, pri zgrešenem pa vnos iz ključa ({"t":…,"p":…}).
-- Velja SAMO za vadbo (predmet like 'u-%'). Pravi kvizi (sola_kviz_oddaj) rešitev ne vrnejo.
-- Stran deluje tudi pred zagonom te datoteke (stolpca ni, rešitev ne pokaže).
-- Zaženi v Supabase SQL Editor. Ponovni zagon ni škodljiv.

drop function if exists public.sola_vaja_oddaj(uuid, text, jsonb);

create function public.sola_vaja_oddaj(p_student uuid, p_kviz text, p_odgovori jsonb)
returns table(tocke int, vseh int, pravilni jsonb, najboljse int, poskusov int, resitve jsonb)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare k record; pr jsonb; t int; v int; res jsonb;
begin
  if not exists (select 1 from students s where s.id = p_student) then return; end if;
  select * into k from sola_kvizi
   where sola_kvizi.id = p_kviz and not skrit and predmet like 'u-%';
  if not found then return; end if;
  if jsonb_typeof(p_odgovori) <> 'array' or length(p_odgovori::text) > 50000 then return; end if;

  pr := public._sola_oceni(k.kljuc, p_odgovori);
  v  := jsonb_array_length(k.kljuc);
  select count(*) into t from jsonb_array_elements(pr) x where x = 'true'::jsonb;

  select coalesce(jsonb_agg(case when pr -> (e.i - 1)::int = 'true'::jsonb then 'null'::jsonb else e.x end order by e.i), '[]'::jsonb)
    into res
    from jsonb_array_elements(k.kljuc) with ordinality as e(x, i);

  insert into sola_oddaje as o (kviz_id, student_id, odgovori, pravilni, tocke, vseh, poskusov)
  values (p_kviz, p_student, p_odgovori, pr, t, v, 1)
  on conflict (kviz_id, student_id) do update
     set poskusov = o.poskusov + 1,
         odgovori = case when excluded.tocke >= o.tocke then excluded.odgovori else o.odgovori end,
         pravilni = case when excluded.tocke >= o.tocke then excluded.pravilni else o.pravilni end,
         oddano   = case when excluded.tocke >= o.tocke then now() else o.oddano end,
         vseh     = excluded.vseh,
         tocke    = greatest(o.tocke, excluded.tocke);

  return query select t, v, pr, o.tocke, o.poskusov, res from sola_oddaje o
                where o.kviz_id = p_kviz and o.student_id = p_student;
end; $$;

grant execute on function public.sola_vaja_oddaj(uuid, text, jsonb) to anon, authenticated;
