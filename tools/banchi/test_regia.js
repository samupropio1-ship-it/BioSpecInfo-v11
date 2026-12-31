#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_regia — 🎥 la regia e la resa delle scene «Dal vero» (v361)

   1) l'ombra di contatto scurisce dove una sfera tocca il piano, non altrove, e non fa strisce;
   2) la camera apre, si posa e ondeggia; al tocco, alla rotellina e ai tasti lascia i comandi;
      ferma con «riduci movimento»; ferma durante un film;
   3) chi fatica scende da solo di un gradino alla volta;
   4) le otto scene nuove mostrano i numeri del modello.

   USO   node tools/banchi/test_regia.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(senza, opz) {
    const p = await (await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }, opz))).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'warning' && /scena dal vero/.test(m.text()) || m.type() === 'error' && /bsi-|shader|THREE/i.test(m.text())) err.push(m.text().slice(0, 300)); });
    await p.addInitScript(x => { localStorage.setItem('bsi_guide_v3', '1'); window.BSI_SENZA_REGIA = x; window.BSI_REGIA_PIENA = 1; }, senza); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIVive && BSIVive.tre && window.BSIRegia && window.BSIScoperteTesti && window.BSIScoperte && window.BSISpectraDiventa, null, { timeout: 30000 });
    await p.evaluate(() => { window.apriScena = async id => { const V = BSIVive, q = document.createElement('div'); q.style.cssText = 'position:fixed;top:0;left:0;width:360px;height:700px;overflow:auto;background:#000;z-index:99999'; const d = document.createElement('div'); q.appendChild(d); document.body.appendChild(q); const s = BSIScoperte.monta(V.SCENE[id] || id, d), h = V.tre(id, s, d); for (let i = 0; i < 150 && !(h.S && h.S.fotogrammi.length); i++) await new Promise(r => setTimeout(r, 40)); return { s, S: h.S, giri: (n, dt) => { for (let i = 0; i < n; i++) { s.ctl.tela._film.passo(dt || 0.04); h.S.fotogrammi.forEach(f => f(dt || 0.04)); } }, via: () => { h.spegni(); s.ctl.ferma(); q.remove(); } }; }; });
    return p;
  }

  const p = await pagina(1);
  console.log('\n── L\'ombra di contatto ──');
  const ao = await p.evaluate(async () => {
    const o = await apriScena('titola'), S = o.S, T = S.T, Po = S._post; o.s.ctl.ferma(); S.fotogrammi = []; S.pulisci(); if (S._real) S._real.spegni(); S.nelVuoto = true;
    const M = new T.MeshBasicMaterial({ color: 0x808080 }), pi = new T.Mesh(new T.PlaneGeometry(40, 40), M), sf = new T.Mesh(new T.SphereGeometry(1, 48, 32), M); sf.position.z = 1; S.radice.add(pi); S.radice.add(sf); S.vista.bersaglio.set(0, 0, 0); S.inquadra(12, -Math.PI / 2, 0.75); if (S._real) S._real.prima = () => false; Po.vignetta = 0; Po.mFine.uniforms.vignetta.value = 0; Po.forza = 0;
    const W = S.ren.domElement.width, H = S.ren.domElement.height, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }), foto = k => { Po.ao = k; S.disegna(); q.drawImage(S.ren.domElement, 0, 0); return q.getImageData(0, 0, W, H).data; }, senza = foto(0), con = foto(0.85);
    function px(x, y, z) { const v = new T.Vector3(x, y, z).project(S.cam); const i = Math.round((v.x + 1) / 2 * W), j = Math.round((1 - v.y) / 2 * H); let a = 0, b = 0, n = 0; for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) { const k = 4 * ((j + w) * W + i + u); a += senza[k]; b += con[k]; n++; } return b / a; }
    const vicino = px(0, -0.62, 0), prova = [-0.62, -0.8, -1, -1.3].map(y => [px(0, y, 0), Math.pow(1 - Math.pow(1 + y * y, -1.5), 1 / 2.2)]), lontano = [[3.4, -2, 0], [-3.4, -2, 0], [3, 2.5, 0], [-3, 2.5, 0]].map(x => px(...x)), riga = []; for (let y = -3.4; y < 3.6; y += 0.05) riga.push(px(3.2, y, 0)); const m = riga.reduce((a, b) => a + b) / riga.length, sc = Math.max(...riga.map(x => Math.abs(x - m))); const vic = S.cam.near; o.via(); return { vicino, prova, lontano, sc, vic };
  });
  vero('dove la sfera tocca il piano si scurisce (×' + ao.vicino.toFixed(2) + ')', ao.vicino < 0.85, ao); vero('segue il conto esatto per una sfera posata, 1 − (R/d)³, entro 0,1', ao.prova.every(x => Math.abs(x[0] - x[1]) < 0.1), ao.prova); vero('sul piano aperto non cambia', ao.lontano.every(x => x > 0.96), ao.lontano); vero('nessuna striscia sul piano (scarto massimo ' + (100 * ao.sc).toFixed(1) + '%)', ao.sc < 0.03, ao.sc); vero('il piano vicino della camera torna com\'era', Math.abs(ao.vic - 0.01) < 1e-9, ao.vic);

  console.log('\n── La camera ──');
  const f = await p.evaluate(() => { const m = BSIRegia.mossa, o = { a: m(0), b: m(2.6), salto: 0, am: 0 }; let u = m(0); for (let t = 0; t < 120; t += 0.02) { const v = m(t); o.salto = Math.max(o.salto, Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]), Math.abs(v[2] - u[2])); if (t > 2.6) o.am = Math.max(o.am, Math.abs(v[0])); u = v; } return o; });
  vero('parte da lontano e si posa sul soggetto', f.a[1] > 1.4 && Math.abs(f.b[0]) < 1e-9 && Math.abs(f.b[1] - 1) < 1e-9 && Math.abs(f.b[2]) < 1e-9, f); vero('nessuno scatto (al massimo ' + (f.salto * 57.3).toFixed(1) + '° in un cinquantesimo di secondo), poi ondeggia di pochi gradi', f.salto < 0.03 && f.am < 0.14, f);
  await p.context().close(); const c = await pagina(0);
  const v = await c.evaluate(async () => {
    const out = {}, giu = (S, e) => S.ren.domElement.dispatchEvent(e), th = S => [S.vista.th, S.vista.r, S.vista.ph], ug = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9); let o = await apriScena('titola'), S = o.S, a;
    S.attiva = true; out.lontano = S.vista.r / S.vistaIniziale.r; for (let i = 0; i < 70; i++) o.giri(1); out.posata = [S.vista.r / S.vistaIniziale.r, S.vista.th - S.vistaIniziale.th]; a = th(S); o.giri(60); out.ondeggia = !ug(a, th(S));
    S._film = true; a = th(S); S.regia.passo(0.04); S.regia.passo(0.04); out.film = ug(a, th(S)); S._film = false;
    giu(S, new PointerEvent('pointerdown', { pointerId: 7, bubbles: true })); giu(S, new PointerEvent('pointerup', { pointerId: 7, bubbles: true })); a = th(S); o.giri(40); out.tocco = ug(a, th(S)); o.via();
    o = await apriScena('titola'); S = o.S; S.box.querySelectorAll('.bsi3d-barra button')[1].click(); a = th(S); o.giri(40); out.tasto = ug(a, th(S)) && Math.abs(S.vista.r - S.vistaIniziale.r) < 1e-9; o.via();
    o = await apriScena('titola'); S = o.S; giu(S, new WheelEvent('wheel', { deltaY: 10 })); a = th(S); o.giri(40); out.rotella = ug(a, th(S));
    /* un dispositivo lento: fotogrammi da 60 ms */ const re = S.regia, L = [], vero = performance.now.bind(performance); let k = 0; S.attiva = true; re.ora = 0; re.media = 0; re.conta = 0; re.livello = 2; S.cinema(false); S.cinema({ ao: 0.85 }); performance.now = () => (k += 60); try { for (let i = 0; i < 130; i++) { re.passo(0.04); L.push(re.livello + (S._post ? 'r' : '') + (S._post && S._post.ao ? 'o' : '')); } } finally { performance.now = vero; } out.gradini = L.filter((x, i) => x !== L[i - 1]); o.via(); return out;
  });
  vero('all\'apertura è lontana, dopo tre secondi è al suo posto', v.lontano > 1.2 && Math.abs(v.posata[0] - 1) < 0.03 && Math.abs(v.posata[1]) < 0.05, v); vero('poi ondeggia; durante un film sta ferma', v.ondeggia && v.film, v); vero('un tocco, la rotellina o un tasto della barra la fermano per sempre', v.tocco && v.tasto && v.rotella, v); vero('un dispositivo lento toglie prima l\'ombra, poi la resa', v.gradini.join() === '2ro,1r,0', v.gradini);
  await c.context().close(); const r = await pagina(0, { reducedMotion: 'reduce' });
  vero('con «riduci movimento» la camera non si muove', await r.evaluate(async () => { const o = await apriScena('titola'), S = o.S, a = [S.vista.th, S.vista.r]; o.giri(40); const y = Math.abs(S.vista.r / S.vistaIniziale.r - 1) < 1e-9 && a[0] === S.vista.th; o.via(); return y; }));

  console.log('\n── Le otto scene nuove ──');
  const o8 = await r.evaluate(async () => {
    const K = BSIVive.K, out = {}, att = ms => new Promise(r => setTimeout(r, ms)), T3 = () => THREE;
    /* urea: le molecole del carrello, contate atomo per atomo, e la parte giusta della membrana */
    let o = await apriScena('urea'); await att(900); const C = {}; o.S.radice.children.filter(g => g.isGroup && g.pronta).forEach((g, i) => { let n = 0; g.traverse(m => { if (n || !m.isMesh) return; n = m.isInstancedMesh ? m.count : m.geometry && m.geometry.attributes.dove ? m.geometry.instanceCount : 0; }); /* v365: gli atomi sono impostori, uno per copia della geometria */ C[i] = n; }); out.atomi = Object.values(C);
    const dove = {}; [['mat', 0.5], ['sint', 1.5], ['lia', 2.5], ['arg', 3.5]].forEach(x => { o.s.g = x[1]; o.s.ctl.ferma && 0; o.S.fotogrammi.forEach(f => f(0)); const g = o.S.radice.children.filter(z => z.isGroup && z.visible && z.pronta).map(z => z.position.z); dove[x[0]] = [Math.min(...g), Math.max(...g)]; }); out.dove = dove; o.via();
    /* rese: il livello nei due cilindri è la resa calcolata */
    o = await apriScena('rese'); o.giri(3); const li = o.S.radice.children.filter(m => m.isMesh && m.geometry.type === 'CylinderGeometry' && m.renderOrder === 6).map(m => m.scale.y / 2.4); out.rese = [li, [K.resa(o.s.y / 100, o.s.n), K.resa(o.s.y / 100, o.s.n, 1)]]; o.via();
    /* gruppi: la somma delle quote dei punti è la somma delle distanze² del modello */
    o = await apriScena('gruppi'); o.giri(400); const M = new (T3().Matrix4)(), pu = o.S.radice.children.filter(m => m.isInstancedMesh && m.count === 200)[0]; let J = 0; o.s.p.forEach((a, i) => { pu.getMatrixAt(i, M); J += (M.elements[14] - 0.1) / 8; }); out.J = [J, o.s.p.reduce((S, a) => { const z = o.s.v[a[2]]; return S + (a[0] - z[0]) ** 2 + (a[1] - z[1]) ** 2; }, 0)]; o.via();
    /* dueversi: tre gradini accesi per rampa; interazione: quante tasche occupate; memoria: quanti neuroni accesi */
    o = await apriScena('interazione'); o.s.d = 7; o.S.fotogrammi.forEach(f => f(0)); const ib = o.S.radice.children.filter(m => m.isInstancedMesh && m.count === 12)[0]; let nb = 0; for (let i = 0; i < 12; i++) { ib.getMatrixAt(i, M); nb += Math.hypot(M.elements[0], M.elements[1], M.elements[2]) > 0.01; } out.tasche = [nb, Math.ceil(12 * o.s.i / (1 + o.s.i) - 1e-9)]; o.via();
    return out;
  });
  vero('urea: ogni molecola ha tutti i suoi atomi', JSON.stringify(o8.atomi) === JSON.stringify([21, 25, 38, 26, 12, 16, 12, 8]), o8.atomi);
  vero('urea: solo il primo enzima è nel mitocondrio, gli altri tre nel citoplasma', o8.dove.mat[1] > 1.5 && ['sint', 'lia', 'arg'].every(k => o8.dove[k][0] < -1.5), o8.dove);
  vero('rese: i due cilindri si riempiono fino alla resa calcolata', o8.rese[0].length === 2 && o8.rese[0].every((x, i) => Math.abs(x - o8.rese[1][i]) < 1e-3), o8.rese);
  vero('gruppi: le quote dei punti sommano alla somma delle distanze²', Math.abs(o8.J[0] - o8.J[1]) < 0.01 * o8.J[1] + 1e-4, o8.J); vero('interazione: tante tasche occupate quante ne prevede I/Kᵢ', o8.tasche[0] === o8.tasche[1], o8.tasche);
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
