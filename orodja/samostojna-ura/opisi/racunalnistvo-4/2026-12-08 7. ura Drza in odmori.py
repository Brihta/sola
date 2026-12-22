# Računalništvo 4. razred, 7. ura »Drža, razdalja do zaslona, odmori za oči, tipkalna vaja« (4. B, 8. 12. 2026).
# Učenci so stari 9 do 10 let: zelo kratke povedi, veliko emojijev, malo nalog.
# Nadaljuje 6. uro (domača vrsta). Uporabno tudi za 4. A.

# ---------------- 2 Kako sedim ----------------
# 15. 12. 2026: bolj igrivo (poskus vreča krompirja / kralj, oko detektiv, živalski odmor).
stran('2 Kako sedim.html', 'Kako sedim', [
    info('🧪 Poskus!', '''
<p class="big">Danes boš <b>raziskovalec</b>. 🔬</p>
<div class="box big">Najprej se usedi kot <b>vreča krompirja</b> 🥔:<br>sklonjen/a, z nosom skoraj na zaslonu.</div>
<p>Tako sklonjen/a natipkaj naslednjo vrstico.</p>'''),
    {'type': 'type', 'title': '🥔 Vreča krompirja', 'intro': 'Sedi sklonjeno in natipkaj. Pritisni <b>Enter</b>.',
     'text': 'las sad dal', 'min': 60,
     'hints': ['Presledek pritisneš s palcem.']},
    info('👑 Zdaj kot kralj ali kraljica', '''
<div class="box big">🪑 hrbet naravnost, na naslonu<br>🦶 stopala na tleh<br>💪 ramena spuščena<br>👀 gledaš zaslon, ne tipk</div>
<p class="big">Usedi se tako, kot sedi kralj na prestolu. 👑</p>'''),
    {'type': 'type', 'title': '👑 Kralj ali kraljica', 'intro': 'Zdaj sedi vzravnano in natipkaj isto vrstico.',
     'text': 'las sad dal', 'min': 60,
     'hints': ['Prsti na domači vrsti: A S D F, J K L Č.']},
    {'type': 'choose', 'title': 'Kaj si ugotovil/a?', 'intro': '''<div>Kako ti je bilo bolj udobno tipkati?</div>
<p class="small">Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni Namig.</p>''',
     'options': [ch('Kot kralj: vzravnano, vidim zaslon in ne boli me vrat.', True, 'Tako je! Raziskovalec je ugotovil, da drža pomaga. 🔬👍'),
                 ch('Kot vreča krompirja, ker sem bližje.', why='Blizu se oči hitro utrudijo, vrat pa začne boleti. Tudi če ti je šlo hitro, telo trpi.'),
                 ch('Ni razlike.', why='Pomisli na vrat in oči. Pri vreči krompirja delajo veliko več.')],
     'hints': ['Pomisli na vrat in oči, ne samo na hitrost.']},
    {'type': 'choose', 'title': 'Kdo sedi pravilno?', 'intro': '<div>Trije učenci tipkajo. Kdo sedi pravilno?</div>',
     'options': [ch('🧑 Maks: hrbet naravnost, stopala na tleh, gleda zaslon.', True, 'Tako je. Maks sedi kot kralj. 👑'),
                 ch('🧑 Tim: sklonjen naprej, nos skoraj na zaslonu.', why='Tim je vreča krompirja. 🥔 Vrat in oči se mu utrudijo.'),
                 ch('🧑 Ana: noge na stolu, tipkovnica v naročju.', why='Stopala sodijo na tla, tipkovnica na mizo.')],
     'hints': ['Poišči tistega, ki ima hrbet naravnost in noge na tleh.']},
    info('✋ Test z roko', '''
<p class="big">Iztegni roko proti zaslonu.</p>
<div class="box big">S prsti se zaslona <b>skoraj dotakneš</b>?<br>👉 Razdalja je prava.</div>
<p>Če se ga dotakneš s celo dlanjo, se odmakni. Preveri zdaj.</p>'''),
    {'type': 'match', 'title': 'Kralj ali kraljica sedi tako', 'pairs': [
        ['hrbet', 'naravnost, na naslonu'],
        ['stopala', 'na tleh'],
        ['zaslon', 'za dolžino roke'],
        ['oči', 'gledajo zaslon, ne tipk']],
     'hints': ['Pojdi od spodaj navzgor: najprej noge, nato hrbet.']},
], 'Znaš sedeti kot kralj ali kraljica. 👑')

