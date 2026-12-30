# Moja besedila (pisanje-besedil/)

Spletni program za pisanje in popravljanje besedil (prej »Pisanje besedil«, nato
»Pisalnica«). Živi na https://brihta.github.io/sola/pisanje-besedil/ in je kartica
»✍️ Moja besedila« na glavni strani `sola/index.html`. Nino je avtor; piši mu v
slovenščini. Program uporabljajo v razredu, med živo uro, zato so popravki nujni
in morajo biti varni: majhni, preverjeni, takoj objavljeni.

## Datoteke
- `pisanje-besedil/index.html` je cela aplikacija v eni datoteki (HTML, CSS, JS). Urejevalnik je Quill 2.0.3,
  strežemo ga sami iz `pisanje-besedil/quill-2.0.3/` (nespremenjene datoteke iz npm, brez CDN zaradi GDPR).
- `supabase_pisanje.sql` (v korenu repozitorija) je baza: tabele, RPC funkcije, granti.
  Celo datoteko je mogoče pognati znova (`create or replace`, `add column if not exists`).
- Supabase projekt je isti kot pri Brihta-MAT in kvizih. Učenci se prijavijo z računom
  z Brihte (tabela `students`), učitelji pa s sejo iz `supabase_kvizi_ucitelj.sql` (`_sola_ucitelj`).

- `pisanje-besedil/pomocnik.js` (30. 12. 2026): vrste besedil (načrt, začetki povedi, merila), samopregled, primerjava
  prepisa s predlogo, področja napak, koristnost presoje. Čista logika brez zaslona; preizkus: `node pisanje-besedil/pomocnik.test.mjs`.
  Ob spremembi povečaj `?v=` pri `<script src="pomocnik.js?v=…">`.
- `supabase_pisanje_stopnje.sql` (30. 12. 2026): stopnje, oddaje, merila, prepis, odziv na presojo. **Zažene se PO `supabase_pisanje.sql`**,
  ker nekatere funkcije nadomesti; po vsakem ponovnem zagonu prve datoteke zaženi še drugo.

## Stopnje, oddaja in pregled (30. 12. 2026)
- `_sola_pis_faza`: prazno → pise → oddano → popravlja → (oddano …) → koncano. Oddaja NI zaklep: učenec lahko piše naprej.
  Vsaka oddaja shrani posnetek v `sola_pis_oddaje` (učenec: »Kako raste moje besedilo«, učitelj: »Oddaje«).
  Stara besedila s popravki so samodejno v stopnji »popravlja«.
- Projekt ima `vrsta`, `cilj` (besed), `merila` (seznam), `predloga` (prepis) in `pomoc` (vklop pomočnika).
- Učenec: »💡 Pomoč« (Načrt, Začetki, Preglej). Pomočnik samo pokaže mesto in vpraša; NIKOLI ne popravi sam (Ninovo načelo »Popravi sam«).
  Pred oddajo se učenec oceni po merilih (ni ocena). Končana besedila so knjige na »Moji polici«; 6 značk je za navade (oddal, izboljšal,
  pomagal), ne za dolžino ali število napak. Lestvice ni namenoma.
- Prepis: učenec sam preveri (»Preveri prepis«), učitelj »✨ Samodejno preglej prepise«: enaki → končano, z razlikami → popravki in
  vrnitev. Nedokončanih (manj kot 85 % besed) in zelo različnih se ne dotakne. Besedila učencev se nikoli ne spremenijo.
- Učitelj: »▶ Preglej po vrsti«, »Vrni učencu in naprej« (Ctrl/Cmd+Enter), pogoste povedi za komentar (`fraze`, vsak učitelj svoje),
  »Kaj razredu dela težave« (od 3 učencev naprej), osvežitev seznama na 15 s.
- Presoja: 3 vprašanja za vajo (enkrat na napravo), merilnik koristnosti, avtor anonimno odgovori (`odziv`). »Dodaj v presojo« razdeli
  samo pozna besedila; »Razdeli znova« pa IZBRIŠE vse presoje (opozori).
- Varnost pisanja: ob sporu različic (KONFLIKT) se učenčevo besedilo ponudi nazaj (»Vrni moje besedilo«); brez povezave ostane kopija v napravi.

## Vodeni projekti (knjižnica, 30. 12. 2026)
- 40 projektov (in učna pot Moje počitnice v 9 različicah) za 1. do 9. razred v `knjiznica/<id>.mjs`; vzor je `opis-oceta.mjs`, navodila za nov projekt so v `knjiznica/NAVODILA.md`.
  Po vsaki spremembi vsebine: `node pisanje-besedil/knjiznica/preveri.mjs` (preveri kakovost in naredi `kazalo.json`).
