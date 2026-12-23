#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_articolivivi — «✨ Articoli vivi» (bsi-articoli-vivi.js)

   PERCHE' QUESTO BANCO ESISTE
   La sezione promette tre cose che a schermo non si vedono: che ogni collegamento nasce da una frase VERA
   dell'articolo, che i numeri sono quelli scritti (con la loro unita'), e che il testo non esce dal dispositivo.
   Qui si danno testi con la risposta nota, un PDF a due colonne costruito apposta, una figura con una curva di
   equazione nota, e una rete finta che registra tutto quello che parte.

   USO   node tools/banchi/test_articolivivi.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }

/* un PDF minimo a due colonne: letto di traverso, le frasi si mescolerebbero */
function pdfDueColonne() {
  const S = ['The zeolite adsorbs carbon dioxide at', 'room temperature. The pores are 0.5 nm', 'wide and stay open under pressure.', 'We show that the catalyst keeps working.'], D = ['Neutrinos cross the detector without', 'leaving a trace. The tank is cooled to', '87 K for the whole run. Each photon is', 'counted by a sensitive camera.'];
  const riga = (x, y, h, s) => `BT /F1 ${h} Tf ${x} ${y} Td (${s}) Tj ET`;
  const c = [riga(60, 740, 20, 'A Made-Up Title For Testing')].concat(S.map((s, i) => riga(50, 640 - i * 14, 10, s)), D.map((s, i) => riga(320, 640 - i * 14, 10, s))).join('\n');
  const o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>', `<</Length ${c.length}>>stream\n${c}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  let t = '%PDF-1.4\n'; const p = []; o.forEach((x, i) => { p.push(t.length); t += `${i + 1} 0 obj${x}endobj\n`; }); const x = t.length;
  t += `xref\n0 6\n0000000000 65535 f \n` + p.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`; return Buffer.from(t, 'latin1');
}

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(), errs = [], usciti = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  pg.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(BASE)) usciti.push(u + ' ' + (r.postData() || '')); });
  const EPMC = { resultList: { result: [{ pmcid: 'PMC1', isOpenAccess: 'Y', abstractText: 'Short.' }] } };
  await pg.route(/api\.crossref\.org/, r => /inesistente/.test(r.request().url()) ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ json: { message: { title: ['A <i>fake</i> record'], 'container-title': ['Journal of Tests'], author: [{ given: 'Ada', family: 'Prova' }], abstract: '<jats:p>Graphene conducts heat.</jats:p>' } } }));
  await pg.route(/www\.ebi\.ac\.uk/, r => /inesistente/.test(r.request().url()) ? r.fulfill({ json: { resultList: { result: [] } } }) : /fullTextXML/.test(r.request().url()) ? r.fulfill({ contentType: 'text/xml', body: '<article><front><abstract><p>Graphene conducts heat very well in every sample.</p></abstract></front><body><sec><p>The graphene sheet was heated to 450 K<xref ref-type="bibr">7</xref> during the test.</p></sec></body><back><ref-list><ref>SECRETREF laser</ref></ref-list></back></article>' }) : r.fulfill({ json: EPMC }));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIArticoliVivi && window.BSISpectraLive && window.BSISpectraUltra3D), null, { timeout: 60000 });

  console.log('── I collegamenti esistono ──');
  const L = await pg.evaluate(() => { const A = BSIArticoliVivi, T = new Set(BSISpectraUltra3D.topics.map(x => x.id)), K = new Set(A.CONCETTI.map(c => c[0])); return { n: A.CONCETTI.length, uniche: K.size, arg: A.CONCETTI.filter(c => c[4] && !T.has(c[4])).map(c => c[0]).join(), sez: A.CONCETTI.map(c => c[5]).flat().filter(s => !document.querySelector('.nav-btn[data-s="' + s + '"]')).join(), leggi: A.LEGGI.map(l => l.per).flat().filter(k => !K.has(k)).join(), rotte: A.LEGGI.filter(l => { const S = {}; let n = 0; for (let i = 0; i < (l.passi || 100); i++) { const y = l.c(l.passi ? i : l.x[1] + (l.x[2] - l.x[1]) * (i + 0.5) / 100, l.p[4], S); if (isFinite(y)) n++; } return n < 30; }).map(l => l.n[0]).join() }; });
  vero('concetti: ' + L.n + ', chiavi tutte diverse', L.n >= 80 && L.uniche === L.n); att('argomenti 3D che non esistono', '', L.arg); att('sezioni che non esistono', '', L.sez); att('leggi legate a concetti che non esistono', '', L.leggi); att('leggi senza curva', '', L.rotte);
  const V = await pg.evaluate(() => { const f = n => BSIArticoliVivi.LEGGI.find(l => l.n[0] === n); return [f('Legge di Arrhenius').c(298.15, 50), f('Michaelis-Menten').c(40, 40), f('Legge di Bragg').c(0.282, 0.1542), f('Equazione di Nernst').c(1, 298.15), f('Occupazione di Fermi-Dirac').c(0, 300), f('Tempo vicino a una massa').c(2), f('Barriera rettangolare').c(0.5, 0.3), f('Corpo nero di Planck').c(1)]; });
  /* valori fatti a mano: 50000/(8,314·298,15·ln10) = 8,760; Bragg NaCl 2θ = 31,7°; Nernst 59,16 mV; κ = 3,6226 nm⁻¹ → T = 1/(1+sinh²(1,0868)) = 0,3655 */
  [['Arrhenius, 50 kJ/mol a 298,15 K', -8.760, 0.002], ['Michaelis-Menten a [S] = K_M', 0.5, 1e-9], ['Bragg, NaCl (200) con Cu Kα', 31.73, 0.05], ['Nernst, una decade', -59.16, 0.01], ['Fermi-Dirac a E = μ', 0.5, 1e-9], ['tempo a r = 2 r_s', Math.SQRT1_2, 1e-9], ['barriera, E = V₀/2', 0.3655, 0.002], ['Planck al massimo', 1, 1e-6]].forEach((x, i) => vero(x[0] + ' = ' + V[i].toFixed(4), Math.abs(V[i] - x[1]) <= x[2]));

  console.log('\n── La lettura del testo ──');
  const R = await pg.evaluate(() => { const an = (t, s) => { const A = BSIArticoliVivi.analizza({ titolo: t, testo: s }); return { f: A.frasi, c: A.concetti.map(c => c.k), n: A.numeri.map(n => n.testo + '=' + +n.si.toPrecision(6) + n.dim), fr: A.concetti.map(c => c.frasi) }; };
    return { a: an('', 'The sample was cooled to 4.2 K (Fig. 3 K). It holds 1,200 nm of film, or 3.5 × 10−6 m in total. The barrier is 25 kcal/mol at −20 °C. We used 164 two-qubit gates in 2022 and see Table 5 rows. Smith et al. found a black hole.'), b: an('', 'La temperatura era di 1,5 K e il campo di 3 T. La lunghezza totale vale 1.200 nm nel campione.'), c: an('', 'The starting point of this startling theory is a plain list of words with no science.'), d: an('Notes on lasers', 'Nothing relevant is written in this very plain sentence.') }; });
  att('le abbreviazioni non spezzano le frasi', 5, R.a.f.length); att('i numeri, con unità, potenze, migliaia e segno', '4.2 K=4.2T|1,200 nm=0.0000012L|3.5 × 10−6 m=0.0000035L|25 kcal/mol=104.6Em|−20 °C=253.15T|164 two-qubit gates=164n', R.a.n.join('|'));
  att('virgola decimale e punto delle migliaia in italiano', '1,5 K=1.5T|3 T=3B|1.200 nm=0.0000012L', R.b.n.join('|')); att('«starting» e «startling» non sono stelle', '', R.c.c.join()); att('un concetto presente solo nel titolo si riconosce', 'laser', R.d.c.join());
  vero('ogni concetto porta la frase che lo ha fatto scattare', /black hole/.test(R.a.f[R.a.fr[R.a.c.indexOf('buconero')][0]]));
  att('DOI ripulito dalla punteggiatura', '10.1038/s41586-022-05424-3', await pg.evaluate(() => BSIArticoliVivi.doiDa('see https://doi.org/10.1038/s41586-022-05424-3).')));
  att('senza concetti il film non si inventa nulla', 0, await pg.evaluate(() => { const A = BSIArticoliVivi.analizza({ titolo: 'x', testo: 'The starting point of this theory is a plain list of words. Nobody can say what it means today.' }); return BSIArticoliVivi.scenario(A).filter(p => /💡/.test(p.n)).length; }));

  console.log('\n── Il PDF a due colonne ──');
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('sartvivi')); await pg.waitForTimeout(500);
  await pg.setInputFiles('#sartvivi input[type=file]', { name: 'prova.pdf', mimeType: 'application/pdf', buffer: pdfDueColonne() });
  await pg.waitForFunction(() => BSIArticoliVivi.attuale(), null, { timeout: 40000 });
  const P = await pg.evaluate(() => { const A = BSIArticoliVivi.attuale(); return { t: A.titolo, f: A.frasi, c: A.concetti.map(c => c.k) }; });
  att('il titolo è il testo più grande', 'A Made-Up Title For Testing', P.t); vero('le colonne non si mescolano', P.f.includes('The pores are 0.5 nm wide and stay open under pressure.') && P.f.includes('The tank is cooled to 87 K for the whole run.')); vero('concetti dalle due colonne', P.c.includes('neutrini') && P.c.includes('catalisi'));
  att('leggendo un PDF non parte nessuna richiesta', 0, usciti.length);

  console.log('\n── La curva dentro una figura ──');
  const C = await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 600, 400); q.strokeStyle = '#ccc'; for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(i * 100, 0); q.lineTo(i * 100, 400); q.stroke(); } const y = x => 200 - 150 * Math.sin(x / 80), z = x => 380 - x * 0.6; q.lineWidth = 3; [['#d62728', y], ['#1f77b4', z]].forEach(k => { q.strokeStyle = k[0]; q.beginPath(); for (let x = 0; x < 600; x++) q.lineTo(x, k[1](x)); q.stroke(); }); const D = q.getImageData(0, 0, 600, 400).data, r = BSIArticoliVivi.estraiCurva(D, 600, 400, 100, Math.round(y(100))), e = r.punti.map(p => Math.abs(p[1] - y(p[0]))).sort((a, b) => a - b); return { n: r.punti.length, med: e[e.length >> 1], p95: e[Math.floor(e.length * 0.95)], vuoto: BSIArticoliVivi.estraiCurva(D, 600, 400, 50, 20) }; });
  vero('segue la curva rossa, non quella blu che la incrocia (' + C.n + ' punti, errore mediano ' + C.med.toFixed(2) + ' px, 95% entro ' + C.p95.toFixed(2) + ')', C.n > 550 && C.med < 1.2 && C.p95 < 4); att('dove non c’è niente lo dice', 'null', C.vuoto);

  console.log('\n── Il DOI ──');
  const D = await pg.evaluate(async () => { const A = await BSIArticoliVivi.daDoi('10.1234/prova.5'); BSIArticoliVivi.usa(A); return { t: A.titolo, s: A.testo, n: A.numeri.map(n => n.testo).join() }; });
  att('titolo senza marcatori', 'A fake record', D.t); vero('testo aperto letto, bibliografia e rimandi esclusi', /heated to 450 K during/.test(D.s) && !/SECRETREF/.test(D.s)); att('i numeri del testo completo', '450 K', D.n);
  vero('esce solo il DOI: ' + usciti.length + ' richieste, a Crossref ed Europe PMC', usciti.length === 3 && usciti.every(u => /^https:\/\/(api\.crossref\.org|www\.ebi\.ac\.uk)\//.test(u) && !/Made-Up|neutrin/i.test(u)));
  vero('un DOI inesistente dà un errore, non un articolo vuoto', await pg.evaluate(() => BSIArticoliVivi.daDoi('10.1234/inesistente').then(() => false, () => true)));

  console.log('\n── Le schede, telefono ──');
  await pg.evaluate(() => { const A = BSIArticoliVivi; A.usa({ titolo: A.ESEMPIO.titolo, testo: A.ESEMPIO.testo, avvisi: [] }); });
  att('otto schede', 8, await pg.$$eval('#sartvivi .bsiFX-schede button', a => a.length));
  for (let i = 0; i < 8; i++) { await pg.evaluate(i => document.querySelectorAll('#sartvivi .bsiFX-schede button')[i].click(), i); await pg.waitForTimeout(i === 3 ? 2500 : 700); const r = await pg.evaluate(() => { const s = document.getElementById('sartvivi'); return { c: [...s.querySelectorAll('canvas')].filter(c => c.offsetParent && c.width * c.height > 40000).length, sb: document.documentElement.scrollWidth - document.documentElement.clientWidth, v: /NaN|undefined|Infinity/.test(s.innerText), l: s.innerText.length }; }); vero('scheda ' + (i + 1) + ': viva, non sborda, nessun valore rotto', ([0, 6, 7].includes(i) || r.c >= 1) && r.sb === 0 && !r.v && r.l > 200); }
  const Q = await pg.evaluate(() => { const A = BSIArticoliVivi, a = A.attuale(), q = A.domande(a); return q.length + '|' + q.every(x => x.g >= 0 && x.g < x.o.length && new Set(x.o).size === x.o.length) + '|' + q.filter(x => /_____/.test(x.q)).every(x => a.testo.replace(/\s+/g, ' ').includes(x.o[x.g])); });
  vero('quiz: opzioni diverse, risposta giusta presa dal testo (' + Q + ')', /^[3-9]\|true\|true$/.test(Q));
  await pg.evaluate(() => { const b = document.createElement('button'); b.className = 'bsiAV-vita'; b.dataset.titolo = '<img src=x onerror=window._xss=1>'; b.dataset.testo = 'The <b>laser</b> pulses are short and bright in this test. <script>window._xss=1</script>'; document.body.appendChild(b); b.click(); }); await pg.waitForTimeout(1500);
  att('il pulsante delle schede funziona e il testo non diventa codice', 'laser|undefined', await pg.evaluate(() => BSIArticoliVivi.attuale().concetti.map(c => c.k).join() + '|' + window._xss));
  att('nessun errore JavaScript', 0, errs.length); if (errs.length) console.log('    ' + errs.slice(0, 4).join(' | '));
  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('BANCO ERRORE: ' + e.message); process.exit(1); });
