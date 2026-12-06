---
name: "kvizko-ucenje"
description: "Iz seznama vprašanj (in odgovorov) za preverjanje ali test pri kateremkoli predmetu naredi kvize za vadbo v Brihtinem Kvizku: pregled vprašanj, načrt, Excel datoteke, navodila za objavo in sporočilo učencu. Uporabi, ko Nino reče »Kvizko za učenje« ali pošlje vprašanja za test, iz katerih naj nastane kviz za vadbo."
---

# Kvizko za učenje: vprašanja za test → kvizi za vadbo

Repozitorij `Brihta/sola` (na Ninovem Macu `/Users/ninokokalj/Documents/Shared_documents/GitHub/sola`).
Preden začneš: `git pull --rebase` in preberi razdelek »Predmeti učiteljev in kvizi iz Excela« v CLAUDE.md.

Kdaj: učenec ali učiteljica pošlje Ninu seznam vprašanj (in odgovorov) za preverjanje ali test pri kateremkoli
predmetu, Nino pa želi v Kvizku kvize, s katerimi se razred to nauči. Prvič narejeno 5. 12. 2026
(naravoslovje 6, »NAR 6: 1 do 5«). Piši Ninu v slovenščini, brez pomišljajev (uporabi vejice, dvopičja, oklepaje).

Kvizi so v Ninovem predmetu **Kvizko** (predmet učitelja, `u-…`): vadba, neomejeno poskusov, po oddaji pravilni
odgovori, vsak poskus drugačen vrstni red, 🎲 naključni izbor, skupne slike znotraj predmeta (glej CLAUDE.md).
Kvize naloži Nino z »📊 Kviz iz Excela«; ustvarjanje kviza iz besedila (»＋ Nov kviz«) v predmetu učitelja NI mogoče.

## Faza 1: pregled (PREDEN karkoli narediš)

Ničesar ne izdelaj, dokler Nino ne potrdi pregleda. Poročaj kratko:

1. **Vsebinska pravilnost** vsakega odgovora na ravni razreda. Kar je napačno, napiši s številko vprašanja in
   razlogom. Kar je le ohlapno (a je tako v učbeniku), označi, a NE popravljaj: ocenjuje se po učbeniku/učiteljici.
2. **Napake v seznamu:** podvojene številke, manjkajoča vprašanja (npr. trojček, kjer sta naštela samo dva),
   vprašanja pod napačnim naslovom sklopa.
3. **Kdo je napisal odgovore** (učiteljica ali učenec). Če učenec: ključ je njegov, nihče ga ni potrdil;
   to povej Ninu in v sporočilu učencu prosi za sporočilo, če je kaj drugače.
4. **Vprašanja, ki jih kviz težko oceni** (»Razloži …«, »Opiši …«): kako jih razstaviš na manjše dele.
5. **Vprašaj Nina** (samo tisto, česar ne veš): kateri oddelki, datum testa, oblika testa (izbirna/odprta),
   ali je to dejanski test (potem NE objavljaj vsebine testa) ali seznam za ponavljanje, ali kolegica ve.

## Faza 2: načrt (pokaži Ninu, nato delaj)

- **En kviz na sklop** (po naslovih v seznamu), 9 do 15 vprašanj. Naslov: `<KRATICA> <razred>: <N> <Ime sklopa>`,
  npr. `NAR 6: 1 Planet Zemlja in življenje`. Opis: »Vadba za preverjanje iz <predmeta>. Rešuješ lahko večkrat,
  po oddaji vidiš pravilne odgovore. Vadi vsak dan po malo.«
- **Veliki mešani preizkus:** naslov `<KRATICA> <razred>: <N+1> Veliki mešani preizkus`, vsebuje VSA vprašanja iz
  kvizov sklopov z NATANČNO ENAKIM besedilom (tako se slike delijo). Nino pri 🎲 nastavi 15 naključnih
  (pri manj kot 30 vprašanjih 10). Opis: »Vprašanja iz vseh poglavij. Vsakič dobiš drugačen izbor in vrstni red,
  zato ga reši večkrat, zadnjič dan ali dva pred testom.«
- **Vrste vprašanj** (Excel predloga, `orodja/kviz-predloga/README.md`):
  - definicije: **Poveži** (pojem = razlaga, do 6 parov) in v obratni smeri **Kratek odgovor**
    (»Kako imenujemo …?« = pojem), ker to zahteva priklic, ne le prepoznavanje;
  - **Izbira** za »Kaj je …?«: napačni odgovori so drugi pojmi iz istega sklopa ali tipične napačne predstave,
    NIKOLI nekaj, kar bi učiteljica lahko štela za pravilno (npr. kisik pri pogojih za življenje);
  - **uporaba v primeru** (»Korenine razbijajo kamnino. Katero preperevanje je to?«), 1 do 2 na sklop;
  - **Razvrsti** za zaporedja in procese (plasti, faze, koraki); **Več pravilnih** za naštevanja;
  - **Drži / Ne drži** za pare nasprotij (tekoče/trdno); **Število** za številske odgovore.
