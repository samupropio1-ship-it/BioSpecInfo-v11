/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-cella.js — 🧊 La cella di un cristallo, da tagliare (v371)
   Ogni atomo è una sfera esatta (il raggio la incontra con una formula, senza poligoni). Con il taglio la
   sfera si ferma ai bordi della cella: restano gli ottavi, i mezzi e gli interi che si contano davvero.
   I piani (hkl) sono lastre di vetro: G·x = numero intero, con G vettore reciproco.
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var C = g.BSICinema; if (!C) return;
  function frag(comune) {
    return [comune,
      'uniform sampler2D uAt, uBa; uniform vec4 uHs[8]; uniform vec4 uGi; uniform vec3 uIn; uniform float uSc, uTa, uPi; const vec3 KL = vec3(.398, .352, .847);',
      /* uAt: riga 0 centro e raggio, riga 1 colore e lucentezza (<0 atomo su un piano) · uBa: riga 0 estremo e raggio, riga 1 estremo e tipo · uHs: facce della cella · uGi: vettore reciproco e opacità · uIn: primo e ultimo piano, scarto dell'origine */
      'vec4 at(int i, float r){ return texture2D(uAt, vec2((float(i) + .5)/float(NA), r)); } vec4 ba(int i, float r){ return texture2D(uBa, vec2((float(i) + .5)/float(NB), r)); }',
      'vec2 cella(vec3 o, vec3 d, float gr, out vec3 nE){ vec2 q = vec2(-1e4, 1e4); nE = vec3(0., 0., 1.); for (int i = 0; i < 8; i++) { vec4 h = uHs[i]; if (dot(h.xyz, h.xyz) < .5) continue; float a = dot(h.xyz, d), b = h.w + gr - dot(h.xyz, o); if (abs(a) < 1e-6) { if (b < 0.) return vec2(1., -1.); continue; } float e = b/a; if (a < 0.) { if (e > q.x) { q.x = e; nE = h.xyz; } } else q.y = min(q.y, e); } return q; }',
      /* l'atomo più vicino: con il taglio, l'intersezione fra la sfera e la cella */
      'float atomo(vec3 o, vec3 d, out vec3 n, out int id, out float ta){ vec3 nE; vec2 q = vec2(-1e4, 1e4); if (uTa > .5) { q = cella(o, d, 0., nE); } float s = LONT; id = -1; ta = 0.; n = vec3(0., 0., 1.); vec4 w = vec4(0.); if (q.x > q.y) return s; for (int i = 0; i < NA; i++) { vec4 c = at(i, .25); float r = c.w*uSc; vec3 v = o - c.xyz; float b = dot(v, d), h = b*b - dot(v, v) + r*r; if (h < 0.) continue; h = sqrt(h); float a = max(-b - h, q.x), e = min(-b + h, q.y); if (a > .0005 && a < e && a < s) { s = a; id = i; w = vec4(c.xyz, r); ta = q.x > -b - h ? 1. : 0.; } } if (id >= 0) n = ta > .5 ? nE : normalize(o + d*s - w.xyz); return s; }',
      'float asta(vec3 o, vec3 d, vec3 a, vec3 b, float r, out vec3 n){ vec3 u = b - a, w = o - a; float uu = dot(u, u), ud = dot(u, d), uw = dot(u, w), A = uu - ud*ud, B = uu*dot(w, d) - uw*ud, K = uu*dot(w, w) - uw*uw - r*r*uu, D = B*B - A*K; n = vec3(0.); if (D < 0. || A < 1e-7) return LONT; float s = (-B - sqrt(D))/A, y = uw + s*ud; if (s < 0. || y < 0. || y > uu) return LONT; n = (w + d*s - u*y/uu)/r; return s; }',
      'vec3 studio(vec3 d, float ru){ vec3 c = mix(vec3(.014, .014, .016), vec3(.10, .105, .115), smoothstep(-.5, 1., d.z)); float a = dot(d, KL), w = mix(.02, .30, ru), k = mix(1., .28, ru); c += vec3(4.6, 4.2, 3.7)*k*smoothstep(.80 - w, .97, a); vec3 q = normalize(vec3(-.8, .45, .25)); float b = abs(dot(d, normalize(cross(q, vec3(0., 0., 1.))))); c += vec3(1.5, 1.7, 2.)*k*(1. - smoothstep(.05, .13 + w, b))*smoothstep(.5, .8, dot(d, q)); c += vec3(1., .6, .4)*k*.8*smoothstep(.7, .97, dot(d, normalize(vec3(.5, -.85, -.1)))); return c; }',
      'float buio(vec3 p, vec3 n, out float om){ float a = 0.; om = 1.; for (int i = 0; i < NA; i++) { vec4 c = at(i, .25); float r = c.w*uSc; vec3 v = c.xyz - p; float q = dot(v, v), l = sqrt(q); if (l > r*1.02) a += max(0., dot(n, v)/l)*r*r/q; float b = dot(v, KL); if (b > 0. && l > r*1.02) om *= 1. - smoothstep(r*1.12, r*.8, length(v - b*KL)); } return 1./(1. + 1.5*a*a + .7*a); }',
      'vec3 tinge(vec3 p, vec3 d, vec3 n, int id, float ta, vec3 ri, float ao, float om){ vec4 k = at(id, .75), c = at(id, .25); vec3 a = mix(vec3(dot(k.rgb, vec3(.3, .6, .1))), k.rgb, .82); float me = step(.75, abs(k.a)), nv = max(0., -dot(n, d)), fr = pow(1. - nv, 5.), di = max(0., dot(n, KL)); if (ta > .5) { float r = length(p - c.xyz)/(c.w*uSc); a = mix(a*1.15 + .10, a*.45, smoothstep(.0, 1., r)); a = mix(a, vec3(1.), .55*smoothstep(.06, .0, abs(r - .97))); me = 0.; }',
      '  vec3 f0 = mix(vec3(.05), a, me), R = f0 + (1. - f0)*fr; vec3 s = a*(1. - me*.82)*(vec3(1.30, 1.22, 1.10)*di*om + vec3(.20, .26, .36)*(.6 + .4*n.z)*ao) + ri*R*mix(.35, 1., ao)*(ta > .5 ? .35 : 1.);',
      /* l'impronta del piano sull'atomo: una riga di luce dove il vetro lo taglia */
      '  if (uPi > .5 && k.a < 0.) { float e = dot(uGi.xyz, p) + uIn.z, w = abs(e - floor(e + .5) )/length(uGi.xyz); s += vec3(1.5, .95, .25)*(smoothstep(.018, .004, w) + .10*exp(-w*14.)); } return s; }',
      'void main(){ vec3 d = raggio(), o = uPos, n, n2; float v = vUv.y, ta; vec3 c = mix(vec3(.007, .007, .008), vec3(.026, .026, .027), smoothstep(-.5, .7, d.z)) + vec3(.046, .046, .047)*exp(-dot(vUv - .5, vUv - .5)*7.); int id; float s = atomo(o, d, n, id, ta), tb = LONT, ty = 0.;',
      '  for (int i = 0; i < NB; i++) { vec4 a = ba(i, .25), b = ba(i, .75); if (a.w <= 0.) continue; float e = asta(o, d, a.xyz, b.xyz, a.w, n2); if (e < s && e < tb) { tb = e; ty = b.w; n = n2; } }',
      '  if (tb < s) { s = tb; vec3 p = o + d*s, r = reflect(d, n); if (ty < .5) { float om, ao = buio(p, n, om); c = vec3(.34, .38, .44)*(1.6*max(0., dot(n, KL))*om + .22*ao) + studio(r, .4)*.22; } else { vec3 k = ty < 1.5 ? vec3(.10, .85, .78) : ty < 2.5 ? vec3(.8, .85, .95) : ty < 3.5 ? vec3(1.4, .25, .22) : ty < 4.5 ? vec3(.2, 1.3, .8) : vec3(.25, .6, 1.5); c = k*(.55 + .55*max(0., -dot(n, d))); } }',
      '  else if (id >= 0) { vec3 p = o + d*s, r = reflect(d, n), ri = studio(r, .12); float om, ao = buio(p, n, om);',
      '    #ifdef SPEC\n    vec3 m; int j; float u, e = atomo(p + n*.004, r, m, j, u); if (e < LONT) { float o2, a2 = .6; vec3 q = p + r*e; ri = tinge(q, r, m, j, u, studio(reflect(r, m), .2), a2, 1.); }\n    #endif',
      '    c = tinge(p, d, n, id, ta, ri, ao, om); }',
      /* lastre di vetro, dalla più vicina alla più lontana */
      '  if (uPi > .5) { vec3 nE, G = uGi.xyz; vec2 q = cella(o, d, .015, nE); float gd = dot(G, d), go = dot(G, o) + uIn.z; if (q.x < q.y && abs(gd) > 1e-5) { vec3 nn = G/length(G); if (dot(nn, d) > 0.) nn = -nn; vec3 su = vec3(0.); float tr = 1., nv = -dot(nn, d); for (int i = 0; i < 20; i++) { float m = gd > 0. ? uIn.x + float(i) : uIn.y - float(i); if (m < uIn.x - .5 || m > uIn.y + .5) break; float e = (m - go)/gd; if (e < max(q.x, 0.) || e > min(q.y, s)) continue; vec3 p = o + d*e; float bo = 9.; for (int j = 0; j < 8; j++) { vec4 h = uHs[j]; if (dot(h.xyz, h.xyz) < .5) continue; float k = dot(h.xyz, nn); bo = min(bo, (h.w + .015 - dot(h.xyz, p))/sqrt(max(1e-4, 1. - k*k))); } float al = uGi.w*(.55 + .9*pow(1. - nv, 3.)), or = smoothstep(.030, .012, bo); vec3 k = vec3(.90, .42, .03)*.50 + studio(reflect(d, nn), .25)*(.05 + .5*pow(1. - nv, 4.)) + vec3(1.6, 1.0, .25)*or; al = max(al, or*.95); su += tr*al*k; tr *= 1. - al; } c = c*tr + su; } }',
      '  gl_FragColor = vec4(min(c, 40.), 1.); }'].join('\n');
  }
  /** mette la cella nella scena: P.metti({atomi:[[x,y,z,r,col,metallo,sulPiano]], aste:[[a,b,r,tipo]], facce:[[n,q]], piano:{G,da,a}|null}) già in unità della scena */
  function cella(S, T, passo) {
    var P = { sc: 1 }, v4 = function (n) { var a = []; for (var j = 0; j < n; j++) a.push(new T.Vector4()); return a; }, U = { uT: { value: 0 }, uAt: { value: null }, uBa: { value: null }, uHs: { value: v4(8) }, uGi: { value: new T.Vector4() }, uIn: { value: new T.Vector3() }, uSc: { value: 1 }, uTa: { value: 0 }, uPi: { value: 0 } }; ['uA', 'uB', 'uC', 'uD', 'uV'].forEach(function (k) { U[k] = { value: 0 }; });
    function tex(n, v) { var X = new T.DataTexture(v, n, 2, T.RGBAFormat, T.FloatType); X.minFilter = X.magFilter = T.NearestFilter; X.needsUpdate = true; return X; }
    S.nelVuoto = true; var Q = P.Q = new C.Quadro(S, T, { frag: frag(g.BSICorpi.COMUNE), uni: U, defines: { NA: 1, NB: 1 }, glow: 0.14, lim: [4, 26], passo: passo }); U.uAt.value = tex(1, new Float32Array(8)); U.uBa.value = tex(1, new Float32Array(8));
    P.U = U; P.raggio = function (x) { U.uSc.value = x; Q.cambia(); }; P.taglio = function (x) { U.uTa.value = x ? 1 : 0; Q.cambia(); };
    P.metti = function (o) {
      var n = Math.max(1, o.atomi.length), m = Math.max(1, o.aste.length), A = new Float32Array(n * 8), B = new Float32Array(m * 8), k = new T.Color(); o.atomi.forEach(function (a, i) { k.setHex(a[4]); var j = 4 * i, q = 4 * (n + i); A[j] = a[0]; A[j + 1] = a[1]; A[j + 2] = a[2]; A[j + 3] = a[3]; A[q] = Math.pow(k.r, 2.2); A[q + 1] = Math.pow(k.g, 2.2); A[q + 2] = Math.pow(k.b, 2.2); A[q + 3] = (a[5] ? 1 : 0.5) * (a[6] ? -1 : 1); });
      o.aste.forEach(function (a, i) { var j = 4 * i, q = 4 * (m + i); B.set(a[0], j); B[j + 3] = a[2]; B.set(a[1], q); B[q + 3] = a[3]; }); U.uAt.value.dispose(); U.uBa.value.dispose(); U.uAt.value = tex(n, A); U.uBa.value = tex(m, B);
      for (var i = 0; i < 8; i++) { var f = o.facce[i]; if (f) U.uHs.value[i].set(f[0][0], f[0][1], f[0][2], f[1]); else U.uHs.value[i].set(0, 0, 0, 0); }
      U.uPi.value = o.piano ? 1 : 0; if (o.piano) { U.uGi.value.set(o.piano.G[0], o.piano.G[1], o.piano.G[2], 0.34); U.uIn.value.set(o.piano.da, o.piano.a, o.piano.fase || 0); }
      var D = Q.mat.defines, sp = n <= (Q.tel ? 40 : 90) && !Q.lento; if (D.NA !== n || D.NB !== m || (D.SPEC != null) !== sp) { D.NA = n; D.NB = m; if (sp) D.SPEC = 1; else delete D.SPEC; Q.mat.needsUpdate = true; } Q.cambia();
    };
    return P;
  }
  C.cella = cella;
})(typeof window !== 'undefined' ? window : globalThis);
