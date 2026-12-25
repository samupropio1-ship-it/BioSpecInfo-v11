#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_filegrandi — file fino a 350 MB senza riempire la memoria
   BioSpecInfo · © Samuele Pio Provenzano

   Il PDF da 345 MB si costruisce nel browser (69 pagine, ognuna con un'immagine
   di 5 MB e il suo testo): nel repository non entra nulla di pesante. Si apre
   dalle slide, si sfoglia, si salva, si ritrova dopo aver ricaricato, si divide
   in parti e si allega a Spectra. La memoria usata si misura.

   USO   node tools/banchi/test_filegrandi.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
let ok = 0, ko = 0; function att(n, a, b) { const s = String(a) === String(b); if (s) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + '\n      atteso: ' + a + '\n      trovato: ' + b); } } function vero(n, c) { att(n, true, !!c); }

/* nella pagina: un PDF vero di `pag` pagine, con testo «Lezione n» e un'immagine da `mb` MB */
const COSTRUISCI = `window.fabbrica = async (pag, mb) => {
  const c = document.createElement('canvas'); c.width = 400; c.height = 560; const q = c.getContext('2d'); q.fillStyle = '#e8f0d8'; q.fillRect(0, 0, 400, 560); q.fillStyle = '#204080'; for (let i = 0; i < 20; i++) q.fillRect(40, 120 + i * 20, 100 + (i * 53) % 220, 7);
  const j = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .9))).arrayBuffer());
  /* i byte in più stanno in segmenti di commento del JPEG: il file pesa, l'immagine resta valida */
  const pieni = Math.floor(mb * 1048576 / 65535), seg = new Uint8Array(65535 + 2); crypto.getRandomValues(seg.subarray(4, 60000)); seg[0] = 255; seg[1] = 254; seg[2] = 255; seg[3] = 255; const commento = new Blob([seg]);
  const img = new Blob([j.slice(0, 2)].concat(Array(pieni).fill(commento), [j.slice(2)])), parti = [], off = []; let n = 0; const E = new TextEncoder(), M = x => { const b = typeof x === 'string' ? E.encode(x) : x; parti.push(b); n += b.size != null ? b.size : b.length; };
  M('%PDF-1.4\\n'); const O = (i, s, d) => { off[i] = n; M(i + ' 0 obj\\n' + s); if (d) { M('\\nstream\\n'); M(d); M('\\nendstream'); } M('\\nendobj\\n'); };
  O(1, '<</Type/Catalog/Pages 2 0 R>>'); O(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'); const K = [];
  for (let p = 1; p <= pag; p++) { const i = 1 + p * 3, t = E.encode('q 595 0 0 842 0 0 cm /I Do Q BT /F 28 Tf 60 760 Td (Lezione ' + p + ' di chimica) Tj ET'); O(i, '<</Type/XObject/Subtype/Image/Width 400/Height 560/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + img.size + '>>', img); O(i + 1, '<</Length ' + t.length + '>>', t); O(i + 2, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ' + i + ' 0 R>>/Font<</F 3 0 R>>>>/Contents ' + (i + 1) + ' 0 R>>'); K.push(i + 2 + ' 0 R'); }
  O(2, '<</Type/Pages/Count ' + pag + '/Kids[' + K.join(' ') + ']>>'); const x = n, N = 3 + pag * 3; let s = 'xref\\n0 ' + (N + 1) + '\\n0000000000 65535 f \\n'; for (let i = 1; i <= N; i++) s += ('000000000' + off[i]).slice(-10) + ' 00000 n \\n'; M(s + 'trailer\\n<</Size ' + (N + 1) + '/Root 1 0 R>>\\nstartxref\\n' + x + '\\n%%EOF'); return new File(parti, 'dispensa grande.pdf', { type: 'application/pdf' }); };
  window.metti = (inp, f) => { const d = new DataTransfer(); d.items.add(f); inp.files = d.files; inp.dispatchEvent(new Event('change', { bubbles: true })); };`;

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--enable-precise-memory-info'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 200))); pg.setDefaultTimeout(60000);
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  const apri = async () => { await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 }); await pg.waitForFunction(() => window.BSISlide && window.BSIGrandi && window.BSIPptx && window.bsiLeggiAllegato); await pg.evaluate(COSTRUISCI); };
  await apri();

  console.log('── 345 MB nelle slide ──');
  const F = await pg.evaluate(async () => { window.F = await fabbrica(69, 5); await BSIDocumento.caricaPdfJs(); window.M0 = performance.memory.usedJSHeapSize; BSISlide.apri('scft', { mie: true }); metti(document.querySelector('#bsiDP input[type=file]'), window.F); window.T0 = performance.now(); return window.F.size / 1048576; });
  vero('il file di prova pesa ' + F.toFixed(0) + ' MB', F > 340 && F <= 350); await pg.waitForSelector('#bsiDP .foglio canvas'); const A = await pg.evaluate(() => ({ s: (performance.now() - T0) / 1000, n: BSISlide.aperto().n, m: (performance.memory.usedJSHeapSize - M0) / 1048576 }));
  att('tutte le pagine', 69, A.n); vero('salvato e aperto in ' + A.s.toFixed(1) + ' s', A.s < 30); vero('memoria in più nella pagina: ' + A.m.toFixed(0) + ' MB, non 345', A.m < 60);
  const letti = await pg.evaluate(async () => { let k = 0, B = 0; const ap = await BSIGrandi.apri({ size: F.size, slice: (a, z) => { const q = F.slice(a, z); k++; B += q.size; return q; } }); const p = await ap.getPage(50), t = (await p.getTextContent()).items.map(x => x.str).join(''); ap.destroy(); return [t, (B / 1048576).toFixed(1)]; });
  att('il testo di pagina 50', 'Lezione 50 di chimica', letti[0]); vero('letti dal disco solo ' + letti[1] + ' MB', +letti[1] < 15);
  for (let i = 1; i < 4; i++) { await pg.click('#bsiDP footer button >> nth=1'); await pg.waitForFunction(k => BSISlide.aperto().i === k, i); } await pg.waitForTimeout(800);
  await apri(); await pg.evaluate(() => BSISlide.apri('scft')); await pg.waitForSelector('#bsiDP .foglio canvas'); att('dopo aver ricaricato si riapre alla pagina lasciata', '3,69', await pg.evaluate(() => [BSISlide.aperto().i, BSISlide.aperto().n].join()));
  await pg.click('#bsiDP header button >> nth=1'); await pg.waitForSelector('#bsiDP .voce'); await pg.waitForFunction(() => /spazio che il browser/.test(document.querySelector('#bsiDP .lista').textContent)); vero('l’elenco mostra peso e spazio rimasto', /345 MB|34\d MB/.test(await pg.textContent('#bsiDP .lista')));

  console.log('\n── Alleggerisci e dividi ──');
  await pg.click('#bsiDP .voce button:has-text("✂️")'); await pg.waitForSelector('#bsiPG'); await pg.fill('#bsiPG input >> nth=1', '99'); await pg.click('#bsiPG button.forte'); vero('un intervallo sbagliato si spiega', /fra 1 e 69/.test(await pg.textContent('#bsiPG [role=status]'))); vero('la finestra sta nello schermo del telefono', await pg.evaluate(() => { const r = document.querySelector('#bsiPG .q').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && document.querySelector('#bsiPG .q').scrollWidth <= r.width; }));
  await pg.fill('#bsiPG input >> nth=1', '4'); await pg.click('#bsiPG button.forte'); await pg.waitForSelector('#bsiPG button:has-text("⬇")'); const [d] = await Promise.all([pg.waitForEvent('download'), pg.click('#bsiPG button:has-text("⬇")')]); const f = await d.path(), B = fs.readFileSync(f); att('nome del file', 'dispensa grande - leggero (p. 1-4).pdf', d.suggestedFilename()); vero('quattro pagine da 20 MB diventano ' + (B.length / 1024).toFixed(0) + ' kB', B.length < 2e6 && B.slice(0, 8).toString() === '%PDF-1.4'); await pg.keyboard.press('Escape'); att('Esc chiude solo la finestra', 'true,false', await pg.evaluate(() => [!!document.getElementById('bsiDP'), !!document.getElementById('bsiPG')].join()));
  const P = await pg.evaluate(async x => { const f = new Blob([Uint8Array.from(atob(x), c => c.charCodeAt(0))]), doc = await BSIGrandi.apri(f), o = [doc.numPages]; for (const n of [1, 4]) { const p = await doc.getPage(n), v = p.getViewport({ scale: 1 }), t = await p.getTextContent(); o.push(t.items.map(i => i.str).join('').trim(), Math.round(v.width) + 'x' + Math.round(v.height), Math.round(t.items[0].transform[4]) + ';' + Math.round(t.items[0].transform[5])); } const p = await doc.getPage(2), v = p.getViewport({ scale: 1 }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; const g = (x, y) => [...c.getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3); o.push(g(20, 820).map(z => Math.round(z / 20)).join(';')); return o.join(); }, B.toString('base64'));
  att('riaperto: pagine, testo cercabile al suo posto, misura, colori', '4,Lezione 1 di chimica,595x842,60;760,Lezione 4 di chimica,595x842,60;760,12;12;11', P);
  const T = await pg.evaluate(async () => { const f = await fabbrica(8, 0.05), R = await BSIGrandi.leggero(f, { maxByte: 260000 }); let u = 1, bene = true; R.parti.forEach(p => { if (p.da !== u || p.blob.size > 260000) bene = false; u = p.a + 1; }); return [R.parti.length > 1, bene, u].join(); }); att('più parti: tutte sotto il limite, nessuna pagina persa o doppia', 'true,true,9', T);

  console.log('\n── Allegato a Spectra ──');
  await pg.evaluate(async () => { BSISlide.chiudi(); const f = await fabbrica(69, 5); window.R = null; bsiLeggiAllegato(f).then(a => { window.R = a; }, e => { window.R = { errore: e.message }; }); }); await pg.waitForSelector('#bsiPG'); vero('invece di rifiutarlo chiede le pagine', /22 MB/.test(await pg.textContent('#bsiPG'))); await pg.fill('#bsiPG input >> nth=0', '10'); await pg.fill('#bsiPG input >> nth=1', '12'); await pg.click('#bsiPG button.forte'); await pg.waitForFunction(() => window.R);
  att('allega un PDF leggero di tre pagine', 'pdf,3,dispensa grande (p. 10-12).pdf,true', await pg.evaluate(() => [R.kind, R.pagine, R.name, R.size < 22 * 1048576 && atob(R.data.slice(0, 8)).startsWith('%PDF')].join()));
  await pg.evaluate(() => { window.R = null; const f = new File(['x'], 'enorme.pdf', { type: 'application/pdf' }); Object.defineProperty(f, 'size', { value: 351 * 1048576 }); bsiLeggiAllegato(f).then(() => { window.R = 'ok'; }, e => { window.R = e.message; }); }); await pg.waitForFunction(() => window.R); att('oltre 350 MB lo dice', '"enorme.pdf" supera 350 MB', await pg.evaluate(() => R));

  console.log('\n── Documenti e archivi ──');
  const av = fs.readFileSync(path.join(__dirname, 'dati', 'avanzata.pptx')).toString('base64');
  att('uno zip letto a pezzi dà le stesse voci e gli stessi byte', 'true,true', await pg.evaluate(async x => { const u = Uint8Array.from(atob(x), c => c.charCodeAt(0)), a = BSIDocumento.apriZip(u.buffer), z = await BSIDocumento.apriZipBlob(new Blob([u])); let bene = a.voci.length === z.voci.length; for (let i = 0; i < a.voci.length; i++) { const p = await BSIDocumento.estraiDaZip(a, a.voci[i]), q = await BSIDocumento.estraiDaZip(z, z.voci[i]); if (a.voci[i].nome !== z.voci[i].nome || p.length !== q.length || p.some((v, k) => v !== q[k])) bene = false; } return [bene, a.voci.length > 30].join(); }, av));
  await pg.evaluate(async () => { const f = await fabbrica(60, 0.2); window.R = null; BSIDocumento.leggi(f).then(d => { window.R = [d.pagine.length, d.pagine[0] && d.pagine[0].testo, d.errore || ''].join(); }); }); await pg.waitForSelector('#bsiPG'); await pg.fill('#bsiPG input >> nth=0', '45'); await pg.fill('#bsiPG input >> nth=1', '46'); await pg.click('#bsiPG button.forte'); await pg.waitForFunction(() => window.R); att('oltre 40 pagine si sceglie da dove partire', '2,Lezione 45 di chimica,', await pg.evaluate(() => R));

  console.log('\n── I tuoi appunti (File Manager) ──');
  const FM = await pg.evaluate(async () => { initFileManager(); const S = document.getElementById('sfilemanager'); const f = new File([await fabbrica(69, 5)], 'a<b>.pdf', { type: 'application/pdf' }), m = performance.memory.usedJSHeapSize; metti(S.querySelector('input[type=file]'), f); for (let i = 0; i < 100 && !/34\d(\.\d)?MB/.test(S.textContent); i++) await new Promise(r => setTimeout(r, 200)); return [/34\d(\.\d)?MB/.test(S.textContent), S.textContent.includes('a<b>.pdf'), (performance.memory.usedJSHeapSize - m) / 1048576 < 60].join(); }); att('345 MB salvati, nome mostrato com’è, memoria libera', 'true,true,true', FM);

  console.log('\n── File Manager protetto ──');
  await pg.goto(BASE + 'file_manager.html', { waitUntil: 'load' }); await pg.evaluate(COSTRUISCI);
  att('documento da 345 MB e foto: salvati interi; i vecchi record si leggono ancora', 'true,true,true,true', await pg.evaluate(async () => { const f = await fabbrica(69, 5), c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0, 0, 60, 40); const png = await new Promise(r => c.toBlob(r)); await uploadDocs([f]); await uploadPhotos([new File([png], 'foto.png', { type: 'image/png' })]); await dbAdd('photos', { name: 'vecchia.png', type: 'image/png', size: 100, data: c.toDataURL(), added: 1 }); await renderDocs(); await renderPhotos();
    const D = (await dbGetAll('docs')).pop(), a = document.querySelector('#docs-list a'), b = await (await fetch(a.href)).blob(); const I = [...document.querySelectorAll('#photo-grid img')]; I.forEach(i => { i.loading = 'eager'; }); await Promise.all(I.map(i => i.decode().catch(() => {}))); const src = I.map(i => i.src.slice(0, 5)).sort().join(); return [D.data instanceof Blob && D.data.size === f.size, b.size === f.size, src === 'blob:,data:', I.length === 2 && I.every(i => i.naturalWidth === 60)].join(); }));

  att('errori JavaScript', '', errs.join(' | ')); await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
