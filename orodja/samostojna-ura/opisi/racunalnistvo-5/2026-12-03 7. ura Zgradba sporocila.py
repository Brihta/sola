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
    {'type': 'postar', 'id': 'postar-deli', 'title': '📮 Poštar: razvrsti pošto!',
     'intro': '<div>Pošta je pomešana. Vsak košček sporočila klikni v pravi predal. Imaš 4 srčke.</div>',
     'n': 12, 'zivljenja': 4, 'cas': 14,
     'predali': [
        {'k': 'zad', 't': '📌 Zadeva', 'why': 'Zadeva v nekaj besedah pove, O ČEM pišem. Nima nagovora in ne vprašanja.'},
        {'k': 'nag', 't': '👋 Nagovor', 'why': 'Nagovor je prva vrstica: koga pozdravim (Pozdravljeni, Spoštovana …).'},
        {'k': 'nam', 't': '🎯 Namen', 'why': 'Namen je sredina sporočila: kaj želim ali sprašujem in zakaj.'},
        {'k': 'poz', 't': '✍️ Pozdrav in ime', 'why': 'Na koncu se poslovim in podpišem.'}],
     'karte': [
        ['Vrnitev knjige v ponedeljek', 'zad'], ['Pozabljen zvezek v računalnici', 'zad'], ['Vprašanje o izletu', 'zad'], ['Prijava na likovni krožek', 'zad'],
        ['Pozdravljeni,', 'nag'], ['Spoštovana učiteljica,', 'nag'], ['Dober dan,', 'nag'], ['Spoštovani gospod ravnatelj,', 'nag'],
        ['Ali lahko knjigo vrnem v ponedeljek, ker sem bil bolan?', 'nam'], ['Prosim, pošljite mi seznam stvari za izlet.', 'nam'],
        ['Rada bi se prijavila na likovni krožek. Kje dobim prijavnico?', 'nam'], ['Ali lahko zvezek poiščem jutri pred poukom?', 'nam'],
        ['Lep pozdrav, Tim', 'poz'], ['Hvala in lep pozdrav, Ana', 'poz'], ['S spoštovanjem, Eva', 'poz'], ['Lep pozdrav, Luka', 'poz']],
     'win': 'Vsa pošta je v pravih predalih. Zdaj poznaš dele sporočila!',
     'hints': ['Vprašaj se: je to začetek (nagovor), sredina (kaj želim) ali konec (pozdrav)?', 'Zadeva je kratka, brez vejice na koncu, in pove, o čem pišeš.', 'Ne mudi se preveč: napaka stane srček, počasnost samo nekaj točk.']},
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
    {'type': 'postar', 'id': 'postar-bonton', 'title': '🗑️ Pošlji ali v koš?',
     'intro': '<div>Ti si filter za pošto. Vljudno in jasno pošlji naprej. Nevljudno, kričanje in nejasno vrzi v koš!</div>',
     'n': 12, 'zivljenja': 4, 'cas': 12,
     'predali': [{'k': 'ok', 't': '📨 Pošlji'}, {'k': 'kos', 't': '🗑️ V koš'}],
     'karte': [
        ['Pozdravljeni,', 'ok', 'To je vljuden nagovor.'],
        ['Spoštovana gospa knjižničarka,', 'ok', 'Zelo vljuden nagovor odrasli osebi.'],
        ['Ali mi lahko pomagate pri nalogi?', 'ok', 'Jasno vprašanje, napisano vljudno.'],
        ['Hvala za odgovor.', 'ok', 'Zahvala je vedno vljudna.'],
        ['Lep pozdrav, Ana', 'ok', 'Lep pozdrav in ime: tako se konča sporočilo.'],
        ['Zadeva: Bolezen v petek', 'ok', 'Kratka zadeva, ki pove, o čem pišeš.'],
        ['Ali lahko zvezek prinesem jutri, ker sem ga pozabil doma?', 'ok', 'Jasen namen: kaj želiš in zakaj.'],
        ['HEJ STARI!!!', 'kos', 'Velike črke in !!! so kričanje, »hej stari« je za prijatelje.'],
        ['ODGOVORITE TAKOJ!!!', 'kos', 'To je kričanje in ukazovanje. Vljudno je: »Prosim, odgovorite, ko boste utegnili.«'],
        ['Imam vprašanje.', 'kos', 'Nejasno: katero vprašanje? Prejemnik ne ve, kaj želiš.'],
        ['Zadeva: hej', 'kos', '»Hej« ni zadeva, ampak pozdrav za prijatelje. Zadeva pove, o čem pišeš.'],
        ['Živjo stara,', 'kos', 'To je nevljudno. Odrasli osebi napišemo Pozdravljeni ali Spoštovana.'],
        ['Kje je moja ocena???', 'kos', 'Več vprašajev zapored deluje nestrpno in jezno.'],
        ['Veste, včeraj je bilo zanimivo in potem smo šli domov.', 'kos', 'To je zgodba brez namena: iz nje ne veš, kaj pisec želi.'],
        ['adijo', 'kos', 'Tako se poslovimo od prijateljev. Odrasli osebi napiši »Lep pozdrav« in ime.'],
        ['Zadeva: (prazno)', 'kos', 'Sporočilo brez zadeve pogosto konča med neželeno pošto.']],
     'win': 'Odličen filter! Ločiš vljudno in jasno od nevljudnega.',
     'hints': ['Preberi karto na glas. Bi tako rekel/a učiteljici v razredu?', 'VELIKE ČRKE in !!! ali ??? gredo vedno v koš.', 'Če ne veš, kaj pisec želi, je nejasno: v koš.']},
    {'type': 'lovec', 'id': 'detektiv', 'title': '🕵️ Bonton detektiv',
     'intro': '<div>Nekdo je napisal to sporočilo knjižničarki. V njem se skriva <b>5 napak</b>. Klikni vsako napako in popravila se bo sama!</div>',
     'deli': [
        ['Za:', None, None, 'oznaka'], ['knjiznica@os-primer.si', None, 'Naslov ima afno @ in nima presledkov.'], '\n',
        ['Zadeva:', None, None, 'oznaka'], ['hej', 'Podaljšanje izposoje knjige', 'Zadeva mora povedati, o čem pišeš.'], '\n', '\n',
        ['Živjo,', 'Pozdravljeni,', 'Odrasli osebi napišemo vljuden nagovor.'], '\n',
        ['KNJIGA JE ŠE PRI MENI!!!', 'Knjiga je še pri meni.', 'Velike črke in klicaji pomenijo kričanje.'],
        ['Ali jo lahko obdržim še en teden,', None, 'To je jasen namen: prošnja.'], ['ker je še nisem prebrala?', None, 'Razlog je dobrodošel.'], '\n',
        ['Hitro odpiši!!', 'Hvala za odgovor.', 'Ukazovanje je nevljudno. Raje se zahvali.'], '\n', '\n',
        ['ADIJO', 'Lep pozdrav,', 'Velike črke in »adijo« nista za odrasle. Napiši »Lep pozdrav,«.'], '\n',
        ['Ana', None, 'Ime na koncu mora biti: tako prejemnik ve, kdo piše.']],
     'win': 'Zdaj ima sporočilo vljuden nagovor, jasen namen in lep pozdrav.',
     'hints': ['Išči VELIKE ČRKE in klicaje.', 'Poglej prvo in zadnjo vrstico: sta vljudni?', 'Ali zadeva pove, o čem je sporočilo?']},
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
