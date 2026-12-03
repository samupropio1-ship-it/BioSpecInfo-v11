#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_lab_reazioni — ⚗️ Laboratorio reazioni (v287)

   PERCHE' QUESTO BANCO ESISTE
   L'autore ha chiesto «un laboratorio per le reazioni: metodo delle
   semireazioni coi coefficienti stechiometrici, scrivendo le molecole e
   facendo scegliere tutto all'app — con MM, moli e massa». Un bilanciamento
   sbagliato dato con sicurezza è il guasto peggiore in un'app di studio:
   qui si pretende che il nucleo di calcolo sia CORRETTO prima ancora che
   bello. Senza browser si verificano, su reazioni classiche:
   · i numeri di ossidazione (MnO₄⁻→Mn +7, Cr₂O₇²⁻→Cr +6, H₂O₂→O −1);
   · il bilanciamento redox col metodo ione-elettrone, in acido e in basico,
     confrontato coi coefficienti noti dei testi;
   · che OGNI equazione bilanciata chiuda su ogni elemento e sulla carica
     (invariante universale verificato dal banco);
   · il bilanciamento generale (non redox) e la massa molare.
   Poi, sul telefono: il pulsante c'è, lo strumento di Spectra c'è, la
   sezione si apre, mostra le due semireazioni, calcola la stechiometria,
   non sborda, nessun errore JavaScript.

   USO   node tools/banchi/test_lab_reazioni.js   (serve un server su :8899)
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