- `vodeno.js` + `vodeno.css`: koraki Spoznaj, Zgled, Ideje, Povedi, Uredi, Piši; 8 graditeljev (lik, mreza, pot, koraki, tehtnica, pismo,
  intervju, slike); stopnje pomoči Z vodnikom, Z namigi, Po svoje. `ucitelj-knjiznica.js`: knjižnica, predogled, vključitev in nastavitev pomoči.
  Ob spremembi povečaj `UCNI_V` in `?v=` pri teh datotekah v `index.html` (sicer učencem ostane stara različica).
- **Učenec piše na levi, desna je samo pomoč** (Nino, 30. 12. 2026): v 15 projektih, kjer se piše na list ali kartice (`pismo`, `intervju`
  in vsi z `zdruzi: 1`), je vsak del na levi polje za pisanje; plošča na desni (na telefonu in tablici pod izbranim delom) ima samo vprašanja,
  začetke, besede in primer, nikoli polja za pisanje. Klik na besedo jo vstavi na list, ponoven klik jo odstrani (`naListu`, `kartaZaPisanje`,
  `vodnik` v `vodeno.js`). Ostalih 25 projektov (starejši razredi) najprej zbira besede na karticah, povedi pišejo v koraku Povedi.
- Baza (`supabase_pisanje_stopnje.sql`): `projekti.ucni` (id iz knjižnice), `ucni_nast` (stopnja, menjava, besede, trditev, posebnosti po učencih),
  `besedila.vodeno` (učenčev načrt; številka `r` prepreči, da bi stara naprava prepisala novejši načrt).
- Načela: končno besedilo vedno napiše učenec (gumbi vstavijo začetek ali besedo, nikoli celega besedila); stopnje pomoči pred učencem nikoli
  ne imenuj lažja ali težja; sošolci je ne vidijo; »poševnica« (`prepričan/-a`) se v besedilo vstavi kot izbrana oblika.
- Preizkus vseh projektov naenkrat: `_test.html` + `_avto.js` (lokalno, izključeno iz gita): `VKLOPI(stopnja)`, nato `VSE(null, izbira)`.

## Učna pot in »Moje počitnice« (30. 12. 2026)
- Ninova zamisel (Read Write Inc., Magpie Writing, WAGOLL): najprej se naučim, naberem in poskusim, **pisanje je vrhunec**. Načrt mora iz izkušnje
  narediti gradivo za pisanje, ne samo ogrodja. To je vzor za prihodnje projekte.
- `ucna-pot.js` + `ucna-pot.css`: koraki Spoznaj, Zgledi, Sraka, Delavnica, Izberi, Načrt, Piši (graditelj `lok`). Vsebina: `knjiznica/pocitnice/`,
  9 različic (`pocitnice-1` … `pocitnice-9`), v knjižnici ena kartica. Kako narediti novo pot: `knjiznica/NAVODILA.md`, razdelek Učna pot.
- Baza je nespremenjena: vse je v `besedila.vodeno` (omejitev 40.000 znakov, največ izmerjeno okoli 5.000).
- 1. in 2. razred (`mali`): slike namesto vprašanj, »besede« namesto »izrazi«, izbrano se samo postavi v pravi del zgodbe. 7. do 9.: brez srake in znakov.
- Po oddaji učenec izbere **zlato poved**; učitelj ima gumb »🏅 Razstava zlatih povedi« (brez imen).
- Samopregled doživetja (`pregledDozivetja` v `pomocnik.js`) dela samo pri projektih s `pregled.dozivetje`; pri drugih se ni nič spremenilo.
- Preizkus: `VKLOPI('polna', '4A', null, /^pocitnice/)`, nato `VSE()`; avtomatski učenec prehodi vse zglede, vaje in vrste doživetij.

