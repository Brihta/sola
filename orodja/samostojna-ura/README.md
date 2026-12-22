# Samostojna ura: interaktivne strani za korake ure

Ure računalništva so zgrajene tako, da jih učenci (4. razred 9 do 10 let,
ostali 11 do 14 let, okoli 25 v skupini) prehodijo **sami, s svojo hitrostjo, brez učitelja**. Vsak korak ure
je ena HTML stran, ki uči, preveri in odklene naslednji korak.

## Datoteke

| Datoteka | Kaj je |
|---|---|
| `engine.js`, `style.css` | pogon in videz strani (se vgradita v vsako stran) |
| `zgradi.py` | iz opisa ure (Python) naredi HTML strani |
| `preveri.py` | samodejno preklika vse zaslone in javi napake (Playwright) |
| `primer-7-ura-zapis-algoritma.py` | celoten primer ure, ki je v rabi; kopiraj ga za novo uro |

```
python3 zgradi.py "<opis-ure.py>" "<mapa ure v gradiva/...>"
python3 preveri.py "<mapa ure v gradiva/...>"
```

Opise ur shranjuj sem, kot `opisi/<predmet>/<YYYY-MM-DD> <N>. ura <Naslov>.py`,
da jih lahko kasneje popraviš in znova zgradiš.

## Pravila zasnove (obvezno)

1. **En zaslon, eno dejanje.** Največ dve kratki povedi, nato učenec nekaj naredi.
2. **Najprej primer, nato naloga.** Nov pojem pokaži na `info` zaslonu ali na
   nalogi, ki jo učenec samo zažene (npr. `grid` z `locked`).
3. **Vsaka naloga se preveri sama** in pove, *zakaj* je narobe (polje `why` pri
   vsaki napačni možnosti).
4. **Vsaka naloga ima 1 do 3 namige** (`hints`), ki USMERIJO (vprašanje, na kaj paziti),
   NIKOLI pa ne izdajo celega programa ali odgovora. Po zadnjem se pokaže »Pokaži rešitev«.
   Zaklep (od 26. 11. 2026, `ZAKLEP` v engine.js): namig se odklene šele po napačnem poskusu
   (vsak naslednji po novem poskusu), rešitev šele po vseh namigih in še 2 poskusih. Pri risar
   in grid poskus šteje samo, če je program drugačen kot pri prejšnjem zagonu.
5. **Brez dela v paru in brez učiteljeve razlage** kot pogoja za napredek.
6. **Jezik za starost:** kratke povedi, »ti«, oblike »/a« (naredil/a). V 4. razredu
   (9 do 10 let) še krajše: ena misel na poved, veliko emojijev in slik, brez zank
   (zanka je v 4. r šele pri Scratchu), mreža 4 × 4.
7. **Osnovna pot za vse v okoli 25 minutah.** Dodatno označi s `stars: '★★'` in
   `optional: True` (gumb »Preskoči«), ali kot zadnji korak ure »Izziv«.
8. **Dejavnost pred teorijo:** pojem vpelji skozi igro ali izziv.
9. Brez osebnih podatkov, brez zunanjih knjižnic in povezav (vse je v eni datoteki).
10. Nikoli pomišljajev (— ali –); uporabi vejico, dvopičje, oklepaj.
11. **Naloga se reši samo iz tega, kar je na zaslonu.** Vsi podatki (slika, vrsta,
    pravilo) morajo biti vidni. Če učenec lahko le ugiba s klikanjem, je naloga
    pokvarjena. `preveri.py` javi »NEPOPOLNO NAVODILO«, če se del uvoda ne prikaže.
12. **Pred prvo nalogo izbire povej, kako se dela:** »Klikni odgovor. Če je narobe,
    ti stran pove zakaj. Če ne veš, kako začeti, klikni Namig.«
13. **Mlajšim (4. r) daj naloge, ki jih znajo prebrati v eni sapi.** Težko nalogo
    (npr. igrače na traku) označi ★★ in `optional`, da jo lahko preskočijo.

