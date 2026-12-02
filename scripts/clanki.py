#!/usr/bin/env python3
"""Kotiček za branje na domači strani: varni članki za otroke (clanki.json).

  python3 scripts/clanki.py --kandidati   zbere sveže članke z dovoljenih strani (JSON na izhod)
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
        out.append({'naslov': html.unescape(g('title')), 'url': g('link'), 'vir': vir, 'jezik': jezik,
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
    return vse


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
    if '--kandidati' in sys.argv:
        json.dump(kandidati(), sys.stdout, ensure_ascii=False, indent=1)
        print()
    elif '--preveri' in sys.argv:
        n = preveri(splet='--brez-spleta' not in sys.argv)
        if n:
            print('\n'.join(n))
            sys.exit(1)
        print('clanki.json je v redu.')
    else:
        print(__doc__)
