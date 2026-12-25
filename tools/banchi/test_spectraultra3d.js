#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_spectraultra3d — la sezione «🧊 Spectra Ultra-3D» (bsi-spectra-ultra3d.js)

   PERCHE' QUESTO BANCO ESISTE

   La v304 porta nell'app il modulo Ultra-3D caricato dall'autore: un motore
   grafico 3D su tela con cinque modalità (orbitale, onda 3D, getti/flusso,
   superficie di energia potenziale, spettro 3D), cinque argomenti di
   spettroscopia (NMR/Karplus, IR/Hooke, MS/McLafferty, selettività, FID) e un
   quiz. È stato integrato NATIVAMENTE, togliendo i pezzi che litigavano con la
   voce v301 e col resto dell'app. Questo banco pretende che l'integrazione sia
   quella giusta, cioè:

   · il modulo esiste, espone cinque argomenti e il costruttore del motore;
   · la sezione «sultra3d» è registrata in BSIFisica e si apre dal menu reale;
   · la tela DISEGNA davvero (pixel non uniformi mentre l'animazione gira);
   · i cinque pulsanti di modalità cambiano engine.mode;
   · il selettore d'argomento aggiorna riassunto e modalità;
   · «Voce 3D» parla attraverso la voce dell'app (window.BSISpectraLive.parla)
     e NON apre un secondo motore vocale (speechSynthesis.speak non chiamato
     direttamente dal modulo);
   · il Quiz mostra domanda e opzioni, pronuncia la domanda e colora di verde
     la risposta giusta;
   · NON c'è nessun pulsante/pannello flottante fisso e NESSUNA cattura dei
     clic su tutto il documento: cliccare un altro pulsante dell'app non fa
     parlare il modulo;
   · nessun errore JavaScript.

   NON PROVATO: l'audio che si sente davvero e il tocco del dito su un telefono.

   USO   node tools/banchi/test_spectraultra3d.js    (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright-core'));
const BASE = (process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/').replace('127.0.0.1', 'localhost');
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); localStorage.setItem('bsi-ultra-classico', '1'); /* qui si prova il disegno di riserva; le scene vere le prova test_ultravero */ } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForTimeout(1500);

  console.log("\n── Il modulo c'è e il contratto è quello ──");
  const api = await pg.evaluate(() => ({
    exists: !!window.BSISpectraUltra3D,
    topics: window.BSISpectraUltra3D && window.BSISpectraUltra3D.topics ? window.BSISpectraUltra3D.topics.length : -1,
    engineFn: !!(window.BSISpectraUltra3D && typeof window.BSISpectraUltra3D.Engine === 'function'),
    liveFn: !!(window.BSISpectraLive && typeof window.BSISpectraLive.parla === 'function'),
    sezioneReg: !!(window.BSIFisica && window.BSIFisica.sezioni && window.BSIFisica.sezioni().indexOf('sultra3d') >= 0)
  }));
  vero('window.BSISpectraUltra3D esiste', api.exists);
  att('espone 3498 argomenti (catalogo verso 3498)', 3498, api.topics);
  vero('espone il costruttore del motore (Engine)', api.engineFn);
  vero("la voce dell'app BSISpectraLive.parla esiste", api.liveFn);
  vero('la sezione «sultra3d» è registrata in BSIFisica', api.sezioneReg);

  const flot = await pg.evaluate(() => ({ trig: !!document.getElementById('spectra-ultra3d-trigger'), pan: !!document.getElementById('spectra-ultra3d-panel') }));
  att('NESSUN pulsante flottante fisso', false, flot.trig);
  att('NESSUN pannello flottante fisso', false, flot.pan);

  /* spia sulla voce dell'app + contatore su speechSynthesis.speak */
  await pg.evaluate(() => {
    window.__parlaCalls = [];
    const L = window.BSISpectraLive;
    if (L && L.parla) { L.parla = function (t, done) { window.__parlaCalls.push(String(t)); if (typeof done === 'function') setTimeout(done, 5); }; }
    window.__ssSpeak = 0;
    if (window.speechSynthesis && window.speechSynthesis.speak) { window.speechSynthesis.speak = function () { window.__ssSpeak++; }; }
  });

  console.log('\n── Si apre dal menu e disegna ──');
  const navClick = await pg.evaluate(() => { const btn = document.querySelector('.nav-btn[data-s="sultra3d"]'); if (!btn) return false; btn.click(); return true; });
  vero('il pulsante di menu «Spectra Ultra-3D» esiste e si clicca', navClick);
  await pg.waitForTimeout(400);

  const vis = await pg.evaluate(() => {
    const s = document.getElementById('sultra3d');
    return { shown: !!s && s.offsetParent !== null, canvas: !!(s && s.querySelector('canvas.u3d-stage')), nModi: s ? s.querySelectorAll('.u3d-m').length : -1, hasEngine: !!(window.BSISpectraUltra3D && window.BSISpectraUltra3D._engine) };
  });
  vero('la sezione #sultra3d è visibile dopo il clic', vis.shown);
  vero('la tela (canvas.u3d-stage) è presente', vis.canvas);
  att('ci sono 52 pulsanti di modalità', 52, vis.nModi);
  vero("l'engine è stato creato", vis.hasEngine);

  await pg.waitForTimeout(700);
  const disegna = await pg.evaluate(() => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage');
    if (!c || !c.width) return false;
    const g = c.getContext('2d');
    const cw = Math.floor(c.width), ch = Math.floor(c.height);
    const d = g.getImageData(Math.floor(cw * 0.3), Math.floor(ch * 0.3), Math.max(1, Math.floor(cw * 0.4)), Math.max(1, Math.floor(ch * 0.4))).data;
    let min = 1e9, max = -1e9;
    for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; }
    return (max - min) > 30;
  });
  vero('la tela disegna davvero (pixel non uniformi)', disegna);

  console.log('\n── Modalità, argomenti, voce ──');
  const modo = await pg.evaluate(() => {
    const out = {};
    document.querySelector('#sultra3d .u3d-m[data-m="wave3d"]').click();
    out.wave = window.BSISpectraUltra3D._engine.mode;
    document.querySelector('#sultra3d .u3d-m[data-m="pes3d"]').click();
    out.pes = window.BSISpectraUltra3D._engine.mode;
    out.on = document.querySelector('#sultra3d .u3d-m[data-m="pes3d"]').classList.contains('on');
    return out;
  });
  att('clic «Onda 3D» → engine.mode = wave3d', 'wave3d', modo.wave);
  att('clic «PES 3D» → engine.mode = pes3d', 'pes3d', modo.pes);
  vero("il pulsante attivo riceve la classe «on»", modo.on);

  const worm = await pg.evaluate(() => {
    const out = {};
    const btn = document.querySelector('#sultra3d .u3d-m[data-m="wormhole3d"]');
    out.hasBtn = !!btn;
    if (btn) { btn.click(); out.mode = window.BSISpectraUltra3D._engine.mode; out.on = btn.classList.contains('on'); }
    const sl = document.querySelector('#sultra3d .u3d-curve');
    out.hasSlider = !!sl;
    if (sl) { sl.value = '1.9'; sl.dispatchEvent(new Event('input')); out.curv = window.BSISpectraUltra3D._engine.curvature; }
    const t5 = window.BSISpectraUltra3D.topics[5] || {};
    out.topicMode = t5.mode; out.topicId = t5.id;
    return out;
  });
  vero('esiste il pulsante «🌌 Spaziotempo»', worm.hasBtn);
  att('clic «Spaziotempo» → engine.mode = wormhole3d', 'wormhole3d', worm.mode);
  vero('il pulsante Spaziotempo riceve la classe «on»', worm.on);
  vero('esiste il cursore «Curvatura / Gola»', worm.hasSlider);
  att('il cursore aggiorna engine.curvature', '1.9', worm.curv);
  att("il 6º argomento è lo Spaziotempo/Wormhole", 'wormhole3d', worm.topicMode);
  att("…con id spacetime_wormhole_3d", 'spacetime_wormhole_3d', worm.topicId);

  // ── v334: buco nero, transizioni, cammini di Feynman, cavità — la fisica con i numeri ──
  const fi = await pg.evaluate(() => {
    const F = BSISpectraUltra3D.fisica, T = BSISpectraUltra3D.transizioni, o = {};
    o.lya = F.lambda(F.energia(2, 1)); o.ha = F.lambda(F.energia(3, 2)); o.e72 = F.energia(7, 2);
    o.regole = T.map(t => F.permessa(t[2], t[4]) ? 1 : 0).join('');
    o.norme = [[1, 0], [2, 1], [3, 2], [5, 3], [6, 1], [7, 1]].map(q => { let I = 0; const h = 0.02; for (let r = h / 2; r < 260; r += h) { const R = F.radiale(q[0], q[1], r); I += R * R * r * r * h; } return I; });
    o.r1s = (() => { let I = 0; const h = 0.01; for (let r = h / 2; r < 60; r += h) { const R = F.radiale(2, 1, r); I += R * R * r * r * r * h; } return I; })();
    /* parametro d'impatto critico: bisezione fra cattura e fuga */
    let a = 2, b = 3.5; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (F.raggio(m, 60, 40000).catturato) a = m; else b = m; } o.bc = (a + b) / 2;
    o.defl = -F.raggio(60, 4000, 60000).angolo;
    o.quanti = F.cammini(0.01, 2000).modulo; o.classico = F.cammini(200, 20000).modulo;
    const n = [1, 1, 1], f = (x, y, z) => F.modo(n, x, y, z), e = 1e-3, x = 0.2, y = 0.3, z = 0.4;
    o.lap = (f(x + e, y, z) + f(x - e, y, z) + f(x, y + e, z) + f(x, y - e, z) + f(x, y, z + e) + f(x, y, z - e) - 6 * f(x, y, z)) / (e * e) / f(x, y, z); o.f111 = F.frequenza(n);
    const eng = BSISpectraUltra3D._engine; o.disegna = ['blackhole3d', 'transizioni', 'pathintegral', 'resonance3d'].map(m => { document.querySelector('.u3d-m[data-m="' + m + '"]').click(); eng.time = 5; for (let i = 0; i < 3; i++) eng.passo(0.016); const d = eng.ctx.getImageData(0, 0, eng.canvas.width, eng.canvas.height).data; let mn = 255, mx = 0; for (let i = 0; i < d.length; i += 404) { mn = Math.min(mn, d[i]); mx = Math.max(mx, d[i]); } return eng.mode === m && mx - mn > 60; }).join();
    o.solo = [...document.querySelectorAll('.u3d-solo')].map(q => q.style.display).join('|');
    return o; });
  const circa = (d, atteso, avuto, tol) => vero(d + ' (atteso ' + atteso + ', avuto ' + (+avuto).toPrecision(6) + ')', Math.abs(avuto - atteso) <= tol);
  circa('Lyman α: 121,57 nm', 121.57, fi.lya, 0.01); circa('Hα nel vuoto: 656,47 nm', 656.47, fi.ha, 0.02); circa('7p → 2s: 3,12 eV (la proposta diceva 3,32)', 3.122, fi.e72, 0.002);
  att('regola di selezione: solo 3d → 1s è proibita', '11111110', fi.regole);
  fi.norme.forEach((v, i) => circa('funzione radiale ' + ['1s', '2p', '3d', '5f', '6p', '7p'][i] + ' normalizzata', 1, v, 1e-3));
  circa('⟨r⟩ di 2p = 5 a₀', 5, fi.r1s, 0.01);
  circa('raggio di cattura della luce: 3√3/2 r_s', 2.598, fi.bc, 0.006); circa('deflessione in campo debole ≈ 2 r_s/b (con la correzione del secondo ordine)', 2 / 60 + 15 * Math.PI / 16 / 3600, fi.defl, 6e-4);
  circa('regime quantistico: i fasori si sommano tutti', 1, fi.quanti, 1e-3); circa('regime classico: |Σ| ≈ ½√(π/κ)', 0.5 * Math.sqrt(Math.PI / 200), fi.classico, 0.004);
  circa('il modo (1,1,1) risolve l’equazione delle onde: ∇²p = −3π² p', -3 * Math.PI * Math.PI, fi.lap, 0.01); circa('f₁₁₁/f₁₀₀ = √3', Math.sqrt(3), fi.f111, 1e-9);
  att('le quattro modalità nuove disegnano', 'true,true,true,true', fi.disegna);
  att('cursore e selettore compaiono solo nella loro modalità', 'none|none', fi.solo);
  att('nessuna scheda mostra o legge «summary:» e «voice:»', 0, await pg.evaluate(() => BSISpectraUltra3D.topics.filter(t => /^(summary|voice)\s*:/i.test(t.summary) || /^(summary|voice)\s*:/i.test(t.voice)).length));

  // Tre nuove modalità, una per ciascuna materia: chimica (reticolo), fisica (onda EM), matematica (sella)
  const tre = await pg.evaluate(() => {
    const out = {};
    const click = function (m) { const b = document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]'); if (b) { b.click(); return window.BSISpectraUltra3D._engine.mode; } return 'NO-BTN'; };
    out.lattice = click('lattice');
    out.emwave = click('emwave');
    out.mathsurf = click('mathsurf');
    const tp = window.BSISpectraUltra3D.topics;
    out.ids = [tp[6] && tp[6].id, tp[7] && tp[7].id, tp[8] && tp[8].id].join(',');
    out.modes = [tp[6] && tp[6].mode, tp[7] && tp[7].mode, tp[8] && tp[8].mode].join(',');
    return out;
  });
  att('clic «💎 Reticolo» (CHIMICA) → engine.mode = lattice', 'lattice', tre.lattice);
  att('clic «📡 Onda EM» (FISICA) → engine.mode = emwave', 'emwave', tre.emwave);
  att('clic «📐 Sella 3D» (MATEMATICA) → engine.mode = mathsurf', 'mathsurf', tre.mathsurf);
  att('gli argomenti 7-8-9 sono chimica/fisica/matematica', 'chem_reticolo_fcc,phys_onda_em,math_sella_hessiana', tre.ids);
  att('…mappati sulle tre nuove modalità', 'lattice,emwave,mathsurf', tre.modes);

  // Ciascuna nuova modalità disegna davvero (pixel non uniformi)
  const disegnaTre = await pg.evaluate(async () => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage'), g = c.getContext('2d');
    const varianza = () => {
      const cw = Math.floor(c.width), ch = Math.floor(c.height);
      const d = g.getImageData(Math.floor(cw * 0.25), Math.floor(ch * 0.25), Math.floor(cw * 0.5), Math.floor(ch * 0.5)).data;
      let min = 1e9, max = -1e9; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; } return max - min;
    };
    const prova = (m) => new Promise(res => { document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]').click(); setTimeout(() => res(varianza() > 30), 900); });
    return { lattice: await prova('lattice'), emwave: await prova('emwave'), mathsurf: await prova('mathsurf') };
  });
  vero('la modalità Reticolo disegna (pixel non uniformi)', disegnaTre.lattice);
  vero('la modalità Onda EM disegna (pixel non uniformi)', disegnaTre.emwave);
  vero('la modalità Sella 3D disegna (pixel non uniformi)', disegnaTre.mathsurf);

  // Nove modalità avanzate aggiuntive (3 per materia): chimica (d_z², VSEPR, benzene),
  // fisica (Keplero, dipolo, interferenza), matematica (Lorenz, toro, Möbius)
  const nove = await pg.evaluate(() => {
    const out = {};
    const click = function (m) { const b = document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]'); if (b) { b.click(); return window.BSISpectraUltra3D._engine.mode; } return 'NO-BTN'; };
    const modi = ['dorbital', 'vsepr', 'benzene', 'kepler', 'dipole', 'interf', 'lorenz', 'torus', 'mobius'];
    out.setMode = modi.map(function (m) { return click(m) === m; }).every(Boolean);
    const tp = window.BSISpectraUltra3D.topics;
    out.ids = [tp[9], tp[10], tp[11], tp[12], tp[13], tp[14], tp[15], tp[16], tp[17]].map(function (t) { return t && t.id; }).join(',');
    out.modes = [tp[9], tp[10], tp[11], tp[12], tp[13], tp[14], tp[15], tp[16], tp[17]].map(function (t) { return t && t.mode; }).join(',');
    return out;
  });
  vero('i 9 nuovi pulsanti impostano la modalità giusta su engine.mode', nove.setMode);
  att('gli argomenti 10-18 hanno gli id attesi (chimica/fisica/matematica)',
    'chem_orbitali_d,chem_vsepr_metano,chem_aromaticita_benzene,phys_keplero_orbita,phys_dipolo_magnetico,phys_interferenza,math_lorenz_caos,math_toro_parametrico,math_mobius_topologia', nove.ids);
  att('…mappati sulle 9 nuove modalità',
    'dorbital,vsepr,benzene,kepler,dipole,interf,lorenz,torus,mobius', nove.modes);

  // Ognuna delle 9 nuove modalità disegna davvero (pixel non uniformi)
  const disegnaNove = await pg.evaluate(async () => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage'), g = c.getContext('2d');
    const varianza = () => {
      const cw = Math.floor(c.width), ch = Math.floor(c.height);
      const d = g.getImageData(Math.floor(cw * 0.2), Math.floor(ch * 0.2), Math.floor(cw * 0.6), Math.floor(ch * 0.6)).data;
      let min = 1e9, max = -1e9; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; } return max - min;
    };
    const prova = (m) => new Promise(res => { document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]').click(); setTimeout(() => res(varianza() > 30), 850); });
    const modi = ['dorbital', 'vsepr', 'benzene', 'kepler', 'dipole', 'interf', 'lorenz', 'torus', 'mobius'];
    const r = {};
    for (const m of modi) r[m] = await prova(m);
    return r;
  });
  vero('la modalità Orbitale d disegna (pixel non uniformi)', disegnaNove.dorbital);
  vero('la modalità VSEPR CH₄ disegna (pixel non uniformi)', disegnaNove.vsepr);
  vero('la modalità Benzene π disegna (pixel non uniformi)', disegnaNove.benzene);
  vero('la modalità Keplero disegna (pixel non uniformi)', disegnaNove.kepler);
  vero('la modalità Dipolo B disegna (pixel non uniformi)', disegnaNove.dipole);
  vero('la modalità Interferenza disegna (pixel non uniformi)', disegnaNove.interf);
  vero('la modalità Lorenz disegna (pixel non uniformi)', disegnaNove.lorenz);
  vero('la modalità Toro disegna (pixel non uniformi)', disegnaNove.torus);
  vero('la modalità Möbius disegna (pixel non uniformi)', disegnaNove.mobius);

  // Altre nove modalità avanzate (3 per materia): chimica (fullerene, DNA, diamante),
  // fisica (pendoli, campo E, gas cinetico), matematica (Fibonacci, nodo, elicoide)
  const extra = await pg.evaluate(() => {
    const out = {};
    const click = function (m) { const b = document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]'); if (b) { b.click(); return window.BSISpectraUltra3D._engine.mode; } return 'NO-BTN'; };
    const modi = ['fullerene', 'dna', 'diamond', 'pendulum', 'efield', 'gas', 'fibonacci', 'knot', 'helicoid'];
    out.setMode = modi.map(function (m) { return click(m) === m; }).every(Boolean);
    const tp = window.BSISpectraUltra3D.topics;
    out.ids = [tp[18], tp[19], tp[20], tp[21], tp[22], tp[23], tp[24], tp[25], tp[26]].map(function (t) { return t && t.id; }).join(',');
    out.modes = [tp[18], tp[19], tp[20], tp[21], tp[22], tp[23], tp[24], tp[25], tp[26]].map(function (t) { return t && t.mode; }).join(',');
    return out;
  });
  vero('i 9 nuovi pulsanti (fullerene…elicoide) impostano la modalità giusta', extra.setMode);
  att('gli argomenti 19-27 hanno gli id attesi (chimica/fisica/matematica)',
    'chem_fullerene_c60,chem_dna_elica,chem_diamante_reticolo,phys_pendoli_onda,phys_campo_elettrico,phys_gas_cinetico,math_fibonacci_aurea,math_nodo_trifoglio,math_elicoide_minima', extra.ids);
  att('…mappati sulle 9 nuove modalità',
    'fullerene,dna,diamond,pendulum,efield,gas,fibonacci,knot,helicoid', extra.modes);

  // Ognuna delle 9 nuove modalità disegna davvero (pixel non uniformi)
  const disegnaExtra = await pg.evaluate(async () => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage'), g = c.getContext('2d');
    const varianza = () => {
      const cw = Math.floor(c.width), ch = Math.floor(c.height);
      const d = g.getImageData(Math.floor(cw * 0.2), Math.floor(ch * 0.2), Math.floor(cw * 0.6), Math.floor(ch * 0.6)).data;
      let min = 1e9, max = -1e9; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; } return max - min;
    };
    const prova = (m) => new Promise(res => { document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]').click(); setTimeout(() => res(varianza() > 30), 850); });
    const modi = ['fullerene', 'dna', 'diamond', 'pendulum', 'efield', 'gas', 'fibonacci', 'knot', 'helicoid'];
    const r = {};
    for (const m of modi) r[m] = await prova(m);
    return r;
  });
  vero('la modalità Fullerene C₆₀ disegna (pixel non uniformi)', disegnaExtra.fullerene);
  vero('la modalità DNA disegna (pixel non uniformi)', disegnaExtra.dna);
  vero('la modalità Diamante disegna (pixel non uniformi)', disegnaExtra.diamond);
  vero('la modalità Pendoli disegna (pixel non uniformi)', disegnaExtra.pendulum);
  vero('la modalità Campo E disegna (pixel non uniformi)', disegnaExtra.efield);
  vero('la modalità Gas cinetico disegna (pixel non uniformi)', disegnaExtra.gas);
  vero('la modalità Fibonacci disegna (pixel non uniformi)', disegnaExtra.fibonacci);
  vero('la modalità Nodo 3D disegna (pixel non uniformi)', disegnaExtra.knot);
  vero('la modalità Elicoide disegna (pixel non uniformi)', disegnaExtra.helicoid);

  // ── v316: altre 9 modalità ── chimica (grafene, legame H, orbitale σ),
  // fisica (onde stazionarie, solenoide, atomo di Bohr), matematica (Sierpinski, platonici, membrana Bessel)
  const extra2 = await pg.evaluate(() => {
    const out = {};
    const click = function (m) { const b = document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]'); if (b) { b.click(); return window.BSISpectraUltra3D._engine.mode; } return 'NO-BTN'; };
    const modi = ['graphene', 'hbond', 'moorbital', 'standing', 'solenoid', 'bohr', 'sierpinski', 'platonic', 'drum'];
    out.setMode = modi.map(function (m) { return click(m) === m; }).every(Boolean);
    const tp = window.BSISpectraUltra3D.topics;
    out.ids = [tp[27], tp[28], tp[29], tp[30], tp[31], tp[32], tp[33], tp[34], tp[35]].map(function (t) { return t && t.id; }).join(',');
    out.modes = [tp[27], tp[28], tp[29], tp[30], tp[31], tp[32], tp[33], tp[34], tp[35]].map(function (t) { return t && t.mode; }).join(',');
    return out;
  });
  vero('i 9 nuovi pulsanti (grafene…membrana) impostano la modalità giusta', extra2.setMode);
  att('gli argomenti 28-36 hanno gli id attesi (chimica/fisica/matematica)',
    'chem_grafene_2d,chem_legame_idrogeno,chem_orbitale_molecolare,phys_onde_stazionarie,phys_solenoide_ampere,phys_atomo_bohr,math_sierpinski_frattale,math_solidi_platonici,math_membrana_bessel', extra2.ids);
  att('…mappati sulle 9 nuove modalità',
    'graphene,hbond,moorbital,standing,solenoid,bohr,sierpinski,platonic,drum', extra2.modes);

  // Ognuna delle 9 nuove modalità disegna davvero (pixel non uniformi)
  const disegnaExtra2 = await pg.evaluate(async () => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage'), g = c.getContext('2d');
    const varianza = () => {
      const cw = Math.floor(c.width), ch = Math.floor(c.height);
      const d = g.getImageData(Math.floor(cw * 0.2), Math.floor(ch * 0.2), Math.floor(cw * 0.6), Math.floor(ch * 0.6)).data;
      let min = 1e9, max = -1e9; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; } return max - min;
    };
    const prova = (m) => new Promise(res => { document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]').click(); setTimeout(() => res(varianza() > 30), 850); });
    const modi = ['graphene', 'hbond', 'moorbital', 'standing', 'solenoid', 'bohr', 'sierpinski', 'platonic', 'drum'];
    const r = {};
    for (const m of modi) r[m] = await prova(m);
    return r;
  });
  vero('la modalità Grafene disegna (pixel non uniformi)', disegnaExtra2.graphene);
  vero('la modalità Legame H disegna (pixel non uniformi)', disegnaExtra2.hbond);
  vero('la modalità Orbitale σ disegna (pixel non uniformi)', disegnaExtra2.moorbital);
  vero('la modalità Onde stazionarie disegna (pixel non uniformi)', disegnaExtra2.standing);
  vero('la modalità Solenoide disegna (pixel non uniformi)', disegnaExtra2.solenoid);
  vero('la modalità Atomo di Bohr disegna (pixel non uniformi)', disegnaExtra2.bohr);
  vero('la modalità Sierpinski disegna (pixel non uniformi)', disegnaExtra2.sierpinski);
  vero('la modalità Solidi platonici disegna (pixel non uniformi)', disegnaExtra2.platonic);
  vero('la modalità Membrana (Bessel) disegna (pixel non uniformi)', disegnaExtra2.drum);

  // ── Catalogo esteso (verso 1000): ogni argomento completo di TEORIA, VOCE e QUIZ, e mappato
  //    su una modalità esistente; il selettore raggruppa per materia (optgroup). ──
  console.log('\n── Catalogo esteso: struttura e teoria di TUTTI gli argomenti ──');
  const cat = await pg.evaluate(() => {
    const tp = window.BSISpectraUltra3D.topics;
    const modi = {}; document.querySelectorAll('#sultra3d .u3d-m').forEach(b => { modi[b.getAttribute('data-m')] = 1; });
    let okStruct = 0, badStruct = 0, badMode = 0, ansBad = 0, idset = {}, dupId = 0;
    const grp = { Chimica: 0, Fisica: 0, Matematica: 0, Altro: 0 };
    tp.forEach(t => {
      const good = t && t.id && t.category && t.title && t.mode &&
        typeof t.summary === 'string' && t.summary.length >= 20 &&
        typeof t.voice === 'string' && t.voice.length >= 20 &&
        t.quiz && typeof t.quiz.q === 'string' && t.quiz.q.length >= 5 &&
        Array.isArray(t.quiz.opts) && t.quiz.opts.length >= 2 &&
        Number.isInteger(t.quiz.ans) && t.quiz.ans >= 0 && t.quiz.ans < t.quiz.opts.length;
      if (good) okStruct++; else badStruct++;
      if (!modi[t.mode]) badMode++;
      if (idset[t.id]) dupId++; else idset[t.id] = 1;
      if (t.quiz && (t.quiz.ans < 0 || t.quiz.ans >= (t.quiz.opts ? t.quiz.opts.length : 0))) ansBad++;
      const c = t.category || '';
      if (/^Chimica/.test(c)) grp.Chimica++; else if (/^Fisica/.test(c)) grp.Fisica++; else if (/^Matematica/.test(c)) grp.Matematica++; else grp.Altro++;
    });
    // quiz con risposta NON sempre in prima posizione (quiz non banale) nel catalogo esteso
    let ansVar = {};
    tp.forEach(t => { if (t.quiz) ansVar[t.quiz.ans] = (ansVar[t.quiz.ans] || 0) + 1; });
    const sel = document.querySelector('#sultra3d .u3d-topic');
    return {
      n: tp.length, okStruct: okStruct, badStruct: badStruct, badMode: badMode, dupId: dupId, ansBad: ansBad,
      grp: grp, optgroups: sel.querySelectorAll('optgroup').length, opts: sel.querySelectorAll('option').length,
      ansPositions: Object.keys(ansVar).length
    };
  });
  att('tutti gli argomenti hanno struttura completa (id, teoria, voce, quiz)', cat.n, cat.okStruct);
  att('nessun argomento con struttura incompleta', 0, cat.badStruct);
  att('ogni argomento è mappato su una modalità esistente', 0, cat.badMode);
  att('nessun id di argomento duplicato', 0, cat.dupId);
  att('ogni quiz ha un indice di risposta valido', 0, cat.ansBad);
  { /* (v324) ortografia: parole che in italiano esistono solo accentate, e articoli senza apostrofo */
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'bsi-spectra-ultra3d.js'), 'utf8');
    const cat3d = src.slice(src.search(/var CAT_LOTTI\w*\s*=/));
    const testi = (cat3d.match(/"(?:[^"\\\n]|\\.)*"/g) || []).filter(x => / /.test(x));
    const SOLO = new Set('piu velocita varieta densita puo proprieta probabilita cavita cioe quantita capacita luminosita intensita gia identita selettivita poiche linearita conducibilita affinita viscosita eta cio dualita chiralita reciprocita poincare sottovarieta attivita molteplicita finche continuita reversibilita sensibilita estremita periodicita unicita parita anziche permeabilita porosita instabilita permittivita regolarita complessita cosicche liberta cooperativita polarita opacita relativita qualita integrabilita reattivita cardinalita conduttivita connettivita elicita singolarita trasversalita complementarita profondita possibilita universalita ortogonalita solubilita commutativita dispersita localita controllabilita elettricita flessibilita realta impossibilita tossicita variabilita compressibilita rigidita radioattivita superconduttivita modalita regioselettivita suscettivita indistinguibilita risolubilita ottimalita direzionalita discontinuita osservabilita acidita dimensionalita enantioselettivita neutralita difficolta banalita cristallinita superfluidita polarizzabilita entita disomogeneita positivita prossimita riflessivita irrazionalita primalita complementarieta separabilita volatilita simultaneita torquoselettivita labilita rapidita eterogeneita benche additivita planarita biocompatibilita classicita fedelta abitabilita elettronegativita impurita invisibilita capillarita vorticita omogeneita chemoselettivita versatilita proporzionalita rilevabilita irreversibilita criticita ambiguita convessita semplicita associativita modularita ammissibilita stazionarieta biodisponibilita otterra funzionalita sommita specificita umidita analiticita transitorieta negativita elasticita misurabilita utilita priorita razionalita comprimibilita causalita fugacita prochiralita quasineutralita arzela aromaticita ciclabilita infiammabilita volonta duttilita produttivita viscoelasticita sommabilita verita congetturo affinche vacuita insolubilita casualita diversita citotossicita biodegradabilita bonta immunita naturalita normalita derivabilita potra differenziabilita rugosita ubiquita subunita nefrotossicita percio basicita diffusivita insensibilita funzionera lavorabilita durabilita sostenibilita riproducibilita degradabilita contestualita fattibilita anarmonicita verra accadra suggeri condurra conformita miscibilita disponibilita validita uniformita pressoche integralita genericita perche cosi gravita mobilita pero purche giu compatibilita'.split(' '));
    const senza = testi.filter(x => (x.match(/[A-Za-zÀ-ÿ]+/g) || []).some(p => SOLO.has(p.toLowerCase())));
    vero('il controllo ortografico legge davvero i testi del catalogo (>15000)', testi.length > 15000);
    att('nessuna parola priva dell\'accento obbligatorio', 0, senza.length);
    att('nessun articolo elidibile senza apostrofo (dell, nell, all, dall, sull)', 0, testi.filter(x => /(^|[^\wÀ-ÿ])(dell|nell|all|dall|sull) [aeiouàèéìòù]/i.test(x)).length);
  }
  { /* (v326) i quiz: la risposta giusta non si deve indovinare dalla lunghezza, e le chiavi corrette restano corrette */
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'bsi-spectra-ultra3d.js'), 'utf8');
    const S = '"((?:[^"\\\\\\n]|\\\\.)*)"';
    const righe = [...src.matchAll(new RegExp('U\\(\\s*' + Array(10).fill(S).join('\\s*,\\s*') + '\\s*,\\s*(\\d)\\s*\\)', 'g'))];
    vero('il controllo dei quiz legge davvero le schede (>2900)', righe.length > 2900);
    const lunghe = righe.filter(m => m[8].length > m[9].length && m[8].length > m[10].length).length;
    vero('la risposta giusta è la più lunga in meno del 45% dei quiz (' + Math.round(100 * lunghe / righe.length) + '%)', lunghe / righe.length < 0.45);
    const chiave = id => (righe.find(m => m[1] === id) || [])[8];
    att('chiave: la miosina usa l\'ATP', "Dall'idrolisi dell'ATP", chiave('fsB7_074_l7'));
    att('chiave: Kovats si basa sugli n-alcani', 'Sugli n-alcani di riferimento', chiave('chB7_005_l7'));
  }
  vero('ci sono argomenti di Chimica (≥1100)', cat.grp.Chimica >= 1100);
  vero('ci sono argomenti di Fisica (≥1100)', cat.grp.Fisica >= 1100);
  vero('ci sono argomenti di Matematica (≥1100)', cat.grp.Matematica >= 1100);
  vero('il selettore raggruppa per materia (≥3 optgroup)', cat.optgroups >= 3);
  att('il selettore mostra tutte le opzioni', cat.n, cat.opts);
  vero('le risposte del quiz non sono sempre in prima posizione (≥2 posizioni usate)', cat.ansPositions >= 2);

  // Le 12 nuove animazioni del lotto disegnano davvero (pixel non uniformi)
  const disegnaL1 = await pg.evaluate(async () => {
    const c = document.querySelector('#sultra3d canvas.u3d-stage'), g = c.getContext('2d');
    const varianza = () => {
      const cw = Math.floor(c.width), ch = Math.floor(c.height);
      const d = g.getImageData(Math.floor(cw * 0.2), Math.floor(ch * 0.2), Math.floor(cw * 0.6), Math.floor(ch * 0.6)).data;
      let min = 1e9, max = -1e9; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; } return max - min;
    };
    const prova = (m) => new Promise(res => { document.querySelector('#sultra3d .u3d-m[data-m="' + m + '"]').click(); setTimeout(() => res(varianza() > 30), 820); });
    const modi = ['packing', 'micelle', 'helixprot', 'projectile', 'doppler', 'galaxy', 'phase', 'rose', 'catenoid', 'klein', 'tesseract', 'logistic'];
    const r = {}; for (const m of modi) r[m] = await prova(m); return r;
  });
  vero('la modalità Impacchettamento disegna (pixel non uniformi)', disegnaL1.packing);
  vero('la modalità Micella disegna (pixel non uniformi)', disegnaL1.micelle);
  vero('la modalità α-elica disegna (pixel non uniformi)', disegnaL1.helixprot);
  vero('la modalità Proiettile disegna (pixel non uniformi)', disegnaL1.projectile);
  vero('la modalità Doppler disegna (pixel non uniformi)', disegnaL1.doppler);
  vero('la modalità Galassia disegna (pixel non uniformi)', disegnaL1.galaxy);
  vero('la modalità Spazio delle fasi disegna (pixel non uniformi)', disegnaL1.phase);
  vero('la modalità Rosa polare disegna (pixel non uniformi)', disegnaL1.rose);
  vero('la modalità Catenoide disegna (pixel non uniformi)', disegnaL1.catenoid);
  vero('la modalità Klein disegna (pixel non uniformi)', disegnaL1.klein);
  vero('la modalità Tesseratto 4D disegna (pixel non uniformi)', disegnaL1.tesseract);
  vero('la modalità Biforcazione disegna (pixel non uniformi)', disegnaL1.logistic);

  const arg = await pg.evaluate(() => {
    const sel = document.querySelector('#sultra3d .u3d-topic');
    const nOpts = sel.options.length;
    sel.value = '2'; sel.dispatchEvent(new Event('change'));
    return { nOpts: nOpts, summary: document.querySelector('#sultra3d .u3d-summary').textContent, mode: window.BSISpectraUltra3D._engine.mode };
  });
  att("il selettore ha 3498 argomenti", 3498, arg.nOpts);
  vero("cambiando argomento il riassunto si aggiorna (McLafferty)", /McLafferty|tropilio/i.test(arg.summary));
  att("l'argomento MS imposta la modalità cosmic", 'cosmic', arg.mode);

  const voce = await pg.evaluate(() => {
    window.__parlaCalls.length = 0; window.__ssSpeak = 0;
    document.querySelector('#sultra3d .u3d-speak').click();
    return { calls: window.__parlaCalls.slice(), ss: window.__ssSpeak };
  });
  vero('«Voce 3D» chiama BSISpectraLive.parla una volta', voce.calls.length === 1);
  vero("…col testo parlato dell'argomento corrente", voce.calls.length === 1 && /precessione|F I D|radiofrequenza|massa su carica|McLafferty|coniugazione|hertz/i.test(voce.calls[0]));
  att('il modulo NON chiama direttamente speechSynthesis.speak', 0, voce.ss);

  console.log('\n── Quiz e niente dirottamento globale ──');
  const quiz = await pg.evaluate(() => {
    window.__parlaCalls.length = 0;
    document.querySelector('#sultra3d .u3d-quiz').click();
    const box = document.querySelector('#sultra3d .u3d-quizbox');
    const q = box.querySelector('.u3d-q');
    const opts = box.querySelectorAll('.u3d-opt');
    const spokeQ = window.__parlaCalls.length >= 1;
    const topic = window.BSISpectraUltra3D.topics[2];
    const corr = box.querySelector('.u3d-opt[data-i="' + topic.quiz.ans + '"]');
    let giusta = false;
    if (corr) { corr.click(); giusta = corr.classList.contains('giusta'); }
    return { hasQ: !!q, nOpts: opts.length, spokeQ: spokeQ, giusta: giusta };
  });
  vero('il Quiz mostra la domanda', quiz.hasQ);
  vero('il Quiz mostra le opzioni (≥2)', quiz.nOpts >= 2);
  vero('aprendo il Quiz la domanda viene pronunciata (parla)', quiz.spokeQ);
  vero('la risposta corretta riceve la classe «giusta» (verde)', quiz.giusta);

  const noHijack = await pg.evaluate(() => {
    window.__parlaCalls.length = 0;
    const altro = document.querySelector('.nav-btn[data-s="slab3d"]');
    if (altro) altro.click();
    return window.__parlaCalls.length;
  });
  att("cliccando un altro pulsante dell'app il modulo NON parla (niente cattura globale)", 0, noHijack);

  att('nessun errore JavaScript', 0, errs.length);
  if (errs.length) console.log('    errori:', errs.join(' | '));

  await b.close();
  console.log('\n' + ok + ' controlli passati' + (ko ? ', ' + ko + ' falliti' : ''));
  process.exit(ko === 0 ? 0 : 1);
})().catch(e => { console.error('BANCO ERRORE:', e && e.stack || e); process.exit(2); });
