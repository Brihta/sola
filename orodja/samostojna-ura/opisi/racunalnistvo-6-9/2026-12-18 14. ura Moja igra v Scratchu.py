# Računalništvo 6. do 9. razred, 14. ura »Program z več funkcijami (2. del)« (pet 18. 12. 2026, predura).
# LDN/PRIPRAVE: sklop 4 Blokovno programiranje, 14. ura (Dokončanje in predstavitev). Nadaljuje 13. uro, kjer so igro
# lovljenja sestavili iz funkcij v brskalniku in zasnovali svojo igro z nevarnostjo. Danes jo naredijo v PRAVEM Scratchu.
# Pomembno: v Scratchu ima vsaka figura svoj program in svoje lastne bloke (Junak: pripravi, premikaj junaka;
# Predmet: padaj, preveri ulov; Nevarnost: nevarnost). Pot: ogrevanje (hrošč v arkadi, igra Kje je blok v Scratchu),
# gradnja po figurah (slika skripte + preverjanje razumevanja po vsakem delu, hrošči), shrani v svojo mapo,
# priprava na predstavitev (3 stvari), zapis v Moj zvezek, kviz, izziv (konec igre, zlato jabolko), Zabava: Lovilec.
# Nino (17. 12. 2026): zapis v Word Moj zvezek, Zabava na koncu vsake ure.

VSE4 = ['pripravi', 'junak', 'padaj', 'ulov']
RES = {'zacetek': ['pripravi'], 'zanka': ['junak', 'padaj', 'ulov']}

BARVE = {'sen': 'background:#5CB1D6;border-color:#2E8EB8', 'op': 'background:#59C059;border-color:#389438',
         'snd': 'background:#CF63CF;border-color:#BD42BD', 'evt': ''}

def sb(kat, txt, zamik=0):
    st = []
    if zamik:
        st.append('margin-left:%dpx' % (zamik * 26))
    if kat in ('sen', 'op', 'snd'):
        st.append(BARVE[kat])
        kat = 'mot'
    s = ' style="%s"' % ';'.join(st) if st else ''
    return f'<span class="sb {kat}"{s}>{txt}</span><br>'

def moj(ime, zamik=0):
    st = ' style="margin-left:%dpx"' % (zamik * 26) if zamik else ''
    return f'<span class="sb moj"{st}>{ime}</span><br>'

def defin(ime):
    return f'<span class="sb moj hat">definiraj <span class="mime">{ime}</span></span><br>'

def skripte(*stolpci):
    return '<div class="box" style="display:flex;gap:34px;flex-wrap:wrap;align-items:flex-start">' + \
        ''.join(f'<div>{s}</div>' for s in stolpci) + '</div>'

def tocke(*vrstice):
    return '<div class="box" style="font-size:18px;line-height:1.8">' + '<br>'.join(vrstice) + '</div>'

VRH = 'pojdi na x: <b>naključno od −200 do 200</b> y: <b>180</b>'

