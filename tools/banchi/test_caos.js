/* ═══════════════════════════════════════════════════════════════════════════
   test_caos.js — 🦋 Teoria del caos e sistemi dinamici
   BioSpecInfo

   Prova le funzioni pure (F.calcolo.caos): l'esponente di Lyapunov della mappa
   logistica (negativo a r=2,8, = ln2 a r=4), i raddoppi di periodo
   (1→2→4), e la dipendenza sensibile dell'attrattore di Lorenz (due partenze
   a 10⁻³ che divergono fino alla scala dell'attrattore, pur restando
   confinate). Poi la pagina: la scena 3D disegna le due traiettorie, non
   sborda, nessun errore JavaScript.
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
  await pg.waitForFunction(() => !!(window.BSIFisica && window.BSIFisica.calcolo && window.BSIFisica.calcolo.caos), null, { timeout: 60000 });

  console.log('🦋 Teoria del caos e sistemi dinamici\n');

  console.log('── Le funzioni pure ──');
  const calc = await pg.evaluate(() => {
    const C = window.BSIFisica.calcolo.caos, ln2 = Math.log(2);
    // Lorenz: due partenze vicine, separazione MASSIMA sulla traiettoria, e confinamento
    const p = C.LORENZ_STD; let a = { x: 0.1, y: 0, z: 0 }, c = { x: 0.101, y: 0, z: 0 }, maxSep = 0, bounded = true;
    for (let i = 0; i < 12000; i++) {
      a = C.passoLorenz(a, 0.006, p); c = C.passoLorenz(c, 0.006, p);
      const s = Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z); if (s > maxSep) maxSep = s;
      if (Math.abs(a.x) > 60 || Math.abs(a.y) > 60 || Math.abs(a.z) > 80) bounded = false;
    }
    return {
      lyap28: +C.lyapunovLogistica(2.8, 5000).toFixed(3),
      lyap40: +C.lyapunovLogistica(4.0, 5000).toFixed(3), ln2: +ln2.toFixed(3),
      p1: C.periodoLogistica(2.8), p2: C.periodoLogistica(3.2), p4: C.periodoLogistica(3.5),
      maxSep: +maxSep.toFixed(1), bounded: bounded,
      orbita: C.orbitaLogistica(3.2, 0.37, 4, 500)
    };
  });
  vero('mappa logistica a r=2,8: esponente di Lyapunov negativo (moto stabile)', calc.lyap28 < 0);
  vero('mappa logistica a r=4: esponente di Lyapunov = ln 2 ≈ 0,693 (caos)', vicino(calc.lyap40, calc.ln2, 0.02) && vicino(calc.lyap40, 0.693, 0.02));
  vero('raddoppi di periodo: r=2,8 → 1, r=3,2 → 2, r=3,5 → 4 (cascata di Feigenbaum)', calc.p1 === 1 && calc.p2 === 2 && calc.p4 === 4);
  vero('a r=3,2 l\'orbita oscilla fra due valori (periodo 2)', Math.abs(calc.orbita[0] - calc.orbita[2]) < 1e-3 && Math.abs(calc.orbita[0] - calc.orbita[1]) > 1e-2);
  vero('Lorenz: due partenze a 10⁻³ divergono fino alla scala dell\'attrattore (max ' + calc.maxSep + ')', calc.maxSep > 10);
  vero('Lorenz: la traiettoria resta confinata nell\'attrattore (limitata)', calc.bounded);

  console.log('\n── La pagina: l\'attrattore di Lorenz 3D ──');
  await pg.evaluate(() => { window.BSISpectraLive.calcolo.apriSezione('sfiscaos'); });
  await pg.waitForTimeout(4500);
  const ui = await pg.evaluate(() => {
    const sec = document.getElementById('sfiscaos');
    const vis = sec && getComputedStyle(sec).display !== 'none';
    const cv = sec && sec.querySelector('canvas');
    let host = null; sec.querySelectorAll('*').forEach(e => { if (e._scena) host = host || e; });   /* v351: la scheda completa, con Lorenz e Rössler */
    const S = host && host._scena; let lines = 0; if (S && S.radice) S.radice.traverse(o => { if (o.isLine && !o.isLineSegments && o.geometry.attributes.position.count > 100) lines++; });
    return { vis, hasCanvas: !!cv, cvArea: cv ? cv.width * cv.height : 0, lines, schede: sec ? sec.querySelectorAll('.bsiFX-schede button').length : 0, sb: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  vero('la sezione si apre ed è visibile', ui.vis);
  vero('c\'è una tela 3D con area reale (' + ui.cvArea + ' px²)', ui.hasCanvas && ui.cvArea > 50000);
  vero('la scena disegna le due traiettorie di Lorenz (effetto farfalla)', ui.lines >= 2);
  vero('due schede (Lorenz 3D, biforcazioni e Lyapunov)', ui.schede === 2);
  vero('non sborda', ui.sb === 0);
  vero('nessun errore JavaScript', err.length === 0);
  if (err.length) console.log('    errori: ' + err.slice(0, 5).join(' | '));

  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' controlli passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})();
