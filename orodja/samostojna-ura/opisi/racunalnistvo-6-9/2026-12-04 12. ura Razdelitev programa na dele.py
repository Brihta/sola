# Računalništvo 6. do 9. razred, 12. ura »Razdelitev programa na dele« (pet 4. 12. 2026, predura).
# LDN/PRIPRAVE: sklop 4 Blokovno programiranje, 12. ura (Lastni bloki, ponovljivi deli). Nadaljuje 11. uro
# »Pogoji in spremenljivke« (27. 11.): isto pisalo (vrsta 'risar'), nova sta lastni blok ('bloki', 'uredi', žeton 'Bime').
# Pot: zakaj deli, uporabi dani blok, sestavi definicijo, hrošč v definiciji, blok + spremenljivka; ★★ oboje sam.
# Izziv: prosto risanje z lastnim blokom + pravi Scratch (Moji bloki).

K = ')'
KV = ['N4', 'F40', 'T90', K]

def sb(kat, txt, zamik=0):
    st = ' style="margin-left:%dpx"' % (zamik * 26) if zamik else ''
    return f'<span class="sb {kat}"{st}>{txt}</span><br>'

DEF_KV = (sb('moj hat', 'definiraj <span class="mime">kvadrat</span>') + sb('ctl', 'ponovi <b>4</b>-krat')
          + sb('mot', 'pojdi <b>40</b> korakov', 1) + sb('mot', 'obrni se ↻ <b>90</b>°', 1) + sb('ctl kon', 'konec ponovi'))