# ---------------- 2 Ogrevanje ----------------
stran('2 Ogrevanje.html', 'Ogrevanje', [
    info('Danes igra zares 🎮', '''
<p class="big">Prejšnjič si igro sestavil/a iz funkcij. Danes jo narediš v <b>pravem Scratchu</b> in jo pokažeš.</p>
<p>Najprej dve hitri ogrevanji.</p>'''),
    {'type': 'arkada', 'id': 'hrosc3', 'title': '🐞 Hrošč: jabolko obvisi',
     'intro': 'Jabolko se premakne le malo in obvisi. Zaženi, poišči hrošča, popravi program in ujemi <b>3</b> jabolka.',
     'zacetek': ['pripravi', 'padaj'], 'zanka': ['junak', 'ulov'], 'tools': VSE4, 'max': 5,
     'resitev': RES, 'potrebne': VSE4, 'cilj': 3,
     'hints': ['Padaj se izvede samo enkrat. Kje so bloki, ki se izvajajo ves čas?',
               'Klik na blok v programu ga odstrani. Klik na okvir izbere, kam gre naslednji blok.'],
     'win': 'Tako je: padaj gre v zanko, ker mora predmet padati ves čas. Pred zanko je samo, kar se zgodi enkrat.'},
    {'type': 'postar', 'id': 'kategorije', 'title': '📮 Kje je blok v Scratchu?',
     'navodilo': 'V Scratchu so bloki v skupinah z barvami. Za vsak blok izberi skupino, v kateri ga najdeš.',
     'intro': 'Blok pride na trak. Klikni skupino (barvo), v kateri ga najdeš v Scratchu. To ti bo kmalu prišlo prav.',
     'predali': [{'k': 'gib', 't': '🔵 Gibanje', 'why': 'Gibanje (modro) premika in obrača figuro.'},
                 {'k': 'dog', 't': '🟡 Dogodki', 'why': 'Dogodki (rumeno) začnejo program, npr. ko kliknem zastavico.'},
                 {'k': 'krm', 't': '🟠 Krmiljenje', 'why': 'Krmiljenje (oranžno) ima zanke in pogoje.'},
                 {'k': 'zaz', 't': '🩵 Zaznavanje', 'why': 'Zaznavanje (svetlo modro) vpraša, ali je tipka pritisnjena ali se figura česa dotika.'},
                 {'k': 'spr', 't': '🟧 Spremenljivke', 'why': 'Spremenljivke (temno oranžno) hranijo točke in življenja.'}],
     'karte': [['spremeni y za −4', 'gib', 'Y je višina: figura se premakne.'],
               ['pojdi na x: 0 y: 180', 'gib', 'Figura skoči na mesto: to je gibanje.'],
               ['spremeni x za 8', 'gib', 'X je levo in desno: figura se premakne.'],
               ['ko kliknem 🏁', 'dog', 'Ta blok začne program: to je dogodek.'],
               ['ponavljaj', 'krm', 'Zanka je v Krmiljenju.'],
               ['če … potem', 'krm', 'Pogoj je v Krmiljenju.'],
               ['tipka ← pritisnjena?', 'zaz', 'Blok vpraša, kaj zazna tipkovnica.'],
               ['se dotika Junak?', 'zaz', 'Blok vpraša, ali se figura česa dotika.'],
               ['nastavi točke na 0', 'spr', 'Točke so spremenljivka.'],
               ['spremeni življenja za −1', 'spr', 'Življenja so spremenljivka.']],
     'n': 10, 'zivljenja': 4, 'cas': 14,
     'hints': ['Premika? Gibanje. Začne? Dogodki. Ponavlja ali če? Krmiljenje. Vpraša? Zaznavanje. Točke ali življenja? Spremenljivke.'],
     'win': 'Zdaj veš, kje iskati bloke. Gremo v Scratch!'},
], 'Ogret/a si. Zdaj pa v Scratch! 🚀')

# ---------------- 3 Igra v Scratchu ----------------
SC_LINK = '<p><a class="btn go2" href="https://scratch.mit.edu/projects/editor/" target="_blank" rel="noopener">🐱 Odpri Scratch (nov zavihek)</a></p>'

JUNAK = skripte(
    defin('pripravi') + sb('mot', 'pojdi na x: <b>0</b> y: <b>−140</b>') + sb('var', 'nastavi <span class="vpill">točke</span> na <b>0</b>') +
    sb('var', 'nastavi <span class="vpill">življenja</span> na <b>3</b>'),
    defin('premikaj junaka') + sb('ctl', 'če <span class="sb" style="background:#5CB1D6;border-color:#2E8EB8;font-size:14px">tipka ← pritisnjena?</span> potem') +
    sb('mot', 'spremeni x za <b>−8</b>', 1) + sb('ctl kon', 'konec če') +
    sb('ctl', 'če <span class="sb" style="background:#5CB1D6;border-color:#2E8EB8;font-size:14px">tipka → pritisnjena?</span> potem') +
    sb('mot', 'spremeni x za <b>8</b>', 1) + sb('ctl kon', 'konec če'),
    sb('hat', 'ko kliknem 🏁') + moj('pripravi') + sb('ctl', 'ponavljaj') + moj('premikaj junaka', 1) + sb('ctl kon', 'konec ponavljaj'))

PREDMET = skripte(
    defin('padaj') + sb('mot', 'spremeni y za <b>−4</b>') +
    sb('ctl', 'če <span class="sb" style="background:#59C059;border-color:#389438;font-size:14px">y položaj &lt; −170</span> potem') +
    sb('mot', VRH, 1) + sb('ctl kon', 'konec če'),
    defin('preveri ulov') + sb('ctl', 'če <span class="sb" style="background:#5CB1D6;border-color:#2E8EB8;font-size:14px">se dotika Junak?</span> potem') +
    sb('var', 'spremeni <span class="vpill">točke</span> za <b>1</b>', 1) + sb('mot', VRH, 1) + sb('ctl kon', 'konec če'),
    sb('hat', 'ko kliknem 🏁') + sb('mot', VRH) + sb('ctl', 'ponavljaj') + moj('padaj', 1) + moj('preveri ulov', 1) + sb('ctl kon', 'konec ponavljaj'))

