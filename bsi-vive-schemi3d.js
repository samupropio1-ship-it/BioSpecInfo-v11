/* ═══════════════════════════════════════════════════════════════════════════
   bsi-vive-schemi3d.js — 🧊 le ultime otto scene piatte, dal vero (v361)
   BioSpecInfo · © Samuele Pio Provenzano

   rese · hammett · urea · dueversi · interazione · media · gruppi · memoria
   Ogni scena legge lo stato `s` della simulazione (bsi-vive-a.js e -b.js) e usa le sue
   stesse funzioni K: i numeri sono quelli dei pannelli. Le molecole hanno la
   conformazione calcolata di bsi-conformeri-dati.js (RDKit, ETKDGv3 + MMFF94), in forma
   neutra. Apparecchi, enzimi e neuroni sono modellati a mano; grandezze non in scala.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var V = g.BSIVive, F = g.BSIFisica; if (!V || !V.TRE || !F) return;
  var R3 = V.TRE, K = V.K, t = F.t, PI = Math.PI;
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seme(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function luc(A, c, o) { var p = { color: c == null ? 0xffffff : c }; for (var k in o || {}) p[k] = o[k]; return new A.T.MeshBasicMaterial(p); }
  function liscio(x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function nu(v, d) { return (+v).toFixed(d == null ? 0 : d).replace('.', t(',', '.')); }

  /* ── una molecola vera: atomi e legami dalla conformazione calcolata; segni = {indice: colore} accende un atomo ── */
  var COL = { H: 0xe8edf2, C: 0x4b5563, N: 0x5b8dff, O: 0xff5b4e, P: 0xffa53d, S: 0xf5d64a }, RAG = { H: 0.2, C: 0.32, N: 0.32, O: 0.31, P: 0.4, S: 0.4 };
  function molecola(A, smi, k, segni) {
    var G = A.metti(new A.T.Group()), D = g.BSISpectraDiventa; G.visible = false; G.pronta = false; if (!D || !D.conformeri) return G;
    D.conformeri().then(function (C) {
      var q = C[smi] && D.leggiConf(C[smi]); if (!q || !G.parent) return; if (g.BSIMolVere) { var V = g.BSIMolVere.gruppo(A.T, { el: q.atomi.map(function (a) { return a.el; }), x: q.atomi.map(function (a) { return [a.x, a.y, a.z]; }), leg: q.legami.map(function (b) { return [b.a, b.b, b.bo]; }) }); V.scale.setScalar(k); Object.keys(segni || {}).forEach(function (j) { var c = new A.T.Color(segni[j]); V.accendiAtomo(+j, [c.r, c.g, c.b], 0.8); V.scala(+j, 1.25); }); V.posiziona(); G.add(V); G.pronta = true; return; } var n = q.atomi.length, P = A.tanti(n, new A.T.SphereGeometry(1, 22, 16), A.mat(0xffffff, { roughness: 0.26 })), L = A.segmenti(q.legami.length * 3, A.mat(0xaab4c0, { roughness: 0.35 })), i = 0;
      q.atomi.forEach(function (a, j) { P.dai(j, a.x * k, a.y * k, a.z * k, RAG[a.el] * k * (segni && segni[j] != null ? 1.55 : 1), segni && segni[j] != null ? segni[j] : COL[a.el]); });
      q.legami.forEach(function (b) { var a = q.atomi[b.a], c = q.atomi[b.b], m = Math.round(b.bo), d = [a.y - c.y, c.x - a.x, 0], l = Math.hypot(d[0], d[1]) || 1; for (var j = 0; j < 3; j++) { if (j < m) { var o = (j - (m - 1) / 2) * 0.2 / l; L.dai(i, [(a.x + d[0] * o) * k, (a.y + d[1] * o) * k, a.z * k], [(c.x + d[0] * o) * k, (c.y + d[1] * o) * k, c.z * k], (m > 1 ? 0.06 : 0.09) * k, 0xaab4c0); } else L.via(i); i++; } });
      P.fatto(); L.fatto(); G.add(P); G.add(L); G.pronta = true;
    }); return G;
  }
  function posa(G, p, s, giro) { G.visible = G.pronta && s > 0.01; if (!G.visible) return; G.position.set(p[0], p[1], p[2]); G.scale.setScalar(s); if (giro) G.rotation.set(giro[0], giro[1], giro[2]); }
  function pallone(A, x, y, z, R) { var p = [], i; for (i = 0; i <= 40; i++) { var a = -PI / 2 + i / 40 * (PI - 0.3); p.push([R * Math.cos(a), R * Math.sin(a)]); } var c = p[p.length - 1]; p.push([c[0] * 0.96, R * 1.55], [c[0] * 1.15, R * 1.58], [c[0] * 1.15, R * 1.64], [c[0] * 0.92, R * 1.64]); var m = A.cristalleria(p, 72); m.position.set(x, y, z); return m; }

  /* ══════════ (v367) molecole intere al posto delle palline: geometrie di models/scene-molecole.json ══════════ */
  var DM = null; function datiMol() { return DM || (DM = g.fetch('./models/scene-molecole.json').then(function (r) { if (!r.ok) throw Error('scene-molecole ' + r.status); return r.json(); }).catch(function (e) { DM = null; throw e; })); }
  /** prepara la molecola quando arrivano i dati; finché non ci sono la scena resta vuota ma viva */
  function conDati(A, fai) { var fn = null, G0 = A.metti(new A.T.Group()); A.S.attesa = datiMol().then(function (d) { if (G0.parent && g.BSIMolVere) fn = fai(d); }).catch(function (e) { g.console && g.console.warn('molecola dal vero', e); }); return function (dt) { if (fn) fn(dt); }; }
  function mol(A, M, o) { var G = g.BSIMolVere.gruppo(A.T, M, Object.assign({ nube: false }, o || {})); A.metti(G); return G; }
  function mostra(G, i, a) { a = lim(a, 0, 1); G.opaco(i, a); G.scala(i, a < 0.02 ? 0.001 : 1); }

  /* ═══ ISOPRENE: ogni unità è C1 C2 C3 C4 C5, 8 H, un H di troppo (dell'IPP, o del metile di partenza) e il pirofosfato ═══ */
  var CUN = [0xff9d3c, 0x35d0b8, 0xa78bfa, 0x4f9dff, 0xff7a5c, 0xffc93c, 0x6fdc78, 0xf078ad];
  R3.isoprene = function (A, s) {
    A.S.inquadra(9, -PI / 2, 1.2);
    return conDati(A, function (d) {
      var U = d.prenile, EL = 'C C C C C H H H H H H H H H O P O O O P O O O'.split(' '), N = U.length, KA = 0.5, el = [], x = [], leg = [], col = [], TY = [], tm = 0;
      function P0(p) { return [p[0] * KA, -p[2] * KA, p[1] * KA]; }
      U.forEach(function (u, i) {
        var b = i * 23; u.forEach(function (p, j) { el.push(EL[j]); x.push(P0(p)); col.push(j < 5 ? CUN[i] : null); });
        [[0, 1, 1, ''], [1, 2, 2, 'preso'], [1, 2, 1, 'ipp'], [2, 3, 1, 'preso'], [2, 3, 2, 'ipp'], [2, 4, 1, ''], [0, 5, 1, ''], [0, 6, 1, ''], [1, 7, 1, ''], [3, 8, 1, ''], [3, 9, 1, ''], [4, 10, 1, ''], [4, 11, 1, ''], [4, 12, 1, ''], [i ? 1 : 3, 13, 1, 'h'], [0, 14, 1, 'esce'], [14, 15, 1, ''], [15, 16, 2, ''], [15, 17, 1, ''], [15, 18, 1, ''], [18, 19, 1, ''], [19, 20, 2, ''], [19, 21, 1, ''], [19, 22, 1, '']].forEach(function (l) { leg.push([b + l[0], b + l[1], l[2]]); TY.push([i, l[3]]); });
        if (i) { leg.push([b - 23, b + 3, 1]); TY.push([i, 'ponte']); }
      });
      var ra = {}; EL.forEach(function (e) { ra[e] = 1; }); var G = mol(A, { el: el, x: x.map(function (p) { return p.slice(); }), leg: leg, colore: col }, { raggio: KA * 1.15, legame: 0.095 * KA * 1.35 }), Q = x.map(function (p) { return p.slice(); });
      return function (dt) {
        tm += dt; var n = lim(s.k, 0, s.n - 1), k = Math.min(s.n, Math.floor(n + 0.15) + 1), fr = n + 0.15 - Math.floor(n + 0.15), ar = k < s.n, a = x[0], z = x[(k - 1) * 23], cx = (a[0] + z[0]) / 2, cy = (a[1] + z[1]) / 2, cz = (a[2] + z[2]) / 2, i, j, via = ar ? lim((fr - 0.25) / 0.6, 0, 1) : 0;
        for (i = 0; i < N; i++) {
          var qui = i < k, vie = i === k && ar, e = vie ? liscio(fr) : 1, su = vie ? (1 - e) * 3 : 0, y = 0.1 * Math.sin(tm * 1.2 + i * 0.6);
          for (j = 0; j < 23; j++) {
            var o = i * 23 + j, p = x[o], v = 1, dz = 0, dx = 0; if (!qui && !vie) v = 0; else if (vie) v = lim(fr * 5, 0, 1); if (j === 13 && i && qui) v = 0;
            if (j > 13 && qui) { if (i < k - 1) v = 0; else if (ar) { v = 1 - liscio((via - 0.45) / 0.55); dz = -2.4 * liscio(via); dx = 0.5 * liscio(via); } }
            Q[o][0] = p[0] - cx + su * 0.95 + dx; Q[o][1] = p[1] - cy + y; Q[o][2] = p[2] - cz + su * 0.75 + dz; mostra(G, o, v);
          }
        }
        TY.forEach(function (l, m) { var i = l[0], c = l[1], on = i < k || i === k && ar; if (c === 'preso') on = on && i < k || i === 0; else if (c === 'ipp') on = i === k && ar && i > 0; else if (c === 'ponte') on = i < k; else if (c === 'esce') on = on && !(i === k - 1 && via > 0.02); G.legameVisibile(m, on ? 1 : 0); });
        G.posiziona(Q); if (!A.S._toccata) A.S.vista.r += (7.4 + k * 1.9 - A.S.vista.r) * Math.min(1, dt * 1.5);
      };
    });
  };

  /* ═══ PENTOSI: tre zuccheri in forma aperta; ogni carbonio porta con sé ossigeno e idrogeni ═══ */
  R3.pentosi = function (A, s) {
    A.S.inquadra(11.5, -PI / 2 + 0.2, 1.25); A.S.vista.bersaglio.set(0, 0, 1.75);
    var CP = ['#5eead4', '#ffd24a', '#c4b5fd'], ta = [0, 1, 2].map(function (i) { var q = A.quadro(2.6, 0.62, 520); q.rotation.x = PI / 2; q.position.set((i - 1) * 3, -0.4, -1.95); q._n = ''; return q; });
    return conDati(A, function (d) {
      var KA = 0.5, Z = d.zuccheri, el = [], col = [], leg = [], TY = [], i, j, k, ori = {}, coppie = {}, tm = 0; K.pentosiMosse(0).forEach(function (c, i) { c.forEach(function (id) { ori[id] = i; }); });
      for (i = 0; i < 15; i++) { ['C', 'O', 'H', 'H', 'H'].forEach(function (e, j) { el.push(e); col.push(j ? null : [0x35d0b8, 0xffc93c, 0xa78bfa][ori[i]]); }); [[0, 1, 1], [0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1]].forEach(function (l, m) { leg.push([5 * i + l[0], 5 * i + l[1], l[2]]); TY.push(['c', i, m]); }); }
      for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) { el.push(j ? 'O' : 'P'); col.push(null); if (j) { leg.push([75 + 4 * i, 75 + 4 * i + j, j === 1 ? 2 : 1]); TY.push(['p']); } }
      /* i legami carbonio–carbonio di tutti e quattro gli stati, più quello fra l'ultimo ossigeno e il fosforo */
      var ST = [0, 1, 2, 3].map(function (k) { var M = K.pentosiMosse(k), nomi = K.pentosi[k][1], P = [], v = [], dop = [], cc = {}, col = []; M.forEach(function (c, i) { var z = Z[nomi[i]], X = (i - 1) * 3; if (z.c.length !== c.length) throw Error('zucchero ' + nomi[i]); function q(p) { return [X + p[0] * KA, p[1] * KA, p[2] * KA]; } c.forEach(function (id, j) { var a = z.c[j]; for (var m = 0; m < 5; m++) { P[5 * id + m] = q(a[m] || a[m === 4 ? 1 : 0]); v[5 * id + m] = a[m] ? 1 : 0; } dop[id] = a[5] === 2; col[id] = i; if (j) { var h = c[j - 1] + ',' + id; cc[h] = 1; coppie[h] = [c[j - 1], id]; } }); z.p.forEach(function (p, m) { P[75 + 4 * i + m] = q(p); v[75 + 4 * i + m] = 1; }); }); return { P: P, v: v, dop: dop, cc: cc, col: col, nomi: nomi, M: M }; });
      Object.keys(coppie).forEach(function (h) { leg.push([5 * coppie[h][0], 5 * coppie[h][1], 1]); TY.push(['cc', h]); }); ST[0].M.forEach(function (c, i) { leg.push([5 * c[c.length - 1] + 1, 75 + 4 * i, 1]); TY.push(['p']); });
      var Q = ST[0].P.map(function (p) { return p.slice(); }), G = mol(A, { el: el, x: Q.map(function (p) { return p.slice(); }), leg: leg, colore: col }, { raggio: KA * 1.15, legame: 0.095 * KA * 1.35 });
      return function (dt) {
        tm += dt; k = Math.min(3, Math.floor(s.f)); var f = s.f - k, e = liscio(f), a = ST[k], b = ST[Math.min(3, k + 1)], c = e < 0.5 ? a : b, o;
        for (o = 0; o < 87; o++) { var id = o / 5 | 0, mo = o < 75 && a.col[id] !== b.col[id], p = a.P[o], q = b.P[o], y = 0.05 * Math.sin(tm * 1.1 + p[0]); Q[o][0] = p[0] + (q[0] - p[0]) * e; Q[o][1] = p[1] + (q[1] - p[1]) * e + y - (mo ? 1.5 * Math.sin(PI * e) : 0); Q[o][2] = p[2] + (q[2] - p[2]) * e + (mo ? 0.5 * Math.sin(PI * e) : 0); mostra(G, o, a.v[o] + (b.v[o] - a.v[o]) * e); }
        TY.forEach(function (l, m) { var on = 1; if (l[0] === 'c') { if (l[2] === 0) on = !c.dop[l[1]]; else if (l[2] === 1) on = c.dop[l[1]]; } else if (l[0] === 'cc') { var h = coppie[l[1]], u = Q[5 * h[0]], w = Q[5 * h[1]]; on = c.cc[l[1]] && Math.hypot(u[0] - w[0], u[1] - w[1], u[2] - w[2]) < 1; } G.legameVisibile(m, on ? 1 : 0); }); G.posiziona(Q);
        ta.forEach(function (q, i) { var n = c.nomi[i] + ' · C' + c.M[i].length; if (n !== q._n) { q._n = n; q.disegna(function (z, W, H) { z.fillStyle = '#eaf2fb'; z.font = '700 ' + Math.round(H * 0.62) + 'px system-ui'; z.textAlign = 'center'; z.textBaseline = 'middle'; z.fillText(n, W / 2, H / 2); }); } });
      };
    });
  };

  /* ═══ COLORANTE: la cianina intera (geometria ideale: legami da 1,39 Å a 120°, gli stessi del modello) e i suoi elettroni π ═══ */
  function cianina(p) {
    var n = p + 2, el = [], x = [], leg = [], i, h = 1.39 * Math.sin(PI / 3), v = 1.39 / 4; function at(e, q) { el.push(e); x.push(q); return el.length - 1; } function lega(a, b, o) { leg.push([a, b, o]); }
    for (i = 0; i < n; i++) { at(i && i < n - 1 ? 'C' : 'N', [(i - (n - 1) / 2) * h, i % 2 ? v : -v, 0]); if (i) lega(i - 1, i, 1.5); }
    for (i = 1; i < n - 1; i++) lega(i, at('H', [x[i][0], x[i][1] + (i % 2 ? 1.09 : -1.09), 0]), 1);
    [0, n - 1].forEach(function (i) { var s = i ? 1 : -1, g0 = i % 2 ? 1 : -1; [[0, g0], [s * Math.sin(PI / 3), -g0 / 2]].forEach(function (d) { var c = at('C', [x[i][0] + 1.46 * d[0], x[i][1] + 1.46 * d[1], 0]), a = PI / 180 * 70.5, u = [-d[1], d[0]]; lega(i, c, 1); for (var k = 0; k < 3; k++) { var w = k * 2 * PI / 3 + PI / 2; lega(c, at('H', [x[c][0] + 1.09 * (d[0] * Math.cos(a) + u[0] * Math.sin(a) * Math.cos(w)), x[c][1] + 1.09 * (d[1] * Math.cos(a) + u[1] * Math.sin(a) * Math.cos(w)), 1.09 * Math.sin(a) * Math.sin(w)]), 1); } }); });
    return { el: el, x: x, leg: leg };
  }
  K.cianinaMol = cianina;
  R3.colorante = function (A, s) {
    var T = A.T, m = V.ut.cuvetta(A, 3.9, 0, 0xffffff, 0.6), KA = 0.4, G = null, pp = -1, nu3 = A.tanti(26, new T.SphereGeometry(1, 32, 24), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.12, depthWrite: false, clearcoat: 1 })), r = A.raggio(0.12, 0xffffff), tm = 0; nu3.renderOrder = 9; nu3.userData.ombra = false; A.S.inquadra(10.4, -1.35, 0.98); A.S.vista.bersaglio.set(0.55, 0, 1);
    return function (dt) {
      tm += dt; if (!g.BSIMolVere) return; var n = s.p + 2, l = K.cianina(s.p), i, L = s.p + 3, h = L / 2; if (pp !== s.p) { pp = s.p; if (G) { A.S.radice.remove(G); G.libera(); } G = mol(A, cianina(s.p)); G.scale.setScalar(KA); G.position.set(-1.3, 0, 1.3); }
      /* ampiezza su ogni atomo: l'ultimo orbitale pieno più il primo vuoto, che battono l'uno contro l'altro */
      for (i = 0; i < 13; i++) { if (i >= n) { nu3.via(2 * i); nu3.via(2 * i + 1); continue; } var u = PI * (i + 1) / L, a = 0.75 * Math.sin(h * u) + 0.55 * Math.sin((h + 1) * u) * Math.cos(tm * 4), q = G.X[i], R = 0.07 + 0.2 * Math.abs(a), z = 0.16 + R * 0.9, x = -1.3 + q[0] * KA, y = q[1] * KA; nu3.dai(2 * i, x, y, 1.3 + z, R, a > 0 ? '#38e0c4' : '#ff7d55'); nu3.dai(2 * i + 1, x, y, 1.3 - z, R, a > 0 ? '#ff7d55' : '#38e0c4'); } nu3.fatto();
      r.material.color.copy(A.colore(g.BSIScoperte.ut.luce(lim(l, 380, 760)))); r.material.opacity = l < 390 || l > 750 ? 0.16 : 0.6; A.stendi(r, [-1.3, -4, 1.3], [-1.3, -0.3, 1.3]); m.color.copy(A.colore(V.ut.tintaDopo(l)));
    };
  };

  /* ═══ β-OSSIDAZIONE: l'acile intero, distanze e angoli ideali; del coenzima A si vede solo lo zolfo ═══ */
  R3.betaox = function (A, s) {
    A.S.inquadra(14, -PI / 2 + 0.15, 1.12); if (!g.BSIMolVere) return function () { };
    var KA = 0.488, w = 1.27 * KA, el = [], x = [], leg = [], i, tm = 0, n0 = 0; for (i = 0; i < 24; i++) { el.push('C', 'H', 'H', 'H', 'O', 'S'); for (var j = 0; j < 6; j++) x.push([i * w, 0, j * 0.1]); [1, 2, 3].forEach(function (j) { leg.push([6 * i, 6 * i + j, 1]); }); leg.push([6 * i, 6 * i + 4, 2], [6 * i, 6 * i + 5, 1]); if (i) leg.push([6 * i - 6, 6 * i, 1]); }
    var G = mol(A, { el: el, x: x.map(function (p) { return p.slice(); }), leg: leg }, { raggio: KA * 1.15, legame: 0.095 * KA * 1.35 }), Q = x;
    return function (dt) {
      tm += dt; var n = s.n, u = n / 2, g0 = Math.floor(s.g), fine = u - 1 - Math.min(u - 1, g0), P = [], on = [], c, m = 0, d;
      for (i = 0; i < 24; i++) {
        var o = 6 * i; if (i >= n) { for (j = 0; j < 6; j++) mostra(G, o + j, 0); P.push(null); on.push(0); continue; }
        var cp = i >> 1, et = Math.max(0, s.g - Math.min(u - cp, u - 1)), x0 = (i - (n - 1) / 2) * w, z = i % 2 ? 0.2 : -0.2, su = i % 2 ? 1 : -1, y = 0.1 * Math.sin(tm * 1.3 + (et > 0 ? cp * 2 : i) * 0.5), co = 0; if (et > 0) { var e = liscio(et); z -= 2.6 * e; y += 0.5 * e; x0 += (seme(cp) - 0.5) * 0.8 * e; }
        /* carbonile: il carbonio 1 di ogni acetile staccato e quello in fondo alla catena che resta */
        if (i % 2 && (et > 0 || cp === fine)) co = 1; var ch3 = i === 0 || !(i % 2) && et > 0; P.push(et); on.push(1);
        Q[o] = [x0, y, z]; Q[o + 1] = [x0, y - 0.89 * KA, z + su * 0.63 * KA]; Q[o + 2] = [x0, y + 0.89 * KA, z + su * 0.63 * KA]; Q[o + 3] = [x0 - 0.9 * KA, y, z - su * 0.6 * KA]; Q[o + 4] = [x0, y, z + 1.21 * KA]; Q[o + 5] = [x0 + 1.46 * KA, y, z - 0.98 * KA];
        mostra(G, o, 1); mostra(G, o + 1, co ? 0 : 1); mostra(G, o + 2, co ? 0 : 1); mostra(G, o + 3, ch3 ? 1 : 0); mostra(G, o + 4, co); mostra(G, o + 5, co);
      }
      for (i = 0; i < 24; i++) { for (d = 0; d < 5; d++) G.legameVisibile(m++, on[i]); if (i) { c = on[i] && (i % 2 === 1 || !(P[i] > 0 || P[i - 1] > 0)); G.legameVisibile(m++, c ? 1 : 0); } } G.posiziona(Q);
    };
  };

  /* ═══ NOE: la stricnina fra i poli di un magnete; si accendono i due protoni alla distanza più vicina a quella chiesta ═══ */
  R3.noe = function (A, s) {
    var T = A.T, gr = A.metti(new T.Group()), ro = A.tanti(22, new T.SphereGeometry(1, 12, 8), A.mat(0xffd24a, { emissive: 0x8a6400 })), tm = 0; [-3.1, 3.1].forEach(function (z) { var m = A.metti(new T.Mesh(new T.CylinderGeometry(1.9, 2.3, 0.7, 96), new T.MeshStandardMaterial({ color: z < 0 ? 0x3465b8 : 0xb83a3a, roughness: 0.35, metalness: 0.7 }))); m.rotation.x = z < 0 ? PI / 2 : -PI / 2; m.position.z = z; });
    for (var a = 0; a < 6; a++) { var l = A.asta(0.012, new T.MeshBasicMaterial({ color: 0x7db8ff, transparent: true, opacity: 0.4 })), k = a * PI / 3; A.stendi(l, [1.6 * Math.cos(k), 1.6 * Math.sin(k), -2.7], [1.6 * Math.cos(k), 1.6 * Math.sin(k), 2.7]); } A.etichetta('B₀', 2.2, 0, 1.9, 0.4, '#9ccaff'); A.S.inquadra(13.6, 0.7, 1.35); A.S.vista.bersaglio.set(0, 0, -0.3);
    var q = A.quadro(3.4, 0.5, 680), qn = ''; A.S.radice.remove(q); q.rotation.set(PI / 2, 0, 0); var perno = A.metti(new T.Group()); perno.add(q); q.position.set(0, -2.4, -3.75);
    return conDati(A, function (d) {
      var M = d.stricnina, H = [], CO = [], i, j, G = g.BSIMolVere.gruppo(T, { el: M.el, x: M.x.map(function (p) { return p.slice(); }), leg: M.leg }, { nube: false }), scelta = '', ab = null, KA = 0.42; G.scale.setScalar(KA); gr.add(G); M.el.forEach(function (e, i) { if (e === 'H') H.push(i); });
      function D(a, b) { return Math.hypot(M.x[a][0] - M.x[b][0], M.x[a][1] - M.x[b][1], M.x[a][2] - M.x[b][2]); } for (i = 0; i < H.length; i++) for (j = 0; j < i; j++) CO.push([H[i], H[j], D(H[i], H[j])]);
      return function (dt) {
        tm += dt; perno.rotation.z = A.S.vista.th + PI / 2; if (s.r !== scelta) { scelta = s.r; if (ab) [0, 1].forEach(function (k) { G.accendiAtomo(ab[k], [0, 0, 0], 0); G.scala(ab[k], 1); }); ab = CO.reduce(function (a, b) { return Math.abs(b[2] - s.r) < Math.abs(a[2] - s.r) ? b : a; }); G.accendiAtomo(ab[0], [1, 0.35, 0.2], 0.9); G.accendiAtomo(ab[1], [1, 0.75, 0.1], 0.9); G.scala(ab[0], 1.4); G.scala(ab[1], 1.4); G.posiziona(); }
        gr.rotation.set(s.R[1], s.R[0] * 0.7, s.R[0]); gr.updateMatrixWorld(true); var v0 = new T.Vector3().fromArray(M.x[ab[0]]).multiplyScalar(KA).applyMatrix4(gr.matrix), v1 = new T.Vector3().fromArray(M.x[ab[1]]).multiplyScalar(KA).applyMatrix4(gr.matrix), e = K.noe(Math.pow(10, s.lt), s.mh), f = Math.min(1, Math.pow(2.5 / s.r, 6) + 0.15) * Math.min(1, Math.abs(e) * 2);
        for (var i = 0; i < 22; i++) { var u = (tm * 0.7 + i / 22) % 1; if (f < 0.03) ro.via(i); else ro.dai(i, v0.x + (v1.x - v0.x) * u, v0.y + (v1.y - v0.y) * u, v0.z + (v1.z - v0.z) * u + 0.05 * Math.sin(u * 18 + tm * 6), 0.015 + 0.03 * f, e > 0 ? '#5eead4' : '#ff8f6b'); } ro.fatto();
        var n = t('stricnina, H···H ', 'strychnine, H···H ') + nu(ab[2], 2) + ' Å'; if (n !== qn) { qn = n; q.disegna(function (z, W, H) { z.fillStyle = '#ffe3a3'; z.font = '700 ' + Math.round(H * 0.62) + 'px system-ui'; z.textAlign = 'center'; z.textBaseline = 'middle'; z.fillText(n, W / 2, H / 2); }); }
      };
    });
  };

  /* ═══ RESE: due impianti con lo stesso numero di reattori ═══ */
  R3.rese = function (A, s) {
    var T = A.T, M = [A.tanti(150, null, A.mat(0xffffff, { emissive: 0x0c1c30 })), A.tanti(150, null, A.mat(0xffffff, { emissive: 0x08261f }))], TI = [0x7db8ff, 0x5eead4], gr = A.metti(new T.Group()), chi = '', X0 = -4.6, X1 = 3.3, tubi = A.vetro(0xbfe0ff), me = A.metallo(0x8a97a6), pi = A.mat(0x16283c, { roughness: 0.75, clearcoat: 0.1 }), liq = [A.liquido(0x7db8ff, 0.6), A.liquido(0x5eead4, 0.6)], lv = [], et = [];
    A.scatola(-0.2, 0, -0.32, 11.6, 7.2, 0.24, pi); A.S.inquadra(12.5, -PI / 2 + 0.32, 0.98); A.S.vista.bersaglio.set(-0.1, 0, 0.5);
    [2.1, -1.4].forEach(function (y, c) { A.cristalleria([[0, 0.02], [0.52, 0.02], [0.56, 0.08], [0.56, 2.5], [0.62, 2.56], [0.53, 2.52], [0.52, 0.1], [0, 0.1]], 60).position.set(4.35, y, -0.2); var o = A.metti(new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 1, 48), liq[c])); o.rotation.x = PI / 2; o.position.set(4.35, y, 0); o.renderOrder = 6; o.userData.ombra = false; lv.push(o); for (var k = 1; k < 5; k++) { var a = A.metti(new T.Mesh(new T.TorusGeometry(0.565, 0.008, 6, 50), luc(A, 0xdfe9f3))); a.position.set(4.35, y, -0.1 + k * 0.6); a.userData.ombra = false; } });
    et.push(A.etichetta(t('in fila', 'in a row'), -4.6, 2.1, 1.75, 0.36, '#9cc8ff'), A.etichetta(t('due rami', 'two branches'), -4.4, -3.15, 0.25, 0.34, '#8ff5e4'));
    function via(c, r, p) { var N = (s.n - 1) / 2 + 1, y = c ? (r ? -2.4 : -0.4) : 2.1; if (c) { var u = (N - 1) / N; if (p > u) y += (-1.4 - y) * liscio((p - u) * N * 1.6); } return [X0 + (X1 - X0) * p, y, 0.62]; }
    function costruisci() { while (gr.children.length) { var o = gr.children.pop(); o.geometry.dispose(); } [[0, 0], [1, 0], [1, 1]].forEach(function (c) { var p = [], j, N = c[0] ? (s.n - 1) / 2 + 1 : s.n; for (j = 0; j <= 60; j++) { var v = via(c[0], c[1], j / 60); p.push(new T.Vector3(v[0], v[1], v[2])); } var tu = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 120, 0.2, 20), tubi); tu.userData.ombra = false; tu.renderOrder = 20; gr.add(tu); for (j = 0; j < N; j++) { if (c[0] && c[1] && j === N - 1) continue; /* l'ultimo reattore è comune ai due rami */ var q = via(c[0], c[1], (j + 0.5) / N); if (c[0] && j === N - 1) q[1] = -1.4; var R = Math.min(0.46, 2.4 / s.n + 0.1), S0 = new T.Mesh(new T.SphereGeometry(R, 40, 28), tubi); S0.position.set(q[0], q[1], q[2]); S0.userData.ombra = false; S0.renderOrder = 21; gr.add(S0); var an = new T.Mesh(new T.TorusGeometry(R * 0.98, 0.035, 12, 48), me); an.position.copy(S0.position); an.rotation.x = PI / 2; gr.add(an); var ga = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, q[2] - R + 0.2, 14), me); ga.rotation.x = PI / 2; ga.position.set(q[0], q[1], (q[2] - R - 0.2) / 2); gr.add(ga); } }); }
    return function () {
      if (chi !== String(s.n)) { chi = String(s.n); costruisci(); } var k = [0, 0];
      s.m.forEach(function (m, i) { var c = m.c; if (k[c] >= 150) return; var v, w = m.o / 6 * 0.09, h = 0.07 * Math.sin(m.o * 9 + i); if (m.x) { v = via(c, m.r, m.p); var f = 1 - m.x; M[c].dai(k[c]++, v[0] + 0.5 * f * m.o / 6, v[1] + w - 0.7 * f, Math.max(-0.12, 0.62 - 2.4 * f * f), 0.09 * Math.min(1, m.x * 3), 0xff8f6b); } else { v = via(c, m.r, m.p); M[c].dai(k[c]++, v[0], v[1] + w, v[2] + h, 0.095, TI[c]); } });
      M.forEach(function (o, c) { for (var i = k[c]; i < 150; i++) o.via(i); o.fatto(); var y = Math.max(0.01, 2.4 * K.resa(s.y / 100, s.n, c)); lv[c].scale.y = y; lv[c].position.z = -0.1 + y / 2; });
    };
  };

  /* ═══ HAMMETT: l'anello che cede o attira elettroni, e la gara dei due palloni ═══ */
  R3.hammett = function (A, s) {
    var T = A.T, i, Rg = [], ex = new T.TorusGeometry(1, 0.32, 10, 6), P = [A.tanti(80, ex, A.mat(0xffffff, { emissive: 0x2a1c00 })), A.tanti(80, ex, A.mat(0xffffff, { emissive: 0x2a1c00 }))], q = new T.Quaternion(), e = new T.Euler(), Cx = [-1.55, 2.05], el = A.tanti(70, new T.SphereGeometry(1, 10, 8), luc(A, 0x9dffe9)), la = A.tanti(24, new T.SphereGeometry(1, 12, 8), luc(A, 0xfff0b4, { transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }));
    el.userData.ombra = la.userData.ombra = false; var c0 = [-5.1, 0, 1.1], at = A.tanti(12, null, A.mat(0xffffff)), leg = A.segmenti(18, A.mat(0x9aa6b4)), pi = A.mat(0x13263a, { roughness: 0.7, clearcoat: 0.15 });
    for (i = 0; i < 6; i++) { var a = PI / 2 + i * PI / 3; Rg.push([c0[0] + 0.85 * Math.cos(a), 0, c0[2] + 0.85 * Math.sin(a)]); } for (i = 0; i < 6; i++) { at.dai(i, Rg[i][0], Rg[i][1], Rg[i][2], 0.21, 0x4b5563); leg.dai(i, Rg[i], Rg[(i + 1) % 6], 0.075, 0xaab4c0); }
    var su = [c0[0], 0, c0[2] + 1.75], gi = [c0[0], 0, c0[2] - 1.75], sf = A.sfera(0.36, A.mat(0xffd24a)), re = A.sfera(0.32, A.mat(0xc4b5fd)); sf.position.set(su[0], su[1], su[2]); re.position.set(gi[0], gi[1], gi[2]); leg.dai(6, Rg[0], su, 0.075, 0xaab4c0); leg.dai(7, Rg[3], gi, 0.075, 0xaab4c0); for (i = 8; i < 18; i++) leg.via(i); [1, 2, 4, 5].forEach(function (k, j) { var u = [c0[0] + 1.45 * Math.cos(PI / 2 + k * PI / 3), 0, c0[2] + 1.45 * Math.sin(PI / 2 + k * PI / 3)]; at.dai(6 + j, u[0], u[1], u[2], 0.13, 0xe8edf2); leg.dai(8 + j, Rg[k], u, 0.05, 0xaab4c0); }); at.via(10); at.via(11); at.fatto(); leg.fatto();
    A.etichetta(t('sostituente', 'substituent'), su[0], 0, su[2] + 0.62, 0.26, '#ffe08a'); A.etichetta(t('centro che reagisce', 'reacting centre'), gi[0], 0, gi[2] - 0.55, 0.26, '#d8ccff');
    Cx.forEach(function (x, c) { pallone(A, x, 0, 1.15, 1.45); A.disco(x, 0, -0.42, 1.3, 0.16, pi); A.etichetta(c ? t('con il sostituente', 'with substituent') : 'H', x, 0, 3.9, 0.3, c ? '#ffe08a' : '#cfe3f7'); });
    /* le due colonne: quante hanno reagito */ var co = [0, 1].map(function (c) { var o = A.metti(new T.Mesh(new T.BoxGeometry(0.42, 0.42, 1), A.mat(c ? 0xffd24a : 0x7db8ff, { emissive: c ? 0x4a3500 : 0x0e2a4a }))); o.position.x = 4.65 + c * 0.75; A.scatola(4.65 + c * 0.75, 0, -0.42, 0.56, 0.56, 0.12, pi); return o; });
    A.S.inquadra(13.5, -PI / 2 + 0.22, 1.28); A.S.vista.bersaglio.set(-0.1, 0, 1.35);
    return function () {
      var n = [0, 0], f = 0, i, tt = s.t || 0; [0, 1].forEach(function (c) { s.m[c].forEach(function (m, i) { var r = 1.28 * Math.pow(m.x, 1 / 3), h = 2 * m.y - 1, an = i * 2.4 + 0.35 * m.a, st = Math.sqrt(1 - h * h); if (m.f) n[c]++; var x = Cx[c] + r * st * Math.cos(an), y = r * st * Math.sin(an), z = 1.15 + r * h; q.setFromEuler(e.set(m.a + i, m.a * 0.7, i)); P[c].dai(i, x, y, z, 0.105, m.f ? 0xffc02e : 0x7db8ff, q); if (m.f && m.f < 2 && f < 24) la.dai(f++, x, y, z, 0.12 + 0.4 * (m.f - 1)); }); P[c].fatto(); var H = Math.max(0.01, 3.6 * n[c] / 80); co[c].scale.z = H; co[c].position.z = -0.36 + H / 2; });
      for (i = f; i < 24; i++) la.via(i); la.fatto();
      /* gli elettroni dell'anello: σ > 0 li sposta verso il sostituente, σ < 0 verso il centro che reagisce */
      for (i = 0; i < 70; i++) { var v = Math.abs(s.si), dir = s.si > 0 ? 1 : -1, u = (seme(i) + tt * (0.05 + 0.45 * v)) % 1, a = i * 2.39996 + tt * 0.9, R = 0.85 * (0.75 + 0.35 * seme(i + 50)), lato = i % 2 ? 0.34 : -0.34, z; if (i < 40) el.dai(i, c0[0] + R * Math.cos(a), lato, c0[2] + R * Math.sin(a) + dir * v * 0.35, 0.045); else { z = c0[2] + dir * (-1.6 + 3.3 * u); el.dai(i, c0[0] + 0.12 * Math.sin(i * 7 + u * 9), 0.12 * Math.cos(i * 5 + u * 9), z, 0.05 * Math.min(1, v * 4) * Math.sin(PI * u) + 1e-4); } } el.fatto();
      sf.material.color.set(s.si > 0 ? 0xff7a66 : 0x5eead4); sf.scale.setScalar(0.85 + 0.5 * Math.abs(s.si));
    };
  };

  /* ═══ UREA: le molecole vere attraversano la membrana del mitocondrio ═══ */
  R3.urea = function (A, s) {
    var T = A.T, BL = 0x3b82ff, OR = 0xffc928, k = 0.32, i, R = 2.7, IN = [molecola(A, 'NCCC[C@H](N)C(=O)O', k), molecola(A, 'N[C@@H](CCCNC(=O)N)C(=O)O', k, { 8: BL }), molecola(A, 'N[C@@H](CCCNC(=N[C@@H](CC(=O)O)C(=O)O)N)C(=O)O', k, { 7: OR, 16: BL }), molecola(A, 'N[C@@H](CCCNC(=N)N)C(=O)O', k, { 7: OR, 8: BL })];
    var ca = molecola(A, 'NC(=O)OP(=O)(O)O', k * 1.1, { 0: BL }), as = molecola(A, 'N[C@@H](CC(=O)O)C(=O)O', k * 1.1, { 0: OR }), fu = molecola(A, 'O=C(O)/C=C/C(=O)O', k * 1.1), ur = molecola(A, 'NC(N)=O', k * 1.5, { 0: OR, 2: BL });
    /* il doppio strato: teste e code, con due varchi dove passano ornitina e citrullina */
    var nx = 32, ny = 5, TE = A.tanti(nx * ny * 2, new T.SphereGeometry(1, 12, 9), A.mat(0xc9a6ff, { roughness: 0.45 })), CO = A.segmenti(nx * ny * 2, A.mat(0xe8c46a, { roughness: 0.6 })), B = []; TE.userData.ombra = CO.userData.ombra = false;
    for (i = 0; i < nx * ny; i++) { var x = (i % nx - (nx - 1) / 2) * 0.36, y = (Math.floor(i / nx) - (ny - 1) / 2) * 0.36 + (i % 2) * 0.1; B.push([x, y, Math.hypot(Math.abs(x) - R, y) < 0.62]); }
    var or = A.mat(0x7ee0c8, { roughness: 0.4, transparent: true, opacity: 0.92 }); [-R, R].forEach(function (x) { for (var j = 0; j < 6; j++) { var a = j * PI / 3, o = A.asta(0.15, or); A.stendi(o, [x + 0.62 * Math.cos(a), 0.62 * Math.sin(a), -0.42], [x + 0.55 * Math.cos(a + 0.35), 0.55 * Math.sin(a + 0.35), 0.42]); } });
    /* solo il primo enzima è nel mitocondrio: ornitina e citrullina attraversano la membrana, gli altri tre passaggi sono nel citoplasma */
    var KF = [[0, -R, -1.1], [0.22, -R, 0], [0.5, 0, 2.05], [0.78, R, 0], [1, R + 0.3, -1.1], [1.5, 3.05, -2.0], [2.5, 0, -2.75], [3.5, -3.05, -2.0], [4, -R, -1.1]];
    function VIA(k) { var i = 0; k = (k % 4 + 4) % 4; while (i < 7 && KF[i + 1][0] < k) i++; var a = KF[(i + 7) % 8], b = KF[i], c = KF[i + 1], d = KF[(i + 2) % 9 || 1], f = (k - b[0]) / (c[0] - b[0]); function cr(n) { return 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f); } return [cr(1), 0, cr(2)]; }
    /* i quattro enzimi, uno per passaggio */ var en = [0, 1, 2, 3].map(function (j) { var a = VIA(j + 0.5), G = new T.SphereGeometry(1.0, 60, 44), p = G.attributes.position.array, u; for (u = 0; u < p.length; u += 3) { var f = 1 + 0.09 * Math.sin(p[u] * 5 + j * 3) * Math.sin(p[u + 1] * 6 + j) + 0.07 * Math.sin(p[u + 2] * 7 + j * 2); p[u] *= f; p[u + 1] *= f; p[u + 2] *= f; } G.computeVertexNormals(); var o = A.metti(new T.Mesh(G, A.mat([0x7fa4ff, 0xffb84d, 0x6fd694, 0xff7d78][j], { transparent: true, opacity: 0.34, depthWrite: false, roughness: 0.4, emissive: [0x1c3270, 0x4a2c08, 0x144a26, 0x4a1416][j] }))); o.position.set(a[0], a[1], a[2]); A.etichetta([t('transcarbamilasi', 'transcarbamylase'), t('sintetasi', 'synthetase'), t('liasi', 'lyase'), t('arginasi', 'arginase')][j], a[0] + [0, 1.1, 0, -1.1][j], a[1], a[2] + [1.35, -1.15, -1.3, -1.15][j], 0.24, '#b9c7d6'); o.renderOrder = 8; o.userData.ombra = false; return o; });
    A.etichetta(t('mitocondrio', 'mitochondrion'), -4.6, 0, 1.0, 0.32, '#d9c6ff'); A.etichetta(t('citoplasma', 'cytoplasm'), 4.9, 0, -0.95, 0.32, '#ffe0a3'); var con = A.etichetta('0', 0, 0, -1.35, 0.6, '#ff9f8a'), cn = 0; A.S.inquadra(12.2, -PI / 2 + 0.2, 1.36); A.S.vista.bersaglio.set(0, 0, -0.45); var tm = 0;
    var giro = VIA;
    return function (dt) {
      tm += dt; var j, u = s.g % 4, st = Math.floor(u), f = u - st, c = Math.floor(s.g / 4); for (j = 0; j < B.length; j++) { var b = B[j], h = 0.05 * Math.sin(tm * 1.6 + b[0] * 1.7 + b[1]); if (b[2]) { TE.via(2 * j); TE.via(2 * j + 1); CO.via(2 * j); CO.via(2 * j + 1); continue; } TE.dai(2 * j, b[0], b[1], 0.36 + h, 0.15, 0xc9a6ff); TE.dai(2 * j + 1, b[0], b[1], -0.36 + h, 0.15, 0xffc58a); CO.dai(2 * j, [b[0], b[1], 0.3 + h], [b[0] + 0.05 * Math.sin(tm * 3 + j), b[1], 0.03 + h], 0.035, 0xe8d9a8); CO.dai(2 * j + 1, [b[0], b[1], -0.3 + h], [b[0] + 0.05 * Math.sin(tm * 3 + j + 2), b[1], -0.03 + h], 0.035, 0xe8d9a8); } TE.fatto(); CO.fatto();
      /* il carrello: a metà di ogni passaggio, dentro l'enzima, una molecola diventa l'altra */
      var p = giro(u), rot = [0.5 * Math.sin(tm * 0.6), 0.4 * Math.sin(tm * 0.45), 0.25 * Math.sin(tm * 0.7)]; IN.forEach(function (m, i) { var q = i === st ? 1 - liscio((f - 0.42) / 0.16) : i === (st + 1) % 4 ? liscio((f - 0.42) / 0.16) : 0; posa(m, p, q, rot); });
      en.forEach(function (o, i) { var q = i === st ? Math.exp(-Math.pow((f - 0.5) / 0.2, 2)) : 0; o.scale.setScalar(1 + 0.07 * q + 0.015 * Math.sin(tm * 1.3 + i)); o.material.opacity = 0.3 + 0.3 * q; o.rotation.z = 0.1 * Math.sin(tm * 0.4 + i); });
      function va(m, da, a, x) { var q = liscio(x); posa(m, mix(da, a, q), x > 0 && x < 1 ? Math.min(1, 8 * x, 8 * (1 - x)) : 0, [tm * 0.7, tm * 0.5, 0]); }
      va(ca, [0, 0, 4.1], giro(0.5), st === 0 ? f * 2 : 0); va(as, [5.3, 0, -3.1], giro(1.5), st === 1 ? f * 2 : 0); va(fu, giro(2.5), [1.9, 0, -4.3], st === 2 ? f * 2 - 1 : 0); va(ur, giro(3.5), [-5.4, 0, -3.2], st === 3 ? f * 2 - 1 : 0);
      if (c !== cn) { cn = c; var x = A.etichetta(String(c), 0, 0, -1.35, 0.6, '#ff9f8a'); A.S.radice.remove(con); con.material.map.dispose(); con.material.dispose(); con = x; }
    };
  };

  /* ═══ DUEVERSI: una scala a chiocciola con due rampe ═══ */
  R3.dueversi = function (A, s) {
    var T = A.T, H = 5.4, N = 10, i, R = [2.0, 2.0], CO = [0x5eead4, 0xffb35c], gra = A.mattoni(2, A.mat(0xffffff)), ge = new T.BoxGeometry(1.15, 1.32, 0.12), G = [A.tanti(N, ge, A.mat(0xffffff, { roughness: 0.4 })), A.tanti(N, ge, A.mat(0xffffff, { roughness: 0.4 }))], q = new T.Quaternion(), z1 = new T.Vector3(0, 0, 1), Q = A.tanti(12 * 40, new T.SphereGeometry(1, 14, 10), A.mat(0xffffff, { roughness: 0.25 })), B = A.segmenti(6 * 40, A.mat(0xaab4c0)), at = A.tanti(40, new T.OctahedronGeometry(1), luc(A)), TM = 0; gra.via(0); gra.via(1); gra.fatto(); at.userData.ombra = false;
    var pe = A.asta(0.16, A.metallo(0x8a97a6)); A.stendi(pe, [0, 0, -0.2], [0, 0, H + 0.3]); A.disco(0, 0, -0.32, 3.7, 0.2, A.mat(0x3a1f1c, { roughness: 0.6 })); A.disco(0, 0, H + 0.22, 1.0, 0.16, A.mat(0x6b5716, { roughness: 0.5 }));
    /* p = 0 in cima (glucosio), 1 in fondo (piruvato) */ function dove(c, p, h) { var a = -PI / 2 + (c ? PI : 0) + p * 2 * PI * 1.15; /* due rampe opposte, come nella scala di Chambord: chi sale non incontra chi scende */ return [R[c] * Math.cos(a), R[c] * Math.sin(a), H * (1 - p) + (h || 0), a]; }
    for (var c = 0; c < 2; c++) for (i = 0; i < N; i++) { var d = dove(c, (i + 0.5) / N), ag = i === 0 || i === 2 || i === 9; /* reazioni 1, 3 e 10: quelle aggirate */ q.setFromAxisAngle(z1, d[3]); G[c].dai(i, d[0], d[1], d[2] - 0.05, 1, ag ? CO[c] : 0x5d7894, q); } G[0].fatto(); G[1].fatto(); q.identity();
    var gl = molecola(A, 'OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O', 0.3), p1 = molecola(A, 'CC(=O)C(=O)O', 0.3), p2 = molecola(A, 'CC(=O)C(=O)O', 0.3); A.etichetta(t('glucosio', 'glucose'), 0, 0, H + 2.1, 0.36, '#ffe08a'); A.etichetta(t('2 piruvati', '2 pyruvates'), 0, -4.1, -0.05, 0.36, '#ffb09a');
    var ba = A.metti(new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1, 40), A.mat(0x7ee787, { emissive: 0x123a18 }))), an = A.metti(new T.Mesh(new T.TorusGeometry(0.42, 0.04, 12, 50), A.metallo(0xdfe9f3))); ba.rotation.x = PI / 2; ba.position.set(4.6, 0, 3); an.position.set(4.6, 0, 3); A.asta(0.03, A.metallo()); A.stendi(A.asta(0.03, A.metallo()), [4.6, 0, -0.2], [4.6, 0, 5.2]); A.etichetta('ATP', 4.6, 0, 5.6, 0.34, '#cfe3f7');
    A.S.inquadra(15.6, -PI / 2 + 0.28, 1.14); A.S.vista.bersaglio.set(0.6, 0, 3.05);
    return function (dt) {
      TM += dt; var n = 0, j, k = 0; s.m.forEach(function (m) { if (n >= 40) return; var p = m.c ? 1 - m.p : m.p, d = dove(m.c, p, 0.42 + 0.06 * Math.sin(TM * 5 + n)), sp = p > 0.4 ? 0.26 * liscio((p - 0.4) / 0.08) : 0, rr = 0.24 - 0.06 * Math.min(1, sp * 4), pr = null, pt = []; for (j = 0; j < 6; j++) { var a = j * PI / 3 + TM, tx = -Math.sin(d[3]), ty = Math.cos(d[3]), of = (j < 3 ? -sp : sp) + rr * Math.cos(a); pt.push([d[0] + tx * of, d[1] + ty * of, d[2] + rr * Math.sin(a)]); Q.dai(12 * n + j, pt[j][0], pt[j][1], pt[j][2], 0.105, CO[m.c]); } for (j = 0; j < 6; j++) { if (sp > 0.02 && (j === 2 || j === 5)) B.via(6 * n + j); else B.dai(6 * n + j, pt[j], pt[(j + 1) % 6], 0.035, 0xaab4c0); } for (j = 6; j < 12; j++) Q.via(12 * n + j);
        /* i lampi: dove l'ATP si spende (rosso) o si guadagna (verde) */ var e = !m.c ? (p > 0.02 && p < 0.1 || p > 0.22 && p < 0.3 ? [1, 0xff6b5b] : p > 0.6 && p < 0.7 || p > 0.9 && p < 0.98 ? [2, 0x7ee787] : null) : (p > 0.9 && p < 0.99 ? [4, 0xff6b5b] : p > 0.6 && p < 0.7 ? [2, 0xff6b5b] : null); if (e) for (j = 0; j < e[0] && k < 40; j++) at.dai(k++, d[0] * 1.02 + 0.3 * Math.cos(j * 2 + TM * 4), d[1] + 0.3 * Math.sin(j * 2 + TM * 4), d[2] + 0.45 + 0.1 * j, 0.1, e[1]); pr = null; void pr; n++; });
      for (j = n; j < 40; j++) { for (var x = 0; x < 12; x++) Q.via(12 * j + x); for (x = 0; x < 6; x++) B.via(6 * j + x); } for (j = k; j < 40; j++) at.via(j); Q.fatto(); B.fatto(); at.fatto();
      posa(gl, [0, 0, H + 1.05], 1, [0.4 * Math.sin(TM * 0.5) + 1.2, TM * 0.5, 0]); posa(p1, [-0.75, -3.0, 0.45], 1, [1.2, TM * 0.5, 0]); posa(p2, [0.75, -3.0, 0.45], 1, [1.2, -TM * 0.5, 0]);
      var b = 2 * (1 - s.i / 100) - 6 * s.i / 100, h = Math.max(0.02, Math.abs(b) * 0.42); ba.scale.y = h; ba.position.z = 3 + (b > 0 ? h / 2 : -h / 2); ba.material.color.set(b > 0 ? 0x7ee787 : 0xff6b5b); ba.material.emissive.set(b > 0 ? 0x123a18 : 0x4a120c);
    };
  };

  /* ═══ INTERAZIONE: il fegato con dodici tasche, e l'inibitore che le occupa ═══ */
  R3.interazione = function (A, s) {
    var T = A.T, i, EN = [], ma = A.mat(0x5eead4, { roughness: 0.4, side: T.DoubleSide }), FA = A.tanti(120, new T.SphereGeometry(1, 18, 12).scale(1.45, 0.8, 0.8), A.mat(0xffffff, { roughness: 0.3 })), IB = A.tanti(12, new T.DodecahedronGeometry(1), A.mat(0xff4d63, { roughness: 0.3, emissive: 0x3a060e })), q = new T.Quaternion(), e = new T.Euler(), NC = 120, cu = A.linea(NC, 0.045, luc(A)), om = A.linea(NC, 0.02, luc(A, 0x6d7f93)), TM = 0, U = [];
    cu.userData.ombra = om.userData.ombra = false; var fe = A.metti(new T.Mesh(new T.SphereGeometry(1, 72, 48), A.mat(0x8e3b34, { transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.35, side: T.DoubleSide }))); fe.scale.set(4.1, 2.0, 1.9); fe.position.set(0, 0.2, 1.7); fe.rotation.y = -0.1; fe.renderOrder = 9; fe.userData.ombra = false;
    for (i = 0; i < 12; i++) { var G = new T.Group(), a = new T.Mesh(new T.SphereGeometry(0.42, 40, 28, 0.55, 2 * PI - 1.1), ma), x = -2.5 + (i % 6) * 1.0, z = i < 6 ? 2.35 : 1.05, he = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.06, 6), A.mat(0xc2331f, { emissive: 0x3a0803 })); a.rotation.x = PI / 2; G.add(a); G.add(he); G.position.set(x, 0, z); G.rotation.y = 0; a.rotation.y = PI / 2 + 0.0; A.metti(G); EN.push(G); U.push([x, z]); }
    A.etichetta(t('fegato', 'liver'), 0, 0.2, 3.95, 0.34, '#f0b3a8'); A.etichetta(t('farmaco', 'drug'), -5.3, 0, 2.6, 0.3, '#ffe08a'); A.etichetta(t('smaltito', 'cleared'), 5.4, 0, 2.6, 0.3, '#b9c7d6');
    /* il pannello della concentrazione, davanti */ var pa = A.scatola(0, -1.9, -1.35, 10.6, 0.08, 2.5, A.mat(0x10233a, { transparent: true, opacity: 0.75, roughness: 0.5 })); pa.userData.ombra = false; var zo = A.scatola(2.45, -1.95, -1.35, 4.9, 0.04, 2.4, luc(A, 0xff5b6e, { transparent: true, opacity: 0.13, depthWrite: false })); zo.userData.ombra = false; A.etichetta(t('giorni 0–5', 'days 0–5'), -2.5, -2.05, -2.85, 0.24, '#9fb3c8'); A.etichetta(t('+ inibitore', '+ inhibitor'), 2.5, -2.05, -2.85, 0.24, '#ff9aa6'); var pt = A.sfera(0.12, luc(A, 0xffd24a)); pt.userData.ombra = false;
    A.S.inquadra(13.4, -PI / 2 + 0.2, 1.28); A.S.vista.bersaglio.set(0, 0, 0.55);
    return function (dt) {
      TM += dt; var oc = s.i / (1 + s.i), on = s.d >= 5, i, n = 0; for (i = 0; i < 12; i++) { var b = on && i / 12 < oc; EN[i].rotation.z = 0.12 * Math.sin(TM * 1.1 + i); if (b) { q.setFromEuler(e.set(TM + i, i, 0)); IB.dai(i, U[i][0] + 0.1, -0.42, U[i][1], 0.24 + 0.012 * Math.sin(TM * 5 + i), 0xff4d63, q); } else IB.via(i); } IB.fatto();
      (s.m || []).forEach(function (m, i) { if (n >= 120) return; var x = -5.2 + 10.4 * m.x, alto = m.k ? (m.y > 0.5 ? 2.35 : 1.05) : -0.02, fuori = 1 - Math.exp(-Math.pow((m.x - 0.5) / 0.32, 4)), z = alto + (1.7 - alto) * fuori * 0.6 + 0.08 * Math.sin(m.x * 14 + m.y * 9), y = (m.k ? -0.62 : -0.35) + 0.35 * (m.b - 0.5), fatto = m.x > 0.5 && (!m.k || !on || m.b > oc); q.setFromEuler(e.set(TM * 1.3 + i, m.y * 6, TM + m.b * 6)); FA.dai(n++, x, y, z, fatto ? 0.075 : 0.13, fatto ? 0x8fa3b8 : 0xffd24a, q); }); for (i = n; i < 120; i++) FA.via(i); FA.fatto();
      var c = s.pt || [], mx = 0.1; c.forEach(function (p) { mx = Math.max(mx, p[1]); }); if (!c.length) return; function P(p) { return [-5 + p[0], -2.0, -2.45 + 2.1 * p[1] / (mx * 1.05)]; } var L = [], O = [], pas = c.length / NC; for (i = 0; i <= NC; i++) { var u = c[Math.min(c.length - 1, Math.round(i * pas))]; O.push(P(u)); if (u[0] <= s.d) L.push(P(u)); } om.traccia(O, 0x6d7f93); if (L.length < 2) L = [O[0], O[1]]; cu.traccia(L, 0xffd24a); var h = L[L.length - 1]; pt.position.set(h[0], h[1], h[2]);
    };
  };

  /* ═══ MEDIA: il segnale esce dal rumore; ogni riga del rilievo è una media più lunga ═══ */
  R3.media = function (A, s) {
    var T = A.T, NX = 299, NY = 34, L = 9.4, D = 5.2, su = A.superficie(NX, NY, L, D, { roughness: 0.5 }), ST = [], ul = 0, li = A.linea(NX, 0.028, luc(A, 0xffd24a)), sc = A.linea(NX, 0.012, luc(A, 0x7db8ff)), C = new T.Color(), a0 = new T.Color(0x14304e), a1 = new T.Color(0x2fb8a6), a2 = new T.Color(0xffd98a), n0 = -1, i; li.userData.ombra = sc.userData.ombra = false; for (i = 0; i <= NY; i++) ST.push(null);
    /* lo strumento: criostato tagliato, bobina, provetta */ var x0 = -6.6, tu = A.tornio([[0.62, 0], [1.25, 0], [1.25, 3], [0.62, 3], [0.62, 0]], A.mat(0xb8c4d2, { roughness: 0.35, side: T.DoubleSide }), 72, PI * 0.75, PI * 1.5); A.metti(tu); tu.position.set(x0, 0, -0.3); for (i = 0; i < 16; i++) { var o = A.metti(new T.Mesh(new T.TorusGeometry(0.93, 0.055, 10, 60, PI * 1.5), A.metallo(0xc8713a))); o.position.set(x0, 0, 0.1 + i * 0.15); o.rotation.z = PI * 0.25; } var pr = A.cristalleria([[0, 0], [0.12, 0.04], [0.16, 0.18], [0.16, 3.2], [0.135, 3.2], [0.135, 0.2], [0, 0.1]], 40); pr.position.set(x0, 0, 0.6); A.riempi(function () { return 0.13; }, 0.1, 1.1, A.liquido(0x7dffd6, 0.7)).position.set(x0, 0, 0.6); var al = A.alone(0.7, 0x7db8ff, 0.5); al.position.set(x0, 0, 1.2);
    A.etichetta(t('1 scansione', '1 scan'), 0.6 - L / 2 + 0.9, D / 2 + 0.35, 3.3, 0.3, '#9cc8ff'); A.etichetta(t('la media, adesso', 'the average, now'), 0.6, -D / 2 - 0.75, -0.1, 0.3, '#ffe08a'); su.position.x = 0.6; A.S.inquadra(13.6, -PI / 2 + 0.34, 1.02); A.S.vista.bersaglio.set(-0.5, 0, 0.5); var TM = 0;
    function riga() { var r = new Float32Array(300), i; for (i = 0; i < 300; i++) r[i] = s.n ? s.a[i] / s.n : 0; return r; }
    return function (dt) {
      TM += dt; al.luce(0.25 + 0.5 * Math.pow(Math.max(0, Math.sin(TM * 2 * PI * Math.min(4, s.v))), 6), 0.7); if (s.n === n0) return; if (s.n < n0) { for (var i = 0; i <= NY; i++) ST[i] = null; ul = 0; } n0 = s.n; var ora = riga(), j;
      /* una riga nuova ogni volta che le scansioni crescono di un quarto: dietro la prima, davanti l'ultima */
      if (s.n >= Math.max(ul + 1, ul * 1.25)) { ul = s.n; ST.shift(); ST.push(ora); var pr = null; for (j = NY; j >= 0; j--) { if (ST[j]) pr = ST[j]; } var P = pr || ora, ty = D / NY;
        su.quote(function (x, y) { var j = NY - Math.round((y + D / 2) / ty), i = Math.round((x + L / 2) / L * NX), r = ST[j] || P, d = ST[j] ? 1 : 0; return d * lim(r[i], -1.2, 3.4) * 0.85; }, function (h) { var u = h / 0.85; C.copy(a0).lerp(a1, lim(u * 1.4 + 0.12, 0, 1)); return C.lerp(a2, lim(u - 0.55, 0, 1)); }); }
      var p = [], z = []; for (i = 0; i < 300; i++) { var x = 0.6 + (i / NX - 0.5) * L; p.push([x, -D / 2 - 0.12, 0.03 + 0.85 * lim(ora[i], -1.2, 3.4)]); z.push([x, D / 2 + 0.35, 0.85 * lim(s.u[i], -1.6, 3.6)]); } li.traccia(p, 0xffd24a); sc.traccia(z, 0x7db8ff);
    };
  };

  /* ═══ GRUPPI: il paesaggio delle distanze. Ogni punto sta alla quota della sua distanza² dal centro ═══ */
  R3.gruppi = function (A, s) {
    var T = A.T, n = 72, L = 8, HZ = 8, TC = ['#5eead4', '#ffd24a', '#ff8f6b', '#c4b5fd', '#7db8ff', '#7ee787'], TI = TC.map(function (c) { return new T.Color(c); }), su = A.superficie(n, n, L, L, { roughness: 0.6, transparent: true, opacity: 0.94 }), P = A.tanti(200, null, A.mat(0xffffff, { roughness: 0.22 })), F0 = A.segmenti(200, luc(A, 0xffffff, { transparent: true, opacity: 0.35 })), CE = A.tanti(6, new T.IcosahedronGeometry(1), A.mat(0xffffff, { roughness: 0.15, emissive: 0x222222 })), al = TI.map(function (c) { return A.alone(0.9, c, 0); }), C = new T.Color(), ve = '', q = new T.Quaternion(), e = new T.Euler(), TM = 0; F0.userData.ombra = false; A.S.inquadra(12.5, -PI / 2 + 0.4, 0.92); A.S.vista.bersaglio.set(0, 0, 0.6);
    function X(v) { return (v - 0.5) * L; }
    return function (dt) {
      TM += dt; if (!s.p || !s.v) return; var c = s.v, i, fi = c.map(function (z) { return z[0].toFixed(4) + z[1].toFixed(4); }).join(); function vic(x, y) { var b = 9, k = 0; for (var j = 0; j < c.length; j++) { var d = (x - c[j][0]) * (x - c[j][0]) + (y - c[j][1]) * (y - c[j][1]); if (d < b) { b = d; k = j; } } return [b, k]; }
      if (fi !== ve) { ve = fi; su.quote(function (x, y) { return Math.min(3.6, HZ * vic(x / L + 0.5, y / L + 0.5)[0]); }, function (h, x, y) { return C.copy(TI[vic(x / L + 0.5, y / L + 0.5)[1]]).multiplyScalar(0.22 + 0.26 * Math.min(1, h / 1.6)); }); }
      for (i = 0; i < 200; i++) { var a = s.p[i]; if (!a) { P.via(i); F0.via(i); continue; } var v = c[a[2]] || c[0], d2 = Math.pow(a[0] - v[0], 2) + Math.pow(a[1] - v[1], 2), z = Math.min(3.6, HZ * d2) + 0.1; P.dai(i, X(a[0]), X(a[1]), z, 0.095, TI[a[2]]); F0.dai(i, [X(a[0]), X(a[1]), z], [X(v[0]), X(v[1]), 0.12], 0.008, TI[a[2]]); } P.fatto(); F0.fatto();
      for (i = 0; i < 6; i++) { if (c[i]) { q.setFromEuler(e.set(TM, TM * 0.7, 0)); CE.dai(i, X(c[i][0]), X(c[i][1]), 0.42 + 0.06 * Math.sin(TM * 3 + i), 0.25, TI[i], q); al[i].position.set(X(c[i][0]), X(c[i][1]), 0.45); al[i].luce(0.55, 0.85); } else { CE.via(i); al[i].luce(0); } } CE.fatto();
    };
  };

  /* ═══ MEMORIA: una rete di neuroni che si spegne e che ogni ripasso riaccende ═══ */
  R3.memoria = function (A, s) {
    var T = A.T, N = 34, i, j, P = [], E = [], CR = A.tanti(N, new T.SphereGeometry(1, 24, 18), A.mat(0xffffff, { roughness: 0.4, emissive: 0x241a06 })), DE = A.segmenti(N * 6 * 3, A.mat(0xffffff, { roughness: 0.55 })), n = 0, IM = A.tanti(160, new T.SphereGeometry(1, 10, 8), luc(A, 0xfff0b0)), TM = 0, NC = 150, cu = A.linea(NC, 0.05, luc(A, 0x5eead4)), ob = A.linea(NC, 0.022, luc(A, 0x8294a8)), pt = A.sfera(0.13, luc(A, 0xffd24a)), RI = A.tanti(6, new T.CylinderGeometry(0.5, 0.5, 6, 20), A.mat(0xffd24a, { emissive: 0x4a3500 })), al = A.alone(4.2, 0xffc94a, 0), M0 = V.SCENE.memoria, qx = new T.Quaternion().setFromEuler(new T.Euler(PI / 2, 0, 0)), acc = new T.Color(0xffbe33), spe = new T.Color(0x46566c), C = new T.Color(); IM.userData.ombra = cu.userData.ombra = ob.userData.ombra = pt.userData.ombra = false; al.position.set(0, 0.6, 1.7);
    for (i = 0; i < N; i++) { var h = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.pow(0.08 + 0.92 * seme(i + 4), 0.45), k = Math.sqrt(1 - h * h) * r; P.push([3.5 * k * Math.cos(a), 0.6 + 1.9 * k * Math.sin(a), 1.75 + 1.55 * h * r]); }
    /* sinapsi: ognuno con i vicini, su un arco che pende */ for (i = 0; i < N; i++) for (j = 0; j < i; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]) < 1.75 && E.length < 90) E.push([i, j, (seme(i * 41 + j) - 0.5) * 0.7, seme(i * 13 + j * 29)]);
    var AX = A.tanti(1, new T.SphereGeometry(1, 4, 3), luc(A)); AX.via(0); AX.fatto(); var SG = 7, AS = A.segmenti(E.length * SG, A.mat(0xffffff, { roughness: 0.5, emissive: 0x0a0a0a }));
    function arco(e, u) { var p = mix(P[e[0]], P[e[1]], u), w = 4 * u * (1 - u) * e[2]; return [p[0] + w * 0.5, p[1] + w * 0.4, p[2] + w]; }
    for (i = 0; i < N; i++) for (j = 0; j < 6; j++) { var th = 2 * PI * seme(i * 7 + j), z = 2 * seme(i * 11 + j + 3) - 1, w = Math.sqrt(1 - z * z), d = [w * Math.cos(th), w * Math.sin(th), z], p0 = P[i]; for (var x = 0; x < 3; x++) { var f = 0.12 + x * 0.13, b = [p0[0] + d[0] * f, p0[1] + d[1] * f, p0[2] + d[2] * f]; d = [d[0] + 0.7 * (seme(n + 1) - 0.5), d[1] + 0.7 * (seme(n + 2) - 0.5), d[2] + 0.7 * (seme(n + 5) - 0.5)]; DE.dai(n++, b, [p0[0] + d[0] * (f + 0.14), p0[1] + d[1] * (f + 0.14), p0[2] + d[2] * (f + 0.14)], 0.035 - 0.009 * x, 0x5a6c84); } } DE.fatto();
    var pa = A.scatola(0, -1.75, -1.75, 9.8, 0.08, 2.5, A.mat(0x10233a, { transparent: true, opacity: 0.75, roughness: 0.5 })); pa.userData.ombra = false; A.etichetta(t('giorno 0', 'day 0'), -4.4, -1.95, -3.25, 0.24, '#9fb3c8'); A.etichetta(t('giorno 30', 'day 30'), 4.3, -1.95, -3.25, 0.24, '#9fb3c8'); A.S.inquadra(13, -PI / 2 + 0.22, 1.3); A.S.vista.bersaglio.set(0, 0, 0.1);
    function Q(g0, m) { return [-4.7 + 9.4 * g0 / 30, -1.86, -2.85 + 2.2 * m]; }
    return function (dt) {
      TM += dt; var r = M0.ripassi(s), g0 = Math.min(30, s.g), m = K.memoria(g0, r, 0.9, s.k), i, j, on, fr = 0, k = 0; r.forEach(function (x) { if (g0 >= x) fr = Math.max(fr, Math.exp(-(g0 - x) * 1.6)); });
      for (i = 0; i < N; i++) { on = lim((m - ((i * 37) % N) / N) * N * 0.5 + 0.5, 0, 1); CR.dai(i, P[i][0], P[i][1], P[i][2], 0.19 + 0.025 * on * Math.sin(TM * 4 + i) + 0.05 * fr, C.copy(spe).lerp(acc, on)); } CR.fatto();
      E.forEach(function (e, i) { on = e[3] < m ? 1 : 0; var c = C.copy(spe).lerp(acc, on ? 0.75 : 0).getHex(); for (j = 0; j < SG; j++) AS.dai(i * SG + j, arco(e, j / SG), arco(e, (j + 1) / SG), on ? 0.04 : 0.016, c); if (on) for (j = 0; j < 2 && k < 160; j++) { var p = arco(e, (e[3] * 7 + TM * (0.35 + 0.3 * e[3]) + j * 0.5) % 1); IM.dai(k++, p[0], p[1], p[2], 0.062); } }); AS.fatto(); for (i = k; i < 160; i++) IM.via(i); IM.fatto(); al.luce(0.1 * m + 0.4 * fr, 4.2);
      var L = [], O = []; for (i = 0; i <= NC; i++) { var x = 30 * i / NC; O.push(Q(x, K.memoria(x, [], 0.9, 1))); if (x <= g0) L.push(Q(x, K.memoria(x, r, 0.9, s.k))); } L.push(Q(g0, m)); if (L.length < 2) L.push(Q(g0 + 0.01, m)); ob.traccia(O, 0x8294a8); cu.traccia(L.slice(-NC - 1), 0x5eead4); var h = Q(g0, m); pt.position.set(h[0], h[1], h[2]); for (i = 0; i < 6; i++) { if (r[i] != null && r[i] <= 30) { var b = Q(r[i], 0); RI.dai(i, b[0], b[1], b[2] + 0.05, 0.075, g0 >= r[i] ? 0xffd24a : 0x6b6242, qx); } else RI.via(i); } RI.fatto();
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
