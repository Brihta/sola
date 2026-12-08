# Računalništvo 4. razred, 7. ura »Drža, razdalja do zaslona, odmori za oči, tipkalna vaja« (4. B, 8. 12. 2026).
# Učenci so stari 9 do 10 let: zelo kratke povedi, veliko emojijev, malo nalog.
# Nadaljuje 6. uro (domača vrsta). Uporabno tudi za 4. A.

# ---------------- 2 Kako sedim ----------------
stran('2 Kako sedim.html', 'Kako sedim', [
    info('Telo dela z računalnikom', '''
<p class="big">Ko tipkaš, ne delajo samo prsti. Dela <b>celo telo</b>. 🧍</p>
<div class="box big">🪑 hrbet naravnost, na naslonu<br>🦶 stopala na tleh<br>💪 ramena spuščena<br>👀 zaslon malo pod očmi</div>
<p>Zdaj se usedi tako. Nato klikni Naslednja naloga.</p>'''),
    {'type': 'choose', 'title': 'Kdo sedi pravilno?', 'intro': '''<div>Trije učenci tipkajo. Kdo sedi pravilno?</div>
<p class="small">Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni Namig.</p>''',
     'options': [ch('🧑 Maks: hrbet naravnost, stopala na tleh, gleda zaslon.', True, 'Tako je. Tako se hrbet in vrat ne utrudita. 👍'),
                 ch('🧑 Tim: sklonjen naprej, nos skoraj na zaslonu.', why='Vrat in hrbet ga bosta bolela, oči se hitro utrudijo.'),
                 ch('🧑 Ana: noge na stolu, tipkovnica v naročju.', why='Tako sedi zvita. Stopala sodijo na tla, tipkovnica na mizo.')],
     'hints': ['Poišči tistega, ki ima hrbet naravnost in noge na tleh.']},
    info('Kako daleč je zaslon?', '''
<p class="big">Iztegni roko proti zaslonu. ✋</p>
<div class="box big">S prsti se zaslona <b>skoraj dotakneš</b>?<br>👉 Razdalja je prava.</div>
<p>Če se ga dotakneš s celo dlanjo, se odmakni. Preveri zdaj.</p>'''),
    {'type': 'choose', 'title': 'Razdalja', 'intro': '<div>Koliko daleč naj bo zaslon od tvojih oči?</div>',
     'options': [ch('Približno za dolžino moje roke.', True, 'Tako je. Tako oči ne delajo preveč.'),
                 ch('Čim bližje, da bolje vidim.', why='Blizu morajo oči zelo napenjati. Hitro se utrudijo.'),
                 ch('Na drugi strani učilnice.', why='Tako bi moral/a mežikati in se sklanjati naprej.')],
     'hints': ['Spomni se: iztegnil/a si roko.']},
    {'type': 'match', 'title': 'Kaj je pravilno?', 'pairs': [
        ['hrbet', 'naravnost, na naslonu'],
        ['stopala', 'na tleh'],
        ['zaslon', 'za dolžino roke'],
        ['oči', 'gledajo zaslon, ne tipk']],
     'hints': ['Pojdi od spodaj navzgor: najprej noge, nato hrbet.']},
], 'Znaš pravilno sedeti.')

