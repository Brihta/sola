-- Brihta: lestvici Zemljevid sveta in Nepravilni glagoli kažeta samo uporabniško ime (npr. abc1),
-- nikoli pravega imena ali razreda (Nino, 24. 12. 2026). Rezultati ostanejo, spremeni se samo prikaz.
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon.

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

create or replace function public._ang_glagoli_top(p_student uuid, p_od timestamptz)
returns jsonb language sql stable security definer set search_path = public as $$
  with b as (
    select distinct on (t.student_id) t.student_id, t.tocke, t.ustvarjeno
      from ang_glagoli_tekme t
     where t.ustvarjeno >= p_od and t.tocke > 0
     order by t.student_id, t.tocke desc, t.ustvarjeno asc
  ), r as (
    select b.*, rank() over (order by b.tocke desc) mesto,
           row_number() over (order by b.tocke desc, b.ustvarjeno asc) vrsta
      from b
  )
  select jsonb_build_object(
    'top', coalesce((
      select jsonb_agg(jsonb_build_object(
               'mesto', r.mesto, 'ime', s.username, 'emoji', s.emoji,
               'razred', null,
               'tocke', r.tocke, 'jaz', r.student_id = p_student) order by r.vrsta)
        from r join students s on s.id = r.student_id
       where r.vrsta <= 10), '[]'::jsonb),
    'jaz', (select jsonb_build_object('mesto', r.mesto, 'tocke', r.tocke) from r where r.student_id = p_student),
    'igralcev', (select count(*) from r));
$$;

-- Notranja funkcija ostane zaprta za javni ključ.
revoke execute on function public._ang_glagoli_top(uuid, timestamptz) from public, anon, authenticated;