# ---------------- 3 Oči počivajo ----------------
stran('3 Oci pocivajo.html', 'Oči počivajo', [
    info('Oči se utrudijo', '''
<p class="big">Ko gledaš zaslon, <b>manj mežikaš</b>. Oči se posušijo. 👀</p>
<div class="box big">⏱️ Po približno <b>20 minutah</b> dela<br>🌳 poglej <b>daleč</b>, skozi okno<br>🔢 počasi štej do <b>20</b></div>'''),
    {'type': 'check', 'title': '🕵️ Oko detektiv', 'html': '''
<p class="big">Poglej skozi okno in poišči:</p>
<div class="box big">🟢 nekaj zelenega<br>🚗 nekaj, kar se premika<br>🔭 stvar, ki je <b>najdlje</b> od tebe</div>
<p>Medtem počasi štej do 20.</p>''',
     'label': 'Našel/a sem vse tri stvari.'},
    {'type': 'check', 'title': '👀 Oči telovadijo', 'html': '''
<p>Glava je pri miru. Premikajo se samo <b>oči</b>.</p>
<div class="box big">⬆️ gor in ⬇️ dol, 3-krat<br>⬅️ levo in ➡️ desno, 3-krat<br>⭕ velik krog<br>😉 5-krat močno pomežikaj</div>''',
     'label': 'Oči so telovadile.'},
    {'type': 'order', 'title': 'Odmor za oči po vrsti', 'intro': 'Uredi korake od prvega do zadnjega.',
     'items': ['Delam pri računalniku približno 20 minut.', 'Odmaknem pogled od zaslona.', 'Gledam daleč in štejem do 20.', 'Pomežikam in delam naprej.'],
     'hints': ['Najprej moraš nekaj časa delati, šele nato počivaš.']},
    {'type': 'choose', 'title': 'Kam pogledam?', 'intro': '<div>Med odmorom za oči kam pogledaš?</div>',
     'options': [ch('Daleč, na drevo skozi okno.', True, 'Tako je. Ko gledaš daleč, oči počivajo.'),
                 ch('Na telefon.', why='Telefon je spet zaslon in je še bližje. Oči ne počivajo.'),
                 ch('Na tipkovnico.', why='Tipkovnica je blizu. Oči še vedno delajo.')],
     'hints': ['Oči počivajo, ko gledajo nekaj, kar je daleč.']},
    {'type': 'choose', 'title': 'Zvečer', 'intro': '<div>Kaj je najboljše pred spanjem?</div>',
     'options': [ch('Zaslon ugasnem in raje berem knjigo.', True, 'Tako je. Svetloba zaslona te drži budnega.'),
                 ch('Igram igrico v postelji, dokler ne zaspim.', why='Svetel zaslon te drži budnega. Spiš slabše.'),
                 ch('Gledam posnetke s telefonom pod odejo.', why='Zaslon blizu oči v temi jih zelo utrudi.')],
     'hints': ['Kaj ti pomaga, da hitreje zaspiš?']},
], 'Tvoje oči so detektivke. 🕵️')

# ---------------- 4 Razgibaj se ----------------
stran('4 Razgibaj se.html', 'Razgibaj se', [
    info('🐾 Živalski odmor', '''
<p class="big">Ko dolgo sediš, telo <b>otrpne</b>. 🪵</p>
<div class="box big">Zdaj boš za minuto postal/a <b>žival</b>. 🦉🦒🦔🦩<br>Vstani ob svojem stolu.</div>'''),
    {'type': 'check', 'title': '🦉 Sova', 'html': '<div class="box big">Sova obrača glavo. Počasi poglej <b>levo</b>, nato <b>desno</b>. 3-krat.</div>',
     'label': 'Bil/a sem sova.'},
    {'type': 'check', 'title': '🌬️ Mlin na veter', 'html': '<div class="box big">Roki sta krili mlina. Ramena kroži <b>nazaj</b>. 5-krat.</div>',
     'label': 'Bil/a sem mlin na veter.'},
    {'type': 'check', 'title': '🦔 Ježek in ⭐ zvezda', 'html': '<div class="box big">Ježek: stisni pesti. 🦔<br>Zvezda: razpri prste. ⭐<br>5-krat zapored.</div>',
     'label': 'Bil/a sem ježek in zvezda.'},
    {'type': 'check', 'title': '🦩 Flamingo', 'html': '<div class="box big">Stoj na <b>eni nogi</b> in štej do 10. Nato še na drugi.</div>',
     'label': 'Bil/a sem flamingo.'},
    {'type': 'check', 'title': '🦒 Žirafa', 'html': '<div class="box big">Pretegni se visoko proti stropu, kot žirafa. Štej do 5.<br>Nato se usedi <b>kot kralj ali kraljica</b>. 👑</div>',
     'label': 'Bil/a sem žirafa in zdaj sedim pravilno.'},
    {'type': 'choose', 'title': 'Kdaj?', 'intro': '<div>Igraš se že dolgo in te boli vrat. Kaj narediš?</div>',
     'options': [ch('Vstanem in naredim živalski odmor.', True, 'Tako je. Telo ti sporoča, da potrebuje odmor. 🦒'),
                 ch('Igram naprej, saj bo minilo.', why='Bolečina je znak, da potrebuješ odmor. Ne prezri ga.'),
                 ch('Se še bolj sklonim k zaslonu.', why='Tako postaneš vreča krompirja 🥔 in vrat bo bolel še bolj.')],
     'hints': ['Kaj ti telo sporoča z bolečino?']},
], 'Živalski odmor je opravljen. 🐾')

