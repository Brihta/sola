#!/usr/bin/env python3
"""Kotiček za branje na domači strani: varni članki za otroke (clanki.json).

  python3 scripts/clanki.py --kandidati --kratko   isto, ena vrstica na članek (za tedensko opravilo)
  python3 scripts/clanki.py --kandidati   zbere sveže članke z dovoljenih strani (JSON na izhod)
  python3 scripts/clanki.py --slike       za vsak članek poišče povezavo na izvirno sliko (polje slika)
  python3 scripts/clanki.py --pregled <pot.jpg>   vse sličice z zaporednimi številkami na eni sliki
  python3 scripts/clanki.py --preveri     preveri clanki.json (oblika, dovoljene domene, povezave delujejo)

Izbiro (kateri članki so primerni za osnovnošolce) naredi tedensko opravilo s
Claudom: prebere kandidate, izbere 15 do 25 člankov in zapiše clanki.json.
Na stran gredo SAMO povezave na domene iz DOVOLJENO (seznam safe.si
»Otroške spletne strani«); vse drugo --preveri zavrne.
"""
import html
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

KOREN = Path(__file__).resolve().parent.parent
DATOTEKA = KOREN / 'clanki.json'
# Slike NE kopiramo k sebi (avtorske pravice, sodba SEU Renckhoff C-161/17): stran jih prikaže
# z izvirnega strežnika vira (dovoljeno po Svensson/BestWater). Samo s teh strežnikov:
SLIKE_STREZNIKI = {'casoris.si', 'img.rtvcdn.si', 'cdn.creatureandcoagency.com', 'www.natgeokids.com'}
UA = 'BrihtaSola/1.0 (https://brihta.github.io/sola)'

# domena -> ime vira na strani
DOVOLJENO = {
    'casoris.si': 'Časoris',
    'ziv-zav.rtvslo.si': 'Živ žav',
    'www.natgeokids.com': 'Nat Geo Kids',
    'kids.nationalgeographic.com': 'Nat Geo Kids',
    'www.lahkonocnice.si': 'Lahkonočnice',
    'sl.wikipedia.org': 'Wikipedija',
    'veselasola.net': 'Vesela šola',
    'grini.si': 'Grini',
}
# Varovalka pred izbiro: kandidati s temi besedami (naslov, opis, kategorije) sploh ne pridejo do AI.
IZLOCI = re.compile(r'nasilj|spoln|nadlegov|zlorab|posilj|smrt|umrl|umr[eo]|žalovanj|samomor|drog|alkohol|cigaret|'
                    r'dopolnil|gta|volitv|župan|stranka|vlad[aei]\b|vojn|orožj|teror|greh|cerkev|škandal|'
                    r'za starše in učitelje|nagradn|akcija|bolezen|kašelj|rak\b|virus', re.I)
IZLOCI_KATEGORIJE = {'Books', 'Za starše in učitelje'}

VRSTE = {'slovenscina', 'okolje', 'naravoslovje', 'anglescina', 'zabava', 'novice', 'zdravje'}


