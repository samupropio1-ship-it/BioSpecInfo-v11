#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_analisi_esame — 📐 Esame di Analisi (v288)

   PERCHE' QUESTO BANCO ESISTE
   L'autore ha chiesto «uno strumento per scannerizzare le tracce di Analisi
   Matematica, svolgerle, farne i grafici 3D e spiegare ogni passaggio, come
   per chimica e fisica». Il valore sta in due cose che devono essere GIUSTE
   prima ancora che belle: il RICONOSCIMENTO del tipo di problema (serie,
   estremi, integrali doppi, forme differenziali, EDO, sistemi) e, dove il
   motore è esatto, lo SVOLGIMENTO. Senza browser si verifica, sui fraseggi
   reali dei dieci appelli UniBA:
   · il classificatore assegna la classe giusta e lascia pochissimo «altro»;
   · il segmentatore divide una traccia numerata nei singoli problemi;
   · i MOLTIPLICATORI DI LAGRANGE danno gli estremi vincolati dei testi
     (xy sul cerchio, x+y sul cerchio, xy sull'ellisse, x²+y² sulla retta);
   · il parsing di vincolo/funzione e la pulizia del testo estratto.
   Poi, sul telefono: il pulsante c'è, lo strumento di Spectra c'è (63 in
   tutto), la sezione si apre con i quattro metodi di scansione, analizza la
   traccia, risolve gli estremi passo per passo, disegna il grafico 3D, non
   sborda, nessun errore JavaScript.

   USO   node tools/banchi/test_analisi_esame.js   (serve un server su :8899)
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
function vicino(d, a, v, tol) { if (Math.abs(a - v) <= tol) { ok++; console.log('  ✓ ' + d + '  → ' + (+v.toFixed(5))); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + ' ± ' + tol + '\n      avuto:  ' + v); } }

