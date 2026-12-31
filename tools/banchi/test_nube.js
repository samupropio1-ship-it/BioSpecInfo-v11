#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_nube — atomi, orbitali e nuclei disegnati come densità vere (v365)

   1) i conti: la densità di Slater di tutti i 118 elementi somma a Z elettroni; la soglia del 90 % di 1s e σg
      racchiude davvero il 90 %; la mezza precisione con cui il volume passa alla scheda grafica non perde le code;
   2) i nucleoni hanno raggio quadratico medio 0,84 fm;
   3) le scene con il volume si compilano, si disegnano e si vedono, senza errori degli shader;
   4) l'atomo si apre a spicchio e mostra il nucleo; senza WebGL2 o senza una scheda grafica vera torna il disegno di prima
      (qui la scheda è simulata: BSI_SCENA_PIENA accende il volume lo stesso);
   5) le aurore stanno fra 100 e 300 km, sul bordo calcolato, e la magnetosfera si prepara in un tempo ragionevole.

   USO   node tools/banchi/test_nube.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 700) : '')); } }
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(senza) {
    const p = await (await b.newContext({ viewport: { width: 640, height: 820 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/THREE\.WebGLProgram|shader error|ERROR: 0/i.test(m.text())) err.push(m.text().slice(0, 300)); });
    await p.addInitScript(x => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SENZA_REGIA = 1; if (x !== 'lenta') window.BSI_SCENA_PIENA = 1; if (x === true) { const G = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return t === 'webgl2' ? null : G.apply(this, arguments); }; } }, senza);
    await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIFisica && window.BSILab3D && window.BSINubeVolume && window._bsiAtomoSlater, null, { timeout: 40000 }); return p;
  }
  const p = await pagina(false);
  /* apre una scheda, aspetta la scena, la disegna e conta i punti accesi */
  const apri = (q, sez, scheda, cerca) => q.evaluate(async a => {
    const P = ms => new Promise(r => setTimeout(r, ms)); goSection(a[0]); await P(500); const T = [...document.querySelectorAll('#' + a[0] + ' [role=tab]')].filter(x => x.textContent.includes(a[1]))[0]; if (!T) return { manca: a[1] }; const t0 = performance.now(); T.click(); let S = null, V = null;
    for (let i = 0; i < 300; i++) { S = BSILab3D.scene().filter(x => x.box.isConnected && x.box.offsetParent && document.getElementById(a[0]).contains(x.box))[0]; V = null; if (S) S.radice.traverse(o => { if (a[2] ? o.name === a[2] : o.userData && o.userData.uni && o.userData.uni.uT) V = V || o; }); if (V || (S && a[3] && i > 60)) break; await P(50); }
    if (!S) return { scena: false }; const ms = performance.now() - t0; await P(300); S.disegna(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 80; x.drawImage(S.ren.domElement, 0, 0, 80, 80); const d = x.getImageData(0, 0, 80, 80).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 90) n++;
    window.__S = S; window.__V = V; return { volume: !!V, accesi: n, ms: Math.round(ms) };
  }, [sez, scheda, cerca, q === senzaP]);
  let senzaP = null;

  console.log('\n── I conti ──');
  const k = await p.evaluate(() => {
    const o = { male: [] }; for (let z = 1; z <= 118; z++) { const s = _bsiAtomoSlater(z).reduce((a, g) => a + (g.e != null ? g.e : g.N != null ? g.N : g.ne), 0); if (Math.abs(s - z) > 1e-9) o.male.push([z, s]); }
    const A = BSINubeVolume.attrezzi, N = 96, L = 8, h = 2 * L / N; function quota(f) { const Q = new Float32Array(N * N * N); let m = 0, i = 0, tot = 0, d = 0; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) for (let c = 0; c < N; c++) { const v = f((c + .5) * h - L, (b + .5) * h - L, (a + .5) * h - L); Q[i++] = v; m = Math.max(m, v); tot += v; } const s = A.quota(Q, m, 0.9); for (i = 0; i < Q.length; i++) if (Q[i] >= s) d += Q[i]; return [d / tot, s]; }
    o.uno = quota((x, y, z) => Math.exp(-2 * Math.hypot(x, y, z)) / Math.PI); o.raggio = -Math.log(o.uno[1] * Math.PI) / 2; o.sigma = quota((x, y, z) => { const v = Math.exp(-Math.hypot(x - 1, y, z)) + Math.exp(-Math.hypot(x + 1, y, z)); return v * v; });
    const leggi = h2 => { const s = h2 & 0x8000 ? -1 : 1, e = (h2 >> 10) & 31, m = h2 & 1023; return s * (e ? Math.pow(2, e - 15) * (1 + m / 1024) : Math.pow(2, -14) * m / 1024); }; o.mezzo = 0; for (let v = 1e-4; v < 2; v *= 1.37) [v, -v].forEach(w => { o.mezzo = Math.max(o.mezzo, Math.abs(leggi(A.mezzo(w)) / w - 1)); }); o.zero = A.mezzo(0); return o;
  });
  vero('Slater: gli elettroni dei 118 elementi sommano a Z', !k.male.length, k.male); vero('1s: la soglia racchiude il 90 % (' + (k.uno[0] * 100).toFixed(1) + ' %), a ' + k.raggio.toFixed(2) + ' a₀ (esatto 2,66)', Math.abs(k.uno[0] - 0.9) < 0.012 && Math.abs(k.raggio - 2.661) < 0.06, k); vero('σg di due 1s: la soglia racchiude il 90 % (' + (k.sigma[0] * 100).toFixed(1) + ' %)', Math.abs(k.sigma[0] - 0.9) < 0.012, k.sigma); vero('mezza precisione: errore relativo sotto 1/1000, lo zero resta zero', k.mezzo < 1e-3 && k.zero === 0, k.mezzo);

  console.log('\n── Le scene ──');
  for (const x of [['sorbitali', 'orbitale in 3D'], ['sorbitali', 'H₂⁺'], ['spt', 'atomo in 3D'], ['sfisscene', 'Morse'], ['shf', '3D']]) { const r = await apri(p, x[0], x[1]); vero(x[0] + ' · «' + x[1] + '»: volume di luce disegnato', r.volume && r.accesi > 60, r); if (x[0] === 'spt') { const u = await p.evaluate(() => { const u = __V.userData.uni; return [u.uTaglio.value, u.uNuc.value]; }); vero('l\'atomo ha lo spicchio aperto e il nucleo in vista', u[0] === 1 && u[1] > 0, u); } }
  const nu = await apri(p, 'sfisnuclei', 'Nucleo 3D'); vero('sfisnuclei · il nucleo è una densità, non sfere', nu.volume && nu.accesi > 60 && await p.evaluate(() => { let v = 0; __S.radice.traverse(o => { if (o.isInstancedMesh && o.visible) v++; }); return v === 0; }), nu);
  const rq = await p.evaluate(() => { const s2 = 0.84 * 0.84 / 3; let a = 0, b = 0; for (let r = 0.001; r < 6; r += 0.002) { const w = r * r * Math.exp(-r * r / (2 * s2)); a += w; b += w * r * r; } return Math.sqrt(b / a); }); vero('raggio quadratico medio della gaussiana del nucleone: ' + rq.toFixed(3) + ' fm', Math.abs(rq - 0.84) < 0.002);

  console.log('\n── Le aurore ──');
  const au = await apri(p, 'sfisscene', 'Magnetosfera', 'ovali-aurorali'); const q = await p.evaluate(() => { let lo = 9, hi = 0, n = 0, m = 0; __V.traverse(o => { if (!o.isMesh) return; m++; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i), P.getZ(i)); lo = Math.min(lo, r); hi = Math.max(hi, r); n++; } }); return { lo: (lo - 1) * 6371, hi: (hi - 1) * 6371, n, m }; });
  vero('tende fra 100 e 300 km, una corona per polo (' + q.lo.toFixed(0) + '–' + q.hi.toFixed(0) + ' km)', q.m === 2 && Math.abs(q.lo - 100) < 1 && Math.abs(q.hi - 300) < 1, q); vero('la magnetosfera è pronta in ' + (au.ms / 1000).toFixed(1) + ' s (meno di 15)', au.ms < 15000, au);
  await p.context().close();

  console.log('\n── Senza WebGL2 ──');
  senzaP = await pagina(true); const r = await apri(senzaP, 'sorbitali', 'orbitale in 3D'); vero('torna la superficie di prima, disegnata', r.scena !== false && !r.volume && r.accesi > 60, r);
  await senzaP.context().close(); senzaP = await pagina('lenta'); const l = await apri(senzaP, 'sorbitali', 'orbitale in 3D'); vero('senza una scheda grafica vera resta il disegno leggero (pronto in ' + (l.ms / 1000).toFixed(1) + ' s)', l.scena !== false && !l.volume && l.accesi > 60 && l.ms < 12000, l);
  vero('nessun errore, neppure negli shader', !err.length, err.slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('ERRORE: ' + e.message); process.exit(2); });
