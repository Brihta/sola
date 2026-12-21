#!/usr/bin/env python3
"""Teaching: koraki ure kot diapozitivi za cel zaslon (Nino, 14. 12. 2026).

Nino uro vodi v celozaslonskem načinu in govori samo to, kar je na zaslonu. Zato je na vsakem
koraku VSE na enem zaslonu: pravo besedilo (iz Reading PDF), označene neznane besede (klik =
pomen + slovensko), kratke opombe za učitelja ob strani in odgovori, skriti do klika.

Uporaba:
    python3 orodja/teaching/zgradi.py "orodja/teaching/ure/2026-12-14 Planting Trees.json"

Zapiše `<N> <Ime>.html` v mapo ure (gradiva/fleksi-teaching/...). Starih korakov ne briše:
odvečne .md/.html v mapi ure pobriši sam (git rm). `1 Lesson plan.md` ostane .md.
Oblika JSON je opisana v README.md v tej mapi.
"""
import html
import json
import os
import re
import sys
from urllib.parse import quote

KOREN = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Preproste risbe za stvari, ki nimajo zanesljivega emojija (tudi na Windows tabli).
SVG = {
    "spade": '<svg viewBox="0 0 64 64"><rect x="29" y="4" width="6" height="30" rx="2" fill="#a16207"/><rect x="22" y="2" width="20" height="6" rx="3" fill="#a16207"/><path d="M18 34h28v12c0 9-6 16-14 16s-14-7-14-16z" fill="#64748b"/></svg>',
    "mesh": '<svg viewBox="0 0 64 64"><g stroke="#475569" stroke-width="3"><path d="M8 8l48 48M24 8l32 32M40 8l16 16M8 24l32 32M8 40l16 16M56 8L8 56M40 8L8 40M24 8L8 24M56 24L24 56M56 40L40 56"/></g><rect x="6" y="6" width="52" height="52" fill="none" stroke="#334155" stroke-width="4" rx="4"/></svg>',
    "guard": '<svg viewBox="0 0 64 64"><path d="M32 60V22" stroke="#15803d" stroke-width="4"/><path d="M32 30c-8-2-12-8-12-14 8 0 12 6 12 14zM32 24c6-2 10-7 10-13-7 0-10 5-10 13z" fill="#22c55e"/><rect x="22" y="34" width="20" height="26" rx="3" fill="#86efac" fill-opacity=".55" stroke="#15803d" stroke-width="3"/><path d="M6 60h52" stroke="#92400e" stroke-width="4"/></svg>',
    "compost": '<svg viewBox="0 0 64 64"><path d="M4 56c4-18 16-28 28-28s24 10 28 28z" fill="#78350f"/><circle cx="22" cy="44" r="3" fill="#a16207"/><circle cx="38" cy="38" r="2.5" fill="#a16207"/><circle cx="44" cy="48" r="3" fill="#a16207"/><path d="M28 34c2-4 6-6 10-5" stroke="#65a30d" stroke-width="3" fill="none"/></svg>',
    "slit": '<svg viewBox="0 0 64 64"><rect x="2" y="30" width="60" height="32" fill="#92400e"/><path d="M2 30h60" stroke="#16a34a" stroke-width="5"/><path d="M30 30l2 26 2-26z" fill="#1c1917"/><rect x="30" y="2" width="4" height="22" fill="#a16207"/><path d="M24 22h16v8c0 5-4 8-8 8s-8-3-8-8z" fill="#64748b"/></svg>',
    "kerb": '<svg viewBox="0 0 64 64"><rect x="0" y="20" width="64" height="18" fill="#cbd5e1"/><rect x="0" y="38" width="64" height="6" fill="#64748b"/><rect x="0" y="44" width="64" height="20" fill="#334155"/></svg>',
}


def ikona(i):
    if not i:
        return ""
    if i.startswith("svg:"):
        return f'<span class="svg">{SVG[i[4:]]}</span>'
    return f'<span class="em">{html.escape(i)}</span>'


def kljuc(b):
    return b.strip().lower()