NEVARNOST = skripte(
    defin('nevarnost') + sb('mot', 'spremeni y za <b>−5</b>') +
    sb('ctl', 'če <span class="sb" style="background:#59C059;border-color:#389438;font-size:14px">y položaj &lt; −170</span> potem') +
    sb('mot', VRH, 1) + sb('ctl kon', 'konec če') +
    sb('ctl', 'če <span class="sb" style="background:#5CB1D6;border-color:#2E8EB8;font-size:14px">se dotika Junak?</span> potem') +
    sb('var', 'spremeni <span class="vpill">življenja</span> za <b>−1</b>', 1) + sb('mot', VRH, 1) + sb('ctl kon', 'konec če'),
    sb('hat', 'ko kliknem 🏁') + sb('mot', VRH) + sb('ctl', 'ponavljaj') + moj('nevarnost', 1) + sb('ctl kon', 'konec ponavljaj'))

stran('3 Igra v Scratchu.html', 'Moja igra v Scratchu', [
    info('V Scratchu ima vsaka figura svoj program 🧩', '''
<p class="big">V brskalniku je bil en program. V Scratchu ima <b>vsaka figura svoj program</b> in svoje lastne bloke.</p>
<div class="box">🐱 <b>Junak</b>: pripravi, premikaj junaka<br>🍎 <b>Predmet</b>: padaj, preveri ulov<br>💣 <b>Nevarnost</b>: nevarnost</div>
<p>Funkcije so iste kot prejšnjič. Le razdeljene so po figurah.</p>'''),
    {'type': 'match', 'title': 'Katera figura ima katero funkcijo?',
     'pairs': [['🐱 Junak', 'premikaj junaka'], ['🍎 Predmet', 'padaj'], ['💣 Nevarnost', 'jemlje življenja']],
     'hints': ['Vsaka figura skrbi zase: junak premika sebe, predmet pada sam, nevarnost sama jemlje življenja.']},
    {'type': 'check', 'title': '1. Odpri Scratch in dodaj figure', 'label': 'Imam figure Junak, Predmet, Nevarnost in spremenljivki točke in življenja.', 'html': SC_LINK + tocke(
        '1. Spodaj desno klikni <b>Izberi figuro</b> 🐱 in dodaj <b>predmet</b> (npr. jabolko) in <b>nevarnost</b> (npr. kamen).',
        '2. Figure <b>preimenuj</b>: <b>Junak</b>, <b>Predmet</b>, <b>Nevarnost</b> (polje Figura nad figurami).',
        '3. <b>Spremenljivke</b> → <b>Naredi spremenljivko</b>: <b>točke</b>, nato še <b>življenja</b> (za vse figure).',
        '💾 Si prejšnjič že začel/a in imaš igro shranjeno? Odpri jo: <b>Datoteka → Naloži z računalnika</b>.')},
    {'type': 'check', 'title': '2. Program za Junaka 🐱', 'label': 'Ko kliknem 🏁, se junak premika s puščicama ← →.', 'html': '''
<div class="box" style="font-size:17px">Klikni figuro <b>Junak</b>. <b>Moji bloki → Naredi blok</b>: naredi <b>pripravi</b> in <b>premikaj junaka</b>. Sestavi kot na sliki.</div>''' + JUNAK},
    {'type': 'choose', 'title': '🐞 Hrošč pri Junaku', 'intro': '''<div>Luka pritisne <b>→</b>, njegov junak pa gre v <b>levo</b>. Kje je hrošč?</div>
<p>Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni <b>Namig</b>.</p>''',
     'options': [ch('v premikaj junaka: pri tipki → piše −8 namesto 8', True, 'Tako je. Minus pomeni levo. Hrošča popraviš v eni funkciji, premikaj junaka.'),
                 ch('v pripravi: junak je na x: 0', why='X: 0 je le začetno mesto na sredini. Smer premika je v drugi funkciji.'),
                 ch('v glavnem programu manjka ponavljaj', why='Brez zanke se junak ne bi premikal sploh. Luka pa gre, le v napačno smer.'),
                 ch('pri Predmetu', why='Predmet ne premika junaka. Vsaka figura skrbi zase.')],
     'hints': ['Katera funkcija bere tipke? Kaj pomeni minus pri x?']},
    {'type': 'check', 'title': '3. Program za Predmet 🍎', 'label': 'Predmet pada znova in znova, ob ulovu dobim točko.', 'html': '''
<div class="box" style="font-size:17px">Klikni figuro <b>Predmet</b>. Naredi bloka <b>padaj</b> in <b>preveri ulov</b>. Zeleni blok y položaj &lt; −170 je v <b>Operatorjih</b> (&lt;) in <b>Gibanju</b> (y položaj), naključno število v <b>Operatorjih</b>.</div>''' + PREDMET},
    {'type': 'choose', 'title': '🐞 Hrošč pri Predmetu', 'intro': '<div>Ema ima igro: jabolko pade <b>enkrat</b>, nato ostane spodaj in ne pade več. Kaj ji manjka?</div>',
     'options': [ch('v padaj: če y položaj &lt; −170 potem pojdi na vrh', True, 'Tako je. Ko jabolko pride na dno, ga ta pogoj vrne na vrh, da pade znova.'),
                 ch('v preveri ulov: spremeni točke za 1', why='Točke so za ulov. Jabolko pa ne pride nazaj na vrh, ko pade mimo.'),
                 ch('v pripravi pri Junaku: nastavi točke na 0', why='Točke ne vračajo jabolka. Kaj se zgodi, ko jabolko pride na dno?'),
                 ch('še en ko kliknem 🏁', why='Program že teče. Manjka le, kaj naj jabolko naredi na dnu.')],
     'hints': ['Kaj naj se zgodi, ko je jabolko spodaj (y manj kot −170)? Kateri del funkcije padaj to naredi?']},
    {'type': 'check', 'title': '4. Program za Nevarnost 💣', 'label': 'Nevarnost pada in mi ob dotiku vzame življenje.', 'html': '''
<div class="box" style="font-size:17px">Klikni figuro <b>Nevarnost</b>. Naredi blok <b>nevarnost</b>. Pomagaj si: večino blokov že imaš pri Predmetu.</div>''' + NEVARNOST},
    {'type': 'choose', 'title': 'Igra se nikoli ne konča', 'intro': '<div>Življenja gredo pod 0: −1, −2, −3 … igra pa teče naprej. Kaj je najboljša rešitev?</div>',
     'options': [ch('nova funkcija konec igre: če življenja &lt; 1 potem ustavi vse', True, 'Tako je. Novo lastnost dodaš z novo funkcijo. To je ★★ izziv za konec ure.'),
                 ch('v pripravi nastavim življenja na 100', why='Igra bi trajala dlje, a se še vedno ne bi končala.'),
                 ch('izbrišem funkcijo nevarnost', why='Potem igra nima več napetosti. Raje dodaj, kaj se zgodi, ko zmanjka življenj.'),
                 ch('igro ustavim z rdečim gumbom', why='To naredi igralec, ne program. Program naj sam pove, kdaj je konec.')],
     'hints': ['Kdaj naj bo konec? Kateri blok iz Krmiljenja ustavi program?']},
    {'type': 'check', 'title': '5. Shrani igro v svojo mapo 💾', 'label': 'Igro sem shranil/a v svojo mapo.', 'html': tocke(
        '1. V Scratchu klikni <b>Datoteka → Shrani na svoj računalnik</b>.',
        '2. Izberi <b>svojo mapo</b> (s tvojim imenom).',
        '3. Ime: <b>Igra-lovljenje-</b> in tvoje ime, npr. <b>Igra-lovljenje-Ana.sb3</b>.',
        'Brez tega se igra izgubi, ko zapreš Scratch!')},
], 'Tvoja igra je narejena in shranjena. 🎉')