## Vrste zaslonov

```python
info(naslov, html)                       # razlaga; razredi: big, box, warn, small, sym o/r/d, tk, tk loop
{'type':'choose', 'title', 'intro', 'options':[ch('besedilo', ok=True, why='...'), ...], 'hints':[...]}
                  # intro sme vsebovati <p>, <div>, mrežo (je v <div class="intro">); preveri posnetke
                  # 'abcd': True = možnosti ostanejo v danem vrstnem redu z oznakami A, B, C, D (kot na Bobrčku)
{'type':'order',  'title', 'intro', 'items':[koraki v PRAVEM vrstnem redu], 'hints'}
{'type':'match',  'title', 'pairs':[['levo','desno'], ...], 'hints'}
{'type':'check',  'title', 'html', 'label':'Prepisal/a sem v zvezek.'}   # zapis v zvezek
{'type':'grid',   'title', 'intro', 'n':5, 'target':[[vrstica,stolpec],...], 'solution':[...],
                  'loops':[2,3,4,5], 'max':4, 'start':[...], 'locked':True, 'win':'...', 'hints'}
                  # žetoni: 'R','L','D','U','P' (pobarvaj), 'N3' (ponovi 3× ( ), ')'
                  # 'max' šteje VSAK gumb v programu, tudi ')' (kar učenec vidi, to se šteje)
{'type':'trace',  'title', 'intro', 'path':[{'n':'z'},{'n':'e','a':'ne','q':'Ali je 65 = 40?','why':'...'},...], 'win'}
                  # diagram »Ugani število«; vozlišča: z i v e l m1 m2 b k
{'type':'guess',  'title', 'intro', 'hints'}               # igra Ugani število 1 do 100
{'type':'cards',  'title', 'n':8, 'hints'}                 # najdi največje med obrnjenimi kartami
{'type':'keys',   'title', 'intro', 'keys':'asdfjklč', 'n':25, 'min':85, 'win', 'hints'}
                  # pritisni označeno tipko; zaslonska tipkovnica z barvo prsta; ';' šteje kot č
{'type':'times',  'title', 'intro', 'tables':[2,3,4,5], 'n':10, 'save':True|'compare':True, 'win', 'hints'}
                  # poštevanka: natipkaj rezultat (številke zgoraj), meri čas in napake
{'type':'type',   'title', 'intro', 'text':'...', 'min':90, 'save':True|'compare':True, 'win', 'hints'}
                  # natipkaj vrstico; natančnost (Levenshtein) in hitrost; save = izhodišče, compare = primerjava z njim
{'type':'slogi',  'title', 'intro', 'paras':[['besedilo','Naslov 1'], ['besedilo','Navadno','zakaj?'], ...], 'win', 'hints'}
                  # mali urejevalnik: klikni odstavek, nato slog (Naslov, Naslov 1, Naslov 2, Navadno);
                  # desno se sproti riše podokno za krmarjenje; Preveri obarva napačne in pove zakaj
{'type':'pisi',   'id', 'title', 'intro', 'shrani':'ime', 'pred':[['Narava','Naslov 1'], ...],
                  'polja':[{'slog':'Naslov 1','oznaka':'...','zgled':'...'}, {'slog':'Navadno','oznaka','zgled','povedi':2,'besed':10}], 'win', 'hints'}
                  # učenec SAM napiše naslove in odstavek; sproti vidi slog in podokno za krmarjenje (pred = že obstoječi naslovi, njegovi so rumeni)
                  # preveri: naslov 1 do 6 besed, velika začetnica, brez pike, naslova različna, ne prepisan zgled;
                  # odstavek brez Enter (pokaže ¶), konča se s piko, vsaj 'povedi' povedi in 'besed' besed. Namigi so prosti, rešitve ni.
                  # shrani = besedilo ostane v brskalniku; <div data-pisi="ime" data-slogi="Naslov 1,Naslov 2,Navadno"></div>
                  # v html katerega koli zaslona (tudi na drugi strani) ga pokaže znova, npr. ko ga učenec tipka v Word
{'type':'zrcali', 'id':'n1', 'title', 'intro', 'os':'v'|'h', 'pol':['..RR', ...], 'obrni':False, 'demo':False, 'hints'}
                  # simetrija na mreži: pol = dana polovica (pri 'v' levi stolpci, pri 'h' zgornje vrstice), '.' prazno
                  # barve: R rdeča, Y rumena, G zelena, B modra, O oranžna, P vijolična, K rjava, C črna
                  # obrni = lik je desno/spodaj; demo = učenec klikne »Poglej, kako« in gleda zrcaljenje
                  # odziv loči: napačno mesto (✖), napačna barva (obroba), manjka, lik le prerisan (ne zrcaljen)
{'type':'zrcali', 'prosto':True, 'w':12, 'h':10, 'os':'v', 'barve':'RYGBOP'}   # prosto risanje, zrcalo riše samo
{'type':'risar',  'title', 'intro', 'tools':['F100','T90','Q90'], 'loops':[3,4,5,6], 'max':4, 'solution':[...],
                  'start':[...], 'locked':True, 'prosto':True, 'win', 'hints'}
                  # pisalo kot v Scratchu (razširitev Pero), bloki v barvah Scratcha, zamik v zanki kot v Scratchu
                  # žetoni: 'F100' pojdi 100 korakov, 'T90' obrni se ↻ 90°, 'Q90' obrni se ↺ 90°, 'N4' ponovi 4-krat, ')' konec
                  # spremenljivka dolžina: 'S10' nastavi na 10, 'A10' spremeni za 10, 'FV' pojdi dolžina korakov (okence z vrednostjo se pokaže samo)
                  # pogoj: 'I>60' / 'I<60' če dolžina > 60 potem, 'E' sicer, ')' konec če; barva pisala: 'Cg' zelena, 'Cr' rdeča, 'Cv' vijolična
                  # če je ')' v 'tools', je en sam gumb »konec« (za ponovi in če); v programu piše »konec ponovi« ali »konec če«
                  # pri barvnih nalogah se preverja tudi barva vsake črte (napačna barva je obkrožena)
                  # začne na sredini, smer desno (kot mačka v Scratchu); cilj = črte, ki jih nariše 'solution' (sivo)
                  # preverja MNOŽICO črt (vrstni red in smer risanja nista pomembna); manjkajoče oranžno, odvečne rdeče
                  # prosto = brez cilja, ustvarjanje (daj ga z 'optional': True, ker ga preveri.py ne zna rešiti)
                  # razreda ne poimenuj 'end' (preveri.py išče .end kot konec strani)
{'type':'postar', 'id', 'title', 'intro', 'predali':[{'k':'zad','t':'📌 Zadeva','why':'...'}, ...], 'karte':[['besedilo','zad','zakaj?'], ...],
                  'n':12, 'zivljenja':4, 'cas':14, 'win', 'hints'}
                  # IGRA: karta pride na trak, učenec jo klikne v pravi predal (ali tipka 1 do 5) pred iztekom časa (čas se krajša);
                  # točke za hitrost, 3 zapored ×2, srčki, rekord na napravi, zvok 🔇/🔊 (privzeto izklopljen). Napaka pove zakaj
                  # (why karte ali predala). Brez srčkov igra znova (n naključnih kart). Učenec nima »Pokaži rešitev« (samo preveri.py).
                  # 'navodilo': besedilo na začetni karti, kadar karte niso deli sporočila (npr. »Za vsako situacijo izberi PDF ali Word.«)
{'type':'slikar', 'id', 'title', 'intro', 'dok':[['Naslov','naslov'],['Poglavje','n1'],['Del','n2'],['Odstavek','p'], ...], 'slika':HMELJ, 'razmerje':640/548,
                  'mesto':7, 'zakaj':{-1:'...', 0:'...'}, 'sirina':[150,230], 'zacetna':560, 'vir':[['avtor','del'],['stran'],['cc']],
                  'virImena':['avtor','stran','licenca'], 'virResitev':'...', 'podatki':'<b>Ob sliki piše:</b> ...', 'win', 'hints'}
                  # MINI WORD v treh fazah: 1) sliko iz odložišča povleci (ali klikni sliko, nato črto ＋) ZA odstavek 'mesto'
                  # (napačna črta pove 'zakaj'), 2) pomanjšaj s krogcem: kot ohrani obliko, stranica raztegne (odziv + ↶ Razveljavi / Ctrl + Z),
                  # dobra širina je zelena na ravnilu (stran je široka 440 px), 3) pod sliko natipkaj vir (vsaka skupina 'vir' mora biti v njem)
{'type':'lovec',  'id', 'title', 'intro', 'deli':[['Za:',None,None,'oznaka'], ['dober del',None,'zakaj je v redu'], ['slab del','popravek','zakaj'], '\n', ...], 'win', 'hints'}
                  # IGRA Bonton detektiv: klikni napake v besedilu, vsaka se popravi pred očmi; zvezdice glede na zgrešene klike
                  # 'glava': napis nad besedilom (privzeto »Sporočilo, ki ga NE smemo poslati«); deli smejo biti HTML, tudi <img> (napačna slika → prava)
{'type':'arkada', 'id', 'title', 'intro', 'zacetek':[...], 'zanka':[...], 'tools':[...], 'resitev':{'zacetek':[...],'zanka':[...]},
                  'cilj':5, 'potrebne':[...], 'max':4, 'cas':40, 'locked':True, 'izberi':True, 'def_odprto':True, 'win', 'hints'}
                  # IGRA iz funkcij: učenec sestavi glavni program (ko kliknem 🏁, pred zanko + ponavljaj) iz klicev funkcij in igro takoj
                  # igra s puščicama (lovi predmet). Funkcije: pripravi, junak, padaj, ulov, nevarnost, vrti, mijav (definicije v ARK, engine.js).
                  # Program se izvaja dobesedno, zato so napake prave (pripravi v zanki: točke 0; padaj pred zanko: predmet obvisi).
                  # Po 4 s teka stran pove simptom (ne rešitve) in to šteje kot poskus. izberi = učenec izbere junaka, predmet, nevarnost.
{'type':'eposta', 'id', 'title', 'intro', 'za', 'start':{...}, 'zakleni_za':True, 'prejeto':'<html>', 'kljucne':[['knjig','sporočilo'], ...], 'besed':12,
                  'priponka':{'datoteke':[['Grad-risba-Ana.jpg', True], ['Zmaj-risba-Ana.jpg', False, 'zakaj ne'], ...]}, 'zgled':{...}, 'win', 'hints'}
                  # učenec napiše e-pošto; stran preveri naslov, zadevo, nagovor, namen, bonton, pozdrav in ime (rešitve ni)
                  # priponka = gumb 📎 Pripni datoteko odpre »Moje datoteke«; preveri, ali je pripeta in ali je prava (odziv iz 'zakaj ne')
{'type':'preimenuj', 'id', 'title', 'intro', 'ime':'IMG_4821.jpg', 'slika':'🏰', 'opis':[['grad','Napiši, KAJ je na sliki.']],
                  'vsebina':['grad','risb','slik'], 'zgled':'Grad-risba-Ana.jpg', 'win', 'hints'}
                  # učenec datoteki da razumljivo ime: končnica ostane (in ni dvojna), ni staro ali splošno ime (dokument1, IMG, nova slika),
                  # vsebuje vsak podniz iz 'opis' in še vsaj eno besedo, ki ni iz 'vsebina' (ime lastnika). Rešitve ni.
{'type':'zabava', 'id', 'title', 'intro', 'igra':'lovilec', 'junak':'🧺', 'zivljenja':3,
                  'krogi':[{'pravilo':'Ujemi <b>SLIKE</b>', 'prave':['grad.jpg', ...], 'napacne':[['spis.docx','.docx je besedilo.'], ...]}, ...], 'win', 'hints'}
                  # ARKADNA IGRA za konec ure: besede padajo, junaka premikaš s ← → (miška, prst, gumba); ujemi prave, napačna stane srček
                  # in pove zakaj. Vsakih 8 pravih je nov krog (pravilo iz 'krogi', hitreje). Rekord na napravi, Igraj znova.
                  # Korak se odklene po prvi končani igri. Besede naj bodo kratke (do ~25 znakov), 3 do 4 krogi iz snovi ure.
```

