#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_maestri — i lavori originali nelle sezioni e le sei schede nuove del tempo

   PERCHE' QUESTO BANCO ESISTE
   Una citazione sbagliata non si vede: sta lì e sembra un dato. Il banco controlla
   che ogni voce sia completa e con una fonte, che ogni sezione con teoria abbia
   almeno un lavoro, e RICALCOLA qui, con formule scritte da capo, le risposte
   numeriche più importanti e i numeri di Einstein, Thorne, Fermi, Feynman e Hawking.

   USO   node tools/banchi/test_maestri.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      trovato: ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, rel) { if (Math.abs(v - a) <= Math.abs(a) * rel) { ok++; console.log('  ✓ ' + d + '  → ' + (+v).toPrecision(5)); } else { ko++; console.log('  ✗ ' + d + '  atteso ' + a + ' trovato ' + v); } }
const c = 299792458, G = 6.6743e-11, h = 6.62607015e-34, hb = h / 2 / Math.PI, k = 1.380649e-23, q = 1.602176634e-19, me = 9.1093837e-31, R = 8.314462618, MS = 1.98841e30, NA = 6.02214076e23, UA = 1.495978707e11, PI = Math.PI;
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(), errs = []; pg.setDefaultTimeout(60000); pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await pg.waitForFunction(() => !!(window.BSIMaestri && window.BSITeoriaDati && window.BSISpectraLive && window.BSITeoria), null, { timeout: 90000 });

  console.log('── Le voci ──');
  const D = await pg.evaluate(() => { const V = BSIMaestri.voci, m = [], ids = new Set(), doi = new Set(), tit = new Set();
    V.forEach(v => { const par = s => String(s).trim().split(/\s+/).length;
      ['id', 'autori', 'anno', 'titolo', 'rivista', 'sezioni', 'it', 'en'].forEach(k => { if (!v[k] || (k === 'anno' && typeof v[k] !== 'number')) m.push(v.id + ' ' + k); });
      if (ids.has(v.id)) m.push(v.id + ' id doppio'); ids.add(v.id); if (v.doi) { if (doi.has(v.doi.toLowerCase())) m.push(v.id + ' doi doppio'); doi.add(v.doi.toLowerCase()); if (!/^10\.\d{4,9}\/\S+$/.test(v.doi)) m.push(v.id + ' doi malformato'); } else if (!/^https?:\/\//.test(v.url)) m.push(v.id + ' senza fonte');
      const T = v.titolo.toLowerCase(); if (tit.has(T)) m.push(v.id + ' titolo doppio'); tit.add(T);
      if (par(v.it) < 55 || par(v.it) > 130 || par(v.en) < 50 || par(v.en) > 135) m.push(v.id + ' lunghezza ' + par(v.it) + '/' + par(v.en)); if (/[<>]/.test(v.it + v.en)) m.push(v.id + ' HTML');
      v.sezioni.forEach(s => { if (!document.getElementById(s)) m.push(v.id + ' sezione ' + s); });
      if (v.formula && v.formula.length !== 3) m.push(v.id + ' formula'); if (v.prova && (v.prova.length !== 6 || typeof v.prova[2] !== 'number' || !isFinite(v.prova[2]))) m.push(v.id + ' prova'); });
    const T = Object.keys(BSITeoriaDati), au = V.map(v => v.autori).join('|'); return { n: V.length, m: m.join('; '), scoperte: T.filter(s => !BSIMaestri.per(s).length).join(','), t: T.length, au, P: V.filter(v => v.prova).map(v => [v.id, v.prova[2]]), email: /@gmail|drive\.google|\/tmp\//.test(JSON.stringify(V)) }; });
  console.log('    voci: ' + D.n + ', con domanda numerica: ' + D.P.length); vero('almeno 150 lavori', D.n >= 150); att('voci incomplete, doppie o senza fonte', '', D.m); att('sezioni con teoria senza un maestro (su ' + D.t + ')', '', D.scoperte); att('nessun dato personale o percorso', false, D.email);
  [['Einstein', 6], ['Fermi', 3], ['Feynman', 4], ['Hawking', 4], ['Thorne', 4], ['Tyson', 2], ['Penrose', 2], ['Noether', 1], ['Pauling', 1], ['Curie', 1]].forEach(([n, min]) => vero(n + ': almeno ' + min, D.au.split('|').filter(a => a.includes(n)).length >= min));

  console.log('\n── Le risposte numeriche, ricalcolate da capo ──');
  const P = Object.fromEntries(D.P), E0 = 8.8541878128e-12, trova = s => { const K = Object.keys(P).filter(x => x.startsWith(s)); if (K.length !== 1) { ko++; console.log('  ✗ voce non trovata: ' + s); return NaN; } return P[K[0]]; };
  const C = [['einstein-1905-relativita', 1 / 0.6], ['einstein-1905-massa', 1e-3 * c * c], ['einstein-1916', 6 * PI * G * MS / (c * c * 0.3871 * UA * (1 - 0.2056 ** 2)) * 36525 / 87.969 * 206264.8], ['einstein-rosen', 2 * PI * 2 * G * MS / c / c / 1e3], ['morris-thorne-1988', c ** 4 / (8 * PI * G) / 1e6], ['hawking-1974', hb * c ** 3 / (8 * PI * G * MS * k)], ['hawking-1975', 5120 * PI * G * G * 1e36 / (hb * c ** 4) / 3.15576e7],
    ['penrose-1965', PI * G * 10 * MS / c ** 3 * 1e3], ['schwarzschild', 2 * G * MS / c / c / 1e3], ['bekenstein', 4 * PI * G * MS * MS / (hb * c)], ['eht', 2 * Math.sqrt(27) * G * 6.5e9 * MS / c / c / (16.8 * 3.0857e22) * 206264.8 * 1e6], ['ligo-virgo', 3 * MS * c * c], ['hewish', 3 * PI / G / 0.033 ** 2], ['planck-2018', 3 * (67.4e3 / 3.0857e22) ** 2 / (8 * PI * G)], ['saha', (() => { const S = (2 * PI * me * k * 1e4 / h / h) ** 1.5 * Math.exp(-13.598 * q / k / 1e4) / 1e20; return (-S + Math.sqrt(S * S + 4 * S)) / 2; })()],
    ['mayor', Math.cbrt(G * 1.1 * MS * (4.23 * 86400) ** 2 / 4 / PI / PI) / UA], ['dyson', 4 * G * MS / c / c / 6.957e8 * 206264.8], ['connes', hb / k / 300], ['bateman', Math.log(65.94 / 6.007) / (Math.LN2 / 6.007 - Math.LN2 / 65.94)], ['kepler', (() => { let E = PI / 2; for (let i = 0; i < 50; i++) E = PI / 2 + 0.0934 * Math.sin(E); return E * 180 / PI; })()], ['williams', 1.22 * 606e-9 / 2.4 * 206264.8],
    ['feynman-forze', q * q / (4 * PI * E0 * 0.741e-10 ** 2) * 1e9], ['feynman-cammini', 0.5 * me * 1e6 * 1e-9 / hb], ['einstein-fotoelettrico', h * c / 400e-9 / q - 2.28], ['einstein-browniano', Math.sqrt(2 * k * 290 / (6 * PI * 1.35e-3 * 0.5e-6) * 60) * 1e6], ['einstein-emissione', 1 / (Math.exp(h * c / 500e-9 / k / 5800) - 1)], ['fermi-statistica', hb * hb / 2 / me * (3 * PI * PI * 8.49e28) ** (2 / 3) / q], ['fermi-pasta', 2 * Math.sin(PI / 64)], ['heisenberg', hb / (2 * me * 1e-10) / 1e3], ['born', 1 / 3 - Math.sin(2 * PI / 3) / 2 / PI],
    ['onsager', 2 / Math.log(1 + Math.SQRT2)], ['lorenz', 10 * (10 + 8 / 3 + 3) / (10 - 8 / 3 - 1)], ['shannon', 1 + 0.1 * Math.log2(0.1) + 0.9 * Math.log2(0.9)], ['tetrode', R * (Math.log(k * 298.15 / 1e5 * (2 * PI * 39.948 * 1.66053907e-27 * k * 298.15 / h / h) ** 1.5) + 2.5)], ['bragg', Math.asin(1.5406 / 5.64) * 180 / PI], ['eyring', k * 298.15 / h * Math.exp(-80000 / R / 298.15)], ['fukui', 0.8 * Math.sin(2 * PI / 5) ** 2], ['griffith', Math.sqrt(2 * 62e9 * 0.54 / PI / 1e-6) / 1e6], ['foucault', 360 / 23.9345 * Math.sin(48.85 * PI / 180)], ['vanderwaals', 8 * 0.364 / 27 / R / 4.267e-5], ['kohn', -0.75 * Math.cbrt(3 * 3 / (4 * PI * 8) / PI)]];
  C.forEach(([s, a]) => circa(s, a, trova(s), 0.006));

  console.log('\n── Il tempo: Einstein, Thorne, Hawking, Fermi, Feynman ──');
  const T = await pg.evaluate(() => { const K = BSIFisica.calcolo.tempoMaestri, r = K.isco(1.3e-14); return { sole: K.tempHawking(1.98841e30), vita: K.vitaBuco(1.98841e30) / 3.15576e7, inv: K.vitaBuco(K.massaPerVita(1e17)), i0: K.isco(1), r0: K.ritmoOrbita(6, 1), i998: K.isco(0.002), film: 1 / K.ritmoOrbita(r, 1.3e-14) / 8766, fuori: K.ritmoOrbita(1.2, 1), sf: K.sfasamento(0.6, 10), mu: K.vitaFermi(0.1056583755), tau: K.vitaFermi(1.77686), tubo: K.tubo(9.1093837e-31, 1e-9), fase: K.fase(9.1093837e-31, K.tubo(9.1093837e-31, 1e-9), 1e-9) }; });
  circa('Hawking: temperatura di un buco nero solare (K)', 6.17e-8, T.sole, 0.002); circa('Hawking: evaporazione in anni', 2.1e67, T.vita, 0.01); circa('massa e durata: una è l\'inversa dell\'altra', 1e17, T.inv, 1e-9);
  circa('Kerr senza rotazione: ISCO = 6', 6, T.i0, 1e-9); circa('e il ritmo è √½', Math.SQRT1_2, T.r0, 1e-9); circa('ISCO per a = 0,998', 1.237, T.i998, 0.001); circa('Interstellar: un\'ora = 7 anni con 1 − a = 1,3·10⁻¹⁴', 7, T.film, 0.02); att('dentro l\'orbita dei fotoni non c\'è orbita', 0, T.fuori);
  circa('Thorne: sfasamento a 0,6 c in 10 anni', 2, T.sf, 1e-9); circa('Fermi: muone (misurato 2,19698 µs)', 2.19698e-6, T.mu, 0.006); circa('Fermi: tau × 17,82% (misurato 2,903·10⁻¹³ s)', 2.903e-13, T.tau * 0.1782, 0.006); circa('Feynman: tubo di un elettrone in 1 ns (m)', 4.264e-7, T.tubo, 0.001); circa('Feynman: al bordo la fase è π', PI, T.fase, 1e-9);

  console.log('\n── Numeri scritti da chi studia e formule ──');
  const N = await pg.evaluate(() => { const M = BSIMaestri, d = s => { const x = document.createElement('div'); x.appendChild(M.formula(s)); return x.innerHTML; }; return { n: ['6,17e-8', '6.17·10^-8', '6,17 x 10^-8', '−3,4', '10^5', 'ciao', ''].map(M.leggiNumero).join(' '), g: [M.giusto(6.1e-8, 6.17e-8), M.giusto(5e-8, 6.17e-8), M.giusto(-3.4, 3.4)].join(), f: [d('T = ħc³/(8πGMk_B)'), d('(2πm_ek_BT)^{3/2}'), d('x_{i+1}'), d('GM/c^2'), d('P_acc = 1'), d('C_dA'), d('a<b_1')].join(' | ') }; });
  att('virgole, punti e potenze di dieci', '6.17e-8 6.17e-8 6.17e-8 -3.4 100000 NaN NaN', N.n); att('tolleranza del 3%, segno compreso', 'true,false,false', N.g);
  att('indici e apici', 'T = ħc³/(8πGMk<sub>B</sub>) | (2πm<sub>e</sub>k<sub>B</sub>T)<sup>3/2</sup> | x<sub>i+1</sub> | GM/c<sup>2</sup> | P<sub>acc</sub> = 1 | C<sub>d</sub>A | a&lt;b<sub>1</sub>', N.f);

  console.log('\n── Sulla pagina, telefono ──');
  for (const id of ['sastrobh', 'stempo', 'smm', 'smatgiochi']) { await pg.evaluate(i => BSISpectraLive.calcolo.apriSezione(i), id); await pg.waitForFunction(i => document.querySelector('#' + i + ' .bsiMA'), id, { timeout: 15000 }).catch(() => {});
    const r = await pg.evaluate(async i => { const A = ms => new Promise(r => setTimeout(r, ms)), d = document.querySelector('#' + i + ' .bsiMA'); if (!d) return null; d.open = true; await A(150); const L = [...d.querySelectorAll('.bsiMA-v')], x = L.find(v => BSIMaestri.NUM[v.dataset.id].prova); x.open = true; await A(150); const m = BSIMaestri.NUM[x.dataset.id], f = x.querySelector('form'); f.querySelector('input').value = String(m.prova[2]).replace('.', ','); f.requestSubmit(); return { n: L.length, uno: document.querySelectorAll('#' + i + ' .bsiMA').length, ok: /^✓/.test(x.querySelector('[aria-live]').textContent), link: !!x.querySelector('.bsiMA-cit a[href^="http"]'), largo: document.documentElement.scrollWidth <= innerWidth + 1 }; }, id);
    vero(id + ': riquadro unico, citazione, risposta riconosciuta', r && r.uno === 1 && r.ok && r.link && r.largo); }
  const n = await pg.evaluate(async () => { BSISpectraLive.calcolo.apriSezione('stempo'); const A = ms => new Promise(r => setTimeout(r, ms)); await A(600); const B = [...document.querySelectorAll('#stempo .bsiFX-schede button')], o = []; for (const x of B.slice(16, 22)) { x.click(); await A(700); const p = [...document.querySelectorAll('#stempo [role=tabpanel]')].find(y => y.style.display !== 'none'), C = [...p.querySelectorAll('canvas')]; o.push(C.length && C.every(k => { const q = k.getContext('2d'); if (!q) return true; /* le tele 3D si fotografano qui sotto */ const d = q.getImageData(0, 0, k.width, k.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 53) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size > 3; })); for (const c of p.querySelectorAll('input[type=range]')) for (const v of [c.min, c.max]) { c.value = v; c.dispatchEvent(new Event('input')); } if (/NaN|undefined|Infinity/.test(p.textContent)) o.push('NaN in ' + x.textContent); } return [B.length, o.join()]; });
  const tre = []; for (let i = 16; i < 22; i++) { await pg.evaluate(i => document.querySelectorAll('#stempo .bsiFX-schede button')[i].click(), i); await pg.waitForTimeout(900); const c = pg.locator('#stempo canvas.bsi3d-tela:visible').first(); if (!await c.count()) { tre.push('senza 3D'); continue; } await c.scrollIntoViewIfNeeded(); await pg.waitForTimeout(700); const f = (await c.screenshot(process.env.BSI_FOTO ? { path: process.env.BSI_FOTO + i + '.png' } : {})).toString('base64'); tre.push(await pg.evaluate(async f => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + f)).blob()), q = document.createElement('canvas'); q.width = im.width; q.height = im.height * 0.7 | 0; const c = q.getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, q.width, q.height).data, s = new Set(); for (let k = 0; k < d.length; k += 212) s.add(d[k] >> 3 << 10 | d[k + 1] >> 3 << 5 | d[k + 2] >> 3); return s.size > 25; }, f)); }
  att('le loro sei scene 3D si vedono sullo schermo', 'true,true,true,true,true,true', tre.join());
  att('ventiquattro schede del tempo; le sei nuove disegnano e reggono gli estremi', '24,true,true,true,true,true,true', n.join());
  const I = await pg.evaluate(async () => { BSIMaestri.indice('hawking'); const d = document.getElementById('bsiMAi'), a = d.querySelectorAll('.bsiMA-v').length; const i = d.querySelector('input'); i.value = 'zzzz'; i.dispatchEvent(new Event('input')); const z = d.querySelectorAll('.bsiMA-v').length; d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return [a >= 4, z, !!document.getElementById('bsiMAi')]; });
  att('indice: trova, non inventa, si chiude con Esc', 'true,0,false', I.join()); att('nessun errore JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
