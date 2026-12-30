# Knjižnica učnih projektov: predloga in navodila

Vsak projekt je ena datoteka `knjiznica/<id>.mjs`. Vzor je `opis-oceta.mjs`: po njem so narejeni vsi drugi.
Program (`../vodeno.js`) iz datoteke sam sestavi vse korake, graditelj, stopnje pomoči, merila, vrstniški pregled in
učiteljeve predloge. Za nov projekt torej ni treba spreminjati programa, napišeš samo vsebino.

## Nov projekt v petih korakih
1. Kopiraj najbližji obstoječi projekt (enaka vrsta besedila, podobna starost) v `<nov-id>.mjs` in spremeni `id`.
2. Prepiši vsebino. Najprej napiši **zgled**, nato iz njega izpelji dele, merila in začetke povedi.
3. `node knjiznica/preveri.mjs -v` (preveri kontrolni seznam in naredi `kazalo.json`; brez napak mora biti 0).
4. Preizkusi v `_test.html` (lokalno): prehodi projekt kot učenec od Spoznaj do oddaje, na računalniku in ozkem zaslonu.
5. Šele nato objava (Ninov »da«).

## Polja
| Polje | Kaj je |
|---|---|
| `id, ime, razredi, emoji` | `id` = ime datoteke; `razredi` je seznam (`[4]` ali `[4, 5]`); iz prvega razreda se določi obdobje (1. do 3., 4. do 6., 7. do 9.) in s tem videz ter dolžina navodil |
| `vrsta` | vrsta iz `pomocnik.js` (samopregled ve, kaj preverjati) |
| `zvrst` | ime besedilne vrste za učitelja |
| `graditelj` | eden od osmih, glej spodaj, ali `lok` (učna pot) |
| `ure, cilj` | okviren čas in število besed |
| `kratko, un, navodilo` | opis za učitelja; povezava z učnim načrtom (**samo preverjeno**, sicer »Dodatna vsebina«); navodilo učencu |
| `uvod` | `mot` (spodbuda), `kaj`, `zakaj`, `komu` |
| `izbira` | neobvezno: učenec izbere, o kom ali o čem piše. V besedilih uporabi `{im} {ro} {da} {or}` (sklon) ali svoje ključe; velika začetnica: `{Im}` |
| `cilji, znacilnosti, kviz` | korak Spoznaj: 2 do 5 ciljev, `[znak, naslov, razlaga]`, kviz `{ v, da, ne }` |
| `zgled` | `odst: [[cona, besedilo]]`; oznaka v besedilu je `[[odlomek\|vrsta\|razlaga]]` (vrste so v `OZNAKE` v vodeno.js); `isci`: `[naloga, odgovor, …]`, odgovor mora biti dobesedno v zgledu |
| `nastaja` | kako poved raste: `[poved, razlaga]`, od splošne do natančne |
| `deli` | kartice graditelja: `id, ime, e, z` (cona uvod/jedro/zakljucek), `vpr` (vprašanja), `besede` (`[ime, [besede]]`), `zac` (začetki povedi, s presledkom na koncu), `primer`, `pozor`, `vec` (koliko kartic), `kratko`, `stran` (tehtnica), `polje` (pismo), `slika` (slike) |
| `povezave, naslovi` | povezovalne besede in zamisli za naslov |
| `merila` | 3 do 8: `[merilo, kaj narediš, če ga še ni]`; ista merila vidijo učenec, sošolec in učitelj |
| `sosed` | vrstniški pregled: `glej`, `z1`, `z2` (zvezdici), `ze` (želja) |
| `ucitelj` | `uvod` (motivacija v razredu), `potek`, `obcutljivo`, `nadgradnja`, `pohvale`, `koraki` (pogosti komentarji) |

## Graditelji
| Ime | Za kaj | Posebnost |
|---|---|---|
| `lik` | opis osebe | portret se riše iz učenčevih besed |
| `mreza` | opis, predstavitev | miselna mreža okrog teme |
| `pot` | zgodba, potopis | postaje po vrsti |
| `koraki` | navodila, postopki | oštevilčeni koraki, vrstni red |
| `tehtnica` | argumentiranje | potrebuje `trditev`, `stalisca`, dele s `stran: 'za'` in `'proti'`; učitelj lahko trditev zamenja |
| `pismo` | pismo, vabilo, prošnja, e-sporočilo | list s polji; vsak del potrebuje `polje` |
| `intervju` | intervju | pari vprašanje in odgovor |
| `slike` | pripoved po slikah | potrebuje `slike`; učenec jih najprej uredi |

Kje učenec piše: pri `pismo`, `intervju` in pri projektih z `zdruzi: 1` piše **naravnost na list ali kartico** (leva stran), plošča ob njej je
samo pomoč. `kratko` se tam pokaže kot namig v praznem polju, prvo vprašanje iz `vpr` pa nad njim, zato naj bosta kratka in jasna.
Pri ostalih projektih na karticah zbira besede, povedi piše v koraku Povedi.

