/* ═══════════════════════════════════════════════════════════════════════════
   bsi-strutture3d.js — 🧬 le strutture biologiche e la VSEPR in tre dimensioni
   BioSpecInfo · © Samuele Pio Provenzano

   Prima erano disegni a mano in finta prospettiva. Ora:
   · α-elica e foglietto β: la catena si costruisce atomo per atomo da φ, ψ, ω e
     dalle lunghezze e angoli di legame di Engh e Huber; i legami a idrogeno non
     sono disegnati a occhio, risultano dalla geometria (K.idrogeno li misura);
   · DNA, RNA, membrana, ribosoma e poro nucleare vengono da strutture misurate
     (v365): li disegna bsi-strutture-vere.js. K.NUC tiene i parametri delle
     fibre, da cui l'elica prende passo e coppie per giro;
   · il mitocondrio è un volume costruito al calcolatore, e lo si dice.
   · VSEPR: i domini attorno all'atomo centrale con le coppie solitarie al posto
     giusto (equatoriali nella bipiramide, opposte nell'ottaedro) e gli angoli
     misurati nella molecola d'esempio.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document; if (!F) return; var t = F.t, tt = F.tt, PI = Math.PI, K = {};
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function pr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dt3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function un(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } function di(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  /* il quarto atomo da distanza, angolo e diedro (NeRF) */
  function metti(a, b, c, r, th, fi) { var bc = un(sub(c, b)), n = un(pr(sub(b, a), bc)), m = pr(n, bc), x = -r * Math.cos(th), y = r * Math.sin(th) * Math.cos(fi), z = r * Math.sin(th) * Math.sin(fi); return [0, 1, 2].map(function (k) { return c[k] + bc[k] * x + m[k] * y + n[k] * z; }); }
  /** catena polipeptidica di n residui: [{N, CA, C, O}] in Å */
  K.catena = function (n, fi, psi) {
    var G = PI / 180, N = [0, 0, 0], A = [1.458, 0, 0], C = [1.458 + 1.525 * Math.cos(PI - 111 * G), 1.525 * Math.sin(PI - 111 * G), 0], R = []; fi *= G; psi *= G;
    for (var i = 0; i < n; i++) { var N2 = metti(N, A, C, 1.329, 116.2 * G, psi), O = metti(N, A, C, 1.231, 120.5 * G, psi + PI), A2 = metti(A, C, N2, 1.458, 121.7 * G, PI), C2 = metti(C, N2, A2, 1.525, 111 * G, fi); R.push({ N: N, CA: A, C: C, O: O }); N = N2; A = A2; C = C2; } return R;
  };
  /* asse di una catena regolare: a_i = CA(i−1) − 2 CA(i) + CA(i+1) punta all'asse; due di questi danno la direzione */
  K.asse = function (R) { var p = function (i) { return R[i].CA; }, v = function (i) { return un([0, 1, 2].map(function (k) { return p(i - 1)[k] - 2 * p(i)[k] + p(i + 1)[k]; })); }, u = un(pr(v(2), v(3))); if (dt3(u, sub(p(R.length - 1), p(0))) < 0) u = u.map(function (x) { return -x; }); return u; };
  /* porta la catena lungo z, con il centro nell'origine */
  K.dritta = function (R, u) {
    var x = Math.abs(u[2]) < 0.9 ? un(pr([0, 0, 1], u)) : un(pr([1, 0, 0], u)), y = pr(u, x), f = function (p) { return [dt3(p, x), dt3(p, y), dt3(p, u)]; }, S = R.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = f(r[k]); }); return o; });
    /* il centro: per un'elica il cerchio dei CA; altrimenti la media */ var c = [0, 0, 0]; S.forEach(function (r) { c[0] += r.CA[0] / S.length; c[1] += r.CA[1] / S.length; c[2] += r.CA[2] / S.length; });
    return S.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = sub(r[k], c); }); return o; });
  };
  K.elica = function (n) { var R = K.catena(n, -64, -43); return K.dritta(R, K.asse(R)); };
  /** coppie O…N di un legame a idrogeno: [i, j, distanza] entro lim Å */
  K.idrogeno = function (A, B, lim) { var o = []; A.forEach(function (a, i) { B.forEach(function (b, j) { if (A === B && Math.abs(i - j) < 3) return; var d = di(a.O, b.N); if (d < (lim || 3.4)) o.push([i, j, d]); }); }); return o; };
  K.filamento = function (n) { var R = K.catena(n, -120, 130), u = un(sub(R[n - 1].CA, R[n % 2 ? 0 : 1].CA)); return K.dritta(R, u); };
  /* il compagno antiparallelo: mezzo giro attorno a un asse perpendicolare; posizione cercata perché i legami a idrogeno abbiano la lunghezza giusta */
  K.compagno = function (A) {
    var best = null; function costo(q) { var c = Math.cos(q[0]), s = Math.sin(q[0]), B = A.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { var p = r[k], x = p[0], y = -p[1], z = -p[2]; o[k] = [x * c - y * s + q[1], x * s + y * c + q[2], z + q[3]]; }); return o; }), e = 0, n = 0, urto = 0; [[A, B], [B, A]].forEach(function (w) { w[0].forEach(function (a) { var m = 99; w[1].forEach(function (b) { m = Math.min(m, di(a.O, b.N)); }); if (m < 3.5) { n++; e += Math.pow(m - 2.9, 2); } }); }); A.forEach(function (a) { B.forEach(function (b) { var d = di(a.CA, b.CA); if (d < 4.2) urto += 4.2 - d; d = di(a.O, b.O); if (d < 3) urto += 3 - d; d = di(a.O, b.C); if (d < 3.1) urto += 3.1 - d; }); }); return [e * 6 + urto * 5 - n * 1.5, B]; }
    for (var r = 0; r < 12; r++) for (var f = 0; f < 12; f++) for (var z = 0; z < 7; z++) { var an = f * PI / 6, q = [r * PI / 6, 4.9 * Math.cos(an), 4.9 * Math.sin(an), z - 3], v = costo(q)[0]; if (!best || v < best[0]) best = [v, q]; }
    var h = [0.3, 0.4, 0.4, 0.5]; for (var i = 0; i < 160; i++) { var mosso = false; for (var k = 0; k < 4; k++) [1, -1].forEach(function (s) { var q2 = best[1].slice(); q2[k] += s * h[k]; var v = costo(q2)[0]; if (v < best[0] - 1e-9) { best = [v, q2]; mosso = true; } }); if (!mosso) { h = h.map(function (x) { return x / 2; }); if (h[0] < 1e-4) break; } } return costo(best[1])[1];
  };
  /** eliche di acidi nucleici: posizione del fosfato della coppia i, filamento s (0/1) */
  K.NUC = { B: { giro: 10.5, alza: 3.32, r: 9.2, solco: 2.57, incl: 0 }, A: { giro: 11, alza: 2.81, r: 8.7, solco: 2.9, incl: 0.33 } };
  K.fosfato = function (tipo, i, s) { var N = K.NUC[tipo], a = 2 * PI * i / N.giro + (s ? N.solco : 0); return [N.r * Math.cos(a), N.r * Math.sin(a), N.alza * i + (s ? -1 : 1) * N.incl * 3]; };

  /* ── VSEPR: direzioni dei domini; prima i legami, poi le coppie solitarie ── */
  K.vsepr = function (X, E) {
    var G = PI / 180, s = Math.sin, c = Math.cos, n = X + E, k = X + '.' + E;
    function sf(th, fi) { return [s(th * G) * c(fi * G), s(th * G) * s(fi * G), c(th * G)]; }
    /* piramide di m legami con angolo reciproco a, attorno a z, voltati in basso */
    function pir(m, a) { var th = Math.asin(s(a * G / 2) / s(PI / m)) / G; return Array.from({ length: m }, function (_, i) { return sf(180 - th, 360 * i / m); }); }
    if (k === '2.0') return [sf(0, 0), sf(180, 0)]; if (k === '3.0') return [0, 120, 240].map(function (f) { return sf(90, f); }); if (k === '2.1') return [sf(90 + 90 - 59.7, 0), sf(180 - 59.7, 180), sf(0, 0)];
    if (k === '4.0') return [sf(0, 0), sf(109.4712, 0), sf(109.4712, 120), sf(109.4712, 240)]; if (k === '3.1') return pir(3, 107.3).concat([sf(0, 0)]); if (k === '2.2') return [sf(180 - 52.25, 0), sf(180 - 52.25, 180), sf(57, 90), sf(57, 270)];
    if (k === '5.0') return [sf(0, 0), sf(180, 0), sf(90, 0), sf(90, 120), sf(90, 240)]; if (k === '4.1') return [[s(86.5 * G) * 0 + -c(86.5 * G), 0, s(86.5 * G)], [-c(86.5 * G), 0, -s(86.5 * G)], [-c(50.8 * G), s(50.8 * G), 0], [-c(50.8 * G), -s(50.8 * G), 0], [1, 0, 0]];
    if (k === '3.2') return [[-c(87.5 * G), 0, s(87.5 * G)], [-c(87.5 * G), 0, -s(87.5 * G)], [-1, 0, 0], [c(60 * G), s(60 * G), 0], [c(60 * G), -s(60 * G), 0]]; if (k === '2.3') return [sf(0, 0), sf(180, 0), sf(90, 0), sf(90, 120), sf(90, 240)];
    if (k === '6.0') return [sf(0, 0), sf(180, 0), sf(90, 0), sf(90, 90), sf(90, 180), sf(90, 270)]; if (k === '5.1') return [sf(0, 0), sf(84.8, 0), sf(84.8, 90), sf(84.8, 180), sf(84.8, 270), sf(180, 0)]; if (k === '4.2') return [sf(90, 0), sf(90, 90), sf(90, 180), sf(90, 270), sf(0, 0), sf(180, 0)];
    return Array.from({ length: n }, function (_, i) { var z = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - z * z), f = i * 2.39996; return [r * c(f), r * s(f), z]; });
  };
  F.calcolo.strutture = K;

  /* ═══ gli attrezzi ═══ */
  function attrezzi(S, T) {
    var U = {}, V = function (p) { return new T.Vector3(p[0], p[1], p[2]); }; U.V = V; U.radice = S.radice;
    U.mat = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.32, metalness: 0.05 }, o || {})); };
    U.vetro = function (c, a) { return U.mat(c, { transparent: true, opacity: a, side: T.DoubleSide, depthWrite: false, roughness: 0.2 }); };
    U.agg = function (geo, m, gr) { var x = new T.Mesh(geo, m); (gr || S.radice).add(x); return x; };
    U.palle = function (P, r, c, gr, o) { var m = new T.InstancedMesh(new T.SphereGeometry(r, 26, 18), U.mat(c, o), P.length), M = new T.Matrix4(); P.forEach(function (p, i) { M.makeTranslation(p[0], p[1], p[2]); m.setMatrixAt(i, M); }); (gr || S.radice).add(m); return m; };
    U.aste = function (L, r, c, gr, o) { var m = new T.InstancedMesh(new T.CylinderGeometry(r, r, 1, 14), U.mat(c, o), L.length), M = new T.Matrix4(), q = new T.Quaternion(), su = new T.Vector3(0, 1, 0); L.forEach(function (w, i) { var a = V(w[0]), b = V(w[1]), d = b.clone().sub(a), l = d.length(); q.setFromUnitVectors(su, d.normalize()); M.compose(a.add(b).multiplyScalar(0.5), q, new T.Vector3(1, l, 1)); m.setMatrixAt(i, M); }); (gr || S.radice).add(m); return m; };
    U.tubo = function (P, r, c, gr, o, n) { return U.agg(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(V)), n || P.length * 8, r, 14, false), U.mat(c, o), gr); };
    /* un nastro: centro, direzione della larghezza, larghezza */
    U.nastro = function (C, L, W, sp, m, gr) { var pos = [], idx = [], n = C.length; for (var i = 0; i < n; i++) { var a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], tg = un(sub(b, a)), l = un(L[i]), no = un(pr(tg, l)); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (k) { pos.push(C[i][0] + l[0] * W[i] * k[0] + no[0] * sp * k[1], C[i][1] + l[1] * W[i] * k[0] + no[1] * sp * k[1], C[i][2] + l[2] * W[i] * k[0] + no[2] * sp * k[1]); }); } var p2 = []; for (i = 0; i < n - 1; i++) for (var f = 0; f < 4; f++) { var q = (f + 1) % 4, A = i * 4 + f, B = i * 4 + q, A2 = A + 4, B2 = B + 4; [A, B, A2, B, B2, A2].forEach(function (k) { p2.push(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]); }); } [[0, 1, 2, 0, 2, 3], [0, 2, 1, 0, 3, 2].map(function (k) { return k + (n - 1) * 4; })].forEach(function (Q) { Q.forEach(function (k) { p2.push(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]); }); }); var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(p2), 3)); /* normali lisce lungo il nastro, spigoli vivi ai bordi */ G.computeVertexNormals(); var N = G.attributes.normal; for (f = 0; f < 4; f++) for (i = 0; i < n - 2; i++) { var a1 = (i * 4 + f) * 6, b1 = ((i + 1) * 4 + f) * 6, mz = [0, 1, 2].map(function (k) { return N.array[3 * (a1 + 5) + k] + N.array[3 * b1 + k]; }), u = un(mz); [a1 + 2, a1 + 4, a1 + 5, b1, b1 + 1, b1 + 3].forEach(function (k) { N.setXYZ(k, u[0], u[1], u[2]); }); } m.side = T.DoubleSide; return U.agg(G, m, gr); };
    /* un corpo bitorzoluto: sfera con onde */
    U.massa = function (r, sx, sy, sz, sem, c, gr, o) { var q = new T.SphereGeometry(1, 72, 48), p = q.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = 1 + 0.07 * Math.sin(5 * x + sem) * Math.cos(4 * y - sem) + 0.06 * Math.sin(7 * z + 2 * sem + 3 * x) + 0.035 * Math.sin(13 * y + 11 * x + sem) * Math.cos(12 * z); p.setXYZ(i, x * r * sx * h, y * r * sy * h, z * r * sz * h); } q.computeVertexNormals(); return U.agg(q, U.mat(c, Object.assign({ roughness: 0.55 }, o || {})), gr); };
    return U;
  }
  /* gli atomi della catena con il motore delle molecole: azoto blu, carbonio scuro, ossigeno rosso */
  function catenaDisegna(U, R, k, gr) { var el = [], x = [], leg = []; R.forEach(function (r, i) { var a = el.length; el.push('N', 'C', 'C', 'O'); x.push(r.N, r.CA, r.C, r.O); leg.push([a, a + 1, 1], [a + 1, a + 2, 1], [a + 2, a + 3, 2]); if (R[i + 1]) leg.push([a + 2, a + 4, 1]); }); var G = g.BSIMolVere.gruppo(g.THREE, { el: el, x: x, leg: leg }, { lettere: false, nube: false }); G.scale.setScalar(k); (gr || U.radice).add(G); return G; }
  function tratti(U, H, A, B, k, gr) { var L = []; H.forEach(function (h) { var a = A[h[0]].O, b = B[h[1]].N; for (var i = 0; i < 5; i++) { var f = (i + 0.2) / 5, e = (i + 0.7) / 5; L.push([a.map(function (x, c) { return (x + (b[c] - x) * f) * k; }), a.map(function (x, c) { return (x + (b[c] - x) * e) * k; })]); } }); if (L.length) U.aste(L, 0.02, 0xffe27a, gr, { emissive: 0xffc030, emissiveIntensity: 0.6 }); }
  function media(H) { return H.length ? H.reduce(function (s, h) { return s + h[2]; }, 0) / H.length : 0; } function f2(x, d) { return x.toFixed(d == null ? 2 : d).replace('.', t(',', '.')); }

  var STR = [
    { id: 'dna', nome: ['🔵 DNA, doppia elica', '🔵 DNA double helix'], cur: [['ap', ['Apri la doppia elica (coppie)', 'Unzip the double helix (pairs)'], 0, 10, 1, 0], ['pi', ['Atomi pieni (0 = bastoncini)', 'Full atoms (0 = sticks)'], 0, 1, 1, 1]], vista: [12.6, 0.5, 1.35],
      fai: function (U, S, T, st) { return g.BSIStruttureVere.dna(U, S, T, st); } },
    { id: 'rna', nome: ['🟡 RNA, forcina', '🟡 RNA hairpin'], cur: [['pi', ['Atomi pieni (0 = bastoncini)', 'Full atoms (0 = sticks)'], 0, 1, 1, 1]], vista: [8.6, 0.4, 1.35],
      fai: function (U, S, T, st) { return g.BSIStruttureVere.rna(U, S, T, st); } },
    { id: 'alfa', nome: ['🟢 α-elica', '🟢 α-helix'], cur: [['nas', ['Nastro (0 = solo atomi)', 'Ribbon (0 = atoms only)'], 0, 1, 1, 1]], vista: [8.4, 0.5, 1.4],
      fai: function (U, S, T, st) { var n = 18, k = 0.2, R = K.elica(n), H = K.idrogeno(R, R).filter(function (h) { return h[1] - h[0] === 4; }); catenaDisegna(U, R, k); tratti(U, H, R, R, k); var cx = 0, cy = 0; if (st.nas) { var P = R.map(function (r) { return U.V(r.CA.map(function (x) { return x * k; })); }), c = new T.CatmullRomCurve3(P), C = [], L = [], W = [], m = n * 14; for (var i = 0; i <= m; i++) { var p = c.getPoint(i / m); C.push([p.x * 1.02, p.y * 1.02, p.z]); L.push([0, 0, 1]); W.push(0.25 * Math.min(1, 6 * Math.min(i, m - i) / m + 0.25)); } U.nastro(C, L, W, 0.025, U.mat(0x37d6a0, { roughness: 0.28 })); } var alz = (R[n - 1].CA[2] - R[0].CA[2]) / (n - 1); st.testo = t('Costruita da φ = −64° e ψ = −43°. Misurato sul modello: ', 'Built from φ = −64° and ψ = −43°. Measured on the model: ') + '<b>' + f2(alz) + ' Å</b> ' + t('per residuo (reale 1,5), legami a idrogeno C=O(i)···H–N(i+4) lunghi in media ', 'per residue (real 1.5), hydrogen bonds C=O(i)···H–N(i+4) with a mean length of ') + '<b>' + f2(media(H)) + ' Å</b>. ' + t('Un giro ha 3,6 residui e avanza di 5,4 Å. Le catene laterali, qui omesse, puntano all’esterno.', 'One turn has 3.6 residues and rises 5.4 Å. The side chains, omitted here, point outwards.') + '<br>' + t('Blu azoto, grigio carbonio, rosso ossigeno, giallo legami a idrogeno.', 'Blue nitrogen, grey carbon, red oxygen, yellow hydrogen bonds.'); } },
    { id: 'beta', nome: ['🟣 Foglietto β', '🟣 β-sheet'], cur: [['nas', ['Frecce (0 = solo atomi)', 'Arrows (0 = atoms only)'], 0, 1, 1, 1]], vista: [8.8, 0.9, 1.25],
      fai: function (U, S, T, st) { var n = 9, k = 0.2, A = K.filamento(n), B = K.compagno(A), H = K.idrogeno(A, B, 3.5), H2 = K.idrogeno(B, A, 3.5), c = [0, 0, 0], g0 = new T.Group(); S.radice.add(g0); [A, B].forEach(function (R, q) { catenaDisegna(U, R, k, g0); R.forEach(function (r) { for (var i = 0; i < 3; i++) c[i] += r.CA[i] * k / 2 / n; }); if (!st.nas) return; var o = q ? A : B, dir = [0, 1, 2].map(function (i) { return (q ? 1 : -1) * R.reduce(function (s, r, j) { return s + (r.CA[i] - o[n - 1 - j].CA[i]); }, 0) * (q ? 1 : -1); }), pt = R.map(function (r, i) { var a = R[Math.max(0, i - 1)].CA, b = R[Math.min(n - 1, i + 1)].CA; return U.V([0, 1, 2].map(function (z) { return (a[z] + 2 * r.CA[z] + b[z]) / 4 * k; })); }), cu = new T.CatmullRomCurve3(pt), C = [], L = [], W = [], m = 110; for (var i = 0; i <= m; i++) { var p = cu.getPoint(i / m), f = i / m; C.push([p.x, p.y, p.z]); L.push(dir); W.push(f < 0.76 ? 0.24 : 0.46 * (1 - f) / 0.24 + 0.01); } U.nastro(C, L, W, 0.03, U.vetro(q ? 0xb48cff : 0x7c9bff, 0.85), g0); }); tratti(U, H, A, B, k, g0); tratti(U, H2, B, A, k, g0); g0.position.set(-c[0], -c[1], -c[2]); var tutti = H.concat(H2); st.testo = t('Due filamenti <b>antiparalleli</b> costruiti da φ = −120° e ψ = +130°, quasi distesi (', 'Two <b>antiparallel</b> strands built from φ = −120° and ψ = +130°, almost fully extended (') + '<b>' + f2((A[n - 1].CA[2] - A[0].CA[2]) / (n - 1)) + ' Å</b> ' + t('per residuo). Il secondo è messo dove i legami a idrogeno vengono meglio: ', 'per residue). The second is placed where the hydrogen bonds come out best: ') + tutti.length + t(' legami, in media ', ' bonds, on average ') + '<b>' + f2(media(tutti)) + ' Å</b>. ' + t('Le frecce indicano il verso N → C. Nelle proteine vere il foglietto è anche leggermente ritorto.', 'The arrows show the N → C direction. In real proteins the sheet is also slightly twisted.'); } },
    { id: 'membrana', nome: ['🔴 Membrana cellulare', '🔴 Cell membrane'], cur: [['ap', ['Apri il canale', 'Open the channel'], 0, 1, 1, 0]], vista: [12.5, -1.15, 1.12], anima: true,
      fai: function (U, S, T, st) { return g.BSIStruttureVere.membrana(U, S, T, st); } },
    { id: 'ribosoma', nome: ['⚪ Ribosoma', '⚪ Ribosome'], cur: [['sep', ['Allontana le due subunità', 'Move the two subunits apart'], 0, 1, 0.02, 0]], vista: [12.5, -1.1, 1.25],
      fai: function (U, S, T, st) { return g.BSIStruttureVere.ribosoma(U, S, T, st); } },
    { id: 'mito', nome: ['🔋 Mitocondrio', '🔋 Mitochondrion'], vista: [11, -1.45, 1.0],
      fai: function (U, S, T, st) { return g.BSIStruttureVere.mito(U, S, T, st); } },
    { id: 'poro', nome: ['🔵 Poro nucleare', '🔵 Nuclear pore'], cur: [['mem', ['Membrana dell’involucro (0 = nascosta)', 'Envelope membrane (0 = hidden)'], 0, 1, 1, 1]], vista: [12.5, 0.6, 0.92],
      fai: function (U, S, T, st) { return g.BSIStruttureVere.poro(U, S, T, st); } }
  ];

  K.attrezzi = attrezzi; K.STR = STR;
  function schedaStrutture(div) {
    var gg = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div', { style: 'min-width:0' }); gg.appendChild(pan); gg.appendChild(dx); div.appendChild(gg);
    var st = {}, ora = STR[0], S = null, U = null, T = null, tm = 0, L3 = g.BSILab3D, info = F.el('div', { 'class': 'bsiFX-nota', 'aria-live': 'polite' }), cur = F.el('div'), att = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') });
    F.scelta(pan, ['Struttura', 'Structure'], STR.map(function (s) { return [s.id, s.nome]; }), ora.id, function (v) { apri(v); }); pan.appendChild(cur); pan.appendChild(info); dx.appendChild(att); if (!L3) { att.textContent = t('Il motore 3D non è disponibile.', 'The 3D engine is not available.'); return; }
    function costruisci(inq) { if (!S) return; S.pulisci(); st.passo = null; st.regola = null; S.attesa = null; ora.fai(U, S, T, st); info.innerHTML = st.testo; S.didascalia.textContent = tt(ora.nome).replace(/^[^\wÀ-ÿα-ω]+/, ''); if (inq) S.inquadra(ora.vista[0], ora.vista[1], ora.vista[2]); st.muovi = function () { S.ogniFotogramma(function (d) { if (st.ferma) return false; tm += d; st.passo(tm); return true; }); }; if (st.passo) st.muovi(); S.sporca = true; S.avvia(); div._scena = S; div._strutture = { st: st, id: ora.id }; }
    function apri(id) { ora = STR.filter(function (s) { return s.id === id; })[0] || STR[0]; cur.textContent = ''; Object.keys(st).forEach(function (k) { delete st[k]; }); try { st.ferma = !!g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { } (ora.cur || []).forEach(function (c) { st[c[0]] = c[5]; F.cursore(cur, c[1], c[2], c[3], c[4], c[5], function (v) { st[c[0]] = v; if (st.regola) { st.regola(); S.sporca = true; S.avvia(); } else costruisci(false); }); }); if (ora.anima) F.bottone(cur, ['⏯ Muovi / ferma', '⏯ Play / pause'], function () { st.ferma = !st.ferma; if (S) S.avvia(); }); costruisci(true); }
    div._apri = apri; L3.stile(); L3.caricaThree().then(function () { T = g.THREE; att.remove(); S = new L3.Scena(dx, 0.92); dx.insertBefore(S.box, dx.firstChild); U = attrezzi(S, T); apri(ora.id); }).catch(function (e) { att.textContent = '⚠ ' + e.message; });
  }
  F.sezione('sstruct', { titolo: ['🧬 Strutture biologiche in 3D', '🧬 Biological structures in 3D'], sotto: ['Dal DNA al poro nucleare: strutture misurate, atomo per atomo, ed eliche e foglietti costruiti dagli angoli e dalle lunghezze di legame veri. Si ruota con il dito, si ingrandisce con due.', 'From DNA to the nuclear pore: measured structures, atom by atom, and helices and sheets built from real angles and bond lengths. Rotate with a finger, zoom with two.'], schede: [{ nome: ['🧬 Le strutture', '🧬 The structures'], costruisci: schedaStrutture }] });

  /* ═══ la VSEPR della sezione storica: stesso comando, disegno in tre dimensioni ═══ */
  var VS = null, ESEMPI = { '2.0': 'CO₂', '3.0': 'BF₃', '2.1': 'SO₂', '4.0': 'CH₄', '3.1': 'NH₃', '2.2': 'H₂O', '5.0': 'PCl₅', '4.1': 'SF₄', '3.2': 'ClF₃', '2.3': 'XeF₂', '6.0': 'SF₆', '5.1': 'BrF₅', '4.2': 'XeF₄' };
  /* centro, legante, ordine del legame, lunghezza media in Å (valori sperimentali arrotondati) */
  var MOLECOLA = { '2.0': ['C', 'O', 2, 1.16], '3.0': ['B', 'F', 1, 1.31], '2.1': ['S', 'O', 2, 1.43], '4.0': ['C', 'H', 1, 1.09], '3.1': ['N', 'H', 1, 1.01], '2.2': ['O', 'H', 1, 0.96], '5.0': ['P', 'Cl', 1, 2.07], '4.1': ['S', 'F', 1, 1.6], '3.2': ['Cl', 'F', 1, 1.67], '2.3': ['Xe', 'F', 1, 1.98], '6.0': ['S', 'F', 1, 1.56], '5.1': ['Br', 'F', 1, 1.75], '4.2': ['Xe', 'F', 1, 1.94] };
  g.drawVSEPR = function (X, E, match) {
    var cv = D.getElementById('vseprCanvas'), L3 = g.BSILab3D; if (!cv || !L3) return; cv.style.display = 'none'; L3.stile();
    L3.caricaThree().then(function () {
      var T = g.THREE; if (!VS) { VS = new L3.Scena(cv.parentNode, 0.8); VS.U = attrezzi(VS, T); VS.inquadra(7, 0.55, 1.2); cv.parentNode._scena = VS; } var S = VS, U = S.U, V = K.vsepr(X, E); S.pulisci();
      /* v365: la molecola d'esempio con i suoi elementi e la nube di elettroni; le coppie solitarie sono lobi della stessa nube */
      var mo = MOLECOLA[X + '.' + E] || ['Me', 'Cl', 1, 1.9], G = g.BSIMolVere.gruppo(T, { el: [mo[0]].concat(V.map(function (v, i) { return i < X ? mo[1] : 'E'; })), x: [[0, 0, 0]].concat(V.map(function (v, i) { var r = i < X ? mo[3] : 1.0; return v.map(function (x) { return x * r; }); })), leg: V.slice(0, X).map(function (v, i) { return [0, i + 1, mo[2]]; }) }, { lettere: false, nube: true }); G.scale.setScalar(1.9 / mo[3]); S.radice.add(G); S.molecola = G; S.inquadra(1.9 + 1.9 / mo[3] * 1.3 + 4.2, 0.6, 1.25);
      /* gli angoli X–A–X distinti, ognuno con il suo arco */ var visti = []; for (var i = 0; i < X; i++) for (var j = i + 1; j < X; j++) { var a = Math.acos(Math.max(-1, Math.min(1, dt3(V[i], V[j])))), gr = a * 180 / PI; if (gr > 179 && X > 2) continue; if (visti.some(function (w) { return Math.abs(w - gr) < 1; })) continue; visti.push(gr); var arco = [], R0 = 0.95 + 0.16 * visti.length, dir = V[j]; if (gr > 179) dir = Math.abs(V[i][0]) < 0.9 ? [V[i][0], V[i][1], V[i][2]] : dir; for (var k = 0; k <= 24; k++) { var f = k / 24, p; if (gr > 179) p = [Math.sin(f * PI), 0, Math.cos(f * PI)]; else { var s1 = Math.sin((1 - f) * a) / Math.sin(a), s2 = Math.sin(f * a) / Math.sin(a); p = [0, 1, 2].map(function (z) { return V[i][z] * s1 + V[j][z] * s2; }); } arco.push(p.map(function (x) { return x * R0; })); } S.radice.add(L3.linea(T, arco, 0xffd24a, 0.95)); var me = arco[12], et = L3.testo3d(T, f2(gr, Math.abs(gr - Math.round(gr)) < 0.05 ? 0 : 1) + '°', '#ffe27a', 0.34); et.position.set(me[0] * 1.32, me[1] * 1.32, me[2] * 1.32); S.radice.add(et); }
      var es = ESEMPI[X + '.' + E]; S.didascalia.textContent = (match ? match.geom : t('combinazione non comune', 'uncommon combination')) + (es ? ' · ' + t('angoli di ', 'angles of ') + es : ''); S.angoli = visti; S.sporca = true; S.avvia();
    }).catch(function () { cv.style.display = ''; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
