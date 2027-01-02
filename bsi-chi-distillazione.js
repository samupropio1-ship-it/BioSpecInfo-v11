/* ═══════════════════════════════════════════════════════════════════════════
   bsi-chi-distillazione.js — 🌡️ distillazione e miscele
   BioSpecInfo · © Samuele Pio Provenzano

   · DIAGRAMMI DI STATO: tensioni di vapore con l'equazione di Antoine,
     legge di Raoult (benzene-toluene, quasi ideale) e Raoult modificata con
     i coefficienti di attivita' di van Laar (etanolo-acqua, con
     l'azeotropo di minimo (temperatura di ebollizione minima, 78,2 °C) che impedisce di superare il 95 % in massa per
     distillazione); curve T-x-y a 1 atm calcolate per punti di bolla;
   · McCABE-THIELE: la colonna di rettifica disegnata a gradini fra la curva
     di equilibrio e le rette di lavoro; il numero di piatti teorici, il
     riflusso minimo (Underwood) e i piatti minimi a riflusso totale
     (Fenske); con etanolo-acqua i gradini si fermano all'azeotropo;
   · DISTILLAZIONE SEMPLICE: l'equazione di Rayleigh, come cambiano la
     composizione del residuo e del distillato man mano che si distilla.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, fmt = F.fmt;
  function griglia(div) { var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div'); G.appendChild(pan); G.appendChild(dx); div.appendChild(G); return { pan: pan, dx: dx }; }
  function nota(pan) { var n = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(n); return n; }

  /* Antoine: log₁₀ P(mmHg) = A − B/(C + T(°C)) */
  var ANTOINE = { benzene: [6.90565, 1211.033, 220.790], toluene: [6.95464, 1344.8, 219.482], etanolo: [8.20417, 1642.89, 230.300], acqua: [8.07131, 1730.63, 233.426], metanolo: [8.08097, 1582.271, 239.726] };
  function Psat(sost, T) { var a = ANTOINE[sost]; return Math.pow(10, a[0] - a[1] / (a[2] + T)); }
  function Teb(sost, P) { var a = ANTOINE[sost]; return a[1] / (a[0] - Math.log10(P || 760)) - a[2]; }
  /* sistemi binari: il primo componente e' il piu' volatile; van Laar (A12, A21) o ideale */
  var SISTEMI = {
    bt: { nome: ['benzene – toluene (ideale)', 'benzene – toluene (ideal)'], a: 'benzene', b: 'toluene', vl: null },
    ea: { nome: ['etanolo – acqua (azeotropo)', 'ethanol – water (azeotrope)'], a: 'etanolo', b: 'acqua', vl: [1.6798, 0.9227] },
    ma: { nome: ['metanolo – acqua', 'methanol – water'], a: 'metanolo', b: 'acqua', vl: [0.58, 0.46] }
  };
  function gamma(S, x) { if (!S.vl) return [1, 1]; var A = S.vl[0], B = S.vl[1], x2 = 1 - x; if (x <= 0) return [Math.exp(A), 1]; if (x2 <= 0) return [1, Math.exp(B)]; var d = A * x + B * x2; return [Math.exp(A * Math.pow(B * x2 / d, 2)), Math.exp(B * Math.pow(A * x / d, 2))]; }
  /* punto di bolla a P: T tale che x γ₁ P₁ + (1−x) γ₂ P₂ = P; poi y = x γ₁ P₁ / P */
  function bolla(S, x, P) {
    P = P || 760; var g = gamma(S, x), lo = 0, hi = 150;
    for (var i = 0; i < 80; i++) { var T = (lo + hi) / 2, s = x * g[0] * Psat(S.a, T) + (1 - x) * g[1] * Psat(S.b, T); if (s > P) hi = T; else lo = T; }
    var Tb = (lo + hi) / 2; return { T: Tb, y: x * g[0] * Psat(S.a, Tb) / P };
  }
  /* azeotropo: dove y = x all'interno (0, 1) */
  function azeotropo(S) {
    if (!S.vl) return null; var prec = null;
    for (var i = 1; i < 999; i++) { var x = i / 1000, d = bolla(S, x).y - x; if (prec && prec.d * d < 0) { var lo = prec.x, hi = x; for (var k = 0; k < 50; k++) { var m = (lo + hi) / 2; if ((bolla(S, m).y - m) * prec.d > 0) lo = m; else hi = m; } var xa = (lo + hi) / 2; return { x: xa, T: bolla(S, xa).T }; } prec = { x: x, d: d }; }
    return null;
  }
  /* curva di equilibrio y(x) e la sua inversa x(y) (bisezione) */
  function yEq(S, x) { return bolla(S, Math.max(0, Math.min(1, x))).y; }
  function xEq(S, y, xmax) { var lo = 0, hi = xmax || 1; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (yEq(S, m) < y) lo = m; else hi = m; } return (lo + hi) / 2; }
  /* McCabe-Thiele con alimentazione liquida satura (q = 1): gradini dalla testa */
  function mccabe(S, xD, xB, zF, R) {
    if (!(xB < zF && zF < xD)) return { gradini: [], piatti: NaN, incoerente: true, az: azeotropo(S) };
    var az = azeotropo(S), xmax = az ? az.x : 1, rett = function (x) { return R / (R + 1) * x + xD / (R + 1); }, yF = rett(zF), esau = function (x) { return xB + (yF - xB) / (zF - xB) * (x - xB); };
    var gradini = [], x = xD, y = xD, n = 0;
    while (n < 400) {
      var xn = xEq(S, y, xmax); gradini.push([x, y, xn, y]); n++;
      if (xn <= xB) break;
      if (Math.abs(xn - x) < 1e-6) { return { gradini: gradini, piatti: Infinity, pinch: true, az: az }; }
      var yn = xn >= zF ? rett(xn) : esau(xn); gradini.push([xn, y, xn, yn]); x = xn; y = yn;
    }
    if (x > xB && gradini[gradini.length - 1][2] > xB) return { gradini: gradini.slice(0, 160), piatti: Infinity, pinch: true, az: az };
    return { gradini: gradini, piatti: n, az: az, alimentazione: gradini.filter(function (g, i) { return i % 2 === 0; }).findIndex(function (g) { return g[2] < zF; }) + 1 };
  }
  /* volatilita' relativa media e riflusso minimo (Underwood, q = 1), Fenske */
  function alfaMedia(S) { var a1 = Psat(S.a, Teb(S.a)) / Psat(S.b, Teb(S.a)), a2 = Psat(S.a, Teb(S.b)) / Psat(S.b, Teb(S.b)); return Math.sqrt(a1 * a2); }
  function riflussoMinimo(alfa, xD, zF) { return (xD / zF - alfa * (1 - xD) / (1 - zF)) / (alfa - 1); }
  function fenske(alfa, xD, xB) { return Math.log(xD / (1 - xD) * (1 - xB) / xB) / Math.log(alfa); }
  /* Rayleigh: frazione rimasta W/F in funzione della composizione del residuo (integrazione numerica) */
  function rayleigh(S, xF, xW) { var n = 400, s = 0; for (var i = 0; i < n; i++) { var x = xW + (xF - xW) * (i + 0.5) / n; s += 1 / (yEq(S, x) - x) * (xF - xW) / n; } return Math.exp(-s); }
  F.calcolo.distillazione = { ANTOINE: ANTOINE, Psat: Psat, Teb: Teb, SISTEMI: SISTEMI, gamma: gamma, bolla: bolla, azeotropo: azeotropo, yEq: yEq, xEq: xEq, mccabe: mccabe, alfaMedia: alfaMedia, riflussoMinimo: riflussoMinimo, fenske: fenske, rayleigh: rayleigh };

  /* ═══ 1. diagrammi T-x-y ════════════════════════════════════════════════ */
  function schedaDiagrammi(div) {
    var G = griglia(div), st = { s: 'ea' }, info = nota(G.pan);
    F.scelta(G.pan, ['Miscela', 'Mixture'], Object.keys(SISTEMI).map(function (k) { return [k, F.tt(SISTEMI[k].nome)]; }), st.s, function (v) { st.s = v; disegna(); });
    G.pan.appendChild(info);
    var ct = F.tela(G.dx, 0.55), cy = F.tela(G.dx, 0.5);
    function disegna() {
      var S = SISTEMI[st.s], xs = [], Tl = [], ys = [], yy = [];
      for (var i = 0; i <= 100; i++) { var x = i / 100, b = bolla(S, x); xs.push(x); Tl.push(b.T); ys.push(b.y); }
      F.grafico(ct, { serie: [{ x: xs, y: Tl, col: '#6bcfff', larg: 2.2, etich: ['liquido (bolla)', 'liquid (bubble)'] }, { x: ys, y: Tl, col: '#ff8a80', larg: 2.2, etich: ['vapore (rugiada)', 'vapour (dew)'] }], xl: ['x, y del più volatile', 'x, y of the more volatile'], yl: ['T (°C) a 1 atm', 'T (°C) at 1 atm'], legenda: [{ col: '#6bcfff', etich: ['curva di bolla', 'bubble curve'] }, { col: '#ff8a80', etich: ['curva di rugiada', 'dew curve'] }] });
      F.grafico(cy, { serie: [{ x: xs, y: ys, col: '#5eead4', larg: 2.2, etich: 'y(x)' }, { x: [0, 1], y: [0, 1], col: '#8494a8', tratt: true, etich: 'y = x' }], xmin: 0, xmax: 1, ymin: 0, ymax: 1, xl: ['x', 'x'], yl: ['y', 'y'], descr: ['curva di equilibrio liquido-vapore', 'vapour-liquid equilibrium curve'] });
      var az = azeotropo(S);
      info.innerHTML = t('Ebollizione dei puri a 1 atm (Antoine): ', 'Pure boiling points at 1 atm (Antoine): ') + S.a + ' <b>' + fmt(Teb(S.a)) + ' °C</b>, ' + S.b + ' <b>' + fmt(Teb(S.b)) + ' °C</b><br>' + (az ? t('Azeotropo a x = ', 'Azeotrope at x = ') + '<b class="bsiFX-num">' + fmt(az.x) + '</b> (' + fmt(az.x * 46.07 / (az.x * 46.07 + (1 - az.x) * 18.02) * 100) + t(' % in massa', ' % by mass') + '), T = <b>' + fmt(az.T) + ' °C</b>: ' + t('liquido e vapore hanno la stessa composizione e la distillazione non separa oltre. L’alcol «assoluto» si ottiene con altri metodi (setacci molecolari, distillazione azeotropica con un terzo componente).', 'liquid and vapour have the same composition and distillation cannot separate further. «Absolute» alcohol is obtained by other means (molecular sieves, azeotropic distillation with a third component).') + (st.s === 'ea' ? '<br>' + t('Valore misurato: x = 0,894 (95,6 % in massa) a 78,15 °C. Il modello di van Laar a due parametri lo sposta di qualche centesimo: è un modello, non la misura.', 'Measured value: x = 0.894 (95.6 % by mass) at 78.15 °C. The two-parameter van Laar model shifts it by a few hundredths: it is a model, not the measurement.') : '') : t('Nessun azeotropo: la distillazione frazionata può separare i due componenti fino alla purezza voluta. Volatilità relativa media α = ', 'No azeotrope: fractional distillation can separate the two components to any purity. Mean relative volatility α = ') + '<b>' + fmt(alfaMedia(S)) + '</b>.') + '<br>' + (S.vl ? t('Coefficienti di attività di van Laar (A₁₂ = ', 'van Laar activity coefficients (A₁₂ = ') + S.vl[0] + ', A₂₁ = ' + S.vl[1] + t('): la miscela devia positivamente da Raoult.', '): the mixture deviates positively from Raoult.') : t('Miscela quasi ideale: legge di Raoult con γ = 1.', 'Nearly ideal mixture: Raoult’s law with γ = 1.'));
    }
    disegna(); F.alRidimensiona(disegna);
  }

  /* ═══ 2. McCabe-Thiele ══════════════════════════════════════════════════ */
  function schedaMcCabe(div) {
    var G = griglia(div), st = { s: 'bt', xD: 0.95, xB: 0.05, zF: 0.5, R: 2 }, info = nota(G.pan), M = mccabe(SISTEMI.bt, 0.95, 0.05, 0.5, 2), n = 0, curva = {}, vivo = {};
    F.scelta(G.pan, ['Miscela', 'Mixture'], Object.keys(SISTEMI).map(function (k) { return [k, F.tt(SISTEMI[k].nome)]; }), st.s, function (v) { st.s = v; calcola(); });
    F.cursore(G.pan, ['x_D (testa)', 'x_D (top)'], 0.6, 0.995, 0.005, st.xD, function (v) { st.xD = v; calcola(); }, function (v) { return v.toFixed(3); });
    F.cursore(G.pan, ['x_B (coda)', 'x_B (bottom)'], 0.005, 0.3, 0.005, st.xB, function (v) { st.xB = v; calcola(); }, function (v) { return v.toFixed(3); });
    F.cursore(G.pan, ['z_F (alimentazione)', 'z_F (feed)'], 0.1, 0.9, 0.01, st.zF, function (v) { st.zF = v; calcola(); }, function (v) { return v.toFixed(2); });
    F.cursore(G.pan, ['rapporto di riflusso R', 'reflux ratio R'], 0.2, 10, 0.1, st.R, function (v) { st.R = v; calcola(); }, function (v) { return v.toFixed(1); });
    G.pan.appendChild(info);
    nota(G.pan).innerHTML = '<i>' + t('La colonna ha tanti piatti quanti ne dà la costruzione: ogni gradino del grafico è un piatto, l’ultimo è il pallone che bolle (il ribollitore). Il piatto illuminato è il gradino che si sta disegnando. Il colore del liquido segue la composizione calcolata ed è convenzionale: corallo il meno volatile, ambra a metà, verde acqua il più volatile (i liquidi veri sono incolori). Sono piatti teorici: una colonna vera ne vuole di più, perché su ognuno l’equilibrio non è completo. Oltre 24 se ne disegnano 24. Il ritorno del riflusso passa nel tubetto sotto il refrigerante; vapore e acqua non sono disegnati.', 'The column has as many trays as the construction gives: each step of the chart is a tray, the last one is the boiling flask (the reboiler). The lit tray is the step being drawn. Liquid colour follows the computed composition and is conventional: coral for the less volatile, amber halfway, teal for the more volatile (the real liquids are colourless). These are theoretical stages: a real column needs more, because equilibrium on each is incomplete. Beyond 24, 24 are drawn. Reflux returns through the small tube under the condenser; vapour and water are not drawn.') + '</i>';
    if (globale.BSICinema) globale.BSICinema.sopra(G.dx, div, 0.80, function (S, T) {
      var tr = globale.BSICinema.tracce(T), NP = 1, xs = [], P = globale.BSICinema.banco(S, T, 'colonna', function (dt) { if (S.fermo) return false; P.U.uT.value += Math.min(0.05, dt || 0); posa(); return true; }, { uTr: { value: tr.tex }, uN: { value: 8 } }); globale.BSICinema.pausa(S);
      function posa() { var k = Math.floor(n / 2), tot = xs.length, fine = n >= M.gradini.length; P.U.uC.value = fine || k >= tot - 1 ? -1 : Math.min(NP - 1, tot - 1 > 24 ? Math.floor(k * NP / (tot - 1)) : k); S.didascalia.textContent = M.incoerente ? t('composizioni incoerenti', 'inconsistent compositions') : M.pinch ? t('la composizione non cambia più da un piatto all’altro: non basterebbero infiniti piatti', 'composition no longer changes from tray to tray: infinitely many would not be enough') : fine ? (tot - 1) + t(' piatti più il pallone · in testa x = ', ' trays plus the flask · top x = ') + st.xD.toFixed(3) + t(' · in coda x = ', ' · bottom x = ') + xs[tot - 1].toFixed(3) : (k >= tot - 1 ? t('pallone', 'flask') : t('piatto ', 'tray ') + (k + 1)) + ' · x = ' + xs[Math.min(k, tot - 1)].toFixed(3); }
      vivo.nuovo = function () {
        xs = M.gradini.filter(function (_, i) { return i % 2 === 0; }).map(function (g) { return g[2]; }); if (!xs.length) xs = [st.zF, st.zF]; var tot = xs.length - 1; NP = Math.max(1, Math.min(24, tot)); P.U.uN.value = NP;
        tr.metti(function (u) { var k = Math.min(NP - 1, Math.floor(u * NP)); return xs[Math.min(xs.length - 1, tot > 24 ? Math.round(k * (tot - 1) / 23) : k)]; });
        var al = M.alimentazione > 0 ? Math.min(tot, M.alimentazione) : Math.max(1, tot / 2); P.U.uB.value = Math.max(0.04, Math.min(0.96, (al - 0.5) / Math.max(1, tot))); P.U.uVe.value.set(M.pinch && M.az ? M.az.x : st.xD, xs[xs.length - 1], st.zF, 0); posa(); P.Q.cambia();
      };
      vivo.nuovo(); S.vista.bersaglio.set(0.2, 0, 3.15); S.inquadra(10.4, -1.50, 1.40);
    });
    var cv = F.tela(G.dx, 0.95);
    function calcola() {
      var S = SISTEMI[st.s]; M = mccabe(S, st.xD, st.xB, st.zF, st.R); n = 0; if (vivo.nuovo) vivo.nuovo(); ctl.sveglia();
      var a = alfaMedia(S), Rmin = riflussoMinimo(a, st.xD, st.zF), Nmin = fenske(a, st.xD, st.xB);
      info.innerHTML = M.incoerente ? '⚠ ' + t('Composizioni incoerenti: deve essere x_B < z_F < x_D.', 'Inconsistent compositions: x_B < z_F < x_D is required.') : (M.pinch ? '⚠ <b>' + t('Separazione impossibile', 'Separation impossible') + '</b>: ' + (M.az && st.xD > M.az.x ? t('x_D supera l’azeotropo (', 'x_D is beyond the azeotrope (') + fmt(M.az.x) + t('): nessuna colonna ci arriva.', '): no column gets there.') : t('il riflusso è sotto il minimo: i gradini si bloccano (punto di pinch).', 'reflux is below the minimum: the steps stall (pinch point).')) : t('Piatti teorici: ', 'Theoretical stages: ') + '<b class="bsiFX-num">' + M.piatti + '</b> (' + t('compreso il ribollitore', 'including the reboiler') + ')') + '<br>' + (S.vl ? '' : t('Volatilità relativa media ', 'Mean relative volatility ') + 'α = ' + fmt(a) + ' · ' + t('riflusso minimo (Underwood) ', 'minimum reflux (Underwood) ') + 'R_min = <b>' + fmt(Rmin) + '</b> · ' + t('piatti minimi a riflusso totale (Fenske) ', 'minimum stages at total reflux (Fenske) ') + 'N_min = <b>' + fmt(Nmin) + '</b><br>') + t('Più riflusso = meno piatti ma più energia al ribollitore: di solito si lavora a R ≈ 1,2–1,5 R_min.', 'More reflux = fewer stages but more reboiler energy: one usually works at R ≈ 1.2–1.5 R_min.');
    }
    var ctl = F.anima(cv, function (dt) {
      n = Math.min(M.gradini.length, n + dt * 6);
      /* la curva di equilibrio si calcola una volta per miscela */
      var S = SISTEMI[st.s]; if (!curva[st.s]) curva[st.s] = Array.from({ length: 101 }, function (_, i) { return yEq(S, i / 100); });
      var o = F.grafico(cv, { serie: [{ x: Array.from({ length: 101 }, function (_, i) { return i / 100; }), y: curva[st.s], col: '#5eead4', larg: 2, nascondiMirino: true }, { x: [0, 1], y: [0, 1], col: '#8494a8', tratt: true, nascondiMirino: true }], xmin: 0, xmax: 1, ymin: 0, ymax: 1, xl: ['x', 'x'], yl: ['y', 'y'], descr: ['diagramma di McCabe-Thiele', 'McCabe-Thiele diagram'] }), q = o.q;
      var yF = st.R / (st.R + 1) * st.zF + st.xD / (st.R + 1);
      q.strokeStyle = '#ffd24a'; q.beginPath(); q.moveTo(o.X(st.xD), o.Y(st.xD)); q.lineTo(o.X(st.zF), o.Y(yF)); q.stroke();
      q.strokeStyle = '#ff8a80'; q.beginPath(); q.moveTo(o.X(st.zF), o.Y(yF)); q.lineTo(o.X(st.xB), o.Y(st.xB)); q.stroke();
      q.strokeStyle = 'rgba(201,211,223,.6)'; q.setLineDash([3, 3]); q.beginPath(); q.moveTo(o.X(st.zF), o.Y(st.zF)); q.lineTo(o.X(st.zF), o.Y(yF)); q.stroke(); q.setLineDash([]);
      q.strokeStyle = '#e6fffb'; q.lineWidth = 1.6; q.beginPath();
      for (var i = 0; i < Math.floor(n); i++) { var g = M.gradini[i]; q.moveTo(o.X(g[0]), o.Y(g[1])); q.lineTo(o.X(g[2]), o.Y(g[3])); }
      q.stroke(); q.lineWidth = 1;
      if (M.az) { q.fillStyle = '#ff8a80'; q.beginPath(); q.arc(o.X(M.az.x), o.Y(M.az.x), 5, 0, Math.PI * 2); q.fill(); }
      if (n >= M.gradini.length) return false;
    }, { ricomincia: function () { n = 0; } });
    calcola();
  }

  /* ═══ 3. distillazione semplice (Rayleigh) ══════════════════════════════ */
  function schedaRayleigh(div) {
    var G = griglia(div), st = { s: 'bt', xF: 0.5 }, info = nota(G.pan), cv, xw = [], xd = [], u = 0, cb = {};
    F.scelta(G.pan, ['Miscela', 'Mixture'], Object.keys(SISTEMI).map(function (k) { return [k, F.tt(SISTEMI[k].nome)]; }), st.s, function (v) { st.s = v; disegna(); });
    F.cursore(G.pan, ['composizione iniziale x_F', 'initial composition x_F'], 0.1, 0.9, 0.01, st.xF, function (v) { st.xF = v; disegna(); }, function (v) { return v.toFixed(2); });
    G.pan.appendChild(info);
    nota(G.pan).innerHTML = '<i>' + t('Il livello nel pallone e quello raccolto seguono la frazione distillata. Il colore segue la composizione ed è convenzionale: corallo il meno volatile, verde acqua il più volatile (i liquidi veri sono incolori). Il vapore e l’acqua di raffreddamento non sono disegnati.', 'The levels in the flask and in the receiver follow the distilled fraction. Colour follows composition and is conventional: coral for the less volatile, teal for the more volatile (the real liquids are colourless). Vapour and cooling water are not drawn.') + '</i>';
    cv = F.tela(G.dx, 0.6);
    function disegna() {
      var S = SISTEMI[st.s], fr = []; xw = []; xd = [];
      /* dx/d(ln W) = y − x, integrata a passi uguali di frazione distillata (Runge-Kutta): vale anche vicino e oltre l'azeotropo */
      var x = st.xF, der = function (u) { return yEq(S, u) - u; };
      for (var i = 0; i <= 97; i++) {
        var W = 1 - i / 100; fr.push(i); xw.push(x); xd.push(i ? (st.xF - W * x) / (1 - W) : yEq(S, st.xF));
        var hL = Math.log((W - 0.01) / W) / 4; for (var j = 0; j < 4; j++) { var k1 = der(x), k2 = der(x + hL * k1 / 2), k3 = der(x + hL * k2 / 2), k4 = der(x + hL * k3); x += hL * (k1 + 2 * k2 + 2 * k3 + k4) / 6; }
      }
      F.grafico(cv, { serie: [{ x: fr, y: xw, col: '#ff8a80', larg: 2.2, etich: ['residuo nel pallone', 'residue in the flask'] }, { x: fr, y: xd, col: '#5eead4', larg: 2.2, etich: ['distillato raccolto (media)', 'collected distillate (average)'] }], xl: ['frazione distillata (%)', 'fraction distilled (%)'], yl: ['frazione molare del più volatile', 'mole fraction of the more volatile'], ymin: 0, ymax: 1, legenda: [{ col: '#ff8a80', etich: ['residuo', 'residue'] }, { col: '#5eead4', etich: ['distillato', 'distillate'] }] });
      var k = fr.findIndex(function (v) { return v >= 50; });
      info.innerHTML = 'ln(W/F) = −∫ dx/(y − x) ' + t('(equazione di Rayleigh)', '(Rayleigh equation)') + '<br>' + t('Distillando metà della miscela il distillato contiene ', 'Distilling half of the mixture the distillate contains ') + '<b class="bsiFX-num">' + fmt((k >= 0 ? xd[k] : xd[xd.length - 1]) * 100) + ' %</b> ' + t('del più volatile, il residuo ', 'of the more volatile, the residue ') + fmt((k >= 0 ? xw[k] : xw[xw.length - 1]) * 100) + ' %.<br>' + t('Una sola distillazione separa poco: una colonna equivale a molte distillazioni in serie (i piatti di McCabe-Thiele).', 'A single distillation separates little: a column is equivalent to many distillations in series (the McCabe-Thiele stages).');
      if (cb.nuovo) cb.nuovo();
    }
    if (globale.BSICinema) globale.BSICinema.sopra(G.dx, div, 0.66, function (S, T) {
      /* quota del liquido in una sfera di raggio R dal volume (frazione della sfera): bisezione su (3h² − h³)/4 */
      function quota(f) { var a = 0, b = 2; for (var i = 0; i < 24; i++) { var h = (a + b) / 2; if ((3 * h * h - h * h * h) / 4 < f) a = h; else b = h; } return a; }
      var P = globale.BSICinema.banco(S, T, 'distilla', function (dt) { if (S.fermo) return false; dt = Math.min(0.05, dt || 0); P.U.uT.value += dt; u += dt * 5; if (u > 103) u = 0; posa(); return true; }); globale.BSICinema.pausa(S);
      function posa() { var v = Math.min(97, u), i = Math.floor(v), f = v / 100; P.U.uA.value = quota(0.55 * (1 - f)); P.U.uB.value = f > 0.002 ? quota(0.55 * f * 2.25) : 0; P.U.uC.value = xw[i]; P.U.uD.value = xd[i]; S.didascalia.textContent = t('distillato ', 'distilled ') + v.toFixed(0) + ' % · ' + t('pallone x = ', 'flask x = ') + xw[i].toFixed(2) + ' · ' + t('raccolto x = ', 'receiver x = ') + xd[i].toFixed(2); }
      cb.nuovo = function () { posa(); P.Q.cambia(); }; cb.nuovo(); S.vista.bersaglio.set(-0.1, 0, 2.6); S.inquadra(10.2, -1.50, 1.36);
    });
    disegna(); F.alRidimensiona(disegna);
  }

  F.sezione('schidist', {
    titolo: ['🌡️ Distillazione e miscele', '🌡️ Distillation and mixtures'],
    sotto: ['Le curve T-x-y con Antoine e Raoult, l’azeotropo etanolo-acqua con van Laar, la colonna di McCabe-Thiele con i piatti teorici, Fenske e Underwood, la distillazione semplice di Rayleigh.', 'T-x-y curves with Antoine and Raoult, the ethanol-water azeotrope with van Laar, the McCabe-Thiele column with theoretical stages, Fenske and Underwood, Rayleigh simple distillation.'],
    schede: [
      { nome: ['📈 Diagrammi T-x-y', '📈 T-x-y diagrams'], costruisci: schedaDiagrammi },
      { nome: ['🏗️ McCabe-Thiele', '🏗️ McCabe-Thiele'], costruisci: schedaMcCabe },
      { nome: ['⚗️ Distillazione semplice', '⚗️ Simple distillation'], costruisci: schedaRayleigh }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
