-- Brihta: Zemljevid sveta, igra »Čez meje« in vozila (svetovni-popotniki/js/zemljevid-popotnik.js)
--
-- KAJ: zbirka prečkanih mej, zvezdice današnje poti in najvišje doseženo vozilo gredo z učencem na vsako napravo. Brez lestvice, brez cekinov.
-- ZAPORA NA STREŽNIKU: dokler ni v tabeli sola_novosti datuma, od katerega je novost odprta, funkciji odgovorita samo preizkuševalcem
--   (album_testers, zdaj pik5). Vsem drugim vrneta {"ok": false, "zakaj": "zaprto"} in nič ne zapišeta.
--   Odprtje za vse:  update sola_novosti set od = now() where kljuc = 'popotnik';
-- NE SPREMINJA ničesar obstoječega: samo nove tabele in funkcije. Varno za ponoven zagon.

create table if not exists public.sola_novosti (
  kljuc text primary key check (kljuc ~ '^[a-z0-9_]{2,30}$'),
  od    timestamptz              -- null = samo preizkuševalci
);
alter table public.sola_novosti enable row level security;
revoke all on table public.sola_novosti from anon, authenticated;
insert into public.sola_novosti (kljuc, od) values ('popotnik', null) on conflict (kljuc) do nothing;

create or replace function public._sola_novost_odprta(p_kljuc text, p_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from sola_novosti n where n.kljuc = p_kljuc and n.od is not null and n.od <= now())
      or exists (select 1 from album_testers t where t.student_id = p_student);
$$;
revoke execute on function public._sola_novost_odprta(text, uuid) from public, anon, authenticated;

create table if not exists public.sola_zemljevid_popotnik (
  student_id   uuid primary key references public.students(id) on delete cascade,
  meje         text[] not null default '{}',          -- {"atsi", "czpl"}: kodi držav po abecedi
  dni          jsonb  not null default '{}'::jsonb,   -- {"2027-01-04": 3}: zvezdice današnje poti
  vozilo       smallint not null default 0 check (vozilo between 0 and 20),
  posodobljeno timestamptz not null default now()
);
alter table public.sola_zemljevid_popotnik enable row level security;
revoke all on table public.sola_zemljevid_popotnik from anon, authenticated;

-- Sprejme napredek naprave, ga združi s shranjenim (samo dodaja) in vrne vse.
create or replace function public.sola_zemljevid_popotnik(p_student uuid, p_stanje jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_m text[]; v_d jsonb; v_v int; v_nd jsonb; v_danes date := (now() at time zone 'Europe/Ljubljana')::date;
begin
  if p_student is null or not exists (select 1 from students s where s.id = p_student) then return jsonb_build_object('ok', false, 'zakaj', 'prijava'); end if;
  if not _sola_novost_odprta('popotnik', p_student) then return jsonb_build_object('ok', false, 'zakaj', 'zaprto'); end if;
  p_stanje := coalesce(p_stanje, '{}'::jsonb);
  if jsonb_typeof(p_stanje) <> 'object' or length(p_stanje::text) > 12000
     or jsonb_typeof(coalesce(p_stanje -> 'meje', '[]')) <> 'array' or jsonb_typeof(coalesce(p_stanje -> 'dni', '{}')) <> 'object' then
    return jsonb_build_object('ok', false, 'zakaj', 'oblika'); end if;
  insert into sola_zemljevid_popotnik (student_id) values (p_student) on conflict (student_id) do nothing;
  select z.meje, z.dni, z.vozilo into v_m, v_d, v_v from sola_zemljevid_popotnik z where z.student_id = p_student for update;
  select coalesce(array_agg(distinct t order by t), '{}') into v_m from (
    select unnest(v_m) t union select x from jsonb_array_elements_text(coalesce(p_stanje -> 'meje', '[]')) x) q
   where t ~ '^[a-z]{4}$' and left(t, 2) < right(t, 2);
  if cardinality(v_m) > 400 then return jsonb_build_object('ok', false, 'zakaj', 'prevec'); end if;
  -- današnja pot: samo zadnjih 60 dni, datum ne sme biti v prihodnosti, obvelja več zvezdic
  select coalesce(jsonb_object_agg(k, z), '{}'::jsonb) into v_nd from (
    select k, max(z) z from (
      select e.key k, (e.value::text)::int z from jsonb_each(v_d) e
      union all
      select e.key, (e.value::text)::int from jsonb_each(coalesce(p_stanje -> 'dni', '{}')) e
       where e.key ~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' and e.value::text in ('1', '2', '3')) a
     where k <= v_danes::text and k > (v_danes - 60)::text group by k) b;
  if coalesce(p_stanje ->> 'vozilo', '') ~ '^[0-9]{1,2}$' then v_v := greatest(v_v, least((p_stanje ->> 'vozilo')::int, 10)); end if;
  update sola_zemljevid_popotnik z set meje = v_m, dni = v_nd, vozilo = v_v, posodobljeno = now() where z.student_id = p_student;
  return jsonb_build_object('ok', true, 'meje', to_jsonb(v_m), 'dni', v_nd, 'vozilo', v_v);
end; $$;
revoke execute on function public.sola_zemljevid_popotnik(uuid, jsonb) from public;
grant execute on function public.sola_zemljevid_popotnik(uuid, jsonb) to anon, authenticated;

-- Preverjanje: mora vrniti true, true, prijava
select (select relrowsecurity from pg_class where oid = 'public.sola_zemljevid_popotnik'::regclass) as rls,
       (select relrowsecurity from pg_class where oid = 'public.sola_novosti'::regclass) as rls_novosti,
       public.sola_zemljevid_popotnik(null) ->> 'zakaj' as brez_prijave;