- **Kratek odgovor:** največ 6 oblik; preoblikuj vprašanje, da zadošča imenovalnik in orodnik
  (»Kako se imenuje naprava, s katero merimo …?« = higrometer, higrometrom), pri šumnikih dodaj obliko brez njih.
- **Besedilo odgovorov ostane učenčevo/učiteljičino.** Kar dodaš sam (napačni odgovori, primeri uporabe,
  razdelitev v korake), naštej Ninu za pregled.
- Brez »vse zgoraj navedeno« (odgovori se premešajo), brez imen učencev in osebnih podatkov.

## Faza 3: izdelava in preverjanje

1. Kvize zapiši kot besedilo, en `.txt` na kviz (oblika v CLAUDE.md, »Kvizi«; vrstice `Naslov:` in `Opis:`, brez `Predmet:`).
   Imena datotek: `1 <Sklop>.txt`, `2 …`, zadnji `<N+1> Veliki mešani preizkus.txt`.
   Veliki preizkus sestavi tako, da za glavo prepišeš vsa vprašanja iz kvizov sklopov, BREZ sprememb besedila.
2. Mesto datotek (NIKOLI v repozitorij, je javen, v kvizih so odgovori):
   na Macu `~/Documents/Brihta-kvizi/kvizko/<kratica>-<razred>/` (npr. `nar-6`), v oblaku scratchpad.
3. Excel:  `python3 orodja/kvizko-ucenje/txt_v_excel.py <mapa .txt> <mapa .xlsx>`
   (javi vprašanja z več kot 6 odgovori; takrat preoblikuj vprašanje).
4. Preveri z bralnikom Brihte:  `node orodja/kvizko-ucenje/preveri_excel.js <mapa .xlsx>`
   (Chromium in Playwright; v oblaku sta nameščena, na Macu po potrebi `npm i -g playwright`).
   Vse mora imeti ✓. Šele nato Excel datoteke Ninu (v oblaku kot priponke; na Macu povej pot in odpri mapo v Finderju).

## Faza 4: objava (naredi Nino; na Macu s Chromom lahko Claude)

1. Brihta, prijava kot učitelj, osveži s Cmd+Shift+R.
2. Kvizko › ＋ Modul »<Predmet> <razred>« (npr. »Naravoslovje 6«), 👥 izberi oddelke.
3. Za vsako datoteko: 📊 Kviz iz Excela, izberi datoteko, Modul, Ustvari kviz 🚀 (prej preglej predogled).
4. Na strani velikega preizkusa 🎲 → »15 naključnih od N«.
5. **Preizkus kot učenec** (testni račun): reši 2-krat, en odgovor namerno zgreši; vprašanja morajo biti
   drugačna, pod zgrešenim mora pisati »Pravilno: …«. Če je še stara stran: zapri in znova odpri Brihto.
6. Slike (neobvezno): samo kjer res pomagajo (prerezi, naprave, procesi; ne pri definicijah), 5 do 8,
   VEDNO v kvizu sklopa (veliki preizkus jih dobi sam).
7. 🎮 Igra v živo: uporabi kviz sklopa, ne velikega preizkusa (igra vzame vsa vprašanja, 🎲 ne velja).

## Faza 5: sporočilo učencu

Osnutek e-pošte (tikanje, kratko, za 11 do 14 let): pohvala za trud (sam je napisal odgovore) in za pripravljenost
deliti s sošolci; seznam kvizov in kje so (Kvizko); kako vaditi (vsak dan malo, po oddaji preberi pravilni odgovor
in reši znova, veliki preizkus na koncu in dan ali dva pred testom); prošnja, naj sporoči, če je pri pouku kak
odgovor drugačen; lepa želja za test. Podpis: »Lep pozdrav, Nino Kokalj, učitelj računalništva«
(Nino ni »učitelj Nino«; »gospod« v podpisu ne). Opozori Nina: pohvala osebno, ne pred razredom, če je
otrok zadržan; obvestilo za sošolce posebej in krajše.

## Pravila za Claudov odziv

- SQL (če bo kdaj potreben) vedno v klepet v enem bloku kode.
- Ne trdi, da je kaj objavljeno ali preizkušeno na pravi Brihti, če tega nisi sam videl.
- Ocene in številke (npr. trajanje poskusa) označi kot oceno.
