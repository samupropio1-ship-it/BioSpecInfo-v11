#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_tocca — tocca un atomo o un legame; scene fluide durante il gesto (v375)
   BioSpecInfo · © Samuele Pio Provenzano

   Un dito vero (eventi touch del browser) su tre tipi di visore: quello 3D dell'app, una scena three.js e 3Dmol.
   La posizione di atomi e legami è riproiettata qui. Poi la fluidità: in moto meno pixel, da ferma tutti.

   USO   node tools/banchi/test_tocca.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core'), BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', FOTO = process.env.BSI_FOTO;
let ok = 0, ko = 0; function vero(n, c, d) { if (c) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + (d === undefined ? '' : '  → ' + JSON.stringify(d))); } }
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] }), errs = [];
  const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/shader error|INVALID_|ReferenceError|TypeError/i.test(m.text()) && !/zero size/.test(m.text()) /* 3Dmol tolto dalla pagina */) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_PROVA_SHADER = true; window.BSI_CINEMA_AUTO = 1; }); await p.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.BSIFisica && window.BSITocca && window.BSIMol3D && window.BSIMolVere && window.BSICinema && BSICinema.banco && window.$3Dmol && window.goSection);
  const scheda = () => p.evaluate(() => { const e = document.getElementById('bsi-tocca'); return e ? e.innerText : ''; }), pulisci = () => p.evaluate(() => { const v = document.getElementById('PR'); if (v) v.remove(); const d = document.createElement('div'); d.id = 'PR'; d.className = 'bsiFX'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#030812;overflow:auto'; document.body.appendChild(d); });

  console.log('── I dati ──');
  const N = await p.evaluate(() => { const T = BSITocca, a = 104.5 * Math.PI / 360, M = { el: ['O', 'H', 'H'], leg: [[0, 1, 1], [0, 2, 1]] }, X = [[0, 0, 0], [0.958 * Math.sin(a), 0.958 * Math.cos(a), 0], [-0.958 * Math.sin(a), 0.958 * Math.cos(a), 0]]; return { o: T.diAtomo(M, X, 0), l: T.diLegame(M, X, 0), sc: T.diLegame(M, X.map(v => v.map(c => c * 3)), 0), z: Object.values(T.ELEMENTI).map(e => e[2]), m: Object.values(T.ELEMENTI).map(e => e[3]), manca: Object.keys(BSIMolVere.COLORI).filter(e => !T.ELEMENTI[e]) }; });
  vero('ossigeno dell’acqua: Z 8, massa 15,999, due H, 105°', /Ossigeno \(O\)/.test(N.o.titolo) && /Z = 8 · massa 15,999 u · χ = 3,44/.test(N.o.righe[0]) && /2 × H/.test(N.o.righe[1]) && /10[45]°/.test(N.o.righe[2]), N.o);
  vero('legame O–H: 0,96 Å, polare, δ− sull’ossigeno', /O–H/.test(N.l.titolo) && /0,96 Å \(96 pm\)/.test(N.l.righe[1]) && /1,24 · polare.*O$/.test(N.l.righe[2]), N.l); vero('un modello fuori scala non dà una lunghezza falsa', /non in scala/.test(N.sc.righe[1]), N.sc); vero('numeri atomici e masse crescono insieme', N.z.every((z, i) => !i || z > N.z[i - 1]) && N.m.every((m, i) => !i || m > N.m[i - 1] || N.z[i] === 28)); vero('ogni elemento colorato ha i suoi dati', N.manca.join() === 'Me,E', N.manca);

  /* dove cadono atomi e legami sullo schermo, riproiettati qui */
  const dove = () => p.evaluate(() => { const G = BSITocca.molecole().filter(g => g.carta && g.carta.isConnected && g.occhio).pop(); if (!G) return null; const q = G.carta.getBoundingClientRect(), pr = v => { const w = new THREE.Vector3().fromArray(v).applyMatrix4(G.matrixWorld), z = w.clone().applyMatrix4(G.occhio.matrixWorldInverse).z; w.project(G.occhio); return [q.left + (w.x + 1) / 2 * q.width, q.top + (1 - w.y) / 2 * q.height, z]; }; return { el: G.dati.el, a: G.X.map(pr), l: G.dati.leg.map(l => pr(G.X[l[0]].map((c, k) => (c + G.X[l[1]][k]) / 2))), leg: G.dati.leg }; });
  const tocca = async f => { let d = null; for (let i = 0; i < 40 && !d; i++) { d = await dove(); if (!d) await p.waitForTimeout(200); } const q = f(d); await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(120); return scheda(); };

  console.log('── Il visore 3D dell’app ──'); await pulisci();
  await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 380; c.height = 400; c.style.cssText = 'width:380px;height:400px;display:block'; document.getElementById('PR').appendChild(c); BSIMol3D.render(c, { atoms: [{ el: 'C', x: 0, y: 0, z: 0 }, { el: 'O', x: 0, y: 1.21, z: 0 }, { el: 'H', x: 0.94, y: -0.59, z: 0 }, { el: 'H', x: -0.94, y: -0.59, z: 0 }], bonds: [{ a: 0, b: 1, t: 2 }, { a: 0, b: 2, t: 1 }, { a: 0, b: 3, t: 1 }] }); }); await p.waitForTimeout(2500);
  const s1 = await tocca(d => d.a[1]); vero('toccando l’ossigeno della formaldeide risponde «Ossigeno»', /^Ossigeno \(O\)/.test(s1) && /C \(doppio\)/.test(s1), s1); if (FOTO) await p.screenshot({ path: FOTO + '1.png' });
  const s2 = await tocca(d => d.l[0]); vero('toccando a metà strada risponde col legame C=O doppio, 1,21 Å', /C=O/.test(s2) && /doppio/.test(s2) && /1,21 Å/.test(s2), s2); if (FOTO) await p.screenshot({ path: FOTO + '2.png' });
  await p.touchscreen.tap(20, 780); await p.waitForTimeout(100); vero('un tocco altrove chiude la scheda', !(await scheda()));

  console.log('── Una scena three.js ──'); await pulisci();
  await p.evaluate(async () => { const T = await BSILab3D.caricaThree(), S = new BSILab3D.Scena(document.getElementById('PR'), 0.9); window.SS = S; const a = 104.5 * Math.PI / 360; window.GG = BSIMolVere.gruppo(T, { el: ['N', 'H', 'H', 'H', 'E'], x: [[0, 0, 0], [0.94, 0, -0.38], [-0.47, 0.81, -0.38], [-0.47, -0.81, -0.38], [0, 0, 1]], leg: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, {}); S.aggiungi(GG); S.inquadra(6, 0.4, 1.2); }); await p.waitForTimeout(800);
  const s3 = await tocca(d => d.a[0]); vero('azoto dell’ammoniaca: tre H e una coppia solitaria', /^Azoto \(N\)/.test(s3) && /3 × H/.test(s3) && /Coppie solitarie disegnate: 1/.test(s3), s3);
  const lu = await p.evaluate(async () => { const a = GG.luceAtomo(0)[3]; await new Promise(r => setTimeout(r, 1700)); return [a, GG.luceAtomo(0)[3]]; }); vero('l’atomo toccato si accende e poi torna com’era', lu[0] > 0.5 && lu[1] === 0, lu);
  const tr = await p.evaluate(async () => { BSITocca.chiudi(); const c = SS.ren.domElement, q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, e = (t, a) => c.dispatchEvent(new PointerEvent(t, { pointerId: 3, clientX: x + a, clientY: y, bubbles: true })); e('pointerdown', 0); e('pointermove', 30); e('pointerup', 60); return !!document.getElementById('bsi-tocca'); }); vero('trascinare per ruotare non apre schede', !tr);

  console.log('── Un visore 3Dmol ──'); await pulisci();
  const q3 = await p.evaluate(async () => { const d = document.createElement('div'); d.style.cssText = 'position:relative;width:380px;height:360px'; document.getElementById('PR').appendChild(d); const v = $3Dmol.createViewer(d, { backgroundColor: '#060d1a' }); v.addModel('2\n\nS 0 0 0\nC 1.6 0 0\n', 'xyz'); v.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.3 } }); v.zoomTo(); v.render(); window.VV = v; const a = v.getModel(0).selectedAtoms({}), k = v.modelToScreen(a[0]); return { c: a.every(x => x.clickable), x: k.x, y: k.y }; });
  vero('ogni atomo caricato è toccabile', q3.c, q3); await p.touchscreen.tap(q3.x, q3.y); await p.waitForTimeout(400); const s4 = await scheda(); vero('toccando lo zolfo risponde «Zolfo»', /^Zolfo \(S\)/.test(s4), s4);

  console.log('── La fluidità ──'); await pulisci();
  const Fl = await p.evaluate(async () => { const A = ms => new Promise(r => setTimeout(r, ms)), R = () => new Promise(r => requestAnimationFrame(r)); BSIFisica.schede('sfissolido').find(x => x.nome[0].includes('Giunzione p-n e')).costruisci(document.getElementById('PR')); let S = null; const f = e => { if (e._scena) S = e._scena; [...e.children].forEach(f); }; for (let i = 0; i < 100 && !(S && S._quadro); i++) { await A(100); f(document.getElementById('PR')); } const Q = S._quadro; S.ren.domElement.scrollIntoView(); await A(600); const o = { auto: Q.auto, tela: S.ren.domElement.width };
    for (let i = 0; i < 24; i++) { S.vista.th += 0.02; S.sporca = true; S.avvia(); await R(); } o.moto = Q.rt[0].width; o.px = Q.px; const inizio = performance.now(); while ((Q.inMoto || Q.pose < 2) && performance.now() - inizio < 20000) await A(100); o.ferma = Q.rt[0].width; o.pose = Q.pose;
    Q.px = 400000; Q.tetto = Infinity; Q.camp = []; Q.fermaFino = 0; for (let i = 0; i < 7; i++) Q.misura(50); o.giu = Q.px; Q.camp = []; for (let i = 0; i < 7; i++) Q.misura(16.7); o.presto = Q.px; for (let i = 0; i < 35; i++) Q.misura(16.7); o.su = Q.px; Q.prova = { m: 50, p: 400000 }; Q.px = 128000; Q.camp = []; for (let i = 0; i < 7; i++) Q.misura(50); o.altrove = Q.px; o.mem = +localStorage.getItem('bsi-cinema-px'); return o; });
  vero('in moto si disegnano meno pixel, da ferma si torna nitidi', Fl.auto && Fl.moto < Fl.ferma * 0.7 && Fl.pose >= 2, Fl); vero('50 ms a fotogramma: i pixel scendono in proporzione, subito', Math.abs(Fl.giu - 400000 * Math.max(0.4, 16 / 50)) < 400000 * 0.09, Fl.giu); vero('risale solo dopo un po’ di fotogrammi veloci', Fl.presto === Fl.giu && Fl.su > Fl.giu, Fl); vero('se i pixel non sono il freno, la qualità torna', Fl.altrove === 400000, Fl.altrove); vero('la misura resta per la prossima apertura', Fl.mem > 0, Fl.mem);
  const dp = await p.evaluate(() => [BSIRisoluzione.modo(), BSIRisoluzione.dpr(390, 300), devicePixelRatio]); vero('sul telefono non si disegna più di quanto lo schermo mostra', dp[1] <= dp[2], dp);
  vero('nessun errore, nemmeno negli shader', !errs.length, errs.slice(0, 3)); await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
