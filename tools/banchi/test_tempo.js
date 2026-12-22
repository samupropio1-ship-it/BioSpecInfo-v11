#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_tempo — la sezione «⏳ Il tempo» (bsi-tempo.js + bsi-tempo-calcoli.js)

   PERCHE' QUESTO BANCO ESISTE
   La sezione afferma numeri precisi sulla natura del tempo. Qui si pretende
   che ciascuno sia vero (GPS +38 µs/giorno, ritorno di Ehrenfest = 2^N,
   tempo di Planck, entropia che sale) e che la pagina, sul telefono, apra le
   otto schede e disegni senza errori.

   USO   node tools/banchi/test_tempo.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const path = require('path');
const { chromium } = require('playwright-core');
const RADICE = path.join(__dirname, '..', '..');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, tol) { vero(d + ' (≈ ' + a + ', avuto ' + v + ')', Math.abs(v - a) <= tol); }

(async () => {
  console.log('── I calcoli ──');
  globalThis.BSIFisica = { calcolo: {} };
  require(path.join(RADICE, 'bsi-tempo-calcoli.js'));
  const T = globalThis.BSIFisica.calcolo.tempo;
  const gps = T.satellite(T.RT + 20200e3);
  circa('GPS: effetto netto (µs/giorno)', 38.5, +gps.totale.toFixed(1), 1);
  vero('GPS: la gravità anticipa e la velocità ritarda', gps.gravita > 0 && gps.velocita < 0);
  circa('tempo di Planck (×1e-44 s)', 5.39, +(T.planck().t * 1e44).toFixed(2), 0.02);
  circa('tempo termico a 300 K (fs)', 25.5, +(T.tempoTermico(300) * 1e15).toFixed(1), 0.3);
  att('ritorno di Ehrenfest N=20 = 2^20', 1048576, T.ritornoEhrenfest(20, 20));
  circa('presente a Marte: 2d/c (min)', 25, +(T.presenteEsteso(2.25e11) / 60).toFixed(1), 0.2);
  { /* mulberry32: un generatore congruenziale con moltiplicazione in virgola mobile perdeva precisione e falsava la media */
    let a = 12345; const rnd = () => { a = a + 0x6D2B79F5 | 0; let z = Math.imul(a ^ a >>> 15, 1 | a); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) / 4294967296; };
    let N = 8, n = 8, p = 0, r = 0;
    for (let i = 0; i < 4e6; i++) { n = T.passoEhrenfest(N, n, rnd()); p++; if (n === N) r++; }
    circa('simulazione dell\'urna N=8 concorda con 2^8 = 256 (±10 %)', 256, +(p / r).toFixed(0), 26); }
  { const p = Array.from({ length: 200 }, (_, i) => [0.02 + (i % 13) * 0.012, 0.02 + ((i / 13) | 0) * 0.02, Math.cos(i * 2.4) * 0.5, Math.sin(i * 1.7) * 0.5]);
    vero('entropia sfocata 8×8 cresce col tempo', T.entropiaSfocata(T.gas(p, 8), 8) > T.entropiaSfocata(T.gas(p, 0), 8) + 0.5);
    att('senza sfocare (1×1) l\'entropia resta 0', 0, T.entropiaSfocata(T.gas(p, 8), 1)); }
  { const f = T.flusso(T.flusso([1, 0.3], 2.2), -2.2);
    vero('il flusso è un gruppo: avanti e indietro torna esatto', Math.abs(f[0] - 1) < 1e-9 && Math.abs(f[1] - 0.3) < 1e-9);
    vero('il calore è un semigruppo: all\'indietro esplode', Math.abs(T.modoCalore(1, 6, -0.5)) > 1e6); }

  circa('C-14: metà rimasta = 5730 anni', 5730, +T.etaC14(0.5).toFixed(0), 1);
  circa('C-14: un quarto = due emivite', 11460, +T.etaC14(0.25).toFixed(0), 1);
  { const k = T.arrhenius(1e13, 80e3, 298), k2 = T.arrhenius(1e13, 80e3, 308);
    circa('Arrhenius: 10 K in più a 298 K con Ea 80 kJ/mol moltiplicano k', 2.85, +(k2 / k).toFixed(2), 0.1); }
  { const osc = B => { let s = [1.2, 1], mn = 99, mx = -99; for (let i = 0; i < 20000; i++) { s = T.brusselator(s, 1, B, 0.02); if (i > 15000) { mn = Math.min(mn, s[0]); mx = Math.max(mx, s[0]); } } return mx - mn; };
    vero('brusselator: oscilla con B=3 (> 1+A²)', osc(3) > 1);
    vero('brusselator: si ferma con B=1,5', osc(1.5) < 0.01); }
  vero('la scala dei tempi è in ordine crescente', T.SCALE.every((r, i) => !i || r[0] > T.SCALE[i - 1][0]));

  { const tutti = Array.from({ length: 20 }, (_, i) => T.esercizio(i));
    vero('venti esercizi con risposta finita e positiva', tutti.every(e => isFinite(e.v) && e.v > 0 && e.q.length === 2));
    att('venti domande tutte diverse', 20, new Set(tutti.map(e => e.q[0])).size);
    circa('esercizio C-14 al 50% = 5730 anni', 5730, +T.esercizio(6).v.toFixed(0), 1); }

  console.log('\n── La pagina, telefono ──');
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIFisica && window.BSISpectraLive), null, { timeout: 60000 });
  vero('la sezione «stempo» è registrata', await pg.evaluate(() => BSIFisica.sezioni().includes('stempo')));
  vero('il pulsante «Il tempo» è nella barra della fisica', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="stempo"]')));
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('stempo'));
  await pg.waitForTimeout(1500);
  const n = await pg.$$eval('#stempo .bsiFX-schede button', a => a.length);
  att('nove schede', 9, n);
  for (let i = 0; i < n; i++) {
    (await pg.$$('#stempo .bsiFX-schede button'))[i].click();
    await pg.waitForTimeout(900);
    const r = await pg.evaluate(() => {
      const s = document.getElementById('stempo');
      const cv = [...s.querySelectorAll('canvas')].filter(c => c.offsetParent && c.width * c.height > 60000);
      return { grandi: cv.length, sb: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    if (i < n - 1) vero('scheda ' + (i + 1) + ': disegna una tela e non sborda', r.grandi >= 1 && r.sb === 0);
    else {
      vero('scheda esercizi: non sborda', r.sb === 0);
      await pg.fill('#stempo .bsiT-risp', 'abc'); await pg.getByRole('button', { name: '✔ Controlla' }).click();
      vero('un testo non numerico viene rifiutato', /numero/.test(await pg.textContent('#stempo .bsiT-esito')));
      const v = await pg.evaluate(() => BSIFisica.calcolo.tempo.esercizio(0).v);
      await pg.fill('#stempo .bsiT-risp', String(v).replace('.', ',')); await pg.getByRole('button', { name: '✔ Controlla' }).click();
      vero('la risposta esatta, con la virgola, è accettata', /Esatto/.test(await pg.textContent('#stempo .bsiT-esito')));
      await pg.getByRole('button', { name: '⏭ Prossimo' }).click();
      vero('si passa all\'esercizio 2', /2\/20/.test(await pg.textContent('#stempo .bsiT-testo')));
    }
  }
  att('nessun errore JavaScript', 0, errs.length);
  if (errs.length) console.log('    ' + errs.slice(0, 5).join(' | '));
  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('BANCO ERRORE: ' + e.message); process.exit(1); });
