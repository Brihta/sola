# Računalništvo 6. do 9. razred, 13. ura »Program z več funkcijami (1. del)« (pet 11. 12. 2026, predura).
# LDN/PRIPRAVE: sklop 4 Blokovno programiranje, 13. ura (Zasnova in izdelava). Nadaljuje 12. uro »Razdelitev programa
# na dele« (lastni bloki). Nino: ura naj bo igriva, razgibana, ne suha naloga za nalogo. Zato nova vrsta 'arkada':
# učenec sestavi igro lovljenja iz funkcij in jo takoj igra. Pot: igraj, razvrsti bloke v funkcije (igra postar),
# gibalni odmor, dva hrošča, sestavi sam, sprememba na enem mestu; nato zasnova lastne igre z novo funkcijo nevarnost
# in načrt za Scratch. 14. ura: igro naredijo v Scratchu in jo predstavijo.

VSE4 = ['pripravi', 'junak', 'padaj', 'ulov']
RES = {'zacetek': ['pripravi'], 'zanka': ['junak', 'padaj', 'ulov']}

def sb(kat, txt, zamik=0):
    st = ' style="margin-left:%dpx"' % (zamik * 26) if zamik else ''
    return f'<span class="sb {kat}"{st}>{txt}</span><br>'

def moj(ime):
    return f'<span class="sb moj">{ime}</span>'

