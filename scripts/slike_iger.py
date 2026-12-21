#!/usr/bin/env python3
"""Slike za ploščice »Igraj in vadi« (domača stran), narisane s ChatGPT.

Dve poti, isto navodilo za risanje (enoten slog za vseh šest iger):

  A) ChatGPT na spletu (brez ključa, z Ninovo naročnino):
       python3 scripts/slike_iger.py --navodila            # vsa navodila v odložišče
       python3 scripts/slike_iger.py --navodila lego       # samo za eno igro
     Nino jih prilepi v ChatGPT, sliko prenese, nato:
       python3 scripts/slike_iger.py --namesti ~/Downloads/slika.png lego

  B) OpenAI API (ChatGPT nariše sam, potreben ključ):
       python3 scripts/slike_iger.py --narisi              # vseh šest, po 2 predloga
       python3 scripts/slike_iger.py --narisi lego --koliko 3
     Ključ: spremenljivka OPENAI_API_KEY ali datoteka ~/.config/brihta-igre/openai_kljuc
     (vpiše ga Nino sam). Predlogi gredo v ~/Documents/Brihta-igre-slike/<datum>/,
     pregled.html pokaže vse predloge kot ploščice na strani.

--namesti obreže sliko na 16 : 10, pomanjša na 600 × 375 in zapiše
slike/igre/<igra>.webp (isto ime kot prej, index.html se ne spremeni).
Izvirnik shrani v ~/Documents/Brihta-igre-slike/izbrane/. Objava: commit in push.
"""
import argparse, base64, datetime, html, json, os, shutil, subprocess, sys, urllib.error, urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CILJ = REPO / 'slike' / 'igre'
MAPA = Path.home() / 'Documents' / 'Brihta-igre-slike'
KLJUC = Path.home() / '.config' / 'brihta-igre' / 'openai_kljuc'
MODELI = ['gpt-image-1.5', 'gpt-image-1']   # prvi, ki ga račun ima

SLOG = (
    "Wide 3:2 illustration used as a clickable game tile on a learning website for "
    "children aged 8 to 14. Bright, cheerful, playful, bold flat-vector cartoon style "
    "with soft shading and thick rounded outlines, simple shapes, one big central subject "
    "that is easy to recognise even when the tile is only 300 pixels wide. "
    "Warm cream background (#FDF8EE) with lots of colour in the subject; main accent colour: {barva}. "
    "Somewhere in the scene is the site's mascot: a small, friendly, round RED owl with big "
    "round eyes and a small orange beak (always the same owl). "
    "Keep everything important in the middle; the top and bottom edges may be cropped to 16:10. "
    "Absolutely no words, letters, captions, logos, brand marks, trademarks or watermarks."
)

IGRE = {
    'matematika': dict(
        ime='Brihta matematika', barva='fresh green (#2E9E5B)',
        prizor="A math adventure: the red owl holding a giant pencil, surrounded by flying "
               "colourful digits 1 to 9 and big plus, minus and times signs, a few shiny star "
               "coins and a small golden trophy for competing with friends. Digits and maths "
               "symbols are allowed here, but no words."),
    'anglescina': dict(
        ime='Angleščina', barva='sky blue (#2F80ED) with a touch of red',
        prizor="Learning English words: an open picture book with speech bubbles popping out, "
               "each bubble shows a simple picture instead of a word (an apple, a cat, a sun, a "
               "bus). The red owl waves happily. Small red-white-blue bunting in the background."),
    'potapljanje-ladjic': dict(
        ime='Potapljanje ladjic', barva='deep sea blue and teal (#1C6E8C)',
        prizor="A battleship guessing game seen from above: a sea divided into a neat square "
               "grid, cute cartoon ships of different lengths on it, one big splash where a guess "
               "missed and one cartoon 'hit' burst on a ship. The red owl is a captain with a "
               "sailor hat looking through a telescope. Friendly, not violent, no fire or smoke."),
    'lego': dict(
        ime='Svet Lego junakov', barva='bright yellow and red (#F2C200, #E3342F)',
        prizor="Building with generic colourful interlocking toy bricks: blocky toy figures "
               "building a small colourful castle and a little rocket, loose bricks around them, "
               "the red owl placing the last brick on top. Generic toy bricks only, NOT a real "
               "brand: no brand logos, no text on the studs."),
    'zastave-sveta': dict(
        ime='Zastave sveta', barva='warm orange (#F2994A)',
        prizor="A flag guessing game: a smiling globe in the centre with a ring of small waving "
               "flags around it. Use simple invented flags made of stripes, circles and stars, "
               "NOT exact real national flags. The red owl with a small travel backpack holds a "
               "question-mark sign."),
    'zemljevid-sveta': dict(
        ime='Zemljevid sveta', barva='turquoise (#17A2B8) and sandy beige',
        prizor="Exploring the world map: a colourful cartoon world map with continents, map pins "
               "in a few places and a dotted travel line followed by a paper aeroplane. The red owl "
               "is an explorer with a magnifying glass. No country names, no labels."),
}


