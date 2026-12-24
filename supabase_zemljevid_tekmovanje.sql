-- Brihta: tekmovanje na zemljevidu sveta (svetovni-popotniki/zemljevid-igra.html, gumb »🏆 Tekmovanje«)
--
-- KAJ: vožnja na čas. Igra pokaže ime države, otrok jo klikne, ura teče, dokler ne najde vseh držav
-- območja (ena celina ali Cel svet). Napačen klik +3 s, po treh napakah na isti državi še +10 s.
-- Rezultat je čas s kaznimi v milisekundah (igra ga zaokroži na desetinko sekunde).
--
-- LESTVICA: samo prijavljeni učenci Brihte (isti računi kot v Brihta-MAT in Šoli, tabela students).
--   • Shrani se VSAK poskus (za statistiko), na lestvici pa je vsak otrok samo enkrat, z najboljšim
--     časom na območju (distinct on, kot v matematika/supabase_lestvica.sql).
--   • Dva zavihka: Moj razred in Cela šola (razred iz računov učencev, razred_ali_obisk).
--   • Prikaz: prvih 10 in vedno še mesto otroka, ki gleda, in mesto tik pred njim.
--   • Svetovni pokal (Cel svet, 197 držav) se odklene, ko ima otrok končano tekmo na vseh 6 celinah.
--
-- ZAŠČITA (kot pri zastavah, supabase_zastave.sql):
--   • Tabela ima RLS brez politik: z javnim ključem ni neposrednega branja ali pisanja.
--   • Pisanje samo prek sola_zemljevid_shrani (security definer). Ta preveri, da učenec obstaja,
--     da je število držav pravo za območje, da čas ni pod 0,4 s na državo, da je Svetovni pokal
--     odklenjen in da med dvema shranjenima tekmama ni minilo manj časa, kot bi tekma najmanj trajala.
--   • Lestvica vrne samo uporabniško ime (npr. abc1), emoji in čas, NIKOLI pravega imena ali razreda
--     (Nino, 24. 12. 2026: ime učenca z razredom se nikoli ne objavi). Stolpec razred ostane prazen.
--
-- Če se v igri spremeni seznam držav (js/igra-podatki.js), popravi števila v _sola_zemljevid_drzav.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon.

-- ── 1. Tabela poskusov ─────────────────────────────────────────────────────
create table if not exists sola_zemljevid_tekme (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references students(id) on delete cascade,
  obmocje     text not null,                 -- 'svet', 'Evropa', 'Azija', 'Afrika', 'Severna Amerika', 'Južna Amerika', 'Oceanija'
  drzav       smallint not null,             -- koliko držav je bilo v tekmi
  cas_ms      int not null,                  -- čas s kaznimi
  napak       int not null default 0,        -- napačni kliki
  ustvarjeno  timestamptz not null default now()
);
create index if not exists sola_zemljevid_tekme_obm on sola_zemljevid_tekme (obmocje, student_id, cas_ms);
create index if not exists sola_zemljevid_tekme_ucenec on sola_zemljevid_tekme (student_id, ustvarjeno desc);
-- RLS brez politik = z javnim ključem ni neposrednega dostopa (tudi ni insert pravila za anon).
alter table sola_zemljevid_tekme enable row level security;
revoke all on table sola_zemljevid_tekme from anon, authenticated;

-- ── 2. Koliko držav ima območje (mora se ujemati z igro) ──────────────────
create or replace function public._sola_zemljevid_drzav(p_obmocje text)
returns int language sql immutable as $$
  select case p_obmocje
    when 'svet' then 197 when 'Evropa' then 47 when 'Azija' then 49 when 'Afrika' then 54
    when 'Severna Amerika' then 23 when 'Južna Amerika' then 12 when 'Oceanija' then 14
  end;
$$;

-- ── 3. Shrani končano tekmo ───────────────────────────────────────────────
-- Vrne {"ok": true, "prej": <prejšnji najboljši čas ali null>} ali {"ok": false, "zakaj": "..."}.
create or replace function public.sola_zemljevid_shrani(
  p_student uuid, p_obmocje text, p_drzav int, p_cas_ms int, p_napak int)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_n      int := public._sola_zemljevid_drzav(p_obmocje);
  v_prej   int;
  v_zadnji timestamptz;
