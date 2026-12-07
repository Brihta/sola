-- Brihta — Šola: »Uporabne povezave« Računalništva 4 iz kode na stran (od 7. 12. 2026)
--
-- ZAKAJ: Nino želi, da so povezave povsod take, kot jih doda sam (＋ Dodaj › Povezava, velik naslov), da jih lahko
-- ureja in briše. Stare povezave v kodi (index.html, PREDMETI.povezave) so odstranjene. Na Računalništvu jih je Nino
-- že naredil na novo; Računalništvo 4 je imelo eno (Brihta – matematika): ta datoteka jo doda kot gradivo
-- pod velik naslov »Uporabne povezave« na konec strani.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno za ponoven zagon (drugič ne doda ničesar).

do $$
declare n uuid; g uuid;
begin
  if exists (select 1 from sola_gradiva_dodana where predmet = 'racunalnistvo-4' and url = 'https://brihta.github.io/matematika/') then
    return;
  end if;
  insert into sola_naslovi (predmet, besedilo, vrsta) values ('racunalnistvo-4', '# Uporabne povezave', 'naslov') returning id into n;
  g := gen_random_uuid();
  insert into sola_gradiva_dodana (id, predmet, naslov, vrsta, pot, datum, url, opis, emoji)
  values (g, 'racunalnistvo-4', 'Brihta – matematika', 'povezava', 'racunalnistvo-4/' || g || '.povezava', now(),
          'https://brihta.github.io/matematika/', 'Vaje iz poštevanke in računanja', '🦉');
  insert into sola_gradiva_stanje (kljuc, objavljeno) values ('dodano:' || g, true)
  on conflict (kljuc) do update set objavljeno = true, posodobljeno = now();
  -- Na konec strani (če razpored že obstaja; sicer gre na vrh med nova gradiva).
  update sola_razpored set red = red || jsonb_build_array('naslov:' || n, 'dodano:' || g), posodobljeno = now()
   where predmet = 'racunalnistvo-4';
end $$;