Vsak zaslon lahko ima še `stars` in `optional`.

**Izdelki za učiteljevo poročilo:** `stran(..., izdelki='racunalnistvo-3/2026-11-06-simetrija')`.
Stran potem zahteva prijavo (ali »Nadaljuj brez shranjevanja«), v glavi pokaže, za koga shranjuje,
in po vsaki rešeni nalogi zapiše v Supabase (`supabase_izdelki.sql`): stanje (sam, namig, rešitev),
poskuse, namige in pri `zrcali` še mrežo. Daj nalogam stalen `id`, da se ob popravku ure poročilo ne pomeša. Na koncu vsake strani se sam doda
zaslon »🎉 Končano!«.

**Nova vrsta naloge** (npr. za Scratch, binarna števila, omrežja): dodaj
`TYPES.<ime> = (s, c) => { ...; done('✅ ...'); return { solve: () => {...} }; }`
v `engine.js`. Funkcija `done()` odklene naprej, `feedback(html, 'ok'|'bad'|'hint')`
pokaže odziv. Nato znova zgradi in preveri **tudi stare ure**.

## Zaklep gumba »Naprej« na Brihti

Stran ob nalaganju pošlje `postMessage({tip:'brihta-korak', stanje:'zacetek'})`,
ob koncu pa `stanje:'koncano'`. Brihta (`index.html`) do takrat zaklene oranžni
gumb »Naprej« pod okvirjem. Strani brez tega sporočila gumba ne zaklenejo.
Napredek je shranjen v brskalniku učenca (localStorage).

