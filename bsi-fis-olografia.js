/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fis-olografia.js — 🕳️ Wormhole quantistico
   BioSpecInfo · © Samuele Pio Provenzano

   Rende vivo l'articolo di D. Jafferis, A. Zlokapa, J. D. Lykken, D. K. Kolchmeyer, S. I. Davis, N. Lauk,
   H. Neven e M. Spiropulu, «Traversable wormhole dynamics on a quantum processor», Nature 612 (2022) 51,
   DOI 10.1038/s41586-022-05424-3. Testi e disegni sono originali; dell'articolo si usano l'Hamiltoniana
   (eq. 3), i parametri e alcuni punti letti dalle figure, sempre dichiarati come tali.

   Non e' un'animazione del risultato: il protocollo si CALCOLA qui, sullo stato quantistico completo.
   · 8 fermioni di Majorana per lato (7 usati) + i qubit P e Q = 10 qubit, 1024 ampiezze complesse;
   · ψ = γ/√2, {ψᵢ,ψⱼ} = δᵢⱼ; |TFD⟩ = e^(−βH_L/2)|I⟩, con (γ_L + iγ_R)|I⟩ = 0;
   · passi: e^(+iHt₀) · scambio Q↔(ψ¹,ψ²)_L · e^(−iHt₀) · e^(iμV) · e^(−iHt₁) · lettura di (ψ¹,ψ²)_R;
   · V = (1/qN)·Σ iψ_Lψ_R con N = 10, il modello di partenza: con questa scelta e il logaritmo in base 2 le
     curve della figura 2a si riproducono con un errore medio di 0,001 (banco test_olografia).
   Il dibattito: B. Kobrin, T. Schuster, N. Y. Yao, arXiv:2302.07897; replica degli autori, arXiv:2303.15423.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, tt = F.tt, el = F.el;
  var RE = [1, 0, -1, 0], IM = [0, 1, 0, -1], LOG2 = 1 / Math.LN2;

  /* ═══ 1. IL MOTORE ═══ stringhe di Pauli X^x Z^z con fase i^p; Majorana con la trasformazione di Jordan-Wigner */
  function pari(v) { var c = 0; while (v) { v &= v - 1; c++; } return c & 1; }
  function mul(a, b) { return { x: a.x ^ b.x, z: a.z ^ b.z, p: (a.p + b.p + (pari(a.z & b.x) ? 2 : 0)) & 3 }; }
  function maj(k) { var q = k >> 1, z = (1 << q) - 1; return k & 1 ? { x: 1 << q, z: z | (1 << q), p: 1 } : { x: 1 << q, z: z, p: 0 }; }
  function sistema(N) { var n = N / 2; return { N: N, n: n, D: 1 << (2 * n + 2), L: function (j) { return maj(j); }, R: function (j) { return maj(2 * n + j); }, P: function (j) { return maj(4 * n + j); }, Q: function (j) { return maj(4 * n + 2 + j); } }; }
  function vuoto(D) { return { r: new Float64Array(D), i: new Float64Array(D) }; }
  /* (a + b·S)|v⟩ con a, b complessi */
  function ruota(S, s, ar, ai, br, bi, v) {
    var D = S.D, o = vuoto(D), c = RE[s.p], d = IM[s.p], k;
    for (k = 0; k < D; k++) { var g = pari(k & s.z) ? -1 : 1, x = v.r[k] * g, y = v.i[k] * g, wr = c * x - d * y, wi = c * y + d * x, q = k ^ s.x; o.r[q] += br * wr - bi * wi; o.i[q] += br * wi + bi * wr; o.r[k] += ar * v.r[k] - ai * v.i[k]; o.i[k] += ar * v.i[k] + ai * v.r[k]; }
    return o;
  }
  function norma(v) { var s = 0, k; for (k = 0; k < v.r.length; k++) s += v.r[k] * v.r[k] + v.i[k] * v.i[k]; s = Math.sqrt(s); for (k = 0; k < v.r.length; k++) { v.r[k] /= s; v.i[k] /= s; } return v; }
  /* matrici dense su un solo lato */
  function M0(d) { return { d: d, r: new Float64Array(d * d), i: new Float64Array(d * d) }; }
  function uno(d) { var o = M0(d); for (var a = 0; a < d; a++) o.r[a * d + a] = 1; return o; }
  function mm(A, B) { var d = A.d, o = M0(d), a, b, k; for (a = 0; a < d; a++) for (k = 0; k < d; k++) { var x = A.r[a * d + k], y = A.i[a * d + k]; if (x || y) for (b = 0; b < d; b++) { var u = B.r[k * d + b], w = B.i[k * d + b]; o.r[a * d + b] += x * u - y * w; o.i[a * d + b] += x * w + y * u; } } return o; }
  function matrice(s, d) { var o = M0(d); for (var c = 0; c < d; c++) { var g = pari(c & s.z) ? -1 : 1, q = c ^ s.x; o.r[q * d + c] = RE[s.p] * g; o.i[q * d + c] = IM[s.p] * g; } return o; }
  function hamiltoniana(S, T) { var d = 1 << S.n, H = M0(d); T.forEach(function (u) { var s = { x: 0, z: 0, p: 0 }, k; for (k = 1; k <= 4; k++) s = mul(s, S.L(u[k])); var m = matrice(s, d); for (k = 0; k < d * d; k++) { H.r[k] += u[0] / 4 * m.r[k]; H.i[k] += u[0] / 4 * m.i[k]; } }); return H; }
  function espo(H, zr, zi) {
    var d = H.d, nr = 0, a, b, n, q; for (a = 0; a < d; a++) { var s = 0; for (b = 0; b < d; b++) s += Math.hypot(H.r[a * d + b], H.i[a * d + b]); nr = Math.max(nr, s); }
    nr *= Math.hypot(zr, zi); var k = Math.max(0, Math.ceil(Math.log(nr / 0.4 + 1e-9) / Math.LN2)), f = Math.pow(2, -k), A = M0(d), o = uno(d), T = uno(d);
    for (q = 0; q < d * d; q++) { A.r[q] = (H.r[q] * zr - H.i[q] * zi) * f; A.i[q] = (H.i[q] * zr + H.r[q] * zi) * f; }
    for (n = 1; n < 14; n++) { T = mm(T, A); for (q = 0; q < d * d; q++) { T.r[q] /= n; T.i[q] /= n; o.r[q] += T.r[q]; o.i[q] += T.i[q]; } }
    for (n = 0; n < k; n++) o = mm(o, o); return o;
  }
  function lato(S, A, sh, v) { var d = A.d, D = S.D, o = vuoto(D), m = (d - 1) << sh, k, a; for (k = 0; k < D; k++) { var x = v.r[k], y = v.i[k]; if (!x && !y) continue; var c = (k & m) >> sh, b = k & ~m; for (a = 0; a < d; a++) { var u = A.r[a * d + c], w = A.i[a * d + c]; if (u || w) { var q = b | (a << sh); o.r[q] += u * x - w * y; o.i[q] += u * y + w * x; } } } return o; }
  /* autovalori di una matrice hermitiana piccola: Jacobi sulla reale doppia */
  function autovalori(M) {
    var n = M.d, N = 2 * n, A = [], a, b, p, q, k, s; for (a = 0; a < N; a++) { A.push(new Float64Array(N)); for (b = 0; b < N; b++) { p = (a % n) * n + b % n; A[a][b] = (a < n) === (b < n) ? M.r[p] : (a < n ? -M.i[p] : M.i[p]); } }
    for (s = 0; s < 40; s++) { var off = 0; for (p = 0; p < N; p++) for (q = p + 1; q < N; q++) { var z = A[p][q]; off += z * z; if (Math.abs(z) < 1e-14) continue; var th = (A[q][q] - A[p][p]) / (2 * z), T = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(T * T + 1), e = T * c; for (k = 0; k < N; k++) { var x = A[k][p], y = A[k][q]; A[k][p] = c * x - e * y; A[k][q] = e * x + c * y; } for (k = 0; k < N; k++) { x = A[p][k]; y = A[q][k]; A[p][k] = c * x - e * y; A[q][k] = e * x + c * y; } } if (off < 1e-20) break; }
    return A.map(function (r, i) { return r[i]; }).sort(function (x, y) { return x - y; }).filter(function (_, i) { return i % 2 === 0; });
  }
  function entropia(M) { return -LOG2 * autovalori(M).reduce(function (s, x) { return s + (x > 1e-13 ? x * Math.log(x) : 0); }, 0); }
  /* stato ridotto di un gruppo di Majorana: ρ = 2^(−m) Σ ⟨Γ†⟩ Γ */
  function ridotta(S, v, ms) {
    var d = 1 << (ms.length / 2), rho = M0(d), q, k; for (q = 0; q < (1 << ms.length); q++) {
      var g = { x: 0, z: 0, p: 0 }, l = { x: 0, z: 0, p: 0 }, n = 0; for (k = 0; k < ms.length; k++) if (q >> k & 1) { g = mul(g, ms[k]); l = mul(l, maj(k)); n++; } if (n & 1) continue;   /* parita' fissata: i prodotti dispari si annullano */
      var er = 0, ei = 0, c = RE[g.p], e = IM[g.p]; for (k = 0; k < S.D; k++) { var s = pari(k & g.z) ? -1 : 1, x = v.r[k] * s, y = v.i[k] * s, wr = c * x - e * y, wi = c * y + e * x, h = k ^ g.x; er += v.r[h] * wr + v.i[h] * wi; ei += v.r[h] * wi - v.i[h] * wr; }
      for (k = 0; k < d; k++) { var sg = pari(k & l.z) ? -1 : 1, r = k ^ l.x, a = RE[l.p] * sg, b = IM[l.p] * sg; rho.r[r * d + k] += (er * a + ei * b) / d; rho.i[r * d + k] += (er * b - ei * a) / d; } }
    return rho;
  }
  function traccia(R, tieni) { var o = M0(2), a, b, k; for (a = 0; a < 2; a++) for (b = 0; b < 2; b++) for (k = 0; k < 2; k++) { var i = tieni ? (a << 1 | k) : (k << 1 | a), j = tieni ? (b << 1 | k) : (k << 1 | b); o.r[a * 2 + b] += R.r[i * 4 + j]; o.i[a * 2 + b] += R.i[i * 4 + j]; } return o; }
  /* informazione mutua (bit) fra P e la coppia letta; f = fedelta' globale (rumore depolarizzante) */
  function mutua(S, v, letti, f) { var R = ridotta(S, v, [S.P(0), S.P(1)].concat(letti)); if (f !== undefined && f < 1) for (var k = 0; k < 16; k++) { R.r[k] = R.r[k] * f + (k % 5 === 0 ? (1 - f) / 4 : 0); R.i[k] *= f; } return entropia(traccia(R, false)) + entropia(traccia(R, true)) - entropia(R); }
  /* informazione fra P e TUTTO il lato destro: R e P sono qubit contigui, si fa la traccia parziale */
  function mutuaDestra(S, v) { function rho(sh, n) { var d = 1 << n, o = M0(d), m = (d - 1) << sh, k, a; for (k = 0; k < S.D; k++) { if (!v.r[k] && !v.i[k]) continue; var c = (k & m) >> sh, b = k & ~m; for (a = 0; a < d; a++) { var h = b | (a << sh); o.r[c * d + a] += v.r[k] * v.r[h] + v.i[k] * v.i[h]; o.i[c * d + a] += v.i[k] * v.r[h] - v.r[k] * v.i[h]; } } return o; } return entropia(rho(2 * S.n, 1)) + entropia(rho(S.n, S.n)) - entropia(rho(S.n, S.n + 1)); }

  var APPRESA = [[-0.36, 0, 1, 3, 4], [0.19, 0, 2, 3, 6], [-0.71, 0, 2, 4, 5], [0.22, 1, 2, 3, 5], [0.49, 1, 2, 4, 6]];
  /* un modello pronto: usati = fermioni accoppiati, qN = normalizzazione di V (N = 10 dell'articolo) */
  function modello(N, termini, usati, beta) {
    var S = sistema(N), H = hamiltoniana(S, termini), v = vuoto(S.D), s = 7, k, cop = [];
    for (k = 0; k < S.D; k++) { s = (s * 1103515245 + 12345) % 2147483648; v.r[k] = s / 2147483648 - 0.5; }
    for (k = 0; k < N; k++) cop.push(mul(S.L(k), S.R(k))); for (k = 0; k < 2; k++) cop.push(mul(S.P(k), S.Q(k)));
    cop.forEach(function (c) { v = ruota(S, c, 0.5, 0, 0, -0.5, v); }); norma(v);
    var m = { S: S, H: H, I: v, usati: usati, U: {}, termini: termini }; m.caldo = function (b) { m.beta = b; m.tfd = norma(lato(S, espo(H, -b / 2, 0), 0, v)); return m; }; return m.caldo(beta);
  }
  function evolvi(m, tempo, v) { if (!tempo) return v; var c = tempo.toFixed(4), U = m.U[c] || (m.U[c] = espo(m.H, 0, -tempo)); return lato(m.S, U, m.S.n, lato(m.S, U, 0, v)); }
  function inserisci(m, v) { for (var j = 0; j < 2; j++) v = ruota(m.S, mul(m.S.Q(j), m.S.L(j)), Math.SQRT1_2, 0, Math.SQRT1_2, 0, v); return v; }
  function accoppia(m, mu, v) { var a = mu / 80; for (var j = 0; j < m.usati; j++) v = ruota(m.S, mul(m.S.L(j), m.S.R(j)), Math.cos(a), 0, -Math.sin(a), 0, v); return v; }
  function primaDiV(m, t0) { return evolvi(m, t0, inserisci(m, evolvi(m, -t0, m.tfd))); }
  function letti(m) { return [m.S.R(0), m.S.R(1)]; }
  function protocollo(m, t0, t1, mu, f) { return mutua(m.S, evolvi(m, t1, accoppia(m, mu, primaDiV(m, t0))), letti(m), f); }
  function sykCasuale(N, J, seme) { var s = seme >>> 0, T = [], a, b, c, d; function u() { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5) / 4294967296; } function g() { return Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()); } var sg = J * Math.sqrt(6 / (N * N * N)); for (a = 0; a < N; a++) for (b = a + 1; b < N; b++) for (c = b + 1; c < N; c++) for (d = c + 1; d < N; d++) T.push([sg * g(), a, b, c, d]); return T; }
  /* fase di Σ c_P² per le stringhe di taglia n (relativa alla taglia 1), dopo un tempo tau e un accoppiamento mu */
  function avvolgimento(m, j, tau, mu) {
    var S = m.S, d = 1 << S.n, X = mm(espo(m.H, -m.beta / 2, 0), mm(mm(espo(m.H, 0, tau), matrice(S.L(j), d)), espo(m.H, 0, -tau))), q = {}, P, k, a, b;
    for (P = 0; P < (1 << m.usati); P++) { var s = { x: 0, z: 0, p: 0 }, n = 0; for (k = 0; k < m.usati; k++) if (P >> k & 1) { s = mul(s, S.L(k)); n++; } if (!(n & 1)) continue;
      var g = matrice(s, d), cr = 0, ci = 0; for (a = 0; a < d; a++) for (b = 0; b < d; b++) { var i = a * d + b; cr += g.r[i] * X.r[i] + g.i[i] * X.i[i]; ci += g.r[i] * X.i[i] - g.i[i] * X.r[i]; }
      var h = (n * (n - 1) / 2) & 3, xr = cr * RE[h] + ci * IM[h], xi = ci * RE[h] - cr * IM[h]; q[n] = q[n] || { r: 0, i: 0, w: 0 }; q[n].r += xr * xr - xi * xi; q[n].i += 2 * xr * xi; q[n].w += xr * xr + xi * xi; }
    var f1 = Math.atan2(q[1].i, q[1].r), tot = q[1].w + q[3].w + q[5].w, pr = 0;
    return [1, 3, 5].map(function (n) { var f = Math.atan2(q[n].i, q[n].r) - f1, at = n === 5 ? 2 * pr : 0; while (f <= at - Math.PI + 1e-6) f += 2 * Math.PI; while (f > at + Math.PI + 1e-6) f -= 2 * Math.PI; pr = f;   /* il giro giusto e' quello piu' vicino alla retta */ return { n: n, fase: f + 2 * mu * (n - 1) / 40, peso: q[n].w / tot }; });
  }
  /* ⟨ψⱼ(0)ψⱼ(t)⟩ termico, parte reale */
  function correlatore(m, j, tempi) { var S = m.S, d = 1 << S.n, rho = espo(m.H, -m.beta, 0), Z = 0, k, g = matrice(S.L(j), d); for (k = 0; k < d; k++) Z += rho.r[k * d + k]; var A = mm(rho, g), dt = tempi[1] - tempi[0], U = espo(m.H, 0, dt), V = espo(m.H, 0, -dt), B = g; return tempi.map(function (_, n) { if (n) B = mm(mm(U, B), V); var s = 0; for (var a = 0; a < d; a++) for (var b = 0; b < d; b++) s += A.r[a * d + b] * B.r[b * d + a] - A.i[a * d + b] * B.i[b * d + a]; return s / 2 / Z; }); }

  /* punti letti dalle figure 2a e 4 dell'articolo (ascisse ogni 0,5 per la figura 2a) */
  var ART = {
    sim: { meno: [.128,.134,.151,.179,.211,.236,.24,.218,.182,.154,.14,.139,.14,.14,.141,.143,.147,.15,.149,.141], piu: [.128,.132,.139,.142,.134,.116,.092,.075,.072,.086,.106,.125,.14,.148,.151,.151,.149,.144,.134,.119] },
    fis: { meno: [.039,.067,.105,.15,.193,.228,.248,.251,.238,.211,.176,.135,.094,.058,.031,.016,.011,.014,.02,.025], piu: [.037,.06,.084,.103,.111,.108,.095,.078,.06,.043,.029,.018,.009,.003,.001,.001,.003,.005,.006,.005] },
    f4a: { t: [.1,.4,.8,1.2,1.6,2.0,2.4,2.8,3.2,3.6,4.0,4.4,4.8,5.2,5.6,6.0], y: [.9037,.8881,.8432,.77,.6745,.5606,.4403,.3214,.2155,.1315,.0752,.0434,.0334,.0304,.0358,.0413], e: [.0348,.0389,.0327,.0319,.0232,.0336,.0316,.0267,.0199,.0243,.0182,.0168,.0212,.0156,.0148,.0131] },
    f4b: { t: [.4,.8,1.2,1.6,2.0,2.4,2.8,3.2,3.6,4.0,4.4,4.8,5.2,5.6,6.0], y: [.0011,.0032,.0031,.0026,.0033,.0024,.0021,.0025,.0018,.0009,.001,.0006,.0006,.0006,.0003], e: [.0024,.0024,.002,.0027,.0022,.002,.0017,.0013,.0009,.0008,.0013,.001,.001,.0008,.0009] },
    f4c: { t: [.4,.8,1.2,1.6,2.0,2.4,2.8,3.2,3.6,4.0,4.4,4.8,5.2,5.6,6.0], y: [-.0011,.0007,.0055,.0023,.0076,.0036,.004,.0026,.0016,.0018,.0007,-.0002,.0003,.0003,.0004], e: [.0048,.005,.0035,.0038,.0035,.0033,.0017,.0019,.0015,.0015,.0011,.001,.0008,.0011,.0012] },
    fasePrima: [0, 1.40, 2.64], faseDopo: [0, -0.84, -1.12], tempoFase: 2.8
  };

  /* ═══ 2. DISEGNO ═══ */
  function griglia(div) { var G = el('div', { 'class': 'bsiFX-griglia' }), pan = el('div', { 'class': 'bsiFX-pannello' }), dx = el('div'); G.appendChild(pan); G.appendChild(dx); div.appendChild(G); return { pan: pan, dx: dx }; }
  function nota(p, it, en) { var n = el('div', { 'class': 'bsiFX-nota', html: t(it, en) }); p.appendChild(n); return n; }
  function num(x, c) { var s = (Math.abs(x) < 0.5 * Math.pow(10, -c) ? 0 : x).toFixed(c); return t(s.replace('.', ','), s); }
  function testo(q, s, x, y, col, al, px) { q.fillStyle = col || '#cfe3f7'; q.font = (px || 12) + 'px system-ui,sans-serif'; q.textAlign = al || 'left'; q.fillText(s, x, y); }
  function linea(q, P, col, w, tr) { q.strokeStyle = col; q.lineWidth = w || 1.5; q.setLineDash(tr || []); q.beginPath(); P.forEach(function (p, i) { if (i) q.lineTo(p[0], p[1]); else q.moveTo(p[0], p[1]); }); q.stroke(); q.setLineDash([]); }
  var NEG = '#ffb547', POS = '#a78bfa', VERDE = '#5eead4', BLU = '#38bdf8';
  /* lavoro a pezzi: la pagina resta viva mentre si calcola; un calcolo nuovo annulla il precedente */
  function aPezzi(c, n, passo, fine) { var id = (c._giro = (c._giro || 0) + 1), i = 0; (function va() { if (c._giro !== id) return; var T = Date.now(); while (i < n && Date.now() - T < 24) passo(i++); if (i < n) globale.setTimeout(va, 0); else fine(); })(); }
  var _m = null; function base() { return _m || (_m = modello(8, APPRESA, 7, 4)); }

  /* 1 · l'idea: diagramma causale (come la figura 1a) e tubo */
  function schedaIdea(div) {
    var G = griglia(div);
    nota(G.pan, 'Due buchi neri <b>entangled</b> sono collegati da un ponte, ma il ponte è una trappola: chi entra finisce nella singolarità. Nel 2017 Gao, Jafferis e Wall hanno mostrato che un accoppiamento fra i due lati, <b>e<sup>iμV</sup></b>, può creare un’onda di <b>energia negativa</b> che sposta il viaggiatore quanto basta per farlo uscire dall’altra parte. Il segno di μ è decisivo: negativo, e abbastanza intenso, si passa; positivo si cade.',
      'Two <b>entangled</b> black holes are joined by a bridge, but the bridge is a trap: whoever enters ends in the singularity. In 2017 Gao, Jafferis and Wall showed that a coupling between the two sides, <b>e<sup>iμV</sup></b>, can create a wave of <b>negative energy</b> that shifts the traveller just enough to come out on the other side. The sign of μ is decisive: negative, and strong enough, you pass; positive, you fall.');
    var mu = -12, p = 0, t0 = 0.36, cv = F.tela(G.dx, 0.82), cv2 = F.tela(G.dx, 0.42), st = nota(G.pan, '', '');
    function scrivi() { st.innerHTML = mu < 0 && !cammino().ok ? t('μ = ' + num(mu, 0) + ': onda di <b>energia negativa</b>, ma nel disegno lo spostamento è troppo piccolo: il qubit <b>non esce</b>.', 'μ = ' + mu + ': <b>negative-energy</b> wave, but in the drawing the shift is too small: the qubit <b>does not get out</b>.') : mu < 0 ? t('μ = ' + num(mu, 0) + ': onda di <b>energia negativa</b>, il qubit guadagna tempo ed <b>esce a destra</b>.', 'μ = ' + mu + ': <b>negative-energy</b> wave, the qubit gains time and <b>exits on the right</b>.') : mu > 0 ? t('μ = +' + num(mu, 0) + ': onda di <b>energia positiva</b>, il qubit cade nella <b>singolarità</b>.', 'μ = +' + mu + ': <b>positive-energy</b> wave, the qubit falls into the <b>singularity</b>.') : t('μ = 0: nessun accoppiamento, il ponte <b>non è attraversabile</b>.', 'μ = 0: no coupling, the bridge is <b>not traversable</b>.'); }
    F.cursore(G.pan, ['Accoppiamento μ', 'Coupling μ'], -16, 16, 1, mu, function (v) { mu = v; p = 0; scrivi(); }, function (v) { return (v > 0 ? '+' : '') + v; });
    scrivi(); nota(G.pan, 'Il diagramma è schematico: luce a 45°, tempo in alto, spazio in orizzontale. Lo spostamento lungo l’onda è disegnato proporzionale a μ, non calcolato dalle equazioni di Einstein.', 'The diagram is schematic: light at 45°, time upwards, space horizontal. The shift along the wave is drawn proportional to μ, not computed from Einstein’s equations.');
    function cammino() { var y0 = 0.5 - t0, x = (1.5 - y0) / 2, y = y0 + x, D = -mu * 0.0105, P = [[0, y0], [x, y]], ok = false; var X = x + D, Y = y - D; if (Y >= 1) { P.push([x + (y - 1), 1]); } else { if (D) P.push([X, Y]); if (Y + (1 - X) < 1) { P.push([1, Y + 1 - X]); ok = true; } else P.push([X + 1 - Y, 1]); } return { P: P, ok: ok }; }
    F.anima(cv, function (dt) {
      p += dt / 6; if (p > 1.25) p = 0; var A = F.pennello(cv), q = A.q, L = Math.min(A.W - 90, A.H - 56), ox = (A.W - L) / 2, oy = 30, X = function (a) { return [ox + a[0] * L, oy + (1 - a[1]) * L]; }, C = cammino();
      linea(q, [[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]].map(X), '#334e6e', 1.5); linea(q, [[0, 0], [1, 1]].map(X), '#b45309', 1.2); linea(q, [[1, 0], [0, 1]].map(X), '#b45309', 1.2);
      q.strokeStyle = '#ef4444'; q.lineWidth = 2; q.beginPath(); for (var i = 0; i <= 60; i++) { var z = X([i / 60, 1]); q.lineTo(z[0], z[1] + (i % 2 ? 3 : -3)); } q.stroke(); testo(q, t('singolarità', 'singularity'), ox + L / 2, oy - 10, '#fca5a5', 'center');
      linea(q, [[0, 0.5], [1, 0.5]].map(X), 'rgba(148,163,184,.55)', 1, [3, 4]); testo(q, 't = 0', ox - 6, oy + L / 2 + 4, '#9fb3c8', 'right'); testo(q, 'L', ox - 6, oy + L, '#e0f2fe', 'right', 14); testo(q, 'R', ox + L + 6, oy + L, '#e0f2fe', 'left', 14);
      if (mu && p > 0.35) { var a = Math.min(1, (p - 0.35) / 0.3) * 0.5, co = mu < 0 ? BLU : '#f87171'; linea(q, [[0, 0.5], [a, 0.5 + a]].map(X), co, 3.2); linea(q, [[1, 0.5], [1 - a, 0.5 + a]].map(X), co, 3.2); if (p > 0.6) testo(q, mu < 0 ? t('energia negativa', 'negative energy') : t('energia positiva', 'positive energy'), X([0.27, 0.66])[0], X([0.27, 0.84])[1], co, 'center', 11); }
      var tot = 0, i2, seg = []; for (i2 = 1; i2 < C.P.length; i2++) { var h = Math.hypot(C.P[i2][0] - C.P[i2 - 1][0], C.P[i2][1] - C.P[i2 - 1][1]); seg.push(h); tot += h; } var r = Math.min(1, p) * tot, fatto = [C.P[0]], pos = C.P[0];
      for (i2 = 0; i2 < seg.length; i2++) { var f = Math.min(1, r / (seg[i2] || 1)); pos = [C.P[i2][0] + f * (C.P[i2 + 1][0] - C.P[i2][0]), C.P[i2][1] + f * (C.P[i2 + 1][1] - C.P[i2][1])]; fatto.push(pos); r -= seg[i2]; if (r <= 0) break; }
      linea(q, fatto.map(X), '#fff', 2.4); var b = X(pos); q.fillStyle = '#fde68a'; q.beginPath(); q.arc(b[0], b[1], 6, 0, 7); q.fill(); testo(q, '−t₀', ox - 6, X(C.P[0])[1] + 4, '#fde68a', 'right'); if (C.ok && p >= 1) testo(q, 't₁', ox + L + 6, X(C.P[C.P.length - 1])[1] + 4, '#fde68a');
      /* il tubo: immagine intuitiva */
      var B = F.pennello(cv2), w = B.q, k, n = 26, fz = Math.min(1, p) * 1; for (k = 0; k < n; k++) { var u = k / (n - 1) * 2 - 1, rr = B.H * (0.1 + 0.32 * u * u), xx = B.W * (0.5 + 0.42 * u); w.strokeStyle = 'rgba(107,207,255,' + (0.25 + 0.5 * Math.abs(u)).toFixed(2) + ')'; w.lineWidth = 1.2; w.beginPath(); w.ellipse(xx, B.H * 0.5, rr * 0.28, rr, 0, 0, 7); w.stroke(); }
      var us = C.ok ? -0.95 + 1.9 * fz : -0.95 + Math.min(0.95, 1.4 * fz); w.fillStyle = C.ok || fz < 0.75 ? '#fde68a' : '#ef4444'; w.beginPath(); w.arc(B.W * (0.5 + 0.42 * us), B.H * 0.5, C.ok || fz < 0.75 ? 7 : Math.max(0, 7 * (1.25 - p) / 0.5), 0, 7); w.fill(); testo(w, 'L', 10, B.H - 10); testo(w, 'R', B.W - 18, B.H - 10); testo(w, t('immagine intuitiva del ponte', 'intuitive picture of the bridge'), B.W / 2, 14, '#9fb3c8', 'center', 11);
      return true;
    }, { ricomincia: function () { p = 0; } });
  }

  /* 2 · il circuito, passo per passo, con l'informazione calcolata davvero */
  function schedaCircuito(div) {
    var G = griglia(div), T0 = 2.8, m = base(), passo = 0, mu = -12, cv = F.tela(G.dx, 0.95), info = nota(G.pan, '', ''), dati = null;
    var PASSI = [
      ['Preparazione', 'Preparation', 'I due sistemi L e R nascono nello stato <b>termofield double</b>: ognuno da solo è caldo, insieme sono in uno stato puro. P e Q sono una coppia entangled: Q è il messaggio, P il qubit di riferimento.', 'The two systems L and R start in the <b>thermofield double</b> state: each alone is hot, together they are pure. P and Q are an entangled pair: Q is the message, P its reference.'],
      ['Si torna a −t₀', 'Back to −t₀', 'Si fa evolvere tutto all’indietro, fino al momento in cui il qubit deve entrare.', 'Everything is evolved backwards, to the moment when the qubit must enter.'],
      ['Il qubit entra', 'The qubit enters', 'Uno <b>scambio</b> mette Q al posto di un qubit di L, formato dai fermioni ψ¹ e ψ².', 'A <b>swap</b> puts Q in place of a qubit of L, made of the fermions ψ¹ and ψ².'],
      ['Si rimescola', 'It scrambles', 'Il tempo torna a 0: l’informazione si <b>sparpaglia</b> in tutto L. Guarda le barre: a destra non è arrivato <b>nulla</b>.', 'Time returns to 0: the information <b>spreads</b> over all of L. Look at the bars: <b>nothing</b> has reached the right side.'],
      ['L’accoppiamento', 'The coupling', '<b>e<sup>iμV</sup></b> tocca i due lati insieme. Solo ora qualcosa passa a destra.', '<b>e<sup>iμV</sup></b> touches both sides at once. Only now does something cross to the right.'],
      ['Si ricompone', 'It refocuses', 'Dopo t₁ l’informazione si <b>raccoglie</b> nei fermioni ψ¹ e ψ² di R: con μ &lt; 0 si legge, con μ &gt; 0 molto meno.', 'After t₁ the information <b>gathers</b> in the fermions ψ¹ and ψ² of R: readable with μ &lt; 0, much less with μ &gt; 0.']];
    var bar = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }); G.pan.appendChild(bar);
    F.bottone(bar, ['◀', '◀'], function () { passo = (passo + 5) % 6; mostra(); }); F.bottone(bar, ['Passo successivo ▶', 'Next step ▶'], function () { passo = (passo + 1) % 6; mostra(); }); F.bottone(bar, ['Cambia segno di μ', 'Flip the sign of μ'], function () { mu = -mu; calcola(); mostra(); });
    function calcola() { var S = m.S, v = m.tfd, o = []; function reg(leggi) { var d = Math.max(0, mutuaDestra(S, v)); o.push({ destra: d, sinistra: 2 - d, letta: leggi ? Math.max(0, mutua(S, v, letti(m))) : 0 }); } reg(); v = evolvi(m, -T0, v); reg(); v = inserisci(m, v); reg(); v = evolvi(m, T0, v); reg(); v = accoppia(m, mu, v); reg(true); v = evolvi(m, T0, v); reg(true); dati = o; }
    function mostra() { var P = PASSI[passo], d = dati[passo]; info.innerHTML = '<b>' + (passo + 1) + '/6 · ' + t(P[0], P[1]) + '</b><br>' + t(P[2], P[3]) + '<br><span class="bsiOL-info">I(P : ' + t('tutto R', 'all of R') + ') = <b>' + num(d.destra, 3) + '</b> bit · I(P : ' + t('coppia letta', 'pair read') + ') = <b>' + num(d.letta, 3) + '</b> bit</span>'; disegna(); }
    function disegna() {
      var A = F.pennello(cv), q = A.q, W = A.W, H = A.H, xs = { P: 0.08, Q: 0.2, L: 0.4, R: 0.68, T: 0.9 }, y0 = H * 0.7, yT = H * 0.09, dy = (y0 - yT) / 6, k;
      ['P', 'Q', 'L', 'R', 'T'].forEach(function (n) { testo(q, n, xs[n] * W, H * 0.05, '#e0f2fe', 'center', 14); (n === 'L' || n === 'R' ? [-0.04, -0.013, 0.013, 0.04] : [0]).forEach(function (d) { linea(q, [[(xs[n] + d) * W, y0], [(xs[n] + d) * W, yT]], '#47607d', 1.2); }); });
      linea(q, [[xs.P * W, y0], [(xs.P + xs.Q) / 2 * W, y0 + 14], [xs.Q * W, y0]], '#47607d', 1.4); linea(q, [[(xs.L - 0.04) * W, y0], [(xs.L + xs.R) / 2 * W, y0 + 22], [(xs.R + 0.04) * W, y0]], '#47607d', 1.4); testo(q, '|TFD⟩', (xs.L + xs.R) / 2 * W, y0 + 38, passo === 0 ? '#fde68a' : '#9fb3c8', 'center', 13);
      function scatola(n, x1, x2, s) { var y = y0 - n * dy, on = passo === n; q.fillStyle = on ? '#fde68a' : passo > n ? '#16475c' : '#0f2136'; q.strokeStyle = on ? '#fff' : '#47607d'; q.lineWidth = 1.4; q.beginPath(); q.rect(x1 * W, y - dy * 0.3, (x2 - x1) * W, dy * 0.6); q.fill(); q.stroke(); testo(q, s, (x1 + x2) / 2 * W, y + 4, on ? '#0b1a2b' : '#cfe3f7', 'center', 12); }
      scatola(1, 0.33, 0.75, 'U(−t₀)'); scatola(2, 0.15, 0.46, t('SCAMBIO', 'SWAP')); scatola(3, 0.33, 0.75, 'U(t₀)'); scatola(4, 0.33, 0.75, 'exp(iμV)   μ = ' + (mu > 0 ? '+' : '−') + Math.abs(mu)); scatola(5, 0.33, 0.75, 'U(t₁)'); if (passo === 5) scatola(5.95, 0.62, 0.95, t('LETTURA', 'READOUT'));
      var d = dati[passo], b0 = H * 0.83, bw = W * 0.5; [[t('fuori da R', 'outside R'), d.sinistra, BLU], [t('in tutto R', 'in all of R'), d.destra, NEG], [t('leggibile', 'readable'), d.letta, '#fde68a']].forEach(function (z, i) { var y = b0 + i * H * 0.055; testo(q, z[0], W * 0.3, y + 9, '#cfe3f7', 'right', 11); q.fillStyle = '#12263c'; q.fillRect(W * 0.33, y, bw, 11); q.fillStyle = z[2]; q.fillRect(W * 0.33, y, bw * Math.min(1, z[1] / 2), 11); testo(q, num(z[1], 3), W * 0.85, y + 9, '#e0f2fe', 'left', 11); });
    }
    calcola(); mostra(); nota(G.pan, 'Numeri calcolati qui, con t₀ = t₁ = 2,8 e β = 4, sullo stato quantistico completo di 10 qubit. L’informazione totale fra P e il resto è sempre 2 bit: si sposta, non si crea.', 'Numbers computed here, with t₀ = t₁ = 2.8 and β = 4, on the full 10-qubit quantum state. The total information between P and the rest is always 2 bits: it moves, it is not created.'); F.alRidimensiona(disegna);
  }

  /* 3 · il simulatore (figura 2a) */
  function schedaSimula(div) {
    var G = griglia(div), m = modello(8, APPRESA, 7, 4), st = { modo: 'sim', mu: 12, beta: 4 }, cv = F.tela(G.dx, 0.72), out = nota(G.pan, 'Calcolo…', 'Computing…'), TT = [], k; for (k = 0; k < 20; k++) TT.push(k * 0.5);
    nota(G.pan, 'Il protocollo intero, eseguito nel tuo telefono con l’Hamiltoniana dell’articolo (5 termini, 7 fermioni per lato). <b style="color:#ffb547">Arancione</b>: μ negativo, il wormhole. <b style="color:#a78bfa">Viola</b>: μ positivo. I <b>puntini</b> sono letti dalla figura 2a dell’articolo.', 'The whole protocol, run on your phone with the paper’s Hamiltonian (5 terms, 7 fermions per side). <b style="color:#ffb547">Orange</b>: negative μ, the wormhole. <b style="color:#a78bfa">Purple</b>: positive μ. The <b>dots</b> are read from the paper’s figure 2a.');
    F.scelta(G.pan, ['Tempi', 'Times'], [['sim', ['t₀ = t₁ = t (simmetrici)', 't₀ = t₁ = t (symmetric)']], ['fis', ['ingresso fisso a −t₀ = −2,8', 'injection fixed at −t₀ = −2.8']]], st.modo, function (v) { st.modo = v; calcola(); });
    F.cursore(G.pan, ['Intensità |μ|', 'Strength |μ|'], 0, 24, 1, st.mu, function (v) { st.mu = v; ritardo(); }); F.cursore(G.pan, ['β = 1/temperatura', 'β = 1/temperature'], 0, 8, 0.25, st.beta, function (v) { st.beta = v; ritardo(); }, function (v) { return num(v, 2); });
    var attesa = 0; function ritardo() { globale.clearTimeout(attesa); attesa = globale.setTimeout(calcola, 90); }
    function calcola() {
      if (m.beta !== st.beta) m.caldo(st.beta); var A = [], B = [], pre = null, r = st.modo, mu = st.mu; if (r === 'fis') pre = primaDiV(m, 2.8);
      aPezzi(cv, TT.length, function (i) { var v = pre || primaDiV(m, TT[i]); A.push(mutua(m.S, evolvi(m, TT[i], accoppia(m, -mu, v)), letti(m))); B.push(mutua(m.S, evolvi(m, TT[i], accoppia(m, mu, v)), letti(m))); }, function () {
        m.caldo(4); var pt = [], art = mu === 12 && st.beta === 4; if (art) TT.forEach(function (x, i) { pt.push({ x: x, y: ART[r].meno[i], col: '#fff3d6' }, { x: x, y: ART[r].piu[i], col: '#e2d7ff' }); });
        F.grafico(cv, { serie: [{ x: TT, y: A, col: NEG, larg: 2.6 }, { x: TT, y: B, col: POS, larg: 2.6 }], punti: pt, ymin: 0, xl: r === 'sim' ? 't₀ = t₁' : 't₁', yl: ['I(P:T) (bit)', 'I(P:T) (bit)'], legenda: [{ col: NEG, etich: ['μ = −' + mu, 'μ = −' + mu] }, { col: POS, etich: ['μ = +' + mu, 'μ = +' + mu] }] });
        var a = Math.max.apply(null, A), e = 0; if (art) TT.forEach(function (_, i) { e += Math.pow(A[i] - ART[r].meno[i], 2) + Math.pow(B[i] - ART[r].piu[i], 2); });
        cv.dataset.picco = a.toFixed(4); cv.dataset.scarto = art ? Math.sqrt(e / 40).toFixed(4) : ''; out.innerHTML = (mu === 0 ? '' : t('Picco con μ negativo: <b>', 'Peak with negative μ: <b>') + num(a, 3) + '</b> bit, t = ' + num(TT[A.indexOf(a)], 1) + '.') + (art ? '<br>' + t('Scarto quadratico medio dai valori pubblicati: <b>', 'Root-mean-square deviation from the published values: <b>') + num(Math.sqrt(e / 40), 4) + '</b>.' : '') + (st.beta < 0.6 ? '<br>' + t('Alta temperatura: l’asimmetria si riduce, ma in un sistema così piccolo non sparisce; prevale il teletrasporto per rimescolamento.', 'High temperature: the asymmetry shrinks, but in such a small system it does not vanish; teleportation by scrambling dominates.') : '') + (mu === 0 ? '<br>' + t('Senza accoppiamento non passa nulla.', 'Without coupling nothing passes.') : ''); });
    }
    calcola();
  }

  /* 4 · da 210 termini a 5 (figura 2b) e un SYK casuale */
  function schedaSyk(div) {
    var G = griglia(div), seme = 2022, J = Math.SQRT2, cv = F.tela(G.dx, 0.6), cg = F.tela(G.dx, 0.62), out = nota(G.pan, '', ''), giro = 0, T = sykCasuale(10, J, seme);
    nota(G.pan, 'Il modello <b>SYK</b> è fatto di fermioni di Majorana che interagiscono a gruppi di quattro con forze <b>a caso</b>: H = Σ J ψψψψ. Con 10 fermioni i gruppi sono <b>210</b>, troppi per un processore di oggi. Gli autori hanno usato tecniche di apprendimento automatico per trovarne uno con <b>5</b> soli termini che imitasse la curva di teletrasporto.', 'The <b>SYK</b> model is made of Majorana fermions interacting in groups of four with <b>random</b> strengths: H = Σ J ψψψψ. With 10 fermions there are <b>210</b> groups, too many for today’s processors. The authors used machine-learning techniques to find one with only <b>5</b> terms that imitated the teleportation curve.');
    nota(G.pan, 'H = −0,36 ψ¹ψ²ψ⁴ψ⁵ + 0,19 ψ¹ψ³ψ⁴ψ⁷<br>− 0,71 ψ¹ψ³ψ⁵ψ⁶ + 0,22 ψ²ψ³ψ⁴ψ⁶<br>+ 0,49 ψ²ψ³ψ⁵ψ⁷', 'H = −0.36 ψ¹ψ²ψ⁴ψ⁵ + 0.19 ψ¹ψ³ψ⁴ψ⁷<br>− 0.71 ψ¹ψ³ψ⁵ψ⁶ + 0.22 ψ²ψ³ψ⁴ψ⁶<br>+ 0.49 ψ²ψ³ψ⁵ψ⁷');
    F.bottone(G.pan, ['🎲 Un altro modello SYK a caso', '🎲 Another random SYK model'], function () { seme += 101; T = sykCasuale(10, J, seme); calcola(); });
    var COL = ['#fb923c', '#5eead4', '#a78bfa', '#fde68a', '#38bdf8'];
    function rete(q, cx, cy, R, N, term, a, unico) { var P = []; for (var i = 0; i < N; i++) P.push([cx + R * Math.cos(a + i / N * 2 * Math.PI), cy + R * 0.92 * Math.sin(a + i / N * 2 * Math.PI)]); term.forEach(function (u, k) { q.strokeStyle = unico ? 'rgba(251,146,60,' + Math.min(0.5, 0.04 + Math.abs(u[0]) * 0.7).toFixed(3) + ')' : COL[k]; q.lineWidth = unico ? 0.7 : 1 + 5 * Math.abs(u[0]); for (var x = 1; x <= 4; x++) for (var y = x + 1; y <= 4; y++) { q.beginPath(); q.moveTo(P[u[x]][0], P[u[x]][1]); q.lineTo(P[u[y]][0], P[u[y]][1]); q.stroke(); } }); P.forEach(function (z, i) { q.fillStyle = '#2563eb'; q.beginPath(); q.arc(z[0], z[1], 9, 0, 7); q.fill(); testo(q, String(i + 1), z[0], z[1] + 4, '#fff', 'center', 10); }); }
    F.anima(cv, function (dt) { giro += dt * 0.25; var A = F.pennello(cv), q = A.q, R = Math.min(A.W * 0.2, A.H * 0.36); rete(q, A.W * 0.26, A.H * 0.54, R, 10, T, giro, true); rete(q, A.W * 0.75, A.H * 0.54, R, 7, APPRESA, -giro, false); testo(q, t('SYK: 210 termini', 'SYK: 210 terms'), A.W * 0.26, 16, NEG, 'center'); testo(q, t('appresa: 5 termini', 'learned: 5 terms'), A.W * 0.75, 16, VERDE, 'center'); testo(q, '→', A.W * 0.505, A.H * 0.55, '#fff', 'center', 26); return true; }, { ricomincia: function () { giro = 0; } });
    function calcola() { out.innerHTML = t('Calcolo il modello completo: 12 qubit, 4096 ampiezze…', 'Computing the full model: 12 qubits, 4096 amplitudes…'); var m = null, TT = [], A = [], B = [], k; for (k = 0; k < 15; k++) TT.push(k * 0.5); aPezzi(cg, TT.length + 1, function (i) { if (!i) { m = modello(10, T, 10, 4); return; } var x = TT[i - 1], v = primaDiV(m, x); A.push(mutua(m.S, evolvi(m, x, accoppia(m, -12, v)), letti(m))); B.push(mutua(m.S, evolvi(m, x, accoppia(m, 12, v)), letti(m))); }, function () { F.grafico(cg, { serie: [{ x: TT, y: A, col: NEG, larg: 2.4 }, { x: TT, y: B, col: POS, larg: 2.4 }], ymin: 0, xl: ['t₀ = t₁', 't₀ = t₁'], yl: ['I(P:T) (bit)', 'I(P:T) (bit)'], legenda: [{ col: NEG, etich: ['SYK, μ = −12', 'SYK, μ = −12'] }, { col: POS, etich: ['SYK, μ = +12', 'SYK, μ = +12'] }] }); var a = Math.max.apply(null, A), i = A.indexOf(a); cg.dataset.picco = a.toFixed(4); out.innerHTML = t('Questo modello a caso ha il picco a t = ', 'This random model peaks at t = ') + num(TT[i], 1) + ': <b>' + num(a, 3) + '</b> bit, ' + t('contro ', 'against ') + num(B[i], 3) + t(' con μ positivo. Ogni sorteggio dà numeri un po’ diversi, ma l’asimmetria di solito resta. (Unità J = √2, β = 4.)', ' with positive μ. Each draw gives slightly different numbers, but the asymmetry usually stays. (Units J = √2, β = 4.)'); }); }
    calcola();
  }

  /* 5 · le firme (figura 3) */
  function schedaFirme(div) {
    var G = griglia(div), m = modello(8, APPRESA, 7, 4), st = { v: 'avv', tau: 2.8, mu: -12 }, cv = F.tela(G.dx, 0.72), out, c1, c2;
    F.scelta(G.pan, ['Quale firma', 'Which signature'], [['avv', ['Avvolgimento delle taglie (3d)', 'Size winding (3d)']], ['temp', ['Freddo contro caldo (3a)', 'Cold against hot (3a)']], ['ord', ['Ordine di arrivo (3f)', 'Order of arrival (3f)']]], st.v, function (v) { st.v = v; disegna(); });
    c1 = F.cursore(G.pan, ['Tempo t prima dell’accoppiamento', 'Time t before the coupling'], 0, 4, 0.1, st.tau, function (v) { st.tau = v; if (st.v === 'avv') disegna(); }, function (v) { return num(v, 1); }); c2 = F.cursore(G.pan, ['Accoppiamento μ', 'Coupling μ'], -24, 24, 1, st.mu, function (v) { st.mu = v; if (st.v === 'avv') disegna(); });
    out = nota(G.pan, '', '');
    function disegna() {
      [c1, c2].forEach(function (c) { c.parentNode.style.display = st.v === 'avv' ? '' : 'none'; }); cv._giro = (cv._giro || 0) + 1; m.caldo(4);
      if (st.v === 'avv') {
        var a = avvolgimento(m, 0, st.tau, 0), b = avvolgimento(m, 0, st.tau, st.mu), X = [1, 3, 5], pt = []; if (Math.abs(st.tau - 2.8) < 0.01) X.forEach(function (x, i) { pt.push({ x: x, y: ART.fasePrima[i], col: '#fff' }); });
        F.grafico(cv, { serie: [{ x: X, y: a.map(function (z) { return z.fase; }), col: VERDE, larg: 2.6 }, { x: X, y: b.map(function (z) { return z.fase; }), col: NEG, larg: 2.6 }], punti: pt, linee: [{ y: 0, col: '#51607a', etich: '' }], xmin: 0.5, xmax: 5.5, xl: t('taglia dell’operatore', 'operator size'), yl: t('fase (rad)', 'phase (rad)'), legenda: [{ col: VERDE, etich: ['prima', 'before'] }, { col: NEG, etich: ['dopo exp(iμV)', 'after exp(iμV)'] }] });
        out.innerHTML = t('Il fermione inserito diventa una somma di prodotti di 1, 3 o 5 fermioni. Se la fase cresce <b>in linea retta</b> con la taglia, l’operatore è «avvolto»: è la firma geometrica del wormhole. L’accoppiamento aggiunge una fase proporzionale alla taglia: con μ &lt; 0 <b>srotola</b> l’avvolgimento, con μ &gt; 0 lo stringe.<br>I puntini bianchi (t = 2,8) sono dell’articolo: 1,40 e 2,64; qui, a t = ' + num(st.tau, 1) + ', ', 'The inserted fermion becomes a sum of products of 1, 3 or 5 fermions. If the phase grows <b>in a straight line</b> with size, the operator is “wound”: the geometric signature of the wormhole. The coupling adds a phase proportional to size: with μ &lt; 0 it <b>unwinds</b> it, with μ &gt; 0 it winds it tighter.<br>White dots (t = 2.8) are from the paper: 1.40 and 2.64; here, at t = ' + num(st.tau, 1) + ', ') + num(a[1].fase, 2) + t(' e ', ' and ') + num(a[2].fase, 2) + '.<br>' + t('<i>Nota: dopo l’accoppiamento l’articolo riporta −0,84 e −1,12, cioè una pendenza invertita; con la normalizzazione che riproduce la figura 2a noi troviamo, a μ = −12, una pendenza quasi nulla e l’inversione solo per |μ| più grande. Cambiare la normalizzazione non basta: exp(iμV) sposta le taglie 3 e 5 in rapporto 1 a 2, mentre i punti dell’articolo si spostano di −2,24 e −3,76. Il dettaglio può stare nel materiale supplementare, che non abbiamo.</i>', '<i>Note: after the coupling the paper reports −0.84 and −1.12, i.e. a reversed slope; with the normalisation that reproduces figure 2a we find, at μ = −12, an almost flat slope, and the reversal only for larger |μ|. Changing the normalisation is not enough: exp(iμV) shifts sizes 3 and 5 in the ratio 1 to 2, while the paper’s points shift by −2.24 and −3.76. The detail may be in the supplementary material, which we do not have.</i>');
        return;
      }
      out.innerHTML = t('Calcolo…', 'Computing…');
      if (st.v === 'temp') {
        var TT = [], R = [[4, []], [0.1, []]], k; for (k = 0; k < 20; k++) TT.push(k * 0.5); var pre = null; aPezzi(cv, 2 * TT.length, function (i) { var s = i < TT.length ? 0 : 1, j = i % TT.length; if (!j) { m.caldo(R[s][0]); pre = primaDiV(m, 2.8); } R[s][1].push(mutua(m.S, evolvi(m, TT[j], accoppia(m, -12, pre)), letti(m)) - mutua(m.S, evolvi(m, TT[j], accoppia(m, 12, pre)), letti(m))); }, function () { m.caldo(4); F.grafico(cv, { serie: [{ x: TT, y: R[0][1], col: BLU, larg: 2.6 }, { x: TT, y: R[1][1], col: '#f87171', larg: 2.6 }], xl: ['t₁ (−t₀ = −2,8)', 't₁ (−t₀ = −2.8)'], yl: ['I(μ<0) − I(μ>0)', 'I(μ<0) − I(μ>0)'], legenda: [{ col: BLU, etich: ['freddo, β = 4', 'cold, β = 4'] }, { col: '#f87171', etich: ['caldo, β = 0,1', 'hot, β = 0.1'] }] }); out.innerHTML = t('A bassa temperatura il segno di μ conta molto: è il regime «gravitazionale». Scaldando, la differenza si riduce e prevale il teletrasporto per semplice <b>rimescolamento</b>, che nel caso ideale non distingue i due segni. Rapporto fra i due picchi: <b>', 'At low temperature the sign of μ matters a lot: the “gravitational” regime. Heating it, the difference shrinks and teleportation by plain <b>scrambling</b> dominates, which ideally does not tell the two signs apart. Ratio of the two peaks: <b>') + num(Math.max.apply(null, R[0][1]) / Math.max.apply(null, R[1][1]), 1) + '</b>.'; });
        return;
      }
      var T0 = [2, 2.4, 2.8, 3.2, 3.6, 4], Y = [], pr = null, best = 0, bt = 0, NT = 22; aPezzi(cv, T0.length * NT, function (i) { var s = Math.floor(i / NT), j = i % NT, x = 2.2 + j * 0.12; if (!j) { pr = accoppia(m, -12, primaDiV(m, T0[s])); best = 0; } var y = mutua(m.S, evolvi(m, x, pr), letti(m)); if (y > best) { best = y; bt = x; } if (j === NT - 1) Y.push(bt); }, function () { F.grafico(cv, { serie: [{ x: T0, y: Y, col: BLU, larg: 2.6 }, { x: [2, 2.5, 3, 3.5, 4], y: [3.69, 3.69, 3.65, 3.63, 3.79], col: '#fb923c', larg: 2, tratt: true }], xl: t('ingresso t₀', 'injection t₀'), yl: t('t₁ del picco', 't₁ of the peak'), legenda: [{ col: BLU, etich: ['istantaneo (qui)', 'instantaneous (here)'] }, { col: '#fb923c', etich: ['prolungato (articolo)', 'prolonged (paper)'] }] }); out.innerHTML = t('Attraverso un wormhole i segnali escono <b>nell’ordine in cui entrano</b>: chi entra prima (t₀ più grande) esce prima, quindi la curva dovrebbe <b>scendere</b>. Nel rimescolamento l’ordine si inverte e la curva sale. Con l’accoppiamento istantaneo sale: è un misto dei due meccanismi. La linea tratteggiata è dell’articolo, con l’accoppiamento distribuito nel tempo: diventa piatta e per un tratto scende. Quella non la ricalcoliamo, perché i dettagli sono nel supplemento.', 'Through a wormhole signals come out <b>in the order they went in</b>: who enters earlier (larger t₀) leaves earlier, so the curve should <b>fall</b>. In scrambling the order is reversed and the curve rises. With the instantaneous coupling it rises: a mix of the two mechanisms. The dashed line is from the paper, with the coupling spread in time: it flattens and falls for a stretch. We do not recompute that one, because the details are in the supplement.'); });
    }
    disegna();
  }

  /* 6 · l'esperimento su Sycamore (figura 4) */
  function schedaEsperimento(div) {
    var G = griglia(div), m = base(), st = { v: 'f4b', f: 0.13 }, cv = F.tela(G.dx, 0.74), out, cur;
    nota(G.pan, 'Processore <b>Google Sycamore</b>, 9 qubit superconduttori, <b>164</b> porte a due qubit e 295 a un qubit; errore mediano per porta CZ dello 0,3 %; ogni giro 90 000 misure. I punti con le barre d’errore (una deviazione standard; tre nel primo grafico) sono letti dalla figura 4.', '<b>Google Sycamore</b> processor, 9 superconducting qubits, <b>164</b> two-qubit gates and 295 single-qubit ones; median CZ gate error 0.3 %; 90,000 measurements per run. The points with error bars (one standard deviation; three in the first plot) are read from figure 4.');
    F.scelta(G.pan, ['Misura', 'Measurement'], [['f4b', ['Wormhole, ingresso fisso (4b)', 'Wormhole, fixed injection (4b)']], ['f4c', ['Wormhole, tempi simmetrici (4c)', 'Wormhole, symmetric times (4c)']], ['f4a', ['Termalizzazione (4a)', 'Thermalisation (4a)']]], st.v, function (v) { st.v = v; disegna(); });
    cur = F.cursore(G.pan, ['Fedeltà complessiva f (modello)', 'Overall fidelity f (model)'], 0.05, 1, 0.01, st.f, function (v) { st.f = v; globale.clearTimeout(cur._a); cur._a = globale.setTimeout(disegna, 80); }, function (v) { return num(v, 2); }); out = nota(G.pan, '', '');
    function disegna() {
      var D = ART[st.v], barre = D.t.map(function (x, i) { return { x: [x, x], y: [D.y[i] - D.e[i], D.y[i] + D.e[i]], col: 'rgba(251,146,60,.75)', larg: 1.6 }; }), pt = D.t.map(function (x, i) { return { x: x, y: D.y[i], col: '#fb923c' }; }); cur.parentNode.style.display = st.v === 'f4a' ? 'none' : ''; cv._giro = (cv._giro || 0) + 1;
      if (st.v === 'f4a') { F.grafico(cv, { serie: barre, punti: pt, ymin: 0, xl: ['t', 't'], yl: ['I (bit)', 'I (bit)'] }); out.innerHTML = t('Prova più semplice, 109 porte CZ: si inserisce un qubit e lo si rilegge dopo un tempo t. L’informazione locale sparisce entro t ≈ 4: si è sparsa in tutto il sistema.', 'A simpler test, 109 CZ gates: a qubit is inserted and read back after a time t. The local information disappears by t ≈ 4: it has spread over the whole system.'); return; }
      var TT = [], Y = [], k; for (k = 0; k <= 15; k++) TT.push(k * 0.4); var pre = st.v === 'f4b' ? primaDiV(m, 2.8) : null, f = st.f;
      aPezzi(cv, TT.length, function (i) { var v = pre || primaDiV(m, TT[i]); Y.push(mutua(m.S, evolvi(m, TT[i], accoppia(m, -12, v)), letti(m), f) - mutua(m.S, evolvi(m, TT[i], accoppia(m, 12, v)), letti(m), f)); }, function () { F.grafico(cv, { serie: [{ x: TT, y: Y, col: BLU, larg: 2.4 }].concat(barre), punti: pt, linee: [{ y: 0, col: '#51607a', etich: '' }], xl: st.v === 'f4b' ? ['t₁ (−t₀ = −2,8)', 't₁ (−t₀ = −2.8)'] : 't₀ = t₁', yl: ['I(−12) − I(+12)', 'I(−12) − I(+12)'], legenda: [{ col: '#fb923c', etich: ['misura', 'measured'] }, { col: BLU, etich: ['calcolo con rumore', 'computed with noise'] }] }); var a = Math.max.apply(null, Y); cv.dataset.picco = a.toFixed(5); out.innerHTML = t('Picco calcolato: <b>', 'Computed peak: <b>') + num(a, 4) + '</b>. ' + t('Con f = 1 (macchina perfetta) sarebbe decine di volte più alto: il rumore riduce il segnale circa come f². Con f ≈ 0,13 l’altezza è vicina a quella misurata con ingresso fisso; con tempi simmetrici il punto più alto (0,0076 ± 0,0035) resta sopra la curva. È un <b>modello semplice</b>, rumore depolarizzante globale: non descrive gli errori porta per porta né la preparazione approssimata dello stato iniziale, e il massimo misurato viene prima di quello calcolato. Con errori 1,5 volte più grandi, scrivono gli autori, il picco non si vedrebbe più.', 'With f = 1 (a perfect machine) it would be tens of times higher: noise reduces the signal roughly as f². With f ≈ 0.13 the height is close to the one measured with fixed injection; with symmetric times the highest point (0.0076 ± 0.0035) stays above the curve. It is a <b>simple model</b>, global depolarising noise: it does not describe gate-by-gate errors or the approximate preparation of the initial state, and the measured maximum comes earlier than the computed one. With errors 1.5 times larger, the authors write, the peak could no longer be seen.'); });
    }
    disegna();
  }

  /* 7 · che cosa dimostra e il dibattito, con le rinascite calcolate */
  function schedaDibattito(div) {
    var G = griglia(div), cv = F.tela(G.dx, 0.66), j = 0, m = base(), sy = null;
    nota(G.pan, '<b>Non è stato creato un wormhole nello spazio.</b> Si è simulato un sistema di 9 qubit che, <i>secondo la dualità olografica</i>, dovrebbe avere una descrizione equivalente con la gravità in due dimensioni. La dualità è una congettura molto sostenuta, non dimostrata; il nostro universo, poi, non ha la geometria anti-de Sitter.', '<b>No wormhole was created in space.</b> A 9-qubit system was simulated which, <i>according to the holographic duality</i>, should have an equivalent description with gravity in two dimensions. The duality is a strongly supported conjecture, not a proof; and our universe does not have anti-de Sitter geometry.');
    nota(G.pan, '<b>La critica (2023).</b> Kobrin, Schuster e Yao osservano che i cinque termini <b>commutano</b> fra loro: un sistema così non è caotico e le sue correlazioni <b>rinascono</b>, invece di spegnersi come nel vero SYK. L’imitazione varrebbe solo per i fermioni usati nell’addestramento, e l’avvolgimento perfetto sarebbe comune nei sistemi piccoli di questo tipo. <b>La replica</b>: quelle obiezioni riguardano situazioni diverse dal protocollo realizzato, il cui teletrasporto avviene proprio per avvolgimento delle taglie. La discussione è aperta.', '<b>The criticism (2023).</b> Kobrin, Schuster and Yao note that the five terms <b>commute</b> with each other: such a system is not chaotic and its correlations <b>revive</b>, instead of dying out as in the true SYK. The imitation would hold only for the fermions used in training, and perfect winding would be common in small systems of this kind. <b>The reply</b>: those objections concern situations different from the protocol that was run, whose teleportation does happen through size winding. The debate is open.');
    F.cursore(G.pan, ['Fermione ψʲ, j =', 'Fermion ψʲ, j ='], 1, 7, 1, 1, function (v) { j = v - 1; disegna(); }); var out = nota(G.pan, '', '');
    function disegna() { var TT = [], k; for (k = 0; k <= 160; k++) TT.push(k * 0.25); if (!sy) sy = modello(10, sykCasuale(10, Math.SQRT2, 2022), 10, 4); var A = correlatore(m, j, TT), B = correlatore(sy, j, TT), mx = 0; TT.forEach(function (x, i) { if (x > 10) mx = Math.max(mx, Math.abs(A[i])); }); F.grafico(cv, { serie: [{ x: TT, y: B, col: NEG, larg: 1.8 }, { x: TT, y: A, col: VERDE, larg: 2.4 }], linee: [{ y: 0, col: '#51607a', etich: '' }], xl: t('tempo t', 'time t'), yl: ['Re⟨ψ(0)ψ(t)⟩', 'Re⟨ψ(0)ψ(t)⟩'], legenda: [{ col: VERDE, etich: ['appresa (5 termini)', 'learned (5 terms)'] }, { col: NEG, etich: ['SYK (210 termini)', 'SYK (210 terms)'] }] }); cv.dataset.rinascita = mx.toFixed(3); out.innerHTML = t('Il grafico è calcolato qui: puoi vedere tu stesso le rinascite. Per ψ', 'The plot is computed here: you can see the revivals yourself. For ψ') + '<sup>' + (j + 1) + '</sup>, ' + t('dopo t = 10, il modello a 5 termini risale fino a <b>', 'after t = 10, the 5-term model climbs back to <b>') + num(mx, 2) + '</b> ' + t('(il massimo possibile è 0,5). L’esperimento si ferma a t = 6.', '(the maximum possible is 0.5). The experiment stops at t = 6.'); }
    disegna();
    nota(G.pan, 'Fonti: Jafferis e colleghi, <i>Nature</i> 612, 51 (2022), DOI 10.1038/s41586-022-05424-3 · Kobrin e colleghi, arXiv:2302.07897 · replica degli autori, arXiv:2303.15423.', 'Sources: Jafferis et al., <i>Nature</i> 612, 51 (2022), DOI 10.1038/s41586-022-05424-3 · Kobrin et al., arXiv:2302.07897 · authors’ reply, arXiv:2303.15423.');
  }

  /* 8 · quiz */
  var QUIZ = [
    [['Che cosa rende attraversabile il ponte in questo protocollo?', 'What makes the bridge traversable in this protocol?'], [['Un accoppiamento fra i due lati che genera energia negativa', 'A coupling between the two sides that produces negative energy'], ['La temperatura molto alta dei due buchi neri', 'The very high temperature of the two black holes'], ['Un segnale più veloce della luce', 'A signal faster than light']], 0, ['Con μ negativo exp(iμV) crea un’onda di energia nulla negativa che anticipa il qubit.', 'With negative μ, exp(iμV) creates a wave of negative null energy that advances the qubit.']],
    [['Prima dell’accoppiamento, quanta informazione sul messaggio c’è in tutto il lato R?', 'Before the coupling, how much information about the message is in the whole right side?'], [['La metà', 'Half'], ['Nessuna', 'None'], ['Tutta, ma rimescolata', 'All of it, but scrambled']], 1, ['L e R evolvono separati: nessuna operazione locale su L può cambiare R. Lo vedi nella scheda del circuito.', 'L and R evolve separately: no local operation on L can change R. You can see it in the circuit tab.']],
    [['Perché i ricercatori hanno ridotto l’Hamiltoniana da 210 a 5 termini?', 'Why did the researchers reduce the Hamiltonian from 210 to 5 terms?'], [['Perché con 210 termini la gravità scompare', 'Because with 210 terms gravity disappears'], ['Perché 5 è il numero delle dimensioni', 'Because 5 is the number of dimensions'], ['Perché il circuito completo ha troppe porte per il rumore di oggi', 'Because the full circuit has too many gates for today’s noise']], 2, ['Ogni porta aggiunge errore: il segnale sarebbe stato cancellato dal rumore.', 'Every gate adds error: the signal would have been wiped out by noise.']],
    [['Che cosa distingue il teletrasporto «attraverso il wormhole» da quello per rimescolamento?', 'What tells teleportation “through the wormhole” from teleportation by scrambling?'], [['La dipendenza dal segno di μ', 'The dependence on the sign of μ'], ['Il numero di qubit letti', 'The number of qubits read'], ['Il colore del segnale', 'The colour of the signal']], 0, ['Nel rimescolamento ad alta temperatura il segnale è quasi uguale per μ e −μ.', 'In high-temperature scrambling the signal is almost the same for μ and −μ.']],
    [['Nell’esperimento è stato creato un wormhole nello spazio del laboratorio?', 'Did the experiment create a wormhole in the space of the laboratory?'], [['Sì, microscopico', 'Yes, a microscopic one'], ['No: si è simulata la dinamica di un sistema che potrebbe avere un duale gravitazionale', 'No: it simulated the dynamics of a system that may have a gravitational dual'], ['Sì, ma è durato un attimo', 'Yes, but it lasted an instant']], 1, ['È una simulazione quantistica; il legame con la gravità passa per la congettura olografica.', 'It is a quantum simulation; the link with gravity goes through the holographic conjecture.']],
    [['Qual è il punto centrale della critica di Kobrin, Schuster e Yao?', 'What is the central point of the criticism by Kobrin, Schuster and Yao?'], [['Le misure sono state inventate', 'The measurements were made up'], ['Il processore aveva troppi qubit', 'The processor had too many qubits'], ['I termini dell’Hamiltoniana appresa commutano: il sistema non termalizza davvero', 'The terms of the learned Hamiltonian commute: the system does not truly thermalise']], 2, ['Due termini commutano se hanno in comune un numero pari di fermioni: qui succede per tutte le coppie.', 'Two terms commute if they share an even number of fermions: here it happens for every pair.']]
  ];
  function schedaQuiz(div) {
    var pan = el('div', { 'class': 'bsiFX-pannello' }), n = 0, giuste = 0; div.appendChild(pan); var box = el('div', { 'class': 'bsiOL-quiz', 'aria-live': 'polite' }); pan.appendChild(box);
    function mostra() { box.innerHTML = ''; if (n >= QUIZ.length) { box.appendChild(el('div', { 'class': 'bsiFX-nota', html: '<b>' + giuste + '/' + QUIZ.length + '</b> ' + t('risposte giuste.', 'correct answers.') })); F.bottone(box, ['Ricomincia', 'Start again'], function () { n = giuste = 0; mostra(); }); return; }
      var Q = QUIZ[n], fatto = false; box.appendChild(el('div', { 'class': 'bsiFX-nota', html: '<b>' + (n + 1) + '/' + QUIZ.length + '</b> · ' + tt(Q[0]) })); var esito = el('div', { 'class': 'bsiFX-nota' }), B = Q[1].map(function (o, i) { var b = F.bottone(box, o, function () { if (fatto) return; fatto = true; if (i === Q[2]) giuste++; B[Q[2]].style.outline = '2px solid #22c55e'; if (i !== Q[2]) b.style.outline = '2px solid #ef4444'; esito.innerHTML = (i === Q[2] ? '✅ ' : '❌ ') + tt(Q[3]); box.appendChild(esito); F.bottone(box, ['Avanti ▶', 'Next ▶'], function () { n++; mostra(); }); }); b.style.cssText = 'display:block;width:100%;text-align:left;margin:6px 0;white-space:normal'; return b; }); }
    mostra();
  }

  F.calcolo.olografia = { sistema: sistema, modello: modello, APPRESA: APPRESA, protocollo: protocollo, primaDiV: primaDiV, evolvi: evolvi, inserisci: inserisci, accoppia: accoppia, mutua: mutua, mutuaDestra: mutuaDestra, letti: letti, sykCasuale: sykCasuale, avvolgimento: avvolgimento, correlatore: correlatore, lato: lato, ART: ART, QUIZ: QUIZ };

  F.sezione('solografia', {
    titolo: ['🕳️ Wormhole quantistico', '🕳️ Quantum wormhole'],
    sotto: ['L’esperimento del 2022 sul processore Sycamore, reso vivo: il protocollo di teletrasporto «attraverso un wormhole» calcolato qui, qubit per qubit, e confrontato con i valori pubblicati. Con quello che dimostra, quello che non dimostra e il dibattito che ne è nato.', 'The 2022 experiment on the Sycamore processor, brought to life: the “through a wormhole” teleportation protocol computed here, qubit by qubit, and compared with the published values. With what it shows, what it does not, and the debate that followed.'],
    schede: [
      { nome: ['🕳️ L’idea', '🕳️ The idea'], costruisci: schedaIdea }, { nome: ['🔌 Il circuito', '🔌 The circuit'], costruisci: schedaCircuito }, { nome: ['📈 Simula', '📈 Simulate'], costruisci: schedaSimula }, { nome: ['🎲 Da 210 a 5', '🎲 From 210 to 5'], costruisci: schedaSyk },
      { nome: ['🔎 Le firme', '🔎 The signatures'], costruisci: schedaFirme }, { nome: ['🧪 L’esperimento', '🧪 The experiment'], costruisci: schedaEsperimento }, { nome: ['⚖️ Che cosa dimostra', '⚖️ What it shows'], costruisci: schedaDibattito }, { nome: ['❓ Quiz', '❓ Quiz'], costruisci: schedaQuiz }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
