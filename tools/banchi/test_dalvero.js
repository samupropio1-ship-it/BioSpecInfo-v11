/* test_dalvero.js — mondi, molecole, spettro infrarosso, galassie e volo della v364.
   1) i dati: 34 corpi, densità e gravità ricalcolate; modi normali: ortogonalità, 3N − 6, niente traslazioni, scarto dalle misure;
   2) lo spettro: la banda più forte del C=O, della CO₂ antisimmetrica; la simmetrica non assorbe;
   3) il disegno: ogni scena parte su un telefono, non è nera, si muove, risponde ai comandi, non dà errori;
   4) il volo: ogni porta apre una sezione che esiste. */
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0; const vero = (d, v, x) => { if (v) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (x === undefined ? '' : '  → ' + JSON.stringify(x))); } };
(async () => {
  console.log('── I modi normali ──');
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../../models/vibrazioni.json'), 'utf8')), MA = { H: 1.00783, C: 12, N: 14.00307, O: 15.99491 };
  vero('almeno sette molecole, metodo dichiarato', D.mol.length >= 7 && /B3LYP/.test(D.metodo), [D.mol.length, D.metodo]);
  D.mol.forEach(m => {
    const n = m.el.length, w = m.el.map(e => MA[e]), lin = m.id === 'co2', att = 3 * n - (lin ? 5 : 6); let ort = 0, tr = 0; const L = m.modi.map(q => { const v = q[2].map((x, i) => x * Math.sqrt(w[Math.floor(i / 3)])), s = Math.hypot(...v); return v.map(x => x / s); });
    for (let i = 0; i < L.length; i++) { for (let j = 0; j < i; j++) ort = Math.max(ort, Math.abs(L[i].reduce((a, x, k) => a + x * L[j][k], 0))); for (let k = 0; k < 3; k++) { let p = 0; for (let a = 0; a < n; a++) p += Math.sqrt(w[a]) * L[i][3 * a + k]; tr = Math.max(tr, Math.abs(p) / Math.sqrt(w.reduce((a, b) => a + b))); } }
    vero(m.id + ': ' + att + ' modi, tutti reali, ortogonali (' + ort.toFixed(4) + ') e senza traslazione (' + tr.toFixed(4) + ')', m.modi.length === att && m.modi.every(q => q[0] > 5) && ort < 0.02 && tr < 0.01, [m.modi.length, m.modi[0][0]]);
  });
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  const nuova = async () => { const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(90000); p.on('pageerror', e => err.push(e.message.slice(0, 200))); p.on('console', m => { if (/THREE.WebGLProgram|Shader Error|ERROR: 0:/.test(m.text())) err.push(m.text().slice(0, 300)); }); await p.addInitScript(() => { window.BSI_CINEMA_N = 1500; window.BSI_PROVA_SHADER = 1; window.BSI_SENZA_REGIA = 1; try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) { } }); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 }); await p.waitForFunction(() => window.BSIVolo && window.BSIFtirVivo && window.BSIMondiScheda && window.BSIFisica && BSIFisica.vai && window.BSISpectraLive); return p; };
  const p = await nuova();

  console.log('\n── Che cosa vibra ──');
  const r = await p.evaluate(async () => { const d = await BSIFtirVivo.carica(), V = BSIFtirVivo, o = {}, M = id => d.mol.find(m => m.id === id), forte = m => m.modi.reduce((a, q, i) => q[1] > m.modi[a][1] ? i : a, 0); const f = M('formaldeide'), c = M('co2'); o.ho = f.modi.map((q, i) => [q[0], V.nome(f, i)]).filter(x => /C=O/.test(x[1])); o.co = [c.modi[forte(c)][0], V.nome(c, forte(c))]; const si = c.modi.filter(q => q[0] > 1000 && q[0] < 1600)[0]; o.si = [si[0], si[1]]; const w = M('acqua'); o.ac = w.modi.map((q, i) => V.nome(w, i)); o.sc = {}; Object.keys(V.MISURE).forEach(k => { const m = M(k), e = V.MISURE[k].map((v, i) => Math.abs(m.modi[i][0] - v) / v); o.sc[k] = [e.reduce((a, b) => a + b) / e.length, V.MISURE[k].length === m.modi.length]; });
    o.somma = d.mol.every(m => m.modi.every((q, i) => Math.abs(V.scomponi(m, i).voci.reduce((a, x) => a + x.q, 0) - 1) < 1e-6)); return o; });
  vero('formaldeide: uno stiramento C=O vicino a 1746 cm⁻¹ misurati', r.ho.some(x => Math.abs(x[0] - 1746) < 60), r.ho); vero('CO₂: la banda più forte è lo stiramento antisimmetrico (2349 misurati)', Math.abs(r.co[0] - 2349) < 40 && /C=O/.test(r.co[1]), r.co); vero('CO₂: lo stiramento simmetrico non assorbe', r.si[1] < 0.01, r.si); vero('acqua: un piegamento e due stiramenti O–H', /piegamento/.test(r.ac[0]) && /O–H/.test(r.ac[1]) && /O–H/.test(r.ac[2]), r.ac); vero('le quote di ogni modo sommano a 1', r.somma);
  Object.keys(r.sc).forEach(k => vero(k + ': scarto medio dalle misure ' + (100 * r.sc[k][0]).toFixed(1) + ' %', r.sc[k][1] && r.sc[k][0] < 0.05, r.sc[k]));

  console.log('\n── I corpi del Sistema solare ──');
  const w = await p.evaluate(() => { const S = BSIMondiScheda, o = {}; o.n = S.L.length; const f = id => S.conti(S.per(id)); o.t = f('terra'); o.g = f('giove'); o.l = f('luna'); return o; });
  const num = x => typeof x === 'object' ? x : {}; vero('34 corpi', w.n === 34, w.n); vero('gravità della Terra 9,8, di Giove 24,8, della Luna 1,62 m/s²', Math.abs(num(w.t).gr - 9.8) < 0.1 && Math.abs(num(w.g).gr - 24.8) < 1.3 && Math.abs(num(w.l).gr - 1.62) < 0.02, w);

  console.log('\n── Le porte del volo ──');
  const po = await p.evaluate(() => BSIVolo.PORTE.map(x => [x[0], !!document.getElementById(x[0]) && !!document.querySelector('.nav-btn[data-s="' + x[0] + '"]')])); vero(po.length + ' oggetti, ognuno porta a una sezione che esiste', po.length === 11 && po.every(x => x[1]), po.filter(x => !x[1]));

  console.log('\n── Le scene, su un telefono ──');
  const SC = [['srotovib', 'Ogni valle'], ['suniverso', '🚀'], ['sastrosole', 'Mondi dal vero'], ['sastroeso', 'Sistema'], ['sastrogal', 'Tipi di Hubble'], ['sastrogal', '💥']];
  for (const [s, n] of SC) { let e = ''; try { await p.evaluate(([s, n]) => BSIFisica.vai(s, n), [s, n]); await p.waitForFunction(s => { const d = [...document.querySelectorAll('#' + s + ' div')].find(x => x._scena && x.offsetParent && x.clientWidth); return d && d._scena.radice && (d._scena.radice.children.length || d._scena._quadro) && (window.__d = d, true); }, s, { timeout: 60000 }); await p.waitForTimeout(4000);
    e = await p.evaluate(async () => { const d = window.__d, S = d._scena, c = S.ren.domElement, o = []; S.disegna(); const m = document.createElement('canvas'); m.width = 64; m.height = 48; const q = m.getContext('2d'); q.drawImage(c, 0, 0, 64, 48); const x = q.getImageData(0, 0, 64, 48).data, k = new Set(); let lu = 0; for (let i = 0; i < x.length; i += 4) { k.add((x[i] >> 4 << 8) | (x[i + 1] >> 4 << 4) | x[i + 2] >> 4); lu = Math.max(lu, x[i] + x[i + 1] + x[i + 2]); } if (k.size < 9 || lu < 160) o.push('quasi vuota: ' + k.size + ' colori, luce ' + lu); for (const r of [...d.querySelectorAll('input[type=range]')].slice(0, 6)) for (const v of [r.min, r.max]) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); } await new Promise(r => setTimeout(r, 600)); if (/NaN|undefined|Infinity/.test(d.innerText)) o.push('numeri rotti: ' + /.{20}(NaN|undefined|Infinity).{10}/.exec(d.innerText)); if (S.ren.getContext().isContextLost()) o.push('contesto perso'); return o.join('; '); }); } catch (x) { e = 'non parte: ' + x.message.slice(0, 140); } vero(s + ' · ' + n, !e, e); }

  console.log('\n── La molecola che nasce ──');
  const mo = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 220; document.body.appendChild(c); c.style.cssText = 'position:fixed;left:0;top:0;z-index:9'; const E = (await BSIFtirVivo.carica()).mol.find(q => q.id === 'etanolo'), m = { atoms: E.el.map((e, i) => ({ el: e, x: E.x[i][0], y: E.x[i][1], z: E.x[i][2] })), bonds: E.leg.map(l => ({ a: l[0], b: l[1], bo: l[2] })) }, V = BSIMol3D.render(c, m); let b = 0, r = 0; for (let g = 0; g < 50 && (b < 60 || r < 20); g++) { await new Promise(q => setTimeout(q, 600)); b = r = 0; const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < x.length; i += 4) { if (x[i] > 215 && x[i + 1] > 215 && x[i + 2] > 210) b++; if (x[i] > 110 && x[i] - Math.max(x[i + 1], x[i + 2]) > 55) r++; /* la tinta, non il rosso acceso: i pigmenti ora sono naturali */ } } c.remove(); return [b, r, !!V]; }); vero('etanolo: idrogeni bianchi e ossigeno rosso, lucidi, sulla tela', mo[0] > 60 && mo[1] > 20, mo);
  vero('nessun errore JavaScript né di shader', !err.length, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