## Kviz ure

Korak `.kviz` se odklene šele, ko so rešeni **vsi interaktivni koraki pred
njim** (`gradiva.py` jih označi z `interaktivno: true`, ker vsebujejo
`brihta-korak`). Do takrat učenec vidi seznam nerešenih korakov s povezavami.
Ko je odklenjen, se kviz ob prvem obisku odpre sam. Neobvezne izzive zato
postavi ZA kviz.

**Učitelj** (prijavljen kot učitelj) kviza nima nikoli zaklenjenega: na koraku
Kviz vidi naslov, število vprašanj in gumb »📊 Oddaje učencev in vprašanja«
(rezultati po učencih, povprečje, pravilnost po vprašanjih, Ponastavi, predogled
vprašanj). Zaklep velja samo za učence. Zelena kljukica pri interaktivnem koraku
pomeni, da je korak REŠEN (🎉 Končano!), ne le odprt, zato se kljukice in
zaklep vedno ujemajo. Pri spremembah `index.html` tega ne pokvari.

## Naučeno iz prakse

**6. r, 7. ura Slika in izvoz v PDF (6. B, 27. 11. 2026), predelano 11. 12. 2026 za 6. A:** Nino: ura bi lahko bila boljša,
suhoparna. Izbire, povezovanje in »uredi korake« so zamenjali: Slikovni detektiv (`lovec` s slikami, `glava`), igra `postar`
Dober ali slab vir, nova vrsta `slikar` (mini Word: postavi, pomanjšaj brez raztega, vir), v PDF delu igra PDF ali Word in
odkritje »poskusi popraviti PDF«. Zapis z vrzelmi kot pri 6. uri. Postopki v Wordu ostanejo kot `check`, a šele PO vaji v mini Wordu.

