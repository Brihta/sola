-- Brihta — Šola: Moja besedila, 2. del (stopnje pisanja, oddaja, merila, prepis, odziv na presojo)
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat), PO supabase_pisanje.sql.
-- Če kdaj znova poženeš supabase_pisanje.sql, nato VEDNO poženi še to datoteko.
-- 30. 12. 2026 (2. del): učni projekti iz knjižnice (ucni, ucni_nast, vodeno). Datoteko je zato treba pred objavo zagnati ZNOVA.
-- Datoteka samo dodaja: nobenega besedila, popravka ali presoje ne spremeni in ne izbriše.
-- Stara stran deluje tudi z novo bazo (funkcije vračajo vse, kar so prej, in še nekaj več).
--
-- Stopnje besedila (_sola_pis_faza):
--   prazno → pise → oddano (čaka učitelja) → popravlja (vrnjeno učencu) → oddano … → koncano
-- Oddaja NI zaklep: učenec lahko piše naprej. Ob vsaki oddaji se shrani posnetek (sola_pis_oddaje).

-- ── 1. Stolpci in tabele ──────────────────────────────────────────────────
alter table sola_pis_projekti add column if not exists vrsta    text not null default 'splosno'; -- vrsta besedila (pomoč, merila)
alter table sola_pis_projekti add column if not exists cilj     int;      -- želeno število besed (NULL = brez)
alter table sola_pis_projekti add column if not exists merila   jsonb;    -- merila uspešnosti: ["Besedilo ima naslov", …]
alter table sola_pis_projekti add column if not exists predloga jsonb;    -- prepis: {naslov, besedilo, vidna}
alter table sola_pis_projekti add column if not exists pomoc    boolean not null default true; -- pomočnik pri pisanju

-- Učni projekt iz knjižnice (pisanje-besedil/knjiznica/<ucni>.mjs). Vsebina je v datoteki, tukaj so samo izbire učitelja:
-- ucni_nast = {stopnja: 'polna'|'delna'|'samostojna', menjava: true/false, besede: ["…"], trditev: "…" (samo tehtnica), stopnje: {<učenec>: 'polna'|…}}
alter table sola_pis_projekti add column if not exists ucni      text;
alter table sola_pis_projekti add column if not exists ucni_nast jsonb;

alter table sola_pis_besedila add column if not exists vodeno    jsonb;       -- vodeno pisanje: {r: različica, korak, k: [kartice načrta], …}
alter table sola_pis_besedila add column if not exists nacrt     jsonb;       -- učenčev načrt: {vprašanje: odgovor}
alter table sola_pis_besedila add column if not exists oddano    timestamptz; -- zadnja oddaja
alter table sola_pis_besedila add column if not exists oddaj     int not null default 0; -- številka zadnje oddaje
alter table sola_pis_besedila add column if not exists samoocena jsonb;       -- {merila: {merilo: true/false}, ponos, naslednjic}
alter table sola_pis_besedila add column if not exists vrnjeno   timestamptz; -- učitelj je pregledal in vrnil
alter table sola_pis_besedila add column if not exists koncano   timestamptz; -- učitelj je označil kot končano
alter table sola_pis_besedila add column if not exists merila_u  jsonb;       -- učiteljeva ocena meril: {merilo: true/false}

create table if not exists sola_pis_oddaje (
  besedilo_id uuid not null references sola_pis_besedila(id) on delete cascade,
  st          int  not null,
  naslov      text not null default '',
  vsebina     jsonb not null,
  besedilo    text not null default '',
  besed       int  not null default 0,
  samoocena   jsonb,
  cas         timestamptz not null default now(),
  primary key (besedilo_id, st)
);
alter table sola_pis_oddaje enable row level security;
revoke all on sola_pis_oddaje from anon, authenticated; -- dostop samo prek funkcij

-- oznaka: z njo avtor odgovori na presojo, ne da bi izvedel, kdo jo je napisal.
alter table sola_pis_presoje add column if not exists oznaka    uuid not null default gen_random_uuid();
alter table sola_pis_presoje add column if not exists odziv     text;        -- 'hvala' / 'uporabljeno' / 'razmislek'
alter table sola_pis_presoje add column if not exists odziv_cas timestamptz;
create unique index if not exists sola_pis_presoje_oznaka on sola_pis_presoje (oznaka);

alter table sola_pis_ucitelji add column if not exists fraze jsonb; -- učiteljevi pogosti komentarji: ["…", …]