begin
  if p_student is null or not exists (select 1 from students s where s.id = p_student) then
    return jsonb_build_object('ok', false, 'zakaj', 'prijava');
  end if;
  if v_n is null or p_drzav is distinct from v_n then
    return jsonb_build_object('ok', false, 'zakaj', 'obmocje');
  end if;
  -- najmanj 0,4 s na državo, največ 3 ure
  if p_cas_ms is null or p_cas_ms < 400 * v_n or p_cas_ms > 3 * 3600 * 1000 then
    return jsonb_build_object('ok', false, 'zakaj', 'cas');
  end if;
  if p_napak is null or p_napak < 0 or p_napak > 100000 then
    return jsonb_build_object('ok', false, 'zakaj', 'napake');
  end if;
  -- Svetovni pokal šele po končani tekmi na vseh 6 celinah
  if p_obmocje = 'svet' and (
       select count(distinct t.obmocje) from sola_zemljevid_tekme t
        where t.student_id = p_student and t.obmocje <> 'svet') < 6 then
    return jsonb_build_object('ok', false, 'zakaj', 'zaklenjeno');
  end if;
  -- dve tekmi ne moreta biti končani hitreje, kot ena najmanj traja
  select max(t.ustvarjeno) into v_zadnji from sola_zemljevid_tekme t where t.student_id = p_student;
  if v_zadnji is not null and now() - v_zadnji < make_interval(secs => 0.4 * v_n) then
    return jsonb_build_object('ok', false, 'zakaj', 'prehitro');
  end if;

  select min(t.cas_ms) into v_prej from sola_zemljevid_tekme t
   where t.student_id = p_student and t.obmocje = p_obmocje;
  insert into sola_zemljevid_tekme (student_id, obmocje, drzav, cas_ms, napak)
  values (p_student, p_obmocje, v_n, p_cas_ms, p_napak);
  return jsonb_build_object('ok', true, 'prej', v_prej);
end; $$;

-- ── 4. Moje stanje: razred in najboljši čas po območjih ──────────────────
-- Igra iz tega ve, katere celine so že končane (odklep Svetovnega pokala) in kateri je moj razred.
create or replace function public.sola_zemljevid_jaz(p_student uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
           'razred', public.razred_ali_obisk(s.obiskovalec, s.letnik, s.oddelek, current_date),
           'rekordi', coalesce((select jsonb_object_agg(x.obmocje, x.naj)
                                  from (select t.obmocje, min(t.cas_ms) naj from sola_zemljevid_tekme t
                                         where t.student_id = s.id group by t.obmocje) x), '{}'::jsonb))
    from students s where s.id = p_student;
$$;

-- ── 5. Lestvica: najboljši čas vsakega otroka, prvih 10 + moje mesto in mesto pred njim ─────
-- p_razred NULL = cela šola, sicer samo ta razred (npr. '4A').
-- Pri enakem času je višje tisti, ki ga je dosegel prej.
create or replace function public.sola_zemljevid_lestvica(p_student uuid, p_obmocje text, p_razred text)
returns table(mesto int, ime text, emoji text, razred text, cas_ms int, jaz boolean)
language sql stable security definer set search_path = public as $$
  with naj as (
    select distinct on (t.student_id) t.student_id, t.cas_ms, t.ustvarjeno
      from sola_zemljevid_tekme t
     where t.obmocje = p_obmocje
     order by t.student_id, t.cas_ms, t.ustvarjeno
  ), z as (
    select n.student_id, n.cas_ms, n.ustvarjeno, s.username::text as ime, s.emoji::text as emoji,
           public.razred_ali_obisk(s.obiskovalec, s.letnik, s.oddelek, current_date) as razred
      from naj n join students s on s.id = n.student_id
  ), r as (
    select row_number() over (order by z.cas_ms, z.ustvarjeno)::int as mesto, z.*
      from z
     where p_razred is null or z.razred = p_razred
  )
  select r.mesto, r.ime, r.emoji, null::text as razred, r.cas_ms, coalesce(r.student_id = p_student, false)
    from r
   where r.mesto <= 10 or r.student_id = p_student
      or r.mesto = (select j.mesto - 1 from r j where j.student_id = p_student)  -- mesto pred njim (»do naslednjega mesta«)
   order by r.mesto;
$$;

-- ── 6. Razredi z vsaj enim časom na območju (za lestvico na projektorju) ──
create or replace function public.sola_zemljevid_razredi(p_obmocje text)
returns table(razred text)
language sql stable security definer set search_path = public as $$
  select distinct x.razred from (
    select public.razred_ali_obisk(s.obiskovalec, s.letnik, s.oddelek, current_date) as razred
      from sola_zemljevid_tekme t join students s on s.id = t.student_id
     where t.obmocje = p_obmocje) x
   where x.razred is not null
   order by 1;
$$;

revoke execute on function public._sola_zemljevid_drzav(text) from public, anon, authenticated;
grant execute on function public.sola_zemljevid_shrani(uuid, text, int, int, int) to anon, authenticated;
grant execute on function public.sola_zemljevid_jaz(uuid) to anon, authenticated;
grant execute on function public.sola_zemljevid_lestvica(uuid, text, text) to anon, authenticated;
grant execute on function public.sola_zemljevid_razredi(text) to anon, authenticated;
