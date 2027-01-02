/* ═══════════════════════════════════════════════════════════════════════════
   bsi-galassie-vere.js — 🌌 galassie fatte di luce e polvere vere (v364)
   BioSpecInfo · © Samuele Pio Provenzano

   Due modi di disegnare una galassia, nessuna fotografia:
   1. FR: un volume attraversato raggio per raggio. Disco esponenziale di stelle vecchie,
      bracci a spirale logaritmica con gas compresso, stelle azzurre e nodi rosa di idrogeno,
      strato sottile di polvere che toglie luce (più al blu che al rosso) a ciò che sta dietro.
      Il bulbo ha densità ∝ (r² + a²)^(−3/2): la parte davanti alla polvere e quella dietro
      si calcolano con la formula esatta, per questo di taglio si vede la fascia scura.
   2. nuvola: decine di migliaia di particelle di una simulazione, disegnate dalla più lontana
      alla più vicina: ognuna aggiunge la sua luce e assorbe quella che ha dietro.
   I grumi minuti (filamenti, nodi, stelle singole) sono rumore: non riproducono un oggetto reale.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  /* lunghezze in kpc; il disco sta nel piano xy e gira in senso antiorario visto da +z */
  var FR = [
    'uniform float uFa, uTe, uBr, uAvv, uEp, uBa, uBl, uRb, uGi, uPo, uRd, uEl, uIr, uLm; uniform mat3 uOr;',
    'float tor(float R){ return 220./(R + 1.2)*.00102; }', /* rad per milione di anni con v = 220 km/s, smussata al centro */
    /* il rumore gira con le stelle; due copie sfasate si danno il cambio, così non si avvolge mai troppo */
    'vec2 giro(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x + s*p.y, c*p.y - s*p.x); }',
    'vec4 grana(vec2 p, float R){ float T = 140., f = fract(uTe/T), h = fract(f + .5), w = tor(R), k = abs(2.*f - 1.); vec2 a = giro(p, w*(f - .5)*T), b = giro(p, w*(h - .5)*T) + 31.;',
    '  vec4 A, B; A.x = fbm3(vec3(a*1.15, .5)); A.y = no3(vec3(a*3.3, 4.)); A.z = no3(vec3(a*7.9, 9.)); A.w = no3(vec3(a*19., 2.)); if (k > .02 && k < .98) { B.x = fbm3(vec3(b*1.15, .5)); B.y = no3(vec3(b*3.3, 4.)); B.z = no3(vec3(b*7.9, 9.)); B.w = no3(vec3(b*19., 2.)); return mix(A, B, k); } if (k >= .98) { B.x = fbm3(vec3(b*1.15, .5)); B.y = no3(vec3(b*3.3, 4.)); B.z = no3(vec3(b*7.9, 9.)); B.w = no3(vec3(b*19., 2.)); return B; } return A; }',
    /* luce (rgb) e polvere (a) in un punto del disco */
    'vec4 disco(vec3 p){ float R = length(p.xy); if (R > 19.) return vec4(0.); vec4 n = grana(p.xy, R); vec2 q = giro(p.xy, uFa); float fi = atan(q.y, q.x), bordo = smoothstep(19., 13., R);',
    '  float psi = uBr*(fi + uAvv*log(max(R, .5)/3.)) + (n.x - .47)*5.2 + (n.y - .5)*1.1, on = .5 + .5*cos(psi), entra = smoothstep(uBa > 0. ? 2.6*uBa : .7, uBa > 0. ? 3.4*uBa : 2.6, R);',
    '  float sp = .5 + .5*cos(psi + uBr*2.1 + 2.6*(n.x - .47)); float br = pow(on, 3.2)*entra*uEp*2.6 + pow(sp, 7.)*entra*.32*uEp, tr = pow(.5 + .5*cos(psi + .75), 5.)*entra;',
    '  if (uIr > .5) { vec2 o = p.xy - vec2(1.1, -.5); br = smoothstep(.45, .72, n.x)*1.5; tr = smoothstep(.5, .75, n.x)*.35; R = length(vec2(o.x, o.y*1.7)); }',
    '  float hv = .32, zv = 1./cosh(p.z/hv); zv *= zv; float zg = exp(-p.z*p.z/(.10*.10)), zp = exp(-p.z*p.z/(.085*.085));',
    '  float ve = exp(-R/uRd)*(1. + 1.1*uEp*(on*2. - 1.)*entra)*(.82 + .36*n.y);',
    /* la barra: un ellissoide allungato di stelle vecchie */
    '  if (uBa > 0.) { vec2 b = q*vec2(1./(2.9*uBa), 1./(.66*uBa)); ve = ve*mix(.30, 1., entra) + 1.0*exp(-pow(dot(b, b), 1.1)*1.7); }',
    '  float ga = exp(-R/(uRd*1.75))*br, nodi = smoothstep(.55, .92, n.y)*smoothstep(.35, .8, n.z);',
    '  vec3 L = mix(vec3(1., .64, .34), vec3(1., .80, .62), smoothstep(1., 9., R))*ve*zv*.72;',
    '  L += vec3(.22, .46, 1.)*ga*zg*uGi*1.9*(.45 + 1.7*n.y*n.x + 4.6*nodi + 5.*smoothstep(.80, 1., n.w)*n.z);',
    '  L += vec3(1., .07, .22)*ga*zg*uGi*(34.*smoothstep(.74, .94, n.z)*smoothstep(.52, .74, n.w) + .5*n.z)*smoothstep(.42, .64, n.x);',
    '  L += vec3(.75, .82, 1.)*zg*uGi*exp(-R/7.)*2.6*smoothstep(.90, 1., n.w)*(.25 + br);',
    /* polvere: sul lato interno del braccio, a filamenti; speroni fra un braccio e l'altro */
    '  float fil = 1. - abs(2.*fbm3(vec3(giro(p.xy, uFa)*1.9 + vec2(n.x, -n.x)*2.2, 7.)/.9375 - 1.); fil = pow(clamp(fil, 0., 1.), 3.5);',
    '  float po = (tr*(.7 + 3.4*fil) + 1.5*fil*entra*(.35 + br*.8) + .16*entra)*exp(-R/(uRd*2.1))*zp*uPo*1.5*smoothstep(.22, .62, n.x + .28*fil);',
    '  if (uBa > 0.) { float la = abs(q.y - .34*uBa*sign(q.x)*smoothstep(0., .8, abs(q.x))); po += uPo*1.1*exp(-la*la*42.)*smoothstep(2.7*uBa, 2.1*uBa, abs(q.x))*(.4 + .8*fil)*zp; }',
    '  return vec4(L*bordo, po*bordo); }',
    'vec3 lontane(vec3 d){ vec3 c = vec3(.0016, .0019, .0030) + stelle(d, 62., .90)*.5 + stelle(d, 27., .955)*1.3; vec2 u = vec2(atan(d.y, d.x)*9., d.z*9.), i = floor(u), f = fract(u) - .5; float h = dado(i + 71.); if (h > .72) { vec2 e = f - (vec2(dado(i + 5.), dado(i + 9.)) - .5)*.6; float a = 6.28*dado(i + 2.); e = giro(e, a); e.y *= 1.5 + 3.*dado(i + 4.); float r = length(e); c += mix(vec3(1., .72, .5), vec3(.6, .75, 1.), dado(i + 6.))*.10*exp(-r*(40. + 60.*dado(i + 8.))); } return c; }',
    'void main(){ vec3 d = raggio()*uOr, o = uPos*uOr; float tC = -dot(o, d), b2 = max(0., dot(o, o) - tC*tC); vec3 fondo = lontane(d), col = vec3(0.), trc = vec3(1.);',
    /* il bulbo: brillanza di (r² + a²)^(−3/2) schiacciato di q; la frazione davanti al piano è esatta */
    '  float qz = uEl >= 0. ? 1. - uEl : .78; vec3 oe = vec3(o.xy, o.z/qz), de = vec3(d.xy, d.z/qz); float A = dot(de, de), B = dot(oe, de), tE = -B/A, bE = max(0., dot(oe, oe) - B*B/A), a2 = uRb*uRb, den = bE + a2; float Ib = uBl*a2/den/sqrt(A)*(1. + .9*uRb*.35/(sqrt(bE) + uRb*.12))*exp(-sqrt(bE)/(uRb*(uEl >= 0. ? 9. : 5.))); vec3 cb = mix(vec3(1., .66, .36), vec3(1., .80, .58), smoothstep(0., 4.*uRb, sqrt(bE)));',
    '  if (uEl >= 0.) { col = cb*Ib; gl_FragColor = vec4((col + fondo*exp(-0.*Ib))*uLm, 1.); return; }',
    '  float tP = abs(d.z) > 1e-4 ? -o.z/d.z : 1e6, uu = (tP - tE)*sqrt(A)/sqrt(den), dav = tP < 0. ? 0. : .5 + .5*uu/sqrt(1. + uu*uu);',
    '  float H = .85, t0 = (-sign(d.z)*H - o.z)/(abs(d.z) < 1e-4 ? 1e-4 : d.z), t1 = (sign(d.z)*H - o.z)/(abs(d.z) < 1e-4 ? 1e-4 : d.z); float r2 = dot(d.xy, d.xy), rb = dot(o.xy, d.xy), rc = dot(o.xy, o.xy) - 361., dl = rb*rb - r2*rc;',
    '  if (dl > 0.) { dl = sqrt(dl); t0 = max(max(t0, (-rb - dl)/r2), 0.); t1 = min(t1, (-rb + dl)/r2);',
    /* i passi si infittiscono vicino al piano, dove stanno polvere e gas */
    '    if (t1 > t0) { float j = dado(vUv*913.7 + uSeme), pz = clamp((tP - t0)/(t1 - t0), 0., 1.), Lg = t1 - t0, pr = 0.; for (int i = 0; i < PASSI; i++) { float x = (float(i) + j)/float(PASSI), y = 2.*x - 1., w = y*y*y*.75 + y*.25; float s = t0 + Lg*(w < 0. ? pz*(1. + w) : pz + (1. - pz)*w), ds = Lg*2.*(y*y*2.25 + .25)*(w < 0. ? pz : 1. - pz)/float(PASSI); vec3 p = o + d*s; vec4 q = disco(p); vec3 K = vec3(1.7, 2.35, 3.2)*q.a; vec3 ab = exp(-K*ds*2.2); col += trc*(q.rgb*ds + vec3(.026, .013, .008)*q.a*ds); trc *= ab; } } }',
    '  col += cb*Ib*(dav + (1. - dav)*trc); gl_FragColor = vec4((col*uLm + trc*fondo), 1.); }'
  ].join('\n').replace("fil = 1. - abs(2.*fbm3(vec3(giro(p.xy, uFa)*1.9 + vec2(n.x, -n.x)*2.2, 7.)/.9375 - 1.)", "fil = 1. - abs(2.*fbm3(vec3(giro(p.xy, uFa)*1.9 + vec2(n.x, -n.x)*2.2, 7.))/.9375 - 1.)");

  /** i valori di un tipo di Hubble (P = voce di TIPI in bsi-astro-galassie.js) */
  function uniformi(T) { var U = {}, V = { uFa: 0, uTe: 0, uBr: 2, uAvv: 4, uEp: 0.32, uBa: 0, uBl: 1, uRb: 0.6, uGi: 1, uPo: 1, uRd: 3, uEl: -1, uIr: 0, uLm: 1 }; Object.keys(V).forEach(function (k) { U[k] = { value: V[k] }; }); U.uOr = { value: new T.Matrix3() }; return U; }
  function tipo(U, P, o) {
    o = o || {}; U.uEl.value = P.ell != null ? P.ell : -1; U.uIr.value = P.irr ? 1 : 0; U.uBr.value = o.m || P.m || 2; U.uEp.value = P.m ? (o.eps == null ? P.eps : o.eps) : 0; U.uAvv.value = P.pitch ? 1 / Math.tan(P.pitch * Math.PI / 180) : 4; U.uBa.value = P.barra || 0; U.uRd.value = P.irr ? 1.7 : 3;
    U.uBl.value = P.ell != null ? 2.6 : P.irr ? 0 : 1.1 + 4.2 * P.fb; U.uRb.value = P.ell != null ? 1.5 : 0.28 + 1.9 * (P.fb || 0); U.uGi.value = P.irr ? 1.5 : 7.5 * (P.giovani || 0); U.uPo.value = P.polv === false ? 0 : P.irr ? 0.5 : (P.polv || 0) * 15; if (o.polv === false) U.uPo.value = 0;
  }

  /* ── 2. particelle ordinate ── */
  var atl = null;
  function atlante(T) {
    if (atl) return atl; var n = 128, D = new Uint8Array(4 * n * 4 * n), C = g.BSICinema, r = C.seme(909), tav = new Float32Array(65536), i, x, y, k; for (i = 0; i < 65536; i++) tav[i] = r();
    function no(u, v) { var a = Math.floor(u), b = Math.floor(v), s = u - a, w = v - b; s = s * s * (3 - 2 * s); w = w * w * (3 - 2 * w); function q(c, d) { return tav[((d & 255) << 8) | (c & 255)]; } return (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - w) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * w; }
    function fb(u, v) { return 0.5 * no(u, v) + 0.25 * no(u * 2.1 + 9, v * 2.1) + 0.125 * no(u * 4.3, v * 4.3 + 7) + 0.0625 * no(u * 8.7 + 3, v * 8.7); }
    /* quattro riquadri: 0 nube di stelle con puntini, 1 filamenti di polvere, 2 profilo di un bulbo, 3 nodo luminoso */
    var st = new Float32Array(n * n); for (i = 0; i < 150; i++) { var cx = r() * n, cy = r() * n, f = 0.25 + Math.pow(r(), 6) * 2.2; for (y = -2; y <= 2; y++) for (x = -2; x <= 2; x++) { var X = Math.floor(cx) + x, Y = Math.floor(cy) + y; if (X >= 0 && Y >= 0 && X < n && Y < n) st[Y * n + X] += f * Math.exp(-(Math.pow(X + 0.5 - cx, 2) + Math.pow(Y + 0.5 - cy, 2)) * 1.1); } }
    for (k = 0; k < 4; k++) for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var a = (x + 0.5) / n * 2 - 1, b = (y + 0.5) / n * 2 - 1, R = Math.sqrt(a * a + b * b), or = Math.max(0, 1 - R), v; or = or * or * (3 - 2 * or);
      if (k === 0) v = or * (0.16 + 0.35 * fb(x / 17, y / 17) + 0.8 * st[y * n + x]) * Math.exp(-R * R * 1.2); else if (k === 1) { var w = fb(x / 34 + 40, y / 34), z = 1 - Math.abs(2 * fb(x / 22 + 5 * w, y / 40 + 5 * w) / 0.9375 - 1); v = or * Math.exp(-b * b * 2.2) * Math.min(1, 0.12 + 1.15 * Math.pow(z, 5) + 0.35 * Math.max(0, w - 0.4)); } else if (k === 2) v = or * or * 0.0055 / (R * R + 0.0055) * (1 + 0.04 / (R + 0.04)) / 2; else v = or * (0.75 * Math.exp(-R * R * 38) + 0.5 * Math.exp(-R * R * 7) * fb(x / 12 + 80, y / 12));
      D[(Math.floor(k / 2) * n + y) * 2 * n * 4 + (k % 2 * n + x) * 4] = Math.min(255, 255 * v); }
    for (i = 0; i < n * n * 4; i++) { D[4 * i + 1] = D[4 * i + 2] = D[4 * i]; D[4 * i + 3] = 255; }
    atl = new T.DataTexture(D, 2 * n, 2 * n, T.RGBAFormat); atl.minFilter = atl.magFilter = T.LinearFilter; atl.needsUpdate = true; return atl;
  }
  var V_NU = 'attribute vec3 luce; attribute vec4 come; uniform float uPx, uLu; varying vec3 vC; varying vec4 vK; varying float vP; void main(){ vec4 m = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*m; float s = uPx*come.x/max(.05, -m.z); vP = clamp(s/2.2, 0., 1.); vP *= vP; gl_PointSize = clamp(s, 2.2, 900.); vC = luce*uLu; float a = come.w*6.2832 + (come.z > .5 && come.z < 1.5 ? 0. : 0.); vK = vec4(come.y, come.z, cos(a), sin(a)); if (come.x <= 0. || m.z > -.05) gl_Position = vec4(2., 2., 2., 1.); }',
    F_NU = 'uniform sampler2D uAt; varying vec3 vC; varying vec4 vK; varying float vP; void main(){ vec2 q = gl_PointCoord*2. - 1.; if (dot(q, q) > .985) discard; q = vec2(vK.z*q.x - vK.w*q.y, vK.w*q.x + vK.z*q.y); vec2 k = vec2(mod(vK.y, 2.), floor(vK.y/2.)); float f = texture2D(uAt, (k + q*.492 + .5)*.5).r; gl_FragColor = vec4(vC*f*vP, clamp(vK.x*f*vP, 0., 1.)); }';
  /** nuvola(T, N): .p (posizioni), .luce (rgb), .come (grandezza, assorbimento, riquadro, giro); .pronta() dopo averli cambiati */
  function nuvola(T, N) {
    var G = new T.BufferGeometry(), p = new Float32Array(3 * N), l = new Float32Array(3 * N), c = new Float32Array(4 * N), ix = new Uint32Array(N), nb = 2048, conta = new Uint32Array(nb + 1), sec = new Uint16Array(N), i;
    G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('luce', new T.BufferAttribute(l, 3)); G.setAttribute('come', new T.BufferAttribute(c, 4)); for (i = 0; i < N; i++) ix[i] = i; G.setIndex(new T.BufferAttribute(ix, 1));
    var M = new T.ShaderMaterial({ vertexShader: V_NU, fragmentShader: F_NU, uniforms: { uAt: { value: atlante(T) }, uPx: { value: 900 }, uLu: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), O = new T.Points(G, M), mv = new T.Matrix4(), v2 = new T.Vector2(); O.frustumCulled = false; O.userData.ombra = false;
    /* dalla più lontana alla più vicina, ordinamento a secchielli */
    O.onBeforeRender = function (ren, sc, cam) {
      ren.getDrawingBufferSize(v2); var rt = ren.getRenderTarget(); M.uniforms.uPx.value = (rt && !ren.__pieno ? rt.height : v2.y) * cam.projectionMatrix.elements[5] * 0.5; mv.multiplyMatrices(cam.matrixWorldInverse, O.matrixWorld); var e = mv.elements, a = e[2], b = e[6], d = e[10], mi = 1e9, ma = -1e9, z, k; for (k = 0; k < 3 * N; k += 3) { z = a * p[k] + b * p[k + 1] + d * p[k + 2]; if (z < mi) mi = z; if (z > ma) ma = z; }
      var f = (nb - 1) / Math.max(1e-6, ma - mi); conta.fill(0); for (i = 0, k = 0; i < N; i++, k += 3) { z = (a * p[k] + b * p[k + 1] + d * p[k + 2] - mi) * f | 0; sec[i] = z; conta[z + 1]++; } for (i = 0; i < nb; i++) conta[i + 1] += conta[i]; for (i = 0; i < N; i++) ix[conta[sec[i]]++] = i; G.index.needsUpdate = true;
    };
    O.p = p; O.luce = l; O.come = c; O.pronta = function (solo) { G.attributes.position.needsUpdate = true; if (!solo) G.attributes.luce.needsUpdate = G.attributes.come.needsUpdate = true; }; O.libera = function () { G.dispose(); M.dispose(); }; return O;
  }
  /* il cielo dietro: stelle vicine e galassie lontane, tonde o di taglio */
  function fondo(T, R) { var n = 1500, a = nuvola(T, n), r = g.BSICinema.seme(5), i; for (i = 0; i < n; i++) { var u = 2 * r() - 1, f = 2 * Math.PI * r(), w = Math.sqrt(1 - u * u), l = Math.pow(r(), 4) * 1.6 + 0.05, k = r(), lo = r() < 0.12; a.p.set([R * w * Math.cos(f), R * w * Math.sin(f), R * u], 3 * i); a.luce.set([l * (1.1 - 0.4 * k), l * 0.85, l * (0.6 + 0.6 * k)], 3 * i); a.come.set([R * (lo ? 0.012 + 0.02 * r() : 0.006), 0, lo ? 2 : 3, r()], 4 * i); } a.pronta(); a.renderOrder = -5; return a; }
  /** oggetto(T, P, o): la stessa galassia in volume come oggetto della scena, 1 unità = 1 kpc, disco nel piano xy */
  var cre = null;
  function oggetto(T, P, o) {
    var C = g.BSICinema, U = uniformi(T); tipo(U, P, o); U.uNo = { value: cre || (cre = C.tavola(T)) }; U.uC = { value: new T.Vector3() }; U.uEs = { value: (o && o.luce) || 1 }; if (o && o.curva) { var dc = new Uint8Array(4 * 64), tc = new T.DataTexture(dc, 64, 1, T.RGBAFormat); tc.magFilter = tc.minFilter = T.LinearFilter; U.uCur = { value: tc }; }
    var F = FR.filter ? FR.join('\n') : FR; F = F.split('\n').filter(function (r) { return r.indexOf('vec3 lontane') !== 0; }).join('\n').replace('vec3 d = raggio()*uOr, o = uPos*uOr;', 'vec3 d = normalize(vP - uC), o = uC;').replace('vec3 fondo = lontane(d)', 'vec3 fondo = vec3(0.)').replace('dado(vUv*913.7 + uSeme)', 'dado(gl_FragCoord.xy*.0137)').replace('gl_FragColor = vec4((col + fondo*exp(-0.*Ib))*uLm, 1.); return;', 'col = pow(1. - exp(-col*uLm*uEs), vec3(.4545)); gl_FragColor = vec4(col, max(col.r, max(col.g, col.b))); return;').replace('float tor(float R){ return 220./(R + 1.2)*.00102; }', o && o.curva ? 'uniform sampler2D uCur; float tor(float R){ return texture2D(uCur, vec2(R/40., .5)).r*400./max(R, .6)*.00102; }' : 'float tor(float R){ return 220./(R + 1.2)*.00102; }').replace('gl_FragColor = vec4((col*uLm + trc*fondo), 1.);', 'col = pow(1. - exp(-col*uLm*uEs), vec3(.4545)); gl_FragColor = vec4(col, clamp(max(1. - dot(trc, vec3(.333)), max(col.r, max(col.g, col.b))), 0., 1.));');
    var m = new T.ShaderMaterial({ uniforms: U, defines: { PASSI: (o && o.passi) || 30 }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: 'varying vec3 vP; uniform vec3 uC; uniform float uEs;\n' + C.RUMORE.split('\n').filter(function (r) { return /^float (no3|fbm3|dado)/.test(r); }).join('\n').replace(/^/, 'uniform sampler2D uNo;\n') + '\n' + F }); m.toneMapped = false;
    var M = new T.Mesh(new T.SphereGeometry(19.6, 40, 24), m), inv = new T.Matrix4(); M.userData.ombra = false; M.onBeforeRender = function (r, s, cam) { inv.copy(M.matrixWorld).invert(); U.uC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); }; M.passo = function (dt) { U.uTe.value += dt; }; M.u = U; M.curva = function (v) { for (var i = 0; i < 64; i++) { dc[4 * i] = Math.min(255, v((i + 0.5) * 40 / 64) / 400 * 255); dc[4 * i + 3] = 255; } tc.needsUpdate = true; }; /* v(R) in km/s */ return M;
  }
  g.BSIGalVere = { oggetto: oggetto, FR: FR, uniformi: uniformi, tipo: tipo, nuvola: nuvola, fondo: fondo };
})(typeof window !== 'undefined' ? window : globalThis);
