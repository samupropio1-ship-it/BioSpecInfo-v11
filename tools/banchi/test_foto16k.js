/* ═══════════════════════════════════════════════════════════════════════════
   test_foto16k — la foto 16K e il ritorno della grafica (v376)

   · Il file PNG scritto da bsi-foto16k.js si rilegge byte per byte con un
     lettore indipendente (zlib di Node): misure, CRC, righe, colori.
   · La foto a tasselli deve combaciare con lo schermo, senza giunture, e deve
     contenere dettaglio vero: più di quanto ne avrebbe lo schermo ingrandito.
   · Una scena a cui il dispositivo toglie la grafica deve tornare uguale:
     fondo, riflessi, pose. Prima della v376 tornava con il fondo nero.

   USO   node tools/banchi/test_foto16k.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core'), zlib = require('zlib'), BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
let ok = 0, ko = 0; const vero = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + '  → ' + JSON.stringify(d)); } };
/** legge un PNG RGB a 8 bit con filtri 0 e 1 → {W, H, riga(y)} */
function leggi(b) {
  let p = 8, W, H, idat = [], crcOk = true, tipi = []; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (zlib.crc32 && zlib.crc32(b.subarray(p + 4, p + 8 + n)) !== b.readUInt32BE(p + 8 + n)) crcOk = false; tipi.push(t); if (t === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); } if (t === 'IDAT') idat.push(d); p += 12 + n; }
  const r = zlib.inflateSync(Buffer.concat(idat), { maxOutputLength: 1e9 }), L = W * 3 + 1; return { W, H, crcOk, fine: tipi[tipi.length - 1] === 'IEND', lungo: r.length === L * H, filtri: [...Array(H).keys()].every(y => r[y * L] === 1), riga(y) { const o = Buffer.from(r.subarray(y * L + 1, (y + 1) * L)); for (let i = 3; i < o.length; i++) o[i] = (o[i] + o[i - 3]) & 255; return o; } };
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] }), errs = [];
  const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 411, height: 890 } })).newPage(); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && /shader|WebGLProgram|INVALID_|risveglio/i.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); localStorage.setItem('bsi-risoluzione', 'nativa'); window.BSI_PROVA_SHADER = true; window.BSI_CINEMA_K = 1; window.BSI_CINEMA_MAX = 3; });
  await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIFoto16K && window.BSIBarra && window.BSILab3D);
  await p.evaluate(() => BSILab3D.caricaThree().then(() => { window.__sc = new Set(); const P = BSILab3D.Scena.prototype, a = P.avvia; P.avvia = function () { window.__sc.add(this); return a.apply(this, arguments); };
    window.__apri = async (s, i) => { const P = ms => new Promise(r => setTimeout(r, ms)); BSISpectraLive.calcolo.apriSezione(s); await P(300); __sc.clear(); BSIFisica.vai(s, BSIFisica.schede(s)[i].nome[0]); let S = null; for (let j = 0; j < 40 && !S; j++) { await P(200); S = [...__sc].find(z => z.box && z.box.offsetParent && document.getElementById(s).contains(z.box)); } S.box.scrollIntoView({ block: 'center' }); await P(1500); window.__S = S; return S; }; }));

  console.log('── La foto ──');
  for (const [s, i, che] of [['schiequil', 2, 'laboratorio'], ['smatgiochi', -1, 'cinema'], ['smatmarkov', 0, 'quadro']]) {
    const r = await p.evaluate(async ([s, i]) => { if (i < 0) i = BSIFisica.schede(s).findIndex(x => /^💎/.test(x.nome[0])); const S = await __apri(s, i); S.fotogrammi = []; const dim = [S.ren.domElement.width, S.ren.getPixelRatio()], f = await BSIFoto16K.scatta(S, { lato: 3072 }), a = new Uint8Array(await f.blob.arrayBuffer()); let o = ''; for (let k = 0; k < a.length; k += 32768) o += String.fromCharCode.apply(null, a.subarray(k, k + 32768)); return { W: f.W, H: f.H, scarto: f.scarto, b64: btoa(o), uguale: dim[0] === S.ren.domElement.width && dim[1] === S.ren.getPixelRatio() && !S.ren.__pieno && !S._film && !(S.cam.view && S.cam.view.enabled) }; }, [s, i]);
    const g = leggi(Buffer.from(r.b64, 'base64')); vero(che + ' (' + s + '): PNG valido ' + g.W + '×' + g.H + ', ogni riga al suo posto', g.W === 3072 && g.H === r.H && g.crcOk && g.fine && g.lungo && g.filtri, [g.W, g.H, g.crcOk, g.fine, g.lungo]);
    vero('   combacia con lo schermo (scarto medio ' + r.scarto.toFixed(1) + ' su 255)', r.scarto < 6, r.scarto);
    /* giunture: il salto fra le colonne 1023|1024 non deve superare quello fra colonne vicine */
    let giu = 0, vic = 0, n = 0; for (let y = 3; y < g.H; y += 7) { const a = g.riga(y); for (const x of [1024, 2048]) { const d = z => Math.abs(a[3 * z] - a[3 * z - 3]) + Math.abs(a[3 * z + 1] - a[3 * z - 2]) + Math.abs(a[3 * z + 2] - a[3 * z - 1]); giu += d(x); vic += (d(x - 2) + d(x + 2) + d(x - 5) + d(x + 5)) / 4; n++; } } vero('   nessuna giuntura fra i tasselli (salto ' + (giu / n).toFixed(2) + ', fra pixel vicini ' + (vic / n).toFixed(2) + ')', giu / n < vic / n * 1.5 + 0.6, [giu / n, vic / n]);
    vero('   la scena torna com’era', r.uguale, r.uguale);
  }
  { const r = await p.evaluate(async () => { const S = window.__S, P = ms => new Promise(r => setTimeout(r, ms)); [...S.box.querySelectorAll('.bsi3d-barra button')].find(b => b.textContent === '📷').click(); await P(100); const f = S.box.querySelector('.bsiFO'), B = [...f.querySelectorAll('button')]; const o = { n: B.length, alti: B.every(x => x.getBoundingClientRect().height >= 44), lato: BSIFoto16K.LATO }; let n = 0, fer = ''; try { await BSIFoto16K.scatta(S, { lato: 4096, ferma: () => ++n > 1 }); } catch (e) { fer = e.message; } o.fer = fer; o.film = S._film; B[B.length - 1].click(); await P(50); o.chiusa = !S.box.querySelector('.bsiFO'); return o; });
    vero('il tasto 📷 offre 8K, 16K (15 360 punti) e 32K, con tasti da 44 px, e si chiude', r.n === 4 && r.alti && r.lato === 15360 && r.chiusa, r); vero('la foto si può annullare a metà e la scena riparte', r.fer === 'fermata' && r.film === false, r); }

  /* nuvole di punti, fili e reticoli: misurano in pixel e si muovono, due modi per sparire da una foto a tasselli */
  for (const [s, che] of [['sastrooscura', 'rete cosmica, 262 144 punti'], ['sastrowh', 'reticolo del wormhole e stelle'], ['sastrobh', 'raggi di luce curvati']]) {
    const r = await p.evaluate(async ([s]) => { const S = await __apri(s, { sastrooscura: 0, sastrowh: 2, sastrobh: 4 }[s]); S.fotogrammi = []; S.gira = false; await new Promise(r => setTimeout(r, 1500)); const pr = () => { let n = 0; S.sc.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && o.frustumCulled) n++; }); return n; }, a = pr(), f = await BSIFoto16K.scatta(S, { lato: 2048, pose: 1 }); return { scarto: f.scarto, prima: a, dopo: pr(), fili: !!(S._fili && S._fili.g.visible && !(S._real && S._real.stato)) }; }, [s]);
    vero(che + ' (' + s + '): nella foto c’è tutto (scarto medio ' + r.scarto.toFixed(1) + ' su 255)', r.scarto < 6, r.scarto); vero('   la scena torna com’era', r.prima === r.dopo && !r.fili, r);
  }

  console.log('── La grafica tolta e ridata ──');
  for (const [s, i, che] of [['schiequil', 2, 'laboratorio'], ['smatgiochi', -1, 'cinema con riflessi'], ['smatmarkov', 0, 'quadro a pose']]) {
    const r = await p.evaluate(async ([s, i]) => { if (i < 0) i = BSIFisica.schede(s).findIndex(x => /^💎/.test(x.nome[0])); const P = ms => new Promise(r => setTimeout(r, ms)), S = await __apri(s, i), c = S.ren.domElement, G = 24; S.fotogrammi = S._quadro ? S.fotogrammi : []; await P(2500);
      const f = () => { S.disegna(); const e = document.createElement('canvas'); e.width = e.height = G; const q = e.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, G, G); return q.getImageData(0, 0, G, G).data; }, a = f(), col = S.ren.getClearAlpha(), x = S.ren.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); await P(300); const persa = !!S.ren.__perso; x.restoreContext(); await P(3000); const z = f(); let d = 0; for (let j = 0; j < a.length; j++) d += Math.abs(a[j] - z[j]); return { persa, torna: !S.ren.__perso, d: d / a.length, alfa: col === S.ren.getClearAlpha() }; }, [s, i]);
    vero(che + ' (' + s + '): torna uguale a prima (differenza media ' + r.d.toFixed(2) + ' su 255)', r.persa && r.torna && r.alfa && r.d < 4, r);
  }
  { const r = await p.evaluate(async () => { const P = ms => new Promise(r => setTimeout(r, ms)), S = window.__S; S.ren.forceContextRestore = () => { }; S.ren.getContext().getExtension('WEBGL_lose_context').loseContext(); await P(3200); const b = [...S.box.querySelectorAll('button')].find(x => /grafica 3D si è fermata/.test(x.textContent)); __sc.clear(); if (b) b.click(); let N = null; for (let k = 0; k < 60 && !N; k++) { await P(200); N = [...__sc].find(z => z !== S && z.box && z.box.offsetParent); } await P(1500); return { b: !!b, via: !S.box.isConnected, nuova: !!N && !N.ren.__perso && N.ren.info.render.frame > 0 }; }); vero('se la grafica non torna da sola compare un tasto, e il tasto ricostruisce la scheda', r.b && r.via && r.nuova, r); }
  vero('nessun errore di pagina né di shader', !errs.length, errs.slice(0, 3)); await b.close(); console.log((ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