**6. do 9. r, 13. ura Program z več funkcijami (11. 12. 2026):** Nino želi igrive, razgibane ure, ne nalogo za nalogo.
Nova vrsta `arkada` (sestavi igro iz funkcij in jo igraj), igra `postar` za razvrščanje blokov v funkcije, gibalni odmor
(program za telo s funkcijo ogrevanje) in zasnova lastne igre. Preizkušeno z robotom, ki igra (igra je rešljiva v 20 s).

**6. do 9. r, 26. 11. 2026:** učenci so dvakrat kliknili Namig, dobili celo rešitev, jo
prepisali in nič znali. Zato zaklep namigov (pravilo 4) in namigi brez rešitev. Ko spremeniš
pogon, prezidaj VSE ure iz `opisi/` (vsebina ostane enaka, zamenja se le vgrajeni pogon).

**4. razred, 4. ura Algoritem po prostoru (3. 11. 2026), ura je uspela:** učenci so
uživali in delali vsak s svojo hitrostjo. Kar je šlo narobe in je popravljeno:

- Uvod naloge je bil v `<p>`; brskalnik je odvrgel vse od notranjega `<p>` naprej
  (učenka ni videla igrač in pravila, zato je ugibala). Zdaj je uvod v `<div>`, in
  `preveri.py` to preverja. Pri vsaki novi uri vseeno poglej posnetke VSEH nalog.
