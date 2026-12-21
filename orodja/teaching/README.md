# Teaching: diapozitivi za cel zaslon

Nino (14. 12. 2026): uro vodi v **celozaslonskem načinu** in govori samo to, kar je na zaslonu. Ne more preklapljati
med besedilom (PDF) in navodili. Zato je vsak korak Teaching (razen `1 Lesson plan.md`) **en HTML diapozitiv**, na
katerem je vse:

- **pravo besedilo** iz Reading PDF (dobesedno, po straneh: en korak na stran besedila) ali vprašanja s strani Questions;
- **neznane besede** v besedilu so rumeno podčrtane: klik pokaže sliko/emoji, preprost pomen v angleščini in slovensko;
  desno so vse naštete (📖 New words);
- **🧑‍🏫 Say and do** desno: kaj učitelj reče in vpraša ob tem besedilu, po vrsti, kratko (vprašanja ob branju, ki vodijo
  do vprašanj na listu);
- **🧒 Pupils** zgoraj: 2 do 3 kratka navodila za tablo;
- **odgovori** so skriti: tipka **A** ali gumb ✅ Answers, z vrstico iz besedila (📖), kjer je odgovor;
- **Next ▶** / puščice / klikalnik listajo na naslednji korak brez izhoda iz celega zaslona. Ob izhodu Brihta skoči
  na korak, ki je odprt (`korakIzOkvirja` v index.html), da tam odkljukaš »Done in class«.

## Dve enoti na ponedeljek (Nino, 14. 12. 2026)

Spelling in Reading sta **ločeni mapi** v Teaching, da ju Nino skriva in objavlja posebej (spelling se zgodi vedno,
Reading pogosto zamuja):
- `<pon> Spelling Week <T> test and Week <N> <vzorec>/`: `python3 orodja/teaching/spelling.py <pon> <T> <N>`
  (koraki Test, Dictation and marking z besedami za popravljanje po tabli (tipka A), New words, zadnji Test words
  samo za učitelja na telefonu; besede in pravilo z lista, narek iz Dictation). Pred tem naredi
  `gradiva/fleksi-spelling/<datum> Week <T> <vzorec>/_Test.html` (besede v premešanem vrstnem redu s povedmi,
  vzor `2026-12-14 Week 5 wr/3 Test.html`);
  brez njega `spelling.py` ustavi.
- `<pon> Reading <Naslov>/`: `1 Lesson plan.md` (vrstica EVIO za oba dela) + diapozitivi iz JSON. Samo eno besedilo,
  brez spellinga. Nedokončano besedilo se naslednji ponedeljek nadaljuje v ISTI mapi (ne delaj »part 2«).

## Stalna rutina Reading (Nino, 14. 12. 2026: »da postavim rutino, ki deluje«)

Vsaka Reading lekcija ima ISTE korake v istem vrstnem redu (vzorci: `ure/2026-11-23 Reading All About Badgers.json`,
`2026-12-14 Reading Road Safety Week.json`, `2026-12-21 Reading Planting Trees.json`):
1 Lesson plan (.md, z EVIO) · 2 Key words (8 kartic) · 3 Read page 1 · 4 Read page 2 (🛑 stop point) · 5 Questions
(vsa vprašanja s strani Questions, odgovori + vrstica iz besedila) · 6 Speak and write (govorna vaja in kratko pisanje, ki
uporabi besede besedila) · 7 Close (hitri kviz, domača naloga). Lekcija lahko traja dva ponedeljka: ne delaj nove mape za
nadaljevanje, Nino nadaljuje na istih korakih (kljukice povedo, kje je).

## Kako narediš uro (Reading)

1. Napiši `orodja/teaching/ure/<ponedeljek> <Naslov>.json` (vzor: `ure/2026-12-14 Planting Trees.json`).
2. `python3 orodja/teaching/zgradi.py "orodja/teaching/ure/<…>.json"` zapiše `<N> <Ime>.html` v mapo ure.
3. V mapi ure ostane samo `1 Lesson plan.md` + HTML koraki (stare `.md` korake pobriši).
4. `python3 scripts/gradiva.py`, poglej vsak diapozitiv v brskalniku (1280×720: besedilo berljivo, nič ne prekriva).

## Oblika JSON

```json
{
  "mapa": "gradiva/fleksi-teaching/<ponedeljek> <Naslov>",
  "ura": "<Naslov>",
  "besede": { "sapling": ["🌱", "a young tree", "sadika"], "spade": ["svg:spade", "a tool for digging", "lopata"] },
  "koraki": [
    { "datoteka": "2 Read page 1", "naslov": "📖 Planting Trees · page 1", "minute": 5, "rosenshine": "Provide models",
      "ucenci": ["Follow the text with your finger."],
      "vsebina": [ { "tip": "besedilo", "naslov": "…", "odstavki": ["… a [[sapling]] …"], "seznam": ["…"], "stevilke": true } ],
      "ucitelj": ["Ask: \"…?\" (answer → Question 2)"] }
  ]
}
```

Bloki v `vsebina`:
- `besedilo`: `naslov`, `odstavki`, `seznam` (+ `stevilke: true` za 1. 2. 3.), `odstavki_po`; `slog`: `box` (Did You Know),
  `glos` (Glossary), `title` (velik naslov besedila), `dva` (seznam v dveh stolpcih).
- `kartice`: `besede` = velike kartice (slika + beseda, pomen ob kliku) za uvod besedišča.
- `ploscice`: besede za spelling; `{{k}}nee` = tiha/posebna črka obarvana.
- `vprasanja`: `[{ "v": "…", "moznosti": [...], "odgovor": "…", "kje": "vrstica iz besedila" }]`.
- `opomba`: rdeč okvir (🛑 točka za ustavitev).
- `html`: lasten HTML (redko).

V besedilu: `**krepko**`, `*ležeče*`, `[[beseda]]` ali `[[Prikaz|ključ]]` (ključ mora biti v `besede`), `{{x}}`.
Ikona: emoji ali `svg:` + eno od `spade, mesh, guard, compost, slit, kerb` (dodaj novo risbo v `SVG` v zgradi.py).
Pomen: preprosta angleščina za 10-letnika (največ ~10 besed), slovensko kratko.

## Pravila vsebine

- Besedilo prepiši **dobesedno** iz Reading PDF (Tree), brez Twinkl noge, brez strani Answers. Rešitve samo v `odgovor`.
- Neznane so besede, ki jih učenci 5. razreda (stopnja 2) verjetno ne poznajo: 6 do 15 na stran, ne vsaka.
- `ucitelj`: največ ~7 alinej, vsaka ena vrstica; vprašanja ob branju povežeš z vprašanji na listu (→ Question N).
- Spelling: vedno svoj korak s 12 besedami tedna (ploščice) in pravilom vzorca; test prejšnjega tedna je svoj korak.
- Brez imen učencev.
