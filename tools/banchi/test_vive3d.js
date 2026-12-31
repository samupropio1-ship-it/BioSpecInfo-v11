#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_vive3d — 🧊 teoria, calcoli e scene dal vero (v358)

   1) ogni scena nuova ha teoria, formule e calcolo svolto; il conto a mano torna
      con il motore anche con i cursori agli estremi e a caso;
   2) ogni scoperta dei maestri mostra teoria, formule e calcolo nel riquadro;
   3) ogni scena 3D si monta, disegna, si muove e si spegne senza lasciare niente;
      il globulo rosso ha il volume misurato;
   4) sul telefono il tasto «Dal vero» si accende e si spegne, e niente sborda.

   USO   node tools/banchi/test_vive3d.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /scena dal vero/.test(m.text()) || m.type() === 'error' && /bsi-vive|shader|THREE/i.test(m.text())) err.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SENZA_REGIA = 1; /* la camera ferma: qui si guarda se si muove la scena */ }); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIVive && BSIVive.tre && BSIVive.teoria && BSIVive.per && window.BSIScopri, null, { timeout: 30000 });

  async function conti(lingua) {
    const r = await p.evaluate(async () => { const V = BSIVive, o = [], caso = (() => { let x = 7; return () => (x = x * 16807 % 2147483647) / 2147483647; })(); for (const id of V.ORDINE) { const T = V.TEORIA[id], x = { id, prove: 0, male: [], nan: [] }; o.push(x); if (!T) { x.manca = 1; continue; } const d = document.createElement('div'); d.style.cssText = 'width:340px'; document.body.appendChild(d); const s = BSIScoperte.monta(V.SCENE[id] || id, d), v = (s.ctl.tela._film.passo(0.04), V.teoria(id, s, d)), I = [...d.querySelectorAll('input[type=range]')]; x.testo = v.box.textContent; x.passi = T.k(s).length; x.fo = v.box.querySelectorAll('.fo').length; x.fonti = v.box.querySelectorAll('a').length; x.largo = v.box.scrollWidth - v.box.clientWidth;
      for (let j = 0; j < 40; j++) { I.forEach(i => { const a = +i.min, z = +i.max; i.value = j < 2 ? (j ? z : a) : a + (z - a) * caso(); i.dispatchEvent(new Event('input')); }); const c = T.c(s), t = T.k(s).join('|'); if (/NaN|undefined|Infinity/.test(t) || !isFinite(c[0]) || !isFinite(c[1])) x.nan.push(t.slice(0, 80)); if (c[2] != null) { x.prove++; if (Math.abs(c[0] - c[1]) > c[2]) x.male.push(c.slice(0, 3)); } } s.ctl.ferma(); d.remove(); } return o; });
    vero(lingua + ': tutte le ' + r.length + ' scene hanno teoria, almeno due formule o passi, e calcolo', r.every(x => !x.manca && x.testo.length > 400 && x.fo >= 1 && x.passi >= 2), r.filter(x => x.manca || !(x.testo.length > 400) || !(x.fo >= 1) || !(x.passi >= 2)).map(x => [x.id, x.fo, x.passi]));
    vero(lingua + ': il conto a mano torna con il motore (' + r.reduce((a, x) => a + x.prove, 0) + ' confronti)', r.every(x => !x.male || !x.male.length), r.filter(x => x.male && x.male.length).map(x => [x.id, x.male[0]])); vero(lingua + ': nessun NaN né undefined', r.every(x => !x.nan.length), r.filter(x => x.nan.length).map(x => [x.id, x.nan[0]])); vero(lingua + ': niente sborda', r.every(x => x.largo <= 1), r.filter(x => x.largo > 1).map(x => [x.id, x.largo])); return r;
  }
  console.log('\n── Teoria e calcoli ──');
  const it = await conti('italiano');
  const ma = await p.evaluate(() => { const o = [], n = BSIScoperteTesti.schede; BSIVive.tutte().filter(x => x.chi).forEach(x => { const d = document.createElement('div'); d.style.width = '340px'; document.body.appendChild(d); const z = n.find(y => y.id === x.id); if (!z) { o.push([x.id, 0]); return; } BSIScopri.teoria(z, d); o.push([x.id, d.querySelectorAll('h4').length, d.textContent.length, /NaN|undefined/.test(d.textContent)]); d.remove(); }); return o; });
  vero('ognuna delle ' + ma.length + ' scoperte dei maestri ha teoria e calcolo nel riquadro', ma.length > 80 && ma.every(x => x[1] >= 2 && x[2] > 300 && !x[3]), ma.filter(x => !(x[1] >= 2 && x[2] > 300 && !x[3])));

  console.log('\n── Le scene dal vero ──');
  const ids = await p.evaluate(() => Object.keys(BSIVive.TRE)), R = [];
  for (const id of ids) R.push(await p.evaluate(async id => {
    const V = BSIVive, q = document.createElement('div'); q.style.cssText = 'position:fixed;top:0;left:0;width:360px;height:700px;overflow:auto;background:#000;z-index:99999'; const d = document.createElement('div'); q.appendChild(d); document.body.appendChild(q); const x = { id };
    try { const s = BSIScoperte.monta(V.SCENE[id] || id, d), h = V.tre(id, s, d); for (let i = 0; i < 100 && !(h.S && h.S.fotogrammi.length); i++) await new Promise(r => setTimeout(r, 40)); const S = h.S; if (!S || !S.fotogrammi.length) { x.err = 'non montata'; return x; } if (S.attesa) await S.attesa; /* le molecole arrivano da un file */
      const cv = document.createElement('canvas'); cv.width = 90; cv.height = 76; const c = cv.getContext('2d', { willReadFrequently: true }), foto = () => { S.disegna(); c.drawImage(S.ren.domElement, 0, 0, 90, 76); const a = c.getImageData(0, 0, 90, 76).data, k = new Set(); let u = 0; for (let i = 0; i < a.length; i += 4) { k.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); u += a[i] + a[i + 1] + a[i + 2] > 720; } return [a, k.size, u / (a.length / 4)]; };
      const a = foto(); for (let i = 0; i < 12; i++) { s.ctl.tela._film.passo(0.04); S.fotogrammi.forEach(f => f(0.04)); } S.vista.th += S.gira ? 0.1 : 0; const dif = z => { let k = 0; for (let i = 0; i < a[0].length; i += 4) if (Math.abs(a[0][i] - z[0][i]) + Math.abs(a[0][i + 1] - z[0][i + 1]) + Math.abs(a[0][i + 2] - z[0][i + 2]) > 18) k++; return k; }, z = foto(); let df = dif(z); x.col = z[1]; /* molte scoperte vanno a fasi (lo sparo, l'eclissi): se nel primo mezzo secondo è fermo si guarda anche a 3 e a 8 secondi */ for (const n of [60, 120]) { if (df > 12 && x.col > 25) break; for (let i = 0; i < n; i++) { s.ctl.tela._film.passo(0.04); S.fotogrammi.forEach(f => f(0.04)); } const y = foto(); df = Math.max(df, dif(y)); x.col = Math.max(x.col, y[1]); } x.bruciato = z[2]; x.df = df;
      if (id === 'globulo') { const m = S.radice.children.find(o => o.isMesh && !o.isInstancedMesh), P = m.geometry.attributes.position.array, I = m.geometry.index.array; let v = 0; const T = V.SCENE.globulo; for (let i = 0; i < I.length; i += 3) { const [A, B, C] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; v += (P[A] * (P[B + 1] * P[C + 2] - P[B + 2] * P[C + 1]) - P[A + 1] * (P[B] * P[C + 2] - P[B + 2] * P[C]) + P[A + 2] * (P[B] * P[C + 1] - P[B + 1] * P[C])) / 6; } x.vol = Math.abs(v); x.rel = s.v; }
      h.spegni(); s.ctl.ferma(); x.resta = q.querySelectorAll('.bsiV3, .bsi3d-box').length; } catch (e) { x.err = String(e); } finally { q.remove(); } return x; }, id));
  vero(ids.length + ' scene 3D si montano', R.length >= 20 && R.every(x => !x.err), R.filter(x => x.err)); vero('tutte disegnano (più di 25 tinte) e nessuna è bruciata dalla luce', R.every(x => x.col > 25 && x.bruciato < 0.12), R.filter(x => !(x.col > 25 && x.bruciato < 0.12))); vero('tutte si muovono', R.every(x => x.df > 12), R.filter(x => !(x.df > 12)).map(x => [x.id, x.df])); vero('spente non lasciano niente', R.every(x => x.resta === 0));
  const gl = R.find(x => x.id === 'globulo') || {}; vero('globulo rosso: volume della maglia ' + (gl.vol || 0).toFixed(1) + ' µm³ (Evans e Fung: 94), a volume relativo ' + (gl.rel || 0).toFixed(3), Math.abs(gl.vol / gl.rel - 94) < 4, gl);

  console.log('\n── Sul telefono ──');
  await p.evaluate(() => BSISpectraLive.calcolo.apriSezione('stitr')); await p.waitForFunction(() => { const x = document.querySelector('#stitr .bsiVV-avvia'); return x && x.offsetParent; }, null, { timeout: 15000 });
  const x = await p.evaluate(async () => { const a = ms => new Promise(r => setTimeout(r, ms)), o = {}; document.querySelector('#stitr .bsiVV-avvia').click(); const v = document.querySelector('#stitr .bsiVV'); for (let i = 0; i < 80 && !v.querySelector('.bsiV3 canvas'); i++) await a(60); o.acceso = !!v.querySelector('.bsiV3 canvas'); const k = v.querySelector('.bsiV3-tasto'); o.alto = k.offsetHeight; o.w = document.documentElement.scrollWidth; k.click(); await a(100); o.spento = !v.querySelector('.bsiV3') && localStorage.getItem('bsi-vive3d') === '0'; k.click(); for (let i = 0; i < 80 && !v.querySelector('.bsiV3 canvas'); i++) await a(60); o.riacceso = !!v.querySelector('.bsiV3 canvas'); o.teoria = !!v.querySelector('.bsiVT ol li'); document.querySelector('#stitr .bsiVV-avvia').click(); o.chiuso = !document.querySelector('.bsiV3'); return o; });
  vero('si accende, si spegne, si ricorda la scelta, si richiude; niente sborda', x.acceso && x.spento && x.riacceso && x.teoria && x.chiuso && x.alto >= 40 && x.w <= 390, x);

  await p.evaluate(() => { if (window.BSILingue && BSILingue.imposta) BSILingue.imposta('en'); else { document.documentElement.lang = 'en'; localStorage.setItem('bsi_lang', 'en'); document.dispatchEvent(new CustomEvent('bsi-lingua')); } }); await p.waitForTimeout(500);
  const en = await conti('inglese'); vero('in inglese la teoria cambia davvero', en.every((y, i) => y.testo !== it[i].testo), en.filter((y, i) => y.testo === it[i].testo).map(y => y.id));
  /* (v367) le molecole intere: distanze plausibili, atomi giusti, carboni conservati */
  const mo = await p.evaluate(async () => { const d = await (await fetch('./models/scene-molecole.json')).json(), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), o = {}, u = d.prenile;
    o.cc = []; u.forEach((x, i) => { o.cc.push(D(x[0], x[1]), D(x[2], x[3]), D(x[2], x[4])); if (i) o.cc.push(D(u[i - 1][0], x[3])); }); o.dop = u.map(x => D(x[1], x[2])); o.n = u.map(x => x.length); o.co = u.map(x => D(x[0], x[14]));
    o.zuc = Object.keys(d.zuccheri).map(k => { const c = d.zuccheri[k].c, L = []; for (let j = 1; j < c.length; j++) L.push(D(c[j - 1][0], c[j][0])); return [k, c.length, c.filter(a => a[5] === 2).length, Math.min(...L), Math.max(...L), D(c[c.length - 1][1], d.zuccheri[k].p[0])]; });
    o.nomi = BSIVive.K.pentosi.every(P => P[0].every((n, i) => d.zuccheri[P[1][i]].c.length === n)); const c = BSIVive.K.cianinaMol(7), q = c.el.reduce((a, e) => (a[e] = (a[e] || 0) + 1, a), {}); o.cia = [q.C, q.H, q.N, c.leg.filter(l => l[2] === 1.5).map(l => D(c.x[l[0]], c.x[l[1]]))]; const s = d.stricnina.el.reduce((a, e) => (a[e] = (a[e] || 0) + 1, a), {}); o.str = [s.C, s.H, s.N, s.O].join(); return o; });
  vero('catena isoprenica: legami semplici fra 1,48 e 1,56 Å, doppi fra 1,32 e 1,37', mo.cc.every(x => x > 1.47 && x < 1.57) && mo.dop.every(x => x > 1.32 && x < 1.37) && mo.co.every(x => x > 1.36 && x < 1.48) && mo.n.every(x => x === 23), mo);
  vero('zuccheri: un solo carbonile, C–C fra 1,48 e 1,58 Å, fosforo legato', mo.zuc.length === 6 && mo.nomi && mo.zuc.every(z => z[2] === 1 && z[3] > 1.47 && z[4] < 1.58 && z[5] > 1.5 && z[5] < 1.75), mo.zuc);
  vero('cianina C₁₁H₁₉N₂⁺ con legami da 1,39 Å; stricnina C₂₁H₂₂N₂O₂', mo.cia[0] === 11 && mo.cia[1] === 19 && mo.cia[2] === 2 && mo.cia[3].every(x => Math.abs(x - 1.39) < 1e-6) && mo.str === '21,22,2,2', [mo.cia, mo.str]);
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