# ---------------- 4 Predstavitev ----------------
stran('4 Predstavitev.html', 'Pripravi predstavitev', [
    info('Pokaži, kaj si naredil/a 🎤', '''
<p class="big">Učitelj bo poklical nekaj igralcev, da pokažejo igro. Pripravi <b>3 stvari</b>:</p>
<div class="box" style="font-size:18px;line-height:1.8">1. Kaj lovi junak in česa se izogiba.<br>2. Katere funkcije ima igra in kaj dela <b>ena</b> od njih.<br>3. Katerega hrošča si našel/a in kako si ga popravil/a.</div>'''),
    {'type': 'choose', 'title': 'Kako razložiš funkcijo?', 'intro': '<div>Katera poved <b>najbolje</b> razloži funkcijo v predstavitvi?</div>',
     'options': [ch('Funkcija padaj premika kamen navzdol in ga na dnu vrne na vrh.', True, 'Tako je. Pove ime funkcije in kaj naredi. Tako te razume vsak.'),
                 ch('Imam veliko blokov.', why='To ne pove, kaj program dela. Izberi eno funkcijo in povej, kaj naredi.'),
                 ch('Moja igra je kul.', why='Lepo, a sošolci ne izvejo, kako deluje. Povej ime funkcije in kaj naredi.'),
                 ch('Padaj.', why='Samo ime ni dovolj. Kaj ta funkcija naredi?')],
     'hints': ['Dobra razlaga ima dve stvari: ime funkcije in kaj naredi.']},
    {'type': 'choose', 'title': 'Kako povem za hrošča?', 'intro': '<div>Katera poved <b>najbolje</b> pove, kako si našel/a in popravil/a hrošča?</div>',
     'options': [ch('Jabolko ni padalo, ker padaj ni bil v zanki. Prestavil sem ga v ponavljaj.', True, 'Tako je. Pove, kaj je bilo narobe, zakaj in kaj si spremenil/a.'),
                 ch('Ni delalo, potem je delalo.', why='Sošolci ne izvejo, kaj je bilo narobe in kaj si naredil/a.'),
                 ch('Hroščev nisem imel.', why='Skoraj vsak program ima kakšnega. Spomni se, kaj ni delalo prvič.'),
                 ch('Učitelj mi je popravil.', why='Povej, kaj je bilo narobe in kaj je bilo treba spremeniti.')],
     'hints': ['Dobra poved pove: kaj ni delalo, zakaj, kaj sem spremenil/a.']},
    {'type': 'check', 'title': 'Pripravljen/a sem 🙋', 'label': 'Znam povedati vse 3 stvari o svoji igri.', 'html': '''
<div class="box" style="font-size:18px;line-height:1.8">V mislih si povej:<br>1. Moj junak lovi … in se izogiba …<br>2. Funkcija … naredi …<br>3. Hrošč je bil … Popravil/a sem ga tako, da …</div>'''},
], 'Pripravljen/a si na predstavitev. 🎤')

