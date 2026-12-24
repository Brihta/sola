-- Brihta Šola: rekordi iger in »Izziv tedna« na domači strani (razdelek »🎮 Igraj in vadi«)
--
-- Ena bralna funkcija vrne vse za domačo stran: rekord vsake igre, moj rekord in tedenski izziv na zemljevidu.
-- Vrne samo uporabniško ime (npr. abc1), emoji in rezultat, NIKOLI pravega imena, razreda ali id-ja (Nino, 24. 12. 2026).
-- Klic dobi vsak obiskovalec (kot get_hall_of_fame), »moj« in »jaz« pa samo prijavljen učenec.
--   igre.zemljevid   Svetovni pokal (sola_zemljevid_tekme, 'svet'): najkrajši čas
--   igre.matematika  tekmovanje Brihta-MAT (comp_rounds): največ točk; tu tekmuje tudi pik5 (Nino),
--                    ki ga v dvorani slavnih Brihta-MAT ni (tam se vidijo oblačila)
--   igre.glagoli     nepravilni glagoli (ang_glagoli_tekme): največ točk
--   igre.*.nov       rekord je mlajši od dveh dni (oznaka »Nov rekord!«)
--   teden            vsak teden (od ponedeljka, Ljubljana) druga celina, štejejo samo časi iz tega tedna
--
-- Zahteva: supabase_zemljevid_tekmovanje.sql, ../matematika/supabase_album.sql, ../anglescina/supabase_glagoli.sql.
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon; ne spremeni nobenih podatkov.

create or replace function public.sola_rekordi_domov(p_student uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  -- teden od ponedeljka po slovenskem času; 21. 12. 2026 je Evropa, nato po vrsti
  v_pon  date := date_trunc('week', now() at time zone 'Europe/Ljubljana')::date;
  v_od   timestamptz := v_pon::timestamp at time zone 'Europe/Ljubljana';
  v_cel  text[] := array['Evropa', 'Južna Amerika', 'Afrika', 'Oceanija', 'Azija', 'Severna Amerika'];
  v_obm  text := v_cel[((((v_pon - date '2026-12-21') / 7) % 6) + 6) % 6 + 1];
  v_zem jsonb; v_mat jsonb; v_gla jsonb; v_ted jsonb;
begin
  -- Rekord: pri enakem rezultatu je prvi tisti, ki ga je dosegel prej.
  select jsonb_build_object('ime', s.username, 'emoji', s.emoji, 'cas_ms', t.cas_ms,
           'nov', t.ustvarjeno > now() - interval '2 days', 'jaz', coalesce(t.student_id = p_student, false))
    into v_zem
    from sola_zemljevid_tekme t join students s on s.id = t.student_id
   where t.obmocje = 'svet' order by t.cas_ms, t.ustvarjeno limit 1;

  select jsonb_build_object('ime', s.username, 'emoji', s.emoji, 'tocke', c.score,
           'nov', c.created_at > now() - interval '2 days', 'jaz', coalesce(c.student_id = p_student, false))
    into v_mat
    from comp_rounds c join students s on s.id = c.student_id
   where c.score > 0 order by c.score desc, c.created_at limit 1;

  select jsonb_build_object('ime', s.username, 'emoji', s.emoji, 'tocke', g.tocke,
           'nov', g.ustvarjeno > now() - interval '2 days', 'jaz', coalesce(g.student_id = p_student, false))
    into v_gla
    from ang_glagoli_tekme g join students s on s.id = g.student_id
   where g.tocke > 0 order by g.tocke desc, g.ustvarjeno limit 1;

  -- Izziv tedna: vsak učenec enkrat, z najboljšim časom tega tedna; manjka_ms = razlika do mesta pred njim.
  with naj as (
    select distinct on (t.student_id) t.student_id, t.cas_ms, t.ustvarjeno
      from sola_zemljevid_tekme t
     where t.obmocje = v_obm and t.ustvarjeno >= v_od
     order by t.student_id, t.cas_ms, t.ustvarjeno
  ), r as (
    select row_number() over w::int as mesto, s.username::text as ime, s.emoji::text as emoji, n.cas_ms,
           n.cas_ms - lag(n.cas_ms) over w as manjka_ms, lead(n.cas_ms) over w - n.cas_ms as prednost_ms,
           coalesce(n.student_id = p_student, false) as jaz
      from naj n join students s on s.id = n.student_id
    window w as (order by n.cas_ms, n.ustvarjeno)
  )
  select jsonb_build_object(
           'obmocje', v_obm, 'od', v_pon, 'igralcev', (select count(*) from r),
           'top', coalesce((select jsonb_agg(jsonb_build_object('mesto', r.mesto, 'ime', r.ime, 'emoji', r.emoji,
                     'cas_ms', r.cas_ms, 'jaz', r.jaz) order by r.mesto) from r where r.mesto <= 3), '[]'::jsonb),
           'jaz', (select jsonb_build_object('mesto', r.mesto, 'cas_ms', r.cas_ms, 'manjka_ms', r.manjka_ms,
                     'prednost_ms', r.prednost_ms) from r where r.jaz))
    into v_ted;

  return jsonb_build_object('teden', v_ted, 'igre', jsonb_build_object(
    'zemljevid',  jsonb_build_object('prvi', v_zem, 'moj',
      (select min(t.cas_ms) from sola_zemljevid_tekme t where t.student_id = p_student and t.obmocje = 'svet')),
    'matematika', jsonb_build_object('prvi', v_mat, 'moj',
      (select max(c.score) from comp_rounds c where c.student_id = p_student and c.score > 0)),
    'glagoli',    jsonb_build_object('prvi', v_gla, 'moj',
      (select max(g.tocke) from ang_glagoli_tekme g where g.student_id = p_student and g.tocke > 0))));
end; $$;

revoke execute on function public.sola_rekordi_domov(uuid) from public;
grant execute on function public.sola_rekordi_domov(uuid) to anon, authenticated;
