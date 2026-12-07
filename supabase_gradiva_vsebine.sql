-- Brihta — Šola: povezave in strani z besedilom kot gradiva (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi v vsak predmet (tudi ploščico) brez kode dodati gradivo: datoteko (to je že
-- bilo, supabase_gradiva.sql), POVEZAVO (kartica z gumbom »Gremo!«) ali STRAN Z BESEDILOM, ki jo
-- napiše kar na strani. Obe novi vrsti sta vrstici v sola_gradiva_dodana (brez datoteke v shrambi;
-- »pot« je samo enoličen ključ <predmet>/<id>.povezava oz. .besedilo).
-- Objava/skrivanje, moduli, naslovi in vrstni red delujejo kot pri drugih gradivih.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_gradiva.sql in
-- supabase_predmeti_ploscice.sql. Varno za ponoven zagon.

alter table sola_gradiva_dodana add column if not exists url      text;
alter table sola_gradiva_dodana add column if not exists besedilo text;
alter table sola_gradiva_dodana add column if not exists opis     text;
alter table sola_gradiva_dodana add column if not exists emoji    text;

-- Seznam (javno) vrne še nova polja.
drop function if exists public.sola_gradiva_dodana();
create function public.sola_gradiva_dodana()
returns table(id uuid, predmet text, naslov text, vrsta text, pot text, ime_datoteke text, velikost bigint, datum timestamptz,
              url text, besedilo text, opis text, emoji text)
language sql stable security definer set search_path = public as $$
  select d.id, d.predmet, d.naslov, d.vrsta, d.pot, d.ime_datoteke, d.velikost, d.datum, d.url, d.besedilo, d.opis, d.emoji
    from sola_gradiva_dodana d order by d.datum desc;
$$;

-- Sme urejati gradiva predmeta: pri predmetu učitelja lastnik/sourednik, sicer vsak učitelj.
create or replace function public._sola_sme_gradivo(p_seja uuid, p_predmet text)
returns boolean language sql stable security definer set search_path = public as $$
  select case when p_predmet like 'u-%' then public._sola_tp_lastnik(p_seja, p_predmet)
              else public._sola_ucitelj(p_seja) is not null end;
$$;
revoke execute on function public._sola_sme_gradivo(uuid, text) from public, anon, authenticated;

-- Nova ali popravljena povezava / stran z besedilom. p_id NULL = novo. Vrne id ali NULL.
create or replace function public.sola_gradivo_vsebina(p_seja uuid, p_id uuid, p_predmet text, p_vrsta text,
                                                       p_naslov text, p_url text, p_besedilo text, p_opis text,
                                                       p_emoji text, p_objavljeno boolean)
returns uuid
language plpgsql security definer set search_path = public as $$
declare novi uuid := coalesce(p_id, gen_random_uuid()); pr text := p_predmet; vr text := p_vrsta;
begin
  if p_id is not null then
    select d.predmet, d.vrsta into pr, vr from sola_gradiva_dodana d where d.id = p_id;
    if pr is null or vr not in ('povezava', 'besedilo') then return null; end if;
  end if;
  if coalesce(pr, '') !~ '^[a-z0-9-]{2,40}$' or vr not in ('povezava', 'besedilo') then return null; end if;
  if not public._sola_sme_gradivo(p_seja, pr) then return null; end if;
  if coalesce(btrim(p_naslov), '') = '' or length(p_naslov) > 200 then return null; end if;
  if vr = 'povezava' and (coalesce(p_url, '') !~ '^https?://[^\s"<>]+$' or length(p_url) > 1000) then return null; end if;
  if vr = 'besedilo' and (coalesce(btrim(p_besedilo), '') = '' or length(p_besedilo) > 50000) then return null; end if;
  if length(coalesce(p_opis, '')) > 300 or length(coalesce(p_emoji, '')) > 16 then return null; end if;
  if p_id is null then
    insert into sola_gradiva_dodana (id, predmet, naslov, vrsta, pot, datum, url, besedilo, opis, emoji)
    values (novi, pr, btrim(p_naslov), vr, pr || '/' || novi || '.' || vr, now(),
            case when vr = 'povezava' then p_url end, case when vr = 'besedilo' then p_besedilo end,
            nullif(btrim(coalesce(p_opis, '')), ''), nullif(btrim(coalesce(p_emoji, '')), ''));
    insert into sola_gradiva_stanje (kljuc, objavljeno) values ('dodano:' || novi, coalesce(p_objavljeno, true))
    on conflict (kljuc) do update set objavljeno = excluded.objavljeno, posodobljeno = now();
  else
    update sola_gradiva_dodana
       set naslov = btrim(p_naslov),
           url = case when vr = 'povezava' then p_url end,
           besedilo = case when vr = 'besedilo' then p_besedilo end,
           opis = nullif(btrim(coalesce(p_opis, '')), ''), emoji = nullif(btrim(coalesce(p_emoji, '')), '')
     where id = p_id;
  end if;
  return novi;
end; $$;

grant execute on function public.sola_gradiva_dodana() to anon, authenticated;
grant execute on function public.sola_gradivo_vsebina(uuid, uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;

notify pgrst, 'reload schema';
