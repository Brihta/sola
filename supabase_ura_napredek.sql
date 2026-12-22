-- Brihta — Šola: napredek učenca v samostojnih urah (kateri koraki so odprti in rešeni)
--
-- Nino, 22. 12. 2026: napredek je bil samo v brskalniku računalnika, kjer je učenec delal.
-- Doma ali na drugem računalniku je moral začeti znova. Zdaj se shrani k učencu na strežnik
-- in se ob prijavi naloži na katerikoli računalnik. Drugi učenci na istem računalniku ga ne vidijo.
--
-- Učenec je isti kot v kvizih (tabela students iz Brihta-MAT).
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Datoteko lahko poženeš znova.

create table if not exists sola_ura_napredek (
  student_id   uuid not null references students(id) on delete cascade,
  pot          text not null,                      -- pot ure, npr. 'racunalnistvo-4/2026-12-08 7. ura Drza in odmori'
  videni       int[] not null default '{}',        -- odprti koraki (indeksi od 0)
  reseni       int[] not null default '{}',        -- rešeni interaktivni koraki (🎉 Končano!)
  posodobljeno timestamptz not null default now(),
  primary key (student_id, pot)
);
-- RLS brez politik = z javnim ključem ni neposrednega dostopa.
alter table sola_ura_napredek enable row level security;

-- Doda korake k napredku (unija, nikoli ne briše: dva računalnika si ne povozita napredka).
create or replace function public.sola_napredek_shrani(p_student uuid, p_pot text, p_videni int[], p_reseni int[])
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from students s where s.id = p_student) then return false; end if;
  if p_pot is null or length(p_pot) > 300 then return false; end if;
  if coalesce(array_length(p_videni, 1), 0) > 100 or coalesce(array_length(p_reseni, 1), 0) > 100 then return false; end if;
  insert into sola_ura_napredek (student_id, pot, videni, reseni)
  values (p_student, p_pot, coalesce(p_videni, '{}'), coalesce(p_reseni, '{}'))
  on conflict (student_id, pot) do update set
    videni = array(select distinct x from unnest(sola_ura_napredek.videni || excluded.videni) x where x between 0 and 99 order by x),
    reseni = array(select distinct x from unnest(sola_ura_napredek.reseni || excluded.reseni) x where x between 0 and 99 order by x),
    posodobljeno = now();
  return true;
end; $$;

-- Ves napredek enega učenca (za prijavo na kateremkoli računalniku).
create or replace function public.sola_napredek_moj(p_student uuid)
returns table (pot text, videni int[], reseni int[])
language sql stable security definer set search_path = public as $$
  select n.pot, n.videni, n.reseni from sola_ura_napredek n where n.student_id = p_student;
$$;