-- ── 2. Pomožne ────────────────────────────────────────────────────────────
create or replace function public._sola_pis_faza(b sola_pis_besedila)
returns text language sql immutable set search_path = public as $$
  select case
    when b.koncano is not null then 'koncano'
    when b.besed = 0 then 'prazno'
    when b.oddano is not null and (b.vrnjeno is null or b.oddano > b.vrnjeno) then 'oddano'
    when b.vrnjeno is not null or b.popravki is not null then 'popravlja'
    else 'pise' end;
$$;
revoke execute on function public._sola_pis_faza(sola_pis_besedila) from public, anon, authenticated;

create or replace function public._sola_pis_oddaje(p_besedilo uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('st', o.st, 'cas', o.cas, 'besed', o.besed, 'naslov', o.naslov,
                                               'besedilo', o.besedilo, 'samoocena', o.samoocena) order by o.st), '[]'::jsonb)
    from sola_pis_oddaje o where o.besedilo_id = p_besedilo;
$$;
revoke execute on function public._sola_pis_oddaje(uuid) from public, anon, authenticated;

-- Ali sme učenec to besedilo spreminjati (vidi projekt in projekt ni zaklenjen, ali je zanj odklenjen).
create or replace function public._sola_pis_sme(p_student uuid, p_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from sola_pis_besedila b join sola_pis_projekti p on p.id = b.projekt_id
                  where b.id = p_id and b.student_id = p_student and (not p.zaklenjen or b.odklenjen)
                    and public._sola_pis_vidi(p_student, p.id));
$$;
revoke execute on function public._sola_pis_sme(uuid, uuid) from public, anon, authenticated;

-- Stopnja pomoči za učenca: učiteljeva izbira zanj, sicer privzeta. Drugih učencev in njihovih stopenj učenec nikoli ne dobi.
create or replace function public._sola_pis_ucni_nast(p sola_pis_projekti, p_student uuid)
returns jsonb language sql immutable set search_path = public as $$
  select case when p.ucni is null then null else jsonb_build_object(
    'stopnja', coalesce(p.ucni_nast #>> array['stopnje', p_student::text], p.ucni_nast ->> 'stopnja', 'polna'),
    'menjava', coalesce((p.ucni_nast ->> 'menjava')::boolean, true),
    'trditev', p.ucni_nast -> 'trditev',
    'besede', coalesce(p.ucni_nast -> 'besede', '[]'::jsonb)) end;
$$;
revoke execute on function public._sola_pis_ucni_nast(sola_pis_projekti, uuid) from public, anon, authenticated;

-- ── 3. Za učence ──────────────────────────────────────────────────────────
create or replace function public.sola_pis_moji(p_student uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', p.id, 'ime', p.ime, 'opis', p.opis, 'presoja', p.presoja, 'popravi_sam', p.popravi_sam, 'ustvarjeno', p.ustvarjeno,
           'vrsta', p.vrsta, 'cilj', p.cilj, 'ucni', p.ucni,
           'zaklenjen', p.zaklenjen and not coalesce((select b.odklenjen from sola_pis_besedila b
                                                       where b.projekt_id = p.id and b.student_id = p_student), false),
           'ucitelj', public._sola_pis_ucitelj_ime(p.ucitelj_id),
           'besedilo', (select jsonb_build_object('id', b.id, 'naslov', b.naslov, 'besed', b.besed,
                                                  'posodobljeno', b.posodobljeno, 'urejal', b.urejal,
                                                  'komentar', b.komentar is not null and b.komentar <> '',
                                                  'faza', public._sola_pis_faza(b), 'oddano', b.oddano, 'oddaj', b.oddaj,
                                                  'koncano', b.koncano, 'popravki_cas', b.popravki ->> 'cas', 'korak', b.vodeno ->> 'korak',
                                                  'presoj', (select count(*) from sola_pis_presoje r
                                                              where r.besedilo_id = b.id and r.oddano is not null),
                                                  'novih_presoj', (select count(*) from sola_pis_presoje r
                                                              where r.besedilo_id = b.id and r.oddano is not null and r.odziv is null))
                          from sola_pis_besedila b where b.projekt_id = p.id and b.student_id = p_student),
           -- moji nasveti sošolcem v tem projektu: koliko sem jih oddal in koliko jih je avtorjem pomagalo
           'svetoval', (select jsonb_build_object('oddanih', count(r.oddano), 'pomagalo', count(*) filter (where r.odziv in ('hvala', 'uporabljeno')))
                          from sola_pis_presoje r join sola_pis_besedila b on b.id = r.besedilo_id
                         where b.projekt_id = p.id and r.ocenjevalec = p_student),
           'naloge', case when p.presoja then
                       (select jsonb_build_object('vseh', count(*), 'oddanih', count(r.oddano))
                          from sola_pis_presoje r join sola_pis_besedila b on b.id = r.besedilo_id
                         where b.projekt_id = p.id and r.ocenjevalec = p_student) end
         ) order by p.ustvarjeno desc), '[]'::jsonb)
    from sola_pis_projekti p
   where exists (select 1 from students s where s.id = p_student)
     and public._sola_pis_vidi(p_student, p.id);
