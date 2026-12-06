-- Brihta — Šola: preimenuj in izbriši kviz v predmetu učitelja (gumba ✎ in 🗑 na seznamu)
--
-- ZAKAJ: učitelj je kviz lahko preimenoval ali odstranil samo tako, da ga je odprl
-- (✏️ Uredi kviz) ali skril. Zdaj ima na seznamu predmeta pri vsakem kvizu ✎ in 🗑.
--  - Preimenovanje spremeni samo naslov (in vrstico »Naslov:« v besedilu kviza, da ga
--    ✏️ Uredi kviz ne vrne na staro ime). Id ostane, zato ostanejo oddaje, slike, razredi.
--  - Brisanje je dokončno: z njim gredo oddaje, slike in igre v živo (on delete cascade),
--    kviz se odstrani iz razporeda, slike se uvrstijo za brisanje iz shrambe.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_predmeti_uciteljev.sql,
-- supabase_razpored.sql in supabase_kvizi_slike.sql. Varno za ponoven zagon.

create or replace function public.sola_tp_kviz_preimenuj(p_seja uuid, p_id text, p_naslov text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare pr text; n text := btrim(regexp_replace(coalesce(p_naslov, ''), '\s+', ' ', 'g'));
begin
  if n = '' or length(n) > 120 then return false; end if;
  select predmet into pr from sola_kvizi where id = p_id;
  if pr is null or not public._sola_tp_lastnik(p_seja, pr) then return false; end if;
  update sola_kvizi
     set naslov = n,
         vir = case when vir is null then null
                    when vir ~* '(^|\n)[ \t]*naslov[ \t]*:'
                      then regexp_replace(vir, '^[ \t]*naslov[ \t]*:.*$', 'Naslov: ' || replace(n, '\', '\\'), 'in')
                    else 'Naslov: ' || n || E'\n' || vir end
   where id = p_id;
  return true;
end; $$;

create or replace function public.sola_tp_kviz_izbrisi(p_seja uuid, p_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare pr text; k jsonb := to_jsonb('kviz:' || p_id);
begin
  select predmet into pr from sola_kvizi where id = p_id;
  if pr is null or not public._sola_tp_lastnik(p_seja, pr) then return false; end if;
  -- Slike so skupne znotraj predmeta (supabase_kvizi_slike_skupne.sql): sliko, ki jo kak drug kviz
  -- istega predmeta uporablja (vprašanje z enakim besedilom, brez lastne slike), prestavi na tisti kviz.
  update sola_kviz_slike s
     set kviz_id = (select o.id from sola_kvizi o
                     where o.predmet = pr and o.id <> p_id
                       and exists (select 1 from jsonb_array_elements(o.vprasanja) q where q->>'b' = s.besedilo)
                       and not exists (select 1 from sola_kviz_slike m where m.kviz_id = o.id and m.besedilo = s.besedilo)
                     order by o.id limit 1)
   where s.kviz_id = p_id
     and exists (select 1 from sola_kvizi o
                  where o.predmet = pr and o.id <> p_id
                    and exists (select 1 from jsonb_array_elements(o.vprasanja) q where q->>'b' = s.besedilo)
                    and not exists (select 1 from sola_kviz_slike m where m.kviz_id = o.id and m.besedilo = s.besedilo));
  -- Ostale slike iz shrambe: v vrsto za brisanje (kot sola_kviz_slika_odstrani).
  insert into sola_nalaganja (pot, dejanje)
    select s.pot, 'izbrisi' from sola_kviz_slike s where s.kviz_id = p_id and s.pot is not null
  on conflict do nothing;
  -- Iz razporeda (tudi iz modulov {"m": …, "v": [...]}).
  update sola_razpored r
     set red = coalesce((select jsonb_agg(case when jsonb_typeof(e) = 'object' and e ? 'v'
                                               then jsonb_set(e, '{v}', coalesce((select jsonb_agg(x) from jsonb_array_elements(e->'v') x where x <> k), '[]'::jsonb))
                                               else e end order by o)
                           from jsonb_array_elements(r.red) with ordinality t(e, o) where e <> k), '[]'::jsonb),
         posodobljeno = now()
   where r.predmet = pr;
  delete from sola_kvizi where id = p_id;
  return true;
end; $$;

grant execute on function public.sola_tp_kviz_preimenuj(uuid, text, text) to anon, authenticated;
grant execute on function public.sola_tp_kviz_izbrisi(uuid, text) to anon, authenticated;
