-- Brihta — Šola: ploščice v predmetih učiteljev (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi strani sestavljati brez kode. V predmetu (npr. »Angleščina«) z gumbom
-- ＋ Ploščica naredi podpredmet (npr. »Spelling«, »Reading«), v tem lahko spet ploščice itd.
-- Ploščica je navaden predmet učitelja (sola_tpredmeti) s stolpcem »stars«, zato ima vse,
-- kar ima predmet: module, naslove, kvize, razrede.
--
-- Pravila:
--   * Urejanje: lastnik ali sourednik predmeta ALI katerega koli nadrejenega predmeta.
--   * Brisanje: samo lastnik (ploščica dobi lastnika nadrejenega predmeta); izbriše tudi
--     vse ploščice v njej z njihovimi kvizi, moduli in naslovi.
--   * Razredi: ploščica brez razredov ima razrede nadrejenega predmeta (najbližjega z razredi).
--   * Učenec vidi ploščico, če je zanj kaj v njej, in vse nadrejene (da pride do nje).
--   * Vrstni red ploščic: stolpec »red« (učitelj jih premika z vlečenjem).
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_predmeti_souredniki.sql
-- in supabase_kvizi_razredi.sql. Varno za ponoven zagon.

-- ── 1. Stolpca ────────────────────────────────────────────────────────────
alter table sola_tpredmeti add column if not exists stars text references sola_tpredmeti(id) on delete cascade;
alter table sola_tpredmeti add column if not exists red int not null default 0;
create index if not exists sola_tpredmeti_stars on sola_tpredmeti (stars);

-- ── 2. Pomočniki ──────────────────────────────────────────────────────────
-- Predmet in vsi nadrejeni (globina = 0 je predmet sam).
create or replace function public._sola_tp_predniki(p_id text)
returns table(id text, ucitelj uuid, razredi text[], globina int)
language sql stable security definer set search_path = public as $$
  with recursive v as (
    select t.id, t.ucitelj, t.razredi, t.stars, 0 as globina from sola_tpredmeti t where t.id = p_id
    union all
    select t.id, t.ucitelj, t.razredi, t.stars, v.globina + 1
      from sola_tpredmeti t join v on t.id = v.stars where v.globina < 20)
  select v.id, v.ucitelj, v.razredi, v.globina from v;
$$;
revoke execute on function public._sola_tp_predniki(text) from public, anon, authenticated;

-- Lastnik ali sourednik predmeta ali katerega koli nadrejenega.
create or replace function public._sola_tp_lastnik(p_seja uuid, p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  with jaz as (select public._sola_ucitelj(p_seja) as u)
  select exists (select 1 from public._sola_tp_predniki(p_predmet) a, jaz
                  where a.ucitelj = jaz.u
                     or exists (select 1 from sola_tp_uredniki r where r.predmet = a.id and r.ucitelj = jaz.u));
$$;
revoke execute on function public._sola_tp_lastnik(uuid, text) from public, anon, authenticated;

-- Pravi lastnik predmeta ali katerega koli nadrejenega.
create or replace function public._sola_tp_pravi_lastnik(p_seja uuid, p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public._sola_tp_predniki(p_predmet) a
                  where a.ucitelj = public._sola_ucitelj(p_seja));
$$;
revoke execute on function public._sola_tp_pravi_lastnik(uuid, text) from public, anon, authenticated;

-- Učinkoviti razredi predmeta: svoji, sicer od najbližjega nadrejenega z razredi.
create or replace function public._sola_tp_razredi(p_predmet text)
returns text[] language sql stable security definer set search_path = public as $$
  select coalesce((select a.razredi from public._sola_tp_predniki(p_predmet) a
                    where cardinality(a.razredi) > 0 order by a.globina limit 1), '{}');
$$;
revoke execute on function public._sola_tp_razredi(text) from public, anon, authenticated;

-- Učinkoviti razredi kviza (kviz → modul → predmet → nadrejeni predmeti).
create or replace function public._sola_kviz_razredi(p_kviz text)
returns text[] language sql stable security definer set search_path = public as $$
  select coalesce(
    (select k.razredi from sola_kvizi k where k.id = p_kviz and cardinality(k.razredi) > 0),
    (select n.razredi
       from sola_kvizi k
       join sola_razpored r on r.predmet = k.predmet
       cross join lateral jsonb_array_elements(r.red) e
       join sola_naslovi n on n.id::text = e->>'m'
      where k.id = p_kviz and jsonb_typeof(e) = 'object'
        and (e->'v') ? ('kviz:' || k.id) and cardinality(n.razredi) > 0
      limit 1),
    (select public._sola_tp_razredi(k.predmet) from sola_kvizi k where k.id = p_kviz),
    '{}');
$$;
revoke execute on function public._sola_kviz_razredi(text) from public, anon, authenticated;

-- ── 3. Seznami (vrneta še stars in red) ───────────────────────────────────
drop function if exists public.sola_tp_moji(uuid);
create function public.sola_tp_moji(p_seja uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int)
language sql stable security definer set search_path = public as $$
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red from sola_tpredmeti t
   where public._sola_tp_lastnik(p_seja, t.id)
   order by t.red, t.ustvarjeno;
$$;

drop function if exists public.sola_tp_ucenec(uuid);
create function public.sola_tp_ucenec(p_student uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int)
language sql stable security definer set search_path = public as $$
  with recursive r as (select public.razred_na_dan(s.letnik, s.oddelek, current_date) as raz
                         from students s where s.id = p_student),
  vidni as (
    select t.id from sola_tpredmeti t, r
     where r.raz = any (public._sola_tp_razredi(t.id))
        or exists (select 1 from sola_kvizi k where k.predmet = t.id and not k.skrit and r.raz = any (k.razredi))
        or exists (select 1 from sola_naslovi n where n.predmet = t.id and n.vrsta = 'modul' and r.raz = any (n.razredi))),
  z_predniki as (
    select v.id, 0 as g from vidni v
    union
    select t.stars, z.g + 1 from sola_tpredmeti t join z_predniki z on t.id = z.id
     where t.stars is not null and z.g < 20)
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red
    from sola_tpredmeti t
   where t.id in (select z.id from z_predniki z)
   order by t.red, t.ime;
$$;

-- ── 4. Shrani (nov predmet, nova ploščica, urejanje) ──────────────────────
-- p_stars = nadrejeni predmet nove ploščice (pri urejanju se ne spremeni).
drop function if exists public.sola_tp_shrani(uuid, text, text, text, int, text[]);
create or replace function public.sola_tp_shrani(p_seja uuid, p_id text, p_ime text, p_emoji text,
                                                 p_barva int, p_razredi text[], p_stars text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare u uuid := public._sola_ucitelj(p_seja); novi text; lastnik uuid := u; r int := 0;
begin
  if u is null then return null; end if;
  if coalesce(btrim(p_ime), '') = '' or length(p_ime) > 60 then return null; end if;
  if length(coalesce(p_emoji, '')) > 16 or coalesce(array_length(p_razredi, 1), 0) > 20 then return null; end if;
  if p_id is null then
    if p_stars is not null then
      if not public._sola_tp_lastnik(p_seja, p_stars) then return null; end if;
      if (select count(*) from public._sola_tp_predniki(p_stars)) >= 8 then return null; end if;
      select t.ucitelj into lastnik from sola_tpredmeti t where t.id = p_stars;
      select coalesce(max(t.red), 0) + 1 into r from sola_tpredmeti t where t.stars = p_stars;
    end if;
    loop
      novi := 'u-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
      exit when not exists (select 1 from sola_tpredmeti where id = novi);
    end loop;
    insert into sola_tpredmeti (id, ucitelj, ime, emoji, barva, razredi, stars, red)
    values (novi, lastnik, btrim(p_ime), coalesce(nullif(p_emoji, ''), '📚'), coalesce(p_barva, 0),
            coalesce(p_razredi, '{}'), p_stars, r);
    return novi;
  end if;
  if not public._sola_tp_lastnik(p_seja, p_id) then return null; end if;
  update sola_tpredmeti
     set ime = btrim(p_ime), emoji = coalesce(nullif(p_emoji, ''), '📚'),
         barva = coalesce(p_barva, 0), razredi = coalesce(p_razredi, '{}')
   where id = p_id;
  return case when found then p_id else null end;
end; $$;

-- ── 5. Izbriši predmet z vsemi ploščicami v njem (samo lastnik) ───────────
create or replace function public.sola_tp_izbrisi(p_seja uuid, p_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare ids text[];
begin
  if not public._sola_tp_pravi_lastnik(p_seja, p_id) then return false; end if;
  with recursive d as (
    select t.id, 0 as g from sola_tpredmeti t where t.id = p_id
    union all
    select t.id, d.g + 1 from sola_tpredmeti t join d on t.stars = d.id where d.g < 20)
  select array_agg(d.id) into ids from d;
  delete from sola_kvizi where predmet = any (ids);
  delete from sola_naslovi where predmet = any (ids);
  delete from sola_razpored where predmet = any (ids);
  delete from sola_tpredmeti where id = p_id;   -- ploščice v njem gredo s kaskado
  return true;
end; $$;

-- ── 6. Vrstni red ploščic (vlečenje) ──────────────────────────────────────
create or replace function public.sola_tp_razvrsti(p_seja uuid, p_ids text[])
returns boolean
language plpgsql security definer set search_path = public as $$
declare i int;
begin
  if public._sola_ucitelj(p_seja) is null or coalesce(array_length(p_ids, 1), 0) > 200 then return false; end if;
  for i in 1 .. coalesce(array_length(p_ids, 1), 0) loop
    if public._sola_tp_lastnik(p_seja, p_ids[i]) then
      update sola_tpredmeti set red = i where id = p_ids[i];
    end if;
  end loop;
  return true;
end; $$;

-- ── 7. Pravice ────────────────────────────────────────────────────────────
grant execute on function public.sola_tp_moji(uuid) to anon, authenticated;
grant execute on function public.sola_tp_ucenec(uuid) to anon, authenticated;
grant execute on function public.sola_tp_shrani(uuid, text, text, text, int, text[], text) to anon, authenticated;
grant execute on function public.sola_tp_izbrisi(uuid, text) to anon, authenticated;
grant execute on function public.sola_tp_razvrsti(uuid, text[]) to anon, authenticated;

notify pgrst, 'reload schema';
