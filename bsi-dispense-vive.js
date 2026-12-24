/* ═══════════════════════════════════════════════════════════════════════════
   bsi-dispense-vive.js — le parti delle dispense che mancavano, in movimento
   BioSpecInfo · © Samuele Pio Provenzano

   Quattro schede per 📐 Metodi Fisici:
   · 📡 Impulso e FID: l'impulso inclina la magnetizzazione, che precede e
     rilassa; il segnale raccolto è la FID, la sua trasformata è lo spettro.
   · 🔁 OH che scambia: etanolo anidro in DMSO-d₆ (accoppia) e con scambio veloce
     (non accoppia più), fino all'aggiunta di D₂O.
   · 🪞 Topicità: il test di marcatura fatto davvero, H per H, con il conto dei segnali.
   · ⚖️ Isotopi: il gruppo di picchi M, M+1, M+2… dalla formula, e gli ioni che
     curvano nel settore magnetico con raggi diversi.

   FORMULE
   Mxy(t) = M₀·senθ·e^(−t/T₂) ; Mz(t) = M₀·[1 − (1−cosθ)·e^(−t/T₁)]
   larghezza a metà altezza = 1/(π·T₂)
   scambio a salti casuali: S = G/(1 − k·G), G = Σ pⱼ/(i(ω−ωⱼ) + k + R₂)
   m/z = e·B²·r²/(2V)
   Abbondanze isotopiche: valori rappresentativi IUPAC.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, tt = F.tt, PI = Math.PI;
  function f1(v, d) { return v.toFixed(d == null ? 1 : d).replace('.', t(',', '.')); }
  function nota(p, it, en) { var d = F.el('div', { 'class': 'bsiFX-nota' }); d.innerHTML = t(it, en); p.appendChild(d); return d; }
  function due(div) { var g = F.el('div', { 'class': 'bsiFX-griglia' }), a = F.el('div', { 'class': 'bsiFX-pannello' }), b = F.el('div', { style: 'min-width:0' }); g.appendChild(a); g.appendChild(b); div.appendChild(g); return [a, b]; }

  /* ═══ 1. IMPULSO E FID ════════════════════════════════════════════════════ */
  function magnetizzazione(theta, T1, T2, tempo) { return { xy: Math.sin(theta) * Math.exp(-tempo / T2), z: 1 - (1 - Math.cos(theta)) * Math.exp(-tempo / T1) }; }
  /** FID di due segnali (Hz) e spettro reale per trasformata diretta */
  function fid(offs, T2, theta, durata, n) { var x = [], re = [], im = []; for (var i = 0; i < n; i++) { var s = i * durata / n, a = 0, b = 0; offs.forEach(function (o) { var e = o[1] * Math.sin(theta) * Math.exp(-s / T2); a += e * Math.cos(2 * PI * o[0] * s); b += e * Math.sin(2 * PI * o[0] * s); }); x.push(s); re.push(a); im.push(b); } return { x: x, re: re, im: im }; }
  /** `acc` (facoltativo) = {k, s}: si sommano solo i punti nuovi rispetto alla chiamata precedente */
  function trasformata(f, nu, fino, acc) { var n = Math.min(f.x.length, fino == null ? f.x.length : fino), dt = f.x[1] - f.x[0], i0 = acc && acc.s && acc.k <= n ? acc.k : 0, vecchi = i0 ? acc.s : null, somme = nu.map(function (v, j) { var s = vecchi ? vecchi[j] : 0; for (var i = i0; i < n; i++) { var a = 2 * PI * v * f.x[i], p = i ? 1 : 0.5; s += p * (f.re[i] * Math.cos(a) + f.im[i] * Math.sin(a)); } return s; }); if (acc) { acc.k = n; acc.s = somme; } return somme.map(function (v) { return v * dt; }); }
  function schedaFID(div) {
    nota(div, 'Un impulso inclina la magnetizzazione <b>M</b> di un angolo θ. Tolto l\'impulso, la componente nel piano precede e si spegne con T₂, mentre lungo z ricresce con T₁. La bobina registra la <b>FID</b>; la trasformata di Fourier la converte nello spettro. Più a lungo si acquisisce, meglio si separano le righe. (Frequenze viste nel riferimento rotante; tempi rallentati.)',
      'A pulse tips the magnetisation <b>M</b> by an angle θ. After the pulse the in-plane component precesses and dies out with T₂, while along z it recovers with T₁. The coil records the <b>FID</b>; the Fourier transform turns it into the spectrum. The longer the acquisition, the better lines are resolved. (Frequencies in the rotating frame; slowed down.)');
    var P = due(div), st = { th: 90, T1: 1.2, T2: 0.35, d: 6, x: 0 }, cv = F.tela(P[1], 0.62), cF = F.tela(P[1], 0.36), cS = F.tela(P[1], 0.42), out = F.el('div', { 'class': 'bsiFX-nota' }), dur = 1.6, N = 420, D = null, nu = [], i; P[1].appendChild(out);
    for (i = 0; i <= 260; i++) nu.push(-4 + 24 * i / 260);
    cv.setAttribute('aria-label', t('Vettore magnetizzazione dopo l\'impulso', 'Magnetisation vector after the pulse'));
    F.cursore(P[0], ['Angolo dell\'impulso θ', 'Pulse angle θ'], 0, 180, 5, st.th, function (v) { st.th = v; calc(); }, function (v) { return v + '°'; });
    F.cursore(P[0], ['T₂ (perdita di fase)', 'T₂ (dephasing)'], 0.05, 1.2, 0.05, st.T2, function (v) { st.T2 = v; if (st.T1 < v) st.T1 = v; calc(); }, function (v) { return f1(v, 2) + ' s'; });
    F.cursore(P[0], ['T₁ (ritorno all\'equilibrio)', 'T₁ (return to equilibrium)'], 0.2, 3, 0.1, st.T1, function (v) { st.T1 = Math.max(v, st.T2); calc(); }, function (v) { return f1(v) + ' s'; });
    F.cursore(P[0], ['Distanza fra i due segnali', 'Separation of the two signals'], 0.5, 10, 0.5, st.d, function (v) { st.d = v; calc(); }, function (v) { return f1(v) + ' Hz'; });
    function calc() { D = fid([[5, 1], [5 + st.d, 0.7]], st.T2, st.th * PI / 180, dur, N); st.acc = { k: 0, s: null }; st.x = 0; dis(); }
    function dis() {
      var th = st.th * PI / 180, imp = Math.min(1, st.x / 0.25), s = Math.max(0, st.x - 0.25), m = magnetizzazione(th, st.T1, st.T2, s), xy, z, fase = 0;
      if (imp < 1) { xy = Math.sin(th * imp); z = Math.cos(th * imp); } else { xy = m.xy; z = m.z; fase = 2 * PI * 1.4 * s; }
      var p = F.pennello(cv), q = p.q, R = Math.min(p.W * 0.3, p.H * 0.36), cx = p.W * 0.5, cy = p.H * 0.56, inc = 0.38;
      function pro(a, b, c) { return [cx + (a * 0.94 - b * 0.34) * R, cy - c * R + (a * 0.34 + b * 0.94) * R * inc]; }
      q.strokeStyle = '#244463'; q.lineWidth = 1.2; q.beginPath(); for (i = 0; i <= 60; i++) { var a = i / 60 * 2 * PI, u = pro(Math.cos(a), Math.sin(a), 0); if (i) q.lineTo(u[0], u[1]); else q.moveTo(u[0], u[1]); } q.stroke(); q.beginPath(); q.arc(cx, cy, R, 0, 7); q.stroke();
      function asse(a, b, c, n) { var u = pro(a, b, c), o = pro(0, 0, 0); q.strokeStyle = '#3b5f82'; q.beginPath(); q.moveTo(o[0], o[1]); q.lineTo(u[0], u[1]); q.stroke(); q.fillStyle = '#9fb1c6'; q.font = '700 13px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText(n, u[0], u[1] - 6); }
      asse(0, 0, 1.28, 'z  (B₀)'); asse(1.28, 0, 0, 'x′'); asse(0, 1.28, 0, 'y′');
      /* scia della punta */
      q.strokeStyle = 'rgba(255,210,74,.55)'; q.lineWidth = 1.6; q.beginPath(); for (i = 0; i <= 90; i++) { var ss = st.x * i / 90, X, Z, f0 = 0; if (ss < 0.25) { X = Math.sin(th * ss / 0.25); Z = Math.cos(th * ss / 0.25); } else { var mm = magnetizzazione(th, st.T1, st.T2, ss - 0.25); X = mm.xy; Z = mm.z; f0 = 2 * PI * 1.4 * (ss - 0.25); } var w = pro(X * Math.sin(f0), X * Math.cos(f0), Z); if (i) q.lineTo(w[0], w[1]); else q.moveTo(w[0], w[1]); } q.stroke();
      var o = pro(0, 0, 0), e = pro(xy * Math.sin(fase), xy * Math.cos(fase), z), an = Math.atan2(e[1] - o[1], e[0] - o[0]); q.strokeStyle = q.fillStyle = '#ffd24a'; q.lineWidth = 4; q.beginPath(); q.moveTo(o[0], o[1]); q.lineTo(e[0], e[1]); q.stroke(); q.beginPath(); q.moveTo(e[0] + 9 * Math.cos(an), e[1] + 9 * Math.sin(an)); q.lineTo(e[0] - 7 * Math.cos(an - 0.7), e[1] - 7 * Math.sin(an - 0.7)); q.lineTo(e[0] - 7 * Math.cos(an + 0.7), e[1] - 7 * Math.sin(an + 0.7)); q.fill();
      q.textAlign = 'left'; q.font = '700 13px system-ui,sans-serif'; q.fillText(imp < 1 ? t('impulso B₁ acceso', 'B₁ pulse on') : t('si ascolta: t = ', 'listening: t = ') + f1(s, 2) + ' s', 10, 20);
      var k = Math.max(2, Math.min(N, Math.round(s / dur * N)));
      F.grafico(cF, { serie: [{ x: D.x.slice(0, k), y: D.re.slice(0, k), col: '#5eead4', larg: 1.4 }], xmin: 0, xmax: dur, ymin: -1.8, ymax: 1.8, xl: ['tempo (s)', 'time (s)'], yl: ['FID', 'FID'], descr: t('Segnale nel tempo (FID)', 'Time-domain signal (FID)') });
      var y = trasformata(D, nu, k, st.acc); F.grafico(cS, { serie: [{ x: nu, y: y, col: '#38bdf8', larg: 1.8 }], xmin: -4, xmax: 20, ymin: Math.min(-0.05, Math.min.apply(null, y)), ymax: Math.max(0.12, Math.max.apply(null, y) * 1.1), invertiX: true, xl: ['frequenza (Hz)', 'frequency (Hz)'], yl: ['intensità', 'intensity'], descr: t('Spettro: trasformata della FID raccolta finora', 'Spectrum: transform of the FID collected so far') });
      out.innerHTML = 'Mz = ' + f1(z, 2) + ' · Mxy = ' + f1(xy, 2) + ' · ' + t('larghezza di riga', 'line width') + ' = 1/(πT₂) = <b>' + f1(1 / (PI * st.T2), 2) + ' Hz</b>' + (st.th === 180 ? '<br>' + t('A 180° M è capovolta: nessun segnale nel piano (così si misura T₁).', 'At 180° M is inverted: no in-plane signal (this is how T₁ is measured).') : st.th === 0 ? '<br>' + t('Senza impulso non c\'è segnale.', 'Without a pulse there is no signal.') : '');
    }
    F.anima(cv, function (dt) { if (st.x < dur + 0.25) { st.x += dt * 0.28; dis(); } else { st.x += dt * 0.28; if (st.x > dur + 0.9) st.x = 0; } return true; }, { ricomincia: function () { st.x = 0; } });
    F.alRidimensiona(dis); calc();
  }

  /* ═══ 2. OH CHE SCAMBIA ═══════════════════════════════════════════════════ */
  /** righe [[Hz, peso]] con scambio a salti casuali di velocità k (s⁻¹) */
  function saltiCasuali(nu, righe, k, r2) { var gr = 0, gi = 0, tot = righe.reduce(function (s, r) { return s + r[1]; }, 0); righe.forEach(function (r) { var a = r2 + k, b = 2 * PI * (nu - r[0]), d = a * a + b * b; gr += r[1] / tot * a / d; gi -= r[1] / tot * b / d; }); var dr = 1 - k * gr, di = -k * gi; return tot * (gr * dr + gi * di) / (dr * dr + di * di); }
  var ETOH = { CH3: 1.06, CH2: 3.44, OH: 4.35, J1: 7, J2: 5.1 };
  function spettroEtanolo(nuHz, mhz, k, d2o) {
    return nuHz.map(function (v) {
      var s = 0, r2 = PI * 0.9, j, q4 = [1, 3, 3, 1], t3 = [1, 2, 1];
      for (j = 0; j < 3; j++) s += saltiCasuali(v, [[ETOH.CH3 * mhz + (j - 1) * ETOH.J1, t3[j] * 3 / 4]], 0, r2);
      for (j = 0; j < 4; j++) { var c = ETOH.CH2 * mhz + (j - 1.5) * ETOH.J1, p = q4[j] * 2 / 8; s += d2o ? saltiCasuali(v, [[c, p]], 0, r2) : saltiCasuali(v, [[c - ETOH.J2 / 2, p / 2], [c + ETOH.J2 / 2, p / 2]], k, r2); }
      if (!d2o) s += saltiCasuali(v, t3.map(function (w, i) { return [ETOH.OH * mhz + (i - 1) * ETOH.J2, w / 4]; }), k, r2);
      return s;
    });
  }
  function schedaOH(div) {
    nota(div, 'Etanolo in DMSO-<i>d</i>₆ <b>anidro</b>: l\'OH resta a lungo sulla stessa molecola e si accoppia con il CH₂ (OH tripletto, CH₂ quartetto di doppietti). Una traccia di acido o di acqua, come succede spesso in CDCl₃, fa saltare il protone da una molecola all\'altra: quando gli scambi superano di molto J, l\'accoppiamento <b>sparisce</b>. Con D₂O l\'OH diventa OD e il suo segnale non c\'è più.',
      'Ethanol in <b>dry</b> DMSO-<i>d</i>₆: the OH stays long enough on one molecule to couple with CH₂ (OH triplet, CH₂ quartet of doublets). A trace of acid or water, common in CDCl₃, makes the proton hop between molecules: when exchange is much faster than J the coupling <b>vanishes</b>. With D₂O the OH becomes OD and its signal is gone.');
    var P = due(div), st = { lk: -1, mhz: 300, d2o: false, va: false, dir: 1 }, c1 = F.tela(P[1], 0.42), c2 = F.tela(P[1], 0.42), out = F.el('div', { 'class': 'bsiFX-nota' }), cK; P[1].appendChild(out);
    cK = F.cursore(P[0], ['Velocità di scambio k', 'Exchange rate k'], -1, 4, 0.05, st.lk, function (v) { st.lk = v; st.va = false; dis(); }, function (v) { return testoK(v); });
    F.bottone(P[0], ['▶ Aggiungi poco a poco acido', '▶ Add acid little by little'], function () { st.va = !st.va; });
    F.bottone(P[0], ['💧 D₂O: sì / no', '💧 D₂O: on / off'], function () { st.d2o = !st.d2o; dis(); });
    function testoK(v) { var k = Math.pow(10, v); return (k < 10 ? f1(k) : Math.round(k)) + ' s⁻¹'; }
    function zona(cv, c, titolo) { var x = [], i; for (i = 0; i <= 700; i++) x.push(c * st.mhz - 24 + 48 * i / 700); var y = spettroEtanolo(x, st.mhz, Math.pow(10, st.lk), st.d2o); F.grafico(cv, { serie: [{ x: x.map(function (v) { return v / st.mhz; }), y: y, col: '#38bdf8', larg: 1.9 }], ymin: 0, ymax: c === ETOH.OH ? 0.2 : 0.17, xmin: x[0] / st.mhz, xmax: x[700] / st.mhz, invertiX: true, xl: titolo, yl: ['intensità', 'intensity'], descr: tt(titolo) }); }
    function dis() { zona(c1, ETOH.OH, ['OH · δ (ppm), 300 MHz', 'OH · δ (ppm), 300 MHz']); zona(c2, ETOH.CH2, ['CH₂ · δ (ppm), 300 MHz', 'CH₂ · δ (ppm), 300 MHz']); var k = Math.pow(10, st.lk); out.innerHTML = st.d2o ? t('<b>Con D₂O</b>: niente OH, e il CH₂ è un quartetto semplice (7 Hz).', '<b>With D₂O</b>: no OH, and CH₂ is a plain quartet (7 Hz).') : 'k = <b>' + testoK(st.lk) + '</b>, J(H,OH) = 5,1 Hz → '.replace(',', t(',', '.')) + (k < 3 ? t('scambio lento: l\'accoppiamento si vede.', 'slow exchange: coupling is visible.') : k < 60 ? t('scambio intermedio: segnali larghi.', 'intermediate exchange: broad signals.') : t('scambio veloce: OH singoletto, CH₂ quartetto.', 'fast exchange: OH singlet, CH₂ quartet.')); }
    F.anima(c1, function (dt) { if (!st.va) return true; st.lk += st.dir * dt * 0.7; if (st.lk > 3.9) st.dir = -1; if (st.lk < -0.95) st.dir = 1; cK.value = st.lk; var b = cK.parentNode.querySelector('b'); if (b) b.textContent = testoK(st.lk); dis(); return true; });
    F.alRidimensiona(dis); dis();
  }

  /* ═══ 3. ISOTOPI E SETTORE MAGNETICO ══════════════════════════════════════ */
  var ISO = { H: [[1, 0.999885], [2, 0.000115]], C: [[12, 0.9893], [13, 0.0107]], N: [[14, 0.99636], [15, 0.00364]], O: [[16, 0.99757], [17, 0.00038], [18, 0.00205]], F: [[19, 1]], Si: [[28, 0.92223], [29, 0.04685], [30, 0.03092]], P: [[31, 1]], S: [[32, 0.9499], [33, 0.0075], [34, 0.0425], [36, 0.0001]], Cl: [[35, 0.7576], [37, 0.2424]], Br: [[79, 0.5069], [81, 0.4931]], I: [[127, 1]], B: [[10, 0.199], [11, 0.801]] };
  function leggiFormula(f) { var o = {}, resto = String(f).replace(/[₀-₉]/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'.indexOf(c); }).replace(/\s/g, '').replace(/([A-Z][a-z]?)(\d*)/g, function (_, e, n) { if (!ISO[e]) return '?'; o[e] = (o[e] || 0) + (n === '' ? 1 : +n); return ''; }); return resto || !Object.keys(o).length ? null : o; }
  /** distribuzione isotopica: {massa nominale: probabilità} */
  function isotopi(f) { var o = typeof f === 'string' ? leggiFormula(f) : f; if (!o) return null; var d = { 0: 1 }; Object.keys(o).forEach(function (e) { for (var k = 0; k < o[e]; k++) { var n = {}; Object.keys(d).forEach(function (m) { if (d[m] < 1e-9) return; ISO[e].forEach(function (i) { var z = +m + i[0]; n[z] = (n[z] || 0) + d[m] * i[1]; }); }); d = n; } }); return d; }
  function picchi(f, min) { var d = isotopi(f); if (!d) return null; var mx = Math.max.apply(null, Object.keys(d).map(function (k) { return d[k]; })); return Object.keys(d).map(Number).sort(function (a, b) { return a - b; }).map(function (m) { return { m: m, I: 100 * d[m] / mx }; }).filter(function (p) { return p.I >= (min == null ? 0.1 : min); }); }
  /** raggio della traiettoria (m): m/z in u, B in tesla, V in volt */
  function raggio(mz, B, V) { return Math.sqrt(2 * mz * 1.66053907e-27 * V / 1.602176634e-19) / B; }
  var ESEMPI = [['C6H5Cl', 'clorobenzene', 'chlorobenzene'], ['C2H5Br', 'bromoetano', 'bromoethane'], ['CH2Cl2', 'diclorometano', 'dichloromethane'], ['CHBr3', 'bromoformio', 'bromoform'], ['CH3I', 'iodometano', 'iodomethane'], ['C4H4S', 'tiofene', 'thiophene'], ['C4H12Si', 'tetrametilsilano', 'tetramethylsilane'], ['C27H46O', 'colesterolo', 'cholesterol'], ['C6H4BrCl', 'bromoclorobenzene', 'bromochlorobenzene']];
  function schedaIsotopi(div) {
    nota(div, 'Ogni elemento è una miscela di isotopi, quindi lo ione molecolare è un <b>gruppo</b> di picchi. M+1 viene quasi tutto dal ¹³C (≈ 1,1 % per carbonio); M+2 forte vuol dire Cl (3:1), Br (1:1) o S (≈ 4,5 %). Sopra: gli ioni accelerati da V entrano nel campo B e curvano con raggio r = √(2(m/z)V/e)/B; i più pesanti curvano meno. All\'uscita la differenza è minuscola: il riquadro la ingrandisce.',
      'Every element is a mixture of isotopes, so the molecular ion is a <b>cluster</b> of peaks. M+1 is almost all ¹³C (≈ 1.1 % per carbon); a strong M+2 means Cl (3:1), Br (1:1) or S (≈ 4.5 %). Above: ions accelerated by V enter the field B and bend with radius r = √(2(m/z)V/e)/B; heavier ions bend less. At the exit the difference is tiny: the inset magnifies it.');
    var P = due(div), st = { f: 'C6H5Cl', B: 1, V: 6000 }, inp, cv = F.tela(P[1], 0.6), cb = F.tela(P[1], 0.45), out = F.el('div', { 'class': 'bsiFX-nota' }), pk = [], ioni = [], acc = 0; P[1].appendChild(out);
    F.scelta(P[0], ['Esempio', 'Example'], ESEMPI.map(function (e) { return [e[0], [e[1] + ' · ' + e[0], e[2] + ' · ' + e[0]]]; }), st.f, function (v) { st.f = v; inp.value = v; calc(); });
    inp = F.el('input', { type: 'text', value: st.f, 'aria-label': t('Formula bruta', 'Molecular formula'), style: 'width:100%;min-height:42px;border-radius:8px;border:1px solid #34506f;background:#0f172a;color:#f8fafc;padding:6px 10px;font:600 1rem system-ui,sans-serif;margin:6px 0' }); inp.addEventListener('input', function () { st.f = inp.value; calc(); }); P[0].appendChild(inp);
    F.cursore(P[0], ['Campo magnetico B', 'Magnetic field B'], 0.4, 1.6, 0.02, st.B, function (v) { st.B = v; calc(); }, function (v) { return f1(v, 2) + ' T'; });
    F.cursore(P[0], ['Tensione V', 'Voltage V'], 2000, 10000, 100, st.V, function (v) { st.V = v; calc(); }, function (v) { return f1(v / 1000) + ' kV'; });
    cv.setAttribute('aria-label', t('Ioni nel settore magnetico', 'Ions in the magnetic sector'));
    function calc() {
      var p = picchi(st.f, 0.1); if (!p) { out.innerHTML = t('Formula non letta. Elementi ammessi: ', 'Formula not read. Allowed elements: ') + Object.keys(ISO).join(', ') + '.'; return; } pk = p; ioni = [];
      var M = 0, o = leggiFormula(st.f); Object.keys(o).forEach(function (e) { M += o[e] * ISO[e].slice().sort(function (a, b) { return b[1] - a[1]; })[0][0]; });
      F.grafico(cb, { barre: pk.map(function (x) { return { x: x.m, y: x.I, col: x.m === M ? '#ffd24a' : '#38bdf8', larg: 5 }; }), xmin: Math.min(pk[0].m, M) - 2, xmax: pk[pk.length - 1].m + 2, ymin: 0, ymax: 108, xl: ['m/z', 'm/z'], yl: ['intensità (%)', 'intensity (%)'], descr: t('Gruppo isotopico', 'Isotope cluster') });
      out.innerHTML = 'M = <b>' + M + '</b> · ' + pk.slice(0, 7).map(function (x) { return x.m + ': <b>' + f1(x.I) + '%</b> (r = ' + f1(raggio(x.m, st.B, st.V) * 100, 2) + ' cm)'; }).join(' · ') + (o.C ? '<br>' + t('stima rapida di M+1', 'quick estimate of M+1') + ': 1,08 × '.replace(',', t(',', '.')) + o.C + ' = ' + f1(1.0816 * o.C) + '%' + (o.S ? ' + 0,8 × '.replace(',', t(',', '.')) + o.S : '') : '');
      dis();
    }
    function dis() {
      var p = F.pennello(cv), q = p.q, W = p.W, H = p.H, x0 = W * 0.2, y0 = H * 0.86; if (!pk.length) return;
      var rif = raggio(pk[0].m, 1, 6000), sc = Math.min(H * 0.3, W * 0.42) / rif;   /* scala fissa: B e V cambiano davvero il raggio */
      q.fillStyle = 'rgba(56,120,190,.16)'; q.fillRect(x0, 8, W - x0 - 8, H - 16); q.fillStyle = '#5d86b3'; q.font = '700 12px system-ui,sans-serif'; q.textAlign = 'right'; q.fillText('B ⊙ ' + f1(st.B, 2) + ' T', W - 14, 24);
      for (var gx = x0 + 24; gx < W - 14; gx += 44) for (var gy = 44; gy < H - 14; gy += 44) { q.beginPath(); q.arc(gx, gy, 1.5, 0, 7); q.fill(); }
      q.strokeStyle = '#f5c451'; q.lineWidth = 3; q.beginPath(); q.moveTo(x0 - 6, y0 - 26); q.lineTo(x0 - 6, y0 - 6); q.moveTo(x0 - 6, y0 + 6); q.lineTo(x0 - 6, y0 + 26); q.stroke(); q.fillStyle = '#c9d3df'; q.textAlign = 'left'; q.fillText(t('sorgente', 'source'), 6, y0 - 12);
      pk.slice(0, 6).forEach(function (k, i) { var r = raggio(k.m, st.B, st.V) * sc; q.strokeStyle = 'hsla(' + (190 - i * 32) + ',85%,65%,' + (0.25 + 0.5 * k.I / 100) + ')'; q.lineWidth = 1.4; q.beginPath(); for (var a = 0; a <= PI; a += 0.05) { var X = x0 + r * Math.sin(a), Y = y0 - r + r * Math.cos(a); if (a) q.lineTo(X, Y); else q.moveTo(X, Y); } q.stroke(); });
      /* all'uscita le tracce distano pochi decimi di millimetro: una lente le allarga, e dice di quanto */
      var lim = pk.slice(0, 6), y1 = y0 - 2 * raggio(lim[0].m, st.B, st.V) * sc; if (y1 > 6 && lim.length > 1) { var pd = 2 * (raggio(lim[1].m, st.B, st.V) - raggio(lim[0].m, st.B, st.V)) / (lim[1].m - lim[0].m) * sc, ing = Math.max(1, Math.round(15 / pd)), lx = W - 92, ly = H * 0.3 + 6 * 8; q.fillStyle = 'rgba(4,14,28,.92)'; q.strokeStyle = '#5eead4'; q.lineWidth = 1.3; q.beginPath(); q.rect(lx - 14, ly - 118, 96, 138); q.fill(); q.stroke(); q.setLineDash([3, 4]); q.beginPath(); q.moveTo(x0, y1); q.lineTo(lx - 14, ly - 50); q.stroke(); q.setLineDash([]); q.textAlign = 'left'; q.fillStyle = '#5eead4'; q.fillText(t('uscita ×', 'exit ×') + ing, lx - 6, ly - 102); lim.forEach(function (k, i) { var yy = ly - (k.m - lim[0].m) * pd * ing; q.fillStyle = 'hsl(' + (190 - i * 32) + ',85%,68%)'; q.fillRect(lx - 6, yy - 2, 4 + 34 * k.I / 100, 4); q.fillText(String(k.m), lx + 42, yy + 4); }); }
      ioni.forEach(function (n) { var r = raggio(pk[n.i].m, st.B, st.V) * sc, X, Y; if (n.s < 0) { X = x0 + n.s; Y = y0; } else { var a = n.s / r; X = x0 + r * Math.sin(a); Y = y0 - r + r * Math.cos(a); } q.fillStyle = 'hsl(' + (190 - n.i * 32) + ',90%,68%)'; q.beginPath(); q.arc(X, Y, 3, 0, 7); q.fill(); });
    }
    F.anima(cv, function (dt) { if (!pk.length) return true; acc += dt * 34; var tot = 0, lim = pk.slice(0, 6); lim.forEach(function (k) { tot += k.I; }); while (acc > 1) { acc--; var u = Math.random() * tot, i = 0; while (i < lim.length - 1 && u > lim[i].I) { u -= lim[i].I; i++; } ioni.push({ i: i, s: -cv.clientWidth * 0.2 }); } var sc = Math.min(cv.clientHeight * 0.3, cv.clientWidth * 0.42) / raggio(pk[0].m, 1, 6000); ioni.forEach(function (n) { n.s += dt * 260; }); ioni = ioni.filter(function (n) { return n.s < PI * raggio(pk[n.i].m, st.B, st.V) * sc; }); dis(); return true; });
    F.alRidimensiona(calc); calc();
  }

  /* ═══ 4. TOPICITA': IL TEST DI MARCATURA ══════════════════════════════════
     Si sostituisce un H alla volta con D, si scrive la molecola in forma canonica
     e si confronta: identiche = omotopici; una l'immagine speculare dell'altra =
     enantiotopici; altrimenti diastereotopici (stesso atomo) o diversi.
     Due H omotopici o enantiotopici danno un solo segnale (solvente achirale). */
  function specchio(x) { return x.replace(/@+/g, function (c) { return c === '@' ? '@@' : '@'; }); }
  function topicita(R, smiles) {
    var m0 = R.get_mol(smiles); if (!m0) return null; var mb = m0.get_molblock(), tag = JSON.parse(m0.get_stereo_tags()); m0.delete();
    var ign = (tag.CIP_atoms || []).filter(function (x) { return /\?/.test(x[1]); }).map(function (x) { return x[0]; }), ez = (tag.CIP_bonds || []).filter(function (x) { return /\?/.test(x[2]); }).length;
    if (ign.length > 1 || ez) return { incerto: ign.length + ez };
    var rg = mb.split('\n'), nA = +rg[3].slice(0, 3), nB = +rg[3].slice(3, 6), at = [], lg = [], i;
    var coda = rg.slice(4 + nA + nB).filter(function (x) { return x.trim() && !/M {2}END/.test(x); });
    for (i = 0; i < nA; i++) { var ra = rg[4 + i]; at.push({ r: ra, x: +ra.slice(0, 10), y: +ra.slice(10, 20), el: ra.slice(31, 34).trim(), v: [] }); }
    for (i = 0; i < nB; i++) { var rb = rg[4 + nA + i], b = [+rb.slice(0, 3) - 1, +rb.slice(3, 6) - 1, +rb.slice(6, 9), +rb.slice(9, 12) || 0]; lg.push(b); at[b[0]].v.push([b[1], b[2]]); at[b[1]].v.push([b[0], b[2]]); }
    /* un solo centro non dichiarato: un enantiomero vale l'altro, se ne sceglie uno */
    /* due CH di un anello con un sostituente e senza cunei: cis e trans sono molecole diverse, va detto quale */
    function inAnello(c) { return at[c].v.some(function (z) { var vis = {}, pila = [z[0]]; vis[c] = 1; while (pila.length) { var k = pila.pop(); if (vis[k]) continue; vis[k] = 1; at[k].v.forEach(function (w) { if (w[0] !== c && !vis[w[0]]) pila.push(w[0]); }); } return at[c].v.some(function (w) { return w[0] !== z[0] && vis[w[0]]; }); }); }
    var amb = at.filter(function (q, c) { return q.el === 'C' && q.v.length === 3 && q.v.every(function (z) { return z[1] === 1; }) && !lg.some(function (z) { return (z[0] === c || z[1] === c) && z[3]; }) && inAnello(c); }).length; if (amb > 1) return { incerto: amb };
    /* anche un carbonio che NON è stereogenico può diventarlo dopo la marcatura (il C centrale di
       BrCH₂–CHBr–CH₂Br): se la sua geometria non è fissata, due diastereoisomeri sembrano uguali.
       Si dà quindi un cuneo a ogni sp³ con tre o più sostituenti che non ne ha già uno. */
    at.forEach(function (q, c) { if (ign.indexOf(c) < 0 && (q.v.length < 3 || q.v.some(function (z) { return z[1] !== 1; }) || q.el !== 'C' || lg.some(function (z) { return z[0] === c && z[3]; }))) return; var L = lg.filter(function (z) { return (z[0] === c || z[1] === c) && !z[3] && z[2] === 1; }).sort(function (x, y) { return at[x[0] === c ? x[1] : x[0]].v.length - at[y[0] === c ? y[1] : y[0]].v.length; }), z = L[0]; if (!z) return; if (z[1] === c) { z[1] = z[0]; z[0] = c; } z[3] = 1; });
    function nuovo(c, ang, w) {
      var a = at[c], o = [rg[0], rg[1], rg[2], String(nA + 1).padStart(3) + String(nB + 1).padStart(3) + '  0  0  0  0  0  0  0  0999 V2000'].concat(at.map(function (z) { return z.r; }));
      o.push((a.x + 1.5 * Math.cos(ang)).toFixed(4).padStart(10) + (a.y + 1.5 * Math.sin(ang)).toFixed(4).padStart(10) + '    0.0000 H   0  0  0  0  0  0  0  0  0  0  0  0');
      lg.forEach(function (z) { o.push(String(z[0] + 1).padStart(3) + String(z[1] + 1).padStart(3) + String(z[2]).padStart(3) + String(z[3]).padStart(3)); });
      o.push(String(c + 1).padStart(3) + String(nA + 1).padStart(3) + '  1' + String(w).padStart(3)); return o.concat(coda, ['M  ISO  1' + String(nA + 1).padStart(4) + '   2', 'M  END', '']).join('\n');
    }
    function can(x) { var q = R.get_mol(x); if (!q) return ''; var z = q.get_smiles(); q.delete(); return z; }
    /* idrogeni di ogni atomo: dalla differenza di massa fra la molecola con e senza H sarebbe indiretto; RDKit li dà nel JSON */
    var mj = R.get_mol(smiles), H = [], js = JSON.parse(mj.get_json()), def = (js.defaults && js.defaults.atom) || {}; mj.delete(); js.molecules[0].atoms.forEach(function (a) { H.push(a.impHs != null ? a.impHs : def.impHs || 0); });
    var siti = [];
    at.forEach(function (a, c) {
      if (!H[c]) return; var ang = a.v.map(function (z) { return Math.atan2(at[z[0]].y - a.y, at[z[0]].x - a.x); }), lib = 0;
      if (ang.length) { var so = ang.slice().sort(function (x, y) { return x - y; }), gm = -1; so.forEach(function (x, k) { var n = k + 1 < so.length ? so[k + 1] : so[0] + 2 * PI; if (n - x > gm) { gm = n - x; lib = x + gm / 2; } }); }
      var dop = a.v.filter(function (z) { return z[1] === 2; }).length, ter = a.el === 'C' && dop === 1 && a.v.length === 1, sp3 = a.el === 'C' && H[c] === 2 && a.v.length === 2 && !dop;
      function met(ang2, w, n) { var x = can(nuovo(c, ang2, w)); siti.push({ a: c, n: n, s: x, mb: nuovo(c, ang2, w) }); }
      if (sp3) { met(lib, 1, 1); met(lib, 6, 1); } else if (ter && H[c] === 2) { met(ang[0] + 2 * PI / 3, 0, 1); met(ang[0] - 2 * PI / 3, 0, 1); } else met(lib, 0, H[c]);
    });
    /* classi: stesso canonico, oppure speculare */
    var classi = []; siti.forEach(function (z) { var sp = can(specchio(z.s)), k = classi.filter(function (q) { return q.s === z.s || q.s === sp; })[0]; if (!k) { k = { s: z.s, n: 0, atomi: [] }; classi.push(k); } k.n += z.n; if (k.atomi.indexOf(z.a) < 0) k.atomi.push(z.a); z.k = classi.indexOf(k); z.sp = sp; });
    var coppie = []; for (i = 0; i < siti.length - 1; i++) if (siti[i].a === siti[i + 1].a) coppie.push({ a: siti[i].a, i: i, tipo: siti[i].s === siti[i + 1].s ? 'omo' : siti[i].sp === siti[i + 1].s ? 'enantio' : 'diastereo' });
    return { siti: siti, classi: classi, coppie: coppie, scelto: ign.length };
  }
  var TIPO = { omo: ['omotopici', 'homotopic', '#7ee787', 'molecole identiche', 'identical molecules'], enantio: ['enantiotopici', 'enantiotopic', '#7dd3fc', 'immagini speculari: un solo segnale in solvente achirale', 'mirror images: one signal in an achiral solvent'], diastereo: ['diastereotopici', 'diastereotopic', '#fbbf24', 'diastereoisomeri: due segnali diversi, che di solito si accoppiano fra loro', 'diastereomers: two different signals, usually coupled to each other'] };
  var MOL = [['CCCl', 'cloroetano', 'chloroethane'], ['CC(C)Cl', '2-cloropropano', '2-chloropropane'], ['CCC', 'propano', 'propane'], ['C[C@@H](O)CC', '(R)-butan-2-olo', '(R)-butan-2-ol'], ['C1CCO1', 'ossetano', 'oxetane'], ['CC=C', 'propene', 'propene'], ['CC(C)=C', '2-metilpropene', '2-methylpropene'], ['CCO', 'etanolo', 'ethanol'], ['BrCC(Br)CBr', '1,2,3-tribromopropano', '1,2,3-tribromopropane'], ['CC1CO1', 'propilene ossido', 'propylene oxide'], ['Cc1ccc(Cl)cc1', '4-clorotoluene', '4-chlorotoluene'], ['CCC(OCC)OCC', '1,1-dietossipropano', '1,1-diethoxypropane']];
  function schedaTopicita(div) {
    nota(div, '<b>Test di marcatura</b>: si sostituisce prima un H, poi l\'altro, con D, e si confrontano le due molecole. Identiche → omotopici; speculari → enantiotopici; diastereoisomeri → diastereotopici. Qui il confronto è fatto davvero, sulle strutture canoniche. Il conto dei segnali vale con rotazione libera dei legami semplici e solvente achirale; segnali diversi possono comunque sovrapporsi.',
      '<b>Labelling test</b>: replace first one H, then the other, by D and compare the two molecules. Identical → homotopic; mirror images → enantiotopic; diastereomers → diastereotopic. The comparison is really done here, on canonical structures. The signal count assumes free rotation about single bonds and an achiral solvent; different signals may still overlap.');
    var P = due(div), st = { s: MOL[3][0], q: 0, f: 0 }, inp, palco = F.el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center' }), out = F.el('div', { 'class': 'bsiFX-nota', 'aria-live': 'polite' }), lista = F.el('div'), T = null, imm = [], timer = 0;
    F.scelta(P[0], ['Molecola', 'Molecule'], MOL.map(function (m) { return [m[0], [m[1], m[2]]]; }), st.s, function (v) { st.s = v; inp.value = v; calc(); });
    inp = F.el('input', { type: 'text', value: st.s, 'aria-label': 'SMILES', style: 'width:100%;min-height:42px;border-radius:8px;border:1px solid #34506f;background:#0f172a;color:#f8fafc;padding:6px 10px;font:600 1rem system-ui,sans-serif;margin:6px 0;box-sizing:border-box' }); P[0].appendChild(inp); F.bottone(P[0], ['🪞 Fai il test', '🪞 Run the test'], function () { st.s = inp.value.trim(); calc(); });
    P[0].appendChild(lista); P[1].appendChild(palco); var dida = F.el('div', { 'class': 'bsiFX-nota', style: 'min-height:1.6em;text-align:center' }); P[1].appendChild(dida); P[1].appendChild(out);
    function figura(R, mb, col) { var m = R.get_mol(mb), d = F.el('div', { style: 'flex:1 1 240px;max-width:340px;background:#f8fafc;border-radius:12px;border:4px solid ' + col + ';transition:transform .6s,opacity .6s' }); if (m) { d.innerHTML = m.get_svg_with_highlights(JSON.stringify({ width: 300, height: 210, atoms: [], bonds: [] })); var g = d.querySelector('svg'); if (g) { g.setAttribute('viewBox', '0 0 300 210'); g.removeAttribute('width'); g.removeAttribute('height'); g.style.cssText = 'width:100%;height:auto;display:block'; } m.delete(); } return d; }
    function mostra() {
      palco.innerHTML = ''; dida.textContent = ''; st.f = 0; var R = globale.__rdkit; if (!T || !T.coppie.length) return; var c = T.coppie[st.q], k = TIPO[c.tipo]; imm = [figura(R, T.siti[c.i].mb, k[2]), figura(R, T.siti[c.i + 1].mb, k[2])]; imm.forEach(function (d) { palco.appendChild(d); });
      out.innerHTML = '<b style="color:' + k[2] + '">' + t(k[0], k[1]) + '</b>: ' + t(k[3], k[4]) + '.<br>' + t('Segnali ¹H attesi', 'Expected ¹H signals') + ': <b>' + T.classi.length + '</b> (' + T.classi.map(function (z) { return z.n + ' H'; }).join(', ') + ')' + (T.scelto ? '<br>' + t('Il centro stereogenico non era indicato: ho usato uno dei due enantiomeri (il risultato è lo stesso).', 'The stereocentre was not specified: one enantiomer was used (the result is the same).') : '');
    }
    function calc() {
      if (!globale.__rdkit) { out.textContent = t('carico il motore chimico…', 'loading the chemistry engine…'); if (globale.bsiLoadRDKit) globale.bsiLoadRDKit(function () { if (globale.__rdkit) calc(); else out.textContent = t('Motore chimico non disponibile.', 'Chemistry engine not available.'); }); return; }
      try { T = topicita(globale.__rdkit, st.s); } catch (e) { T = null; } lista.innerHTML = ''; palco.innerHTML = ''; st.q = 0;
      if (!T) { out.textContent = t('SMILES non letto.', 'SMILES not read.'); return; } if (T.incerto) { out.textContent = t('Indica la configurazione (@, @@, / o \\) di tutti i centri e doppi legami: diastereoisomeri diversi danno spettri diversi.', 'Specify the configuration (@, @@, / or \\) of all centres and double bonds: different diastereomers give different spectra.'); T = null; return; }
      T.coppie.forEach(function (c, i) { var k = TIPO[c.tipo]; F.bottone(lista, ['CH₂ ' + (i + 1) + ': ' + k[0], 'CH₂ ' + (i + 1) + ': ' + k[1]], function () { st.q = i; mostra(); }); });
      if (T.coppie.length) mostra(); else out.innerHTML = t('Nessun CH₂ da confrontare. Segnali ¹H attesi', 'No CH₂ to compare. Expected ¹H signals') + ': <b>' + T.classi.length + '</b> (' + T.classi.map(function (z) { return z.n + ' H'; }).join(', ') + ')';
    }
    /* la seconda molecola si ribalta sullo specchio: per gli enantiotopici è il gesto che le fa combaciare */
    var fermo = false; try { fermo = globale.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
    timer = setInterval(function () { if (!div.isConnected) { clearInterval(timer); return; } if (!div.offsetParent || !T || !T.coppie.length || fermo || !imm[1]) return; st.f = !st.f; var en = T.coppie[st.q].tipo === 'enantio'; imm[1].style.transform = st.f && en ? 'scaleX(-1)' : ''; dida.textContent = !en ? '' : st.f ? t('🪞 Vista allo specchio, la seconda molecola è uguale alla prima.', '🪞 Seen in a mirror, the second molecule equals the first.') : t('Le due molecole marcate non sono sovrapponibili.', 'The two labelled molecules are not superimposable.'); }, 2600);
    calc();
  }

  var V = globale.BSIMeccanismiVivi;
  globale.BSIDispenseVive = {
    magnetizzazione: magnetizzazione, fid: fid, trasformata: trasformata, topicita: topicita, saltiCasuali: saltiCasuali, spettroEtanolo: spettroEtanolo, ETOH: ETOH, isotopi: isotopi, picchi: picchi, raggio: raggio, leggiFormula: leggiFormula,
    schede: [
      { nome: ['📡 Impulso e FID', '📡 Pulse & FID'], costruisci: schedaFID },
      { nome: ['🔁 OH che scambia', '🔁 Exchanging OH'], costruisci: schedaOH },
      { nome: ['⚖️ Isotopi', '⚖️ Isotopes'], costruisci: schedaIsotopi },
      { nome: ['🪞 Topicità', '🪞 Topicity'], costruisci: schedaTopicita }
    ].concat(V ? [{ nome: ['💥 Frammentazioni vive', '💥 Living fragmentations'], costruisci: V.scheda('ms') }] : [])
  };
})(typeof window !== 'undefined' ? window : globalThis);