(async () => {
  /* ── Nucleo (classificatore, Lagrange, parsing), senza browser (vm) ── */
  const ctx = { Math, Object, Array, String, Number, RegExp, isFinite, isNaN, parseInt, parseFloat, JSON, Date, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {} };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.BSI_AI_TOOLS = [];
  ctx.BSIFisica = { t: (it) => it, tt: (a) => Array.isArray(a) ? a[0] : a, sezione() {}, apri() {}, calcolo: {} };
  ctx.document = { getElementById: () => null, createElement: () => ({ appendChild() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, style: {} }), head: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [] };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-analisi-esame.js'), 'utf8'), ctx);
  const A = ctx.BSIAnalisiEsame;
  vero('il modulo esporta il nucleo', A && typeof A.classifica === 'function' && typeof A.lagrangeNum === 'function');

  /* fraseggi reali presi dai dieci appelli UniBA «Istituzioni di Matematiche – II Modulo» */
  console.log('\n── Classificatore (fraseggi reali degli appelli) ──');
  const cas = [
    ['Studiare, al variare di x ∈ R, la convergenza della seguente serie:', 'serie-numerica'],
    ['Studiare convergenza puntuale e uniforme della seguente serie di funzioni:', 'serie-funzioni'],
    ['Determinare i massimi e minimi relativi della funzione (continua):', 'estremi'],
    ['Determinare massimi e minimi relativi della funzione e gli assoluti nell’arco di corona circolare', 'estremi'],
    ['Calcolare il seguente integrale doppio:', 'integrale-doppio'],
    ['Calcolare ∫∫ 2xy/(x^2+y^2) dxdy dove D è il dominio. Impostare l’integrale in forma polare', 'integrale-doppio'],
    ['Data la forma differenziale ω(x,y); dire se è chiusa ed esatta. Determinarvi le primitive. Calcolare poi l’integrale curvilineo', 'forma-differenziale'],
    ['Risolvere la seguente equazione differenziale:', 'edo'],
    ['Risolvere il seguente problema di Cauchy:', 'edo'],
    ['Risolvere, al variare di α ∈ R, la seguente equazione differenziale lineare:', 'edo'],
    ['Risolvere il seguente sistema lineare al variare di k ∈ R:', 'sistema-lineare']
  ];
  cas.forEach(c => att('«' + c[0].slice(0, 40) + '…» → ' + c[1], c[1], A.classifica(c[0]).id));

  console.log('\n── Segmentatore ──');
  const traccia = '1. Determinare i massimi e minimi relativi della funzione f(x,y) = x^2 + y^2 - 2x\n2. Calcolare il seguente integrale doppio di x*y sul primo quadrante\n3. Risolvere la seguente equazione differenziale y\' = x*y';
  const probs = A.segmenta(traccia);
  att('divide una traccia in 3 problemi', 3, probs.length);
  att('numera i problemi 1,2,3', '1,2,3', probs.map(p => p.num).join(','));
  att('classi dei tre: estremi, integrale-doppio, edo', 'estremi,integrale-doppio,edo', probs.map(p => A.classifica(p.testo).id).join(','));

  console.log('\n── Moltiplicatori di Lagrange (contro i testi) ──');
  let r = A.lagrangeNum((x, y) => x * y, { tipo: 'cerchio', cx: 0, cy: 0, r: 1 });
  vicino('xy sul cerchio r=1: massimo = 1/2', 0.5, r.max.z, 1e-3);
  vicino('xy sul cerchio r=1: minimo = -1/2', -0.5, r.min.z, 1e-3);
  vicino('xy sul cerchio r=1: |λ| = 1/2', 0.5, Math.abs(r.max.lam), 1e-2);
  r = A.lagrangeNum((x, y) => x + y, { tipo: 'cerchio', cx: 0, cy: 0, r: 1 });
  vicino('x+y sul cerchio r=1: massimo = √2', Math.SQRT2, r.max.z, 1e-3);
  vicino('x+y sul cerchio r=1: minimo = -√2', -Math.SQRT2, r.min.z, 1e-3);
  r = A.lagrangeNum((x, y) => x * y, { tipo: 'ellisse', cx: 0, cy: 0, a: 2, b: 1 });
  vicino('xy sull’ellisse a=2,b=1: massimo = 1', 1, r.max.z, 1e-3);
  vicino('xy sull’ellisse a=2,b=1: minimo = -1', -1, r.min.z, 1e-3);
  r = A.lagrangeNum((x, y) => x * x + y * y, { tipo: 'retta', a: 1, b: 1, c: 1, s0: -3, s1: 3 });
  vicino('x²+y² sulla retta x+y=1: minimo = 1/2', 0.5, r.min.z, 1e-3);
  vicino('  minimo nel punto x=1/2', 0.5, r.min.x, 1e-2);
  vicino('  minimo nel punto y=1/2', 0.5, r.min.y, 1e-2);

  console.log('\n── Parsing (vincolo, funzione, campo, pulizia) ──');
  vicino('parseVincolo: cerchio x^2+y^2=9 → r=3', 3, A.parseVincolo('x^2+y^2=9').r, 1e-9);
  att('parseVincolo: ellisse x^2/4+y^2/1=1 → tipo', 'ellisse', (A.parseVincolo('x^2/4 + y^2/1 = 1') || {}).tipo);
  att('parseVincolo: retta x+y=1 → tipo', 'retta', (A.parseVincolo('x + y = 1') || {}).tipo);
  att('estraiFunzione da «f(x,y) = x^2 - y^2»', 'x^2 - y^2', A.estraiFunzione('f(x,y) = x^2 - y^2'));
  att('estraiFunzione da «z = x*y + 1»', 'x*y + 1', A.estraiFunzione('z = x*y + 1'));
  att('estraiCampo da «y dx + x dy»', 'y|x', (function () { const c = A.estraiCampo('y dx + x dy'); return c[0] + '|' + c[1]; })());
  vero('normalizza: «6=» → «≠»', A.normalizza('x 6= 0').indexOf('≠') >= 0);
  att('normalizza: meno unicode → -', 'a - b', A.normalizza('a − b'));

  console.log('\n── Copertura «altro» bassa su una traccia intera ──');
  const blocco = cas.map(c => (cas.indexOf(c) + 1) + '. ' + c[0]).join('\n');
  const seg = A.segmenta(blocco), classi = seg.map(p => A.classifica(p.testo).id), altro = classi.filter(c => c === 'altro').length;
  att('la maggior parte dei problemi è classificata (≤1 «altro»)', true, altro <= 1);

  /* (v291) i sette nuovi tipi, e la garanzia che non spostano i vecchi */
  console.log('\n── Nuovi tipi di problema (v291) ──');
  const nuovi = [
    ['Sviluppare in serie di Fourier la funzione periodica f(x) = x su (−π, π)', 'fourier'],
    ['Studiare il carattere della successione a_n = (2n+1)/(n−3)', 'successione'],
    ['Scrivere lo sviluppo di Taylor di ordine 4 di f(x) = cos x in x₀ = 0', 'taylor'],
    ['Determinare le radici n-esime del numero complesso z = 1 + i', 'complessi'],
    ['Calcolare l’integrale triplo di 1 sul solido T, cioè il volume del solido', 'integrale-triplo'],
    ['Data la curva parametrica r(t) = (cos t, sin t, t), calcolarne la lunghezza d’arco', 'curva'],
    ['Determinare il dominio della funzione f(x) = log(x − 1)', 'dominio']
  ];
  nuovi.forEach(c => att('«' + c[0].slice(0, 42) + '…» → ' + c[1], c[1], A.classifica(c[0]).id));
  att('i nuovi tipi non intaccano i vecchi (18 fraseggi, 0 errori)', 0, cas.concat(nuovi).filter(c => A.classifica(c[0]).id !== c[1]).length);
  att('la tassonomia ora copre 17 tipi (+ «altro»)', 17, A.CLASSI.length);

  console.log('\n── Estrazioni per i nuovi grafici 3D (v291) ──');
  att('estraiEDO da «y’ = x*y − 2»', 'x*y - 2', A.estraiEDO('Risolvere y’ = x*y - 2'));
  att('estraiEDO da «dy/dx = x + y»', 'x + y', A.estraiEDO('dy/dx = x + y'));
  const cu = A.estraiCurva('r(t) = (cos t, sin t, t), t ∈ [0, 6.28]');
  att('estraiCurva: tre componenti', 'cos t|sin t|t', cu.comps.join('|'));
  att('estraiCurva: intervallo [0, 6.28]', '0|6.28', cu.t0 + '|' + cu.t1);
  att('estraiCurva senza r(t): elica di riserva', 'cos(t)|sin(t)|t', A.estraiCurva('curva parametrica generica').comps.join('|'));

  console.log('\n── OCR della foto: via onesta senza modello (v291) ──');
  vero('senza modello attivo, modelloAttivo() è nullo', A.modelloAttivo() === null);
  vero('senza modello, l’OCR si dichiara non disponibile', A.ocrDisponibile() === false);
  let ocrErr = null; await A.ocrImmagine('data:image/jpeg;base64,AAAA').then(() => {}, e => { ocrErr = e && e.message; });
  att('senza modello, ocrImmagine rifiuta con «nessun-modello»', 'nessun-modello', ocrErr);

  /* ── La pagina, su telefono ── */
  console.log('\n── La pagina, telefono ──');
  const br = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl'] });
  const cx = await br.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIAnalisiEsame && window.BSIFisica && window.BSI_AI_TOOLS), null, { timeout: 60000 });
  vero('il pulsante «Esame di Analisi» è nella barra', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="sanalesame"]')));
  vero('Spectra ha lo strumento esame_analisi', await pg.evaluate(() => (window.BSI_AI_TOOLS || []).some(t => t.name === 'esame_analisi')));
  att('Spectra ha 65 strumenti in tutto', 65, await pg.evaluate(() => (window.BSI_AI_TOOLS || []).length));

  const R = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms)), o = {};
    if (window.goSection) window.goSection('sanalesame'); else window.BSIFisica.apri('sanalesame');
    await P(600);
    const sec = document.getElementById('sanalesame');
    o.aperta = !!(sec && sec.classList.contains('on'));
    o.tabs = sec.querySelectorAll('.anEs-tab').length;
    o.area = !!document.getElementById('anEsIn');
    o.go = !!document.getElementById('anEsGo');
    document.getElementById('anEsGo').click(); await P(300);
    o.carte = sec.querySelectorAll('.anEs-prob').length;
    const prima = sec.querySelector('.anEs-prob');
    o.badge1 = prima ? prima.querySelector('.anEs-badge').textContent : '';
    prima.querySelector('.anEs-solve').click(); await P(500);
    o.passi1 = prima.querySelectorAll('.anEs-passo').length;
    o.ris1 = !!prima.querySelector('.anEs-ris');
    o.overflow = sec.scrollWidth - sec.clientWidth;
    o.haPdf = !!window.BSIDocumento;
    return o;
  });
  vero('la sezione si apre', R.aperta);
  att('ha i quattro metodi di scansione (schede)', 4, R.tabs);
  vero('ha l’area di scrittura e il tasto Analizza', R.area && R.go);
  vero('analizza la traccia in più problemi (≥3 carte)', R.carte >= 3);
  att('il primo problema è «Massimi e minimi»', 'Massimi e minimi', R.badge1);
  vero('risolve gli estremi con lo svolgimento (passi)', R.passi1 > 0);
  vero('mostra il risultato degli estremi', R.ris1);
  vero('il lettore PDF è disponibile per la scansione', R.haPdf);
  att('non sborda in larghezza (scroll orizzontale 0)', 0, R.overflow);

  /* grafico 3D del primo problema */
  await pg.evaluate(() => { const b = document.querySelector('#sanalesame .anEs-prob .anEs-g3d'); if (b) b.click(); });
  await pg.waitForTimeout(4500);
  const pix = await pg.evaluate(() => {
    const sc = (window.BSILab3D && window.BSILab3D.scene()) || [];
    const mie = sc.filter(s => s.box && s.box.closest && s.box.closest('#sanalesame'));
    if (!mie.length) return 0;
    try { return mie[mie.length - 1].campiona(); } catch (e) { return -1; }
  });
  vero('il grafico 3D della superficie disegna qualcosa (pixel > 1000)', pix > 1000);

  /* (v291) i nuovi grafici: campo di direzioni di una EDO e curva parametrica 3D,
     e il pulsante di trascrizione della foto con la via onesta senza modello */
  const R2 = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms)), o = {};
    const inp = document.getElementById('anEsIn');
    inp.value = "1. Risolvere l'equazione differenziale y' = x - y\n2. Data la curva parametrica r(t) = (cos t, sin t, t), tracciarla nello spazio";
    document.getElementById('anEsGo').click(); await P(400);
    const sec = document.getElementById('sanalesame');
    o.badges = [].map.call(sec.querySelectorAll('.anEs-prob .anEs-badge'), b => b.textContent).join(',');
    o.etich = [].map.call(sec.querySelectorAll('.anEs-prob .anEs-g3d'), b => b.textContent.replace(/^📊\s*/, '')).join(' | ');
    o.haTrascrivi = [].some.call(sec.querySelectorAll('button'), b => /Trascriv/i.test(b.textContent));
    o.ocrOff = window.BSIAnalisiEsame.ocrDisponibile() === false;
    [].forEach.call(sec.querySelectorAll('.anEs-prob .anEs-g3d'), b => b.click());
    return o;
  });
  await pg.waitForTimeout(5500);
  const pix2 = await pg.evaluate(() => {
    const sc = (window.BSILab3D && window.BSILab3D.scene()) || [];
    const mie = sc.filter(s => s.box && s.box.closest && s.box.closest('#sanalesame'));
    let buone = 0; mie.forEach(s => { try { if (s.campiona() > 1000) buone++; } catch (e) {} });
    return buone;
  });
  att('i due nuovi problemi sono EDO e curva', 'Equazione differenziale,Curva parametrica', R2.badges);
  vero('i pulsanti dei grafici dicono «Campo di direzioni» e «Curva 3D»', /Campo di direzioni/.test(R2.etich) && /Curva 3D/.test(R2.etich));
  vero('la scheda foto ha il pulsante «Trascrivi con Spectra»', R2.haTrascrivi);
  vero('senza modello l’OCR si dichiara non disponibile (via onesta)', R2.ocrOff);
  vero('campo di direzioni e curva 3D disegnano entrambi (≥2 scene con pixel > 1000)', pix2 >= 2);

  att('nessun errore JavaScript', 0, errs.length);
  errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await br.close();

  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
