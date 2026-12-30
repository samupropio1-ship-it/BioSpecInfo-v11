#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_maestri3d — 🧊 le scoperte dei maestri dal vero, con ogni comando (v359)

   1) tutte le scoperte dei maestri hanno la scena 3D, tranne quelle che la prendono
      già dall'aula;
   2) in ognuna, con i cursori agli estremi e a caso e con ogni pulsante premuto, la scena
      continua a girare: nessun errore, nessuna coordinata che non sia un numero;
   3) cambiando i comandi l'immagine cambia davvero: la scena legge lo stato della scoperta.

   USO   node tools/banchi/test_maestri3d.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 1800) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina() { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /scena dal vero/.test(m.text()) || m.type() === 'error' && /bsi-vive|shader|THREE/i.test(m.text())) err.push(m.text().slice(0, 300)); }); await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SENZA_REGIA = 1; /* la camera ferma: qui si guarda se si muove la scena */ }); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIVive && BSIVive.tre && window.BSIScoperteTesti && window.BSIScoperte, null, { timeout: 30000 }); return p; }
  const P = await Promise.all([pagina(), pagina()]);
  const chi = await P[0].evaluate(() => { const T = Object.keys(BSIVive.TRE), M = BSIScoperteTesti.schede.map(x => x.id); return { con: M.filter(i => T.includes(i)), senza: M.filter(i => !T.includes(i)), tot: M.length }; });
  console.log('\n── Le ' + chi.tot + ' scoperte ──'); vero(chi.con.length + ' scoperte su ' + chi.tot + ' dal vero', chi.senza.length === 0, chi.senza);
  const R = [], coda = process.env.BSI_SOLO ? process.env.BSI_SOLO.split(',') : chi.con.slice();
  await Promise.all(P.map(async p => { while (coda.length) { const id = coda.shift(), t0 = Date.now(); R.push(await p.evaluate(async id => {
    const x = { id, nan: [] }, q = document.createElement('div'); q.style.cssText = 'position:fixed;top:0;left:0;width:300px;height:700px;overflow:auto;background:#000;z-index:99999'; const d = document.createElement('div'); q.appendChild(d); document.body.appendChild(q);
    try {
      const s = BSIScoperte.monta(id, d), h = BSIVive.tre(id, s, d); for (let i = 0; i < 150 && !(h.S && h.S.fotogrammi.length); i++) await new Promise(r => setTimeout(r, 40)); const S = h.S; if (!S || !S.fotogrammi.length) { x.err = 'non montata'; return x; }
      const cv = document.createElement('canvas'); cv.width = 80; cv.height = 60; const c = cv.getContext('2d', { willReadFrequently: true });
      const foto = () => { S.disegna(); c.drawImage(S.ren.domElement, 0, 0, 80, 60); return c.getImageData(0, 0, 80, 60).data; };
      const giri = n => { for (let i = 0; i < n; i++) { s.ctl.tela._film.passo(0.05); S.fotogrammi.forEach(f => f(0.05)); } };
      const numeri = dove => S.radice.traverse(o => { let a = null; if (o.isInstancedMesh) a = o.instanceMatrix.array; else if (o.isMesh || o.isLine || o.isPoints) a = o.geometry.attributes.position && o.geometry.attributes.position.array; const m = o.matrix.elements; for (let i = 0; i < 16; i++) if (!isFinite(m[i])) { x.nan.push(dove + ' posto'); break; } if (a) for (let i = 0; i < a.length; i += 1) if (!isFinite(a[i])) { x.nan.push(dove + ' punti'); break; } });
      let k = 7; const caso = () => (k = k * 16807 % 2147483647) / 2147483647, I = [...d.querySelectorAll('input[type=range]')].filter(i => !i.closest('.bsiV3')), B = [...d.querySelectorAll('button, select')].filter(i => !i.closest('.bsiV3, .bsi3d-box')); giri(8); const prima = foto(); let mosse = 0, df = 0; x.comandi = I.length + B.length;
      const conta = z => { let n = 0; for (let i = 0; i < z.length; i += 4) if (Math.abs(prima[i] - z[i]) + Math.abs(prima[i + 1] - z[i + 1]) + Math.abs(prima[i + 2] - z[i + 2]) > 30) n++; return n; };
      for (let j = 0; j < 5; j++) { I.forEach(i => { const a = +i.min, z = +i.max; i.value = j < 2 ? (j ? z : a) : a + (z - a) * caso(); i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); }); giri(6); numeri('cursori ' + j); df = Math.max(df, conta(foto())); }
      for (const e of B.slice(0, 12)) { if (e.tagName === 'SELECT') { for (let j = 0; j < e.options.length; j++) { e.selectedIndex = j; e.dispatchEvent(new Event('change')); giri(3); numeri('scelta ' + j); } } else if (!/✕|film|🎬/i.test(e.textContent)) { e.click(); giri(4); numeri('tasto ' + e.textContent.slice(0, 14)); } mosse++; df = Math.max(df, conta(foto())); }
      giri(24); numeri('dopo'); x.df = df; h.spegni(); s.ctl.ferma();
    } catch (e) { x.err = String(e && e.stack || e).slice(0, 300); } finally { q.remove(); } x.nan = [...new Set(x.nan)].slice(0, 4); return x; }, id)); if (process.env.BSI_DETTAGLI) console.log('    ' + id + ' ' + (Date.now() - t0) + ' ms ' + JSON.stringify(R[R.length - 1])); } }));
  vero('con ogni comando nessun errore', R.every(x => !x.err), R.filter(x => x.err)); vero('ogni coordinata è un numero', R.every(x => !x.nan.length), R.filter(x => x.nan.length).map(x => [x.id, x.nan])); vero('i comandi cambiano l\'immagine', R.every(x => x.df > 8), R.filter(x => !(x.df > 8)).map(x => [x.id, x.df, x.comandi]));
  vero('nessun errore nella pagina', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
