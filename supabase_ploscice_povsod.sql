-- Brihta — Šola: ploščice tudi v vgrajenih predmetih in karticah s povezavami (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi isti meni ✏️ Uredi povsod (Računalništvo, Fleksi, njihovi razredi in sklopi,
-- Programi in igre, nove kartice s povezavami): Dodaj gradivo, Nov modul, Nova ploščica, Kdo vidi.
-- Gradiva in moduli so za te strani že delovali (predmet je njihov id, npr. »racunalnistvo«, »o-programi«,
-- »k-ab12cd«). Ta datoteka dovoli še ploščico (predmet učitelja) s »stars« = id vgrajene strani.
-- Tako ploščico naredi samo skrbnik; dobi vidnost, ki jo stran izbere ob nastanku (vgrajena vidnost je v
-- sola_domov, zato se ne podeduje sproti).
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_vidnost.sql. Varno za ponoven zagon.

-- Če supabase_vidnost.sql še ni zagnan, ta datoteka ne zadošča: najprej poženi tistega.
alter table sola_tpredmeti add column if not exists javno boolean not null default false;

-- »stars« ni več nujno predmet učitelja: lahko je id vgrajene strani.
alter table sola_tpredmeti drop constraint if exists sola_tpredmeti_stars_fkey;
alter table sola_tpredmeti drop constraint if exists sola_tpredmeti_stars_oblika;
alter table sola_tpredmeti add constraint sola_tpredmeti_stars_oblika check (stars is null or stars ~ '^[a-z0-9-]{2,40}$');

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
      if exists (select 1 from sola_tpredmeti where id = p_stars) then
        -- ploščica v predmetu učitelja
        if not public._sola_tp_lastnik(p_seja, p_stars) then return null; end if;
        if (select count(*) from public._sola_tp_predniki(p_stars)) >= 8 then return null; end if;
        select t.ucitelj into lastnik from sola_tpredmeti t where t.id = p_stars;
      else
        -- ploščica v vgrajeni strani (Računalništvo, Fleksi, kartica s povezavami): samo skrbnik
        if public._sola_admin(p_seja) is null or p_stars !~ '^[a-z0-9-]{2,40}$' or p_stars like 'u-%' then return null; end if;
      end if;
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

-- Učitelj: svoji in deljeni predmeti + vse ploščice v vgrajenih straneh (da jih vidijo vsi učitelji);
-- »urejam« pove, ali jih sme urejati (lastnik ali sourednik).
drop function if exists public.sola_tp_moji(uuid);
create function public.sola_tp_moji(p_seja uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[], stars text, red int, javno boolean, vidno boolean, urejam boolean)
language sql stable security definer set search_path = public as $$
  with recursive pod as (
    select t.id, 0 as g from sola_tpredmeti t where t.stars is not null and t.stars not like 'u-%'
    union
    select t.id, pod.g + 1 from sola_tpredmeti t join pod on t.stars = pod.id where pod.g < 20)
  select t.id, t.ime, t.emoji, t.barva, t.razredi, t.stars, t.red, t.javno, true, public._sola_tp_lastnik(p_seja, t.id)
    from sola_tpredmeti t
   where public._sola_ucitelj(p_seja) is not null
     and (public._sola_tp_lastnik(p_seja, t.id) or t.id in (select pod.id from pod))
   order by t.red, t.ustvarjeno;
$$;

-- Brisanje: brez tuje ključe ni več kaskade, zato izbriši vse ploščice v njej izrecno.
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
  delete from sola_tp_uredniki where predmet = any (ids);
  delete from sola_tpredmeti where id = any (ids);
  return true;
end; $$;

grant execute on function public.sola_tp_moji(uuid) to anon, authenticated;
grant execute on function public.sola_tp_shrani(uuid, text, text, text, int, text[], text, boolean) to anon, authenticated;
grant execute on function public.sola_tp_izbrisi(uuid, text) to anon, authenticated;

notify pgrst, 'reload schema';
