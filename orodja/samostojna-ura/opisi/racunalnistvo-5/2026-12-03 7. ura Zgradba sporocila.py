# Računalništvo 5. B, 7. ura »Zgradba sporočila, jasen namen, bonton« (čet 3. 12. 2026, 4. ura).
# LDN/PRIPRAVE: sklop 3 E-pošta v praksi (ure 7 do 8). 5. B je 19. 11. delal uro 10 (urejanje besedila na tablicah);
# ure 7 do 9 so prestavljene (Claudio, 30. 11.). Naslednja: 17. 12. ura 8 Priponka z razumljivim imenom datoteke.
# Ura je v celoti v brskalniku (vrsta naloge 'eposta'); pravo pošiljanje v Arnes pošti je pri uri 8.

NASLOV = 'knjiznica@os-primer.si'

def poln(*vrst):
    return '<br>'.join(vrst)

# ---------------- 2 Zgradba sporočila ----------------
stran('2 Zgradba sporocila.html', 'Zgradba sporočila', [
    info('E-pošta ima 5 delov ✉️', f'''
<p class="big">Dobro sporočilo ima vedno istih <b>5 delov</b>. Poglej primer.</p>
<div class="box" style="font-size:18px;line-height:1.6">
<b>1 Za:</b> {NASLOV}<br>
<b>2 Zadeva:</b> Vrnitev knjige v ponedeljek<br>
<b>3 Nagovor:</b> Pozdravljeni,<br>
<b>4 Namen:</b> ali lahko knjigo Pika Nogavička vrnem v ponedeljek? Ta teden sem bil bolan.<br>
<b>5 Pozdrav in ime:</b> Lep pozdrav,<br>Tim</div>
<p class="small">Ime in knjiga sta izmišljena.</p>'''),
    {'type': 'match', 'title': 'Kateri del je kateri?', 'pairs': [
        ['Za', 'e-poštni naslov prejemnika'],
        ['Zadeva', 'v nekaj besedah pove, o čem pišem'],
        ['Nagovor', 'Pozdravljeni,'],
        ['Namen', 'kaj želim ali kaj sprašujem'],
        ['Pozdrav in ime', 'Lep pozdrav, Nik']],
     'hints': ['Zadevo prejemnik vidi v seznamu sporočil, še preden ga odpre.', 'Nagovor je na začetku, pozdrav na koncu.']},
    {'type': 'choose', 'title': 'Kateri naslov je pravi?', 'intro': '''<div>E-poštni naslov ima obliko <b>ime@domena</b>. Znak @ preberemo »afna«.</div>
<p>Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni <b>Namig</b>.</p>''',
     'options': [ch(NASLOV, True, 'Tako je: ime, afna @, nato domena s piko. Brez presledkov.'),
                 ch('knjiznica os-primer.si', why='Manjka afna @. Brez nje računalnik ne ve, kje se ime konča in kje se začne domena.'),
                 ch('knjiznica@os primer.si', why='V naslovu ni nikoli presledka.'),
                 ch('knjižnica', why='To je samo ime. Manjka afna @ in domena.')],
     'hints': ['Poišči naslov z znakom @ in brez presledkov.']},
    {'type': 'choose', 'title': 'Najboljša zadeva', 'intro': '<div>Pozabil/a si zvezek za računalništvo v učilnici. Pišeš učiteljici. Katera zadeva je najboljša?</div>',
     'options': [ch('Pozabljen zvezek v računalnici', True, 'Da. Kratko in jasno: že iz zadeve ve, za kaj gre.'),
                 ch('(prazno)', why='Brez zadeve prejemnik ne ve, o čem pišeš. Sporočila brez zadeve pogosto končajo med neželeno pošto.'),
                 ch('ZVEZEK!!!', why='Velike črke in klicaji pomenijo kričanje. Pa še ne pove, kaj je z zvezkom.'),
                 ch('hej', why='»Hej« ni zadeva, ampak pozdrav. Zadeva pove, O ČEM pišeš.')],
     'hints': ['Zadeva v nekaj besedah pove, o čem je sporočilo.']},
    {'type': 'order', 'title': 'Sestavi sporočilo', 'intro': '<div>Razvrsti dele sporočila v pravi vrstni red.</div>',
     'items': ['Zadeva: Pozabljen zvezek v računalnici', 'Pozdravljeni,', 'v četrtek sem v računalnici pozabil/a moder zvezek.', 'Ali ga lahko poiščem jutri pred poukom?', 'Lep pozdrav,', 'Ana'],
     'hints': ['Na začetku je zadeva, na koncu ime.', 'Najprej povej, kaj se je zgodilo, nato vprašaj.']},
], 'Poznaš 5 delov e-poštnega sporočila.')

