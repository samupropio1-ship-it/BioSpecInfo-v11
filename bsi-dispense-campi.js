/* ═══════════════════════════════════════════════════════════════════════════
   bsi-dispense-campi.js — altre due schede vive per 📐 Metodi Fisici
   BioSpecInfo · © Samuele Pio Provenzano

   · 🧲 Corrente d'anello: gli elettroni π del benzene e del [18]annulene girano,
     il campo che producono è calcolato con Biot–Savart (modello di Johnson–Bovey:
     due spire a ±0,64 Å dal piano). Si sposta una sonda e si legge di quanto
     cambia δ.
   · 〰️ Vibrazioni accoppiate: due oscillatori che si parlano danno due bande.
     Modi normali per diagonalizzazione (CO₂, due C=O separati da n carboni) e
     risonanza di Fermi come sistema a due livelli.

   FORMULE
   I/B₀ = n·e²/(4π·mₑ)·(4πA/L²) ; Δδ = −(1/3)·B_z/B₀·10⁶   (media sulle orientazioni)
   ν̃ = (1/2πc)·√λ, λ autovalori di M^(−½)·K·M^(−½)
   E± = (E₁+E₂)/2 ± √[((E₁−E₂)/2)² + W²]

   LIMITI
   Il modello classico tratta gli elettroni π come liberi: per il benzene riproduce
   bene l'effetto sugli H, per il [18]annulene lo esagera circa due volte; dentro e
   sopra l'anello trascura gli elettroni σ. Costanti di forza scelte per ritrovare
   frequenze tipiche, non misurate.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, PI = Math.PI, QE = 1.602176634e-19, ME = 9.1093837e-31, MU0 = 4e-7 * PI, D = 1.39;
  function f1(v, d) { return v.toFixed(d == null ? 1 : d).replace('.', t(',', '.')); }
  function nota(p, it, en) { var d = F.el('div', { 'class': 'bsiFX-nota' }); d.innerHTML = t(it, en); p.appendChild(d); return d; }
  function due(div) { var g = F.el('div', { 'class': 'bsiFX-griglia' }), a = F.el('div', { 'class': 'bsiFX-pannello' }), b = F.el('div', { style: 'min-width:0' }); g.appendChild(a); g.appendChild(b); div.appendChild(g); return [a, b]; }

  /* ═══ 1. CORRENTE D'ANELLO ════════════════════════════════════════════════ */
  function esagono() { var p = []; for (var i = 0; i < 6; i++) p.push([D * Math.cos(i * PI / 3), D * Math.sin(i * PI / 3)]); return p; }
  /** i 18 carboni del [18]annulene: il contorno di sette esagoni fusi, in ordine */
  function annulene() {
    var tutti = [], i, j, s; for (i = -4; i <= 4; i++) for (j = -4; j <= 4; j++) for (s = -1; s <= 1; s += 2) { var x = D * 1.5 * i + s * D / 2, y = D * Math.sqrt(3) * (j + i / 2 + 0.5), r = Math.hypot(x, y); if ((Math.abs(r - 2 * D) < 0.02 || Math.abs(r - Math.sqrt(7) * D) < 0.02) && !tutti.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < 0.02; })) tutti.push([x, y]); }
    var o = [tutti.shift()]; while (tutti.length) { var u = o[o.length - 1], k = -1; tutti.forEach(function (q, z) { if (k < 0 && Math.abs(Math.hypot(q[0] - u[0], q[1] - u[1]) - D) < 0.02) k = z; }); if (k < 0) break; o.push(tutti.splice(k, 1)[0]); } return o;
  }
  /** gli H stanno sulla bisettrice esterna dei due legami di ogni carbonio */
  function idrogeni(p) { return p.map(function (c, i) { var v = [0, 0]; [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]].forEach(function (q) { var l = Math.hypot(q[0] - c[0], q[1] - c[1]); v[0] -= (q[0] - c[0]) / l; v[1] -= (q[1] - c[1]) / l; }); var m = Math.hypot(v[0], v[1]); return [c[0] + 1.09 * v[0] / m, c[1] + 1.09 * v[1] / m]; }); }
  function campoZ(x, y, z, p, z0) { var B = 0; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], ax = x - a[0], ay = y - a[1], bx = x - b[0], by = y - b[1], dz = z - z0, ex = b[0] - a[0], ey = b[1] - a[1], cz = ax * by - ay * bx, cx = ay * dz - dz * by, cy = dz * bx - ax * dz, c2 = cx * cx + cy * cy + cz * cz; if (c2 < 1e-9) continue; var n1 = Math.sqrt(ax * ax + ay * ay + dz * dz), n2 = Math.sqrt(bx * bx + by * by + dz * dz); B += cz / c2 * (ex * (ax / n1 - bx / n2) + ey * (ay / n1 - by / n2)); } return MU0 / (4 * PI) * B * 1e10; }
  /** variazione di δ (ppm, positiva = deschermato) in un punto (Å) per un anello poligonale con n elettroni π */
  function spostamento(x, y, z, p, n) { var A = 0, L = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; L += Math.hypot(a[0] - b[0], a[1] - b[1]); }); var verso = A < 0 ? -1 : 1; A = Math.abs(A) / 2; var I = n * QE * QE / (4 * PI * ME) * 4 * PI * A / (L * L); return -verso * I / 2 * (campoZ(x, y, z, p, 0.64) + campoZ(x, y, z, p, -0.64)) / 3 * 1e6; }
  function cerchio(R, n) { var p = []; for (var i = 0; i < n; i++) p.push([R * Math.cos(2 * PI * i / n), R * Math.sin(2 * PI * i / n)]); return p; }
  var SIST = {
    benzene: { nome: ['Benzene (6 e⁻ π)', 'Benzene (6 π e⁻)'], atomi: esagono, spira: function () { return cerchio(D, 48); }, n: 6, ext: 5.2 },
    annulene: { nome: ['[18]Annulene (18 e⁻ π)', '[18]Annulene (18 π e⁻)'], atomi: annulene, spira: annulene, n: 18, ext: 8 }
  };
  function schedaAnello(div) {
    nota(div, 'Il campo B₀ fa circolare gli elettroni π, che generano un campo <b>opposto dentro e sopra</b> l\'anello (blu, schermato, δ scende) e <b>concorde fuori</b>, nel piano (rosso, deschermato, δ sale). Trascina la sonda sulla mappa: è una sezione verticale. Il campo è calcolato con Biot–Savart e mediato sulle orientazioni della molecola.',
      'The field B₀ makes the π electrons circulate; their field is <b>opposed inside and above</b> the ring (blue, shielded, δ goes down) and <b>aligned outside</b>, in the plane (red, deshielded, δ goes up). Drag the probe on the map: it is a vertical section. The field is computed with Biot–Savart and averaged over molecular orientations.');
    var P = due(div), st = { s: 'benzene', x: 2.48, z: 0, ph: 0 }, cv = F.tela(P[1], 0.72), out = F.el('div', { 'class': 'bsiFX-nota', 'aria-live': 'polite' }), S, at, sp, hh, mappa = null, cX, cZ; P[1].appendChild(out);
    cv.style.touchAction = 'none'; cv.style.cursor = 'crosshair'; cv.setAttribute('aria-label', t('Mappa di schermatura attorno all\'anello', 'Shielding map around the ring'));
    F.scelta(P[0], ['Molecola', 'Molecule'], [['benzene', SIST.benzene.nome], ['annulene', SIST.annulene.nome]], st.s, function (v) { st.s = v; cambia(); });
    cX = F.cursore(P[0], ['Distanza dal centro', 'Distance from centre'], 0, 8, 0.02, st.x, function (v) { st.x = v; dis(); }, function (v) { return f1(v, 2) + ' Å'; });
    cZ = F.cursore(P[0], ['Altezza sul piano', 'Height above plane'], -4, 4, 0.02, st.z, function (v) { st.z = v; dis(); }, function (v) { return f1(v, 2) + ' Å'; });
    F.bottone(P[0], ['H esterno', 'Outer H'], function () { var r = Math.max.apply(null, hh.map(function (h) { return Math.hypot(h[0], h[1]); })); metti(r, 0); });
    F.bottone(P[0], ['H interno / centro', 'Inner H / centre'], function () { metti(st.s === 'annulene' ? Math.min.apply(null, hh.map(function (h) { return Math.hypot(h[0], h[1]); })) : 0, 0); });
    F.bottone(P[0], ['Sopra l\'anello', 'Above the ring'], function () { metti(0, 3); });
    function metti(x, z) { st.x = x; st.z = z; [[cX, x], [cZ, z]].forEach(function (q) { q[0].value = q[1]; var b = q[0].parentNode.querySelector('b'); if (b) b.textContent = f1(q[1], 2) + ' Å'; }); dis(); }
    /* la sezione passa per la direzione di un H (interno o esterno) secondo la distanza della sonda */
    function angolo(x) { if (st.s === 'benzene') return 0; var h = hh.slice().sort(function (a, b) { return Math.abs(Math.hypot(a[0], a[1]) - x) - Math.abs(Math.hypot(b[0], b[1]) - x); })[0]; return Math.atan2(h[1], h[0]); }
    function val(x, z) { var a = angolo(Math.abs(x)); return spostamento(Math.abs(x) * Math.cos(a), Math.abs(x) * Math.sin(a), z, sp, S.n); }
    function cambia() { S = SIST[st.s]; at = S.atomi(); sp = S.spira(); hh = idrogeni(at); mappa = null; metti(Math.max.apply(null, hh.map(function (h) { return Math.hypot(h[0], h[1]); })), 0); }
    function geo() { var W = cv.clientWidth, H = W * cv._rapporto; return { W: W, H: H, s: Math.min(W / 2 / S.ext, H / 2 / (S.ext * 0.72)), cx: W / 2, cy: H / 2 }; }
    function fai() { var g = geo(), n = 92, m = Math.round(n * g.H / g.W), c = globale.document.createElement('canvas'); c.width = n; c.height = m; var q = c.getContext('2d'), im = q.createImageData(n, m); for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) { var v = val(((i + 0.5) / n * g.W - g.cx) / g.s, -((j + 0.5) / m * g.H - g.cy) / g.s), f = Math.min(1, Math.pow(Math.abs(v) / 6, 0.42)), k = 4 * (j * n + i); im.data[k] = v > 0 ? 12 + 225 * f : 10 + 20 * f; im.data[k + 1] = 20 + (v > 0 ? 50 : 105) * f; im.data[k + 2] = v > 0 ? 34 + 30 * f : 40 + 205 * f; im.data[k + 3] = 255; } q.putImageData(im, 0, 0); mappa = { c: c, W: g.W }; }
    function dis() {
      var p = F.pennello(cv), q = p.q, g = geo(); if (!mappa || mappa.W !== g.W) fai(); q.imageSmoothingEnabled = true; q.drawImage(mappa.c, 0, 0, g.W, g.H);
      /* linea dello zero: dove l'effetto cambia segno (circa 54,7° lontano dall'anello) */
      q.fillStyle = 'rgba(255,255,255,.55)'; for (var a = 0.02; a < PI; a += 0.03) for (var u = -1; u <= 1; u += 2) { var pr = null; for (var r = 0.4; r < S.ext * 1.3; r += 0.16) { var X = r * Math.sin(a), Z = r * Math.cos(a), v = val(X, Z); if (pr != null && pr * v < 0) { q.beginPath(); q.arc(g.cx + u * X * g.s, g.cy - Z * g.s, 1.1, 0, 7); q.fill(); } pr = v; } }
      var inc = 0.24; function pt(x, y, z) { return [g.cx + x * g.s, g.cy - z * g.s + y * inc * g.s]; }
      [-0.64, 0.64].forEach(function (z) { q.strokeStyle = 'rgba(255,210,74,.75)'; q.lineWidth = 1.5; q.beginPath(); sp.forEach(function (c, i) { var w = pt(c[0], c[1], z); if (i) q.lineTo(w[0], w[1]); else q.moveTo(w[0], w[1]); }); q.closePath(); q.stroke(); for (var k = 0; k < S.n / 2; k++) { var f = ((k / (S.n / 2) - st.ph) % 1 + 1) % 1 * sp.length, i0 = Math.floor(f) % sp.length, i1 = (i0 + 1) % sp.length, e = f - Math.floor(f), w2 = pt(sp[i0][0] * (1 - e) + sp[i1][0] * e, sp[i0][1] * (1 - e) + sp[i1][1] * e, z); q.fillStyle = '#ffe9a3'; q.beginPath(); q.arc(w2[0], w2[1], 3.2, 0, 7); q.fill(); } });
      at.forEach(function (c, i) { var w = pt(c[0], c[1], 0), n = at[(i + 1) % at.length], w1 = pt(n[0], n[1], 0), h = pt(hh[i][0], hh[i][1], 0); q.strokeStyle = 'rgba(230,240,250,.6)'; q.lineWidth = 2; q.beginPath(); q.moveTo(w[0], w[1]); q.lineTo(w1[0], w1[1]); q.moveTo(w[0], w[1]); q.lineTo(h[0], h[1]); q.stroke(); q.fillStyle = '#f1f5f9'; q.beginPath(); q.arc(h[0], h[1], 3.4, 0, 7); q.fill(); });
      q.strokeStyle = '#fff'; q.fillStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(20, g.H - 16); q.lineTo(20, g.H - 58); q.moveTo(15, g.H - 50); q.lineTo(20, g.H - 60); q.lineTo(25, g.H - 50); q.stroke(); q.font = '700 13px system-ui,sans-serif'; q.textAlign = 'left'; q.fillText('B₀', 28, g.H - 46);
      var s2 = [g.cx + st.x * g.s, g.cy - st.z * g.s], vv = val(st.x, st.z); q.beginPath(); q.arc(s2[0], s2[1], 8, 0, 7); q.stroke(); q.textAlign = s2[0] > g.W - 90 ? 'right' : 'left'; q.font = '800 14px system-ui,sans-serif'; q.fillText((vv > 0 ? '+' : '−') + f1(Math.abs(vv), 2) + ' ppm', s2[0] + (s2[0] > g.W - 90 ? -13 : 13), s2[1] - 11);
      out.innerHTML = t('Effetto dell\'anello nel punto scelto', 'Ring effect at the chosen point') + ': <b>Δδ = ' + (vv > 0 ? '+' : '−') + f1(Math.abs(vv), 2) + ' ppm</b> (' + (vv > 0 ? t('deschermato', 'deshielded') : t('schermato', 'shielded')) + ').<br>' + (st.s === 'benzene' ? t('Misurato: H del benzene 7,3 ppm contro 5,3 dell\'etilene; circa 1,5 ppm vengono dalla corrente d\'anello.', 'Measured: benzene H 7.3 ppm versus 5.3 for ethylene; about 1.5 ppm come from the ring current.') : t('Misurato a −60 °C: H esterni 9,3 ppm, H interni −3,0 ppm (sotto il TMS). Il modello indovina i segni ma <b>esagera</b> circa due volte, perché gli elettroni non sono del tutto liberi. A temperatura ambiente gli H interni ed esterni si scambiano.', 'Measured at −60 °C: outer H 9.3 ppm, inner H −3.0 ppm (below TMS). The model gets the signs right but <b>overestimates</b> about twofold, because the electrons are not completely free. At room temperature inner and outer H exchange.'));
    }
    function dove(ev) { var r = cv.getBoundingClientRect(), g = geo(); metti(Math.min(8, Math.abs((ev.clientX - r.left - g.cx) / g.s)), Math.max(-4, Math.min(4, -(ev.clientY - r.top - g.cy) / g.s))); }
    var giu = false; cv.addEventListener('pointerdown', function (e) { giu = true; dove(e); }); cv.addEventListener('pointermove', function (e) { if (giu) dove(e); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { cv.addEventListener(k, function () { giu = false; }); });
    F.anima(cv, function (dt) { st.ph += dt * 0.09; dis(); return true; }); F.alRidimensiona(function () { mappa = null; dis(); }); cambia();
  }

  /* ═══ 2. VIBRAZIONI ACCOPPIATE ════════════════════════════════════════════ */
  /** autovalori e autovettori di una matrice simmetrica (Jacobi), crescenti */
  function jacobi(A) { var n = A.length, V = A.map(function (_, i) { return A.map(function (_, j) { return i === j ? 1 : 0; }); }), k, p, q, i; A = A.map(function (r) { return r.slice(); }); for (k = 0; k < 60; k++) { var off = 0; for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { off += Math.abs(A[p][q]); if (Math.abs(A[p][q]) < 1e-300) continue; var th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th); for (i = 0; i < n; i++) { var a = A[i][p], b = A[i][q]; A[i][p] = c * a - s * b; A[i][q] = s * a + c * b; } for (i = 0; i < n; i++) { a = A[p][i]; b = A[q][i]; A[p][i] = c * a - s * b; A[q][i] = s * a + c * b; } for (i = 0; i < n; i++) { a = V[i][p]; b = V[i][q]; V[i][p] = c * a - s * b; V[i][q] = s * a + c * b; } } if (off < 1e-14 * Math.abs(A[0][0] || 1)) break; } return A.map(function (r, j) { return { v: r[j], x: V.map(function (w) { return w[j]; }) }; }).sort(function (a, b) { return a.v - b.v; }); }
  /** modi longitudinali di una catena: masse (u), costanti (N/m), costante d'interazione fra molle vicine */
  function modi(m, k, k12) { var n = m.length, K = m.map(function () { return m.map(function () { return 0; }); }), i, j; function ag(a, b, f) { /* ½f·s_a·s_b con s_i = x_{i+1}−x_i */ [[a + 1, 1], [a, -1]].forEach(function (u) { [[b + 1, 1], [b, -1]].forEach(function (v) { K[u[0]][v[0]] += f * u[1] * v[1]; }); }); } k.forEach(function (f, a) { ag(a, a, f); if (k12 && a + 1 < k.length) { ag(a, a + 1, k12); ag(a + 1, a, k12); } }); var u = 1.66053907e-27; for (i = 0; i < n; i++) for (j = 0; j < n; j++) K[i][j] /= Math.sqrt(m[i] * m[j]) * u; return jacobi(K).map(function (e) { var x = e.x.map(function (z, h) { return z / Math.sqrt(m[h]); }), mx = Math.max.apply(null, x.map(Math.abs)); return { cm: Math.sqrt(Math.max(0, e.v)) / (2 * PI * 2.99792458e10), x: x.map(function (z) { return z / mx; }) }; }); }
  function fermi(E1, E2, W) { var m = (E1 + E2) / 2, d = (E1 - E2) / 2, r = Math.sqrt(d * d + W * W), c2 = r ? 0.5 * (1 + d / r) : 0.5; return { su: m + r, giu: m - r, Isu: c2, Igiu: 1 - c2 }; }
  var CASI = {
    co2: { nome: ['CO₂: O=C=O', 'CO₂: O=C=O'] }, chet: { nome: ['Due C=O separati', 'Two separated C=O'] }, fermi: { nome: ['Risonanza di Fermi (C–H aldeidico)', 'Fermi resonance (aldehyde C–H)'] }
  };
  function schedaVibra(div) {
    nota(div, 'Due vibrazioni di <b>frequenza simile</b> che condividono un atomo (o un legame) non oscillano più per conto proprio: nascono due modi collettivi, uno in fase e uno fuori fase, a frequenze diverse. Se il dipolo cambia, il modo si vede nell\'IR. Allontanando i due gruppi, l\'accoppiamento svanisce.',
      'Two vibrations of <b>similar frequency</b> sharing an atom (or a bond) no longer oscillate independently: two collective modes appear, one in phase and one out of phase, at different frequencies. If the dipole changes, the mode shows up in the IR. Moving the groups apart, the coupling vanishes.');
    var P = due(div), st = { c: 'co2', k: 1550, i: 130, n: 1, d: 0, W: 41, ph: 0 }, box = F.el('div'), cv = F.tela(P[1], 0.5), cs = F.tela(P[1], 0.42), out = F.el('div', { 'class': 'bsiFX-nota' }), M = [], R = null; P[1].appendChild(out);
    cv.setAttribute('aria-label', t('Atomi e molle che vibrano nei due modi', 'Atoms and springs vibrating in the two modes'));
    F.scelta(P[0], ['Caso', 'Case'], Object.keys(CASI).map(function (k) { return [k, CASI[k].nome]; }), st.c, function (v) { st.c = v; comandi(); }); P[0].appendChild(box);
    function nm(v) { return Math.round(v) + ' N/m'; }
    function comandi() { box.innerHTML = '';
      if (st.c === 'co2') { F.cursore(box, ['Costante di forza C=O', 'C=O force constant'], 1000, 2000, 10, st.k, function (v) { st.k = v; calc(); }, nm); F.cursore(box, ['Interazione fra i due legami', 'Interaction between the bonds'], 0, 300, 5, st.i, function (v) { st.i = v; calc(); }, nm); }
      else if (st.c === 'chet') F.cursore(box, ['Carboni fra i due C=O', 'Carbons between the C=O groups'], 0, 6, 1, st.n, function (v) { st.n = v; calc(); }, function (v) { return String(v); });
      else { F.cursore(box, ['ν(C–H) − 2δ(C–H)', 'ν(C–H) − 2δ(C–H)'], -150, 150, 2, st.d, function (v) { st.d = v; calc(); }, function (v) { return v + ' cm⁻¹'; }); F.cursore(box, ['Accoppiamento W', 'Coupling W'], 0, 80, 1, st.W, function (v) { st.W = v; calc(); }, function (v) { return v + ' cm⁻¹'; }); }
      calc(); }
    function calc() {
      if (st.c === 'fermi') { var E2 = 2782, E1 = 2782 + st.d, f = fermi(E1, E2, st.W); R = f; M = []; grafico([[f.su, f.Isu], [f.giu, f.Igiu]], 2550, 3000); out.innerHTML = t('Bande', 'Bands') + ': <b>' + Math.round(f.su) + '</b> ' + t('e', 'and') + ' <b>' + Math.round(f.giu) + ' cm⁻¹</b>, ' + t('intensità ', 'intensity ') + Math.round(100 * f.Isu) + ' : ' + Math.round(100 * f.Igiu) + '.<br>' + t('L\'armonica del piegamento C–H (2 × 1391 = 2782 cm⁻¹) da sola quasi non si vedrebbe: prende intensità dallo stiramento. Nella benzaldeide si osservano 2820 e 2738 cm⁻¹, il «doppietto di Fermi» delle aldeidi.', 'The C–H bending overtone (2 × 1391 = 2782 cm⁻¹) alone would hardly be visible: it borrows intensity from the stretch. Benzaldehyde shows 2820 and 2738 cm⁻¹, the aldehyde “Fermi doublet”.'); return; }
      var co2 = st.c === 'co2', m = co2 ? [15.995, 12, 15.995] : [15.995, 12].concat(Array(st.n).fill(14), [12, 15.995]), k = co2 ? [st.k, st.k] : [1010].concat(Array(st.n + 1).fill(450), [1010]); R = { m: m }; M = modi(m, k, co2 ? st.i : 0).slice(-2);
      /* intensità ∝ (variazione del dipolo)²: cariche −1 sull'O e +1 sul C legato */
      var car = m.map(function (z, i) { return co2 ? (i === 1 ? 2 : -1) : i === 0 || i === m.length - 1 ? -1 : i === 1 || i === m.length - 2 ? 1 : 0; }); M.forEach(function (o) { var d = 0, nn = 0; o.x.forEach(function (x, i) { d += x * car[i]; nn += m[i] * x * x; }); o.I = d * d / nn; }); var mx = Math.max(M[0].I, M[1].I) || 1; M.forEach(function (o) { o.I /= mx; });
      grafico(M.map(function (o) { return [o.cm, o.I]; }), co2 ? 1000 : 1450, co2 ? 2800 : 2050);
      out.innerHTML = M.slice().reverse().map(function (o) { return '<b>' + Math.round(o.cm) + ' cm⁻¹</b>: ' + (o.x[0] * o.x[o.x.length - 1] < 0 ? t('in fase, simmetrico', 'in phase, symmetric') : t('fuori fase, antisimmetrico', 'out of phase, antisymmetric')) + (o.I < 0.001 ? t(' — il dipolo non cambia: <b>inattivo all\'IR</b>, visibile nel Raman', ' — the dipole does not change: <b>IR inactive</b>, seen in Raman') : ''); }).join('<br>') + '<br>' + (co2 ? t('Misurati: 2349 cm⁻¹ (IR) e circa 1335 cm⁻¹ (Raman, media del doppietto di Fermi 1388/1285). Senza interazione fra i legami il rapporto sarebbe √(1 + 2m_O/m_C) = 1,91.', 'Measured: 2349 cm⁻¹ (IR) and about 1335 cm⁻¹ (Raman, mean of the 1388/1285 Fermi doublet). Without interaction between the bonds the ratio would be √(1 + 2m_O/m_C) = 1.91.') : t('Distanza fra le due bande', 'Separation of the two bands') + ': <b>' + f1(M[1].cm - M[0].cm) + ' cm⁻¹</b>. ' + t('Modello a catena rettilinea: serve a vedere la tendenza, non a prevedere uno spettro. In una catena dritta il modo simmetrico è inattivo; nelle anidridi (circa 1820 e 1750 cm⁻¹) la molecola è piegata e si vedono tutte e due le bande.', 'Straight-chain model: it shows the trend, it does not predict a spectrum. In a straight chain the symmetric mode is inactive; anhydrides (about 1820 and 1750 cm⁻¹) are bent, so both bands are seen.'));
    }
    function grafico(b, a, z) { var x = [], y = []; for (var i = 0; i <= 500; i++) { var v = a + (z - a) * i / 500, s = 0; b.forEach(function (q) { s += q[1] / (1 + Math.pow((v - q[0]) / ((z - a) * 0.008), 2)); }); x.push(v); y.push(100 - 82 * Math.min(1, s)); } F.grafico(cs, { serie: [{ x: x, y: y, col: '#38bdf8', larg: 2 }], xmin: a, xmax: z, ymin: 0, ymax: 105, invertiX: true, xl: ['numero d\'onda (cm⁻¹)', 'wavenumber (cm⁻¹)'], yl: ['trasmittanza %', 'transmittance %'], descr: t('Spettro IR calcolato dal modello', 'IR spectrum computed from the model') }); }
    function molla(q, a, b, y) { q.beginPath(); q.moveTo(a, y); for (var i = 1; i < 16; i++) q.lineTo(a + (b - a) * i / 16, y + (i % 2 ? 6 : -6)); q.lineTo(b, y); q.stroke(); }
    function dis() {
      var p = F.pennello(cv), q = p.q, W = p.W, H = p.H; q.textBaseline = 'middle';
      if (st.c === 'fermi') { var f = R, lo = 2550, hi = 3000, Y = function (e) { return H - 22 - (e - lo) / (hi - lo) * (H - 50); }, A = 0.5 + 0.5 * Math.sin(st.ph * 2.2); [[0.08, 2782 + st.d, 'ν(C–H)'], [0.72, 2782, '2δ(C–H)']].forEach(function (z) { q.strokeStyle = '#7dd3fc'; q.lineWidth = 3; q.beginPath(); q.moveTo(W * z[0], Y(z[1])); q.lineTo(W * (z[0] + 0.2), Y(z[1])); q.stroke(); q.fillStyle = '#cfe0f2'; q.font = '700 13px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText(z[2], W * (z[0] + 0.1), Y(z[1]) + 15); }); [['su', f.su, f.Isu], ['giu', f.giu, f.Igiu]].forEach(function (z) { q.strokeStyle = 'rgba(255,210,74,' + (0.35 + 0.65 * z[2]) + ')'; q.lineWidth = 2 + 4 * z[2]; q.beginPath(); q.moveTo(W * 0.4, Y(z[1])); q.lineTo(W * 0.6, Y(z[1])); q.stroke(); q.setLineDash([4, 5]); q.lineWidth = 1; q.strokeStyle = 'rgba(200,215,230,' + (0.25 + 0.35 * A) + ')'; [[0.28, 2782 + st.d, 0.4], [0.72, 2782, 0.6]].forEach(function (u) { q.beginPath(); q.moveTo(W * u[0], Y(u[1])); q.lineTo(W * u[2], Y(z[1])); q.stroke(); }); q.setLineDash([]); q.fillStyle = '#ffd24a'; q.textAlign = 'center'; q.fillText(Math.round(z[1]) + ' cm⁻¹', W * 0.5, Y(z[1]) + (z[0] === 'su' ? -13 : 15)); }); return; }
      M.slice().reverse().forEach(function (o, r) { var y = H * (r ? 0.76 : 0.3), n = o.x.length, passo = (W - 90) / (n - 1), amp = Math.min(26, passo * 0.28), s = Math.sin(st.ph * o.cm / 330), X = o.x.map(function (x, i) { return 45 + i * passo + x * amp * s; }); q.strokeStyle = '#8fb3d9'; q.lineWidth = 2; for (var i = 0; i < n - 1; i++) molla(q, X[i], X[i + 1], y); X.forEach(function (x, i) { var O = R.m[i] > 15, raggioA = O ? 17 : 14; q.fillStyle = O ? '#c2413b' : '#3b4a5e'; q.beginPath(); q.arc(x, y, raggioA, 0, 7); q.fill(); q.fillStyle = '#fff'; q.font = '700 12px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText(O ? 'O' : R.m[i] > 13 ? 'CH₂' : 'C', x, y + 1); var v = o.x[i] * 24; if (Math.abs(v) > 3) { q.strokeStyle = '#ffd24a'; q.beginPath(); q.moveTo(x, y - 25); q.lineTo(x + v, y - 25); q.lineTo(x + v - 5 * Math.sign(v), y - 29); q.moveTo(x + v, y - 25); q.lineTo(x + v - 5 * Math.sign(v), y - 21); q.stroke(); q.strokeStyle = '#8fb3d9'; } }); q.textAlign = 'left'; q.fillStyle = o.I < 0.001 ? '#9fb1c6' : '#7ee787'; q.fillText(Math.round(o.cm) + ' cm⁻¹' + (o.I < 0.001 ? t(' · inattivo IR', ' · IR inactive') : ' · IR'), 10, y + 34); });
    }
    F.anima(cv, function (dt) { st.ph += dt; dis(); return true; }); F.alRidimensiona(function () { calc(); dis(); }); comandi();
  }

  var DV = globale.BSIDispenseVive; if (DV) { var ult = DV.schede.pop(); DV.schede.push({ nome: ['🧲 Corrente d\'anello', '🧲 Ring current'], costruisci: schedaAnello }, { nome: ['〰️ Vibrazioni accoppiate', '〰️ Coupled vibrations'], costruisci: schedaVibra }); if (ult) DV.schede.push(ult); }
  globale.BSIDispenseCampi = { spostamento: spostamento, cerchio: cerchio, annulene: annulene, esagono: esagono, idrogeni: idrogeni, modi: modi, fermi: fermi, jacobi: jacobi };
})(typeof window !== 'undefined' ? window : globalThis);