## Učna pot (`graditelj: 'lok'`)
Najbogatejša oblika projekta. Vzor je **Moje počitnice** (`pocitnice/`). Pisanje je vrhunec poti: ko učenec odpre list,
ima s seboj prebrane zglede, zbirko izrazov, preizkušene trike in načrt. Program je v `../ucna-pot.js`, projekt je samo vsebina.

| Korak | Kaj naredi učenec | Polja |
|---|---|---|
| Spoznaj | primerja seznam dogodkov in razvito besedilo | `uganka`, `seznam` (`a`, `b`: `[poved, oznaka, 'd' dogodek / 's' sodba / brez = podrobnost]`), `znacilnosti` |
| Zgledi | bere, razišče, nabira izraze | `zgledi` (vsaj 4): `[[odlomek\|c g o m z b\|razlaga]]`, znotraj njega `((izraz\|polica))`; `isci`, `seznam`, `triki` |
| Sraka (zbirka) | zamenja puste povedi, izbere omejeno število izrazov | `sraka`: `naj`, `najmanj`, `puscoba`, `kat` (police: zvok, vonj, dotik, gib, prid, obc, vzd, zac, vez, mis) |
| Delavnica | ena tehnika naenkrat: primerjaj, odkrij trik, poskusi | `vaje`: `moz`, `trik`, `pred`, `po`, `naloga`, `pr` (samopreverjanje: sam, brez, ima, vsaj, povedi, kratka, dolga), `del` (kateremu delu besedila pomaga) |
| Izberi | izbere en spomin in ga pod lupo zmanjša na en trenutek | `izberi`: `vpr`, `test`, `dan`, `trenutek`, `vrste` (vsaka vrsta doživetja ima svoja vprašanja); za 1. in 2. razred `slike: 1` |
| Načrt | z vprašanji zbere drobce, nato sestavi lok zgodbe | `lece`, `deli` (en del ima `vrh: 1`; `iz` = vrste začetka ali konca), `povej` |
| Piši | ob listu ima načrt, izraze, trike in pregled | `zdaj.pisi`, `slavje` (stran pred pisanjem in zlata poved) |

**Različica za vsak razred.** Štiri datoteke v `pocitnice/` (`r1-2`, `r3-4`, `r5-6`, `r7-9`) vrnejo projekt za izbrani razred,
`pocitnice-1.mjs` … `pocitnice-9.mjs` so samo tri vrstice. `zaRazred(seznam, r)` izbere elemente z `{ od, do }`; `jedro: [7, 8]` pomeni
»priporočeno« samo v teh razredih. Ne spreminjaj samo števila besed: vsak pas ima svoje zglede, vaje, izraze, vprašanja in merila.
Skupno polje `skupina` združi različice v eno kartico v knjižnici.

**Nova učna pot (npr. »Strah«, »Moj junak«)**: kopiraj mapo `pocitnice/` pod novim imenom in zamenjaj vsebino. Najprej napiši zglede,
iz njih izpelji izraze in vaje, šele nato vprašanja za načrt. Preveri z `preveri.mjs -v`, ki pozna vsa pravila učne poti
(npr. da vsak vzorčni odgovor prestane svoja merila in da vsaka naloga »poišči« res ima odgovor v besedilu).

**Merila in samopregled**: `pregled: { dozivetje: 1 }` vklopi opozorila »to je seznam«, obrabljen začetek ali konec in »bilo je lepo«.

## Stopnje pomoči (naredi jih program)
- **Z vodnikom** (polna): vprašanja, besede, začetki povedi in primeri so ves čas na zaslonu.
- **Z namigi** (delna): nekaj vprašanj in besed, ostalo učenec odpre, ko potrebuje.
- **Po svoje** (samostojna): brez korakov Zgled in Povedi, pomoč je skrita, a vedno na dosegu.

Učitelj določi začetno stopnjo za razred ali posameznega učenca in ali jo učenec sme zamenjati.
Učencu stopnje nikoli ne imenuj »lažja« ali »težja«.

## Kakovost (preveri pred objavo)
- Slovenščina: naravna, brez tujih stavčnih vzorcev; učenec »ti« (`-/a`), učitelj »vi«; narekovaji » «, tri pike …, brez pomišljajev kot vrinkov.
- Zgled je napisan, kot bi ga napisal dober učenec te starosti, in izpolnjuje vsa svoja merila.
- Začetki povedi in besede se morajo v besedilu slovnično ujemati (`Velika je kot` + `dlan`). Oblike po spolu: `prepričan/-a sem` program sam razdeli na dva gumba.
- Vprašanja so konkretna. »Kako velik je? S čim ga lahko primerjaš?« je bolje kot »Opiši predmet.«
- Mlajši: kratke povedi, malo kartic. Starejši: brez otročjih izrazov.
- Občutljive teme (družina, izguba, ločitev) imajo izbiro in opozorilo za učitelja.
- Brez pravih imen, naslovov in telefonskih številk. Podatki o živalih, knjigah in krajih so preverjeni.
- Repozitorij je javen: v projektu ni ničesar o resničnih učencih.