# ---------------- 2 Lastni blok ----------------
stran('2 Lastni blok.html', 'Lastni blok', [
    info('Dolg program je težko brati 📜', f'''
<p class="big">Velik program razdelimo na <b>dele</b>. Vsak del dobi svoje ime in postane <b>lastni blok</b>.</p>
<div class="box" style="display:flex;gap:40px;flex-wrap:wrap"><div><b>Definicija</b> (enkrat):<br>{DEF_KV}</div>
<div><b>Uporaba</b> (kolikorkrat želiš):<br>{sb('hat', 'ko kliknem ▶')}{sb('ctl', 'ponovi <b>6</b>-krat')}{sb('moj', 'kvadrat', 1)}{sb('mot', 'obrni se ↻ <b>60</b>°', 1)}{sb('ctl kon', 'konec ponovi')}</div></div>
<p>V Scratchu je to <b>Moji bloki → Naredi blok</b>. Roza barva je barva lastnih blokov.</p>'''),
    {'type': 'risar', 'title': 'Poglej: rozeta iz kvadratov', 'intro': 'Program je že sestavljen. Klikni <b>▶ Zaženi</b> in opazuj: vsakič, ko pride do bloka <b>kvadrat</b>, izvede njegovo definicijo.',
     'bloki': {'kvadrat': KV}, 'start': ['N6', 'Bkvadrat', 'T60', K], 'solution': ['N6', 'Bkvadrat', 'T60', K], 'locked': True,
     'win': '✅ Glavni program ima samo 4 bloke, a nariše 6 kvadratov. Delo opravi lastni blok.'},
    {'type': 'choose', 'title': 'Sprememba na enem mestu', 'intro': f'''<div>V definiciji bloka <b>kvadrat</b> spremeniš <b>40</b> v <b>80</b>. Kaj se zgodi z rozeto?</div>
<p>Klikni odgovor. Če je narobe, ti stran pove zakaj. Če ne veš, kako začeti, klikni <b>Namig</b>.</p>''',
     'options': [ch('vseh 6 kvadratov je večjih', True, 'Tako je. Definicija je ena, uporablja jo vsak klic. Spremeniš na enem mestu, velja povsod.'),
                 ch('samo prvi kvadrat je večji', why='Vsak klic bloka kvadrat izvede ISTO definicijo. Zato se spremeni vsak kvadrat.'),
                 ch('nič, ker se glavni program ne spremeni', why='Glavni program res ostane enak, a blok kvadrat zdaj riše daljše stranice.')],
     'hints': ['Kolikokrat glavni program pokliče blok kvadrat? In katero definicijo vsakič izvede?']},
    {'type': 'risar', 'title': 'Uporabi blok: rozeta z 8 kvadrati', 'intro': 'Blok <b>kvadrat</b> je že narejen (siva skripta). Sestavi glavni program, ki nariše rozeto iz <b>8 kvadratov</b>. Največ <b>4 bloki</b>.',
     'bloki': {'kvadrat': KV}, 'uredi': ['glavni'],
     'tools': ['Bkvadrat', 'T45', 'T60', 'T90'], 'loops': [4, 6, 8], 'max': 4, 'solution': ['N8', 'Bkvadrat', 'T45', K],
     'hints': ['Primer s 6 kvadrati je imel ponovi 6-krat in obrat 60°. Kaj se spremeni pri 8?', 'Cel krog je 360°. Če je 8 kvadratov, za koliko stopinj se obrneš med njimi?']},
    info('Zdaj definiraš ti ✏️', '''
<p class="big">Glavni program je zdaj narejen. Ti sestaviš, kaj blok <b>trikotnik</b> naredi.</p>
<div class="box">Bloki, ki jih klikneš, gredo v roza skripto <span class="sb moj hat">definiraj <span class="mime">trikotnik</span></span>.<br>
Enakostranični trikotnik: 3 stranice, pri vsakem oglišču se obrneš za <b>120</b>°.</div>'''),
    {'type': 'risar', 'title': 'Definiraj trikotnik', 'intro': 'Sestavi definicijo bloka <b>trikotnik</b>: stranica dolga <b>60</b>. Glavni program ga uporabi 3-krat. Največ <b>4 bloki</b>.',
     'bloki': {'trikotnik': []}, 'uredi': ['trikotnik'], 'start': ['N3', 'Btrikotnik', 'T120', K],
     'tools': ['F60', 'T90', 'T120'], 'loops': [3, 4], 'max': 4,
     'solution': ['N3', 'Btrikotnik', 'T120', K], 'resitev_bloki': {'trikotnik': ['N3', 'F60', 'T120', K]},
     'hints': ['Trikotnik je kot kvadrat, le z manj stranicami. Kaj se ponavlja pri vsaki stranici?', 'Koliko stranic ima trikotnik? Za koliko stopinj se obrneš pri vsakem oglišču?']},
    {'type': 'risar', 'title': '🐞 Hrošč v definiciji', 'intro': 'Glavni program bi moral narisati <b>okno</b> iz 4 kvadratov, a slika je čudna. Zaženi, poišči hrošča v definiciji <b>kvadrat</b> in ga popravi.',
     'bloki': {'kvadrat': ['N4', 'F40', 'T60', K]}, 'uredi': ['kvadrat'], 'start': ['N4', 'Bkvadrat', 'T90', K],
     'tools': ['F40', 'T60', 'T90'], 'loops': [4], 'max': 4,
     'solution': ['N4', 'Bkvadrat', 'T90', K], 'resitev_bloki': {'kvadrat': KV},
     'hints': ['Glavni program je pravi. Hrošč je v roza definiciji. Preberi jo blok za blokom.', 'Za koliko stopinj se obrneš pri oglišču kvadrata?', 'Z »⌫ Briši zadnjega« brišeš od spodaj navzgor. Hrošč je v predzadnjem bloku.']},
    info('Blok + spremenljivka 📦', '''
<p class="big">Iz prejšnje ure poznaš škatlo <span class="vpill">dolžina</span>. Če blok riše z njo, nariše vsakič drugačen kvadrat.</p>
<div class="box"><span class="sb moj hat">definiraj <span class="mime">kvadrat</span></span><br><span class="sb ctl">ponovi <b>4</b>-krat</span><br>
<span class="sb mot" style="margin-left:26px">pojdi <span class="vpill">dolžina</span> korakov</span><br><span class="sb mot" style="margin-left:26px">obrni se ↻ <b>90</b>°</span><br><span class="sb ctl kon">konec ponovi</span></div>
<p>Pred klicem bloka nastaviš dolžino. Tako en blok riše majhne in velike kvadrate.</p>'''),
    {'type': 'risar', 'title': 'Trije kvadrati', 'intro': 'Nariši tri kvadrate iz istega oglišča: stranice <b>20</b>, <b>40</b> in <b>60</b>. Blok kvadrat že riše z <b>dolžino</b>. Največ <b>6 blokov</b>.',
     'bloki': {'kvadrat': ['N4', 'FV', 'T90', K]}, 'uredi': ['glavni'],
     'tools': ['S20', 'S40', 'S60', 'A20', 'Bkvadrat'], 'loops': [3, 4], 'max': 6,
     'solution': ['S20', 'N3', 'Bkvadrat', 'A20', K],
     'hints': ['Preden pokličeš kvadrat, mora biti v škatli prava dolžina.', 'Prvi kvadrat ima 20. Za koliko je vsak naslednji večji?', 'Gre tudi z zanko: nastavi enkrat, nato 3-krat kvadrat in spremeni.']},
    {'type': 'risar', 'stars': '★★', 'optional': True, 'title': 'Oboje sam: vrsta kvadratov',
     'intro': 'Nariši <b>3 kvadrate v vrsti</b> (stranica 40). Sam sestavi definicijo <b>kvadrat</b> IN glavni program. Klikni skripto, da izbereš, kam gredo bloki. Največ <b>8 blokov</b>.',
     'bloki': {'kvadrat': []}, 'uredi': ['kvadrat', 'glavni'],
     'tools': ['F40', 'T90', 'Bkvadrat'], 'loops': [3, 4], 'max': 8,
     'solution': ['N3', 'Bkvadrat', 'F40', K], 'resitev_bloki': {'kvadrat': KV},
     'hints': ['Najprej definicija kvadrata, kot si jo videl/a na začetku.', 'Po vsakem kvadratu je pisalo spet v zgornjem levem oglišču. Kam se mora premakniti za naslednji kvadrat?']},
], 'Znaš narediti in uporabiti lastni blok.')

