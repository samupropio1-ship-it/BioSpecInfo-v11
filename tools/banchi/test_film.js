#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_film — 🎬 ogni animazione diventa un film

   PERCHE' QUESTO BANCO ESISTE
   Un film vuoto, a scatti o che non si apre è peggio di nessun film. Qui si gira
   davvero, si riapre il file con il lettore del browser e si confrontano durata,
   misure e immagini; si controlla che il tempo della simulazione avanzi di passi
   esatti, che la pagina torni com'era, che l'obiettivo tenga fermo il piano a
   fuoco e che il bagliore non tocchi la scena.

   USO   node tools/banchi/test_film.js   (serve un server su :8899)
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
  const nuova = async () => { const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true })).newPage(); pg.setDefaultTimeout(60000); pg.on('pageerror', e => errs.push(e.message.slice(0, 200))); await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} }); await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 }); await pg.waitForFunction(() => !!(window.BSIFilm && window.BSISpectraLive && window.BSIScopri), null, { timeout: 90000 });
    await pg.evaluate(() => { window.APRI = async r => { const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(r.blob); await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(new Error('il lettore rifiuta il file: ' + (v.error && v.error.message))); setTimeout(() => ko(new Error('il file non si apre')), 15000); }); return v; }; window.FERMO = async (v, s) => { v.currentTime = s; await new Promise(ok => { v.onseeked = ok; }); await new Promise(ok => setTimeout(ok, 80)); const c = document.createElement('canvas'); c.width = 90; c.height = Math.round(90 * v.videoHeight / v.videoWidth); const q = c.getContext('2d'); q.drawImage(v, 0, 0, c.width, c.height); return q.getImageData(0, 0, c.width, c.height).data; }; window.DIV = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }; }); return pg; };
  const [pg, p3] = await Promise.all([nuova(), nuova()]);

  const parteA = async () => {
    console.log('── I conti ──');
    const C = await pg.evaluate(async () => { const K = BSIFilm.K, m = K.mossa; return { mi: [K.misure('v', 1080), K.misure('q', 1080), K.misure('o', 2160)].join('|'), gi: m('giro', 0.5)[0] / Math.PI, en: [m('entra', 0)[1], m('entra', 1)[1]].join(), fe: m('fermo', 0.7).join(), pi: K.piano('9,5·10<sup>−15</sup> m<br>v<sub>2</sub> &lt; <b>3</b> x<sup>ab</sup>'), po: ['v', 'q', 'o'].every(f => { const [W, H] = K.misure(f, 1080); return [0.3, 0.7, 1.6].every(r => { const p = K.posto(W, H, r, true); return p[0] >= 0 && p[1] >= 0 && p[0] + p[2] <= W + 1 && p[1] + p[3] <= H + 1 && Math.abs(p[3] / p[2] - r) < 1e-9; }); }), co: [(await K.codec(1080, 1920, 30, 14e6) || {}).codec, (await K.codec(1080, 1920, 60, 2e7) || {}).codec].join() }; });
    att('misure: 9:16, 1:1, 16:9 in 4K', '1080,1920|1080,1080|3840,2160', C.mi); att('giro completo: a metà è mezzo giro', 1, C.gi); att('si avvicina: da 1,5 a 0,85 volte la distanza', '1.5,0.85', C.en); att('camera ferma', '0,1,0', C.fe); att('esponenti e pedici leggibili nel film', '9,5·10⁻¹⁵ m\nv₂ < 3 x^(ab)', C.pi); vero('la scena sta sempre dentro il quadro, senza deformarsi', C.po); vero('formato H.264 o VP9, livello adatto (' + C.co + ')', /^(avc1\.640028,avc1\.64002a|vp09.*)$/.test(C.co));

    console.log('\n── Un film di una scena 2D ──');
    await pg.evaluate(() => BSIScopri.apri('boltzmann')); await pg.waitForFunction(() => [...document.querySelectorAll('#smaestri canvas')].some(c => c._film && c.offsetParent)); await pg.waitForTimeout(1200);
    const R = await pg.evaluate(async () => { const c = [...document.querySelectorAll('#smaestri canvas')].find(c => c._film && c.offsetParent), o = {}, passo0 = c._film.passo, w0 = c.width, T = []; c._film.passo = dt => { T.push(dt); return passo0(dt); };
      const r = await BSIFilm.gira(c, { lato: 360, durata: 2, fps: 30, inizio: true }); c._film.passo = passo0; o.n = r.n; o.passi = T.length + ',' + T[0] + ',' + T.slice(1).every(x => Math.abs(x - 1 / 30) < 1e-12); const v = await APRI(r); o.mis = v.videoWidth + 'x' + v.videoHeight; o.dur = v.duration; o.esatto = r.esatto; const a = await FERMO(v, 0.6), z = await FERMO(v, 1.5); o.muove = DIV(a, z); o.luce = a.reduce((x, y) => x + y, 0) / a.length;
      c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 600)); o.w = Math.abs(c.width / c.clientWidth - BSIRisoluzione.dpr()) < 0.02; const te = () => c.parentNode.querySelector('.bsiFX-anim span').textContent, t0 = te(); await new Promise(r => setTimeout(r, 500)); o.viva = te() !== t0; return o; });
    att('60 fotogrammi per 2 secondi', 60, R.n); att('il tempo avanza di 1/30 s esatto', '60,0,true', R.passi); att('il lettore apre il file alla misura giusta', '360x640', R.mis); circa('durata (s)', 2, R.dur, 0.02); vero('codifica fotogramma per fotogramma', R.esatto); vero('l\'immagine c\'è (' + R.luce.toFixed(1) + ') e si muove (' + R.muove.toFixed(3) + ')', R.luce > 50 && R.muove > 0.3); vero('dopo la ripresa la scena torna com\'era (' + R.w + ') e riparte (' + R.viva + ')', R.w && R.viva);
    const L = await pg.evaluate(async () => { const c = [...document.querySelectorAll('#smaestri canvas')].find(c => c._film && c.offsetParent), q = c.getContext('2d'); c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 700)); const h = [...document.querySelectorAll('.bsiFM-luce')].find(x => x.parentNode === c.parentNode), o = []; o.push(!!h && h.offsetWidth === c.offsetWidth); o.push(getComputedStyle(h).pointerEvents === 'none' && getComputedStyle(h).mixBlendMode === 'screen'); const a = q.getImageData(0, 0, c.width, c.height).data.slice(); BSIFilm.luce(c); o.push(DIV(a, q.getImageData(0, 0, c.width, c.height).data) === 0); const m = BSIRisoluzione.modo(); BSIRisoluzione.imposta('risparmio'); await new Promise(r => setTimeout(r, 300)); o.push(h.style.display === 'none' || !h.isConnected); BSIRisoluzione.imposta(m); return o.join(); });
    att('bagliore: sopra la scena, non intercetta il dito, non cambia un pixel, spento in Risparmio', 'true,true,true,true', L);

    console.log('\n── La finestra ──');
    await pg.evaluate(() => { const c = [...document.querySelectorAll('#smaestri canvas')].find(c => c._film && c.offsetParent), b = [...c.parentNode.querySelectorAll('.bsiFX-anim button')].find(x => x.textContent === '🎬'); b.focus(); b.click(); }); await pg.waitForSelector('#bsiFM .sch canvas');
    const W = await pg.evaluate(() => { const f = document.querySelector('#bsiFM'), i = f.querySelector('input[type=text]'); return [i.value, f.getAttribute('role'), f.scrollWidth <= innerWidth, [...f.querySelectorAll('button')].every(b => b.offsetHeight >= 40 || b.hidden || !b.offsetParent)].join(); }); att('titolo, ruolo, larghezza, pulsanti comodi', 'Ludwig Boltzmann,dialog,true,true', W);
    const preme = t => pg.evaluate(t => [...document.querySelectorAll('#bsiFM button')].find(b => b.offsetParent && b.textContent.includes(t)).click(), t);
    await pg.evaluate(() => { const g = BSIFilm.K.misure; BSIFilm.K.misure = (f, l) => g(f, Math.min(l, 240)); }); await preme('6 s'); await preme('1:1'); await preme('Gira il film'); await pg.waitForTimeout(400); await preme('Ferma'); await pg.waitForFunction(() => /interrotta/.test(document.querySelector('#bsiFM .st').textContent)); vero('si può fermare a metà', true);
    await preme('Gira ancora'); await pg.waitForSelector('#bsiFM video'); const D = pg.waitForEvent('download'); await preme('Salva'); vero('il film si salva col nome del titolo', /^ludwig-boltzmann\.(mp4|webm)$/.test((await D).suggestedFilename()));
    await pg.keyboard.press('Escape'); att('Esc chiude e il fuoco torna sul pulsante', 'true,🎬', await pg.evaluate(() => [!document.querySelector('#bsiFM'), document.activeElement.textContent].join()));
    const RI = await pg.evaluate(async () => { const c = [...document.querySelectorAll('#smaestri canvas')].find(c => c._film && c.offsetParent), VE = window.VideoEncoder; window.VideoEncoder = undefined; try { const r = await BSIFilm.gira(c, { lato: 240, durata: 1, fps: 30 }); return [r.esatto, r.blob.size > 2000].join(); } catch (e) { return e.message; } finally { window.VideoEncoder = VE; } }); att('senza WebCodecs si riprende in diretta', 'false,true', RI);
  };

  const parteB = async () => {
    await p3.evaluate(() => BSISpectraLive.calcolo.apriSezione('sstruct')); await p3.waitForFunction(() => window.BSILab3D && BSILab3D.scene().some(s => s.box.offsetParent && s.radice.children.length && s._real)); await p3.waitForTimeout(2500);
    const O = await p3.evaluate(async () => { const S = BSILab3D.scene().find(s => s.box.offsetParent && s._real), o = {}, v0 = [S.vista.r, S.vista.th, S.vista.ph].join(), T = THREE; S.visibile = true;
      /* l'obiettivo: durante le pose si guarda dove cadono il punto a fuoco e un punto vicino */
      const R = S._real, reale = S.ren.render, pun = [], b = S.vista.bersaglio.clone(); let conta = false, dir; S.ren.render = function (sc, cam) { if (conta && sc === S.sc) { cam.updateMatrixWorld(); const m = new T.Matrix4().copy(cam.matrixWorld).invert(), P = p => { const v = new T.Vector4(p.x, p.y, p.z, 1).applyMatrix4(m).applyMatrix4(cam.projectionMatrix); return [v.x / v.w * 100, v.y / v.w * 150]; }; pun.push([P(b), P(b.clone().add(dir))]); } return reale.apply(S.ren, arguments); };
      const r = await BSIFilm.gira(S, { lato: 200, durata: 0.2, fps: 30, pose: 2, mossa: 'giro' }); o.n = r.n; const v = await APRI(r); o.mis = v.videoWidth + 'x' + v.videoHeight; o.div = DIV(await FERMO(v, 0), await FERMO(v, 0.17)); o.rit = v0 === [S.vista.r, S.vista.th, S.vista.ph].join(); o.lib = !S._film && !S._dim;
      S._film = true; S._dim = [200, 300]; S.ren.setPixelRatio(1); S.ren.setSize(200, 300, false); S.punta(); dir = S.cam.position.clone().sub(b).multiplyScalar(0.3); o.ok = R.prima(); R.bersagli(); R.n = 0; conta = true; for (let i = 0; i < 12; i++) R.posa(R.r * 0.07); conta = false; S._film = false; S._dim = null; S.ren.render = reale; S.adatta(); const la = k => Math.max(...pun.map(p => p[k][0])) - Math.min(...pun.map(p => p[k][0])); o.fuoco = la(0); o.fuori = la(1); return o; });
    att('3D: sei fotogrammi alla misura chiesta', '6,200x356', O.n + ',' + O.mis); vero('la camera gira intorno (differenza ' + O.div.toFixed(2) + ')', O.div > 0.5); vero('vista e misure della pagina ripristinate', O.rit && O.lib); vero('obiettivo: il piano a fuoco resta fermo entro il pixel (' + O.fuoco.toFixed(2) + '), il resto si sfoca (' + O.fuori.toFixed(2) + ')', O.ok && O.fuoco < 1.3 && O.fuori > O.fuoco * 2);
    const Q = await p3.evaluate(async () => { BSISpectraLive.calcolo.apriSezione('snubeism'); window.BSI_CINEMA_K = 0.2; BSIFisica.vai('snubeism', '🏛 Pilastri'); const A = ms => new Promise(r => setTimeout(r, ms)); let S; for (let i = 0; i < 60 && !S; i++) { await A(300); S = BSILab3D.scene().find(s => s.box.offsetParent && s._quadro); } await A(1500); const r = await BSIFilm.gira(S, { lato: 120, durata: 0.1, fps: 30, pose: 1 }), v = await APRI(r), d = await FERMO(v, 0.05); return [r.n, d.some((x, i) => i % 4 < 3 && x > 25)].join(); }); att('una scena di cinema cosmico diventa un film', '3,true', Q);
  };
  await Promise.all([parteA(), parteB()]);
  att('nessun errore JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
