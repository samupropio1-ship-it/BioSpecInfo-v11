#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_resa — 🎬 ogni scena «Dal vero» con la resa piena (v361)

   Bagliore, tono da pellicola e ombra di contatto accesi su tutte le scene, anche dove
   (come qui, senza scheda grafica) resterebbero spenti: ognuna si monta, non è nera, non è bruciata.

   USO   node tools/banchi/test_resa.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(senza, opz) {
    const p = await (await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }, opz))).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /scena dal vero/.test(m.text()) || m.type() === 'error' && /bsi-|shader|THREE/i.test(m.text())) err.push(m.text().slice(0, 300)); });
    await p.addInitScript(x => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SENZA_REGIA = x; window.BSI_REGIA_PIENA = 1; }, senza); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIVive && BSIVive.tre && window.BSIRegia && window.BSIScoperteTesti && window.BSIScoperte && window.BSISpectraDiventa, null, { timeout: 30000 });
    await p.evaluate(() => { window.apriScena = async id => { const V = BSIVive, q = document.createElement('div'); q.style.cssText = 'position:fixed;top:0;left:0;width:270px;height:600px;overflow:auto;background:#000;z-index:99999'; const d = document.createElement('div'); q.appendChild(d); document.body.appendChild(q); const s = BSIScoperte.monta(V.SCENE[id] || id, d), h = V.tre(id, s, d); for (let i = 0; i < 150 && !(h.S && h.S.fotogrammi.length); i++) await new Promise(r => setTimeout(r, 40)); return { s, S: h.S, giri: (n, dt) => { for (let i = 0; i < n; i++) { s.ctl.tela._film.passo(dt || 0.04); h.S.fotogrammi.forEach(f => f(dt || 0.04)); } }, via: () => { h.spegni(); s.ctl.ferma(); q.remove(); } }; }; });
    return p;
  }

  console.log('\n── La resa piena, scena per scena ──');
  const P = await Promise.all([pagina(1), pagina(1)]), coda = await P[0].evaluate(() => Object.keys(BSIVive.TRE)), n = coda.length, R = [];
  await Promise.all(P.map(async p => { while (coda.length) { const id = coda.shift(); R.push(await p.evaluate(async id => { const x = { id }; let o; try { o = await apriScena(id); const S = o.S; if (!S) { x.err = 'non montata'; return x; } await S.attesa; /* le molecole arrivano da un file */ o.giri(20); x.post = !!S._post && S._post.ao > 0; S.disegna(); const c = document.createElement('canvas'); c.width = 90; c.height = 76; const q = c.getContext('2d'); q.drawImage(S.ren.domElement, 0, 0, 90, 76); const a = q.getImageData(0, 0, 90, 76).data, k = new Set(); let u = 0, m = 0; for (let i = 0; i < a.length; i += 4) { k.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); u += a[i] + a[i + 1] + a[i + 2] > 720; m = Math.max(m, a[i] + a[i + 1] + a[i + 2]); } if (k.size <= 20) { /* una scena che comincia quasi al buio: si guarda ancora un poco più avanti, chi è piatto lo resta */ o.giri(40); S.disegna(); q.drawImage(S.ren.domElement, 0, 0, 90, 76); const e = q.getImageData(0, 0, 90, 76).data; k.clear(); for (let i = 0; i < e.length; i += 4) k.add(e[i] >> 4 << 8 | e[i + 1] >> 4 << 4 | e[i + 2] >> 4); } x.col = k.size; x.br = u / (a.length / 4); x.max = m; } catch (e) { x.err = String(e); } finally { if (o) o.via(); } return x; }, id)); } }));
  vero(n + ' scene (con le otto nuove) montate con resa e ombra di contatto', n >= 132 && R.every(x => !x.err && x.post), R.filter(x => x.err || !x.post)); vero('nessuna è nera o piatta', R.every(x => x.col > 20 && x.max > 200), R.filter(x => !(x.col > 20 && x.max > 200))); vero('nessuna è bruciata', R.every(x => x.br < 0.12), R.filter(x => !(x.br < 0.12)));
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));

  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