$$;

create or replace function public.sola_pis_odpri(p_student uuid, p_projekt uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare b sola_pis_besedila; p sola_pis_projekti;
begin
  if not public._sola_pis_vidi(p_student, p_projekt) then return null; end if;
  select * into p from sola_pis_projekti where id = p_projekt;
  insert into sola_pis_besedila (projekt_id, student_id) values (p_projekt, p_student)
  on conflict (projekt_id, student_id) do nothing;
  select * into b from sola_pis_besedila where projekt_id = p_projekt and student_id = p_student;
  return jsonb_build_object(
    'projekt', jsonb_build_object('id', p.id, 'ime', p.ime, 'opis', p.opis, 'presoja', p.presoja, 'zaklenjen', p.zaklenjen and not b.odklenjen, 'popravi_sam', p.popravi_sam,
                                  'vrsta', p.vrsta, 'cilj', p.cilj, 'merila', coalesce(p.merila, '[]'::jsonb), 'pomoc', p.pomoc,
                                  'ucni', p.ucni, 'ucni_nast', public._sola_pis_ucni_nast(p, p_student),
                                  -- predlogo za prepis dobi učenec samo, če jo je učitelj pokazal
                                  'predloga', case when p.vrsta = 'prepis' and (p.predloga ->> 'vidna')::boolean then p.predloga end,
                                  'ucitelj', public._sola_pis_ucitelj_ime(p.ucitelj_id)),
    'id', b.id, 'naslov', b.naslov, 'vsebina', b.vsebina, 'verzija', b.verzija, 'urejal', b.urejal,
    'komentar', b.komentar, 'komentar_cas', b.komentar_cas, 'posodobljeno', b.posodobljeno, 'popravki', b.popravki,
    'nacrt', b.nacrt, 'vodeno', b.vodeno, 'faza', public._sola_pis_faza(b), 'oddano', b.oddano, 'oddaj', b.oddaj, 'samoocena', b.samoocena,
    'vrnjeno', b.vrnjeno, 'koncano', b.koncano, 'merila_u', b.merila_u, 'oddaje', public._sola_pis_oddaje(b.id),
    'presoje', (select coalesce(jsonb_agg(jsonb_build_object('oznaka', r.oznaka, 'zvezda1', r.zvezda1, 'zvezda2', r.zvezda2,
                                                             'zelja', r.zelja, 'oddano', r.oddano, 'odziv', r.odziv) order by r.oddano), '[]'::jsonb)
                  from sola_pis_presoje r where r.besedilo_id = b.id and r.oddano is not null));
end; $$;

-- Oddaja: posnetek besedila + samoocena. Enako besedilo kot ob zadnji oddaji ne naredi novega posnetka.
create or replace function public.sola_pis_oddaj(p_student uuid, p_id uuid, p_samoocena jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare b sola_pis_besedila; z sola_pis_oddaje; n int;
begin
  if not public._sola_pis_sme(p_student, p_id) then return jsonb_build_object('ok', false, 'napaka', 'ZAKLENJENO'); end if;
  if length(coalesce(p_samoocena::text, '')) > 6000 or (p_samoocena is not null and jsonb_typeof(p_samoocena) <> 'object') then
    return jsonb_build_object('ok', false, 'napaka', 'PREVELIKO');
  end if;
  select * into b from sola_pis_besedila where id = p_id for update;
  if b.besed = 0 then return jsonb_build_object('ok', false, 'napaka', 'PRAZNO'); end if;
  select * into z from sola_pis_oddaje where besedilo_id = p_id order by st desc limit 1;
  n := coalesce(z.st, 0);
  if z.st is not null and ((z.naslov = b.naslov and z.vsebina = b.vsebina) or n >= 30) then
    update sola_pis_oddaje set samoocena = p_samoocena, cas = now(), naslov = b.naslov, vsebina = b.vsebina,
           besedilo = b.besedilo, besed = b.besed where besedilo_id = p_id and st = n;
  else
    n := n + 1;
    insert into sola_pis_oddaje (besedilo_id, st, naslov, vsebina, besedilo, besed, samoocena)
    values (p_id, n, b.naslov, b.vsebina, b.besedilo, b.besed, p_samoocena);
  end if;
  update sola_pis_besedila set oddano = now(), oddaj = n, samoocena = p_samoocena, koncano = null where id = p_id;
  return jsonb_build_object('ok', true, 'oddaj', n);
end; $$;

-- Učenec si premisli, dokler učitelj besedila še ni vrnil ali končal (posnetki ostanejo).
create or replace function public.sola_pis_umakni(p_student uuid, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public._sola_pis_sme(p_student, p_id) then return false; end if;
  update sola_pis_besedila set oddano = null
   where id = p_id and koncano is null and oddano is not null and (vrnjeno is null or oddano > vrnjeno);
  return found;
end; $$;

create or replace function public.sola_pis_nacrt(p_student uuid, p_id uuid, p_nacrt jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_nacrt is null or jsonb_typeof(p_nacrt) <> 'object' or length(p_nacrt::text) > 8000
     or not public._sola_pis_sme(p_student, p_id) then return false; end if;
  update sola_pis_besedila set nacrt = p_nacrt where id = p_id;
  return found;
end; $$;

-- Vodeno pisanje: stanje korakov in kartic. r = številka različice; starejša različica (druga naprava) ne prepiše novejše.
create or replace function public.sola_pis_vodeno(p_student uuid, p_id uuid, p_stanje jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if p_stanje is null or jsonb_typeof(p_stanje) <> 'object' or jsonb_typeof(p_stanje -> 'r') is distinct from 'number'
     or length(p_stanje::text) > 40000 then return jsonb_build_object('ok', false, 'napaka', 'PREVELIKO'); end if;
  if not public._sola_pis_sme(p_student, p_id) then return jsonb_build_object('ok', false, 'napaka', 'ZAKLENJENO'); end if;
  select vodeno into v from sola_pis_besedila where id = p_id for update;
  if v is not null and (v ->> 'r')::numeric >= (p_stanje ->> 'r')::numeric then
    return jsonb_build_object('ok', false, 'napaka', 'STARO', 'stanje', v);
  end if;
  update sola_pis_besedila set vodeno = p_stanje where id = p_id;
  return jsonb_build_object('ok', true);
end; $$;

create or replace function public.sola_pis_naloge(p_student uuid, p_projekt uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', b.id, 'zap', r.zap, 'naslov', b.naslov, 'vsebina', b.vsebina, 'besed', b.besed,
           'zvezda1', r.zvezda1, 'zvezda2', r.zvezda2, 'zelja', r.zelja, 'oddano', r.oddano, 'odziv', r.odziv,
           'projekt', p.ime, 'opis', p.opis, 'vrsta', p.vrsta, 'ucni', p.ucni, 'merila', coalesce(p.merila, '[]'::jsonb)
         ) order by r.zap), '[]'::jsonb)
    from sola_pis_presoje r
    join sola_pis_besedila b on b.id = r.besedilo_id
    join sola_pis_projekti p on p.id = b.projekt_id
   where r.ocenjevalec = p_student and b.projekt_id = p_projekt and p.presoja
     and public._sola_pis_vidi(p_student, p_projekt);
$$;

-- Avtor odgovori sošolcu (anonimno v obe smeri).
create or replace function public.sola_pis_odziv(p_student uuid, p_oznaka uuid, p_odziv text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_odziv is null or p_odziv not in ('hvala', 'uporabljeno', 'razmislek') then return false; end if;
  update sola_pis_presoje r set odziv = p_odziv, odziv_cas = now()
    from sola_pis_besedila b
   where r.oznaka = p_oznaka and b.id = r.besedilo_id and b.student_id = p_student and r.oddano is not null
     and public._sola_pis_vidi(p_student, b.projekt_id);
  return found;
end; $$;

-- ── 4. Za učitelja ────────────────────────────────────────────────────────
create or replace function public.sola_pis_u_projekti(p_seja uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
            'id', p.id, 'ime', p.ime, 'opis', p.opis, 'razred', p.razred, 'presoja', p.presoja,
            'presoja_n', p.presoja_n, 'arhiviran', p.arhiviran, 'zaklenjen', p.zaklenjen, 'popravi_sam', p.popravi_sam, 'ustvarjeno', p.ustvarjeno,
            'vrsta', p.vrsta, 'ucni', p.ucni,
            'besedil', (select count(*) from sola_pis_besedila b where b.projekt_id = p.id and b.besed > 0),
            'faze', (select coalesce(jsonb_object_agg(f, n), '{}'::jsonb) from
                       (select public._sola_pis_faza(b) f, count(*) n from sola_pis_besedila b where b.projekt_id = p.id group by 1) q),
            'posodobljeno', (select max(b.posodobljeno) from sola_pis_besedila b where b.projekt_id = p.id)
          ) order by p.arhiviran, p.ustvarjeno desc), '[]'::jsonb)
     from sola_pis_projekti p
    where p.ucitelj_id is null or p.ucitelj_id = public._sola_ucitelj(p_seja));
end; $$;

-- Vrsta besedila, cilj, merila, predloga za prepis in pomočnik.
create or replace function public.sola_pis_u_nastavi(p_seja uuid, p_id uuid, p_vrsta text, p_cilj int, p_merila jsonb, p_predloga jsonb, p_pomoc boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null or not public._sola_pis_lastnik(p_seja, p_id) then return false; end if;
  if coalesce(p_vrsta, '') !~ '^[a-z]{1,20}$' or (p_cilj is not null and (p_cilj < 1 or p_cilj > 2000))
     or (p_merila is not null and (jsonb_typeof(p_merila) <> 'array' or jsonb_array_length(p_merila) > 10 or length(p_merila::text) > 3000))
     or (p_predloga is not null and (jsonb_typeof(p_predloga) <> 'object' or length(p_predloga::text) > 30000)) then return false; end if;
  update sola_pis_projekti set vrsta = p_vrsta, cilj = p_cilj, merila = p_merila, predloga = p_predloga, pomoc = coalesce(p_pomoc, true)
   where id = p_id;
  return found;
end; $$;

-- Projekt iz knjižnice: oznaka in učiteljeve izbire (p_ucni NULL = navaden projekt).
create or replace function public.sola_pis_u_ucni(p_seja uuid, p_id uuid, p_ucni text, p_nast jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null or not public._sola_pis_lastnik(p_seja, p_id) then return false; end if;
  if (p_ucni is not null and p_ucni !~ '^[a-z0-9-]{1,60}$')
     or (p_nast is not null and (jsonb_typeof(p_nast) <> 'object' or length(p_nast::text) > 20000
         or coalesce(p_nast ->> 'stopnja', 'polna') not in ('polna', 'delna', 'samostojna')
         or jsonb_typeof(coalesce(p_nast -> 'menjava', 'true')) <> 'boolean'
         or jsonb_typeof(coalesce(p_nast -> 'trditev', '""')) <> 'string' or length(p_nast ->> 'trditev') > 300
         or jsonb_typeof(coalesce(p_nast -> 'besede', '[]')) <> 'array'
         or jsonb_typeof(coalesce(p_nast -> 'stopnje', '{}')) <> 'object')) then return false; end if;
  update sola_pis_projekti set ucni = p_ucni, ucni_nast = p_nast where id = p_id;
  return found;
end; $$;

-- Napredek enega učenca: vsa njegova besedila v projektih tega učitelja (od najstarejšega).
create or replace function public.sola_pis_u_ucenec(p_seja uuid, p_student uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null then return null; end if;
  if not exists (select 1 from sola_pis_besedila b where b.student_id = p_student and public._sola_pis_lastnik(p_seja, b.projekt_id)) then return null; end if;
  return jsonb_build_object('ucenec', public._sola_pis_ime(p_student), 'besedila',
    (select coalesce(jsonb_agg(jsonb_build_object(
        'id', b.id, 'projekt_id', p.id, 'projekt', p.ime, 'vrsta', p.vrsta, 'cilj', p.cilj, 'arhiviran', p.arhiviran, 'naslov', b.naslov, 'besed', b.besed,
        'faza', public._sola_pis_faza(b), 'oddaj', b.oddaj, 'posodobljeno', b.posodobljeno, 'ustvarjeno', p.ustvarjeno,
        'merila', coalesce(p.merila, '[]'::jsonb), 'merila_u', b.merila_u, 'samoocena', b.samoocena,
        'prva', (select jsonb_build_object('besed', o.besed, 'cas', o.cas) from sola_pis_oddaje o where o.besedilo_id = b.id order by o.st limit 1),
        'popravki', case when b.popravki is null then null else jsonb_build_object('pred', b.popravki -> 'pred', 'po', b.popravki -> 'po') end
      ) order by p.ustvarjeno), '[]'::jsonb)
       from sola_pis_besedila b join sola_pis_projekti p on p.id = b.projekt_id
      where b.student_id = p_student and b.besed > 0 and public._sola_pis_lastnik(p_seja, p.id)));
end; $$;

-- Kopija projekta (nastavitve brez besedil), npr. za drug oddelek.
create or replace function public.sola_pis_u_podvoji(p_seja uuid, p_id uuid, p_ime text, p_razred text)
returns uuid language plpgsql security definer set search_path = public as $$
declare i uuid;
begin
  if not public._sola_pis_lastnik(p_seja, p_id) or btrim(coalesce(p_ime, '')) = '' or length(p_ime) > 120
     or length(coalesce(p_razred, '')) > 10 then return null; end if;
  insert into sola_pis_projekti (ime, opis, razred, popravi_sam, presoja_n, vrsta, cilj, merila, predloga, pomoc, ucni, ucni_nast, ucitelj_id)
  select btrim(p_ime), opis, nullif(upper(btrim(coalesce(p_razred, ''))), ''), popravi_sam, presoja_n, vrsta, cilj, merila, predloga, pomoc,
         ucni, ucni_nast - 'stopnje', public._sola_ucitelj(p_seja)
    from sola_pis_projekti where id = p_id
  returning id into i;
  return i;
end; $$;

create or replace function public.sola_pis_u_projekt(p_seja uuid, p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null then return null; end if;
  return (select jsonb_build_object(
            'id', p.id, 'ime', p.ime, 'opis', p.opis, 'razred', p.razred, 'presoja', p.presoja,
            'presoja_n', p.presoja_n, 'arhiviran', p.arhiviran, 'zaklenjen', p.zaklenjen, 'popravi_sam', p.popravi_sam,
            'vrsta', p.vrsta, 'cilj', p.cilj, 'merila', coalesce(p.merila, '[]'::jsonb), 'predloga', p.predloga, 'pomoc', p.pomoc,
            'ucni', p.ucni, 'ucni_nast', p.ucni_nast,
            'ucitelj_id', p.ucitelj_id, 'ucitelj', public._sola_pis_ucitelj_ime(p.ucitelj_id),
            'moj', p.ucitelj_id is not distinct from public._sola_ucitelj(p_seja),
            'razdeljeno', exists (select 1 from sola_pis_presoje r join sola_pis_besedila b on b.id = r.besedilo_id
                                   where b.projekt_id = p.id),
            -- učenci razreda, ki projekta še niso odprli (samo, če je razred določen)
            'niso_zaceli', case when coalesce(p.razred, '') = '' then '[]'::jsonb else
              (select coalesce(jsonb_agg(public._sola_pis_ime(s.id)), '[]'::jsonb) from students s
                where public.razred_na_dan(s.letnik, s.oddelek, current_date) like p.razred || '%'
                  and not exists (select 1 from sola_pis_besedila b where b.projekt_id = p.id and b.student_id = s.id)) end,
            'besedila', (select coalesce(jsonb_agg(jsonb_build_object(
                           'id', b.id, 'ucenec', public._sola_pis_ime(b.student_id), 'naslov', b.naslov,
                           'besed', b.besed, 'posodobljeno', b.posodobljeno, 'urejal', b.urejal,
                           'popravljeno', b.popravki is not null,
                           'komentar', b.komentar is not null and b.komentar <> '',
                           'faza', public._sola_pis_faza(b), 'oddano', b.oddano, 'oddaj', b.oddaj, 'vrnjeno', b.vrnjeno,
                           'popravki_cas', b.popravki ->> 'cas', 'samoocena', b.samoocena,
                           'korak', b.vodeno ->> 'korak', 'stopnja', b.vodeno ->> 'stopnja', 'merila_u', b.merila_u,
                           'prejetih', (select count(r.oddano) from sola_pis_presoje r where r.besedilo_id = b.id),
                           'dodeljenih', (select count(*) from sola_pis_presoje r where r.besedilo_id = b.id),
                           'napisal', (select count(r.oddano) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
                                        where x.projekt_id = p.id and r.ocenjevalec = b.student_id),
                           'naj_napise', (select count(*) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
                                           where x.projekt_id = p.id and r.ocenjevalec = b.student_id)
                         )), '[]'::jsonb)
                         from sola_pis_besedila b where b.projekt_id = p.id))
     from sola_pis_projekti p where p.id = p_id and public._sola_pis_lastnik(p_seja, p_id));
end; $$;

create or replace function public.sola_pis_u_besedila(p_seja uuid, p_ids uuid[])
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public._sola_ucitelj(p_seja) is null then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
            'id', b.id, 'projekt_id', b.projekt_id, 'ucenec', public._sola_pis_ime(b.student_id),
            'naslov', b.naslov, 'vsebina', b.vsebina, 'besedilo', b.besedilo, 'verzija', b.verzija, 'urejal', b.urejal,
            'besed', b.besed, 'komentar', b.komentar, 'komentar_cas', b.komentar_cas, 'posodobljeno', b.posodobljeno,
            'popravki', b.popravki, 'rezerva', b.rezerva - 'vsebina',
            'nacrt', b.nacrt, 'vodeno', b.vodeno, 'faza', public._sola_pis_faza(b), 'oddano', b.oddano, 'oddaj', b.oddaj, 'samoocena', b.samoocena,
            'vrnjeno', b.vrnjeno, 'koncano', b.koncano, 'merila_u', b.merila_u, 'oddaje', public._sola_pis_oddaje(b.id),
            'presoje', (select coalesce(jsonb_agg(jsonb_build_object(
                          'ocenjevalec', public._sola_pis_ime(r.ocenjevalec), 'zvezda1', r.zvezda1,
                          'zvezda2', r.zvezda2, 'zelja', r.zelja, 'oddano', r.oddano, 'odziv', r.odziv) order by r.oddano nulls last), '[]'::jsonb)
                        from sola_pis_presoje r where r.besedilo_id = b.id)
          )), '[]'::jsonb)
     from sola_pis_besedila b where b.id = any(p_ids) and public._sola_pis_lastnik(p_seja, b.projekt_id));
end; $$;

-- Stopnja za eno ali več besedil: 'vrni' (učenec popravlja), 'koncano', 'odpri' (ni več končano). Vrne število.
create or replace function public.sola_pis_u_faza(p_seja uuid, p_ids uuid[], p_faza text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if public._sola_ucitelj(p_seja) is null or p_faza not in ('vrni', 'koncano', 'odpri') then return null; end if;
  update sola_pis_besedila b
     set vrnjeno = case when p_faza = 'vrni' then now() else vrnjeno end,
         koncano = case when p_faza = 'koncano' then now() else null end
   where b.id = any(p_ids) and b.besed > 0 and public._sola_pis_lastnik(p_seja, b.projekt_id);
  get diagnostics n = row_count;
  return n;
end; $$;

-- Učiteljeva ocena meril: {merilo: true/false}.
create or replace function public.sola_pis_u_merila(p_seja uuid, p_id uuid, p_merila jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public._sola_pis_lastnik_b(p_seja, p_id) or p_merila is null or jsonb_typeof(p_merila) <> 'object'
     or length(p_merila::text) > 4000 then return false; end if;
  update sola_pis_besedila set merila_u = p_merila where id = p_id;
  return found;
end; $$;

-- Učiteljevi pogosti komentarji: p_fraze NULL samo vrne trenutne.
create or replace function public.sola_pis_u_fraze(p_seja uuid, p_fraze jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t uuid := public._sola_ucitelj(p_seja);
begin
  if t is null then return null; end if;
  if p_fraze is not null and jsonb_typeof(p_fraze) = 'array' and jsonb_array_length(p_fraze) <= 40 and length(p_fraze::text) <= 12000 then
    insert into sola_pis_ucitelji (teacher_id, ime, fraze) values (t, public._sola_pis_ucitelj_ime(t), p_fraze)
    on conflict (teacher_id) do update set fraze = excluded.fraze;
  end if;
  return coalesce((select fraze from sola_pis_ucitelji where teacher_id = t), '[]'::jsonb);
end; $$;

-- Presoja: doda besedila, ki so nastala po razdelitvi. Že napisane presoje in dodelitve ostanejo.
-- Vsak avtor dobi toliko tujih besedil, kot je nastavljeno, vsako besedilo pa vsaj toliko bralcev (če jih je dovolj).
create or replace function public.sola_pis_u_presoja_dopolni(p_seja uuid, p_id uuid)
returns int language plpgsql security definer set search_path = public as $$
declare k int; n int := 0; a record; c uuid;
begin
  if public._sola_ucitelj(p_seja) is null or not public._sola_pis_lastnik(p_seja, p_id) then return null; end if;
  select least(p.presoja_n, (select count(*) from sola_pis_besedila where projekt_id = p_id and besed > 0) - 1) into k
    from sola_pis_projekti p where p.id = p_id;
  if k < 1 then return 0; end if;
  -- 1. učenci, ki še nimajo dovolj besedil za branje: dobijo besedila z najmanj bralci
  for a in select b.id, b.student_id from sola_pis_besedila b where b.projekt_id = p_id and b.besed > 0 order by random() loop
    while (select count(*) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
            where x.projekt_id = p_id and r.ocenjevalec = a.student_id) < k loop
      select t.id into c from sola_pis_besedila t
       where t.projekt_id = p_id and t.besed > 0 and t.student_id <> a.student_id
         and not exists (select 1 from sola_pis_presoje r where r.besedilo_id = t.id and r.ocenjevalec = a.student_id)
       order by (select count(*) from sola_pis_presoje r where r.besedilo_id = t.id), random() limit 1;
      exit when c is null;
      insert into sola_pis_presoje (besedilo_id, ocenjevalec, zap)
      values (c, a.student_id, 1 + (select count(*) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
                                     where x.projekt_id = p_id and r.ocenjevalec = a.student_id));
      n := n + 1; c := null;
    end loop;
  end loop;
  -- 2. besedila, ki imajo še vedno premalo bralcev: prebere jih učenec z najmanj nalogami
  for a in select b.id, b.student_id from sola_pis_besedila b where b.projekt_id = p_id and b.besed > 0 order by random() loop
    while (select count(*) from sola_pis_presoje r where r.besedilo_id = a.id) < k loop
      select t.student_id into c from sola_pis_besedila t
       where t.projekt_id = p_id and t.besed > 0 and t.student_id <> a.student_id
         and not exists (select 1 from sola_pis_presoje r where r.besedilo_id = a.id and r.ocenjevalec = t.student_id)
       order by (select count(*) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
                  where x.projekt_id = p_id and r.ocenjevalec = t.student_id), random() limit 1;
      exit when c is null;
      insert into sola_pis_presoje (besedilo_id, ocenjevalec, zap)
      values (a.id, c, 1 + (select count(*) from sola_pis_presoje r join sola_pis_besedila x on x.id = r.besedilo_id
                             where x.projekt_id = p_id and r.ocenjevalec = c));
      n := n + 1; c := null;
    end loop;
  end loop;
  return n;
end; $$;

-- Izbrisana presoja izgubi tudi avtorjev odziv.
create or replace function public.sola_pis_u_presoja_pocisti(p_seja uuid, p_besedilo uuid, p_ocenjevalec uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public._sola_pis_lastnik_b(p_seja, p_besedilo) then return false; end if;
  update sola_pis_presoje set zvezda1 = null, zvezda2 = null, zelja = null, oddano = null, odziv = null, odziv_cas = null
   where besedilo_id = p_besedilo and ocenjevalec = p_ocenjevalec;
  return found;
end; $$;

-- ── 5. Dostop ─────────────────────────────────────────────────────────────
grant execute on function public.sola_pis_oddaj(uuid, uuid, jsonb) to anon;
grant execute on function public.sola_pis_umakni(uuid, uuid) to anon;
grant execute on function public.sola_pis_nacrt(uuid, uuid, jsonb) to anon;
grant execute on function public.sola_pis_odziv(uuid, uuid, text) to anon;
grant execute on function public.sola_pis_vodeno(uuid, uuid, jsonb) to anon;
grant execute on function public.sola_pis_u_ucni(uuid, uuid, text, jsonb) to anon;
grant execute on function public.sola_pis_u_ucenec(uuid, uuid) to anon;
grant execute on function public.sola_pis_u_nastavi(uuid, uuid, text, int, jsonb, jsonb, boolean) to anon;
grant execute on function public.sola_pis_u_podvoji(uuid, uuid, text, text) to anon;
grant execute on function public.sola_pis_u_faza(uuid, uuid[], text) to anon;
grant execute on function public.sola_pis_u_merila(uuid, uuid, jsonb) to anon;
grant execute on function public.sola_pis_u_fraze(uuid, jsonb) to anon;
grant execute on function public.sola_pis_u_presoja_dopolni(uuid, uuid) to anon;
notify pgrst, 'reload schema';
