-- Vadba (predmeti učiteljev, u-…): naključni izbor vprašanj in nov vrstni red ob vsakem poskusu.
-- Od 5. 12. 2026 (Nino: »veliki mešani preizkus« mora biti vsakič drugačen).
-- Vsebuje tudi vse iz supabase_vaja_resitve.sql (pravilni odgovori po oddaji), zato je dovolj ta datoteka.
--
-- Kako deluje:
--  * sola_kvizi.izbor = koliko vprašanj dobi učenec ob vsakem poskusu (null = vsa).
--    Nastavi ga učitelj na strani kviza (🎲), z sola_tp_kviz_izbor.
--  * Ob začetku poskusa stran pokliče sola_vaja_zacni: strežnik izžreba vprašanja v naključnem
--    vrstnem redu in si jih zapomni (sola_vaja_izbor). Ob osvežitvi strani isti dan dobi isti izbor.
--  * sola_vaja_oddaj oceni SAMO izžrebana vprašanja (izbora učenec ne more ponarediti),
--    točke so od števila izžrebanih; pravilni ima null pri neizžrebanih. Nato izbor izbriše.
-- Zaženi v Supabase SQL Editor. Ponovni zagon ni škodljiv.

alter table sola_kvizi add column if not exists izbor int;

create table if not exists sola_vaja_izbor (
  kviz_id    text not null,
  student_id uuid not null,
  izbor      int[] not null,
  ustvarjeno timestamptz not null default now(),
  primary key (kviz_id, student_id)
);
alter table sola_vaja_izbor enable row level security;   -- brez politik: samo prek funkcij spodaj

-- ── Začetek poskusa: vrne indekse vprašanj (od 0) v vrstnem redu, kot jih učenec reši ──
create or replace function public.sola_vaja_zacni(p_student uuid, p_kviz text)
returns int[]
language plpgsql security definer set search_path = public as $$
declare k record; v int; n int; iz int[]; cas timestamptz;
begin
  if not exists (select 1 from students s where s.id = p_student) then return null; end if;
  select * into k from sola_kvizi
   where sola_kvizi.id = p_kviz and not skrit and predmet like 'u-%';
  if not found then return null; end if;
  v := jsonb_array_length(k.kljuc);
  n := case when k.izbor is null or k.izbor <= 0 or k.izbor >= v then v else k.izbor end;

  select x.izbor, x.ustvarjeno into iz, cas from sola_vaja_izbor x
   where x.kviz_id = p_kviz and x.student_id = p_student;
  if iz is not null and cardinality(iz) = n and cas > now() - interval '1 day'
     and not exists (select 1 from unnest(iz) i where i < 0 or i >= v) then
    return iz;   -- isti poskus (npr. po osvežitvi strani)
  end if;

  select array_agg(s.i order by s.r) into iz
    from (select g.i, random() as r from generate_series(0, v - 1) as g(i) order by r limit n) s;
  insert into sola_vaja_izbor as x (kviz_id, student_id, izbor, ustvarjeno)
  values (p_kviz, p_student, iz, now())
  on conflict (kviz_id, student_id) do update set izbor = excluded.izbor, ustvarjeno = excluded.ustvarjeno;
  return iz;
end; $$;

-- ── Oddaja ──
drop function if exists public.sola_vaja_oddaj(uuid, text, jsonb);

create function public.sola_vaja_oddaj(p_student uuid, p_kviz text, p_odgovori jsonb)
returns table(tocke int, vseh int, pravilni jsonb, najboljse int, poskusov int, resitve jsonb)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare k record; pr jsonb; t int; v int; n int; res jsonb; iz int[];
begin
  if not exists (select 1 from students s where s.id = p_student) then return; end if;
  select * into k from sola_kvizi
   where sola_kvizi.id = p_kviz and not skrit and predmet like 'u-%';
  if not found then return; end if;
  if jsonb_typeof(p_odgovori) <> 'array' or length(p_odgovori::text) > 50000 then return; end if;
  v := jsonb_array_length(k.kljuc);

  select x.izbor into iz from sola_vaja_izbor x where x.kviz_id = p_kviz and x.student_id = p_student;
  if iz is null or exists (select 1 from unnest(iz) i where i < 0 or i >= v) then
    iz := array(select generate_series(0, v - 1));   -- brez izbora (stara stran): vsa vprašanja
  end if;
  n := cardinality(iz);

  -- ocena samo izžrebanih; neizžrebana dobijo null
  select coalesce(jsonb_agg(case when (e.i - 1)::int = any(iz) then e.ok else 'null'::jsonb end order by e.i), '[]'::jsonb)
    into pr
    from jsonb_array_elements(public._sola_oceni(k.kljuc, p_odgovori)) with ordinality as e(ok, i);
  select count(*) into t from jsonb_array_elements(pr) x where x = 'true'::jsonb;

  -- pravilni odgovor samo pri zgrešenih izžrebanih
  select coalesce(jsonb_agg(case when pr -> (e.i - 1)::int = 'false'::jsonb then e.x else 'null'::jsonb end order by e.i), '[]'::jsonb)
    into res
    from jsonb_array_elements(k.kljuc) with ordinality as e(x, i);

  delete from sola_vaja_izbor x where x.kviz_id = p_kviz and x.student_id = p_student;

  insert into sola_oddaje as o (kviz_id, student_id, odgovori, pravilni, tocke, vseh, poskusov)
  values (p_kviz, p_student, p_odgovori, pr, t, n, 1)
  on conflict (kviz_id, student_id) do update
     set poskusov = o.poskusov + 1,
         odgovori = case when excluded.tocke >= o.tocke then excluded.odgovori else o.odgovori end,
         pravilni = case when excluded.tocke >= o.tocke then excluded.pravilni else o.pravilni end,
         oddano   = case when excluded.tocke >= o.tocke then now() else o.oddano end,
         vseh     = case when excluded.tocke >= o.tocke then excluded.vseh else o.vseh end,
         tocke    = greatest(o.tocke, excluded.tocke);

  return query select t, n, pr, o.tocke, o.poskusov, res from sola_oddaje o
                where o.kviz_id = p_kviz and o.student_id = p_student;
end; $$;

-- ── Učitelj: preberi (p_n = -1) ali nastavi (0 = vsa vprašanja) ──
-- Vrne trenutno nastavitev (0 = vsa) ali null, če kviz ni od tega učitelja.
create or replace function public.sola_tp_kviz_izbor(p_seja uuid, p_id text, p_n int default -1)
returns int
language plpgsql security definer set search_path = public as $$
declare pr text; iz int;
begin
  select k.predmet, k.izbor into pr, iz from sola_kvizi k where k.id = p_id;
  if pr is null or not public._sola_tp_lastnik(p_seja, pr) then return null; end if;
  if p_n >= 0 then
    iz := nullif(least(p_n, 500), 0);
    update sola_kvizi set izbor = iz where id = p_id;
  end if;
  return coalesce(iz, 0);
end; $$;

grant execute on function public.sola_vaja_zacni(uuid, text) to anon, authenticated;
grant execute on function public.sola_vaja_oddaj(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.sola_tp_kviz_izbor(uuid, text, int) to anon, authenticated;