def navodilo(igra):
    g = IGRE[igra]
    return f"{g['prizor']}\n\n{SLOG.format(barva=g['barva'])}"


def v_odlozisce(besedilo):
    try:
        subprocess.run(['pbcopy'], input=besedilo.encode(), check=True)
        return True
    except Exception:
        return False


def izberi(igre):
    if not igre:
        return list(IGRE)
    slabe = [i for i in igre if i not in IGRE]
    if slabe:
        sys.exit(f"Ne poznam igre: {', '.join(slabe)}. Igre: {', '.join(IGRE)}")
    return igre


def ukaz_navodila(igre):
    deli = []
    for i in igre:
        deli.append(f"=== {IGRE[i]['ime']} ({i}) ===\n"
                    f"Nariši sliko (oblika 3:2, ležeča) po tem opisu:\n\n{navodilo(i)}")
    besedilo = '\n\n'.join(deli)
    print(besedilo)
    if v_odlozisce(besedilo):
        print(f"\n✔ Navodila ({len(igre)}) so v odložišču.", file=sys.stderr)


def kljuc():
    k = os.environ.get('OPENAI_API_KEY', '').strip()
    if not k and KLJUC.exists():
        k = KLJUC.read_text().strip()
    if not k:
        sys.exit("Ni ključa OpenAI. Nino naj ga vpiše sam v ~/.config/brihta-igre/openai_kljuc "
                 "(ali nastavi OPENAI_API_KEY). Brez ključa: --navodila in ChatGPT na spletu.")
    return k


def narisi_eno(k, prompt, koliko, model):
    telo = json.dumps(dict(model=model, prompt=prompt, size='1536x1024', n=koliko,
                           quality='medium')).encode()
    zah = urllib.request.Request('https://api.openai.com/v1/images/generations', data=telo,
                                 headers={'Authorization': f'Bearer {k}',
                                          'Content-Type': 'application/json'})
    with urllib.request.urlopen(zah, timeout=300) as r:
        return [base64.b64decode(d['b64_json']) for d in json.load(r)['data']]


def ukaz_narisi(igre, koliko, model):
    k = kljuc()
    mapa = MAPA / datetime.date.today().isoformat()
    mapa.mkdir(parents=True, exist_ok=True)
    modeli = [model] if model else MODELI
    for i in igre:
        print(f"🎨 {IGRE[i]['ime']} …", flush=True)
        for m in list(modeli):
            try:
                slike = narisi_eno(k, navodilo(i), koliko, m)
                break
            except urllib.error.HTTPError as e:
                sporocilo = e.read().decode(errors='replace')[:300]
                if e.code in (400, 403, 404) and 'model' in sporocilo.lower() and m != modeli[-1]:
                    modeli.remove(m)          # tega modela račun nima, poskusi naslednjega
                    continue
                sys.exit(f"OpenAI je zavrnil ({e.code}): {sporocilo}")
        obstojece = len(list(mapa.glob(f'{i}-*.png')))
        for n, b in enumerate(slike, obstojece + 1):
            (mapa / f'{i}-{n}.png').write_bytes(b)
            print(f"   {mapa / f'{i}-{n}.png'}")
    print(f"\nPregled: {pregled(mapa)}")


