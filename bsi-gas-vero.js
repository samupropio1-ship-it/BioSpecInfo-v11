/* ═══════════════════════════════════════════════════════════════════════════
   bsi-gas-vero.js — le molecole vere dentro una cella di vetro (v376)
   BioSpecInfo · © Samuele Pio Provenzano

   Serve alle scene che seguono molte molecole insieme. Ogni specie ha la sua
   forma: atomi alla loro distanza, grandi quanto il raggio di van der Waals,
   nei colori convenzionali. Un solo disegno per specie, quindi centinaia di
   molecole restano fluide.
   · Geometrie piccole: valori da manuale, al centesimo di ångström. N₂O₄:
     McClelland, Gundersen e Hedberg, Reinvestigation of the Structure of
     Dinitrogen Tetroxide, N2O4, by Gaseous Electron Diffraction, J. Chem.
     Phys. 56, 4541 (1972), doi 10.1063/1.1677901 (N–N 1,78 Å,
     N–O 1,19 Å, O–N–O 135,4°). Acido acetico, etanolo e acetato di etile:
     conformero più stabile, calcolato con RDKit (MMFF94).
   · Il vetro prende il colore del gas che contiene: bruno con NO₂, viola con
     I₂. La tinta è indicativa, non uno spettro calcolato.
   · Le molecole sono ingrandite rispetto alla distanza che le separa.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var PI = Math.PI, VDW = { H: 1.10, C: 1.70, N: 1.55, O: 1.52, I: 1.98 }, MASSA = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, I: 126.904 }, TINTA = { H: 0xe9e6de, C: 0x3a3d44, N: 0x2c50c4, O: 0xc02a1c, I: 0x6a2a94 };
  function gr(x) { return x * PI / 180; }
  function lin(a, b, d) { return [[a, -d / 2, 0, 0], [b, d / 2, 0, 0]]; }
  /* un centro con due atomi a distanza d e angolo an */
  function angolo(c, a, d, an) { var s = d * Math.sin(gr(an / 2)), k = d * Math.cos(gr(an / 2)); return [[c, 0, 0, 0], [a, s, k, 0], [a, -s, k, 0]]; }
  function ammoniaca() { var d = 1.01, an = gr(106.7), r = 2 * d * Math.sin(an / 2) / Math.sqrt(3), z = Math.sqrt(d * d - r * r), o = [['N', 0, 0, 0]]; for (var i = 0; i < 3; i++) o.push(['H', r * Math.cos(2 * PI * i / 3), r * Math.sin(2 * PI * i / 3), -z]); return o; }
  function tetrossido() { var a = angolo('N', 'O', 1.19, 135.4), o = []; [-1, 1].forEach(function (v) { a.forEach(function (p) { o.push([p[0], v * (0.89 + p[2]), p[1], 0]); }); }); return o; }
  var CALCOLATE = {
    'AcOH': 'C -0.95 -0.17 0.02 C 0.45 0.34 -0.01 O 0.80 1.51 -0.02 O 1.36 -0.65 -0.02 H -1.14 -0.77 -0.87 H -1.64 0.68 0.03 H -1.11 -0.76 0.92 H 2.22 -0.19 -0.04',
    'EtOH': 'C 0.98 0.28 -0.10 C -0.37 -0.38 0.09 O -1.39 0.59 -0.05 H 1.05 0.74 -1.09 H 1.79 -0.45 0.01 H 1.13 1.08 0.63 H -0.44 -0.82 1.09 H -0.52 -1.17 -0.65 H -2.24 0.14 0.08',
    'AcOEt': 'C -2.21 0.62 0.30 C -1.14 -0.24 -0.34 O 0.13 0.17 0.17 C 1.19 -0.53 -0.33 C 2.47 -0.02 0.26 O 1.11 -1.44 -1.14 H -2.19 0.53 1.39 H -2.04 1.68 0.07 H -3.20 0.34 -0.06 H -1.31 -1.29 -0.08 H -1.16 -0.12 -1.43 H 3.31 -0.59 -0.14 H 2.45 -0.15 1.35 H 2.60 1.03 -0.00'
  };
  function leggi(s) { var w = s.split(' '), o = []; for (var i = 0; i < w.length; i += 4) o.push([w[i], +w[i + 1], +w[i + 2], +w[i + 3]]); return o; }
  var MOL = { 'N₂': lin('N', 'N', 1.10), 'H₂': lin('H', 'H', 0.74), 'I₂': lin('I', 'I', 2.67), 'HI': lin('H', 'I', 1.61), 'CO': lin('C', 'O', 1.13), 'CO₂': [['O', -1.16, 0, 0], ['C', 0, 0, 0], ['O', 1.16, 0, 0]], 'H₂O': angolo('O', 'H', 0.96, 104.5), 'NO₂': angolo('N', 'O', 1.19, 134), 'NH₃': ammoniaca(), 'N₂O₄': tetrossido() };
  Object.keys(CALCOLATE).forEach(function (k) { MOL[k] = leggi(CALCOLATE[k]); });
  function massa(n) { return (MOL[n] || []).reduce(function (s, a) { return s + MASSA[a[0]]; }, 0); }
  /* ogni molecola gira attorno al suo baricentro */
  Object.keys(MOL).forEach(function (n) { var M = massa(n), c = [0, 0, 0]; MOL[n].forEach(function (a) { for (var i = 0; i < 3; i++) c[i] += MASSA[a[0]] * a[i + 1] / M; }); MOL[n] = MOL[n].map(function (a) { return [a[0], a[1] - c[0], a[2] - c[1], a[3] - c[2]]; }); });

  /** la molecola come un corpo solo, in unità di scena (k = unità per ångström) */
  function geometria(T, n, k) {
    var A = MOL[n], P = [], N = [], C = [], I = [], col = new T.Color(), fit = A.length > 6 ? 2 : 3; if (!A) return null;
    A.forEach(function (a, q) {
      var R = VDW[a[0]], s = new T.SphereGeometry(1, 8 * fit, 5 * fit), p = s.attributes.position.array, idx = s.index.array, b = P.length / 3; col.setHex(TINTA[a[0]]);
      for (var i = 0; i < p.length; i += 3) { P.push((a[1] + p[i] * R) * k, (a[2] + p[i + 1] * R) * k, (a[3] + p[i + 2] * R) * k); N.push(p[i], p[i + 1], p[i + 2]); C.push(col.r, col.g, col.b); }
      /* i triangoli tutti dentro un altro atomo non si vedono mai: si tolgono */
      function dentro(v) { var x = a[1] + p[3 * v] * R, y = a[2] + p[3 * v + 1] * R, z = a[3] + p[3 * v + 2] * R; return A.some(function (w, j) { return j !== q && Math.hypot(x - w[1], y - w[2], z - w[3]) < VDW[w[0]] * 0.96; }); }
      for (i = 0; i < idx.length; i += 3) if (!(dentro(idx[i]) && dentro(idx[i + 1]) && dentro(idx[i + 2]))) I.push(b + idx[i], b + idx[i + 1], b + idx[i + 2]); s.dispose();
    });
    var G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
  }
  function materia(T) { return new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18 }); }

  /** cella di vetro cubica di lato 1: si scala con .scale; gas(colore, quanto) tinge l'interno */
  function cella(T) {
    var G = new T.Group(), ve = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshPhysicalMaterial({ color: 0xbfe6ee, transparent: true, opacity: 0.07, roughness: 0.04, metalness: 0, clearcoat: 1, side: T.BackSide, depthWrite: false })), sp = new T.MeshPhysicalMaterial({ color: 0xa9dfe8, roughness: 0.08, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false }), c = new T.CylinderGeometry(0.0055, 0.0055, 1.011, 14), P = [-0.5, 0.5]; G.add(ve);
    [0, 1, 2].forEach(function (a) { P.forEach(function (u) { P.forEach(function (w) { var m = new T.Mesh(c, sp); if (a === 0) { m.rotation.z = PI / 2; m.position.set(0, u, w); } else if (a === 1) m.position.set(u, 0, w); else { m.rotation.x = PI / 2; m.position.set(u, w, 0); } G.add(m); }); }); });
    /* il gas: la luce attraversa più o meno cella secondo la direzione (legge di Lambert e Beer, un solo coefficiente) */
    var U = { c: { value: new T.Color(0, 0, 0) }, k: { value: 0 } }, ga = new T.Mesh(new T.BoxGeometry(0.998, 0.998, 0.998), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: U, vertexShader: 'varying vec3 p; varying vec3 o; void main(){ p = position; o = (inverse(modelMatrix)*vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 p; varying vec3 o; void main(){ vec3 d = p - o, a = (vec3(-.5) - o)/d, b = (vec3(.5) - o)/d, q = min(a, b), z = max(a, b); float e = max(max(q.x, q.y), max(q.z, 0.)), f = min(z.x, min(z.y, z.z)); float l = max(0., f - e)*length(d); gl_FragColor = vec4(c, 1. - exp(-k*l)); }' })); ga.visible = false; ga.renderOrder = 2; G.add(ga);
    G.traverse(function (o) { o.userData.ombra = false; }); G.gas = function (hex, k) { ga.visible = k > 0.002; U.c.value.setHex(hex); U.k.value = k; }; return G;
  }
  var GAS = { 'NO₂': 0x7a3206, 'I₂': 0x6a1f8f };
  g.BSIGasVero = { MOL: MOL, VDW: VDW, GAS: GAS, massa: massa, geometria: geometria, materia: materia, cella: cella };
})(typeof window !== 'undefined' ? window : globalThis);
