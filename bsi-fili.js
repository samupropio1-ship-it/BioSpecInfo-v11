/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fili.js — linee, frecce e punti diventano oggetti solidi
   BioSpecInfo · © Samuele Pio Provenzano

   Una linea WebGL è larga un pixel e non prende luce. Qui ogni segmento si
   disegna come un cilindro con le punte tonde: un rettangolo girato verso
   l'occhio su cui ogni pixel calcola la normale del cilindro e la illumina.
   · I vertici sono gli STESSI della linea (stesso vettore in memoria, letto due
     volte a distanza di un punto): nessun dato è copiato né approssimato, e ciò
     che si muove resta mosso dal suo calcolo.
   · L'albero della scena non cambia: i fili stanno in un gruppo a parte e la
     linea originale smette solo di essere disegnata.
   · I punti quadrati diventano sferette, le frecce prendono una punta tonda.
   Lo spessore è una scelta di disegno, non una grandezza fisica: segue la
   distanza dell'inquadratura e non scende mai sotto un pixel e mezzo.
   Vale dove vale la luce vera (bsi-realismo.js). o.userData.filo = 0 lo spegne
   per una linea, un numero ne moltiplica lo spessore.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var VERT = [
    'attribute vec2 ang; attribute vec3 ia, ib;',
    '#ifdef COLORI\n attribute vec3 ca, cb;\n#endif',
    '#ifdef TRATTI\n attribute float la, lb; varying float vT;\n#endif',
    'uniform float raggio, minimo, altezza; varying vec3 vQ, vA, vB, vC; varying float vR;',
    'void main(){ vec3 A = (modelViewMatrix * vec4(ia, 1.)).xyz, B = (modelViewMatrix * vec4(ib, 1.)).xyz; float n = -.02;',
    ' if (A.z > n && B.z > n) { gl_Position = vec4(2., 2., 2., 1.); return; }',
    ' if (A.z > n) A = mix(A, B, (A.z - n)/(A.z - B.z)); else if (B.z > n) B = mix(B, A, (B.z - n)/(B.z - A.z));',
    ' vec3 P = ang.y < .5 ? A : B, d = B - A; float l = length(d); d = l > 1e-9 ? d/l : vec3(1., 0., 0.);',
    ' vec3 s = cross(d, normalize(-P)); float k = length(s); s = k > 1e-4 ? s/k : vec3(0., 1., 0.);',
    ' float R = max(raggio, minimo * -P.z * 2./(projectionMatrix[1][1] * altezza)); vec3 e = k > 1e-4 ? normalize(cross(normalize(-P), s)) : vec3(1., 0., 0.);',
    ' vec3 q = P + s*ang.x*R + e*R*(dot(e, d) < 0. ? -1. : 1.)*(ang.y*2. - 1.); vQ = q; vA = A; vB = B; vR = R;',
    '#ifdef COLORI\n vC = ang.y < .5 ? ca : cb;\n#else\n vC = vec3(1.);\n#endif',
    '#ifdef TRATTI\n vT = ang.y < .5 ? la : lb;\n#endif',
    ' gl_Position = projectionMatrix * vec4(q, 1.); }'].join('\n');
  var FRAG = [
    'uniform vec3 tinta, luce; uniform float opaco, brilla, tr, sp; varying vec3 vQ, vA, vB, vC; varying float vR;',
    '#ifdef TRATTI\n varying float vT;\n#endif',
    'void main(){',
    '#ifdef TRATTI\n if (mod(vT, tr + sp) > tr) discard;\n#endif',
    ' vec3 b = vB - vA; float h = clamp(dot(vQ - vA, b)/max(dot(b, b), 1e-18), 0., 1.); vec3 o = (vQ - vA - b*h)/vR; if (dot(o, o) > 1.) discard; o -= b*(dot(o, b)/max(dot(b, b), 1e-18)); float d2 = dot(o, o); /* sulle punte vale la normale del cilindro: nei tratti fitti di una curva non si vedono i giunti */',
    ' vec3 v = normalize(-vQ), n = normalize(o + v*sqrt(1. - d2)), c = tinta*vC; float a = opaco;',
    ' if (brilla > .5) { a *= pow(1. - d2, 1.5); } else if (brilla > -.5) { float f = max(0., dot(n, luce)), s = pow(max(0., dot(n, normalize(luce + v))), 48.); c = c*(.5 + .75*f) + vec3(.34)*s*(.3 + .7*opaco); }',
    ' gl_FragColor = vec4(c, a);',
    ' #include <tonemapping_fragment>\n #include <encodings_fragment>',
    '}'].join('\n');
  var QUADRO = new Float32Array([-1, 0, 1, 0, 1, 1, -1, 1]);

  /* i dati di una linea, letti a coppie di punti vicini */
  function semplice(a, n) { return a && a.isBufferAttribute && !a.isInstancedBufferAttribute && a.itemSize === n && a.array instanceof Float32Array; }
  function geometria(T, o) {
    var q = o.geometry, p = q.attributes.position; if (!p) return null;
    var c = q.attributes.color, l = q.attributes.lineDistance, r = q.drawRange, seg = !!o.isLineSegments, H = q.__filo;
    var copia = !!q.index || !!o.isLineLoop || r.start > 0 || !semplice(p, 3) || c && !semplice(c, 3);
    if (H && (H.p !== p || H.arr !== p.array || H.c !== c || H.l !== l || H.seg !== seg || H.copia !== copia)) { H.G.dispose(); H = null; }
    if (!H) {
      H = q.__filo = { p: p, arr: p.array, c: c, l: l, seg: seg, copia: copia, v: -1, vc: -1, B: [] }; var G = H.G = new T.InstancedBufferGeometry();
      G.setAttribute('ang', new T.BufferAttribute(QUADRO, 2)); G.setIndex([0, 1, 2, 0, 2, 3]);
      if (!H.ascolta) { H.ascolta = true; q.addEventListener('dispose', function () { G.dispose(); if (q.__filo === H) q.__filo = null; }); }
      if (!copia) {
        var lega = function (a, n, x, y) { var b = new T.InstancedInterleavedBuffer(a.array, seg ? 2 * n : n, 1); b.setUsage(T.DynamicDrawUsage); G.setAttribute(x, new T.InterleavedBufferAttribute(b, n, 0)); G.setAttribute(y, new T.InterleavedBufferAttribute(b, n, n)); return b; };
        H.bp = lega(p, 3, 'ia', 'ib'); if (c) H.bc = lega(c, 3, 'ca', 'cb'); if (semplice(l, 1)) H.bl = lega(l, 1, 'la', 'lb');
      }
    }
    var vc = c ? c.version : 0, tot = q.index ? q.index.count : p.count, da = Math.max(0, r.start), fino = Math.min(tot, da + (isFinite(r.count) ? r.count : tot)), n = Math.max(0, fino - da);
    if (!copia) { if (H.v !== p.version) { H.v = p.version; H.bp.needsUpdate = true; } if (c && H.vc !== vc) { H.vc = vc; H.bc.needsUpdate = true; } H.G.instanceCount = seg ? n >> 1 : Math.max(0, n - 1); }
    else if (H.v !== p.version || H.vc !== vc || H.n !== n || H.da !== da) {
      H.v = p.version; H.vc = vc; H.n = n; H.da = da; var m = seg ? n >> 1 : o.isLineLoop ? n : Math.max(0, n - 1), P = new Float32Array(m * 6), K = c ? new Float32Array(m * 6) : null, ix = q.index, id = function (i) { i = da + i % n; return ix ? ix.getX(i) : i; };
      for (var i = 0; i < m; i++) { var A = id(seg ? 2 * i : i), B = id(seg ? 2 * i + 1 : i + 1); P[6 * i] = p.getX(A); P[6 * i + 1] = p.getY(A); P[6 * i + 2] = p.getZ(A); P[6 * i + 3] = p.getX(B); P[6 * i + 4] = p.getY(B); P[6 * i + 5] = p.getZ(B); if (K) { K[6 * i] = c.getX(A); K[6 * i + 1] = c.getY(A); K[6 * i + 2] = c.getZ(A); K[6 * i + 3] = c.getX(B); K[6 * i + 4] = c.getY(B); K[6 * i + 5] = c.getZ(B); } }
      if (H.m !== m) { H.G.dispose(); H.m = m; }
      var due = function (a, x, y) { var b = new T.InstancedInterleavedBuffer(a, 6, 1); H.G.setAttribute(x, new T.InterleavedBufferAttribute(b, 3, 0)); H.G.setAttribute(y, new T.InterleavedBufferAttribute(b, 3, 3)); };
      due(P, 'ia', 'ib'); if (K) due(K, 'ca', 'cb'); H.G.instanceCount = m; H.G._maxInstanceCount = undefined;
    }
    return H;
  }

  /* un punto quadrato diventa una sferetta (o un lume sfumato, se la sua luce si somma) */
  function sferetta(sh) {
    sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n gl_PointSize *= 1.2;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { vec2 pp = vec2(gl_PointCoord.x*2. - 1., 1. - gl_PointCoord.y*2.); float rr = dot(pp, pp); if (rr > 1.) discard; vec3 nn = vec3(pp, sqrt(1. - rr)), ll = vec3(.36, .52, .775); diffuseColor.rgb = diffuseColor.rgb*(.5 + .68*max(0., dot(nn, ll))) + .3*pow(max(0., dot(nn, normalize(ll + vec3(0., 0., 1.)))), 40.); }');
  }
  function lume(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { vec2 pp = gl_PointCoord*2. - 1.; float rr = dot(pp, pp); if (rr > 1.) discard; diffuseColor.a *= pow(1. - rr, 1.4)*1.7; }'); }
  function punti(T, m) { if (m.__sfer || !m.isPointsMaterial || m.map || m.alphaMap || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return; m.__sfer = true; m.onBeforeCompile = m.blending === T.AdditiveBlending ? lume : sferetta; m.needsUpdate = true; }

  /* la punta di una freccia: 32 facce e un materiale che prende luce */
  var CONO = null;
  function freccia(T, o) { if (o.__sol) return; o.__sol = true; if (!CONO) { CONO = new T.ConeGeometry(0.5, 1, 32); CONO.translate(0, -0.5, 0); CONO.dispose = function () { }; } var v = o.cone.material, m = new T.MeshStandardMaterial({ color: v.color, roughness: 0.3, metalness: 0.15, transparent: v.transparent, opacity: v.opacity }); m.emissive = m.color; m.emissiveIntensity = 0.3; v.dispose(); o.cone.material = m; o.cone.geometry = CONO; o.line.userData.punta = o.cone; }

  function spessore(S, o, m) {
    var u = o.userData, base = S._filoR, n = o.geometry.attributes.position.count, k = o.isLineSegments ? (n > 900 ? 0.0014 : 0.0024) : n > 2500 ? 0.0024 : 0.0040, op = m.transparent ? m.opacity : 1;
    if (u.punta) return u.punta.scale.x * 0.15; return base * k * Math.min(1, 0.22 + 0.85 * op) * (typeof u.filo === 'number' ? u.filo : 1);
  }
  var LUCE = null;
  /** prima di ogni disegno di una scena in luce vera */
  /* foto: nella foto gigante anche le linee semplici (spazio, griglie) diventano fili, larghi quanto sullo schermo e senza ombreggiatura */
  function passo(S, foto) {
    var T = S.T, R = S.radice, W = S._fili; if (!W) { W = S._fili = { g: new T.Group(), giro: 0 }; W.g.matrixAutoUpdate = false; W.vivi = []; S.sc.add(W.g); }
    var ref = (S.vistaIniziale || S.vista).r; if (S._filoRef !== ref) { S._filoRef = ref; S._filoR = ref; }
    W.giro++; W.g.visible = true; R.updateMatrixWorld(true); S.punta && S.cam.updateMatrixWorld(); LUCE = LUCE || new T.Vector3(); var alt = S._dim ? S._dim[1] : S.ren.domElement.clientHeight || 500;
    R.traverseVisible(function (o) {
      if (!foto && o.line && o.cone && o.cone.material && o.line.isLine) freccia(T, o);
      if (o.isPoints) { if (!foto && o.userData.filo !== 0) punti(T, o.material); return; }
      if (!o.isLine || o.userData.filo === 0) return; var m = o.material; if (!m || !(m.isLineBasicMaterial || m.isLineDashedMaterial) || m.visible === false) return;
      var H = geometria(T, o); if (!H) return; var f = o.__filo, som = m.blending === T.AdditiveBlending, tratti = !!(m.isLineDashedMaterial && H.bl), chiave = (H.c && m.vertexColors ? 1 : 0) + (tratti ? 2 : 0);
      if (f && f.__k !== chiave) { W.g.remove(f); f.material.dispose(); f = null; }
      if (!f) {
        var def = {}; if (chiave & 1) def.COLORI = 1; if (tratti) def.TRATTI = 1;
        f = o.__filo = new T.Mesh(H.G, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: def, side: T.DoubleSide, uniforms: { raggio: { value: 1 }, minimo: { value: 0.75 }, altezza: { value: 500 }, tinta: { value: m.color }, luce: { value: LUCE }, opaco: { value: 1 }, brilla: { value: 0 }, tr: { value: 1 }, sp: { value: 0 } } }));
        f.__k = chiave; f.frustumCulled = false; f.matrixAutoUpdate = false; f.raycast = function () { }; f.userData.ombra = false; W.vivi.push(f); f.__o = o;
      }
      if (f.parent !== W.g) W.g.add(f); f.geometry = H.G; f.matrixWorld.copy(o.matrixWorld); f.matrix.copy(o.matrixWorld); f.renderOrder = o.renderOrder; f.visible = H.G.instanceCount > 0; f.__giro = W.giro;
      var M = f.material, u = M.uniforms, op = m.transparent ? m.opacity : 1; u.tinta.value = m.color; u.opaco.value = op; u.brilla.value = foto ? -1 : som ? 1 : 0; u.raggio.value = foto ? 0 : spessore(S, o, m) * (som ? 1.5 : 1); u.minimo.value = foto || 0.75; u.altezza.value = alt; if (tratti) { u.tr.value = m.dashSize; u.sp.value = m.gapSize; }
      if (M.transparent !== (som || op < 1)) { M.transparent = som || op < 1; } M.blending = m.blending; M.depthTest = m.depthTest; M.depthWrite = !som && m.depthWrite; M.toneMapped = m.toneMapped;
      o.layers.disable(0);
    });
    LUCE.set(4, 6, 8).normalize().transformDirection(S.cam.matrixWorldInverse);
    W.vivi = W.vivi.filter(function (f) { if (f.__giro === W.giro) return true; f.visible = false; var o = f.__o; for (var p = o; p && p !== R; p = p.parent) if (p.parent && p.parent.children.indexOf(p) < 0) { p = null; break; } if (p) return true; /* pulisci() toglie i figli senza azzerarne il padre */ W.g.remove(f); f.material.dispose(); if (o.__filo === f) o.__filo = null; return false; });
    return W.vivi.length;
  }
  /** la scena non è (più) in luce vera: tornano le linee semplici */
  function togli(S) { var W = S._fili; if (!W || !W.g.visible) return; W.g.visible = false; S.radice.traverse(function (o) { if (o.isLine && o.__filo) o.layers.enable(0); }); }
  g.BSIFili = { passo: passo, togli: togli, geometria: geometria };
})(typeof window !== 'undefined' ? window : globalThis);
