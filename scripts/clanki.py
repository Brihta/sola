#!/usr/bin/env python3
"""Kotiček za branje na domači strani: varni članki za otroke (clanki.json).

  python3 scripts/clanki.py --kandidati --kratko   isto, ena vrstica na članek (za tedensko opravilo)
  python3 scripts/clanki.py --kandidati   zbere sveže članke z dovoljenih strani (JSON na izhod)
  python3 scripts/clanki.py --slike       za vsak članek prenese sličico (clanki/<id>.jpg), odstrani neuporabljene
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
SLIKE = KOREN / 'clanki'  # sličice člankov (pri nas, ne s tujih strežnikov: GDPR, kot pisave)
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


def ime_slike(url):
    import hashlib
    return hashlib.sha1(url.encode()).hexdigest()[:12] + '.jpg'


def prenesi_sliko(url, cilj):
    """og:image članka -> 480x270 JPEG (obrezano na 16:9). Vrne True, če je uspelo."""
    import io
    from PIL import Image
    m = re.search(r'<meta[^>]+property="og:image"[^>]+content="([^"]+)"', prenesi(url)) or \
        re.search(r'<meta[^>]+content="([^"]+)"[^>]+property="og:image"', prenesi(url))
    if not m:
        return False
    req = urllib.request.Request(html.unescape(m.group(1)), headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=25) as r:
        im = Image.open(io.BytesIO(r.read())).convert('RGB')
    s, v = im.size
    if s / v > 16 / 9:
        n = int(v * 16 / 9); im = im.crop(((s - n) // 2, 0, (s - n) // 2 + n, v))
    else:
        n = int(s * 9 / 16); im = im.crop((0, (v - n) // 2, s, (v - n) // 2 + n))
    im = im.resize((480, 270), Image.LANCZOS)
    cilj.parent.mkdir(exist_ok=True)
    im.save(cilj, 'JPEG', quality=74, optimize=True, progressive=True)
    return True


def slike():
    podatki = json.loads(DATOTEKA.read_text(encoding='utf-8'))
    rabim = set()
    for c in podatki['clanki']:
        ime = ime_slike(c['url'])
        cilj = SLIKE / ime
        if not cilj.exists():
            try:
                if not prenesi_sliko(c['url'], cilj):
                    print(f'Brez slike: {c["naslov"]}')
            except Exception as e:
                print(f'Slika ni uspela ({e}): {c["naslov"]}')
        if cilj.exists():
            c['slika'] = f'clanki/{ime}'
            rabim.add(ime)
        else:
            c.pop('slika', None)
    for f in SLIKE.glob('*.jpg'):
        if f.name not in rabim:
            f.unlink()
    DATOTEKA.write_text(json.dumps(podatki, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'Sličic: {len(rabim)} od {len(podatki["clanki"])}')


def pregled(cilj):
    """Ena slika z vsemi sličicami in številkami (za hiter pregled, ali je kaka neprimerna)."""
    from PIL import Image, ImageDraw
    clanki = [c for c in json.loads(DATOTEKA.read_text(encoding='utf-8'))['clanki'] if c.get('slika')]
    W = Image.new('RGB', (5 * 240, ((len(clanki) + 4) // 5) * 135), 'white')
    d = ImageDraw.Draw(W)
    for i, c in enumerate(clanki):
        x, y = (i % 5) * 240, (i // 5) * 135
        W.paste(Image.open(KOREN / c['slika']).resize((240, 135)), (x, y))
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
        if c.get('slika') and not (KOREN / c['slika']).is_file():
            napake.append(f'{k}: manjka sličica {c["slika"]} (poženi --slike)')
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
