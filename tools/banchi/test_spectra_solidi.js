#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_spectra_solidi — 🧱 «Spectra 3D» è fatto di solidi veri, non di particelle (v362)

   1) ogni forma che le 244 sezioni chiedono, ogni legge, ogni tipo ha il suo solido: si costruisce, si muove per
      due secondi e non produce mai numeri non validi;
   2) i conti: la superficie di un orbitale racchiude davvero il 90 % di |ψ|² (punti estratti con un altro seme);
      la pelle del tamburo sta sulle funzioni di Bessel; diamante, C₆₀ e benzene hanno i legami giusti;
   3) a tutto schermo: la scena si vede, le particelle no; una scena sola; il testo non parla più di punti;
      alla chiusura torna quella del pallino;
   4) se Spectra nomina una molecola diventa la molecola solida;
   5) senza scheda grafica vera restano le particelle.

   USO   node tools/banchi/test_spectra_solidi.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 1200) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(piena) { const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/scena dal vero|forma viva|Too many active WebGL/i.test(m.text())) err.push(m.text()); }); await p.addInitScript(x => { localStorage.setItem('bsi_guide_v3', '1'); if (x) window.BSI_SCENA_PIENA = 1; }, piena); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSISpectraSolidi && window.BSISpectraScena && BSISpectraAbito.ora().k, null, { timeout: 40000 }); return p; }

  console.log('\n── Ogni forma ha il suo solido ──');
  const q = await pagina(false); await q.evaluate(() => BSILab3D.caricaThree());
  const parti = 4, R = []; for (let z = 0; z < parti; z++) R.push(await q.evaluate(async a => {
    const D = BSISpectraDiventa, B = BSISpectraSolidi, F = BSISpectraMorfosi.FORME, T = THREE, voci = [...new Set(Object.values(BSISpectraSezioni.MAPPA).flat().concat(B.LEGGI.map(x => 'l:' + x), ['orbitale 3s', 'orbitale 5g', 'terra', 'saturno', 'klein', 'mobius', 'nodo a otto', 'tetraedro', 'icosaedro', 'foglietto beta', 'qwertz bla', 'z = 1/(x*y)', 'y = tan(x)'], BSISpectraMorfosi.ORDINE))].filter((x, i) => i % a[1] === a[0]), no = []; let n = 0; B.aperto = true; for (const v of ['cervello', 'dna', 'emoglobina', 'nucleosoma', 'anticorpo', 'atpsintasi']) await BSISpectraVere.carica(v);
    for (const v of voci) { try {
      const k = F[v] && !F[v].dinamica ? v : await D.trova(v).prepara(); n++; if (B.scenaDi(k)) continue; const c = B.costruisci(k); if (!c) { no.push([v, k, 'manca']); continue; }
      if (k === 'buconero') continue; /* si disegna solo con la scheda grafica: test_materia ne misura l'ombra */ const S = { radice: new T.Group(), T, inquadra() { }, ren: {}, fotogrammi: [], avvia() { } }, passo = c(BSIVive.Attrezzi(T, S)); await new Promise(r => setTimeout(r, 0)); for (let i = 0; i < 40; i++) passo(0.05); S.radice.updateMatrixWorld(true); let nodi = 0, male = 0, lontano = 0; const p = new T.Vector3(), m = new T.Matrix4();
      S.radice.traverse(o => { if (!o.geometry) return; const P = o.geometry.attributes.position, passo2 = Math.max(1, Math.floor(P.count / 400)); if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const e = m.elements; if (!e.every(isFinite)) male++; else if (Math.abs(e[0]) + Math.abs(e[5]) + Math.abs(e[1]) > 1e-3 && o.material.type !== 'MeshBasicMaterial') lontano = Math.max(lontano, Math.hypot(e[12], e[13], e[14])); nodi++; } } else for (let i = 0; i < P.count; i += passo2) { p.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (!isFinite(p.x + p.y + p.z)) male++; nodi++; } });
      if (male || nodi < 8 || lontano > 2.2) no.push([v, nodi, male, +lontano.toFixed(2)]); S.radice.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } catch (e) { no.push([v, e.message]); } } B.aperto = false; return [n, no]; }, [z, parti]));
  const tot = R.reduce((s, x) => s + x[0], 0), no = R.flatMap(x => x[1]); vero(tot + ' forme costruite e mosse, nessuna manca o si rompe', tot > 200 && !no.length, no);

  console.log('\n── I conti ──');
  const c = await q.evaluate(async () => {
    const B = BSISpectraSolidi, K = BSIFisica.calcolo.orbitali, o = {}; o.orb = [[1, 0, 0], [2, 1, 0], [3, 2, 0], [3, 0, 0], [4, 3, 2]].map(q => { const s = { n: q[0], l: q[1], m: q[2], Z: 1, reale: true }, iso = B.attrezzi.soglia(s, 0.9), P = K.campiona(s, 20000, 77); return P.filter(p => { const v = K.psi(s, p[0], p[1], p[2]), w = typeof v === 'number' ? v : v.re; return w * w >= iso; }).length / P.length; });
    /* 1s: |ψ|² = e^(−2r)/π; il raggio che racchiude il 90 % risolve 1 − e^(−2r)(1 + 2r + 2r²) = 0,9 */
    const i1 = B.attrezzi.soglia({ n: 1, l: 0, m: 0, Z: 1, reale: true }, 0.9); o.r1s = -Math.log(i1 * Math.PI) / 2; const L = B.attrezzi.livello((x, y, z) => 1 - Math.hypot(x, y, z), 40, 1.3, 0.2, null); let mi = 9, ma = 0, vol = 0; for (let i = 0; i < L.P.length; i += 3) { const r = Math.hypot(L.P[i], L.P[i + 1], L.P[i + 2]); mi = Math.min(mi, r); ma = Math.max(ma, r); } for (let i = 0; i < L.ix.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => L.P.slice(3 * L.ix[i + k], 3 * L.ix[i + k] + 3)); vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } o.sfera = [mi, ma, vol / (4 / 3 * Math.PI * 0.512)];
    async function monta(v, passi) { const k = BSISpectraMorfosi.FORME[v] ? v : await BSISpectraDiventa.trova(v).prepara(), S = { radice: new THREE.Group(), T: THREE, inquadra() { }, ren: {}, fotogrammi: [] }, f = BSISpectraSolidi.costruisci(k)(BSIVive.Attrezzi(THREE, S)); for (let i = 0; i < passi; i++) f(0.05); const M = []; S.radice.traverse(x => M.push(x)); return M; }
    function pieni(m) { const x = new THREE.Matrix4(); let n = 0; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, x); if (Math.abs(x.determinant()) > 1e-12) n++; } return n; }
    const ta = await monta('l:tamburo', 14), te = ta.find(x => x.geometry && x.geometry.index && x.geometry.attributes.color && !x.isInstancedMesh), P = te.geometry.attributes.position.array, J = BSISpectraDiventa.leggi.J, a0 = P[1]; o.tam = 0; for (let i = 0; i <= 44; i++) o.tam = Math.max(o.tam, Math.abs(P[3 * i + 1] - a0 * J(0, 2.404826 * i / 44))); o.alto = Math.abs(a0);
    /* v364: bsi-molecole-vere.js; gli atomi hanno l'attributo «dove», l'ultimo gli aloni, uno per legame */ const conta = L => { const q = L.filter(x => x.geometry && x.geometry.isInstancedBufferGeometry), at = q.filter(x => x.geometry.attributes.dove); return [at[0].geometry.instanceCount, q[q.length - 1].geometry.instanceCount]; }; o.c60 = conta(await monta('fullerene', 1)); o.benz = conta(await monta('molecola', 1)); const di = (await monta('l:trave', 20)); o.trave = di.length; o.caff = conta(await monta('caffeina', 1)); return o;
  });
  vero('orbitali 1s, 2p, 3d, 3s, 4f: la superficie racchiude il 90 % (' + c.orb.map(x => (100 * x).toFixed(1)).join(' · ') + ')', c.orb.every(x => Math.abs(x - 0.9) < 0.015), c.orb);
  vero('1s: raggio ' + c.r1s.toFixed(3) + ' a₀, valore esatto 2,661', Math.abs(c.r1s - 2.661) < 0.06, c.r1s); vero('la marcia sui tetraedri ritrova una sfera di raggio 0,8: errore sotto lo 0,5 %, volume giusto e facce verso l\'esterno', c.sfera[0] > 0.796 && c.sfera[1] < 0.8005 && Math.abs(c.sfera[2] - 1) < 0.01, c.sfera);
  vero('la pelle del tamburo è J₀(2,405 r)', c.alto > 0.02 && c.tam < 0.004, [c.alto, c.tam]); vero('C₆₀: 60 atomi e 90 legami · benzene: 12 e 12 · caffeina: 24 e 25', c.c60[0] === 60 && c.c60[1] === 90 && c.benz[0] === 12 && c.benz[1] === 12 && c.caff[0] === 24 && c.caff[1] === 25, c);

  console.log('\n── Senza scheda grafica vera ──');
  await q.evaluate(() => BSISpectraMorfosi.apri(null, 'caffeina')); await q.waitForFunction(() => BSISpectraMorfosi.apri.S && /^d:mol/.test(BSISpectraMorfosi.apri.S.id), null, { timeout: 30000 }); vero('restano le particelle', await q.evaluate(() => !BSISpectraMorfosi.apri.palco && !document.getElementById('bsiMO').classList.contains('vero') && !document.querySelector('.bsiSN'))); await q.context().close();

  console.log('\n── A tutto schermo ──');
  const p = await pagina(true); await p.evaluate(() => goSection('sfiscaos')); await p.waitForFunction(() => { const o = BSISpectraScena.ora(); return o && o.id === 'lorenz' && o.casa.classList.contains('su'); }, null, { timeout: 45000 });
  async function apri(v) { await p.evaluate(x => { BSISpectraMorfosi.apri(null, x); }, v); await p.waitForFunction(x => { const a = BSISpectraMorfosi.apri, o = a.palco && a.palco.ora(); return o && o.S && o.chiave === a.corrente() && o.casa.classList.contains('su') && a.corrente() !== window.__pri && (window.__pri = a.corrente()); }, v, { timeout: 40000 }); await p.waitForTimeout(1200); }
  const luce = async () => { const f = await p.screenshot(); return p.evaluate(async u => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = 360; c.height = 640; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 125, 360, 130).data, k = new Set(); for (let i = 0; i < d.length; i += 4) k.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return k.size; }, 'data:image/png;base64,' + f.toString('base64')); };
  await apri('caffeina'); await p.waitForFunction(() => Math.abs(BSISpectraMorfosi.apri.palco.ora().casa.getBoundingClientRect().width - 360) < 0.01, null, { timeout: 15000 }); const l1 = await luce(), s1 = await p.evaluate(() => { const M = document.getElementById('bsiMO'), o = BSISpectraMorfosi.apri.palco.ora(), r = o.casa.getBoundingClientRect(), pal = BSISpectraScena.ora(); return { part: getComputedStyle(M.querySelector(':scope>canvas')).visibility, w: r.width, h: r.height, barra: o.casa.querySelector('.bsi3d-barra').getBoundingClientRect().top >= M.querySelector(':scope>.su:not(.bsiSN)').getBoundingClientRect().bottom - 8, pal: pal.S.visibile }; });
  vero('la caffeina è solida e riempie lo schermo, le particelle non si vedono', l1 > 40 && s1.part === 'hidden' && s1.w === 360 && s1.h === 640 && s1.barra, [l1, s1]); vero('la scena del pallino intanto è ferma', s1.pal === false, s1);
  const forme = []; for (const v of ['terra', 'krebs', 'l:em']) { await apri(v); forme.push([v, await luce()]); } vero('Terra, Krebs, onda elettromagnetica: tutte disegnate, nessuna nera', forme.every(x => x[1] > 25), forme);
  await apri('orbitale 3s'); vero('il testo parla della superficie, non dei punti', await p.evaluate(() => { const s = document.querySelector('#bsiMO .dice p').textContent; return /90 %/.test(s) && /quarto/.test(s) && !/ogni punto/.test(s); }));
  await p.waitForTimeout(900); vero('c\'è una scena sola sul palco', await p.evaluate(() => document.querySelectorAll('#bsiMO .bsiSN').length === 1 && !document.querySelector('body > div[style*="-9999px"]')));
  await p.evaluate(() => BSISpectraMorfosi.chiudi()); await p.waitForTimeout(2500); vero('chiudendo torna la scena del pallino', await p.evaluate(() => { const o = BSISpectraScena.ora(); return !document.getElementById('bsiMO') && !BSISpectraSolidi.aperto && o.id === 'lorenz' && o.S.visibile && !o.S.ren.getContext().isContextLost(); }));

  console.log('\n── Quando parla ──');
  await p.evaluate(() => goSection('sareachim')); await p.waitForFunction(() => { const f = window.BSISpectraFigura && BSISpectraFigura.figura; return f && f.spectra && f.spectra.dici && BSISpectraScena.ora().dove === 'fig'; }, null, { timeout: 45000 }); await p.evaluate(() => { const S = BSISpectraFigura.figura.spectra; S.dici('La caffeina blocca i recettori dell’adenosina e tiene svegli.'); });
  const m1 = await p.waitForFunction(() => /^d:mol:/.test(BSISpectraScena.ora().id) && BSISpectraScena.ora().casa.classList.contains('su') && !BSISpectraFigura.figura.spectra.formaVuole, null, { timeout: 25000 }).then(() => true, () => false); vero('nomina la caffeina e diventa la molecola solida', m1, await p.evaluate(() => BSISpectraScena.ora().id));
  vero('poi torna l\'argomento', await p.waitForFunction(() => BSISpectraScena.ora().id === 'lorenz', null, { timeout: 40000 }).then(() => true, () => false));
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
