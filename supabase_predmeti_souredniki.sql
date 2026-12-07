-- Souredniki predmeta učitelja (od 7. 12. 2026)
-- Lastnik predmeta (npr. Nino, »Kvizko«) doda drugega učitelja z e-naslovom; ta vidi predmet
-- med svojimi in v njem ureja kvize, module in naslove kot lastnik. Brisanje predmeta in
-- urejanje sourednikov ostaneta samo lastniku.
-- Poženi po supabase_predmeti_uciteljev.sql. Ponovni zagon ne škodi.

create table if not exists sola_tp_uredniki (
  predmet text not null references sola_tpredmeti(id) on delete cascade,
  ucitelj uuid not null references teachers(id) on delete cascade,
  dodano  timestamptz not null default now(),
  primary key (predmet, ucitelj)
);
alter table sola_tp_uredniki enable row level security;

-- Lastnik ALI sourednik (uporabljajo ga vse funkcije za urejanje kvizov predmeta).
create or replace function public._sola_tp_lastnik(p_seja uuid, p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from sola_tpredmeti t
                  where t.id = p_predmet and t.ucitelj = public._sola_ucitelj(p_seja))
      or exists (select 1 from sola_tp_uredniki u
                  where u.predmet = p_predmet and u.ucitelj = public._sola_ucitelj(p_seja));
$$;
revoke execute on function public._sola_tp_lastnik(uuid, text) from public, anon, authenticated;

-- Samo pravi lastnik.
create or replace function public._sola_tp_pravi_lastnik(p_seja uuid, p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from sola_tpredmeti t
                  where t.id = p_predmet and t.ucitelj = public._sola_ucitelj(p_seja));
$$;
revoke execute on function public._sola_tp_pravi_lastnik(uuid, text) from public, anon, authenticated;

-- Moji predmeti: svoji in deljeni z mano.
create or replace function public.sola_tp_moji(p_seja uuid)
returns table(id text, ime text, emoji text, barva int, razredi text[])
language sql stable security definer set search_path = public as $$
  select t.id, t.ime, t.emoji, t.barva, t.razredi from sola_tpredmeti t
   where t.ucitelj = public._sola_ucitelj(p_seja)
      or exists (select 1 from sola_tp_uredniki u where u.predmet = t.id and u.ucitelj = public._sola_ucitelj(p_seja))
   order by t.ustvarjeno;
$$;

-- Sourednik sme spremeniti tudi ime, ikono in razrede predmeta (nov predmet je vedno svoj).
create or replace function public.sola_tp_shrani(p_seja uuid, p_id text, p_ime text, p_emoji text,
                                                 p_barva int, p_razredi text[])
returns text
language plpgsql security definer set search_path = public as $$
declare u uuid := public._sola_ucitelj(p_seja); novi text;
begin
  if u is null then return null; end if;
  if coalesce(btrim(p_ime), '') = '' or length(p_ime) > 60 then return null; end if;
  if length(coalesce(p_emoji, '')) > 16 or coalesce(array_length(p_razredi, 1), 0) > 20 then return null; end if;
  if p_id is null then
    loop
      novi := 'u-' || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
      exit when not exists (select 1 from sola_tpredmeti where id = novi);
    end loop;
    insert into sola_tpredmeti (id, ucitelj, ime, emoji, barva, razredi)
    values (novi, u, btrim(p_ime), coalesce(nullif(p_emoji, ''), '📚'), coalesce(p_barva, 0), coalesce(p_razredi, '{}'));
    return novi;
  end if;
  if not public._sola_tp_lastnik(p_seja, p_id) then return null; end if;
  update sola_tpredmeti
     set ime = btrim(p_ime), emoji = coalesce(nullif(p_emoji, ''), '📚'),
         barva = coalesce(p_barva, 0), razredi = coalesce(p_razredi, '{}')
   where id = p_id;
  return case when found then p_id else null end;
end; $$;

