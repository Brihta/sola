-- Brihta — Šola: kdo vidi predmet — »vidijo vsi (tudi brez prijave)« ali izbrani razredi (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi za vsak predmet in ploščico sam izbrati, ali ga vidijo vsi (tudi brez prijave,
-- kot Računalništvo) ali samo izbrani razredi. Vgrajeni predmeti in kartice domače strani imajo to
-- nastavitev v sola_domov (supabase_domov.sql), predmeti učiteljev v stolpcu »javno«.
--
-- Učinkovita vidnost predmeta učitelja: najbližji (sam ali nadrejeni), ki ima »javno« ali razrede;
-- javno = vsi, sicer njegovi razredi. Brez česar koli = nihče (kot doslej).
-- Učenec in obiskovalec dobita tudi nadrejene predmete vidnega (da prideta do njega), a s »vidno = false«:
-- v takem predmetu stran pokaže samo ploščice, ne gradiv.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_predmeti_ploscice.sql.
-- Varno za ponoven zagon.

alter table sola_tpredmeti add column if not exists javno boolean not null default false;

-- Ali je predmet (učinkovito) viden vsem.
create or replace function public._sola_tp_javno(p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select t.javno
                     from public._sola_tp_predniki(p_predmet) a join sola_tpredmeti t on t.id = a.id
                    where t.javno or cardinality(t.razredi) > 0
                    order by a.globina limit 1), false);
$$;
revoke execute on function public._sola_tp_javno(text) from public, anon, authenticated;

-- Učitelj: svoji in deljeni predmeti (še javno).
drop function if exists public.sola_tp_moji(uuid);
create function public.sola_tp_moji(p_seja uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int, javno boolean, vidno boolean)
language sql stable security definer set search_path = public as $$
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red, t.javno, true from sola_tpredmeti t
   where public._sola_tp_lastnik(p_seja, t.id)
   order by t.red, t.ustvarjeno;
$$;

-- Učenec: javni predmeti in predmeti njegovega razreda (+ nadrejeni s vidno = false).
drop function if exists public.sola_tp_ucenec(uuid);
create function public.sola_tp_ucenec(p_student uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int, javno boolean, vidno boolean)
language sql stable security definer set search_path = public as $$
  with recursive r as (select public.razred_na_dan(s.letnik, s.oddelek, current_date) as raz
                         from students s where s.id = p_student),
  vidni as (
    select t.id from sola_tpredmeti t, r
     where public._sola_tp_javno(t.id)
        or r.raz = any (public._sola_tp_razredi(t.id))
        or exists (select 1 from sola_kvizi k where k.predmet = t.id and not k.skrit and r.raz = any (k.razredi))
        or exists (select 1 from sola_naslovi n where n.predmet = t.id and n.vrsta = 'modul' and r.raz = any (n.razredi))),
  z_predniki as (
    select v.id, 0 as g from vidni v
    union
    select t.stars, z.g + 1 from sola_tpredmeti t join z_predniki z on t.id = z.id
     where t.stars is not null and z.g < 20)
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red, t.javno, t.id in (select v.id from vidni v)
    from sola_tpredmeti t
   where t.id in (select z.id from z_predniki z)
   order by t.red, t.ime;
$$;

-- Obiskovalec brez prijave: javni predmeti (+ nadrejeni s vidno = false).
create or replace function public.sola_tp_javni()
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int, javno boolean, vidno boolean)
language sql stable security definer set search_path = public as $$
  with recursive vidni as (select t.id from sola_tpredmeti t where public._sola_tp_javno(t.id)),
  z_predniki as (
    select v.id, 0 as g from vidni v
    union
    select t.stars, z.g + 1 from sola_tpredmeti t join z_predniki z on t.id = z.id
     where t.stars is not null and z.g < 20)
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red, t.javno, t.id in (select v.id from vidni v)
    from sola_tpredmeti t
   where t.id in (select z.id from z_predniki z)
   order by t.red, t.ime;
$$;

-- Shrani predmet / ploščico (še p_javno; NULL = ne spremeni).
drop function if exists public.sola_tp_shrani(uuid, text, text, text, int, text[], text);
create or replace function public.sola_tp_shrani(p_seja uuid, p_id text, p_ime text, p_emoji text,
                                                 p_barva int, p_razredi text[], p_stars text default null,
                                                 p_javno boolean default null)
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
    insert into sola_tpredmeti (id, ucitelj, ime, emoji, barva, razredi, stars, red, javno)
    values (novi, lastnik, btrim(p_ime), coalesce(nullif(p_emoji, ''), '📚'), coalesce(p_barva, 0),
            coalesce(p_razredi, '{}'), p_stars, r, coalesce(p_javno, false));
    return novi;
  end if;
  if not public._sola_tp_lastnik(p_seja, p_id) then return null; end if;
  update sola_tpredmeti
     set ime = btrim(p_ime), emoji = coalesce(nullif(p_emoji, ''), '📚'),
         barva = coalesce(p_barva, 0), razredi = coalesce(p_razredi, '{}'), javno = coalesce(p_javno, javno)
   where id = p_id;
  return case when found then p_id else null end;
end; $$;

-- Samo vidnost (gumb 👥 na pasu predmeta in pri urejanju domače strani).
create or replace function public.sola_tp_vidnost(p_seja uuid, p_id text, p_javno boolean, p_razredi text[])
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public._sola_tp_lastnik(p_seja, p_id) or coalesce(array_length(p_razredi, 1), 0) > 20 then return false; end if;
  update sola_tpredmeti set javno = coalesce(p_javno, false), razredi = coalesce(p_razredi, '{}') where id = p_id;
  return found;
end; $$;

grant execute on function public.sola_tp_moji(uuid) to anon, authenticated;
grant execute on function public.sola_tp_ucenec(uuid) to anon, authenticated;
grant execute on function public.sola_tp_javni() to anon, authenticated;
grant execute on function public.sola_tp_shrani(uuid, text, text, text, int, text[], text, boolean) to anon, authenticated;
grant execute on function public.sola_tp_vidnost(uuid, text, boolean, text[]) to anon, authenticated;

notify pgrst, 'reload schema';
