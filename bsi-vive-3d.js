/* ═══════════════════════════════════════════════════════════════════════════
   bsi-vive-3d.js — 🧊 le sezioni in movimento, dal vero (v358)
   BioSpecInfo · © Samuele Pio Provenzano

   La stessa simulazione di bsi-vive-a/b.js vista come la vedrebbe una cinepresa: vetro,
   liquidi, sangue, cristalli, fiamme. Qui non si calcola niente di nuovo: ogni scena
   legge lo stato `s` che il modello aggiorna, quindi numeri e immagine coincidono.
   Forme misurate: globulo rosso (Evans e Fung, 1972), raggi ionici del sale, distanze
   delle molecole. Vetreria e fiamma sono modellate a mano; le grandezze non sono in
   scala fra loro (una molecola accanto a un becher).
   V.TRE[id] = function (A, s) → passo(dt); A: attrezzi della scena.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, V = g.BSIVive, L3 = g.BSILab3D; if (!F || !V || !L3) return;
  var t = F.t, el = F.el, K = V.K, PI = Math.PI, TRE = {};
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seme(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  /* ── gli attrezzi ── */
  function Attrezzi(T, S) {
    var A = { T: T, S: S }, v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), M = new T.Matrix4(), su = new T.Vector3(0, 1, 0), uno = new T.Vector3(1, 1, 1), C = new T.Color();
    A.metti = function (o) { S.radice.add(o); return o; };
    A.mat = function (col, o) { var p = { color: col, roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2 }; for (var k in o || {}) p[k] = o[k]; return new T.MeshPhysicalMaterial(p); };
    A.metallo = function (col) { return new T.MeshStandardMaterial({ color: col || 0xb9c3cf, roughness: 0.28, metalness: 0.95 }); };
    /* giro di un profilo [raggio, quota] attorno all'asse z */
    A.tornio = function (p, m, n, da, quanto) { var G = new T.LatheGeometry(p.map(function (a) { return new T.Vector2(Math.max(1e-4, a[0]), a[1]); }), n || 64, da || 0, quanto || 2 * PI); G.rotateX(PI / 2); G.computeVertexNormals(); return new T.Mesh(G, m); };
    /* vetro: quasi trasparente di fronte, chiaro sui bordi, con i riflessi di due pannelli alti */
    A.vetro = function (tinta) {
      return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(tinta || 0xcfe6ff) } },
        vertexShader: 'varying vec3 n, p; void main(){ vec4 l = vec4(position, 1.); vec3 o = normal;\n#ifdef USE_INSTANCING\n l = instanceMatrix*l; o = mat3(instanceMatrix)*o;\n#endif\n vec4 m = modelViewMatrix*l; p = m.xyz; n = normalMatrix*o; gl_Position = projectionMatrix*m; }',
        fragmentShader: 'uniform vec3 c; varying vec3 n, p; void main(){ vec3 N = normalize(n), V = normalize(-p); if (dot(N, V) < 0.) N = -N; float d = dot(N, V), f = pow(1. - d, 2.6); vec3 r = reflect(-V, N); float a = smoothstep(.10, .16, r.x)*smoothstep(.46, .40, r.x)*smoothstep(-.6, .1, r.y), b = smoothstep(-.62, -.58, r.x)*smoothstep(-.44, -.48, r.x); float k = .05 + .62*f + .34*a*(.4 + f) + .16*b; gl_FragColor = vec4(mix(c, vec3(1.), .35 + .5*a), clamp(k, 0., .85)); }' });
    };
    A.cristalleria = function (p, n) { var m = A.metti(A.tornio(p, A.vetro(), n || 72)); m.renderOrder = 20; m.userData.ombra = false; return m; };
    /* liquido: colore che si può cambiare, più denso dove lo strato è spesso; il pelo in alto è uno specchio leggero */
    A.liquido = function (col, op) { var m = new T.MeshPhysicalMaterial({ color: col, transparent: true, opacity: op || 0.42, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: T.DoubleSide }); m.emissive = m.color; m.emissiveIntensity = 0.38; return m; };   /* il liquido lascia passare la luce: un po’ del suo colore si vede anche in ombra */
    A.riempi = function (rag, z0, z1, mat, vecchio) { var p = [[0, z0]], i, n = 24; for (i = 0; i <= n; i++) { var z = z0 + (z1 - z0) * i / n; p.push([rag(z), z]); } p.push([0, z1]); var o = A.tornio(p, mat, 56); o.renderOrder = 6; o.userData.ombra = false; if (vecchio) { vecchio.geometry.dispose(); vecchio.geometry = o.geometry; return vecchio; } return A.metti(o); };
    /* n corpi uguali: dai(i, x, y, z, r, colore) */
    A.tanti = function (n, geo, mat) {
      var m = new T.InstancedMesh(geo || new T.SphereGeometry(1, 20, 14), mat || A.mat(0xffffff), n); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); for (var i = 0; i < n; i++) { M.makeScale(1e-5, 1e-5, 1e-5); m.setMatrixAt(i, M); m.setColorAt(i, C.set(0xffffff)); } A.metti(m);
      m.dai = function (i, x, y, z, r, col, qu) { M.compose(v.set(x, y, z), qu || q.identity(), w.set(r, r, r)); m.setMatrixAt(i, M); if (col != null) m.setColorAt(i, C.set(col)); };
      m.via = function (i) { M.makeScale(1e-5, 1e-5, 1e-5); m.setMatrixAt(i, M); }; m.fatto = function () { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; return m;
    };
    /* un'asta fra due punti (geometria alta 1 lungo y) */
    A.asta = function (r, mat) { return A.metti(new T.Mesh(new T.CylinderGeometry(r, r, 1, 20), mat || A.mat(0xd5dde6))); };
    A.stendi = function (o, a, b, sp) { v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); var l = v.length() || 1e-6; o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(su, v.multiplyScalar(1 / l)); o.scale.set(sp || 1, l, sp || 1); };
    A.sfera = function (r, mat) { return A.metti(new T.Mesh(new T.SphereGeometry(r, 48, 32), mat)); };
    /* fiamma: un cono di luce che trema, in due strati */
    A.fiamma = function (r, h) {
      var U = { t: { value: 0 }, k: { value: 1 }, tipo: { value: 0 } }, G = new T.PlaneGeometry(2 * r, h, 1, 1); G.translate(0, h / 2, 0);
      var m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: U,
        vertexShader: 'varying vec2 u; void main(){ u = uv; vec4 m = modelViewMatrix*vec4(0., 0., 0., 1.); vec3 a = normalize((modelViewMatrix*vec4(0., 0., 1., 0.)).xyz); vec3 d = normalize(cross(a, vec3(0., 0., 1.))); m.xyz += d*position.x + a*position.y; gl_Position = projectionMatrix*m; }',
        fragmentShader: 'uniform float t, k, tipo; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); } void main(){ float y = u.y, x = (u.x - .5)*2.; x += (n(vec2(x*2., y*3. - t*4.)) - .5)*.5*y; float w = .62*pow(1. - y, .7)*smoothstep(-.02, .12, y); float a = smoothstep(w, w*.35, abs(x)); a *= .7 + .5*n(vec2(x*5., y*6. - t*7.)); float cuore = smoothstep(w*.5, 0., abs(x))*smoothstep(.55, .05, y); vec3 blu = mix(vec3(.12, .32, 1.), vec3(.45, .85, 1.), cuore), gia = mix(vec3(1., .32, .05), vec3(1., .86, .45), cuore + .3*(1. - y)); gl_FragColor = vec4(mix(blu, gia, tipo)*a*k, a*k); }' }));
      m.renderOrder = 30; m.userData.ombra = false; m.frustumCulled = false; A.metti(m); m.muovi = function (dt, k, tipo) { U.t.value += dt; U.k.value = k; U.tipo.value = tipo || 0; m.visible = k > 0.01; }; return m;
    };
    /* un raggio di luce */
    A.raggio = function (r, col) { var m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 24, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 15; m.userData.ombra = false; return A.metti(m); };
    A.becher = function (x, y, r, h) { var p = [[0, 0.03], [r * 0.9, 0.03], [r * 0.985, 0.08], [r, 0.2], [r, h], [r * 1.07, h + 0.05], [r * 1.03, h + 0.07], [r * 0.955, h], [r * 0.955, 0.2], [r * 0.9, 0.1], [0, 0.1]], m = A.cristalleria(p); m.position.set(x, y, 0); return m; };
    A.etichetta = function (s, x, y, z, h, col) { var e = L3.testo3d(T, s, col || '#e6eef7', h || 0.28); e.position.set(x, y, z); return A.metti(e); };
    A.colore = function (s) { var m = String(s).match(/\d+(\.\d+)?/g); return new T.Color(m[0] / 255, m[1] / 255, m[2] / 255); };
    return A;
  }

  /* ═══ il globulo rosso: profilo misurato da Evans e Fung, in µm ═══ */
  function profilo(r) { var x = r * r; return 0.5 * Math.sqrt(Math.max(0, 1 - x)) * (0.81 + 7.83 * x - 4.39 * x * x); }
  function globuloGeo(T, n, m) { var p = [], i; for (i = 0; i <= n; i++) { var th = PI * i / n - PI / 2, r = Math.cos(th); p.push(new T.Vector2(Math.max(1e-4, 3.91 * r), (th < 0 ? -1 : 1) * profilo(r))); } var G = new T.LatheGeometry(p, m || 40); G.computeVertexNormals(); return G; }
  function sangue(A) { return A.mat(0x8c0d17, { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, emissive: 0x160203 }); }

  TRE.globulo = function (A, s) {
    var T = A.T, n = 72, m = 96, G = globuloGeo(T, n, m), P = G.attributes.position, base = new Float32Array(P.array), mat = sangue(A), c = A.metti(new T.Mesh(G, mat)), rs = Math.sqrt(135 / 4 / PI), nu = 16, alt = A.tanti(nu, globuloGeo(T, 28, 32), sangue(A)), q = new T.Quaternion(), e = new T.Euler(), ac = A.tanti(140, new T.SphereGeometry(1, 12, 8), A.mat(0x5db4ff, { emissive: 0x0b3560, clearcoat: 1 })), emo = A.tanti(160, new T.SphereGeometry(1, 10, 8), A.mat(0xd22a2a, { emissive: 0x4a0508 })), v0 = 1, tm = 0;
    mat.transparent = true; A.S.inquadra(14, 0.6, 1.15); var W = []; for (var i = 0; i < 140; i++) W.push([seme(i), seme(i + 500) * 2 - 1, seme(i + 900) * 2 * PI]);
    function forma(v) {
      var f = lim((v - 1) / (K.globulo.lisi - 1), 0, 1), gr = lim((1 - v) / 0.35, 0, 1), a = P.array, i, j, k; for (k = 0; k < P.count; k++) { var x = base[3 * k], y = base[3 * k + 1], z = base[3 * k + 2], R = Math.hypot(x, z) / 3.91, l = Math.hypot(R, 0) , th = Math.acos(lim(R, 0, 1)), sy = y < 0 ? -1 : 1, rr = (3.91 * R) * (1 - f) + rs * Math.cos(th) * f, yy = y * (1 - f) + sy * rs * Math.sin(th) * f, an = Math.atan2(z, x), sp = 1; if (gr > 0) { sp = 1 - 0.13 * gr + 0.13 * gr * Math.sin(an * 9 + 2 * sy) * Math.sin(th * 5 + 1); yy *= 1 - 0.42 * gr; } a[3 * k] = Math.cos(an) * rr * sp; a[3 * k + 1] = yy * sp + (gr ? sy * 0.25 * gr * Math.sin(an * 7) * Math.sin(th * 6) * R : 0); a[3 * k + 2] = Math.sin(an) * rr * sp; }
      P.needsUpdate = true; G.computeVertexNormals(); /* la cucitura del tornio: le due file di punti coincidenti prendono la stessa normale */ var N = G.attributes.normal.array, u = (n + 1) * m * 3; for (i = 0; i <= n; i++) for (j = 0; j < 3; j++) { var z1 = N[3 * i + j] + N[u + 3 * i + j]; N[3 * i + j] = N[u + 3 * i + j] = z1; }
    }
    forma(1);
    return function (dt) {
      tm += dt; var v = Math.min(s.v, K.globulo.lisi), rotto = s.ro > 0 ? lim(s.ro / 1.2, 0, 1) : 0, d = K.globulo.vol(s.o, s.b / 100) - s.v; if (Math.abs(v - v0) > 1e-4) { forma(v); v0 = v; } c.rotation.set(0.9 + 0.25 * Math.sin(tm * 0.35), 0.2 * Math.sin(tm * 0.27), tm * 0.12); mat.opacity = 1 - 0.78 * rotto; mat.depthWrite = rotto < 0.05; c.scale.setScalar(1 + 0.12 * rotto);
      for (var i = 0; i < nu; i++) { var u = (i % 5 - 2) * 5.2 + 3 * (seme(i) - 0.5), w0 = (Math.floor(i / 5) - 1.2) * 5 + 2.5 * (seme(i + 40) - 0.5), pr = 11 + 9 * seme(i + 70); q.setFromEuler(e.set(tm * 0.2 * (seme(i) - 0.3) + i, tm * 0.17 + i * 2, 0)); alt.dai(i, -0.753 * pr - 0.565 * u, -0.515 * pr + 0.825 * u, -0.41 * pr + w0 + 0.4 * Math.sin(tm * 0.5 + i), 0.96, 0xffffff, q); } alt.fatto();
      var fl = lim(d * 6, -1, 1); W.forEach(function (w, i) { w[0] = (w[0] + dt * (0.03 + 0.35 * Math.abs(fl))) % 1; var k = fl >= 0 ? 1 - w[0] : w[0], R = 3.4 + 6 * k, h = Math.sqrt(1 - w[1] * w[1]), vis = Math.abs(fl) > 0.03 && !rotto; if (vis) ac.dai(i, R * h * Math.cos(w[2]), R * h * Math.sin(w[2]), R * w[1] * 0.8, 0.12); else ac.via(i); }); ac.fatto();
      for (i = 0; i < 160; i++) { if (!rotto) { emo.via(i); continue; } var h2 = seme(i + 7) * 2 - 1, k2 = seme(i + 3) * 2 * PI, R2 = 1 + s.ro * 2.2 * (0.4 + seme(i + 60)), s2 = Math.sqrt(1 - h2 * h2); emo.dai(i, R2 * s2 * Math.cos(k2), R2 * s2 * Math.sin(k2), R2 * h2, 0.13); } emo.fatto();
    };
  };

  /* ═══ dentro il vaso: parete tagliata, placca, globuli trascinati dal profilo parabolico ═══ */
  TRE.placca = function (A, s) {
    var T = A.T, L = 16, R0 = 2.5, N = 260, su = null, pl = null, gl = A.tanti(N, globuloGeo(T, 22, 26), sangue(A)), pi = A.tanti(60, new T.SphereGeometry(1, 12, 8), A.mat(0xf2e3c2, { roughness: 0.6 })), bi = A.tanti(4, new T.SphereGeometry(1, 28, 20), A.mat(0xe9e6f5, { roughness: 0.75, clearcoat: 0 })), B = [], q = new T.Quaternion(), e = new T.Euler(), prima = -1, tm = 0;
    var muro = A.mat(0xb5474f, { roughness: 0.38, clearcoat: 0.8, side: T.DoubleSide }), fuori = A.mat(0x7a2c37, { roughness: 0.7, clearcoat: 0.1, side: T.DoubleSide }), giallo = A.mat(0xe6bd62, { roughness: 0.55, clearcoat: 0.4, side: T.DoubleSide }), taglio = A.mat(0xd98a86, { roughness: 0.6, side: T.DoubleSide }); /* l'apertura guarda chi osserva */ var A0 = 0.265 * PI, AQ = 1.12 * PI, gr = A.metti(new T.Group());
    for (var i = 0; i < N; i++) B.push([seme(i), 0.9 * Math.sqrt(seme(i + 300)), seme(i + 600) * 2 * PI, seme(i + 77) * 6]);
    A.S.inquadra(15, -PI / 2 + 0.25, 1.02);
    function giro(f, m, a, b) { var p = [], i, n = 120; for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n; p.push([f(x), (x - 0.5) * L]); } var o = A.tornio(p, m, 60, A0, AQ); A.S.radice.remove(o); gr.add(o); return o; }
    function faccia(f1, f2, m, a, b) { [A0, A0 + AQ].forEach(function (an) { var sh = new T.Shape(), n = 80, i; for (i = 0; i <= n; i++) { var x = a + (b - a) * i / n; if (i) sh.lineTo(f1(x), (x - 0.5) * L); else sh.moveTo(f1(x), (x - 0.5) * L); } for (i = n; i >= 0; i--) { x = a + (b - a) * i / n; sh.lineTo(f2(x), (x - 0.5) * L); } var G = new T.ShapeGeometry(sh); /* stessa piega del tornio: x → raggio, y → asse */ G.rotateY(an - PI / 2); G.rotateX(PI / 2); gr.add(new T.Mesh(G, m)); }); }
    function costruisci(st) { while (gr.children.length) { var o = gr.children.pop(); o.geometry.dispose(); } var r = function (x) { return K.raggio(st, lim(x, 0, 1)) * R0; }, c = function () { return R0; }; giro(c, muro, 0, 1); giro(function () { return R0 * 1.28; }, fuori, 0, 1); faccia(c, function () { return R0 * 1.28; }, taglio, 0, 1); if (st > 0.01) { giro(r, giallo, 0.3, 0.7); faccia(r, c, giallo, 0.3, 0.7); } gr.rotation.set(0, PI / 2, 0); A.S.sporca = true; }
    return function (dt) {
      var st = s.st / 100, f = K.stenosi(st), i; tm += dt; if (Math.abs(st - prima) > 0.004) { costruisci(st); prima = st; }
      function posa(b) { var r = K.raggio(st, b[0]); b[0] += (0.42 * f / (r * r) * (1 - b[1] * b[1]) + 0.004) * dt; if (b[0] > 1) b[0] -= 1; r = K.raggio(st, b[0]) * R0 * 0.93; return [(b[0] - 0.5) * L, Math.cos(b[2]) * b[1] * r, Math.sin(b[2]) * b[1] * r]; }
      for (i = 0; i < N; i++) { var b = B[i], p = posa(b); q.setFromEuler(e.set(b[3] + b[0] * 9 * b[1], b[2], b[3] * 2 + b[0] * 6)); gl.dai(i, p[0], p[1], p[2], 0.105, 0xffffff, q); } gl.fatto();
      if (!pi.B) { pi.B = []; for (i = 0; i < 64; i++) pi.B.push([seme(i + 11), 0.5 + 0.45 * seme(i + 21), seme(i + 31) * 2 * PI]); } for (i = 0; i < 60; i++) { p = posa(pi.B[i]); pi.dai(i, p[0], p[1], p[2], 0.09); } pi.fatto(); for (i = 0; i < 4; i++) { p = posa(pi.B[60 + i]); bi.dai(i, p[0], p[1] * 0.8, p[2] * 0.8, 0.42 * Math.min(1, K.raggio(st, pi.B[60 + i][0]) + 0.25)); } bi.fatto();
    };
  };

  /* ═══ la buretta ═══ */
  TRE.titola = function (A, s) {
    var T = A.T, h = 2.6, rb = 1.45, rag = function (z) { return z < 0.25 ? rb - 0.12 * Math.pow(1 - z / 0.25, 2) : z < 2.1 ? rb + (0.42 - rb) * (z - 0.25) / 1.85 : 0.42; }, p = [[0, 0.02]], i; for (i = 0; i <= 40; i++) p.push([rag(h * i / 40), h * i / 40]); p.push([0.5, h + 0.04]); A.cristalleria(p);
    A.cristalleria([[0.17, 4], [0.17, 9], [0.2, 9.04]]); A.cristalleria([[0.17, 4], [0.1, 3.85], [0.07, 3.6], [0.045, 3.1]]); var ru = A.asta(0.09, A.mat(0x2f6fd0)); A.stendi(ru, [-0.42, 0, 3.78], [0.42, 0, 3.78]);
    for (i = 0; i <= 20; i++) { var r0 = A.metti(new T.Mesh(new T.TorusGeometry(0.173, 0.006, 6, 40, i % 2 ? PI * 0.7 : 2 * PI), new T.MeshBasicMaterial({ color: 0xe8f2ff }))); r0.position.z = 4.2 + i * 0.23; r0.userData.ombra = false; }
    var me = A.metallo(), so = A.asta(0.07, me); A.stendi(so, [-1.9, 1.1, 0], [-1.9, 1.1, 9]); var pi = A.metti(new T.Mesh(new T.BoxGeometry(3.4, 2.6, 0.14), A.mat(0x222c38, { roughness: 0.55 }))); pi.position.set(-0.6, 0.3, -0.12); var mo = A.asta(0.05, me); A.stendi(mo, [-1.9, 1.1, 7], [0, 0, 7]); var an = A.metti(new T.Mesh(new T.TorusGeometry(0.2, 0.05, 12, 40), me)); an.position.z = 7;
    var mb = A.liquido(0xbfe0ff, 0.5), lb = null, ml = A.liquido(0xcfe6ff, 0.4), lq = null, go = A.sfera(0.075, A.liquido(0xcfe8ff, 0.85)), ag = A.metti(new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.7, 20), A.mat(0xffffff))), sc = A.sfera(0.3, new T.MeshBasicMaterial({ color: 0xff3d9a, transparent: true, opacity: 0.3, depthWrite: false })), u = -9, rosa = new T.Color(0xf0307f), chiaro = new T.Color(0xcfe6ff), tm = 0; sc.renderOrder = 7; sc.userData.ombra = false;
    A.S.inquadra(9.6, -1.15, 1.25); A.S.vista.bersaglio.set(0, 0, 2.5);
    return function (dt) { tm += dt; var li = 0.95 + 0.5 * s.V / 50, f = K.fenolftaleina(V.SCENE.titola.calc(s, s.V)); if (Math.abs(s.V - u) > 0.15) { u = s.V; lq = A.riempi(function (z) { return rag(z) * 0.965; }, 0.05, li, ml, lq); lb = A.riempi(function () { return 0.155; }, 3.9, 8.9 - 4.6 * s.V / 50, mb, lb); }
      ml.color.copy(chiaro).lerp(rosa, f); ml.opacity = 0.36 + 0.34 * f; var k = (s.g || 0) % 1, zz = 3.05 - 0.05 - (3 - li) * k * k; go.position.set(0, 0, zz); go.scale.set(1, 1, 1.25); go.visible = k < 0.97; sc.position.set(0.1 * Math.sin(tm * 5), 0.1 * Math.cos(tm * 5), li - 0.25); sc.scale.setScalar(0.4 + k); sc.material.opacity = 0.34 * (1 - k) * (0.25 + 0.75 * lim(f * 20, 0, 1)); ag.position.z = 0.16; ag.rotation.z = tm * 9; };
  };

  /* ═══ tampone e specie: soluzioni con le loro molecole ═══ */
  TRE.tampone = function (A, s) {
    var pos = [-1.7, 1.7], mt = pos.map(function (x) { A.becher(x, 0, 1.35, 3); var m = A.liquido(0xffffff, 0.5), o = A.riempi(function () { return 1.27; }, 0.12, 2.3, m); o.position.x = x; return m; }), B = A.tanti(120), go = A.tanti(2, null, A.liquido(0xffd0c0, 0.9)), tm = 0; A.S.inquadra(9.5, -PI / 2, 1.18); A.S.vista.bersaglio.set(0, 0, 1.5);
    A.etichetta(t('acqua', 'water'), -1.7, 0, 3.5, 0.32); A.etichetta(t('tampone', 'buffer'), 1.7, 0, 3.5, 0.32);
    return function (dt) { tm += dt; var d = V.SCENE.tampone, w = d.pha(s, 0, s.ac), p = d.pha(s, 1, s.ac), f = 1 / (1 + Math.pow(10, -s.r)), q = lim((s.ct * f - s.ac) / s.ct, 0, 1), i; mt[0].color.copy(A.colore(V.ut.tintaPH(w, 1))); mt[1].color.copy(A.colore(V.ut.tintaPH(p, 1)));
      for (i = 0; i < 120; i++) { var a = seme(i) * 2 * PI + tm * 0.12 * (seme(i + 5) - 0.5), r = 1.12 * Math.sqrt(seme(i + 50)), z = 0.25 + 1.95 * ((seme(i + 90) + 0.05 * Math.sin(tm * 0.8 + i)) % 1); B.dai(i, 1.7 + r * Math.cos(a), r * Math.sin(a), Math.abs(z), 0.085, seme(i + 200) < q ? '#5eead4' : '#ffb35c'); } B.fatto(); [0, 1].forEach(function (j) { var k = (tm * 0.9 + j * 0.5) % 1; if (s.ac > 0) go.dai(j, pos[j], 0, 4.6 - 2.3 * k * k, 0.09); else go.via(j); }); go.fatto(); };
  };
  TRE.specie = function (A, s) {
    A.becher(0, 0, 1.6, 3.2); var m = A.liquido(0xffffff, 0.34), B = A.tanti(90), H = A.tanti(270, null, A.mat(0xffffff)), tm = 0; A.riempi(function () { return 1.51; }, 0.12, 2.8, m); A.S.inquadra(8, -1.2, 1.16); A.S.vista.bersaglio.set(0, 0, 1.5);
    return function (dt) { tm += dt; m.color.copy(A.colore(V.ut.tintaPH(s.pH, 1))); var n = V.ACIDI[s.a][1].length; s.m.forEach(function (o, i) { var a = o.x * 2 * PI + i, r = 1.3 * Math.sqrt(seme(i)), z = 0.3 + 2.3 * o.y, x = r * Math.cos(a), y = r * Math.sin(a), j; B.dai(i, x, y, z, 0.12, V.ut.CSP[o.k]); for (j = 0; j < 3; j++) { var b = tm * 1.5 + i + j * 2.1; if (j < n - o.k) H.dai(3 * i + j, x + 0.14 * Math.cos(b), y + 0.14 * Math.sin(b), z + 0.05 * Math.sin(b * 2), 0.045); else H.via(3 * i + j); } }); B.fatto(); H.fatto(); };
  };

  /* ═══ cuvette ═══ */
  function cuvetta(A, x, y, col, op) { var T = A.T, m = A.liquido(col, op), l = A.metti(new T.Mesh(new T.BoxGeometry(0.86, 0.86, 2.2), m)); l.position.set(x, y, 1.18); l.renderOrder = 6; l.userData.ombra = false; [[0, 0.48, 0.96, 0.05], [0, -0.48, 0.96, 0.05], [0.48, 0, 0.05, 0.96], [-0.48, 0, 0.05, 0.96]].forEach(function (p) { var v = A.metti(new T.Mesh(new T.BoxGeometry(p[2], p[3], 2.8), A.vetro())); v.position.set(x + p[0], y + p[1], 1.4); v.renderOrder = 20; v.userData.ombra = false; }); return m; }
  TRE.taratura = function (A, s) {
    var T = A.T, C = [5, 15, 30, 45, 60, 80], u = V.uLuce, m = C.map(function (c, i) { return cuvetta(A, (i - 2.5) * 1.35, 0, 0xc040b0, 0.1 + 0.65 * c / 80); }), r1 = A.raggio(0.16, 0x55ff44), r2 = A.raggio(0.16, 0x55ff44), la = A.metti(new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.9, 40), A.metallo(0x55606e))), de = A.metti(new T.Mesh(new T.BoxGeometry(0.9, 0.35, 0.9), A.metallo(0x3c4654))), x = 0; A.S.inquadra(11, -1.0, 1.1); A.S.vista.bersaglio.set(0, 0, 1);
    C.forEach(function (c, i) { A.etichetta(c + ' µM', (i - 2.5) * 1.35, -0.2, 3.1, 0.24); });
    return function (dt) { var X = (s.j - 2.5) * 1.35; x += (X - x) * Math.min(1, dt * 6); la.position.set(x, -2.3, 1.2); de.position.set(x, 2.1, 1.2); A.stendi(r1, [x, -1.9, 1.2], [x, 0, 1.2]); A.stendi(r2, [x, 0, 1.2], [x, 1.95, 1.2]); var c = A.colore(g.BSIScoperte.ut.luce(s.la)); r1.material.color.copy(c); r2.material.color.copy(c); r1.material.opacity = 0.6; r2.material.opacity = 0.6 * Math.pow(10, -s.e * C[s.j] * 1e-6); };
  };
  TRE.colorante = function (A, s) {
    var T = A.T, m = cuvetta(A, 3.6, 0, 0xffffff, 0.6), at = A.tanti(17, null, A.mat(0xffffff)), le = [], nu = A.tanti(24, new T.SphereGeometry(1, 24, 16), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, roughness: 0.2, depthWrite: false, clearcoat: 1 })), r = A.raggio(0.12, 0xffffff), i, tm = 0; nu.renderOrder = 9; nu.userData.ombra = false; for (i = 0; i < 16; i++) le.push(A.asta(0.07, A.mat(0xc8d2de))); A.S.inquadra(11, -1.35, 1.2); A.S.vista.bersaglio.set(0.6, 0, 1.1);
    return function (dt) { tm += dt; var n = s.p + 2, i, l = K.cianina(s.p), ec = Math.sin(tm * 6), P = []; for (i = 0; i < 17; i++) { if (i < n) { var x = -1.2 + (i - (n - 1) / 2) * 0.46, z = 1.2 + (i % 2 ? 0.14 : -0.14); P.push([x, 0, z]); at.dai(i, x, 0, z, i === 0 || i === n - 1 ? 0.19 : 0.165, i === 0 || i === n - 1 ? '#4d7dff' : '#59636f'); } else at.via(i); } at.fatto(); le.forEach(function (o, i) { o.visible = i < n - 1; if (o.visible) A.stendi(o, P[i], P[i + 1]); });
      for (i = 0; i < 12; i++) { if (i < n) { var c = i / (n - 1) * 2 - 1, k = 0.18 + 0.13 * ec * c; nu.dai(2 * i, P[i][0], 0, P[i][2] + 0.32, k, '#5eead4'); nu.dai(2 * i + 1, P[i][0], 0, P[i][2] - 0.32, k, '#ff8f6b'); } else { nu.via(2 * i); nu.via(2 * i + 1); } } nu.fatto();
      var co = g.BSIScoperte.ut.luce(lim(l, 380, 760)), re = V.ut.tintaDopo(l); r.material.color.copy(A.colore(co)); r.material.opacity = l < 390 || l > 750 ? 0.16 : 0.6; A.stendi(r, [-1.2, -4, 1.2], [-1.2, 0, 1.2]); m.color.copy(A.colore(re)); };
  };

  /* ═══ dal ghiaccio al vapore ═══ */
  TRE.riscalda = function (A, s) {
    var T = A.T, N = 80, Z = 3, O = A.tanti(N * Z), H = A.tanti(N * Z * 2, null, A.mat(0xffffff)), bo = A.tanti(40, new T.SphereGeometry(1, 16, 12), A.vetro(0xe8f6ff)), m = A.liquido(0x3f8fe0, 0.22), liq = null, ul = -1, fi = A.fiamma(1, 2.3), be = A.metti(new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 1.4, 32), A.metallo())), tm = 0; be.rotation.x = PI / 2; be.position.z = -2.5; fi.position.z = -1.85; A.becher(0, 0, 1.75, 4.3); A.S.inquadra(12.5, -1.25, 1.22); A.S.vista.bersaglio.set(0, 0, 1.1);
    var tr = A.metti(new T.Mesh(new T.TorusGeometry(1.5, 0.05, 12, 60), A.metallo())); tr.position.z = -0.03; [0, 1, 2].forEach(function (i) { var a = A.asta(0.05, A.metallo()), k = i * 2.094 + 0.5; A.stendi(a, [1.5 * Math.cos(k), 1.5 * Math.sin(k), -0.03], [1.8 * Math.cos(k), 1.8 * Math.sin(k), -3.2]); });
    return function (dt) { tm += dt; var r = K.riscalda(s.Q), li = 1.9 * (1 - r.v * 0.92); fi.muovi(dt, 1.1 + s.w / 2500, 0.18); if (Math.abs(li - ul) > 0.03) { ul = li; liq = A.riempi(function () { return 1.66; }, 0.12, 0.2 + li, m, liq); } m.opacity = 0.08 + 0.2 * r.l;
      s.m.forEach(function (o, i) { var st = o.o < r.v ? 2 : o.o < r.l ? 1 : 0; for (var j = 0; j < Z; j++) { var y = (j - 1) * 0.75 + (st ? 0.3 * Math.sin(tm * (st === 2 ? 1.3 : 0.9) + i * 1.7 + j * 2) : 0) + (Math.floor(i / 10) % 2 && !st ? 0.18 : 0), x = (o.x - 0.5) * 2.7, z = 0.25 + (0.955 - o.y) * 4.2, k = i * 3 + j, an = i + j + (st ? tm * (1 + i % 3) : 0), l = Math.sqrt(Math.max(0, 1.5 * 1.5 - y * y)), X = lim(x, -l, l), c = 0.13; O.dai(k, X, y, z, 0.15, st === 2 ? '#ff8f6b' : st ? '#4d9dff' : '#a9dcff'); H.dai(2 * k, X + c * Math.cos(an), y + 0.05, z + c * Math.sin(an), 0.085); H.dai(2 * k + 1, X + c * Math.cos(an + 1.82), y - 0.05, z + c * Math.sin(an + 1.82), 0.085); } }); O.fatto(); H.fatto();
      for (var i = 0; i < 40; i++) { if (r.f !== 3 || seme(i) > 0.35 + r.v) { bo.via(i); continue; } var k = (tm * (0.5 + 0.5 * seme(i + 9)) + seme(i + 4)) % 1, a = seme(i + 2) * 2 * PI, R = 1.4 * Math.sqrt(seme(i + 6)); if (0.2 + li * k > li + 0.15) bo.via(i); else bo.dai(i, R * Math.cos(a), R * Math.sin(a), 0.2 + li * k, 0.05 + 0.14 * k); } bo.fatto(); };
  };

  /* ═══ geometrie, simmetrie, cristalli ═══ */
  TRE.coppie = function (A, s) {
    var T = A.T, p = [], i; for (i = 0; i <= 40; i++) { var u = i / 40, y, a0; a0 = PI / 2 * (1 - u); y = 1.8 * Math.cos(a0) * Math.cos(a0); p.push(new T.Vector2(Math.max(1e-4, 0.92 * y * Math.sin(a0)), y * Math.cos(a0))); } var G = new T.LatheGeometry(p, 48); G.computeVertexNormals(); var ma = new T.MeshPhysicalMaterial({ color: 0x35d6c0, transparent: true, opacity: 0.62, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, side: T.DoubleSide, depthWrite: false }), L = [], E = A.tanti(16, null, A.mat(0xffd24a, { emissive: 0x6b4a00 })), su = new T.Vector3(0, 1, 0), v = new T.Vector3(), tm = 0; for (i = 0; i < 8; i++) { var o = A.metti(new T.Mesh(G, ma)); o.renderOrder = 5; L.push(o); } A.sfera(0.42, A.mat(0x9a86f5)); A.S.inquadra(6.6, 0.7, 1.15); A.S.gira = true;
    return function (dt) { tm += dt; L.forEach(function (o, i) { o.visible = i < s.p.length; if (!o.visible) { E.via(2 * i); E.via(2 * i + 1); return; } var a = s.p[i]; v.set(a[0], a[2], a[1]); o.quaternion.setFromUnitVectors(su, v); [0, 1].forEach(function (j) { var k = 1.15 + 0.22 * Math.sin(tm * 3 + i + j * PI), b = tm * 2.4 + j * PI + i, x = 0.2 * Math.cos(b), y = 0.2 * Math.sin(b), w = new T.Vector3(x, k, y).applyQuaternion(o.quaternion); E.dai(2 * i + j, w.x, w.y, w.z, 0.075); }); }); E.fatto(); };
  };
  var CATOMI = { H: [0xf2f5f8, 0.32], O: [0xe23b3b, 0.52], N: [0x3c64e8, 0.52], B: [0xf0b48c, 0.55], F: [0x7fe06f, 0.44], X: [0x2fb3bd, 0.85], C: [0x4a525d, 0.5] };
  TRE.simmetria = function (A, s) {
    var T = A.T, chi = null, mo = null, as = A.asta(0.025, A.mat(0xffd24a, { emissive: 0x6b4a00 }));
    function fai(M) { [mo && mo[0], mo && mo[1]].forEach(function (x) { if (x) { A.S.radice.remove(x); x.traverse(function (y) { if (y.geometry) y.geometry.dispose(); }); } }); mo = [0, 1].map(function (fan) { var G = new T.Group(), P = M[1].map(function (a) { return [a[1], a[3], a[2]]; }); M[1].forEach(function (a, i) { var c = CATOMI[a[0]] || CATOMI.C, m = new T.Mesh(new T.SphereGeometry(c[1] * (fan ? 1.05 : 1), 48, 32), fan ? new T.MeshPhysicalMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.17, depthWrite: false, roughness: 0.1 }) : A.mat(!fan && i === 1 && M[1][0][0] !== 'C' ? 0xffc83d : c[0])); m.position.set(P[i][0], P[i][1], P[i][2]); G.add(m); }); if (!fan) M[3].forEach(function (b) { var o = A.asta(0.11, A.mat(0xc8d2de)); A.S.radice.remove(o); A.stendi(o, P[b[0]], P[b[1]]); G.add(o); }); return A.metti(G); }); var R = 0; M[1].forEach(function (a) { R = Math.max(R, Math.hypot(a[1], a[2], a[3])); }); A.stendi(as, [0, 0, -R * 1.25 - 0.4], [0, 0, R * 1.25 + 0.4]); A.S.inquadra(R * 3.4 + 2.4, 0.6, 1.0); }
    return function () { if (s.m !== chi) { chi = s.m; fai(V.MOL[s.m]); } mo[0].rotation.z = -s.a * PI / 180; };
  };
  TRE.cristallo = function (A, s) {
    var N = 729, na = A.tanti(365, null, A.mat(0xa58bf2)), cl = A.tanti(365, null, A.mat(0x62cf5a, { roughness: 0.25 })), P = [], x, y, z; for (x = -4; x <= 4; x++) for (y = -4; y <= 4; y++) for (z = -4; z <= 4; z++) P.push([x, y, z, Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), (x + y + z) & 1]); A.S.gira = true; var r = 6, f = 0, un = 0, ce = A.sfera(0.38, A.mat(0xffc83d, { emissive: 0x5a3a00 })); A.S.inquadra(7, 0.7, 1.05);
    return function (dt) { var m = Math.min(4, s.n); if (m !== un) { f = 0; if (un) { A.S.vista.r *= (m * 2.7 + 4.5) / (un * 2.7 + 4.5); } un = m; } f = Math.min(1, f + dt * 1.8); var e = 1 - Math.pow(1 - f, 3), a = 0, c = 0; P.forEach(function (p) { var k = p[4] ? cl : na, i = p[4] ? c++ : a++, u = p[3] === m ? 1 + (1 - e) * 0.9 : 1; if (p[3] > m || !p[3]) k.via(i); else k.dai(i, p[0] * u, p[1] * u, p[2] * u, (p[4] ? 0.6 : 0.36) * (p[3] === m ? Math.max(0.05, e) : 1)); }); na.fatto(); cl.fatto(); };
  };

  /* ═══ CO₂: masse e molle ═══ */
  TRE.vibrazioni = function (A, s) {
    var T = A.T, at = [0xe23b3b, 0x4a525d, 0xe23b3b].map(function (c, i) { return A.sfera(i === 1 ? 0.5 : 0.62, A.mat(c)); }), mo = [], me = A.metallo(0xcfd8e2), i, j; var elica = new T.Curve(); elica.getPoint = function (u) { var a = u * 2 * PI * 8, r = 0.13 * Math.min(1, Math.min(u, 1 - u) * 12); return new T.Vector3(r * Math.cos(a), u - 0.5, r * Math.sin(a)); }; var G = new T.TubeGeometry(elica, 260, 0.026, 8, false);
    for (i = 0; i < 4; i++) mo.push(A.metti(new T.Mesh(G, me))); var fr = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1.3), 1, 0xffd24a, 0.25, 0.18); A.metti(fr); A.S.inquadra(7.4, -PI / 2 + 0.2, 1.15); var tm = 0;
    return function (dt) { tm += dt; var I = V.ISO[s.i], r = K.co2(I[1], I[2]), v = [r.sim, r.pie, r.asi][s.m - 1], a = Math.sin(s.t * 4.2 * v / 1333) * 0.42, rc = 2 * I[2] / I[1], n = 1 / Math.sqrt(1 + rc * rc / 2), P = [[-1.75, 0, 0], [0, 0, 0], [1.75, 0, 0]], dip = 0; if (s.m === 1) { P[0][0] -= a * 0.8; P[2][0] += a * 0.8; } else if (s.m === 2) { P[0][2] += a * n; P[2][2] += a * n; P[1][2] -= a * n * rc; dip = [0, 0, a]; } else { P[0][0] += a * n; P[2][0] += a * n; P[1][0] -= a * n * rc; dip = [a, 0, 0]; }
      at.forEach(function (o, i) { o.position.set(P[i][0], P[i][1], P[i][2]); }); mo.forEach(function (o, i) { var k = i >> 1, y = i % 2 ? 0.2 : -0.2; A.stendi(o, [P[k][0], y, P[k][2]], [P[k + 1][0], y, P[k + 1][2]]); }); fr.visible = !!dip && Math.abs(a) > 0.03; if (fr.visible) { var d = new T.Vector3(dip[0], 0, dip[2]), l = Math.abs(a) * 3.4; fr.setDirection(d.normalize()); fr.setLength(l, Math.min(0.28, l * 0.4), 0.18); } };
  };

  /* ═══ imbuto separatore ═══ */
  TRE.duefasi = function (A, s) {
    var rag = function (z) { return z < 0.5 ? 0.14 + 0.1 * z : z < 4.2 ? 0.19 + 1.62 * Math.pow(Math.sin(PI / 2 * Math.pow((z - 0.5) / 3.7, 0.8)), 0.95) : 0.35 + 1.46 * Math.sqrt(Math.max(0, 1 - Math.pow((z - 4.2) / 0.85, 2))); }, p = [], i, zi = 2.75, su = A.liquido(0xffc94a, 0.3), gi = A.liquido(0x3d8dff, 0.34), B = A.tanti(160), C = A.tanti(160, null, A.mat(0xffffff)), tm = 0; for (i = 0; i <= 90; i++) p.push([rag(5.02 * i / 90), 5.02 * i / 90]); p.push([0.36, 5.5], [0.42, 5.55]); A.cristalleria([[0.1, -1]].concat(p)); var ru = A.asta(0.13, A.mat(0xe8eef5)); A.stendi(ru, [-0.55, 0, 0.1], [0.55, 0, 0.1]); var ta = A.metti(new A.T.Mesh(new A.T.CylinderGeometry(0.4, 0.3, 0.4, 32), A.mat(0x2f6fd0))); ta.rotation.x = PI / 2; ta.position.z = 5.65;
    A.riempi(function (z) { return rag(z) * 0.955; }, 0.3, zi, gi); A.riempi(function (z) { return rag(z) * 0.955; }, zi, 4.35, su); var an = A.metti(new A.T.Mesh(new A.T.TorusGeometry(1.5, 0.05, 12, 60), A.metallo())); an.position.z = 2.35; A.S.inquadra(10, -1.2, 1.22); A.S.vista.bersaglio.set(0, 0, 2.5);
    return function (dt) { tm += dt; var ca = 1 / (1 + Math.pow(10, s.pk - s.pH)); s.m.forEach(function (m, i) { var z = m.o ? zi + 0.1 + 1.35 * m.y : zi - 0.1 - 1.7 * m.y, r = (rag(z) - 0.16) * Math.sqrt(seme(i)), a = m.x * 2 * PI + tm * 0.1, k = !m.o && m.c < ca; B.dai(i, r * Math.cos(a), r * Math.sin(a), z, 0.095, k ? '#ff5b5b' : '#ffd24a'); if (k) C.dai(i, r * Math.cos(a) + 0.09, r * Math.sin(a) - 0.05, z + 0.07, 0.035, '#ffffff'); else C.via(i); }); B.fatto(); C.fatto(); };
  };

  /* ═══ vapori ═══ */
  TRE.vapori = function (A, s) {
    var T = A.T; A.becher(0, 0, 1.7, 3.8); A.riempi(function () { return 1.61; }, 0.12, 0.95, A.liquido(0x7db8ff, 0.5)); var B = A.tanti(200, new T.SphereGeometry(1, 12, 8), A.mat(0x86c0ff, { transparent: true, opacity: 0.8 })), lu = new T.PointLight(0xffa040, 0, 20), sf = A.metti(new T.Mesh(new T.SphereGeometry(1, 72, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'uniform float t; varying float f; varying vec3 n; void main(){ vec3 p = position; f = sin(p.x*7. + t*9.) * sin(p.y*8. - t*7.) * sin(p.z*6. - t*11.); p *= 1. + .16*f; n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }', fragmentShader: 'uniform float k; varying float f; varying vec3 n; void main(){ float d = abs(n.z); vec3 c = mix(vec3(1., .22, .03), vec3(1., .85, .4), d*d + .35*f); gl_FragColor = vec4(c*k*(.35 + .9*d), k); }' }))), el0 = [-0.16, 0.16].map(function (x) { var a = A.asta(0.035, A.metallo()); A.stendi(a, [x * 6, 0, 4.6], [x, 0, 2.5]); return a; }), sc = A.sfera(0.09, new T.MeshBasicMaterial({ color: 0xffffff })), tm = 0; sf.renderOrder = 25; sf.userData.ombra = false; sc.userData.ombra = false; lu.position.z = 2.4; A.metti(lu); A.S.inquadra(9.5, -1.2, 1.2); A.S.vista.bersaglio.set(0, 0, 1.9);
    return function (dt) { tm += dt; var S = K.SOL[s.k], v = Math.min(100, K.vapore(s.k, s.T)), br = v >= S[3] && v <= S[4], n = Math.round(lim(v, 0, 60) * 3.2), e = 1.6 - s.sc, on = s.sc > 0, i; for (i = 0; i < 200; i++) { if (i >= n) { B.via(i); continue; } var a = i * 2.4 + 0.3 * Math.sin(tm + i), r = 1.45 * Math.sqrt(seme(i)), z = 1.05 + 2.6 * ((seme(i + 60) + tm * 0.05 * (1 + i % 3)) % 1); B.dai(i, r * Math.cos(a), r * Math.sin(a), z, 0.05, on && br && e > 0.12 ? '#ffd24a' : '#86c0ff'); } B.fatto();
      sc.visible = on && e < 0.25; sc.position.set(0, 0, 2.45); sc.scale.setScalar(0.7 + 0.6 * Math.sin(tm * 60)); var k = on && br && e > 0.12 ? lim(s.sc, 0, 1) : 0; sf.visible = k > 0; sf.position.z = 2.4; sf.scale.setScalar(0.2 + 1.35 * Math.min(1, (e - 0.12) * 2.6)); sf.material.uniforms.t.value = tm; sf.material.uniforms.k.value = k * 0.8; lu.intensity = k * 5; };
  };

  /* ═══ tempo di volo ═══ */
  TRE.volo = function (A, s) {
    var T = A.T, me = A.metallo(0x8d99a8), L = 9, tu = A.metti(new T.Mesh(new T.CylinderGeometry(1, 1, L, 64, 1, true, -PI * 0.32, PI * 1.35), new T.MeshStandardMaterial({ color: 0x8d99a8, roughness: 0.3, metalness: 0.9, side: T.DoubleSide }))), B = A.tanti(180), de = A.metti(new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.16, 48), new T.MeshStandardMaterial({ color: 0x33506e, roughness: 0.4, metalness: 0.4, emissive: 0xfff2a0, emissiveIntensity: 0 }))), pi = A.metti(new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.12, 48), A.mat(0xff7a55, { metalness: 0.5 }))), i; tu.rotation.z = PI / 2; tu.rotation.y = 0; tu.rotation.order = 'XYZ'; de.rotation.z = pi.rotation.z = PI / 2; de.position.x = L / 2 + 0.35; pi.position.x = -L / 2 - 1.1;
    [0, 1, 2].forEach(function (j) { var r = A.metti(new T.Mesh(new T.TorusGeometry(0.98, 0.05, 12, 60), me)); r.rotation.y = PI / 2; r.position.x = -L / 2 - 0.25 * j; }); for (i = -4; i <= 4; i++) { var a = A.asta(0.012, me); A.stendi(a, [-L / 2, i * 0.2, -Math.sqrt(1 - i * i * 0.04) * 0.97], [-L / 2, i * 0.2, Math.sqrt(1 - i * i * 0.04) * 0.97]); } A.S.inquadra(12.5, -PI / 2 + 0.3, 1.05);
    return function () { var tm = s.x; (s.io || []).forEach(function (o, i) { if (i >= 180) return; if (o.f) { B.via(i); return; } var p = tm / (K.volo(o.i[0], s.V * 1000, s.L) / o.v), x = p < 0.04 ? -L / 2 - 1 + p / 0.04 : -L / 2 + L * (p - 0.04) / 0.96, k = seme(i) * 2 * PI, r = 0.62 * Math.abs(o.y); B.dai(i, x, r * Math.cos(k), r * Math.sin(k), 0.05 + 0.011 * Math.pow(o.i[0], 1 / 3), o.i[1]); }); if (!s.io) for (var j = 0; j < 180; j++) B.via(j); B.fatto(); de.material.emissiveIntensity = s.lam > 0 ? 1.6 : 0; };
  };

  /* ═══ provette in fila ═══ */
  TRE.diluizioni = function (A, s) {
    var T = A.T, N = 6, m = [], B = A.tanti(N * 200, new T.SphereGeometry(1, 10, 8), A.mat(0xffd24a, { emissive: 0x4a3200 })), i, pp = A.cristalleria([[0.03, 0], [0.1, 0.7], [0.1, 2.2], [0.13, 2.3]]), po = A.metti(new T.Mesh(new T.SphereGeometry(0.24, 32, 24), A.mat(0xd8493f))), sem = function (z) { return z < 0.42 ? Math.sqrt(Math.max(0, 0.42 * 0.42 - Math.pow(0.42 - z, 2))) : 0.42; }; po.scale.z = 1.4;
    for (i = 0; i < N; i++) { var x = (i - 2.5) * 1.25, p = [], j; for (j = 0; j <= 20; j++) p.push([sem(3.2 * j / 20 * (j < 8 ? 0.35 : 1)), 3.2 * j / 20 * (j < 8 ? 0.35 : 1)]); p.push([0.47, 3.24]); A.cristalleria(p).position.x = x; var mt = A.liquido(0x3ad8c0, 0.4), l = A.riempi(function (z) { return sem(z) * 0.93; }, 0.03, 2, mt); l.position.x = x; m.push(mt); A.etichetta(i ? '1:' + '·' : '1', x, 0, 3.65, 0.2).visible = false; }
    [0.55, 2.35].forEach(function (z) { var sh = new T.Shape(); sh.moveTo(-3.9, -0.7); sh.lineTo(3.9, -0.7); sh.lineTo(3.9, 0.7); sh.lineTo(-3.9, 0.7); for (i = 0; i < N; i++) { var h = new T.Path(); h.absarc((i - 2.5) * 1.25, 0, 0.47, 0, 2 * PI, true); sh.holes.push(h); } var o = A.metti(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }), A.mat(0x8a5a34, { roughness: 0.6, clearcoat: 0.3 }))); o.position.z = z; }); [-3.95, 3.95].forEach(function (x) { var o = A.metti(new T.Mesh(new T.BoxGeometry(0.12, 1.4, 2.6), A.mat(0x8a5a34, { roughness: 0.6, clearcoat: 0.3 }))); o.position.set(x, 0, 1.25); }); A.S.inquadra(11.5, -PI / 2 + 0.3, 1.12); A.S.vista.bersaglio.set(0, 0, 1.9); var tm = 0;
    return function (dt) { tm += dt; var i, j; for (i = 0; i < N; i++) { var c = s.n[i], n = c == null ? 0 : Math.min(200, Math.round(c <= 200 ? c : 200)); m[i].opacity = c == null ? 0.12 : 0.14 + 0.5 * Math.pow(c / s.c, 0.5); for (j = 0; j < 200; j++) { var k = i * 200 + j; if (j >= n) { B.via(k); continue; } var z = 0.15 + 1.75 * ((seme(j) + 0.02 * Math.sin(tm + j)) % 1), a = seme(j + 30) * 2 * PI + tm * 0.15, r = sem(Math.abs(z)) * 0.86 * Math.sqrt(seme(j + 80)); B.dai(k, (i - 2.5) * 1.25 + r * Math.cos(a), r * Math.sin(a), Math.abs(z), 0.032); } } B.fatto();
      var f = lim(s.k, 0, 5), b = Math.floor(f), u = f - b, x = (b - 2.5 + (u < 0.3 ? 0 : u > 0.7 ? 1 : (u - 0.3) / 0.4)) * 1.25, al = 1.5 + 2.4 * Math.sin(PI * lim((u - 0.12) / 0.76, 0, 1)); pp.position.set(x, 0, al); po.position.set(x, 0, al + 2.5); };
  };

  /* ═══ isoprene: mattoni da cinque ═══ */
  TRE.isoprene = function (A, s) {
    var T = A.T, C = A.tanti(40, null, A.mat(0xffffff)), H = [], CO = ['#ffb35c', '#5eead4', '#c4b5fd', '#7db8ff', '#ff8f6b', '#ffd24a', '#7ee787', '#f78fb3'], P = [], i, j; for (i = 0; i < 8; i++) { var x = i * 2.5; P.push([[x, 0, 0], [x + 0.62, 0, 0.36], [x + 1.25, 0, 0], [x + 1.87, 0, 0.36], [x + 0.62, 0.1, 1.08]]); } for (i = 0; i < 40; i++) H.push(A.asta(0.09, A.mat(0xcdd6e0))); var pp = A.tanti(2, null, A.mat(0xff8f3d)), tm = 0; A.S.inquadra(9, -PI / 2, 1.2);
    return function (dt) { tm += dt; var n = lim(s.k, 0, s.n - 1), k = Math.floor(n + 0.15) + 1, fr = n + 0.15 - Math.floor(n + 0.15), cx = (Math.min(k, s.n) * 2.5 - 0.6) / 2, i, j, c = 0; for (i = 0; i < 8; i++) { var su = i < k ? 0 : i === k && k < s.n ? (1 - fr) * 2.6 + 0.0001 : 99; for (j = 0; j < 5; j++) { var p = P[i][j], y = 0.18 * Math.sin(tm * 1.3 + i * 0.7) , o = 5 * i + j; if (su > 50) { C.via(o); H[o].visible = false; continue; } var q = [p[0] - cx + su * 0.9, y + p[1], p[2] - su]; C.dai(o, q[0], q[1], q[2], 0.27, CO[i]); H[o].visible = j > 0 || i > 0 && su < 0.05; if (H[o].visible) { var b = j === 0 ? [P[i - 1][3][0] - cx, 0.18 * Math.sin(tm * 1.3 + (i - 1) * 0.7), P[i - 1][3][2]] : j === 4 ? [P[i][1][0] - cx + su * 0.9, y, P[i][1][2] - su] : [P[i][j - 1][0] - cx + su * 0.9, y, P[i][j - 1][2] - su]; A.stendi(H[o], b, q); } } } C.fatto(); var z = P[Math.min(k, s.n) - 1][3]; pp.dai(0, z[0] - cx + 0.65, 0.1, z[2] + 0.1 + fr * 1.2, 0.3); pp.dai(1, z[0] - cx + 1.2, 0.1, z[2] + 0.35 + fr * 1.4, 0.3); pp.fatto(); A.S.vista.r += (6 + Math.min(k, s.n) * 1.7 - A.S.vista.r) * Math.min(1, dt * 1.5) * (A.S._toccata ? 0 : 1); };
  };

  /* ═══ elettroforesi ═══ */
  TRE.elettroforesi = function (A, s) {
    var T = A.T, ge = A.metti(new T.Mesh(new T.BoxGeometry(7, 4.6, 0.5), new T.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.22, roughness: 0.15, clearcoat: 1, depthWrite: false }))), B = A.tanti(4 * 70), ids = Object.keys(K.AA), bo = A.tanti(60, new T.SphereGeometry(1, 10, 8), A.vetro(0xffffff)), tm = 0; ge.renderOrder = 8; ge.userData.ombra = false; [[-3.8, 0xff7a55], [3.8, 0x4d9dff]].forEach(function (e) { var a = A.asta(0.07, A.mat(e[1], { metalness: 0.6 })); A.stendi(a, [e[0], -2.3, 0.1], [e[0], 2.3, 0.1]); }); A.etichetta('+', -3.8, -2.7, 0.3, 0.5, '#ff9a80'); A.etichetta('−', 3.8, -2.7, 0.3, 0.5, '#8fc4ff');
    ids.forEach(function (k, i) { A.etichetta(F.tt(K.AA[k][0]), -4.95, 1.68 - i * 1.12, 0.3, 0.3, K.AA[k][3]); }); A.S.inquadra(10.4, -PI / 2, 0.75);
    return function (dt) { tm += dt; ids.forEach(function (k, i) { for (var j = 0; j < 70; j++) { var a = seme(j + i * 70) * 2 * PI + tm * 0.4, r = 0.32 * Math.sqrt(seme(j + 200)); B.dai(i * 70 + j, lim(s.x[k], -1, 1) * 3.2 + r * Math.cos(a) * 1.1, 1.68 - i * 1.12 + r * Math.sin(a) * 0.8, 0.28 * (seme(j + 400) - 0.5), 0.05, K.AA[k][3]); } }); B.fatto(); for (var j = 0; j < 60; j++) { var u = (tm * (0.3 + 0.3 * seme(j)) + seme(j + 3)) % 1; bo.dai(j, (j % 2 ? 3.8 : -3.8) + 0.1 * Math.sin(j + tm * 3), 4.4 * (seme(j + 8) - 0.5), 0.1 + u * 0.9, 0.02 + 0.03 * u); } bo.fatto(); };
  };

  /* ═══ β-ossidazione: la catena si accorcia di due carboni alla volta ═══ */
  TRE.betaox = function (A, s) {
    var T = A.T, C = A.tanti(24, null, A.mat(0xffffff)), H = A.tanti(48, null, A.mat(0xf2f5f8)), O = A.tanti(24, null, A.mat(0xe23b3b)), Z = A.tanti(13, null, A.mat(0xffd24a, { emissive: 0x4a3200 })), L = [], i, tm = 0; for (i = 0; i < 24; i++) L.push(A.asta(0.1, A.mat(0xc8d2de))); A.S.inquadra(11, -PI / 2 + 0.15, 1.12);
    return function (dt) {
      tm += dt; var n = s.n, u = n / 2, g0 = Math.floor(s.g), fr = s.g - g0, P = [], v, w = 0.62; O.visible = true;
      /* il carbossile è a destra: a ogni giro si stacca la coppia più a destra; l’ultimo giro ne libera due */
      for (i = 0; i < 24; i++) { if (i >= n) { C.via(i); H.via(2 * i); H.via(2 * i + 1); L[i].visible = false; P.push(null); continue; }
        var cp = i >> 1, da = u - 1 - cp, et = Math.max(0, s.g - Math.min(da + 1, u - 1)), x = (i - (n - 1) / 2) * w, z = i % 2 ? 0.2 : -0.2, y = 0.12 * Math.sin(tm * 1.4 + i * 0.6); if (et > 0) { var k = Math.min(1, et); z -= 2.6 * k * k * (3 - 2 * k); y += 0.5 * k; x += (seme(cp) - 0.5) * 0.8 * k; } P.push([x, y, z, et]); C.dai(i, x, y, z, 0.24, '#6b7683');
        H.dai(2 * i, x, y - 0.3, z + (i % 2 ? 0.2 : -0.2), 0.12); H.dai(2 * i + 1, x, y + 0.3, z + (i % 2 ? 0.2 : -0.2), 0.12); }
      for (i = 0; i < 24; i++) { var on = i > 0 && i < n && (i % 2 === 1 || !(P[i][3] > 0 || P[i - 1][3] > 0)); L[i].visible = on; if (on) A.stendi(L[i], P[i - 1], P[i]); }
      for (i = 0; i < 12; i++) { var te = i < u && (P[2 * i + 1][3] > 0 || i === u - 1 - Math.min(u - 1, g0)); if (te) { v = P[2 * i + 1]; O.dai(i, v[0] + 0.12, v[1] + 0.1, v[2] + 0.46, 0.22); H.via(4 * i + 2); H.via(4 * i + 3); Z.dai(i, v[0] + 0.45, v[1], v[2] - 0.22, 0.3); } else { O.via(i); Z.via(i); } } C.fatto(); H.fatto(); O.fatto(); Z.fatto();
    };
  };

  /* ═══ via dei pentosi: ogni sfera è un carbonio, le colonne sono gli zuccheri ═══ */
  TRE.pentosi = function (A, s) {
    var B = A.tanti(15), Fo = A.tanti(3, null, A.mat(0xff8f3d)), L = [], i, tm = 0, co = ['#5eead4', '#ffd24a', '#c4b5fd'], ori = {}; for (i = 0; i < 15; i++) L.push(A.asta(0.09, A.mat(0xc8d2de))); K.pentosiMosse(0).forEach(function (c, i) { c.forEach(function (id) { ori[id] = i; }); }); A.S.inquadra(11, -PI / 2 + 0.2, 1.2); A.S.vista.bersaglio.set(0, 0, 2.3);
    function pos(C) { var r = {}; C.forEach(function (c, i) { c.forEach(function (id, j) { r[id] = [(i - 1) * 2.7 + (j % 2 ? 0.2 : -0.2), 0, 0.5 + (c.length - 1 - j) * 0.62, i, j, c.length]; }); }); return r; }
    return function (dt) { tm += dt; var k = Math.min(3, Math.floor(s.f)), f = s.f - k, e = f * f * (3 - 2 * f), a = pos(K.pentosiMosse(k)), b = pos(K.pentosiMosse(Math.min(3, k + 1))), P = {}, n = 0; Object.keys(a).forEach(function (id) { var p = a[id], q = b[id] || p, mo = p[3] !== q[3]; P[id] = [p[0] + (q[0] - p[0]) * e, (mo ? -1.4 * Math.sin(PI * e) : 0) + 0.08 * Math.sin(tm + p[3]), p[2] + (q[2] - p[2]) * e, mo]; B.dai(n++, P[id][0], P[id][1], P[id][2], 0.3, co[ori[id]]); }); B.fatto();
      n = 0; var M = K.pentosiMosse(e < 0.5 ? k : Math.min(3, k + 1)); M.forEach(function (c, i) { for (var j = 1; j < c.length; j++) { var u = P[c[j - 1]], v = P[c[j]], o = L[n++], d = Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]); o.visible = d < 1.05; if (o.visible) A.stendi(o, u, v); } var z = P[c[c.length - 1]]; Fo.dai(i, z[0], z[1], z[2] - 0.62, 0.34); }); while (n < 15) L[n++].visible = false; Fo.fatto(); };
  };

  /* ═══ la compressa: intestino, sangue, urina ═══ */
  TRE.compressa = function (A, s) {
    var T = A.T, B = A.tanti(300, new T.SphereGeometry(1, 12, 8), A.mat(0xffffff)), gl = A.tanti(60, globuloGeo(T, 20, 24), sangue(A)), pi = A.metti(new T.Mesh(new T.SphereGeometry(1, 48, 32), A.mat(0xf6f1e4, { roughness: 0.7, clearcoat: 0.1 }))), q = new T.Quaternion(), e = new T.Euler(), tm = 0, i; function tubo(z, r, col) { [r, r * 1.14].forEach(function (R, i) { var p = [], j; for (j = 0; j <= 60; j++) p.push([R * (1 + (i ? 0 : 0.03) * Math.sin(j * 0.9)), (j / 60 - 0.5) * 11]); var o = A.metti(A.tornio(p, A.mat(col, { roughness: 0.42, clearcoat: 0.7, side: T.DoubleSide }), 64, 0.265 * PI, 1.12 * PI)); o.rotation.y = PI / 2; o.position.z = z; }); }
    /* aperti verso chi guarda (−y): il cilindro giace lungo x */
    tubo(1.55, 1.25, 0xc9806a); tubo(-1.35, 1.05, 0xb5474f); A.becher(7.3, 0, 0.95, 2.2).position.z = -3.4; var ur = A.riempi(function () { return 0.88; }, 0.12, 1.4, A.liquido(0xf2cf4a, 0.45)); ur.position.set(7.3, 0, -3.4); A.S.inquadra(14.5, -PI / 2 + 0.12, 1.12); A.S.vista.bersaglio.set(1.1, 0, -0.2);
    A.etichetta(t('intestino', 'gut'), -6.7, 0, 1.6, 0.36); A.etichetta(t('sangue', 'blood'), -6.7, 0, -1.3, 0.36); A.etichetta(t('eliminato', 'eliminated'), 7.3, 0, -0.75, 0.34);
    return function (dt) { tm += dt; var re = 0, p; s.m.forEach(function (m, i) { var a = seme(i) * 2 * PI + tm * 0.3 * (seme(i + 9) - 0.5), r = Math.sqrt(seme(i + 50)), u = (seme(i + 20) + tm * 0.02) % 1, v = (seme(i + 20) + tm * 0.09) % 1; if (!m.s) re++; if (m.s === 0) p = [(u - 0.5) * 9, 0.9 * r * Math.cos(a), 1.55 + 0.9 * r * Math.sin(a)]; else if (m.s === 1) p = [(v - 0.5) * 10, 0.8 * r * Math.cos(a), -1.35 + 0.8 * r * Math.sin(a)]; else p = [7.3 + 0.78 * r * Math.cos(a), 0.78 * r * Math.sin(a), -3.2 + 1.1 * seme(i + 33)]; m._p = m._p || p.slice(); var k = Math.min(1, dt * 3); for (var j = 0; j < 3; j++) m._p[j] += (p[j] - m._p[j]) * (Math.abs(p[0] - m._p[0]) > 8 && m.s === 1 ? 1 : k); B.dai(i, m._p[0], m._p[1], m._p[2], 0.085, m.s === 0 ? '#ffb35c' : m.s === 1 ? '#ffffff' : '#ffe08a'); }); B.fatto();
      var d = Math.pow(re / Math.max(1, s.m.length), 1 / 3); pi.visible = d > 0.12; pi.scale.set(0.62 * d, 0.62 * d, 0.3 * d); pi.position.set(-3.2, -0.2, 1.1); for (i = 0; i < 60; i++) { var x = ((seme(i + 3) + tm * 0.09) % 1 - 0.5) * 10.5, b = seme(i + 13) * 2 * PI, R = 0.82 * Math.sqrt(seme(i + 23)); q.setFromEuler(e.set(tm * 0.5 + i, b, i * 2)); gl.dai(i, x, R * Math.cos(b), -1.35 + R * Math.sin(b), 0.075, 0xffffff, q); } gl.fatto(); };
  };

  /* ═══ NOE: la molecola rotola fra le espansioni del magnete ═══ */
  TRE.noe = function (A, s) {
    var T = A.T, gr = A.metti(new T.Group()), n0 = 0, h = [], ro = A.tanti(22, new T.SphereGeometry(1, 10, 8), A.mat(0xffd24a, { emissive: 0x8a6400 })), a, tm = 0; [-3.1, 3.1].forEach(function (z) { var m = A.metti(new T.Mesh(new T.CylinderGeometry(1.9, 2.3, 0.7, 64), new T.MeshStandardMaterial({ color: z < 0 ? 0x3465b8 : 0xb83a3a, roughness: 0.35, metalness: 0.7 }))); m.rotation.x = z < 0 ? PI / 2 : -PI / 2; m.position.z = z; }); for (a = 0; a < 6; a++) { var l = A.asta(0.012, new T.MeshBasicMaterial({ color: 0x7db8ff, transparent: true, opacity: 0.4 })), k = a * PI / 3; A.stendi(l, [1.6 * Math.cos(k), 1.6 * Math.sin(k), -2.7], [1.6 * Math.cos(k), 1.6 * Math.sin(k), 2.7]); } A.etichetta('B₀', 2.2, 0, 1.9, 0.4, '#9ccaff'); A.S.inquadra(12.5, 0.7, 1.35);
    function fai(n) { while (gr.children.length) { var o = gr.children.pop(); o.geometry.dispose(); } var P = [], j, R = 1.15 * n / 6 * 0.62; for (j = 0; j < n; j++) P.push([R * Math.cos(j * 2 * PI / n), R * Math.sin(j * 2 * PI / n), 0.3 * Math.sin(j * 1.9)]); function s1(p, r, c) { var m = new T.Mesh(new T.SphereGeometry(r, 32, 24), A.mat(c)); m.position.set(p[0], p[1], p[2]); gr.add(m); return m; } P.forEach(function (p, j) { s1(p, 0.27, 0x4a525d); var o = A.asta(0.07, A.mat(0xc8d2de)); A.S.radice.remove(o); A.stendi(o, p, P[(j + 1) % n]); gr.add(o); }); h = [s1([0, 0, 0], 0.22, 0xff8f6b), s1([0, 0, 0], 0.22, 0xffd24a)]; h.P = P; h.L = [0, 1].map(function () { var o = A.asta(0.05, A.mat(0xe6edf5)); A.S.radice.remove(o); gr.add(o); return o; }); }
    return function (dt) { tm += dt; var n = s.lt > -9.4 ? 9 : 5, d = s.r / 2.2 * 0.62; if (n !== n0) { fai(n); n0 = n; } gr.rotation.set(s.R[1], s.R[0] * 0.7, s.R[0]); var X = [[-d, 0, 1.15], [d, 0, 1.15]]; X.forEach(function (x, i) { h[i].position.set(x[0], x[1], x[2]); var b = h.P.slice().sort(function (u, v) { return Math.hypot(u[0] - x[0], u[1]) - Math.hypot(v[0] - x[0], v[1]); })[0]; A.stendi(h.L[i], b, x); }); gr.updateMatrixWorld(true); var e = K.noe(Math.pow(10, s.lt), s.mh), v0 = new T.Vector3().fromArray(X[0]).applyMatrix4(gr.matrix), v1 = new T.Vector3().fromArray(X[1]).applyMatrix4(gr.matrix), f = Math.min(1, Math.pow(2.5 / s.r, 2)) * Math.min(1, Math.abs(e) * 2); for (var i = 0; i < 22; i++) { var u = (tm * 0.7 + i / 22) % 1, w = 0.1 * Math.sin(u * 18 + tm * 6); if (f < 0.04) ro.via(i); else ro.dai(i, v0.x + (v1.x - v0.x) * u, v0.y + (v1.y - v0.y) * u, v0.z + (v1.z - v0.z) * u + w, 0.02 + 0.04 * f, e > 0 ? '#5eead4' : '#ff8f6b'); } ro.fatto(); };
  };

  function nomeDi(id) { var q = ''; ((g.BSIScoperteTesti || {}).schede || []).forEach(function (x) { if (x.id === id) q = x.q; }); return q; }
  /* ── montaggio sopra la simulazione: stessi cursori, stesso stato ── */
  function stile() { var D = g.document; if (D.getElementById('bsiV3-stile')) return; var s = D.createElement('style'); s.id = 'bsiV3-stile'; s.textContent = '.bsiV3-tasto{min-height:40px;border-radius:999px;border:1px solid #2a5f8f;background:#0f2742;color:#dbe6f2;font:600 .9rem system-ui,sans-serif;padding:8px 14px;margin:0 0 8px;cursor:pointer}.bsiV3-tasto[aria-pressed=true]{background:#ffb35c;color:#1a1206;border-color:#ffb35c}.bsiV3{margin:0 0 10px}'; D.head.appendChild(s); }
  function vuole() { try { return g.localStorage.getItem('bsi-vive3d') !== '0'; } catch (e) { return true; } }
  /** monta(id, s, div): la scena 3D prima di div. Restituisce {S, spegni} (S arriva quando three.js è pronto) */
  function monta(id, s, div) {
    if (!TRE[id]) return null; var h = { S: null, morta: false }, ca = el('div', { 'class': 'bsiV3' }), at = el('p', { 'class': 'fonte', testo: t('Preparo la scena dal vero…', 'Preparing the realistic scene…') }); L3.stile(); ca.appendChild(at); div.parentNode.insertBefore(ca, div);
    h.spegni = function () { if (h.morta) return; h.morta = true; if (h.S) { try { h.S.gira = false; h.S.pulisci(); h.S.ren.dispose(); } catch (e) { } } ca.remove(); };
    L3.caricaThree().then(function () {
      if (h.morta || !ca.isConnected) return; at.remove(); var S, passo; try { S = new L3.Scena(ca, (g.innerWidth || 900) < 700 ? 0.85 : 0.56); h.S = S; passo = TRE[id](Attrezzi(S.T, S), s); } catch (e) { if (g.console) console.warn('scena dal vero', id, e.message); ca.remove(); return; }
      S.didascalia.textContent = V.SCENE[id] ? F.tt(V.SCENE[id].nome) : F.tt(nomeDi(id)); S.ren.domElement.addEventListener('pointerdown', function () { S._toccata = true; }); var ult = -1, preso = false, f = s.ctl && s.ctl.tela && s.ctl.tela._film;
      S.ogniFotogramma(function (dt) {
        if (h.morta) return false; var st = s.ctl && s.ctl.stato ? s.ctl.stato() : {}, fermo = st.pausa || st.finita;
        /* durante un film il tempo lo dà il film; se il pannello con il grafico è fuori schermo, il modello lo fa avanzare la scena */
        if (S._film) { if (f && !preso) { f.prendi(); preso = true; } if (f) f.passo(dt); } else { if (preso) { f.lascia(); preso = false; } if (!fermo && s.t === ult && f) f.passo(dt); } ult = s.t;
        passo(fermo && !S._film ? 0 : dt); return true;
      }); S.adatta(); S.avvia();
    }).catch(function () { ca.remove(); }); return h;
  }
  /** il tasto «Dal vero» con la sua scena, prima di d: vale per le scene nuove e per i maestri. dove() dice se il riquadro c'è ancora */
  V.conTasto = function (id, s, d, vivo) {
    if (!TRE[id] || !s) return null; stile(); var o = { h: null, spegni: function () { if (o.h) { o.h.spegni(); o.h = null; } } }, b = el('button', { type: 'button', 'class': 'bsiV3-tasto', testo: '🧊 ' + t('Dal vero (3D)', 'Realistic (3D)'), onclick: function () { var si = !o.h; try { g.localStorage.setItem('bsi-vive3d', si ? '1' : '0'); } catch (e) { } metti(si); } });
    function metti(si) { o.spegni(); if (si) o.h = monta(id, s, d); b.setAttribute('aria-pressed', String(!!o.h)); }
    b.setAttribute('aria-pressed', 'false'); d.parentNode.insertBefore(b, d); setTimeout(function () { if (d.isConnected && vivo() && !o.h) metti(vuole()); }, 30); return o;
  };
  V.TRE = TRE; V.tre = monta; V.vuole3d = vuole;
})(typeof window !== 'undefined' ? window : globalThis);
