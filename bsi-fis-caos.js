/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fis-caos.js — 🦋 Teoria del caos e sistemi dinamici 3D
   BioSpecInfo · © Samuele Pio Provenzano

   Sistemi deterministici che diventano imprevedibili:

   · ATTRATTORE DI LORENZ: tre equazioni (σ, ρ, β) per la convezione
     atmosferica; integrate con Runge–Kutta 4 disegnano la «farfalla» 3D.
     Dipendenza sensibile dalle condizioni iniziali: due traiettorie che
     partono vicinissime divergono in modo esponenziale (effetto farfalla).
   · MAPPA LOGISTICA: xₙ₊₁ = r xₙ(1 − xₙ), il modello più semplice del caos.
     Al crescere di r: punto fisso, raddoppi di periodo (cascata di Feigenbaum)
     e caos oltre r ≈ 3,5699. Il diagramma di biforcazione lo riassume.
   · ESPONENTE DI LYAPUNOV: misura il tasso di divergenza; positivo = caos.
     Per la mappa logistica a r = 4 vale esattamente ln 2 ≈ 0,693.

   I calcoli (F.calcolo.caos) sono funzioni pure provate dal banco in node.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t;

  /* ═══ FUNZIONI PURE ════════════════════════════════════════════════════ */

  /* Lorenz: dx=σ(y−x), dy=x(ρ−z)−y, dz=xy−βz. Passo RK4. */
  function derivateLorenz(s, p) {
    return { x: p.sigma * (s.y - s.x), y: s.x * (p.rho - s.z) - s.y, z: s.x * s.y - p.beta * s.z };
  }
  function passoLorenz(s, dt, p) {
    function add(a, b, h) { return { x: a.x + b.x * h, y: a.y + b.y * h, z: a.z + b.z * h }; }
    var k1 = derivateLorenz(s, p), k2 = derivateLorenz(add(s, k1, dt / 2), p), k3 = derivateLorenz(add(s, k2, dt / 2), p), k4 = derivateLorenz(add(s, k3, dt), p);
    return { x: s.x + dt / 6 * (k1.x + 2 * k2.x + 2 * k3.x + k4.x), y: s.y + dt / 6 * (k1.y + 2 * k2.y + 2 * k3.y + k4.y), z: s.z + dt / 6 * (k1.z + 2 * k2.z + 2 * k3.z + k4.z) };
  }
  var LORENZ_STD = { sigma: 10, rho: 28, beta: 8 / 3 };

  /* mappa logistica xₙ₊₁ = r x (1−x) */
  function logistica(r, x) { return r * x * (1 - x); }
  function orbitaLogistica(r, x0, n, scarta) {
    var x = x0, out = []; scarta = scarta || 0;
    for (var i = 0; i < n + scarta; i++) { x = logistica(r, x); if (i >= scarta) out.push(x); }
    return out;
  }
  /* esponente di Lyapunov della mappa logistica: media di ln|f'(x)|, f'(x)=r(1−2x) */
  function lyapunovLogistica(r, n, x0) {
    var x = (x0 == null ? 0.37 : x0), somma = 0, usati = 0;
    for (var i = 0; i < 200; i++) x = logistica(r, x);   /* transiente */
    for (i = 0; i < n; i++) { var d = Math.abs(r * (1 - 2 * x)); if (d > 1e-12) { somma += Math.log(d); usati++; } x = logistica(r, x); }
    return usati ? somma / usati : -Infinity;
  }
  /* il periodo dell'orbita asintotica (1, 2, 4, …, 0 = caotico/aperiodico) */
  function periodoLogistica(r, tol) {
    tol = tol || 1e-4;
    var x = 0.37, i;
    for (i = 0; i < 2000; i++) x = logistica(r, x);
    var rif = x, seq = [x];
    for (i = 1; i <= 64; i++) { x = logistica(r, x); if (Math.abs(x - rif) < tol) return i; seq.push(x); }
    return 0;
  }

  F.calcolo.caos = {
    derivateLorenz: derivateLorenz, passoLorenz: passoLorenz, LORENZ_STD: LORENZ_STD,
    logistica: logistica, orbitaLogistica: orbitaLogistica, lyapunovLogistica: lyapunovLogistica, periodoLogistica: periodoLogistica
  };

  /* ═══ GRAFICA ══════════════════════════════════════════════════════════ */
  function L3() { return globale.BSILab3D; }

  function schedaLorenz(div) {
    var griglia = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div');
    griglia.appendChild(pan); griglia.appendChild(destra); div.appendChild(griglia);
    var lab = L3();
    if (!lab) { pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', testo: t('Serve il Laboratorio 3D.', 'The 3D Laboratory is required.') })); return; }

    var p = { sigma: 10, rho: 28, beta: 8 / 3 };
    var st = { pausa: false, morto: false };

    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'L’<b>attrattore di Lorenz</b>: tre equazioni deterministiche disegnano una «farfalla» che non si chiude e non si ripete mai. Due traiettorie (blu e arancio) partono a <b>10⁻³</b> di distanza: restano insieme un po’, poi <b>divergono</b> — è l’effetto farfalla, la dipendenza sensibile dalle condizioni iniziali.',
      'The <b>Lorenz attractor</b>: three deterministic equations draw a «butterfly» that never closes and never repeats. Two trajectories (blue and orange) start <b>10⁻³</b> apart: they stay together a while, then <b>diverge</b> — the butterfly effect, sensitive dependence on initial conditions.') }));

    function slider(etic, key, min, max, step) {
      var val = F.el('b', { testo: (p[key]).toFixed(2) });
      var inp = F.el('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(p[key]), 'aria-label': F.tt(etic) });
      inp.addEventListener('input', function () { p[key] = +inp.value; val.textContent = (+inp.value).toFixed(2); });
      pan.appendChild(F.el('label', { style: 'display:block;margin:6px 0;color:#cfe3f7;font-size:.84rem' }, [F.el('span', {}, [F.el('span', { testo: F.tt(etic) }), F.el('span', { testo: ' ' }), val]), inp]));
    }
    slider(['Numero di Rayleigh ρ', 'Rayleigh number ρ'], 'rho', 1, 60, 0.5);

    var com = F.el('div', { 'class': 'bsiFX-anim', role: 'group' });
    var bP = F.el('button', { type: 'button', testo: '❚❚', 'aria-label': t('Pausa', 'Pause') });
    bP.addEventListener('click', function () { st.pausa = !st.pausa; bP.textContent = st.pausa ? '▶' : '❚❚'; st.S && st.S.avvia(); });
    com.appendChild(bP);
    var bR = F.el('button', { type: 'button', testo: '↺', 'aria-label': t('Reimposta', 'Reset') });
    bR.addEventListener('click', function () { st.reset = true; st.S && st.S.avvia(); });
    com.appendChild(bR);
    pan.appendChild(com);
    var info = F.el('div', { 'class': 'bsiFX-nota', style: 'min-height:36px' }); pan.appendChild(info);

    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); destra.appendChild(attesa);
    lab.stile();
    lab.caricaThree().then(function () {
      if (st.morto) return; attesa.remove();
      var T = globale.THREE, S = new lab.Scena(destra, 0.62); st.S = S; div._statoCaos = st;
      S.ren.setClearColor(0x05070f, 1);
      var radice = new T.Group(); S.aggiungi(radice); radice.scale.setScalar(0.09); radice.position.y = -2.4;
      var N = 3000;
      function traccia(col) {
        var g = new T.BufferGeometry(), pos = new Float32Array(N * 3);
        g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
        var ln = new T.Line(g, new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 })); radice.add(ln);
        return { g: g, pos: pos, n: 0, ln: ln };
      }
      var A = traccia(0x5fb4ff), B = traccia(0xff9a5a);
      var sA = { x: 0.1, y: 0, z: 0 }, sB = { x: 0.101, y: 0, z: 0 };
      S.inquadra && S.inquadra(5.5, 0.6, 0.3);
      function spingi(tr, s) { if (tr.n < N) { tr.pos[tr.n * 3] = s.x; tr.pos[tr.n * 3 + 1] = s.z; tr.pos[tr.n * 3 + 2] = s.y; tr.n++; } else { tr.pos.copyWithin(0, 3); tr.pos[(N - 1) * 3] = s.x; tr.pos[(N - 1) * 3 + 1] = s.z; tr.pos[(N - 1) * 3 + 2] = s.y; } tr.g.setDrawRange(0, tr.n); tr.g.attributes.position.needsUpdate = true; }
      S.ogniFotogramma(function (dt) {
        if (st.morto) return false;
        if (st.reset) { st.reset = false; sA = { x: 0.1, y: 0, z: 0 }; sB = { x: 0.101, y: 0, z: 0 }; A.n = 0; B.n = 0; A.g.setDrawRange(0, 0); B.g.setDrawRange(0, 0); }
        if (!st.pausa) {
          var h = 0.006, passi = 4;
          for (var i = 0; i < passi; i++) { sA = passoLorenz(sA, h, p); sB = passoLorenz(sB, h, p); spingi(A, sA); spingi(B, sB); }
          radice.rotation.y += dt * 0.08;
          var sep = Math.sqrt((sA.x - sB.x) * (sA.x - sB.x) + (sA.y - sB.y) * (sA.y - sB.y) + (sA.z - sB.z) * (sA.z - sB.z));
          info.innerHTML = t('Distanza fra le due traiettorie: ', 'Distance between the two trajectories: ') + '<b>' + sep.toFixed(2) + '</b> ' + (sep > 1 ? t('— già separate (effetto farfalla)', '— already separated (butterfly effect)') : t('— ancora vicine', '— still close'));
        }
        return true;
      });
      S.avvia();
    }).catch(function (e) { attesa.textContent = '⚠ ' + e.message; });

    div._fermaCaos = function () { st.morto = true; if (st.S && st.S.pulisci) st.S.pulisci(); };
  }

  function schedaBiforcazione(div) {
    var pan = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pan);
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'La <b>mappa logistica</b> xₙ₊₁ = r x(1−x): al crescere di r l’orbita passa da un punto fisso ai <b>raddoppi di periodo</b> (2, 4, 8…) e poi al <b>caos</b>. Il diagramma di biforcazione mostra i valori visitati per ogni r; le finestre quasi vuote (scure) sono isole di ordine dentro il caos.',
      'The <b>logistic map</b> xₙ₊₁ = r x(1−x): as r grows the orbit goes from a fixed point to <b>period doublings</b> (2, 4, 8…) and then to <b>chaos</b>. The bifurcation diagram shows the visited values for each r; the nearly empty (dark) windows are islands of order inside chaos.') }));
    var c = F.tela(div, 0.62);
    var info = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(info);
    function disegna() {
      var ctx = c.getContext('2d'), W = c.width, H = c.height; ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(120,180,255,0.5)';
      var r0 = 2.6, r1 = 4.0;
      for (var px = 0; px < W; px++) {
        var r = r0 + (r1 - r0) * px / W, x = 0.37, i;
        for (i = 0; i < 300; i++) x = logistica(r, x);
        for (i = 0; i < 160; i++) { x = logistica(r, x); var py = H - x * H; ctx.fillRect(px, py, 1, 1); }
      }
      ctx.fillStyle = '#6b86a8'; ctx.font = Math.round(11 * (W / 520)) + 'px system-ui';
      ctx.fillText('r = 2,6', 4, H - 4); ctx.fillText('r = 4', W - 40 * (W / 520), H - 4);
      ctx.fillText('x', 4, 14 * (H / 322));
    }
    var L1 = lyapunovLogistica(2.8, 2000), L2 = lyapunovLogistica(3.5, 2000), L3v = lyapunovLogistica(4.0, 2000);
    info.innerHTML = t('Esponente di Lyapunov (λ): ', 'Lyapunov exponent (λ): ') +
      'r=2,8 <b>' + L1.toFixed(2) + '</b> (' + t('stabile', 'stable') + ') · r=3,5 <b>' + L2.toFixed(2) + '</b> · r=4,0 <b>' + L3v.toFixed(2) + '</b> (' + t('caos, = ln 2', 'chaos, = ln 2') + ')';
    disegna(); F.alRidimensiona && F.alRidimensiona(disegna);
  }

  F.sezione('sfiscaos', {
    titolo: ['🦋 Teoria del caos e sistemi dinamici', '🦋 Chaos theory and dynamical systems'],
    sotto: [
      'Sistemi deterministici eppure imprevedibili: l’attrattore di Lorenz in 3D con l’effetto farfalla, la mappa logistica con i raddoppi di periodo e la cascata di Feigenbaum, e l’esponente di Lyapunov che misura il caos (a r = 4 vale ln 2).',
      'Deterministic yet unpredictable systems: the 3D Lorenz attractor with the butterfly effect, the logistic map with period doublings and the Feigenbaum cascade, and the Lyapunov exponent that measures chaos (at r = 4 it equals ln 2).'
    ],
    schede: [
      { nome: ['Attrattore di Lorenz 3D', '3D Lorenz attractor'], costruisci: schedaLorenz },
      { nome: ['Biforcazioni e Lyapunov', 'Bifurcations and Lyapunov'], costruisci: schedaBiforcazione }
    ]
  });

})(window);