def pregled(mapa):
    """HTML s predlogi, prikazanimi kot ploščice na domači strani (16:10, ime, opis)."""
    vrste = []
    for i, g in IGRE.items():
        slike = sorted(mapa.glob(f'{i}-*.*'))
        if not slike:
            continue
        zdaj = CILJ / f'{i}.webp'
        kartice = [f'<figure><div class="sl"><img src="{zdaj.as_uri()}"></div>'
                   f'<figcaption>zdaj</figcaption></figure>'] if zdaj.exists() else []
        kartice += [f'<figure><div class="sl"><img src="{s.as_uri()}"></div>'
                    f'<figcaption>{html.escape(s.name)}</figcaption></figure>' for s in slike]
        vrste.append(f'<h2>{html.escape(g["ime"])} <small>({i})</small></h2>'
                     f'<div class="m">{"".join(kartice)}</div>')
    stran = MAPA / 'pregled.html' if mapa == MAPA else mapa / 'pregled.html'
    stran.write_text(
        '<!DOCTYPE html><meta charset="utf-8"><title>Predlogi slik iger</title><style>'
        'body{font-family:system-ui;background:#fdf8ee;margin:24px;color:#333}'
        '.m{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}'
        'figure{margin:0;background:#fff;border:2px solid #eee3cf;border-radius:16px;overflow:hidden}'
        '.sl{aspect-ratio:16/10;background:#f3eee4}.sl img{width:100%;height:100%;object-fit:cover}'
        'figcaption{padding:8px 12px;font-size:13px}h2 small{color:#999;font-weight:400}</style>'
        '<h1>Predlogi slik za »Igraj in vadi«</h1><p>Okvir je točno tak kot na strani (16 : 10).</p>'
        + ''.join(vrste), encoding='utf-8')
    return stran


def ukaz_namesti(slika, igra):
    from PIL import Image
    slika = Path(slika).expanduser()
    if igra not in IGRE:
        sys.exit(f"Ne poznam igre {igra}. Igre: {', '.join(IGRE)}")
    if not slika.exists():
        sys.exit(f"Ni datoteke {slika}")
    im = Image.open(slika).convert('RGB')
    s, v = im.size
    if s / v > 1.6:                       # preširoka: odreži levo in desno
        ns = round(v * 1.6); im = im.crop(((s - ns) // 2, 0, (s - ns) // 2 + ns, v))
    else:                                 # previsoka: odreži zgoraj in spodaj
        nv = round(s / 1.6); im = im.crop((0, (v - nv) // 2, s, (v - nv) // 2 + nv))
    im = im.resize((600, 375), Image.LANCZOS)
    MAPA.joinpath('izbrane').mkdir(parents=True, exist_ok=True)
    shutil.copy2(slika, MAPA / 'izbrane' / f'{igra}{slika.suffix.lower()}')
    zacasna = MAPA / 'izbrane' / f'{igra}-600.png'
    im.save(zacasna)
    cilj = CILJ / f'{igra}.webp'
    subprocess.run(['cwebp', '-quiet', '-q', '82', str(zacasna), '-o', str(cilj)], check=True)
    zacasna.unlink()
    print(f"✔ {IGRE[igra]['ime']}: {cilj.relative_to(REPO)} ({cilj.stat().st_size // 1024} KB)")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('igre', nargs='*', help=f"igre (privzeto vse): {', '.join(IGRE)}")
    p.add_argument('--navodila', action='store_true', help='navodila za ChatGPT v odložišče')
    p.add_argument('--narisi', action='store_true', help='nariši prek OpenAI API (potreben ključ)')
    p.add_argument('--koliko', type=int, default=2, help='predlogov na igro (privzeto 2)')
    p.add_argument('--model', help=f"model (privzeto prvi delujoč od {', '.join(MODELI)})")
    p.add_argument('--namesti', metavar='SLIKA', help='namesti sliko za eno igro: --namesti pot igra')
    p.add_argument('--pregled', metavar='MAPA', nargs='?', const=str(MAPA),
                   help='naredi pregled.html iz slik <igra>-*.png v mapi')
    a = p.parse_args()
    if a.namesti:
        if len(a.igre) != 1:
            sys.exit("Uporaba: --namesti <slika> <igra>")
        ukaz_namesti(a.namesti, a.igre[0])
    elif a.narisi:
        ukaz_narisi(izberi(a.igre), a.koliko, a.model)
    elif a.pregled:
        print(pregled(Path(a.pregled).expanduser()))
    else:
        ukaz_navodila(izberi(a.igre))


if __name__ == '__main__':
    main()