# ---------------- 5 Zapis v zvezek ----------------
KOPIRAJ_ZAPIS = """<button class="btn go2" type="button" onclick="var z=document.getElementById('zapis'),r=document.createRange(),s=window.getSelection();r.selectNodeContents(z);s.removeAllRanges();s.addRange(r);var ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok)s.removeAllRanges();this.textContent=ok?'✅ Kopirano! Zdaj ga prilepi v Moj zvezek.':'Zapis je označen: pritisni Ctrl + C'">📋 Kopiraj zapis</button>"""
stran('5 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Zapis v Moj zvezek 📒', 'label': 'Zapis sem prilepil/a v Moj zvezek in shranil/a.', 'html': '''
<div class="box" style="font-size:18px;line-height:1.8">
1. Klikni <b>📋 Kopiraj zapis</b> (spodaj).<br>
2. Odpri <b>svojo mapo</b> (s tvojim imenom) in v njej Word datoteko <b>Moj zvezek</b>.<br>
3. Pojdi na konec, napiši <b>današnji datum</b> in prilepi s <b>Ctrl + V</b>.<br>
4. Shrani s <b>Ctrl + S</b>.</div>
<div class="zapis" id="zapis"><h3>MOJA IGRA V SCRATCHU</h3>
<p>V Scratchu ima <b>vsaka figura svoj program</b> in svoje funkcije (Moji bloki → Naredi blok).</p>
<p>Junak: pripravi, premikaj junaka. Predmet: padaj, preveri ulov. Nevarnost: nevarnost.</p>
<p>Igro <b>preizkusim</b>, poiščem hrošča in ga popravim v <b>eni funkciji</b>.</p>
<p>Igro shranim v svojo mapo: <b>Datoteka → Shrani na svoj računalnik</b>.</p></div>
<p>''' + KOPIRAJ_ZAPIS + '''</p>'''},
], 'Zapis je v tvojem zvezku.')

