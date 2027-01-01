/* ═══════════════════════════════════════════════════════════════════════════
   bsi-vive-maestri3d-g.js — 🧊 Bohr, Leavitt, Mayor e Feynman disegnati raggio per raggio; Pauli con gli orbitali e Krebs con le molecole (v371)
   Come negli altri file i numeri vengono dalla scoperta simulata (bsi-scoperte-*.js): qui c'è solo la luce.
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var V = g.BSIVive, SC = g.BSIScoperte, C = g.BSICinema, B = g.BSICorpi; if (!V || !V.TRE || !SC || !C || !B) return;
  var R3 = V.TRE, K = SC.K, luce = SC.ut.luce, t = g.BSIFisica.t, PI = Math.PI;
  /** un quadro con i mattoni dei corpi dal vero; u = uniform proprie */
  function quadro(A, frag, u, passi, rag, o) {
    var T = A.T, U = { uT: { value: 0 } }; ['uA', 'uB', 'uC', 'uD', 'uV'].forEach(function (k) { U[k] = { value: 0 }; }); Object.keys(u).forEach(function (k) { U[k] = { value: u[k] }; }); A.S.nelVuoto = true;
    var Q = new C.Quadro(A.S, T, { frag: B.shader({ frag: frag }), uni: U, defines: { PASSI: passi, RAG: rag.toFixed(2), SCALA: '1.0' }, glow: o && o.glow != null ? o.glow : 0.5, lim: (o && o.lim) || [3, 30], passo: function () { return true; } });
    if (Q.lento) { Q.mat.defines.PASSI = Math.round(passi * 0.5); Q.mat.defines.SCALA = '2.0'; } else if (Q.tel) { Q.mat.defines.PASSI = Math.round(passi * 0.65); Q.mat.defines.SCALA = '1.5'; } return U;
  }
  function senza(o) { o.userData.ombra = false; o.castShadow = o.receiveShadow = false; return o; }
  function tinta(nm) { return new g.THREE.Color(luce(nm)).convertSRGBToLinear(); }

  /* ═══ BOHR: le orbite del 1913 e, attorno, la nebbia che le ha sostituite. Per l'orbitale più rotondo di ogni livello (l = n − 1)
     la distanza più probabile è proprio n²a₀, il raggio di Bohr ═══ */
  var F_BOHR = [
    'uniform vec4 uE, uLi, uFo; uniform vec3 uCl; const float R0 = .1222;',
    /* probabilità di trovarlo a distanza r e inclinazione θ, con massimo 1: r²R² per l = n − 1, per sin^(2l) θ */
    'float neb(vec3 p, float n){ float r = length(p)/R0, s = length(p.xy)/max(length(p), 1e-4); return exp(2.*n*log(max(r, .01)/(n*n)) - 2.*(r - n*n)/n + 2.*(n - 1.)*log(max(s, .02))); }',
    'float corpo(vec3 o, vec3 d, inout vec3 c){ c *= .75; float z = -o.z/(abs(d.z) < 1e-4 ? 1e-4 : d.z); if (z > 0.) { vec3 p = o + d*z; float l = length(p.xy), an = atan(p.y, p.x), w = .010 + .0012*z; for (int i = 1; i <= 6; i++) { float n = float(i), q = abs(l - n*n*R0), on = (i == int(uLi.x + .5) || i == int(uLi.y + .5)) ? 1. : .22; c += mix(vec3(.10, .26, .50), vec3(.45, .85, 1.), on)*on*(smoothstep(w, w*.3, q)*.9 + .020/(q*18. + .10)*.25); }',
    /* la scia dell'elettrone lungo la sua orbita */
    '  float da = mod(uE.w - an, 6.28318), q = abs(l - uE.z); c += vec3(.25, 1.5, 1.25)*smoothstep(1.5, 0., da)*(smoothstep(.030, .006, q) + .25*exp(-q*16.)); }',
    '  c += vec3(2.2, .75, .28)*alone(o, d, vec3(0.), .030) + vec3(.5, 1.9, 1.6)*alone(o, d, vec3(uE.xy, 0.), .030);',
    /* il fotone: un pacchetto d'onda che se ne va */
    '  if (uFo.w > 0.) { vec3 u = normalize(vec3(.80, .30, .75)), v = normalize(cross(u, vec3(0., 1., 0.))); float k = 0.; for (int i = 0; i < 40; i++) { float a = (float(i) - 19.5)/19.5; vec3 p = uFo.xyz + u*a*.9 + v*.20*sin(a*17.)*exp(-a*a*3.2); k += alone(o, d, p, .014)*exp(-a*a*2.); } c += uCl*min(k, 7.)*.55*uFo.w; } return LONT; }',
    'void mezzo(vec3 p, inout vec3 em, inout vec3 ab){ float f = uLi.z, h = neb(p, uLi.x)*(1. - f)/(uLi.x*uLi.x) + neb(p, uLi.y)*f/(uLi.y*uLi.y); h *= .75 + .5*fbm2(p*5. + uT*.15); em = vec3(.16, .34, 1.05)*h*uLi.w; }',
    'float passo(vec3 p){ return .035 + .13*length(p)*.55; }'].join('\n');
  R3.bohr = function (A, s) {
    var T = A.T, R0 = 0.1222, U = quadro(A, F_BOHR, { uE: new T.Vector4(0, 0, 0, 0), uLi: new T.Vector4(3, 2, 0, 1), uFo: new T.Vector4(0, 0, 0, 0), uCl: new T.Color() }, 54, 6.2, { lim: [2.5, 24] }), sp = A.quadro(8.6, 0.5, 860), n0 = -1, dida = ''; sp.position.set(0, 5.1, 0.9); sp.rotation.x = PI / 2 - 0.3; A.S.vista.bersaglio.set(0, 0, 0); A.S.inquadra(12.6, -PI / 2, 0.92);
    return function () {
      var u = s.t % 5, l = K.bohrLambda(s.a, s.b), f = u < 2 ? 0 : u < 2.35 ? (u - 2) / 0.35 : 1, r = (s.a * s.a + (s.b * s.b - s.a * s.a) * f) * R0, a = s.t * (f < 1 ? 2.2 : 4), n = Object.keys(s.righe).length, d = (u - 2.2) * 2.4, on = u >= 2.2 && u < 4.8;
      U.uT.value = s.t; U.uE.value.set(r * Math.cos(a), r * Math.sin(a), r, a); U.uLi.value.set(s.a, s.b, f, s.a > 4 ? 5 : 3.4); U.uFo.value.set(0.5 + d * 0.80, 0.2 + 0.30 * d, 0.2 + 0.75 * d, on ? Math.min(1, (u - 2.2) * 4) * Math.min(1, (4.8 - u) * 1.5) : 0);
      if (on) { if (l >= 380 && l <= 750) U.uCl.value.copy(tinta(l)).multiplyScalar(2); else if (l < 380) U.uCl.value.setRGB(0.55, 0.45, 1.3); else U.uCl.value.setRGB(0.9, 0.08, 0.05); }
      var h = (l < 380 ? t('ultravioletto, qui in viola', 'ultraviolet, shown violet') : l > 750 ? t('infrarosso, qui in rosso cupo', 'infrared, shown dark red') : t('visibile', 'visible')); h = t('Le orbite di Bohr e, in azzurro, la nebbia di probabilità dell’orbitale più rotondo (l = n − 1). Luce: ', 'Bohr’s orbits and, in blue, the probability cloud of the roundest orbital (l = n − 1). Light: ') + h; if (h !== dida) A.S.didascalia.textContent = dida = h;
      if (n !== n0) { n0 = n; sp.disegna(function (q, W, H) { q.fillStyle = '#02060c'; q.fillRect(0, 0, W, H); q.strokeStyle = '#35577a'; q.strokeRect(1, 1, W - 2, H - 2); Object.keys(s.righe).forEach(function (k) { var v = s.righe[k]; if (v > 380 && v < 750) { q.fillStyle = luce(v); q.fillRect((v - 380) / 370 * W - 3, 4, 6, H - 8); } }); }); }
    };
  };

  /* ═══ LEAVITT e MAYOR: una stella con la sua superficie; per Leavitt la polvere attorno, per Mayor il pianeta ═══ */
  var F_STELLA = [
    'uniform vec4 uS, uP; uniform vec3 uK;',   /* uS = centro e raggio, uP = pianeta, uK = temperatura, luce, fase dell'eco */
    'float corpo(vec3 o, vec3 d, inout vec3 c){ vec3 w = o - uS.xyz; float s = sfera(w, d, uS.w), e = LONT; if (uP.w > 0.) e = sfera(o - uP.xyz, d, uP.w);',
    '  float b = -dot(w, d), q = b > 0. ? length(w + d*b)/uS.w : 99.; c += nl(uK.x*.66)*uK.y*(.30*exp(-max(0., q - 1.)*3.6) + .016/(q*q*.3 + .2))*smoothstep(.9, 1.05, q);',
    '  if (e < s) { vec3 p = o + d*e, n = (p - uP.xyz)/uP.w, l = normalize(uS.xyz - p); float di = dot(n, l), nv = max(0., -dot(n, d)), ba = sin(n.z*15. + 2.6*fbm2(n*vec3(2.5, 2.5, 6.) + uT*.05)); vec3 a = mix(vec3(.16, .085, .045), vec3(.40, .25, .14), .5 + .5*ba); c = a*nl(uK.x)*3.2*smoothstep(-.12, 1., di) + vec3(1.5, .28, .05)*.16*smoothstep(-.5, .9, di)*(.6 + .8*fbm2(n*4.)) + vec3(.9, .55, .3)*pow(1. - nv, 3.)*smoothstep(-.3, .5, di)*.9 + vec3(.05, .010, .004)*(.4 + fbm2(n*5.)); return e; }',
    '  if (s < LONT) { vec3 n = (o + d*s - uS.xyz)/uS.w; float mu = max(0., -dot(n, d)); c = foto(n, d, uK.x*.74, uP.w > 0. ? 15. : 6.5, uP.w > 0. ? .42 : .55, uT)*mix(vec3(.9, .42, .16), vec3(1.25, 1.12, .95), pow(mu, .6))*1.15*uK.y; } return s; }',
    /* polvere a strati: ogni strato si accende quando gli arriva la luce della stella, partita prima */
    'void mezzo(vec3 p, inout vec3 em, inout vec3 ab){ if (uP.w > 0.) return; vec3 q = p - uS.xyz; float r = length(q), n = fbm3(q*1.15 + 2.), m = fbm3(q*2.7 + 4.*n), de = smoothstep(.42, .78, n*.6 + m*.55)*smoothstep(1.3, 2.3, r)*smoothstep(5.4, 3.2, r); float f = fract(uK.z - r*.52), l = f < .25 ? f*4. : (1. - f)/.75; em = mix(vec3(.62, .26, .09), vec3(.50, .42, .38), m)*de*(.10 + 1.15*l*l)*3.0/(r*r*.45 + .5); ab = vec3(.30, .42, .62)*de*.55; }',
    'float passo(vec3 p){ return uP.w > 0. ? 20. : .15; }'].join('\n');
  R3.leavitt = function (A, s) {
    var T = A.T, U = quadro(A, F_STELLA, { uS: new T.Vector4(-1.5, 0, 0.2, 1), uP: new T.Vector4(0, 0, 0, 0), uK: new T.Vector3(5600, 1, 0) }, 76, 5.6, { lim: [4, 26] }), cu = A.linea(160, 0.028, new T.MeshBasicMaterial({ color: 0xffd24a })), pa = A.sfera(0.11, new T.MeshBasicMaterial({ color: 0xff8f6b })), p = [], dida = t('Una Cefeide: pulsa, e a ogni battito la luce attraversa la polvere attorno. L’eco si vede davvero attorno a RS Puppis; qui la polvere è disegnata.', 'A Cepheid: it pulses, and with every beat its light crosses the dust around it. The echo is really seen around RS Puppis; here the dust is drawn.');
    function lum(x) { x = ((x % 1) + 1) % 1; return x < 0.25 ? -0.5 + x / 0.25 : 0.5 - (x - 0.25) / 0.75; } for (var i = 0; i <= 150; i++) p.push([1.6 + i / 150 * 3.4, 0, lum(i / 50) * 1.2 - 2.1]); cu.traccia(p); A.S.vista.bersaglio.set(0, 0, 0); A.S.inquadra(11.5, -PI / 2, 1.35);
    return function (dt) { var per = 0.8 + s.P / 14, f = (s.t / per) % 1, b = lum(f), R = 1.05 * (0.7 + 0.5 * Math.log10(s.P)); U.uT.value += dt; U.uS.value.w = R * (1 - 0.12 * Math.cos(2 * PI * (f - 0.1))); U.uK.value.set(5600 + 800 * b, 1 + 0.55 * b, s.t / per); pa.position.set(1.6 + (f + 1) / 3 * 3.4, 0, b * 1.2 - 2.1); A.S.didascalia.textContent = dida; };
  };
  R3.mayor = function (A, s) {
    var T = A.T, U = quadro(A, F_STELLA, { uS: new T.Vector4(0, 0, 0, 1.25), uP: new T.Vector4(0, 0, 0, 0.2), uK: new T.Vector3(5790, 1, 0) }, 2, 0.01, { lim: [4, 26], glow: 0.6 }), or = A.linea(120, 0.008, new T.MeshBasicMaterial({ color: 0x3a5878 })), qu = A.quadro(5.4, 0.8, 540); qu.position.set(0, 0.5, 3.1); qu.rotation.x = PI / 2 - 0.2; A.S.vista.bersaglio.set(0, 0, 0.8); A.S.inquadra(11, -PI / 2, 1.18); or.visible = false;
    return function (dt) {
      var k = K.velRadiale(s.mp, s.Pd, 1.11), f = 2 * PI * s.t * 1.4 / s.Pd, r = 3.4 * Math.min(1, 0.5 + 0.5 * Math.cbrt(s.Pd * s.Pd) / 7.4), w = Math.min(0.5, 0.12 + s.mp * 0.3), vr = -k * Math.cos(f);
      /* nel riquadro noi siamo in basso: qui davanti, verso −y */
      U.uT.value += dt; U.uP.value.set(r * Math.cos(f), -r * Math.sin(f), 0, 0.20 + 0.12 * Math.cbrt(s.mp)); U.uS.value.set(-w * Math.cos(f), w * Math.sin(f), 0, 1.25); U.uK.value.set(5790, 1, 0);
      qu.disegna(function (q, W, H) { for (var i = 0; i < W; i += 6) { q.fillStyle = luce(430 + 230 * i / W); q.fillRect(i, 0, 7, H); } [0.12, 0.27, 0.45, 0.62, 0.8, 0.9].forEach(function (z) { q.fillStyle = '#05070f'; q.fillRect(W * z + vr / 9 - 3, 0, 6, H); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(W * z - 1, H - 14, 2, 14); }); });
    };
  };

  /* ═══ FEYNMAN: il ventaglio di tutte le strade. Il colore è la fase S/ħ = πy²; dove gira troppo in fretta le strade vicine
     si cancellano e la luce si spegne, al centro restano d'accordo ═══ */
  var F_FEY = [
    'uniform vec4 uPr; uniform vec3 uEl; const float XA = 4.3;',   /* uPr = strade accese, mezza larghezza · uEl = la particella */
    'vec3 tono(float f){ vec3 k = .5 + .5*cos(f + vec3(0., -2.094, 2.094)); return k*k*1.35 + .03; }',
    'float corpo(vec3 o, vec3 d, inout vec3 c){ c *= .7; for (int j = 0; j < 2; j++) { float z = j == 0 ? 1.2 : 1.2; if (j == 1) break; float s = (z - o.y)/(abs(d.y) < 1e-4 ? 1e-4 : d.y); if (s < 0.) break; vec3 p = o + d*s; float a = 1. - abs(p.x)/XA; if (a <= 0.) break; float y = (p.z - .5)/(.62*a); if (abs(y) > uPr.y || y < uPr.x) { } if (abs(y) <= uPr.y && y <= uPr.x) {',
    '    float f = 3.14159*y*y, pa = .07, fi = abs(fract(y/pa + .5) - .5)*pa*.62*a, lw = .004 + .0011*s*.5, li = smoothstep(lw*1.6, lw*.3, fi)*smoothstep(.0, .25, a), ac = 1./(1. + .55*y*y); c += tono(f)*(li*1.5 + .22)*(.10 + 1.1*ac*ac); c += vec3(1., .95, .85)*.35*exp(-y*y*9.)*smoothstep(0., .1, a); } }',
    '  c += vec3(1.9, 1.15, .28)*(alone(o, d, vec3(-XA, 1.2, .5), .035) + alone(o, d, vec3(XA, 1.2, .5), .035)) + vec3(1.5)*alone(o, d, uEl, .022); return LONT; }',
    'void mezzo(vec3 p, inout vec3 em, inout vec3 ab){ }', 'float passo(vec3 p){ return 1.; }'].join('\n');
  R3.feynman = function (A, s) {
    var T = A.T, n = 121, Ym = 4.2, H = new T.Color(), U = quadro(A, F_FEY, { uPr: new T.Vector4(0, Ym, 0, 0), uEl: new T.Vector3() }, 2, 0.01, { lim: [4, 26], glow: 0.55 }), Co = A.linea(n, 0.05, new T.MeshBasicMaterial({ color: 0xffffff })), so = A.freccia(0xffffff, 0.06), P = [[0, 0]], fa = [], sx = 0, sy = 0, i, k = 2.9;
    for (i = 0; i < n; i++) { var y = -Ym + 2 * Ym * i / (n - 1), f = PI * y * y; fa.push(f); sx += Math.cos(f) * 2 * Ym / n; sy += Math.sin(f) * 2 * Ym / n; P.push([sx, sy]); } function hue(f) { return H.setHSL((f % (2 * PI)) / (2 * PI), 0.85, 0.62).getHex(); }
    function X(p) { return [(p[0] - sx / 2) * k, -2.4, (p[1] - sy / 2) * k - 2.1]; } A.S.vista.bersaglio.set(0, 0, 0.1); A.S.inquadra(12.6, -PI / 2 + 0.25, 1.2);
    return function () { var q = Math.floor(Math.min(1, (s.p || 0) * 1.25) * n), z = [], i, u = s.t * 0.9 % 1, h = 1 - Math.abs(2 * u - 1), yy = -Ym + 2 * Ym * Math.min(1, q / (n - 1)); U.uPr.value.x = yy; for (i = 0; i <= Math.min(q + 1, n); i++) z.push(X(P[i])); Co.visible = z.length > 1; if (z.length > 1) Co.traccia(z, function (j) { return hue(fa[Math.min(n - 1, j)]); }); if (q >= n - 1) so.dai(X(P[0]), X(P[n])); else so.dai([0, 0, 0], [0, 0, 0]); if (q >= n - 1) yy = 0; U.uEl.value.set(-4.3 + 8.6 * u, 1.2, 0.5 + yy * 0.62 * h); };
  };
  /* ═══ PAULI: gli orbitali di vetro si riempiono a coppie ═══ */
  R3.pauli = function (A, s) {
    var T = A.T, OR = [['1s', 0], ['2s', 0], ['2p', 1], ['3s', 0], ['3p', 1], ['4s', 0], ['3d', 2], ['4p', 1], ['5s', 0], ['4d', 2], ['5p', 1]], H = 0.78, z0 = -3.9, p = [], i;
    for (i = 0; i <= 28; i++) { var h = i / 28; p.push(new T.Vector2(0.28 * Math.sqrt(Math.sin(PI * h)) * Math.pow(h, 0.55) * 1.15 + 1e-4, h)); }
    function vetro() { var m = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false }); m.onBeforeCompile = function (h) { h.fragmentShader = h.fragmentShader.replace('#include <dithering_fragment>', 'float bo = 1. - abs(dot(normal, normalize(vViewPosition))); gl_FragColor.rgb += vColor*(.38 + 1.3*bo*bo); gl_FragColor.a = clamp(.34 + .6*bo, 0., 1.);\n#include <dithering_fragment>'); }; return m; }
    var Sf = A.tanti(5, new T.SphereGeometry(0.27, 40, 28), vetro()), Lo = A.tanti(64, new T.LatheGeometry(p, 28), vetro()), An = A.tanti(2, new T.TorusGeometry(0.17, 0.05, 16, 48), vetro()), E = A.tanti(60, new T.SphereGeometry(1, 24, 16), A.mat(0xffffff, { emissive: 0x333333, roughness: 0.2 })), Fr = A.tanti(60, new T.ConeGeometry(0.5, 1, 24), A.mat(0xffffff, { emissive: 0x222222 })), Y = new T.Vector3(0, 1, 0), su = qua(0, 0, 1), gi = qua(0, 0, -1);
    function qua(x, y, z) { return new T.Quaternion().setFromUnitVectors(Y, new T.Vector3(x, y, z).normalize()); } [Sf, Lo, An].forEach(function (m) { m.renderOrder = 6; m.userData.ombra = false; });
    var D = { 0: [[]], 1: [[[1, 0, 0]], [[0, 1, 0]], [[0, 0, 1]]], 2: [[[1, 0, 1], [1, 0, -1]], [[1, 1, 0], [1, -1, 0]], [[0, 1, 1], [0, 1, -1]], [[1, 0, 0], [0, 1, 0]], [[0, 0, 1]]] }, lob = D[2].concat(D[1]).map(function (o) { return o.map(function (v) { return [qua(v[0], v[1], v[2]), qua(-v[0], -v[1], -v[2])]; }); });
    OR.forEach(function (k, i) { A.etichetta(k[0], -2.75, 0, z0 + i * H, 0.36, '#9fb3c8'); }); A.S.vista.bersaglio.set(-0.15, 0, 0); A.S.inquadra(11.2, -PI / 2 + 0.32, 1.25);
    return function () {
      var o = s.no ? { '1s': s.Z } : K.config(s.Z), fa = Math.floor(s.t * 9), cs = 0, cl = 0, ca = 0, e = 0;
      OR.forEach(function (k, i) {
        var m = 2 * k[1] + 1, n = o[k[0]] || 0, z = z0 + i * H, j, a = n ? '#4f93ff' : '#33465c', b = n ? '#b98cff' : '#33465c';
        for (j = 0; j < m; j++) { var x = -1.9 + j * 0.95; if (!k[1]) { Sf.dai(cs++, x, 0, z, 1, a); continue; } var g1 = lob[k[1] === 2 ? j : 5 + j]; g1.forEach(function (c, u) { var pr = k[1] === 1; Lo.dai(cl++, x, 0, z, 0.38, u ? b : a, c[0]); Lo.dai(cl++, x, 0, z, 0.38, pr ? b : u ? b : a, c[1]); }); if (k[1] === 2 && j === 4) An.dai(ca++, x, 0, z, 1, b); }
        for (j = 0; j < n && e < 60; j++) { if (fa-- <= 0) break; if (s.no) { var r = 0.05 + 0.16 * Math.sqrt(j), f = j * 2.39996; E.dai(e, -1.9 + r * Math.cos(f) * 0.9, -0.1 - 0.05 * (j % 3), z + r * Math.sin(f) * 0.5, 0.075, '#ff6a55'); Fr.via(e++); continue; } var s1 = j < m, xx = -1.9 + (j % m) * 0.95 + (s1 ? -0.1 : 0.1); E.dai(e, xx, -0.05, z, 0.062, s1 ? '#5eead4' : '#ff8f6b'); Fr.dai(e++, xx, -0.05, z + (s1 ? 0.15 : -0.15), 0.15, s1 ? '#d8fff8' : '#ffd9cc', s1 ? su : gi); }
      });
      for (i = e; i < 60; i++) { E.via(i); Fr.via(i); } [Sf, Lo, An, E, Fr].forEach(function (m) { m.fatto(); });
    };
  };

  /* ═══ KREBS: gli otto intermedi come molecole. Forme calcolate con RDKit 2026.09 (campo MMFF94, la più stabile di 60); i primi
     atomi sono i carboni, nell'ordine di K.giroKrebs. Del succinil-CoA si vede solo l'inizio: lo zolfo, poi il resto del coenzima ═══ */
  var MOL = [['CCCCCCOOOOOOOHHHHH',[-0.52,1.7,-0.55,0.02,0.43,0.15,1.49,0.36,-0.29,2.26,-0.87,0.21,-0.75,-0.86,-0.19,-2.26,-0.89,0.04,-0.31,2.79,0.06,-1.09,1.51,-1.66,-0.02,0.65,1.56,2.37,-0.97,1.46,2.7,-1.63,-0.7,-2.86,-1.84,-0.54,-2.74,0.02,0.77,-0.95,0.76,1.82,1.56,0.4,-1.39,2.04,1.24,0.09,-0.57,-1.12,-1.25,-0.35,-1.69,0.41],[6,0,0,7,0,1,1,8,1,2,2,3,3,9,3,10,1,4,4,5,5,11,5,12,8,13,2,14,2,15,4,16,4,17]],['CCCCCCOOOOOOOHHHHH',[-0.56,1.72,-0.4,-0.08,0.37,0.19,1.33,0.12,-0.37,1.97,-1.19,0.12,-1.06,-0.74,-0.19,-2.49,-0.6,0.36,-0.88,1.71,-1.62,-0.55,2.68,0.42,2.21,1.16,0.06,1.86,-1.44,1.35,2.56,-1.86,-0.79,-2.62,0.12,1.39,-3.36,-1.25,-0.28,-0.04,0.47,1.28,1.32,0.13,-1.46,2.2,1.18,1.03,-1.12,-0.84,-1.28,-0.7,-1.71,0.18],[6,0,0,7,0,1,1,2,2,8,2,3,3,9,3,10,1,4,4,5,5,11,5,12,1,13,2,14,8,15,4,16,4,17]],['CCCCCOOOOOHHHH',[-0.11,-0.73,0.06,-1.08,0.37,-0.3,-2.53,0.25,0.08,1.32,-0.42,-0.35,2.05,0.66,0.46,-0.81,1.39,-0.91,-2.85,-0.82,0.68,-3.28,1.22,-0.25,1.46,1.08,1.5,3.17,1.0,-0.02,-0.44,-1.64,-0.45,-0.17,-0.91,1.14,1.92,-1.33,-0.25,1.35,-0.13,-1.41],[0,1,1,5,1,2,2,6,2,7,0,3,3,4,4,8,4,9,0,10,0,11,3,12,3,13]],['CCCCOSOOHHHH',[-1.53,-0.54,-0.36,-0.68,0.57,0.23,0.77,0.53,-0.24,1.63,-0.61,0.31,-1.14,-1.32,-1.23,-3.16,-0.61,0.31,2.78,-0.69,-0.23,1.13,-1.32,1.22,-1.13,1.52,-0.07,-0.72,0.51,1.33,1.25,1.47,0.07,0.8,0.49,-1.33],[4,0,0,5,0,1,1,2,2,3,3,6,3,7,1,8,1,9,2,10,2,11]],['CCCCOOOOHHHH',[-1.62,-0.58,0.29,-0.72,0.54,-0.24,0.72,0.54,0.24,1.62,-0.58,-0.29,-2.76,-0.64,-0.27,-1.15,-1.3,1.21,1.15,-1.3,-1.21,2.76,-0.64,0.27,-0.74,0.51,-1.34,-1.19,1.48,0.05,0.74,0.51,1.34,1.19,1.48,-0.05],[4,0,0,5,0,1,1,2,2,3,3,6,3,7,1,8,1,9,2,10,2,11]],['CCCCOOOOHH',[-1.97,-0.1,0.0,-0.52,0.42,0.0,0.52,-0.42,-0.0,1.97,0.1,-0.0,-2.84,0.82,-0.0,-2.13,-1.35,0.0,2.13,1.35,0.0,2.84,-0.82,-0.0,-0.36,1.49,0.0,0.36,-1.49,-0.0],[4,0,0,5,0,1,1,2,2,3,3,6,3,7,1,8,2,9]],['CCCCOOOOOHHHH',[-1.8,-0.61,-0.16,-0.53,0.25,-0.15,0.76,-0.53,0.09,2.07,0.24,-0.13,-2.83,0.0,-0.57,-1.69,-1.8,0.24,-0.68,1.2,0.91,3.11,-0.43,0.11,1.96,1.44,-0.51,-0.47,0.8,-1.09,-1.47,1.73,0.71,0.78,-0.9,1.13,0.79,-1.4,-0.57],[4,0,0,5,0,1,1,6,1,2,2,3,3,7,3,8,1,9,6,10,2,11,2,12]],['CCCCOOOOOHH',[-2.01,-0.0,0.0,-0.58,-0.48,0.0,0.54,0.52,-0.0,1.9,-0.18,-0.0,-2.17,1.25,0.0,-2.89,-0.91,-0.0,-0.46,-1.69,0.0,2.38,-0.42,-1.14,2.38,-0.42,1.14,0.46,1.16,0.89,0.46,1.16,-0.89],[4,0,0,5,0,1,1,6,1,2,2,3,3,7,3,8,2,9,2,10]]];
  K.molKrebs = MOL;
  R3.krebs = function (A, s) {
    var T = A.T, R = 3.05, CO = { C: '#4a5464', O: '#ff4b3e', H: '#eef3f8', S: '#f6c834' }, RA = { C: 0.36, O: 0.34, H: 0.22, S: 0.46 }, na = 0, nb = 0, C = new T.Color(), gr = new T.Color(CO.C), gia = new T.Color('#ffc21a'), bo = {}, tm = 0; MOL.forEach(function (m) { na += m[0].length; nb += m[2].length / 2; });
    var lu = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08 }), At = A.tanti(na + 20, new T.SphereGeometry(1, 32, 22), lu), Bo = A.segmenti(nb + 20, lu), an = function (k) { return PI / 2 - (k + 0.5) * PI / 4; }; senza(At); senza(Bo);
    var v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), et = K.CIC.map(function (c, i) { var a = an(i); return A.etichetta(t(c[0], c[1]), (R + 1.35) * Math.cos(a), (R + 0.95) * Math.sin(a), 0.6, 0.29, '#dbe6f2'); }), sc = A.etichetta('CoA', 0, 0, 0, 0.2, '#f6c834'), st = A.metti(new T.Group()), ac = A.etichetta(t('+ acetil-CoA', '+ acetyl-CoA'), 1.15, 4.35, 0.9, 0.26, '#ffd24a');
    ['NADH', 'CO₂', 'GTP', 'FADH₂'].forEach(function (n) { bo[n] = [0, 1, 2].map(function () { var b = A.etichetta(n, 0, 0, 0, 0.32, n === 'CO₂' ? '#c9d4e0' : '#7ee787'); b.visible = false; return b; }); });
    [PI / 4, -PI / 4].forEach(function (a) { var o = new T.Mesh(new T.BoxGeometry(0.8, 0.13, 0.13), A.mat(0xff5a3c, { emissive: 0x5a1408 })); o.rotation.z = a; st.add(o); }); st.position.set(R * Math.cos(an(4.5)), R * Math.sin(an(4.5)), 0.5); A.S.inquadra(11.2, -PI / 2, 0.55);
    /* una molecola al posto giusto: k = ångström → scena */
    function metti(i, c, x, y, z, k, ma, luce1) {
      var m = MOL[i], P = [], j, n = m[0].length; for (j = 0; j < n; j++) { v.set(m[1][3 * j], m[1][3 * j + 1], m[1][3 * j + 2]).applyQuaternion(q).multiplyScalar(k); P.push([v.x + x, v.y + y, v.z + z]); var el = m[0][j], w = el === 'C' ? ma[j] || 0 : 0; C.set(CO[el]); if (w > 0.01) C.copy(gr).lerp(gia, 0.25 + 0.75 * w); if (!luce1) C.multiplyScalar(0.72); At.dai(c[0]++, P[j][0], P[j][1], P[j][2], RA[el] * k * (w > 0.01 ? 1.18 : 1), C); }
      for (j = 0; j < m[2].length; j += 2) Bo.dai(c[1]++, P[m[2][j]], P[m[2][j + 1]], 0.13 * k, luce1 ? 0xb9c6d4 : 0x7b8794); return P;
    }
    return function (dt) {
      tm += Math.min(0.05, dt || 0); var f = Math.min(7, Math.floor(s.f)), c = [0, 0], i, pr = s.gi === 0 ? 1 : 0, S = null; for (i = 0; i < 8; i++) { var a = an(i); q.setFromEuler(e.set(0.35 * Math.sin(tm * 0.5 + i), 0.35 * Math.cos(tm * 0.4 + i), a - PI / 2)); var P = metti(i, c, R * Math.cos(a), R * Math.sin(a), 0, s.bl && i === 4 ? 0.25 + Math.min(0.1, s.acc * 0.01) : i === f ? 0.30 : 0.25, [], i === f); if (i === 3) S = P[MOL[3][0].indexOf('S')]; et[i].material.opacity = i === f ? 1 : 0.55; }
      q.setFromEuler(e.set(0.5 * Math.sin(tm * 0.6), 0.5 * Math.cos(tm * 0.45), 0.15 * Math.sin(tm * 0.3))); metti(f, c, 0, 0, 0.5, 0.62, K.marcaKrebs(f, s.o, pr), true); for (i = c[0]; i < na + 20; i++) At.via(i); for (i = c[1]; i < nb + 20; i++) Bo.via(i); At.fatto(); Bo.fatto(); if (S) sc.position.set(S[0], S[1] - 0.24, S[2] + 0.1);
      st.visible = !!s.bl; ac.material.opacity = s.f < 0.9 ? 1 : 0.35; var us = { NADH: 0, 'CO₂': 0, GTP: 0, 'FADH₂': 0 }; Object.keys(bo).forEach(function (k) { bo[k].forEach(function (b) { b.visible = false; }); });
      s.bo.forEach(function (b) { var o = bo[b[1]][us[b[1]]++]; if (!o) return; var h = an(b[0]), r = R * (0.72 + b[2] * 0.22); o.visible = true; o.position.set(r * Math.cos(h), r * Math.sin(h), 0.8 + b[2] * 1.3); o.material.opacity = Math.max(0, 1 - b[2] / 1.6); });
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
