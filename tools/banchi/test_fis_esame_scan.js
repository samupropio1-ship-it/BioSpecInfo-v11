#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_fis_esame_scan — 🧲 Esame di Fisica · scanner della traccia (v289)

   PERCHE' QUESTO BANCO ESISTE
   L'autore ha chiesto uno strumento che «scannerizzi le tracce d'esame, le
   svolga e ne faccia i grafici» come per Analisi, anche per Fisica. Il valore
   sta in cose che devono essere GIUSTE prima che belle: il RICONOSCIMENTO
   della categoria del problema, lo SVOLGIMENTO (riusando il motore esatto
   esameFisica, verificato a parte su tracce reali) e i GRAFICI, che qui si
   controllano contro la fisica da manuale senza bisogno del browser:
   · il segmentatore divide una traccia in più problemi;
   · il pre-classificatore assegna la categoria giusta sui fraseggi tipici;
   · i generatori di curve danno i numeri attesi (v(t) del moto accelerato va
     a zero allo stop, ciclo di Carnot fra le due temperature, decadimento a
     N/N₀=½ dopo un tempo di dimezzamento, forza di Coulomb nel punto, K del
     fotoelettrico = hν−W, orbita in 3D).
   Poi, sul telefono: lo strumento di Spectra c'è (64 in tutto), «Esame di
   Fisica» ha la scheda «Scansiona la traccia», la si apre con i quattro
   metodi, analizza la traccia, risolve passo per passo, disegna il grafico
   2D e quello 3D dell'orbita, non sborda, nessun errore JavaScript.

   USO   node tools/banchi/test_fis_esame_scan.js   (serve un server su :8899)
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
  vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-fis-esame-scan.js'), 'utf8'), ctx);
  const S = ctx.BSIFisEsameScan;
  vero('il modulo esporta il nucleo', S && typeof S.segmenta === 'function' && typeof S.categoriaFis === 'function' && typeof S.curva === 'function');

  console.log('\n── Pre-classificatore (fraseggi tipici d\'esame) ──');
  const cas = [
    ["Un'auto viaggia a 20 m/s e frena con decelerazione costante di 5 m/s^2. Spazio di arresto?", 'cinematica'],
    ['Un proiettile è lanciato a 30 m/s con un angolo di 40°. Determinare la gittata.', 'cinematica'],
    ['Un blocco di 10 kg è trascinato con attrito 0.3 da una forza di 50 N: accelerazione?', 'dinamica'],
    ['Un corpo scivola da fermo da 5 m: velocità alla base per conservazione dell\'energia?', 'energia'],
    ['Un corpo di 2 kg a 6 m/s urta in modo anelastico un corpo fermo: velocità finale?', 'urti'],
    ['Una molla di costante elastica 200 N/m con massa 0.5 kg: periodo delle oscillazioni?', 'oscillazioni'],
    ['Un satellite orbita a 300 km di quota: velocità orbitale e periodo?', 'gravitazione'],
    ['Pressione idrostatica a 10 m di profondità, densità 1000 kg/m^3?', 'fluidi'],
    ['Due moli di gas perfetto a 300 K in 0.05 m^3: pressione?', 'termodinamica'],
    ['Una macchina di Carnot lavora tra 600 K e 300 K: rendimento massimo?', 'termodinamica'],
    ['Due cariche puntiformi di 2 e 3 microC a 0.1 m: forza di Coulomb?', 'elettrostatica'],
    ['Tre resistenze 10, 20, 30 ohm in serie a 12 V: corrente?', 'circuiti'],
    ['Una particella in campo magnetico 0.5 T: raggio della traiettoria (forza di Lorentz)?', 'magnetismo'],
    ['Una barretta di 0.5 m si muove a 4 m/s in campo 0.2 T: f.e.m. indotta?', 'induzione'],
    ['Un raggio passa dall\'aria all\'acqua n=1.33 a 30°: angolo di rifrazione con Snell?', 'ondeottica'],
    ['Radiazione 400 nm su metallo W=2 eV: energia cinetica massima (effetto fotoelettrico)?', 'moderna'],
    ['Campione con tempo di dimezzamento 5 anni: frazione dopo 15 anni (decadimento)?', 'nucleare'],
    ['Una galassia si allontana a 7000 km/s: distanza con la legge di Hubble?', 'astrofisica']
  ];
  cas.forEach(c => att('«' + c[0].slice(0, 36) + '…» → ' + c[1], c[1], S.categoriaFis(c[0]).id));
  const altro = cas.map(c => S.categoriaFis(c[0]).id).filter(x => x === 'altro').length;
  att('nessun fraseggio finisce in «altro»', 0, altro);

  console.log('\n── Segmentatore ──');
  const traccia = "Un'auto a 20 m/s frena con 5 m/s^2. Spazio di arresto?\nUn proiettile a 30 m/s a 40°. Gittata?\nUna macchina di Carnot tra 600 K e 300 K. Rendimento?";
  const probs = S.segmenta(traccia);
  att('divide una traccia in 3 problemi', 3, probs.length);
  att('numera i problemi 1,2,3', '1,2,3', probs.map(p => p.num).join(','));
  att('salta le intestazioni d\'esame', 2, S.segmenta('Corso di Laurea in Chimica — A.A. 2024/25\nCalcolare la gittata.\nCalcolare il rendimento.').length);

  console.log('\n── Generatori di curve (contro la fisica da manuale) ──');
  const mua = S.curva('mua', { v0: 20, a: -5, t: 0 });
  vicino('mua v0=20, a=-5: v(0) = 20', 20, mua.serie[0].y[0], 1e-9);
  vicino('mua: v allo stop (t=4) = 0', 0, mua.serie[0].y[mua.serie[0].y.length - 1], 1e-6);
  const cad = S.curva('caduta', { h: 45, v0: 0 });
  vicino('caduta h=45: y(0) = 45', 45, cad.serie[0].y[0], 1e-9);
  vicino('caduta: y al suolo ≈ 0', 0, cad.serie[0].y[cad.serie[0].y.length - 1], 1e-3);
  const pro = S.curva('proiettile', { v0: 30, th: 40, h: 0 });
  vicino('proiettile: parte da x=0', 0, pro.serie[0].x[0], 1e-9);
  vicino('proiettile: parte da y=0', 0, pro.serie[0].y[0], 1e-9);
  const car = S.curva('carnot', { T1: 600, T2: 300 });
  vicino('carnot: vertice alto a 600 K', 600, car.serie[0].y[0], 1e-9);
  vero('carnot: il ciclo tocca 300 K', car.serie[0].y.indexOf(300) >= 0);
  const mol = S.curva('molla', { m: 0.5, k: 200, A: 0.05 });
  vicino('molla A=0.05: x(0) = A', 0.05, mol.serie[0].y[0], 1e-9);
  const dec = S.curva('decadimento', { th: 5, t: 5 });
  vicino('decadimento a t=t½: punto N/N₀ = 0.5', 0.5, dec.punti[0].y, 1e-9);
  const cou = S.curva('coulomb', { q1: 2, q2: 3, r: 0.1 });
  vicino('coulomb 2·3 µC a 0.1 m: F ≈ 5.39 N', 5.3928, cou.punti[0].y, 1e-2);
  const fot = S.curva('fotoelettrico', { W: 2, lam: 400 });
  vicino('fotoelettrico 400 nm, W=2 eV: K ≈ 1.10 eV', 1.1, fot.punti[0].y, 2e-2);
  const orb = S.curva('orbita', { M: 5.97e24, r: 6.77e6 });
  att('orbita → grafico 3D', 'orbita', orb.d3);
  vero('haGrafico: mua, coulomb, orbita sì', S.haGrafico('mua') && S.haGrafico('coulomb') && S.haGrafico('orbita'));
  vero('haGrafico: un tipo senza curva (kirchhoff) no', !S.haGrafico('kirchhoff'));

  console.log('\n── normalizza ──');
  att('normalizza: meno unicode → -', 'a - b', S.normalizza('a − b'));
  att('normalizza: punto medio → *', 'a * b', S.normalizza('a · b'));

  /* ── La pagina, su telefono ── */
  console.log('\n── La pagina, telefono ──');
  const br = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl'] });
  const cxb = await br.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cxb.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIFisEsameScan && window.BSIFisica && window.BSI_AI_TOOLS && window.BSIAssistente && window.BSIFisica.calcolo.esameFisica), null, { timeout: 60000 });
  vero('il pulsante «Esame di Fisica» è nella barra', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="sfisesame"]')));
  vero('Spectra ha lo strumento esame_fisica_scan', await pg.evaluate(() => (window.BSI_AI_TOOLS || []).some(t => t.name === 'esame_fisica_scan')));
  att('Spectra ha 64 strumenti in tutto', 64, await pg.evaluate(() => (window.BSI_AI_TOOLS || []).length));

  const R = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms)), o = {};
    if (window.goSection) window.goSection('sfisesame'); else window.BSIFisica.apri('sfisesame');
    await P(500);
    const sec = document.getElementById('sfisesame');
    o.aperta = !!(sec && sec.classList.contains('on'));
    /* attiva la scheda scanner */
    let clic = false;
    sec.querySelectorAll('.bsiFX-schede button').forEach(b => { if (/scansiona|scan/i.test(b.textContent || '')) { b.click(); clic = true; } });
    o.schedaScanner = clic; await P(400);
    o.area = !!document.getElementById('fisScanIn');
    o.go = !!document.getElementById('fisScanGo');
    o.tabs = sec.querySelectorAll('.fsS-tab').length;
    document.getElementById('fisScanGo').click(); await P(500);
    o.carte = sec.querySelectorAll('.fsS-prob').length;
    const prima = sec.querySelector('.fsS-prob');
    o.badge1 = prima ? prima.querySelector('.fsS-badge').textContent : '';
    o.passi1 = prima ? prima.querySelectorAll('.fsS-passo').length : 0;
    o.ris1 = !!(prima && prima.querySelector('.fsS-ris'));
    o.haPdf = !!window.BSIDocumento;
    /* grafico 2D del primo problema */
    const bG = prima && prima.querySelector('.fsS-g');
    if (bG) bG.click();
    await P(900);
    const cv = prima && prima.querySelector('canvas');
    o.pix2d = 0;
    if (cv) { try { const q = cv.getContext('2d'), d = q.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40) n++; } o.pix2d = n; } catch (e) { o.pix2d = -1; } }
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
  vero('disegna il grafico 2D (pixel > 1000)', R.pix2d > 1000);
  att('non sborda in larghezza (scroll orizzontale 0)', 0, R.overflow);

  /* grafico 3D dell'orbita: analizza una traccia di gravitazione e disegna */
  const pix3d = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms));
    const inp = document.getElementById('fisScanIn');
    inp.value = 'Un satellite orbita attorno alla Terra (massa 5.97e24 kg) a raggio 6.77e6 m. Calcolare la velocità orbitale.';
    document.getElementById('fisScanGo').click(); await P(500);
    const sec = document.getElementById('sfisesame'), prima = sec.querySelector('.fsS-prob');
    const bG = prima && prima.querySelector('.fsS-g');
    if (!bG) return -5;
    bG.click(); await P(4500);
    const scn = (window.BSILab3D && window.BSILab3D.scene && window.BSILab3D.scene()) || [];
    const mie = scn.filter(s => s.box && s.box.closest && s.box.closest('#sfisesame'));
    if (!mie.length) return 0;
    try { return mie[mie.length - 1].campiona(); } catch (e) { return -1; }
  });
  vero('il grafico 3D dell\'orbita disegna qualcosa (pixel > 1000)', pix3d > 1000);

  att('nessun errore JavaScript', 0, errs.length);
  errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await br.close();

  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
