# Brihta — Šola (brihta.github.io/sola)

Stran za učence: predmeti, gradiva za uro in spletni kvizi. Kazalo vseh projektov: `matematika/KAZALO.md`
(repozitorij Brihta/matematika). Nino je učitelj;
piši mu v slovenščini.

**SQL za Supabase:** ko mora Nino pognati SQL, mu ga VEDNO daj v klepet v enem bloku kode (celotno besedilo, pripravljeno
za kopiranje), ne samo imena datoteke. Datoteko v repozitoriju vseeno shrani. (Nino, 5. 12. 2026)

## Kvizi — naredi IN objavi jih sam

Ko Nino prosi za kviz (ali ko pri pripravi ure nastane kviz), ga ne daj Ninu
v kopiranje: zapiši datoteko in jo objavi.

1. Zapiši `~/Documents/Brihta-kvizi/<predmet>/<Kratko ime>.txt`
   (mapa je ZUNAJ repozitorija; datoteke kvizov nikoli ne daj v repozitorij,
   ker je javen, v kvizih pa so pravilni odgovori).
2. Preveri: `python3 /Users/ninokokalj/Documents/Shared_documents/GitHub/sola/scripts/kvizi.py --preveri`
3. Objavi:  `python3 /Users/ninokokalj/Documents/Shared_documents/GitHub/sola/scripts/kvizi.py`
   Skripta objavi vse kvize iz mape; na strani so takoj (brez commita, brez čakanja).
4. Ninu povej naslov, predmet in da je kviz objavljen. Rezultate vidi na strani,
   ko se prijavi kot učitelj in odpre kviz.

Pravila za skripto:
- Če skripta javi napake, jih popravi v datoteki in poženi znova.
- Če javi, da ni skrivnosti: NE uporabi `--nova-skrivnost` in ne ustvarjaj
  nove. Pomeni, da ne tečeš na Ninovem Macu — daj Ninu besedilo kviza, da ga
  prilepi na strani (»＋ Nov kviz«).
- Kviz popraviš tako, da urediš datoteko in znova objaviš. Skriješ ga tako, da
  datoteko preimenuješ v `_Ime.txt` in znova objaviš. Oddaje ostanejo.
- Ime datoteke določa kviz: preimenovanje (brez `_`) naredi NOV kviz.

`<predmet>` je eden od: racunalnistvo-3, racunalnistvo-4, racunalnistvo-5, racunalnistvo-6,
racunalnistvo-6-9, fleksi-matematika, fleksi-spelling, fleksi-reading, fleksi-teaching.

### Oblika

```
Predmet: racunalnistvo-6
Naslov: Razgradnja problema
Opis: Reši sam. Imaš en poskus.

? Vprašanje z eno pravilno izbiro
- napačen odgovor
+ pravilen odgovor

? Vprašanje z več pravilnimi
+ pravilen
+ pravilen
- napačen

? Vprašanje s kratkim odgovorom
= odgovor
= druga sprejemljiva oblika

? Poveži pojme.
pojem A = razlaga A
pojem B = razlaga B

? Razvrsti v pravilni vrstni red.
1. prvi
2. drugi
3. tretji
```

- `Predmet:` se mora ujemati z mapo. Vprašanje se začne z `?`; `#` je komentar.
- Vsako vprašanje je 1 točka. Pri enem vprašanju ne mešaj vrst odgovorov.
- Izbira: vsaj 2 odgovora, vsaj en `+`, nobena dva enaka.
- Kratek odgovor samo, kadar je nedvoumen; naštej vse sprejemljive oblike.
  Velike/male črke, presledki, pika na koncu in decimalna vejica/pika niso pomembni.
- Povezovanje: `levo = desno` s presledkoma okoli `=`, vsaj 2 para.
- Razvrščanje: oštevilčeno v PRAVILNEM vrstnem redu, vsaj 2 elementa.
- Nadaljevalna vrstica vprašanja se ne sme začeti s `+`, `-`, `=`, številko s
  piko in ne sme vsebovati ` = `.
- Odgovori se učencem premešajo: ne piši »vse zgoraj navedeno«.

### Vsebina

- 5–8 vprašanj, vezanih na cilje ure, v slovenščini, primerno starosti razreda.
- Brez osebnih podatkov (prava gesla, naslovi, imena sošolcev).
- Učenec ima en poskus in po oddaji vidi samo svoje točke. Pod 50 % se oddaja
  ne shrani: dobi »Poskusi znova« in reši ponovno.

## Kvizko za učenje (vprašanja za test → kvizi za vadbo)

Ko Nino reče »Kvizko za učenje« ali pošlje seznam vprašanj za preverjanje/test, ki naj postane kviz za vadbo:
uporabi skill `kvizko-ucenje` (`.claude/skills/kvizko-ucenje/SKILL.md`: pregled, načrt, Excel, objava, sporočilo učencu). Najprej pregled, nič ne izdelaj pred potrditvijo.

## Predmeti učiteljev in kvizi iz Excela (od 26. 11. 2026)

