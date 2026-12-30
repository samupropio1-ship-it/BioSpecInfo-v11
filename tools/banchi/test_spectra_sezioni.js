#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_spectra_sezioni — ✨ Spectra diventa ogni sezione; le leggi che si muovono (v360)

   1) le leggi, coi numeri: energia del doppio pendolo e caos, magnetizzazione di Ising sotto e sopra T_c,
      minimi e sella di Müller–Brown, zeri di ζ, primi e crivello, isometria catenoide–elicoide, gruppo
      della curva ellittica, lente di Einstein, transito, cicloide, Bateman, diffusione, equilibrio…
   2) ogni sezione della barra ha il suo spettacolo: almeno due forme diverse, mai la parola di ripiego;
      ogni voce scritta nella mappa si riconosce e la sezione esiste;
   3) lo spettacolo sul telefono: tasto nella sezione, titolo, avanti, pausa, «diventa la sezione…», chiusura;
   4) i cinque voli: lo shader compila e la scelta segue la materia.

   USO   node tools/banchi/test_spectra_sezioni.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 1500) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(opz) { const p = await (await b.newContext(Object.assign({ viewport: { width: 393, height: 780 }, serviceWorkers: 'block', isMobile: true, hasTouch: true }, opz))).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/forma viva|scena dal vero/.test(m.text()) || m.type() === 'error' && /shader|THREE|diventa/i.test(m.text())) err.push(m.text().slice(0, 300)); }); await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSISpectraSezioni && window.BSILab3D && window.BSIVive && BSIVive.tre && window.BSIScoperteTesti, null, { timeout: 30000 }); return p; }
  const [p, p2] = await Promise.all([pagina(), pagina()]);

  console.log('\n── Le leggi, coi numeri ──');
  const L = await p.evaluate(async () => {
    const X = BSISpectraDiventa, M = BSISpectraMorfosi, G = X.leggi, o = {}, A = X.AGGIUNTE, K = Object.keys(A), N = 4000;
    const F = {}; for (const k of K) F[k] = M.FORME[await X.trova('l:' + k).prepara()]; o.n = K.length;
    /* tutte: finite, visibili, contenute, in movimento */
    o.male = []; for (const k of K) { const B = M.punti('d:l:' + k, N), P = B.P.slice(), Q = B.C.slice(), P0 = P.slice(), Q0 = Q.slice(); let r = 0, l = 0, mv = 0, fin = true; for (let j = 0; j < 80; j++) F[k].moto(B, P, Q, j * 0.05, j & 1, N, 0.05); for (let i = 0; i < 3 * N; i++) { if (!isFinite(P[i]) || !isFinite(Q[i])) fin = false; if (Math.abs(P[i] - P0[i]) + Math.abs(Q[i] - Q0[i]) > 0.01) mv++; } for (let i = 0; i < N; i++) { r = Math.max(r, Math.hypot(P[3 * i], P[3 * i + 1], P[3 * i + 2])); if (Q[3 * i] + Q[3 * i + 1] + Q[3 * i + 2] > 0.05) l++; } if (!fin || r > 1.75 || r < 0.6 || l < N * 0.5 || !mv) o.male.push([k, fin, +r.toFixed(2), l, mv]); if (!F[k].nome[1] || !F[k].testo[1] || !F[k].formula) o.male.push([k, 'testo']); }
    /* doppio pendolo */
    let s = [2.2, 2.6, 0, 0], s2 = [2.201, 2.6, 0, 0]; const E0 = G.dpE(s); let dE = 0; for (let i = 0; i < 1500; i++) { s = G.rk(G.dp, s, 0.008); s2 = G.rk(G.dp, s2, 0.008); dE = Math.max(dE, Math.abs(G.dpE(s) - E0)); } o.pend = [dE / Math.abs(E0), Math.hypot(s[0] - s2[0], s[1] - s2[1])];
    /* Ising: |m| media sotto e sopra la temperatura critica (partenza ordinata) */
    const I = M.punti('d:l:ising', 100).pre; o.ising = [1.5, 3.5].map(T => { I.s.fill(1); for (let i = 0; i < 150; i++) I.giro(I, T); let m = 0; for (let i = 0; i < 60; i++) { I.giro(I, T); m += Math.abs(I.s.reduce((a, b) => a + b, 0)) / I.s.length / 60; } return m; });
    o.mb = [[-0.558, 1.442], [0.623, 0.028], [-0.822, 0.624]].map(q => { const v = G.mb(q[0], q[1]); return [v[0], Math.hypot(v[1], v[2])]; });
    o.zeri = G.zeri(); o.z2 = G.zeta(2, 0)[0]; o.zh = G.zeta(0.5, 0)[0]; o.primi = [F.primi.primi.length, F.primi.primi[366]]; o.J = [G.J(0, 2.404826), G.J(2, 5.135622), G.J(1, 1)];
    /* isometria: lunghezza di un tratto della superficie durante la torsione */
    const S = F.catenoide.S, le = h => { const a = S(0.5, 0.7, h), b = S(0.5001, 0.7, h), c = S(0.5, 0.7001, h); return [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1e4, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) * 1e4]; }; o.cat = [0, 0.6, 1.57].map(le); o.ch = Math.cosh(0.7);
    /* curva ellittica: punti sulla curva, legge di gruppo associativa, ordine che divide l'ordine del gruppo (Lagrange) */
    const V = F.ellittica, q = V.punti; o.ell = [q.length + 1, V.giro.length + 1, V.giro.every(z => (z[1] * z[1] - z[0] ** 3 - 2 * z[0] - 3) % 97 === 0), [[3, 11, 40], [7, 20, 55]].every(w => { const [a, b1, c] = w.map(i => q[i]); return JSON.stringify(G.somma(G.somma(a, b1, 2, 97), c, 2, 97)) === JSON.stringify(G.somma(a, G.somma(b1, c, 2, 97), 2, 97)); })];
    const im = F.lente.im, tE = F.lente.tE; o.lente = [im(1e-7, 0, 1)[0], im(0.3, 0, 1)[0] * im(0.3, 0, -1)[0], im(0.3, 0, 1)[0] + im(0.3, 0, -1)[0], tE]; o.tr = [F.transito.flusso(2), F.transito.flusso(0), F.transito.flusso(1)];
    o.bra = F.brachistocrona.tempi; o.braT = F.brachistocrona.theta * Math.sqrt(F.brachistocrona.r / 9.81);
    /* Bateman, a caso, contro la formula */
    const B2 = M.punti('d:l:farmaco', 40000), h = 3; let dentro = 0, tot = 0; for (let i = 0; i < 40000; i++) if (B2.X[4 * i] === 1) { tot++; if (B2.X[4 * i + 1] < h && h < B2.X[4 * i + 2]) dentro++; } o.far = [dentro / tot, F.farmaco.C(h)];
    const BB = M.punti('d:l:browniano', 20000), PB = BB.P.slice(); for (let j = 0; j < 80; j++) F.browniano.moto(BB, PB, null, 0, j & 1, 20000, 0.05); let r2 = 0, nb = 0; for (let i = 0; i < 20000; i++) if (BB.X[4 * i] === 1) { r2 += PB[3 * i] ** 2 + PB[3 * i + 1] ** 2 + PB[3 * i + 2] ** 2; nb++; } o.bro = [r2 / nb, 6 * F.browniano.D * 4];
    const BE = M.punti('d:l:equilibrio', 500), P5 = BE.P.slice(), Q5 = BE.C.slice(); let fb = 0; for (let j = 0; j < 300; j++) { F.equilibrio.moto(BE, P5, Q5, 0, j & 1, 500, 0.05); if (j > 200) fb += BE.pre.fb / 99; } o.eq = fb;
    o.gra = [F.grafene.E(2 * Math.PI / 3, 2 * Math.PI / 3 / Math.sqrt(3)), F.grafene.E(0, 0)]; o.gal = [F.galton.C[6], F.galton.C.reduce((a, b) => a + b, 0)];
    const g2 = F.grafo, d2 = g2.D; o.graf = g2.archi.every(e => Math.abs(d2[e[0]] - d2[e[1]]) <= 1) && d2.every((d, i) => d === 0 || g2.A[i].some(j => d2[j] === d - 1));
    const ap = F.svd.app, v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => ap(e, 10)); o.svd = Math.abs(v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0])) - F.svd.sigma.reduce((a, b) => a * b, 1);
    o.gio = F.giochi.orbite.map(O => { const c = O.map(x => x[0] * x[1] * x[2]); return (Math.max(...c) - Math.min(...c)) / c[0]; }).reduce((a, b) => Math.max(a, b)); const q1 = F.cilindro.linee[13], U = F.cilindro; o.flu = [Math.max(...U.linee.map(l => Math.max(...l.map(z => z[2])))), Math.max(...U.linee.map((l, k) => { const psi = (k - 13 + 0.5) / 26 * 1.7; return Math.max(...l.map(z => Math.abs(z[1] * (1 - 0.09 / (z[0] ** 2 + z[1] ** 2)) - psi))); }))]; void q1;
    const vb = F.bloch.v; o.blo = Math.max(...[0, 1, 2.3, 7].map(T => Math.abs(Math.hypot(...vb(T)) - 1))); const u = F.calore.u; let c0 = 0, c1 = 0; for (let x = -6; x < 6; x += 0.04) for (let z = -6; z < 6; z += 0.04) { c0 += u(x, z, 0); c1 += u(x, z, 3); } o.cal = c1 / c0; return o;
  });
  const vic = (a, b, e) => Math.abs(a - b) <= e;
  vero(L.n + ' leggi: finite, visibili, in movimento, con testo in due lingue', L.n >= 30 && L.male.length === 0, L.male);
  vero('doppio pendolo: energia conservata (' + L.pend[0].toExponential(1) + '), un millesimo di radiante diventa ' + L.pend[1].toFixed(1) + ' rad in 12 s', L.pend[0] < 1e-3 && L.pend[1] > 0.5, L.pend);
  vero('Ising: |m| = ' + L.ising[0].toFixed(3) + ' a T = 1,5 (Onsager 0,986), ' + L.ising[1].toFixed(3) + ' a 3,5', vic(L.ising[0], 0.9865, 0.01) && L.ising[1] < 0.15, L.ising);
  vero('Müller–Brown: minimi −146,70 e −108,17, sella −40,66', vic(L.mb[0][0], -146.70, 0.02) && vic(L.mb[1][0], -108.17, 0.02) && vic(L.mb[2][0], -40.66, 0.02) && L.mb.every(x => x[1] < 2), L.mb);
  vero('ζ: dieci zeri fino a 50 (14,1347 · 21,0220 · … · 49,7738), ζ(2) = π²/6, ζ(½) = −1,4603', L.zeri.length === 10 && vic(L.zeri[0], 14.134725, 2e-4) && vic(L.zeri[1], 21.022040, 2e-4) && vic(L.zeri[9], 49.773832, 2e-4) && vic(L.z2, Math.PI ** 2 / 6, 1e-9) && vic(L.zh, -1.4603545, 1e-6), [L.zeri, L.z2, L.zh]);
  vero('367 primi fino a 2500, l’ultimo 2477', L.primi[0] === 367 && L.primi[1] === 2477, L.primi); vero('Bessel: J₀(2,4048) = J₂(5,1356) = 0, J₁(1) = 0,44005', vic(L.J[0], 0, 1e-6) && vic(L.J[1], 0, 1e-6) && vic(L.J[2], 0.4400506, 1e-6), L.J);
  vero('catenoide → elicoide senza allungarsi: ds = cosh v', L.cat.every(x => vic(x[0], L.ch, 1e-3) && vic(x[1], L.ch, 1e-3)), L.cat); vero('curva ellittica: ' + L.ell[0] + ' punti (dentro il limite di Hasse), un punto di ordine ' + L.ell[1] + ', somma associativa', Math.abs(L.ell[0] - 98) <= 2 * Math.sqrt(97) && L.ell[0] % L.ell[1] === 0 && L.ell[2] && L.ell[3], L.ell);
  vero('lente: allineata dà l’anello θ_E; θ₊θ₋ = −θ_E², θ₊ + θ₋ = β', vic(L.lente[0], 0.5, 1e-6) && vic(L.lente[1], -0.25, 1e-9) && vic(L.lente[2], 0.3, 1e-9), L.lente); vero('transito: 1 fuori, 1 − k² al centro, circa metà sul bordo', L.tr[0] === 1 && vic(L.tr[1], 1 - 0.0484, 1e-12) && L.tr[2] < 1 && L.tr[2] > 1 - 0.0484, L.tr);
  vero('brachistocrona: cicloide ' + L.bra[2].toFixed(3) + ' s < parabola < retta, uguale alla formula θ√(r/g)', L.bra[2] < L.bra[1] && L.bra[1] < L.bra[0] && vic(L.bra[2], L.braT, 2e-3) && vic(L.bra[0], Math.hypot(1.7, 0.95) * Math.sqrt(2 / 9.81 / 0.95), 2e-3), [L.bra, L.braT]);
  vero('farmaco: frazione nel sangue a 3 h ' + L.far[0].toFixed(3) + ' (Bateman ' + L.far[1].toFixed(3) + ')', vic(L.far[0], L.far[1], 0.012), L.far); vero('moto browniano: ⟨r²⟩ = ' + L.bro[0].toFixed(3) + ' (6Dt = ' + L.bro[1].toFixed(3) + ')', vic(L.bro[0] / L.bro[1], 1, 0.04), L.bro); vero('equilibrio: B = ' + L.eq.toFixed(3) + ' (K/(1 + K) = 0,714)', vic(L.eq, 5 / 7, 0.03), L.eq);
  vero('grafene: bande a contatto nel punto K, ±3t in Γ', L.gra[0] < 1e-6 && vic(L.gra[1], 3, 1e-9), L.gra); vero('Galton: 924 strade al centro su 4096', L.gal.join() === '924,4096', L.gal); vero('grafo: le distanze sono quelle della visita in ampiezza', L.graf); vero('SVD: |det A| = σ₁σ₂σ₃', Math.abs(L.svd) < 1e-9, L.svd);
  vero('sasso-carta-forbici: x₁x₂x₃ si conserva', L.gio < 1e-6, L.gio); vero('cilindro: velocità massima ' + L.flu[0].toFixed(2) + 'U (≤ 2), ogni linea sulla sua ψ', L.flu[0] > 1.6 && L.flu[0] <= 2.001 && L.flu[1] < 0.004, L.flu); vero('Bloch: la freccia resta lunga 1; il calore totale si conserva', L.blo < 1e-12 && vic(L.cal, 1, 1e-3), [L.blo, L.cal]);

  console.log('\n── Ogni sezione ──');
  const Z = await p2.evaluate(() => { const S = BSISpectraSezioni, X = BSISpectraDiventa, B = [...new Set([...document.querySelectorAll('.nav-btn[data-s]')].map(b => b.dataset.s))], o = { n: B.length, senza: [], poche: [], parola: [], ignote: [], perse: Object.keys(S.MAPPA).filter(k => !B.includes(k)), forme: {}, tot: 0 }; B.forEach(s => { if (!S.MAPPA[s]) { o.senza.push(s); return; } S.MAPPA[s].forEach(q => { const x = X.trova(q); if (!x || x.tipo === 'parola') o.ignote.push([s, q]); }); const L = S.per(s), K = L.map(q => X.trova(q)); if (new Set(K.map(k => k.k)).size < 2) o.poche.push([s, L]); K.forEach(k => { o.forme[k.k] = 1; o.tot++; }); }); o.diverse = Object.keys(o.forme).length; o.righe = Object.values(S.MAPPA).length; const c = X.trova; o.cer = ['diventa la glicolisi animata', 'Glicolisi Animata', 'sezione Fluidi', 'Teoria del caos', 'become Vita delle stelle 3D', 'xyz'].map(S.cerca); void c; delete o.forme; return o; });
  vero(Z.n + ' sezioni, tutte con il loro spettacolo', Z.senza.length === 0 && Z.perse.length === 0, [Z.senza, Z.perse]); vero('ogni voce della mappa si riconosce', Z.ignote.length === 0, Z.ignote); vero('almeno due forme per sezione (' + Z.tot + ' tappe, ' + Z.diverse + ' forme diverse)', Z.poche.length === 0 && Z.diverse > 200, Z.poche); vero('«diventa la glicolisi animata» trova la sezione', Z.cer.join() === 'sglic,sglic,sfisfluidi,sfiscaos,sastrostelle,', Z.cer);

  console.log('\n── Lo spettacolo sul telefono ──');
  await p2.evaluate(() => document.querySelector('[data-s="sglic"]').click()); await p2.waitForSelector('#sglic .bsiSZ-avvia', { timeout: 15000 }); await p2.waitForTimeout(400);
  const r0 = await p2.evaluate(() => { const b = document.querySelector('#sglic .bsiSZ-avvia'), r = b.getBoundingClientRect(); return [r.height, r.right <= innerWidth, document.querySelectorAll('#sglic .bsiSZ-avvia').length]; }); vero('un tasto «✨ Spectra 3D» nella sezione, alto 44 px', r0[0] >= 44 && r0[1] && r0[2] === 1, r0);
  await p2.evaluate(() => document.querySelector('#sglic .bsiSZ-avvia').click()); await p2.waitForFunction(() => /Glucosio/.test((document.querySelector('#bsiMO .dice h3') || {}).textContent), null, { timeout: 40000 });
  const r1 = await p2.evaluate(async () => { const M = BSISpectraMorfosi, o = {}, su = document.querySelector('#bsiMO .su'), ti = () => su.querySelector('b').textContent, h = () => document.querySelector('#bsiMO .dice h3').textContent, at = () => new Promise(r => setTimeout(r, 700)); o.ti = ti(); o.volo = M.apri.S.mat.uniforms.volo.value; o.B = [...su.querySelectorAll('button')].filter(b => !b.hidden).map(b => { const r = b.getBoundingClientRect(); return [r.width, r.height, r.right]; }); o.larg = document.documentElement.scrollWidth; [...su.querySelectorAll('button')].find(b => b.textContent === '›').click(); await at(); o.h2 = h(); o.t2 = ti(); for (let i = 0; i < 230; i++) M.apri.passo(0.05); await at(); o.h3 = h(); const pa = [...su.querySelectorAll('button')].find(b => b.textContent === '❚❚'); o.pausa = !!pa; pa.click(); for (let i = 0; i < 260; i++) M.apri.passo(0.05); await at(); o.h4 = h(); await M.apri.chiedi('diventa la sezione Teoria del caos'); o.ti5 = ti(); o.volo5 = M.apri.S.mat.uniforms.volo.value; await M.apri.chiedi('aspirina'); o.ti6 = ti(); o.voli = []; for (const q of ['caffeina', 'dna', 'galassia', 'superficie torica', 'l:pendoli']) { await M.apri.chiedi(q); for (let i = 0; i < 12; i++) M.apri.passo(0.05); o.voli.push(M.apri.S.mat.uniforms.volo.value); } return o; });
  vero('parte dal glucosio, con il titolo e il passo: «' + r1.ti + '»', /Glicolisi.*1\/6/.test(r1.ti), r1); vero('avanti: seconda tappa; da solo: la terza; in pausa resta ferma', /2\/6/.test(r1.t2) && r1.h2 !== r1.h3 && r1.pausa && r1.h3 === r1.h4, r1); vero('tasti da 44 px, niente sborda', r1.B.length === 5 && r1.B.every(x => x[0] >= 44 && x[1] >= 44 && x[2] <= 393) && r1.larg <= 393, [r1.B, r1.larg]); vero('«diventa la sezione Teoria del caos» cambia spettacolo; una richiesta sola lo chiude', /caos.*1\//i.test(r1.ti5) && /diventa/.test(r1.ti6), [r1.ti5, r1.ti6]); vero('cinque voli: chimica, vita, cielo, matematica, il resto', r1.voli.join() === '4,1,2,3,0', r1.voli);
  await p2.keyboard.press('Escape'); vero('Esc chiude tutto', await p2.evaluate(() => !document.getElementById('bsiMO') && !document.querySelector('body > div[style*="-9999px"]')));
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
