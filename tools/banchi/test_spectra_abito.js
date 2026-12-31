#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_spectra_abito — 🧬 Spectra prende la forma della sezione (v362)

   1) ogni sezione ha una forma sua, presa dalle sue tappe; voci vicine del menu non hanno la stessa;
   2) aprendo una sezione dal menu cambiano il pallino e la figura grande;
   3) le particelle arrivano esattamente sulla forma, senza salti; le leggi vive si muovono;
   4) dopo aver parlato d'altro si torna alla forma della sezione;
   5) ferma con «riduci movimento» e in Risparmio; niente disegni a pagina coperta; il tasto resta un tasto.

   USO   node tools/banchi/test_spectra_abito.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(opz) { const p = await (await b.newContext(Object.assign({ viewport: { width: 412, height: 860 }, serviceWorkers: 'block' }, opz))).newPage(); p.on('pageerror', e => err.push(e.message)); await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSISpectraAbito && BSISpectraAbito.ora().k && BSISpectraAbito.tela(), null, { timeout: 40000 }); return p; }
  const p = await pagina();

  console.log('\n── Una forma per ogni sezione ──');
  const s = await p.evaluate(() => { const A = BSISpectraAbito, S = A.scelte(), M = BSISpectraSezioni.MAPPA, sez = [...new Set([].map.call(document.querySelectorAll('.nav-btn[data-s]'), x => x.dataset.s))].filter(x => M[x]), u = []; for (let i = 1; i < sez.length; i++) if (S[sez[i]].toLowerCase() === S[sez[i - 1]].toLowerCase()) u.push(sez[i]); return { n: Object.keys(M).length, senza: Object.keys(M).filter(x => !S[x]), fuori: Object.keys(S).filter(x => !M[x].includes(S[x]) && x !== 'smaestri'), sc: Object.values(S).filter(x => /^sc:/.test(x)), forme: new Set(Object.values(S)).size, u }; });
  vero('tutte le ' + s.n + ' sezioni hanno una forma', s.n >= 244 && !s.senza.length, s.senza); vero('ogni forma è una tappa di quella sezione, mai una simulazione pesante', !s.fuori.length && !s.sc.length, s); vero('almeno 120 forme diverse (' + s.forme + ')', s.forme >= 120); vero('due voci vicine del menu non hanno mai la stessa', !s.u.length, s.u);
  const f = await p.evaluate(async () => { const A = BSISpectraAbito, S = A.scelte(), o = [], L = Object.keys(S), t0 = performance.now(); let peggio = 0; for (const x of L) { const k = await A.cambia(x); if (!k) { o.push([x, 'niente']); continue; } for (let i = 0; i < 32; i++) { const a = performance.now(); A.passo(0.05); peggio = Math.max(peggio, performance.now() - a); } const st = A.stato(), c = A.tela().getContext('2d').getImageData(0, 0, 132, 132).data; let n = 0; for (let i = 3; i < c.length; i += 4) n += c[i] > 60; if (st.m !== 1 || n < 250 || n > 14000 || !(st.raggio > 0.4 && st.raggio < 6)) o.push([x, S[x], n, st.raggio]); } return { o, peggio, t: performance.now() - t0 }; });
  vero('una per una: il volo arriva, la forma si vede nel cerchio e non lo riempie', !f.o.length, f.o);

  console.log('\n── Si apre una sezione ──');
  async function apri(q) { await p.evaluate(x => goSection(x), q); await p.waitForFunction(x => BSISpectraAbito.ora().sez === x, q, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(300); return p.evaluate(() => ({ o: BSISpectraAbito.ora(), ti: document.getElementById('bsiJV-fab').title, no: (document.querySelector('.bsiAB-nome') || {}).textContent, vis: !!document.querySelector('.bsiAB-nome.vis'), pe: getComputedStyle(document.querySelector('.bsiAB-nome') || document.body).pointerEvents })); }
  const a1 = await apri('sfiscaos'), a2 = await apri('sfarm'), a3 = await apri('scosmo');
  vero('caos → Lorenz, farmaci (un pannello dentro il centro) → una molecola, cosmologia → una sua tappa del cielo', a1.o.k === 'caos' && a2.o.sez === 'sfarm' && /^d:mol:/.test(a2.o.k) && (a3.o.k === 'galassia' || a3.o.k === 'buconero'), [a1.o, a2.o, a3.o]); vero('il nome compare accanto e nel titolo del tasto, senza rubare tocchi', a3.vis && a3.no === a3.o.titolo && a3.ti.includes(a3.o.titolo) && a3.pe === 'none', a3);
  const v = await p.evaluate(async () => { const A = BSISpectraAbito, h = () => { const c = A.tela().getContext('2d').getImageData(0, 0, 132, 132).data; let s = 0; for (let i = 0; i < c.length; i += 5) s = (s * 31 + c[i]) >>> 0; return s; }; await A.cambia('sfisonde'); for (let i = 0; i < 40; i++) A.passo(0.05); const a = A.stato().punti.slice(); A.passo(0.05); A.passo(0.05); const b = A.stato().punti; let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); const q = h(); A.passo(0.3); return { d, gira: q !== h() }; }); vero('una forma viva si muove davvero, e il pallino con lei', v.d > 0.001 && v.gira, v);

  console.log('\n── La figura grande ──');
  await apri('sareachim'); await p.waitForFunction(() => window.BSISpectraFigura && BSISpectraFigura.figura && BSISpectraFigura.figura.spectra.casa, null, { timeout: 40000 });
  const g = await p.evaluate(() => { const S = BSISpectraFigura.figura.spectra, o = {}, giri = n => { for (let i = 0; i < n; i++) S.passo(0.05); }; giri(80); o.k = [S.casa, S.sciame.id, BSISpectraAbito.ora().k]; o.pieno = S.formaK > 0.9; o.scala = S.sciame.oggetto.scale.x; S.dici('Il DNA è una doppia elica.'); giri(40); o.parla = S.sciame.id; giri(400); o.torna = S.sciame.id === S.casa && S.formaK > 0.9; return o; });
  vero('la figura ha la stessa forma del pallino', g.k[0] === g.k[1] && g.k[1] === g.k[2] && g.pieno, g); vero('parla di DNA e diventa DNA, poi torna alla forma della sezione', g.parla === 'dna' && g.torna, g);
  await apri('sareamat'); await p.waitForFunction(() => BSISpectraFigura.figura.spectra.casa === BSISpectraAbito.ora().k, null, { timeout: 8000 }).catch(() => { }); vero('cambiando area cambia anche lei', await p.evaluate(() => BSISpectraFigura.figura.spectra.casa === BSISpectraAbito.ora().k && BSISpectraAbito.ora().sez === 'sareamat'));

  console.log('\n── Quieta quando serve ──');
  const c = await p.evaluate(async () => { const A = BSISpectraAbito, d = document.createElement('div'), att = ms => new Promise(r => setTimeout(r, ms)), o = {}; let n = A.disegni(); await att(1500); o.viva = A.disegni() - n; d.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2147483000'; document.body.appendChild(d); await att(1500); n = A.disegni(); await att(1500); o.coperta = A.disegni() - n; d.remove(); const m = BSIRisoluzione.modo(); BSIRisoluzione.imposta ? BSIRisoluzione.imposta('risparmio') : 0; await att(1200); n = A.disegni(); await att(1500); o.risparmio = A.disegni() - n; o.modo = BSIRisoluzione.modo(); BSIRisoluzione.imposta && BSIRisoluzione.imposta(m); return o; });
  vero('scoperta disegna, coperta no', c.viva > 3 && c.coperta === 0, c); vero('in Risparmio la forma è ferma', c.modo === 'risparmio' && c.risparmio === 0, c);
  await apri('sfisonde'); await p.evaluate(() => document.getElementById('bsiJV-fab').click()); await p.waitForTimeout(500); vero('il tasto apre ancora l\'assistente', await p.evaluate(() => /^sarea/.test(BSISpectraSezioni.attuale())));
  await p.context().close(); const r = await pagina({ reducedMotion: 'reduce' });
  const q = await r.evaluate(async () => { const A = BSISpectraAbito; goSection('sfiscaos'); await new Promise(r => setTimeout(r, 2500)); const h = () => { const c = A.tela().getContext('2d').getImageData(0, 0, 132, 132).data; let s = 0; for (let i = 0; i < c.length; i++) s = (s * 31 + c[i]) >>> 0; return s; }, n = h(), k = A.ora().k, m = A.stato().m; await new Promise(r => setTimeout(r, 2000)); return { k, m, uguale: h() === n }; }); vero('con «riduci movimento» la forma cambia ma sta ferma', q.k === 'caos' && q.m === 1 && q.uguale, q);
  { /* girando un film l'orologio della pagina può tornare indietro: il pallino non deve fermarsi */
    const q = await (await b.newContext({ viewport: { width: 412, height: 860 }, serviceWorkers: 'block' })).newPage(); q.on('pageerror', e => err.push(e.message));
    await q.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); const v = performance.now.bind(performance); window.__salto = 0; performance.now = () => v() + window.__salto; });
    await q.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await q.waitForFunction(() => window.BSISpectraAbito && BSISpectraAbito.disegni() > 5, null, { timeout: 40000 });
    const n0 = await q.evaluate(() => { window.__salto = -60000; return BSISpectraAbito.disegni(); }); const va = await q.waitForFunction(n => BSISpectraAbito.disegni() > n + 5, n0, { timeout: 10000 }).then(() => true, () => false);
    vero('se l’orologio torna indietro (un film) il pallino continua a muoversi', va); await q.context().close(); }
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
