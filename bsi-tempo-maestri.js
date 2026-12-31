/* ═══════════════════════════════════════════════════════════════════════════
   bsi-tempo-maestri.js — ⏳ Il tempo secondo Einstein, Fermi, Feynman, Hawking e Thorne
   BioSpecInfo · © Samuele Pio Provenzano

   Sei schede in più per la sezione «Il tempo»: ognuna parte da un lavoro
   pubblicato e lo ricalcola dal vivo. I numeri li controlla test_maestri.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica; if (!F) return;
  var t = F.t, el = F.el, fmt = F.fmt, PI = Math.PI;
  /* CODATA 2018; costante di Fermi e masse: Particle Data Group */
  var c = 299792458, G = 6.6743e-11, hb = 1.054571817e-34, kB = 1.380649e-23, ANNO = 3.15576e7, MS = 1.98841e30, GF = 1.1663787e-5, hGeV = 6.582119569e-25, ME = 9.1093837e-31;

  var K = {
    tempHawking: function (M) { return hb * c * c * c / (8 * PI * G * M * kB); },
    vitaBuco: function (M) { return 5120 * PI * G * G * M * M * M / (hb * Math.pow(c, 4)); },
    massaPerVita: function (s) { return Math.pow(s * hb * Math.pow(c, 4) / (5120 * PI * G * G), 1 / 3); },
    /* Kerr, orbite circolari equatoriali concordi; spin a = 1 − e, raggi in GM/c². ISCO: Bardeen, Press e Teukolsky 1972 */
    isco: function (e) { var a = 1 - e, z1 = 1 + Math.cbrt(e * (2 - e)) * (Math.cbrt(1 + a) + Math.cbrt(e)), z2 = Math.sqrt(3 * a * a + z1 * z1); return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); },
    ritmoOrbita: function (r, e) { var a = 1 - e, q = 1 - 3 / r + 2 * a / Math.pow(r, 1.5); return q <= 0 ? 0 : Math.sqrt(q) / (1 + a / Math.pow(r, 1.5)); },
    /* due bocche di wormhole: una fa andata e ritorno a velocità b per T anni; sfasamento accumulato */
    sfasamento: function (b, T) { return T * (1 - Math.sqrt(1 - b * b)); },
    /* Fermi: decadimento leptonico, m in GeV → vita media parziale in s (massa dell'elettrone e correzioni radiative trascurate) */
    vitaFermi: function (m) { return hGeV * 192 * PI * PI * PI / (GF * GF * Math.pow(m, 5)); },
    /* Feynman: cammino spezzato a metà strada, scostato di y: fase in più rispetto alla retta */
    fase: function (m, y, T) { return 2 * m * y * y / (hb * T); },
    tubo: function (m, T) { return Math.sqrt(PI * hb * T / (2 * m)); },
    gamma: function (b) { return 1 / Math.sqrt(1 - b * b); }
  };
  F.calcolo.tempoMaestri = K;

  function griglia(div) { var gr = el('div', { 'class': 'bsiFX-griglia' }), pan = el('div', { 'class': 'bsiFX-pannello' }), dx = el('div'); gr.appendChild(pan); gr.appendChild(dx); div.appendChild(gr); return { pan: pan, dx: dx }; }
  function nota(p, it, en) { var n = el('div', { 'class': 'bsiFX-nota', html: t(it, en) }); p.appendChild(n); return n; }
  function scrivi(q, x, y, s, col, al) { q.fillStyle = col || '#cfe3f7'; q.font = '12px system-ui,sans-serif'; q.textAlign = al || 'left'; q.fillText(s, x, y); }
  function durata(s) { var a = s / ANNO; return a >= 1e6 ? fmt(a) + t(' anni', ' years') : a >= 1 ? a.toFixed(a < 100 ? 2 : 0) + t(' anni', ' years') : s >= 86400 ? (s / 86400).toFixed(1) + t(' giorni', ' days') : s >= 3600 ? (s / 3600).toFixed(1) + t(' ore', ' hours') : s >= 60 ? (s / 60).toFixed(1) + ' min' : fmt(s) + ' s'; }

  /* ── Einstein 1905: l'orologio a luce ── */
  function luce(div) {
    var Q = griglia(div), b = 0.6, T = 0;
    nota(Q.pan, 'Un lampo rimbalza fra due specchi: ogni andata e ritorno è un tic. Se l’orologio si muove, per chi sta fermo la luce percorre una diagonale più lunga. La sua velocità però è sempre c, quindi il tic dura di più: <b>γ = 1/√(1 − v²/c²)</b>. È il ragionamento della relatività ristretta di Einstein (1905): non è l’orologio a guastarsi, è il tempo.', 'A flash bounces between two mirrors: each round trip is a tick. If the clock moves, someone at rest sees the light follow a longer diagonal. Its speed is still c, so the tick lasts longer: <b>γ = 1/√(1 − v²/c²)</b>. This is the reasoning of Einstein’s special relativity (1905): the clock is not faulty, time itself is.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.62), s0 = { cv: cv, t: 0 };
    function testo() { var y = K.gamma(b); s0.b = b; out.innerHTML = 'v = ' + b.toFixed(3) + ' c: γ = <b>' + y.toFixed(4) + '</b>. ' + t('Mentre qui passa un’ora, su quell’orologio passano <b>', 'While one hour passes here, that clock shows <b>') + (60 / y).toFixed(2) + ' min</b>.'; }
    F.cursore(Q.pan, ['Velocità v/c', 'Speed v/c'], 0, 0.995, 0.005, b, function (v) { b = v; testo(); }, function (v) { return v.toFixed(3); }); testo();
    s0.ctl = F.anima(cv, function (dt) {
      T += dt; s0.t = T; var P = F.pennello(cv), q = P.q, W = P.W, L = P.H * 0.26, y = K.gamma(b), per = 1.6;
      [[0, P.H * 0.12, 1, '#5eead4', t('orologio fermo', 'clock at rest')], [b, P.H * 0.58, y, '#ffb86b', t('orologio in moto', 'moving clock')]].forEach(function (o) {
        var f = T / (per * o[2]), n = Math.floor(f), u = f - n, corsa = W * 0.72, x = 60 + (o[0] * T * (2 * L / per)) % corsa, h = u < 0.5 ? 2 * u : 2 - 2 * u;
        /* la scia: la luce vista da chi sta fermo, stessa lunghezza nello stesso tempo per i due orologi */
        q.strokeStyle = o[3]; q.globalAlpha = 0.45; q.lineWidth = 2; q.beginPath(); var primo = true; for (var k = 0; k <= 60; k++) { var tk = T - k * 0.03; if (tk < 0) break; var fk = tk / (per * o[2]), uk = fk - Math.floor(fk), hk = uk < 0.5 ? 2 * uk : 2 - 2 * uk, xk = x - o[0] * k * 0.03 * (2 * L / per); if (xk < 40) break; if (primo) q.moveTo(xk, o[1] + L * (1 - hk)); else q.lineTo(xk, o[1] + L * (1 - hk)); primo = false; } q.stroke(); q.globalAlpha = 1;
        var w = 26 / o[2]; q.fillStyle = '#9fb3c8'; q.fillRect(x - w, o[1] - 5, 2 * w, 4); q.fillRect(x - w, o[1] + L + 1, 2 * w, 4); q.fillStyle = '#fff'; q.beginPath(); q.arc(x, o[1] + L * (1 - h), 5, 0, 7); q.fill();
        scrivi(q, 8, o[1] - 12, o[4] + ': ' + n + ' tic', o[3]);
      }); return true;
    }, { ricomincia: function () { T = 0; } }); return s0;
  }

  /* ── Kerr: il pianeta di «Interstellar» ── */
  function kerr(div) {
    var Q = griglia(div), le = -13.886;
    nota(Q.pan, 'Un’ora laggiù, sette anni qui. Per il film «Interstellar» Kip Thorne ha cercato quanto deve ruotare un buco nero perché un pianeta resti in orbita stabile con questo rallentamento. In orbita circolare nella metrica di Kerr <b>dτ/dt = √(1 − 3/r + 2a/r^{3/2}) / (1 + a/r^{3/2})</b> (r in GM/c²). Qui il pianeta sta sull’ultima orbita stabile.', 'One hour there, seven years here. For the film “Interstellar” Kip Thorne worked out how fast a black hole must spin for a planet to stay in a stable orbit with this slowdown. For a circular orbit in the Kerr metric <b>dτ/dt = √(1 − 3/r + 2a/r^{3/2}) / (1 + a/r^{3/2})</b> (r in GM/c²). Here the planet sits on the last stable orbit.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.62), p = 0, cv2 = F.tela(Q.dx, 0.5), s0 = { cv: cv, t: 0 };
    function dati() { var e = Math.pow(10, le), r = K.isco(e), s = K.ritmoOrbita(r, e); return { e: e, r: r, s: s }; }
    function ridisegna() {
      var d = dati(), xs = [], ys = []; for (var i = -160; i <= 0; i += 2) { var e = Math.pow(10, i / 10); xs.push(i / 10); ys.push(-Math.log10(K.ritmoOrbita(K.isco(e), e))); }
      F.grafico(cv2, { serie: [{ x: xs, y: ys, col: '#5eead4', larg: 2.5 }], punti: [{ x: le, y: -Math.log10(d.s), col: '#ff8f6b' }], linee: [{ y: Math.log10(7 * ANNO / 3600), col: '#8494a8', etich: t('1 h = 7 anni', '1 h = 7 years') }], xl: ['log₁₀(1 − a)', 'log₁₀(1 − a)'], yl: ['log₁₀ (dt/dτ)', 'log₁₀ (dt/dτ)'] });
      out.innerHTML = '1 − a = ' + fmt(d.e) + ', r = ' + (d.r < 1.01 ? '1 + ' + fmt(d.r - 1) : d.r.toFixed(3)) + ' GM/c².<br>' + t('Un’ora sul pianeta = <b>', 'One hour on the planet = <b>') + durata(3600 / d.s) + '</b>.<br>' + t('Per «7 anni» serve 1 − a ≈ 10⁻¹⁴: possibile sulla carta. Nei dischi di accrescimento reali Thorne (1974) trovò un limite di circa a = 0,998.', 'For “7 years” 1 − a ≈ 10⁻¹⁴ is needed: possible on paper. For real accretion discs Thorne (1974) found a limit of about a = 0.998.');
    }
    F.cursore(Q.pan, ['Spin: log₁₀(1 − a)', 'Spin: log₁₀(1 − a)'], -15, 0, 0.001, le, function (v) { le = v; ridisegna(); }, function (v) { return v.toFixed(2); });
    F.bottone(Q.pan, ['Il pianeta del film', 'The film planet'], function () { le = -13.886; imposta(); }); F.bottone(Q.pan, ['a = 0,998', 'a = 0.998'], function () { le = Math.log10(0.002); imposta(); }); F.bottone(Q.pan, ['Senza rotazione', 'No spin'], function () { le = 0; imposta(); });
    function imposta() { var i = Q.pan.querySelector('input[type=range]'); i.value = le; i.dispatchEvent(new Event('input')); }
    ridisegna(); F.alRidimensiona(ridisegna);
    s0.ctl = F.anima(cv, function (dt) {
      p += dt; s0.t = p; s0.d = dati(); var P = F.pennello(cv), q = P.q, d = s0.d, cx = P.W * 0.36, cy = P.H * 0.52, Rp = Math.min(P.W * 0.3, P.H * 0.4), scala = Rp / 6, ro = Math.max(1, d.r) * scala + 6, rh = (1 + Math.sqrt(d.e * (2 - d.e))) * scala, gr = q.createRadialGradient(cx, cy, rh, cx, cy, Rp * 1.15);
      gr.addColorStop(0, 'rgba(255,190,90,.55)'); gr.addColorStop(0.5, 'rgba(255,120,40,.18)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, Rp * 1.15, 0, 7); q.fill(); q.fillStyle = '#000'; q.beginPath(); q.arc(cx, cy, rh, 0, 7); q.fill(); q.strokeStyle = '#ffd7a0'; q.lineWidth = 1.5; q.stroke();
      q.strokeStyle = '#4b6a88'; q.setLineDash([4, 4]); q.beginPath(); q.arc(cx, cy, ro, 0, 7); q.stroke(); q.setLineDash([]); var an = p * 6 / (Math.pow(d.r, 1.5) + 1 - d.e); q.fillStyle = '#5eead4'; q.beginPath(); q.arc(cx + ro * Math.cos(an), cy + ro * Math.sin(an), 6, 0, 7); q.fill();
      /* due quadranti: lontano e sul pianeta */
      [[P.H * 0.28, 1, '#cfe3f7', t('lontano', 'far away')], [P.H * 0.72, d.s, '#5eead4', t('pianeta', 'planet')]].forEach(function (o) { var x = P.W * 0.82, r = Math.min(34, P.H * 0.13); q.strokeStyle = o[2]; q.lineWidth = 2; q.beginPath(); q.arc(x, o[0], r, 0, 7); q.stroke(); var a = p * 1.5 * o[1] - PI / 2; q.beginPath(); q.moveTo(x, o[0]); q.lineTo(x + r * 0.8 * Math.cos(a), o[0] + r * 0.8 * Math.sin(a)); q.stroke(); scrivi(q, x, o[0] - r - 6, o[3], o[2], 'center'); });
      return true;
    }, {}); return s0;
  }

  /* ── Morris, Thorne e Yurtsever 1988: la macchina del tempo ── */
  function macchina(div) {
    var Q = griglia(div), b = 0.9, T = 10, L = 2, p = 0;
    nota(Q.pan, 'Morris, Thorne e Yurtsever (1988): se esistesse un wormhole attraversabile, basterebbe portare una bocca in viaggio e riportarla indietro. Come il gemello, torna più giovane di <b>ΔT = T(1 − 1/γ)</b>. Attraverso la gola però le due bocche segnano sempre la stessa ora: chi entra da quella giovane esce dall’altra ΔT prima. Se ΔT supera il tempo L/c che la luce impiega da fuori, si può tornare al punto di partenza prima di essere partiti.', 'Morris, Thorne and Yurtsever (1988): if a traversable wormhole existed, taking one mouth on a trip and bringing it back would be enough. Like the twin, it returns younger by <b>ΔT = T(1 − 1/γ)</b>. Through the throat, though, the two mouths always show the same time: entering the young one, you come out of the other ΔT earlier. If ΔT exceeds the time L/c light needs outside, you can return to your start before you left.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.86), s0 = { cv: cv, t: 0 };
    nota(Q.pan, '⚠️ Ipotesi, non tecnologia: serve materia con energia negativa in quantità mai osservate. Hawking (1992) ha proposto che le leggi della fisica impediscano sempre questi anelli: la «protezione della cronologia». Non è dimostrata. Nella vista dal vero, dentro ogni bocca c’è il cielo dell’altra parte, deviato con la formula esatta del wormhole più semplice (metrica di Ellis), per chi guarda da lontano. Cieli, colori e tubo sono disegnati.', '⚠️ A hypothesis, not technology: it needs negative-energy matter in amounts never observed. Hawking (1992) conjectured that the laws of physics always prevent such loops: “chronology protection”. It is unproven. In the true-to-life view, each mouth shows the sky on the other side, deflected with the exact formula for the simplest wormhole (Ellis metric), for a distant viewer. Skies, colours and tube are drawn.');
    function testo() { var s = K.sfasamento(b, T); out.innerHTML = 'ΔT = <b>' + s.toFixed(2) + t(' anni', ' years') + '</b>; L/c = ' + L.toFixed(1) + t(' anni', ' years') + '. ' + (s > L ? t('🔁 <b>L’anello nel tempo è possibile</b> dopo il ritorno.', '🔁 <b>The time loop is possible</b> after the return.') : t('Nessun anello: da fuori la luce ci mette troppo.', 'No loop: outside, light takes too long.')); }
    F.cursore(Q.pan, ['Velocità della bocca v/c', 'Mouth speed v/c'], 0.05, 0.99, 0.01, b, function (v) { b = v; testo(); }, function (v) { return v.toFixed(2); });
    F.cursore(Q.pan, ['Durata del viaggio T (anni)', 'Trip duration T (years)'], 1, 20, 0.5, T, function (v) { T = v; testo(); }, function (v) { return v.toFixed(1); });
    F.cursore(Q.pan, ['Distanza fra le bocche L (anni luce)', 'Mouth separation L (light years)'], 0.5, 8, 0.1, L, function (v) { L = v; testo(); }, function (v) { return v.toFixed(1); }); testo();
    s0.ctl = F.anima(cv, function (dt) {
      p = (p + dt / 5) % 1; s0.t += dt; s0.b = b; s0.T = T; s0.L = L; var P = F.pennello(cv), q = P.q, s = K.sfasamento(b, T), tm = T + Math.max(s, L) + 3, xm = L + b * T / 2 + 1, k = Math.min((P.H - 46) / tm, (P.W - 70) / xm), X = function (x) { return 46 + x * k; }, Y = function (z) { return P.H - 26 - z * k; }, y = K.gamma(b);
      function linea(pt, col, w, d) { q.strokeStyle = col; q.lineWidth = w; q.setLineDash(d || []); q.beginPath(); pt.forEach(function (z, i) { if (i) q.lineTo(X(z[0]), Y(z[1])); else q.moveTo(X(z[0]), Y(z[1])); }); q.stroke(); q.setLineDash([]); }
      function posB(z) { return z <= 0 || z >= T ? L : z < T / 2 ? L + b * z : L + b * (T - z); }
      linea([[0, 0], [0, tm]], '#5eead4', 3); linea([[L, 0], [L + b * T / 2, T / 2], [L, T], [L, tm]], '#ffb86b', 3); scrivi(q, X(0) - 40, 16, t('bocca A', 'mouth A'), '#5eead4'); scrivi(q, X(L) + 6, 16, t('bocca B', 'mouth B'), '#ffb86b'); scrivi(q, P.W / 2, P.H - 6, t('trattini: stessa ora nella gola', 'dashes: same time in the throat'), '#8fa6bf', 'center');
      /* stessa ora propria */
      for (var u = 0; u <= tm; u += Math.max(1, Math.round(tm / 9))) { var tb = u <= T / y ? u * y : u + s; if (tb <= tm) { linea([[0, u], [posB(tb), tb]], 'rgba(207,227,247,.28)', 1, [3, 4]); } }
      if (s > L) { var tp = T + s + 1.2 > tm ? tm - 0.3 : Math.max(T + 0.4, T + 1.2), a = [L, tp], e = [0, tp - s], f = [L, tp - s + L]; linea([e, f], '#ffd24a', 2.5); linea([f, a], '#ff6b8b', 2.5); linea([a, e], '#c4b5fd', 2.5, [6, 4]);
        var z = p * 3, m = z < 1 ? [a, e, z] : z < 2 ? [e, f, z - 1] : [f, a, z - 2]; q.fillStyle = '#fff'; q.beginPath(); q.arc(X(m[0][0] + (m[1][0] - m[0][0]) * m[2]), Y(m[0][1] + (m[1][1] - m[0][1]) * m[2]), 6, 0, 7); q.fill(); }
      return true;
    }, {}); return s0;
  }

  /* ── Hawking 1974-75: i buchi neri evaporano ── */
  function hawking(div) {
    var Q = griglia(div), lm = 11.24, p = 0, S = [];
    nota(Q.pan, 'Hawking (1974) unisce quanti e gravità: un buco nero irradia come un corpo caldo a <b>T = ħc³/(8πGMk_B)</b>. Più è piccolo, più scotta; irradiando perde massa e accelera. Il tempo totale cresce con il cubo della massa: <b>t = 5120πG²M³/(ħc⁴)</b>.', 'Hawking (1974) joined quanta and gravity: a black hole radiates like a hot body at <b>T = ħc³/(8πGMk_B)</b>. The smaller, the hotter; as it radiates it loses mass and speeds up. The total time grows as the cube of the mass: <b>t = 5120πG²M³/(ħc⁴)</b>.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.6), cv2 = F.tela(Q.dx, 0.45), s0 = { cv: cv, t: 0 };
    nota(Q.pan, 'La formula considera solo fotoni e un corpo nero perfetto: con tutte le particelle i buchi neri caldissimi durano meno. Nessuno ha ancora osservato questa radiazione: per un buco nero stellare è molto più fredda del fondo cosmico (2,725 K), quindi oggi assorbe più di quanto emette. Nella vista dal vero le stelle sono piegate con il calcolo, un raggio di luce per pixel; il colore e la luminosità del buco, i puntini e il lampo finale sono disegnati.', 'The formula counts only photons and a perfect black body: with all particles, very hot black holes live shorter. Nobody has observed this radiation yet: for a stellar black hole it is far colder than the cosmic background (2.725 K), so today it absorbs more than it emits. In the true-to-life view the stars are bent by calculation, one light ray per pixel; the colour and brightness of the hole, the dots and the final flash are drawn.');
    function ridisegna() { var M = Math.pow(10, lm), xs = [], ys = []; for (var i = 0; i <= 100; i++) { xs.push(i / 100); ys.push(Math.cbrt(1 - i / 100)); } F.grafico(cv2, { serie: [{ x: xs, y: ys, col: '#c4b5fd', larg: 2.5 }], xl: ['frazione della vita', 'fraction of lifetime'], yl: ['massa rimasta', 'mass left'] });
      out.innerHTML = 'M = ' + fmt(M) + ' kg' + (M > MS / 100 ? ' = ' + fmt(M / MS) + t(' Soli', ' Suns') : '') + ': T = <b>' + fmt(K.tempHawking(M)) + ' K</b>, r_s = ' + fmt(2 * G * M / (c * c)) + ' m, ' + t('evapora in <b>', 'evaporates in <b>') + durata(K.vitaBuco(M)) + '</b>.'; }
    F.cursore(Q.pan, ['Massa: log₁₀(M/kg)', 'Mass: log₁₀(M/kg)'], 5, 40, 0.01, lm, function (v) { lm = v; ridisegna(); }, function (v) { return v.toFixed(2); });
    [[['Finisce oggi', 'Ending today'], Math.log10(K.massaPerVita(13.787e9 * ANNO))], [['Terra', 'Earth'], Math.log10(5.972e24)], [['Sole', 'Sun'], Math.log10(MS)], [['Sgr A*', 'Sgr A*'], Math.log10(4.3e6 * MS)]].forEach(function (x) { F.bottone(Q.pan, x[0], function () { var i = Q.pan.querySelector('input[type=range]'); i.value = x[1]; i.dispatchEvent(new Event('input')); }); });
    ridisegna(); F.alRidimensiona(ridisegna);
    s0.ctl = F.anima(cv, function (dt) {
      p = (p + dt / 9) % 1.12; s0.t += dt; s0.p = p; s0.m = p < 1 ? Math.cbrt(1 - p) : 0; s0.S = S; s0.H = cv.clientHeight || 300; var P = F.pennello(cv), q = P.q, cx = P.W / 2, cy = P.H / 2, m = p < 1 ? Math.cbrt(1 - p) : 0, R = P.H * 0.3 * m, i;
      var n = m > 0 ? Math.min(9, 0.5 / Math.max(0.08, m * m)) : 0; if (Math.random() < n * dt * 12) { var a = Math.random() * 2 * PI; S.push([a, R + 2, m]); }
      S = S.filter(function (z) { z[1] += dt * 150; return z[1] < P.W; }); S.forEach(function (z) { var x = cx + z[1] * Math.cos(z[0]), y = cy + z[1] * Math.sin(z[0]), cal = 1 - z[2]; q.fillStyle = 'rgb(255,' + Math.round(110 + 130 * cal) + ',' + Math.round(60 + 195 * cal) + ')'; q.beginPath(); q.arc(x, y, 2.4, 0, 7); q.fill(); });
      if (m > 0) { q.strokeStyle = '#ffcf8a'; q.lineWidth = 1 + 4 * (1 - m); q.fillStyle = '#000'; q.beginPath(); q.arc(cx, cy, Math.max(1, R), 0, 7); q.fill(); q.stroke(); } else { for (i = 3; i > 0; i--) { q.fillStyle = 'rgba(255,240,210,' + 0.25 * (1.12 - p) / 0.12 + ')'; q.beginPath(); q.arc(cx, cy, i * 60 * (p - 1) / 0.12, 0, 7); q.fill(); } }
      scrivi(q, 10, 18, t('massa: ', 'mass: ') + Math.round(100 * m) + '%', '#cfe3f7'); scrivi(q, 10, 34, t('temperatura: ×', 'temperature: ×') + (m > 0 ? (1 / m).toFixed(2) : '∞'), '#ffcf8a'); return true;
    }, { ricomincia: function () { p = 0; S = []; } }); return s0;
  }

  /* ── Fermi 1934: quanto vive una particella ── */
  function fermi(div) {
    var Q = griglia(div), lm = Math.log10(0.1056584);
    nota(Q.pan, 'Nel 1934 Fermi descrive il decadimento β come un’interazione in un punto, con una sola costante G_F. Dalla stessa costante esce la vita media dei leptoni pesanti: <b>τ = 192π³ħ⁷/(G_F² m⁵ c⁴)</b>. La massa conta alla quinta potenza: raddoppiarla accorcia la vita 32 volte.', 'In 1934 Fermi described β decay as an interaction at a point, with a single constant G_F. The same constant gives the lifetime of heavy leptons: <b>τ = 192π³ħ⁷/(G_F² m⁵ c⁴)</b>. Mass counts to the fifth power: doubling it cuts the life 32-fold.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.62), cv2 = F.tela(Q.dx, 0.42), N = 160, V = [], tt0 = 0, s0 = { cv: cv2, t: 0 };
    nota(Q.pan, 'Muone: calcolato 2,187 µs, misurato 2,197 µs; la differenza (0,5%) viene dalla massa dell’elettrone e dalle correzioni radiative. Tau: la formula dà la vita per il solo canale elettronico; moltiplicata per la frazione misurata, 17,8%, dà 2,90·10⁻¹³ s, come l’esperimento. Dati: Particle Data Group.', 'Muon: computed 2.187 µs, measured 2.197 µs; the 0.5% gap comes from the electron mass and radiative corrections. Tau: the formula gives the lifetime for the electron channel only; times the measured fraction, 17.8%, it gives 2.90·10⁻¹³ s, as measured. Data: Particle Data Group.');
    function ridisegna() { var m = Math.pow(10, lm), xs = [], ys = []; for (var i = -12; i <= 5; i++) { xs.push(i / 10); ys.push(Math.log10(K.vitaFermi(Math.pow(10, i / 10)))); } F.grafico(cv, { serie: [{ x: xs, y: ys, col: '#5eead4', larg: 2.5 }], punti: [{ x: lm, y: Math.log10(K.vitaFermi(m)), col: '#ff8f6b' }, { x: Math.log10(0.1056584), y: Math.log10(2.19698e-6), col: '#ffd24a' }, { x: Math.log10(1.77686), y: Math.log10(2.903e-13 / 0.1782), col: '#ffd24a' }], xl: ['log₁₀(massa in GeV/c²)', 'log₁₀(mass in GeV/c²)'], yl: ['log₁₀(τ in s)', 'log₁₀(τ in s)'] });
      out.innerHTML = 'm = ' + (m * 1000).toFixed(1) + ' MeV/c²: τ = <b>' + fmt(K.vitaFermi(m)) + ' s</b>. ' + t('Punti gialli: muone e tau misurati.', 'Yellow dots: measured muon and tau.'); }
    F.cursore(Q.pan, ['Massa: log₁₀(m/GeV)', 'Mass: log₁₀(m/GeV)'], -1.2, 0.5, 0.001, lm, function (v) { lm = v; ridisegna(); }, function (v) { return v.toFixed(2); }); ridisegna(); F.alRidimensiona(ridisegna);
    function daCapo() { V = []; tt0 = 0; for (var i = 0; i < N; i++) V.push(-Math.log(1 - Math.random())); } daCapo();
    s0.ctl = F.anima(cv2, function (dt) { tt0 += dt / 3; s0.t = tt0; s0.V = V; s0.m = Math.pow(10, lm); var P = F.pennello(cv2), q = P.q, vivi = 0, col = 20, s = Math.min((P.W - 20) / col, (P.H - 50) / 8), x0 = (P.W - s * col) / 2; V.forEach(function (v, i) { var x = x0 + s * (i % col + 0.5), y = 14 + s * (Math.floor(i / col) + 0.5), d = tt0 - v; if (d < 0) { vivi++; q.fillStyle = '#5eead4'; q.beginPath(); q.arc(x, y, s * 0.3, 0, 7); q.fill(); } else { q.strokeStyle = d < 0.12 ? '#ffd24a' : '#24405c'; q.lineWidth = d < 0.12 ? 2 : 1; q.beginPath(); q.arc(x, y, s * (0.3 + (d < 0.12 ? d * 3 : 0)), 0, 7); q.stroke(); } });
      scrivi(q, P.W / 2, P.H - 12, 't = ' + tt0.toFixed(2) + ' τ · ' + t('vivi ', 'alive ') + vivi + ' / ' + N + ' · ' + t('attesi ', 'expected ') + (N * Math.exp(-tt0)).toFixed(0), '#cfe3f7', 'center'); return tt0 < 5.5; }, { ricomincia: daCapo }); return s0;
  }

  /* ── Feynman 1948: tutte le strade insieme ── */
  function feynman(div) {
    var Q = griglia(div), lm = Math.log10(ME), T = 1e-9, p = 0;
    nota(Q.pan, 'Feynman (1948): una particella non sceglie una strada nel tempo, le esplora tutte. Ogni cammino contribuisce con una freccia lunga uguale, girata di un angolo <b>S/ħ</b>, dove S è l’azione. Vicino alla retta le frecce puntano quasi nella stessa direzione e si sommano; lontano girano all’impazzata e si annullano. La traiettoria classica nasce così.', 'Feynman (1948): a particle does not choose one path through time, it explores them all. Each path contributes an arrow of equal length turned by an angle <b>S/ħ</b>, where S is the action. Near the straight line arrows point almost the same way and add up; far away they spin wildly and cancel. That is how the classical trajectory emerges.');
    var out = nota(Q.pan, '', ''), cv = F.tela(Q.dx, 0.8), s0 = { cv: cv, t: 0 };
    function testo() { var m = Math.pow(10, lm); out.innerHTML = 'm = ' + fmt(m) + ' kg, T = ' + fmt(T) + ' s: ' + t('contano i cammini scostati meno di circa <b>', 'paths count if they stray less than about <b>') + fmt(K.tubo(m, T)) + ' m</b> (' + t('fase in più uguale a π', 'extra phase equal to π') + ').'; }
    F.cursore(Q.pan, ['Massa: log₁₀(m/kg)', 'Mass: log₁₀(m/kg)'], -31, -3, 0.01, lm, function (v) { lm = v; testo(); }, function (v) { return v.toFixed(1); });
    [[['Elettrone, 1 ns', 'Electron, 1 ns'], Math.log10(ME), 1e-9], [['Fullerene C₆₀, 1 ms', 'Fullerene C₆₀, 1 ms'], Math.log10(720 * 1.66053907e-27), 1e-3], [['Granello di 1 mg, 1 s', '1 mg grain, 1 s'], -6, 1]].forEach(function (x) { F.bottone(Q.pan, x[0], function () { T = x[2]; var i = Q.pan.querySelector('input[type=range]'); i.value = x[1]; i.dispatchEvent(new Event('input')); }); }); testo();
    nota(Q.pan, 'Particella libera, cammini spezzati in un solo punto a metà tempo: è la versione più semplice della somma, ma la fase è calcolata esattamente. L’asse verticale si misura in unità della larghezza qui sopra. Il tratto dritto al centro della spirale è fatto dai cammini vicini alla retta.', 'Free particle, paths with a single break at half time: the simplest version of the sum, but the phase is exact. The vertical axis is in units of the width above. The straight middle of the spiral comes from paths near the straight line.');
    s0.ctl = F.anima(cv, function (dt) {
      p = (p + dt / 8) % 1; s0.t += dt; s0.p = p; var P = F.pennello(cv), q = P.q, n = 121, Ym = 4.2, h1 = P.H * 0.52, x0 = 24, x1 = P.W - 24, k = Math.floor(Math.min(1, p * 1.25) * n), i, sx = 0, sy = 0, pts = [[0, 0]], hue;
      for (i = 0; i < n; i++) { var y = -Ym + 2 * Ym * i / (n - 1), f = PI * y * y; sx += Math.cos(f) * 2 * Ym / n; sy += Math.sin(f) * 2 * Ym / n; pts.push([sx, sy]); if (i % 3 === 0 && i <= k) { hue = ((f % (2 * PI)) / (2 * PI) * 360).toFixed(0); q.strokeStyle = 'hsla(' + hue + ',85%,65%,' + (Math.abs(y) < 1 ? 0.95 : 0.4) + ')'; q.lineWidth = Math.abs(y) < 1 ? 2 : 1; q.beginPath(); q.moveTo(x0, h1 / 2 + 6); q.lineTo(P.W / 2, h1 / 2 + 6 - y * h1 / 9.4); q.lineTo(x1, h1 / 2 + 6); q.stroke(); } }
      scrivi(q, x0, 14, t('i cammini (colore = fase S/ħ)', 'the paths (colour = phase S/ħ)'), '#cfe3f7'); var s = Math.min(P.W / 1.9, (P.H - h1) / 1.45), cx = P.W / 2 - s * sx / 2, cy = h1 + 34 + (P.H - h1 - 34) / 2 + s * sy / 2;
      q.lineWidth = 2; for (i = 1; i <= Math.min(k + 1, n); i++) { var yy = -Ym + 2 * Ym * (i - 1) / (n - 1), ff = PI * yy * yy; q.strokeStyle = 'hsl(' + ((ff % (2 * PI)) / (2 * PI) * 360).toFixed(0) + ',85%,65%)'; q.beginPath(); q.moveTo(cx + s * pts[i - 1][0], cy - s * pts[i - 1][1]); q.lineTo(cx + s * pts[i][0], cy - s * pts[i][1]); q.stroke(); }
      if (k >= n - 1) { q.strokeStyle = '#fff'; q.lineWidth = 3; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + s * sx, cy - s * sy); q.stroke(); } scrivi(q, x0, h1 + 22, t('le frecce in fila; bianca: la somma', 'arrows tip to tail; white: the sum'), '#cfe3f7'); return true;
    }, { ricomincia: function () { p = 0; } }); return s0;
  }

  /* (v359) ogni pannello restituisce il suo stato: lo legge la scena dal vero (bsi-vive-maestri3d-f.js) */
  g.BSITempoMaestri = [
    { nome: ['💡 Orologio a luce · Einstein', '💡 Light clock · Einstein'], id: 'orologio', costruisci: luce }, { nome: ['🪐 Interstellar · Thorne', '🪐 Interstellar · Thorne'], id: 'interstellar', costruisci: kerr },
    { nome: ['🔁 Macchina del tempo · Thorne', '🔁 Time machine · Thorne'], id: 'thorne', costruisci: macchina }, { nome: ['🔥 Evaporazione · Hawking', '🔥 Evaporation · Hawking'], id: 'hawking', costruisci: hawking },
    { nome: ['☢️ Quanto vive · Fermi', '☢️ How long it lives · Fermi'], id: 'fermi', costruisci: fermi }, { nome: ['🎯 Tutte le strade · Feynman', '🎯 All paths · Feynman'], id: 'feynman', costruisci: feynman }
  ];
})(window);