def prenesi(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read().decode('utf-8', 'replace')


def rss(url, vir, jezik):
    out = []
    for it in re.findall(r'<item>(.*?)</item>', prenesi(url), re.S):
        g = lambda k: (re.search(rf'<{k}>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</{k}>', it, re.S) or [None, ''])[1].strip()
        opis = re.sub(r'<[^>]+>', '', html.unescape(g('description')))[:300]
        kat = re.findall(r'<category><!\[CDATA\[(.*?)\]\]>', it)
        out.append({'naslov': html.unescape(g('title')), 'url': g('link'), 'vir': vir, 'jezik': 'en' if 'English' in kat else jezik,
                    'datum': g('pubDate'), 'kategorije': re.findall(r'<category><!\[CDATA\[(.*?)\]\]>', it)[:4],
                    'opis': opis.strip()})
    return out


def ziv_zav():
    out, videno = [], set()
    for kat in ['zivali', 'rastline', 'moje-telo', 'zakaj-zato']:
        stran = prenesi(f'https://ziv-zav.rtvslo.si/raziskuj/{kat}')
        for pot, naslov in re.findall(r'href="(/clanek/[^"]+)"[^>]*title="([^"]+)"', stran):
            if pot in videno:
                continue
            videno.add(pot)
            out.append({'naslov': html.unescape(naslov), 'url': urljoin('https://ziv-zav.rtvslo.si', pot),
                        'vir': 'Živ žav', 'jezik': 'sl', 'kategorije': [kat]})
    return out


def kandidati():
    vse = []
    viri = [
        lambda: rss('https://casoris.si/feed/', 'Časoris', 'sl'),
        lambda: rss('https://casoris.si/feed/?paged=2', 'Časoris', 'sl'),
        lambda: rss('https://casoris.si/feed/?paged=3', 'Časoris', 'sl'),
        ziv_zav,
        lambda: rss('https://www.natgeokids.com/uk/feed/', 'Nat Geo Kids', 'en'),
    ]
    for v in viri:
        try:
            vse += v()
        except Exception as e:  # en vir ne sme ustaviti drugih
            print(f'Opozorilo: vir ni dosegljiv ({e})', file=sys.stderr)
    ostanejo = []
    for c in vse:
        besedilo = ' '.join([c['naslov'], c.get('opis', ''), *c.get('kategorije', [])])
        if IZLOCI.search(besedilo) or IZLOCI_KATEGORIJE & set(c.get('kategorije', [])):
            continue
        ostanejo.append(c)
    return ostanejo


def kratko(kand):
    """Ena vrstica na kandidata (manj žetonov za AI). * = že v clanki.json."""
    try:
        zdaj = {c['url'] for c in json.loads(DATOTEKA.read_text(encoding='utf-8'))['clanki']}
    except Exception:
        zdaj = set()
    for c in kand:
        opis = ' '.join(c.get('opis', '').split())[:110]
        kat = ','.join(c.get('kategorije', [])[:2])
        print(f"{'*' if c['url'] in zdaj else ' '} {c['vir']} | {c['jezik']} | {c['naslov']} | {kat} | {c['url']}" + (f' | {opis}' if opis else ''))


def najdi_sliko(url):
    """Povezava na izvirno sliko članka (og:image), po možnosti manjša različica z istega strežnika."""
    stran = prenesi(url)
    m = re.search(r'<meta[^>]+property="og:image"[^>]+content="([^"]+)"', stran) or \
        re.search(r'<meta[^>]+content="([^"]+)"[^>]+property="og:image"', stran)
    if not m:
        return None
    og = html.unescape(m.group(1))
    # Časoris (WordPress): v članku je ista slika v več velikostih, vzemi okrog 570 px.
    w = re.match(r'(https://casoris\.si/wp-content/uploads/.+?)(\.(?:jpe?g|png|webp))$', og)
    if w:
        osnova = re.sub(r'-scaled$', '', w.group(1))
        vel = re.findall(re.escape(osnova) + r'-(\d+)x(\d+)' + re.escape(w.group(2)), stran)
        prave = sorted((int(x), int(y)) for x, y in vel if 450 <= int(x) <= 800)
        if prave:
            return f'{osnova}-{prave[0][0]}x{prave[0][1]}{w.group(2)}'
    # RTV: <id>_fp-bb.jpg je velika, <id>.jpg je približno pol manjša.
    r = re.match(r'(https://img\.rtvcdn\.si/_up/upload/.+?)_fp-bb\.jpg$', og)
    if r:
        try:
            req = urllib.request.Request(r.group(1) + '.jpg', headers={'User-Agent': UA}, method='HEAD')
            with urllib.request.urlopen(req, timeout=25) as o:
                if o.status == 200:
                    return r.group(1) + '.jpg'
        except Exception:
            pass
    return og


def slike():
    podatki = json.loads(DATOTEKA.read_text(encoding='utf-8'))
    for c in podatki['clanki']:
        if c.get('slika', '').startswith('https://'):
            continue
        try:
            u = najdi_sliko(c['url'])
        except Exception as e:
            u = None
            print(f'Slike ni bilo mogoče najti ({e}): {c["naslov"]}')
        if u and urlparse(u).hostname in SLIKE_STREZNIKI:
            c['slika'] = u
        else:
            c.pop('slika', None)
            print(f'Brez slike (pokaže se emoji): {c["naslov"]}')
    DATOTEKA.write_text(json.dumps(podatki, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'Slik: {sum(1 for c in podatki["clanki"] if c.get("slika"))} od {len(podatki["clanki"])}')


def pregled(cilj):
    """Ena slika z vsemi sličicami in številkami (za hiter pregled, ali je kaka neprimerna)."""
    import io
    from PIL import Image, ImageDraw
    clanki = [c for c in json.loads(DATOTEKA.read_text(encoding='utf-8'))['clanki'] if c.get('slika')]
    W = Image.new('RGB', (5 * 240, ((len(clanki) + 4) // 5) * 135), 'white')
    d = ImageDraw.Draw(W)
    for i, c in enumerate(clanki):
        x, y = (i % 5) * 240, (i // 5) * 135
        req = urllib.request.Request(c['slika'], headers={'User-Agent': UA})
        with urllib.request.urlopen(req, timeout=25) as r:
            W.paste(Image.open(io.BytesIO(r.read())).convert('RGB').resize((240, 135)), (x, y))
        d.rectangle((x, y, x + 34, y + 24), fill='black')
        d.text((x + 6, y + 6), str(i + 1), fill='white')
    W.save(cilj, 'JPEG', quality=70)
    for i, c in enumerate(clanki, 1):
        print(f'{i}. {c["naslov"]}')


def preveri(splet=True):
    napake = []
    try:
        podatki = json.loads(DATOTEKA.read_text(encoding='utf-8'))
    except Exception as e:
        return [f'clanki.json ni berljiv: {e}']
    clanki = podatki.get('clanki')
    if not isinstance(clanki, list) or not clanki:
        return ['clanki.json: manjka seznam "clanki"']
    urlji = set()
    for i, c in enumerate(clanki, 1):
        k = f'{i}. ({c.get("naslov", "?")})'
        for polje in ('naslov', 'url', 'vir', 'emoji'):
            if not isinstance(c.get(polje), str) or not c[polje].strip():
                napake.append(f'{k}: manjka "{polje}"')
        u = c.get('url', '')
        p = urlparse(u)
        if p.scheme != 'https' or p.hostname not in DOVOLJENO:
            napake.append(f'{k}: domena ni na seznamu dovoljenih: {u}')
        if u in urlji:
            napake.append(f'{k}: podvojena povezava')
        urlji.add(u)
        if c.get('slika') and (not c['slika'].startswith('https://') or urlparse(c['slika']).hostname not in SLIKE_STREZNIKI):
            napake.append(f'{k}: slika mora biti povezava na izvirni strežnik vira (poženi --slike)')
        if c.get('vrsta') and c['vrsta'] not in VRSTE:
            napake.append(f'{k}: neznana vrsta "{c["vrsta"]}" (dovoljene: {", ".join(sorted(VRSTE))})')
        if len(c.get('naslov', '')) > 90:
            napake.append(f'{k}: naslov je predolg (največ 90 znakov)')
        if splet and not napake:
            try:
                req = urllib.request.Request(u, headers={'User-Agent': UA})
                with urllib.request.urlopen(req, timeout=25) as r:
                    if r.status >= 400:
                        napake.append(f'{k}: povezava vrne {r.status}')
            except Exception as e:
                napake.append(f'{k}: povezava ne deluje ({e})')
    return napake


if __name__ == '__main__':
    if '--kandidati' in sys.argv and '--kratko' in sys.argv:
        kratko(kandidati())
    elif '--kandidati' in sys.argv:
        json.dump(kandidati(), sys.stdout, ensure_ascii=False, indent=1)
        print()
    elif '--pregled' in sys.argv:
        pregled(sys.argv[sys.argv.index('--pregled') + 1])
    elif '--slike' in sys.argv:
        slike()
    elif '--preveri' in sys.argv:
        n = preveri(splet='--brez-spleta' not in sys.argv)
        if n:
            print('\n'.join(n))
            sys.exit(1)
        print('clanki.json je v redu.')
    else:
        print(__doc__)