## Objava
- Stran: commit in push na `main` → GitHub Pages, približno 1 minuta. Učenci naj pritisnejo Ctrl+F5.
- Baza: SQL mora Nino pognati v Supabase → SQL Editor. Ko je za Macom, mu ga daj s
  `LANG=en_US.UTF-8 pbcopy`. Ko je v razredu (šolski računalnik), mu SQL pokaži tudi v
  ```sql bloku, ker odložišče z Maca tja ne pride.
- Pred objavo JS preveri sintakso: izlušči inline `<script>` in poženi `node --check`.
  Za ogled je v `matematika/.claude/launch.json` nastavitev za predogled »sola« (port 8768).

## Podatkovni model (glavno)
- `sola_pis_projekti`: ime, opis (navodilo), razred ('4', '4A' ali NULL), presoja, arhiviran,
  zaklenjen, `popravi_sam` (privzeto **true**), `ucitelj_id` (lastnik; vsak učitelj vidi samo svoje).
- `sola_pis_besedila`: en zapis na učenca in projekt: naslov, `vsebina` (Quill delta, jsonb),
  besedilo (golo), besed, `verzija` (optimistično zaklepanje → KONFLIKT), urejal ('ucenec'/'ucitelj'),
  komentar, `popravki`, `rezerva`.
- `vsebina.naslov = {a, c}`: poravnava ('left'/'center'/'right') in barva naslova. Naslov je
  ločeno polje `<input>` nad Quillom. Privzeto je na sredini.
- `popravki = {pred, po, cas}` (+ `vsebina`, `verzija` v načinu »Popravi sam«): pred/po sta
  {naslov, besedilo} kot golo besedilo, iz njiju se izriše rdeča primerjava.
- `rezerva = {naslov, vsebina, besedilo, besed, cas}` je varovalka. `_sola_pis_zapisi` jo zapiše,
  ko se besedilo z vsaj 15 besedami naenkrat več kot prepolovi. Učitelj jo vrne z gumbom
  »↶ Vrni prejšnjo različico« (`sola_pis_u_vrni_rezervo`, ki zamenja trenutno besedilo in rezervo).
- `sola_pis_besedila.odklenjen` (18. 11. 2026): odklep za enega učenca. Ta učenec vidi in ureja projekt,
  tudi če je zaklenjen, zaprt ali za drug razred (`_sola_pis_vidi`, `sola_pis_shrani`). Uporaba: testni
  učenec **Piki** je dobil kopijo Anejevega besedila s Tejinimi popravki za preizkus »Preveri«.
  V vmesniku tega ni, nastavi se s SQL.
- `sola_pis_presoje`: vrstniška presoja »dve zvezdi in želja« (anonimno).
- `sola_pis_ucitelji`: ime učitelja, ki ga vidijo učenci (npr. »ga. Teja«).

## Načina popravljanja
- **Popravi sam** (privzeto; Nino želi tako, ker se le tako učenec kaj nauči): učitelj popravlja
  KOPIJO (`popravki.vsebina`), učenčevo besedilo ostane. Učenec levo vidi rdeče popravke,
  desno sam popravi svoje besedilo. Učitelj nato zeleno vidi, kaj je učenec popravil.
- **Preveri** (18. 11. 2026, za uro, ko učenci popravljajo): v »Popravi sam« ima učenec v rdečem okvirju gumb
  »✔ Preveri«. Primerja kot pri treh različicah: učiteljeve (`pred → po`) in učenčeve (`pred → zdaj`)
  spremembe na istem izhodišču `pred`; prekrivajoče so eno območje, popravek je vnesen, če je učenčeva
  različica območja enaka učiteljevi. (Neposredna primerjava `zdaj → po` se je pri veliko spremembah
  zamaknila: ✓ in oranžna vejica namesto ✗.) Učenčeve spremembe se ne združujejo v fraze (le učiteljeve).
  Sosednji območji, ločeni samo s presledki, se združita, če se tako ujemata (učiteljica »nesli « pred
  »sveče«, učenec » nesli« za »smo« je ista sprememba). Oznake: ✓ zeleno = vneseno, ✗ rdeče = še ne (pokaže prvotni popravek).
  Razlike drugje (nova napaka, dodan stavek) so oranžne »drugače kot v popravku«. Primerja se samo
  golo besedilo (tudi presledki), ne oblika. Učiteljica ima isti pogled kot zavihek »✔ Preverjanje«
  (privzet, ko je učenec po popravkih kaj spremenil). Koda: `preveriKose`, `preveriHtml`.
  `primerjaj(a, b, true)` vrne surovo primerjavo; `zdruzi` združi frazo samo, če imata oba dela dodano
  besedilo, sicer bi se presledek izgubil in bi se položaji (oblika, preverjanje) zamaknili.
  Na seznamu učencev projekta je stolpec »Popravljeno« (npr. 7/9, ✓ 9/9, 🟠 = drugače): stran ga
  izračuna v brskalniku iz `sola_pis_u_besedila` (brez spremembe baze), `preveriStevila`.
- **Vodeno popravljanje** (18. 11. 2026, privzeto v »Popravi sam«; Nino: prejšnji prikaz je bil za otroke
  pretežak): levo zavihek »👣 Korak za korakom« (drugi zavihek »📄 Vsi popravki« = stari prikaz s »Preveri«).
  En popravek naenkrat: navodilo z besedami (`navodilo`: dodaj vejico, velika začetnica, zbriši besedo,
  ne začni novega odstavka …), »Zdaj piše« / »Pravilno« (`odlomek`), pike za vse korake. Mesto je v
  urejevalniku rumeno (`oznaciMesto`: plast nad Quillom, besedila ne spreminja; pri dodajanju tanka rdeča
  črta s puščico nad vrstico, ne utripa in ne zakriva črk (Nino 18. 11.),
  in sosednji besedi). »📍 Pokaži v besedilu« postavi kazalec tja. Sproti preverja (ob `o.ob`, 400 ms);
  ko je popravek prav, po 1,4 s preide na naslednjega. Na koncu »🎉 Odlično!« ali oranžni koraki
  (»drugače kot v popravku«). Koraki in položaji pridejo iz `preveriKose` (`koraki`, `dodatno`).
- **Popravljam jaz**: učitelj piše naravnost v učenčevo besedilo. Nino tega načina ne želi kot privzetega.

## Odločitve in zgodovina
- Črkovalnik brskalnika je bil izklopljen, 10. 11. 2026 pa spet **vklopljen** (Nino je želel, da podčrta napake).
- Orodna vrstica (11. 11. 2026 urejena v skupine, da gre v eno vrsto pri ~870 px):
  ↶ ↷ | spustni meni vrste besedila (Navadno besedilo / Podnaslov) in velikosti |
  K L P in barva | poravnava (en gumb z ikono trenutne poravnave, odpre okence s štirimi).
  Skupine (`.skupina`) se lomijo samo kot celota.
- Seznami (15. 12. 2026, želja učencev): za poravnavo skupina z gumboma **Alineje** (pike) in **Oštevilčen seznam**
  (`data-l`, Quill format `list` = 'bullet'/'ordered', ponovni klik ga odstrani, Enter v prazni alineji konča seznam).
  Zamikanja (Tab, `indent`) ni. Golo besedilo in štetje besed se ne spremenita. V rdeči/zeleni primerjavi `oblika`
  da vrsticam `l`, `izrisi` nariše pike in številke (`.li`, `.li-zn`). V glavnem naslovu sta gumba onemogočena.
- Hierarhija (Ninova odločitev 11. 11. 2026): polje nad urejevalnikom je **Glavni naslov**
  (edini velik naslov, 2rem); znotraj besedila so samo **Podnaslovi** (h2) za sekcije in navadno
  besedilo. Naslov 1 (h1) ni več v meniju; stara besedila s h1 se še prikažejo (1.7em, manjše od
  glavnega naslova). Ko je kazalec v glavnem naslovu, meni pokaže »Glavni naslov«, meni vrste in
  velikosti sta onemogočena. Ko je kazalec v naslovu, poravnava in barva
  veljata za naslov.
- Rdeča/zelena primerjava (18. 11. 2026) prevzame obliko »po« različice: poravnavo vrstic, podnaslove
  (h1/h2), krepko, ležeče, podčrtano, barve in velikost ter poravnavo in barvo glavnega naslova
  (`oblika`, samo če se besedilo delte ujema z golim besedilom). Dodano (`ins`) ostane rdeče, brez
  barve iz besedila; zbrisano je brez oblike. Povod: Anejev
  podpis desno, njegov podnaslov in barvni naslov so bili levo videti, kot da jih je Teja pokvarila.
- Brez strežniške zgodovine različic, razen `rezerve`. Če učenec zbriše in shrani, je prejšnje
  besedilo ohranjeno samo v rezervi ali v `popravki.pred`/`po`.
- Prenos projekta k drugi učiteljici: skrbnik (`sola_pis_a_prenesi`) ali SQL `update sola_pis_projekti set ucitelj_id = …`.
- 10. 11. 2026, ura s 4.B (ga. Teja Perme): projekt »Jesenske počitnice« je prešel k Teji in je
  preklopljen na »Popravi sam«. Štirje že popravljeni teksti so bili vrnjeni učencem (oblikovanje izgubljeno).
- Podrobna zgodovina: `git log -- pisanje-besedil supabase_pisanje.sql`.

- Video navodila za učence (17. 11. 2026): `pisanje-besedil/navodila.mp4`, gumb »▶ Video: kako začnem« v glavi
  (učenec, učitelj, stran pred prijavo) odpre `<dialog id="video-okno">`. Izdelava (posnetek zaslona z lažnim
  strežnikom, snemalnica glasu, sestava s ffmpeg) je zunaj repozitorija v `~/Documents/Brihta-video/moja-besedila/`.

## Ideje za naprej
- Skupno lastništvo projekta (dva učitelja); zdaj ima projekt samo enega lastnika.
- Morda: učenec sam vidi gumb za vrnitev rezerve.
