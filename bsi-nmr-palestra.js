/* ═══════════════════════════════════════════════════════════════════════════
   bsi-nmr-palestra.js — la palestra di NMR dentro 📐 Metodi Fisici
   BioSpecInfo · © Samuele Pio Provenzano

   CHE COSA AGGIUNGE (e che prima non c'era)
   · Multipletti: diagramma ad albero e metodo di Mann, con esercizi generati.
   · Spin veri: lo spettro di un sistema di spin 1/2 calcolato diagonalizzando
     l'hamiltoniana (non con la regola n+1): effetto tetto, AB, ABX, AA′BB′.
   · Scambio dinamico: la forma di riga di due siti che si scambiano
     (Bloch–McConnell), dalla separazione alla coalescenza.
   · APT in 3D: perché C e CH₂ stanno da una parte e CH e CH₃ dall'altra.
   · Elucidazione: diciannove composti da riconoscere, più tre problemi con i numeri.

   LE FORMULE
   H = Σ νᵢ·Izᵢ + Σ Jᵢⱼ·(Iᵢ·Iⱼ)   (in Hz)
   Righe: Δm = ±1, intensità |⟨f|ΣI⁺|i⟩|². H conserva m, quindi si diagonalizza
   a blocchi: il blocco più grande, con 7 spin, è 35×35.
   APT: S = Σ pₖ·cos(2π·Δₖ·τ) = cosⁿ(πJτ) per un carbonio con n idrogeni.
   Scambio: S(ν) = Re[ p·(i(Ω−ν) + R₂ + K)⁻¹·1 ], coalescenza a k = πΔν/√2.

   I DATI
   Spostamenti, J, m/z e bande sono valori sperimentali arrotondati. Gli spettri
   disegnati sono RICALCOLATI qui da quei numeri: non sono riproduzioni di
   spettri altrui, e il modulo lo dichiara.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, tt = F.tt, PI = Math.PI;

  /* ═══ 1. CALCOLO ══════════════════════════════════════════════════════════ */

  /** autovalori e autovettori (colonne di V) di una matrice simmetrica: Jacobi */
  function jacobi(A) {
    var n = A.length, a = A.map(function (r) { return r.slice(); }), V = [], i, j, p, q, k;
    for (i = 0; i < n; i++) { V.push([]); for (j = 0; j < n; j++) V[i].push(i === j ? 1 : 0); }
    for (var giro = 0; giro < 60; giro++) {
      var fuori = 0; for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) fuori += a[p][q] * a[p][q];
      if (fuori < 1e-18) break;
      for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-14) continue;
        var th = (a[q][q] - a[p][p]) / (2 * a[p][q]), u = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(u * u + 1), s = u * c, x, y;
        for (k = 0; k < n; k++) { x = a[k][p]; y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
        for (k = 0; k < n; k++) { x = a[p][k]; y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
        for (k = 0; k < n; k++) { x = V[k][p]; y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
      }
    }
    return { val: a.map(function (r, m) { return r[m]; }), vec: V };
  }

  /* gruppi [{d: ppm, n: quanti nuclei equivalenti}] e J fra gruppi → spin singoli */
  function espandi(gruppi, J) {
    var sp = [], g;
    gruppi.forEach(function (x, i) { for (g = 0; g < (x.n || 1); g++) sp.push({ d: x.d, g: i }); });
    return { spin: sp, J: function (i, j) { var a = sp[i].g, b = sp[j].g; return a === b ? 0 : ((J[a] && J[a][b]) || (J[b] && J[b][a]) || 0); } };
  }

  function fondi(righe, tol) {
    righe.sort(function (a, b) { return a.hz - b.hz; });
    var out = [];
    righe.forEach(function (r) {
      var u = out[out.length - 1];
      if (u && r.hz - u.hz < tol) { u.hz = (u.hz * u.I + r.hz * r.I) / (u.I + r.I); u.I += r.I; } else out.push({ hz: r.hz, I: r.I });
    });
    return out;
  }

  /** Spettro esatto. Ritorna righe {hz, I} con ΣI = numero di nuclei. */
  function esatto(gruppi, J, mhz) {
    var E = espandi(gruppi, J), N = E.spin.length, tot = 1 << N, blocchi = [], pos = [], s, i, j;
    if (N > 8) return null;
    for (i = 0; i <= N; i++) blocchi.push([]);
    for (s = 0; s < tot; s++) { var su = 0; for (i = 0; i < N; i++) if (s >> i & 1) su++; pos[s] = blocchi[su].length; blocchi[su].push(s); }
    var sol = blocchi.map(function (B) {
      var H = B.map(function () { return B.map(function () { return 0; }); });
      B.forEach(function (st, r) {
        for (i = 0; i < N; i++) {
          var mi = (st >> i & 1) ? 0.5 : -0.5; H[r][r] += E.spin[i].d * mhz * mi;
          for (j = i + 1; j < N; j++) {
            var Jij = E.J(i, j); if (!Jij) continue;
            var mj = (st >> j & 1) ? 0.5 : -0.5; H[r][r] += Jij * mi * mj;
            if (mi !== mj) H[r][pos[st ^ (1 << i) ^ (1 << j)]] += Jij / 2;
          }
        }
      });
      return jacobi(H);
    });
    var righe = [], norma = Math.pow(2, N - 1);
    for (var k = 0; k < N; k++) {
      var b0 = blocchi[k], b1 = blocchi[k + 1], S0 = sol[k], S1 = sol[k + 1];
      for (var a = 0; a < b0.length; a++) {
        var v = b1.map(function () { return 0; });
        b0.forEach(function (st, r) { var c = S0.vec[r][a]; if (c) for (i = 0; i < N; i++) if (!(st >> i & 1)) v[pos[st | (1 << i)]] += c; });
        for (var b = 0; b < b1.length; b++) {
          var amp = 0; for (i = 0; i < b1.length; i++) amp += S1.vec[i][b] * v[i];
          var I = amp * amp / norma; if (I > 1e-11) righe.push({ hz: S1.val[b] - S0.val[a], I: I });
        }
      }
    }
    return fondi(righe, 0.02);
  }

  function pascal(n) { var r = [1]; for (var i = 0; i < n; i++) { var s = [1]; for (var k = 1; k < r.length; k++) s.push(r[k - 1] + r[k]); s.push(1); r = s; } return r; }

  /** Multipletto del primo ordine: Js = [[J, quanti nuclei], …] → righe {hz, I} centrate in 0 */
  function multipletto(Js) {
    var r = [{ hz: 0, I: 1 }];
    Js.forEach(function (x) {
      var J = Math.abs(x[0]), c = pascal(x[1]), n = [];
      r.forEach(function (l) { c.forEach(function (p, k) { n.push({ hz: l.hz + (k - x[1] / 2) * J, I: l.I * p }); }); });
      r = fondi(n, 0.02);
    });
    return r;
  }
  /** lo stesso spettro di `esatto`, ma con la regola n+1 */
  function primoOrdine(gruppi, J, mhz) {
    var out = [];
    gruppi.forEach(function (g, i) {
      var Js = []; gruppi.forEach(function (h, j) { var v = i === j ? 0 : ((J[i] && J[i][j]) || (J[j] && J[j][i]) || 0); if (v) Js.push([v, h.n || 1]); });
      var m = multipletto(Js), s = m.reduce(function (a, l) { return a + l.I; }, 0);
      m.forEach(function (l) { out.push({ hz: g.d * mhz + l.hz, I: l.I * (g.n || 1) / s }); });
    });
    return fondi(out, 0.02);
  }

  /** Metodo di Mann: dalle righe alle costanti. Ogni passo toglie la J più piccola
      (la distanza fra le prime due righe) e riscrive il multipletto senza di essa. */
  function mann(righe, tol) {
    tol = tol || 0.15;
    var r = righe.map(function (l) { return { hz: l.hz, I: l.I }; }).sort(function (a, b) { return a.hz - b.hz; }), unita = r[0].I, passi = [], Js = [];
    r.forEach(function (l) { l.I = Math.round(l.I / unita); });
    var tot = r.reduce(function (s, l) { return s + l.I; }, 0), n = Math.log(tot) / Math.LN2;
    if (Math.abs(n - Math.round(n)) > 1e-9) return null;
    passi.push({ righe: r.map(function (l) { return { hz: l.hz, I: l.I }; }), J: null });
    while (r.length > 1) {
      /* una prima riga di intensità > 1 non è possibile: le due J più piccole uguali danno 1,2,… */
      var J = r[1].hz - r[0].hz, w = r.map(function (l) { return { hz: l.hz, I: l.I }; }), nuove = [];
      for (var i = 0; i < w.length; i++) {
        if (w[i].I < 1) continue;
        var m = null; for (var k = i + 1; k < w.length; k++) if (Math.abs(w[k].hz - w[i].hz - J) < tol) { m = w[k]; break; }
        if (!m || m.I < w[i].I) return null;
        nuove.push({ hz: (w[i].hz + m.hz) / 2, I: w[i].I }); m.I -= w[i].I; w[i].I = 0;
      }
      r = nuove; Js.push(J); passi.push({ righe: r.map(function (l) { return { hz: l.hz, I: l.I }; }), J: J });
    }
    return { n: Math.round(n), J: Js.sort(function (a, b) { return b - a; }), passi: passi };
  }

  var SIGLE = ['s', 'd', 't', 'q', 'quint', 'sest', 'sett'];
  function raggruppaJ(Js, tol) { var g = []; Js.slice().sort(function (a, b) { return b - a; }).forEach(function (J) { var u = g[g.length - 1]; if (u && Math.abs(u[0] - J) < (tol || 0.2)) u[1]++; else g.push([J, 1]); }); return g; }
  function sigla(Js) { return raggruppaJ(Js).map(function (x) { return SIGLE[x[1]] || ('m' + (x[1] + 1)); }).join('') || 's'; }

  /** Scambio fra due siti (kAB = k·pB·2, kBA = k·pA·2: con pA = pB le due costanti valgono k). ν in Hz. */
  function scambio(nu, nuA, nuB, k, pA, r2) {
    pA = pA == null ? 0.5 : pA; var pB = 1 - pA, kA = 2 * k * pB, kB = 2 * k * pA, w = 2 * PI;
    /* M = [[a, −kB],[−kA, d]], a = r2 + kA + iw(nu−nuA), d = r2 + kB + iw(nu−nuB); S = Re Σ M⁻¹ p */
    var ar = r2 + kA, ai = w * (nu - nuA), dr = r2 + kB, di = w * (nu - nuB);
    var Dr = ar * dr - ai * di - kA * kB, Di = ar * di + ai * dr;
    var Nr = (dr + kA) * pA + (ar + kB) * pB, Ni = di * pA + ai * pB;
    return (Nr * Dr + Ni * Di) / (Dr * Dr + Di * Di);
  }
  function coalescenza(dnu) { return PI * Math.abs(dnu) / Math.SQRT2; }
  var KB = 1.380649e-23, HP = 6.62607015e-34, RG = 8.314462618;
  function eyring(dG, T) { return KB * T / HP * Math.exp(-dG * 1000 / (RG * T)); }
  function tCoalescenza(dG, dnu) { var a = 100, b = 800, k = coalescenza(dnu); for (var i = 0; i < 60; i++) { var m = (a + b) / 2; if (eyring(dG, m) < k) a = m; else b = m; } return (a + b) / 2; }

  /** segnale APT di un CHn dopo il ritardo τ (s) */
  function apt(n, J, tau) { return Math.pow(Math.cos(PI * J * tau), n); }

  function curva(righe, xs, larg) {   /* somma di lorentziane, larghezza a metà altezza in Hz */
    var g = larg / 2, g2 = g * g;
    return xs.map(function (x) { var s = 0; for (var i = 0; i < righe.length; i++) { var d = x - righe[i].hz; if (d < 60 && d > -60) s += righe[i].I * g2 / (d * d + g2); } return s; });
  }
  function assi(a, b, n) { var x = []; for (var i = 0; i <= n; i++) x.push(a + (b - a) * i / n); return x; }
  function f1(v, d) { return v.toFixed(d == null ? 1 : d).replace('.', F.t(',', '.')); }

  function stile() {
    if (document.getElementById('bsiNP-stile')) return; var s = document.createElement('style'); s.id = 'bsiNP-stile';
    s.textContent = '.bsiNP-ris{background:#0a1628;border:1px solid #1a3050;border-radius:10px;padding:10px 12px;margin:8px 0;color:#dfe8f2;font:500 .88rem/1.55 system-ui,sans-serif;overflow-wrap:anywhere}.bsiNP-ris b{color:#fff}.bsiNP-ris table{border-collapse:collapse;width:100%;font-size:.8rem;margin:5px 0}.bsiNP-ris td,.bsiNP-ris th{border:1px solid #1a3050;padding:3px 6px;text-align:left}.bsiNP-ris th,.bsiNP-ris td:last-child{white-space:nowrap}.bsiNP-ris th{color:#9fe7ff;background:#0b2036}' +
      '.bsiNP-scelte{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:8px 0}.bsiNP-scelte button{min-height:44px;border-radius:10px;border:1px solid #2a4a6e;background:#0a1b2e;color:#e6eef7;font:600 .82rem system-ui,sans-serif;padding:8px;cursor:pointer}.bsiNP-scelte button.si{border-color:#34d399;background:#0f3a2a}.bsiNP-scelte button.no{border-color:#f87171;background:#3a1518}.bsiNP-scelte .mol{display:block;background:#fff;border-radius:7px;margin-bottom:5px;overflow:hidden}.bsiNP-scelte .mol svg{display:block;width:100%;height:auto}' +
      '.bsiNP-ok{color:#6ee7b7;font-weight:700}.bsiNP-ko{color:#fca5a5;font-weight:700}.bsiNP-num{min-height:40px;width:7.5em;border-radius:8px;border:1px solid #34506f;background:#0f172a;color:#f8fafc;padding:4px 8px;font:600 1rem system-ui,sans-serif}.bsiNP-3d{position:relative;border-radius:12px;overflow:hidden;background:#03060d;min-height:220px}';
    document.head.appendChild(s);
  }
  function ris(padre) { var d = F.el('div', { 'class': 'bsiNP-ris', 'aria-live': 'polite' }); padre.appendChild(d); return d; }
  function nota(padre, it, en) { var d = F.el('div', { 'class': 'bsiFX-nota' }); d.innerHTML = t(it, en); padre.appendChild(d); return d; }

  /* ═══ 2. SCHEDA — multipletti: albero e Mann ══════════════════════════════ */
  /* albero: livelli[k] = righe dopo k accoppiamenti, dal più grande */
  function livelli(Js) { var out = [[{ hz: 0, I: 1 }]], acc = []; Js.forEach(function (x) { acc.push(x); out.push(multipletto(acc)); }); return out; }

  function disegnaAlbero(cv, Js, avanz, conAlbero) {
    var p = F.pennello(cv), q = p.q, W = p.W, H = p.H, L = livelli(Js), ult = L[L.length - 1], max = Math.max.apply(null, ult.map(function (r) { return Math.abs(r.hz); }).concat([4])) * 1.18;
    var X = function (hz) { return W / 2 - hz / max * (W / 2 - 14); }, hA = conAlbero ? H * 0.5 : 8, passo = L.length > 1 ? (hA - 34) / (L.length - 1) : 0;
    q.font = '600 11px system-ui,sans-serif'; q.textAlign = 'center';
    if (conAlbero) for (var k = 0; k < L.length; k++) {
      var y = 14 + k * passo, vis = Math.max(0, Math.min(1, avanz - k + 1)); if (k && vis <= 0) break;
      if (k) {
        var J = Js[k - 1][0], n = Js[k - 1][1];
        L[k - 1].forEach(function (r) { for (var m = 0; m <= n; m++) { var x1 = X(r.hz), x2 = X(r.hz + (m - n / 2) * J); q.strokeStyle = 'rgba(94,234,212,.55)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x1, y - passo + 9); q.lineTo(x1 + (x2 - x1) * vis, y - passo + 9 + (passo - 9) * vis); q.stroke(); } });
        q.fillStyle = '#ffd24a'; q.textAlign = 'left'; q.fillText('J = ' + f1(J) + ' Hz × ' + n, 6, y - passo / 2 + 8); q.textAlign = 'center';
      }
      if (vis >= 1 || !k) L[k].forEach(function (r) { q.strokeStyle = '#e6fffb'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(X(r.hz), y); q.lineTo(X(r.hz), y + 9); q.stroke(); if (L[k].length < 13) { q.fillStyle = '#9fb1c6'; q.fillText(String(Math.round(r.I)), X(r.hz), y - 2); } });
    }
    if (conAlbero && avanz < L.length - 1) return;
    var base = H - 24, alt = base - hA - 14, xs = assi(-max, max, Math.round(W)), ys = curva(ult, xs, 0.9), ym = Math.max.apply(null, ys);
    q.strokeStyle = '#38bdf8'; q.lineWidth = 1.8; q.beginPath(); xs.forEach(function (x, i) { var a = X(x), b = base - ys[i] / ym * alt; if (i) q.lineTo(a, b); else q.moveTo(a, b); }); q.stroke();
    q.strokeStyle = '#34465f'; q.lineWidth = 1; q.beginPath(); q.moveTo(8, base + 2); q.lineTo(W - 8, base + 2); q.stroke();
    var st = max > 24 ? 10 : max > 12 ? 5 : 2; q.fillStyle = '#8494a8';
    for (var h = -Math.floor(max / st) * st; h <= max; h += st) { q.beginPath(); q.moveTo(X(h), base + 2); q.lineTo(X(h), base + 6); q.stroke(); q.fillText(String(h), X(h), base + 18); }
    q.textAlign = 'right'; q.fillText('Hz', W - 6, base - 6);
  }

  function tabellaMann(M) {
    var h = '<table><tr><th>' + t('Passo', 'Step') + '</th><th>' + t('Righe rimaste (posizione in Hz : intensità)', 'Remaining lines (position in Hz : intensity)') + '</th><th>J</th></tr>';
    M.passi.forEach(function (p, i) { h += '<tr><td>' + i + '</td><td>' + p.righe.map(function (r) { return f1(r.hz) + ' : ' + r.I; }).join(' &nbsp; ') + '</td><td>' + (p.J == null ? '—' : f1(p.J) + ' Hz') + '</td></tr>'; });
    return h + '</table>';
  }

  function schedaMultipletti(div) {
    stile();
    nota(div, 'Un multipletto del primo ordine nasce applicando gli accoppiamenti uno alla volta: <b>il diagramma ad albero</b> li applica, il <b>metodo di Mann</b> li toglie. La somma delle intensità, con la riga esterna posta a 1, vale 2ⁿ: n è il numero di nuclei che accoppiano. Vale solo se Δν ≫ J: per gli altri casi vedi «Spin veri».',
      'A first-order multiplet arises by applying the couplings one at a time: the <b>tree diagram</b> applies them, <b>Mann\'s method</b> removes them. With the outer line set to 1, the intensities add up to 2ⁿ, where n is the number of coupled nuclei. It holds only if Δν ≫ J: otherwise see “Real spins”.');
    var g = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), des = F.el('div', { style: 'min-width:0' }); g.appendChild(pan); g.appendChild(des); div.appendChild(g);
    var st = { J: [12, 7, 2], n: [2, 3, 0], av: 9 }, cv = F.tela(des, 0.85), out = ris(des), A = null;
    cv.setAttribute('aria-label', t('Diagramma ad albero e multipletto', 'Tree diagram and multiplet'));
    function Js() { var o = []; st.J.forEach(function (J, i) { if (st.n[i]) o.push([J, st.n[i]]); }); return o.sort(function (a, b) { return b[0] - a[0]; }); }
    function disegna() { disegnaAlbero(cv, Js(), st.av, true); }
    function agg() {
      var j = Js(), m = multipletto(j), piatti = []; j.forEach(function (x) { for (var i = 0; i < x[1]; i++) piatti.push(x[0]); });
      var M = m.length > 1 ? mann(m) : null, tot = m.reduce(function (s, r) { return s + r.I; }, 0);
      out.innerHTML = '<b>' + sigla(piatti) + '</b> · ' + m.length + ' ' + t('righe', 'lines') + ' · Σ I = ' + tot + ' = 2<sup>' + piatti.length + '</sup> · ' + t('larghezza totale', 'total width') + ' ΣJ = ' + f1(piatti.reduce(function (a, b) { return a + b; }, 0)) + ' Hz' +
        (M ? '<br><b>' + t('Metodo di Mann', 'Mann\'s method') + '</b>' + tabellaMann(M) : '');
      st.av = 9; disegna();
    }
    [0, 1, 2].forEach(function (i) {
      F.cursore(pan, ['J' + '₁₂₃'.charAt(i) + ' (Hz)', 'J' + '₁₂₃'.charAt(i) + ' (Hz)'], 1, 18, 0.5, st.J[i], function (v) { st.J[i] = v; agg(); }, function (v) { return f1(v) + ' Hz'; });
      F.cursore(pan, ['Nuclei che accoppiano con questa J', 'Nuclei coupling with this J'], 0, 4, 1, st.n[i], function (v) { st.n[i] = v; agg(); });
    });
    F.bottone(pan, ['▶ Fai crescere l\'albero', '▶ Grow the tree'], function () { st.av = 0; if (A) A.riprendi(); });
    A = F.anima(cv, function (dt) { var fine = Js().length; if (st.av >= fine) { disegna(); return true; } st.av += dt * 0.8; if (st.av >= fine) st.av = 9; disegna(); return true; }, { ricomincia: function () { st.av = 0; } });
    F.alRidimensiona(disegna); agg();

    /* esercizi */
    var E = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(E);
    E.appendChild(F.el('h4', { style: 'margin:4px 0;color:#5eead4', testo: t('Esercizio: leggi il multipletto', 'Exercise: read the multiplet') }));
    var ce = F.tela(E, 0.42), scelte = F.el('div', { 'class': 'bsiNP-scelte' }), esito = ris(E), cor = null, fatte = 0, giuste = 0;
    ce.setAttribute('aria-label', t('Multipletto da riconoscere', 'Multiplet to identify')); E.insertBefore(scelte, esito);
    function etich(j) { return sigla([].concat.apply([], j.map(function (x) { return pascal(x[1]).slice(1).map(function () { return x[0]; }); }))) + ' — J = ' + j.map(function (x) { return f1(x[0]); }).join(' / ') + ' Hz'; }
    function nuovo() {
      cor = generaEsercizio(Math.random); var opz = [cor].concat(distrattori(cor)); for (var i = opz.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), x = opz[i]; opz[i] = opz[k]; opz[k] = x; }
      disegnaAlbero(ce, cor, 9, false); scelte.innerHTML = ''; var m = multipletto(cor);
      esito.innerHTML = '<b>' + t('Righe', 'Lines') + '</b> (Hz : I): ' + m.map(function (r) { return f1(r.hz) + ' : ' + Math.round(r.I); }).join(' &nbsp; ');
      opz.forEach(function (o) { var b = F.el('button', { type: 'button', testo: etich(o) }); b.onclick = function () { if (scelte.dataset.fatto === '1') return; scelte.dataset.fatto = '1'; fatte++; var ok = o === cor; if (ok) giuste++; b.className = ok ? 'si' : 'no'; [].forEach.call(scelte.children, function (c, i) { if (opz[i] === cor) c.className = 'si'; });
        esito.innerHTML = '<span class="bsiNP-' + (ok ? 'ok' : 'ko') + '">' + (ok ? t('✓ Giusto', '✓ Correct') : t('✗ No: era ', '✗ No: it was ') + etich(cor)) + '</span> · ' + giuste + '/' + fatte + tabellaMann(mann(m)); }; scelte.appendChild(b); });
      scelte.dataset.fatto = '0';
    }
    F.bottone(E, ['Nuovo multipletto', 'New multiplet'], nuovo); F.alRidimensiona(function () { if (cor) disegnaAlbero(ce, cor, 9, false); }); nuovo();
  }
  function generaEsercizio(rnd) {
    for (var giro = 0; giro < 400; giro++) {
      var ng = 1 + Math.floor(rnd() * 3), j = [], tot = 0;
      for (var i = 0; i < ng; i++) { var n = 1 + Math.floor(rnd() * 3); tot += n; j.push([Math.round((1.5 + rnd() * 14) * 2) / 2, n]); }
      j.sort(function (a, b) { return b[0] - a[0]; });
      var ok = tot >= 2 && tot <= 5; for (i = 1; i < j.length; i++) if (j[i - 1][0] - j[i][0] < 1.5) ok = false;
      if (!ok) continue;
      var m = multipletto(j); for (i = 1; i < m.length; i++) if (m[i].hz - m[i - 1].hz < 1) ok = false;
      if (!ok) continue;
      var M = mann(m), g = M && raggruppaJ(M.J); if (g && g.length === j.length && g.every(function (x, k) { return Math.abs(x[0] - j[k][0]) < 0.05 && x[1] === j[k][1]; })) return j;
    }
    return [[12, 2], [7, 3]];
  }
  function distrattori(c) {
    var firma = function (j) { return JSON.stringify(j); }, visti = {}, out = []; visti[firma(c)] = 1;
    var prova = [c.length > 1 ? c.map(function (x, i) { return [x[0], c[c.length - 1 - i][1]]; }) : [[c[0][0], c[0][1] + 1]], c.map(function (x, i) { return i ? x : [x[0], x[1] === 3 ? 2 : x[1] + 1]; }), c.map(function (x, i) { return i === c.length - 1 ? [x[0], x[1] === 1 ? 2 : x[1] - 1] : x; }),
      c.map(function (x, i) { return i ? x : [x[0] + 2.5, x[1]]; }), c.map(function (x, i) { return i ? x : [x[0] + 4, x[1]]; }), c.map(function (x, i) { return i ? x : [x[0] + 5.5, x[1]]; })];
    prova.forEach(function (j) { var f = firma(j); if (out.length < 3 && !visti[f]) { visti[f] = 1; out.push(j); } });
    return out;
  }

  /* ═══ 3. SCHEDA — spin veri ═══════════════════════════════════════════════ */
  var SISTEMI = [
    { id: 'ab', nome: ['Due protoni: da AX ad AB', 'Two protons: from AX to AB'], libero: true, mhz: 100, g: [{ d: 3.1, n: 1 }, { d: 2.9, n: 1 }], J: [[0, 12]], nota: ['Abbassa il campo o avvicina i due δ: le righe interne crescono e le esterne spariscono (effetto tetto). A Δν = 0 resta un singoletto: due nuclei equivalenti accoppiano, ma l\'accoppiamento non si vede.', 'Lower the field or bring the two δ closer: inner lines grow and outer lines fade (roof effect). At Δν = 0 a singlet remains: equivalent nuclei do couple, but the coupling is invisible.'] },
    { id: 'ciclo', nome: ['CH₂Cl diastereotopici (AB vero)', 'Diastereotopic CH₂Cl (a real AB)'], mhz: 300, g: [{ d: 3.997, n: 1 }, { d: 3.963, n: 1 }], J: [[0, 11.6]], nota: ['1,1-Dibromo-2,2-bis(clorometil)ciclopropano. Il piano dell\'anello scambia i due CH₂Cl fra loro, ma nessun elemento di simmetria scambia i due H dello stesso CH₂Cl: sono diastereotopici e danno un AB. I due H dell\'anello sono invece scambiati dal piano (enantiotopici) e danno un singoletto a 1,84 ppm.', '1,1-Dibromo-2,2-bis(chloromethyl)cyclopropane. The ring plane swaps the two CH₂Cl groups, but no symmetry element swaps the two H of one CH₂Cl: they are diastereotopic and give an AB. The ring H are swapped by the plane (enantiotopic) and give a singlet at 1.84 ppm.'] },
    { id: 'epo', nome: ['Stirene ossido (tre protoni dell\'epossido)', 'Styrene oxide (three epoxide protons)'], mhz: 300, g: [{ d: 3.87, n: 1 }, { d: 3.16, n: 1 }, { d: 2.81, n: 1 }], J: [[0, 4.1, 2.6], [0, 0, 5.5]], nota: ['Negli epossidi ³J cis (4,1 Hz) supera ³J trans (2,6 Hz), al contrario degli alcheni; la geminale vale 5,5 Hz. A 300 MHz è un AMX, a 60 MHz si deforma.', 'In epoxides ³J cis (4.1 Hz) exceeds ³J trans (2.6 Hz), the opposite of alkenes; the geminal one is 5.5 Hz. At 300 MHz it is an AMX, at 60 MHz it distorts.'] },
    { id: 'mnf', nome: ['m-Nitrofenolo (quattro CH aromatici)', 'm-Nitrophenol (four aromatic CH)'], mhz: 250, g: [{ d: 7.72, n: 1 }, { d: 7.656, n: 1 }, { d: 7.49, n: 1 }, { d: 7.277, n: 1 }], J: [[0, 2.2, 8.1, 0.9], [0, 0, 0, 2.4], [0, 0, 0, 8.2]], nota: ['Da sinistra: H4 (ddd), H2 (t stretto: due meta), H5 (t largo: due orto), H6 (ddd). La J para H2–H5 non è risolta (< 0,5 Hz) ed è posta a zero.', 'From the left: H4 (ddd), H2 (narrow t: two meta), H5 (wide t: two ortho), H6 (ddd). The para J H2–H5 is unresolved (< 0.5 Hz) and set to zero.'] },
    { id: 'para', nome: ['Anello para-disostituito (AA′BB′)', 'Para-disubstituted ring (AA′BB′)'], mhz: 300, g: [{ d: 7.82, n: 1 }, { d: 7.82, n: 1 }, { d: 7.58, n: 1 }, { d: 7.58, n: 1 }], J: [[0, 2.1, 8.6, 0.3], [0, 0, 0.3, 8.6], [0, 0, 0, 2.0]], nota: ['Sembrano due doppietti, ma le righette ai piedi li tradiscono: A e A′ hanno lo stesso δ e J diverse con B (orto e para), quindi non sono magneticamente equivalenti. J tipiche: 8,6 / 2,1 / 2,0 / 0,3 Hz.', 'They look like two doublets, but the small lines at their feet give them away: A and A′ share the same δ but have different J to B (ortho and para), so they are not magnetically equivalent. Typical J: 8.6 / 2.1 / 2.0 / 0.3 Hz.'] },
    { id: 'etile', nome: ['Gruppo etile (A₂X₃)', 'Ethyl group (A₂X₃)'], mhz: 300, g: [{ d: 4.18, n: 2 }, { d: 1.28, n: 3 }], J: [[0, 7.1]], nota: ['Quartetto e tripletto quasi perfetti: anche qui le righe rivolte verso il partner sono un poco più alte.', 'Quartet and triplet are nearly perfect: even here the lines facing the partner are slightly taller.'] },
    { id: 'crot', nome: ['Crotonato: =CH–CO, =CH–CH₃, CH₃', 'Crotonate: =CH–CO, =CH–CH₃, CH₃'], mhz: 100, g: [{ d: 6.97, n: 1 }, { d: 5.85, n: 1 }, { d: 1.88, n: 3 }], J: [[0, 15.5, 6.9], [0, 0, -1.7]], nota: ['³J trans = 15,5 Hz; il metile accoppia a 6,9 Hz con il CH vicino e a −1,7 Hz (allilica) con l\'altro. Il segno di J non cambia l\'aspetto di uno spettro del primo ordine.', '³J trans = 15.5 Hz; the methyl couples at 6.9 Hz with the adjacent CH and at −1.7 Hz (allylic) with the other. The sign of J does not change the look of a first-order spectrum.'] }
  ];
  function schedaSpin(div) {
    stile();
    nota(div, 'La regola n+1 è un\'approssimazione. Qui lo spettro (linea azzurra) viene dalla <b>diagonalizzazione dell\'hamiltoniana di spin</b>; le barre arancioni sono la previsione n+1. Coincidono quando Δν/J è grande, cioè ad alto campo.',
      'The n+1 rule is an approximation. Here the spectrum (blue line) comes from <b>diagonalising the spin Hamiltonian</b>; the orange bars are the n+1 prediction. They agree when Δν/J is large, i.e. at high field.');
    var g = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), des = F.el('div', { style: 'min-width:0' }); g.appendChild(pan); g.appendChild(des); div.appendChild(g);
    var S = SISTEMI[0], st = { mhz: S.mhz, dd: 0.2, J: 12, zoom: 0 }, box = F.el('div'), cv, out, cM, selZ;
    F.scelta(pan, ['Sistema di spin', 'Spin system'], SISTEMI.map(function (s) { return [s.id, s.nome]; }), S.id, function (v) { S = SISTEMI.filter(function (s) { return s.id === v; })[0]; st.mhz = S.mhz; cM.value = S.mhz; cM.dispatchEvent(new Event('input')); st.zoom = 0; prep(); agg(); });
    cM = F.cursore(pan, ['Frequenza dello spettrometro', 'Spectrometer frequency'], 40, 900, 10, st.mhz, function (v) { st.mhz = v; agg(); }, function (v) { return v + ' MHz · ' + f1(v / 42.577, 2) + ' T'; });
    pan.appendChild(box);
    function prep() {
      box.innerHTML = '';
      if (S.libero) { F.cursore(box, ['Differenza di spostamento Δδ', 'Shift difference Δδ'], 0, 0.6, 0.005, st.dd, function (v) { st.dd = v; agg(); }, function (v) { return f1(v, 3) + ' ppm'; }); F.cursore(box, ['Costante J', 'Coupling J'], 0, 18, 0.5, st.J, function (v) { st.J = v; agg(); }, function (v) { return f1(v) + ' Hz'; }); }
      else if (S.g.length > 1) selZ = F.scelta(box, ['Segnale ingrandito', 'Enlarged signal'], [['-1', t('tutti', 'all')]].concat(S.g.map(function (x, i) { return [String(i), f1(x.d, 2) + ' ppm']; }).filter(function (x, i, a) { return !i || a[i - 1][1] !== x[1]; })), String(st.zoom = -1), function (v) { st.zoom = +v; agg(); });
    }
    cv = F.tela(des, 0.6); out = ris(des);
    function dati() { return S.libero ? { g: [{ d: 3 + st.dd / 2, n: 1 }, { d: 3 - st.dd / 2, n: 1 }], J: [[0, st.J]] } : S; }
    function agg() {
      var D = dati(), mhz = st.mhz, E = esatto(D.g, D.J, mhz), P = primoOrdine(D.g, D.J, mhz), ds = D.g.map(function (x) { return x.d; }), a, b;
      if (!S.libero && st.zoom >= 0) { a = ds[st.zoom] - 26 / mhz; b = ds[st.zoom] + 26 / mhz; } else { a = Math.min.apply(null, ds) - 24 / mhz; b = Math.max.apply(null, ds) + 24 / mhz; }
      /* un punto ogni 0,15 Hz al più, altrimenti le righe strette sfuggono */
      var n = Math.min(6000, Math.max(800, Math.ceil((b - a) * mhz / 0.15))), hz = assi(a * mhz, b * mhz, n), y = curva(E, hz, 0.7), m = Math.max.apply(null, y) || 1, IM = Math.max.apply(null, P.map(function (r) { return r.I; }));
      F.grafico(cv, { serie: [{ x: hz.map(function (v) { return v / mhz; }), y: y.map(function (v) { return v / m; }), col: '#38bdf8', larg: 1.7 }], barre: P.filter(function (r) { return r.hz / mhz > a && r.hz / mhz < b; }).map(function (r) { return { x: r.hz / mhz, y: -0.22 * r.I / IM, col: '#fb923c', larg: 2 }; }), xmin: a, xmax: b, ymin: -0.26, ymax: 1.08, invertiX: true, xl: ['δ (ppm)', 'δ (ppm)'], yl: ['intensità', 'intensity'], descr: t('Spettro esatto e previsione n+1', 'Exact spectrum and n+1 prediction') });
      var mr = Infinity; D.g.forEach(function (x, i) { D.g.forEach(function (z, j) { if (j <= i) return; var J = Math.abs((D.J[i] && D.J[i][j]) || 0), dn = Math.abs(x.d - z.d) * mhz; if (J && dn > 1e-9) mr = Math.min(mr, dn / J); if (J && S.libero && dn < 1e-9) mr = 0; }); });
      var h = '<b>Δν/J ' + t('minimo', 'minimum') + ' = ' + (isFinite(mr) ? f1(mr) : '∞') + '</b> → ' + (mr === 0 ? t('nuclei equivalenti: un singoletto (A₂)', 'equivalent nuclei: a singlet (A₂)') : mr > 10 ? t('accoppiamento debole, primo ordine (AX)', 'weak coupling, first order (AX)') : t('accoppiamento forte, secondo ordine (AB): l\'effetto tetto si vede', 'strong coupling, second order (AB): the roof effect shows'));
      if (S.libero && st.J) { var dn = st.dd * mhz, C = Math.sqrt(dn * dn + st.J * st.J); h += '<br>' + t('Righe interne : esterne', 'Inner : outer lines') + ' = (C+J) : (C−J) = ' + (C - st.J > 1e-6 ? f1((C + st.J) / (C - st.J), 2) + ' : 1' : t('le esterne hanno intensità zero', 'outer lines have zero intensity')) + ' · C = √(Δν² + J²) = ' + f1(C) + ' Hz'; }
      out.innerHTML = h + '<br>' + E.filter(function (l) { return l.I > 0.004; }).length + ' ' + t('righe calcolate', 'computed lines') + ', ' + P.length + ' ' + t('previste dalla regola n+1', 'predicted by the n+1 rule') + '.<br>' + tt(S.nota);
    }
    prep(); F.alRidimensiona(agg); agg();
  }

  /* ═══ 4. SCHEDA — scambio dinamico ════════════════════════════════════════ */
  function schedaScambio(div) {
    stile();
    nota(div, 'Nella <i>N,N</i>-dimetilacetammide il legame C–N ha carattere parziale di doppio legame e i due N–CH₃ sono diversi: due segnali. Scaldando, la rotazione li scambia: i segnali si allargano, si fondono (<b>coalescenza</b>, k = πΔν/√2) e diventano uno solo e stretto. Un campo più alto aumenta Δν e sposta la coalescenza a temperature maggiori.',
      'In <i>N,N</i>-dimethylacetamide the C–N bond has partial double-bond character and the two N–CH₃ differ: two signals. On heating, rotation exchanges them: the signals broaden, merge (<b>coalescence</b>, k = πΔν/√2) and become a single sharp one. A higher field increases Δν and moves coalescence to higher temperature.');
    var g = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), des = F.el('div', { style: 'min-width:0' }); g.appendChild(pan); g.appendChild(des); div.appendChild(g);
    var st = { T: 298, dG: 76, dd: 0.08, mhz: 300 }, cT, cv, out;
    cT = F.cursore(pan, ['Temperatura', 'Temperature'], 270, 430, 1, st.T, function (v) { st.T = v; agg(); }, function (v) { return v + ' K · ' + f1(v - 273.15, 0) + ' °C'; });
    F.cursore(pan, ['Barriera di rotazione ΔG‡', 'Rotation barrier ΔG‡'], 60, 95, 0.5, st.dG, function (v) { st.dG = v; agg(); }, function (v) { return f1(v) + ' kJ/mol'; });
    F.cursore(pan, ['Separazione Δδ', 'Separation Δδ'], 0.02, 0.5, 0.01, st.dd, function (v) { st.dd = v; agg(); }, function (v) { return f1(v, 2) + ' ppm'; });
    F.cursore(pan, ['Spettrometro', 'Spectrometer'], 60, 800, 20, st.mhz, function (v) { st.mhz = v; agg(); }, function (v) { return v + ' MHz'; });
    cv = F.tela(des, 0.55);
    function agg() {
      var dn = st.dd * st.mhz, k = eyring(st.dG, st.T), kc = coalescenza(dn), Tc = tCoalescenza(st.dG, dn), M = Math.max(dn, 6), xs = assi(-M * 1.4, M * 1.4, 900), y = xs.map(function (x) { return scambio(x, dn / 2, -dn / 2, k, 0.5, PI * 1.0); }), mx = Math.max.apply(null, y);
      F.grafico(cv, { serie: [{ x: xs, y: y.map(function (v) { return v / mx; }), col: '#5eead4', larg: 2 }], ymin: 0, ymax: 1.08, invertiX: true, xl: ['distanza dal centro (Hz)', 'offset from centre (Hz)'], yl: ['intensità (normalizzata)', 'intensity (normalised)'], descr: t('Forma di riga con scambio', 'Line shape with exchange') });
      out.innerHTML = '<b>k = ' + (k < 100 ? f1(k, 2) : Math.round(k)) + ' s⁻¹</b> · k<sub>c</sub> = πΔν/√2 = ' + f1(kc) + ' s⁻¹ → ' + (k < kc * 0.98 ? t('scambio lento: due segnali', 'slow exchange: two signals') : k > kc * 1.02 ? t('oltre la coalescenza: un segnale', 'beyond coalescence: one signal') : t('coalescenza', 'coalescence')) + '<br>Δν = ' + f1(dn) + ' Hz · T<sub>c</sub> = <b>' + Math.round(Tc) + ' K (' + Math.round(Tc - 273.15) + ' °C)</b><br>' +
        t('k viene dall\'equazione di Eyring; ΔG‡ ≈ 76 kJ/mol e Δδ ≈ 0,08 ppm sono valori indicativi per la DMA (Δδ dipende dal solvente).', 'k comes from the Eyring equation; ΔG‡ ≈ 76 kJ/mol and Δδ ≈ 0.08 ppm are indicative values for DMA (Δδ depends on the solvent).');
    }
    out = ris(des);
    F.anima(cv, (function () { var va = true, d = 1; F.bottone(pan, ['▶ Scalda e raffredda', '▶ Heat and cool'], function () { va = !va; }); pan.addEventListener('pointerdown', function (e) { if (e.target.type === 'range') va = false; }); return function (dt) { if (!va) return true; st.T += d * dt * 18; if (st.T > 428) d = -1; if (st.T < 272) d = 1; cT.value = Math.round(st.T); var b = cT.parentNode.querySelector('b'); if (b) b.textContent = Math.round(st.T) + ' K · ' + Math.round(st.T - 273.15) + ' °C'; agg(); return true; }; })());
    F.alRidimensiona(agg); agg();
  }

  /* ═══ 5. SCHEDA — APT in 3D ═══════════════════════════════════════════════ */
  var CHN = [{ n: 0, nome: 'C', col: 0xb0bec5 }, { n: 1, nome: 'CH', col: 0x38bdf8 }, { n: 2, nome: 'CH₂', col: 0xfb923c }, { n: 3, nome: 'CH₃', col: 0x34d399 }];
  function componenti(n, J, tau) { return pascal(n).map(function (p, k) { return { peso: p / Math.pow(2, n), fase: 2 * PI * (k - n / 2) * J * tau }; }); }
  function schedaAPT(div) {
    stile();
    nota(div, 'Dopo un impulso a 90° la magnetizzazione di ogni ¹³C sta nel piano. Nel riferimento rotante le righe del suo multipletto con gli H girano a velocità diverse (±J/2, ±3J/2…). Lasciandole evolvere per <b>τ = 1/J</b> e poi disaccoppiando, C e CH₂ tornano al punto di partenza mentre CH e CH₃ sono capovolti: il segnale vale <b>cosⁿ(πJτ)</b>. È l\'<b>APT</b>. (La scelta di chi disegnare in alto è una convenzione: qui C e CH₂ in su.)',
      'After a 90° pulse the magnetisation of each ¹³C lies in the plane. In the rotating frame the lines of its multiplet with H rotate at different speeds (±J/2, ±3J/2…). Letting them evolve for <b>τ = 1/J</b> and then decoupling, C and CH₂ are back at the start while CH and CH₃ are inverted: the signal is <b>cosⁿ(πJτ)</b>. This is <b>APT</b>. (Which ones to draw upwards is a convention: here C and CH₂ point up.)');
    var pal = F.el('div', { 'class': 'bsiNP-3d' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pal); div.appendChild(pan);
    var st = { J: 145, x: 0, va: true }, cT, out, cv, frecce = null, S = null;
    F.cursore(pan, ['¹J(C–H)', '¹J(C–H)'], 120, 250, 1, st.J, function (v) { st.J = v; agg(); }, function (v) { return v + ' Hz'; });
    cT = F.cursore(pan, ['Ritardo τ in unità di 1/J', 'Delay τ in units of 1/J'], 0, 1, 0.01, 0, function (v) { st.va = false; st.x = v; agg(); }, function (v) { return f1(v, 2) + ' / J'; });
    F.bottone(pan, ['⏯ Evoluzione da 0 a 1/J', '⏯ Evolution from 0 to 1/J'], function () { st.va = !st.va; if (st.va && st.x >= 1) st.x = 0; if (S) S.avvia(); });
    cv = F.tela(pan, 0.42); out = ris(pan);
    function agg() {
      var tau = st.x / st.J, xs = assi(0, 1, 200);
      F.grafico(cv, { serie: CHN.map(function (c) { return { x: xs, y: xs.map(function (x) { return apt(c.n, 1, x); }), col: '#' + ('000000' + c.col.toString(16)).slice(-6), larg: 2 }; }), punti: CHN.map(function (c) { return { x: st.x, y: apt(c.n, 1, st.x), r: 4 }; }), legenda: CHN.map(function (c) { return { col: '#' + ('000000' + c.col.toString(16)).slice(-6), etich: [c.nome, c.nome] }; }), xl: ['τ·J', 'τ·J'], yl: ['segnale', 'signal'], ymin: -1.1, ymax: 1.1, descr: t('Segnale APT in funzione del ritardo', 'APT signal versus delay') });
      out.innerHTML = 'τ = <b>' + f1(tau * 1000, 2) + ' ms</b> · ' + CHN.map(function (c) { var v = apt(c.n, 1, st.x); return c.nome + ' <b>' + (v < -0.005 ? '−' : '+') + f1(Math.abs(v), 2) + '</b>'; }).join(' · ') + '<br>' + (Math.abs(st.x - 0.5) < 0.02 ? t('A τ = 1/(2J) si vedono solo i carboni senza H.', 'At τ = 1/(2J) only carbons without H remain.') : st.x > 0.98 ? t('A τ = 1/J: C e CH₂ positivi, CH e CH₃ negativi.', 'At τ = 1/J: C and CH₂ positive, CH and CH₃ negative.') : t('Le frecce sono le righe del multipletto; quella gialla è la loro somma.', 'The arrows are the multiplet lines; the yellow one is their sum.'));
      if (frecce) frecce();
    }
    F.alRidimensiona(agg); agg();
    var L3 = globale.BSILab3D;
    if (!L3 || !L3.caricaThree) { pal.textContent = t('Il motore 3D non è disponibile: il grafico sotto dice la stessa cosa.', 'The 3D engine is not available: the chart below says the same thing.'); return; }
    if (L3.stile) L3.stile();
    L3.caricaThree().then(function () {
      var T = globale.THREE, Y = new T.Vector3(0, 1, 0), v = new T.Vector3(); S = new L3.Scena(pal, (globale.innerWidth || 400) > 700 ? 0.5 : 0.95); pal.insertBefore(S.box, pal.firstChild); S.adatta();
      div._scena = S;
      var cil = new T.CylinderGeometry(0.035, 0.035, 1, 12), cono = new T.ConeGeometry(0.09, 0.22, 16), G = new T.Group(), vet = [];
      function freccia(col, gr) { var g = new T.Group(), m = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.4 }), a = new T.Mesh(cil, m), b = new T.Mesh(cono, m); g.add(a); g.add(b); g.userData = { a: a, b: b, gr: gr || 1 }; return g; }
      function punta(g, x, z, l) { l = Math.max(l, 0.001); g.visible = l > 0.03; var h = Math.max(0.01, l - 0.2), s = g.userData.gr; g.userData.a.scale.set(s, h, s); g.userData.a.position.set(0, h / 2, 0); g.userData.b.scale.setScalar(s * Math.min(1, l / 0.25)); g.userData.b.position.set(0, h + 0.1 * Math.min(1, l / 0.25), 0); v.set(x, 0, z).normalize(); g.quaternion.setFromUnitVectors(Y, v); }
      function testo(s, col) { var c = document.createElement('canvas'); c.width = 256; c.height = 96; var q = c.getContext('2d'); q.font = '800 64px system-ui,sans-serif'; q.textAlign = 'center'; q.fillStyle = col; q.fillText(s, 128, 70); var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false })); sp.scale.set(1.2, 0.45, 1); return sp; }
      CHN.forEach(function (c, i) {
        var g = new T.Group(); g.position.set((i % 2 ? 1.35 : -1.35), 0, (i < 2 ? -1.35 : 1.35));
        var d = new T.Mesh(new T.CylinderGeometry(1.12, 1.12, 0.03, 64), new T.MeshStandardMaterial({ color: 0x0f2740, transparent: true, opacity: 0.75, roughness: 0.6 })); d.position.y = -0.03; g.add(d);
        var an = new T.Mesh(new T.TorusGeometry(1.12, 0.015, 8, 96), new T.MeshStandardMaterial({ color: c.col, emissive: c.col, emissiveIntensity: 0.5 })); an.rotation.x = PI / 2; g.add(an);
        var et = testo(c.nome, '#' + ('000000' + c.col.toString(16)).slice(-6)); et.position.set(0, 0.62, 0); g.add(et);
        var f = pascal(c.n).map(function () { var a = freccia(c.col, 1); g.add(a); return a; }), s = freccia(0xffd24a, 1.7); s.position.y = 0.09; g.add(s); G.add(g); vet.push({ n: c.n, f: f, s: s });
      });
      S.aggiungi(G);
      frecce = function () { vet.forEach(function (o) { var K = componenti(o.n, 1, st.x), x = 0; K.forEach(function (k, i) { punta(o.f[i], Math.cos(k.fase), Math.sin(k.fase), 0.35 + 0.65 * k.peso); x += k.peso * Math.cos(k.fase); }); punta(o.s, x >= 0 ? 1 : -1, 1e-6, Math.abs(x)); }); S.avvia(); };
      S.inquadra(8.2, 1.25, 0.72); frecce();
      S.ogniFotogramma(function (dt) { if (!div.isConnected) return false; if (document.hidden) return true; if (st.va) { st.x = Math.min(1, st.x + dt * 0.16); if (st.x >= 1) st.va = false; cT.value = st.x; var b = cT.parentNode.querySelector('b'); if (b) b.textContent = f1(st.x, 2) + ' / J'; agg(); } return st.va; });
      S.avvia();
    }).catch(function (e) { pal.textContent = '⚠ ' + e.message; });
  }

  /* ═══ 6. I COMPOSTI ═══════════════════════════════════════════════════════
     h: [δ, nH, [[J, n]…] | 'm' | 'largo', assegnazione]   c: [δ, tipo]   opz: la prima è giusta */
  var COMPOSTI = [
    { f: 'C7H7Cl', opz: [['ClCc1ccccc1', 'Cloruro di benzile', 'Benzyl chloride'], ['Cc1ccccc1Cl', '2-Clorotoluene', '2-Chlorotoluene'], ['Cc1cccc(Cl)c1', '3-Clorotoluene', '3-Chlorotoluene'], ['Cc1ccc(Cl)cc1', '4-Clorotoluene', '4-Chlorotoluene']],
      h: [[7.34, 5, 'm', 'ArH'], [4.56, 2, [], 'CH₂Cl']], c: [[137.5, 'C'], [128.7, 'CH'], [128.6, 'CH'], [128.3, 'CH'], [46.2, 'CH2']], ms: [[126, 25], [128, 8], [91, 100], [65, 11]],
      passi: [['126 e 128 in rapporto 3:1: un atomo di Cl. 126 − 35 = 91, che è il picco base.', '126 and 128 in a 3:1 ratio: one Cl. 126 − 35 = 91, the base peak.'], ['m/z 91 = C₇H₇⁺ (benzile/tropilio): il Cl sta sul carbonio benzilico, il legame più facile da rompere.', 'm/z 91 = C₇H₇⁺ (benzyl/tropylium): Cl sits on the benzylic carbon, the easiest bond to break.'], ['5 H aromatici e un CH₂ a 4,56: anello monosostituito. Un clorotoluene avrebbe 4 H aromatici e un CH₃ a 2,3.', '5 aromatic H and a CH₂ at 4.56: monosubstituted ring. A chlorotoluene would show 4 aromatic H and a CH₃ at 2.3.']] },
    { f: 'C7H6BrNO2', opz: [['O=[N+]([O-])c1ccc(CBr)cc1', 'Bromuro di 4-nitrobenzile', '4-Nitrobenzyl bromide'], ['O=[N+]([O-])c1ccccc1CBr', 'Bromuro di 2-nitrobenzile', '2-Nitrobenzyl bromide'], ['O=[N+]([O-])c1cccc(CBr)c1', 'Bromuro di 3-nitrobenzile', '3-Nitrobenzyl bromide'], ['Cc1ccc([N+](=O)[O-])cc1Br', '2-Bromo-4-nitrotoluene', '2-Bromo-4-nitrotoluene']],
      h: [[8.25, 2, [[8.7, 1]], 'H orto a NO₂'], [7.62, 2, [[8.7, 1]], 'H meta a NO₂'], [4.52, 2, [], 'CH₂Br']], c: [[147.7, 'C'], [144.7, 'C'], [129.9, 'CH'], [124, 'CH'], [30.9, 'CH2']], ms: [[215, 4], [217, 4], [136, 100], [106, 12], [90, 23], [78, 23]],
      passi: [['215/217 in rapporto 1:1: un Br. Massa dispari: un numero dispari di N.', '215/217 in a 1:1 ratio: one Br. Odd mass: an odd number of N.'], ['Picco base 136 = M − Br: catione nitrobenzilico. 136 → 106 perde NO (30), tipico dei nitroareni.', 'Base peak 136 = M − Br: nitrobenzyl cation. 136 → 106 loses NO (30), typical of nitroarenes.'], ['Due «doppietti» da 2 H e solo quattro ¹³C aromatici: simmetria para. Gli H a 8,25 sono orto al nitro.', 'Two 2H “doublets” and only four aromatic ¹³C: para symmetry. The H at 8.25 are ortho to nitro.']] },
    { f: 'C8H10O', opz: [['OCCc1ccccc1', '2-Feniletanolo', '2-Phenylethanol'], ['CC(O)c1ccccc1', '1-Feniletanolo', '1-Phenylethanol'], ['COCc1ccccc1', 'Benzil metil etere', 'Benzyl methyl ether'], ['CCOc1ccccc1', 'Fenetolo', 'Phenetole']],
      h: [[7.24, 5, 'm', 'ArH'], [3.78, 2, [[6.7, 2]], 'CH₂O'], [2.82, 2, [[6.7, 2]], 'CH₂Ar'], [2.01, 1, [], 'OH']], c: [[138.6, 'C'], [129, 'CH'], [128.5, 'CH'], [126.3, 'CH'], [63.5, 'CH2'], [39.2, 'CH2']], ms: [[122, 30], [92, 60], [91, 100], [65, 15]],
      passi: [['Quattro insaturazioni e 5 H a 7,2: un fenile e nient\'altro di insaturo.', 'Four unsaturations and 5 H at 7.2: a phenyl and nothing else unsaturated.'], ['Due tripletti da 2 H con la stessa J: –CH₂–CH₂–. A 63,5 e 3,78 c\'è il CH₂–O, a 39,2 e 2,82 il CH₂ benzilico.', 'Two 2H triplets with the same J: –CH₂–CH₂–. CH₂–O at 63.5 and 3.78, benzylic CH₂ at 39.2 and 2.82.'], ['m/z 92 = M − 30: perde CH₂O con trasferimento di H; 91 è il benzile.', 'm/z 92 = M − 30: loses CH₂O with H transfer; 91 is benzyl.']] },
    { f: 'C15H24O', opz: [['Cc1cc(C(C)(C)C)c(O)c(C(C)(C)C)c1', 'BHT (2,6-di-terz-butil-4-metilfenolo)', 'BHT (2,6-di-tert-butyl-4-methylphenol)'], ['Cc1c(C(C)(C)C)cc(O)cc1C(C)(C)C', '3,5-Di-terz-butil-4-metilfenolo', '3,5-Di-tert-butyl-4-methylphenol'], ['Cc1cc(C(C)(C)C)cc(C(C)(C)C)c1O', '2,4-Di-terz-butil-6-metilfenolo', '2,4-Di-tert-butyl-6-methylphenol'], ['CCCCCCCCCc1ccc(O)cc1', '4-Nonilfenolo', '4-Nonylphenol']],
      h: [[6.97, 2, [], 'ArH'], [4.98, 1, [], 'OH'], [2.27, 3, [], 'ArCH₃'], [1.43, 18, [], 'C(CH₃)₃']], c: [[151.5, 'C'], [135.8, 'C'], [128.3, 'C'], [125.5, 'CH'], [34.2, 'C'], [30.4, 'CH3'], [21.2, 'CH3']], ms: [[220, 28], [205, 100], [145, 9], [57, 11]],
      passi: [['Gli integrali 1 : 0,5 : 1,5 : 9 vanno moltiplicati per 2: 2, 1, 3 e 18 H, cioè i 24 H della formula.', 'The integrals 1 : 0.5 : 1.5 : 9 must be doubled: 2, 1, 3 and 18 H, the 24 H of the formula.'], ['18 H in un singoletto = due terz-butili equivalenti; 220 → 205 (−CH₃) è il loro modo di frammentare.', '18 H in one singlet = two equivalent tert-butyls; 220 → 205 (−CH₃) is how they fragment.'], ['Quattro ¹³C aromatici: molecola simmetrica. L\'ArH a 6,97, più basso di campo di quanto vuole un H orto all\'OH (≈ 6,6), sta in meta: i terz-butili sono in 2 e 6. L\'OH protetto resta un singoletto netto a 4,98.', 'Four aromatic ¹³C: symmetric molecule. ArH at 6.97, further downfield than an H ortho to OH (≈ 6.6), is meta: the tert-butyls are at 2 and 6. The shielded OH is a sharp singlet at 4.98.']] },
    { f: 'C14H19NO2', tema: ['La 3-indolilacetaldeide è stata purificata su gel di silice con etanolo e cloroformio, ed è diventata questo composto.', 'Indole-3-acetaldehyde was purified on silica gel with ethanol and chloroform, and turned into this compound.'],
      opz: [['CCOC(Cc1c[nH]c2ccccc12)OCC', '3-(2,2-Dietossietil)indolo', '3-(2,2-Diethoxyethyl)indole'], ['CCOC(Cn1ccc2ccccc21)OCC', '1-(2,2-Dietossietil)indolo', '1-(2,2-Diethoxyethyl)indole'], ['COC(C)(CCc1c[nH]c2ccccc12)OC', '3-(3,3-Dimetossibutil)indolo', '3-(3,3-Dimethoxybutyl)indole'], ['CCOC(C)(OCC)c1c[nH]c2ccccc12', '3-(1,1-Dietossietil)indolo', '3-(1,1-Diethoxyethyl)indole']],
      h: [[8.05, 1, 'largo', 'NH'], [7.6, 1, 'm', 'ArH'], [7.1, 4, 'm', 'ArH'], [4.71, 1, [[5.6, 2]], 'CH(OEt)₂'], [3.55, 4, 'm', 'OCH₂'], [3.07, 2, [[5.6, 1]], 'ArCH₂'], [1.13, 6, [[7, 2]], 'CH₃']], c: [], ms: [[233, 15], [188, 12], [130, 42], [103, 95], [75, 80], [47, 100]],
      passi: [['Il CHO non c\'è più. Due etossi (4 H + 6 H) e un CH a 4,71: è un acetale. La silice, debolmente acida, ha catalizzato l\'addizione di due molecole di etanolo.', 'The CHO is gone. Two ethoxy groups (4 H + 6 H) and a CH at 4.71: an acetal. Weakly acidic silica catalysed the addition of two ethanol molecules.'], ['Tripletto a 4,71 e doppietto a 3,07 con la stessa J: –CH₂–CH(OEt)₂.', 'Triplet at 4.71 and doublet at 3.07 with the same J: –CH₂–CH(OEt)₂.'], ['m/z 103 = [CH(OEt)₂]⁺ e 130 = indolil-CH₂⁺: i due pezzi della rottura CH₂–CH. L\'NH a 8,05 esclude l\'isomero sostituito sull\'azoto.', 'm/z 103 = [CH(OEt)₂]⁺ and 130 = indolyl-CH₂⁺: the two halves of the CH₂–CH cleavage. The NH at 8.05 rules out the N-substituted isomer.']] },
    { f: 'C5H4O2', opz: [['O=Cc1ccco1', 'Furfurale (2-furaldeide)', 'Furfural (2-furaldehyde)'], ['O=Cc1ccoc1', '3-Furaldeide', '3-Furaldehyde'], ['O=c1cccco1', '2-Pirone', '2-Pyrone'], ['O=c1ccocc1', '4-Pirone', '4-Pyrone']],
      h: [[9.65, 1, [], 'CHO'], [7.68, 1, [[1.7, 1], [0.8, 1]], 'H5'], [7.29, 1, [[3.6, 1], [0.8, 1]], 'H3'], [6.7, 1, [[3.6, 1], [1.7, 1]], 'H4']], c: [[177.9, 'CH'], [153.1, 'C'], [148.3, 'CH'], [121.6, 'CH'], [112.8, 'CH']], ms: [[96, 100], [95, 89], [67, 6], [39, 56]],
      passi: [['Un CHO (9,65; 177,9) e perdita di H (96 → 95): aldeide coniugata.', 'A CHO (9.65; 177.9) and loss of H (96 → 95): conjugated aldehyde.'], ['Tre CH con J piccole, 3,6 / 1,7 / 0,8 Hz: sono le J del furano (J₃₄, J₄₅, J₃₅), non di un benzene.', 'Three CH with small J, 3.6 / 1.7 / 0.8 Hz: these are furan couplings (J₃₄, J₄₅, J₃₅), not benzene ones.'], ['La coppia da 3,6 Hz (H3–H4) esiste solo se il CHO sta in posizione 2; nella 3-furaldeide resterebbero solo J ≤ 2 Hz.', 'The 3.6 Hz pair (H3–H4) exists only if CHO is at position 2; 3-furaldehyde would show only J ≤ 2 Hz.']] },
    { f: 'C5H9BrO2', opz: [['CCOC(=O)CCBr', '3-Bromopropanoato di etile', 'Ethyl 3-bromopropanoate'], ['CCOC(=O)C(C)Br', '2-Bromopropanoato di etile', 'Ethyl 2-bromopropanoate'], ['COC(=O)CCCBr', '4-Bromobutanoato di metile', 'Methyl 4-bromobutanoate'], ['CCCOC(=O)CBr', 'Bromoacetato di propile', 'Propyl bromoacetate']],
      h: [[4.18, 2, [[7.1, 3]], 'OCH₂'], [3.59, 2, [[6.8, 2]], 'CH₂Br'], [2.92, 2, [[6.8, 2]], 'CH₂CO'], [1.29, 3, [[7.1, 2]], 'CH₃']], c: [[170.4, 'C'], [61, 'CH2'], [37.8, 'CH2'], [25.9, 'CH2'], [14.2, 'CH3']], ms: [[180, 3], [182, 3], [152, 56], [154, 54], [135, 29], [137, 28], [107, 37], [109, 36], [101, 19], [29, 100]],
      passi: [['Coppie 1:1 a 180/182, 152/154, 135/137, 107/109: il Br resta in quei frammenti; 101 = M − Br l\'ha perso.', '1:1 pairs at 180/182, 152/154, 135/137, 107/109: Br is still there; 101 = M − Br has lost it.'], ['Quartetto 4,18 e tripletto 1,29: estere etilico. −28 (C₂H₄) dà 152, −45 (OEt) dà 135.', 'Quartet 4.18 and triplet 1.29: ethyl ester. −28 (C₂H₄) gives 152, −45 (OEt) gives 135.'], ['Restano due tripletti da 2 H: –CH₂–CH₂–. L\'isomero 2-bromo avrebbe un doppietto (CH₃) e un quartetto (CH).', 'Two 2H triplets remain: –CH₂–CH₂–. The 2-bromo isomer would show a doublet (CH₃) and a quartet (CH).']] },
    { f: 'C8H9NO2', opz: [['NC(=O)COc1ccccc1', '2-Fenossiacetammide', '2-Phenoxyacetamide'], ['COC(=O)c1ccc(N)cc1', '4-Amminobenzoato di metile', 'Methyl 4-aminobenzoate'], ['CC(=O)Nc1ccc(O)cc1', 'Paracetamolo', 'Paracetamol'], ['NC(=O)Cc1ccc(O)cc1', '4-Idrossifenilacetammide', '4-Hydroxyphenylacetamide']],
      h: [[7.22, 2, 'm', 'H meta'], [6.93, 1, [[7.4, 2]], 'H para'], [6.82, 2, [[8, 1]], 'H orto'], [6.48, 1, 'largo', 'NH'], [6.18, 1, 'largo', 'NH'], [4.38, 2, [], 'OCH₂']], c: [[171.2, 'C'], [157, 'C'], [129.7, 'CH'], [122.1, 'CH'], [114.5, 'CH'], [67, 'CH2']], ms: [[151, 100], [107, 64], [94, 14], [77, 71], [51, 17]],
      passi: [['Massa 151 dispari: un N. Due NH larghi e separati, che scambiano: ammide primaria (la rotazione C–N è lenta).', 'Odd mass 151: one N. Two separate broad exchangeable NH: primary amide (C–N rotation is slow).'], ['5 H aromatici con orto e para schermati (6,8 e 6,9) e un C a 157: fenile legato a O.', '5 aromatic H with ortho and para shielded (6.8 and 6.9) and a C at 157: phenyl bound to O.'], ['CH₂ isolato a 4,38 / 67,0 fra O e C=O. 151 → 107 perde CONH₂ (44); 77 è il fenile.', 'Isolated CH₂ at 4.38 / 67.0 between O and C=O. 151 → 107 loses CONH₂ (44); 77 is phenyl.']] },
    { f: 'C5H8O', opz: [['C/C=C/C(C)=O', '(E)-Pent-3-en-2-one', '(E)-Pent-3-en-2-one'], ['C/C=C\\C(C)=O', '(Z)-Pent-3-en-2-one', '(Z)-Pent-3-en-2-one'], ['CC(=O)C(=C)C', '3-Metilbut-3-en-2-one', '3-Methylbut-3-en-2-one'], ['O=C1CCCC1', 'Ciclopentanone', 'Cyclopentanone']],
      h: [[6.74, 1, [[15.8, 1], [6.8, 3]], '=CH–CH₃'], [6.14, 1, [[15.8, 1], [1.6, 3]], '=CH–CO'], [2.19, 3, [], 'CH₃CO'], [1.8, 3, [[6.8, 1], [1.6, 1]], '=C–CH₃']], c: [], ms: [[84, 30], [69, 100], [43, 43], [41, 62]],
      passi: [['Due insaturazioni e 84 → 69 (−CH₃): metilchetone; 43 è CH₃CO⁺.', 'Two unsaturations and 84 → 69 (−CH₃): methyl ketone; 43 is CH₃CO⁺.'], ['Due H vinilici con J = 15,8 Hz: alchene trans (E). In un cis sarebbe circa 11 Hz.', 'Two vinyl H with J = 15.8 Hz: trans (E) alkene. A cis one would be about 11 Hz.'], ['L\'H in β (6,74) è il più deschermato per coniugazione ed è un dq: accoppia col vicino e con il CH₃.', 'The β-H (6.74) is the most deshielded by conjugation and is a dq: it couples to its neighbour and to CH₃.']] },
    { f: 'C10H10O2', opz: [['C=CCOc1ccc(C=O)cc1', '4-Allilossibenzaldeide', '4-Allyloxybenzaldehyde'], ['C=CCOc1ccccc1C=O', '2-Allilossibenzaldeide', '2-Allyloxybenzaldehyde'], ['COC(=O)/C=C/c1ccccc1', 'Cinnamato di metile', 'Methyl cinnamate'], ['C=CCc1ccc2OCOc2c1', 'Safrolo', 'Safrole']],
      h: [[9.9, 1, [], 'CHO'], [7.86, 2, [[8.8, 1]], 'H orto a CHO'], [7.04, 2, [[8.8, 1]], 'H orto a O'], [6.08, 1, [[17.3, 1], [10.5, 1], [5.3, 2]], 'CH='], [5.46, 1, [[17.3, 1], [1.5, 3]], '=CH₂ trans'], [5.36, 1, [[10.5, 1], [1.4, 3]], '=CH₂ cis'], [4.66, 2, [[5.3, 1], [1.5, 2]], 'OCH₂']], c: [[190.8, 'CH'], [163.8, 'C'], [132.5, 'CH'], [132.1, 'CH'], [130.3, 'C'], [118.4, 'CH2'], [115.2, 'CH'], [69.2, 'CH2']], ms: [[162, 20], [161, 7], [121, 14], [41, 100], [39, 46]],
      passi: [['190,8 rivolto dalla parte dei CH nell\'APT e 9,90 nel ¹H: un\'aldeide.', '190.8 on the CH side in APT and 9.90 in ¹H: an aldehyde.'], ['Due sistemi da 2 H a 7,86 e 7,04 (J 8,8): para-disostituito, con O da una parte (163,8) e CHO dall\'altra.', 'Two 2H systems at 7.86 and 7.04 (J 8.8): para-disubstituted, with O on one side (163.8) and CHO on the other.'], ['CH= con J 17,3 e 10,5, un =CH₂ e un OCH₂ a 69,2: allile. Picco base 41 = C₃H₅⁺; 162 − 41 = 121.', 'CH= with J 17.3 and 10.5, a =CH₂ and an OCH₂ at 69.2: allyl. Base peak 41 = C₃H₅⁺; 162 − 41 = 121.']] },
    { f: 'C6H8O', opz: [['O=C1CCCC=C1', 'Cicloes-2-enone', 'Cyclohex-2-enone'], ['O=C1CCC=CC1', 'Cicloes-3-enone', 'Cyclohex-3-enone'], ['CC1=CC(=O)CC1', '3-Metilciclopent-2-enone', '3-Methylcyclopent-2-enone'], ['Cc1ccc(C)o1', '2,5-Dimetilfurano', '2,5-Dimethylfuran']],
      h: [[6.99, 1, [[10.2, 1], [4.1, 2]], 'H3 (β)'], [6.02, 1, [[10.2, 1], [2, 2]], 'H2 (α)'], [2.38, 4, 'm', 'CH₂ in 4 e 6'], [2.02, 2, [[6.3, 4]], 'CH₂ in 5']], c: [[199.7, 'C'], [150.8, 'CH'], [130.1, 'CH'], [38.3, 'CH2'], [25.9, 'CH2'], [22.9, 'CH2']], ms: [[96, 27], [68, 100], [41, 27], [40, 33]],
      passi: [['Tre insaturazioni: C=O (199,7), C=C (150,8 e 130,1) e quindi un anello.', 'Three unsaturations: C=O (199.7), C=C (150.8 and 130.1), hence one ring.'], ['CH a 150,8 e 6,99: carbonio β di un enone. J = 10,2 Hz fra i vinilici: cis in un anello a sei.', 'CH at 150.8 and 6.99: β carbon of an enone. J = 10.2 Hz between vinyl H: cis in a six-membered ring.'], ['Tre CH₂ nell\'APT. 96 → 68 perde 28 (C₂H₄): retro-Diels–Alder.', 'Three CH₂ in the APT. 96 → 68 loses 28 (C₂H₄): retro-Diels–Alder.']] },
    { f: 'C6H10O2', ir: [[1720, 'C=O coniugato'], [1658, 'C=C'], [970, '=C–H trans']], opz: [['CCOC(=O)/C=C/C', '(E)-Crotonato di etile', 'Ethyl (E)-crotonate'], ['CCOC(=O)/C=C\\C', '(Z)-Crotonato di etile', 'Ethyl (Z)-crotonate'], ['CCOC(=O)C(=C)C', 'Metacrilato di etile', 'Ethyl methacrylate'], ['C=CCOC(=O)CC', 'Propanoato di allile', 'Allyl propanoate']],
      h: [[6.97, 1, [[15.5, 1], [6.9, 3]], '=CH–CH₃'], [5.85, 1, [[15.5, 1], [1.7, 3]], '=CH–CO'], [4.18, 2, [[7.1, 3]], 'OCH₂'], [1.88, 3, [[6.9, 1], [1.7, 1]], '=C–CH₃'], [1.28, 3, [[7.1, 2]], 'CH₃']], c: [[167, 'C'], [145, 'CH'], [123, 'CH'], [60, 'CH2'], [18, 'CH3'], [14, 'CH3']], ms: [],
      passi: [['C=O a 167 e banda a 1720 cm⁻¹: estere coniugato. Quartetto 4,18 e tripletto 1,28: estere etilico.', 'C=O at 167 and band at 1720 cm⁻¹: conjugated ester. Quartet 4.18 and triplet 1.28: ethyl ester.'], ['J = 15,5 Hz fra i due vinilici (e 970 cm⁻¹): doppio legame trans.', 'J = 15.5 Hz between the two vinyl H (and 970 cm⁻¹): trans double bond.'], ['Il CH₃ a 1,88 è un dd (6,9 e 1,7): sta sul doppio legame e vede entrambi gli H.', 'CH₃ at 1.88 is a dd (6.9 and 1.7): it sits on the double bond and sees both H.']] },
    { f: 'C8H8O', opz: [['c1ccc(cc1)C1CO1', 'Stirene ossido', 'Styrene oxide'], ['CC(=O)c1ccccc1', 'Acetofenone', 'Acetophenone'], ['O=CCc1ccccc1', 'Fenilacetaldeide', 'Phenylacetaldehyde'], ['Cc1ccc(C=O)cc1', '4-Metilbenzaldeide', '4-Methylbenzaldehyde']],
      h: [[7.35, 5, 'm', 'ArH'], [3.87, 1, [[4.1, 1], [2.6, 1]], 'CH'], [3.16, 1, [[5.5, 1], [4.1, 1]], 'CH₂, cis al CH'], [2.81, 1, [[5.5, 1], [2.6, 1]], 'CH₂, trans al CH']], c: [[137.7, 'C'], [128.5, 'CH'], [128.1, 'CH'], [125.5, 'CH'], [52.3, 'CH'], [51, 'CH2']], ms: [[120, 36], [119, 21], [91, 100], [65, 15]],
      passi: [['Cinque insaturazioni: quattro per il fenile e una in più, ma nessun C=O nel ¹³C. Resta un anello.', 'Five unsaturations: four for the phenyl and one more, but no C=O in ¹³C. A ring is left.'], ['Tre H alifatici tutti diversi, tre dd con J 5,5 / 4,1 / 2,6: un CH e un CH₂ con H diastereotopici.', 'Three different aliphatic H, three dd with J 5.5 / 4.1 / 2.6: a CH and a CH₂ with diastereotopic H.'], ['C a 52,3 e 51,0 con δ(H) 2,8–3,9 e geminale di soli 5,5 Hz: epossido.', 'C at 52.3 and 51.0 with δ(H) 2.8–3.9 and a geminal J of only 5.5 Hz: epoxide.']] },
    { f: 'C6H3FN2O4', tema: ['Prodotto della nitrazione del fluorobenzene. Attenzione: il ¹⁹F (spin ½) accoppia con H e con C.', 'Product of the nitration of fluorobenzene. Beware: ¹⁹F (spin ½) couples to H and C.'], ir: [[1616, 'C=C ar.'], [1544, 'NO₂ asimm.'], [1349, 'NO₂ simm.']], opz: [['O=[N+]([O-])c1ccc(F)c([N+](=O)[O-])c1', '1-Fluoro-2,4-dinitrobenzene', '1-Fluoro-2,4-dinitrobenzene'], ['O=[N+]([O-])c1cc(F)cc([N+](=O)[O-])c1', '1-Fluoro-3,5-dinitrobenzene', '1-Fluoro-3,5-dinitrobenzene'], ['O=[N+]([O-])c1cccc([N+](=O)[O-])c1F', '2-Fluoro-1,3-dinitrobenzene', '2-Fluoro-1,3-dinitrobenzene'], ['O=[N+]([O-])c1ccc(F)cc1[N+](=O)[O-]', '4-Fluoro-1,2-dinitrobenzene', '4-Fluoro-1,2-dinitrobenzene']],
      h: [[8.97, 1, [[6.5, 1], [2.5, 1]], 'H3'], [8.61, 1, [[9, 1], [3.5, 1], [2.5, 1]], 'H5'], [7.62, 1, [[9, 2]], 'H6']], c: [[158.8, 'C'], [143.7, 'C'], [137.3, 'C'], [130.3, 'CH'], [122.4, 'CH'], [120, 'CH']], ms: [],
      passi: [['Tre H diversi: restano fuori i due isomeri simmetrici (3,5- e 2,6-dinitro), che hanno due soli tipi di H.', 'Three different H: the two symmetric isomers (3,5- and 2,6-dinitro) have only two types of H and are out.'], ['Il «tripletto» a 7,62 è un dd con ³J(H,H) ≈ ³J(H,F) ≈ 9 Hz: H6, orto sia a H5 sia al F.', 'The “triplet” at 7.62 is a dd with ³J(H,H) ≈ ³J(H,F) ≈ 9 Hz: H6, ortho to both H5 and F.'], ['H3 (8,97) è fra i due nitro: solo J piccola con H5 (2,5) e ⁴J(H,F) = 6,5. Nel ¹³C il C–F a 158,8 è sdoppiato di circa 280 Hz. Il F dirige in orto e para: 2,4-dinitro.', 'H3 (8.97) lies between the two nitro groups: only a small J to H5 (2.5) and ⁴J(H,F) = 6.5. In ¹³C the C–F at 158.8 is split by about 280 Hz. F directs ortho and para: 2,4-dinitro.']] },
    { f: 'C9H10O', ir: [[3368, 'O–H largo'], [1494, 'C=C ar.'], [966, '=C–H trans']], opz: [['OC/C=C/c1ccccc1', 'Alcol cinnamico', 'Cinnamyl alcohol'], ['O=CCCc1ccccc1', '3-Fenilpropanale', '3-Phenylpropanal'], ['CCC(=O)c1ccccc1', 'Propiofenone', 'Propiophenone'], ['C=Cc1ccc(OC)cc1', '4-Metossistirene', '4-Methoxystyrene']],
      h: [[7.32, 5, 'm', 'ArH'], [6.63, 1, [[15.9, 1], [1.4, 2]], 'ArCH='], [6.36, 1, [[15.9, 1], [5.6, 2]], '=CH–CH₂'], [4.33, 2, [[5.6, 1], [1.4, 1]], 'CH₂O'], [1.53, 1, [], 'OH']], c: [[137.2, 'C'], [131.1, 'CH'], [129, 'CH'], [128.9, 'CH'], [127.9, 'CH'], [126.9, 'CH'], [63.5, 'CH2']], ms: [[134, 60], [105, 51], [92, 100], [91, 75], [78, 62]],
      passi: [['Il segnale a 1,53 sparisce con D₂O e l\'IR ha una banda larga a 3368: un OH.', 'The signal at 1.53 vanishes with D₂O and IR shows a broad band at 3368: an OH.'], ['Due vinilici con J = 15,9 (e 966 cm⁻¹): alchene trans, coniugato con il fenile.', 'Two vinyl H with J = 15.9 (and 966 cm⁻¹): trans alkene conjugated with the phenyl.'], ['CH₂ a 63,5 / 4,33 che accoppia a 5,6 con un vinilico e a 1,4 con l\'altro: Ar–CH=CH–CH₂–OH.', 'CH₂ at 63.5 / 4.33 coupled by 5.6 to one vinyl H and 1.4 to the other: Ar–CH=CH–CH₂–OH.']] },
    { f: 'C6H4ClNO2', ir: [[3000, 'O–H molto largo'], [1682, 'C=O acido'], [1582, 'anello']], opz: [['OC(=O)c1ccc(Cl)nc1', 'Acido 6-cloronicotinico', '6-Chloronicotinic acid'], ['OC(=O)c1cccnc1Cl', 'Acido 2-cloronicotinico', '2-Chloronicotinic acid'], ['OC(=O)c1ccnc(Cl)c1', 'Acido 2-cloroisonicotinico', '2-Chloroisonicotinic acid'], ['O=[N+]([O-])c1ccc(Cl)cc1', '1-Cloro-4-nitrobenzene', '1-Chloro-4-nitrobenzene']],
      h: [[13.6, 1, 'largo', 'COOH'], [8.88, 1, [[2.4, 1]], 'H2'], [8.28, 1, [[8.3, 1], [2.4, 1]], 'H4'], [7.65, 1, [[8.3, 1]], 'H5']], c: [[166.2, 'C'], [154.9, 'C'], [151.6, 'CH'], [141, 'CH'], [126.9, 'C'], [125.2, 'CH']], ms: [[157, 100], [159, 31], [140, 49], [112, 31]],
      passi: [['157/159 in rapporto 3:1: un Cl; massa dispari: un N. H acido a 13,6 e C=O a 166: COOH (157 → 140, −OH).', '157/159 in a 3:1 ratio: one Cl; odd mass: one N. Acidic H at 13.6 and C=O at 166: COOH (157 → 140, −OH).'], ['Solo tre CH aromatici e due sopra 140 ppm: un anello piridinico.', 'Only three aromatic CH, two above 140 ppm: a pyridine ring.'], ['d (2,4), dd (8,3; 2,4), d (8,3): due H orto fra loro e uno isolato in meta. L\'H isolato a 8,88 sta accanto all\'N: Cl in 6 e COOH in 3.', 'd (2.4), dd (8.3; 2.4), d (8.3): two mutually ortho H and one isolated meta. The isolated H at 8.88 is next to N: Cl at 6 and COOH at 3.']] },
    { f: 'C13H18O9', tema: ['Un aldopentoso tetraacetilato in forma β-piranosica: quale?', 'A tetraacetylated aldopentose in its β-pyranose form: which one?'], opz: [['CC(=O)O[C@@H]1OC[C@@H](OC(C)=O)[C@H](OC(C)=O)[C@H]1OC(C)=O', 'β-D-xilopiranosio tetraacetato', 'β-D-xylopyranose tetraacetate'], ['CC(=O)O[C@@H]1OC[C@@H](OC(C)=O)[C@@H](OC(C)=O)[C@H]1OC(C)=O', 'β-D-ribopiranosio tetraacetato', 'β-D-ribopyranose tetraacetate'], ['CC(=O)O[C@@H]1OC[C@@H](OC(C)=O)[C@@H](OC(C)=O)[C@@H]1OC(C)=O', 'β-D-arabinopiranosio tetraacetato', 'β-D-arabinopyranose tetraacetate'], ['CC(=O)O[C@@H]1OC[C@@H](OC(C)=O)[C@H](OC(C)=O)[C@@H]1OC(C)=O', 'β-D-lixopiranosio tetraacetato', 'β-D-lyxopyranose tetraacetate']],
      h: [[5.74, 1, [[6.9, 1]], 'H1'], [5.23, 1, [[8.3, 2]], 'H3'], [5.05, 1, [[8.4, 1], [6.9, 1]], 'H2'], [4.99, 1, 'm', 'H4'], [4.17, 1, [[12, 1], [5, 1]], 'H5 eq'], [3.54, 1, [[12, 1], [8.4, 1]], 'H5 ax'], [2.1, 12, 'm', '4 CH₃CO']], c: [[170.2, 'C'], [169.7, 'C'], [169.4, 'C'], [92.5, 'CH'], [71.4, 'CH'], [69.9, 'CH'], [68.7, 'CH'], [63.2, 'CH2'], [21.1, 'CH3']], ms: [],
      passi: [['Per Karplus, ³J di 7–8 Hz in un anello a sei vuol dire H trans-diassiali; H cis, o equatoriali, danno 2–4 Hz.', 'By Karplus, ³J of 7–8 Hz in a six-membered ring means trans-diaxial H; cis or equatorial H give 2–4 Hz.'], ['J₁₂ = 6,9, J₂₃ = 8,3, J₃₄ = 8,3 e J₄₅ax = 8,4: H1, H2, H3 e H4 sono tutti assiali.', 'J₁₂ = 6.9, J₂₃ = 8.3, J₃₄ = 8.3 and J₄₅ax = 8.4: H1, H2, H3 and H4 are all axial.'], ['Quindi i quattro OAc sono tutti equatoriali: solo lo xilosio può farlo. (I valori un po\' sotto i 9–10 Hz dicono che c\'è anche una piccola quota dell\'altra sedia.)', 'So all four OAc are equatorial: only xylose can do that. (Values slightly below 9–10 Hz reveal a small share of the other chair.)']] },
    { f: 'C9H11NO3', opz: [['N[C@@H](Cc1ccc(O)cc1)C(=O)O', 'Tirosina', 'Tyrosine'], ['NC(Cc1cccc(O)c1)C(=O)O', 'meta-Tirosina', 'meta-Tyrosine'], ['NC(C(O)c1ccccc1)C(=O)O', '3-Fenilserina', '3-Phenylserine'], ['NC(CC(=O)O)c1ccc(O)cc1', 'β-Tirosina', 'β-Tyrosine']],
      h: [[7.08, 2, [[8.5, 1]], 'H meta a OH'], [6.79, 2, [[8.5, 1]], 'H orto a OH'], [3.83, 1, [[7.8, 1], [5.2, 1]], 'CH–N'], [3.09, 1, [[14.7, 1], [5.2, 1]], 'CH₂'], [2.94, 1, [[14.7, 1], [7.8, 1]], 'CH₂']], c: [[171.3, 'C'], [155.1, 'C'], [130.8, 'CH'], [125.5, 'C'], [115.9, 'CH'], [54, 'CH'], [34.7, 'CH2']], ms: [],
      passi: [['Si contano 7 H su 11: gli altri quattro (NH₃⁺, OH, COOH) si sono scambiati con D₂O.', 'Only 7 of 11 H are seen: the other four (NH₃⁺, OH, COOH) exchanged with D₂O.'], ['Due sistemi da 2 H (J 8,5) e C–O a 155: fenolo para-disostituito.', 'Two 2H systems (J 8.5) and a C–O at 155: para-disubstituted phenol.'], ['CH a 3,83 e due H diastereotopici di un CH₂ (²J = 14,7): –CH₂–CH(N)–COOH. Il C a 34,7 è il CH₂ benzilico, quello a 54 porta l\'azoto.', 'CH at 3.83 and two diastereotopic H of a CH₂ (²J = 14.7): –CH₂–CH(N)–COOH. C at 34.7 is the benzylic CH₂, the one at 54 bears nitrogen.']] },
    { f: 'C5H7IO2', opz: [['CCOC(=O)/C=C\\I', '(Z)-3-Iodoacrilato di etile', 'Ethyl (Z)-3-iodoacrylate'], ['CCOC(=O)/C=C/I', '(E)-3-Iodoacrilato di etile', 'Ethyl (E)-3-iodoacrylate'], ['CCOC(=O)C(=C)I', '2-Iodoacrilato di etile', 'Ethyl 2-iodoacrylate'], ['C=CCOC(=O)CI', 'Iodoacetato di allile', 'Allyl iodoacetate']],
      h: [[7.46, 1, [[8.8, 1]], '=CH'], [6.9, 1, [[8.8, 1]], '=CH'], [4.25, 2, [[7.1, 3]], 'OCH₂'], [1.32, 3, [[7.1, 2]], 'CH₃']], c: [[164.4, 'C'], [129.8, 'CH'], [94.8, 'CH'], [60.6, 'CH2'], [14.1, 'CH3']], ms: [],
      passi: [['Quartetto e tripletto da 7,1 Hz con C=O a 164: estere etilico coniugato.', 'Quartet and triplet of 7.1 Hz with C=O at 164: conjugated ethyl ester.'], ['Il CH vinilico a soli 94,8 ppm porta lo iodio: è l\'effetto dell\'atomo pesante, che scherma.', 'The vinyl CH at only 94.8 ppm bears iodine: the heavy-atom effect, which shields.'], ['J = 8,8 Hz fra i vinilici: cis, cioè (Z). Nell\'isomero (E) sarebbe circa 15 Hz.', 'J = 8.8 Hz between vinyl H: cis, i.e. (Z). In the (E) isomer it would be about 15 Hz.']] }
  ];

  var PROBLEMI = [
    { testo: ['(E)-Pent-3-en-2-one + H₂, Pd/C → pentan-2-one. Nella miscela il CH₃CO del prodotto integra 3,00 e quello del substrato 0,60. Qual è la conversione, in %?', '(E)-Pent-3-en-2-one + H₂, Pd/C → pentan-2-one. In the mixture the product CH₃CO integrates 3.00 and that of the substrate 0.60. What is the conversion, in %?'], val: 100 * 3 / 3.6, tol: 1, um: '%', sol: ['I due segnali vengono entrambi da un CH₃, quindi si confrontano direttamente: 3,00 / (3,00 + 0,60) = 83,3 %.', 'Both signals come from a CH₃, so they compare directly: 3.00 / (3.00 + 0.60) = 83.3 %.'] },
    { testo: ['Dalla riduzione dei 2,6-dimetilcicloesanoni si ottengono tre alcoli. I CH–OH integrano 1,00 (t, J 2,1 Hz), 0,35 (dd, J 7,7 e 4,1) e 1,00 (t, J 9,5). Quale percentuale della miscela è l\'alcol con OH equatoriale e i due metili equatoriali?', 'Reduction of the 2,6-dimethylcyclohexanones gives three alcohols. The CH–OH integrate 1.00 (t, J 2.1 Hz), 0.35 (dd, J 7.7 and 4.1) and 1.00 (t, J 9.5). What percentage of the mixture is the alcohol with equatorial OH and both methyls equatorial?'], val: 100 / 2.35, tol: 0.7, um: '%', sol: ['OH equatoriale ⇒ H1 assiale, trans-diassiale (≈ 175°) ai due H vicini: tripletto con J grande, 9,5 Hz. 1,00 / (1,00 + 0,35 + 1,00) = 42,6 %. Il t da 2,1 Hz è l\'alcol con OH assiale (diedri ≈ 58°); il dd è quello con un metile assiale.', 'Equatorial OH ⇒ axial H1, trans-diaxial (≈ 175°) to both neighbours: triplet with a large J, 9.5 Hz. 1.00 / (1.00 + 0.35 + 1.00) = 42.6 %. The 2.1 Hz t is the axial-OH alcohol (dihedrals ≈ 58°); the dd is the one with an axial methyl.'] },
    { testo: ['Un quartetto AB ha righe a 1204,0 – 1192,4 – 1188,4 – 1176,8 Hz. Quanto vale Δν fra i due nuclei, in Hz?', 'An AB quartet has lines at 1204.0 – 1192.4 – 1188.4 – 1176.8 Hz. What is Δν between the two nuclei, in Hz?'], val: Math.sqrt((1204 - 1176.8) * (1192.4 - 1188.4)), tol: 0.3, um: 'Hz', sol: ['In un AB la distanza fra i centri dei doppietti NON è Δν. Vale Δν = √[(f₁−f₄)(f₂−f₃)] = √(27,2 × 4,0) = 10,4 Hz, mentre J = f₁−f₂ = 11,6 Hz.', 'In an AB the distance between doublet centres is NOT Δν. Use Δν = √[(f₁−f₄)(f₂−f₃)] = √(27.2 × 4.0) = 10.4 Hz, while J = f₁−f₂ = 11.6 Hz.'] }
  ];

  /* spettro ¹H ricalcolato dai dati (primo ordine; «m» = gobba di righe fitte) */
  function spettroH(C, mhz) {
    var r = [], larghi = [];
    C.h.forEach(function (s) {
      var c = s[0] * mhz;
      if (s[2] === 'largo') { larghi.push({ hz: c, I: s[1] }); return; }
      if (s[2] === 'm') { for (var i = -6; i <= 6; i++) r.push({ hz: c + i * 2.6, I: s[1] * Math.exp(-i * i / 14) / 6.6 }); return; }
      var m = multipletto(s[2]), tot = m.reduce(function (a, l) { return a + l.I; }, 0); m.forEach(function (l) { r.push({ hz: c + l.hz, I: s[1] * l.I / tot }); });
    });
    return { righe: r, larghi: larghi };
  }
  function descriviH(s) { return s[2] === 'm' ? 'm' : s[2] === 'largo' ? t('largo', 'broad') : (function () { var J = []; s[2].forEach(function (x) { for (var i = 0; i < x[1]; i++) J.push(x[0]); }); return sigla(J) + (J.length ? ' (J ' + s[2].map(function (x) { return f1(x[0]); }).join('; ') + ')' : ''); })(); }
  function insaturazioni(f) { var n = { C: 0, H: 0, N: 0, X: 0 }; f.replace(/([A-Z][a-z]?)(\d*)/g, function (_, e, k) { k = +(k || 1); if (e === 'C' || e === 'H' || e === 'N') n[e] += k; else if (/^(F|Cl|Br|I)$/.test(e)) n.X += k; }); return n.C - (n.H + n.X) / 2 + n.N / 2 + 1; }
  function sotto(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }

  function schedaElucida(div) {
    stile();
    nota(div, 'Scegli la struttura che spiega <b>tutti</b> i dati. Gli spettri qui sotto sono ricalcolati dai valori in tabella (non sono scansioni); i dati sono valori sperimentali arrotondati.',
      'Choose the structure that explains <b>all</b> the data. The spectra below are recalculated from the tabulated values (they are not scans); data are rounded experimental values.');
    var st = { i: 0, giuste: {}, aiuti: 0 }, sel = F.scelta(div, ['Composto', 'Compound'], COMPOSTI.map(function (c, i) { return [String(i), (i + 1) + ' · ' + c.f]; }), '0', function (v) { st.i = +v; carica(); });
    var tema = F.el('div', { 'class': 'bsiFX-nota' }); div.appendChild(tema);
    var pH = F.tela(div, 0.38), zoom = F.el('div', { 'class': 'bsiFX-cursore' }), pC = F.tela(div, 0.3), dati = ris(div), scelte = F.el('div', { 'class': 'bsiNP-scelte' }); div.insertBefore(zoom, pC); div.appendChild(scelte);
    var selZ = null, z = -1, bt = F.el('div'), esito; div.appendChild(bt);
    F.bottone(bt, ['💡 Un indizio', '💡 A hint'], function () { var C = COMPOSTI[st.i]; if (st.aiuti < C.passi.length) { st.aiuti++; indizi(); } });
    F.bottone(bt, ['Composto successivo →', 'Next compound →'], function () { st.i = (st.i + 1) % COMPOSTI.length; sel.value = String(st.i); carica(); });
    esito = ris(div);
    function indizi() { var C = COMPOSTI[st.i]; esito.innerHTML = (esito.dataset.v || '') + '<ol style="margin:6px 0;padding-left:20px">' + C.passi.slice(0, st.aiuti).map(function (p) { return '<li>' + tt(p) + '</li>'; }).join('') + '</ol>'; }
    function grafici() {
      var C = COMPOSTI[st.i], mhz = 300, S = spettroH(C, mhz), top = Math.max.apply(null, C.h.map(function (s) { return s[0]; })), a = 0, b = Math.max(10, top + 1), n = 6000; if (z >= 0) { a = C.h[z][0] - 0.16; b = C.h[z][0] + 0.16; n = 1200; }
      var hz = assi(a * mhz, b * mhz, n), y = curva(S.righe, hz, z >= 0 ? 0.8 : 1.6); S.larghi.forEach(function (l) { hz.forEach(function (x, i) { var d = (x - l.hz) / 18; y[i] += l.I * 0.12 / (1 + d * d); }); });
      var m = Math.max.apply(null, y) || 1;
      F.grafico(pH, { serie: [{ x: hz.map(function (v) { return v / mhz; }), y: y.map(function (v) { return v / m; }), col: '#38bdf8', larg: 1.4 }], xmin: a, xmax: b, ymin: 0, ymax: 1.08, invertiX: true, xl: ['¹H · δ (ppm), 300 MHz', '¹H · δ (ppm), 300 MHz'], descr: t('Spettro ¹H ricalcolato', 'Recalculated ¹H spectrum') });
      pC.style.display = C.c.length ? '' : 'none';
      if (C.c.length) F.grafico(pC, { barre: C.c.map(function (s) { return { x: s[0], y: s[1] === 'C' ? 0.45 : s[1] === 'CH2' ? 0.9 : -0.9, col: s[1] === 'C' ? '#b0bec5' : s[1] === 'CH2' ? '#fb923c' : s[1] === 'CH' ? '#38bdf8' : '#34d399', larg: 2.4 }; }), xmin: 0, xmax: 215, ymin: -1.1, ymax: 1.1, linee: [{ y: 0, col: '#54708f' }], invertiX: true, xl: ['¹³C-APT · δ (ppm): C e CH₂ in su, CH e CH₃ in giù', '¹³C-APT · δ (ppm): C and CH₂ up, CH and CH₃ down'], descr: t('Spettro ¹³C-APT ricalcolato', 'Recalculated ¹³C-APT spectrum') });
    }
    function carica() {
      var C = COMPOSTI[st.i]; z = -1; st.aiuti = 0; esito.dataset.v = '';
      tema.style.display = C.tema ? '' : 'none'; if (C.tema) tema.textContent = tt(C.tema);
      zoom.innerHTML = ''; selZ = F.scelta(zoom, ['Ingrandisci un segnale ¹H', 'Enlarge a ¹H signal'], [['-1', t('tutto lo spettro', 'whole spectrum')]].concat(C.h.map(function (s, i) { return [String(i), f1(s[0], 2) + ' ppm']; })), '-1', function (v) { z = +v; grafici(); });
      dati.innerHTML = '<b>' + sotto(C.f) + '</b> · ' + t('insaturazioni', 'unsaturations') + ' = ' + insaturazioni(C.f) +
        '<table><tr><th>¹H δ</th><th>nH</th><th>' + t('forma', 'shape') + '</th></tr>' + C.h.map(function (s) { return '<tr><td>' + f1(s[0], 2) + '</td><td>' + s[1] + '</td><td>' + descriviH(s) + '</td></tr>'; }).join('') + '</table>' +
        (C.c.length ? '<b>¹³C</b>: ' + C.c.map(function (s) { return f1(s[0]) + ' (' + sotto(s[1]) + ')'; }).join(', ') + '<br>' : '') +
        (C.ms.length ? '<b>EI-MS</b> m/z (%): ' + C.ms.map(function (s) { return s[0] + ' (' + s[1] + ')'; }).join(', ') + '<br>' : '') + (C.ir ? '<b>IR</b> (cm⁻¹): ' + C.ir.map(function (s) { return s[0]; }).join(', ') : '');
      var ord = C.opz.map(function (o, i) { return i; }), sem = st.i * 7 + 3; for (var i = 3; i > 0; i--) { sem = (sem * 31 + 11) % 101; var k = sem % (i + 1), x = ord[i]; ord[i] = ord[k]; ord[k] = x; }
      scelte.innerHTML = '';
      ord.forEach(function (io) {
        var o = C.opz[io], b = F.el('button', { type: 'button', 'data-k': String(io) }), sv = null; try { sv = globale.BSINMR && globale.BSINMR.strutturaConAtomi(o[0], [], 220, 150); } catch (e) { }
        if (sv) { var q = F.el('span', { 'class': 'mol', 'aria-hidden': 'true' }); q.innerHTML = sv.replace(/<\?xml[^>]*\?>/, ''); b.appendChild(q); }
        b.appendChild(document.createTextNode(t(o[1], o[2])));
        b.onclick = function () { var ok = io === 0; b.className = ok ? 'si' : 'no'; if (ok) { st.giuste[st.i] = 1; st.aiuti = C.passi.length; }
          esito.dataset.v = '<span class="bsiNP-' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✓ ' + t(o[1], o[2]) : t('✗ Non spiega tutti i dati: ', '✗ It does not explain all the data: ') + t(o[1], o[2])) + '</span> · ' + t('riconosciuti', 'solved') + ' ' + Object.keys(st.giuste).length + '/' + COMPOSTI.length + (ok ? '<br>' + C.h.map(function (s) { return f1(s[0], 2) + ' ' + s[3]; }).join(' · ') : ''); if (!ok && st.aiuti < 1) st.aiuti = 1; indizi(); };
        scelte.appendChild(b);
      });
      indizi(); grafici();
    }
    F.alRidimensiona(grafici); carica();

    var P = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(P); P.appendChild(F.el('h4', { style: 'margin:4px 0;color:#5eead4', testo: t('Problemi con i numeri', 'Problems with numbers') }));
    PROBLEMI.forEach(function (p) {
      var r = ris(P), i = F.el('input', { 'class': 'bsiNP-num', type: 'text', inputmode: 'decimal', 'aria-label': t('Risposta in ', 'Answer in ') + p.um }), e = F.el('div');
      r.appendChild(F.el('div', { testo: tt(p.testo) })); r.appendChild(i); r.appendChild(document.createTextNode(' ' + p.um + ' '));
      F.bottone(r, ['Controlla', 'Check'], function () { var v = parseFloat(String(i.value).replace(',', '.')); if (!isFinite(v)) { e.textContent = t('Scrivi un numero.', 'Type a number.'); return; } var ok = Math.abs(v - p.val) <= p.tol; e.innerHTML = '<span class="bsiNP-' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✓' : '✗') + '</span> ' + tt(p.sol); }); r.appendChild(e);
    });
  }

  globale.BSINmrPalestra = {
    esatto: esatto, primoOrdine: primoOrdine, multipletto: multipletto, mann: mann, sigla: sigla, raggruppaJ: raggruppaJ, generaEsercizio: generaEsercizio, distrattori: distrattori,
    scambio: scambio, coalescenza: coalescenza, eyring: eyring, tCoalescenza: tCoalescenza, apt: apt, componenti: componenti, insaturazioni: insaturazioni,
    SISTEMI: SISTEMI, COMPOSTI: COMPOSTI, PROBLEMI: PROBLEMI,
    schede: [
      { nome: ['🌳 Multipletti', '🌳 Multiplets'], costruisci: schedaMultipletti },
      { nome: ['🧲 Spin veri', '🧲 Real spins'], costruisci: schedaSpin },
      { nome: ['🔄 Scambio', '🔄 Exchange'], costruisci: schedaScambio },
      { nome: ['🧭 APT in 3D', '🧭 APT in 3D'], costruisci: schedaAPT },
      { nome: ['🔎 Elucidazione', '🔎 Elucidation'], costruisci: schedaElucida }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
