#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_cosmocinema — le quattro scene di cinema cosmico

   PERCHE' QUESTO BANCO ESISTE
   Le scene sono belle perché calcolano: qui i calcoli si confrontano con valori
   noti (deflessione della luce, luminosità di Eddington, raggio di Strömgren…),
   le formule scritte dall'utente si provano anche con testi ostili, e lo scontro
   di galassie deve conservare ciò che la fisica conserva. Poi le quattro scene
   si montano davvero, in 3D, sul formato di un telefono.

   USO   node tools/banchi/test_cosmocinema.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      trovato: ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, rel) { if (Math.abs(v - a) <= Math.abs(a) * rel) { ok++; console.log('  ✓ ' + d + '  → ' + (+v).toPrecision(6)); } else { ko++; console.log('  ✗ ' + d + '  atteso ' + a + ' trovato ' + v); } }
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const nuova = async (sez) => { const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); pg.setDefaultTimeout(90000); pg.on('pageerror', e => errs.push(sez + ': ' + e.message.slice(0, 200))); await pg.addInitScript(() => { window.BSI_CINEMA_N = 1500; try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} }); await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 }); await pg.waitForFunction(() => !!(window.BSICinema && window.BSICinema.K.gruppo && window.BSISpectraLive && window.BSIScopri), null, { timeout: 90000 }); return pg; };
  const pg = await nuova('conti');
  console.log('── I conti, contro valori noti ──');
  const R = await pg.evaluate(() => { const C = BSICinema, K = C.K, o = {}, vera = r => 3 * r.M * r.h2 / Math.pow(r.r, 4); o.st = K.stromgren(1e49, 100); o.ed = K.eddington(1e9); o.pa = K.pasto(K.eddington(1e9), 0.1); o.sa = K.salpeter(1, 0.1); o.su = K.superluminale(5, 11.54);
    o.de = K.raggio(20, 1, vera, 500).angolo; o.dentro = [K.raggio(5.0, 1, vera).dentro, K.raggio(5.4, 1, vera).dentro]; o.dritta = K.raggio(8, 0, () => 0).angolo; let a = 4.5, z = 6; for (let i = 0; i < 24; i++) { const m = (a + z) / 2; if (K.raggio(m, 1, vera, 400).dentro) a = m; else z = m; } o.bc = a; o.giri = K.giri(100, 9.81); o.g = K.gDisco(6, 0); o.ma = K.marea(1e8, 2, 2);
    const f = (s, n, v) => { try { const r = C.formula(s, n); if (r.errore) return 'errore'; const h = r.f || r.js || r; return +h(v).toFixed(6); } catch (e) { return 'errore'; } }; o.fo = [f('3*M*h2/r^4', ['r', 'M', 'h2'], { r: 2, M: 1, h2: 4 }), f('sqrt(M/r^3)', ['r', 'M'], { r: 4, M: 1 }), f('2^3^2', ['r'], { r: 1 }), f('-r^2', ['r'], { r: 3 })]; o.ko = ['alert(1)', 'r;r', 'r+', 'window', '(r', 'q*2', 'r.constructor', '""'].map(s => f(s, ['r'], { r: 2 }));
    const P = K.gruppo('quattro', 400, { attrito: 0, urti: 0 }), E0 = K.gruppoEnergia(P); for (let i = 0; i < 200; i++) K.gruppoPasso(P, 0.005); o.en = Math.abs((K.gruppoEnergia(P) - E0) / E0); o.mo0 = Math.hypot(...K.gruppoMoto(P)); const Q = K.gruppo('quattro', 400), E1 = K.gruppoEnergia(Q); for (let i = 0; i < 250; i++) K.gruppoPasso(Q, 0.01); o.mo1 = Math.hypot(...K.gruppoMoto(Q)); o.perde = K.gruppoEnergia(Q) < E1; o.fin = [...Q.p].every(isFinite); o.uguali = (() => { const x = K.gruppo('intruso', 200), y = K.gruppo('intruso', 200); for (let i = 0; i < 40; i++) { K.gruppoPasso(x, 0.01); K.gruppoPasso(y, 0.01); } return x.p.every((v, i) => v === y.p[i]); })(); return o; });
  circa('Strömgren: 10⁴⁹ fotoni/s in 100 atomi/cm³ (pc)', 3.15, R.st, 0.01); circa('luce a 20 M: 4M/b + 15π/4·(M/b)² + 128/3·(M/b)³', 4 / 20 + 15 * Math.PI / 4 / 400 + 128 / 3 / 8000, R.de, 0.03); /* il raggio parte da 400 M, non dall'infinito: b all'infinito = b/√(1 − 2M/D) */ circa('ombra: parametro d\'impatto critico 3√3', 3 * Math.sqrt(3), R.bc / Math.sqrt(1 - 2 / 400), 0.003); att('b = 5,0 cade, b = 5,4 scappa', 'true,false', R.dentro.join()); vero('senza massa la luce va dritta', Math.abs(R.dritta) < 1e-9);
  circa('Eddington: 10⁹ Soli (luminosità solari)', 3.28e13, R.ed, 0.01); circa('gas che cade ogni anno (Soli)', 22.2, R.pa, 0.02); circa('tempo di Salpeter (milioni di anni)', 50, R.sa, 0.02); circa('getto a Γ = 5: velocità apparente massima βΓ', Math.sqrt(24), R.su, 1e-3); circa('stazione di 100 m a 1 g (giri/min)', 2.99, R.giri, 0.01); circa('disco a 6 M visto dall\'alto: 1/(1+z)', Math.SQRT1_2, R.g, 1e-9);
  att('formule scritte a mano: valori e precedenze', '0.75,0.125,512,-9', R.fo.join()); att('testi ostili o sbagliati respinti', 'errore', [...new Set(R.ko)].join()); vero('scontro senza attrito: energia conservata entro lo 0,5% (' + (R.en * 100).toFixed(3) + '%)', R.en < 0.005); vero('quantità di moto nulla, con e senza attrito', R.mo0 < 1e-9 && R.mo1 < 1e-9); vero('con l\'attrito l\'energia cala', R.perde); vero('nessuna particella si perde', R.fin); vero('stesso inizio, stesso scontro', R.uguali);

  console.log('\n── Le quattro scene, su un telefono ──');
  const SC = [['snubeism', '🏛 Pilastri'], ['sastrobh', '🧩 Costruisci'], ['sastrobh', '💫 Nasce'], ['sastrogal', '🌠 Quattro']];
  await Promise.all([[0, 1], [2, 3]].map(async L => { for (const i of L) { const [s, n] = SC[i], p = i < 2 ? (L.p = L.p || await nuova(n)) : (L.p = L.p || pg); await p.evaluate(([s, n]) => BSIFisica.vai(s, n), [s, n]); let r; try { await p.waitForFunction(s => [...document.querySelectorAll('#' + s + ' div')].some(x => x._q && x.offsetParent), s, { timeout: 60000 }); await p.waitForTimeout(3000); r = await p.evaluate(async s => { const d = [...document.querySelectorAll('#' + s + ' div')].find(x => x._q && x.offsetParent), S = d._q.S, c = S.ren.domElement, o = []; d._q.disegna(); const m = document.createElement('canvas'); m.width = 60; m.height = 45; const q = m.getContext('2d'); q.drawImage(c, 0, 0, 60, 45); const z = q.getImageData(0, 0, 60, 45).data, v = new Set(); let l = 0; for (let k = 0; k < z.length; k += 4) { v.add(z[k] + ',' + z[k + 1] + ',' + z[k + 2]); l += z[k] + z[k + 1] + z[k + 2]; } if (v.size < 40) o.push('immagine vuota (' + v.size + ')'); if (l / 2700 > 600) o.push('tutta bianca'); const pan = d.querySelector('.bsiFX-pannello'), dx = d.querySelector('.bsiCI-dx'); if (dx.getBoundingClientRect().top > pan.getBoundingClientRect().top) o.push('scena sotto i comandi'); if (document.documentElement.scrollWidth > innerWidth + 1) o.push('sborda');
          for (const x of d.querySelectorAll('input[type=range]')) for (const e of [x.min, x.max]) { x.value = e; x.dispatchEvent(new Event('input', { bubbles: true })); } await new Promise(r => setTimeout(r, 300)); if (/NaN|undefined|Infinity/.test(d.innerText)) o.push('numeri rotti'); if (!d.querySelector('details')) o.push('manca la teoria'); return o.join('; '); }, s); } catch (e) { r = 'non parte: ' + e.message.slice(0, 120); } att(n, '', r); } }));
  att('nessun errore JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
