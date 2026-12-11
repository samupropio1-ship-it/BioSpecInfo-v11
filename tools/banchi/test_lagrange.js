/* ═══════════════════════════════════════════════════════════════════════════
   test_lagrange.js — ⚙️ Meccanica Lagrangiana e Hamiltoniana
   BioSpecInfo

   Prova le funzioni pure (F.calcolo.lagrange): il periodo esatto del pendolo
   con l'integrale ellittico, il residuo di Eulero–Lagrange che si annulla sul
   moto vero, e soprattutto che il doppio pendolo integrato con Runge–Kutta 4
   CONSERVA l'energia (deriva < 0,1 % su migliaia di passi). Poi la pagina:
   la scena 3D disegna il doppio pendolo (aste + corpi), non sborda, nessun
   errore JavaScript.
   ═══════════════════════════════════════════════════════════════════════════ */
const { chromium } = require('playwright-core');

const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

let ok = 0, ko = 0;
function vero(d, c) { if (c) { ok++; console.log('  ✓ ' + d + '  → true'); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: true\n      avuto:  false'); } }
function vicino(a, b, tol) { return Math.abs(a - b) <= tol; }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const cx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const pg = await cx.newPage(), err = [];
  pg.on('pageerror', e => err.push(e.message.slice(0, 200)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|wasm/.test(m.text())) err.push('console: ' + m.text().slice(0, 160)); });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIFisica && window.BSIFisica.calcolo && window.BSIFisica.calcolo.lagrange), null, { timeout: 60000 });

  console.log('⚙️ Meccanica Lagrangiana e Hamiltoniana\n');

  console.log('── Le funzioni pure ──');
  const calc = await pg.evaluate(() => {
    const L = window.BSIFisica.calcolo.lagrange;
    const small = L.periodoPendolo(0.02, 1), p90 = L.periodoPendolo(Math.PI / 2, 1);
    const th = 0.7, thddot = -(L.G) * Math.sin(th);
    const res = L.residuoEuleroLagrange(th, thddot, 1, 1);
    // energia conservata con RK4 su due partenze diverse
    function deriva(t1, t2, n) {
      const p = { m1: 1, m2: 1, l1: 1, l2: 1 }; let s = { t1: t1, t2: t2, w1: 0, w2: 0 }; const E0 = L.energiaDoppio(s, p);
      for (let i = 0; i < n; i++) s = L.passoRK4(s, 0.004, p);
      return { d: Math.abs((L.energiaDoppio(s, p) - E0) / (Math.abs(E0) + 1e-9)) * 100, E0: E0 };
    }
    const d1 = deriva(2.0, 2.5, 3000), d2 = deriva(1.0, -0.5, 3000);
    // caos: due partenze vicinissime divergono
    const p = { m1: 1, m2: 1, l1: 1, l2: 1 };
    let a = { t1: 2.0, t2: 2.5, w1: 0, w2: 0 }, c = { t1: 2.0001, t2: 2.5, w1: 0, w2: 0 };
    for (let i = 0; i < 2500; i++) { a = L.passoRK4(a, 0.004, p); c = L.passoRK4(c, 0.004, p); }
    const sep = Math.abs(a.t2 - c.t2);
    const Lag = L.lagrangianaPendolo(0, 2, 1, 1), Ham = L.hamiltonianaPendolo(0, 2, 1, 1);
    return {
      smallT: +small.periodo.toFixed(3), T0: +small.piccoloAngolo.toFixed(3),
      ratio90: +(p90.periodo / p90.piccoloAngolo).toFixed(3), res: Math.abs(res),
      drift1: +d1.d.toFixed(3), drift2: +d2.d.toFixed(3), sep: sep,
      LagT: Lag, Ham: Ham
    };
  });
  vero('periodo del pendolo a piccola oscillazione = 2π√(L/g) ≈ 2,006 s', vicino(calc.smallT, calc.T0, 0.001) && vicino(calc.smallT, 2.006, 0.01));
  vero('a 90° il periodo è ≈ 18 % più lungo (integrale ellittico K)', vicino(calc.ratio90, 1.18, 0.02));
  vero('il residuo di Eulero–Lagrange si annulla sul moto vero', calc.res < 1e-9);
  vero('il doppio pendolo (RK4) conserva l\'energia: deriva < 0,1 % su 3000 passi (due partenze)', calc.drift1 < 0.1 && calc.drift2 < 0.1);
  vero('moto caotico: due partenze a 10⁻⁴ rad divergono visibilmente (Δθ₂ = ' + calc.sep.toFixed(2) + ')', calc.sep > 0.5);
  vero('a θ=0 la lagrangiana è T (½mL²θ̇² = 2 J) e l\'hamiltoniana pure il minimo del potenziale', vicino(calc.LagT, 2, 1e-9) && vicino(calc.Ham, 2, 1e-9));

  console.log('\n── La pagina: il doppio pendolo 3D ──');
  await pg.evaluate(() => { window.BSISpectraLive.calcolo.apriSezione('sfislagrange'); });
  await pg.waitForTimeout(4500);
  const ui = await pg.evaluate(() => {
    const sec = document.getElementById('sfislagrange');
    const vis = sec && getComputedStyle(sec).display !== 'none';
    const cv = sec && sec.querySelector('canvas');
    let host = null; sec.querySelectorAll('*').forEach(e => { if (e._statoLagrange) host = e; });
    const st = host && host._statoLagrange;
    let meshes = 0, lines = 0; if (st && st.S && st.S.radice) st.S.radice.traverse(o => { if (o.isMesh) meshes++; if (o.isLine) lines++; });
    const schede = sec ? sec.querySelectorAll('.bsiFX-schede button').length : 0;
    return { vis, hasCanvas: !!cv, cvArea: cv ? cv.width * cv.height : 0, meshes, lines, schede, sb: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  vero('la sezione si apre ed è visibile', ui.vis);
  vero('c\'è una tela 3D con area reale (' + ui.cvArea + ' px²)', ui.hasCanvas && ui.cvArea > 50000);
  vero('la scena disegna il doppio pendolo: 4 corpi (2 aste + 2 masse) e la traccia', ui.meshes >= 4 && ui.lines >= 1);
  vero('due schede (doppio pendolo 3D, principio di minima azione)', ui.schede === 2);
  vero('non sborda', ui.sb === 0);
  vero('nessun errore JavaScript', err.length === 0);
  if (err.length) console.log('    errori: ' + err.slice(0, 5).join(' | '));

  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' controlli passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})();
