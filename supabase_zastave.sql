-- Brihta: napredek učenca pri vadbi zastav (svetovni-popotniki/vadba.html)
--
-- Prijavljen učenec (isti račun kot v Brihta-MAT in Šoli, tabela students) po vsakem
-- »Preveri« shrani rezultat za vsako zastavo. Stran iz tega pokaže, koliko zastav zna.
-- Brez točk in lestvice: vsak vidi samo svoj napredek.
-- Od 3. 12. 2026: posebej se beleži še način »Vpišem« (stolpec vpis) in značke po celinah
-- (⭐ zvezdica = zna vse zastave celine, 🏅 medalja = zna jih vse tudi napisati). Značke ostanejo za vedno.
-- Napaka pri pisanju ne zniža izbiranja (Nino, 3. 12. 2026).
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon.

create table if not exists sola_zastave (
  student_id   uuid not null references students(id) on delete cascade,
  k            text not null,               -- koda zastave, npr. 'si', 'gb-sct' (js/drzave.js)
  prav         int  not null default 0,     -- kolikokrat pravilno
  narobe       int  not null default 0,     -- kolikokrat napačno
  zadnji       text not null default '',    -- zadnji 3 odgovori, npr. '011' (1 = pravilno, zadnji desno)
  posodobljeno timestamptz not null default now(),
  primary key (student_id, k)
);
-- RLS brez politik = z javnim ključem ni neposrednega dostopa.
alter table sola_zastave add column if not exists vpis text not null default '';   -- zadnji 3 v načinu »Vpišem«
alter table sola_zastave enable row level security;

create table if not exists sola_zastave_znacke (
  student_id uuid not null references students(id) on delete cascade,
  celina     text not null,                 -- npr. 'Evropa' (CELINE v js/drzave.js)
  vrsta      text not null check (vrsta in ('zvezda', 'medalja')),
  dobljeno   timestamptz not null default now(),
  primary key (student_id, celina, vrsta)
);
alter table sola_zastave_znacke enable row level security;

-- Shrani en krog (do 6 zastav): p_rezultati = [{"k":"si","ok":true,"vpis":true}, ...] (vpis = način »Vpišem«)
create or replace function public.sola_zastave_shrani(p_student uuid, p_rezultati jsonb)
returns boolean
language plpgsql security definer set search_path = public as $$
declare x jsonb; kk text; ok boolean; vp boolean; c text;
begin
  if not exists (select 1 from students s where s.id = p_student) then return false; end if;
  if jsonb_typeof(p_rezultati) <> 'array' or jsonb_array_length(p_rezultati) > 12 then return false; end if;
  for x in select * from jsonb_array_elements(p_rezultati) loop
    kk := x->>'k';
    ok := coalesce((x->>'ok')::boolean, false);
    vp := coalesce((x->>'vpis')::boolean, false);
    c := case when ok then '1' else '0' end;
    if kk is null or kk !~ '^[a-z]{2}(-[a-z]{3})?$|^kurd$' then continue; end if;
    insert into sola_zastave as z (student_id, k, prav, narobe, zadnji, vpis)
    values (p_student, kk, case when ok then 1 else 0 end, case when ok or vp then 0 else 1 end,
            case when vp and not ok then '' else c end, case when vp then c else '' end)
    on conflict (student_id, k) do update
       -- Napaka pri pisanju (vpis) ne kvari izbiranja; pravilno napisana zastava šteje tudi tam.
       set prav = z.prav + case when ok then 1 else 0 end,
           narobe = z.narobe + case when ok or vp then 0 else 1 end,
           zadnji = case when vp and not ok then z.zadnji else right(z.zadnji || c, 3) end,
           vpis = case when vp then right(z.vpis || c, 3) else z.vpis end,
           posodobljeno = now();
  end loop;
  return true;
end; $$;

-- Ves napredek enega učenca (drop: vrnjena tabela ima od 3. 12. 2026 še stolpec vpis).
drop function if exists public.sola_zastave_moje(uuid);
create function public.sola_zastave_moje(p_student uuid)
returns table(k text, prav int, narobe int, zadnji text, vpis text)
language sql stable security definer set search_path = public as $$
  select z.k, z.prav, z.narobe, z.zadnji, z.vpis from sola_zastave z where z.student_id = p_student;
$$;

-- Značke: stran jih podeli, ko učenec doseže 100 % celine (zvezda) oz. 100 % pri pisanju (medalja).
create or replace function public.sola_zastave_znacka(p_student uuid, p_celina text, p_vrsta text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from students s where s.id = p_student) then return false; end if;
  if p_celina not in ('Evropa', 'Azija', 'Afrika', 'Severna Amerika', 'Južna Amerika', 'Oceanija')
     or p_vrsta not in ('zvezda', 'medalja') then return false; end if;
  insert into sola_zastave_znacke (student_id, celina, vrsta) values (p_student, p_celina, p_vrsta)
  on conflict do nothing;
  return true;
end; $$;

create or replace function public.sola_zastave_znacke_moje(p_student uuid)
returns table(celina text, vrsta text, dobljeno timestamptz)
language sql stable security definer set search_path = public as $$
  select z.celina, z.vrsta, z.dobljeno from sola_zastave_znacke z where z.student_id = p_student;
$$;

grant execute on function public.sola_zastave_shrani(uuid, jsonb) to anon, authenticated;
grant execute on function public.sola_zastave_moje(uuid) to anon, authenticated;
grant execute on function public.sola_zastave_znacka(uuid, text, text) to anon, authenticated;
grant execute on function public.sola_zastave_znacke_moje(uuid) to anon, authenticated;
