-- Slike pri vprašanjih: skupne znotraj predmeta (od 5. 12. 2026).
-- Nino: sliko doda v kvizu poglavja (npr. »NAR 6: 1 …«), pokaže pa se tudi v velikem mešanem preizkusu
-- istega predmeta, ki ima vprašanje s POPOLNOMA enakim besedilom.
--
-- sola_kviz_slike vrne najprej lastne slike kviza; za vprašanje brez lastne slike pa sliko iz drugega
-- kviza istega predmeta (najnovejšo), z iz_kviza = id tega kviza. Lastna slika ima vedno prednost.
-- Izposojene slike v tem kvizu ni mogoče odstraniti (pripada drugemu kvizu); stran namesto gumba
-- pove, od kod je. Zaženi v Supabase SQL Editor PO supabase_kvizi_slike.sql. Ponovni zagon ni škodljiv.

drop function if exists public.sola_kviz_slike(text);

create function public.sola_kviz_slike(p_kviz text)
returns table(besedilo text, pot text, vir text, iz_kviza text)
language sql stable security definer set search_path = public as $$
  select s.besedilo, s.pot, s.vir, null::text
    from sola_kviz_slike s where s.kviz_id = p_kviz
  union all
  select * from (
    select distinct on (s.besedilo) s.besedilo, s.pot, s.vir, s.kviz_id
      from sola_kviz_slike s
      join sola_kvizi o on o.id = s.kviz_id
      join sola_kvizi k on k.id = p_kviz and k.predmet = o.predmet
     where s.kviz_id <> p_kviz
       and not exists (select 1 from sola_kviz_slike m where m.kviz_id = p_kviz and m.besedilo = s.besedilo)
     order by s.besedilo, s.dodano desc
  ) izposojene;
$$;

grant execute on function public.sola_kviz_slike(text) to anon, authenticated;
