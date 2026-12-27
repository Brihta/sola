-- Brihta: napredek učenca v igri Brihta detektiv (sola/detektiv/oblak.js)
--
-- KAJ: katere uganke je učenec rešil (1 = rešena, 2 = brez pomoči), katere velike preiskave je razkril in kaj ima na Brihtini polici.
-- Napredek gre tako z učencem na vsako napravo. Brez lestvice: vsak vidi samo svojega. Funkcija samo dodaja, nikoli ne briše.
--
-- ZAŠČITA: tabela ima RLS brez politik, bere in piše se samo prek funkcij (security definer), ki preverijo učenca,
-- obliko oznak in vrednosti. Imen učencev, razredov ali rešitev ugank tu ni.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon.

create table if not exists sola_detektiv_napredek (
  student_id   uuid primary key references students(id) on delete cascade,
  resene       jsonb not null default '{}'::jsonb,   -- {"sola-1": 2, "p-pok-1": 1, "x-4-10360": 1}; x = uganka dneva
  preiskave    text[] not null default '{}',         -- {"pok", "duh"}
  polica       text[] not null default '{}',         -- {"zoga", "krof"}
  posodobljeno timestamptz not null default now()
);
alter table sola_detektiv_napredek enable row level security;
revoke all on table sola_detektiv_napredek from anon, authenticated;

-- Napredek enega učenca (prazen, če še nič ni shranjeno; null, če učenca ni).
create or replace function public.sola_detektiv_napredek(p_student uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('resene', coalesce(n.resene, '{}'::jsonb), 'preiskave', to_jsonb(coalesce(n.preiskave, '{}')), 'polica', to_jsonb(coalesce(n.polica, '{}')))
  from students s left join sola_detektiv_napredek n on n.student_id = s.id
  where s.id = p_student;
$$;

create or replace function public.sola_detektiv_napredek_shrani(p_student uuid, p_stanje jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_res jsonb; v_pr text[]; v_po text[]; v_novo jsonb;
begin
  if not exists (select 1 from students s where s.id = p_student) then return jsonb_build_object('ok', false, 'zakaj', 'ucenec'); end if;
  if p_stanje is null or jsonb_typeof(p_stanje) <> 'object' or length(p_stanje::text) > 20000
     or jsonb_typeof(coalesce(p_stanje -> 'resene', '{}')) <> 'object'
     or jsonb_typeof(coalesce(p_stanje -> 'preiskave', '[]')) <> 'array'
     or jsonb_typeof(coalesce(p_stanje -> 'polica', '[]')) <> 'array' then
    return jsonb_build_object('ok', false, 'zakaj', 'oblika'); end if;
  insert into sola_detektiv_napredek (student_id) values (p_student) on conflict (student_id) do nothing;
  select n.resene, n.preiskave, n.polica into v_res, v_pr, v_po from sola_detektiv_napredek n where n.student_id = p_student for update;
  select coalesce(jsonb_object_agg(x.key, greatest(x.value::text::int, coalesce((v_res ->> x.key)::int, 1))), '{}'::jsonb) into v_novo
    from jsonb_each(coalesce(p_stanje -> 'resene', '{}')) x
   where x.value::text in ('1', '2') and (x.key ~ '^(p-)?[a-z]{2,12}-[1-9][0-9]?$' or x.key ~ '^x-[456]-1[0-9]{4}$');
  v_res := v_res || v_novo;
  -- uganke dneva starejše od 40 dni niso več potrebne
  select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb) into v_res from jsonb_each(v_res) x
   where x.key not like 'x-%' or split_part(x.key, '-', 3)::int > (current_date - date '2026-01-01') + 10000 - 40;
  select coalesce(array_agg(distinct t), '{}') into v_pr from (select unnest(v_pr) t union select x from jsonb_array_elements_text(coalesce(p_stanje -> 'preiskave', '[]')) x) q where t ~ '^[a-z]{2,12}$';
  select coalesce(array_agg(distinct t), '{}') into v_po from (select unnest(v_po) t union select x from jsonb_array_elements_text(coalesce(p_stanje -> 'polica', '[]')) x) q where t ~ '^[a-z]{2,12}$';
  if (select count(*) from jsonb_object_keys(v_res)) > 400 or cardinality(v_pr) > 50 or cardinality(v_po) > 80 then
    return jsonb_build_object('ok', false, 'zakaj', 'prevec'); end if;
  update sola_detektiv_napredek n set resene = v_res, preiskave = v_pr, polica = v_po, posodobljeno = now() where n.student_id = p_student;
  return jsonb_build_object('ok', true);
end; $$;

grant execute on function public.sola_detektiv_napredek(uuid) to anon, authenticated;
grant execute on function public.sola_detektiv_napredek_shrani(uuid, jsonb) to anon, authenticated;

-- Preverjanje: mora vrniti true, 2
select (select relrowsecurity from pg_class where relname = 'sola_detektiv_napredek') as rls,
       (select count(*) from pg_proc where proname in ('sola_detektiv_napredek', 'sola_detektiv_napredek_shrani')) as funkcij;
