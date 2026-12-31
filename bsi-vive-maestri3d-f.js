/* ═══════════════════════════════════════════════════════════════════════════
   bsi-vive-maestri3d-f.js — 🧊 i maestri del tempo dal vero (v359)
   BioSpecInfo · © Samuele Pio Provenzano
   Einstein, Thorne (due scene), Hawking, Fermi, Feynman: leggono lo stato dei pannelli di
   bsi-tempo-maestri.js. I buchi neri di Interstellar e di Hawking seguono la luce
   raggio per raggio; il wormhole è un'ipotesi, disegnata come due bocche unite da una gola.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var V = g.BSIVive, SC = g.BSIScoperte, F = g.BSIFisica, TM = g.BSITempoMaestri; if (!V || !V.TRE || !SC || !F || !TM) return;
  var R3 = V.TRE, K = F.calcolo.tempoMaestri, t = F.t, PI = Math.PI;
  function num(x) { return String(x).replace('.', t(',', '.')); }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seme(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function luc(A, c, o) { var p = { color: c == null ? 0xffffff : c }; for (var k in o || {}) p[k] = o[k]; return new A.T.MeshBasicMaterial(p); }
  function senza(o) { o.userData.ombra = false; return o; }
  /* un quadrante con la lancetta, girato verso −y */
  function quadrante(A, x, y, z, r, nome, col) {
    A.disco(x, y, z, r, 0.16, A.metallo(0xc9a25a), 'y'); senza(A.disco(x, y - 0.09, z, r * 0.88, 0.02, luc(A, 0xd9d0b8), 'y')); for (var i = 0; i < 12; i++) { var a = i * PI / 6; A.stendi(A.asta(0.012, luc(A, 0x33261a)), [x + r * 0.7 * Math.sin(a), y - 0.11, z + r * 0.7 * Math.cos(a)], [x + r * 0.82 * Math.sin(a), y - 0.11, z + r * 0.82 * Math.cos(a)]); } var l = A.asta(0.028, A.mat(col)); if (nome) A.etichetta(nome, x, y, z + r + 0.32, 0.3, '#dbe6f2');
    return function (g2) { A.stendi(l, [x, y - 0.13, z], [x + r * 0.68 * Math.sin(g2), y - 0.13, z + r * 0.68 * Math.cos(g2)]); };
  }

  /* ═══ EINSTEIN: due orologi a luce, uno fermo e uno in viaggio ═══ */
  R3.orologio = function (A, s) {
    var L = 1.7, per = 1.6, or = [[-1.1, 0x5eead4], [1.1, 0xffb86b]].map(function (o, j) { var b = A.quadro(3.6, 0.42, 720); b.position.set(0, o[0], j ? 2.15 : -0.1); b.rotation.x = PI / 2; return { y: o[0], z0: j ? 0 : -2.25, c: o[1], sp: [0, 1].map(function () { return A.scatola(0, o[0], 0, 1, 0.8, 0.1, A.metallo(0xc6d2e0)); }), pa: [0, 1].map(function () { return A.scatola(0, o[0], 0, 0.05, 0.05, L, A.metallo(0x707a88)); }), f: A.sfera(0.1, luc(A)), al: A.alone(0.5, o[1], 0.9), tr: senza(A.linea(60, 0.03, luc(A, o[1]))), q: b, n: '' }; }); A.S.vista.bersaglio.set(0, 0, 0); A.S.inquadra(11.4, -PI / 2 + 0.2, 1.25);
    return function () { var T = s.t, y = K.gamma(s.b); or.forEach(function (o, j) { var b = j ? s.b : 0, k = j ? y : 1, v = b * 2 * L / per, U = function (q) { var f = q / (per * k), u = f - Math.floor(f); return [u < 0.5 ? 2 * u : 2 - 2 * u, Math.floor(f)]; }, w = U(T), x = j ? -4 + (v * T) % 8 : -4, p = []; o.sp.forEach(function (m, i) { m.position.set(x, o.y, o.z0 + (i ? L + 0.1 : -0.1)); m.scale.x = 1 / k; }); o.pa.forEach(function (m, i) { m.position.set(x + (i ? 0.45 : -0.45) / k, o.y + 0.35, o.z0 + L / 2); }); o.f.position.set(x, o.y - 0.1, o.z0 + L * w[0]); o.al.position.copy(o.f.position); for (var i = 0; i <= 60; i++) { var q = T - i * 0.03, xi = x - v * i * 0.03; if (q < 0 || xi < -4.3) break; p.push([xi, o.y - 0.1, o.z0 + L * U(q)[0]]); } o.tr.visible = p.length > 1; if (p.length > 1) o.tr.traccia(p); var n = (j ? t('orologio in moto', 'moving clock') : t('orologio fermo', 'clock at rest')) + ': ' + w[1] + ' tic'; if (n !== o.n) { o.n = n; o.q.disegna(function (z, W, H) { z.fillStyle = j ? '#ffb86b' : '#5eead4'; z.font = '700 50px system-ui'; z.textBaseline = 'middle'; z.textAlign = 'center'; z.fillText(n, W / 2, H / 2); }); } }); };
  };

  /* ═══ THORNE: il pianeta sull'ultima orbita stabile. Ogni pixel è un raggio di luce nello spaziotempo di Kerr
     (motore di bsi-cinema-kerr.js); il pianeta è un segno rotondo ingrandito nel piano del disco. L'immagine si ferma
     ad a = 0,9995: oltre, i numeri a 32 bit della scheda grafica non bastano; i conti del pannello no ═══ */
  R3.interstellar = function (A, s) {
    var C = g.BSICinema, R = C && C.K && C.K.kerr, U = {}, tm = 0, scr = A.S.didascalia, ul = ''; if (!R || !R.FRAG) throw Error('manca il motore di Kerr');
    ['uA', 'uIn', 'uOut', 'uT', 'uT0', 'uBeam', 'uErgo', 'uCielo', 'uSpin'].forEach(function (k) { U[k] = { value: 0 }; }); U.uSpin.value = 3; U.uOut.value = 14; U.uT0.value = 5600; U.uBeam.value = 0.55; U.uPia = { value: new A.T.Vector3() };
    var fr = R.FRAG.replace('vec4 disco(float r, float fi, float L, float E){', 'uniform vec3 uPia;\nvec4 disco(float r, float fi, float L, float E){ vec2 dp = r*vec2(cos(fi), sin(fi)) - uPia.x*vec2(cos(uPia.y), sin(uPia.y)); float qp = dot(dp, dp)/(uPia.z*uPia.z); if (qp < 1.) { float lu = .25 + .9*sqrt(1. - qp), nb = no3(vec3(dp*5., 2.)); return vec4(mix(vec3(.03, .20, .34), vec3(.55, .75, .80), smoothstep(.5, .72, nb))*lu*1.5, 1.); }');
    var Q = new C.Quadro(A.S, A.T, { frag: fr, uni: U, defines: { PASSI: 200 }, glow: 0.6, lim: [9, 90], passo: function () { return true; }, vista: function (v) { v.ph = lim(v.ph, 0.03, PI - 0.03); } }); Q.mat.defines.PASSI = Q.lento ? 130 : Q.tel ? 140 : 200; Q.espo = 0.62; A.S.vista.bersaglio.set(0, 0, 0); A.S.inquadra(24, 0.5, 1.36);
    return function (dt) {
      tm += dt; var d = s.d; if (!d) return; var a = Math.min(0.9995, 1 - d.e), r = Math.max(d.r, R.isco(a)); U.uA.value = a; U.uIn.value = R.isco(a); U.uT.value = tm; U.uPia.value.set(r + 0.12, (s.t * 6 / (Math.pow(d.r, 1.5) + 1 - d.e)) % (2 * PI), 0.24 + 0.05 * r);
      var n = t('Buco nero di Kerr, un raggio di luce per ogni pixel. Un’ora sul pianeta: ', 'Kerr black hole, one light ray per pixel. One hour on the planet: ') + (d.s > 0 ? num((1 / d.s).toPrecision(3).replace(/e\+?(\d+)/, ' · 10^$1')) : '∞') + t(' ore lontano da lì.', ' hours far away.'); if (n !== ul) { ul = n; scr.textContent = n; }
    };
  };

  /* La bocca di un wormhole di Ellis (Morris e Thorne 1988), ds² = −dt² + dl² + (l² + a²)dΩ². Un raggio con parametro d'urto
     β·a < a passa la gola e da un infinito all'altro gira di φ = 2β K(β), K = integrale ellittico completo (media
     aritmetico-geometrica). Guardando la bocca si vede quindi tutto il cielo dell'altra parte, schiacciato verso il bordo.
     Calcolata per chi guarda da lontano; le stelle attorno alla bocca non sono deviate; cielo e colore sono disegnati */
  V.ut.elliK = function (b) { var x = 1, y = Math.sqrt(1 - b * b), i, z; for (i = 0; i < 6; i++) { z = (x + y) / 2; y = Math.sqrt(x * y); x = z; } return PI / (2 * x); };
  function bocca(T, c, j) {
    return new T.ShaderMaterial({ uniforms: { t: { value: 0 }, c: { value: new T.Color(c) }, lato: { value: j * 37.7 } }, vertexShader: 'varying vec3 w, o; varying float ra; void main(){ o = modelMatrix[3].xyz; vec4 p = modelMatrix*vec4(position, 1.); w = p.xyz; ra = length(w - o); gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: ['uniform float t, lato; uniform vec3 c; varying vec3 w, o; varying float ra;',
        'float ca(vec3 p){ p = fract(p*.1031 + lato*.0137); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y)*p.z); }',
        'float ru(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(ca(i), ca(i + vec3(1,0,0)), f.x), mix(ca(i + vec3(0,1,0)), ca(i + vec3(1,1,0)), f.x), f.y), mix(mix(ca(i + vec3(0,0,1)), ca(i + vec3(1,0,1)), f.x), mix(ca(i + vec3(0,1,1)), ca(i + vec3(1,1,1)), f.x), f.y), f.z); }',
        'vec3 ste(vec3 m, float n, float so){ vec3 q = m*n, i = floor(q); float h = ca(i), l = smoothstep(.34, .0, length(fract(q) - .5))*step(so, h); return l*l*mix(vec3(1., .78, .55), vec3(.65, .8, 1.), fract(h*91.7))*(1. + 3.*fract(h*517.)); }',
        'void main(){ vec3 d = normalize(w - cameraPosition), h = cameraPosition - o; h -= dot(h, d)*d; float b = min(length(h)/ra, .99995), x = 1., y = sqrt(1. - b*b); vec3 e = normalize(h + 1e-6); for (int i = 0; i < 6; i++) { float z = .5*(x + y); y = sqrt(x*y); x = z; }',
        '  float fi = b*3.14159265/x; vec3 m = normalize(cos(fi)*(-d) + sin(fi)*e); float g = t*.05; m.xy = mat2(cos(g), -sin(g), sin(g), cos(g))*m.xy;',
        '  float ne = .6*ru(m*2.4) + .3*ru(m*5.3) + .1*ru(m*11.), fa = exp(-9.*m.z*m.z); vec3 k = c*(.05 + 1.5*pow(ne, 3.) + .55*fa*ne) + vec3(1., .85, .7)*fa*pow(ru(m*7. + 3.), 3.)*.5; k += ste(m, 17., .9) + ste(m, 34., .88)*.7;',
        '  gl_FragColor = vec4(k*smoothstep(1., .985, b) + c*.5*smoothstep(.97, 1., b), 1.); }'].join('\n') });
  }

  /* ═══ MORRIS E THORNE: due bocche, una gola, un viaggio. Ipotesi, non tecnologia ═══ */
  R3.thorne = function (A, s) {
    var T = A.T, go = senza(A.linea(60, 0.42, new T.MeshPhysicalMaterial({ color: 0x8f7bff, transparent: true, opacity: 0.22, depthWrite: false, emissive: 0x2a1a80, side: T.DoubleSide }))), fi = senza(A.linea(60, 0.015, luc(A, 0xc4b5fd))), bo = [0x5eead4, 0xffb86b].map(function (c, j) { var a = A.metti(new T.Mesh(new T.TorusGeometry(0.72, 0.1, 24, 90), A.metallo(0x9fb0c4))), l = senza(A.sfera(0.66, bocca(T, c, j))), e = A.quadro(2.5, 0.8, 500); a.rotation.x = PI / 2; e.rotation.x = PI / 2; return { a: a, l: l, e: e, c: j ? '#ffb86b' : '#5eead4', n: '' }; }), vi = A.sfera(0.12, A.mat(0xffd24a, { emissive: 0x7a5600 })), va = A.alone(0.5, 0xffd24a, 0.8), xA = -3.6; A.cielo(320, 30); A.S.vista.bersaglio.set(0, 0, 0.1); A.S.inquadra(11.6, -PI / 2 + 0.1, 1.2);
    return function () { if (!s.T) return; var sf = K.sfasamento(s.b, s.T), y = K.gamma(s.b), giro = s.t % 12, z = Math.min(1, giro / 7) * s.T, d = z < s.T / 2 ? s.b * z : s.b * (s.T - z), k = 6.6 / (s.L + s.b * s.T / 2), xB = xA + 0.9 + (s.L + d) * k * 0.86, tb = z / y, X = [xA, xB], tt = [z, tb], i, p = []; bo.forEach(function (o, j) { o.a.position.set(X[j], 0, 0.5); o.l.position.set(X[j], 0, 0.5); o.l.material.uniforms.t.value = s.t; o.e.position.set(X[j], -0.1, 1.85); var n = (j ? 'B: ' : 'A: ') + num(tt[j].toFixed(1)) + t(' anni', ' years'); if (n !== o.n) { o.n = n; o.e.disegna(function (q, W, H) { q.fillStyle = o.c; q.font = '700 74px system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, W / 2, H / 2); }); } }); for (i = 0; i <= 60; i++) { var u = i / 60; p.push([xA + (xB - xA) * (u - Math.sin(2 * PI * u) / (2 * PI) * 0.6), 0.7 * Math.sin(PI * u), 0.5 - 2.3 * Math.pow(Math.sin(PI * u), 0.8)]); } go.traccia(p, null, 0.42); fi.traccia(p); var anello = sf > s.L && giro > 7, f = (giro - 7) / 5 * 2 % 1; vi.visible = anello; va.luce(anello ? 0.8 : 0); if (anello) { if (f < 0.5) { var h = f * 2 * 60, j = Math.min(59, Math.floor(60 - h)), a = p[j], b = p[j + 1], w = 60 - h - j; vi.position.set(a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w); } else vi.position.set(xA + (xB - xA) * (f - 0.5) * 2, -0.9 * Math.sin((f - 0.5) * 2 * PI), 0.5); va.position.copy(vi.position); } };
  };

  /* ═══ HAWKING: più è piccolo, più scotta. Buco nero di Schwarzschild (motore di Kerr con a = 0, senza disco): le stelle
     dietro sono piegate raggio per raggio. In ottica geometrica la radiazione che arriva lontano riempie il disco
     dell'ombra, di raggio √27 GM/c²: per questo è l'ombra stessa ad accendersi. Colore, luminosità e puntini sono disegnati ═══ */
  R3.hawking = function (A, s) {
    var C = g.BSICinema, R = C && C.K && C.K.kerr, T = A.T, U = {}, M0 = 0.45, N = 260, tm = 0; if (!R || !R.FRAG) throw Error('manca il motore di Kerr');
    ['uA', 'uIn', 'uOut', 'uT', 'uT0', 'uBeam', 'uErgo', 'uCielo', 'uSpin'].forEach(function (k) { U[k] = { value: 0 }; }); U.uIn.value = 6; U.uMas = { value: M0 }; U.uTem = { value: 1500 }; U.uEm = { value: 0 }; U.uLampo = { value: 0 };
    var fr = R.FRAG.replace('void main(){ vec3 d = raggio(), x = uPos;', 'uniform float uMas, uTem, uEm, uLampo;\nvoid main(){ vec3 d = raggio(), x = uPos/uMas;').replace('  gl_FragColor = vec4(min(col', '  if (fine == 1) col += nero(uTem)*uEm; float qb = length(cross(uPos, d)); col += nero(uTem)*uLampo*exp(-qb*qb*.35);\n  gl_FragColor = vec4(min(col');
    var Q = new C.Quadro(A.S, T, { frag: fr, uni: U, defines: { PASSI: 200 }, glow: 0.7, lim: [6, 30], passo: function () { return true; }, vista: function (v) { v.ph = lim(v.ph, 0.03, PI - 0.03); } }); Q.mat.defines.PASSI = Q.lento ? 130 : Q.tel ? 140 : 200; Q.espo = 0.8;
    var P = senza(A.tanti(N, new T.SphereGeometry(1, 10, 8), luc(A))), Tr = senza(A.segmenti(N, luc(A, 0xffffff, { transparent: true, opacity: 0.45 }))), co = new T.Color(), v = new T.Vector3(), n0 = ''; A.S.vista.bersaglio.set(0, 0, 0); A.S.inquadra(10.5, -PI / 2, 1.3);
    return function (dt) {
      tm += dt; var S = s.S || [], u = 1.7 / ((s.H || 300) * 0.3), m = s.m == null ? 1 : s.m, viva = m > 0, k = Math.max(0.004, m), Rs = Math.sqrt(27) * M0 * k, cp = Q.U.uPos.value, i;
      U.uT.value = tm; U.uMas.value = M0 * k; U.uTem.value = lim(1500 / k, 1500, 16000); U.uEm.value = viva ? 0.5 * Math.pow(1 / Math.max(0.08, k) - 1, 1.2) : 0; U.uLampo.value = viva ? 0 : 6 * lim((1.12 - s.p) / 0.12, 0, 1);
      for (i = 0; i < N; i++) {
        var z = S[i], q = z ? z[1] * u : 0; if (!z || q > 9) { P.via(i); Tr.via(i); continue; }
        if (!z._d) { var c = 2 * Math.random() - 1, h = Math.sqrt(1 - c * c); z._d = [h * Math.cos(z[0]), h * Math.sin(z[0]), c]; }
        var d = z._d, e = 1 - z[2]; v.set(d[0] * q, d[1] * q, d[2] * q); /* dietro l'ombra non si vede */
        var L = cp.length() || 1, lungo = v.dot(cp) / L, lato = Math.sqrt(Math.max(0, v.lengthSq() - lungo * lungo)); if (lungo < 0 && lato < Rs * (1 - lungo / L)) { P.via(i); Tr.via(i); continue; }
        co.setRGB(1, (110 + 130 * e) / 255, (60 + 195 * e) / 255); P.dai(i, v.x, v.y, v.z, 0.035, co); var b = Math.max(q - 0.45, 0); Tr.dai(i, [v.x, v.y, v.z], [d[0] * b, d[1] * b, d[2] * b], 0.009, co);
      }
      P.fatto(); Tr.fatto(); var n = t('Luce piegata attorno al buco nero, un raggio per pixel · massa ', 'Light bent around the black hole, one ray per pixel · mass ') + Math.round(100 * m) + '% · T × ' + (viva ? num((1 / m).toFixed(1)) : '∞'); if (n !== n0) { n0 = n; A.S.didascalia.textContent = n; }
    };
  };

  /* ═══ FERMI: centosessanta particelle, ognuna finisce quando capita ═══ */
  R3.fermi = function (A, s) {
    var T = A.T, n = 160, B = A.tanti(n, null, A.mat(0xffffff, { roughness: 0.2, emissive: 0x0c3a34 })), Pz = senza(A.tanti(3 * n, new T.SphereGeometry(1, 10, 8), luc(A))), Tr = senza(A.segmenti(3 * n, luc(A, 0xffffff, { transparent: true, opacity: 0.55 }))), co = ['#ffd24a', '#9fb8ff', '#c4b5fd'], et = A.quadro(5, 0.5, 900), n0 = ''; A.scatola(0, 0, -0.42, 9.8, 4.3, 0.16, A.mat(0x1c2a3c, { roughness: 0.9, clearcoat: 0 })); et.position.set(0, 2.5, 1.5); et.rotation.x = PI / 2; A.S.vista.bersaglio.set(0, 0, 0.3); A.S.inquadra(10.6, -PI / 2 + 0.2, 0.95);
    return function () { var W = s.V || [], vivi = 0; for (var i = 0; i < n; i++) { var x = (i % 20 - 9.5) * 0.47, y = (3.5 - Math.floor(i / 20)) * 0.5, d = s.t - W[i], j; if (d < 0) { vivi++; B.dai(i, x, y, 0, 0.17, '#5eead4'); } else B.dai(i, x, y, -0.27, 0.06, '#33506c'); for (j = 0; j < 3; j++) { var k = 3 * i + j, f = d * 3.4; if (!(d > 0) || f > 1) { Pz.via(k); Tr.via(k); continue; } /* tre corpi: le direzioni si bilanciano */ var a0 = 6.283 * seme(i), a = a0 + j * 2.094, c = 0.55 + 0.4 * seme(i + 4), q = 3.6 * f, u = [Math.cos(a) * c, Math.sin(a) * c * 0.6, 0.75 + 0.35 * Math.sin(a * 2 + i)], g2 = Math.max(0, q - 0.5); Pz.dai(k, x + u[0] * q, y + u[1] * q, u[2] * q, 0.055 * (1 - f * 0.6), co[j]); Tr.dai(k, [x + u[0] * q, y + u[1] * q, u[2] * q], [x + u[0] * g2, y + u[1] * g2, u[2] * g2], 0.014 * (1 - f), co[j]); } } B.fatto(); Pz.fatto(); Tr.fatto(); var z = 't = ' + num(s.t.toFixed(1)) + ' τ · ' + t('vivi ', 'alive ') + vivi + ' / ' + n; if (z !== n0) { n0 = z; et.disegna(function (q, W2, H) { q.fillStyle = '#cfe3f7'; q.font = '700 48px system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(z, W2 / 2, H / 2); }); } };
  };

  /* ═══ FEYNMAN: tutte le strade, e le frecce che si sommano ═══ */
  R3.feynman = function (A, s) {
    var T = A.T, n = 121, Ym = 4.2, C = new T.Color(), Ca = [], i, zs = 0.62, Co = A.linea(n, 0.055, A.mat(0xffffff, { emissive: 0x555555 })), so = A.freccia(0xffffff, 0.07), pu = [-4.3, 4.3].map(function (x) { return A.sfera(0.16, A.mat(0xffd24a, { emissive: 0x7a5600 })).position.set(x, 1.2, 0.5); }), el = A.sfera(0.11, A.mat(0xffffff, { emissive: 0x666666 })), P = [[0, 0]], sx = 0, sy = 0, fa = []; void pu; for (i = 0; i < n; i++) { var y = -Ym + 2 * Ym * i / (n - 1), f = PI * y * y; fa.push(f); sx += Math.cos(f) * 2 * Ym / n; sy += Math.sin(f) * 2 * Ym / n; P.push([sx, sy]); } function hue(f) { return C.setHSL((f % (2 * PI)) / (2 * PI), 0.85, 0.62).getHex(); } for (i = 0; i < n; i += 3) { var y0 = -Ym + 2 * Ym * i / (n - 1), l = senza(A.linea(2, Math.abs(y0) < 1 ? 0.028 : 0.014, luc(A, hue(fa[i]), { transparent: true, opacity: Math.abs(y0) < 1 ? 1 : 0.5 }))); l.traccia([[-4.3, 1.2, 0.5], [0, 1.2 + 0.25 * y0, 0.5 + y0 * zs], [4.3, 1.2, 0.5]]); Ca.push([i, l, y0]); } var k = 2.9, X = function (p) { return [(p[0] - sx / 2) * k, -2.4, (p[1] - sy / 2) * k - 1.3]; }; A.S.vista.bersaglio.set(0, 0, 0.1); A.S.inquadra(12, -PI / 2 + 0.25, 1.2);
    return function () { var q = Math.floor(Math.min(1, (s.p || 0) * 1.25) * n), z = [], i; Ca.forEach(function (c) { c[1].visible = c[0] <= q; }); for (i = 0; i <= Math.min(q + 1, n); i++) z.push(X(P[i])); Co.visible = z.length > 1; if (z.length > 1) Co.traccia(z, function (j) { return hue(fa[Math.min(n - 1, j)]); }); if (q >= n - 1) so.dai(X(P[0]), X(P[n])); else so.dai([0, 0, 0], [0, 0, 0]); var c = Ca[Math.min(Ca.length - 1, Math.floor(q / 3))], u = s.t * 0.9 % 1, h = 1 - Math.abs(2 * u - 1); el.position.set(-4.3 + 8.6 * u, 1.2 + 0.25 * c[2] * h, 0.5 + c[2] * zs * h); };
  };

  /* ── i pannelli prendono il tasto «Dal vero»; BSIScoperte.monta li sa costruire come gli altri ── */
  var crudi = {}, vecchia = SC.monta;
  TM.forEach(function (x) { var fa = x.costruisci; crudi[x.id] = function (d) { var s = fa(d); if (s) s.nome = x.nome; return s; }; x.costruisci = function (d) { var s = crudi[x.id](d); if (s && s.ctl && V.conTasto) V.conTasto(x.id, s, s.cv, function () { return s.cv.isConnected; }); return s; }; });
  SC.monta = function (x, d) { return typeof x === 'string' && crudi[x] ? crudi[x](d) : vecchia.apply(this, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