# ---------------- 3 Zapis v zvezek ----------------
stran('3 Zapis v zvezek.html', 'Zapis v zvezek', [
    {'type': 'check', 'title': 'Prepiši v zvezek', 'label': 'Zapis sem prepisal/a v zvezek.', 'html': '''
<div class="zapis"><h3>RAZDELITEV PROGRAMA NA DELE</h3>
<p><b>Lastni blok</b> je del programa z imenom. V Scratchu: Moji bloki → Naredi blok.</p>
<p><b>Definicija</b> (definiraj kvadrat) pove, kaj blok naredi. Napišem jo enkrat.<br>
<b>Klic</b> (blok kvadrat v programu) jo izvede. Uporabim ga, kolikorkrat želim.</p>
<p>Prednosti: program je krajši in berljiv, napako popravim na enem mestu.</p>
<p>Blok + spremenljivka: isti blok nariše različno velike like.</p></div>'''},
], 'Zapis je v zvezku.')

# ---------------- 5 Izziv: Moj blok ----------------
stran('5 Izziv Moj blok.html', '★★ Izziv: Moj blok', [
    info('Ustvari svoj blok 🎨', '''
<p class="big">Zdaj ni pravilnih rešitev. Sestavi blok <b>vzorec</b> in ga v glavnem programu uporabi večkrat.</p>
<div class="box">Ideje: vzorec = trikotnik, glavni program ga ponovi 12-krat z obratom 30° · vzorec s spremenljivko dolžina, ki se veča</div>
<p class="small">Klikni skripto, da izbereš, kam gredo bloki. Ko ti je vzorec všeč, ga pokaži sosedu ali učitelju.</p>'''),
    {'type': 'risar', 'prosto': True, 'optional': True, 'title': 'Moj blok', 'intro': 'Sestavi blok <b>vzorec</b> in glavni program, nato klikni <b>▶ Zaženi</b>.',
     'bloki': {'vzorec': []}, 'uredi': ['vzorec', 'glavni'],
     'tools': ['Bvzorec', 'S10', 'S30', 'FV', 'F40', 'F60', 'T30', 'T45', 'T60', 'T90', 'T120', 'A5', 'A10', 'Cg', 'Cr', 'Cv'],
     'loops': [3, 4, 6, 8, 12], 'win': '✅ Tvoj vzorec! Poskusi še drugačna števila.'},
], 'Ustvaril/a si svoj blok. Bravo! 🎨')