def vrstica(t, besede, rabljene):
    """**krepko**, *ležeče*, [[beseda]] ali [[prikaz|ključ]] = neznana beseda (gumb), {{k}}nee = tiha črka."""
    t = html.escape(t, quote=False)

    def bes(m):
        prikaz, k = m.group(1), kljuc(m.group(2) or m.group(1))
        if k not in besede:
            sys.exit(f"Beseda »{k}« ni v »besede«.")
        if k not in rabljene:
            rabljene.append(k)
        return f'<button class="w" type="button" data-k="{html.escape(k)}">{prikaz}</button>'

    t = re.sub(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]", bes, t)
    t = re.sub(r"\{\{(.+?)\}\}", r'<span class="tiha">\1</span>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(^|[^*])\*([^*]+?)\*", r"\1<i>\2</i>", t)
    return t


def blok(b, besede, rabljene):
    v = lambda t: vrstica(t, besede, rabljene)
    tip = b["tip"]
    if tip == "besedilo":
        out = f'<section class="txt{" " + b["slog"] if b.get("slog") else ""}">'
        if b.get("naslov"):
            out += f"<h3>{v(b['naslov'])}</h3>"
        for o in b.get("odstavki", []):
            out += f"<p>{v(o)}</p>"
        if b.get("seznam"):
            tag = "ol" if b.get("stevilke") else "ul"
            out += f"<{tag}>" + "".join(f"<li>{v(x)}</li>" for x in b["seznam"]) + f"</{tag}>"
        for o in b.get("odstavki_po", []):
            out += f"<p>{v(o)}</p>"
        return out + "</section>"
    if tip == "kartice":  # velike kartice besed: ikona in beseda, pomen ob kliku
        out = '<section class="kartice">'
        for k in b["besede"]:
            k = kljuc(k)
            if k not in besede:
                sys.exit(f"Beseda »{k}« ni v »besede«.")
            if k not in rabljene:
                rabljene.append(k)
            ik, pomen, slo = besede[k]
            out += (f'<button class="kartica" type="button">{ikona(ik)}<b>{html.escape(k)}</b>'
                    f'<span class="pomen">{html.escape(pomen)}<i>🇸🇮 {html.escape(slo)}</i></span></button>')
        return out + "</section>"
    if tip == "ploscice":  # besede za spelling: velike, tihe črke {{ }} sive
        out = '<section class="ploscice">'
        for x in b["besede"]:
            out += f'<span class="pl">{v(x)}</span>'
        return out + "</section>"
    if tip == "vprasanja":
        out = '<section class="vpr"><ol>'
        for q in b["vprasanja"]:
            moz = "".join(f"<li>{v(m)}</li>" for m in q.get("moznosti", []))
            out += (f'<li><div class="q">{v(q["v"])}</div>' + (f'<ul class="moz">{moz}</ul>' if moz else "")
                    + (f'<div class="odg">✅ {v(q["odgovor"])}' + (f'<span class="kje">📖 {v(q["kje"])}</span>' if q.get("kje") else "") + "</div>" if q.get("odgovor") else "")
                    + "</li>")
        return out + "</ol></section>"
    if tip == "odgovor":  # skrito, dokler učitelj ne pritisne A (npr. narek)
        return f'<section class="odg velik">{v(b["besedilo"])}</section>'
    if tip == "opomba":
        return f'<section class="opomba">{v(b["besedilo"])}</section>'
    if tip == "html":
        return b["html"]
    sys.exit(f"Neznan tip bloka: {tip}")


CSS = r"""
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:#fffdf7;color:#1e293b;font-family:Nunito,"Segoe UI",system-ui,sans-serif}
body{display:grid;grid-template-columns:minmax(0,2.35fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);height:100vh;font-size:clamp(15px,1.15vw,26px)}
header{grid-column:1/3;display:flex;align-items:center;gap:1em;padding:.5em 1.1em;background:linear-gradient(90deg,#f59e0b,#ef4444);color:#fff}
header h1{margin:0;font-size:1.7em;line-height:1.1;flex:1}
header .min{font-weight:800;background:rgba(255,255,255,.22);border-radius:99px;padding:.15em .7em;white-space:nowrap}
header .ros{font-size:.8em;opacity:.9;font-style:italic}
main{overflow:auto;padding:1em 1.6em 4.5em;font-size:1.55em;line-height:1.45}
aside{overflow:auto;background:#f1f5f9;border-left:3px solid #e2e8f0;padding:.9em 1em 4.5em;font-size:.95em;line-height:1.35}
aside h2{font-size:1em;margin:.9em 0 .35em;text-transform:uppercase;letter-spacing:.04em;color:#475569}
aside h2:first-child{margin-top:0}
aside ul{margin:0;padding-left:1.1em}aside li{margin:.25em 0}
.pupils{background:#ecfeff;border:2px solid #67e8f9;border-radius:14px;padding:.35em .8em;margin:0 0 .7em;font-size:.72em;line-height:1.35}
.pupils ol{margin:.1em 0 0;padding-left:1.3em}
.pupils b:first-child{color:#0e7490}
h3{margin:.6em 0 .2em;color:#b91c1c;font-size:1.05em}
.txt p{margin:.2em 0 .5em}.txt ul,.txt ol{margin:.1em 0 .5em;padding-left:1.4em}.txt li{margin:.15em 0}
.txt.box{background:#fef9c3;border:3px dashed #eab308;border-radius:16px;padding:.3em .9em;margin:.6em 0}
.txt.glos{background:#f0fdf4;border-left:6px solid #22c55e;border-radius:10px;padding:.2em .9em;font-size:.85em}
.txt.dva ul{columns:2;column-gap:2em}
.txt.title h3{font-size:1.5em;color:#15803d;margin-top:0}
button.w{font:inherit;color:inherit;background:linear-gradient(transparent 62%,#fde047 62%);border:0;padding:0 .05em;cursor:pointer;border-bottom:2px dotted #ca8a04}
button.w.on{background:#fde047;border-radius:6px}
.tiha{color:#7c3aed;text-decoration:underline 3px #c4b5fd}
.pop{position:fixed;left:50%;bottom:4.2em;transform:translateX(-50%);background:#fff;border:4px solid #f59e0b;border-radius:22px;box-shadow:0 14px 40px rgba(0,0,0,.25);padding:.6em 1.2em;display:none;align-items:center;gap:.8em;max-width:62vw;font-size:1.9em;z-index:5}
.pop.on{display:flex}.pop b{display:block}.pop small{display:block;font-size:.62em;color:#334155}.pop i{display:block;font-size:.6em;color:#64748b;font-style:normal}
.em{font-size:1.5em;line-height:1}.svg svg{width:2.2em;height:2.2em;display:block}
.kartice{display:grid;grid-template-columns:repeat(4,1fr);gap:.6em}
.kartica{font:inherit;background:#fff;border:3px solid #e2e8f0;border-radius:18px;padding:.5em;display:flex;flex-direction:column;align-items:center;gap:.2em;cursor:pointer;min-height:5.5em}
.kartica .em{font-size:2em}.kartica .svg svg{width:2.6em;height:2.6em}
.kartica b{font-size:1em}.kartica .pomen{display:none;font-size:.58em;color:#334155;text-align:center}.kartica .pomen i{display:block;font-style:normal;color:#64748b}
.kartica.on{border-color:#f59e0b;background:#fffbeb}.kartica.on .pomen{display:block}
.ploscice{display:grid;grid-template-columns:repeat(4,1fr);gap:.45em}
.pl{background:#fff;border:3px solid #e2e8f0;border-radius:16px;text-align:center;padding:.35em;font-size:1.25em;font-weight:800}
.vpr ol{padding-left:1.3em;margin:0}.vpr>ol>li{margin:0 0 .55em}
.vpr .moz{list-style:"☐  ";margin:.1em 0;padding-left:1.4em;font-size:.9em}
.odg{display:none;background:#dcfce7;border-radius:10px;padding:.15em .6em;margin-top:.2em;font-size:.9em}
.odg.velik{font-size:1.5em;font-weight:800;text-align:center;padding:.5em;margin:.5em 0}
.odg .kje{display:block;font-size:.8em;color:#166534}
body.odgovori .odg{display:block}
.testbes{columns:2;font-size:1.35em;font-weight:800;margin:.3em 0;padding-left:1.6em}
.testbes li{margin:.15em 0}
.testbes.povedi{columns:1;font-size:1.05em;font-weight:400}
.testbes.povedi li{margin:.5em 0}
.testbes.povedi b{display:block;font-size:1.25em}
.opomba{background:#fee2e2;border:3px solid #ef4444;border-radius:16px;padding:.4em .9em;margin:.6em 0;font-weight:700}
nav{position:fixed;right:.8em;bottom:.7em;display:flex;gap:.4em;z-index:6}
nav button,nav a{font:inherit;font-size:.95em;border:0;border-radius:99px;padding:.45em .95em;background:#1e293b;color:#fff;cursor:pointer;text-decoration:none;opacity:.88}
nav .odgb{background:#16a34a}
nav a.off{visibility:hidden}
@media (max-width:800px){body{grid-template-columns:1fr;grid-template-rows:auto auto auto}header{grid-column:1}aside{border-left:0}}
"""

JS = r"""
const pop=document.getElementById('pop'),B=JSON.parse(document.getElementById('besede').textContent);
let odprta=null;
document.addEventListener('click',e=>{
  const w=e.target.closest('button.w');
  if(w){const k=w.dataset.k,b=B[k];document.querySelectorAll('button.w.on').forEach(x=>x.classList.remove('on'));
    if(odprta===k){pop.classList.remove('on');odprta=null;return}
    odprta=k;w.classList.add('on');pop.innerHTML=b.ik+'<div><b>'+b.ime+'</b><small>'+b.pomen+'</small><i>🇸🇮 '+b.slo+'</i></div>';pop.classList.add('on');return}
  const c=e.target.closest('.kartica');if(c){c.classList.toggle('on');return}
  if(e.target.closest('#odg')){document.body.classList.toggle('odgovori');return}
  if(!e.target.closest('.pop')){pop.classList.remove('on');odprta=null;document.querySelectorAll('button.w.on').forEach(x=>x.classList.remove('on'))}
});
document.addEventListener('keydown',e=>{
  const n=document.getElementById('naprej'),p=document.getElementById('nazaj');
  if(['ArrowRight','PageDown',' '].includes(e.key)&&n&&!n.classList.contains('off')){e.preventDefault();location.href=n.href}
  else if(['ArrowLeft','PageUp'].includes(e.key)&&p&&!p.classList.contains('off')){e.preventDefault();location.href=p.href}
  else if(e.key==='a'||e.key==='A'){document.body.classList.toggle('odgovori')}
  else if(e.key==='Escape'){pop.classList.remove('on');odprta=null}
});
"""


def stran(ura, k, besede, nazaj, naprej):
    rabljene = []
    glavno = "".join(blok(b, besede, rabljene) for b in k.get("vsebina", []))
    ucenci = ""
    if k.get("ucenci"):
        ucenci = ('<div class="pupils"><b>🧒 Pupils:</b><ol>'
                  + "".join(f"<li>{vrstica(x, besede, rabljene)}</li>" for x in k["ucenci"]) + "</ol></div>")
    imaodg = any(b["tip"] in ("vprasanja", "odgovor") or 'class="odg' in b.get("html", "") for b in k.get("vsebina", []))
    stranski = ""
    if k.get("ucitelj"):
        stranski += "<h2>🧑‍🏫 Say and do</h2><ul>" + "".join(f"<li>{vrstica(x, besede, [])}</li>" for x in k["ucitelj"]) + "</ul>"
    if rabljene:
        stranski += "<h2>📖 New words</h2><ul>" + "".join(
            f"<li><b>{html.escape(w)}</b> {html.escape(besede[w][1])} <i style='color:#64748b'>({html.escape(besede[w][2])})</i></li>" for w in rabljene) + "</ul>"
    data = {w: {"ime": html.escape(w), "ik": ikona(besede[w][0]), "pomen": html.escape(besede[w][1]), "slo": html.escape(besede[w][2])} for w in rabljene}
    nav = (f'<nav><a id="nazaj" class="{"" if nazaj else "off"}" href="{quote(nazaj or "")}">◀</a>'
           + ('<button class="odgb" id="odg" type="button">✅ Answers (A)</button>' if imaodg else "")
           + f'<a id="naprej" class="{"" if naprej else "off"}" href="{quote(naprej or "")}">Next ▶</a></nav>')
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(k['naslov'])} · {html.escape(ura)}</title>
<link rel="stylesheet" href="../../../pisave/nunito.css">
<style>{CSS}</style></head>
<body>
<header><h1>{html.escape(k['naslov'])}</h1><span class="ros">📐 Rosenshine: {html.escape(k.get('rosenshine', ''))}</span>{f'<span class="min">⏱ {html.escape(str(k["minute"]))} min</span>' if k.get('minute') else ''}</header>
<main>{ucenci}{glavno}</main>
<aside>{stranski}</aside>
<div class="pop" id="pop" role="status"></div>
{nav}
<script type="application/json" id="besede">{json.dumps(data, ensure_ascii=False).replace('</', '<\\/')}</script>
<script>{JS}</script>
</body></html>
"""


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8") as f:
        spec = json.load(f)
    mapa = os.path.join(KOREN, spec["mapa"])
    os.makedirs(mapa, exist_ok=True)
    besede = {kljuc(k): v for k, v in spec.get("besede", {}).items()}
    koraki = spec["koraki"]
    imena = [k["datoteka"] + ".html" for k in koraki]
    # Stare diapozitive (z drugim imenom) iz te mape pobriši, da ne ostanejo kot odvečni koraki.
    for f in os.listdir(mapa):
        pf = os.path.join(mapa, f)
        if f.endswith(".html") and f not in imena and 'id="besede"' in open(pf, encoding="utf-8", errors="replace").read():
            os.remove(pf)
            print("✗ odstranjen star", f)
    for i, k in enumerate(koraki):
        s = stran(spec["ura"], k, besede, imena[i - 1] if i else None, imena[i + 1] if i + 1 < len(imena) else None)
        with open(os.path.join(mapa, imena[i]), "w", encoding="utf-8") as f:
            f.write(s)
        print("✓", imena[i])


if __name__ == "__main__":
    main()