# ---------------- 5 Tipkalna vaja ----------------
stran('5 Tipkalna vaja.html', 'Tipkalna vaja', [
    info('Preden začneš', '''
<div class="box big">🪑 hrbet naravnost<br>🖐️ prsti na <b>A S D F</b> &nbsp; <b>J K L Č</b><br>👀 gledaš zaslon, ne tipk</div>
<p>Potipaj izboklini na F in J. Nato klikni Naslednja naloga.</p>'''),
    {'type': 'keys', 'title': 'Ogrevanje', 'intro': 'Pritisni označeno tipko. Prsti so doma.',
     'keys': 'asdfjklč', 'n': 16, 'min': 80, 'win': 'Prsti so ogreti! 🔥',
     'hints': ['Če se izgubiš, potipaj F in J.', 'Ne hiti. 80 % pomeni, da smeš kakšno zgrešiti.']},
    {'type': 'type', 'title': 'Besede', 'intro': 'Natipkaj in pritisni <b>Enter</b>. Sedi pravilno.',
     'text': 'las sad dal', 'min': 80,
     'hints': ['Presledek pritisneš s palcem.']},
    {'type': 'type', 'stars': '★★', 'optional': True, 'title': 'Daljša vrstica', 'intro': 'Malo daljše. Oči na zaslonu.',
     'text': 'sad las laj kad skala', 'min': 80,
     'hints': ['K je desni sredinec, A levi mezinec.']},
    {'type': 'check', 'title': 'Odmor za oči', 'html': '<div class="box big">Delal/a si že dolgo. 👀 Poglej skozi okno in štej do 20.</div>',
     'label': 'Naredil/a sem odmor za oči.'},
], 'Tipkal/a si in naredil/a odmor.')

# ---------------- 6 Pretipkaj zapis ----------------
# Zapis se namesto v zvezek pretipka v Moja besedila (projekt »Kako ostati zdrav pri delu z računalnikom (prepis)«, razred 4B);
# učitelj natančnost prepisa preveri v načinu Popravi sam.
ZAPIS = '''<div class="zapis"><h3>Kako ostati zdrav pri delu z računalnikom</h3>
<p>Sedim vzravnano, stopala so na tleh.</p>
<p>Zaslon naj bo za dolžino roke stran od mojih oči.</p>
<p>Po 20 minutah pogledam čez okno in štejem do 20.</p>
<p>Večkrat vstanem in se razgibam.</p>
<p>Pred spanjem nisem pred ekrani. Raje berem.</p></div>'''
stran('6 Pretipkaj zapis.html', 'Pretipkaj zapis', [
    info('Danes zapis pretipkaš', '''
<p class="big">Danes ne pišeš v zvezek. Zapis <b>pretipkaš</b>. ⌨️</p>
<div class="box big">Pazi na vsako črko, vejico in piko.<br>Učitelj bo preveril, ali je <b>natančno</b> enako.</div>'''),
    info('Kaj boš pretipkal/a', ZAPIS + '''
<p class="small">Ta zapis boš videl/a tudi v programu Moja besedila, nad okencem za pisanje.</p>'''),
    {'type': 'order', 'title': 'Kako začneš?', 'intro': 'Uredi korake. Nato jih boš naredil/a.',
     'items': ['Odprem Moja besedila.', 'Prijavim se kot na Brihti.', 'Odprem projekt Kako ostati zdrav pri delu z računalnikom.', 'Naslov napišem v okence Glavni naslov.', 'Vsako poved natipkam v svojo vrstico.'],
     'hints': ['Brez prijave ne vidiš svojih projektov.', 'Naslov je zgoraj, besedilo pod njim.']},
    {'type': 'check', 'title': 'Zdaj pa zares', 'html': '''
<div class="box big">1. Klikni: <a href="https://brihta.github.io/sola/pisanje-besedil/" target="_blank"><b>✍️ Moja besedila</b></a> (odpre se nov zavihek)<br>
2. Prijavi se in odpri <b>Kako ostati zdrav pri delu z računalnikom</b>.<br>
3. Pretipkaj naslov in vseh 5 vrstic.<br>
4. Preberi še enkrat: je vse <b>natančno</b> enako?<br>
5. Zapri zavihek in se vrni sem.</div>
<p class="small">Novo vrstico narediš s tipko <b>Enter</b>. Veliko začetnico s tipko <b>Shift</b>.</p>''',
     'label': 'Zapis sem pretipkal/a in ga preveril/a.'},
], 'Zapis je pretipkan.')

