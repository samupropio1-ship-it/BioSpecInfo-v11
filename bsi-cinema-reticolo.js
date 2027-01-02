/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-reticolo.js — 🧊 Migliaia di sfere su una griglia, una per casella (v372)
   Il raggio cammina di casella in casella e incontra sfere esatte, senza poligoni. Serve a due scene:
   gli atomi di un solido che vibrano (spostamento per atomo) e gli stati di moto di un gas quantistico
   (luce per stato). Ogni casella ha una riga di colore: dx, dy, dz e il quarto numero (−1 = vuota).
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var C = g.BSICinema; if (!C) return;
  function frag(comune) {
    return [comune,
      'uniform sampler2D uGr; uniform vec3 uCa, uCb; uniform float uLa, uRa, uMe, uLu, uTg, uNu, uRn; const vec3 KL = vec3(.398, .352, .847); const float G = float(NG);',
      'vec4 cas(vec3 c){ return texture2D(uGr, vec2((c.x + c.z*G + .5)/(G*G), (c.y + .5)/G)); }',
      'bool tolta(vec3 c){ if (uTg < .5) return false; vec3 q = c - (G - 1.)*.5; return q.x > .25 && q.y < -.25 && q.z > .25; }',
      /* legami del diamante: mezzo legame per atomo, dal centro allo spigolo della sua casella, che è a metà strada dal vicino */
      '#ifdef LEG\n vec3 nLe; float leg(vec3 o, vec3 d, vec3 c, vec3 m, vec4 w){ float t = LONT, se = mod(c.x, 2.) < .5 ? 1. : -1.; for (int i = 0; i < 4; i++) { vec3 e = se*(i == 0 ? vec3(1.) : i == 1 ? vec3(1., -1., -1.) : i == 2 ? vec3(-1., 1., -1.) : vec3(-1., -1., 1.)), v = c + e; if (any(lessThan(v, vec3(0.))) || any(greaterThan(v, vec3(G - 1.))) || tolta(v)) continue; vec3 a = m, b = c + .5 + e*.5 + .5*(w.xyz + cas(v).xyz), u = b - a, q = o - a; float uu = dot(u, u), ud = dot(u, d), uw = dot(u, q), A = uu - ud*ud, B = uu*dot(q, d) - uw*ud, K = uu*dot(q, q) - uw*uw - .0121*uu, D = B*B - A*K; if (D < 0. || A < 1e-6) continue; float k = (-B - sqrt(D))/A, y = uw + k*ud; if (k < 0. || y < 0. || y > uu || k > t) continue; t = k; nLe = (q + d*k - u*y/uu)/.11; } return t; }\n#endif',
      /* cammino nella griglia: dal punto o (già in unità di casella) lungo d; ritorna la distanza, la casella e il centro */
      'float cerca(vec3 o, vec3 d, float s0, int mx, out vec3 ce, out vec4 w){ w = vec4(0.); ce = vec3(0.); vec3 iv = 1./(abs(d) + 1e-6)*sign(d + 1e-9), a = (-o)*iv, b = (vec3(G) - o)*iv, mi = min(a, b), ma = max(a, b); float e = max(max(mi.x, mi.y), max(mi.z, s0)), u = min(ma.x, min(ma.y, ma.z)); if (e > u) return LONT; vec3 p = o + d*(e + 1e-4), c = clamp(floor(p), 0., G - 1.), st = sign(d + 1e-9), t = (c + max(st, 0.) - o)*iv; for (int i = 0; i < PAS; i++) { if (i >= mx) break; vec4 q = cas(c); if (q.w >= 0. && !tolta(c)) { vec3 m = c + .5 + q.xyz, v = o - m; float h = dot(v, d), k = h*h - dot(v, v) + uRa*uRa; if (k > 0.) { k = -h - sqrt(k); if (k > s0) { w = q; ce = m; return k; } }\n  #ifdef LEG\n  k = leg(o, d, c, m, q); if (k < LONT && k > s0) { w = vec4(q.xyz, 9.); ce = o + d*k - nLe; return k; }\n  #endif\n  } vec3 f = step(t.xyz, min(t.yzx, t.zxy)); if (f.x > .5) { c.x += st.x; t.x += abs(iv.x); } else if (f.y > .5) { c.y += st.y; t.y += abs(iv.y); } else { c.z += st.z; t.z += abs(iv.z); } if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(G - 1.)))) break; } return LONT; }',
      'vec3 studio(vec3 d, float ru){ vec3 c = mix(vec3(.010, .014, .024), vec3(.07, .10, .15), smoothstep(-.5, 1., d.z)); float a = dot(d, KL), w = mix(.02, .30, ru), k = mix(1., .28, ru); c += vec3(4.6, 4.2, 3.7)*k*smoothstep(.80 - w, .97, a); vec3 q = normalize(vec3(-.8, .45, .25)); float b = abs(dot(d, normalize(cross(q, vec3(0., 0., 1.))))); c += vec3(.9, 1.6, 2.8)*k*(1. - smoothstep(.05, .13 + w, b))*smoothstep(.5, .8, dot(d, q)); return c; }',
      /* quanto le sfere vicine coprono il cielo */
      'float chiuso(vec3 p, vec3 n, vec3 ce){ vec3 b = floor(ce); float a = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { if (i == 0 && j == 0 && k == 0) continue; vec3 c = b + vec3(float(i), float(j), float(k)); if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(G - 1.)))) continue; vec4 q = cas(c); if (q.w < 0. || tolta(c)) continue; vec3 v = c + .5 + q.xyz - p; float l = length(v); a += max(0., dot(n, v)/l)*uRa*uRa/(l*l); } return 1./(1. + 1.9*a + 1.5*a*a); }',
      'void main(){ vec3 d = raggio(), o = uPos/uLa + G*.5; float v = vUv.y; vec3 c = mix(vec3(.007, .007, .008), vec3(.026, .026, .027), smoothstep(-.5, .7, d.z)) + vec3(.046, .046, .047)*exp(-dot(vUv - .5, vUv - .5)*7.), ce, c2; vec4 w, w2; float s = cerca(o, d, 0., PAS, ce, w);',
      /* il condensato: la luce dello stato k = 0 */
      '  vec3 al = vec3(0.); if (uNu > 0.) { vec3 m = vec3(G*.5) - o; float q = dot(m, d); vec3 e = m - q*d; float r = uRn/uLa; al = vec3(1.5, 1.05, 2.7)*uNu*(1.6*exp(-dot(e, e)/(r*r)) + .30*exp(-length(e)/(r*1.3))); }',
      '  if (s < LONT) { vec3 p = o + d*s, n = normalize(p - ce), r = reflect(d, n), a; float nv = max(0., -dot(n, d)), fr = pow(1. - nv, 5.), ao = chiuso(p, n, ce), di = max(0., dot(n, KL)), om = cerca(p + n*.01, KL, .0, 14, c2, w2) < LONT ? .12 : 1.;',
      '    a = mix(uCa, uCb, clamp(w.w, 0., 1.)); if (w.w > 8.) { a = vec3(.42, .46, .52); w.w = 0.; } vec3 f0 = mix(vec3(.05), a, uMe), ri = studio(r, .14);',
      '    #ifdef SPEC\n    float e = cerca(p + n*.01, r, 0., 8, c2, w2); if (e < LONT) { vec3 m = normalize(p + r*e - c2), b = mix(uCa, uCb, clamp(w2.w, 0., 1.)); if (w2.w > 8.) { b = vec3(.42, .46, .52); w2.w = 0.; } ri = b*(.10 + .55*max(0., dot(m, KL)))*(1. + uLu*w2.w) + b*studio(reflect(r, m), .3)*.35; }\n    #endif',
      '    c = a*(1. - .8*uMe)*(vec3(1.30, 1.22, 1.10)*di*om + vec3(.20, .26, .36)*(.6 + .4*n.z)*ao) + ri*(f0 + (1. - f0)*fr)*mix(.3, 1., ao); c += uLu*uCb*w.w*w.w*(.35 + .65*nv); c *= mix(1., .55 + .45*ao, .6);',
      '    if (uNu > 0.) { vec3 m = vec3(G*.5) - p; float l = length(m), r0 = uRn/uLa; c += a*vec3(1.4, 1., 2.6)*uNu*max(0., dot(n, m)/l)*r0*r0*2.5/(l*l + .5); if (dot(vec3(G*.5) - o, d) > s) al *= .25; } }',
      '  gl_FragColor = vec4(min(c + al, 40.), 1.); }'].join('\n');
  }
  /** n caselle per lato, la = lato della casella in unità di scena, r = raggio della sfera in caselle. P.dati è la tabella da riempire, P.fatto() la spedisce */
  function reticolo(S, T, o) {
    var n = o.n, P = { n: n, dati: new Float32Array(n * n * n * 4) }, U = { uT: { value: 0 }, uGr: { value: null }, uCa: { value: new T.Vector3() }, uCb: { value: new T.Vector3() }, uLa: { value: o.la }, uRa: { value: o.r }, uMe: { value: o.metallo ? 1 : 0 }, uLu: { value: o.luce || 0 }, uTg: { value: 0 }, uNu: { value: 0 }, uRn: { value: 1 } }; ['uA', 'uB', 'uC', 'uD', 'uV'].forEach(function (k) { U[k] = { value: 0 }; });
    var X = new T.DataTexture(P.dati, n * n, n, T.RGBAFormat, T.FloatType); X.minFilter = X.magFilter = T.NearestFilter; X.needsUpdate = true; U.uGr.value = X; S.nelVuoto = true;
    var Q = P.Q = new C.Quadro(S, T, { frag: frag(g.BSICorpi.COMUNE), uni: U, defines: { NG: n, PAS: 3 * n + 3 }, glow: o.glow == null ? 0.2 : o.glow, lim: o.lim || [4, 40], passo: o.passo }); if (!Q.lento && !Q.tel) Q.mat.defines.SPEC = 1;
    /** posto della casella (i, j, l) nella tabella */
    P.posto = function (i, j, l) { return 4 * (i + l * n + j * n * n); }; P.U = U; P.fatto = function (mosso) { X.needsUpdate = true; Q.cambia(mosso); };
    /** i legami si disegnano solo nel diamante: in un metallo gli elettroni sono di tutti */
    P.legami = function (si) { var D = Q.mat.defines; if ((D.LEG != null) === !!si) return; if (si) D.LEG = 1; else delete D.LEG; Q.mat.needsUpdate = true; };
    P.colori = function (a, b) { [[a, U.uCa], [b, U.uCb]].forEach(function (x) { var k = new T.Color(x[0]); x[1].value.set(Math.pow(k.r, 2.2), Math.pow(k.g, 2.2), Math.pow(k.b, 2.2)); }); }; return P;
  }
  C.reticolo = reticolo;
  /* ── le strutture vere dei solidi, scritte su una griglia di passo a/2 (cubiche) o a/4 (diamante): quali caselle hanno un atomo ── */
  C.STRUTTURE = {
    cfc: { passi: 2, atomi: 4, ce: function (i, j, l) { return (i + j + l) % 2 === 0; } },
    ccc: { passi: 2, atomi: 2, ce: function (i, j, l) { return i % 2 === j % 2 && j % 2 === l % 2; } },
    dia: { passi: 4, atomi: 8, ce: function (i, j, l) { var p = i % 2; return p === j % 2 && p === l % 2 && (i + j + l) % 4 === (p ? 3 : 0); } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
