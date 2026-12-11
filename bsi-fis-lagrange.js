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

  function schedaDoppio(div) {
    var griglia = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div');
    griglia.appendChild(pan); griglia.appendChild(destra); div.appendChild(griglia);
    var lab = L3();
    if (!lab) { pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', testo: t('Serve il Laboratorio 3D.', 'The 3D Laboratory is required.') })); return; }

    var p = { m1: 1, m2: 1, l1: 1, l2: 1 };
    var st = { s: { t1: 2.2, t2: 2.4, w1: 0, w2: 0 }, pausa: false, morto: false, E0: 0, traccia: [] };
    st.E0 = energiaDoppio(st.s, p);

    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'Il <b>doppio pendolo</b>: due aste incernierate, un sistema a due gradi di libertà che la lagrangiana L = T − V descrive in una riga e le cui equazioni, integrate con Runge–Kutta 4, <b>conservano l’energia</b>. Moto <b>caotico</b>: due partenze quasi uguali divergono in fretta.',
      'The <b>double pendulum</b>: two hinged rods, a two-degree-of-freedom system the Lagrangian L = T − V describes in one line and whose equations, integrated with Runge–Kutta 4, <b>conserve energy</b>. <b>Chaotic</b> motion: two nearly identical starts diverge fast.') }));

    function slider(etic, key, min, max, step) {
      var val = F.el('b', { testo: (p[key]).toFixed(2) });
      var inp = F.el('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(p[key]), 'aria-label': F.tt(etic) });
      inp.addEventListener('input', function () { p[key] = +inp.value; val.textContent = (+inp.value).toFixed(2); st.E0 = energiaDoppio(st.s, p); });
      pan.appendChild(F.el('label', { style: 'display:block;margin:6px 0;color:#cfe3f7;font-size:.84rem' }, [F.el('span', {}, [F.el('span', { testo: F.tt(etic) }), F.el('span', { testo: ' ' }), val]), inp]));
    }
    slider(['Massa inferiore m₂', 'Lower mass m₂'], 'm2', 0.3, 3, 0.1);
    slider(['Lunghezza inferiore l₂', 'Lower length l₂'], 'l2', 0.4, 1.6, 0.05);

    var com = F.el('div', { 'class': 'bsiFX-anim', role: 'group' });
    var bP = F.el('button', { type: 'button', testo: '❚❚', 'aria-label': t('Pausa', 'Pause') });
    bP.addEventListener('click', function () { st.pausa = !st.pausa; bP.textContent = st.pausa ? '▶' : '❚❚'; st.S && st.S.avvia(); });
    com.appendChild(bP);
    var bR = F.el('button', { type: 'button', testo: '↺', 'aria-label': t('Reimposta', 'Reset') });
    bR.addEventListener('click', function () { st.s = { t1: 2.2, t2: 2.4, w1: 0, w2: 0 }; st.traccia = []; st.E0 = energiaDoppio(st.s, p); st.S && st.S.avvia(); });
    com.appendChild(bR);
    pan.appendChild(com);
    var info = F.el('div', { 'class': 'bsiFX-nota', style: 'min-height:40px' }); pan.appendChild(info);

    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); destra.appendChild(attesa);
    lab.stile();
    lab.caricaThree().then(function () {
      if (st.morto) return; attesa.remove();
      var T = globale.THREE, S = new lab.Scena(destra, 0.62); st.S = S; div._statoLagrange = st;
      S.ren.setClearColor(0x05070f, 1);
      var radice = new T.Group(); S.aggiungi(radice);
      var matAsta = new T.MeshStandardMaterial({ color: 0x8fb3ff, metalness: 0.3, roughness: 0.4 });
      var matBob1 = new T.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x114c44, metalness: 0.4, roughness: 0.3 });
      var matBob2 = new T.MeshStandardMaterial({ color: 0xff8f6b, emissive: 0x4c2414, metalness: 0.4, roughness: 0.3 });
      function asta() { var g = new T.CylinderGeometry(0.03, 0.03, 1, 12); var m = new T.Mesh(g, matAsta); radice.add(m); return m; }
      var a1 = asta(), a2 = asta();
      var b1 = new T.Mesh(new T.SphereGeometry(0.11, 24, 18), matBob1); radice.add(b1);
      var b2 = new T.Mesh(new T.SphereGeometry(0.11 * Math.cbrt(p.m2), 24, 18), matBob2); radice.add(b2);
      /* traccia della massa inferiore */
      var traGeo = new T.BufferGeometry(), traMax = 500, traPos = new Float32Array(traMax * 3), traN = 0;
      traGeo.setAttribute('position', new T.BufferAttribute(traPos, 3));
      var tra = new T.Line(traGeo, new T.LineBasicMaterial({ color: 0xff8f6b, transparent: true, opacity: 0.5 })); radice.add(tra);
      S.inquadra && S.inquadra(5.5, 0.1, 0.0);

      function piazza(mesh, ax, ay, bx, by) {
        var mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
        mesh.position.set(mx, my, 0); mesh.scale.set(1, len, 1); mesh.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      }
      var acc = 0;
      S.ogniFotogramma(function (dt) {
        if (st.morto) return false;
        if (!st.pausa) {
          acc += Math.min(0.05, dt); var h = 0.004;
          while (acc > h) { st.s = passoRK4(st.s, h, p); acc -= h; }
          var P = posizioni(st.s, p);
          piazza(a1, 0, 0, P.x1, P.y1); piazza(a2, P.x1, P.y1, P.x2, P.y2);
          b1.position.set(P.x1, P.y1, 0); b2.position.set(P.x2, P.y2, 0);
          b2.scale.setScalar(Math.cbrt(p.m2));
          if (traN < traMax) { traPos[traN * 3] = P.x2; traPos[traN * 3 + 1] = P.y2; traPos[traN * 3 + 2] = 0; traN++; }
          else { traPos.copyWithin(0, 3); traPos[(traMax - 1) * 3] = P.x2; traPos[(traMax - 1) * 3 + 1] = P.y2; }
          traGeo.setDrawRange(0, traN); traGeo.attributes.position.needsUpdate = true;
          var E = energiaDoppio(st.s, p), deriva = Math.abs((E - st.E0) / (Math.abs(st.E0) + 1e-9)) * 100;
          info.innerHTML = t('Energia ', 'Energy ') + '<b>' + E.toFixed(3) + ' J</b> · ' + t('deriva ', 'drift ') + deriva.toFixed(3) + ' %<br>' +
            'θ₁ ' + (st.s.t1 % (2 * Math.PI)).toFixed(2) + ' · θ₂ ' + (st.s.t2 % (2 * Math.PI)).toFixed(2);
        }
        return true;
      });
      S.avvia();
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
