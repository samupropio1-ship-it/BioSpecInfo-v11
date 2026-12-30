#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_vive — 🎬 le sezioni in movimento (v357)

   1) i conti delle scene contro valori noti o un secondo metodo;
   2) la copertura: ogni sezione ha una scena, apre il catalogo o è dichiarata
      senza (strumenti che non parlano di scienza); nessun rimando a vuoto;
   3) ogni scena, in italiano e in inglese, si monta, si muove e dice i suoi valori,
      anche con i cursori agli estremi e tutti i tasti premuti;
   4) su un telefono il tasto apre il riquadro nella sezione, niente sborda, si chiude.

   USO   node tools/banchi/test_vive.js     (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra) : '')); } }
function circa(d, atteso, avuto, tol) { vero(d + '  → ' + (+avuto).toPrecision(6) + ' (atteso ' + atteso + ' ± ' + tol + ')', Math.abs(avuto - atteso) <= tol, avuto); }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] }), err = [];
  async function pagina(largo, alto, lingua) {
    const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: largo, height: alto }, isMobile: largo < 500, hasTouch: largo < 500 })).newPage();
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|^Access to fetch at 'https:[^']+' from origin .* blocked by CORS|favicon|wasm|ArrayBuffer/.test(m.text())) err.push(m.text().slice(0, 200)); });
    await p.addInitScript(l => { localStorage.setItem('bsi_guide_v3', '1'); }, lingua); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 });
    await p.waitForFunction(() => window.BSIVive && BSIVive.per && window.BSISpectraLive, null, { timeout: 60000 }); await p.waitForTimeout(1000); return p;
  }
  const p = await pagina(1200, 900);

  console.log('── I conti ──');
  const r = await p.evaluate(() => { const K = BSIVive.K, o = {};
    o.meta = K.titola(0.1, 25, 4.76, 0.1, 12.5); o.eq = K.titola(0.1, 25, 4.76, 0.1, 25); o.forte = [K.titola(0.1, 25, null, 0.1, 0), K.titola(0.1, 25, null, 0.1, 25)];
    o.pI = Object.keys(K.AA).map(k => K.pI(k)); o.somma = Math.max(...[1, 5, 9, 13].map(x => Math.abs(1 - K.frazioni([2.15, 7.2, 12.35], x).reduce((a, c) => a + c, 0))));
    o.cop = [4, 5, 6, 7, 8].map(n => { let m = 1e9; for (let j = 0; j < 5; j++) { const q = K.coppie.nuovo(n); for (let i = 0; i < 4000; i++) K.coppie.passo(q, 0.05); m = Math.min(m, K.coppie.energia(q)); } return m; });
    o.sim = [['h2o', 2], ['nh3', 3], ['bf3', 3], ['xef4', 4], ['c6h6', 6]].map(m => { let z = 0; for (let i = 1; i <= m[1]; i++) z = Math.max(z, K.scarto(m[0], 2 * Math.PI * i / m[1])); return [z, K.scarto(m[0], Math.PI / m[1])]; });
    o.mad = K.madelung(8); o.ret = K.reticolare(o.mad, 2.82e-10, 8); o.beta = K.beta(16).atp; o.pen = [0, 1, 2, 3].map(k => { const m = K.pentosiMosse(k); return m.map(x => x.length).join() === K.pentosi[k][0].join() && new Set(m.flat()).size === 15; });
    o.auc = K.auc(0.9, 9); o.st = [K.stenosi(0), K.stenosi(0.5)]; o.lisi = K.globulo.lisi; o.fp = Object.keys(K.SOL).map(k => [K.fiamma(k, K.SOL[k][3]), K.SOL[k][5]]); o.iso = [K.co2(13.00335, 15.9949), K.co2(12, 17.99916)]; o.noe = [K.noe(1e-12, 500), K.noe(1e-6, 500), K.noe(Math.sqrt((1 + Math.sqrt(5) * 0 + 0.25) / 1) / (2 * Math.PI * 5e8), 500)]; o.volo = K.volo(400, 20000, 1) / K.volo(100, 20000, 1);
    let mi = 0; for (let i = 0; i <= 40000; i++) { const x = i * 0.001; mi = Math.max(mi, K.bateman(1.2, 0.17, 1, x)); } o.bat = [mi, K.bateman(1.2, 0.17, 1, K.tmax(1.2, 0.17))]; let c = 0, h = 0.001, A = 1, B = 0; for (let i = 0; i < 5000; i++) { const dA = -1.2 * A, dB = 1.2 * A - 0.17 * B; A += dA * h; B += dB * h; } o.eul = [B, K.bateman(1.2, 0.17, 1, 5)];
    o.ris = [K.riscalda(0).T, K.riscalda(83.6 + 334 / 2), K.riscalda(83.6 + 334 + 418 + 2257).v]; o.logD = K.logD(3, 4, 7); const pt = [[1, 3.1], [2, 5], [3, 6.9], [4, 9]]; o.retta = K.retta(pt); let q = [[0, 0], [0, 1], [5, 5], [5, 6]].map(a => a.concat(0)), z = [[0, 0], [0, 1]], J = 1e9, sc = true; for (let i = 0; i < 6; i++) { const w = K.kmedie.passo(q, z); if (w.J > J + 1e-12) sc = false; J = w.J; z = w.c; } o.km = [J, sc]; o.mem = [K.memoria(1, [], 0.9, 1), K.memoria(20, [1, 3, 7], 0.9, 2.3) > K.memoria(20, [], 0.9, 1)]; return o; });
  circa('titolazione: a metà pH = pKa', 4.76, r.meta, 0.01); circa('titolazione: pH equivalente dell’acetico 0,1 M', 8.73, r.eq, 0.01); circa('acido forte 0,1 M', 1, r.forte[0], 0.001); circa('acido forte al punto equivalente', 7, r.forte[1], 0.001);
  [5.97, 3.22, 7.59, 9.74].forEach((v, i) => circa('punto isoelettrico ' + ['glicina', 'glutammato', 'istidina', 'lisina'][i], v, r.pI[i], 0.015)); vero('le frazioni delle specie sommano a uno', r.somma < 1e-12, r.somma);
  [3.674235, 6.474691, 9.985281, 14.452977, 19.675288].forEach((v, i) => circa('coppie: energia minima con ' + (i + 4) + ' (problema di Thomson)', v, r.cop[i], 1e-4));
  vero('simmetria: ogni molecola torna su se stessa a ogni passo del suo asse, e a metà no', r.sim.every(x => x[0] < 1e-9 && x[1] > 0.1), r.sim);
  circa('costante di Madelung di NaCl', 1.747565, r.mad, 5e-5); circa('energia reticolare di NaCl (kJ/mol, Born–Landé)', 753, r.ret, 3); circa('ATP netti dal palmitato', 106, r.beta, 0); vero('pentosi: quindici carboni a ogni passaggio, nelle misure giuste', r.pen.every(Boolean), r.pen);
  circa('interazione: AUC ×5,26 con fm 0,9 e I/Ki 9', 5.263, r.auc, 0.001); circa('vaso aperto: flusso pieno', 1, r.st[0], 1e-9); circa('vaso al 50%: flusso (somma indipendente)', (() => { let S = 0, n = 20000; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, d = Math.abs(x - 0.5), R = d > 0.2 ? 1 : 1 - 0.25 * (1 + Math.cos(Math.PI * d / 0.2)); S += 1 / R ** 4; } return +(n / S).toFixed(5); })(), r.st[1], 1e-3); circa('globulo: volume della sfera con la stessa area', 147.5, 94 * r.lisi, 0.3);
  vero('punti di infiammabilità calcolati entro 10 °C dalla tabella', r.fp.every(x => Math.abs(x[0] - x[1]) < 10), r.fp); const gCO2 = (c, o) => Math.sqrt((1 / o + 2 / c) / (1 / 15.9949 + 2 / 12)); circa('¹³CO₂: stiramento, contro il rapporto delle masse', (2349 * gCO2(13.00335, 15.9949)).toFixed(3), r.iso[0].asi, 0.01); circa('¹³CO₂: piegamento, contro il rapporto delle masse', (667 * gCO2(13.00335, 15.9949)).toFixed(3), r.iso[0].pie, 0.01); circa('C¹⁸O₂: piegamento, contro il rapporto delle masse', (667 * gCO2(12, 17.99916)).toFixed(3), r.iso[1].pie, 0.01);
  circa('NOE: molecola piccola', 0.5, r.noe[0], 1e-3); circa('NOE: molecola grande', -1, r.noe[1], 1e-3); circa('NOE: si annulla a ωτ = √5/2', 0, r.noe[2], 1e-3); circa('tempo di volo: massa ×4, tempo ×2', 2, r.volo, 1e-9);
  circa('compressa: il massimo è a tmax', r.bat[0].toFixed(5), r.bat[1], 1e-5); circa('compressa: formula contro integrazione numerica', r.eul[0].toFixed(3), r.eul[1], 2e-3); vero('riscaldamento: parte da −40, si ferma a 0 e finisce di bollire', r.ris[0] === -40 && r.ris[1].T === 0 && Math.abs(r.ris[1].l - 0.5) < 1e-9 && r.ris[2] > 0.9999, r.ris);
  circa('log D di un acido tre unità sopra il pKa', -0.0004, r.logD, 1e-3); circa('retta ai minimi quadrati: pendenza', 1.96, r.retta.m, 1e-9); circa('retta: intercetta', 1.1, r.retta.q, 1e-9); vero('k-medie: la somma delle distanze non sale mai e trova i due gruppi', r.km[1] && Math.abs(r.km[0] - 1) < 1e-9, r.km); vero('memoria: un terzo dopo un giorno, e i ripassi aiutano', Math.abs(r.mem[0] - 0.33) < 0.01 && r.mem[1], r.mem);

  console.log('\n── La copertura ──');
  const c = await p.evaluate(() => { const V = BSIVive, S = [...document.querySelectorAll('.section')].map(s => s.id), T = V.tutte(), id = new Set(T.map(x => x.id)); return { n: S.length, scene: T.length, nuove: V.ORDINE.length, buchi: S.filter(s => !V.per(s).length && !V.CATALOGO[s] && !V.SENZA[s]), rotti: Object.values(V.EXTRA).flat().filter(x => !id.has(x)), ignote: [...new Set(V.ORDINE.flatMap(i => V.SCENE[i].sez).concat(Object.keys(V.EXTRA), Object.keys(V.CATALOGO), Object.keys(V.SENZA)))].filter(s => S.indexOf(s) < 0), doppi: T.length - id.size, testi: V.ORDINE.filter(i => { const d = V.SCENE[i]; return !(d.nome[0] && d.nome[1] && d.nota[0].length > 80 && d.nota[1].length > 80 && d.fonte[0] && d.fonte[1] && d.testo); }) }; });
  vero('nessuna sezione dimenticata (' + c.n + ' sezioni, ' + c.scene + ' scene, ' + c.nuove + ' nuove)', c.buchi.length === 0, c.buchi); vero('nessun rimando a una scena che non c’è', c.rotti.length === 0, c.rotti); vero('nessuna sezione inesistente nelle tabelle', c.ignote.length === 0, c.ignote); vero('nessuna scena doppia', c.doppi === 0); vero('ogni scena nuova ha nome, spiegazione e fonte nelle due lingue', c.testi.length === 0, c.testi);

  console.log('\n── Le scene ──');
  async function giro(pg, lingua) {
    const g = await pg.evaluate(async lingua => { const out = []; for (const id of BSIVive.ORDINE) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;left:0;width:360px;background:#000;z-index:99999'; document.body.appendChild(d); const x = { id }; try { const s = BSIScoperte.monta(BSIVive.SCENE[id], d), cv = d.querySelector('canvas'), q = cv.getContext('2d'); const foto = () => { const a = q.getImageData(0, 0, cv.width, cv.height).data; let h = 0, col = new Set(); for (let i = 0; i < a.length; i += 44) { h = (h * 31 + a[i] + a[i + 1] * 3 + a[i + 2] * 7) | 0; if (i % 1100 === 0) col.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); } return [h, col.size]; };
      await new Promise(r => setTimeout(r, 260)); const a = foto(); await new Promise(r => setTimeout(r, 260)); const b2 = foto(); x.muove = a[0] !== b2[0]; x.colori = Math.max(a[1], b2[1]); const I = [...d.querySelectorAll('input[type=range]')]; for (const e of ['min', 'max']) { I.forEach(i => { i.value = i[e]; i.dispatchEvent(new Event('input')); }); await new Promise(r => setTimeout(r, 90)); x[e] = d.querySelector('.bsiFX-pannello').textContent; } [...d.querySelectorAll('.bsiFX-pannello button')].forEach(k => k.click()); await new Promise(r => setTimeout(r, 90)); x.fine = d.querySelector('.bsiFX-pannello').textContent; x.vivo = s.ctl.stato().finita !== true; x.w = d.scrollWidth; s.ctl.ferma(); } catch (e) { x.err = String(e); } d.remove(); out.push(x); } return out; }, lingua);
    vero(lingua + ': ogni scena si muove e disegna', g.every(x => !x.err && x.muove && x.colori > 5 && x.vivo), g.filter(x => x.err || !x.muove || !(x.colori > 5) || !x.vivo)); vero(lingua + ': nessun NaN né undefined, nemmeno agli estremi', g.every(x => !/NaN|undefined|Infinity/.test(x.min + x.max + x.fine)), g.filter(x => /NaN|undefined|Infinity/.test(x.min + x.max + x.fine)).map(x => x.id)); vero(lingua + ': niente sborda a 360 px', g.every(x => x.w <= 361), g.filter(x => x.w > 361).map(x => x.id)); return g;
  }
  const it = await giro(p, 'italiano'); await p.close();

  console.log('\n── Sul telefono ──');
  const m = await pagina(390, 844);
  for (const [s, id] of [['stitr', 'titola'], ['sbeta', 'betaox'], ['sfismecc', 'galileo'], ['sdashboard', 'titola']]) {
    await m.evaluate(s => BSISpectraLive.calcolo.apriSezione(s), s); await m.waitForFunction(s => { const x = document.querySelector('#' + s + ' .bsiVV-avvia'); return x && x.offsetParent; }, s, { timeout: 15000 }).catch(() => {});
    const x = await m.evaluate(async s => { const k = document.querySelector('#' + s + ' .bsiVV-avvia'); if (!k) return null; k.click(); await new Promise(r => setTimeout(r, 900)); for (let i = 0; i < 40 && document.documentElement.scrollWidth > 390; i++) await new Promise(r => setTimeout(r, 100)); /* la sezione finisce di aprirsi */ const v = document.querySelector('#' + s + ' .bsiVV'), o = v && { sc: (v.querySelector('[aria-pressed=true]') || { getAttribute() {} }).getAttribute('data-scena'), w: document.documentElement.scrollWidth, tela: !!v.querySelector('canvas') && v.querySelector('canvas').offsetHeight > 100, alto: k.offsetHeight, voci: v.querySelectorAll('[data-scena]').length }; k.click(); o && (o.chiuso = !document.querySelector('#' + s + ' .bsiVV')); return o; }, s);
    vero(s + ': il tasto apre «' + id + '», niente sborda, si richiude', x && x.sc === id && x.w <= 390 && x.tela && x.alto >= 40 && x.chiuso, x);
  }
  const cat = await m.evaluate(async () => { BSIVive.apri('sdashboard'); const v = document.querySelector('#sdashboard .bsiVV'), i = v.querySelector('input[type=search]'); i.value = 'tampone'; i.dispatchEvent(new Event('input')); const n = [...v.querySelectorAll('.lista button')].filter(b => b.style.display !== 'none').length, tot = v.querySelectorAll('.lista button').length; BSIVive.chiudi('sdashboard'); return [n, tot]; }); vero('il catalogo cerca (' + cat.join(' su ') + ')', cat[0] >= 1 && cat[0] < 15 && cat[1] === c.scene, cat);
  const lin = await m.evaluate(() => { if (window.BSILingue && BSILingue.imposta) { BSILingue.imposta('en'); return 1; } document.documentElement.lang = 'en'; localStorage.setItem('bsi_lang', 'en'); document.dispatchEvent(new CustomEvent('bsi-lingua')); return 2; }); await m.waitForTimeout(500);
  const en = await m.evaluate(() => BSIFisica.t('it', 'en')); if (en === 'en') { const g = await giro(m, 'inglese'); vero('in inglese i testi cambiano davvero', g.every((x, i) => x.min !== it[i].min), g.filter((x, i) => x.min === it[i].min).map(x => x.id)); } else vero('la lingua inglese si attiva (' + lin + ')', false, en);
  vero('nessun errore JavaScript', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