- Gumbi so bili pripeti na dno okvirja (velik prazen pas pod kratkimi zasloni).
  Zdaj so tik pod vsebino in pri dolgih nalogah prilepljeni na dno okna.
- Mrežo s sliko v uvodu naredi iz `<span>` z `display:inline-grid` (glej funkcijo
  `mreza()` v `opisi/racunalnistvo-4/2026-11-10 4. ura Algoritem po prostoru.py`).

**Bobrček (ACM Bober, 2. do 5. r):**

- Za 4. razred NI spletne vadnice; na bober.acm.si so vaje za goste šele od 6. r.
  Tekmovanje za 2. do 5. r je na papirnatih polah (PDF), naloge niso vse ABCD.
- Arhiv: https://tekmovanja.acm.si/?q=bober%2Fnaloge-re%C5%A1itve , pole po
  razredih: https://ucilnica.acm.si/course/view.php?id=103 (4. r 2024/25: id=2855).
- Pravih nalog NE prepisuj v repozitorij (je javen, licenca ni navedena). Napiši
  izvirne naloge v istem slogu in dodaj povezavo na pravo polo kot `.url` korak.
- Vaja za Bobrček je `choose` z `'abcd': True` (možnosti po vrsti z A, B, C, D, kot
  na tekmovanju; učitelj jih lahko uporabi tudi za glasovanje v razredu).
- Šolsko tekmovanje je novembra (2026: 9. do 20. 11.). Preveri, ali ima oddelek v
  tem oknu sploh uro, in to Ninu povej takoj.

**Bober (ACM, 6. do 9. r), vadnica za goste (preverjeno 5. 11. 2026):**

- Povezave `https://bober.acm.si/simple/guest/compete/<id>/` odprejo test brez obrazca (v vgrajenem brskalniku).
- Med reševanjem vadnica ne pove, ali je odgovor pravilen. Po »Zaključi« pokaže stran Rezultati
  (za vsako ODGOVORJENO nalogo Pravilen ali Napačen odgovor in točke); vsote ne pokaže.
- Vrstni red nalog in odgovorov se za vsak poskus premeša, zato list za odgovore s črkami ne deluje.
- Rezultat učenec vpiše v kviz `Samoocena …` (vsaka naloga: Pravilen, Napačen, Nisem odgovoril/a).
  Kvizi z id `…/samoocena-…` nimajo pravila 50 % (`supabase_kvizi_samoocena.sql`).

**6. r, 6. ura Naslovi, odstavki, slogi (6. B, 5. 11. 2026), predelano 27. 11. 2026:** ura je bila dolgočasna,
ker so učenci le klikali sloge na tujem besedilu (dvakrat v brskalniku, nato isto še v Wordu). Predelano po Rosenshineu:
ponovitev bližnjic, primer (prve vrstice so že urejene, naprej nadaljuje učenec), detektivski nalogi z znakom ¶,
učenec SAM napiše svoje poglavje (vrsta `pisi`) in ga natipka v Word, zapis v zvezek z vrzelmi (priklic iz glave,
gumb »Preveri svoje besede«). Isto besedilo naj se v brskalniku in v Wordu ne ponavlja.

