/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fis-gravita.js — 🪐 gravitazione
   BioSpecInfo · © Samuele Pio Provenzano

   · IL POZZO DELLA GRAVITÀ (v371): il potenziale disegnato come un telo in 3D
     (bsi-cinema-pozzo.js) con un pianeta lanciato da noi, una stella doppia, tre
     pianeti (Verlet a velocità, simplettico) e due masse nel sistema rotante con
     L1…L5 e gli asteroidi troiani (Runge-Kutta 4, costante di Jacobi);
   · restano qui, per i banchi, i conti della figura a otto, del problema 3-4-5 e
     della fionda: le scene stanno in bsi-corpi-orbite.js.
   Unita' con G = 1.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, fmt = F.fmt;
  function griglia(div) { var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div'); G.appendChild(pan); G.appendChild(dx); div.appendChild(G); return { pan: pan, dx: dx }; }
  function nota(pan) { var n = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(n); return n; }

  /* ═══ calcoli ═══════════════════════════════════════════════════════════ */
  function accelerazioni(C, eps) { var n = C.length, a = []; for (var i = 0; i < n; i++) a.push([0, 0]); for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) { var dx = C[j].x - C[i].x, dy = C[j].y - C[i].y, r2 = dx * dx + dy * dy + eps * eps, r3 = r2 * Math.sqrt(r2); a[i][0] += C[j].m * dx / r3; a[i][1] += C[j].m * dy / r3; a[j][0] -= C[i].m * dx / r3; a[j][1] -= C[i].m * dy / r3; } return a; }
  function passoVerlet(C, dt, eps) {
    var a = accelerazioni(C, eps);
    C.forEach(function (c, i) { c.vx += 0.5 * dt * a[i][0]; c.vy += 0.5 * dt * a[i][1]; c.x += dt * c.vx; c.y += dt * c.vy; });
    var a2 = accelerazioni(C, eps); C.forEach(function (c, i) { c.vx += 0.5 * dt * a2[i][0]; c.vy += 0.5 * dt * a2[i][1]; });
  }
  function energia(C, eps) { var K = 0, U = 0; C.forEach(function (c) { K += 0.5 * c.m * (c.vx * c.vx + c.vy * c.vy); }); for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) U -= C[i].m * C[j].m / Math.sqrt(Math.pow(C[j].x - C[i].x, 2) + Math.pow(C[j].y - C[i].y, 2) + eps * eps); return K + U; }
  function momentoAngolare(C) { return C.reduce(function (s, c) { return s + c.m * (c.x * c.vy - c.y * c.vx); }, 0); }
  var SISTEMI = {
    otto: { nome: ['figura a otto (Chenciner-Montgomery)', 'figure-eight (Chenciner-Montgomery)'], eps: 0, dt: 0.002, crea: function () { var x = 0.97000436, y = -0.24308753, vx = -0.93240737, vy = -0.86473146; return [{ m: 1, x: x, y: y, vx: -vx / 2, vy: -vy / 2 }, { m: 1, x: -x, y: -y, vx: -vx / 2, vy: -vy / 2 }, { m: 1, x: 0, y: 0, vx: vx, vy: vy }]; }, scala: 1.4 },
    doppia: { nome: ['stella doppia (orbite ellittiche)', 'binary star (elliptic orbits)'], eps: 0, dt: 0.002, crea: function () { return [{ m: 1, x: -0.5, y: 0, vx: 0, vy: -0.45 }, { m: 0.6, x: 0.5, y: 0, vx: 0, vy: 0.75 }]; }, scala: 1.5 },
    pitagora: { nome: ['problema pitagorico 3-4-5 (caos)', 'Pythagorean 3-4-5 problem (chaos)'], eps: 0.002, dt: 0.0005, crea: function () { return [{ m: 3, x: 1, y: 3, vx: 0, vy: 0 }, { m: 4, x: -2, y: -1, vx: 0, vy: 0 }, { m: 5, x: 1, y: -1, vx: 0, vy: 0 }]; }, scala: 6 },
    pianeti: { nome: ['stella con tre pianeti', 'star with three planets'], eps: 0, dt: 0.002, crea: function () { var C = [{ m: 1, x: 0, y: 0, vx: 0, vy: 0 }]; [[0.4, 0.001], [0.7, 0.003], [1.1, 0.002]].forEach(function (p, i) { var v = Math.sqrt(1 / p[0]), a = i * 2.1; C.push({ m: p[1], x: p[0] * Math.cos(a), y: p[0] * Math.sin(a), vx: -v * Math.sin(a), vy: v * Math.cos(a) }); }); var px = 0, py = 0; C.forEach(function (c) { px += c.m * c.vx; py += c.m * c.vy; }); C[0].vx = -px; C[0].vy = -py; return C; }, scala: 1.3 }
  };
  /* punti di Lagrange per due masse 1 − μ (in −μ) e μ (in 1 − μ), separazione 1, sistema rotante con ω = 1 */
  function potEff(x, y, mu) { var r1 = Math.hypot(x + mu, y), r2 = Math.hypot(x - 1 + mu, y); return -(1 - mu) / r1 - mu / r2 - 0.5 * (x * x + y * y); }
  function lagrange(mu) {
    function dx(x) { var r1 = Math.abs(x + mu), r2 = Math.abs(x - 1 + mu); return x - (1 - mu) * (x + mu) / Math.pow(r1, 3) - mu * (x - 1 + mu) / Math.pow(r2, 3); }
    function radice(a, b) { var fa = dx(a); for (var i = 0; i < 200; i++) { var m = (a + b) / 2, fm = dx(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; }
    return { L1: [radice(-mu + 1e-9, 1 - mu - 1e-9), 0], L2: [radice(1 - mu + 1e-9, 3), 0], L3: [radice(-3, -mu - 1e-9), 0], L4: [0.5 - mu, Math.sqrt(3) / 2], L5: [0.5 - mu, -Math.sqrt(3) / 2], stabiliL45: mu < 0.0385 };
  }
  /* fionda: pianeta di massa M in moto uniforme U lungo x, sonda che arriva da sotto; solo la gravita' del pianeta */
  function fionda(M, U, b, vin) {
    /* la sonda parte lontana (8 unita') lungo la sua direzione, spostata di b di lato: passera' a distanza ~b dal pianeta */
    var vv = Math.hypot(vin[0] - U, vin[1]), ux = (vin[0] - U) / vv, uy = vin[1] / vv;
    var p = { x: -8 * ux - b * uy, y: -8 * uy + b * ux, vx: vin[0], vy: vin[1] }, dt = 0.0005, cam = [], tt = 0;
    for (var i = 0; i < 400000; i++) {
      var Px = U * tt, dxp = Px - p.x, dyp = -p.y, r3 = Math.pow(dxp * dxp + dyp * dyp, 1.5);
      p.vx += M * dxp / r3 * dt; p.vy += M * dyp / r3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; tt += dt;
      if (i % 160 === 0) cam.push([p.x, p.y, Px, Math.hypot(p.vx, p.vy)]);
      if (Math.hypot(p.x - Px, p.y) > 30 && tt > 1) break;
    }
    /* velocita' relative «all'infinito»: v∞² = v² − 2M/r, all'inizio e alla fine (conservate nel sistema del pianeta) */
    var rF = Math.hypot(p.x - U * tt, p.y), vrF = Math.hypot(p.vx - U, p.vy), vinfOut = Math.sqrt(Math.max(0, vrF * vrF - 2 * M / rF)), r0 = 8 * Math.hypot(1, b / 8), vinfIn = Math.sqrt(Math.max(0, (vin[0] - U) * (vin[0] - U) + vin[1] * vin[1] - 2 * M / r0));
    /* direzione asintotica d'uscita = direzione della velocita' relativa finale (a grande distanza quasi rettilinea) */
    var ox = (p.vx - U) / vrF, oy = p.vy / vrF, vSoleOut = Math.hypot(U + vinfOut * ox, vinfOut * oy), vSoleIn = Math.hypot(U + vinfIn * (vin[0] - U) / Math.hypot(vin[0] - U, vin[1]), vinfIn * vin[1] / Math.hypot(vin[0] - U, vin[1]));
    return { cam: cam, vfin: vSoleOut, vin: vSoleIn, vinfIn: vinfIn, vinfOut: vinfOut, vxfin: p.vx, vyfin: p.vy };
  }
  /* v238 — il problema ristretto dei tre corpi nel sistema rotante (ω = 1, separazione 1, G(m₁+m₂) = 1).
     U = potEff; la particella di prova sente −∇U e la forza di Coriolis:
     ẍ = −∂U/∂x + 2ẏ,  ÿ = −∂U/∂y − 2ẋ.  Si conserva la costante di Jacobi C = −2U − v². */
  function gradEff(x, y, mu) {
    var a = x + mu, b = x - 1 + mu, r1 = Math.sqrt(a * a + y * y), r2 = Math.sqrt(b * b + y * y), q1 = (1 - mu) / (r1 * r1 * r1), q2 = mu / (r2 * r2 * r2);
    return [q1 * a + q2 * b - x, q1 * y + q2 * y - y];
  }
  function passoR3C(s, mu, dt) {
    function f(u) { var g = gradEff(u[0], u[1], mu); return [u[2], u[3], -g[0] + 2 * u[3], -g[1] - 2 * u[2]]; }
    var k1 = f(s), k2 = f(s.map(function (x, j) { return x + dt / 2 * k1[j]; })), k3 = f(s.map(function (x, j) { return x + dt / 2 * k2[j]; })), k4 = f(s.map(function (x, j) { return x + dt * k3[j]; }));
    return s.map(function (x, j) { return x + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); });
  }
  function jacobi(s, mu) { return -2 * potEff(s[0], s[1], mu) - (s[2] * s[2] + s[3] * s[3]); }
  /* l'orbita di Keplero (GM = 1) di chi parte a distanza r₀ con velocita' v₀ perpendicolare al raggio:
     energia E, momento angolare L, semiasse a, eccentricita' e, semilato retto p = L²;
     con e «col segno» r(θ) = p/(1 + e cos θ) passa per la partenza in θ = 0 */
  function kepler(r0, v0) {
    var E = v0 * v0 / 2 - 1 / r0, L = r0 * v0, p = L * L, es = p / r0 - 1;
    return { E: E, L: L, p: p, e: Math.abs(es), eSegno: es, a: E < 0 ? -1 / (2 * E) : Infinity, T: E < 0 ? 2 * Math.PI * Math.pow(-1 / (2 * E), 1.5) : Infinity, vc: 1 / Math.sqrt(r0), vfuga: Math.sqrt(2 / r0) };
  }
  F.calcolo.gravita = { accelerazioni: accelerazioni, passoVerlet: passoVerlet, energia: energia, momentoAngolare: momentoAngolare, SISTEMI: SISTEMI, potEff: potEff, lagrange: lagrange, fionda: fionda, gradEff: gradEff, passoR3C: passoR3C, jacobi: jacobi, kepler: kepler };

  var COPPIE = { tl: [['Terra-Luna', 'Earth-Moon'], 0.012150], st: [['Sole-Terra', 'Sun-Earth'], 3.003e-6], sg: [['Sole-Giove', 'Sun-Jupiter'], 9.537e-4], ug: [['masse confrontabili, 7:3 (instabili L4/L5)', 'comparable masses, 7:3 (unstable L4/L5)'], 0.3] };
  /* ═══ la scheda 3D (v238) ═══════════════════════════════════════════════
     Il pannello compare subito; la scena quando three.js e' pronto, costruita in un
     compito separato, cosi' il clic sulla scheda resta leggero. Nella barra della vista
     un tasto ferma e riavvia il moto; con «riduci movimento» la scena parte ferma. */
  function scheda3D(costruisci) {
    return function (div) {
      var g3 = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div', { 'class': 'bsiCI-dx', style: 'min-width:0' });
      g3.appendChild(pan); g3.appendChild(destra); div.appendChild(g3);
      var L3 = globale.BSILab3D, attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') });
      destra.appendChild(attesa);
      var ctx = costruisci(pan, destra);
      if (!L3) { attesa.textContent = t('Il motore 3D non è disponibile in questa pagina.', 'The 3D engine is not available on this page.'); return; }
      L3.stile(); if (globale.BSICinema) globale.BSICinema.stileDx();
      L3.caricaThree().then(function () {
        attesa.remove();
        var S = new L3.Scena(destra, 0.85);
        var adatta = S.adatta; S.adatta = function () { if (this.box.offsetParent === null) return; adatta.call(this); };
        destra.insertBefore(S.box, destra.firstChild);
        S.box.setAttribute('role', 'group'); S.box.setAttribute('aria-label', F.tt(ctx.etichetta)); S.ren.domElement.setAttribute('aria-label', F.tt(ctx.etichetta));
        tastoPausa(S);
        div._scena = S;
        setTimeout(function () { ctx.tre(S, globale.THREE, L3); }, 0);
      }).catch(function (e) { attesa.textContent = t('Motore 3D non disponibile: ', '3D engine unavailable: ') + e.message; });
    };
  }
  function tastoPausa(S) {
    var MENO = false; try { MENO = !!(globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    S.fermo = MENO;
    var barra = S.box.querySelector('.bsi3d-barra'); if (!barra) return;
    var b = F.el('button', { type: 'button' });
    function aggiorna() { b.textContent = S.fermo ? '▶' : '❚❚'; var n = S.fermo ? t('Avvia il moto', 'Play the motion') : t('Ferma il moto', 'Pause the motion'); b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', String(S.fermo)); }
    b.addEventListener('click', function (e) { e.stopPropagation(); S.fermo = !S.fermo; aggiorna(); if (!S.fermo) S.avvia(); });
    aggiorna(); S._pausa = aggiorna; barra.insertBefore(b, barra.firstChild);
  }
  /* ═══ il pozzo della gravità (v371) ════════════════════════════════════
     La quota del telo è il potenziale (bsi-cinema-pozzo.js). Quattro casi: una stella con un pianeta
     lanciato da noi, una stella doppia, una stella con tre pianeti, due masse viste nel sistema che gira
     con loro (punti di Lagrange). Verlet per gli N corpi, Runge-Kutta 4 nel sistema rotante. */
  var UA = 1.495978707e11, VT = 29.7847, SEP = { tl: 384400, st: 149.6e6, sg: 778.5e6 }, RS = 0.34, TROIANI = [[0.008, 0], [-0.006, 0.01], [0.012, -0.012], [-0.012, -0.006], [0.004, 0.018], [0.018, 0.006]];
  function schedaPozzo(pan) {
    var st = { modo: 'stella', r0: 1.5, f: 0.8, c: 'sg', sp: 0.01 }, cb = {}, K, Lg;
    F.scelta(pan, ['Che cosa', 'What'], [['stella', t('una stella: lancia un pianeta', 'one star: launch a planet')], ['doppia', t('due stelle che girano', 'two orbiting stars')], ['pianeti', t('una stella con tre pianeti', 'a star with three planets')], ['lagrange', t('due masse, girando con loro: punti di Lagrange', 'two masses, turning with them: Lagrange points')]], st.modo, function (v) { st.modo = v; mostra(); nuovo(); });
    var gS = F.el('div'), gL = F.el('div'); pan.appendChild(gS); pan.appendChild(gL);
    function mostra() { gS.style.display = st.modo === 'stella' ? '' : 'none'; gL.style.display = st.modo === 'lagrange' ? '' : 'none'; } mostra();
    F.cursore(gS, ['distanza di partenza r₀', 'starting distance r₀'], 0.8, 2.5, 0.05, st.r0, function (v) { st.r0 = v; nuovo(); }, function (v) { return fmt(v) + t(' UA', ' au'); });
    F.cursore(gS, ['velocità di lancio v₀ / v_circolare', 'launch speed v₀ / v_circular'], 0.5, 1.6, 0.01, st.f, function (v) { st.f = v; nuovo(); }, function (v) { return v.toFixed(2); });
    F.scelta(gL, ['Coppia', 'Pair'], Object.keys(COPPIE).map(function (k) { return [k, F.tt(COPPIE[k][0])]; }), st.c, function (v) { st.c = v; nuovo(); });
    F.cursore(gL, ['spostamento della particella da L4', 'test particle offset from L4'], 0, 0.2, 0.005, st.sp, function (v) { st.sp = v; nuovo(); }, function (v) { return v.toFixed(3); });
    F.bottone(pan, ['🗺️ Guarda dall’alto', '🗺️ View from above'], function () { if (cb.alto) cb.alto(); });
    function km(x) { return x >= 1e6 ? (x / 1e6).toFixed(x >= 1e7 ? 1 : 2) + t(' milioni di km', ' million km') : String(Math.round(x / 100) * 100).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') + ' km'; }
    function virgole(h) { return h.replace(/(\d)\.(\d)/g, t('$1,$2', '$1.$2')); }
    var info = nota(pan), vivo = nota(pan), spiega = nota(pan), onesta = nota(pan);
    onesta.innerHTML = '<i>' + t('Calcolati: la forma del telo, le orbite, le curve di uguale potenziale, i punti di Lagrange. Il telo è un grafico: la sua quota è il potenziale, non una buca nello spazio, e una biglia su un telo di gomma vero non farebbe queste orbite. Le stelle e i pianeti sono molto più grandi del vero, quindi anche i pozzi sono meno profondi: con il Sole a grandezza vera il fondo starebbe circa 73 volte più giù. Colori e superfici sono disegnati.', 'Computed: the shape of the sheet, the orbits, the equal-potential curves, the Lagrange points. The sheet is a graph: its height is the potential, not a dent in space, and a marble on a real rubber sheet would not follow these orbits. Stars and planets are much larger than in reality, so the wells are shallower too: with the Sun at its true size the bottom would be about 73 times deeper. Colours and surfaces are drawn.') + '</i>';
    function testoSpiega() {
      spiega.innerHTML = st.modo === 'stella' ? t('Più si scende nel telo, più energia serve per uscirne. Il pianeta parte di lato; la linea rosa è l’ellisse prevista da Keplero, quella chiara è la strada percorsa. Energia e momento angolare non cambiano: per questo accelera scendendo e rallenta risalendo. Da √2 volte la velocità circolare in su non torna più.',
        'The further down the sheet, the more energy it takes to get out. The planet starts sideways; the pink line is the ellipse predicted by Kepler, the bright one is the path travelled. Energy and angular momentum do not change: that is why it speeds up going down and slows down climbing out. From √2 times the circular speed upwards it never comes back.') :
        st.modo === 'doppia' ? t('Ogni stella scava il suo pozzo e si muove in quello dell’altra: il telo cambia forma a ogni istante. Girano attorno al punto che le bilancia, il baricentro; la più leggera fa il giro più largo.', 'Each star digs its own well and moves in the other’s: the sheet changes shape at every moment. They turn around the point that balances them, the barycentre; the lighter one makes the wider loop.') :
        st.modo === 'pianeti' ? t('Anche i pianeti scavano il loro pozzo, ma da uno a tre millesimi di quello della stella: sul telo non si vede. Eppure basta a spostare un poco la stella. Dal suo dondolio si scoprono i pianeti lontani.', 'Planets dig their own wells too, but only one to three thousandths of the star’s: on the sheet you cannot see them. Yet they are enough to shift the star a little. Its wobble is how distant planets are found.') :
        t('Qui giriamo insieme alle due masse, quindi il telo somma gravità e spinta centrifuga: per questo ai bordi scende. Le curve arancioni passano per L1, L2 e L3, che sono selle. L4 e L5 sono cime, eppure con μ < 0,0385 ci si resta: la forza di Coriolis piega la caduta in un giro attorno alla cima. Così fanno gli asteroidi troiani di Giove. Con uno spostamento più grande il giro si allunga a ferro di cavallo.',
        'Here we turn together with the two masses, so the sheet adds gravity and the centrifugal push: that is why it drops at the edges. The orange curves pass through L1, L2 and L3, which are saddles. L4 and L5 are hilltops, yet with μ < 0.0385 one stays there: the Coriolis force bends the fall into a loop around the top. Jupiter’s Trojan asteroids do this. With a larger offset the loop stretches into a horseshoe.');
    }
    function nuovo() {
      testoSpiega(); vivo.innerHTML = '';
      if (st.modo === 'stella') {
        K = kepler(st.r0, st.f / Math.sqrt(st.r0)); var chiusa = K.E < 0;
        info.innerHTML = t('Attorno a una stella come il Sole:', 'Around a star like the Sun:') + '<br>' + t('partenza a ', 'start at ') + '<b class="bsiFX-num">' + fmt(st.f * K.vc * VT) + ' km/s</b> · ' + t('circolare ', 'circular ') + fmt(K.vc * VT) + ' · ' + t('fuga ', 'escape ') + fmt(K.vfuga * VT) + '<br>' +
          (chiusa ? t('Ellisse: ', 'Ellipse: ') + 'a = <b>' + fmt(K.a) + t(' UA', ' au') + '</b>, e = <b>' + fmt(K.e) + '</b>, ' + t('un giro in ', 'one turn in ') + '<b>' + fmt(K.T / (2 * Math.PI)) + t(' anni', ' years') + '</b>' + (Math.abs(st.f - 1) < 0.005 ? t(' (circolare)', ' (circular)') : st.f < 1 ? t(' — parte dall’afelio', ' — starts at aphelion') : t(' — parte dal perielio', ' — starts at perihelion')) : t('Energia ≥ 0: l’orbita è ', 'Energy ≥ 0: the orbit is ') + (K.e > 1.0001 ? t('un’iperbole', 'a hyperbola') : t('una parabola', 'a parabola')) + ' (e = ' + fmt(K.e) + t('), il pianeta se ne va.', '), the planet leaves.'));
      } else if (st.modo === 'lagrange') {
        var mu = COPPIE[st.c][1], sep = SEP[st.c]; Lg = lagrange(mu);
        info.innerHTML = 'μ = m₂/(m₁ + m₂) = ' + mu + '<br>L1 = ' + fmt(Lg.L1[0]) + ' · L2 = ' + fmt(Lg.L2[0]) + ' · L3 = ' + fmt(Lg.L3[0]) + t(' (separazione = 1, dal baricentro)', ' (separation = 1, from the barycentre)') + (sep ? '<br>' + t('Dal corpo minore: L1 a ', 'From the smaller body: L1 at ') + '<b>' + km((1 - mu - Lg.L1[0]) * sep) + '</b>, L2 ' + t('a ', 'at ') + '<b>' + km((Lg.L2[0] - 1 + mu) * sep) + '</b>' + (st.c === 'st' ? t(' (qui stanno i telescopi JWST ed Euclid)', ' (where the JWST and Euclid telescopes sit)') : '') : '') + '<br>' + (Lg.stabiliL45 ? t('μ < 0,0385: L4 e L5 sono stabili (verdi).', 'μ < 0.0385: L4 and L5 are stable (green).') : t('μ > 0,0385: anche L4 e L5 sono instabili, la particella scappa.', 'μ > 0.0385: L4 and L5 are unstable too, the particle escapes.'));
      } else info.innerHTML = st.modo === 'doppia' ? t('Masse 1 e 0,6 (G = 1). Il pozzo più profondo è quello della stella più pesante.', 'Masses 1 and 0.6 (G = 1). The deeper well belongs to the heavier star.') : t('Masse dei pianeti: 1, 3 e 2 millesimi della stella. Distanze 0,4 · 0,7 · 1,1.', 'Planet masses: 1, 3 and 2 thousandths of the star. Distances 0.4 · 0.7 · 1.1.');
      info.innerHTML = virgole(info.innerHTML); if (cb.nuovo) cb.nuovo();
    }
    nuovo();
    return {
      etichetta: ['Telo del potenziale gravitazionale in 3D: orbite, stelle doppie, pianeti e punti di Lagrange', '3D sheet of the gravitational potential: orbits, binary stars, planets and Lagrange points'],
      tre: function (S, T, L3) {
        var P = globale.BSICinema.pozzo(S, T, passo), C, eps, s3, mu, tt, tV = 0, E0, L0, J0, scie, sciami, conica, M, visto = null, eti = [], COL = ['255,216,120', '120,225,255', '255,150,130', '190,160,255'];
        if (P.Q.lento && !globale.BSI_CORPI_VIVI) { S.fermo = true; if (S._pausa) S._pausa(); }
        function masse() { return st.modo === 'lagrange' ? [{ x: -mu, y: 0, k: 1 - mu, R: 0.30 }, { x: 1 - mu, y: 0, k: mu, R: rLuna() }] : C.slice(0, st.modo === 'doppia' ? 2 : 1).map(function (c, i) { return { x: c.x, y: c.y, k: c.m, R: st.modo === 'stella' ? RS : st.modo === 'doppia' ? [0.19, 0.155][i] : 0.15 }; }); }
        function rLuna() { return st.c === 'ug' ? 0.2 : 0.055 + 0.08 * Math.cbrt(mu / 0.3); }
        function campo(fisso) { var la = st.modo === 'lagrange'; P.campo({ masse: M = masse(), giro: la ? 1 : 0, sc: la ? 0.85 : st.modo === 'stella' ? 0.66 : st.modo === 'doppia' ? 0.30 : 0.24, lato: la ? 1.6 : st.modo === 'stella' ? 3.2 : st.modo === 'doppia' ? 1.25 : 1.5, alto: la ? 0.9 : 1.1, passo: la ? 0.075 : 0.13, livelli: la ? ['L1', 'L2', 'L3'].map(function (k) { return potEff(Lg[k][0], 0, mu); }) : [], fisso: fisso ? 1 : null }); }
        cb.nuovo = function () {
          tt = 0; conica = []; eti.forEach(function (e) { S.radice.remove(e); if (e.material) { if (e.material.map) e.material.map.dispose(); e.material.dispose(); } }); eti = []; P.spegni();
          if (st.modo === 'lagrange') {
            mu = COPPIE[st.c][1]; var L4 = Lg.L4, L5 = Lg.L5; s3 = [L4[0] + st.sp * 0.7, L4[1] - st.sp * 0.7, 0, 0]; J0 = jacobi(s3, mu); sciami = Lg.stabiliL45 ? TROIANI.map(function (d, i) { var b = i % 2 ? L4 : L5; return [b[0] + d[0], b[1] + d[1], 0, 0]; }) : []; scie = [[]]; campo();
            ['L1', 'L2', 'L3', 'L4', 'L5'].forEach(function (nm, i) { var p = Lg[nm], stab = i > 2 && Lg.stabiliL45, u = P.corpo(11 + i, p[0], p[1], 0.035, 5, stab ? 0.15 : 1.5, stab ? 1.4 : 0.35, stab ? 0.95 : 0.2); if (!u) return; var e = L3.testo3d(T, nm, stab ? '#5eead4' : '#ffb199', 0.26); e.position.set(u.x, u.y, u.z + 0.24); S.radice.add(e); eti.push(e); });
          } else {
            if (st.modo === 'stella') { C = [{ m: 1, x: 0, y: 0, vx: 0, vy: 0 }, { m: 1e-12, x: st.r0, y: 0, vx: 0, vy: st.f / Math.sqrt(st.r0) }]; eps = 0; for (var k = 0; k <= 720; k++) { var th = 2 * Math.PI * k / 720, den = 1 + K.eSegno * Math.cos(th), r = den > 1e-3 ? K.p / den : 99; if (r < 6) conica.push([r * Math.cos(th), r * Math.sin(th)]); } if (K.E >= 0) conica = conica.filter(function (p) { return p[1] >= 0; }); }
            else { C = SISTEMI[st.modo].crea(); eps = SISTEMI[st.modo].eps; }
            scie = C.map(function () { return []; }); E0 = energia(C, eps); L0 = momentoAngolare(C); campo();
          }
          posa(); if (visto !== st.modo) { visto = st.modo; var q = { stella: [9.6, -1.15, 0.78], doppia: [9.3, -1.1, 0.80], pianeti: [9.3, -1.2, 0.76], lagrange: [9.2, -1.75, 0.66] }[st.modo]; S.inquadra(q[0] * (S.cam.aspect < 1.05 ? 1.15 : 1), q[1], q[2]); S.vista.bersaglio.set(0, 0, st.modo === 'stella' ? -0.35 : -0.1); } P.Q.cambia();
        };
        cb.alto = function () { S.inquadra(8.6 * (S.cam.aspect < 1.05 ? 1.15 : 1), -Math.PI / 2, 0.06); P.Q.cambia(); };
        function segna(i, x, y) { var a = scie[i], u = a[a.length - 1]; if (!u || Math.hypot(u[0] - x, u[1] - y) > 0.008 * P.uni) a.push([x, y]); if (a.length > 900) a.shift(); }
        function posa() {
          P.pulisci(); if (conica.length) { P.linea(conica, 'rgba(255,120,150,.16)', 16); P.linea(conica, 'rgba(255,140,165,.75)', 3.5); }
          if (st.modo === 'lagrange') {
            segna(0, s3[0], s3[1]); P.corpo(0, -mu, 0, 0.30 / P.uni * 0.8, st.c === 'tl' ? 2 : 0, 1.5, 0.95, 0.5); P.corpo(1, 1 - mu, 0, rLuna() / P.uni, st.c === 'sg' ? 1 : st.c === 'st' ? 2 : st.c === 'tl' ? 3 : 0, st.c === 'ug' ? 1.5 : 2, 0.6, 0.25); P.corpo(2, s3[0], s3[1], 0.06, 4); sciami.forEach(function (a, i) { P.corpo(3 + i, a[0], a[1], 0.028, 3, i); });
          } else {
            campo(true); C.forEach(function (c, i) { segna(i, c.x, c.y); if (i < M.length) P.corpo(i, c.x, c.y, M[i].R / P.uni, 0, i ? 1.5 : 1.55, i ? 0.55 : 1.05, i ? 0.22 : 0.62); else P.corpo(i, c.x, c.y, st.modo === 'stella' ? 0.11 : [0, 0.075, 0.12, 0.10][i], st.modo === 'stella' ? 2 : [0, 3, 1, 2][i], 2); });
          }
          scie.forEach(function (a, i) { var n = a.length, co = COL[st.modo === 'stella' && i ? 1 : i]; if (n < 2 || st.modo === 'stella' && !i) return; for (var j = 0; j < 5; j++) { var da = Math.floor(n * j / 5); P.linea(a, 'rgba(' + co + ',' + (0.07 + 0.045 * j) + ')', 14, da); P.linea(a, 'rgba(' + co + ',' + (0.10 + 0.09 * j) + ')', 3.5, da); } });
        }
        S._pozzo = P; cb.nuovo();
        function passo(dt) {
          if (S.fermo || !C && !s3) return false; var testo, i, h, n;
          if (st.modo === 'lagrange') {
            h = 0.004; n = Math.max(1, Math.round(dt * 3 / h)); for (i = 0; i < n; i++) { s3 = passoR3C(s3, mu, h); } sciami = sciami.map(function (a) { for (var j = 0; j < n; j++) a = passoR3C(a, mu, h); return a; }); tt += n * h;
            var J = jacobi(s3, mu), dL4 = Math.hypot(s3[0] - Lg.L4[0], s3[1] - Lg.L4[1]); if (Math.hypot(s3[0], s3[1]) > 2.5 || tt > 400) { cb.nuovo(); return true; }
            testo = t('Costante di Jacobi ', 'Jacobi constant ') + 'C = <b class="bsiFX-num">' + J.toFixed(8) + '</b> (' + t('scarto ', 'drift ') + Math.abs((J - J0) / J0).toExponential(1) + ')<br>' + t('distanza da L4: ', 'distance from L4: ') + dL4.toFixed(3); S.didascalia.textContent = t('si gira insieme alle due masse · giri: ', 'turning with the two masses · turns: ') + (tt / 2 / Math.PI).toFixed(1);
          } else {
            h = 0.002; n = Math.max(1, Math.round(dt * (st.modo === 'stella' ? 2.5 : 0.8) / h)); for (i = 0; i < n; i++) passoVerlet(C, h, eps); tt += n * h;
            var m = st.modo === 'stella' ? C[1].m : 1, E = energia(C, eps), L = momentoAngolare(C), r = Math.hypot(C[1].x - C[0].x, C[1].y - C[0].y); if (r > 9 || r < 0.03) { cb.nuovo(); return true; }
            testo = 'E = <b class="bsiFX-num">' + (E / m).toFixed(6) + '</b> (' + t('scarto ', 'drift ') + Math.abs((E - E0) / E0).toExponential(1) + ') · L = <b class="bsiFX-num">' + (L / m).toFixed(6) + '</b> (' + t('scarto ', 'drift ') + Math.abs((L - L0) / L0).toExponential(1) + ')' + (st.modo === 'stella' ? '<br>r = ' + fmt(r) + t(' UA', ' au') + ', v = ' + fmt(Math.hypot(C[1].vx - C[0].vx, C[1].vy - C[0].vy) * VT) + ' km/s' : '<br>' + t('Verlet è simplettico: l’energia oscilla di pochissimo ma non deriva.', 'Verlet is symplectic: the energy wobbles very slightly but does not drift.'));
            S.didascalia.textContent = st.modo === 'stella' ? t('anni: ', 'years: ') + fmt(tt / 2 / Math.PI) + ' · r = ' + fmt(r) + t(' UA', ' au') : 't = ' + tt.toFixed(1);
          }
          posa(); tV += dt; if (tV > 0.3) { tV = 0; vivo.innerHTML = virgole(testo); } return true;
        }
      }
    };
  }

  F.sezione('sfisgrav', {
    titolo: ['🪐 Gravitazione', '🪐 Gravitation'],
    sotto: ['Il pozzo della gravità con le orbite, le stelle doppie, i pianeti e i punti di Lagrange; dal vero, tre soli che danzano, la fionda di Giove e due stelle che si toccano.', 'The gravity well with orbits, binary stars, planets and Lagrange points; true to life, three dancing suns, Jupiter’s slingshot and two touching stars.'],
    schede: [
      { nome: ['🕳️ Il pozzo della gravità: N corpi, orbite, punti di Lagrange', '🕳️ The gravity well: N bodies, orbits, Lagrange points'], costruisci: scheda3D(schedaPozzo) }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
