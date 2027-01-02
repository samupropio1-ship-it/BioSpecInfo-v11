/* ═══════════════════════════════════════════════════════════════════════════
   test_astrovivo — la materia delle scene di astronomia (v375)

   Una scena bella può essere sbagliata: un cielo di mezzogiorno rosso, una Via
   Lattea senza emisfero sud (è successo: la mappa a contorni usata fino alla
   v374 lo perdeva e nessun banco se n'era accorto). Qui si leggono i PIXEL.

   USO   node tools/banchi/test_astrovivo.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0; const vero = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + '  → ' + JSON.stringify(d)); } };
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 420 } })).newPage(); const errori = [];
  p.on('pageerror', e => errori.push(e.message.slice(0, 200))); p.on('console', m => { if (/shader error|WebGLProgram|INVALID_/i.test(m.text())) errori.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { localStorage.setItem('bsi_guide_v3', '1'); localStorage.setItem('bsi-risoluzione', 'risparmio'); window.BSI_PROVA_SHADER = true; });
  await p.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.BSIAstroVivo && BSIAstroVivo.pronto() && window.BSIMondi && BSIMondi.vialattea, null, { timeout: 30000 });
  await p.evaluate(async () => { await BSILab3D.caricaThree(); const d = document.createElement('div'); d.id = 'PR'; d.style.cssText = 'position:fixed;left:0;top:0;width:300px;z-index:2147483647;background:#000'; document.body.appendChild(d); window.S = new BSILab3D.Scena(d, 1); S.ren.setClearColor(0, 1); window.W = BSIAstroVivo;
    /* disegna e legge il colore medio di un riquadro (frazioni della tela, y dal basso) */
    window.media = (x, y, l) => { S.ogniFotogramma && 0; S.disegna(); const g = S.ren.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, n = Math.max(2, Math.round(l * w)), a = new Uint8Array(4 * n * n); g.readPixels(Math.round(x * w - n / 2), Math.round(y * h - n / 2), n, n, g.RGBA, g.UNSIGNED_BYTE, a); const r = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) r[k] += a[i + k] / (n * n); return r.map(v => Math.round(v)); }; });

  console.log('── La Via Lattea ──');
  const vl = await p.evaluate(() => { const t = BSIMondi.vialattea(THREE), D = t.image.data, w = t.image.width, h = t.image.height, L = (l, b) => D[4 * (Math.floor((b / 180 + .5) * h) * w + Math.floor(((((l + 180) % 360) + 360) % 360) / 360 * w))]; const fascia = []; for (let l = 0; l < 360; l += 10) fascia.push(Math.max(L(l, -4), L(l, -2), L(l, 2), L(l, 4))); return { fascia, centro: L(1, -3), anti: L(180, 2), poli: [L(90, 80), L(90, -80)], lmc: L(280.5, -32.9), vicino: L(280.5, -50) }; });
  vero('la fascia è continua a tutte le longitudini, cielo australe compreso', vl.fascia.every(v => v > 40), vl.fascia); vero('verso il Sagittario è più chiara che verso l’anticentro', vl.centro > vl.anti * 1.4, vl); vero('i poli galattici sono bui', vl.poli.every(v => v < 30), vl.poli); vero('la Grande Nube di Magellano c’è, staccata dalla fascia', vl.lmc > vl.vicino + 40, vl);

  console.log('── Il cielo calcolato ──');
  const cielo = await p.evaluate(() => { const V = W.volta(THREE, 100); S.aggiungi(V); S.vista.bersaglio.set(0, 0, 0); S.inquadra(0.5, Math.PI, 1.9); const R = Math.PI / 180, prova = h => { V.sole([Math.cos(h * R), 0, Math.sin(h * R)]); return media(.5, .5, .1); }; const alto = prova(50); S.inquadra(0.5, Math.PI, 1.62); /* 3° sull’orizzonte */ const r = { alto, tramonto: prova(0.5), notte: prova(-25) }; S.pulisci(); return r; });
  vero('col Sole alto il cielo è blu', cielo.alto[2] > cielo.alto[0] * 1.15 && cielo.alto[2] > 90, cielo); vero('al tramonto, basso verso il Sole, è rosso', cielo.tramonto[0] > cielo.tramonto[2] * 1.3, cielo); vero('di notte è buio', Math.max(...cielo.notte) < 75, cielo);

  console.log('── Galassie, gas, stella aperta ──');
  const gal = await p.evaluate(async () => { const L = []; for (let i = 0; i < 16; i++) L.push({ p: [(i % 4 - 1.5) * 2, ((i >> 2) - 1.5) * 2, 0], d: 1.9, tipo: i }); S.aggiungi(W.galassie(S, THREE, L, 3)); S.inquadra(14, -Math.PI / 2, 0.02); for (let k = 0; k < 200 && S._atlGal.fatti() < 16; k++) { if (!S._atlGal.giro()) break; } const acc = []; for (let i = 0; i < 16; i++) { const v = new THREE.Vector3(L[i].p[0], L[i].p[1], 0); S.disegna(); v.project(S.cam); acc.push(Math.max(...media(v.x / 2 + .5, v.y / 2 + .5, .03))); } const fuori = Math.max(...media(.03, .03, .03)), g = S._atlGal.fatti(); S.pulisci(); return { acc, fuori, g }; });
  vero('l’atlante ritrae sedici galassie', gal.g === 16, gal.g); vero('ognuna si vede al suo posto', gal.acc.every(v => v > 35), gal.acc); vero('fra una e l’altra il cielo resta nero', gal.fuori < 12, gal.fuori);
  const gas = await p.evaluate(() => { const G = W.gas(THREE, {}); S.aggiungi(G); G.scale.setScalar(3); S.inquadra(9, -1.5, 1.57); const q = (t, e) => { G.u.uTi.value = t; G.u.uE.value = e; return media(.5, .5, .2).reduce((a, c) => a + c); }; G.u.uTi.value = 0; G.u.uE.value = .6; S.disegna(); const r = { pn: media(.5, .5, .5), giovane: q(1, .05), vecchia: q(1, .8) }; S.pulisci(); return r; });
  vero('la nebulosa planetaria è accesa', Math.max(...gas.pn) > 50, gas); vero('la supernova si spegne mentre si espande', gas.giovane > gas.vecchia * 1.5 && gas.vecchia > 20, gas);
  const pol = await p.evaluate(() => { const P = W.politropo(THREE, 3); P.profilo(x => Math.max(0, 1 - x), .28, .5, 3); S.aggiungi(P); S.inquadra(9.6, -Math.PI / 4, 1.57); const r = { centro: media(.5, .5, .03), orlo: media(.5, .28, .03) }; S.pulisci(); return r; });
  vero('nella stella aperta il centro è più caldo (più chiaro e più blu) dell’orlo', pol.centro[2] > pol.orlo[2] * 1.5 && pol.centro[2] > 150, pol);

  console.log('── Dentro le sezioni ──');
  for (const [s, i] of [['sastrogal', 1], ['sastrogal', 3], ['sastrocosmo', 0], ['sastrostelle', 1], ['sastrostelle', 2], ['sastrocielo', 0]]) {
    await p.evaluate(() => { const d = document.getElementById('PR'); if (d) d.style.display = 'none'; }); await p.evaluate(s => window.goSection(s), s); await p.waitForFunction(s => document.querySelectorAll('#' + s + ' .bsiFX-schede button').length > 1, s, { timeout: 15000 });
    await p.evaluate(([s, i]) => document.querySelectorAll('#' + s + ' .bsiFX-schede button')[i].click(), [s, i]);
    const vivo = await p.waitForFunction(s => { const c = [...document.querySelectorAll('#' + s + ' .bsi3d-box canvas')].find(c => c.offsetParent); return c && c.width > 50; }, s, { timeout: 25000 }).then(() => 1, () => 0); await p.waitForTimeout(1200); vero(s + ', scheda ' + (i + 1) + ': la scena parte', vivo);
  }
  vero('nessun errore di pagina o di shader', !errori.length, errori.slice(0, 3)); await b.close(); console.log((ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