(async () => {
  /* ── Nucleo di calcolo, senza browser (vm) ── */
  const ctx = { Math, Object, Array, String, Number, isFinite, parseInt, parseFloat, JSON, Date, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {} };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.BSI_AI_TOOLS = [];
  ctx.BSIFisica = { t: (it) => it, sezione() {}, apri() {} };
  ctx.document = { getElementById: () => null, createElement: () => ({ appendChild() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, style: {} }), head: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [] };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-lab-reazioni.js'), 'utf8'), ctx);
  const L = ctx.BSILabReazioni;
  vero('il modulo esporta il nucleo di calcolo', L && typeof L.bilancia === 'function');

  function on(s) { return L.numOssidazione(L.leggiSpecie(s)); }
  console.log('\n── Numeri di ossidazione ──');
  att('MnO₄⁻: Mn = +7', 7, on('MnO4^-').Mn);
  att('Cr₂O₇²⁻: Cr = +6', 6, on('Cr2O7^2-').Cr);
  att('SO₄²⁻: S = +6', 6, on('SO4^2-').S);
  att('H₂O₂: O = −1 (perossido)', -1, on('H2O2').O);
  att('NH₄⁺: N = −3', -3, on('NH4^+').N);
  att('Cr in Cr³⁺ = +3', 3, on('Cr^3+').Cr);

  /* bilancia da stringa e torna i coefficienti per raw + esito verifica */
  function B(txt, amb) {
    const r = L.leggiReazione(txt); if (!r) return { err: 'parse' };
    const ris = L.bilancia(r.reag, r.prod, amb); if (!ris) return { err: 'balance' };
    const v = L.verificaBilancio(ris);
    const tutte = ris.reagenti.concat(ris.prodotti);
    const multiset = tutte.map(x => x.coef).sort((a, b) => a - b).join(',');
    return { tipo: ris.tipo, ambiente: ris.ambiente, ok: v.ok, multiset, ris, semi: ris.tipo === 'redox' };
  }

  console.log('\n── Redox col metodo delle semireazioni (acido) ──');
  let b;
  b = B('MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', 'acido');
  att('MnO₄⁻ + Fe²⁺: tipo redox', 'redox', b.tipo);
  att('MnO₄⁻ + Fe²⁺: coefficienti = {1,1,4,5,5,8}', '1,1,4,5,5,8', b.multiset);
  vero('MnO₄⁻ + Fe²⁺: mostra le due semireazioni', b.semi && b.ris.semiOx && b.ris.semiRid);
  vero('MnO₄⁻ + Fe²⁺: bilancio verificato', b.ok);

  b = B('Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+', 'acido');
  att('Cr₂O₇²⁻ + Fe²⁺: coefficienti = {1,2,6,6,7,14}', '1,2,6,6,7,14', b.multiset);
  vero('Cr₂O₇²⁻ + Fe²⁺: verificato', b.ok);

  b = B('MnO4^- + C2O4^2- -> Mn^2+ + CO2', 'acido');
  att('MnO₄⁻ + C₂O₄²⁻: coefficienti = {2,2,5,8,10,16}', '2,2,5,8,10,16', b.multiset);
  vero('MnO₄⁻ + C₂O₄²⁻: verificato', b.ok);

  b = B('Cu + NO3^- -> Cu^2+ + NO', 'acido');
  att('Cu + NO₃⁻: coefficienti = {2,2,3,3,4,8}', '2,2,3,3,4,8', b.multiset);
  vero('Cu + NO₃⁻: verificato', b.ok);

  b = B('MnO4^- + H2O2 -> Mn^2+ + O2', 'acido');
  vero('MnO₄⁻ + H₂O₂: coppia giusta (ossida O di H₂O₂, non quello spettatore)', b.ok && b.ris.elOx === 'O');

  console.log('\n── Redox in ambiente basico ──');
  b = B('MnO4^- + I^- -> MnO2 + I2', 'basico');
  att('MnO₄⁻ + I⁻ (basico): coefficienti = {2,2,3,4,6,8}', '2,2,3,4,6,8', b.multiset);
  vero('MnO₄⁻ + I⁻ (basico): compare OH⁻ e il bilancio chiude', b.ok && b.ris.base);

  console.log('\n── Bilanciamento generale (non redox) e combustione ──');
  b = B('C3H8 + O2 -> CO2 + H2O', 'acido');
  att('Combustione C₃H₈: coefficienti = {1,3,4,5}', '1,3,4,5', b.multiset);
  vero('Combustione C₃H₈: verificata', b.ok);
  b = B('H2SO4 + NaOH -> Na2SO4 + H2O', 'acido');
  att('H₂SO₄ + NaOH: coefficienti = {1,1,2,2}', '1,1,2,2', b.multiset);
  vero('H₂SO₄ + NaOH: verificata', b.ok);
  b = B('Al + Cl2 -> AlCl3', 'acido');
  att('Al + Cl₂: coefficienti = {2,2,3}', '2,2,3', b.multiset);
  vero('Al + Cl₂: verificata', b.ok);

  console.log('\n── Invariante: ogni equazione bilanciata CHIUDE ──');
  const casi = ['MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+|acido', 'Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+|acido',
    'MnO4^- + C2O4^2- -> Mn^2+ + CO2|acido', 'MnO4^- + I^- -> MnO2 + I2|basico',
    'Cu + NO3^- -> Cu^2+ + NO|acido', 'MnO4^- + H2O2 -> Mn^2+ + O2|acido',
    'C3H8 + O2 -> CO2 + H2O|acido', 'H2SO4 + NaOH -> Na2SO4 + H2O|acido',
    'Al + Cl2 -> AlCl3|acido', 'Fe + O2 -> Fe2O3|acido', 'Zn + HCl -> ZnCl2 + H2|acido',
    'Cr2O7^2- + C2O4^2- -> Cr^3+ + CO2|acido'];
  let chiusi = 0, rotti = '';
  casi.forEach(c => { const [txt, amb] = c.split('|'); const r = B(txt, amb); if (r.ok) chiusi++; else rotti += (rotti ? '; ' : '') + txt; });
  att('tutte le ' + casi.length + ' reazioni di prova chiudono su elementi e carica', casi.length, chiusi);
  if (rotti) console.log('      non chiuse: ' + rotti);

  console.log('\n── Massa molare ──');
  const mm = (s) => L.massaMolare(L.leggiSpecie(s).atomi);
  vero('H₂O ≈ 18.02', Math.abs(mm('H2O') - 18.02) < 0.05);
  vero('C₆H₁₂O₆ (glucosio) ≈ 180.16', Math.abs(mm('C6H12O6') - 180.16) < 0.1);
  vero('KMnO₄ ≈ 158.03', Math.abs(mm('KMnO4') - 158.03) < 0.1);
  vero('Ca₃(PO₄)₂ ≈ 310.18', Math.abs(mm('Ca3(PO4)2') - 310.18) < 0.2);

  console.log('\n── Stechiometria ──');
  { const r = L.leggiReazione('MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+'); const ris = L.bilancia(r.reag, r.prod, 'acido');
    const tab = L.stechiometria(ris, 'Fe^2+', 10, 'g');   /* 10 g di Fe²⁺ */
    const fe = tab.find(x => x.raw === 'Fe^2+'), mn = tab.find(x => x.raw === 'MnO4^-');
    vero('10 g di Fe²⁺ → 0.179 mol (n = m/MM)', Math.abs(fe.n - 10 / 55.845) < 1e-3);
    vero('MnO₄⁻ in rapporto 1:5 con Fe²⁺ → n(MnO₄⁻) = n(Fe²⁺)/5', Math.abs(mn.n - fe.n / 5) < 1e-6);
    vero('massa di ogni specie = n·MM (coerente)', tab.every(x => Math.abs(x.m - x.n * x.M) < 1e-6)); }

  /* ── La pagina, su telefono ── */
  console.log('\n── La pagina, telefono ──');
  const br = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const cx = await br.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSILabReazioni && window.BSIFisica), null, { timeout: 60000 });
  vero('il pulsante «Laboratorio reazioni» è nella barra', await pg.evaluate(() => !!document.querySelector('.nav-btn[data-s="slabreaz"]')));
  vero('Spectra ha lo strumento laboratorio_reazioni', await pg.evaluate(() => (window.BSI_AI_TOOLS || []).some(t => t.name === 'laboratorio_reazioni')));

  const r = await pg.evaluate(async () => {
    const P = ms => new Promise(r => setTimeout(r, ms)), o = {};
    if (window.goSection) window.goSection('slabreaz'); else window.BSIFisica.apri('slabreaz');
    await P(700);
    const sec = document.getElementById('slabreaz');
    o.aperta = !!(sec && sec.classList.contains('on'));
    const inp = document.getElementById('labrxIn'), go = document.getElementById('labrxGo');
    o.haInput = !!(inp && go);
    if (inp && go) { inp.value = 'Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+'; go.click(); await P(500); }
    const out = document.getElementById('labrxOut');
    o.html = out ? out.innerHTML : '';
    o.haEquazione = /→/.test(o.html);
    o.haSemi = /semireazioni|Ossidazione/i.test(o.html);
    o.haVerifica = /verificato|verified/i.test(o.html);
    o.haMM = /g\/mol/.test(o.html);
    /* stechiometria */
    const calc = document.getElementById('labrxCalc'); o.haCalc = !!calc;
    if (calc) { calc.click(); await P(250); const s = document.getElementById('labrxSteOut'); o.steHa = !!(s && /mol/.test(s.textContent)); }
    o.overflow = sec.scrollWidth - sec.clientWidth;
    return o;
  });
  vero('la sezione si apre', r.aperta);
  vero('ha il campo reazione e il tasto Bilancia', r.haInput);
  vero('bilanciando mostra l\'equazione con la freccia', r.haEquazione);
  vero('mostra le due semireazioni (redox)', r.haSemi);
  vero('dichiara il bilancio verificato', r.haVerifica);
  vero('mostra la massa molare delle specie (g/mol)', r.haMM);
  vero('il pannello di stechiometria calcola le moli', r.haCalc && r.steHa);
  att('non sborda in larghezza (scroll orizzontale 0)', 0, r.overflow);
  att('nessun errore JavaScript', 0, errs.length);
  errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await br.close();

  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
