#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════
   test_palestranmr — la palestra di NMR dentro 📐 Metodi Fisici

   PERCHE' QUESTO BANCO ESISTE
   Il modulo promette spettri CALCOLATI, non disegnati. Qui i calcoli si
   confrontano con formule analitiche indipendenti (quartetto AB, conservazione
   dell'intensità, somma delle J, coalescenza) e con righe misurate; i dati dei
   composti si controllano contro la formula bruta (H, C, massa, insaturazioni);
   poi si aprono le cinque schede sul telefono.

   USO   node tools/banchi/test_palestranmr.js   (serve un server su :8899)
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
function vicino(d, a, v, tol) { if (Math.abs(a - v) <= tol) { ok++; console.log('  ✓ ' + d + '  → ' + (+v).toFixed(4)); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + ' ±' + tol + '\n      avuto:  ' + v); } }

(async () => {
  const ctx = { Math, Object, Array, String, Number, isFinite, parseFloat, JSON, Infinity };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.BSIFisica = { t: a => a, tt: v => Array.isArray(v) ? v[0] : v };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-nmr-palestra.js'), 'utf8'), ctx);
  const P = ctx.BSINmrPalestra, somma = r => r.reduce((s, l) => s + l.I, 0);

  console.log('── Lo spettro esatto contro la teoria ──');
  { const J = 12, dn = 20, C = Math.hypot(J, dn), E = P.esatto([{ d: 0.2 }, { d: 0 }], [[0, J]], 100), c = 10;
    att('AB: quattro righe', 4, E.length);
    [-(C + J) / 2, -(C - J) / 2, (C - J) / 2, (C + J) / 2].forEach((x, i) => vicino('AB: riga ' + (i + 1), c + x, E[i].hz, 1e-6));
    vicino('AB: interne/esterne = (C+J)/(C−J)', (C + J) / (C - J), E[1].I / E[0].I, 1e-6); }
  { const E = P.esatto([{ d: 3 }, { d: 3 }], [[0, 12]], 300); att('A₂: J fra nuclei equivalenti non si vede (una riga)', 1, E.length); vicino('A₂: intensità 2', 2, E[0].I, 1e-9); }
  P.SISTEMI.forEach(S => { const E = P.esatto(S.g, S.J, S.mhz), N = S.g.reduce((s, g) => s + g.n, 0); vicino(S.id + ': ΣI = numero di nuclei', N, somma(E), 1e-6);
    vicino(S.id + ': baricentro = Σν (la traccia non dipende da J)', S.g.reduce((s, g) => s + g.n * g.d, 0) * S.mhz, E.reduce((s, l) => s + l.I * l.hz, 0), 1e-4); });
  { const S = P.SISTEMI.find(s => s.id === 'epo'), E = P.esatto(S.g, S.J, 9000).filter(l => l.I > 0.004), Q = P.primoOrdine(S.g, S.J, 9000); att('campo altissimo: esatto e n+1 hanno le stesse righe', Q.length, E.length); vicino('e coincidono entro 0,02 Hz', 0, Math.max(...E.map((l, i) => Math.abs(l.hz - Q[i].hz))), 0.02); }

  console.log('\n── Contro righe misurate (m-nitrofenolo, 250 MHz; CH₂Cl, 300 MHz) ──');
  { const S = P.SISTEMI.find(s => s.id === 'mnf'), E = P.esatto(S.g, S.J, 250), vic = (a, b) => E.filter(l => l.hz / 250 > a && l.hz / 250 < b && l.I > 0.05), lar = r => r[r.length - 1].hz - r[0].hz;
    vicino('H5: larghezza 16,2 Hz', 16.2, lar(vic(7.44, 7.54)), 0.5); vicino('H6: larghezza 11,6 Hz', 11.6, lar(vic(7.24, 7.32)), 0.5); vicino('H2: larghezza 4,5 Hz', 4.5, lar(vic(7.63, 7.68)), 0.5); }
  { const S = P.SISTEMI.find(s => s.id === 'ciclo'), E = P.esatto(S.g, S.J, 300); vicino('AB del CH₂Cl: J fra le prime due righe', 11.6, E[1].hz - E[0].hz, 0.01); vicino('le due interne distano circa 3,9 Hz', 3.9, E[2].hz - E[1].hz, 0.4); vero('le interne sono almeno 5 volte le esterne', E[1].I > 5 * E[0].I); }
  { const S = P.SISTEMI.find(s => s.id === 'para'); vero('AA′BB′: più righe di quante ne dica n+1 per due doppietti', P.esatto(S.g, S.J, 300).filter(l => l.I > 0.004).length > 8); }

  console.log('\n── Albero e metodo di Mann ──');
  att('t da 12 e q da 7 = tq', 'tq', P.sigla([12, 12, 7, 7, 7]));
  { const m = P.multipletto([[12, 2], [7, 3]]), M = P.mann(m); att('tq: 12 righe', 12, m.length); att('tq: ΣI = 32 = 2⁵', 32, somma(m)); att('Mann ritrova 12,12,7,7,7', '12,12,7,7,7', M.J.map(x => Math.round(x)).join(',')); }
  { const M = P.mann(P.multipletto([[12, 1], [6, 2]])); att('dt con J multiple (12 e 6): cinque righe 1:2:2:2:1', '1,2,2,2,1', M.passi[0].righe.map(r => r.I).join(',')); att('e Mann lo risolve lo stesso', '12,6,6', M.J.map(x => Math.round(x)).join(',')); }
  att('righe che non fanno 2ⁿ: Mann rifiuta', null, P.mann([{ hz: 0, I: 1 }, { hz: 5, I: 1 }, { hz: 9, I: 1 }]));
  { let s = 7, rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, buoni = 0, quattro = 0; for (let i = 0; i < 300; i++) { const e = P.generaEsercizio(rnd), M = P.mann(P.multipletto(e)), g = P.raggruppaJ(M.J); if (g.length === e.length && g.every((x, k) => Math.abs(x[0] - e[k][0]) < 0.05 && x[1] === e[k][1])) buoni++; if (P.distrattori(e).length === 3) quattro++; } att('300 esercizi generati, tutti risolvibili', 300, buoni); att('e tutti con tre alternative diverse', 300, quattro); }

  console.log('\n── Scambio e APT ──');
  { const dn = 24, kc = P.coalescenza(dn), pic = k => { let n = 0, y = []; for (let x = -40; x <= 40; x += 0.1) y.push(P.scambio(x, dn / 2, -dn / 2, k, 0.5, 0.5)); for (let i = 1; i < y.length - 1; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1]) n++; return n; };
    vicino('k_c = πΔν/√2', 53.31, kc, 0.01); att('sotto la coalescenza: due massimi', 2, pic(kc * 0.8)); att('sopra: uno', 1, pic(kc * 1.2));
    let a = 0; for (let x = -4000; x <= 4000; x += 0.02) a += 0.02 * P.scambio(x, 12, -12, 30, 0.3, 3); vicino('l\'area non dipende dallo scambio (½)', 0.5, a, 0.002); }
  vicino('Eyring: 76 kJ/mol a 298,15 K → k ≈ 0,30 s⁻¹', 0.3, P.eyring(76, 298.15), 0.02);
  { const T = P.tCoalescenza(76, 24); vicino('T_c è la temperatura a cui k = k_c', P.coalescenza(24), P.eyring(76, T), 0.01); }
  att('APT a τ = 1/J: C, CH, CH₂, CH₃ = + − + −', '1,-1,1,-1', [0, 1, 2, 3].map(n => Math.round(P.apt(n, 145, 1 / 145))).join(','));
  for (const n of [0, 1, 2, 3]) vicino('somma vettoriale = cosⁿ per n = ' + n, P.apt(n, 145, 0.0021), P.componenti(n, 145, 0.0021).reduce((s, k) => s + k.peso * Math.cos(k.fase), 0), 1e-12);

  console.log('\n── I composti: i dati tornano con la formula ──');
  const MAS = { C: 12, H: 1, N: 14, O: 16, F: 19, Cl: 35, Br: 79, I: 127 };
  let male = [];
  P.COMPOSTI.forEach(C => { const n = {}; C.f.replace(/([A-Z][a-z]?)(\d*)/g, (_, e, k) => { n[e] = (n[e] || 0) + +(k || 1); }); const M = Object.keys(n).reduce((s, e) => s + n[e] * MAS[e], 0), H = C.h.reduce((s, h) => s + h[1], 0);
    if (C.f === 'C9H11NO3' ? H !== 7 : H !== n.H) male.push(C.f + ' H ' + H); if (C.c.length > n.C) male.push(C.f + ' C'); if (C.ms.length && !C.ms.some(m => m[0] === M)) male.push(C.f + ' M ' + M);
    if (C.opz.length !== 4 || new Set(C.opz.map(o => o[0])).size !== 4) male.push(C.f + ' opzioni'); if (C.passi.length < 3) male.push(C.f + ' passi');
    if (P.insaturazioni(C.f) !== Math.round(P.insaturazioni(C.f))) male.push(C.f + ' insaturazioni');
    /* ogni J forte deve avere un partner con la stessa J (il F e i segnali «m» fanno eccezione) */
    if (C.f !== 'C6H3FN2O4') C.h.forEach((s, i) => { if (Array.isArray(s[2])) s[2].forEach(j => { if (j[0] > 5 && !C.h.some((z, k) => k !== i && (z[2] === 'm' || (Array.isArray(z[2]) && z[2].some(q => Math.abs(q[0] - j[0]) < 0.25)))) ) male.push(C.f + ' J ' + j[0] + ' senza partner'); }); }); });
  att(P.COMPOSTI.length + ' composti: H, C, M⁺, J reciproche, opzioni', '', male.join('; '));

  console.log('\n── La pagina, telefono ──');
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const cx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSINmrPalestra && window.BSISpectraLive && window.BSINMR && window.__rdkit), null, { timeout: 90000 });
  /* gli isomeri proposti devono avere davvero la stessa formula: lo dice RDKit */
  att('RDKit: tutte le opzioni sono isomere del composto', '', await pg.evaluate(() => { const KG = { C: 12.011, H: 1.008, N: 14.007, O: 15.999, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904 }, no = []; BSINmrPalestra.COMPOSTI.forEach(C => { let m = 0; C.f.replace(/([A-Z][a-z]?)(\d*)/g, (_, e, k) => { m += KG[e] * +(k || 1); }); const vis = new Set(); C.opz.forEach(o => { const x = window.__rdkit.get_mol(o[0]); const d = JSON.parse(x.get_descriptors()); if (Math.abs(d.amw - m) > 0.03) no.push(C.f + ' ' + o[1]); vis.add(x.get_smiles()); x.delete(); }); if (vis.size !== 4) no.push(C.f + ' doppione'); }); return no.join('; '); }));
  const r = await pg.evaluate(async () => {
    const A = ms => new Promise(r => setTimeout(r, ms)), o = { nomi: [] };
    BSISpectraLive.calcolo.apriSezione('smetodi'); await A(900);
    const sec = document.getElementById('smetodi'), tab = () => [...sec.querySelectorAll('.bsiFX-schede button')], pan = () => [...sec.querySelectorAll('[role=tabpanel]')].find(p => p.style.display !== 'none');
    const pieno = c => { try { const q = c.getContext('2d'); if (!q) return true; const d = q.getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 97) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size > 3; } catch (e) { return true; } };
    o.n = tab().length;
    for (let i = 2; i < 7; i++) { tab()[i].click(); await A(i === 5 ? 3500 : 900); const p = pan(), cs = [...p.querySelectorAll('canvas')].filter(c => c.offsetParent !== null); o.nomi.push(tab()[i].textContent + ':' + cs.length + ':' + cs.every(pieno) + ':' + /⚠/.test(p.textContent)); if (i === 5) o.webgl = !!p.querySelector('.bsiNP-3d canvas');
      if (i === 2) { p.querySelector('.bsiNP-scelte button').click(); await A(100); o.mann = /Passo/.test([...p.querySelectorAll('.bsiNP-ris')].pop().textContent); } }
    const p = pan(); o.mol = p.querySelectorAll('.bsiNP-scelte svg').length;
    p.querySelector('.bsiNP-scelte button[data-k="1"]').click(); await A(80); o.sbagliata = !!p.querySelector('.bsiNP-ko');
    p.querySelector('.bsiNP-scelte button[data-k="0"]').click(); await A(80); o.giusta = !!p.querySelector('.bsiNP-ok');
    const s = p.querySelector('select'); let vuoti = 0; for (let k = 0; k < s.options.length; k++) { s.value = String(k); s.dispatchEvent(new Event('change')); await A(40); if (p.querySelectorAll('.bsiNP-scelte svg').length !== 4) vuoti++; } o.vuoti = vuoti;
    const inp = p.querySelector('.bsiNP-num'); inp.value = '83,3'; inp.parentNode.querySelector('button').click(); await A(50); o.num = !!inp.parentNode.querySelector('.bsiNP-ok');
    o.sb = document.documentElement.scrollWidth - document.documentElement.clientWidth; return o;
  });
  /* le schede della palestra sono le prime sette; le altre sette (v342) le controllano test_vivi e test_metodi */
  att('quattordici schede in Metodi Fisici', 14, r.n);
  r.nomi.forEach(x => { const q = x.split(':'); vero(q[0] + ': tele presenti e disegnate, nessun avviso', +q[1] >= 1 && q[2] === 'true' && q[3] === 'false'); });
  vero('l\'APT ha la scena WebGL', r.webgl); vero('l\'esercizio mostra i passi di Mann', r.mann);
  att('elucidazione: quattro strutture disegnate', 4, r.mol); att('in tutti i composti', 0, r.vuoti); vero('risposta sbagliata segnalata', r.sbagliata); vero('risposta giusta riconosciuta', r.giusta); vero('il problema numerico accetta la virgola', r.num);
  att('non sborda in orizzontale', 0, r.sb); att('nessun errore JavaScript', '', errs.join(' | '));
  await b.close();
  console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