# ---------------- 2 Igra iz funkcij ----------------
stran('2 Igra iz funkcij.html', 'Igra iz funkcij', [
    info('Vsaka igra je sestavljena iz funkcij 🎮', f'''
<p class="big">Prejšnjič si naredil/a <b>lastni blok</b>. Ko ima program <b>več</b> takih blokov, vsak opravi <b>eno nalogo</b>. Takemu bloku rečemo tudi <b>funkcija</b>.</p>
<div class="box">Igra lovljenja ima 4 funkcije: {moj('pripravi')} {moj('premikaj junaka')} {moj('padaj')} {moj('preveri ulov')}</div>
<p>Najprej jo kar zaigraj. 🍎</p>'''),
    {'type': 'arkada', 'id': 'igraj', 'title': 'Zaigraj: ujemi 5 jabolk', 'locked': True,
     'intro': 'Program je že sestavljen. Klikni <b>▶ Zaženi</b> in mačko premikaj s puščicama <b>←</b> <b>→</b>. Ujemi <b>5</b> jabolk.',
     'zacetek': ['pripravi'], 'zanka': ['junak', 'padaj', 'ulov'], 'resitev': RES, 'cilj': 5,
     'hints': ['Najprej klikni ▶ Zaženi, nato pritiskaj puščici ← → na tipkovnici. Postavi se pod jabolko, še preden pade dol.'],
     'win': 'Super lovljenje! Poglej desno: glavni program je kratek, delo opravijo štiri funkcije.'},
    {'type': 'postar', 'id': 'razvrsti', 'title': '📮 Kateri funkciji pripada blok?',
     'intro': 'V vsaki funkciji so navadni Scratch bloki. Ko pride blok, ga klikni v funkcijo, kamor spada.',
     'predali': [{'k': 'pri', 't': '🏁 pripravi', 'why': 'Pripravi postavi vse na začetek igre.'},
                 {'k': 'jun', 't': '🕹️ premikaj junaka', 'why': 'Premikaj junaka bere tipke in premika junaka.'},
                 {'k': 'pad', 't': '⬇️ padaj', 'why': 'Padaj premika predmet navzdol.'},
                 {'k': 'ulo', 't': '🧺 preveri ulov', 'why': 'Preveri ulov gleda, ali se predmet in junak dotikata.'}],
     'karte': [['nastavi točke na 0', 'pri', 'Na začetku igre ima igralec 0 točk.'],
               ['nastavi življenja na 3', 'pri', 'Življenja se nastavijo enkrat, na začetku.'],
               ['junak: pojdi na sredino', 'pri', 'Junak začne na sredini.'],
               ['če tipka ← pritisnjena potem spremeni x za −8', 'jun', 'Tipka premika junaka.'],
               ['če tipka → pritisnjena potem spremeni x za 8', 'jun', 'Tipka premika junaka.'],
               ['predmet: spremeni y za −4', 'pad', 'Manjši y pomeni nižje: predmet pada.'],
               ['če predmet na dnu potem pojdi na vrh', 'pad', 'Ko predmet pade na tla, začne padati znova.'],
               ['če se predmet dotika junaka potem', 'ulo', 'Dotik predmeta in junaka je ulov.'],
               ['spremeni točke za 1', 'ulo', 'Točka se doda, ko junak ujame predmet.'],
               ['zaigraj zvok Pop', 'ulo', 'Zvok zaigra ob ulovu.']],
     'n': 10, 'zivljenja': 4, 'cas': 14,
     'hints': ['Vprašaj se: ali se to zgodi samo enkrat na začetku (pripravi) ali ves čas med igro?'],
     'win': 'Vsak blok je v svoji funkciji. Tako je program urejen.'},
    {'type': 'choose', 'title': '🤸 Program za telo (gibalni odmor)', 'intro': f'''<div>Vstani ob svojem stolu in <b>tiho</b> izvedi program.</div>
<div class="box" style="display:flex;gap:40px;flex-wrap:wrap"><div>{sb('moj hat', 'definiraj <span class="mime">ogrevanje</span>')}{sb('ctl', 'ponovi <b>2</b>-krat')}{sb('mot', 'počep', 1)}{sb('ctl kon', 'konec ponovi')}{sb('mot', 'stegni roke v zrak')}</div>
<div>{sb('hat', 'ko kliknem 🏁')}{moj('ogrevanje')}<br>{sb('ctl', 'ponovi <b>3</b>-krat')}{sb('mot', 'ploskni', 1)}{sb('ctl kon', 'konec ponovi')}{moj('ogrevanje')}</div></div>
<div>Koliko <b>počepov</b> si naredil/a?</div>
<p>Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni <b>Namig</b>.</p>''',
     'options': [ch('4', True, 'Tako je. Glavni program pokliče ogrevanje 2-krat, vsakič sta 2 počepa: 2 × 2 = 4. Sedi in nadaljuj.'),
                 ch('2', why='To so počepi enega ogrevanja. Kolikokrat glavni program pokliče ogrevanje?'),
                 ch('6', why='Ploski niso počepi. Štej samo počepe v obeh klicih ogrevanja.'),
                 ch('3', why='3 je število ploskov. Počepi so v funkciji ogrevanje.')],
     'hints': ['Kolikokrat se v glavnem programu pojavi roza blok ogrevanje? Koliko počepov naredi vsak?']},
    {'type': 'arkada', 'id': 'hrosc1', 'title': '🐞 Hrošč: jabolko ne pada',
     'intro': 'Zaženi igro in poglej, kaj ne dela. Popravi program in ujemi <b>3</b> jabolka.',
     'zacetek': ['pripravi'], 'zanka': ['junak', 'ulov'], 'tools': VSE4 + ['vrti'], 'max': 5,
     'resitev': RES, 'potrebne': VSE4, 'cilj': 3,
     'hints': ['Kateri del igre manjka? Odpri 📖 definicije spodaj in poišči funkcijo, ki premika predmet.',
               'Predmet mora padati ves čas, ne samo enkrat. Ali je rdeči okvir v zanki?'],
     'win': 'Hrošč je ujet! Manjkajoča funkcija je bila kot manjkajoč del stroja.'},
    {'type': 'arkada', 'id': 'hrosc2', 'title': '🐞 Hrošč: točke so vedno 0',
     'intro': 'Igra teče, jabolka padajo, a točk ni. Zaženi, opazuj točke, popravi program in ujemi <b>3</b> jabolka.',
     'zacetek': [], 'zanka': ['pripravi', 'junak', 'padaj', 'ulov'], 'tools': VSE4, 'max': 5,
     'resitev': RES, 'potrebne': VSE4, 'cilj': 3,
     'hints': ['Opazuj točke, ko ujameš jabolko. Kaj naredi pripravi s točkami?',
               'Blok v zanki se izvede znova in znova. Katera funkcija bi se morala izvesti samo enkrat?',
               'Klik na blok v programu ga odstrani. Klik na okvir izbere, kam gre naslednji blok.'],
     'win': 'Tako je: pripravi gre PRED zanko, ker se izvede samo enkrat. V zanki je, kar se dogaja ves čas.'},
    {'type': 'arkada', 'id': 'sestavi', 'title': '🧩 Sestavi celo igro sam/a',
     'intro': 'Program je prazen. Iz funkcij sestavi igro in ujemi <b>5</b> jabolk. Pazi: dve funkciji igri nista potrebni. Največ <b>4</b> bloki.',
     'zacetek': [], 'zanka': [], 'tools': ['mijav', 'padaj', 'pripravi', 'vrti', 'ulov', 'junak'], 'max': 4,
     'resitev': RES, 'potrebne': VSE4, 'cilj': 5, 'def_odprto': True,
     'hints': ['Kaj se mora zgoditi enkrat, na začetku? To gre v okvir pred zanko.',
               'Kaj se mora dogajati ves čas med igro? To gre v zanko ponavljaj.'],
     'win': 'Igro si sestavil/a iz funkcij! Glavni program je kratek in se bere kot načrt.'},
    {'type': 'choose', 'title': 'Sprememba na enem mestu', 'intro': f'''<div>Igra je prelahka: jabolko naj pada <b>dvakrat hitreje</b>. Kaj spremeniš?</div>
<div class="box">{sb('moj hat', 'definiraj <span class="mime">padaj</span>')}{sb('mot', 'predmet: spremeni y za <b>−4</b>')}{sb('ctl', 'če predmet na dnu potem')}{sb('mot', 'pojdi na vrh', 1)}</div>''',
     'options': [ch('v definiciji padaj zamenjam −4 z −8', True, 'Tako je. Spremeniš na enem mestu, v funkciji, ki skrbi za padanje. Glavni program ostane enak.'),
                 ch('v pripravi nastavim točke na 2', why='Točke ne vplivajo na hitrost. Hitrost je v funkciji, ki premika predmet.'),
                 ch('v zanko dodam še en premikaj junaka', why='Junak bi se premikal hitreje, jabolko pa ne. Kateri blok premika jabolko?'),
                 ch('ne gre, igro moram narediti znova', why='Prav zato imamo funkcije: spremeniš eno funkcijo, vse ostalo ostane.')],
     'hints': ['Katera funkcija premika jabolko? Kateri blok v njej pove, za koliko?']},
], 'Znaš sestaviti igro iz več funkcij in v njej najti hrošča. 🎮')

