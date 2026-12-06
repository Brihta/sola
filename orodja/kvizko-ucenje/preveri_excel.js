// Preveri Excel kvize z ISTIM bralnikom, kot ga uporablja Brihta (kvizIzExcela v index.html), v Chromiumu.
// Uporaba:  node preveri_excel.js <mapa z .xlsx>     (iz korena repozitorija sola; potrebuje playwright)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const koren = path.resolve(__dirname, '..', '..'), mapa = path.resolve(process.argv[2] || '.');
const strezi = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const p = u.startsWith('/_xl/') ? path.join(mapa, u.slice(5)) : path.join(koren, u === '/' ? 'index.html' : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200); r.end(d); } });
}).listen(0, async () => {
  const b = await chromium.launch(), pg = await b.newPage();
  await pg.route('**/rest/v1/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await pg.goto(`http://localhost:${strezi.address().port}/index.html`); await pg.waitForTimeout(1000);
  let napak = 0;
  for (const f of fs.readdirSync(mapa).filter(x => x.endsWith('.xlsx')).sort()) {
    const r = await pg.evaluate(async f => {
      const buf = await (await fetch('/_xl/' + encodeURIComponent(f))).arrayBuffer();
      const k = kvizIzExcela(await beriExcel(buf), 'x/');
      return { n: k.vprasanja.length, naslov: k.naslov, napake: k.napake };
    }, f);
    napak += r.napake.length;
    console.log(`${r.napake.length ? '✗' : '✓'} ${f}: »${r.naslov}«, ${r.n} vprašanj${r.napake.length ? '\n   ' + r.napake.join('\n   ') : ''}`);
  }
  await b.close(); strezi.close(); process.exit(napak ? 1 : 0);
});
