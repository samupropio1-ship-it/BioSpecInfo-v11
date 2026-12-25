/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fis-lagrange.js — ⚙️ Meccanica Lagrangiana e Hamiltoniana 3D
   BioSpecInfo · © Samuele Pio Provenzano

   La meccanica analitica, distinta da quella newtoniana (vettori e forze): si
   parte da una funzione scalare, la lagrangiana L = T − V, e le equazioni del
   moto seguono dal principio di minima azione (Eulero–Lagrange). La
   formulazione hamiltoniana H = T + V vive nello spazio delle fasi (q, p).

   · PENDOLO SEMPLICE: periodo esatto con l'integrale ellittico completo K(k)
     (media aritmetico-geometrica), e il limite di piccola oscillazione.
   · DOPPIO PENDOLO: due aste, moto caotico; integrato con Runge–Kutta 4 che
     conserva l'energia; ritratto di fase (θ, θ̇).
   · NOETHER: a ogni simmetria continua corrisponde una grandezza conservata
     (invarianza per rotazione → momento angolare; per traslazione nel tempo →
     energia).

   I calcoli (F.calcolo.lagrange) sono funzioni pure provate dal banco in node.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t;
  var G = 9.81;

  /* ═══ FUNZIONI PURE ════════════════════════════════════════════════════ */

  /* periodo del pendolo semplice: T = 4√(L/g) K(sin(θ₀/2)); K via media
     aritmetico-geometrica (AGM). Limite piccolo: T₀ = 2π√(L/g). */
  function ellitticaK(k) {
    var a = 1, b = Math.sqrt(Math.max(0, 1 - k * k));
    for (var i = 0; i < 40; i++) { var a1 = (a + b) / 2, b1 = Math.sqrt(a * b); if (Math.abs(a - b) < 1e-15) break; a = a1; b = b1; }
    return Math.PI / (2 * ((a + b) / 2));
  }
  function periodoPendolo(theta0, L) {
    L = L || 1;
    var k = Math.sin(theta0 / 2);
    var T0 = 2 * Math.PI * Math.sqrt(L / G);
    return { periodo: 4 * Math.sqrt(L / G) * ellitticaK(k), piccoloAngolo: T0, K: ellitticaK(k) };
  }

  /* lagrangiana e hamiltoniana del pendolo semplice (massa m, lunghezza L) */
  function lagrangianaPendolo(theta, thetaDot, m, L) { m = m || 1; L = L || 1; return 0.5 * m * L * L * thetaDot * thetaDot - m * G * L * (1 - Math.cos(theta)); }
  function hamiltonianaPendolo(theta, p, m, L) { m = m || 1; L = L || 1; return (p * p) / (2 * m * L * L) + m * G * L * (1 - Math.cos(theta)); }
  /* residuo di Eulero–Lagrange per il pendolo: d/dt(∂L/∂θ̇) − ∂L/∂θ = m L² θ̈ + m g L sin θ.
     Per il moto vero (θ̈ = −(g/L) sin θ) deve annullarsi. */
  function residuoEuleroLagrange(theta, thetaDdot, m, L) { m = m || 1; L = L || 1; return m * L * L * thetaDdot + m * G * L * Math.sin(theta); }

  /* DOPPIO PENDOLO (masse m1,m2; lunghezze l1,l2). Stato s = {t1,t2,w1,w2}.
     Equazioni standard della meccanica lagrangiana. */
  function derivateDoppio(s, p) {
    /* forma canonica (angoli dalla verticale verso il basso, x = l sinθ, y = −l cosθ):
       coerente con energiaDoppio e posizioni qui sotto. */
    var m1 = p.m1, m2 = p.m2, l1 = p.l1, l2 = p.l2, g = G;
    var t1 = s.t1, t2 = s.t2, w1 = s.w1, w2 = s.w2, d = t1 - t2;
    var den = (2 * m1 + m2 - m2 * Math.cos(2 * t1 - 2 * t2));
    var a1 = (-g * (2 * m1 + m2) * Math.sin(t1) - m2 * g * Math.sin(t1 - 2 * t2) -
      2 * Math.sin(d) * m2 * (w2 * w2 * l2 + w1 * w1 * l1 * Math.cos(d))) / (l1 * den);
    var a2 = (2 * Math.sin(d) * (w1 * w1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(t1) +
      w2 * w2 * l2 * m2 * Math.cos(d))) / (l2 * den);
    return { t1: w1, t2: w2, w1: a1, w2: a2 };
  }
  function passoRK4(s, dt, p) {
    function add(a, b, h) { return { t1: a.t1 + b.t1 * h, t2: a.t2 + b.t2 * h, w1: a.w1 + b.w1 * h, w2: a.w2 + b.w2 * h }; }
    var k1 = derivateDoppio(s, p);
    var k2 = derivateDoppio(add(s, k1, dt / 2), p);
    var k3 = derivateDoppio(add(s, k2, dt / 2), p);
    var k4 = derivateDoppio(add(s, k3, dt), p);
    return {
      t1: s.t1 + dt / 6 * (k1.t1 + 2 * k2.t1 + 2 * k3.t1 + k4.t1),
      t2: s.t2 + dt / 6 * (k1.t2 + 2 * k2.t2 + 2 * k3.t2 + k4.t2),
      w1: s.w1 + dt / 6 * (k1.w1 + 2 * k2.w1 + 2 * k3.w1 + k4.w1),
      w2: s.w2 + dt / 6 * (k1.w2 + 2 * k2.w2 + 2 * k3.w2 + k4.w2)
    };
  }
  function energiaDoppio(s, p) {
    var m1 = p.m1, m2 = p.m2, l1 = p.l1, l2 = p.l2, g = G;
    var x1d = l1 * s.w1 * Math.cos(s.t1), y1d = l1 * s.w1 * Math.sin(s.t1);
    var x2d = x1d + l2 * s.w2 * Math.cos(s.t2), y2d = y1d + l2 * s.w2 * Math.sin(s.t2);
    var T = 0.5 * m1 * (x1d * x1d + y1d * y1d) + 0.5 * m2 * (x2d * x2d + y2d * y2d);
    var y1 = -l1 * Math.cos(s.t1), y2 = y1 - l2 * Math.cos(s.t2);
    var V = m1 * g * y1 + m2 * g * y2;
    return T + V;
  }
  /* posizioni cartesiane dei due corpi (per il disegno) */
  function posizioni(s, p) {
    var x1 = p.l1 * Math.sin(s.t1), y1 = -p.l1 * Math.cos(s.t1);
    return { x1: x1, y1: y1, x2: x1 + p.l2 * Math.sin(s.t2), y2: y1 - p.l2 * Math.cos(s.t2) };
  }

  F.calcolo.lagrange = {
    G: G, ellitticaK: ellitticaK, periodoPendolo: periodoPendolo,
    lagrangianaPendolo: lagrangianaPendolo, hamiltonianaPendolo: hamiltonianaPendolo, residuoEuleroLagrange: residuoEuleroLagrange,
    derivateDoppio: derivateDoppio, passoRK4: passoRK4, energiaDoppio: energiaDoppio, posizioni: posizioni
  };

  /* ═══ GRAFICA ══════════════════════════════════════════════════════════ */
  function L3() { return globale.BSILab3D; }

  /* Il doppio pendolo (v351): uno solo in tutta l'app. In acciaio e ottone, con il gemello di vetro
     partito quasi uguale, la distanza fra i due e l'esponente di Lyapunov misurato mentre girano. */
  function schedaDoppio(div) {
    var griglia = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div', { style: 'min-width:0' });
    griglia.appendChild(pan); griglia.appendChild(destra); div.appendChild(griglia);
    var lab = L3();
    if (!lab) { pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', testo: t('Serve il Laboratorio 3D.', 'The 3D Laboratory is required.') })); return; }
    var CALMO = false; try { CALMO = !!(globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    var p = { m1: 1, m2: 1, l1: 1, l2: 1 }, ini = { a1: 120, a2: 120, d: 1e-6 };
    var st = { s: null, b: null, pausa: CALMO, morto: false, E0: 0, tempo: 0, dist: [], scie: [[], []], gemello: true };
    function azzera() { var r1 = ini.a1 * Math.PI / 180, r2 = ini.a2 * Math.PI / 180; st.s = { t1: r1, t2: r2, w1: 0, w2: 0 }; st.b = { t1: r1 + ini.d, t2: r2, w1: 0, w2: 0 }; st.E0 = energiaDoppio(st.s, p); st.tempo = 0; st.dist = []; st.scie = [[], []]; if (st.muovi) { st.muovi(); st.S.sporca = true; st.S.avvia(); } }
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'Il <b>doppio pendolo</b>: due aste incernierate, due gradi di libertà. La lagrangiana L = T − V lo descrive in una riga; le equazioni, integrate con Runge–Kutta 4 (passo 1 ms), <b>conservano l’energia</b>. Il gemello di vetro parte da un angolo diverso di pochissimo: per un po’ i due si sovrappongono, poi si separano come e^(λt). È il <b>caos deterministico</b>.',
      'The <b>double pendulum</b>: two hinged rods, two degrees of freedom. The Lagrangian L = T − V describes it in one line; the equations, integrated with Runge–Kutta 4 (1 ms step), <b>conserve energy</b>. The glass twin starts from an angle that differs by a tiny amount: for a while the two overlap, then they part like e^(λt). This is <b>deterministic chaos</b>.') }));
    F.cursore(pan, ['θ₁ iniziale (°)', 'initial θ₁ (°)'], 0, 179, 1, ini.a1, function (v) { ini.a1 = v; azzera(); });
    F.cursore(pan, ['θ₂ iniziale (°)', 'initial θ₂ (°)'], -179, 179, 1, ini.a2, function (v) { ini.a2 = v; azzera(); });
    F.cursore(pan, ['Massa inferiore m₂ (kg)', 'Lower mass m₂ (kg)'], 0.3, 3, 0.1, p.m2, function (v) { p.m2 = v; azzera(); });
    F.cursore(pan, ['Lunghezza inferiore l₂ (m)', 'Lower length l₂ (m)'], 0.4, 1.6, 0.05, p.l2, function (v) { p.l2 = v; azzera(); });
    F.scelta(pan, ['Differenza iniziale di θ₁', 'Initial difference in θ₁'], [['1e-6', '10⁻⁶ rad'], ['1e-9', '10⁻⁹ rad'], ['1e-3', '10⁻³ rad']], '1e-6', function (v) { ini.d = +v; azzera(); });
    var com = F.el('div', { 'class': 'bsiFX-anim', role: 'group' }), bP = F.el('button', { type: 'button', testo: st.pausa ? '▶' : '❚❚', 'aria-label': t('Pausa o avvia', 'Pause or play') });
    bP.addEventListener('click', function () { st.pausa = !st.pausa; bP.textContent = st.pausa ? '▶' : '❚❚'; st.S && st.S.avvia(); }); com.appendChild(bP);
    com.appendChild(F.el('button', { type: 'button', testo: '↺', 'aria-label': t('Reimposta', 'Reset'), onclick: azzera }));
    com.appendChild(F.el('button', { type: 'button', testo: t('gemello', 'twin'), 'aria-label': t('Mostra o nascondi il gemello', 'Show or hide the twin'), onclick: function () { st.gemello = !st.gemello; if (st.muovi) { st.muovi(); st.S.sporca = true; st.S.avvia(); } } })); pan.appendChild(com);
    var info = F.el('div', { 'class': 'bsiFX-nota', style: 'min-height:58px' }); pan.appendChild(info);

    /* pendenza di ln d contro t mentre d cresce, fra 100·d₀ e 0,1 */
    function lyap() { var X = [], Y = []; st.dist.forEach(function (q) { if (q[1] > ini.d * 100 && q[1] < 0.1) { X.push(q[0]); Y.push(Math.log(q[1])); } }); var n = X.length; if (n < 10) return null; var mx = 0, my = 0, a = 0, b = 0; for (var i = 0; i < n; i++) { mx += X[i] / n; my += Y[i] / n; } for (i = 0; i < n; i++) { a += (X[i] - mx) * (Y[i] - my); b += (X[i] - mx) * (X[i] - mx); } return a / b; }
    function lontani() { var a = st.s, b = st.b; return Math.hypot(a.t1 - b.t1, a.t2 - b.t2, a.w1 - b.w1, a.w2 - b.w2); }
    azzera(); div._statoLagrange = st;

    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); destra.appendChild(attesa); var cl = F.tela(destra, 0.34);
    function grafico() { F.grafico(cl, { serie: [{ x: st.dist.map(function (q) { return q[0]; }), y: st.dist.map(function (q) { return Math.log10(q[1]); }), col: '#ffc45a', larg: 2 }], xmin: 0, xmax: Math.max(10, Math.ceil(st.tempo / 5) * 5), ymin: -10, ymax: 2, xl: ['t (s)', 't (s)'], yl: ['log₁₀ distanza', 'log₁₀ distance'], descr: ['distanza fra i due pendoli in scala logaritmica', 'distance between the two pendulums on a log scale'] }); }
    function testo() { var E = energiaDoppio(st.s, p), dr = Math.abs((E - st.E0) / (Math.abs(st.E0) + 1e-9)), l = lyap(); info.innerHTML = t('Energia ', 'Energy ') + '<b class="bsiFX-num">' + E.toFixed(3) + ' J</b> · ' + t('deriva relativa ', 'relative drift ') + dr.toExponential(1) + '<br>' + t('esponente di Lyapunov ', 'Lyapunov exponent ') + 'λ ≈ <b class="bsiFX-num">' + (l ? l.toFixed(2) + ' s⁻¹' : '…') + '</b>' + (l ? ' · ' + t('la distanza decuplica ogni ', 'the distance grows tenfold every ') + (Math.LN10 / l).toFixed(2) + ' s' : '') + '<br>t = ' + st.tempo.toFixed(1) + ' s · θ₁ ' + (st.s.t1 % (2 * Math.PI)).toFixed(2) + ' · θ₂ ' + (st.s.t2 % (2 * Math.PI)).toFixed(2); }
    grafico(); testo(); F.alRidimensiona(grafico); lab.stile();
    lab.caricaThree().then(function () {
      if (st.morto) return; attesa.remove();
      var T = globale.THREE, S = new lab.Scena(destra, 0.86); destra.insertBefore(S.box, destra.firstChild); st.S = S; var R = new T.Group(); S.aggiungi(R);
      function mat(c, m, r) { return new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r }); }
      var acciaio = mat(0xc9d3de, 0.92, 0.2), ottone = mat(0xf0b85a, 0.9, 0.18), rosso = mat(0xe0533a, 0.15, 0.2), legno = mat(0x4a3324, 0, 0.42), vetro = new T.MeshStandardMaterial({ color: 0x9fe8ff, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false });
      function cil(r1, r2, h, m, seg) { return new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 40), m); }
      /* il sostegno, dietro al piano del moto */
      var FY = 0.34, base = cil(0.95, 1.02, 0.12, legno, 72); base.rotation.x = Math.PI / 2; base.position.set(0, FY + 0.1, -2.5); R.add(base);
      var col = cil(0.055, 0.055, 2.5, acciaio); col.rotation.x = Math.PI / 2; col.position.set(0, FY + 0.1, -1.2); R.add(col); var tes = new T.Mesh(new T.SphereGeometry(0.1, 36, 24), ottone); tes.position.set(0, FY + 0.1, 0.05); R.add(tes); var perno = cil(0.028, 0.028, FY + 0.24, acciaio); perno.position.set(0, (FY + 0.02) / 2, 0); R.add(perno);
      function pendolo(y, vet) {
        var o = { g: new T.Group() }, A = vet || acciaio; R.add(o.g);
        function asta() { var g = new T.Group(), c = cil(0.022, 0.022, 1, A, 24); g.add(c); g.c = c; [0, 1].forEach(function (k) { var a = cil(0.05, 0.05, 0.07, A, 32); g.add(a); g['f' + k] = a; }); o.g.add(g); return g; }
        o.a = asta(); o.b = asta(); o.m1 = new T.Mesh(new T.SphereGeometry(0.15, 48, 32), vet || ottone); o.m2 = new T.Mesh(new T.SphereGeometry(0.15, 48, 32), vet || rosso); o.g.add(o.m1); o.g.add(o.m2); o.g.position.y = y; return o;
      }
      var A = pendolo(-0.02, null), B = pendolo(0.13, vetro);
      function piazza(g, ax, az, bx, bz, y) { var L = Math.hypot(bx - ax, bz - az); g.c.scale.set(1, L, 1); g.c.position.set((ax + bx) / 2, y, (az + bz) / 2); g.c.rotation.set(0, 0, 0); g.c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3((bx - ax) / L, 0, (bz - az) / L)); g.f0.position.set(ax, y, az); g.f1.position.set(bx, y, bz); }
      function metti(o, s) { var P = posizioni(s, p); piazza(o.a, 0, 0, P.x1, P.y1, 0); piazza(o.b, P.x1, P.y1, P.x2, P.y2, -0.09); o.m1.position.set(P.x1, -0.02, P.y1); o.m2.position.set(P.x2, -0.09, P.y2); o.m2.scale.setScalar(Math.cbrt(p.m2)); return P; }
      var MAX = 420, col3 = [[1, 0.42, 0.28], [0.5, 0.86, 1]], linee = [0, 1].map(function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(MAX * 3), 3)); var l = new T.Line(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; R.add(l); return l; });
      st.muovi = function () { var P = [metti(A, st.s), metti(B, st.b)]; /* finché coincidono si disegna un pendolo solo: il vetro coprirebbe il metallo */ B.g.visible = st.gemello && Math.hypot(P[0].x2 - P[1].x2, P[0].y2 - P[1].y2) > 0.02; linee[1].visible = B.g.visible; linee.forEach(function (l, k) { var q = st.scie[k]; if (st.tempo > 0) q.push([P[k].x2, P[k].y2]); if (q.length > MAX) q.shift(); var a = l.geometry.attributes, n = q.length; for (var i = 0; i < n; i++) { var f = Math.pow(i / n, 1.8); a.position.setXYZ(i, q[i][0], -0.11, q[i][1]); a.color.setXYZ(i, col3[k][0] * f, col3[k][1] * f, col3[k][2] * f); } l.geometry.setDrawRange(0, n); a.position.needsUpdate = a.color.needsUpdate = true; }); };
      st.muovi(); var acc = 0, tg = 0, H = 0.001;
      S.ogniFotogramma(function (dt) {
        if (st.morto || st.pausa) return false; acc += Math.min(0.05, dt); var t0 = globale.performance.now(), k = 0;
        while (acc > H) { st.s = passoRK4(st.s, H, p); st.b = passoRK4(st.b, H, p); st.tempo += H; acc -= H; if (++k % 10 === 0) { if (st.dist.length < 6000) st.dist.push([st.tempo, Math.max(1e-16, lontani())]); if (globale.performance.now() - t0 > 9) { acc = 0; break; } } }
        st.muovi(); tg += dt; if (tg > 0.25) { tg = 0; testo(); grafico(); } S.didascalia.textContent = t('Doppio pendolo e il suo gemello · t = ', 'Double pendulum and its twin · t = ') + st.tempo.toFixed(1) + ' s'; return true;
      });
      S.vista.bersaglio.set(0, 0, -0.55); S.inquadra(7.4, -1.15, 1.3);
    }).catch(function (e) { attesa.textContent = '⚠ ' + e.message; });
    div._fermaLagrange = function () { st.morto = true; if (st.S && st.S.pulisci) st.S.pulisci(); };
  }

  function schedaPrincipio(div) {
    var pan = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pan);
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'Il <b>principio di minima azione</b>: fra tutti i cammini che un sistema potrebbe seguire fra due istanti, quello vero rende stazionaria l’azione S = ∫ L dt. Imporre δS = 0 dà le <b>equazioni di Eulero–Lagrange</b> d/dt(∂L/∂q̇) − ∂L/∂q = 0, una per ogni coordinata, senza mai scomporre le forze.',
      'The <b>principle of least action</b>: among all paths a system could follow between two instants, the true one makes the action S = ∫ L dt stationary. Imposing δS = 0 gives the <b>Euler–Lagrange equations</b> d/dt(∂L/∂q̇) − ∂L/∂q = 0, one per coordinate, never resolving forces.') }));
    var box = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(box);
    function riga(th) {
      var r = periodoPendolo(th, 1), err = (r.periodo / r.piccoloAngolo - 1) * 100;
      return '<tr><td style="padding:2px 10px 2px 0">' + Math.round(th * 180 / Math.PI) + '°</td><td style="padding:2px 10px">' + r.periodo.toFixed(3) + ' s</td><td style="padding:2px 0;color:#9fb3c8">+' + err.toFixed(1) + ' %</td></tr>';
    }
    box.innerHTML = '<b>' + t('Pendolo semplice: il periodo cresce con l’ampiezza', 'Simple pendulum: the period grows with amplitude') + '</b> (L = 1 m)' +
      '<table style="margin-top:4px;border-collapse:collapse;font-size:.84rem"><tr style="color:#9fb3c8"><td style="padding:0 10px 0 0">θ₀</td><td style="padding:0 10px">' + t('periodo esatto', 'exact period') + '</td><td>' + t('sopra il piccolo angolo', 'over small angle') + '</td></tr>' +
      riga(0.1) + riga(Math.PI / 6) + riga(Math.PI / 3) + riga(Math.PI / 2) + riga(2 * Math.PI / 3) + '</table>' +
      '<div style="margin-top:6px;font-size:.82rem;color:#cfe3f7">' + t('A piccole oscillazioni T₀ = 2π√(L/g) ≈ 2,006 s; a 90° è già circa il 18 % più lungo. L’integrale ellittico K(sin(θ₀/2)) dà il valore esatto.', 'At small swings T₀ = 2π√(L/g) ≈ 2.006 s; at 90° it is already about 18 % longer. The elliptic integral K(sin(θ₀/2)) gives the exact value.') + '</div>';
  }

  F.sezione('sfislagrange', {
    titolo: ['⚙️ Meccanica Lagrangiana e Hamiltoniana', '⚙️ Lagrangian and Hamiltonian mechanics'],
    sotto: [
      'La meccanica analitica: dalla lagrangiana L = T − V e dal principio di minima azione alle equazioni di Eulero–Lagrange, fino allo spazio delle fasi di Hamilton. Il doppio pendolo 3D mostra il caos e la conservazione dell’energia; il teorema di Noether lega simmetrie e grandezze conservate.',
      'Analytical mechanics: from the Lagrangian L = T − V and the principle of least action to the Euler–Lagrange equations, through to Hamilton’s phase space. The 3D double pendulum shows chaos and energy conservation; Noether’s theorem links symmetries and conserved quantities.'
    ],
    schede: [
      { nome: ['Doppio pendolo 3D', '3D double pendulum'], costruisci: schedaDoppio },
      { nome: ['Principio di minima azione', 'Least action'], costruisci: schedaPrincipio }
    ]
  });

})(window);
