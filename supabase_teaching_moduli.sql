-- Brihta — Šola: Fleksi › Teaching dobi modula »Spelling« in »Reading comprehension« (Nino, 14. 12. 2026).
-- Lekcije »Spelling …« in »Reading …« gredo v modul same (drevoPredmeta v index.html). Varno večkrat.
insert into sola_naslovi (predmet, besedilo, vrsta)
select 'fleksi-teaching', x.b, 'modul'
from (values ('Spelling'), ('Reading comprehension')) as x(b)
where not exists (select 1 from sola_naslovi n where n.predmet = 'fleksi-teaching' and n.vrsta = 'modul' and n.besedilo = x.b);