-- Brisanje predmeta: samo lastnik.
create or replace function public.sola_tp_izbrisi(p_seja uuid, p_id text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public._sola_tp_pravi_lastnik(p_seja, p_id) then return false; end if;
  delete from sola_kvizi where predmet = p_id;
  delete from sola_naslovi where predmet = p_id;
  delete from sola_razpored where predmet = p_id;
  delete from sola_tpredmeti where id = p_id;
  return true;
end; $$;

-- Skriti kvizi: tudi v deljenih predmetih.
create or replace function public.sola_tp_skriti_kvizi(p_seja uuid)
returns table(id text, predmet text, naslov text, opis text, vprasanj int, objavljeno timestamptz)
language sql stable security definer set search_path = public as $$
  select k.id, k.predmet, k.naslov, k.opis, jsonb_array_length(k.vprasanja), k.objavljeno
    from sola_kvizi k
   where k.skrit and k.predmet like 'u-%' and public._sola_tp_lastnik(p_seja, k.predmet);
$$;

-- Seznam: lastnik in souredniki predmeta (vidi ga lastnik in vsak sourednik).
create or replace function public.sola_tp_uredniki(p_seja uuid, p_predmet text)
returns table(email text, username text, lastnik boolean, jaz boolean)
language sql stable security definer set search_path = public as $$
  select x.email, x.username, x.lastnik, x.id = public._sola_ucitelj(p_seja)
    from (select te.id, te.email, te.username, true as lastnik, 0 as red
            from sola_tpredmeti t join teachers te on te.id = t.ucitelj where t.id = p_predmet
          union all
          select te.id, te.email, te.username, false, 1
            from sola_tp_uredniki u join teachers te on te.id = u.ucitelj where u.predmet = p_predmet) x
   where public._sola_tp_lastnik(p_seja, p_predmet)
   order by x.red, x.email;
$$;

-- Dodaj sourednika z e-naslovom (samo lastnik). Vrne OK / NI_LASTNIK / NI_UCITELJA / JAZ.
create or replace function public.sola_tp_urednik_dodaj(p_seja uuid, p_predmet text, p_email text)
returns text
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if not public._sola_tp_pravi_lastnik(p_seja, p_predmet) then return 'NI_LASTNIK'; end if;
  select id into v from teachers where lower(email) = lower(btrim(coalesce(p_email, ''))) limit 1;
  if v is null then return 'NI_UCITELJA'; end if;
  if v = public._sola_ucitelj(p_seja) then return 'JAZ'; end if;
  insert into sola_tp_uredniki (predmet, ucitelj) values (p_predmet, v) on conflict do nothing;
  return 'OK';
end; $$;

-- Odstrani sourednika (lastnik kogarkoli, sourednik samega sebe).
create or replace function public.sola_tp_urednik_odstrani(p_seja uuid, p_predmet text, p_email text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v uuid; jaz uuid := public._sola_ucitelj(p_seja);
begin
  if jaz is null then return false; end if;
  select id into v from teachers where lower(email) = lower(btrim(coalesce(p_email, ''))) limit 1;
  if v is null then return false; end if;
  if not (public._sola_tp_pravi_lastnik(p_seja, p_predmet) or v = jaz) then return false; end if;
  delete from sola_tp_uredniki where predmet = p_predmet and ucitelj = v;
  return found;
end; $$;

grant execute on function public.sola_tp_moji(uuid) to anon, authenticated;
grant execute on function public.sola_tp_shrani(uuid, text, text, text, int, text[]) to anon, authenticated;
grant execute on function public.sola_tp_izbrisi(uuid, text) to anon, authenticated;
grant execute on function public.sola_tp_skriti_kvizi(uuid) to anon, authenticated;
grant execute on function public.sola_tp_uredniki(uuid, text) to anon, authenticated;
grant execute on function public.sola_tp_urednik_dodaj(uuid, text, text) to anon, authenticated;
grant execute on function public.sola_tp_urednik_odstrani(uuid, text, text) to anon, authenticated;
