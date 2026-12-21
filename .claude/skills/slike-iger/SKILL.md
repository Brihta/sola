---
name: slike-iger
description: Nove slike (logotipe) za ploščice »🎮 Igraj in vadi« na domači strani Šole nariše ChatGPT, Claude jih pregleda in namesti. Uporabi, ko Nino reče npr. »vprašaj ChatGPT za slike iger«, »nariši logotipe iger«, »nove slike za Igraj in vadi«, »slika za igro lego je grda« ali »/slike-iger«.
---

# Slike iger s ChatGPT

Ploščice »Igraj in vadi« (`htmlIger` v `index.html`) kažejo sliko 16 : 10, pod njo ime in opis.
Slike so `slike/igre/<igra>.webp` (600 × 375). Orodje: `scripts/slike_iger.py` (navodila za risanje,
risanje prek OpenAI API, pregled, namestitev). Igre: `matematika`, `anglescina`, `potapljanje-ladjic`,
`lego`, `zastave-sveta`, `zemljevid-sveta`. Vse imajo isti slog (kremno ozadje, rdeča sova Brihta, brez besedila);
opisi so v `IGRE` v skripti. Če Nino želi drugačen prizor ali slog, popravi `IGRE`/`SLOG` v skripti, ne piši navodil na roko.

## 1. Nariši

Najprej poskusi API (ChatGPT nariše sam):

```bash
python3 scripts/slike_iger.py --narisi            # vseh šest, po 2 predloga; ali: --narisi lego --koliko 3
```

- Če javi »Ni ključa OpenAI«: ključa NE vpisuj in ga ne prosi v klepet. Ninu povej, da ga vpiše sam
  v `~/.config/brihta-igre/openai_kljuc` (ustvari na platform.openai.com › API keys; ena slika stane nekaj centov),
  ali pa gremo prek ChatGPT na spletu (spodaj).
- Datoteke s ključem nikoli ne beri in je ne izpisuj.

**Brez ključa (ChatGPT na spletu):** `python3 scripts/slike_iger.py --navodila [igra …]` da navodila v odložišče.
Nino jih prilepi v ChatGPT (po eno igro v sporočilo) in slike prenese. Če Nino izrecno reče, da to naredi Claude,
lahko z njegovim dovoljenjem uporabiš Claude in Chrome na chatgpt.com (Nino mora biti prijavljen sam); za vsak prenos
datoteke ga vprašaj.

**Kako je šlo 21. 12. 2026 (Nino je bil zadovoljen):** ChatGPT (brezplačen, v Ninovem Chromu) je narisal 5 slik, nato
je zmanjkalo (»You're out of images«). Nino je želel, da so manj »AI«: v Geminiju (isti klepet, po ena slika na sporočilo)
»Redraw … hand-made children's book illustration, flat colours, hand-drawn ink outlines, paper/crayon texture, no glossy
highlights … keep the same composition and the same red owl«; 6. sliko (Zemljevid) je Gemini narisal na novo v istem slogu.
Gemini je samo ena slika na sporočilo. **Preveri krila sove**: dvakrat je imela dve leva krila oziroma tri krila (Zastave);
Geminiju natančno povej, katero krilo odstrani. Rep ob torbi (Zemljevid) ni krilo, Nino ga je hotel obdržati.
Shranjevanje iz Chroma: slika je `blob:`; nariši jo na platno in prenesi s klikom na povezavo (več prenosov zapored Chrome zadrži).

## 2. Preglej in izberi

- API: skripta izpiše `pregled.html` (predlogi v okvirju 16 : 10 ob trenutni sliki). Pošlji ga Ninu (SendUserFile, render).
- Splet: poišči najnovejše slike v `~/Downloads` (`ls -t ~/Downloads | head`).
- Vsako sliko poglej sam (Read). Zavrni: besedilo ali črke v sliki (razen števk pri matematiki), napačne prave zastave,
  znamke (LEGO logotip), nekaj strašnega, glavni motiv ob robu (rob se odreže). Ninu predlagaj najboljšo za vsako igro;
  izbere on.

## 3. Namesti

```bash
python3 scripts/slike_iger.py --namesti <pot do slike> <igra>
```

Obreže na 16 : 10, pomanjša, zapiše `slike/igre/<igra>.webp` (isto ime, `index.html` ostane), izvirnik shrani v
`~/Documents/Brihta-igre-slike/izbrane/`. Nato preveri v brskalniku (Static HTML Server, domača stran brez prijave,
računalnik in telefon) in Ninu pošlji posnetek.

## 4. Objava

Commit (`Igraj in vadi: nove slike iger (…)`). Push samo, ko Nino reče »da« (objava je javna). Če je Nino kdaj na strani
sam naložil sliko k igri (✎ › slika), ima tista prednost pred datoteko v repozitoriju.
