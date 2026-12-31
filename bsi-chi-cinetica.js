/* ═══════════════════════════════════════════════════════════════════════════
   bsi-chi-cinetica.js — 🌀 cinetica complessa
   BioSpecInfo · © Samuele Pio Provenzano

   · REAZIONI COMPOSTE: consecutive A → B → C con la soluzione esatta, il
     massimo dell'intermedio t_max = ln(k₁/k₂)/(k₁ − k₂) e il confronto con
     l'approssimazione dello stato stazionario; parallele A → B, A → C (il
     rapporto dei prodotti e' k₁/k₂ in ogni istante); reversibili A ⇌ B
     (si rilassa con k₁ + k₂ verso K = k₁/k₂);
   · REAZIONI OSCILLANTI: il Brusselator x′ = A + x²y − (B + 1)x,
     y′ = Bx − x²y; sopra la soglia B > 1 + A² il punto stazionario perde
     stabilita' (biforcazione di Hopf) e nasce un ciclo limite: le
     concentrazioni oscillano da sole, come nella reazione di
     Belousov-Žabotinskij;
   · STRUTTURE DI TURING: il modello di Gray-Scott su una griglia, due
     specie che reagiscono e diffondono a velocita' diverse; da una piccola
     perturbazione nascono macchie, strisce, labirinti, cellule che si
     dividono;
   · URTI IN 3D (v238): sfere dure in una scatola, ogni urto misura
     l'energia lungo la congiungente dei centri; se supera Ea la coppia A + B
     reagisce. La frazione di urti sopra soglia e' e^(−Ea/RT): il fattore di
     Arrhenius visto nascere dagli urti.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, fmt = F.fmt;
  function griglia(div) { var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div'); G.appendChild(pan); G.appendChild(dx); div.appendChild(G); return { pan: pan, dx: dx }; }
  function nota(pan) { var n = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(n); return n; }

  /* ═══ calcoli ═══════════════════════════════════════════════════════════ */
  function consecutive(k1, k2, A0) {
    var uguali = Math.abs(k1 - k2) < 1e-12;
    return {
      A: function (tt) { return A0 * Math.exp(-k1 * tt); },
      B: function (tt) { return uguali ? A0 * k1 * tt * Math.exp(-k1 * tt) : A0 * k1 / (k2 - k1) * (Math.exp(-k1 * tt) - Math.exp(-k2 * tt)); },
      C: function (tt) { var a = A0 * Math.exp(-k1 * tt), b = uguali ? A0 * k1 * tt * Math.exp(-k1 * tt) : A0 * k1 / (k2 - k1) * (Math.exp(-k1 * tt) - Math.exp(-k2 * tt)); return A0 - a - b; },
      Bss: function (tt) { return k1 / k2 * A0 * Math.exp(-k1 * tt); },
      tmax: uguali ? 1 / k1 : Math.log(k1 / k2) / (k1 - k2),
      Bmax: uguali ? A0 / Math.E : A0 * Math.pow(k2 / k1, k2 / (k1 - k2))
    };
  }
  function brusselatore(A, B, x0, y0, T, h) {
    var x = x0, y = y0, xs = [0], X = [x], Y = [y], n = Math.round(T / h);
    function f(u, v) { return [A + u * u * v - (B + 1) * u, B * u - u * u * v]; }
    for (var i = 1; i <= n; i++) {
      var k1 = f(x, y), k2 = f(x + h / 2 * k1[0], y + h / 2 * k1[1]), k3 = f(x + h / 2 * k2[0], y + h / 2 * k2[1]), k4 = f(x + h * k3[0], y + h * k3[1]);
      x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); xs.push(i * h); X.push(x); Y.push(y);
    }
    return { t: xs, x: X, y: Y, stazionario: [A, B / A], soglia: 1 + A * A };
  }
  /* periodo misurato dai massimi di x nella parte finale */
  function periodo(r) {
    var mx = [], n = r.x.length; for (var i = Math.floor(n / 2); i < n - 1; i++) if (r.x[i] > r.x[i - 1] && r.x[i] >= r.x[i + 1]) mx.push(r.t[i]);
    return mx.length > 2 ? (mx[mx.length - 1] - mx[0]) / (mx.length - 1) : NaN;
  }
  /* Gray-Scott: u + 2v → 3v, v → P; Du = 0,16, Dv = 0,08 (unita' di griglia) */
  function grayScott(N) {
    var u = new Float32Array(N * N).fill(1), v = new Float32Array(N * N), u2 = new Float32Array(N * N), v2 = new Float32Array(N * N);
    function semina(seme) { u.fill(1); v.fill(0); var s = seme || 1; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (var k = 0; k < 6; k++) { var cx = Math.floor(N * (0.25 + 0.5 * rnd())), cy = Math.floor(N * (0.25 + 0.5 * rnd())); for (var i = -4; i <= 4; i++) for (var j = -4; j <= 4; j++) { var id = ((cy + j + N) % N) * N + (cx + i + N) % N; u[id] = 0.5; v[id] = 0.25 + 0.02 * rnd(); } } }
    function passo(Fe, k) {
      var Du = 0.16, Dv = 0.08;
      for (var y = 0; y < N; y++) { var ym = ((y - 1 + N) % N) * N, yp = ((y + 1) % N) * N, y0 = y * N; for (var x = 0; x < N; x++) { var xm = (x - 1 + N) % N, xp = (x + 1) % N, i = y0 + x;
        var lu = u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x] - 4 * u[i], lv = v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x] - 4 * v[i], uvv = u[i] * v[i] * v[i];
        u2[i] = u[i] + Du * lu - uvv + Fe * (1 - u[i]); v2[i] = v[i] + Dv * lv + uvv - (Fe + k) * v[i]; } }
      var a = u; u = u2; u2 = a; var b = v; v = v2; v2 = b;
    }
    return { N: N, semina: semina, passo: passo, u: function () { return u; }, v: function () { return v; } };
  }

  /* ═══ calcoli: gli urti molecolari (v238) ══════════════════════════════
     Sfere dure di massa 1 e raggio r in una scatola di lato L con pareti
     elastiche, velocita' di Maxwell a kT (unita' ridotte). Un urto fra i e j
     scambia la componente della velocita' relativa lungo la congiungente n;
     l'energia "utile" per la reazione e' quella lungo n,
     E_c = ½ μ (v_rel·n)², μ = ½. Per un gas all'equilibrio la frazione di
     urti con E_c ≥ E₀ e' esattamente e^(−E₀/kT) (teoria delle collisioni
     con la linea dei centri): e' il fattore di Arrhenius. Le specie: 0 = A,
     1 = B, 2 = C, 3 = D; un urto A–B sopra soglia diventa C + D. */
  function gasUrti(N, L, r, kT, seme) {
    var q = (seme || 3) >>> 0, rnd = function () { q = (q + 0x6D2B79F5) >>> 0; var z = Math.imul(q ^ (q >>> 15), 1 | q); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    var x = new Float64Array(3 * N), v = new Float64Array(3 * N), sp = new Int8Array(N), k = 0, tent = 0;
    while (k < N && tent < 200 * N) {
      tent++; var p = [r + (L - 2 * r) * rnd(), r + (L - 2 * r) * rnd(), r + (L - 2 * r) * rnd()], libero = true;
      for (var j = 0; j < k && libero; j++) if (Math.hypot(p[0] - x[3 * j], p[1] - x[3 * j + 1], p[2] - x[3 * j + 2]) < 2.05 * r) libero = false;
      if (!libero) continue;
      x[3 * k] = p[0]; x[3 * k + 1] = p[1]; x[3 * k + 2] = p[2]; sp[k] = k % 2; k++;
    }
    var g = [0, 0, 0];
    for (k = 0; k < 3 * N; k++) { var u1 = Math.max(1e-12, rnd()), u2 = rnd(); v[k] = Math.sqrt(kT) * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); g[k % 3] += v[k]; }
    for (k = 0; k < 3 * N; k++) v[k] -= g[k % 3] / N;
    var G = { N: N, L: L, r: r, x: x, v: v, sp: sp, t: 0, urti: 0, sopra: 0, urtiAB: 0, reazioni: 0, eventi: [] };
    G.kT = kT; scalaKT(G, kT); return G;
  }
  function energiaCin(G) { var e = 0; for (var k = 0; k < 3 * G.N; k++) e += 0.5 * G.v[k] * G.v[k]; return e; }
  /* porta l'energia cinetica media a (3/2)kT */
  function scalaKT(G, kT) { var f = Math.sqrt(1.5 * kT * G.N / energiaCin(G)); for (var k = 0; k < 3 * G.N; k++) G.v[k] *= f; G.kT = kT; }
  function passoUrti(G, dt, E0) {
    var N = G.N, L = G.L, r = G.r, x = G.x, v = G.v, d2 = 4 * r * r;
    for (var k = 0; k < 3 * N; k++) {
      x[k] += v[k] * dt;
      if (x[k] < r) { x[k] = 2 * r - x[k]; v[k] = -v[k]; } else if (x[k] > L - r) { x[k] = 2 * (L - r) - x[k]; v[k] = -v[k]; }
    }
    /* le coppie vicine con una griglia di celle di lato ≥ 2r */
    var nc = Math.max(1, Math.floor(L / (2 * r))), lc = L / nc, testa = new Int32Array(nc * nc * nc).fill(-1), dopo = new Int32Array(N), cel = function (q) { var c = (q / lc) | 0; return c < 0 ? 0 : c >= nc ? nc - 1 : c; };
    for (var i = 0; i < N; i++) { var c = (cel(x[3 * i]) * nc + cel(x[3 * i + 1])) * nc + cel(x[3 * i + 2]); dopo[i] = testa[c]; testa[c] = i; }
    for (i = 0; i < N; i++) {
      var ci = cel(x[3 * i]), cj = cel(x[3 * i + 1]), ck = cel(x[3 * i + 2]);
      var a0 = ci > 0 ? ci - 1 : 0, a1 = ci < nc - 1 ? ci + 1 : ci, b0 = cj > 0 ? cj - 1 : 0, b1 = cj < nc - 1 ? cj + 1 : cj, e0 = ck > 0 ? ck - 1 : 0, e1 = ck < nc - 1 ? ck + 1 : ck;
      for (var a = a0; a <= a1; a++) for (var b = b0; b <= b1; b++) for (var e = e0; e <= e1; e++) {
        for (var j = testa[(a * nc + b) * nc + e]; j >= 0; j = dopo[j]) {
          if (j <= i) continue;
          var dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2], q2 = dx * dx + dy * dy + dz * dz;
          if (q2 >= d2 || q2 === 0) continue;
          var wx = v[3 * i] - v[3 * j], wy = v[3 * i + 1] - v[3 * j + 1], wz = v[3 * i + 2] - v[3 * j + 2], dw = dx * wx + dy * wy + dz * wz;
          if (dw >= 0) continue;   /* si stanno gia' allontanando */
          /* il passo discreto trova le sfere gia' compenetrate: si torna indietro lungo il moto relativo fino al
             contatto (|Δx − w τ| = 2r) e si usa la normale di quell'istante; con la normale "affondata" gli urti
             radenti sembrerebbero piu' frontali o meno, e la frazione sopra soglia uscirebbe distorta */
          var aw = wx * wx + wy * wy + wz * wz, tau = (dw + Math.sqrt(dw * dw - aw * (q2 - d2))) / aw;
          var nx = (dx - wx * tau) / (2 * r), ny = (dy - wy * tau) / (2 * r), nz = (dz - wz * tau) / (2 * r), vn = wx * nx + wy * ny + wz * nz;
          if (vn >= 0) continue;
          v[3 * i] -= vn * nx; v[3 * i + 1] -= vn * ny; v[3 * i + 2] -= vn * nz; v[3 * j] += vn * nx; v[3 * j + 1] += vn * ny; v[3 * j + 2] += vn * nz;
          var Ec = 0.25 * vn * vn;   /* ½ μ v_n², μ = ½ */
          G.urti++; if (Ec >= E0) G.sopra++;
          var ab = (G.sp[i] === 0 && G.sp[j] === 1) || (G.sp[i] === 1 && G.sp[j] === 0);
          if (ab) { G.urtiAB++; if (Ec >= E0) { G.reazioni++; G.sp[i] += 2; G.sp[j] += 2; G.eventi.push([(x[3 * i] + x[3 * j]) / 2, (x[3 * i + 1] + x[3 * j + 1]) / 2, (x[3 * i + 2] + x[3 * j + 2]) / 2]); } }
        }
      }
    }
    G.t += dt;
  }
  /* frequenza di urto per particella della teoria cinetica: z = √2 n π d² ⟨v⟩, ⟨v⟩ = √(8kT/πm) */
  function frequenzaUrti(N, L, r, kT) { var d = 2 * r; return Math.SQRT2 * N / (L * L * L) * Math.PI * d * d * Math.sqrt(8 * kT / Math.PI); }
  F.calcolo.cinetica = { consecutive: consecutive, brusselatore: brusselatore, periodo: periodo, grayScott: grayScott, gasUrti: gasUrti, passoUrti: passoUrti, scalaKT: scalaKT, energiaCin: energiaCin, frequenzaUrti: frequenzaUrti };

  /* ═══ 1. reazioni composte ══════════════════════════════════════════════ */
  function schedaComposte(div) {
    var G = griglia(div), st = { tipo: 'cons', k1: 1, k2: 0.3 }, info = nota(G.pan);
    F.scelta(G.pan, ['Schema', 'Scheme'], [['cons', t('consecutive A → B → C', 'consecutive A → B → C')], ['par', t('parallele A → B, A → C', 'parallel A → B, A → C')], ['rev', t('reversibile A ⇌ B', 'reversible A ⇌ B')]], st.tipo, function (v) { st.tipo = v; disegna(); });
    F.cursore(G.pan, ['k₁ (s⁻¹)', 'k₁ (s⁻¹)'], -2, 1, 0.01, 0, function (v) { st.k1 = Math.pow(10, v); disegna(); }, function (v) { return fmt(Math.pow(10, v)); });
    F.cursore(G.pan, ['k₂ (s⁻¹)', 'k₂ (s⁻¹)'], -2, 1, 0.01, Math.log10(0.3), function (v) { st.k2 = Math.pow(10, v); disegna(); }, function (v) { return fmt(Math.pow(10, v)); });
    G.pan.appendChild(info);
    var cv = F.tela(G.dx, 0.58);
    function disegna() {
      var k1 = st.k1, k2 = st.k2, Tm = 6 / Math.min(k1, Math.max(k2, 0.01)), xs = [], a = [], b = [], cc = [], ss = [];
      for (var i = 0; i <= 400; i++) xs.push(Math.min(Tm, 60) * i / 400);
      if (st.tipo === 'cons') {
        var S = consecutive(k1, k2, 1); xs.forEach(function (x) { a.push(S.A(x)); b.push(S.B(x)); cc.push(S.C(x)); ss.push(S.Bss(x)); });
        F.grafico(cv, { serie: [{ x: xs, y: a, col: '#5eead4', larg: 2.2, etich: '[A]' }, { x: xs, y: b, col: '#ffd24a', larg: 2.2, etich: '[B]' }, { x: xs, y: cc, col: '#ff8a80', larg: 2.2, etich: '[C]' }, { x: xs, y: ss, col: '#8494a8', tratt: true, etich: ['[B] stato stazionario', '[B] steady state'] }], punti: [{ x: S.tmax, y: S.Bmax, col: '#ffd24a', r: 5 }], ymin: 0, ymax: 1.05, xl: ['t (s)', 't (s)'], yl: ['concentrazione / [A]₀', 'concentration / [A]₀'], legenda: [{ col: '#5eead4', etich: '[A]' }, { col: '#ffd24a', etich: '[B]' }, { col: '#ff8a80', etich: '[C]' }, { col: '#8494a8', etich: ['stato stazionario per B', 'steady state for B'] }] });
        info.innerHTML = t('Massimo dell’intermedio a ', 'Intermediate maximum at ') + 't_max = ln(k₁/k₂)/(k₁ − k₂) = <b class="bsiFX-num">' + fmt(S.tmax) + ' s</b>, [B]_max = ' + fmt(S.Bmax) + ' [A]₀<br>' + t('Stato stazionario d[B]/dt ≈ 0 → [B] ≈ (k₁/k₂)[A]: ', 'Steady state d[B]/dt ≈ 0 → [B] ≈ (k₁/k₂)[A]: ') + (k2 >= 9.99 * k1 ? t('qui funziona (k₂ ≫ k₁: B si consuma appena si forma).', 'it works here (k₂ ≫ k₁: B is consumed as soon as it forms).') : t('qui NON funziona: serve k₂ ≫ k₁ (prova k₂ = 10 k₁).', 'it does NOT work here: k₂ ≫ k₁ is needed (try k₂ = 10 k₁).')) + '<br>' + t('Se k₂ ≪ k₁ lo stadio lento è il secondo e governa la velocità di formazione di C (stadio cineticamente determinante).', 'If k₂ ≪ k₁ the slow step is the second and controls the rate of C formation (rate-determining step).');
      } else if (st.tipo === 'par') {
        var kt = k1 + k2; xs.forEach(function (x) { var e = Math.exp(-kt * x); a.push(e); b.push(k1 / kt * (1 - e)); cc.push(k2 / kt * (1 - e)); });
        F.grafico(cv, { serie: [{ x: xs, y: a, col: '#5eead4', larg: 2.2, etich: '[A]' }, { x: xs, y: b, col: '#ffd24a', larg: 2.2, etich: '[B]' }, { x: xs, y: cc, col: '#ff8a80', larg: 2.2, etich: '[C]' }], ymin: 0, ymax: 1.05, xl: ['t (s)', 't (s)'], yl: ['concentrazione / [A]₀', 'concentration / [A]₀'], legenda: [{ col: '#5eead4', etich: '[A]' }, { col: '#ffd24a', etich: '[B]' }, { col: '#ff8a80', etich: '[C]' }] });
        info.innerHTML = t('A scompare con k₁ + k₂ = ', 'A disappears with k₁ + k₂ = ') + fmt(kt) + ' s⁻¹; ' + t('in ogni istante ', 'at every instant ') + '[B]/[C] = k₁/k₂ = <b>' + fmt(k1 / k2) + '</b> (' + t('selettività ', 'selectivity ') + fmt(k1 / kt * 100) + ' % B)<br>' + t('È il controllo cinetico: quale prodotto prevale lo decidono le costanti di velocità, non la stabilità dei prodotti.', 'This is kinetic control: which product prevails is set by the rate constants, not by product stability.');
      } else {
        var kr = k1 + k2, K = k1 / k2; xs.forEach(function (x) { var e = Math.exp(-kr * x); b.push(k1 / kr * (1 - e)); a.push(1 - k1 / kr * (1 - e)); });
        F.grafico(cv, { serie: [{ x: xs, y: a, col: '#5eead4', larg: 2.2, etich: '[A]' }, { x: xs, y: b, col: '#ffd24a', larg: 2.2, etich: '[B]' }], linee: [{ y: k1 / kr, col: '#8494a8', etich: ['[B] all’equilibrio', '[B] at equilibrium'] }], ymin: 0, ymax: 1.05, xl: ['t (s)', 't (s)'], yl: ['concentrazione / [A]₀', 'concentration / [A]₀'], legenda: [{ col: '#5eead4', etich: '[A]' }, { col: '#ffd24a', etich: '[B]' }] });
        info.innerHTML = 'K = k₁/k₂ = <b>' + fmt(K) + '</b> · ' + t('rilassamento con ', 'relaxation with ') + 'k₁ + k₂ = ' + fmt(kr) + ' s⁻¹ (τ = ' + fmt(1 / kr) + ' s)<br>' + t('L’equilibrio si raggiunge con la SOMMA delle costanti: è il principio dei metodi a salto di temperatura (Eigen) per misurare reazioni velocissime.', 'Equilibrium is approached with the SUM of the constants: the principle of temperature-jump methods (Eigen) to measure very fast reactions.');
      }
    }
    disegna(); F.alRidimensiona(disegna);
  }

  /* ═══ 2. reazioni oscillanti ════════════════════════════════════════════ */
  function schedaOscillanti(div) {
    var G = griglia(div), st = { A: 1, B: 3 }, info = nota(G.pan), R, k = 0;
    F.cursore(G.pan, ['A', 'A'], 0.5, 2, 0.05, st.A, function (v) { st.A = v; calcola(); }, function (v) { return v.toFixed(2); });
    F.cursore(G.pan, ['B', 'B'], 0.5, 5, 0.05, st.B, function (v) { st.B = v; calcola(); }, function (v) { return v.toFixed(2); });
    G.pan.appendChild(info);
    var cf = F.tela(G.dx, 0.6), ct = F.tela(G.dx, 0.38);
    function calcola() {
      R = brusselatore(st.A, st.B, st.A + 0.3, st.B / st.A, 60, 0.01); k = 0;
      var P = periodo(R), osc = st.B > R.soglia;
      F.grafico(ct, { serie: [{ x: R.t, y: R.x, col: '#5eead4', larg: 1.8, etich: 'x' }, { x: R.t, y: R.y, col: '#ff8a80', larg: 1.8, etich: 'y' }], ymin: 0, xl: ['t', 't'], yl: ['concentrazioni', 'concentrations'], legenda: [{ col: '#5eead4', etich: 'x' }, { col: '#ff8a80', etich: 'y' }] });
      info.innerHTML = t('Stato stazionario ', 'Steady state ') + '(x*, y*) = (A, B/A) = (' + fmt(st.A) + ', ' + fmt(st.B / st.A) + ')<br>' + t('Soglia di Hopf ', 'Hopf threshold ') + 'B = 1 + A² = <b>' + fmt(R.soglia) + '</b> → ' + (osc ? '<b>' + t('oscilla', 'oscillates') + '</b>' + (isFinite(P) ? ', ' + t('periodo ', 'period ') + fmt(P) : '') + t(': la traiettoria va su un ciclo limite, qualunque sia il punto di partenza', ': the trajectory goes onto a limit cycle, whatever the starting point') : (st.B < Math.pow(st.A - 1, 2) ? t('nodo stabile: torna al punto stazionario senza oscillare', 'stable node: it returns to the steady state without oscillating') : t('si smorza: le oscillazioni muoiono a spirale nel punto stazionario', 'damped: oscillations spiral into the steady state'))) + '<br>' + t('Servono un passo autocatalitico (2X + Y → 3X) e un sistema lontano dall’equilibrio (A e B riforniti di continuo): nella reazione di Belousov-Žabotinskij il colore della soluzione va e viene per minuti.', 'It needs an autocatalytic step (2X + Y → 3X) and a system far from equilibrium (A and B continuously fed): in the Belousov-Zhabotinsky reaction the colour of the solution comes and goes for minutes.');
    }
    calcola();
    F.anima(cf, function (dt) {
      k = Math.min(R.x.length - 1, k + Math.round(dt * 60 * 6));
      var xs = R.x.slice(0, k + 1), ys = R.y.slice(0, k + 1), mx = Math.max.apply(null, R.x) * 1.1, my = Math.max.apply(null, R.y) * 1.1;
      var o = F.grafico(cf, { serie: [{ x: xs, y: ys, col: '#5eead4', larg: 1.6, etich: ['traiettoria', 'trajectory'], nascondiMirino: true }], punti: [{ x: R.stazionario[0], y: R.stazionario[1], col: '#ff8a80', r: 5 }], xmin: 0, xmax: mx, ymin: 0, ymax: my, xl: ['x', 'x'], yl: ['y', 'y'], descr: ['piano delle fasi del Brusselator', 'Brusselator phase plane'] });
      o.q.fillStyle = '#ffd24a'; o.q.beginPath(); o.q.arc(o.X(R.x[k]), o.Y(R.y[k]), 5, 0, Math.PI * 2); o.q.fill();
      if (k >= R.x.length - 1) return false;
    }, { ricomincia: function () { k = 0; } });
  }

  /* ═══ 3. Turing ═════════════════════════════════════════════════════════ */
  var PRESET = { macchie: [['macchie (come un ghepardo)', 'spots (like a cheetah)'], 0.035, 0.065], strisce: [['strisce e labirinti (come una zebra)', 'stripes and mazes (like a zebra)'], 0.06, 0.062], mitosi: [['cellule che si dividono', 'dividing cells'], 0.0367, 0.0649], buchi: [['buchi', 'holes'], 0.039, 0.058], onde: [['onde che viaggiano', 'travelling waves'], 0.018, 0.051] };
  function schedaTuring(div) {
    var G = griglia(div), st = { p: 'mitosi', Fe: 0.0367, k: 0.0649 }, info = nota(G.pan), N = 128, GS = grayScott(N), img = null, passi = 0;
    F.scelta(G.pan, ['Regime', 'Regime'], Object.keys(PRESET).map(function (k) { return [k, F.tt(PRESET[k][0])]; }), st.p, function (v) { st.p = v; st.Fe = PRESET[v][1]; st.k = PRESET[v][2]; GS.semina(7); passi = 0; testo(); });
    G.pan.appendChild(info);
    var cv = F.tela(G.dx, 1); cv.style.maxWidth = '520px'; cv.style.margin = '0 auto';
    function testo() { info.innerHTML = t('Modello di Gray-Scott: U + 2V → 3V, V → P, con U rifornito (f = ', 'Gray-Scott model: U + 2V → 3V, V → P, with U fed in (f = ') + st.Fe + ') ' + t('e V rimosso (k = ', 'and V removed (k = ') + st.k + '). ' + t('U diffonde il doppio di V. ', 'U diffuses twice as fast as V. ') + '<br>' + t('Turing (1952) mostrò che due sostanze che reagiscono e diffondono a velocità diverse possono creare un ordine spaziale da una miscela uniforme: un’ipotesi per le macchie e le strisce degli animali, verificata in molti sistemi chimici.', 'Turing (1952) showed that two substances reacting and diffusing at different speeds can create spatial order from a uniform mixture: a hypothesis for animal spots and stripes, verified in many chemical systems.') + '<br>' + t('Passi: ', 'Steps: ') + passi; }
    GS.semina(7); testo();
    F.anima(cv, function (dt) {
      var n = Math.max(1, Math.round(dt * 60 * 12)); for (var i = 0; i < n; i++) GS.passo(st.Fe, st.k); passi += n;
      var q = cv.getContext('2d'); if (cv.width !== N || cv.height !== N) { cv.width = N; cv.height = N; cv.style.imageRendering = 'auto'; }
      if (!img) img = q.createImageData(N, N);
      var v = GS.v(), d = img.data; for (var j = 0; j < N * N; j++) { var c = Math.min(1, v[j] * 3.2); d[4 * j] = 8 + 86 * c; d[4 * j + 1] = 21 + 213 * c; d[4 * j + 2] = 34 + 178 * c; d[4 * j + 3] = 255; }
      q.putImageData(img, 0, 0);
      cv.setAttribute('aria-label', t('strutture di Turing che si formano', 'Turing patterns forming'));
      if (passi % 240 < n) testo();
    }, { ricomincia: function () { GS.semina(7); passi = 0; testo(); } });
  }

  /* ═══ 4. urti molecolari in 3D (v238) ══════════════════════════════════ */
  var MENO_MOTO = false; try { MENO_MOTO = !!(globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
  /* il pannello subito, la scena dopo (three.js al primo uso, il contesto WebGL e il contenuto in compiti separati) */
  function scheda3D(costruisci) {
    return function (div) {
      var g = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div', { style: 'min-width:0' });
      g.appendChild(pan); g.appendChild(destra); div.appendChild(g);
      var L3 = globale.BSILab3D, attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') });
      destra.appendChild(attesa);
      var ctx = costruisci(pan, destra);
      if (!L3) { attesa.textContent = t('Il motore 3D non è disponibile in questa pagina.', 'The 3D engine is not available on this page.'); return; }
      L3.stile();
      L3.caricaThree().then(function () {
        setTimeout(function () {
          attesa.remove();
          var S = new L3.Scena(destra, 0.8);
          var adatta = S.adatta; S.adatta = function () { if (this.box.offsetParent === null) return; adatta.call(this); };
          destra.insertBefore(S.box, destra.firstChild);
          S.box.setAttribute('role', 'group'); S.box.setAttribute('aria-label', F.tt(ctx.nome));
          div._scena = S;
          setTimeout(function () { ctx.tre(S, globale.THREE, L3); }, 0);
        }, 0);
      }).catch(function (e) { attesa.textContent = t('Motore 3D non disponibile: ', '3D engine unavailable: ') + e.message; });
    };
  }
  var RG = 8.314462618, T_RIF = 300, L_BOX = 10, R_SF = 0.18, N_SF = 300;
  function schedaUrti3D(pan) {
    var st = { Ea: 6, T: 300, pausa: MENO_MOTO }, G = null, cb = {}, seme = 5;
    /* in unita' ridotte kT = T/300: la soglia E₀ = Ea/(R·300) non dipende da T, e' la temperatura a cambiare le velocita' */
    function E0() { return st.Ea * 1000 / (RG * T_RIF); }
    function nuovo() { G = gasUrti(N_SF, L_BOX, R_SF, st.T / T_RIF, seme++); G.t0 = 0; testo(); if (cb.nuovo) cb.nuovo(); }
    function azzera() { G.urti = G.sopra = G.urtiAB = G.reazioni = 0; G.t0 = G.t; }
    F.cursore(pan, ['energia di attivazione Ea (kJ/mol)', 'activation energy Ea (kJ/mol)'], 1, 20, 0.5, st.Ea, function (v) { st.Ea = v; azzera(); testo(); }, function (v) { return v.toFixed(1) + ' kJ/mol'; });
    F.cursore(pan, ['temperatura (K)', 'temperature (K)'], 150, 1200, 10, st.T, function (v) { st.T = v; scalaKT(G, v / T_RIF); azzera(); testo(); }, function (v) { return v + ' K'; });
    F.bottone(pan, ['↺ Ricomincia (tutti A e B)', '↺ Restart (all A and B)'], function () { nuovo(); });
    var bp = F.bottone(pan, st.pausa ? ['▶ Avvia', '▶ Play'] : ['⏸ Pausa', '⏸ Pause'], function () { st.pausa = !st.pausa; bp.textContent = F.tt(st.pausa ? ['▶ Avvia', '▶ Play'] : ['⏸ Pausa', '⏸ Pause']); if (cb.sveglia) cb.sveglia(); });
    var info = nota(pan), spiega = nota(pan);
    spiega.innerHTML = t('Trecento sfere dure rimbalzano in una scatola con urti elastici e velocità di Maxwell alla temperatura scelta: verdi le A, rosse le B. A ogni urto si misura l’energia lungo la congiungente dei centri, ½μ(v_rel·n)², la sola che può rompere un legame. Se un urto A–B la supera Ea le due molecole diventano prodotti (gialla C, viola D) e nel punto d’urto c’è un lampo. La teoria delle collisioni dice che la frazione di urti sopra soglia è esattamente e^(−Ea/RT): il fattore di Arrhenius. Il conteggio qui accanto la mette alla prova dal vivo; alzando T crescono sia gli urti (come √T) sia, molto di più, la frazione efficace.',
      'Three hundred hard spheres bounce in a box with elastic collisions and Maxwell velocities at the chosen temperature: A green, B red. At every collision the energy along the line of centres, ½μ(v_rel·n)², is measured: the only part that can break a bond. If an A–B collision exceeds Ea the two molecules become products (C yellow, D purple) and the impact point flashes. Collision theory says the fraction of collisions above threshold is exactly e^(−Ea/RT): the Arrhenius factor. The count alongside tests it live; raising T increases both the collisions (as √T) and, much more, the effective fraction.');
    function testo() {
      var f = G.urti ? G.sopra / G.urti : 0, err = G.urti ? Math.sqrt(f * (1 - f) / G.urti) : 0, teo = Math.exp(-st.Ea * 1000 / (RG * st.T)), dt = G.t - G.t0;
      var nA = 0, nB = 0; for (var i = 0; i < G.N; i++) { if (G.sp[i] === 0) nA++; else if (G.sp[i] === 1) nB++; }
      var z = frequenzaUrti(G.N, G.L, G.r, G.kT);
      info.innerHTML = 'Ea/RT = <b class="bsiFX-num">' + (st.Ea * 1000 / (RG * st.T)).toFixed(3) + '</b> · ' + t('urti contati ', 'collisions counted ') + G.urti + '<br>' +
        t('Frazione sopra soglia: misurata ', 'Fraction above threshold: measured ') + '<b class="bsiFX-num">' + (100 * f).toFixed(2) + ' ± ' + (100 * err).toFixed(2) + ' %</b> · e^(−Ea/RT) = <b class="bsiFX-num">' + (100 * teo).toFixed(2) + ' %</b><br>' +
        t('Urti A–B ', 'A–B collisions ') + G.urtiAB + ', ' + t('reazioni ', 'reactions ') + '<b class="bsiFX-num">' + G.reazioni + '</b>' + (G.urtiAB ? ' (' + (100 * G.reazioni / G.urtiAB).toFixed(1) + ' %)' : '') + ' · ' + t('restano ', 'left ') + 'A ' + nA + ', B ' + nB + '<br>' +
        t('Urti per molecola e per unità di tempo: misurati ', 'Collisions per molecule per unit time: measured ') + (dt > 0 ? (2 * G.urti / G.N / dt).toFixed(3) : '—') + ' · ' + t('teoria cinetica', 'kinetic theory') + ' √2 nπd²⟨v⟩ = ' + z.toFixed(3) + '<br>' +
        t('Velocità di reazione ∝ Z·e^(−Ea/RT): Arrhenius con il fattore pre-esponenziale dagli urti.', 'Reaction rate ∝ Z·e^(−Ea/RT): Arrhenius with the pre-exponential factor from collisions.');
    }
    nuovo();
    return {
      nome: ['Urti molecolari in una scatola 3D', 'Molecular collisions in a 3D box'],
      tre: function (S, T, L3) {
        var k = 6.4 / L_BOX, off = -3.2, mesh = null, M4 = new T.Matrix4(), col = new T.Color(), COL = [[0.10, 0.55, 0.50], [0.75, 0.13, 0.10], [0.92, 0.58, 0.08], [0.36, 0.18, 0.80]], lampi = [], letti = 0;
        /* la cella: lastre di vetro con gli spigoli molati, su una base scura */
        var vetro = new T.MeshPhysicalMaterial({ color: 0xbfe6ee, transparent: true, opacity: 0.07, roughness: 0.04, metalness: 0, clearcoat: 1, side: T.BackSide, depthWrite: false }), cella = new T.Mesh(new T.BoxGeometry(6.4, 6.4, 6.4), vetro); cella.userData.ombra = false; S.aggiungi(cella);
        var spigolo = new T.MeshPhysicalMaterial({ color: 0xa9dfe8, roughness: 0.08, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false }), gs = new T.CylinderGeometry(0.035, 0.035, 6.47, 14);
        [0, 1, 2].forEach(function (a) { [-3.2, 3.2].forEach(function (u) { [-3.2, 3.2].forEach(function (w) { var c = new T.Mesh(gs, spigolo); c.userData.ombra = false; if (a === 0) { c.rotation.z = Math.PI / 2; c.position.set(0, u, w); } else if (a === 1) c.position.set(u, 0, w); else { c.rotation.x = Math.PI / 2; c.position.set(u, w, 0); } S.aggiungi(c); }); }); });
        /* scie: dove la molecola era poco prima; lunghe quanto è veloce */
        var sp = new Float32Array(6 * N_SF), sc = new Float32Array(6 * N_SF), gScie = new T.BufferGeometry(); gScie.setAttribute('position', new T.BufferAttribute(sp, 3).setUsage(T.DynamicDrawUsage)); gScie.setAttribute('color', new T.BufferAttribute(sc, 3).setUsage(T.DynamicDrawUsage));
        var scie = new T.LineSegments(gScie, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false })); scie.frustumCulled = false; S.aggiungi(scie);
        var cvL = document.createElement('canvas'); cvL.width = cvL.height = 128; var qL = cvL.getContext('2d'), gL = qL.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.08, 0.9], [0.2, 0.35], [0.5, 0.08], [1, 0]].forEach(function (z) { gL.addColorStop(z[0], 'rgba(255,255,255,' + z[1] + ')'); }); qL.fillStyle = gL; qL.fillRect(0, 0, 128, 128); var txL = new T.CanvasTexture(cvL);
                for (var q = 0; q < 24; q++) { var m = new T.Sprite(new T.SpriteMaterial({ map: txL, color: 0xffd9a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; m.userData.v = 0; S.aggiungi(m); lampi.push(m); }
        cb.sveglia = function () { S.avvia(); };
        cb.nuovo = function () {
          if (!mesh) { mesh = new T.InstancedMesh(new T.SphereGeometry(R_SF * k, 32, 20), new T.MeshPhysicalMaterial({ roughness: 0.28, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12 }), G.N); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); for (var i0 = 0; i0 < G.N; i0++) mesh.setColorAt(i0, col.setRGB(1, 1, 1)); /* il colore per istanza deve esistere prima del primo disegno */ S.aggiungi(mesh); }
          letti = 0; aggiorna(); S.sporca = true; S.avvia();
        };
        function aggiorna() {
          for (var i = 0; i < G.N; i++) { M4.makeTranslation(G.x[3 * i] * k + off, G.x[3 * i + 1] * k + off, G.x[3 * i + 2] * k + off); mesh.setMatrixAt(i, M4); var c = COL[G.sp[i]]; mesh.setColorAt(i, col.setRGB(c[0], c[1], c[2]));
            for (var a = 0; a < 3; a++) { var w = G.x[3 * i + a] * k + off; sp[6 * i + a] = w; sp[6 * i + 3 + a] = Math.max(-3.2, Math.min(3.2, w - G.v[3 * i + a] * k * 0.22)); sc[6 * i + a] = 0.9 * c[a] + 0.1; sc[6 * i + 3 + a] = 0; } }
          gScie.attributes.position.needsUpdate = gScie.attributes.color.needsUpdate = true;
          mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        }
        cb.nuovo();
        var tt = 0, lib = 0;
        S.ogniFotogramma(function (dt) {
          lampi.forEach(function (m) { if (m.userData.v > 0) { m.userData.v -= dt / 0.6; var f = Math.max(0, m.userData.v); m.material.opacity = f * f; m.scale.setScalar(1 + 1.7 * (1 - f)); m.visible = f > 0; } });
          if (st.pausa) return lampi.some(function (m) { return m.visible; });
          var ns = Math.max(1, Math.round(dt * 2 / 0.01));
          for (var i = 0; i < ns; i++) passoUrti(G, 0.01, E0());
          while (G.eventi.length) { var e = G.eventi.shift(), m = lampi[lib++ % lampi.length]; m.position.set(e[0] * k + off, e[1] * k + off, e[2] * k + off); m.userData.v = 1; m.visible = true; }
          aggiorna();
          /* finiti A o B, si ricomincia con le stesse velocita' (le statistiche degli urti restano) */
          var nA = 0; for (i = 0; i < G.N; i++) if (G.sp[i] === 0) nA++;
          if (nA < 8) { for (i = 0; i < G.N; i++) G.sp[i] = i % 2; }
          tt += dt; if (tt > 0.3) { tt = 0; testo(); }
          S.didascalia.textContent = t('A + B → C + D se ½μv_n² ≥ Ea · ', 'A + B → C + D if ½μv_n² ≥ Ea · ') + 'T = ' + st.T + ' K · Ea = ' + st.Ea + ' kJ/mol';
          return true;
        });
        S.inquadra(15, 0.6, 1.15);
      }
    };
  }

  F.sezione('schicinet', {
    titolo: ['🌀 Cinetica complessa', '🌀 Complex kinetics'],
    sotto: ['Reazioni consecutive, parallele e reversibili con le soluzioni esatte e lo stato stazionario; il Brusselator e le reazioni oscillanti con la biforcazione di Hopf; le strutture di Turing che nascono da reazione e diffusione.', 'Consecutive, parallel and reversible reactions with exact solutions and the steady state; the Brusselator and oscillating reactions with the Hopf bifurcation; Turing patterns arising from reaction and diffusion.'],
    schede: [
      { nome: ['⛓️ Reazioni composte', '⛓️ Composite reactions'], costruisci: schedaComposte },
      { nome: ['🔄 Reazioni oscillanti', '🔄 Oscillating reactions'], costruisci: schedaOscillanti },
      { nome: ['🐆 Strutture di Turing', '🐆 Turing patterns'], costruisci: schedaTuring },
      { nome: ['🧊 Urti molecolari', '🧊 Molecular collisions'], costruisci: scheda3D(schedaUrti3D) }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
