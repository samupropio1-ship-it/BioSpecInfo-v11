/* ═══════════════════════════════════════════════════════════════════════════
   bsi-oltre-gl.js — 🌌 Oltre il visibile: le scene sulla scheda grafica
   BioSpecInfo · © Samuele Pio Provenzano

   Una sola grafica 3D per tutte (i browser ne concedono poche), disegnata fuori
   schermo e incollata nella tela della scena. Tre programmi:
   · la superficie di Calabi–Yau: vertici in quattro dimensioni, proiezione,
     luce e profondità calcolate dalla scheda grafica;
   · gli anelli di Hopf come tubi veri: la formula della fibra sta nel programma;
   · il wormhole: per simmetria il destino di un raggio dipende solo dall'angolo
     con l'asse. Si integrano 384 raggi per fotogramma (K.tavola) e ogni punto
     dello schermo legge la tabella, invece di fare 320 passi per conto suo.
     Vicino al bordo della bocca l'angolo cresce come un logaritmo: la tabella è
     fitta in ln|ψ − ψ_c|, dove la curva è quasi una retta.
   Senza WebGL ogni scena usa il suo disegno a mano di prima.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var OL = g.BSIOltre, D = g.document; if (!OL || !D) return;
  var K = OL.K, PI = Math.PI, N = 192, L0 = Math.log(1e-6), L1 = Math.log(PI), C = null, G = null, PR = {}, BU = {}, provato = 0, MORTO = false;

  /* ── la tabella dei raggi: due righe (chi sta sotto e sopra l'angolo critico) di N valori ── */
  K.critico = function (l) { return l >= 0 ? K.bocca(l) : PI - K.bocca(l); };
  K.tavola = function (l, T) { T = T || new Float32Array(N * 2 * 4); var c = K.critico(l); for (var r = 0; r < 2; r++) for (var i = 0; i < N; i++) { var d = Math.exp(L0 + (L1 - L0) * i / (N - 1)), an = r ? c + d : c - d; an = Math.max(1e-7, Math.min(PI - 1e-7, an)); T[(r * N + i) * 4] = corto(l, PI - an); } return T; };
  function corto(l, ps) { var h = Math.sqrt(1 + l * l) * Math.sin(ps), p = Math.cos(ps), f = 0, h2 = h * h; for (var i = 0; i < 1500; i++) { var z = 1 + l * l, s = 0.06 * Math.max(1, Math.sqrt(z) * 0.5), lm = l + p * s / 2, pm = p + h2 * l / (z * z) * s / 2, zm = 1 + lm * lm; f += h / zm * s; l += pm * s; p += h2 * lm / (zm * zm) * s; if (Math.abs(l) > 40 && l * p > 0) break; } return f + Math.asin(Math.min(1, h / Math.sqrt(1 + l * l))); }
  /** lo stesso conto che fa la scheda grafica: angolo d'uscita per lo sguardo `an` (0 = avanti) */
  K.leggi = function (T, l, an) { var c = K.critico(l), d = an - c, r = d < 0 ? 0 : 1, x = Math.max(0, Math.min(N - 1.001, (Math.log(Math.max(1e-6, Math.abs(d))) - L0) / (L1 - L0) * (N - 1))), i = Math.floor(x), a = T[(r * N + i) * 4], b = T[(r * N + i + 1) * 4]; return { lato: r ? 1 : -1, fi: a + (b - a) * (x - i) }; };

  /* ── la grafica, una per tutte ── */
  function apri() {
    if (G && !G.isContextLost()) return G; if (MORTO || provato > 4) return null; provato++; PR = {}; BU = {};
    try { C = D.createElement('canvas'); G = C.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }) || C.getContext('experimental-webgl', { alpha: true, preserveDrawingBuffer: true }); } catch (e) { G = null; }
    if (!G) { MORTO = true; return null; } G.getExtension('OES_standard_derivatives'); return G;
  }
  function programma(id, vs, fs, uni) {
    if (PR[id]) return PR[id]; function sh(t, x) { var s = G.createShader(t); G.shaderSource(s, x); G.compileShader(s); if (!G.getShaderParameter(s, G.COMPILE_STATUS)) throw new Error(id + ': ' + G.getShaderInfoLog(s)); return s; }
    var p = G.createProgram(); G.attachShader(p, sh(G.VERTEX_SHADER, vs)); G.attachShader(p, sh(G.FRAGMENT_SHADER, fs)); G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) throw new Error(id + ': ' + G.getProgramInfoLog(p)); var u = {}; uni.forEach(function (k) { u[k] = G.getUniformLocation(p, k); }); return (PR[id] = { p: p, u: u });
  }
  function prepara(w, h) { if (C.width !== w || C.height !== h) { C.width = w; C.height = h; } G.viewport(0, 0, w, h); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); G.disable(G.BLEND); }
  function attributi(p, L, passo) { for (var i = 0; i < 8; i++) G.disableVertexAttribArray(i); var o = 0; L.forEach(function (a) { var k = G.getAttribLocation(p, a[0]); if (k >= 0) { G.enableVertexAttribArray(k); G.vertexAttribPointer(k, a[1], G.FLOAT, false, passo * 4, o * 4); } o += a[1]; }); }
  /* un disegno: se qualcosa non va si rinuncia per sempre e la scena torna al disegno a mano */
  function prova(f) { if (!apri()) return null; try { f(); return C; } catch (e) { MORTO = true; if (g.console) console.warn('grafica 3D', e.message); return null; } }
  var LUCE = 'vec3 hsl(float h, float s, float l){ vec3 k = mod(vec3(0., 8., 4.) + h / 30., 12.); return l - s * min(l, 1. - l) * clamp(min(k - 3., 9. - k), -1., 1.); } vec3 illumina(vec3 c, vec3 n, float w){ n = normalize(n); if (n.z < 0.) n = -n; float d = max(0., dot(n, normalize(vec3(-.4, .7, .75)))), r = max(0., dot(n, normalize(vec3(.8, -.2, .5)))), s = pow(max(0., dot(n, normalize(vec3(-.2, .4, 1.)))), 42.), o = pow(1. - n.z, 2.5); return c * (.2 + .8 * d + .25 * r) * mix(.62, 1.08, clamp(w * .35 + .5, 0., 1.)) + vec3(.55) * s + c * .5 * o; }';

  /* ── Calabi–Yau ── */
  var CX = 26, CY = 20;
  function meshCalabi(n, x) {
    var k = n + '|' + x.toFixed(3); if (BU.ca && BU.ca.k === k) return BU.ca; var A = new Float32Array(n * n * (CX + 1) * (CY + 1) * 15), o = 0, e = 0.004;
    function u2(u) { u = Math.max(0, Math.min(1, u)); var v = 2 * u - 1; return x * (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 2.2); } function v2(v) { v = Math.max(0, Math.min(1, v)); var a = Math.pow(v, 1.9), b = Math.pow(1 - v, 1.9); return PI / 2 * a / (a + b); }
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) for (var i = 0; i <= CX; i++) for (var j = 0; j <= CY; j++) { var U = i / CX, V = j / CY, z = K.cy(n, a, b, u2(U), v2(V)), p = K.cy(n, a, b, u2(U + e), v2(V)), m = K.cy(n, a, b, u2(U - e), v2(V)), r = K.cy(n, a, b, u2(U), v2(V + e)), s = K.cy(n, a, b, u2(U), v2(V - e)); A[o++] = z[0][0]; A[o++] = z[1][0]; A[o++] = z[0][1]; A[o++] = z[1][1]; [[p, m], [r, s]].forEach(function (w) { A[o++] = (w[0][0][0] - w[1][0][0]) * 100; A[o++] = (w[0][1][0] - w[1][1][0]) * 100; A[o++] = (w[0][0][1] - w[1][0][1]) * 100; A[o++] = (w[0][1][1] - w[1][1][1]) * 100; }); A[o++] = (a * 360 / n + b * 44) % 360; A[o++] = U; A[o++] = V; }
    if (!BU.ca) { BU.ca = { v: G.createBuffer(), i: G.createBuffer(), l: G.createBuffer() }; var I = [], Q = CY + 1; for (i = 0; i < CX; i++) for (j = 0; j < CY; j++) { var q = i * Q + j; I.push(q, q + Q, q + 1, q + 1, q + Q, q + Q + 1); } G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, BU.ca.i); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), G.STATIC_DRAW); BU.ca.n = I.length; I = []; for (i = 0; i <= CX; i++) for (j = 0; j < CY; j++) if (i % 2 === 0) I.push(i * Q + j, i * Q + j + 1); for (j = 0; j <= CY; j += 2) for (i = 0; i < CX; i++) I.push(i * Q + j, (i + 1) * Q + j); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, BU.ca.l); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), G.STATIC_DRAW); BU.ca.m = I.length; }
    BU.ca.k = k; G.bindBuffer(G.ARRAY_BUFFER, BU.ca.v); G.bufferData(G.ARRAY_BUFFER, A, G.STATIC_DRAW); return BU.ca;
  }
  function calabi(w, h, o) { return prova(function () {
    var P = programma('calabi', 'attribute vec4 a, tu, tv; attribute float hu; attribute vec2 uv; uniform float al, gi, S, li; uniform vec2 R; varying vec3 n; varying float vh, vw; varying vec2 vu; vec3 pr(vec4 p){ return vec3(p.x, p.y, cos(al) * p.z + sin(al) * p.w); } vec3 ro(vec3 p){ float c = cos(gi), s = sin(gi); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); return vec3(p.x, p.y * .9004 - p.z * .435, p.z * .9004 + p.y * .435); } void main(){ vec3 p = ro(pr(a)); n = cross(ro(pr(tu)), ro(pr(tv))); if (length(n) < 1e-5) n = vec3(0., 0., 1.); n = normalize(n); vh = hu; vu = uv; vw = p.z; float q = 5. - p.z; gl_Position = vec4(p.x * S * 10. / R.x, p.y * S * 10. / R.y, (-p.z * .25 - li) * q, q); }',
      'precision highp float; varying vec3 n; varying float vh, vw; varying vec2 vu; uniform float li, fi; ' + LUCE + ' void main(){ if (li > 0.) { gl_FragColor = fi > 0. ? vec4(hsl(vh, .8, .66), 1.) : vec4(.02, .03, .08, 1.) * .55; return; } gl_FragColor = vec4(illumina(hsl(vh, .72, .5), n, vw), 1.); }', ['al', 'gi', 'S', 'R', 'li', 'fi']);
    prepara(w, h); var M = meshCalabi(o.n, o.x); G.useProgram(P.p); G.enable(G.DEPTH_TEST); G.bindBuffer(G.ARRAY_BUFFER, M.v); G.uniform1f(P.u.al, o.al); G.uniform1f(P.u.gi, o.gi); G.uniform1f(P.u.S, o.S); G.uniform2f(P.u.R, o.W, o.H); G.uniform1f(P.u.fi, o.filo ? 1 : 0);
    var L = [['a', 4], ['tu', 4], ['tv', 4], ['hu', 1], ['uv', 2]], NV = (CX + 1) * (CY + 1); for (var z = o.filo ? 1 : 0; z < 2; z++) { G.uniform1f(P.u.li, z ? 0.0012 : 0); if (z && !o.filo) { G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA); } G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, z ? M.l : M.i); for (var k = 0; k < o.n * o.n; k++) { var of = k * NV * 60; for (var i = 0, q = 0; i < L.length; i++) { var at = G.getAttribLocation(P.p, L[i][0]); if (at >= 0) { G.enableVertexAttribArray(at); G.vertexAttribPointer(at, L[i][1], G.FLOAT, false, 60, of + q * 4); } q += L[i][1]; } G.drawElements(z ? G.LINES : G.TRIANGLES, z ? M.m : M.n, G.UNSIGNED_SHORT, 0); } }
  }); }

  /* ── Hopf ── */
  var HU = 220, HA = 10;
  function hopf(w, h, o) { return prova(function () {
    var P = programma('hopf', 'attribute vec2 a; uniform float th, ph, gi, S, ra; uniform vec2 R; varying vec3 n; varying float vw; vec3 fi(float u){ float A = cos(th * .5), B = sin(th * .5); vec4 v = vec4(A * cos(u + ph), A * sin(u + ph), B * cos(u), B * sin(u)); return v.xyz / (1.0001 - v.w); } vec3 ro(vec3 p){ float c = cos(gi), s = sin(gi); vec2 q = vec2(p.x * c + p.y * s, -p.x * s + p.y * c); return vec3(q.x, p.z * .8776 - q.y * .4794, -(q.y * .8776 + p.z * .4794)); } void main(){ float u = a.x * 6.2831853; vec3 p = fi(u), t = normalize(fi(u + .01) - fi(u - .01)), k = cross(t, normalize(p + vec3(1e-4))); if (length(k) < 1e-3) k = cross(t, vec3(0., 0., 1.)); k = normalize(k); vec3 m = cross(t, k), r = k * cos(a.y * 6.2831853) + m * sin(a.y * 6.2831853); p = ro(p + r * ra * (.6 + .4 * length(p))); n = ro(r); vw = p.z * .3; float z = clamp(p.z, -60., 5.6), q = 7. - z; gl_Position = vec4(p.x * S * 14. / R.x, (p.y * S * 14. + .1 * R.y * q) / R.y, (-z / 70.) * q, q); }',
      'precision highp float; varying vec3 n; varying float vw; uniform vec3 co; uniform float bi; ' + LUCE + ' void main(){ gl_FragColor = vec4(bi > 0. ? mix(vec3(.75), illumina(vec3(1.), n, vw), .6) : illumina(co, n, vw), 1.); }', ['th', 'ph', 'gi', 'S', 'ra', 'R', 'co', 'bi']);
    if (!BU.ho) { var V = [], I = []; for (var i = 0; i <= HU; i++) for (var j = 0; j <= HA; j++) V.push(i / HU, j / HA); for (i = 0; i < HU; i++) for (j = 0; j < HA; j++) { var q = i * (HA + 1) + j; I.push(q, q + HA + 1, q + 1, q + 1, q + HA + 1, q + HA + 2); } BU.ho = { v: G.createBuffer(), i: G.createBuffer(), n: I.length }; G.bindBuffer(G.ARRAY_BUFFER, BU.ho.v); G.bufferData(G.ARRAY_BUFFER, new Float32Array(V), G.STATIC_DRAW); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, BU.ho.i); G.bufferData(G.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), G.STATIC_DRAW); }
    prepara(w, h); G.useProgram(P.p); G.enable(G.DEPTH_TEST); G.bindBuffer(G.ARRAY_BUFFER, BU.ho.v); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, BU.ho.i); attributi(P.p, [['a', 2]], 2); G.uniform1f(P.u.gi, o.gi); G.uniform1f(P.u.S, o.S); G.uniform2f(P.u.R, o.W, o.H);
    o.anelli.forEach(function (a) { G.uniform1f(P.u.th, a[0]); G.uniform1f(P.u.ph, a[1]); G.uniform1f(P.u.bi, a[2] == null ? 1 : 0); G.uniform1f(P.u.ra, a[2] == null ? 0.045 : 0.024); var c = a[2] == null ? [1, 1, 1] : rgb(a[2]); G.uniform3f(P.u.co, c[0], c[1], c[2]); G.drawElements(G.TRIANGLES, BU.ho.n, G.UNSIGNED_SHORT, 0); });
  }); }
  function rgb(h) { return [0, 8, 4].map(function (n) { var k = (n + h / 30) % 12; return 0.56 - 0.82 * 0.44 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }); }

  /* ── il wormhole con la tabella ── */
  var TA = null;
  function nave(w, h, l, y) {
    if (!apri()) return null; if (!G.getExtension('OES_texture_float')) return null;
    return prova(function () {
      var P = programma('nave', 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }', 'precision highp float; varying vec2 v; uniform float A, Y, C, CR; uniform sampler2D T; ' +
    'float ca(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }' +
    'float no(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(ca(i), ca(i+vec3(1,0,0)), f.x), mix(ca(i+vec3(0,1,0)), ca(i+vec3(1,1,0)), f.x), f.y), mix(mix(ca(i+vec3(0,0,1)), ca(i+vec3(1,0,1)), f.x), mix(ca(i+vec3(0,1,1)), ca(i+vec3(1,1,1)), f.x), f.y), f.z); }' +
    'float fb(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * no(p); p = p * 2.03 + 7.1; a *= .5; } return s; }' +
    'vec3 st(vec3 d, float k){ vec3 q = d * k, i = floor(q); float h = ca(i); vec3 c = i + .5 + (vec3(ca(i + 5.), ca(i + 9.), ca(i + 13.)) - .5) * .6; float r = length(q - c); return h > .86 ? mix(vec3(1., .8, .6), vec3(.7, .85, 1.), ca(i + 3.)) * smoothstep(.16, .0, r) * (.4 + 1.6 * ca(i + 21.)) : vec3(0.); }' +
    'vec3 cielo(vec3 d, float lato){ vec3 c = st(d, 34.) + .7 * st(d, 61.); if (lato > 0.) { float b = exp(-pow(d.y * 2.6 + .5 * d.x, 2.) * 2.2), n = fb(d * 3.1); c += b * vec3(.42, .5, .72) * (.25 + n) - b * vec3(.3, .28, .25) * smoothstep(.45, .75, fb(d * 6.)); c += vec3(.015, .02, .045); } else { float n = fb(d * 2.2 + 3.), m = fb(d * 4.3 - n * 2.); c += vec3(.75, .28, .16) * smoothstep(.4, .85, n) + vec3(.45, .2, .5) * smoothstep(.45, .9, m) + vec3(.05, .015, .03); vec3 u = normalize(vec3(-.25, .3, -.92)); float s = dot(d, u); c += vec3(1., .72, .4) * (smoothstep(.9935, .9945, s) + .5 * pow(max(s, 0.), 260.)); } return max(c, 0.); }' +
        'void main(){ vec3 d = normalize(vec3(v.x * A, v.y, 1.25)); float cy = cos(Y), sy = sin(Y); d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy); float an = acos(clamp(d.z, -1., 1.)), k = an - CR, x = clamp((log(max(1e-6, abs(k))) - (-13.815511)) / 14.960240, 0., .99999) * 191., i = floor(x), r = k < 0. ? .25 : .75; float a = texture2D(T, vec2((i + .5) / 192., r)).r, b = texture2D(T, vec2((i + 1.5) / 192., r)).r, g = mix(a, b, x - i); vec3 e = length(d.xy) > 1e-5 ? vec3(normalize(d.xy), 0.) : vec3(1., 0., 0.); vec3 o = vec3(0., 0., k < 0. ? 1. : -1.) * cos(g) + e * sin(g); vec3 c = cielo(normalize(o), k < 0. ? -1. : 1.); gl_FragColor = vec4(pow(c * C, vec3(.85)), 1.); }', ['A', 'Y', 'C', 'CR', 'T']);
      if (!BU.na) { BU.na = { v: G.createBuffer(), t: G.createTexture() }; G.bindBuffer(G.ARRAY_BUFFER, BU.na.v); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); BU.na.l = null; }
      prepara(w, h); G.disable(G.DEPTH_TEST); G.useProgram(P.p); G.bindBuffer(G.ARRAY_BUFFER, BU.na.v); attributi(P.p, [['a', 2]], 2); G.activeTexture(G.TEXTURE0); G.bindTexture(G.TEXTURE_2D, BU.na.t);
      if (BU.na.l !== l) { TA = K.tavola(l, TA); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, N, 2, 0, G.RGBA, G.FLOAT, TA); [G.TEXTURE_MIN_FILTER, G.TEXTURE_MAG_FILTER].forEach(function (f) { G.texParameteri(G.TEXTURE_2D, f, G.NEAREST); }); [G.TEXTURE_WRAP_S, G.TEXTURE_WRAP_T].forEach(function (f) { G.texParameteri(G.TEXTURE_2D, f, G.CLAMP_TO_EDGE); }); BU.na.l = l; }
      G.uniform1i(P.u.T, 0); G.uniform1f(P.u.A, w / h); G.uniform1f(P.u.Y, y); G.uniform1f(P.u.C, 1.15); G.uniform1f(P.u.CR, K.critico(l)); G.drawArrays(G.TRIANGLES, 0, 3);
    });
  }
  OL.GL = { calabi: calabi, hopf: hopf, nave: nave, viva: function () { return !!apri(); }, tela: function () { return C; } };
})(typeof window !== 'undefined' ? window : globalThis);