# ---------------- 3 Moja igra ----------------
stran('3 Moja igra.html', 'Zasnuj svojo igro', [
    info('Zdaj si oblikovalec/oblikovalka igre ✏️', f'''
<p class="big">Izberi junaka, kaj lovi in česa se mora izogibati. Nato igri dodaj <b>novo funkcijo</b> {moj('nevarnost')}.</p>
<div class="box">{sb('moj hat', 'definiraj <span class="mime">nevarnost</span>')}{sb('mot', 'nevarnost: spremeni y za <b>−5</b>')}{sb('ctl', 'če se nevarnost dotika junaka potem')}{sb('var', 'spremeni <span class="vpill">življenja</span> za <b>−1</b>', 1)}{sb('mot', 'nevarnost: pojdi na vrh', 1)}</div>
<p>Ena nova funkcija, igra pa je takoj bolj napeta. To je moč delitve na dele.</p>'''),
    {'type': 'arkada', 'id': 'moja', 'title': '🎨 Moja igra z nevarnostjo', 'izberi': True,
     'intro': 'Izberi junaka, predmet in nevarnost. Dodaj funkcijo <b>nevarnost</b> na pravo mesto in ujemi <b>8</b>, preden izgubiš 3 življenja.',
     'zacetek': ['pripravi'], 'zanka': ['junak', 'padaj', 'ulov'], 'tools': VSE4 + ['nevarnost', 'vrti', 'mijav'], 'max': 6,
     'resitev': {'zacetek': ['pripravi'], 'zanka': ['junak', 'padaj', 'ulov', 'nevarnost']},
     'potrebne': VSE4 + ['nevarnost'], 'cilj': 8, 'cas': 60, 'def_odprto': True,
     'hints': ['Nevarnost mora padati ves čas igre. V kateri okvir torej spada?',
               'Klikni okvir zanke (rdeča obroba), nato nevarnost v spodnji vrstici.'],
     'win': 'Tvoja igra ima 5 funkcij! Zavrti in mijav lahko dodaš za zabavo, a igra jih ne potrebuje.'},
    {'type': 'order', 'title': '🗺️ Načrt: tako jo boš naredil/a v Scratchu',
     'intro': 'Prihodnjo uro boš svojo igro naredil/a v pravem Scratchu. Razvrsti korake v smiseln vrstni red.',
     'items': ['Dodam figure: junaka, predmet in nevarnost.',
               'Naredim spremenljivki točke in življenja.',
               'V Moji bloki naredim bloke pripravi, premikaj junaka, padaj, preveri ulov in nevarnost.',
               'Glavni program: ko kliknem zastavico, pripravi, nato ponavljaj ostale bloke.',
               'Igram, poiščem hrošče in jih popravim.'],
     'hints': ['Bloki potrebujejo figure in spremenljivke, s katerimi delajo. Kaj mora torej obstajati najprej?',
               'Preizkus je vedno na koncu: hrošča najdeš šele, ko igra teče.']},
], 'Tvoja igra je zasnovana. Prihodnjič jo narediš v Scratchu. 🚀')

# ---------------- 4 Zapis v zvezek ----------------
stran('4 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Prepiši v zvezek', 'label': 'Zapis sem prepisal/a v zvezek.', 'html': '''
<div class="zapis"><h3>PROGRAM Z VEČ FUNKCIJAMI</h3>
<p><b>Funkcija</b> (lastni blok) je del programa z imenom, ki opravi <b>eno nalogo</b>.</p>
<p>Igra lovljenja: pripravi, premikaj junaka, padaj, preveri ulov (in nevarnost).</p>
<p><b>Pred zanko</b>: kar se zgodi enkrat (pripravi).<br><b>V zanki ponavljaj</b>: kar se dogaja ves čas igre.</p>
<p>Novo lastnost dodam z <b>novo funkcijo</b>. Napako popravim v <b>eni</b> funkciji.</p></div>'''},
], 'Zapis je v zvezku.')
