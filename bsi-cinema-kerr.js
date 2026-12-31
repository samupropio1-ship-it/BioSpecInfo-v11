/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-kerr.js — 🔄 un buco nero che ruota: la soluzione di Kerr (v356)
   BioSpecInfo · © Samuele Pio Provenzano

   Ogni pixel è un raggio di luce seguito all'indietro nello spaziotempo di Kerr, senza
   approssimazioni di campo debole. Unità G = c = M = 1, coordinate di Boyer-Lindquist,
   tempo di Mino τ (dλ = Σ dτ), energia del fotone 1. Con w = 1/r e n = versore (θ, φ):
     w″ = ½ W′(w),  W = (1 + (a² − aL) w²)² − K w² (1 − 2w + a² w²),  K = Q + (L − a)²
     n″ = −(Λ + 2a² n_z²) n + a² n_z ẑ,                               Λ = Q + L²
     χ′ = a (1 + (a² − aL) w²)/(1 − 2w + a² w²) − a    (trascinamento, da sommare a φ)
   Scritte così le equazioni sono lisce ovunque fuori dall'orizzonte: nessun punto di
   inversione da cercare, nessun guaio ai poli né all'infinito. Il disco è sottile, nel
   piano dell'equatore, con il gas su orbite circolari fino all'ultima stabile.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, C = g.BSICinema; if (!F || !C || !F.schede) return;
  var t = F.t, tt = F.tt, el = F.el, nu = C.nu, sc = C.sc, K = C.K, GMc3 = 4.925490947e-6 /* GM☉/c³ in secondi */;

  /* ═══ i conti ═══ */
  var R = K.kerr = {
    orizzonte: function (a) { return 1 + Math.sqrt(1 - a * a); },
    /** ultima orbita circolare stabile; a < 0 = gas che gira al contrario del buco (Bardeen, Press e Teukolsky 1972) */
    isco: function (a) { var b = Math.abs(a), z1 = 1 + Math.cbrt(1 - b * b) * (Math.cbrt(1 + b) + Math.cbrt(1 - b)), z2 = Math.sqrt(3 * b * b + z1 * z1); return 3 + z2 - (a < 0 ? -1 : 1) * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); },
    /** raggio dell'orbita circolare della luce, nel verso del buco (a > 0) o contrario (a < 0) */
    fotone: function (a) { return 2 * (1 + Math.cos(2 / 3 * Math.acos(-a))); },
    rendimento: function (a) { return 1 - Math.sqrt(1 - 2 / (3 * R.isco(a))); },
    /** frazione della massa che è energia di rotazione, estraibile in linea di principio */
    riserva: function (a) { return 1 - Math.sqrt((1 + Math.sqrt(1 - a * a)) / 2); },
    /** periodo dell'orbita a raggio r visto da lontano, in secondi, per una massa in Soli */
    periodo: function (r, a, Msol) { return 2 * Math.PI * (Math.pow(r, 1.5) + a) * GMc3 * Msol; },
    /** frequenza vista / emessa per il gas in orbita circolare; L = momento angolare del fotone */
    g: function (r, a, L) { var q = Math.pow(r, -1.5); return Math.sqrt(1 - 3 / r + 2 * a * q) / (1 + a * q) / (1 - L / (Math.pow(r, 1.5) + a)); },
    /** il contorno dell'ombra visto da lontano con inclinazione i (radianti) dall'asse: punti [α, β] in unità di M (Bardeen 1973) */
    ombra: function (a, i, n) {
      var o = [], N = n || 160, k, s = Math.sin(i), c2 = Math.pow(Math.cos(i), 2); if (Math.abs(a) < 1e-3) { for (k = 0; k <= 2 * N; k++) o.push([3 * Math.sqrt(3) * Math.cos(Math.PI * k / N), 3 * Math.sqrt(3) * Math.sin(Math.PI * k / N)]); return o; }
      function pt(r) { var x = -(r * r * r - 3 * r * r + a * a * r + a * a) / (a * (r - 1)), e = r * r * r * (4 * a * a - r * (r - 3) * (r - 3)) / (a * a * (r - 1) * (r - 1)); return [-x / s, e + a * a * c2 - x * x * c2 / (s * s)]; }
      var A = R.fotone(Math.abs(a)), Z = R.fotone(-Math.abs(a)), m, lo, hi, j; /* gli estremi veri: dove β = 0 */
      function bordo(x, y) { lo = x; hi = y; for (j = 0; j < 60; j++) { m = (lo + hi) / 2; if (pt(m)[1] >= 0) hi = m; else lo = m; } return hi; } var me = null, mv = -1; for (k = 1; k < 200; k++) { var rr = A + (Z - A) * k / 200, v = pt(rr)[1]; if (v > mv) { mv = v; me = rr; } } if (me == null) return o;
      A = bordo(A, me); Z = bordo(Z, me); for (k = 0; k <= N; k++) { var p = pt((A + Z) / 2 - (Z - A) / 2 * Math.cos(Math.PI * k / N)); o.push([p[0], Math.sqrt(Math.max(0, p[1]))]); } for (k = N; k >= 0; k--) o.push([o[k][0], -o[k][1]]); return o;
    },
    /** segue all'indietro il raggio che arriva a un osservatore in (r0, i) da direzione spostata di (x, y) radianti rispetto al centro → {dentro, n, w, errore, giro} */
    raggio: function (a, r0, i, x, y, fine) {
      var ct = Math.cos(i), st = Math.sin(i), S = r0 * r0 + a * a * ct * ct, D = r0 * r0 - 2 * r0 + a * a, A = Math.pow(r0 * r0 + a * a, 2) - a * a * D * st * st, q = Math.sqrt(1 + x * x + y * y), kr = 1 / q, kf = -x / q, kt = y / q, G = Math.sqrt(A / S), E = Math.sqrt(S * D / A) + 2 * a * r0 / A * st * G * kf, Ls = G * kf / E, L = Ls * st, pt = Math.sqrt(S) * kt / E;
      var n = [st, 0, ct], v = [-pt * ct, -Ls, pt * st], La = pt * pt + Ls * Ls - a * a * ct * ct, Kc = La - 2 * a * L + a * a, B = a * a - a * L, w = 1 / r0, u = Math.sqrt(S * D) * kr / E / (r0 * r0), chi = 0, h = (fine || 0.02) / Math.sqrt(Math.abs(La) + 6), wH = 1 / R.orizzonte(Math.abs(a)), k, giro = 0, err = 0;
      function aw(w) { return 2 * B * w * (1 + B * w * w) - Kc * (w - 3 * w * w + 2 * a * a * w * w * w); } function W(w) { return Math.pow(1 + B * w * w, 2) - Kc * w * w * (1 - 2 * w + a * a * w * w); } function an(n, j) { return -(La + 2 * a * a * n[2] * n[2]) * n[j] + (j === 2 ? a * a * n[2] : 0); }
      for (k = 0; k < 60000; k++) { var w0 = w, n0 = n.slice(), c0 = chi, c = aw(w), b = [an(n, 0), an(n, 1), an(n, 2)]; u += h / 2 * c; chi -= h * a * ((1 + B * w * w) / (1 - 2 * w + a * a * w * w) - 1); w += h * u; for (var j = 0; j < 3; j++) { v[j] += h / 2 * b[j]; n[j] += h * v[j]; } u += h / 2 * aw(w); b = [an(n, 0), an(n, 1), an(n, 2)]; for (j = 0; j < 3; j++) v[j] += h / 2 * b[j]; giro += h * Math.sqrt(La + a * a);
        if (w > 0 && w < wH) err = Math.max(err, Math.abs(u * u - W(w)), Math.abs(Math.hypot(n[0], n[1], n[2]) - 1)); if (w > wH * 0.999) return { dentro: true, errore: err, giro: giro }; if (w <= 0) { /* l'infinito sta dentro l'ultimo passo */ var f = w0 / (w0 - w); n = n.map(function (x, j) { return n0[j] + (x - n0[j]) * f; }); chi = c0 + (chi - c0) * f; } if (w <= 0) return { dentro: false, n: n, chi: chi, errore: err, giro: giro }; } return { dentro: true, errore: err, giro: giro };
    }
  };

  var FRAG = [
    'uniform float uA, uIn, uOut, uT, uT0, uBeam, uErgo, uCielo, uSpin;',
    'float aw(float w, float B, float Kc){ return 2.*B*w*(1. + B*w*w) - Kc*w*(1. - 3.*w + 2.*uA*uA*w*w); }',
    'vec3 an(vec3 n, float La){ float a2 = uA*uA; return -(La + 2.*a2*n.z*n.z)*n + vec3(0., 0., a2*n.z); }',
    'float trama(float r, float fi, float e){ float a = fi - e*uSpin/(pow(r, 1.5) + uA); vec3 p = vec3(cos(a)*1.6, sin(a)*1.6, r*2.8 + 4.); return .55*no3(p) + .3*no3(p*vec3(2.1, 2.1, 3.3) + 7.) + .15*no3(p*vec3(3.9, 3.9, 9.) + 3.); }',
    'vec4 disco(float r, float fi, float L, float E){ if (r < uIn || r > uOut) return vec4(0.); float bo = smoothstep(uIn, uIn*1.04 + .02, r)*(1. - smoothstep(uOut*.6, uOut, r));',
    '  float e1 = fract(uT*.04), e2 = fract(uT*.04 + .5), k = abs(e1*2. - 1.), tx = smoothstep(.22, .86, mix(trama(r, fi, e1*25. - 12.5), trama(r + 9., fi, e2*25. - 12.5), k)); float q = pow(r, -1.5), x = uIn/r;',
    '  float gf = sqrt(max(1. - 3./r + 2.*uA*q, 1e-4))/((1. + uA*q)*max(1. - L/(pow(r, 1.5) + uA), .02)*E); gf = mix(1., clamp(gf, .03, 5.), uBeam);',
    /* disco sottile stazionario, legge newtoniana: T ∝ r^(−3/4) (1 − √(ri/r))^(1/4), massimo portato a 1 */
    '  float T = 2.049*pow(x, .75)*pow(max(1. - sqrt(x), 0.), .25); T = max(T, .35*x); vec3 em = nero(clamp(uT0*T*gf, 800., 40000.))*pow(T, 2.2)*pow(gf, 4.)*(.12 + 1.9*tx*tx)*2.1; return vec4(em, bo*clamp(.34 + tx, 0., .97)); }',
    'void main(){ vec3 d = raggio(), x = uPos; float a = uA, r = length(x); vec3 n = x/r; float ct = n.z, st = sqrt(max(1. - ct*ct, 1e-6)); vec3 ef = vec3(-n.y, n.x, 0.)/st, et = cross(ef, n); vec3 k = -d; float kr = dot(k, n), kt = dot(k, et), kf = dot(k, ef);',
    '  float S = r*r + a*a*ct*ct, D = r*r - 2.*r + a*a, Q0 = r*r + a*a, G = sqrt((Q0*Q0 - a*a*D*st*st)/S), E = sqrt(D)/G + 2.*a*r/(G*G*S)*st*G*kf, Ls = G*kf/E, L = Ls*st, pt = sqrt(S)*kt/E;',
    /* all'indietro: le velocità cambiano segno */
    '  vec3 v = -(pt*et + Ls*ef); float La = pt*pt + Ls*Ls - a*a*ct*ct, Kc = La - 2.*a*L + a*a, B = a*a - a*L, w = 1./r, u = sqrt(S*D)*kr/E/(r*r), chi = 0., wH = 1./(1. + sqrt(1. - a*a));',
    '  float h0 = .085/sqrt(abs(La) + 6.), J = .75 + .5*fract(dado(vUv*517.3) + uSeme), tr = 1.; vec3 col = vec3(0.); int fine = 0;',
    '  for (int i = 0; i < PASSI; i++) { float h = i == 0 ? h0*J : h0; float c = aw(w, B, Kc); vec3 b = an(n, La), np = n; float w0 = w, w1 = w + h*(u + .5*h*c); vec3 n1 = n + h*(v + .5*h*b); float ch = -h*a*((1. + B*w*w)/max(1. - 2.*w + a*a*w*w, 1e-3) - 1.);',
    '    if (n.z*n1.z < 0.) { float f = n.z/(n.z - n1.z), hf = h*f; float wc = w + hf*(u + .5*hf*c); vec3 nc = n + hf*(v + .5*hf*b); if (wc > 0. && wc < wH) { vec4 q = disco(1./wc, atan(nc.y, nc.x) + chi + ch*f, L, E); col += tr*q.a*q.rgb; tr *= 1. - q.a; if (tr < .02) { fine = 1; break; } } }',
    '    if (uErgo > 0. && w1 > 0.) { float e0 = 1./w - 1. - sqrt(1. - a*a*n.z*n.z), e1 = 1./w1 - 1. - sqrt(max(1. - a*a*n1.z*n1.z, 0.)); if (e0*e1 < 0.) { float f = e0/(e0 - e1); vec3 nc = normalize(mix(n, n1, f)); vec2 gg = vec2(acos(clamp(nc.z, -1., 1.)), atan(nc.y, nc.x) + chi + ch*f)*3.8197186; gg = abs(fract(gg + .5) - .5); float li = 1. - smoothstep(.02, .06, min(gg.x, gg.y*max(sqrt(1. - nc.z*nc.z), .2))); float al = uErgo*(.10 + .55*li); col += tr*al*vec3(.25, .75, 1.)*.9; tr *= 1. - al; } }',
    '    u += .5*h*(c + aw(w1, B, Kc)); v += .5*h*(b + an(n1, La)); w = w1; n = n1; chi += ch; if (w > wH*.997) { fine = 1; break; } if (w <= 0.) { float f = w0/(w0 - w); n = mix(np, n, f); chi -= ch*(1. - f); fine = 2; break; } }',
    '  if (fine == 0 && w < .2) fine = 2; if (fine == 2 && tr > .02) { float cc = cos(chi), ss = sin(chi); vec3 m = normalize(vec3(n.x*cc - n.y*ss, n.x*ss + n.y*cc, n.z)); vec3 ci = stelle(m, 38., .83) + stelle(m, 19., .92)*1.7 + vec3(.010, .007, .012)*fbm2(m*3. + 4.)*2.;',
    '    if (uCielo > 0.) { vec2 gg = vec2(acos(clamp(m.z, -1., 1.)), atan(m.y, m.x))*3.8197186; vec2 z = abs(fract(gg + .5) - .5); float li = 1. - smoothstep(.02, .05, min(z.x, z.y*max(sqrt(1. - m.z*m.z), .1))); vec3 qu = m.x > 0. ? (m.y > 0. ? vec3(.9, .35, .3) : vec3(.95, .75, .25)) : (m.y > 0. ? vec3(.3, .75, .45) : vec3(.35, .5, .95)); ci += uCielo*qu*(.05 + .45*li); } col += tr*ci; }',
    '  gl_FragColor = vec4(min(col, 30.), 1.); }'
  ].join('\n');
  R.FRAG = FRAG; /* lo usa anche la scena «Interstellar» del Tempo */

  function costruisci(pan, dx, div) {
    var s = { a: 0.94, incl: 12, T0: 6500, beam: 1, ergo: false, cielo: false, gira: true, lM: 6.6, re: 18 }, U, Q, S3, T0t = 0, gn, g1, g2, ca; div._stato = s; s.kerr = R;
    C.nota(pan, t('Fai ruotare il buco nero. Lo spazio attorno gira con lui: la luce che va nel suo verso passa più vicino, quella contraria resta più lontana, e l’ombra si sposta e si schiaccia da un lato.', 'Set the black hole spinning. The space around it turns too: light going its way passes closer, light going against it stays farther out, and the shadow shifts and flattens on one side.'));
    ca = F.cursore(pan, ['Rotazione a (−: il gas gira al contrario)', 'Spin a (−: the gas orbits the other way)'], -0.998, 0.998, 0.002, s.a, function (v) { s.a = v; applica(); });
    var riga = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px' }); pan.appendChild(riga); [[0, ['Fermo', 'At rest']], [0.7, ['a = 0,7', 'a = 0.7']], [0.998, ['Limite di Thorne', 'Thorne limit']], [-0.9, ['Al contrario', 'Retrograde']]].forEach(function (p) { F.bottone(riga, p[1], function () { s.a = p[0]; ca.value = p[0]; ca.dispatchEvent(new Event('input', { bubbles: true })); }); });
    F.cursore(pan, ['Altezza sul disco (gradi)', 'Height above the disk (degrees)'], 1, 88, 1, s.incl, function (v) { s.incl = v; if (S3) S3.vista.ph = (90 - v) * Math.PI / 180; applica(); });
    F.cursore(pan, ['Peso di Doppler e redshift', 'Weight of Doppler and redshift'], 0, 1, 0.01, s.beam, function (v) { s.beam = v; applica(); });
    F.cursore(pan, ['Massa (log₁₀ di masse solari)', 'Mass (log₁₀ of solar masses)'], 0.5, 10, 0.1, s.lM, function (v) { s.lM = v; numeri(); });
    C.casella(pan, ['Mostra l’ergosfera (dove niente può stare fermo)', 'Show the ergosphere (where nothing can stand still)'], false, function (v) { s.ergo = v; applica(); });
    C.casella(pan, ['Griglia sul cielo, per vedere come viene deformato', 'Grid on the sky, to see how it is distorted'], false, function (v) { s.cielo = v; applica(); });
    gn = C.nota(pan); g1 = F.tela(pan, 0.62); C.nota(pan, t('Il contorno dell’ombra, calcolato con la formula esatta: arancio con la rotazione scelta, bianco senza rotazione.', 'The outline of the shadow from the exact formula: orange with the chosen spin, white without spin.')); g2 = F.tela(pan, 0.62);
    C.nota(pan, t('Come cambiano i raggi importanti con la rotazione. La riga verticale è il valore scelto.', 'How the important radii change with spin. The vertical line is the chosen value.'));
    function durata(x) { return x < 1 ? nu(x * 1000, 2) + ' ms' : x < 120 ? nu(x, 1) + ' s' : x < 7200 ? nu(x / 60, 1) + ' min' : x < 172800 ? nu(x / 3600, 1) + ' h' : nu(x / 86400, 1) + t(' giorni', ' days'); }
    function numeri() {
      var a = s.a, r = R.isco(a), b = Math.abs(a), M = Math.pow(10, s.lM); gn.innerHTML = t('Orizzonte: ', 'Horizon: ') + '<b>' + nu(R.orizzonte(b), 3) + ' GM/c²</b> (' + sc(R.orizzonte(b) * 1.47662504 * M) + ' km).<br>' + t('Ultima orbita stabile del gas: ', 'Last stable orbit of the gas: ') + '<b>' + nu(r, 3) + ' GM/c²</b>, ' + t('un giro in ', 'one lap in ') + '<b>' + durata(R.periodo(r, a, M)) + '</b>.<br>' + t('Materia trasformata in energia: ', 'Matter turned into energy: ') + '<b>' + nu(R.rendimento(a) * 100, 1) + ' %</b>' + t(' (la fusione dell’idrogeno: 0,7 %).', ' (hydrogen fusion: 0.7 %).') + '<br>' + t('Energia di rotazione estraibile, al massimo: ', 'Extractable rotational energy, at most: ') + '<b>' + nu(R.riserva(b) * 100, 1) + ' %</b>' + t(' della massa.', ' of the mass.');
    }
    function grafici() {
      var i = Math.max(0.02, (90 - s.incl) * Math.PI / 180), O = R.ombra(s.a, i), Z = R.ombra(0, i); /* con a < 0 la formula specchia da sé il lato schiacciato */
      F.grafico(g1, { serie: [{ x: Z.map(function (p) { return p[0]; }), y: Z.map(function (p) { return p[1]; }), col: '#e8e0cf', larg: 1.3 }, { x: O.map(function (p) { return p[0]; }), y: O.map(function (p) { return p[1]; }), col: '#ff9f5b', larg: 2.4 }], xmin: -10, xmax: 10, ymin: -6.2, ymax: 6.2, xl: ['α / M', 'α / M'], yl: ['β / M', 'β / M'], descr: ['Contorno dell’ombra con e senza rotazione', 'Outline of the shadow with and without spin'] });
      var X = [], A = [], Bb = [], D = [], k; for (k = -100; k <= 100; k++) { var a = Math.max(-0.9995, Math.min(0.9995, k / 100)); X.push(a); A.push(R.isco(a)); Bb.push(R.fotone(a)); D.push(R.orizzonte(a)); }
      F.grafico(g2, { serie: [{ x: X, y: A, col: '#ff9f5b', nome: ['gas (ultima orbita)', 'gas (last orbit)'] }, { x: X, y: Bb, col: '#ffe08a', nome: ['luce', 'light'] }, { x: X, y: D, col: '#8ab4ff', nome: ['orizzonte', 'horizon'] }, { x: [s.a, s.a], y: [0, 9], col: '#94a3b8', larg: 1 }], xmin: -1, xmax: 1, ymin: 0, ymax: 9.2, xl: ['rotazione a', 'spin a'], yl: ['r / M', 'r / M'], descr: ['Raggi di orizzonte, orbita della luce e ultima orbita stabile al variare della rotazione', 'Radii of the horizon, light orbit and last stable orbit versus spin'] });
    }
    function applica() { numeri(); grafici(); if (!U) return; U.uA.value = s.a; U.uIn.value = R.isco(s.a); U.uOut.value = s.re; U.uT0.value = s.T0; U.uBeam.value = s.beam; U.uErgo.value = s.ergo && Math.abs(s.a) > 0.01 ? 1 : 0; U.uCielo.value = s.cielo ? 1 : 0; Q.cambia(); }
    applica(); F.alRidimensiona(grafici);
    return { tre: function (S, T) {
      S3 = S; U = {}; ['uA', 'uIn', 'uOut', 'uT', 'uT0', 'uBeam', 'uErgo', 'uCielo', 'uSpin'].forEach(function (k) { U[k] = { value: 0 }; }); U.uSpin.value = 3;
      Q = new C.Quadro(S, T, { frag: FRAG, uni: U, defines: { PASSI: 200 }, glow: 0.7, lim: [9, 120], passo: function (dt) { if (!s.gira) return false; T0t += dt; U.uT.value = T0t; return true; }, vista: function (v) { v.ph = Math.max(0.03, Math.min(Math.PI - 0.03, v.ph)); } });
      if (Q.lento) { s.gira = false; Q.mat.defines.PASSI = 130; } else if (Q.tel) Q.mat.defines.PASSI = 140;
      S.didascalia.textContent = t('Buco nero di Kerr: ogni pixel è un raggio di luce nello spazio trascinato', 'Kerr black hole: every pixel is a ray of light in dragged space'); S.inquadra(32, 0.5, (90 - s.incl) * Math.PI / 180); div._q = Q; Q.espo = 0.62; C.casella(pan, ['Il gas gira', 'The gas rotates'], s.gira, function (v) { s.gira = v; S.avvia(); }); applica();
    } };
  }
  function tutto(pan, dx, div) {
    var r = costruisci(pan, dx, div); setTimeout(function () { C.studio(div, {
      testo: [['Quasi tutto nell’universo ruota, e una stella che crolla gira sempre più in fretta. Per questo ci si aspetta che i buchi neri veri ruotino. La soluzione esatta delle equazioni di Einstein per un buco nero in rotazione fu trovata da Roy Kerr nel 1963: bastano due numeri, la massa e la rotazione a, che va da 0 a 1.', 'Almost everything in the universe rotates, and a collapsing star spins faster and faster. That is why real black holes are expected to rotate. The exact solution of Einstein’s equations for a rotating black hole was found by Roy Kerr in 1963: two numbers suffice, the mass and the spin a, which runs from 0 to 1.'],
        ['La rotazione trascina lo spazio. Dentro l’ergosfera nessuno può restare fermo, nemmeno con un motore perfetto: si può solo girare nel verso del buco. Ma non si è ancora perduti, perché l’ergosfera sta fuori dall’orizzonte e se ne può uscire, anche portando via un po’ dell’energia di rotazione.', 'Rotation drags space. Inside the ergosphere nobody can stay still, not even with a perfect engine: you can only go around with the hole. But you are not lost yet, because the ergosphere lies outside the horizon and you can leave it, even carrying away some of the rotational energy.'],
        ['L’effetto più importante è sul gas. Se gira con il buco, può avvicinarsi molto di più prima di cadere: da 6 GM/c² senza rotazione a 1,24 con a = 0,998, il valore che Kip Thorne calcolò nel 1974 come limite per un buco nero nutrito da un disco. Più vicino vuol dire più energia liberata: dal 5,7 % al 32 % circa della massa.', 'The most important effect is on the gas. If it orbits with the hole it can get much closer before falling: from 6 GM/c² without spin to 1.24 at a = 0.998, the value Kip Thorne computed in 1974 as the limit for a hole fed by a disk. Closer means more energy released: from 5.7 % to about 32 % of the mass.'],
        ['L’ombra invece cambia poco: resta larga circa 10 GM/c² e si schiaccia da un lato solo se la si guarda vicino al piano dell’equatore. Per questo dalle immagini dell’ombra è difficile misurare la rotazione. Qui il disco è ideale: sottilissimo, senza getti né turbolenza vera.', 'The shadow, instead, changes little: it stays about 10 GM/c² wide and flattens on one side only if seen from near the equatorial plane. That is why spin is hard to measure from shadow images. The disk here is ideal: extremely thin, with no jets and no real turbulence.']],
      formule: [['r₊ = (1 + √(1 − a²)) GM/c²', 'L’orizzonte: da 2 GM/c² (fermo) a 1 GM/c² (rotazione massima).', 'The horizon: from 2 GM/c² (at rest) to 1 GM/c² (maximum spin).'], ['r_E = (1 + √(1 − a² cos²θ)) GM/c²', 'Il bordo dell’ergosfera: tocca l’orizzonte ai poli, sta a 2 GM/c² all’equatore.', 'The edge of the ergosphere: it touches the horizon at the poles and lies at 2 GM/c² on the equator.'], ['η = 1 − √(1 − 2/(3 r_isco))', 'Energia liberata per unità di massa caduta, con r_isco in unità di GM/c².', 'Energy released per unit of infalling mass, with r_isco in units of GM/c².'], ['Ω = 1/(r^(3/2) + a)', 'Velocità angolare del gas in orbita circolare, vista da lontano (G = c = M = 1).', 'Angular velocity of gas on a circular orbit, seen from afar (G = c = M = 1).']],
      quiz: [[['Che cosa succede dentro l’ergosfera?', 'What happens inside the ergosphere?'], [['Non si può più uscire', 'You can no longer leave'], ['Non si può restare fermi', 'You cannot stand still'], ['Il tempo si ferma', 'Time stops']], 1, ['Il confine senza ritorno è l’orizzonte, che sta più in dentro.', 'The point of no return is the horizon, which lies farther in.']], [['Perché un disco attorno a un buco che ruota nel suo stesso verso libera più energia?', 'Why does a disk around a hole spinning its way release more energy?'], [['Il gas arriva più vicino prima di cadere', 'The gas gets closer before falling'], ['Il gas è più caldo in partenza', 'The gas starts out hotter'], ['Il buco spinge il gas verso fuori', 'The hole pushes the gas outward']], 0, ['L’ultima orbita stabile scende da 6 a 1,24 GM/c²: prova a muovere il cursore.', 'The last stable orbit drops from 6 to 1.24 GM/c²: try moving the slider.']], [['Se il gas gira al contrario del buco, l’ultima orbita stabile…', 'If the gas orbits against the hole’s spin, the last stable orbit…'], [['si allontana, fino a 9 GM/c²', 'moves out, up to 9 GM/c²'], ['resta a 6 GM/c²', 'stays at 6 GM/c²'], ['scompare', 'disappears']], 0, ['Il trascinamento lavora contro il gas, che cade prima.', 'Dragging works against the gas, which falls in sooner.']]],
      fonti: [['R. P. Kerr (1963), Gravitational field of a spinning mass as an example of algebraically special metrics, Phys. Rev. Lett. 11, 237.', '10.1103/PhysRevLett.11.237'], ['J. M. Bardeen, W. H. Press, S. A. Teukolsky (1972), Rotating black holes, ApJ 178, 347.', '10.1086/151796'], ['K. S. Thorne (1974), Disk-accretion onto a black hole. II, ApJ 191, 507.', '10.1086/152991'], ['O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne (2015), Class. Quantum Grav. 32, 065001.', '10.1088/0264-9381/32/6/065001']] }); }, 0); return r;
  }
  F.schede('sastrobh').push({ nome: ['🔄 Buco nero rotante (Kerr)', '🔄 Rotating black hole (Kerr)'], costruisci: C.scheda(tutto, 0.8) });
})(typeof window !== 'undefined' ? window : globalThis);
