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

  console.log('\n── (v286) Ogni reazione ha una SCENA 3D reale, non più il segnaposto ──');
  await pg.waitForFunction(() => window.BSIReazioni3D && window.BSIGeom3D && window.BSIMol3D, null, { timeout: 60000 });
  /* RDKit è a caricamento pigro: `perVisore` restituisce null finché non è
     pronto. Si innesca il caricamento e si aspetta. */
  await pg.evaluate(() => { try { window.bsiLoadRDKit && window.bsiLoadRDKit(function () {}); } catch (e) {} });
  await pg.waitForFunction(() => !!window.__rdkit, null, { timeout: 60000 });
  const T = await pg.evaluate(() => {
    var R = window.BSIReazioni3D;
    window.initAnimMech();
    var gridIds = (document.getElementById('sanimmech').innerHTML.match(/showMechanism\('([^']+)'\)/g) || []).map(function (s) { return s.replace(/showMechanism\('|'\)/g, ''); });
    var senzaScena = gridIds.filter(function (id) { return !R.REAZ[id]; });
    var smiNull = 0, nSmi = 0;
    Object.keys(R.REAZ).forEach(function (id) {
      (R.REAZ[id].s || []).forEach(function (smi) {
        if (!smi) return; nSmi++;
        try { var m = window.BSIGeom3D.perVisore(smi); if (!(m && m.atoms && m.atoms.length)) smiNull++; } catch (e) { smiNull++; }
      });
    });
    return { nReaz: Object.keys(R.REAZ).length, nGrid: gridIds.length, senzaScena: senzaScena, nSmi: nSmi, smiNull: smiNull };
  });
  vero('il motore BSIReazioni3D copre molte reazioni (≥ 55)', T.nReaz >= 55);
  att('OGNI reazione della griglia ha una scena 3D — 0 senza (su ' + T.nGrid + ')', '', T.senzaScena.join(','));
  att('OGNI SMILES dei passi dà una geometria 3D reale (0 vuote su ' + T.nSmi + ')', 0, T.smiNull);

  async function provaReaz(id) {
    return await pg.evaluate(async (mid) => {
      window.showMechanism(mid);
      await new Promise(function (r) { setTimeout(r, 650); });
      var cv = document.getElementById('bsiRx3d-cv');
      var nonblank = false;
      if (cv) { try { var c = cv.getContext('2d'); var d = c.getImageData(0, 0, cv.width, cv.height).data; for (var i = 0; i < d.length; i += 40) { if (d[i] > 20 || d[i + 1] > 20 || d[i + 2] > 30) { nonblank = true; break; } } } catch (e) {} }
      var html = document.getElementById('sanimmech').innerHTML;
      return { canvas: !!cv, nonblank: nonblank, placeholder: /· Step \d/.test(html) && !cv, full: /Meccanismo 3D completo|Full 3D mechanism/.test(html) };
    }, id);
  }
  var cuaac = await provaReaz('click_cuaac');
  vero('CuAAC: canvas 3D reale e non vuoto (prima era un segnaposto nero)', cuaac.canvas && cuaac.nonblank);
  vero('CuAAC: nessun segnaposto «· Step N»', !cuaac.placeholder);
  var sn2b = await provaReaz('sn2');
  vero('SN2: scena 3D + pulsante «Meccanismo 3D completo» (mappata su meccanismi3d)', sn2b.canvas && sn2b.nonblank && sn2b.full);
  var fca = await provaReaz('fc_acylation');
  vero('Friedel-Crafts acilazione: scena 3D + pulsante completo (→ acilica)', fca.canvas && fca.full);
  var grig = await provaReaz('grignard');
  vero('Grignard (non mappata): scena 3D senza pulsante completo', grig.canvas && grig.nonblank && !grig.full);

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

  console.log('\n── (v296) Film 3D avanzato del meccanismo su sintesi e retrosintesi ──');
  const F3 = await pg.evaluate(() => {
    var M = (window.BSIMeccanismi3D && window.BSIMeccanismi3D.M) || [];
    var ids = {}; M.forEach(function (m) { ids[m.id] = 1; });
    var tot = 0, con = 0, dangling = 0;
    (typeof window.RXN !== 'undefined' ? window.RXN : []).forEach(function (r) {
      tot++; var id = window.bsiMecc3dPerReazione((r.t || r.n || '') + ' ' + (r.it || r.en || '') + ' ' + (r.d || ''), r.c);
      if (id) { con++; if (!ids[id]) dangling++; }
    });
    var ex = {
      sn2: window.bsiMecc3dPerReazione('Sostituzione SN2 inversione di Walden', 'sub'),
      aldol: window.bsiMecc3dPerReazione('Condensazione Aldolica enolato', 'cc'),
      grignard: window.bsiMecc3dPerReazione('Reazione di Grignard organomagnesio', 'cc'),
      da: window.bsiMecc3dPerReazione('Diels-Alder [4+2] cicloaddizione', 'cc'),
      sapon: window.bsiMecc3dPerReazione('Idrolisi estere saponificazione', 'sub'),
      suzuki: window.bsiMecc3dPerReazione('Accoppiamento di Suzuki-Miyaura', 'cc'),
      claisen: window.bsiMecc3dPerReazione('Riarrangiamento di Claisen [3,3] sigmatropico', 'cc'),
      cope: window.bsiMecc3dPerReazione('Riarrangiamento di Cope', 'cc'),
      claisenCond: window.bsiMecc3dPerReazione('Condensazione di Claisen enolato estere beta-chetoestere', 'cc'),
      s23: window.bsiMecc3dPerReazione('Riarrangiamento sigmatropico [2,3] di Wittig', 'cc'),
      wittig: window.bsiMecc3dPerReazione('Reazione di Wittig ilide fosforano + aldeide', 'cc'),
      hwe: window.bsiMecc3dPerReazione('Olefinazione di Horner-Wadsworth-Emmons (HWE)', 'cc'),
      epox: window.bsiMecc3dPerReazione('Epossidazione dell\'alchene con mCPBA (perossiacido)', 'ox'),
      epoxShi: window.bsiMecc3dPerReazione('Epossidazione di Jacobsen asimmetrica', 'ox'),
      epoxOpen: window.bsiMecc3dPerReazione('Apertura dell\'epossido con nucleofilo in ambiente acido', 'sub'),
      oso4: window.bsiMecc3dPerReazione('Diidrossilazione syn di Sharpless con AD-mix (OsO4)', 'ox'),
      /* v302 — ossidazione di alcol (eliminazione sin ciclica) */
      swern: window.bsiMecc3dPerReazione('Ossidazione di Swern (DMSO, cloruro di ossalile)', 'ox'),
      jones: window.bsiMecc3dPerReazione('Ossidazione di Jones (CrO3/H2SO4)', 'ox'),
      dmpox: window.bsiMecc3dPerReazione('Ossidazione con Dess-Martin periodinano (DMP)', 'ox'),
      tempo: window.bsiMecc3dPerReazione('TEMPO/NaOCl ossidazione di alcol', 'ox'),
      oppenauer: window.bsiMecc3dPerReazione('Oppenauer Ossidazione', 'ox'),
      ibx: window.bsiMecc3dPerReazione('Ossidazione con IBX', 'ox'),
      /* v302 — negativi: NON sono ossidazioni di alcol */
      sharplessEpox: window.bsiMecc3dPerReazione('Sharpless Epossidazione di alcol allilico', 'ox'),
      idrobor: window.bsiMecc3dPerReazione('Idroborazione-Ossidazione (9-BBN) anti-Markovnikov dell\'alchene a alcol', 'red'),
      /* v302 — gruppi protettori e alchilazioni (verso archetipi onesti) */
      boc: window.bsiMecc3dPerReazione('Protezione –NH2 con Boc (Boc2O)', 'pg'),
      cbz: window.bsiMecc3dPerReazione('Protezione –NH2 con Cbz carbammato', 'pg'),
      bn: window.bsiMecc3dPerReazione('Protezione –OH con Bn (benzile)', 'pg'),
      mom: window.bsiMecc3dPerReazione('Protezione con MOM metossimetil etere', 'pg'),
      trityl: window.bsiMecc3dPerReazione('Protezione Tritile (OH primario)', 'pg'),
      tbs: window.bsiMecc3dPerReazione('Protezione –OH con TBS silil etere', 'pg'),
      malonato: window.bsiMecc3dPerReazione('Alchilazione di Malonate con alogenuro alchilico', 'sub'),
      menshutkin: window.bsiMecc3dPerReazione('Menshutkin (Ammoni Quaternari)', 'sub'),
      appel: window.bsiMecc3dPerReazione('Reazione di Appel (PPh3/CBr4)', 'sub'),
      dppa: window.bsiMecc3dPerReazione('DPPA Coupling accoppiamento', 'pep'),
      blanc: window.bsiMecc3dPerReazione('Clorometilazione (Blanc)', 'aro'),
      mpv: window.bsiMecc3dPerReazione('Meerwein-Ponndorf-Verley (MPV)', 'red'),
      /* v303 — cross-coupling per transmetallazione (ciclo catalitico al palladio) */
      negishi: window.bsiMecc3dPerReazione('Accoppiamento di Negishi (Zn-organico)', 'cc'),
      stille: window.bsiMecc3dPerReazione('Accoppiamento di Stille (organostannano)', 'cc'),
      hiyama: window.bsiMecc3dPerReazione('Hiyama Coupling (organosilano)', 'cc'),
      kumada: window.bsiMecc3dPerReazione('Reazione di Kumada (Grignard, Ni/Pd)', 'cc'),
      /* v303 — negativi: stadio centrale diverso o altro metallo, NON il film di transmetallazione */
      heck: window.bsiMecc3dPerReazione('Accoppiamento di Heck (inserzione migratoria)', 'cc'),
      sonogashira: window.bsiMecc3dPerReazione('Accoppiamento Sonogashira (co-catalisi Cu, alchino)', 'cc'),
      buchwald: window.bsiMecc3dPerReazione('Buchwald-Hartwig Amminazione (C-N)', 'cc'),
      ullmann: window.bsiMecc3dPerReazione('Accoppiamento Ullmann (Cu)', 'cc'),
      nhk: window.bsiMecc3dPerReazione('Accoppiamento NHK (Cr/Ni, addizione a carbonile)', 'cc')
    };
    return {
      helperMap: typeof window.bsiMecc3dPerReazione, helperBtn: typeof window.bsiBottone3D,
      nFilm: M.length, tot: tot, con: con, dangling: dangling, ex: ex,
      btnHtml: String(window.bsiBottone3D('Condensazione Aldolica', 'cc', false) || '')
    };
  });
  vero('esistono la mappa reazione→film 3D e il generatore del bottone', F3.helperMap === 'function' && F3.helperBtn === 'function');
  att('ogni reazione mappata punta a un film 3D REALE del motore (0 dangling su ' + F3.con + ' mappate)', 0, F3.dangling);
  vero('copertura 3D sostanziale sulle sintesi (' + F3.con + '/' + F3.tot + ' ≥ 165)', F3.con >= 165);
  vero('mappe 3D esemplari corrette (SN2→sn2, Aldol→aldolica, Grignard→idruro, DA→dielsalder, sapon.→acilica)',
    F3.ex.sn2 === 'sn2' && F3.ex.aldol === 'aldolica' && F3.ex.grignard === 'idruro' && F3.ex.da === 'dielsalder' && F3.ex.sapon === 'acilica');
  vero('[3,3] onesto: Claisen e Cope → film claisen; la condensazione di Claisen resta aldolica; il [2,3] non è mappato al [3,3]',
    F3.ex.claisen === 'claisen' && F3.ex.cope === 'claisen' && F3.ex.claisenCond === 'aldolica' && F3.ex.s23 !== 'claisen');
  vero('Wittig onesto: olefinazione di Wittig e HWE → film wittig; il riarrangiamento [2,3] di Wittig NON è l\'olefinazione',
    F3.ex.wittig === 'wittig' && F3.ex.hwe === 'wittig' && F3.ex.s23 !== 'wittig');
  vero('epossidazione onesta: mCPBA e Jacobsen → film epossidazione; la diidrossilazione di Sharpless resta diidrossilazione; l\'apertura dell\'epossido NON è l\'epossidazione',
    F3.ex.epox === 'epossidazione' && F3.ex.epoxShi === 'epossidazione' && F3.ex.oso4 === 'diidrossilazione' && F3.ex.epoxOpen !== 'epossidazione');
  vero('ossidazione di alcol onesta: Swern/Jones/DMP/TEMPO/Oppenauer/IBX → film ossidazionealcol',
    F3.ex.swern === 'ossidazionealcol' && F3.ex.jones === 'ossidazionealcol' && F3.ex.dmpox === 'ossidazionealcol' && F3.ex.tempo === 'ossidazionealcol' && F3.ex.oppenauer === 'ossidazionealcol' && F3.ex.ibx === 'ossidazionealcol');
  vero('ossidazione di alcol onesta (negativi): la Sharpless EPOSSIDAZIONE resta epossidazione, l\'idroborazione-ossidazione (anti-Markovnikov) NON è né ossidazione di alcol né Markovnikov né idrogenazione',
    F3.ex.sharplessEpox === 'epossidazione' && F3.ex.idrobor !== 'ossidazionealcol' && F3.ex.idrobor !== 'markovnikov' && F3.ex.idrobor !== 'idrogenazione');
  vero('gruppi protettori onesti: Boc/Cbz → acilica (carbammato); Bn/MOM → sn2 (eterificazione); Tritile → sn1 (catione); il silil etere TBS (sostituzione al silicio) non ha un film dedicato ma, nella copertura 3D al 100% (v307), ricade sullo schema 3D GENERICO di formazione del legame, dichiarato come tale nell\'etichetta',
    F3.ex.boc === 'acilica' && F3.ex.cbz === 'acilica' && F3.ex.bn === 'sn2' && F3.ex.mom === 'sn2' && F3.ex.trityl === 'sn1' && F3.ex.tbs === 'genformazione');
  vero('alchilazioni e accoppiamenti onesti: Malonate/Menshutkin/Appel → sn2; DPPA (peptidico) → acilica; Blanc → nitrazione (SEAr); MPV → idruro (trasferimento di idruro)',
    F3.ex.malonato === 'sn2' && F3.ex.menshutkin === 'sn2' && F3.ex.appel === 'sn2' && F3.ex.dppa === 'acilica' && F3.ex.blanc === 'nitrazione' && F3.ex.mpv === 'idruro');
  vero('cross-coupling onesto: Suzuki/Negishi/Stille/Hiyama/Kumada → film crosscoupling (transmetallazione); Heck (inserzione migratoria), Sonogashira (Cu), Buchwald-Hartwig (C–N), Ullmann (Cu) e NHK (Cr/Ni) NON ci vanno',
    F3.ex.suzuki === 'crosscoupling' && F3.ex.negishi === 'crosscoupling' && F3.ex.stille === 'crosscoupling' && F3.ex.hiyama === 'crosscoupling' && F3.ex.kumada === 'crosscoupling' && F3.ex.heck !== 'crosscoupling' && F3.ex.sonogashira !== 'crosscoupling' && F3.ex.buchwald !== 'crosscoupling' && F3.ex.ullmann !== 'crosscoupling' && F3.ex.nhk !== 'crosscoupling');
  vero('il bottone 3D apre il film \'aldolica\' dentro la scheda', /bsiFilmQui\(this,'aldolica'\)/.test(F3.btnHtml));

  const B3 = await pg.evaluate(async () => {
    var nav = document.querySelector('.nav-btn[data-s="ssyn"]'); if (nav) nav.click();
    await new Promise(function (r) { setTimeout(r, 700); });
    var btns = document.querySelectorAll('.rxn-mech3d-btn'); var n = btns.length;
    var first = document.querySelector('#ssyn .rxn-mech3d-btn'); if (first) first.click();
    for (var k = 0; k < 40 && !document.querySelector('#ssyn .bsi-film-qui canvas'); k++) await new Promise(function (r) { setTimeout(r, 200); });
    var q = document.querySelectorAll('#ssyn .bsi-film-qui');
    return { buttons: n, aperto: q.length === 1 && !!q[0].querySelector('canvas') };
  });
  vero('le carte di SINTESI mostrano il pulsante 🎬 Film 3D dove esiste l\'archetipo (' + B3.buttons + ')', B3.buttons >= 20);
  vero('toccando 🎬 il film 3D si apre dentro la scheda, uno solo', B3.aperto);

  att('nessun errore JavaScript', 0, errs.length); errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
