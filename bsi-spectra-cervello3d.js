/* ═══════════════════════════════════════════════════════════════════════════
   bsi-spectra-cervello3d.js — la memoria di Spectra dentro un cervello tridimensionale (v358)
   BioSpecInfo · © Samuele Pio Provenzano

   bsi-spectra-cervello.js decide che cosa si vede (i ricordi veri, le sinapsi, le percentuali); qui c'è
   il corpo: due emisferi con le circonvoluzioni, il cervelletto a lamelle, il tronco. La forma è
   costruita con una formula (ellissoidi increspati), non è la scansione di una persona e non è un atlante
   anatomico: le regioni sono il modo in cui Spectra ordina la memoria. Spectra è un programma.

   API: BSISpectraCervello3D.crea(REGIONI, conta) → Promise({ punto(u, v, r) , rendi(W, H, dpr, yaw, pitch) → tela, proietta(p) → [u, v, davanti], dispose() })
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return;
  var PI = Math.PI;
  /* da frazioni della tela (vista di lato, fronte a sinistra) allo spazio del cervello */
  function sp(u, v) { return [(u - 0.48) * 2.1, (0.5 - v) * 1.75]; }
  function liscio(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  /* solchi: creste di seni deformati, continue su tutta la superficie */
  function pieghe(x, y, z) {
    var a = x * 5.1 + 1.3 * Math.sin(z * 4.3 + 1.7 * y) + 0.7 * Math.sin(y * 7.1 + x * 2), b = y * 5.7 + 1.2 * Math.sin(x * 4.9 + 0.8) + 0.8 * Math.cos(z * 6.1), c = z * 5.3 + 1.1 * Math.sin(y * 5.2 + 2.1) + 0.7 * Math.sin(x * 6.3);
    var n = Math.sin(a * 1.55) * Math.cos(b * 1.4) + Math.sin(b * 1.6) * Math.cos(c * 1.45) + Math.sin(c * 1.5) * Math.cos(a * 1.35); return 1 - Math.exp(-Math.abs(n) * 2.6);   /* 0 nel fondo del solco, 1 sulla cresta */
  }
  function superficie(T, fu, na, nb) {
    var P = [], C = [], I = [], i, j; for (j = 0; j <= nb; j++) for (i = 0; i <= na; i++) { var r = fu(i / na * 2 * PI, j / nb * PI); P.push(r[0], r[1], r[2]); C.push(r[3], r[3], r[3]); }
    for (j = 0; j < nb; j++) for (i = 0; i < na; i++) { var k = j * (na + 1) + i; I.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); }
    var G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
  }
  /** un emisfero (lato = ±1), piatto verso la scissura */
  function emisfero(lato) {
    return function (a, b) {
      var s = Math.sin(b), x = Math.cos(b), y = s * Math.cos(a), z = s * Math.sin(a), f = pieghe(x * 1.05, y, z * lato * 0.9 + lato * 0.6), k = 1 - 0.085 * (1 - f), Z = z * 0.33 * k;
      if (z < 0) Z *= 0.42;                                                   /* la faccia che guarda l'altro emisfero */
      var X = x * 0.94 * k * (1 + 0.04 * y), Y = y * 0.5 * k + 0.13; if (y < 0) Y += 0.12 * Math.exp(-Math.pow((x - 0.62) / 0.35, 2)) * -y * 2 * 0.5; if (y < 0 && x > -0.55 && x < 0.3) Y -= 0.07 * -y * Math.max(0, z);   /* incavo per il cervelletto e lobo temporale */
      return [X, Y, lato * (0.17 + Z * 1.55), 0.22 + 0.78 * f];
    };
  }
  function cervelletto(a, b) { var s = Math.sin(b), y = Math.cos(b), x = s * Math.cos(a), z = s * Math.sin(a), l = 0.5 + 0.5 * Math.cos(y * 34 + 2 * x), k = 1 - 0.05 * (1 - l), m = 1 - 0.16 * Math.exp(-z * z * 60); return [0.55 + x * 0.29 * k * m, -0.36 + y * 0.2 * k * m, z * 0.46 * k, 0.3 + 0.7 * l]; }
  /* il tronco finisce arrotondato: più in basso continuerebbe il midollo, che qui non si disegna */
  function tronco(a, b) { var q = b / PI, r = (0.1 + 0.055 * Math.exp(-Math.pow((q - 0.35) / 0.14, 2)) - 0.035 * q) * Math.min(1, 6 * q + 0.2) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, q - 0.94) / 0.06, 2))); return [0.17 - 0.12 * q + 0.1 * q * q + r * Math.cos(a), -0.12 - 0.86 * q, r * Math.sin(a), 0.75 + 0.25 * Math.cos(q * 60)]; }

  function crea(REGIONI, conta) {
    var L = g.BSILab3D; if (!L || !L.caricaThree) return Promise.reject(new Error('3D'));
    return L.caricaThree().then(function () {
      var T = g.THREE, tela = D.createElement('canvas'), re = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: true }), sc = new T.Scene(), ca = new T.PerspectiveCamera(30, 1, 0.1, 20), gr = new T.Group(), morto = false, w = 0, h = 0, v3 = new T.Vector3(); sc.add(gr);
      /* tessuto traslucido: denso ai bordi e nei solchi, trasparente di fronte, così i ricordi si vedono dentro */
      function pelle(col, op) {
        return new T.ShaderMaterial({ transparent: true, depthWrite: true, vertexColors: true, uniforms: { c: { value: new T.Color(col) }, o: { value: op } },
          vertexShader: 'varying vec3 n, p; varying float s; void main(){ s = color.r; n = normalize(normalMatrix*normal); vec4 q = modelViewMatrix*vec4(position,1.); p = q.xyz; gl_Position = projectionMatrix*q; }',
          fragmentShader: 'uniform vec3 c; uniform float o; varying vec3 n, p; varying float s; void main(){ vec3 N = normalize(n), V = normalize(-p); if(dot(N,V)<0.) N = -N; float f = pow(1.-abs(dot(N,V)),2.2); vec3 L1 = normalize(vec3(-.5,.8,.7)), L2 = normalize(vec3(.9,.1,-.35)); float d = max(0.,dot(N,L1)), r = max(0.,dot(N,L2)), k = pow(max(0.,dot(reflect(-L1,N),V)),38.); vec3 q = c*(.16+.75*d)*mix(.35,1.,s) + vec3(.35,.55,1.)*(.75*f+.3*r*r) + vec3(1.)*k*.4*s; gl_FragColor = vec4(q, clamp(o + .5*f + .22*(1.-s), 0., .96)); }' });
      }
      var M = [[superficie(T, emisfero(-1), 200, 130), 0xc58fa0, 0.5], [superficie(T, tronco, 48, 60), 0xd98a6a, 0.62], [superficie(T, cervelletto, 120, 110), 0xc9a95e, 0.55], [superficie(T, emisfero(1), 200, 130), 0xc58fa0, 0.36]].map(function (m, i) { var o = new T.Mesh(m[0], pelle(m[1], m[2])); o.material.side = T.DoubleSide; o.renderOrder = i; gr.add(o); return o; });
      /* la polvere decorativa di ogni regione, nello spazio */
      var P = [], C = [], sm = 17; function rn() { sm = (sm * 16807) % 2147483647; return sm / 2147483647; } function gs() { return Math.sqrt(-2 * Math.log(rn() || 1e-9)) * Math.cos(2 * PI * rn()); }
      function punto(r, u, v, a) { var q = sp(u, v), basso = r.id === 'tronco' || r.id === 'riflessi', lat = basso ? 0.05 : 0.24; return [q[0], q[1], (a < 0.5 ? -1 : 1) * (basso ? 0.1 * a : lat + (a % 0.5) * 2 * 0.2)]; }
      REGIONI.forEach(function (r) { var n = Math.min(700, 160 + (conta[r.id] || 0) * 60), i, p; for (i = 0; i < n; i++) { p = punto(r, r.x + gs() * r.rx * 0.5, r.y + gs() * r.ry * 0.5, rn()); P.push(p[0], p[1], p[2]); C.push(r.col[0] / 255, r.col[1] / 255, r.col[2] / 255); } });
      var G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); var pu = new T.Points(G, new T.PointsMaterial({ size: 0.012, vertexColors: true, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })); pu.renderOrder = 9; gr.add(pu);
      ca.position.set(0, -0.06, 4.35); ca.lookAt(0, -0.06, 0);
      return {
        punto: punto,
        rendi: function (W, H, dpr, yaw, pitch) { if (morto) return null; var a = Math.max(2, Math.round(W * dpr)), b = Math.max(2, Math.round(H * dpr)); if (a !== w || b !== h) { w = a; h = b; re.setPixelRatio(1); re.setSize(a, b, false); ca.aspect = a / b; ca.updateProjectionMatrix(); } gr.rotation.set(pitch, yaw, 0); gr.updateMatrixWorld(); ca.updateMatrixWorld(); /* l'emisfero più lontano si disegna per primo */ var vicino = Math.cos(yaw) >= 0; M[0].renderOrder = vicino ? 0 : 3; M[3].renderOrder = vicino ? 3 : 0; M[0].material.uniforms.o.value = vicino ? 0.5 : 0.36; M[3].material.uniforms.o.value = vicino ? 0.36 : 0.5; re.render(sc, ca); return tela; },
        proietta: function (p) { v3.set(p[0], p[1], p[2]).applyMatrix4(gr.matrixWorld); var z = v3.z; v3.project(ca); return [(v3.x + 1) / 2, (1 - v3.y) / 2, z]; },
        dispose: function () { if (morto) return; morto = true; M.forEach(function (o) { o.geometry.dispose(); o.material.dispose(); }); G.dispose(); pu.material.dispose(); re.dispose(); if (re.forceContextLoss) re.forceContextLoss(); }
      };
    });
  }
  g.BSISpectraCervello3D = { crea: crea, forme: { emisfero: emisfero, cervelletto: cervelletto, tronco: tronco } };
})(typeof window !== 'undefined' ? window : globalThis);
