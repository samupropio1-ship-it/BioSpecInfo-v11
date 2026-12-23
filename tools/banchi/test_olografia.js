#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_olografia — «🕳️ Wormhole quantistico» (bsi-fis-olografia.js)

   PERCHE' QUESTO BANCO ESISTE
   La sezione dice di CALCOLARE il protocollo dell'articolo di Nature 612, 51 (2022), non di disegnarlo. Qui si
   pretende che le curve calcolate coincidano con quelle pubblicate (figura 2a), che valgano le leggi che ogni
   simulazione quantistica deve rispettare (norma, informazione che non passa senza accoppiamento) e che le
   schede funzionino sul telefono.

   USO   node tools/banchi/test_olografia.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const path = require('path');
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, tol) { vero(d + ' (atteso ' + a + ', avuto ' + (+v).toPrecision(5) + ')', Math.abs(v - a) <= tol); }

(async () => {
  console.log('── Il motore quantistico ──');
  globalThis.BSIFisica = { calcolo: {}, sezione() {}, t: a => a, tt: a => a[0] };
  require(path.join(__dirname, '..', '..', 'bsi-fis-olografia.js'));
  const O = globalThis.BSIFisica.calcolo.olografia, m = O.modello(8, O.APPRESA, 7, 4);
  const norma = v => v.r.reduce((s, x, k) => s + x * x + v.i[k] * v.i[k], 0);
  { const a = O.lato(m.S, m.H, 0, m.I), b = O.lato(m.S, m.H, m.S.n, m.I); let e = 0, n = 0; a.r.forEach((x, k) => { e += (x - b.r[k]) ** 2 + (a.i[k] - b.i[k]) ** 2; n += x * x + a.i[k] ** 2; }); vero('(H_L − H_R)|I⟩ = 0, con H_L|I⟩ ≠ 0', e < 1e-24 && n > 0.01); }
  { const v = O.evolvi(m, 3.1, O.accoppia(m, -12, O.primaDiV(m, 2.3))); circa('la norma resta 1 dopo tutto il protocollo', 1, norma(v), 1e-10);
    const w = O.evolvi(m, -3.1, v), z = O.accoppia(m, -12, O.primaDiV(m, 2.3)); let d = 0; w.r.forEach((x, k) => { d += (x - z.r[k]) ** 2 + (w.i[k] - z.i[k]) ** 2; }); vero('l’evoluzione è reversibile', d < 1e-20); }
  circa('prima dell’accoppiamento a destra non è arrivato nulla (nessun segnale)', 0, O.mutuaDestra(m.S, O.primaDiV(m, 2.8)), 1e-9);
  vero('dopo l’accoppiamento qualcosa è passato', O.mutuaDestra(m.S, O.accoppia(m, -12, O.primaDiV(m, 2.8))) > 0.1);
  { const v = O.evolvi(m, 2.8, O.accoppia(m, -12, O.primaDiV(m, 2.8))); vero('una parte di R non può contenere più informazione di tutto R', O.mutua(m.S, v, O.letti(m)) <= O.mutuaDestra(m.S, v) + 1e-9); }

  console.log('\n── Contro i valori pubblicati ──');
  { let e = 0, n = 0, mx = 0; const conf = (x, y) => { e += (x - y) ** 2; n++; mx = Math.max(mx, Math.abs(x - y)); };
    for (let i = 0; i < 20; i++) { const t = i / 2; conf(O.protocollo(m, t, t, -12), O.ART.sim.meno[i]); conf(O.protocollo(m, t, t, 12), O.ART.sim.piu[i]); conf(O.protocollo(m, 2.8, t, -12), O.ART.fis.meno[i]); conf(O.protocollo(m, 2.8, t, 12), O.ART.fis.piu[i]); }
    vero('figura 2a, 80 punti: scarto quadratico medio ' + Math.sqrt(e / n).toFixed(4) + ' < 0,002', Math.sqrt(e / n) < 0.002); vero('  · scarto massimo ' + mx.toFixed(4) + ' < 0,004', mx < 0.004); }
  { const a = O.avvolgimento(m, 0, 2.8, 0); circa('figura 3d, fase della taglia 3 a t = 2,8', 1.40, a[1].fase, 0.03); circa('figura 3d, fase della taglia 5', 2.64, a[2].fase, 0.03);
    const z = O.avvolgimento(m, 0, 0, 0); circa('  · a t = 0: π', Math.PI, z[1].fase, 1e-9); circa('  · a t = 0: 2π', 2 * Math.PI, z[2].fase, 1e-9); circa('i pesi delle taglie sommano a 1', 1, a.reduce((s, x) => s + x.peso, 0), 1e-9); }
  { const g = O.modello(8, O.APPRESA, 7, 0.1), D = (q) => Math.max(...[2, 2.5, 3, 3.5, 4].map(t => O.protocollo(q, 2.8, t, -12) - O.protocollo(q, 2.8, t, 12))), F = D(m), C = D(g); vero('figura 3a: scaldando, l’asimmetria cala (' + F.toFixed(3) + ' → ' + C.toFixed(3) + ')', F > 0.15 && C < F / 2); }
  { const f = [1, 0.5, 0.13].map(x => O.protocollo(m, 2.8, 3.2, -12, x) - O.protocollo(m, 2.8, 3.2, 12, x)); vero('il rumore spegne il segnale fino all’altezza misurata (' + f.map(x => x.toFixed(4)).join(' → ') + ')', f[0] > f[1] && f[1] > f[2] && f[2] > 0.002 && f[2] < 0.005); }

  console.log('\n── Il dibattito, con i conti ──');
  { let c = 0; O.APPRESA.forEach((a, i) => O.APPRESA.forEach((b, j) => { if (j > i && a.slice(1).filter(x => b.slice(1).includes(x)).length % 2 === 0) c++; })); att('le 10 coppie di termini commutano tutte (numero pari di fermioni in comune)', 10, c); }
  { const T = Array.from({ length: 161 }, (_, k) => k * 0.25), s = O.modello(10, O.sykCasuale(10, Math.SQRT2, 2022), 10, 4), mx = q => Math.max(...O.correlatore(q, 0, T).filter((_, i) => T[i] > 10).map(Math.abs)); circa('⟨ψψ⟩ a t = 0 vale 1/2', 0.5, O.correlatore(m, 0, T)[0], 1e-9); const a = mx(m), b = mx(s); vero('il modello a 5 termini ha rinascite più grandi del SYK (' + a.toFixed(2) + ' contro ' + b.toFixed(2) + ')', a > 0.25 && a > 1.5 * b);
    att('il SYK con N = 10 ha 210 termini', 210, s.termini.length); const p = [2, 2.5, 3].map(t => O.protocollo(s, t, t, -12) - O.protocollo(s, t, t, 12)); vero('anche il SYK casuale distingue il segno di μ', Math.max(...p) > 0.05); }
  vero('quiz: indice valido e tre opzioni diverse per ogni domanda', O.QUIZ.length === 6 && O.QUIZ.every(q => q[1].length === 3 && q[2] >= 0 && q[2] < 3 && new Set(q[1].map(o => o[0])).size === 3) && new Set(O.QUIZ.map(q => q[2])).size === 3);

  console.log('\n── La pagina, telefono ──');
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIFisica && window.BSISpectraLive && BSIFisica.calcolo.olografia), null, { timeout: 60000 });
  vero('il pulsante è nella barra', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="solografia"]')));
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('solografia'));
  await pg.waitForTimeout(900);
  att('otto schede', 8, await pg.$$eval('#solografia .bsiFX-schede button', a => a.length));
  for (let i = 0; i < 8; i++) {
    await pg.evaluate(i => document.querySelectorAll('#solografia .bsiFX-schede button')[i].click(), i); await pg.waitForTimeout(700);
    if (i === 2) { await pg.waitForFunction(() => [...document.querySelectorAll('#solografia canvas')].some(c => c.dataset.scarto), null, { timeout: 60000 }); const s = await pg.evaluate(() => +[...document.querySelectorAll('#solografia canvas')].find(c => c.dataset.scarto).dataset.scarto); vero('la scheda «Simula» riproduce l’articolo anche nel browser (scarto ' + s + ')', s < 0.002); }
    if (i === 3) await pg.waitForFunction(() => [...document.querySelectorAll('#solografia canvas')].some(c => c.offsetParent && c.dataset.picco), null, { timeout: 90000 });
    const r = await pg.evaluate(() => { const s = document.getElementById('solografia'); return { c: [...s.querySelectorAll('canvas')].filter(c => c.offsetParent && c.width * c.height > 40000).length, sb: document.documentElement.scrollWidth - document.documentElement.clientWidth, vuoto: /NaN|undefined|Infinity/.test(s.innerText) }; });
    vero('scheda ' + (i + 1) + ': disegna, non sborda, nessun valore rotto', (i === 7 || r.c >= 1) && r.sb === 0 && !r.vuoto);
  }
  /* le schede non devono influenzarsi: si interrompe un calcolo a β = 0,1 e si rilegge l'avvolgimento */
  await pg.evaluate(() => document.querySelectorAll('#solografia .bsiFX-schede button')[4].click()); await pg.waitForTimeout(400);
  const avv = await pg.evaluate(async () => { const s = [...document.querySelectorAll('#solografia select')].find(x => x.offsetParent), v = async z => { s.value = z; s.dispatchEvent(new Event('change', { bubbles: true })); }; await v('temp'); await new Promise(r => setTimeout(r, 120)); await v('avv'); await new Promise(r => setTimeout(r, 200)); return [...document.querySelectorAll('#solografia .bsiFX-nota')].filter(x => x.offsetParent).map(x => x.textContent).join(' '); });
  vero('cambiare firma a metà calcolo non lascia la temperatura sbagliata (1,41 e 2,65)', /1,41 e 2,65/.test(avv));
  await pg.evaluate(() => document.querySelectorAll('#solografia .bsiFX-schede button')[7].click()); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const B = [...document.querySelectorAll('#solografia .bsiOL-quiz button')]; B[0].click(); });
  vero('il quiz risponde e spiega', /✅/.test(await pg.textContent('#solografia .bsiOL-quiz')));
  att('nessun errore JavaScript', 0, errs.length); if (errs.length) console.log('    ' + errs.slice(0, 4).join(' | '));
  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('BANCO ERRORE: ' + e.message); process.exit(1); });
