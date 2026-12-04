#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_chi_esame_scan — 🧪 Esame di Chimica · scanner della traccia (v290)

   PERCHE' QUESTO BANCO ESISTE
   Dopo lo scanner di Analisi (v288) e di Fisica (v289), l'autore ha chiesto
   lo stesso per Chimica: «scannerizza la traccia, la svolge e ne fa i
   grafici». Il valore sta in cose che devono essere GIUSTE prima che belle:
   il RICONOSCIMENTO dell'area del problema, lo SVOLGIMENTO (riusando il
   motore esatto esameChimica, verificato a parte su tracce reali, con
   reazioni bilanciate da sole e masse molari IUPAC) e i GRAFICI, controllati
   contro la chimica da manuale senza bisogno del browser:
   · il segmentatore divide una traccia in più problemi (anche con reazioni);
   · il pre-classificatore assegna l'area giusta sui fraseggi tipici, senza
     che «titolazione» finisca in «acidi e basi» o «ppm» rubi lo spettro NMR;
   · i generatori di curve danno i numeri attesi (cinetica del primo ordine a
     60 s, curva di titolazione con pH = pKa a metà equivalenza e pH acido
     all'inizio, retta di Beer nel punto misurato, iperbole di Michaelis a
     metà di V_max per [S]=K_M, livelli di Bohr dell'idrogeno).
   Poi, sul telefono: lo strumento di Spectra c'è (65 in tutto), «Esame di
   Chimica» ha la scheda «Scansiona la traccia», la si apre con i quattro
   metodi, analizza la traccia, risolve passo per passo, disegna il grafico
   2D, non sborda, nessun errore JavaScript.

   USO   node tools/banchi/test_chi_esame_scan.js   (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { chromium } = require('playwright-core');
const RADICE = path.join(__dirname, '..', '..');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function vicino(d, a, v, tol) { if (typeof v === 'number' && Math.abs(a - v) <= tol) { ok++; console.log('  ✓ ' + d + '  → ' + (+v.toFixed(5))); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + ' ± ' + tol + '\n      avuto:  ' + v); } }

(async () => {
  /* ── Nucleo (segmentatore, pre-classificatore, curve), senza browser (vm) ── */
  const ctx = { Math, Object, Array, String, Number, RegExp, isFinite, isNaN, parseInt, parseFloat, JSON, Date, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {} };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.BSI_AI_TOOLS = [];
  ctx.BSIFisica = { t: (it) => it, tt: (a) => Array.isArray(a) ? a[0] : a, sezione() {}, apri() {}, el: () => ({}), calcolo: {} };
  ctx.document = { getElementById: () => null, createElement: () => ({ appendChild() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, style: {} }), head: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [] };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-chi-esame-scan.js'), 'utf8'), ctx);
  const S = ctx.BSIChiEsameScan;
  vero('il modulo esporta il nucleo', S && typeof S.segmenta === 'function' && typeof S.categoriaChi === 'function' && typeof S.curva === 'function');

  console.log('\n── Pre-classificatore (fraseggi tipici d\'esame) ──');
  const cas = [
    ['Calcolare la massa molare di Ca3(PO4)2 e le moli in 10 g.', 'moli'],
    ['Al + Cl2 -> AlCl3: trovare il reagente limitante e la resa teorica.', 'stech'],
    ['Calcolare la molarità e la molalità di una soluzione 0,1 M di NaCl.', 'sol'],
    ['Due moli di gas perfetto occupano 2,5 L a 300 K: calcolare la pressione.', 'gas'],
    ['Per la reazione CH4 + O2 -> CO2 + H2O calcolare ΔH° con la legge di Hess.', 'termo'],
    ['Una reazione del primo ordine ha k = 0,0231 s^-1: calcolare il tempo di dimezzamento.', 'cin'],
    ['Per l\'equilibrio N2 + 3H2 ⇌ 2NH3 con Kc = 0,5 trovare le concentrazioni (tabella ICE).', 'eq'],
    ['Calcolare il pH di una soluzione 0,1 M di acido acetico con Ka = 1,8e-5.', 'ab'],
    ['Una pila ha E° catodo 0,34 V e anodo −0,76 V con n=2: calcolare la f.e.m. e il ΔG.', 'elettro'],
    ['Nell\'atomo di Bohr calcolare la lunghezza d\'onda della transizione da n=3 a n=2.', 'atomo'],
    ['Titolazione di 25 mL di acido debole 0,1 M (Ka=1,8e-5) con NaOH 0,1 M dopo 12,5 mL: pH?', 'anal'],
    ['Assorbanza 0,45 con ε=15400 e cammino 1 cm (Lambert-Beer): concentrazione dell\'analita?', 'anal'],
    ['Calcolare K_M e V_max di un enzima dai dati con il metodo di Lineweaver-Burk.', 'bio'],
    ['Nello spettro NMR un segnale a 2,3 ppm: calcolare la costante di accoppiamento in hertz.', 'spet'],
    ['La tensione di vapore segue Clausius-Clapeyron: p1=101 kPa a 373 K, ΔHvap=40,7 kJ/mol.', 'cf'],
    ['Calcolare i gradi di insaturazione del composto C8H9NO2.', 'org'],
    ['Calcolare la forza ionica e i coefficienti di attività con Debye-Hückel.', 'stat']
  ];
  cas.forEach(c => att('«' + c[0].slice(0, 38) + '…» → ' + c[1], c[1], S.categoriaChi(c[0]).id));
  const altro = cas.map(c => S.categoriaChi(c[0]).id).filter(x => x === 'altro').length;
  att('nessun fraseggio finisce in «altro»', 0, altro);

  console.log('\n── Segmentatore ──');
  const traccia = 'Calcolare il pH di una soluzione 0,1 M di acido acetico con Ka = 1,8e-5.\nAl + Cl2 -> AlCl3: Al 10 g e Cl2 30 g. Reagente limitante?\nUna reazione del primo ordine ha k = 0,0231 s^-1 e [A]0 = 0,5 M. [A] dopo 60 s?';
  const probs = S.segmenta(traccia);
  att('divide una traccia in 3 problemi', 3, probs.length);
  att('numera i problemi 1,2,3', '1,2,3', probs.map(p => p.num).join(','));
  att('apre un problema anche su una reazione scritta', 2, S.segmenta('Calcolare la massa molare di NaCl.\nFe + O2 -> Fe2O3 bilanciare e trovare il limitante.').length);
  att('salta le intestazioni d\'esame', 2, S.segmenta('Corso di Laurea in Chimica — A.A. 2024/25\nCalcolare il pH.\nCalcolare la resa.').length);

  console.log('\n── Generatori di curve (contro la chimica da manuale) ──');
  const cin = S.curva('cinetica', { ord: 1, k: 0.0231, A0: 0.5, t: 60 });
  vicino('cinetica 1° ordine: [A](0) = [A]₀ = 0,5', 0.5, cin.serie[0].y[0], 1e-9);
  vicino('cinetica 1° ordine: [A](60) ≈ 0,125 M', 0.125, cin.punti[0].y, 1e-3);
  const tit = S.curva('titolazione', { Ca: 0.1, Va: 25, Ka: 1.8e-5, Cb: 0.1 });
  vicino('titolazione: equivalenza a 25 mL', 25, tit.punti[0].x, 1e-6);
  vicino('titolazione: pH all\'inizio ≈ 2,87 (acido debole)', 2.875, tit.serie[0].y[0], 2e-2);
  vicino('titolazione: pH a metà equivalenza (12,5 mL) = pKa ≈ 4,74', 4.745, tit.serie[0].y[Math.round(12.5 / (tit.xmax) * 120)], 5e-2);
  vero('titolazione: resta nel riquadro 0–14', tit.ymin === 0 && tit.ymax === 14);
  const beer = S.curva('beer', { A: 0.45, eps: 15400, l: 1 });
  vicino('Beer: punto misurato a c = A/(εl)', 0.45 / 15400, beer.punti[0].x, 1e-9);
  vicino('Beer: la retta passa per il punto (y = A)', 0.45, beer.punti[0].y, 1e-9);
  const mm = S.curva('michaelis', { Vmax: 50, Km: 20, S: 20 });
  vicino('Michaelis: v([S]=K_M) = V_max/2 = 25', 25, mm.punti[0].y, 1e-6);
  const arr = S.curva('arrhenius', { k1: 2.5e-3, T1: 298, k2: 1.8e-2, T2: 323 });
  vicino('Arrhenius: primo punto ln k₁', Math.log(2.5e-3), arr.punti[0].y, 1e-9);
  vicino('Arrhenius: primo punto 1/T₁', 1 / 298, arr.punti[0].x, 1e-9);
  const boh = S.curva('bohr', { Z: 1, ni: 3, nf: 2 });
  vicino('Bohr: livello n=1 a −13,6 eV', -13.606, boh.linee[0].y, 1e-2);
  vero('Bohr: la transizione va da E(n=3) a E(n=2)', Math.abs(boh.serie[0].y[0] - (-13.606 / 9)) < 1e-2 && Math.abs(boh.serie[0].y[1] - (-13.606 / 4)) < 1e-2);
  vero('haGrafico: cinetica, titolazione, beer, michaelis sì', S.haGrafico('cinetica') && S.haGrafico('titolazione') && S.haGrafico('beer') && S.haGrafico('michaelis'));
  vero('haGrafico: un tipo senza curva (massamolare) no', !S.haGrafico('massamolare'));

  console.log('\n── normalizza ──');
  att('normalizza: meno unicode → -', 'a - b', S.normalizza('a − b'));
  att('normalizza: punto medio → *', 'a * b', S.normalizza('a · b'));
  att('normalizza: freccia lunga → ->', 'A -> B', S.normalizza('A ⟶ B'));

  /* ── La pagina, su telefono ── */
  console.log('\n── La pagina, telefono ──');
  const br = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl'] });
  const cxb = await br.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cxb.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIChiEsameScan && window.BSIFisica && window.BSI_AI_TOOLS && window.BSIAssistente && window.BSIFisica.calcolo.esameChimica), null, { timeout: 60000 });
  vero('il pulsante «Esame di Chimica» è nella barra', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="schiesame"]')));
  vero('Spectra ha lo strumento esame_chimica_scan', await pg.evaluate(() => (window.BSI_AI_TOOLS || []).some(t => t.name === 'esame_chimica_scan')));
  att('Spectra ha 65 strumenti in tutto', 65, await pg.evaluate(() => (window.BSI_AI_TOOLS || []).length));

  const R = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms)), o = {};
    if (window.goSection) window.goSection('schiesame'); else window.BSIFisica.apri('schiesame');
    await P(500);
    const sec = document.getElementById('schiesame');
    o.aperta = !!(sec && sec.classList.contains('on'));
    let clic = false;
    sec.querySelectorAll('.bsiFX-schede button').forEach(b => { if (/scansiona|scan/i.test(b.textContent || '')) { b.click(); clic = true; } });
    o.schedaScanner = clic; await P(400);
    o.area = !!document.getElementById('chiScanIn');
    o.go = !!document.getElementById('chiScanGo');
    o.tabs = sec.querySelectorAll('.csS-tab').length;
    document.getElementById('chiScanGo').click(); await P(600);
    o.carte = sec.querySelectorAll('.csS-prob').length;
    const prima = sec.querySelector('.csS-prob');
    o.badge1 = prima ? prima.querySelector('.csS-badge').textContent : '';
    o.passi1 = prima ? prima.querySelectorAll('.csS-passo').length : 0;
    o.ris1 = !!(prima && prima.querySelector('.csS-ris'));
    o.haPdf = !!window.BSIDocumento;
    o.overflow = sec.scrollWidth - sec.clientWidth;
    return o;
  });
  vero('la sezione si apre', R.aperta);
  vero('ha la scheda «Scansiona la traccia»', R.schedaScanner);
  att('lo scanner ha i quattro metodi (schede)', 4, R.tabs);
  vero('ha l\'area di scrittura e il tasto Analizza', R.area && R.go);
  vero('analizza la traccia in più problemi (≥3 carte)', R.carte >= 3);
  vero('il primo problema ha un\'etichetta', R.badge1 && R.badge1.length > 0);
  vero('risolve passo per passo (passi del primo)', R.passi1 > 0);
  vero('mostra i risultati del primo', R.ris1);
  vero('il lettore PDF è disponibile per la scansione', R.haPdf);
  att('non sborda in larghezza (scroll orizzontale 0)', 0, R.overflow);

  /* grafico 2D: analizza una titolazione e disegna la curva pH–volume */
  const pix2d = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms));
    const inp = document.getElementById('chiScanIn');
    inp.value = 'Titolazione di 25 mL di acido acetico 0,1 M (Ka = 1,8e-5) con NaOH 0,1 M dopo 12,5 mL: calcolare il pH.';
    document.getElementById('chiScanGo').click(); await P(600);
    const sec = document.getElementById('schiesame'), prima = sec.querySelector('.csS-prob');
    const bG = prima && prima.querySelector('.csS-g');
    if (!bG) return -5;
    bG.click(); await P(900);
    const cv = prima && prima.querySelector('canvas');
    if (!cv) return 0;
    try { const q = cv.getContext('2d'), d = q.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40) n++; } return n; } catch (e) { return -1; }
  });
  vero('disegna il grafico 2D della titolazione (pixel > 1000)', pix2d > 1000);

  att('nessun errore JavaScript', 0, errs.length);
  errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await br.close();

  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