# ---------------- 3 Jasen namen in bonton ----------------
stran('3 Jasen namen in bonton.html', 'Jasen namen in bonton', [
    info('Bonton = vljudnost na spletu 🎩', '''
<p class="big">Prejemnik te ne vidi in ne sliši. Zato mora biti sporočilo <b>jasno</b> in <b>vljudno</b>.</p>
<div class="box">✅ Pozdravljeni, Spoštovani, Dober dan<br>✅ prosim, hvala<br>❌ VELIKE ČRKE (to je kričanje)<br>❌ !!!<br>❌ hej, živjo (to je za prijatelje)</div>'''),
    {'type': 'choose', 'title': 'Kateri nagovor?', 'intro': '<div>Pišeš učiteljici. Kako začneš?</div>',
     'options': [ch('Spoštovana učiteljica,', True, 'Tako je. Odrasli osebi pišemo vljudno.'),
                 ch('Hej,', why='»Hej« je za prijatelje. Učiteljici napiši Pozdravljeni, Spoštovana ali Dober dan.'),
                 ch('Živjo stara,', why='To je nevljudno. Odrasli osebi tako ne pišemo.')],
     'hints': ['Kako bi jo pozdravil/a, če bi vstopil/a v zbornico?']},
    {'type': 'choose', 'title': 'Kje je namen jasen?', 'intro': '<div>Katero sporočilo jasno pove, kaj pisec želi?</div>',
     'options': [ch('Ali lahko knjigo vrnem v ponedeljek, ker sem bil/a ves teden bolan/bolna?', True, 'Da. Takoj veš, kaj želi in zakaj.'),
                 ch('Imam vprašanje.', why='Katero vprašanje? Prejemnik mora pisati nazaj in vprašati, kaj želiš.'),
                 ch('Veste, včeraj je bilo res zanimivo pri telovadbi in potem smo šli domov.', why='To je zgodba brez prošnje. Iz nje ne razbereš, kaj pisec želi.')],
     'hints': ['V jasnem namenu je prošnja ali vprašanje in razlog.']},
    {'type': 'choose', 'title': 'Kaj je narobe?', 'intro': '<div class="box">PROSIM ODGOVORITE TAKOJ!!!</div><div>Kaj je narobe s to vrstico?</div>',
     'options': [ch('Velike črke in klicaji delujejo, kot da kričiš.', True, 'Tako je. Pisec morda ni hud, a bralec to čuti kot kričanje.'),
                 ch('Nič, saj je napisal »prosim«.', why='»Prosim« je lepo, a VELIKE ČRKE in !!! pomenijo kričanje in priganjanje.'),
                 ch('Manjka zadeva.', why='To je vrstica iz besedila sporočila, ne zadeva. Poglej, KAKO je napisana.')],
     'hints': ['Preberi jo na glas, kot da je napisana z velikimi črkami.']},
    {'type': 'eposta', 'id': 'popravi', 'title': '🐞 Popravi sporočilo',
     'intro': f'<div>To sporočilo knjižničarki je nevljudno in nejasno. Popravi ga, da bo imelo vseh 5 delov. Naslov: <b>{NASLOV}</b></div>',
     'za': NASLOV, 'start': {'za': NASLOV, 'zadeva': '', 'besedilo': 'hej\nKNJIGA JE ŠE PRI MENI!!\nali jo lahko obdržim še en teden'},
     'kljucne': [['knjig', 'Napiši, da gre za knjigo.']], 'besed': 8,
     'zgled': {'zadeva': 'Podaljšanje izposoje knjige', 'besedilo': 'Pozdravljeni,\nknjiga je še pri meni. Ali jo lahko obdržim še en teden?\nLep pozdrav,\nAna'},
     'hints': ['Pri vsakem preverjanju desno vidiš, kateri del še manjka. Začni pri prvem ❌.', 'Zadevo napiši v polje Zadeva, ne v sporočilo.', 'Na koncu: »Lep pozdrav,« in v novi vrstici ime.']},
    {'type': 'eposta', 'id': 'moje', 'title': '✍️ Napiši svoje sporočilo',
     'intro': f'''<div>Knjigo iz šolske knjižnice bi rad/a obdržal/a še en teden. Napiši sporočilo knjižničarki in povej, zakaj.</div>
<div class="box">Za: <b>{NASLOV}</b> &nbsp; (naslov je izmišljen)<br>Ime knjige in svoje ime si lahko izmisliš.</div>''',
     'za': NASLOV, 'kljucne': [['knjig', 'Napiši, da gre za knjigo.']], 'besed': 12,
     'zgled': {'za': NASLOV, 'zadeva': 'Podaljšanje izposoje knjige', 'besedilo': 'Pozdravljeni,\nknjigo Pika Nogavička bi rada obdržala še en teden, ker je še nisem prebrala. Ali je to mogoče?\nHvala in lep pozdrav,\nAna'},
     'win': 'Bravo! Sporočilo ima vseh 5 delov in je vljudno.',
     'hints': ['Začni z naslovom in zadevo, nato nagovor v svoji vrstici.', 'V osrednjem delu povej, kaj želiš, in dodaj razlog (ker …).', 'Na koncu pozdrav in v novi vrstici ime.']},
], 'Znaš napisati jasno in vljudno sporočilo.')

