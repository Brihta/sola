-- Brihta: napredek učenca v igri Zemljevid sveta (svetovni-popotniki/js/zemljevid-novo.js)
--
-- KAJ: katere države učenec že zna (po načinih) in v koliko poskusih je našel skrivnostno državo dneva.
-- Prej je bil napredek samo na napravi in skupen vsem, ki so jo uporabljali; zdaj gre z učencem na vsako napravo.
-- Brez lestvice: vsak vidi samo svoj napredek. Tekmovanja (sola_zemljevid_tekme) se ne dotika.
--
-- ZAŠČITA: tabela ima RLS brez politik, bere in piše se samo prek funkcij (security definer), ki preverijo
-- učenca, imena načinov, kode držav in vrednosti. Imen učencev ali razredov tu ni.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon.

create table if not exists sola_zemljevid_napredek (
  student_id   uuid primary key references students(id) on delete cascade,
  stanje       jsonb not null default '{}'::jsonb,   -- {"ime": {"si": 1, "it": 2}, "zastava": {...}}; 1 zna, 2 v drugo, 3 še ne
  skrivnostna  jsonb not null default '{}'::jsonb,   -- {"2027-01-04": 7}; -1 = razkrita brez zadetka
  posodobljeno timestamptz not null default now()
);
alter table sola_zemljevid_napredek enable row level security;
revoke all on table sola_zemljevid_napredek from anon, authenticated;

-- Napredek enega učenca (prazen, če še nič ni shranjeno; null, če učenca ni).
create or replace function public.sola_zemljevid_napredek(p_student uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('stanje', coalesce(n.stanje, '{}'::jsonb), 'skrivnostna', coalesce(n.skrivnostna, '{}'::jsonb))
  from students s left join sola_zemljevid_napredek n on n.student_id = s.id
  where s.id = p_student;
$$;

-- Shrani samo spremembe: p_stanje = {"ime": {"si": 1, "fr": 0}} (0 = pobriši). Dan skrivnostne države se zapiše enkrat in ostane.
create or replace function public.sola_zemljevid_napredek_shrani(p_student uuid, p_stanje jsonb, p_skrivnostna jsonb default '{}'::jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_st jsonb; v_sk jsonb; v_nacin text; v_del jsonb; v_dodaj jsonb; v_brisi text[]; v_novi jsonb;
begin
  if not exists (select 1 from students s where s.id = p_student) then return jsonb_build_object('ok', false, 'zakaj', 'ucenec'); end if;
  p_stanje := coalesce(p_stanje, '{}'::jsonb); p_skrivnostna := coalesce(p_skrivnostna, '{}'::jsonb);
  if jsonb_typeof(p_stanje) <> 'object' or jsonb_typeof(p_skrivnostna) <> 'object'
     or length(p_stanje::text) > 20000 or length(p_skrivnostna::text) > 40000 then
    return jsonb_build_object('ok', false, 'zakaj', 'oblika'); end if;
  insert into sola_zemljevid_napredek (student_id) values (p_student) on conflict (student_id) do nothing;
  select n.stanje, n.skrivnostna into v_st, v_sk from sola_zemljevid_napredek n where n.student_id = p_student for update;
  for v_nacin, v_del in select e.key, e.value from jsonb_each(p_stanje) e loop
    if v_nacin not in ('ime', 'zastava', 'mesto', 'obris', 'poimenuj') or jsonb_typeof(v_del) <> 'object' then continue; end if;
    select coalesce(jsonb_object_agg(x.key, x.value) filter (where x.value::text in ('1', '2', '3')), '{}'::jsonb),
           coalesce(array_agg(x.key) filter (where x.value::text = '0'), '{}')
      into v_dodaj, v_brisi from jsonb_each(v_del) x where x.key ~ '^[a-z]{2}$';
    v_st := jsonb_set(v_st, array[v_nacin], (coalesce(v_st -> v_nacin, '{}'::jsonb) - v_brisi) || v_dodaj, true);
  end loop;
  select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb) into v_novi from jsonb_each(p_skrivnostna) x
   where x.key ~ '^20[0-9]{2}-[01][0-9]-[0-3][0-9]$' and x.value::text ~ '^(-1|[1-9][0-9]{0,2})$';
  update sola_zemljevid_napredek n set stanje = v_st, skrivnostna = v_novi || v_sk, posodobljeno = now() where n.student_id = p_student;
  return jsonb_build_object('ok', true);
end; $$;

grant execute on function public.sola_zemljevid_napredek(uuid) to anon, authenticated;
grant execute on function public.sola_zemljevid_napredek_shrani(uuid, jsonb, jsonb) to anon, authenticated;

-- Preverjanje: mora vrniti true, 2
select (select relrowsecurity from pg_class where relname = 'sola_zemljevid_napredek') as rls,
       (select count(*) from pg_proc where proname in ('sola_zemljevid_napredek', 'sola_zemljevid_napredek_shrani')) as funkcij;