# ---------------- 7 Izziv: Konec igre in zlato jabolko ----------------
stran('7 Izziv Konec igre.html', '★★ Izziv: Konec igre in bonus', [
    {'type': 'check', 'stars': '★★', 'optional': True, 'title': '★★ Igra naj se konča', 'label': 'Ko zmanjka življenj, igra napiše Konec! in se ustavi.',
     'html': '<div class="box" style="font-size:17px">Pri <b>Junaku</b> naredi novo funkcijo <b>konec igre</b> in jo dodaj v zanko, za premikaj junaka.</div>' +
     skripte(defin('konec igre') + sb('ctl', 'če <span class="sb" style="background:#59C059;border-color:#389438;font-size:14px">življenja &lt; 1</span> potem') +
             sb('pen', 'reci <b>Konec!</b> za <b>2</b> sekundi', 1) + sb('ctl', 'ustavi <b>vse</b>', 1) + sb('ctl kon', 'konec če'),
             sb('hat', 'ko kliknem 🏁') + moj('pripravi') + sb('ctl', 'ponavljaj') + moj('premikaj junaka', 1) + moj('konec igre', 1) + sb('ctl kon', 'konec ponavljaj'))},
    {'type': 'check', 'stars': '★★', 'optional': True, 'title': '★★ Zlato jabolko', 'label': 'Moja igra ima zlato jabolko, ki prinese 5 točk.',
     'html': '<div class="box" style="font-size:17px">Dodaj figuro <b>Bonus</b> ⭐. Naredi ji funkcijo <b>bonus</b>: pada <b>hitreje</b> (−8) in ob ulovu da <b>5 točk</b>. Bloke lahko povlečeš s Predmeta na Bonus in jih le popraviš.</div>'},
], 'Super, tvoja igra je še boljša! 🌟')

# ---------------- 8 Zabava: Lovilec (za hitre, odpre se po kvizu) ----------------
stran('8 Zabava Lovilec.html', '🎮 Zabava: Lovilec blokov', [
    {'type': 'zabava', 'id': 'lovilec-blokov', 'igra': 'lovilec', 'title': '🎮 Lovilec blokov', 'junak': '🧺', 'zivljenja': 3,
     'intro': '<div>Bravo, končal/a si! Zdaj pa igra. Ujemi samo bloke, ki ustrezajo pravilu. Podri svoj rekord!</div>',
     'krogi': [
        {'pravilo': 'Ujemi bloke iz <b>GIBANJA</b> 🔵', 'prave': ['spremeni x za 8', 'spremeni y za −4', 'pojdi na x: 0 y: 180', 'obrni se za 15°', 'pojdi na vrh', 'spremeni x za −8'],
         'napacne': [['ponavljaj', 'Zanka je v Krmiljenju.'], ['nastavi točke na 0', 'Točke so v Spremenljivkah.'], ['ko kliknem 🏁', 'To je Dogodek.'], ['se dotika Junak?', 'To je Zaznavanje.']]},
        {'pravilo': 'Ujemi, kar gre <b>PRED ZANKO</b> 🏁', 'prave': ['pripravi', 'nastavi točke na 0', 'nastavi življenja na 3', 'junak: pojdi na sredino', 'predmet: pojdi na vrh'],
         'napacne': [['padaj', 'Padanje je ves čas: v zanko.'], ['premikaj junaka', 'Tipke beremo ves čas: v zanko.'], ['preveri ulov', 'Ulov preverjamo ves čas.'], ['nevarnost', 'Nevarnost pada ves čas.']]},
        {'pravilo': 'Ujemi funkcije <b>PREDMETA</b> 🍎', 'prave': ['padaj', 'preveri ulov', 'spremeni y za −4', 'spremeni točke za 1', 'se dotika Junak?'],
         'napacne': [['premikaj junaka', 'To je Junakova funkcija.'], ['spremeni življenja za −1', 'Življenja jemlje Nevarnost.'], ['tipka → pritisnjena?', 'Tipke bere Junak.'], ['nevarnost', 'To je funkcija Nevarnosti.']]},
        {'pravilo': 'Ujemi <b>SPREMENLJIVKE</b> 🟧', 'prave': ['nastavi točke na 0', 'spremeni točke za 1', 'spremeni življenja za −1', 'nastavi življenja na 3', 'pokaži spremenljivko točke'],
         'napacne': [['spremeni x za 8', 'To je Gibanje.'], ['če … potem', 'Pogoj je v Krmiljenju.'], ['ustavi vse', 'To je Krmiljenje.'], ['reci Konec!', 'To je Videz.']]}],
     'win': 'Super! Igraš lahko še naprej in podreš svoj rekord.',
     'hints': ['Preberi pravilo zgoraj. Vsakih 8 pravih se pravilo zamenja!']},
], 'Igra je končana. Lahko jo igraš znova.')