# ---------------- 4 Zapis v zvezek ----------------
stran('4 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Prepiši v zvezek', 'label': 'Zapis sem prepisal/a v zvezek.', 'html': '''
<div class="zapis"><h3>E-POŠTNO SPOROČILO</h3>
<p>Sporočilo ima 5 delov:</p>
<p>1. <b>Za:</b> naslov prejemnika (ime@domena)<br>2. <b>Zadeva:</b> v nekaj besedah, o čem pišem<br>3. <b>Nagovor:</b> Pozdravljeni,<br>4. <b>Namen:</b> kaj želim in zakaj<br>5. <b>Pozdrav in ime</b></p>
<p><b>Bonton:</b> pišem vljudno, brez VELIKIH ČRK (kričanje) in brez !!!</p></div>'''},
], 'Zapis je v zvezku.')

# ---------------- 6 Izziv: Odgovori ----------------
stran('6 Izziv Odgovor.html', '★★ Izziv: Odgovori na sporočilo', [
    {'type': 'eposta', 'id': 'odgovor', 'stars': '★★', 'optional': True, 'title': 'Vljuden odgovor',
     'prejeto': f'<b>Od:</b> {NASLOV}<br><b>Zadeva:</b> Podaljšanje izposoje knjige<br><br>Pozdravljen/a,<br>knjigo lahko obdržiš še en teden. Ali jo prineseš v torek ali v sredo?<br>Lep pozdrav,<br>knjižničarka',
     'za': NASLOV, 'zakleni_za': True, 'start': {'za': NASLOV, 'zadeva': 'Re: Podaljšanje izposoje knjige'}, 'besed': 6,
     'zgled': {'zadeva': 'Re: Podaljšanje izposoje knjige', 'besedilo': 'Pozdravljeni,\nhvala za podaljšanje. Knjigo prinesem v torek.\nLep pozdrav,\nAna'},
     'win': 'Odlično! Odgovoril/a si na vprašanje in se zahvalil/a.',
     'hints': ['Knjižničarka te je nekaj vprašala. Odgovori na vprašanje.', '»Re:« v zadevi pomeni, da je to odgovor. Pusti ga.']},
], 'Znaš vljudno odgovoriti. 🎉')