Vsak učitelj si na strani (prijavljen) naredi predmete (kvadratki »Moji predmeti s kvizi«), jih dodeli
razredom in vanje doda module in kvize iz Excelove predloge `orodja/kviz-predloga/` (oblika v README tam).
Id predmeta je `u-xxxxxxxx`; kvizi, moduli in razpored ga uporabljajo kot predmet. Učenec vidi samo
predmete svojega razreda (razred iz letnika, zato se predmet vsako leto »prenese« na novo generacijo).
Kvizi tu so VADBA (`sola_vaja_oddaj`): rešuje, kolikokrat želi, shrani se najboljši rezultat, pravila 50 % ni.
Učitelj kviz skrije/pokaže z gumbom Skrij/Pokaži. Baza: `supabase_predmeti_uciteljev.sql`.
Po oddaji vadbe učenec pri zgrešenih vprašanjih vidi pravilni odgovor (od 5. 12. 2026, Nino: brez tega ugibajo; `resitevVaje`, baza `supabase_vaja_resitve.sql`).
Vsak poskus vadbe je drugačen (od 5. 12. 2026): strežnik ob začetku izžreba vrstni red vprašanj (`sola_vaja_zacni`, tabela
`sola_vaja_izbor`), stran premeša še odgovore (`vrstniRedVaje`) in pred oddajo odgovore vrne v vrstni red ključa (`vNazaj`).
Učitelj z gumbom 🎲 na strani kviza nastavi »N naključnih od vseh« (`sola_kvizi.izbor`); ocenijo se samo izžrebana,
v `pravilni` je pri neizžrebanih null (siva celica, statistika jih ne šteje). Baza: `supabase_vaja_izbor.sql` (vsebuje tudi rešitve).
Excel ima vrsto »Kratek odgovor« (do 6 sprejemljivih oblik).
Razvrščanje (od 5. 12. 2026): kartico primeš in povlečeš (`vlecenjeVrste`, miška in prst), puščici ostaneta; vsaka kartica ima svojo barvo,
ki potuje z njo, premiki so animirani (`animirajVrsto`). Nino: otroci s samimi puščicami niso vedeli, kaj se je premaknilo. Velja tudi v igri v živo.
Preimenuj in izbriši (od 6. 12. 2026): na seznamu predmeta ima vsak kviz gumba ✎ (spremeni naslov in vrstico »Naslov:« v `vir`; id,
oddaje in slike ostanejo) in 🗑 (dokončno, z oddajami in slikami; za umik raje Skrij). Baza: `supabase_kvizi_preimenuj_izbrisi.sql`.
Podnaslovi v modulu (od 6. 12. 2026): na dnu vsakega modula je gumb ＋ Naslov (npr. modul »6. razred« → »Naravoslovje«, »Matematika«);
naslov se premika z 📁 ali vlečenjem. Naslov v modulu je zložljiv (harmonika, `sola_naslov_odprt:<id>` v brskalniku, privzeto zaprt;
nov naslov in naslov, pod katerega povlečeš kviz, se odpre). V predmetih učiteljev zgoraj ni več gumba ＋ Naslov (Nino), drugje ostane.
Izbira 📁 levo od kviza ima tudi naslove modula (»📁 6. razred › Naravoslovje«, od 7. 12. 2026): kviz gre na konec dela pod tem naslovom; izbira samo modula ga da pred prvi naslov. V razporedu je v `v` modula ključ `naslov:<id>`; baza brez sprememb.
Učiteljski računi in souredniki (od 7. 12. 2026): učitelj si račun naredi kar v Šoli (👤 › Prijava za učitelje › ✨ Nov učiteljski račun,
`register_teacher` iz Brihta-MAT, potrebna je šolska koda), Nino ga potrdi v Računih učencev (pasica »čaka na potrditev«, filter 👨‍🏫 Učitelji).
Lastnik predmeta na ⚙ Predmet › 👩‍🏫 Souredniki doda učitelja z e-naslovom: ta vidi predmet med svojimi in ureja kvize, module in naslove;
briše predmet in ureja sourednike samo lastnik. Baza: `supabase_predmeti_souredniki.sql` (po `supabase_predmeti_uciteljev.sql`).
Izvoz v Excel (od 7. 12. 2026): gumb 📥 Izvoz v Excel na predmetu učitelja (najprej del predmeta: celoten predmet, modul ali naslov; nato v drugem seznamu Vsi ali en kviz iz tega dela; na strani kviza je isti gumb z izbranim tem kvizom) → ena datoteka, list Kazalo
in en list na kviz v obliki predloge (pravilni zeleni, oznaka kviza v C3). Popravljeno datoteko naložiš z ＋ Dodaj › Kviz iz Excela (ali »📊 Naloži popravljen Excel« na strani kviza): vsak list popravi
svoj kviz po oznaki (rezultati in slike ostanejo, skrit ostane skrit, popravljeni ostanejo na svojem mestu; v izbrani modul gredo samo novi).
Ploščice v predmetu (od 7. 12. 2026, korak 1 načrta »platno in škarje«: Nino želi vse sestavljati brez kode): v predmetu učitelja
gumb ＋ Ploščica naredi podpredmet (npr. Angleščina › Spelling), gnezdeno do 8 ravni; ploščica je navaden `sola_tpredmeti` s stolpcem
`stars` (ima module, naslove, kvize, svoje ploščice). Ploščica brez razredov ima razrede nadrejenega (`razrediTP`, `_sola_tp_razredi`);
učenec vidi ploščico, če je zanj kaj v njej, in vse nadrejene. Ureja lastnik ali sourednik kateregakoli nadrejenega, briše samo lastnik
(z vsemi ploščicami v njej). Kartice predmetov in ploščic učitelj premika z vlečenjem (`vleciKartice`, stolpec `red`).
Baza: `supabase_predmeti_ploscice.sql` (po souredniki in kvizi_razredi).
＋ Dodaj (od 7. 12. 2026, korak 2; v pasu vsakega predmeta, tudi Računalništva in Fleksija) odpre izbiro: ⬆ Datoteka (kot prej),
🔗 Povezava (na seznamu se odpre neposredno, od 7. 12. 2026 brez vmesne kartice »Gremo!«; učitelj ureja z ✎ v vrstici: naslov, https naslov, opis, emoji), 📝 Stran z besedilom (napiše se na strani; ## naslov, **krepko**,
*ležeče*, alineje, [besedilo](https://…), predogled sproti) in kviz (predmet učitelja: Kviz iz Excela, sicer urejevalnik). Ob dodajanju
izbereš modul (`vModul` doda ključ na konec modula). Povezava in stran sta vrstici v `sola_gradiva_dodana` (stolpci url, besedilo, opis,
emoji; ključ v razporedu `dodano:<id>`, `kljucR`), urejaš ju z ✏️ Uredi na strani gradiva. V predmetu učitelja ureja lastnik/sourednik
(`_sola_sme_gradivo`), drugje vsak učitelj. Baza: `supabase_gradiva_vsebine.sql` (po supabase_gradiva.sql in ploscice).
Domača stran kot platno (od 7. 12. 2026, korak 3): ena mreža »Tvoji predmeti« (vgrajeni PREDMETI, predmeti učiteljev, ORODJA, nove
kartice) in kartica ＋ Nov predmet za vsakega učitelja. Skrbnik (teachers.admin, Nino) ima gumb ✏️ Uredi domačo stran: kartice vleče,
🙈 skrije (tudi iz menija Predmeti), ✎ ureja ime, opis, ikono, barvo, povezavo ali čipe; ＋ Kartica s povezavami doda novo (id `k-…`).
Vse je v eni vrstici `sola_domov.nastavitve` (red, kartice, nove), `DOMOV` v index.html; vgrajene kartice dobijo prekrivne lastnosti
(`uporabiDomov`, ↺ Izvirno jih vrne). Računalništvo in Fleksi ostaneta v kodi (razredi, Max, Spelling), urejaš samo videz.
Kdo vidi (od 7. 12. 2026, Nino: za VSAK predmet, ploščico in kartico izbere sam): »👀 Vidijo vsi (tudi brez prijave)«, »👥 Samo izbrani
razredi« ali (pri ploščici in podpredmetu) »↪ Kot nadrejeni«. Gumb 👥 je v pasu predmeta (predmeti učiteljev: lastnik/sourednik;
vgrajeni Računalništvo, Fleksi in njihovi razredi/sklopi ter kartice s povezavami: skrbnik) in v načinu urejanja domače strani; pri
predmetu učitelja tudi v ⚙. Predmeti učiteljev: stolpec `javno` (`vidnostTP`, `_sola_tp_javno`, obiskovalec dobi `sola_tp_javni`,
nadrejeni samo za pot imajo `vidno = false` in ne pokažejo gradiv); vgrajeni: `DOMOV.kartice[id].vidnost` (`vidnostVgrajene`).
Pri izbranih razredih jih vidijo samo prijavljeni učenci teh razredov; učitelji vidijo vse. Datoteke so še vedno javne (skrivanje s strani).
Baza: `supabase_vidnost.sql` (po supabase_predmeti_ploscice.sql).
Meni ✏️ Uredi (od 7. 12. 2026, Nino: gumbi so bodli v oči): vsa dejanja učitelja v pasu predmeta so v enem neopaznem spustnem meniju
(`meniUrejanja`, `mi`, `miVidnosti`), ob kliku kontrasten seznam v vrstnem redu: Dodaj gradivo, Nov modul, (Nov naslov), Nova ploščica |
Kdo vidi, Nastavitve, Izvoz v Excel. Novih gumbov v pas ne dodajaj, dodaj postavko v meni.
Kartica s čipi (npr. Programi in igre) se ob kliku odpre kot svoja stran `#/k/<id>` (`stranKartice`): vsaka povezava je velika
kartica z ikono, imenom in neobveznim opisom (Nino, 7. 12. 2026); čipi na domači strani ostanejo bližnjice.
Isti meni povsod (od 7. 12. 2026, Nino: »v katerokoli smer grem«): Računalništvo, Fleksi (in njihovi sklopi), Programi in igre in vsaka
nova kartica s povezavami so strani kot predmet (`stranPredmet`; skupina zgoraj pokaže razrede/sklope, kartica povezave, nato ploščice,
gradiva in moduli). Meni ✏️ Uredi: Dodaj gradivo, Nov modul, Nov naslov (vsak učitelj), Nova ploščica, Kdo vidi, Uredi kartico (skrbnik).
Kartice brez lastne povezave so v `KARTICE` (id je predmet: `o-programi`, `k-…`); izjema je Moja besedila (svoja stran, url).
Ploščica v vgrajeni strani je predmet učitelja s `stars` = id strani (`povezajPloscice`, `najdiVgrajeno`); naredi jo samo skrbnik,
vidnost dobi ob nastanku (ne podeduje, ker je vgrajena vidnost v sola_domov). Vsi učitelji jo vidijo, ureja jo lastnik (`urejam`).
Baza: `supabase_ploscice_povsod.sql` (po supabase_vidnost.sql).
✏️ Uredi › Uredi stran (skrbnik, na vsaki vgrajeni strani, od 7. 12. 2026, Nino: »jaz odstranim in jaz dodam«): ime, ikona, barva,
kljukice »Kartice na strani«
(brez kljukice = `skrito`, skrito za vse, tudi v čipih in meniju; učenec skrite strani ne odpre).
Velik naslov in podnaslov (od 7. 12. 2026): ✏️ Uredi › Nov naslov (velik, kot »Uporabne povezave«) ali Nov podnaslov; gumb A↑/A↓ ob naslovu
preklopi velikost. Velik naslov ima v `sola_naslovi.besedilo` predpono »# « (`velikNaslov`, `imeRazd`), baza brez sprememb.
»Uporabne povezave« niso več v kodi (od 7. 12. 2026, Nino): povezave na vgrajenih straneh so gradiva (＋ Dodaj › Povezava,
velik naslov), urejaš/brišeš jih z ✎/🗑 v vrstici. Ne dodajaj `povezave` v PREDMETI (velja samo še za čipe ORODJA in kartic).
Modul na vsaki strani ima 👥 (od 7. 12. 2026): gradiva v modulu z razredi vidijo samo ti razredi (`zaMojRazred`, `modulGradiva`;
obiskovalec brez prijave jih ne vidi). Na vgrajenih straneh razrede modula nastavi vsak učitelj. Baza: `supabase_modul_razredi_povsod.sql`.
Povezave gredo skozi `varenUrl` (samo https, notranje poti, #/). Baza: `supabase_domov.sql` (po supabase_racuni_uciteljev.sql).
Če spreminjaš ORODJA v kodi, ne menjaj njihovih `id` (`o-besedila`, `o-programi`; do 7. 12. 2026 z dvopičjem, `preimenujDomov` stare ključe prevede): nanje so vezane nastavitve.
Razredi pri kvizu in modulu (od 27. 11. 2026): pri vsakem kvizu in modulu predmeta je gumb 👥 z izbiro razredov.
Kdo vidi kviz: razredi kviza → sicer razredi modula, v katerem je → sicer razredi predmeta. Učenec vidi predmet, če je
njegov razred pri predmetu ALI pri kakem kvizu/modulu v njem (Nino ima en predmet »Kvizko« za vse razrede).
Igra v živo dobi iste razrede. Baza: `supabase_kvizi_razredi.sql`.
Urejanje in podvajanje (od 27. 11. 2026): na strani kviza v predmetu učitelja sta gumba ✏️ Uredi kviz (isti urejevalnik kot »＋ Nov kviz«,
besedilo iz `vir`; skrit kviz ostane skrit) in 📋 Podvoji v … (izbira predmeta in modula; kopija je samostojen kviz z novim id-jem,
slike se naložijo znova, razredi kviza se ne kopirajo, velja modul oz. predmet). Za igro z vsemi razredi Nino naredi modul z vsemi razredi
in vanj podvoji kviz. Brez sprememb v bazi.
Slike pri vprašanjih (od 26. 11. 2026): učitelj jih doda v predogledu kviza (🔎 Poišči sliko: Wikimedia Commons + Openverse, slovenska beseda se prevede prek Wikidate; ali lastna slika); vezane so na besedilo vprašanja
(ostanejo po popravljenem Excelu), v shrambi `sola-gradiva/kvizi/`. Baza: `supabase_kvizi_slike.sql`.
Slike so skupne znotraj predmeta (od 5. 12. 2026): vprašanje brez lastne slike dobi sliko iz drugega kviza istega predmeta z ENAKIM
besedilom (npr. veliki mešani preizkus iz kvizov poglavij); izposojene ni mogoče odstraniti tam (stran pove, iz katerega kviza je).
Baza: `supabase_kvizi_slike_skupne.sql`; če kdaj znova poženeš `supabase_kvizi_slike.sql`, nato poženi še to.
🎮 Igraj sam (od 7. 12. 2026, Nino: učenci so bili žalostni, ker sami ne morejo igrati v živo): pri vsakem kvizu vadbe ima učenec
pasico z gumbom »🎮 Igraj sam« (`igraSam`). Videti je kot igra v živo, a samo zanj (jasno napisano, da to NI igra v živo z razredom;
učenci ne odpirajo svojih iger za sošolce, ker bi bila zmeda). 60 s na vprašanje, konča se, ko odgovori; točke 500–1000 za hitrost
in rekord sta samo na napravi (zabava); strežnik oceni vsak odgovor posebej, en odgovor na vprašanje (`sola_vaja_igra_odgovori`),
na koncu se poskus shrani kot običajna vadba (najboljši rezultat). Brez sprotnega spraševanja strežnika. Baza: `supabase_vaja_igra.sql`
(po `supabase_vaja_izbor.sql`). Vnos odgovora na napravi delita z igro v živo (`htmlVprasanjaIgre`, `poveziVnosIgre`).
Igra v živo (od 26. 11. 2026): pri kvizu v predmetu učitelja gumb 🎮 Igraj v živo → velik zaslon `#/igra/<id>`
(čakalnica, vprašanje s časom, pravilni odgovor, lestvica top 10 s premiki, stopničke razkrite po vrsti 3.–2.–bobni–1. s fanfarami;
naprave učencev mesto pokažejo šele po razkritju). Gumb 🔊 ▾ odpre nastavitve: glasba, teme, »Rezultat takoj, ko odgovorijo vsi« (privzeto vklopljeno). Učenci razredov predmeta dobijo pasico in odgovarjajo
na napravah; brez PIN-a. Gumb ⏩ Samodejno / ⏸ Čakam tebe (privzeto samodejno, kot želi Nino): pravilni odgovor in lestvica sta na tabli po 5 s, nato gre igra sama naprej. V čakalnici imajo učenci na napravi mini igro (sovica skače čez knjige in svinčnike, tap/preslednica, rekord na napravi; `sovicaTece`). Točke 500–1000 glede na hitrost, ocenjuje strežnik. Stran sprašuje za stanje vsako 1–1,5 s
(brez Realtime). Odstrani igralca (od 9. 12. 2026, Nino: podvojen račun je igro zadrževal pri vsakem vprašanju): v čakalnici klik na ime,
med igro gumb 👥 ▾ ali klik na krog »od N« (seznam, kdo še ni odgovoril, ✕ Odstrani); `sola_igra_odstrani` izbriše igralca in njegove
odgovore, tabela `sola_igra_odstranjeni` prepreči ponovno pridružitev, učenec vidi »Učitelj te je odstranil iz igre«. Glasba na tabli je izvirna, zgenerirana v brskalniku (Web Audio, `GLASBA`; teme Vesela, Retro, Vesolje, Mirna; v čakalnici se izbere posebej za čakalnico in za vprašanja, privzeto Retro + Mirna, kot želi Nino), gumb 🔊/🔇. Baza: `supabase_igra_v_zivo.sql`.

## Ure računalništva: samostojne interaktivne strani (obvezno od 23. 10. 2026)

Pri VSEH urah računalništva (racunalnistvo-3, -4, -5, -6, -6-9) so koraki ure
samostojne HTML strani, ki jih učenci prehodijo sami, brez učitelja (do 25
učencev; 3. r 8 do 9 let, 4. r 9 do 10 let, ostali 11 do 14 let; učiteljeva razlaga in delo v paru za to ne delujeta).
Ne delaj več Word zapisov, PDF prosojnic in delovnih listov za te ure.
Orodje, pravila zasnove in primer so v `orodja/samostojna-ura/README.md`:
preberi ga, preden začneš (tudi razdelek »Naučeno iz prakse«). Zgradi z
`zgradi.py`, preveri s `preveri.py` in poglej posnetke vseh nalog: naloga mora
biti rešljiva samo iz tega, kar je na zaslonu.

## Gradiva za uro

Vsaka ura je MAPA `gradiva/<predmet>/<YYYY-MM-DD> <N>. ura <Naslov ure>/` s koraki, ki
jih učenci prehodijo po vrsti:

- `1 Navodila.md`: cilj ure (## 🎯 Cilj ure), kriteriji uspešnosti, kaj bomo delali (oštevilčeno);
- `2 Zapis.docx`: zapis za zvezek;
- `3 Razlaga.pdf`: razlaga učitelja (PDF prosojnic 1280×720, npr. iz HTML s headless Chrome `--print-to-pdf`);
- `4 Delovni list.docx` (če je);
- `5 Kviz.kviz`: ena vrstica, slug ali naslov kviza (slug = ime datoteke kviza, npr. `razgradnja-in-vzorci`).

Povezava je korak `N Ime.url`: prva vrstica je spletni naslov, neobvezno še
`opis=…` (ena kratka poved), `emoji=…` ali `slika=…` (pot od korena strani, npr.
`brihta.png`). Na seznamu se odpre neposredno (od 7. 12. 2026).

Številka določa vrstni red in se ne pokaže. Nato commit in push na `main`;
GitHub Action posodobi `gradiva.json` (v 1–2 minutah). Posamezne datoteke
neposredno v mapi predmeta še delujejo, a uro vedno objavi kot mapo.

Več v README.md.

## Fleksi Spelling: tedenski postopek

Nino reče npr. »Spelling, teden 2«. Takrat:

1. Vir: `/Users/ninokokalj/Library/CloudStorage/OneDrive-OŠŠempetervSavinjskidolini/1. Šolsko leto 26-27/Dejavnosti/Fleksi Angleščina/English/Spelling/Stopnja 2 (Year 2)/<1. ali 2.> ocenjevalno obdobje/Teden NN <vzorec>.pdf`
   (tedni 1 do 16 so v 1., 17 do 30 v 2. ocenjevalnem obdobju). Trenutna stopnja je **2**, skupina **Tree**.
   Če Nino reče drugo stopnjo ali skupino, uporabi tisto.
2. Vsak PDF ima 3 strani: 1 Kite, 2 Boat, 3 Tree. Vzemi SAMO stran Tree (3. stran) in preveri,
   da je na njej »Tree« in »My test«. Uporabi pypdf ali pymupdf (če ga ni: `pip3 install --user pypdf`).
   Originala na OneDrivu ne spreminjaj.
3. **En teden = ena mapa** (Nino, 21. 12. 2026: list, narek in test tedna morajo biti skupaj):
   `gradiva/fleksi-spelling/<YYYY-MM-DD> Week <N> <vzorec>/`. Datum je ponedeljek, ko učenci dobijo list
   (če Nino ne reče drugače, najbližji ponedeljek), N brez vodilne ničle, vzorec iz imena vira
   (npr. `Teden 02 soft g.pdf` → mapa `2026-11-23 Week 2 soft g/`). Na strani je mapa en vnos s koraki:
   - `1 Spelling sheet.pdf`: stran Tree;
   - `2 Dictation.html`: narek, stavek je v `00 Seznam besed in narek Stopnja <N>.pdf` (v mapi stopnje, stolpec »Narek«),
     po vzoru `2026-11-16 Week 1 dge ge/2 Dictation.html` (stavek velik, besede tedna obarvane);
   - `_Test.html`: test (12 besed v premešanem vrstnem redu s povedmi + narek, vzor `2026-12-14 Week 5 wr/3 Test.html`).
     Podčrtaj pred imenom: učenci ga NE vidijo, dokler test ni napisan. Iz njega `spelling.py` naredi korak
     »Test words« v Teaching. Ko `spelling.py` zgradi naslednjo uro, `_Test.html` prejšnjega tedna sam preimenuje v
     `3 Test.html` (korak za vajo). Ne preimenuj ga sam prej.
   Ne delaj več posameznih datotek `Week <N> ….pdf` / `Dictation.html` / `Test.html` v korenu Spelling. Viden je vsem, tudi učencem
   (Nino se je tako odločil).
   Tedni do 11 (do 1. 2. 2027) so že naloženi vnaprej (mape od 21. 12. 2026; tedni 1 do 6 so bili že razdeljeni). Vnaprej naloženo gradivo se NIKOLI ne objavi
   samo: ostane skrito, dokler ga Nino ne objavi s stikalom 👁/🙈 (prijavljen kot učitelj). Tako se je odločil.
   Ko Nino reče »Spelling, teden N« za že naložen teden, preveri, da sta list in narek tam, in ju objavi
   sam (glej »Objava gradiva brez prijave« spodaj). Če skripta ne teče, mu povej, da ju objavi s stikalom.
4. `python3 scripts/gradiva.py`, nato commit in push na `main`.
5. Ninu povej naslov in da je čez 1 do 2 minuti na strani (Fleksi › Angleščina › Spelling).

Pravilo točkovanja na listih: vse natisnjene besede (tudi zvezdica) se točkujejo, okvir je »My test ___ / N«
(Kite 6, Boat 9, Tree 12). Če kdaj popravljaš liste, ostane tako v vseh stopnjah.

## Objava gradiva brez prijave

Ko Nino reče »objavi …« ali »skrij …« (tudi s telefona, v katerem koli klepetu), to narediš sam:

1. `python3 scripts/zahteva.py <predmet> "<del imena>"` (dodaj `--skrij` za skrivanje). Skripta preveri ime
   v gradiva.json in doda vrstico v `objave/zahteve.jsonl`. Vse, kar se ujema, se objavi ali skrije
   (»Week 2« = list in narek).
2. Commit in push na `main`.
3. Ninov Mac (launchd `si.brihta.objave`) vsaki 2 minuti pogleda datoteko na GitHubu, izvede nove
   zahteve in mu pokaže obvestilo. Ninu povej, kaj si zahteval, in da bo na strani v največ 2 do 3 minutah,
   če je Mac prižgan. Potrditve ne vidiš: ne trdi, da je že objavljeno.

Če je klepet povezan z Macom in je dodana mapa `~/.config/brihta-sola`, lahko namesto tega zahtevo
odložiš v `$HOME/mnt/brihta-sola/vrsta/<ime>.zahteva` (JSON kot zgoraj) in po ~20 s prebereš
`<ime>.rezultat` (to je potrditev). Skrivnosti NIKOLI ne beri. Supabase iz Claudovih okolij ni dosegljiv.
V Supabase je zagnan `supabase_gradiva_skrivnost.sql`; namestitev na Macu: `~/.config/brihta-sola/namesti_vrsto.sh`.

## Fleksi Angleščina: Teaching (učiteljeve ure)

Nino ure gradi po Rosenshineovih načelih. Vsaka ura ima DVE različici z istim datumom in naslovom:
- `gradiva/fleksi-teaching/<ponedeljek> <Naslov>/` (ploščica **Teaching**, vidi jo SAMO učitelj, `samoUcitelj`):
  od 14. 12. 2026 (Nino: »uro vodim v celem zaslonu in govorim samo to, kar je na zaslonu«) je vsak korak razen
  `1 Lesson plan.md` **HTML diapozitiv** iz `orodja/teaching/zgradi.py` (navodila in oblika: `orodja/teaching/README.md`):
  na enem zaslonu DOBESEDNO besedilo iz Reading PDF (en korak na stran) ali vprašanja, neznane besede rumeno (klik = slika,
  pomen, slovensko; desno seznam), desno »🧑‍🏫 Say and do« (vprašanja ob branju → Question N), zgoraj kratko »🧒 Pupils«,
  odgovori skriti (tipka A). Next ▶/puščice listajo brez izhoda iz celega zaslona. Spelling in Reading sta od 14. 12. ločeni
  mapi na ponedeljek (glej Max spodaj). Ne piši več korakov `.md` s Pupils/Teacher
  brez besedila. Prvi korak je »Lesson plan« (.md: cilji, časi, kaj pripraviti, EVIO).
- **Our lessons NI VEČ** (Nino, 14. 12. 2026: podvaja Spelling in Reading). Ploščica in `gradiva/fleksi-lessons` sta izbrisana;
  ne delaj več povzetkov ure za učence.
- Besede za test spellinga s povedmi (naključni vrstni red) so vir v mapi tedna v Spelling: `_Test.html`
  (učenci ga ne vidijo; po testu postane korak `3 Test.html`). `spelling.py` iz njega naredi v Teaching › Spelling zadnji korak
  **»Test words«** (učitelj ga odpre na telefonu; Nino, 21. 12. 2026: »tam, kjer jih rabim, ko učim«), korak
  »Dictation and marking« pa po tipki A pokaže narek in 12 besed v vrstnem redu testa. Učenci pišejo 1 do 12,
  zamenjajo zvezke in popravljajo **po tabli** (ne več po listu, ki ga morda nimajo s sabo).
Teaching je naložen vnaprej (skrit) in se ne objavlja (vidi ga samo učitelj).
- Kljukice: v Teaching ima učitelj pri vsakem koraku gumb »⬜ Mark as done in class« (Supabase `supabase_kljukice.sql`,
  ključ = pot koraka). Ninov Mac jih vsaki 2 minuti izvozi v `~/Brihta-max/kljukice.json`.

### Max: tedenski agent za Fleksi (načrtovano opravilo »Claudio › Max«)
**Objava (od 12. 12. 2026, Nino):** Max NE potrebuje push in ga ne poskuša (Cowork ga blokira, add_repo v opravilu ne deluje). Max delo samo **commita v lokalni repozitorij na Macu** (device_bash, mapa `sola`, veja `main`), v sporočilu commita mora biti `(Max)`. Na GitHub ga samodejno objavi orodje na Macu (`Desna-roka/orodja/max_push.py`, launchd `si.claudio.max-push`: sobota 10.00 in 14.00, nedelja 9.00, ponedeljek 6.15), ki objavi samo Maxove commite. V dnevnik napiši »Commit <hash> čaka na samodejno objavo«, ne »push zavrnjen«.
**Max, OD 14. 12. 2026 (Nino): Spelling in Reading sta v Teaching DVE LOČENI MAPI** (Nino ju skriva in objavlja posebej;
spelling se zgodi vedno, Reading pogosto zamuja): `<pon> Spelling Week <T> test and Week <N> <vzorec>` naredi
`python3 orodja/teaching/spelling.py <pon> <T> <N>` (besede iz lista, narek; prej naredi še `_Test.html` v mapi tedna T v Spelling, sicer skripta ustavi);
`<pon> Reading <Naslov>` ima `1 Lesson plan.md` (z vrstico EVIO za oba dela) in diapozitive. Reading NIKOLI ne vsebuje spellinga
ali drugega besedila; nedokončano besedilo se naslednji ponedeljek nadaljuje v ISTI mapi (brez »part 2«). Reading ima stalno rutino korakov (Key words, Read page 1, Read page 2, Questions, Speak and write, Close; `orodja/teaching/README.md`). Starih mešanih ur (do 7. 12.) ni več; vse je v modulih.
V Teaching sta modula »Spelling« in »Reading comprehension« (`supabase_teaching_moduli.sql`); nova lekcija, katere ime se začne
s prvo besedo modula, gre vanj sama (`drevoPredmeta`, velja v vseh predmetih, beseda vsaj 4 črke). Zato imena map VEDNO začni s »Spelling« ali »Reading«.
Teden T je tisti, ki so ga dobili prejšnji ponedeljek (list z datumom prejšnjega ponedeljka); nikoli ne trdi, da je bil test, brez kljukice ali Ninovih besed.
**Max, OD 14. 12. 2026 (Nino): korake Teaching delaj kot diapozitive** po `orodja/teaching/README.md`: napiši
`orodja/teaching/ure/<ponedeljek> <Naslov>.json` (vzor `2026-12-14 Planting Trees.json`) in poženi `zgradi.py`. To VELJA PRED
delom prompta, ki opisuje korake `.md` (## 🧒 Pupils / ## 🧑‍🏫 Teacher). Besedilo vzemi dobesedno iz Reading PDF (pymupdf).
**Max, OD 30. 11. 2026 (sestanek Claudio in Max; to VELJA PRED koraki 2, 3, 4b in 6 v promptu opravila):**
- Tempo ni fiksen: učenci potrebujejo več podpore, Nino upočasni, nedokončano gre naprej ali za domačo nalogo.
- **Položaj razreda** je v Vrtu znanja `fleksi-polozaj.md` (piše Claudio vsak ponedeljek po uri). Beri ga PRVEGA, nato kljukice
  »Done in class« (samo odkljukano je narejeno; zelena kljukica na zavihku ni dovolj). Če datoteka ni posodobljena po zadnjem
  ponedeljku in kljukic ni, NE predpostavi plana: pripravi samo Spelling in vprašaj Nina, kje je Reading.
- **Spelling in Reading sta LOČENA.** Spelling gre po koledarju in se nikoli ne spremeni (test in narek Week N-1, nov vzorec Week N);
  v Teaching je svoja mapa (modul Spelling), NI v imenu Reading ure.
  Reading gre po razredu, NIKOLI po datumu v gradiva.json: naslednje besedilo je prvo za zadnjim res končanim; če je bila domača
  naloga, Reading začni s pregledom. Ura se imenuje po Reading besedilu.
- Reading načrtuj v majhnih korakih z označeno »točko za ustavitev« in kaj gre domov, če zmanjka časa.
- Vrstica za Zoro: »Zora: pon <d. m.> 3. ura Fleksi: Spelling Week <N-1> test, Reading <naslov>; besede za test: Teaching › Spelling,
  zadnji korak »Test words« (na telefonu); pred uro objavi spelling <N>; po uri Claudio vpiše EVIO«.
  (Nino, 21. 12. 2026: test je bil 21. 12. brez besed, ker planer ni povedal, kje so. Del »besede za test« je OBVEZEN.)
  Max to vrstico napiše VSAKO soboto, tudi ko je ura že pripravljena in ne gradi ničesar. Prej preveri, da
  `gradiva/fleksi-spelling/<datum> Week <N-1> <vzorec>/_Test.html` (ali `3 Test.html`) obstaja in ima 12 besed s povedmi. Če ga ni ali je nepopoln,
  to NI tiha napaka: ga naredi, ali (če ne more) Ninu pošlje sporočilo »Za pon <d. m.> ni besed za test spellinga«.
Vsako soboto ob 8.49 pripravi naslednjo ponedeljkovo uro (Teaching: mapa Spelling in mapa Reading, SKRITO), nič ne objavi. Iz `~/Brihta-max/kljukice.json`
razbere, kateri koraki zadnje ure so bili narejeni; neodkljukane prenese v naslednjo uro (npr. kot Look back) ali
jih omeni Ninu. Mape `~/.config/brihta-sola` (skrivnost) Max ne potrebuje in je ne bere.
V `1 Lesson plan.md` vsake ure je pod »🎯 Today« vrstica `EVIO: …` (1 do 2 povedi v slovenščini, brez imen):
Zora jo prepiše v jutranji planer kot vpis za TJA 5/3.

## Assessment (ocene/, samo učitelj)

Ploščica **Assessment** (Fleksi › Angleščina, `samoUcitelj`, `url: 'ocene/'`) odpre `ocene/index.html`: vnos točk
testa spellinga (Tree, 0 do 12) po tednih in pregled (povprečja, barve, trend). Deluje samo s prijavo učitelja
(seja iz localStorage `sola_ucitelj_v2`). Podatki so v Supabase (`supabase_ocene.sql`, tabeli sola_ocene_ucenci in
sola_ocene_spelling), skupina `fleksi-5-3`.
**Lestvice kažejo samo uporabniško ime** (npr. ben7), kot v Brihta-MAT: NIKOLI pravega imena (`display_name`) in nikoli razreda ob imenu, v bazi
(kaj funkcija vrne) in na zaslonu (Nino, 24. 12. 2026). Nino tekmuje kot `pik5` in je na lestvicah iger viden pod tem imenom.
**Imena učencev in točke NIKOLI ne gredo v repozitorij** (je javen), tudi ne v SQL datoteke ali gradiva.json.
Učence vpiše Nino na strani (👥 Učenci) ali s SQL, ki ga dobi samo v klepetu. Imena: ime, pri enakih še začetnica priimka.

## Fleksi Reading: tedensko besedilo

Reading PDF-ji na OneDrivu (`.../English/Reading`) so od 16. 11. 2026 že očiščeni (brez Twinkl noge; Nino
je tako želel). Enaka kopija je v `~/Documents/Brihta-reading/`, originali s Twinkl nogo pa v
`~/Documents/Brihta-reading-originali-twinkl/`. Skripta za čiščenje novih datotek:
`~/Documents/Brihta-reading/_odstrani_twinkl_nogo.py` (nad nogo se ne sme spremeniti noben piksel).
Objavljamo SAMO raven **Tree** (`... 3 Tree.pdf`) iz `KS1 (Year 1 in 2)/<mesec>/`, BREZ strani z rešitvami
(stran z naslovom »Answers«), kot `gradiva/fleksi-reading/<ponedeljek> <Naslov>.pdf`. Ena na teden, isti
ponedeljki kot Spelling. Tedni do 1. 2. 2027 so naloženi vnaprej (skriti, dokler jih Nino ne objavi s stikalom):
Road Safety Week, Planting Trees, Hanukkah, Winter, New Year Celebrations Around the World, Epiphany,
The Snowball Fight Poem, All About Penguins, British Garden Birds, Rumpelstiltskin.
Pred objavo preveri: ni besede »twinkl« in ni »Answers« v besedilu, in poglej vse strani.

## Beri in raziskuj (trak člankov na domači strani, od 2. 12. 2026)

Na dnu domače strani se od desne proti levi vrtijo povezave na varne članke za otroke (`clanki.json`,
izris `izrisiClanke` v `index.html`; ustavi se ob miški/fokusu in z gumbom ⏸). Samo povezave na izvirne strani,
samo domene s seznama safe.si »Otroške spletne strani« (`DOVOLJENO` v `scripts/clanki.py`).
`python3 scripts/clanki.py --kandidati` zbere sveže članke (Časoris, Živ žav, Nat Geo Kids), `--preveri` preveri datoteko.
Izbor naredi načrtovano opravilo »Brihta › Beri in raziskuj« vsako nedeljo ob 18.30 (Haiku izbere 20 do 25 primernih iz `--kandidati --kratko`, skripta neprimerne teme izloči že prej,
commit in push). Kartice imajo sliko članka, a slik NE kopiramo k sebi (avtorske pravice; sodba SEU Renckhoff C-161/17): `--slike` zapiše povezavo na izvirno sliko (og:image, pri Časorisu ~570 px, pri RTV `<id>.jpg`), stran jo naloži z izvirnega strežnika z `referrerpolicy="no-referrer"` (Nino se je tako odločil 2. 12. 2026). Dovoljeni strežniki slik: `SLIKE_STREZNIKI` v skripti in index.html. `--pregled` naredi sliko vseh slik za pregled (neprimerna slika → članek ven). Emojiji iz clanki.json gredo v pisavo (`scripts/emoji_pisava.py` bere tudi clanki.json).

## Igraj in vadi (domača stran, od 21. 12. 2026)

Takoj pod pozdravom je za VSE (tudi brez prijave) razdelek »🎮 Igraj in vadi«: velike ploščice s posnetkom zaslona igre,
imenom in eno vrstico opisa (`htmlIger`, 3 v vrsti, na telefonu 2). Nadomesti kartico »Programi in igre« na domači strani
(`o-programi` je iz mreže izločen v `karticeDomov`; stran `#/k/o-programi` ostane). Privzete igre so `IGRE_PRIVZETE`
(slike v `slike/igre/*.webp`, posnetki 600 px); ko skrbnik kaj spremeni (＋ Dodaj igro, ✎, 🗑, ◀ ▶), velja `DOMOV.igre`.
Naložene slike gredo v shrambo `igre/<uuid>.jpg` (`slikaPot`); baza: `supabase_igre_slike.sql` (po supabase_domov.sql).
Obiskovalec brez prijave ima v oblačku sove »Izberi igro in začni!«. Gumb »Nadaljuj« v pozdravu se pokaže samo za predmet,
ki ga obiskovalec po »👥 Kdo vidi« sme videti (`smemVideti`).
Nove slike iger nariše ChatGPT (od 21. 12. 2026, Nino: posnetki zaslona niso bili lepi): skill `slike-iger`, orodje
`scripts/slike_iger.py` (`--navodila` v odložišče za ChatGPT na spletu, `--narisi` prek OpenAI API, `--namesti <slika> <igra>`).
**Brihta detektiv** (`detektiv/`, od 27. 12. 2026): logična igra, zaenkrat SAMO za pik5 (ploščica iz `IGRE_TESTNE`, vstop `detektiv/vstop.js`; drugi gredo
na domačo stran). Izvirnik je v `~/Documents/Desna-roka/brihta-detektiv`: popravi tam, poženi `python3 na-brihto.py`, nato commit in push. Za vse: `ZA_VSE = true`
v izvirnem `vstop.js`, ploščica med igre. Rešitve in listi za tisk ostanejo v Desna-roka, ne v tem repozitoriju. Napredek je na napravi, za vsak račun posebej.
**Rekordi in Izziv tedna** (od 24. 12. 2026, Nino: rekordi naj otroke motivirajo): na kartici Matematike, Angleščine in Zemljevida je
🏆 uporabniško ime prvega z rezultatom, prijavljen učenec vidi še »Tvoj rekord«, dva dni po rekordu oznaka »Nov rekord!«. Pod ploščicami je
deska »Izziv tedna na zemljevidu« (`#izziv`): »Premagaj <prvi>: <čas>«, prvi trije, otrokovo mesto in koliko mu manjka do naslednjega; vsak
ponedeljek (Ljubljana) druga celina (vrstni red `v_cel` v SQL; 21. 12. 2026 Evropa), štejejo samo časi tega tedna. Gumb odpre
`zemljevid-igra.html?tekma=<celina>`. Vse vrne en klic `sola_rekordi_domov` (`naloziRekorde`, `narisiRekorde`); brez njega je stran kot prej.
Igro prepozna `kljucIgreRekorda` po naslovu strani, ne po id. Izziv je skrit, če igre Zemljevid ni na seznamu. pik5 tu tekmuje kot vsi.
Baza: `supabase_rekordi_domov.sql` (po supabase_zemljevid_tekmovanje.sql, matematika/supabase_album.sql, anglescina/supabase_glagoli.sql).
**Videz domače strani: mirni slog** (od 21. 12. 2026; Nino je po pregledu s ChatGPT zavrnil barvne okvirje): »čarobnost je v
ilustracijah in sovi, vmesnik je miren«. En gradnik kartice povsod (igre, predmeti, članki): bela, tanek nevtralen rob `--line`,
mehka senca `--shadow-card`, koti `--r-card`; ob miški se dvigne. Ena glavna barva: rdeča sove `--brand` (Šola je rdeča, Matematika
zelena). Brez barvnih okvirjev, valovitih črt in debelih senc; pod naslovom sekcije kratka vrstica `.pod`. Pozdrav: krem pasica s
sovo `slike/sova-pozdrav.webp` (izrezana). Kartica predmeta pokaže sliko, če ima `slika` (`slike/predmeti/*.webp`, zdaj Računalništvo).
CSS je blok »Domača stran: mirni slog« na koncu sloga. Novih ilustracij zaenkrat ne delaj; če jih, v Geminiju v istem klepetu
(sova manjša, ob strani, svoj prizor, natanko dve krili).
**Brihtina pisarna** (noč 27. 12. 2026, zavihek »Pisarna«): 28 primerov v 7 predalih (izjave, opis storilca, alibi, vrstni red, tajna pisava, sledi, sef), po štirje od lahkega do
mojstrskega. `pisarna.js` = pravila in reševalniki, `pisarna-primeri.js` = primeri (rešitve niso zapisane, izračuna jih reševalnik), `pisarna-ui.js` = prikaz. Nove poišče
`ustvari-pisarna.js`, vse preveri `preveri-pisarna.js` (ena rešitev, nič odvečnega). Napredek gre v isto shrambo in oblak kot druge uganke.
Video z navodili: `detektiv/video-navodila.mp4` (gumb »Video: kako igram« na začetni strani igre in v »Kako igram?« med uganko; vir `~/Documents/Brihta-video/videi/brihta-detektiv`, prenese ga `na-brihto.py`).
Napredek učenca (rešene uganke, preiskave, Brihtina polica) shranjuje `detektiv/oblak.js` v bazo (`supabase_detektiv_napredek.sql`, zagnano 27. 12. 2026). Kraji, predmeti in
izgubljene stvari gredo vedno NA KONEC seznama (vrstni red je zapisan v kodah ugank); številke ugank do 999 uporabljajo samo prvih 12 krajev, da ostanejo enake.

## Programi in igre (kartica na domači strani, od 2. 12. 2026)

Kartica `ORODJA` z `povezave` (čipi na druge Brihtine strani): matematika, angleščina, potapljanje ladjic, Lego,
**Zastave sveta** (`svetovni-popotniki/vadba.html`, vadba za učence brez točk). Prijavljen učenec ima tam napredek
v Supabase: `supabase_zastave.sql` (tabela sola_zastave, RPC sola_zastave_shrani in sola_zastave_moje).

## Moja besedila (pisanje-besedil/)

Vse znanje o programu Moja besedila (baza, načini popravljanja, objava, odločitve)
je v `pisanje-besedil/CLAUDE.md`. Preberi ga, preden kaj spreminjaš.

## Video navodila za učence

Ko Nino prosi za video (»pripravi video: …«, »sestavi«), uporabi skill `video-navodila` in orodje v
`~/Documents/Brihta-video/` (zunaj repozitorija; README tam). Ne začenjaj znova. Nino posname samo glas.

## Emojiji (pisava Brihta Emoji)

Pisave strežemo sami iz `pisave/` (brez Google Fonts, GDPR): Nunito (`pisave/nunito.css`) in emojije. `index.html` nalaga lastno podmnožico Noto Color Emoji (COLRv1) iz `pisave/brihta-emoji.woff2`,
da so emojiji (tudi zastave) na Windows enaki kot drugod. Ko dodaš nov emoji v `index.html` ali v
gradivo (npr. `emoji=` v `.url`), poženi `python3 scripts/emoji_pisava.py` (potrebuje
`pip3 install --user fonttools brotli`) in commitaj `pisave/` in `index.html`. Emoji, ki ga v
podmnožici ni, se pokaže s sistemsko pisavo.

## Ikona in logotip

Rdeča sova (`brihta.png`, `apple-touch-icon.png`, `ikona-*.png`, `favicon-32.png`, `manifest.webmanifest`).
Izvor je `ikona-1024.png`: logotip iz `matematika/Brihta.svg`, zeleni deli prebarvani v rdečo (odtenek ~359°),
da se Šola loči od Matematike. Nove velikosti delaj iz `ikona-1024.png`.
