"""Kvizi iz besedila (.txt, oblika kot v CLAUDE.md »Kvizi«) -> Excel za »📊 Kviz iz Excela« v Kvizku.

Uporaba:  python3 txt_v_excel.py <mapa s .txt> <izhodna mapa>
Vsak <ime>.txt postane <ime>.xlsx iz predloge orodja/kviz-predloga/Brihta predloga za kviz.xlsx.
Datotek s kvizi NE shranjuj v repozitorij (je javen, v kvizih so odgovori).
Pretvorba: +/- -> Izbira / Več pravilnih (*) / Drži / Ne drži;  = -> Kratek odgovor (do 6 oblik) ali Število;
           1. 2. -> Razvrsti;  a = b -> Poveži (do 6 parov).
"""
import glob, os, re, sys
from openpyxl import load_workbook

PREDLOGA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kviz-predloga', 'Brihta predloga za kviz.xlsx')

def preberi(pot):
    naslov = opis = None; vpr = []
    for v in open(pot, encoding='utf-8').read().split('\n'):
        v = v.strip()
        if not v or v.startswith('#'): continue
        m = re.match(r'^(naslov|opis|predmet)\s*:\s*(.*)$', v, re.I)
        if m and not vpr:
            if m.group(1).lower() == 'naslov': naslov = m.group(2).strip()
            elif m.group(1).lower() == 'opis': opis = m.group(2).strip()
            continue
        if v.startswith('?'): vpr.append([v[1:].strip(), []]); continue
        if not vpr: raise SystemExit(f'{pot}: vrstica pred prvim vprašanjem: {v}')
        vpr[-1][1].append(v)
    return naslov, opis, vpr

def vrstica(b, o, pot):
    k = o[0][0]
    if k in '+-':
        prav = [x[1:].strip() for x in o if x[0] == '+']; nap = [x[1:].strip() for x in o if x[0] == '-']
        if set(prav + nap) == {'Drži', 'Ne drži'}: return ['Drži / Ne drži', b, prav[0]]
        if len(prav) == 1: return ['Izbira', b, prav[0], *nap]
        return ['Več pravilnih', b, *[('*' + x[1:].strip()) if x[0] == '+' else x[1:].strip() for x in o]]
    if k == '=':
        a = [x[1:].strip() for x in o]
        if len(a) == 1 and re.fullmatch(r'-?\d+([.,]\d+)?', a[0]): return ['Število', b, float(a[0].replace(',', '.')) if re.search(r'[.,]', a[0]) else int(a[0])]
        return ['Kratek odgovor', b, *a]
    if k.isdigit(): return ['Razvrsti', b, *[re.sub(r'^\d+[.)]\s*', '', x) for x in o]]
    return ['Poveži', b, *o]

def main(vhod, izhod):
    os.makedirs(izhod, exist_ok=True)
    napake = 0
    for pot in sorted(glob.glob(os.path.join(vhod, '*.txt'))):
        naslov, opis, vpr = preberi(pot)
        vrste = [vrstica(b, o, pot) for b, o in vpr]
        for i, r in enumerate(vrste, 1):
            if len(r) > 8:
                print(f'NAPAKA {os.path.basename(pot)}, vprašanje {i}: več kot 6 odgovorov ({r[0]}): {r[1][:50]}'); napake += 1
        if len(vrste) > 60: print(f'NAPAKA {pot}: več kot 60 vprašanj'); napake += 1
        wb = load_workbook(PREDLOGA); ws = wb['Kviz']
        ws['C1'] = naslov; ws['C2'] = opis
        for i, r in enumerate(vrste):
            for j, x in enumerate(r): ws.cell(6 + i, 2 + j, x)
        cilj = os.path.join(izhod, os.path.basename(pot)[:-4] + '.xlsx'); wb.save(cilj)
        print(f'{cilj}: {len(vrste)} vprašanj')
    sys.exit(1 if napake else 0)

if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
