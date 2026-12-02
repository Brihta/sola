-- Brihta: napredek učenca pri vadbi zastav (svetovni-popotniki/vadba.html)
--
-- Prijavljen učenec (isti račun kot v Brihta-MAT in Šoli, tabela students) po vsakem
-- »Preveri« shrani rezultat za vsako zastavo. Stran iz tega pokaže, koliko zastav zna.
-- Brez točk in lestvice: vsak vidi samo svoj napredek.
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
alter table sola_zastave enable row level security;

-- Shrani en krog (do 6 zastav): p_rezultati = [{"k":"si","ok":true}, ...]
create or replace function public.sola_zastave_shrani(p_student uuid, p_rezultati jsonb)
returns boolean
language plpgsql security definer set search_path = public as $$
declare x jsonb; kk text; ok boolean;
begin
  if not exists (select 1 from students s where s.id = p_student) then return false; end if;
  if jsonb_typeof(p_rezultati) <> 'array' or jsonb_array_length(p_rezultati) > 12 then return false; end if;
  for x in select * from jsonb_array_elements(p_rezultati) loop
    kk := x->>'k';
    ok := coalesce((x->>'ok')::boolean, false);
    if kk is null or kk !~ '^[a-z]{2}(-[a-z]{3})?$|^kurd$' then continue; end if;
    insert into sola_zastave as z (student_id, k, prav, narobe, zadnji)
    values (p_student, kk, case when ok then 1 else 0 end, case when ok then 0 else 1 end, case when ok then '1' else '0' end)
    on conflict (student_id, k) do update
       set prav = z.prav + case when ok then 1 else 0 end,
           narobe = z.narobe + case when ok then 0 else 1 end,
           zadnji = right(z.zadnji || case when ok then '1' else '0' end, 3),
           posodobljeno = now();
  end loop;
  return true;
end; $$;

-- Ves napredek enega učenca.
create or replace function public.sola_zastave_moje(p_student uuid)
returns table(k text, prav int, narobe int, zadnji text)
language sql stable security definer set search_path = public as $$
  select z.k, z.prav, z.narobe, z.zadnji from sola_zastave z where z.student_id = p_student;
$$;

grant execute on function public.sola_zastave_shrani(uuid, jsonb) to anon, authenticated;
grant execute on function public.sola_zastave_moje(uuid) to anon, authenticated;