**5. r, 7. ura Zgradba sporočila (5. B, 3. 12. 2026), predelano 10. 12. 2026 za 5. A:** Nino: ura je bila suhoparna,
otroci so samo klikali pravilne odgovore. Povezovanje in tri izbire so zamenjale igre `postar` (razvrsti pošto v predale
Zadeva, Nagovor, Namen, Pozdrav; nato Pošlji ali V koš) in `lovec` (Bonton detektiv). Pri podobnih urah (razvrščanje pojmov)
raje vzemi igro kot `match`.

**5. r, 8. ura Priponka (5. B, 17. 12. 2026):** v celoti v brskalniku, brez prave Arnes pošte (prijava v pošto bi zahtevala
preveč pomoči). Igri `postar` (končnice, razumljivo ime), nova vrsta `preimenuj`, priponka v `eposta` (pravo datoteko izbereš
med podobnimi: zmaj namesto gradu, .pptx namesto .jpg) in odgovor na sporočilo »priponke ni bilo«. Izziv: `lovec`.
**Zapis v zvezek = Word »Moj zvezek« (Nino, 17. 12. 2026):** učenci zapisa ne prepisujejo na papir. Odprejo svojo mapo (s svojim
imenom), v njej Word datoteko »Moj zvezek«, na konec napišejo datum in prilepijo zapis, nato shranijo. Korak `check` ima zato
4 kratke korake, zapis v `<div class="zapis" id="zapis">` in gumb »📋 Kopiraj zapis« (kopira z obliko; glej 5. r, 8. ura Priponka).
Oznaka: »Zapis sem prilepil/a v Moj zvezek in shranil/a.«

**Velik gumb Naprej na zaslonu Končano (Nino, 17. 12. 2026):** otroci niso našli Brihtinega gumba »Naprej« pod okvirjem.
Zaslon 🎉 Končano! ima zdaj velik zelen gumb »Naprej: <ime naslednjega koraka>« (Brihta na `koncano` odgovori z
`{tip:'brihta-naprej', ime}`, klik pošlje `stanje:'naprej'` in Brihta odpre naslednji korak). Vse ure so prezidane.

**Zabava na koncu VSAKE ure (Nino, 17. 12. 2026):** hitri učenci končajo prej in učitelja motijo. Zadnji korak ure je zato
`<N> Zabava <Ime igre>.html` (za kvizom in izzivom) z vrsto `zabava`: preprosta arkadna igra iz snovi ure, za zadnjih 5 do 7 minut.
Brihta (`index.html`) korak, katerega ime se začne z »Zabava«, učencu odpre šele, ko so rešeni vsi koraki in oddan kviz
(izzivov ne zahteva). Učitelj ga vidi vedno. Nove igre (kača, razbijanje kock, letalo, ki strelja) dodaj kot `igra:'…'` v `TYPES.zabava`.

**Napredek ure je po učencu (Nino, 22. 12. 2026):** na skupnem računalniku je naslednji oddelek vstopil v že »opravljeno«
uro, doma pa je učenec moral začeti znova. Zdaj so ključi napredka v `index.html` po učencu (`sola_ura:<id>:pot`,
`sola_ura_reseno:<id>:pot`; pogon že ima `brihta_ura8:<id>:pot`), napredek se shrani na strežnik
(`supabase_ura_napredek.sql`: `sola_napredek_shrani`, `sola_napredek_moj`) in ob prijavi naloži na katerikoli računalnik.
Ob prijavi in odjavi `pocistiNapredekUr` pobriše le napredek brez prijave (ključi brez id-ja). Nove ključe napredka
delaj po učencu in s predpono iz `NAPREDEK_UR`.
