/* ════════════════════════════════════════════════════════════════════════════
   bsi-spectra-abito.js — 🧬 SPECTRA PRENDE LA FORMA DELLA SEZIONE (v362)

   Si cambia sezione e Spectra cambia corpo, dappertutto:
     · nel pallino in basso a destra, sempre visibile: le stesse particelle, disegnate senza WebGL,
       volano dalla forma vecchia alla nuova; le leggi vive si muovono anche lì;
     · nella figura grande (aree, console, ologramma): la forma della sezione è quella di riposo.
       Se Spectra parla di altro diventa quell'altro, poi torna alla forma della sezione.

   La forma viene dalle tappe già scelte per ogni sezione (bsi-spectra-sezioni.js). Fra le tappe si prende la
   prima; se un'altra sezione l'ha già, quella meno usata, così sezioni vicine non si somigliano.

   Con «riduci movimento» e nel modo Risparmio la forma cambia ma resta ferma. Coperta o fuori vista non disegna.

   API: BSISpectraAbito.di(sezione) → la richiesta scelta · .ora() → { sez, k, titolo } · .cambia(sezione) → Promise
   ════════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, M = g.BSISpectraMorfosi, X = g.BSISpectraDiventa, Z = g.BSISpectraSezioni, F = g.BSIFisica; if (!D || !M || !X || !Z || !F) return;
  var t = F.t, calmo = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches, N = 1700, LATO = 132;
  function fermo() { return calmo || !!(g.BSIRisoluzione && g.BSIRisoluzione.modo && g.BSIRisoluzione.modo() === 'risparmio'); }

  /* ── quale forma per quale sezione ── */
  /* i Maestri hanno per tappe solo simulazioni intere, troppo pesanti per un pallino */
  var SOLE = { smaestri: 'sistema solare' }, SCELTE = null;
  function scelte() {
    if (SCELTE) return SCELTE; var uso = {}, visto = {}, ordine = [], prec = null; SCELTE = {};
    /* nell'ordine del menu, così due voci vicine non hanno la stessa forma */
    [].map.call(D.querySelectorAll('.nav-btn[data-s]'), function (b) { return b.dataset.s; }).concat(Object.keys(Z.MAPPA)).forEach(function (s) { if (Z.MAPPA[s] && !visto[s]) { visto[s] = 1; ordine.push(s); } });
    ordine.forEach(function (s) {
      var L = (SOLE[s] ? [SOLE[s]] : Z.MAPPA[s]).filter(function (q) { return !/^sc:/.test(q); }), m = null, u = Infinity;
      L.forEach(function (q) { var k = q.toLowerCase(), v = (uso[k] || 0) + (k === prec ? 100 : 0); if (v < u) { u = v; m = q; } });
      if (m) { SCELTE[s] = m; prec = m.toLowerCase(); uso[prec] = (uso[prec] || 0) + 1; }
    }); return SCELTE;
  }
  function di(s) { return scelte()[s] || null; }

  /* ── il disegno del pallino: luce che si somma in una piccola lastra ── */
  var fab = null, tela = null, c2 = null, lastra = null, L = new Float32Array(LATO * LATO * 3), A = null, da = null, m = 1, giro = 0, incl = 0, vuole = 0, tv = 0, pari = 0, ora = { sez: null, k: null, titolo: '' }, turno = 0, sporca = true, passi = 0;
  function attacca() {
    fab = D.getElementById('bsiJV-fab'); if (!fab) return false;
    if (!tela) { tela = D.createElement('canvas'); tela.width = tela.height = LATO; tela.className = 'bsiAB-tela'; tela.setAttribute('aria-hidden', 'true'); c2 = tela.getContext('2d'); if (!c2) return false; lastra = c2.createImageData(LATO, LATO);
      var st = D.createElement('style'); st.id = 'bsiAB-stile'; st.textContent = '#bsiJV-fab .bsiAB-tela{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 42%,#0d2246 0%,#050b1e 72%);pointer-events:none}.bsiAB-nome{position:fixed;z-index:99989;max-width:min(230px,58vw);padding:7px 13px;border-radius:999px;background:rgba(5,11,30,.94);border:1px solid #5eead4;color:#e9fffb;font:600 13px/1.25 system-ui,sans-serif;pointer-events:none;transform:translate(-100%,-50%);opacity:0;transition:opacity .25s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bsiAB-nome.vis{opacity:1}@media (prefers-reduced-motion:reduce){.bsiAB-nome{transition:none}}@media print{.bsiAB-nome{display:none}}'; D.head.appendChild(st); }
    if (tela.parentNode !== fab) { fab.appendChild(tela); sporca = true; } if (ora.titolo && fab.title.indexOf(ora.titolo) < 0) titolo(); return true;
  }
  function titolo() { if (fab && ora.titolo) fab.title = t('Spectra: l\'assistente di questa materia · ora è: ', 'Spectra: this subject\'s assistant · now it is: ') + ora.titolo; }
  function posto(i, o) {   /* dove sta la particella i in questo momento del volo, e di che colore è */
    var j = 3 * i, B = A.Pv, C = A.Cv; if (m >= 1 || !da) { o[0] = B[j]; o[1] = B[j + 1]; o[2] = B[j + 2]; o[3] = C[j]; o[4] = C[j + 1]; o[5] = C[j + 2]; return; }
    var s = (i * 0.61803398875) % 1, u = Math.max(0, Math.min(1, m * 1.55 - s * 0.55)); u = u * u * (3 - 2 * u); var v = Math.sin(Math.PI * u), a = v * 1.9, x = da.P[j] + (B[j] - da.P[j]) * u, z = da.P[j + 2] + (B[j + 2] - da.P[j + 2]) * u, h = 1 + 0.35 * v * (s - 0.3);
    o[0] = (x * Math.cos(a) - z * Math.sin(a)) * h; o[1] = (da.P[j + 1] + (B[j + 1] - da.P[j + 1]) * u) * h; o[2] = (x * Math.sin(a) + z * Math.cos(a)) * h; for (var q = 0; q < 3; q++) o[3 + q] = da.C[j + q] + (C[j + q] - da.C[j + q]) * u;
  }
  var O = [0, 0, 0, 0, 0, 0];
  function disegna() {
    if (!A || !c2 || (g.BSISpectraScena && g.BSISpectraScena.attiva())) return; var W = LATO, i, x, y, cy = Math.cos(giro), sy = Math.sin(giro), cx = Math.cos(incl), sx = Math.sin(incl), k = W * 0.5 / A.raggio * 0.86, d = lastra.data; L.fill(0);
    for (i = 0; i < N; i++) {
      posto(i, O); var X1 = O[0] * cy + O[2] * sy, Z1 = -O[0] * sy + O[2] * cy, Y1 = O[1] * cx - Z1 * sx, Z2 = O[1] * sx + Z1 * cx, p = 4.3 / (4.3 - Math.min(2.6, Z2)), px = W / 2 + X1 * k * p, py = W / 2 - Y1 * k * p, ix = Math.round(px), iy = Math.round(py); if (!(ix > 1 && iy > 1 && ix < W - 2 && iy < W - 2)) continue;
      for (y = -1; y < 2; y++) for (x = -1; x < 2; x++) { var ax = ix + x - px, ay = iy + y - py, w = Math.exp(-(ax * ax + ay * ay) * 1.15) * 0.62 * p, e = 3 * ((iy + y) * W + ix + x); L[e] += O[3] * w; L[e + 1] += O[4] * w; L[e + 2] += O[5] * w; }
    }
    for (i = 0; i < W * W; i++) { var r = L[3 * i], v = L[3 * i + 1], b = L[3 * i + 2], a = 1 - Math.exp(-1.6 * Math.max(r, v, b)), mx = Math.max(r, v, b, 1e-6); d[4 * i] = 255 * r / mx; d[4 * i + 1] = 255 * v / mx; d[4 * i + 2] = 255 * b / mx; d[4 * i + 3] = 255 * a; }
    c2.putImageData(lastra, 0, 0); passi++;
  }
  /** porta avanti il pallino di dt secondi */
  function passo(dt) {
    if (!A) return; var f = M.FORME[ora.k], st = fermo(); if (st) { if (m < 1) { m = 1; sporca = true; } if (sporca) { giro = 0; incl = vuole; disegna(); sporca = false; } return; }
    m = Math.min(1, m + dt / 1.5); incl += (vuole - incl) * Math.min(1, dt * 1.8);
    if (f && f.moto && !f.scena) { tv += dt; pari ^= 1; try { f.moto(A, A.Pv, A.Cv, tv, pari, N, dt); } catch (e) { } }
    if (m < 1) giro += (Math.round(giro / 6.2832) * 6.2832 - giro) * Math.min(1, dt * 3); else if (f && f.piatta) giro = 0.28 * Math.sin(tv * 0.5 + (f.moto ? 0 : (tv += dt))); else giro += dt * (f && f.ferma ? 0.12 : 0.5);
    disegna(); sporca = false;
  }

  /* ── cambiare abito ── */
  function dilloAccanto() {
    if (!fab || !ora.titolo) return; var r = fab.getBoundingClientRect(); if (!r.width || getComputedStyle(fab).visibility === 'hidden' || +getComputedStyle(fab).opacity < 0.5 || coperto()) return;
    var n = D.querySelector('.bsiAB-nome'); if (!n) { n = D.createElement('div'); n.className = 'bsiAB-nome'; n.setAttribute('aria-hidden', 'true'); D.body.appendChild(n); }
    n.textContent = ora.titolo; n.style.left = Math.round(r.left - 8) + 'px'; n.style.top = Math.round(r.top + r.height / 2) + 'px'; n.classList.add('vis'); clearTimeout(n._t); n._t = setTimeout(function () { n.classList.remove('vis'); }, 2400);
  }
  /** il nome di ciò che Spectra è adesso, quando lo decide la scena 3D */
  function dichiara(s, zitta) { ora.titolo = s; titolo(); if (!zitta) dilloAccanto(); }
  function vesti() { var FI = g.BSISpectraFigura && g.BSISpectraFigura.figura, S = FI && FI.spectra; if (S && S.veste && ora.k && S.casa !== ora.k) S.veste(ora.k); }
  function cambia(sez) {
    var q = di(sez), x = q && X.trova(q), mio = ++turno; if (!x) return Promise.resolve(false);
    return x.prepara().then(function (k) {
      if (mio !== turno) return false; var f = M.FORME[k], prima = ora.k, b, i, R = 0; if (!f) return false; ora = { sez: sez, k: k, titolo: f.nome[t(0, 1)] };
      if (k !== prima || !A) {
        if (A) { var P = new Float32Array(3 * N), C = new Float32Array(3 * N); for (i = 0; i < N; i++) { posto(i, O); P[3 * i] = O[0]; P[3 * i + 1] = O[1]; P[3 * i + 2] = O[2]; C[3 * i] = O[3]; C[3 * i + 1] = O[4]; C[3 * i + 2] = O[5]; } da = { P: P, C: C }; m = 0; } else m = 1;
        b = M.punti(k, N); b.Pv = b.P.slice(); b.Cv = b.C.slice(); /* quanto è larga: il 97° percentile delle distanze, così un punto lontano non rimpicciolisce tutto */
        var di2 = []; for (i = 0; i < N; i++) { R = Math.hypot(b.P[3 * i], b.P[3 * i + 1], b.P[3 * i + 2]); if (R === R) di2.push(R); } di2.sort(function (u, v) { return u - v; }); b.raggio = Math.max(0.5, di2[Math.floor(di2.length * 0.97)] || 1); A = b; vuole = f.inclina || 0; tv = 0; sporca = true;
      }
      attacca(); titolo(); vesti(); if (prima && prima !== k && !(g.BSISpectraScena && g.BSISpectraScena.possibile())) dilloAccanto();   /* con la scena 3D il nome lo dice lei, quando è pronta */ try { D.dispatchEvent(new CustomEvent('bsi-spectra-abito', { detail: ora })); } catch (e) { } return k;
    }, function () { return false; });
  }
  function guarda() { var s = Z.attuale(); if (s && s !== guarda.sez) { guarda.sez = s; cambia(s); } else vesti(); }

  /* ── il ritmo: venti fotogrammi al secondo bastano a un cerchio di 58 px ── */
  function coperto() { try { return F.coperta ? F.coperta(fab) : false; } catch (e) { return false; } }
  var ultimo = 0, conta = 0, dorme = false;
  function ciclo() {
    var q = 50; if (!D.hidden && A && attacca() && fab.style.display !== 'none') { if (conta++ % 12 === 0) dorme = getComputedStyle(fab).visibility === 'hidden' || coperto(); if (!dorme) { var o = g.performance.now(), dt = Math.min(0.12, Math.max(0, o - ultimo) / 1000 || 0.05); ultimo = o; if (!fermo() || sporca) passo(dt); if (fermo()) q = 600; } else { q = 400; conta = 0; } } else { q = 700; conta = 0; }
    setTimeout(function () { if (q > 100 || !g.requestAnimationFrame) ciclo(); else g.requestAnimationFrame(ciclo); }, q);
  }
  function avvia() {
    var coda = 0; function presto() { clearTimeout(coda); coda = setTimeout(guarda, 90); }
    var s0 = D.querySelector('.section'); if (g.MutationObserver && s0) new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) if (l[i].target.classList && l[i].target.classList.contains('section')) { presto(); return; } }).observe(s0.parentNode || D.body, { attributes: true, attributeFilter: ['class', 'style'], subtree: true });
    D.addEventListener('click', presto, true); D.addEventListener('bsi-lingua', function () { if (ora.k) { ora.titolo = M.FORME[ora.k] ? M.FORME[ora.k].nome[t(0, 1)] : ora.titolo; setTimeout(titolo, 60); } }); setInterval(vesti, 1500); setTimeout(function () { guarda(); ciclo(); }, 900);
  }
  g.BSISpectraAbito = { di: di, scelte: scelte, ora: function () { return ora; }, cambia: cambia, dichiara: dichiara, titolo: titolo, passo: passo, disegni: function () { return passi; }, tela: function () { return tela; }, stato: function () { return { m: m, raggio: A && A.raggio, punti: A && A.Pv }; } };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', avvia); else avvia();
})(typeof window !== 'undefined' ? window : globalThis);
