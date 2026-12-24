#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_vivi — meccanismi vivi, dispense vive, universo, dati ChEMBL/PubMed

   PERCHE' QUESTO BANCO ESISTE
   Una freccia disegnata male non fa cadere niente: si vede e basta. Qui ogni
   stato di ogni meccanismo viene contato (ottetto, carica totale, m/z), le
   formule sono confrontate con valori fatti a mano, e le strutture dei farmaci
   sono confrontate con l'InChIKey che, tolti sali e cariche, coincideva con quella
   di ChEMBL (dati/inchikey-chembl.json, 24/12/2026) — non con la sola massa,
   che è uguale per gli isomeri ed è il motivo per cui sette strutture sbagliate
   erano passate inosservate.

   USO   node tools/banchi/test_vivi.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const ID = require('./dati/inchikey-chembl.json');
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      trovato: ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, e) { if (Math.abs(a - v) <= e) { ok++; console.log('  ✓ ' + d + '  → ' + (+v).toFixed(4)); } else { ko++; console.log('  ✗ ' + d + '  atteso ' + a + ' trovato ' + v); } }
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIUniverso && window.BSIChembl && window.BSIDispenseVive && window.BSISpectraLive && window.BSILab3D), null, { timeout: 60000 });

  await pg.evaluate(() => { if (!window.__rdkit && window.bsiLoadRDKit) window.bsiLoadRDKit(() => {}); }); await pg.waitForFunction(() => !!window.__rdkit, null, { timeout: 60000 }).catch(() => {});

  console.log('── Le frecce spostano gli elettroni giusti ──');
  const M = await pg.evaluate(() => { const V = BSIMeccanismiVivi; return V.MECC.map(m => { const S = V.stati(m), Q = [], e = []; S.forEach((s, i) => { let q = 0; for (const k in s.at) { const c = V.carica(s, k), n = V.elettroni(s, k), a = s.at[k]; q += c; if (c % 1 || a.lp < 0 || a.rad < 0 || n > (a.el === 'H' ? 2 : 8)) e.push(i + k + ' ' + c + ' ' + n); } for (const k in s.leg) if (s.leg[k] < 0 || s.leg[k] % 1) e.push(i + k + '=' + s.leg[k]); Q.push(q); ((m.fr || {})[i] || []).forEach(f => { const z = V.massa(s, f.ids); if (z !== f.m) e.push('m/z ' + z + '≠' + f.m); }); }); return { id: m.id, Q, e, eq: m.eq, fin: Object.entries(S[S.length - 1].leg).map(x => x.join(':')).sort().join(' ') }; }); });
  M.forEach(m => { vero(m.id + ': ottetto, ordini di legame e m/z in tutti gli stati ' + m.e.join(), !m.e.length); att(m.id + ': la carica totale non cambia', 1, new Set(m.Q).size); });
  att('undici meccanismi, cinque organici e sei di massa', 11, M.length);
  /* il prodotto finale, confrontato come molecola e non come disegno */
  const P = await pg.evaluate(async () => { const V = BSIMeccanismiVivi, R = window.__rdkit; if (!R) return null;
    const smi = (id, i, ids) => { const m = V.MECC.find(x => x.id === id), s = V.stati(m)[i]; const n = ids; let mb = '\n  BSI\n\n' + String(n.length).padStart(3) + String(Object.keys(s.leg).filter(k => k.split('|').every(z => n.includes(z))).length).padStart(3) + '  0  0  0  0  0  0  0  0999 V2000\n'; const ch = []; n.forEach((k, j) => { const a = s.at[k]; mb += '    0.0000    0.0000    0.0000 ' + a.el.padEnd(3) + ' 0  0  0  0  0  0  0  0  0  0  0  0\n'; const c = V.carica(s, k); if (c) ch.push([j + 1, c]); }); Object.keys(s.leg).forEach(k => { const w = k.split('|'); if (w.every(z => n.includes(z))) mb += String(n.indexOf(w[0]) + 1).padStart(3) + String(n.indexOf(w[1]) + 1).padStart(3) + String(s.leg[k]).padStart(3) + '  0\n'; }); ch.forEach(c => mb += 'M  CHG  1' + String(c[0]).padStart(4) + String(c[1]).padStart(4) + '\n'); const q = R.get_mol(mb + 'M  END\n'); return q ? q.get_smiles().replace(/\[H\]/g, '').replace(/\(\)/g, '') : 'ERR'; }, can = x => R.get_mol(x).get_smiles();
    return [['kolbe → acido salicilico', smi('kolbe', 4, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O1', 'K', 'Ka', 'Kb']), can('OC(=O)c1ccccc1O')], ['kolbe, intermedio cicloesadienonico', smi('kolbe', 2, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O1', 'K', 'Ka', 'Kb']), can('O=C1C=CC=CC1C(=O)[O-]')], ['aldolica → 3-idrossibutanale', smi('aldol', 3, ['Ca', 'C1', 'O1', 'C2', 'O2', 'M']), can('CC(O)CC=O')], ['saponificazione → acetato', smi('sapo', 3, ['Me', 'C1', 'O1', 'N']), can('CC(=O)[O-]')], ['E2 → etilene', smi('e2', 1, ['Ca', 'Cb']), can('C=C')], ['tropilio', smi('tropilio', 3, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Ch']), can('[CH+]1C=CC=CC=C1')], ['ione acilio → CO', smi('co', 1, ['C1', 'O']), can('[C-]#[O+]')]]; });
  vero('RDKit disponibile per il confronto', P); (P || []).forEach(p => att(p[0], p[2], p[1]));

  console.log('\n── Isotopi, FID, scambio: valori a mano ──');
  const D = await pg.evaluate(() => { const V = BSIDispenseVive, p = (f, m) => (V.picchi(f, 0).find(x => x.m === m) || { I: 0 }).I, f = V.fid([[5, 1]], 0.4, Math.PI / 2, 3.2, 1600), nu = []; for (let i = 0; i <= 400; i++) nu.push(3 + i * 0.01); const y = V.trasformata(f, nu), mx = Math.max(...y), su = nu.filter((v, i) => y[i] >= mx / 2), acc = {}; V.trasformata(f, nu, 700, acc); const y2 = V.trasformata(f, nu, 1600, acc);
    const s = (k, d) => { const mhz = 300, x = []; for (let i = 0; i <= 1600; i++) x.push(4.35 * mhz - 20 + i * 0.025); const z = V.spettroEtanolo(x, mhz, k, d); let n = 0; for (let i = 1; i < z.length - 1; i++) if (z[i] > z[i - 1] && z[i] >= z[i + 1] && z[i] > 0.01) n++; return n; }, c = (k, d) => { const x = []; for (let i = 0; i <= 1600; i++) x.push(3.44 * 300 - 20 + i * 0.025); const z = V.spettroEtanolo(x, 300, k, d); let n = 0; for (let i = 1; i < z.length - 1; i++) if (z[i] > z[i - 1] && z[i] >= z[i + 1] && z[i] > 0.01) n++; return n; };
    return { cl: p('C6H5Cl', 114), c1: p('C6H5Cl', 113), br: p('C2H5Br', 110), cl2: [p('CH2Cl2', 86), p('CH2Cl2', 88)], br3: [250, 252, 254, 256].map(m => p('CHBr3', m)), i: p('CH3I', 143), r: V.raggio(100, 1, 5000), max: nu[y.indexOf(mx)], fwhm: su[su.length - 1] - su[0], diff: Math.max(...y.map((v, i) => Math.abs(v - y2[i]))), oh: [s(0.1), s(5000), s(0.1, true)], ch2: [c(0.1), c(5000), c(0.1, true)], m: V.magnetizzazione(Math.PI / 2, 1, 0.5, 0.5), no: V.leggiFormula('C6H5Xx'), sub: V.picchi('C₆H₅Cl')[0].m }; });
  circa('clorobenzene M+2 / M = ³⁷Cl/³⁵Cl + ¹³C₂', 100 * (0.2424 / 0.7576) + 0.175, D.cl, 0.02); circa('clorobenzene M+1', 100 * (6 * 0.0107 / 0.9893 + 5 * 0.000115 / 0.999885), D.c1, 0.001); circa('bromoetano M+2', 100 * 0.4931 / 0.5069 + 0.012, D.br, 0.02);
  circa('diclorometano M+2: 2·0,320', 63.99, D.cl2[0], 0.03); circa('diclorometano M+4: 0,320²', 10.24, D.cl2[1], 0.03); att('bromoformio: 1:3:3:1 (M+2 e M+4 quasi uguali, M+2 il più alto)', true, Math.abs(D.br3[1] - 100) < 1e-9 && D.br3[2] > 96 && D.br3[2] < 100 && D.br3[0] > 33 && D.br3[0] < 36 && D.br3[3] > 30 && D.br3[3] < 33); circa('iodometano M+1: solo ¹³C e ²H', 1.116, D.i, 0.002);
  circa('settore: r(m/z 100, 1 T, 5 kV) = √(2·100u·5000/e)', 0.10181, D.r, 0.0001); circa('FID: la riga è alla frequenza giusta', 5, D.max, 0.011); circa('FID: larghezza 1/(πT₂) = 0,796 Hz', 0.7958, D.fwhm, 0.03); circa('FID: somma a pezzi = somma intera', 0, D.diff, 1e-9);
  att('OH dell\'etanolo: lento 3 righe, veloce 1, D₂O 0', '3,1,0', D.oh); att('CH₂: lento 8 righe, veloce 4, D₂O 4', '8,4,4', D.ch2); circa('M a 90°: Mxy dopo un T₂', Math.exp(-1), D.m.xy, 1e-9); circa('M a 90°: Mz dopo mezzo T₁', 1 - Math.exp(-0.5), D.m.z, 1e-9); att('formula sconosciuta rifiutata', 'null', D.no); att('formula con i pedici', 112, D.sub);

  console.log('\n── Topicità: gli esercizi con la risposta nota ──');
  const TP = await pg.evaluate(() => { const f = s => { const T = BSIDispenseVive.topicita(window.__rdkit, s); return !T ? 'ERR' : T.incerto ? 'incerto' : T.classi.length + ' ' + T.classi.reduce((a, c) => a + c.n, 0) + 'H ' + T.coppie.map(c => c.tipo[0]).join(''); }; return Object.fromEntries(['C', 'CC', 'CCC', 'CCCC', 'CC#C', 'CC#CC', 'CC(C)=C', 'C/C=C\\C', 'C/C=C/C', 'CC=C(C)C', 'CCCBr', 'CC(C)CBr', 'CC(C)(C)CBr', 'CCCl', 'CC=C', 'C[C@@H](O)CC', 'CCC(C)O', 'C1CCO1', 'BrCCCBr', 'BrC(Br)CCBr', 'BrC(Br)(Br)CC', 'BrCC(Br)CBr', 'CC(Br)C(Br)Br', 'Cc1ccccc1', 'Cc1ccc(Cl)cc1', 'Brc1cccc(Br)c1', 'CC1CO1', 'C[C@@H]1O[C@@H]1C', 'C[C@@H]1O[C@H]1C', 'CCC(OCC)OCC', 'CC(O)C(C)Cl', 'CC(C)[C@H](O)CC', 'CC1CCC(C)CC1', 'C[C@H]1CC[C@@H](C)CC1', 'CC(C)O', 'O=C(O)CC(O)(CC(=O)O)C(=O)O', 'xx'].map(s => [s, f(s)])); });
  /* segnali, idrogeni totali, topicità dei CH₂ nell'ordine (o = omotopici, e = enantiotopici, d = diastereotopici) */
  Object.entries({ 'C': '1 4H ', 'CC': '1 6H ', 'CCC': '2 8H o', 'CCCC': '2 10H ee', 'CC#C': '2 4H ', 'CC#CC': '1 6H ', 'CC(C)=C': '2 8H o', 'C/C=C\\C': '2 8H ', 'C/C=C/C': '2 8H ', 'CC=C(C)C': '4 10H ', 'CCCBr': '3 7H ee', 'CC(C)CBr': '3 9H e', 'CC(C)(C)CBr': '2 11H e', 'CCCl': '2 5H e', 'CC=C': '4 6H d', 'C[C@@H](O)CC': '6 10H d', 'CCC(C)O': '6 10H d', 'C1CCO1': '2 6H eoe', 'BrCCCBr': '2 6H eoe', 'BrC(Br)CCBr': '3 5H ee', 'BrC(Br)(Br)CC': '2 5H e', 'BrCC(Br)CBr': '3 5H dd', 'CC(Br)C(Br)Br': '3 5H ', 'Cc1ccccc1': '4 8H ', 'Cc1ccc(Cl)cc1': '3 7H ', 'Brc1cccc(Br)c1': '3 4H ', 'CC1CO1': '4 6H d', 'C[C@@H]1O[C@@H]1C': '2 8H ', 'C[C@@H]1O[C@H]1C': '2 8H ', 'CCC(OCC)OCC': '6 16H edd', 'CC(O)C(C)Cl': 'incerto', 'CC(C)[C@H](O)CC': '8 14H d', 'CC1CCC(C)CC1': 'incerto', 'C[C@H]1CC[C@@H](C)CC1': '4 16H dddd', 'CC(C)O': '3 8H ', 'O=C(O)CC(O)(CC(=O)O)C(=O)O': '5 8H dd', 'xx': 'ERR' }).forEach(([k, v]) => att(k, v, TP[k]));

  console.log('\n── Farmaci: la struttura, non solo la massa ──');
  const K = await pg.evaluate(async ID => { const R = window.__rdkit; const male = [], piatti = []; let n = 0; const D = {}; FARM_DATA.forEach(d => D[d.name] = d); for (const k in ID) { const d = D[k]; if (!d || !d.smi) { male.push(k + ' manca'); continue; } const m = R.get_mol(d.smi); if (!m) { male.push(k + ' illeggibile'); continue; } n++; const i = R.get_inchikey_for_inchi(m.get_inchi()); if (i.slice(0, 14) !== ID[k].slice(0, 14)) male.push(k + ' ' + i); else if (i !== ID[k]) piatti.push(k); m.delete(); } return { n, male, piatti, nomi: Object.keys(BSIChembl.FARMACI).filter(x => !D[x]) }; }, ID);
  vero('strutture confrontate con ChEMBL: ' + K.n, K.n >= 200); att('scheletro diverso da ChEMBL', '', K.male.join(' | ')); att('stereochimica diversa da ChEMBL', '', K.piatti.join(' | ')); att('schede ChEMBL senza farmaco', '', K.nomi);
  const A = await pg.evaluate(() => { const C = BSIChembl, f = Object.values(C.FARMACI), usati = new Set(f.flatMap(v => v[2])); return { n: f.length, id: f.filter(v => !/^CHEMBL\d+$/.test(v[0])).length, orf: [...usati].filter(p => !C.ARTICOLI[p]).length, inut: Object.keys(C.ARTICOLI).filter(p => !usati.has(p)).length, doi: Object.values(C.ARTICOLI).filter(a => a[3] && !/^10\.\d{4,}\//.test(a[3])).length }; });
  att('identificativi ChEMBL mal scritti', 0, A.id); att('articoli citati ma assenti', 0, A.orf); att('articoli non citati', 0, A.inut); att('DOI mal scritti', 0, A.doi);
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('sfarm')); await pg.waitForFunction(() => document.querySelectorAll('#sfarm .bsiCH').length > 5, null, { timeout: 20000 }).catch(() => {});
  const H = await pg.evaluate(async () => { const d = [...document.querySelectorAll('#sfarm .bsiCH')].find(x => /PubMed/.test(x.textContent)); if (!d) return null; d.open = true; await new Promise(r => setTimeout(r, 200)); return { a: [...d.querySelectorAll('a')].map(x => x.href), t: d.textContent, c: document.querySelectorAll('#sfarm .bsiCH').length }; });
  vero('il pannello compare nelle schede farmaco', H && H.c > 5); vero('collegamenti a ChEMBL, DOI e PubMed, con la fonte', H && H.a.some(x => /ebi\.ac\.uk\/chembl/.test(x)) && H.a.some(x => /pubmed\.ncbi/.test(x)) && /CC BY-SA/.test(H.t));

  console.log('\n── L\'universo ──');
  const U = await pg.evaluate(() => { const V = BSIUniverso, S = V.sezioni(), c = V.fullerene(), g = {}; c.e.forEach(e => { g[e[0]] = (g[e[0]] || 0) + 1; g[e[1]] = (g[e[1]] || 0) + 1; }); const n = S.voci.length, F = V.FORME.map(f => { const a = V.genera(f, 9000, S.voci.map(() => 1)); let mx = 0, nan = 0; for (let i = 0; i < a.pos.length; i += 3) { const r = Math.hypot(a.pos[i], a.pos[i + 1], a.pos[i + 2]); if (!(r >= 0)) nan++; mx = Math.max(mx, r); } return { id: f.id, nan, mx, lim: a.lim[n], vuoti: a.lim.slice(1).filter((x, i) => x <= a.lim[i]).length }; });
    const r = V.seme(5), o = V.FORME.find(f => f.id === 'orbitale'); let R = 0, z2 = 0, N = 40000; for (let i = 0; i < N; i++) { const p = o.p(r), d = Math.hypot(...p); R += d / 0.095; z2 += (p[2] / d) ** 2; }
    return { n, veri: S.voci.every(v => document.getElementById(v.id)), v: c.v.length, e: c.e.length, tre: Object.values(g).every(x => x === 3), F, R: R / N, z2: z2 / N }; });
  vero('sezioni lette dalla barra: ' + U.n + ', tutte esistenti', U.n > 150 && U.veri); att('C₆₀: vertici', 60, U.v); att('C₆₀: spigoli', 90, U.e); vero('C₆₀: tre legami per atomo', U.tre);
  U.F.forEach(f => vero(f.id + ': punti finiti (r max ' + f.mx.toFixed(2) + '), ogni sezione ha i suoi', !f.nan && f.mx < 4.5 && f.lim === 9000 && !f.vuoti));
  circa('orbitale 3d: ⟨r⟩ = 10,5 a₀', 10.5, U.R, 0.08); circa('orbitale 3d_z²: ⟨cos²θ⟩ = 11/21', 11 / 21, U.z2, 0.006);

  console.log('\n── Le schede si aprono ──');
  for (const [id, n, primo] of [['smetodi', 12, 7], ['sarrowlab', 2, 1]]) { await pg.evaluate(i => BSISpectraLive.calcolo.apriSezione(i), id); await pg.waitForTimeout(400); att(id + ': schede', n, await pg.evaluate(i => document.querySelectorAll('#' + i + ' .bsiFX-schede button').length, id)); for (let k = primo; k < n; k++) { await pg.evaluate(([i, k]) => document.querySelectorAll('#' + i + ' .bsiFX-schede button')[k].click(), [id, k]); await pg.waitForTimeout(500); vero(id + ' ' + k + ': disegna qualcosa', await pg.evaluate(i => [...document.querySelectorAll('#' + i + ' canvas')].filter(c => c.offsetParent).some(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let j = 0; j < d.length; j += 40) if (d[j] > 90) return true; return false; }) || !!document.querySelector('#' + i + ' svg[viewBox="0 0 300 210"]'), id)); } }
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('suniverso')); await pg.waitForFunction(() => { const d = [...document.querySelectorAll('#suniverso *')].find(x => x._uv); return d && d._uv.pronta(); }, null, { timeout: 40000 }).catch(() => {});
  const G = await pg.evaluate(() => { const d = [...document.querySelectorAll('#suniverso *')].find(x => x._uv); const i = d.querySelector('input'); i.value = 'tavola periodica'; i.dispatchEvent(new Event('input')); const e = [...d.querySelectorAll('.bsiUV-et')].filter(b => b.style.display !== 'none').map(b => b.textContent); return { p: d._uv.pronta(), e, gl: !!d.querySelector('canvas'), larga: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  vero('la nube è pronta', G.p && G.gl); vero('la ricerca lascia una sola etichetta: ' + G.e, G.e.length === 1 && /Tavola/i.test(G.e[0])); vero('niente scorrimento orizzontale', G.larga);
  await pg.evaluate(() => [...document.querySelectorAll('#suniverso .bsiUV-et')].find(b => b.style.display !== 'none').click()); await pg.waitForTimeout(700); vero('toccare l\'etichetta apre la sezione', await pg.evaluate(() => !document.getElementById('suniverso').classList.contains('on')));
  att('errori JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
