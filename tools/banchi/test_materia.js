#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_materia — 🔬 Spectra con materia e forme dal vero (v363)

   1) i modelli: si leggono, triangoli e catene validi, superfici chiuse verso fuori, misure giuste in Å;
   2) la biologia: DNA destrorso, tre β in tre settori, dieci pezzi nell'anello, F1 sopra la membrana, il motore gira nel
      verso della sintesi (antiorario visto da F1; Noji et al. 1997 per il verso opposto dell'idrolisi);
   3) la materia: nessun errore degli shader su una scelta di scene di ogni famiglia; accesa e spenta l'immagine cambia;
      i colori scuri restano lontani dal grigio lavato;
   4) il buco nero: l'ombra misurata sull'immagine contro 3√3 M √(1 − 2M/r)/r;
   5) la Terra: Siene e Alessandria sulla mappa alla distanza che dà Eratostene;
   6) se i file non arrivano tornano le forme di prima, senza errori.

   USO   node tools/banchi/test_materia.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(senza) {
    const c = await b.newContext({ viewport: { width: 420, height: 640 }, serviceWorkers: 'block' }), p = await c.newPage(); if (senza) await p.route('**/models/vere/**', r => r.abort());
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/shader|WebGLProgram|GL_INVALID|scena dal vero|luce vera/i.test(m.text())) err.push(m.text().slice(0, 300)); });
    await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SCENA_PIENA = 1; window.BSI_SENZA_REGIA = 1; }); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 });
    await p.waitForFunction(() => window.BSISpectraVere && window.BSIMateria && window.BSISpectraScena && window.BSISpectraDiventa, null, { timeout: 40000 }); await p.evaluate(() => BSILab3D.caricaThree()); return p;
  }
  const p = await pagina(false);

  console.log('\n── I modelli ──');
  const M = await p.evaluate(async () => {
    const o = {}; for (const n of ['cervello', 'emoglobina', 'nucleosoma', 'anticorpo', 'atpsintasi', 'cas9', 'dna']) {
      const H = await BSISpectraVere.carica(n), r = { parti: {}, R: H.raggio, male: 0 }; H.parti.forEach(q => { let vol = 0, mx = 0; const P = q.P, s = new Set(); for (let i = 0; i < q.I.length; i++) mx = Math.max(mx, q.I[i]); for (let i = 0; i < q.K.length; i += 5) s.add(q.K[i]);
        for (let i = 0; i < q.I.length; i += 3) { const a = 3 * q.I[i], b2 = 3 * q.I[i + 1], c = 3 * q.I[i + 2]; vol += (P[a] * (P[b2 + 1] * P[c + 2] - P[b2 + 2] * P[c + 1]) + P[a + 1] * (P[b2 + 2] * P[c] - P[b2] * P[c + 2]) + P[a + 2] * (P[b2] * P[c + 1] - P[b2 + 1] * P[c])) / 6; }
        if (mx >= q.nv || q.I.length !== 3 * q.nf || q.P.length !== 3 * q.nv || q.K.length !== q.nv) r.male++; r.parti[q.nome] = { nv: q.nv, nf: q.nf, vol: vol * Math.pow(H.raggio / 32767, 3), cat: [...s].sort((x, y) => x - y) }; });
      if (H.atomi) r.atomi = H.atomi.length; if (H.eme) r.eme = H.eme.length; o[n] = r; } return o; });
  vero('sette modelli letti, ogni triangolo punta a vertici che esistono', Object.values(M).every(m => !m.male) && Object.keys(M).length === 7, M);
  vero('ogni superficie guarda verso fuori (volume positivo; i vasi del cervello sono nastri aperti)', Object.values(M).every(m => Object.entries(m.parti).every(([k, q]) => /arterie|vene/.test(k) || q.vol > 0)), M);
  const vEmo = Object.values(M.emoglobina.parti).reduce((a, q) => a + q.vol, 0); vero('emoglobina: quattro catene, eme presenti, volume fra 70 e 105 mila Å³ (64,5 kDa × 1,21 Å³/Da ≈ 78 mila)', Object.keys(M.emoglobina.parti).length === 4 && M.emoglobina.eme === 4 * 43 && vEmo > 70e3 && vEmo < 105e3, [vEmo, M.emoglobina.eme]);
  const cP = M.cervello.parti, vL = cP.corteccia_lh.vol / 1000, vR = cP.corteccia_rh.vol / 1000, vCb = (cP.cervelletto.vol + cP.tronco.vol) / 1000; vero('cervello: due emisferi simili ma non uguali, 400–700 cm³ l’uno', vL > 400 && vL < 700 && vR > 400 && vR < 700 && Math.abs(vL / vR - 1) < 0.08 && cP.corteccia_lh.vol !== cP.corteccia_rh.vol, [vL, vR]); vero('cervelletto e tronco: 100–200 cm³', vCb > 100 && vCb < 200, vCb); vero('arterie e vene su tutti e due i lati', ['arterie_lh', 'arterie_rh', 'vene_lh', 'vene_rh'].every(k => cP[k] && cP[k].nf > 1000), Object.keys(cP));
  vero('nucleosoma: istoni e due filamenti di DNA', M.nucleosoma.parti.dna.cat.join() === '4,5' && M.nucleosoma.parti.istoni.cat.length === 4, M.nucleosoma.parti);

  console.log('\n── La biologia ──');
  const D = await p.evaluate(async () => { const H = await BSISpectraVere.carica('dna'), T = THREE, a = new T.Vector3().fromArray(H.asse).normalize(), P = { A: [], B: [] }; H.atomi.forEach(x => { if (x[0] === 'P') P[x[4]].push(new T.Vector3(x[1], x[2], x[3])); }); const c = new T.Vector3(); let n = 0; ['A', 'B'].forEach(k => P[k].forEach(v => { c.add(v); n++; })); c.multiplyScalar(1 / n);
    const e1 = new T.Vector3(1, 0, 0); if (Math.abs(a.x) > 0.8) e1.set(0, 1, 0); e1.addScaledVector(a, -e1.dot(a)).normalize(); const e2 = new T.Vector3().crossVectors(a, e1); return ['A', 'B'].map(k => { const r = { segno: 0, giro: 0, sale: 0 }; for (let i = 1; i < P[k].length; i++) { const u = P[k][i - 1].clone().sub(c), v = P[k][i].clone().sub(c); let d = Math.atan2(v.dot(e2), v.dot(e1)) - Math.atan2(u.dot(e2), u.dot(e1)); d = Math.atan2(Math.sin(d), Math.cos(d)); r.giro += d; r.sale += v.dot(a) - u.dot(a); } r.segno = Math.sign(r.giro * r.sale); r.bp = 2 * Math.PI / Math.abs(r.giro) * (P[k].length - 1); return r; }); });
  vero('DNA 1BNA: i due filamenti sono destrorsi e antiparalleli', D[0].segno === 1 && D[1].segno === 1 && D[0].sale * D[1].sale < 0, D); vero('circa dieci coppie per giro', D.every(x => x.bp > 9 && x.bp < 11.5), D.map(x => x.bp));
  const G = await p.evaluate(async () => { const H = await BSISpectraVere.carica('atpsintasi'), T = THREE, k = 0.04, m = BSISpectraVere.motore(T, H, k); m.tutto.updateMatrixWorld(true); function zm(o) { const P = o.geometry.attributes.position; let s = 0, r = 0; for (let i = 0; i < P.count; i++) { s += P.getZ(i); r += Math.hypot(P.getX(i), P.getY(i)); } return [s / P.count, r / P.count]; }
    /* i pezzi dell'anello: armonica dominante della densità attorno all'asse, nello strato fuori dal centro */
    const A = m.parti.anello.geometry.attributes.position, ar = []; for (let n = 4; n < 18; n++) { let x = 0, y = 0; for (let i = 0; i < A.count; i++) { const a = Math.atan2(A.getY(i), A.getX(i)), r = Math.hypot(A.getX(i), A.getY(i)); x += r * r * Math.cos(n * a); y += r * r * Math.sin(n * a); } ar.push([n, Math.hypot(x, y)]); } ar.sort((a, b2) => b2[1] - a[1]);
    const te = H.parti.find(q => q.nome === 'teste'), P = m.parti.teste.geometry.attributes.position, an = [1, 8, 9].map(c => { let x = 0, y = 0; for (let i = 0; i < te.nv; i++) if (te.K[i] === c) { x += P.getX(i); y += P.getY(i); } return Math.atan2(y, x); }); m.gira(0.3); m.tutto.updateMatrixWorld(true); const v = new T.Vector3(1, 0, 0).applyMatrix4(m.rotore.matrixWorld), w = new T.Vector3(1, 0, 0).applyMatrix4(m.parti.teste.matrixWorld);
    return { teste: zm(m.parti.teste), anello: zm(m.parti.anello), n: ar[0][0], an, posto: m.posto, rot: v.y, fermo: Math.abs(w.y) }; });
  const an3 = G.an.map(a => ((a - Math.PI / 2) / (2 * Math.PI / 3) % 3 + 3) % 3); vero('F1 sta sopra, l’anello attorno all’origine', G.teste[0] > 3 && Math.abs(G.anello[0]) < 1.2, G); vero('l’anello ha dieci pezzi (Bacillus PS3)', G.n === 10, G); vero('le tre β stanno in tre settori diversi, ognuna nel suo (la testa vera è un po’ fuori asse: fino a 30° da 120°)', new Set(G.posto).size === 3 && an3.every((x, i) => { const d = Math.abs(x - G.posto[i]); return Math.min(d, 3 - d) < 0.25; }), [an3, G.posto]);
  vero('sintesi: il rotore gira in senso antiorario visto da F1, le teste restano ferme', G.rot > 0 && G.fermo < 1e-9, G);

  console.log('\n── La materia ──');
  await p.evaluate(() => BSISpectraMorfosi.apri(null, 'dna'));
  const foto = id => p.evaluate(async id => { const P = BSISpectraMorfosi.apri.palco; const r = await Promise.race([P.mostra(id), new Promise(r => setTimeout(() => r('lento'), 15000))]), S = P.ora() && P.ora().S; if (!S) return { no: r }; await new Promise(r => setTimeout(r, 1200)); for (let i = 0; i < 10; i++) S.fotogrammi.slice().forEach(f => f(0.05)); S.disegna(); S.disegna();
    function leggi() { S.disegna(); const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 96; c.height = 96; q.drawImage(S.ren.domElement, 0, 0, 96, 96); return q.getImageData(0, 0, 96, 96).data; } const a = leggi(), F = {}; S.radice.traverse(o => { const m = o.material; if (m && m.__materia) F[m.__materia] = 1; }); let lum = 0, mx = 0, su = 0; for (let i = 0; i < a.length; i += 4) { const l = 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2]; lum += l / 9216; mx = Math.max(mx, l); if (l > 250) su += 1 / 9216; }
    let d = null; if (S._mat) { const st = BSIMateria.stato; BSIMateria.stato = (S2, si, r2) => st(S2, false, r2); const z = leggi(); BSIMateria.stato = st; d = 0; for (let i = 0; i < a.length; i += 4) d += Math.abs(a[i] - z[i]) / 9216; } return { F: Object.keys(F), lum, mx, su, d }; }, id);
  await p.evaluate(() => { const M0 = BSISpectraVere.motore; BSISpectraVere.motore = function () { return (window.__mo = M0.apply(null, arguments)); }; });
  const L = {}; for (const id of ['cervello', 'dna', 'buconero', 'nucleo', 'boyer', 'mitchell', 'jinek', 'newton', 'compton', 'galassia', 'millikan']) L[id] = await foto(id);
  const V = {}; for (const id of ['boyer', 'mitchell']) { await foto(id); V[id] = await p.evaluate(async () => { const S = BSISpectraMorfosi.apri.palco.ora().S, m = window.__mo, T = THREE, x = () => { m.tutto.updateWorldMatrix(true, true); return new T.Vector3(1, 0, 0).transformDirection(m.rotore.matrixWorld); }, asse = new T.Vector3(0, 0, 1).transformDirection(m.tutto.matrixWorld); let g = 0, a = x(); for (let i = 0; i < 90; i++) { S.fotogrammi.slice().forEach(f => f(0.05)); const b2 = x(); g += Math.sign(new T.Vector3().crossVectors(a, b2).dot(asse)) * a.angleTo(b2); a = b2; } return g; }); }
  vero('Boyer e Mitchell: mentre fanno ATP il rotore gira in senso antiorario visto da F1', V.boyer > 0.5 && V.mitchell > 0.5, V);
  vero('undici scene disegnate, né nere né bruciate', Object.values(L).every(x => !x.no && x.mx > 90 && x.su < 0.12), L);
  const fam = new Set(Object.values(L).flatMap(x => x.F || [])); vero('le famiglie di materia ci sono: ' + [...fam].join(', '), ['corpo', 'tessuto', 'proteina', 'metallo', 'liscia'].every(f => fam.has(f)), [...fam]);
  vero('accesa e spenta, l’immagine cambia', ['cervello', 'boyer', 'compton'].every(k => L[k].d > 1), L);
  vero('nessun errore degli shader', !err.length, err);

  console.log('\n── Il buco nero ──');
  const O = await p.evaluate(() => { const T = THREE, N = BSIBuchiNeri, c = document.createElement('canvas'), ren = new T.WebGLRenderer({ canvas: c, preserveDrawingBuffer: true }), n = 400; ren.setSize(n, n, false); const out = []; for (const r of [15, 24, 40]) { const tan = 1.35 * 5.2 / r, U = { uPos: { value: new T.Vector3(0, 0, r) }, uAvanti: { value: new T.Vector3(0, 0, -1) }, uDestra: { value: new T.Vector3(1, 0, 0) }, uSu: { value: new T.Vector3(0, 1, 0) }, uTan: { value: tan }, uAsp: { value: 1 }, uTempo: { value: 0 }, uRin: { value: 6 }, uRout: { value: 16 }, uDoppler: { value: 0 }, uRosso: { value: 0 }, uDisco: { value: 0 }, uGriglia: { value: 1 }, uTnorm: { value: N.TNORM }, uTdisco: { value: 4000 } };
      const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: N.VERT, fragmentShader: N.FRAG, defines: { PASSI: 260 }, uniforms: U, depthTest: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); ren.render(s, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); const q = document.createElement('canvas'); q.width = q.height = n; const x = q.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, n, n).data;
      /* il primo punto non nero lungo raggi in molte direzioni: la mediana è il bordo dell'ombra */ const R = []; for (let k = 0; k < 180; k++) { const a = k * Math.PI / 90; let i = 0; for (; i < n / 2 - 1; i += 0.5) { const o = 4 * (Math.floor(n / 2 + i * Math.sin(a)) * n + Math.floor(n / 2 + i * Math.cos(a))); if (d[o] + d[o + 1] + d[o + 2] > 6) break; } R.push(i / (n / 2) * tan); } R.sort((a, b2) => a - b2); const vis = Math.atan(R[Math.floor(R.length * 0.25)]), teo = Math.asin(3 * Math.sqrt(3) * Math.sqrt(1 - 2 / r) / r); out.push([r, vis, teo, vis / teo]); } ren.dispose(); return out; });
  vero('raggio dell’ombra entro il 4 % da 3√3 M √(1 − 2M/r)/r, a 15, 24 e 40 M', O.every(x => Math.abs(x[3] - 1) < 0.04), O);

  console.log('\n── La Terra ──');
  const E = await p.evaluate(() => { const T = THREE, S = { radice: new T.Group(), T, inquadra() { }, ren: {}, fotogrammi: [], avvia() { } }, A = BSIVive.Attrezzi(T, S), G = BSISpectraVere.terra(A, 1, { nubi: false }), P = G.sfera.geometry.attributes.position, U = G.sfera.geometry.attributes.uv; let mx = 0; for (let i = 0; i < P.count; i++) { const la = Math.asin(Math.max(-1, Math.min(1, P.getZ(i)))), lo = Math.atan2(P.getY(i), P.getX(i)); if (Math.abs(la) > 1.5) continue; let du = (lo / (2 * Math.PI) + 0.5) - U.getX(i); du -= Math.round(du); mx = Math.max(mx, Math.abs(du), Math.abs((la / Math.PI + 0.5) - U.getY(i))); }
    const u = (a, l) => { a *= Math.PI / 180; l *= Math.PI / 180; return new T.Vector3(Math.cos(a) * Math.cos(l), Math.cos(a) * Math.sin(l), Math.sin(a)); }; return { mx, gradi: u(24.09, 32.9).angleTo(u(31.2, 29.92)) * 180 / Math.PI }; });
  vero('latitudine e longitudine cadono al posto giusto della mappa', E.mx < 1e-4, E); vero('Siene–Alessandria: 7,6° sulla sfera (Eratostene: 7,2°)', Math.abs(E.gradi - 7.6) < 0.15, E.gradi);
  await p.context().close();

  console.log('\n── Se i file non arrivano ──');
  const n0 = err.length, q = await pagina(true); await q.evaluate(() => BSISpectraMorfosi.apri(null, 'dna')); await q.waitForTimeout(500);
  const Z = {}; for (const id of ['cervello', 'boyer', 'jinek']) Z[id] = await q.evaluate(async id => { const P = BSISpectraMorfosi.apri.palco; await Promise.race([P.mostra(id), new Promise(r => setTimeout(r, 12000))]); const S = P.ora().S; await new Promise(r => setTimeout(r, 1200)); S.fotogrammi.slice().forEach(f => f(0.05)); S.disegna(); let tri = 0; S.radice.traverseVisible(o => { if (o.isMesh && o.geometry) tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return tri; }, id);
  vero('cervello, Boyer e CRISPR mostrano la forma costruita con le formule', Object.values(Z).every(x => x > 2000), Z); vero('nessun errore', err.length === n0, err.slice(n0));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superati, ' + ko + ' falliti'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('✗ ERRORE', e); process.exit(1); });