# ---------------- 3 Oči počivajo ----------------
stran('3 Oci pocivajo.html', 'Oči počivajo', [
    info('Oči se utrudijo', '''
<p class="big">Ko gledaš zaslon, <b>manj mežikaš</b>. Oči se posušijo. 👀</p>
<div class="box big">⏱️ Po približno <b>20 minutah</b> dela<br>🌳 poglej <b>daleč</b>, skozi okno<br>🔢 počasi štej do <b>20</b></div>
<p>To je <b>odmor za oči</b>.</p>'''),
    {'type': 'check', 'title': 'Poskusi zdaj', 'html': '''
<div class="box big">1. Poglej skozi okno, čim dlje. 🌳<br>2. Počasi štej do 20.<br>3. Nekajkrat močno pomežikaj. 😉</div>''',
     'label': 'Naredil/a sem odmor za oči.'},
    {'type': 'order', 'title': 'Odmor za oči po vrsti', 'intro': 'Uredi korake od prvega do zadnjega.',
     'items': ['Delam pri računalniku približno 20 minut.', 'Odmaknem pogled od zaslona.', 'Gledam daleč in štejem do 20.', 'Pomežikam in delam naprej.'],
     'hints': ['Najprej moraš nekaj časa delati, šele nato počivaš.']},
    {'type': 'choose', 'title': 'Kam pogledam?', 'intro': '<div>Med odmorom za oči kam pogledaš?</div>',
     'options': [ch('Daleč, na drevo skozi okno.', True, 'Tako je. Ko gledaš daleč, oči počivajo.'),
                 ch('Na telefon.', why='Telefon je spet zaslon in je še bližje. Oči ne počivajo.'),
                 ch('Na tipkovnico.', why='Tipkovnica je blizu. Oči še vedno delajo.')],
     'hints': ['Oči počivajo, ko gledajo nekaj, kar je daleč.']},
    {'type': 'choose', 'title': 'Zvečer', 'intro': '<div>Kaj je najboljše pred spanjem?</div>',
     'options': [ch('Zaslon ugasnem malo pred spanjem in raje berem knjigo.', True, 'Tako je. Svetloba zaslona te drži budnega.'),
                 ch('Igram igrico v postelji, dokler ne zaspim.', why='Svetel zaslon te drži budnega. Spiš slabše.'),
                 ch('Gledam posnetke s telefonom pod odejo.', why='Zaslon blizu oči v temi jih zelo utrudi.')],
     'hints': ['Kaj ti pomaga, da hitreje zaspiš?']},
], 'Veš, kako počivajo oči.')

# ---------------- 4 Razgibaj se ----------------
stran('4 Razgibaj se.html', 'Razgibaj se', [
    info('Telo tudi potrebuje odmor', '''
<p class="big">Ko dolgo sediš, telo <b>otrpne</b>. 🪵</p>
<div class="box big">Kratek odmor: <b>vstani</b> in se razgibaj.<br>Traja manj kot minuto. 💪</div>'''),
    {'type': 'check', 'title': 'Vaja 1: Vrat', 'html': '<div class="box big">🙆 Počasi obrni glavo <b>levo</b>, nato <b>desno</b>. 3-krat.</div>',
     'label': 'Naredil/a sem.'},
    {'type': 'check', 'title': 'Vaja 2: Ramena', 'html': '<div class="box big">🔄 Ramena kroži <b>nazaj</b>. 5-krat.</div>',
     'label': 'Naredil/a sem.'},
    {'type': 'check', 'title': 'Vaja 3: Prsti', 'html': '<div class="box big">🖐️ Stisni pesti, nato <b>razpri prste</b>. 5-krat.</div>',
     'label': 'Naredil/a sem.'},
    {'type': 'check', 'title': 'Vaja 4: Visoko', 'html': '<div class="box big">🙌 Vstani in se <b>pretegni</b> visoko proti stropu. Šteje do 5. Nato se usedi pravilno.</div>',
     'label': 'Naredil/a sem in sedim pravilno.'},
    {'type': 'choose', 'title': 'Kdaj?', 'intro': '<div>Igraš se že dolgo in te boli vrat. Kaj narediš?</div>',
     'options': [ch('Vstanem in se razgibam.', True, 'Tako je. Telo ti sporoča, da potrebuje odmor.'),
                 ch('Igram naprej, saj bo minilo.', why='Bolečina je znak, da potrebuješ odmor. Ne prezri ga.'),
                 ch('Se še bolj sklonim k zaslonu.', why='Tako bo vrat bolel še bolj.')],
     'hints': ['Kaj ti telo sporoča z bolečino?']},
], 'Znaš se razgibati.')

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
