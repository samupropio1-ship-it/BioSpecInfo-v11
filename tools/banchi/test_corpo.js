#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_corpo — il corpo umano misurato (v366)
   BioSpecInfo · © Samuele Pio Provenzano

   Gli archivi del corpo si leggono, hanno il numero di parti atteso e i volumi calcolati sulla
   superficie originale; ogni nome ha la traduzione; le dodici viste si aprono e disegnano.

   USO   node tools/banchi/test_corpo.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core'), BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
let ok = 0, ko = 0; function att(n, a, b) { if (String(a) === String(b)) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + '\n      atteso: ' + a + '\n      trovato: ' + b); } } function vero(n, c) { att(n, true, !!c); } function circa(n, a, b, e) { if (Math.abs(a - b) <= e) { ok++; console.log('  ✓ ' + n + ' = ' + b); } else { ko++; console.log('  ✗ ' + n + ': atteso ' + a + ' ± ' + e + ', trovato ' + b); } }
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] }), errs = [];
  const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })).newPage(); p.setDefaultTimeout(120000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/THREE.*rror|palmo/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.BSIPalmo && window.BSICorpo && window.BSICorpoNomi && window.goSection);
  console.log('── Gli archivi ──');
  const B = await p.evaluate(async () => { const o = { n: {}, senza: [], vol: {}, buchi: 0 }; await Promise.all(BSICorpo.STRATI.concat('mano').map(async s => { const H = await BSICorpo.carica(s); o.n[s] = 0; H.parti.forEach(m => { m.P.forEach(x => { if (!isFinite(x)) o.buchi++; }); m.pezzi.forEach(q => { o.n[s]++; if (!BSICorpoNomi.it(q[1])) o.senza.push(q[1]); if (/^(liver|spleen|stomach)$/.test(q[1])) o.vol[q[1]] = q[6]; }); }); })); return o; });
  att('numero di parti', '274,441,102,98', ['ossa', 'muscoli', 'organi', 'cervello'].map(s => B.n[s]).join()); att('ogni parte ha il nome italiano', '', B.senza.slice(0, 5).join()); circa('volume del fegato (mL)', 1569, Math.round(B.vol.liver), 40); circa('volume della milza (mL)', 192, Math.round(B.vol.spleen), 10); att('nessuna coordinata mancante', 0, B.buchi);
  console.log('\n── Dalla scheda ──');
  const apri = async (re, k) => { await p.evaluate(() => goSection('suniverso')); await p.evaluate(r => { [...document.querySelectorAll('#suniverso [role=tab]')].find(x => new RegExp(r, 'u').test(x.textContent)).click(); }, re); await p.waitForFunction(q => [...document.querySelectorAll('#suniverso *')].some(e => e[q]), k); };
  await apri('🫀', '_corpo'); const K = await p.evaluate(async () => { const D = [...document.querySelectorAll('#suniverso *')].find(e => e._corpo), A = ms => new Promise(r => setTimeout(r, ms)), Q = D._corpo, male = []; for (let i = 0; i < 100 && !(Q.X && Q.X.pezzi.length > 500); i++) await A(200); for (const v of Q.VISTE) { Q.vai(v); await Promise.all(v.on.split(' ').map(s => BSICorpo.carica(s))); await A(120); Q.S.fotogrammi.forEach(f => f(0.05)); Q.S.disegna(); if (Q.S.ren.info.render.triangles < 1000) male.push(v.id || v.n); } return [Q.VISTE.length, male.join('+')].join(); }); att('dodici viste, e tutte disegnano', '12,', K);
  att('a 390 px niente sborda', 0, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  att('errori JavaScript', '', errs.join(' | ')); await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
