#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_animmech — 🎬 I meccanismi animati passo-per-passo ci sono DAVVERO tutti (v279)

   PERCHE' QUESTO BANCO ESISTE
   `ANIMATED_MECHANISMS` era dichiarato `var` dentro una IIFE: i blocchi di
   espansione più in basso (ANIMATED_MECHANISMS.push con guardia
   `typeof === 'undefined'`) non lo vedevano e NON aggiungevano nulla. Risultato:
   la griglia 🎬 mostrava solo 6 meccanismi su decine scritti — «questa funzione
   non è completa». Reso globale (window.ANIMATED_MECHANISMS), tutte le espansioni
   popolano l'elenco. Qui si pretende che la griglia mostri molti meccanismi,
   senza doppioni, e che aprendone uno si vedano i passi e i punti chiave.

   USO   node tools/banchi/test_animmech.js   (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════ */
'use strict';
const path = require('path');
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => typeof window.initAnimMech === 'function' && Array.isArray(window.ANIMATED_MECHANISMS), null, { timeout: 60000 });

  console.log('── La griglia dei meccanismi è popolata (non più solo 6) ──');
  const R = await pg.evaluate(() => {
    window.initAnimMech();
    var sec = document.getElementById('sanimmech'), html = sec.innerHTML;
    var ids = (html.match(/showMechanism\('([^']+)'\)/g) || []).map(function (s) { return s.replace(/showMechanism\('|'\)/g, ''); });
    var dup = ids.filter(function (x, i) { return ids.indexOf(x) !== i; });
    return { total: window.ANIMATED_MECHANISMS.length, gridCount: ids.length, dup: dup, ids: ids };
  });
  vero('l\'array globale ANIMATED_MECHANISMS esiste ed è ricco (> 40)', R.total > 40);
  vero('la griglia mostra molti meccanismi (≥ 45), non più solo 6 (' + R.gridCount + ')', R.gridCount >= 45);
  att('nessun doppione di id nella griglia', '', R.dup.join(','));

  console.log('\n── Coprono le classi fondamentali (archetipi) ──');
  var attesi = ['sn2', 'sn1', 'e2', 'e1', 'markovnikov', 'hydroboration', 'ozonolysis', 'fc_acylation', 'snar',
    'ester_hydrolysis', 'imine_enamine', 'claisen_condensation', 'cross_coupling', 'metathesis', 'click_cuaac',
    'hydrogenation', 'birch', 'swern', 'williamson', 'mitsunobu', 'robinson', 'cannizzaro'];
  var presenti = attesi.filter(function (id) { return R.ids.indexOf(id) >= 0; });
  att('tutti gli archetipi chiave sono presenti (' + presenti.length + '/' + attesi.length + ')', attesi.length, presenti.length);
  if (presenti.length !== attesi.length) console.log('      mancano: ' + attesi.filter(function (id) { return R.ids.indexOf(id) < 0; }).join(', '));

  console.log('\n── Aprendo un meccanismo si vedono passi e punti chiave ──');
  const M = await pg.evaluate(() => {
    window.showMechanism('cross_coupling');
    var html = document.getElementById('sanimmech').innerHTML;
    var haPassi = /Addizione ossidativa/.test(html);
    // vai all'ultimo step per i punti chiave
    var mech = window.ANIMATED_MECHANISMS.find(function (m) { return m.id === 'cross_coupling'; });
    return { haPassi: haPassi, nPassi: mech ? mech.steps.length : 0, nKey: mech ? (mech.keypoints || []).length : 0 };
  });
  vero('il meccanismo si apre e mostra i passi', M.haPassi);
  vero('ha più passi (≥ 3) e punti chiave (≥ 3)', M.nPassi >= 3 && M.nKey >= 3);

  console.log('\n── Ponte: OGNI sintesi e retrosintesi apre il suo meccanismo (v280) ──');
  const P = await pg.evaluate(() => {
    var ids = {}; window.ANIMATED_MECHANISMS.forEach(function (m) { ids[m.id] = 1; });
    var dangling = 0, tot = 0;
    (typeof window.RXN !== 'undefined' ? window.RXN : []).forEach(function (r) {
      tot++; var mid = window.bsiMeccPerReazione((r.t || r.n || '') + ' ' + (r.it || r.en || '') + ' ' + (r.d || ''), r.c);
      if (!ids[mid]) dangling++;
    });
    var ex = { suzuki: window.bsiMeccPerReazione('Accoppiamento di Suzuki', 'org'), aldol: window.bsiMeccPerReazione('Condensazione Aldolica', 'cc'), wittig: window.bsiMeccPerReazione('Reazione di Wittig', 'cc'), ozon: window.bsiMeccPerReazione('Ozonolisi', 'ox') };
    return { helper: typeof window.bsiMeccPerReazione, tot: tot, dangling: dangling, ex: ex };
  });
  vero('esiste la mappa reazione→meccanismo', P.helper === 'function');
  att('OGNI reazione mappa su un meccanismo reale (0 mancanti su ' + P.tot + ')', 0, P.dangling);
  vero('mappe esemplari corrette (Suzuki→cross_coupling, Aldol→aldol, Wittig→wittig, Ozonolisi→ozonolysis)',
    P.ex.suzuki === 'cross_coupling' && P.ex.aldol === 'aldol' && P.ex.wittig === 'wittig' && P.ex.ozon === 'ozonolysis');

  const Bsyn = await pg.evaluate(async () => {
    var nav = document.querySelector('.nav-btn[data-s="ssyn"]'); if (nav) nav.click();
    await new Promise(function (r) { setTimeout(r, 700); });
    var btns = document.querySelectorAll('.rxn-mech-btn');
    var first = btns[0]; if (first) first.click();
    await new Promise(function (r) { setTimeout(r, 300); });
    var s = document.getElementById('sanimmech');
    return { buttons: btns.length, aperto: s ? s.classList.contains('on') : false };
  });
  vero('ogni carta di SINTESI ha il pulsante 📽 Meccanismo (' + Bsyn.buttons + ')', Bsyn.buttons >= 100);
  vero('toccandolo si apre la sezione meccanismi', Bsyn.aperto);

  const Bretro = await pg.evaluate(async () => {
    var nav = document.querySelector('.nav-btn[data-s="sretro"]'); if (nav) nav.click();
    await new Promise(function (r) { setTimeout(r, 800); });
    return { cards: document.querySelectorAll('.rv16-card').length, buttons: document.querySelectorAll('.rv16-mech2').length };
  });
  vero('ogni carta di RETROSINTESI ha il pulsante 📽 Meccanismo (' + Bretro.buttons + '/' + Bretro.cards + ')', Bretro.buttons > 0 && Bretro.buttons === Bretro.cards);

  att('nessun errore JavaScript', 0, errs.length); errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