# ---------------- 8 Izziv ----------------
stran('8 Izziv E in I.html', '★★ Izziv: E in I', [
    info('Sredinca skočita gor', '''
<p class="big">Nove črke: <b>E</b> in <b>I</b>.</p>
<div class="box big">Levi sredinec skoči z D na <b>E</b> in nazaj.<br>Desni sredinec skoči s K na <b>I</b> in nazaj.</div>'''),
    {'type': 'keys', 'title': 'E in I', 'intro': 'Pritiskaj označeno tipko.', 'keys': 'deki', 'n': 16, 'min': 80,
     'win': 'Sredinca sta skočila in se vrnila. 🦘',
     'hints': ['Po E se sredinec vrne na D, po I na K.']},
    {'type': 'type', 'stars': '★★★', 'title': 'Besede z E in I', 'intro': 'Natipkaj in pritisni <b>Enter</b>.',
     'text': 'lisa sede dela ski', 'min': 80,
     'hints': ['E je levi sredinec, I desni sredinec.']},
], 'Rešil/a si izziv!')

# ---------------- 9 Zabava: Lovilec (za hitre, odpre se po kvizu) ----------------
# Nino (22. 12. 2026): Zabava na koncu ure tudi za to uro (4. B).
stran('9 Zabava Lovilec.html', '🎮 Zabava: Zdravi lovilec', [
    {'type': 'zabava', 'id': 'lovilec-drza', 'igra': 'lovilec', 'title': '🎮 Zdravi lovilec', 'junak': '👑', 'zivljenja': 3,
     'intro': '<div>Bravo, končal/a si! Zdaj pa igra. Ujemi samo tisto, kar ustreza pravilu. Podri svoj rekord!</div>',
     'krogi': [
        {'pravilo': 'Ujemi, kar je <b>ZDRAVO</b> 👑', 'prave': ['hrbet naravnost', 'stopala na tleh', 'odmor za oči', 'razgibaj se', 'zaslon za roko stran', 'knjiga pred spanjem'],
         'napacne': [['nos na zaslonu', 'Preblizu! Oči se hitro utrudijo.'], ['noge na stolu', 'Stopala sodijo na tla.'], ['igrica v postelji', 'Zaslon te drži budnega.'], ['tipkovnica v naročju', 'Tipkovnica je na mizi.']]},
        {'pravilo': 'Ujemi tipke <b>DOMAČE VRSTE</b> 🏠', 'prave': ['A', 'S', 'D', 'F', 'J', 'K', 'L', 'Č'],
         'napacne': [['Q', 'Q je v zgornji vrsti.'], ['M', 'M je v spodnji vrsti.'], ['P', 'P je v zgornji vrsti.'], ['Y', 'Y je v spodnji vrsti.']]},
        {'pravilo': 'Ujemi, kar <b>SPOČIJE OČI</b> 👀', 'prave': ['pogled skozi okno', 'drevo v daljavi', 'mežikanje', 'štej do 20', 'odmor po 20 minutah'],
         'napacne': [['telefon pod odejo', 'Zaslon v temi oči zelo utrudi.'], ['3 ure brez odmora', 'Po 20 minutah naredi odmor.'], ['gledam od blizu', 'Oči počivajo, ko gledajo daleč.'], ['svetel zaslon ponoči', 'Svetloba te drži budnega.']]},
        {'pravilo': 'Ujemi <b>ŽIVALSKI ODMOR</b> 🐾', 'prave': ['🦉 sova', '🦒 žirafa', '🦩 flamingo', '🦔 ježek', '⭐ zvezda', '🌬️ mlin na veter'],
         'napacne': [['🥔 vreča krompirja', 'Tako NE sedimo!'], ['🐌 polž pod odejo', 'To ni razgibavanje.'], ['📱 telefon', 'Telefon ni odmor.'], ['🛋️ kavč', 'Pri odmoru vstanemo.']]}],
     'win': 'Super! Igraš lahko še naprej in podreš svoj rekord.',
     'hints': ['Preberi pravilo zgoraj. Vsakih 8 pravih se pravilo zamenja!']},
], 'Igra je opravljena. 🎉')
