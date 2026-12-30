#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_spectra_morfosi — ✨ Spectra diventa ciò che spiega (v359)

   1) le forme rispettano la loro legge: passo, diametro e verso destrorso del DNA,
      angoli del benzene, gabbia del C₆₀, imbuto di Schwarzschild, linee del dipolo,
      distribuzione dell'orbitale 3d z², cerchi di Hopf allacciati;
   2) le parole chiamano la forma giusta;
   3) nel nucleo: parlando di DNA la forma compare, poi torna quella della sezione, o il nucleo;
   4) a tutto schermo: disegna, cambia, si chiude con Esc e ridà il fuoco, su telefono
      non sborda; con «riduci movimento» non gira;
   5) sul telefono i pulsanti dell'ologramma stanno nella barra e le orbite nel pannello.

   USO   node tools/banchi/test_spectra_morfosi.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(opz) { const p = await (await b.newContext(Object.assign({ viewport: { width: 393, height: 780 }, serviceWorkers: 'block', isMobile: true, hasTouch: true }, opz))).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /shader|THREE|morfosi/i.test(m.text())) err.push(m.text().slice(0, 300)); }); await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSISpectraMorfosi && window.BSILab3D && window.BSISpectraCervello3D && window.BSIFisica, null, { timeout: 30000 }); return p; }
  const p = await pagina();
  console.log('\n── Le leggi ──');
  const L = await p.evaluate(() => {
    const M = BSISpectraMorfosi, o = {}, N = 30000, G = id => { const q = M.punti(id, N), a = []; for (let i = 0; i < N; i++) a.push([q.P[3 * i], q.P[3 * i + 1], q.P[3 * i + 2], q.C[3 * i], q.C[3 * i + 1], q.C[3 * i + 2]]); return a; };
    o.sani = M.ORDINE.map(id => { const q = M.punti(id, 6000); let m = 0, f = true; for (let i = 0; i < 6000; i++) { const r = Math.hypot(q.P[3 * i], q.P[3 * i + 1], q.P[3 * i + 2]); if (!isFinite(r) || !isFinite(q.C[3 * i])) f = false; m = Math.max(m, r); } return [id, f, +m.toFixed(2)]; });
    /* DNA: filamento azzurro (0,42 0,81 1) */
    const k = 1 / 3.57, D = G('dna').filter(v => Math.abs(v[3] - 0.42) < 0.001 && Math.abs(v[4] - 0.81) < 0.001); let s = 0; o.raggio = D.reduce((a, v) => a + Math.hypot(v[0], v[2]), 0) / D.length / k;
    /* si srotola con passi da provare: il passo giusto dà fasi concentrate, il verso giusto un segno solo */
    const fase = (pa, v) => { let c = 0, z = 0; D.forEach(q => { const a = Math.atan2(-q[2], q[0]) * v - 2 * Math.PI * (q[1] / k) / pa; c += Math.cos(a); z += Math.sin(a); }); return Math.hypot(c, z) / D.length; }; let mi = [0, 0]; for (let pa = 2.5; pa < 5; pa += 0.01) { const f = fase(pa, 1); if (f > mi[0]) mi = [f, pa]; } o.passo = mi; o.sinistro = Math.max(...[3, 3.4, 3.57, 3.8].map(q => fase(q, -1)));
    /* benzene: idrogeni in oro, a 0,248 nm dal centro */
    const H = G('molecola').filter(v => v[3] === 1 && Math.abs(v[4] - 0.78) < 0.001); const ce = Array(6).fill(0).map(() => [0, 0, 0]); H.forEach(v => { const j = ((Math.round(Math.atan2(v[2], v[0]) / (Math.PI / 3)) % 6) + 6) % 6; ce[j][0] += v[0]; ce[j][1] += v[2]; ce[j][2]++; }); o.H = ce.map(c => Math.hypot(c[0] / c[2], c[1] / c[2]) / 4);
    const bn = G('buconero').filter(v => Math.abs(v[0]) > 0); o.imbuto = Math.max(...bn.map(v => { const r = Math.hypot(v[0], v[2]); return Math.abs(v[1] + 0.62 - 2 * Math.sqrt(0.13 * Math.max(0, r - 0.13))); })); o.isco = Math.min(...bn.filter(v => v[3] > 0.95 && v[5] < 0.6).map(v => Math.hypot(v[0], v[2]))) / 0.13;
    const di = G('campo').filter(v => Math.hypot(v[0], v[1], v[2]) > 0.14); o.dip = Math.max(...di.map(v => { const r = Math.hypot(v[0], v[1], v[2]), s2 = 1 - v[1] * v[1] / r / r, l = r / s2; return Math.min(...[0.35, 0.55, 0.8, 1.12].map(q => Math.abs(q - l))); }));
    /* 3d z²: <cos²θ> = 11/21; <r> = 10,5 a₀ */
    const nu = G('nucleo'); o.cos2 = nu.reduce((a, v) => a + v[1] * v[1] / (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), 0) / N; o.rm = nu.reduce((a, v) => a + Math.hypot(v[0], v[1], v[2]), 0) / N / 0.055;
    const lo = G('caos'); o.ali = lo.filter(v => v[0] > 0).length / N;
    return o;
  });
  vero('undici forme, coordinate finite, raggio contenuto', L.sani.length === 11 && L.sani.every(x => x[1] && x[2] < 2.2), L.sani);
  vero('DNA: raggio ' + L.raggio.toFixed(2) + ' nm (1), passo ' + L.passo[1].toFixed(2) + ' nm (10,5 × 0,34 = 3,57), destrorso', Math.abs(L.raggio - 1) < 0.02 && Math.abs(L.passo[1] - 3.57) < 0.05 && L.passo[0] > 0.95 && L.sinistro < 0.4, L);
  vero('benzene: sei idrogeni a 0,248 nm dal centro', L.H.every(x => Math.abs(x - 0.248) < 0.003), L.H);
  vero('buco nero: superficie di Flamm esatta, disco da ' + L.isco.toFixed(2) + ' rₛ', L.imbuto < 1e-5 && L.isco > 2.99 && L.isco < 3.4, [L.imbuto, L.isco]);
  vero('dipolo: ogni punto su una linea r = L sin²θ', L.dip < 1e-4, L.dip);
  vero('3d z²: ⟨cos²θ⟩ = ' + L.cos2.toFixed(3) + ' (11/21 = 0,524), ⟨r⟩ = ' + L.rm.toFixed(2) + ' a₀ (10,5)', Math.abs(L.cos2 - 11 / 21) < 0.01 && Math.abs(L.rm - 10.5) < 0.12, [L.cos2, L.rm]);
  vero('Lorenz: visita tutte e due le ali', L.ali > 0.25 && L.ali < 0.75, L.ali);

  console.log('\n── Le parole e il nucleo ──');
  const W = await p.evaluate(() => [['La doppia elica del DNA', 'dna'], ['a black hole bends light', 'buconero'], ['i neuroni del cervello', 'cervello'], ['the Milky Way galaxy', 'galassia'], ['il campo magnetico terrestre', 'campo'], ['un anello aromatico', 'molecola'], ['l\'attrattore di Lorenz', 'caos'], ['buongiorno a tutti', null]].filter(x => BSISpectraMorfosi.per(x[0]) !== x[1]).map(x => [x, BSISpectraMorfosi.per(x[0])]));
  vero('ogni frase chiama la sua forma, un saluto nessuna', W.length === 0, W);
  await p.evaluate(() => document.querySelector('[data-s="sesplfis"]').click()); await p.waitForFunction(() => window.BSISpectraFigura && BSISpectraFigura.figura && BSISpectraFigura.figura.spectra.diventa && BSISpectraFigura.figura.spectra.casa, null, { timeout: 30000 }); await p.waitForTimeout(600);
  const n = await p.evaluate(() => { const F = BSISpectraFigura.figura, S = F.spectra, o = {}, giri = k => { for (let i = 0; i < k; i++) S.passo(0.05); }; S.dici('Il DNA è una doppia elica.'); giri(50); o.si = S.sciame.id === 'dna' && S.formaK > 0.9 && S.cuore.scale.x < 0.1; giri(400); o.casa = !!S.casa && S.sciame.id === S.casa && S.formaK > 0.9; S.veste(null); giri(100); o.torna = S.formaK < 0.02 && S.cuore.scale.x > 0.95 && !S.sciame.oggetto.visible;
    const az = F.box.querySelector('.bsiSF-az'); o.barra = az.contains(F.box.querySelector('.bsiSF-olo')) && az.contains(F.box.querySelector('.bsiSF-oi')); F.olo.mostra('pianeti'); let m = 0; for (let i = 0; i < 300; i++) { F.olo.passo(0.1); F.olo.scene.pianeti.userData.U.p.forEach(q => { m = Math.max(m, q.a * (1 + q.e)); }); } o.afelio = m; o.mezzo = F.olo.W / 2; return o; });
  vero('parlando di DNA il nucleo diventa la doppia elica', n.si, n); vero('finito di parlare, torna alla forma della sezione', n.casa, n); vero('senza una sezione, il nucleo ritorna', n.torna, n); vero('telefono: «apri» e «Interagisci» nella barra', n.barra); vero('le orbite di Keplero restano nel pannello (' + n.afelio.toFixed(2) + ' < ' + n.mezzo + ')', n.afelio < n.mezzo);

  console.log('\n── A tutto schermo ──');
  await p.evaluate(() => { const b = document.querySelector('.bsiSF-forme'); b.focus(); b.click(); }); await p.waitForSelector('#bsiMO canvas', { timeout: 15000 });
  const z = await p.evaluate(async () => { const M = BSISpectraMorfosi, o = {}, S = M.apri.S, cv = document.createElement('canvas'); cv.width = 80; cv.height = 120; const c = cv.getContext('2d', { willReadFrequently: true }), foto = () => { M.apri.passo(0.02); c.drawImage(document.querySelector('#bsiMO canvas'), 0, 0, 80, 120); return c.getImageData(0, 0, 80, 120).data; }, B = [...document.querySelectorAll('#bsiMO .sc button[data-forma]')]; let pr = null; o.f = B.map((b, i) => { b.click(); for (let k = 0; k < 50; k++) S.passo(0.05, 0); const a = foto(); let l = 0, d = 0; for (let k = 0; k < a.length; k += 4) { l += a[k] + a[k + 1] + a[k + 2] > 120; if (pr) d += Math.abs(a[k] - pr[k]) + Math.abs(a[k + 1] - pr[k + 1]) > 40; } pr = a; return [M.ORDINE[i], l, d, document.querySelector('#bsiMO .dice h3').textContent.length > 2 && b.getAttribute('aria-pressed')]; });
    B[1].click(); for (let k = 0; k < 10; k++) S.passo(0.05, 0); B[2].click(); o.interrotto = S.id === 'molecola' && [...S.geo.attributes.da.array].every(isFinite); o.fonti = M.ORDINE.filter(k => !M.FORME[k].fonte); o.largo = document.documentElement.scrollWidth; o.alti = [...document.querySelectorAll('#bsiMO button:not([hidden])')].every(b => b.offsetHeight >= 44); return o; });
  vero('ogni forma si vede ed è diversa dalla precedente', z.f.every((x, i) => x[1] > 60 && (i === 0 || x[2] > 60) && x[3] === 'true'), z.f); vero('un volo interrotto riparte da dove sono le particelle', z.interrotto); vero('ogni forma ha la fonte (il dipolo è formula da manuale)', z.fonti.join() === 'campo', z.fonti); vero('niente sborda, tasti da 44 px', z.largo <= 393 && z.alti, z);
  await p.keyboard.press('Escape'); vero('Esc chiude, libera la scheda grafica e ridà il fuoco', await p.evaluate(() => !document.getElementById('bsiMO') && !BSISpectraMorfosi.aperta() && document.activeElement.classList.contains('bsiSF-forme')));
  const c = await pagina({ reducedMotion: 'reduce' }); const q = await c.evaluate(async () => { await BSISpectraMorfosi.apri('dna'); const S = BSISpectraMorfosi.apri.S; for (let i = 0; i < 60; i++) S.passo(0.05, 0); return [S.punti.rotation.y, S.mat.uniforms.calmo.value, S.m]; }); vero('riduci movimento: niente giro né volo', q[0] === 0 && q[1] === 1 && q[2] === 1, q);
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
