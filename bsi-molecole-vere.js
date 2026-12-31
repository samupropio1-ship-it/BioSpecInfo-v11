/* ═══════════════════════════════════════════════════════════════════════════
   bsi-molecole-vere.js — ⚛ molecole a palla e bastoncino che sembrano oggetti (v364)
   BioSpecInfo · © Samuele Pio Provenzano

   Ogni atomo è una sfera esatta e ogni legame un cilindro esatto, trovati pixel per
   pixel seguendo il raggio di vista (nessun poligono). Ogni punto riceve:
   · ombra morbida proiettata dagli altri atomi e occlusione ambientale, calcolate con
     le formule esatte per la sfera (I. Quilez, «sphere soft shadow / occlusion»);
   · riflessi di uno studio con due pannelli luminosi, con la legge di Fresnel;
   · la lettera dell'elemento, posata sulla faccia rivolta a chi guarda.
   Colori CPK, per convenzione: gli atomi non hanno colore. Raggi ridotti (circa un quarto
   di quelli di van der Waals) per lasciar vedere i legami.

   API  BSIMolVere.gruppo(T, {el:[], x:[[x,y,z]], leg:[[i,j,ordine]]}, opz) → Group con
          .posiziona(X) · .accendi(iLegame, [r,g,b], quanto) · .accendiAtomo(i, rgb, q) · .scala(i, k) · .opaco(i, a)
        BSIMolVere.RAGGI · .COLORI · .sfondo(T)
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var NMAX = 72, COLORI = { H: 0xf2f2ee, C: 0x3b4048, N: 0x2f62e8, O: 0xe02a22, F: 0x7fdc4a, Cl: 0x2fbf3a, Br: 0x9a3a1e, I: 0x7a2ba8, S: 0xf2c521, P: 0xf08a1c, B: 0xf0a8a0, Si: 0xc9a878, Na: 0x8f5ae0, K: 0x7a3fc8, Mg: 0x5fb04a, Ca: 0x52a84a, Fe: 0xd0682c, Cu: 0xc98a4a, Zn: 0x8088b8, Li: 0xb060e8, Al: 0xb8b0b4, Pd: 0x2f7f92, Pt: 0xc4c4d2, Se: 0xe09a1c, Mn: 0x9a7ac8, Co: 0xe88aa0, Ni: 0x57c24f },
    RAGGI = { H: 0.27, C: 0.41, N: 0.40, O: 0.39, F: 0.37, Cl: 0.48, Br: 0.52, I: 0.58, S: 0.48, P: 0.49, B: 0.42, Si: 0.52 };
  var LETTERE = Object.keys(COLORI), LATO = 6;
  function atlante(T) {
    if (atlante.t) return atlante.t; var c = g.document.createElement('canvas'), q = c.getContext('2d'), P = 128; c.width = c.height = P * LATO; q.fillStyle = '#000'; q.fillRect(0, 0, c.width, c.height); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle';
    LETTERE.forEach(function (e, i) { q.font = '700 ' + (e.length > 1 ? 70 : 88) + 'px system-ui,Arial,sans-serif'; q.fillText(e, (i % LATO + 0.5) * P, (Math.floor(i / LATO) + 0.53) * P); }); var t = new T.CanvasTexture(c); t.anisotropy = 4; atlante.t = t; return t;
  }
  var LUCE = [
    'uniform vec4 uA[' + NMAX + ']; uniform int uN; uniform float uAtmo; uniform vec3 uL1, uL2;',
    'float occ(vec3 p, vec3 n){ float o = 1.; for (int i = 0; i < ' + NMAX + '; i++) { if (i >= uN) break; vec3 d = uA[i].xyz - p; float l = dot(d, d), r = uA[i].w; if (l < r*r*1.03) continue; if (l > r*r*70.) continue; float il = inversesqrt(l), nl = dot(n, d)*il, h = r*il; o *= 1. - clamp((nl*.75 + .25)*h*h*1.15, 0., .8)*step(-.33, nl); } return o; }',
    'float omb(vec3 p, vec3 l, float k){ float s = 1.; for (int i = 0; i < ' + NMAX + '; i++) { if (i >= uN) break; vec3 oc = p - uA[i].xyz; float r = uA[i].w, c = dot(oc, oc) - r*r; if (c < r*r*.03) continue; float b = dot(oc, l); if (b > 0.) continue; float h = b*b - dot(oc, oc) + r*r, d = sqrt(max(0., r*r - h)) - r, t = -b - sqrt(max(h, 0.)); s = min(s, t < 0. ? 1. : clamp(.5 + .5*k*d/max(t, 1e-3), 0., 1.)); } return s*s*(3. - 2.*s); }',
    /* lo studio: penombra calda sotto, due pannelli morbidi, una lama di luce dietro */
    'float pan(vec3 d, vec3 c, vec3 u, vec3 v, vec2 m, float s){ float k = dot(d, c); if (k <= 0.) return 0.; vec2 q = abs(vec2(dot(d, u), dot(d, v))/k); return smoothstep(m.x + s, m.x - s, q.x)*smoothstep(m.y + s, m.y - s, q.y); }',
    'vec3 studio(vec3 d, float ru){ vec3 c = mix(vec3(.035, .04, .055), vec3(.17, .20, .26), smoothstep(-.5, .9, d.y)); vec3 a = normalize(vec3(-.62, .72, .55)), u = normalize(cross(vec3(0., 1., 0.), a)), v = cross(a, u); c += vec3(3.3, 3.2, 3.05)*pan(d, a, u, v, vec2(.42, .30), .03 + ru); a = normalize(vec3(.92, .15, .35)); u = normalize(cross(vec3(0., 1., 0.), a)); v = cross(a, u); c += vec3(.75, .95, 1.3)*pan(d, a, u, v, vec2(.16, .75), .04 + ru); a = normalize(vec3(.2, .5, -.95)); c += vec3(1.1)*smoothstep(.75, .98, dot(d, a)); return c; }',
    'vec3 cur(vec3 x){ return pow(clamp((x*(2.51*x + .03))/(x*(2.43*x + .59) + .14), 0., 1.), vec3(1./2.2)); }',
    'vec3 resa(vec3 p, vec3 n, vec3 al, vec4 em){ vec3 v = normalize(-p), r = reflect(-v, n); float nv = max(dot(n, v), 0.), ao = occ(p, n); float a = dot(n, uL1), s = omb(p + n*.012, uL1, 5.); float di = max(a, 0.)*s; vec3 en = al*vec3(1.05, .9, .8)*max(0., (a + .45)/1.45 - max(a, 0.))*.32;',
    '  vec3 c = al*(vec3(2.35, 2.28, 2.15)*di + en + vec3(.30, .42, .62)*max(dot(n, uL2), 0.)*ao + mix(vec3(.10, .10, .13), vec3(.34, .38, .46), n.y*.5 + .5)*ao); float fr = .045 + .955*pow(1. - nv, 5.); float os = mix(.35, 1., s)*mix(ao, 1., .3); c += studio(r, .035)*fr*os*1.1 + studio(r, .4)*.012*os; vec3 h = normalize(uL1 + v); c += vec3(1.)*pow(max(dot(n, h), 0.), 420.)*2.2*s; c = mix(c, em.rgb*(1.1 + .5*nv), clamp(em.a, 0., 1.)*.78) + em.rgb*em.a*.35; return cur(c*1.02); }'
  ].join('\n');
  var V_AT = 'attribute vec4 dove; attribute vec4 tinta; attribute vec4 em; attribute float let; varying vec3 vP, vC; varying float vR, vLe; varying vec4 vT, vE; void main(){ float k = length(modelViewMatrix[0].xyz); vec4 c = modelViewMatrix*vec4(dove.xyz, 1.); vC = c.xyz; vR = dove.w*k; vT = tinta; vE = em; vLe = let; vec3 z = normalize(-vC), x = normalize(cross(vec3(0., 1., .0001), z)), y = cross(z, x); vec3 q = vC + (x*position.x + y*position.y)*vR*1.12 + z*vR; vP = q; gl_Position = projectionMatrix*vec4(q, 1.); }';
  var F_PROF = 'uniform mat4 projectionMatrix; void prof(vec3 p){ vec4 c = projectionMatrix*vec4(p, 1.); gl_FragDepthEXT = clamp(c.z/c.w*.5 + .5, 0., 1.); }';
  var F_AT = ['varying vec3 vP, vC; varying float vR, vLe; varying vec4 vT, vE; uniform sampler2D uAt; uniform float uLett;', F_PROF, LUCE,
    'void main(){ if (vT.a < .02) discard; vec3 d = normalize(vP); float b = dot(d, vC), h = b*b - dot(vC, vC) + vR*vR; float bo = sqrt(max(0., dot(vC, vC) - b*b))/vR; float px = fwidth(bo); if (bo > 1. + px) discard; vec3 p = d*(b - sqrt(max(h, 0.))), n = normalize(p - vC); vec3 al = pow(vT.rgb, vec3(2.2));',
    '  if (uLett > 0. && vLe >= 0.) { vec3 z = normalize(-vC), x = normalize(cross(vec3(0., 1., .0001), z)), y = cross(z, x); vec2 q = vec2(dot(n, x), dot(n, y)); if (dot(n, z) > .2 && max(abs(q.x), abs(q.y)) < .82) { vec2 u = q/1.64 + .5; vec2 ce = vec2(mod(vLe, ' + LATO + '.), floor(vLe/' + LATO + '.)); float m = texture2D(uAt, vec2((ce.x + u.x)/' + LATO + '., 1. - (ce.y + 1. - u.y)/' + LATO + '.)).r; float lu = dot(vT.rgb, vec3(.3, .59, .11)); al = mix(al, lu > .55 ? vec3(.012, .014, .02) : vec3(.92), smoothstep(.35, .65, m)*uLett); } }',
    '  vec3 c = resa(p, n, al, vE); prof(p); gl_FragColor = vec4(c, vT.a*(1. - smoothstep(1. - px, 1. + px*.5, bo))); }'].join('\n');
  /* il legame: scatola attorno al cilindro da A a B, il cilindro si trova esattamente */
  var V_LE = 'attribute vec4 a; attribute vec4 b; attribute vec3 ta; attribute vec3 tb; attribute vec4 em; varying vec3 vP, vA, vB; varying float vR, vAl; varying vec3 vTa, vTb; varying vec4 vE; void main(){ float k = length(modelViewMatrix[0].xyz); vec3 A = (modelViewMatrix*vec4(a.xyz, 1.)).xyz, B = (modelViewMatrix*vec4(b.xyz, 1.)).xyz; vA = A; vB = B; vR = a.w*k; vAl = b.w; vTa = ta; vTb = tb; vE = em; vec3 z = normalize(B - A), x = normalize(abs(z.y) < .9 ? cross(z, vec3(0., 1., 0.)) : cross(z, vec3(1., 0., 0.))), y = cross(z, x); vec3 q = mix(A, B, position.z + .5) + (x*position.x + y*position.y)*vR*2.3; vP = q; gl_Position = projectionMatrix*vec4(q, 1.); }';
  var F_LE = ['varying vec3 vP, vA, vB; varying float vR, vAl; varying vec3 vTa, vTb; varying vec4 vE;', F_PROF, LUCE,
    'void main(){ if (vAl < .02) discard; vec3 d = normalize(vP), ba = vB - vA, oc = -vA; float bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oc), k2 = bb - bd*bd, k1 = bb*dot(oc, d) - bo*bd, k0 = bb*dot(oc, oc) - bo*bo - vR*vR*bb, h = k1*k1 - k2*k0; vec3 cx = cross(d, ba); float di = abs(dot(oc, cx))/max(1e-6, length(cx))/vR, px = clamp(fwidth(di), 0., .5); if (di > 1. + px) discard; float t = (-k1 - sqrt(max(h, 0.)))/k2, y = bo + t*bd; if (y < 0. || y > bb) discard; vec3 p = d*t, n = (oc + d*t - ba*y/bb)/vR; float u = y/bb, w = fwidth(u); vec3 al = pow(mix(vTa, vTb, smoothstep(.5 - w, .5 + w, u)), vec3(2.2)); vec3 c = resa(p, normalize(n), al, vE); prof(p); gl_FragColor = vec4(c, vAl*(1. - smoothstep(1. - px, 1. + px*.5, di))); }'].join('\n');
  /* l'alone del legame che vibra: distanza minima fra raggio e segmento */
  var F_AL = 'varying vec3 vP, vA, vB; varying float vR, vAl; varying vec3 vTa, vTb; varying vec4 vE; void main(){ if (vE.a < .01) discard; vec3 d = normalize(vP), u = vB - vA, w = -vA; float b = dot(d, u), c = dot(u, u), dd = dot(d, w), e = dot(u, w), D = max(1e-5, c - b*b); float s = clamp((e - b*dd)/D, 0., 1.); vec3 q = vA + u*s; float r = length(q - d*dot(q, d))/(vR/5.); gl_FragColor = vec4(vE.rgb*vE.a*(exp(-r*r*.16)*.55 + exp(-r*.55)*.18), 1.); }';

  function gruppo(T, M, o) {
    o = o || {}; var G = new T.Group(), n = M.el.length, X = M.x.map(function (p) { return p.slice(); }), kR = o.raggio || 1, rL = o.legame || 0.095, i;
    var U = { uA: { value: [] }, uN: { value: Math.min(n, NMAX) }, uAt: { value: atlante(T) }, uLett: { value: o.lettere === false ? 0 : 1 }, uL1: { value: new T.Vector3(-0.5, 0.72, 0.55).normalize() }, uL2: { value: new T.Vector3(0.9, 0.1, 0.35).normalize() }, uAtmo: { value: 0 } }; for (i = 0; i < NMAX; i++) U.uA.value.push(new T.Vector4(0, 0, -1e6, 0));
    var ext = { fragDepth: true, derivatives: true };
    function mat(v, f, altro) { var m = new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: v, fragmentShader: f, extensions: ext }, altro || {})); m.toneMapped = false; return m; }
    /* atomi */
    var q = new T.PlaneGeometry(2, 2), ga = new T.InstancedBufferGeometry(); ga.index = q.index; ga.setAttribute('position', q.attributes.position); ga.instanceCount = n; var dove = new T.InstancedBufferAttribute(new Float32Array(4 * n), 4), tin = new T.InstancedBufferAttribute(new Float32Array(4 * n), 4), ea = new T.InstancedBufferAttribute(new Float32Array(4 * n), 4), le = new T.InstancedBufferAttribute(new Float32Array(n), 1), col = [], R = [], K = [];
    for (i = 0; i < n; i++) { var c = new T.Color(M.colore && M.colore[i] != null ? M.colore[i] : COLORI[M.el[i]] || 0xb0a0b8); col.push(c); R.push((RAGGI[M.el[i]] || 0.46) * kR); K.push(1); tin.setXYZW(i, c.r, c.g, c.b, 1); le.setX(i, LETTERE.indexOf(M.el[i])); }
    ga.setAttribute('dove', dove); ga.setAttribute('tinta', tin); ga.setAttribute('em', ea); ga.setAttribute('let', le); var at = new T.Mesh(ga, mat(V_AT, F_AT, { transparent: true })); at.frustumCulled = false; at.userData.ombra = false; at.renderOrder = 1;
    /* legami: 1, 2 o 3 cilindri; l'aromatico è uno intero e uno sottile verso l'interno dell'anello */
    var vic = M.el.map(function () { return []; }); M.leg.forEach(function (l) { vic[l[0]].push(l[1]); vic[l[1]].push(l[0]); });
    var S = []; M.leg.forEach(function (l, k) { var or = l[2] || 1; if (or === 1.5) { S.push([k, 0, 1]); S.push([k, 1, 0.62]); } else if (or >= 3) [-1, 0, 1].forEach(function (z) { S.push([k, z * 1.25, 0.68]); }); else if (or >= 2) { S.push([k, -0.78, 0.8]); S.push([k, 0.78, 0.8]); } else S.push([k, 0, 1]); });
    var m = S.length, bx = new T.BoxGeometry(1, 1, 1), gl = new T.InstancedBufferGeometry(); gl.index = bx.index; gl.setAttribute('position', bx.attributes.position); gl.instanceCount = m; var A = new T.InstancedBufferAttribute(new Float32Array(4 * m), 4), B = new T.InstancedBufferAttribute(new Float32Array(4 * m), 4), Ta = new T.InstancedBufferAttribute(new Float32Array(3 * m), 3), Tb = new T.InstancedBufferAttribute(new Float32Array(3 * m), 3), el = new T.InstancedBufferAttribute(new Float32Array(4 * m), 4);
    S.forEach(function (s, j) { var l = M.leg[s[0]], g1 = o.grigi, a = col[l[0]], b = col[l[1]]; if (g1) { Ta.setXYZ(j, 0.62, 0.64, 0.68); Tb.setXYZ(j, 0.62, 0.64, 0.68); } else { Ta.setXYZ(j, a.r, a.g, a.b); Tb.setXYZ(j, b.r, b.g, b.b); } });
    gl.setAttribute('a', A); gl.setAttribute('b', B); gl.setAttribute('ta', Ta); gl.setAttribute('tb', Tb); gl.setAttribute('em', el); var lg = new T.Mesh(gl, mat(V_LE, F_LE, { transparent: true })); lg.frustumCulled = false; lg.userData.ombra = false;
    /* l'alone: stessa scatola, dieci volte più larga (un cilindro per legame) */
    var h = M.leg.length, gh = new T.InstancedBufferGeometry(); gh.index = bx.index; gh.setAttribute('position', bx.attributes.position); gh.instanceCount = h; var hA = new T.InstancedBufferAttribute(new Float32Array(4 * h), 4), hB = new T.InstancedBufferAttribute(new Float32Array(4 * h), 4), hE = new T.InstancedBufferAttribute(new Float32Array(4 * h), 4); gh.setAttribute('a', hA); gh.setAttribute('b', hB); gh.setAttribute('ta', new T.InstancedBufferAttribute(new Float32Array(3 * h), 3)); gh.setAttribute('tb', new T.InstancedBufferAttribute(new Float32Array(3 * h), 3)); gh.setAttribute('em', hE);
    var al = new T.Mesh(gh, mat(V_LE.replace('position.z + .5', 'position.z*(1. + 3.*a.w/max(.01, distance(a.xyz, b.xyz))) + .5'), F_AL, { transparent: true, depthWrite: false, depthTest: false, side: T.BackSide, blending: T.AdditiveBlending })); al.frustumCulled = false; al.renderOrder = 3; al.visible = false; al.userData.ombra = false; G.add(lg); G.add(at); G.add(al);
    var vis = M.leg.map(function () { return 1; }), opa = K.slice();
    function v3(a, b) { return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; } function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function un(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    /* direzione in cui si sdoppia il legame: nel piano dei vicini; per l'aromatico punta verso il centro dell'anello */
    function lato(i0, j0) { var d = un(v3(X[i0], X[j0])), s = [0, 0, 0], k = 0, w = null; [[i0, j0], [j0, i0]].forEach(function (e) { vic[e[0]].forEach(function (z) { if (z === e[1]) return; var u = un(v3(X[e[0]], X[z])), pr = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; u = [u[0] - pr * d[0], u[1] - pr * d[1], u[2] - pr * d[2]]; if (Math.hypot(u[0], u[1], u[2]) < 0.1) return; if (!w) w = u; var ar = vic[z].length > 1 && M.el[z] !== 'H' ? 1 : 0.05; s[0] += u[0] * ar; s[1] += u[1] * ar; s[2] += u[2] * ar; k++; }); }); if (Math.hypot(s[0], s[1], s[2]) < 0.15) s = w || cr(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); return un(s); }
    G.posiziona = function (P) {
      if (P) for (var i = 0; i < n; i++) { X[i][0] = P[i][0]; X[i][1] = P[i][1]; X[i][2] = P[i][2]; } for (i = 0; i < n; i++) { dove.setXYZW(i, X[i][0], X[i][1], X[i][2], R[i] * K[i]); tin.setW(i, opa[i]); } dove.needsUpdate = tin.needsUpdate = true;
      var L = M.leg.map(function (l) { return l[2] > 1 ? lato(l[0], l[1]) : [0, 0, 0]; });
      S.forEach(function (s, j) { var l = M.leg[s[0]], u = L[s[0]], e = s[1] * rL * 1.55 * (l[2] === 1.5 ? 1.35 : 1), a = X[l[0]], b = X[l[1]], op = Math.min(opa[l[0]], opa[l[1]]) * vis[s[0]]; A.setXYZW(j, a[0] + u[0] * e, a[1] + u[1] * e, a[2] + u[2] * e, rL * s[2]); B.setXYZW(j, b[0] + u[0] * e, b[1] + u[1] * e, b[2] + u[2] * e, op); }); A.needsUpdate = B.needsUpdate = true;
      M.leg.forEach(function (l, j) { var a = X[l[0]], b = X[l[1]]; hA.setXYZW(j, a[0], a[1], a[2], 0.5); hB.setXYZW(j, b[0], b[1], b[2], 1); }); hA.needsUpdate = hB.needsUpdate = true; return G;
    };
    G.accendi = function (k, c, f) { S.forEach(function (s, j) { if (s[0] === k) el.setXYZW(j, c[0], c[1], c[2], f); }); hE.setXYZW(k, c[0], c[1], c[2], f); el.needsUpdate = hE.needsUpdate = true; var su = false; for (var i = 0; i < h; i++) if (hE.getW(i) > 0.01) su = true; al.visible = su; return G; };
    G.accendiAtomo = function (i, c, f) { ea.setXYZW(i, c[0], c[1], c[2], f); ea.needsUpdate = true; return G; }; G.scala = function (i, k) { K[i] = k; }; G.opaco = function (i, a) { opa[i] = a; }; G.legameVisibile = function (k, a) { vis[k] = a; }; G.lettere = function (s) { U.uLett.value = s ? 1 : 0; };
    /* prima di ogni disegno: i centri nello spazio di chi guarda, per ombre e occlusione */
    var mv = new T.Matrix4(), v = new T.Vector3(); function prima(ren, sc, cam) { mv.multiplyMatrices(cam.matrixWorldInverse, G.matrixWorld); var k = mv.getMaxScaleOnAxis(); for (var i = 0; i < Math.min(n, NMAX); i++) { v.set(X[i][0], X[i][1], X[i][2]).applyMatrix4(mv); U.uA.value[i].set(v.x, v.y, v.z, opa[i] > 0.5 ? R[i] * K[i] * k : 0); } }
    lg.onBeforeRender = at.onBeforeRender = function (r, s, c) { prima(r, s, c); }; at.material.uniformsNeedUpdate = true; G.X = X; G.R = R; G.dati = M; G.libera = function () { [ga, gl, gh].forEach(function (z) { z.dispose(); }); [at, lg, al].forEach(function (z) { z.material.dispose(); }); }; return G.posiziona();
  }
  /** fondale da studio: sfumatura con un alone dietro il soggetto e una vignetta */
  function sfondo(T, a, b) { var m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: new T.Color(a == null ? 0x2a3b55 : a) }, b: { value: new T.Color(b == null ? 0x05080f : b) } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: 'uniform vec3 a, b; varying vec2 v; void main(){ float r = length((v - vec2(0., .12))*vec2(.75, .85)); vec3 c = mix(a, b, smoothstep(0., 1.05, r)); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5453) - .5)/255.; gl_FragColor = vec4(c, 1.); }' })); m.frustumCulled = false; m.renderOrder = -20; m.userData.ombra = false; return m; }
  /** per le scene disegnate su una tela 2D (bsi-mol3d.js): la stessa molecola resa a parte e copiata sulla tela.
      disegna(ctx, W, H, P, scala, k, op, leg): P = [[x, y, z]] in ångström già ruotate (z verso chi guarda), scala = pixel per ångström */
  var com = null;
  function motore(T) { if (com !== null) return com; try { var r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); com = { r: r, w: 0, h: 0 }; r.domElement.addEventListener('webglcontextlost', function () { com = false; }); } catch (e) { com = false; } return com; }
  function quadro(M) {
    var Q = { pronto: false, libera: function () { if (Q.G) { Q.G.libera(); Q.G = null; } Q.pronto = false; } }; if (!g.BSILab3D || !g.BSILab3D.caricaThree) return Q;
    g.BSILab3D.caricaThree().then(function (T) { if (!motore(T)) return; Q.sc = new T.Scene(); Q.G = gruppo(T, M); Q.sc.add(Q.G); Q.cam = new T.PerspectiveCamera(40, 1, 20, 3000); Q.pronto = true; }).catch(function () { });
    Q.disegna = function (ctx, W, H, P, scala, k, op, leg) {
      var m = com; if (!Q.pronto || !m) return false; var d = Math.max(1, Math.min(3, ctx.canvas.width / W)), w = Math.round(W * d), h = Math.round(H * d); if (m.w !== w || m.h !== h) { m.r.setPixelRatio(1); m.r.setSize(w, h, false); m.w = w; m.h = h; } Q.cam.fov = 2 * Math.atan(H / 2 / 350) * 180 / Math.PI; Q.cam.aspect = W / H; Q.cam.updateProjectionMatrix();
      var i; for (i = 0; i < P.length; i++) { Q.G.scala(i, k[i]); Q.G.opaco(i, op[i]); } for (i = 0; i < leg.length; i++) Q.G.legameVisibile(i, leg[i]); Q.G.scale.setScalar(scala); Q.G.position.z = -350; Q.G.posiziona(P); m.r.render(Q.sc, Q.cam); ctx.drawImage(m.r.domElement, 0, 0, W, H); return true;
    }; return Q;
  }
  g.BSIMolVere = { quadro: quadro, gruppo: gruppo, sfondo: sfondo, COLORI: COLORI, RAGGI: RAGGI, LETTERE: LETTERE, NMAX: NMAX };
})(typeof window !== 'undefined' ? window : globalThis);
