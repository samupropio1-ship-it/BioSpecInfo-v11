/* ═══════════════════════════════════════════════════════════════════════════
   bsi-tempo.js — ⏳ Il tempo: le teorie, i calcoli, le animazioni
   BioSpecInfo · © Samuele Pio Provenzano

   Nove schede sulla natura del tempo. I temi seguono quelli di C. Rovelli,
   «L'ordine del tempo» (Adelphi, 2017), ma testi, calcoli e disegni sono
   originali e ogni numero e' verificato dal banco test_tempo.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica;
  if (!F) return;
  var t = F.t, tt = F.tt, el = F.el, fmt = F.fmt, K = F.calcolo.tempo;

  function griglia(div) {
    var gr = el('div', { 'class': 'bsiFX-griglia' }), pan = el('div', { 'class': 'bsiFX-pannello' }), dx = el('div');
    gr.appendChild(pan); gr.appendChild(dx); div.appendChild(gr); return { pan: pan, dx: dx };
  }
  function nota(p, it, en) { var n = el('div', { 'class': 'bsiFX-nota', html: t(it, en) }); p.appendChild(n); return n; }

  /* ── 1 · il tempo rallenta: gravita' e velocita' ──────────────────────── */
  function schedaRallenta(div) {
    var G = griglia(div);
    nota(G.pan,
      'Non esiste <b>un</b> tempo: ogni orologio segna il suo. Più in basso nel campo gravitazionale, più lento; più veloce ti muovi, più lento. In basso la quota <i>h</i>: un orologio lì sopra guadagna <b>GM/c²·(1/R − 1/(R+h))</b> al secondo rispetto al suolo. Il GPS lo corregge: senza, sbaglierebbe di chilometri in un giorno.',
      'There is no single time: each clock keeps its own. Lower in a gravitational field, slower; the faster you move, the slower. Set the height <i>h</i>: a clock up there gains <b>GM/c²·(1/R − 1/(R+h))</b> per second over the ground. GPS corrects for it: without, it would be off by kilometres in a day.');
    var cv = F.tela(G.dx, 0.62); var h = 400;
    var out = nota(G.pan, '', '');
    function ridisegna() {
      var qg = K.scartoQuota(h) * K.ANNO * 1e9;
      var xs = [], y = []; for (var hh = 0; hh <= 20000; hh += 200) { xs.push(hh / 1000); y.push(K.scartoQuota(hh) * K.ANNO * 1e9); }
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: h / 1000, y: qg, col: '#ff8f6b' }],
        xl: [t('quota (km)', 'altitude (km)'), 'km'], yl: [t('anticipo (ns/anno)', 'gain (ns/year)'), 'ns'] });
      var s = K.satellite(K.RT + 20200e3);
      out.innerHTML = t('A ', 'At ') + fmt(h) + ' m un orologio anticipa <b>' + fmt(qg) + ' ns/anno</b>.<br>' +
        t('Satellite GPS (20 200 km): gravità +', 'GPS satellite (20,200 km): gravity +') + s.gravita.toFixed(1) +
        t(', velocità ', ', speed ') + s.velocita.toFixed(1) + t(', netto <b>+', ', net <b>+') + s.totale.toFixed(1) + ' µs/' + t('giorno', 'day') + '</b>.';
    }
    F.cursore(G.pan, ['Quota h (m)', 'Height h (m)'], 0, 20000, 10, h, function (v) { h = v; ridisegna(); }, function (v) { return fmt(v) + ' m'; });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 2 · il presente non esiste (altrove) ─────────────────────────────── */
  function schedaPresente(div) {
    var G = griglia(div);
    nota(G.pan,
      'Il «<b>presente</b>» comune a tutto l’universo non esiste. Fra il tuo passato e il tuo futuro c’è una zona — l’<b>altrove</b> — di eventi né prima né dopo: dura tanto quanto la luce impiega ad andare e tornare, <b>2d/c</b>. Vicino è un lampo; lontano è enorme. E per chi si muove, la linea del «contemporaneo» laggiù si sposta di <b>γvd/c²</b>.',
      'A single <b>present</b> shared by the whole universe does not exist. Between your past and future lies a zone — the <b>elsewhere</b> — of events neither before nor after: it lasts as long as light takes to go and return, <b>2d/c</b>. Near, an instant; far, enormous. And for someone moving, the line of the «now» out there shifts by <b>γvd/c²</b>.');
    var cv = F.tela(G.dx, 0.72); var d = 384400e3;
    var out = nota(G.pan, '', '');
    function distanze() { return [['Luna', 384400e3], ['Sole', 1.496e11], ['Marte', 2.25e11], ['Proxima', 4.246 * K.AL], ['Andromeda', 2.5e6 * K.AL]]; }
    function fmtT(s) { return s < 90 ? fmt(s) + ' s' : s < 5400 ? fmt(s / 60) + ' min' : s < 2 * K.ANNO ? fmt(s / 86400) + ' ' + t('giorni', 'days') : fmt(s / K.ANNO) + ' ' + t('anni', 'yr'); }
    function ridisegna() {
      var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, cx = W / 2, cy = H / 2;
      q.strokeStyle = '#1f3350'; q.lineWidth = 1; q.beginPath(); q.moveTo(0, cy); q.lineTo(W, cy); q.moveTo(cx, 0); q.lineTo(cx, H); q.stroke();
      q.strokeStyle = '#ffd24a'; q.beginPath(); q.moveTo(cx - H / 2, cy + H / 2); q.lineTo(cx + H / 2, cy - H / 2); q.moveTo(cx - H / 2, cy - H / 2); q.lineTo(cx + H / 2, cy + H / 2); q.stroke();
      q.fillStyle = 'rgba(94,234,212,.10)'; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + H / 2, cy - H / 2); q.lineTo(cx + H / 2, cy + H / 2); q.fill();
      q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx - H / 2, cy - H / 2); q.lineTo(cx - H / 2, cy + H / 2); q.fill(); /* futuro/passato */
      q.fillStyle = 'rgba(255,143,107,.12)'; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + H / 2, cy + H / 2); q.lineTo(cx - H / 2, cy + H / 2); q.fill();
      q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + H / 2, cy - H / 2); q.lineTo(cx - H / 2, cy - H / 2); q.fill(); /* altrove dx/sx */
      q.fillStyle = '#9fb3c8'; q.font = '12px system-ui'; q.textAlign = 'center';
      q.fillText(t('FUTURO', 'FUTURE'), cx, 16); q.fillText(t('PASSATO', 'PAST'), cx, H - 8);
      q.fillText(t('ALTROVE', 'ELSEWHERE'), W - 46, cy - 6); q.fillText(t('ALTROVE', 'ELSEWHERE'), 46, cy - 6);
      q.fillStyle = '#ff8f6b'; q.beginPath(); q.arc(cx, cy, 4, 0, 7); q.fill();
      out.innerHTML = t('Durata dell’«adesso» condiviso', 'Shared “now” lasts') + ':<table style="margin-top:4px;border-collapse:collapse;font-size:.84rem">' +
        distanze().map(function (r) { return '<tr><td style="padding:1px 10px 1px 0">' + r[0] + '</td><td style="padding:1px 0"><b>' + fmtT(K.presenteEsteso(r[1])) + '</b></td></tr>'; }).join('') + '</table>' +
        '<div style="margin-top:6px">' + t('Camminando a 1,4 m/s verso Andromeda, il «presente» laggiù scivola di <b>', 'Walking at 1.4 m/s toward Andromeda, the “now” there slides by <b>') + fmt(K.spostamentoPresente(2.5e6 * K.AL, 1.4) / 86400) + '</b> ' + t('giorni', 'days') + '.</div>';
    }
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 3 · la freccia: entropia che sale (gas senza urti) ───────────────── */
  function schedaFreccia(div) {
    var G = griglia(div);
    nota(G.pan,
      'Le leggi fondamentali non distinguono passato e futuro: un film del moto, rovesciato, resta lecito. La <b>freccia del tempo</b> è solo <b>statistica</b>: l’entropia <i>S = k ln W</i> cresce perché gli stati «mescolati» sono molti di più. Qui cento particelle rimbalzano con moto <b>reversibile</b>; eppure, viste con una griglia grossolana, si <b>spargono</b> e S sale. È lo <b>sfocare</b> a dare la freccia.',
      'The fundamental laws do not tell past from future: a film of motion, reversed, is still legal. The <b>arrow of time</b> is only <b>statistical</b>: entropy <i>S = k ln W</i> grows because «mixed» states vastly outnumber. Here a hundred particles bounce with <b>reversible</b> motion; yet, seen through a coarse grid, they <b>spread</b> and S rises. <b>Blurring</b> is what gives the arrow.');
    var cv = F.tela(G.dx, 0.8); var out = nota(G.pan, '', '');
    var N = 160, pos0 = []; for (var i = 0; i < N; i++) pos0.push([0.02 + (i % 13) * 0.012, 0.02 + ((i / 13) | 0) * 0.02, Math.cos(i * 2.4) * 0.5, Math.sin(i * 1.7) * 0.5]);
    var tempo = 0, Smax = Math.log(64);
    var ctl = F.anima(cv, function (dt) {
      tempo += dt * 0.25;
      var pos = K.gas(pos0, tempo);
      var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, L = Math.min(W, H) * 0.86, ox = (W - L) / 2, oy = 8;
      q.strokeStyle = '#1f3350'; q.strokeRect(ox, oy, L, L);
      q.fillStyle = '#5eead4'; pos.forEach(function (z) { q.beginPath(); q.arc(ox + z[0] * L, oy + z[1] * L, 2.2, 0, 7); q.fill(); });
      var S = K.entropiaSfocata(pos, 8);
      q.fillStyle = '#cfe3f7'; q.font = '12px system-ui'; q.textAlign = 'left';
      q.fillText('t = ' + tempo.toFixed(1) + '   S/k = ' + S.toFixed(2) + ' / ' + Smax.toFixed(2), ox, oy + L + 20);
      q.fillStyle = '#1b3a4b'; q.fillRect(ox, oy + L + 28, L, 8); q.fillStyle = '#ff8f6b'; q.fillRect(ox, oy + L + 28, L * S / Smax, 8);
      return true;
    }, { ricomincia: function () { tempo = 0; } });
    out.innerHTML = t('Il moto è reversibile: «Ricomincia» da t=0 e rivedi. Con una griglia 1×1 (nessuno sfocare) S resta 0: la freccia nasce dal grossolano.',
      'Motion is reversible: hit “Restart” to replay from t=0. With a 1×1 grid (no blur) S stays 0: the arrow comes from coarse-graining.');
    (div._ferma = div._ferma || []).push(function () { ctl && ctl.ferma && ctl.ferma(); });
  }

  /* ── 4 · ritorno (Poincaré/Kac) e irreversibilita' pratica ────────────── */
  function schedaRitorno(div) {
    var G = griglia(div);
    nota(G.pan,
      'Se il moto è reversibile, perché non torna <b>mai</b> indietro da solo? Torna — ma dopo un tempo immenso. Nell’<b>urna di Ehrenfest</b>, N palline passano una a caso da una metà all’altra: il tempo medio per rivedere <b>tutte</b> da una parte è <b>2ᴺ</b> passi (teorema di Kac). Con N = 10 bastano ~1000; con N = 100 servono 2¹⁰⁰ ≈ 10³⁰, più dell’età dell’universo. Reversibile in teoria, irreversibile in pratica.',
      'If motion is reversible, why does it never spontaneously go back? It does — after an immense time. In the <b>Ehrenfest urn</b>, N balls each randomly swap halves: the mean time to see <b>all</b> on one side again is <b>2ᴺ</b> steps (Kac’s theorem). N = 10 needs ~1000; N = 100 needs 2¹⁰⁰ ≈ 10³⁰, more than the age of the universe. Reversible in theory, irreversible in practice.');
    var cv = F.tela(G.dx, 0.6); var out = nota(G.pan, '', ''); var N = 60;
    function ridisegna() {
      var xs = [], y = []; for (var n = 4; n <= 100; n += 2) { xs.push(n); y.push(K.ritornoEhrenfest(n, n) > 0 ? Math.log10(K.ritornoEhrenfest(n, n)) : 0); }
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: N, y: N * Math.log10(2), col: '#ff8f6b' }],
        xl: ['N', 'N'], yl: [t('log₁₀ passi al ritorno', 'log₁₀ steps to return'), ''] });
      var passi = K.ritornoEhrenfest(N, N), anni = passi * 1e-9 / K.ANNO;
      out.innerHTML = 'N = ' + N + ': ' + t('ritorno medio <b>2', 'mean return <b>2') + '^' + N + '</b> ≈ 10<sup>' + (N * Math.log10(2)).toFixed(0) + '</sup> ' + t('passi', 'steps') +
        (N >= 40 ? '.<br>' + t('A un passo per nanosecondo: ', 'At one step per nanosecond: ') + '≈ 10<sup>' + Math.log10(anni).toFixed(0) + '</sup> ' + t('anni', 'yr') + ' (' + t('l’universo ha ~10¹⁰', 'the universe is ~10¹⁰') + ').' : '.');
    }
    F.cursore(G.pan, ['Palline N', 'Balls N'], 4, 100, 2, N, function (v) { N = v; ridisegna(); }, function (v) { return String(v); });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 5 · tempo quantistico e termico (chimica) ────────────────────────── */
  function schedaQuanti(div) {
    var G = griglia(div);
    nota(G.pan,
      'Alla scala di <b>Planck</b> — tₚ = √(ħG/c⁵) ≈ 5,4×10⁻⁴⁴ s — lo spazio-tempo fluttua e «prima/dopo» perde senso: il tempo è <b>granulare</b>. E c’è un legame profondo (Rovelli, <i>tempo termico</i>): quando conosci solo lo stato medio di tante molecole, è il <b>calore</b> a scandire il tempo. La scala è <b>ħ/kT</b>: a temperatura ambiente ~2,5×10⁻¹⁴ s. In chimica fissa l’ordine di grandezza dei moti molecolari termici.',
      'At the <b>Planck</b> scale — tₚ = √(ħG/c⁵) ≈ 5.4×10⁻⁴⁴ s — spacetime fluctuates and «before/after» loses meaning: time is <b>granular</b>. And there is a deep link (Rovelli, <i>thermal time</i>): when you only know the average state of many molecules, it is <b>heat</b> that sets the beat of time. The scale is <b>ħ/kT</b>: at room temperature ~2.5×10⁻¹⁴ s. In chemistry it fixes the order of magnitude of thermal molecular motions.');
    var cv = F.tela(G.dx, 0.6); var out = nota(G.pan, '', ''); var Temp = 300;
    function ridisegna() {
      var xs = [], y = []; for (var TT = 3; TT <= 1000; TT += 5) { xs.push(TT); y.push(K.tempoTermico(TT) * 1e15); }
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: Temp, y: K.tempoTermico(Temp) * 1e15, col: '#ff8f6b' }],
        xl: [t('temperatura (K)', 'temperature (K)'), 'K'], yl: ['ħ/kT (fs)', 'fs'] });
      var pl = K.planck();
      out.innerHTML = t('Tempo termico a ', 'Thermal time at ') + Temp + ' K: <b>' + (K.tempoTermico(Temp) * 1e15).toFixed(1) + ' fs</b>.<br>' +
        t('Tempo di Planck ', 'Planck time ') + fmt(pl.t) + ' s · ' + t('lunghezza ', 'length ') + fmt(pl.l) + ' m.';
    }
    F.cursore(G.pan, ['Temperatura (K)', 'Temperature (K)'], 3, 1000, 1, Temp, function (v) { Temp = v; ridisegna(); }, function (v) { return v + ' K'; });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 6 · matematica: gruppo contro semigruppo ─────────────────────────── */
  function schedaMate(div) {
    var G = griglia(div);
    nota(G.pan,
      'La <b>reversibilità</b> è una proprietà matematica precisa. Un’evoluzione senza attrito è un <b>gruppo</b> a un parametro: ha l’inverso U(−t), si torna indietro esatti. L’oscillatore ruota nello spazio delle fasi (sinistra): avanti e indietro sono la stessa legge. La <b>diffusione del calore</b> invece è solo un <b>semigruppo</b>: ∂u/∂t = ∂²u/∂x² smussa i modi come e^(−k²t); all’indietro (t<0) <b>esplodono</b>. La freccia è nell’equazione.',
      '<b>Reversibility</b> is a precise mathematical property. Frictionless evolution is a one-parameter <b>group</b>: it has an inverse U(−t), you return exactly. The oscillator rotates in phase space (left): forward and backward are the same law. <b>Heat diffusion</b>, instead, is only a <b>semigroup</b>: ∂u/∂t = ∂²u/∂x² smooths modes as e^(−k²t); backward (t<0) they <b>blow up</b>. The arrow is in the equation.');
    var cv = F.tela(G.dx, 0.56); var out = nota(G.pan, '', ''); var tau = 0.15;
    function ridisegna() {
      var xf = [], yf = []; for (var i = 0; i <= 120; i++) { var x = i / 120; xf.push(x); var u = 0; for (var k = 1; k <= 6; k++) u += (k % 2 ? 1 : -1) / k * Math.sin(k * Math.PI * x) * K.modoCalore(1, k, tau); yf.push(u); }
      var x0 = [], y0 = []; for (i = 0; i <= 120; i++) { x = i / 120; x0.push(x); var v = 0; for (k = 1; k <= 6; k++) v += (k % 2 ? 1 : -1) / k * Math.sin(k * Math.PI * x); y0.push(v); }
      F.grafico(cv, { serie: [{ x: x0, y: y0, col: '#33415566', larg: 1.5, tratt: true, etich: t('iniziale', 'initial') }, { x: xf, y: yf, col: '#5eead4', larg: 2.5, etich: 't = ' + tau.toFixed(2) }],
        xl: ['x', 'x'], yl: ['u', 'u'], legenda: [{ col: '#5eead4', etich: ['calore a t', 'heat at t'] }] });
      out.innerHTML = t('Calore: i modi alti svaniscono come e^(−k²t). Indietro (t negativo) il modo k=6 va ×<b>', 'Heat: high modes vanish as e^(−k²t). Backward (negative t) mode k=6 goes ×<b>') + fmt(K.modoCalore(1, 6, -tau)) + '</b>: ' + t('diverge. L’oscillatore invece è un gruppo: avanti·indietro = identità.', 'it diverges. The oscillator is a group instead: forward·backward = identity.');
    }
    F.cursore(G.pan, ['Tempo t', 'Time t'], 0.0, 0.4, 0.005, tau, function (v) { tau = v; ridisegna(); }, function (v) { return v.toFixed(3); });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 7 · tempo chimico ────────────────────────────────────────────────── */
  function schedaChimica(div) {
    var G = griglia(div);
    nota(G.pan,
      'In chimica il tempo si misura con le reazioni. Un decadimento del primo ordine si dimezza a intervalli fissi: il <b>carbonio-14</b> (5730 anni) data i reperti, t = T½·log₂(1/f). La velocità di una reazione segue <b>Arrhenius</b>, k = A·e^(−Ea/RT): pochi gradi in più e il tempo si accorcia. E ci sono reazioni che <b>oscillano</b> come orologi: qui il «brusselator», modello teorico in cui le concentrazioni X e Y si inseguono in ciclo (quando B &gt; 1 + A²).',
      'In chemistry time is measured by reactions. A first-order decay halves at fixed intervals: <b>carbon-14</b> (5730 yr) dates finds, t = T½·log₂(1/f). Reaction rates follow <b>Arrhenius</b>, k = A·e^(−Ea/RT): a few degrees more and time shortens. And some reactions <b>oscillate</b> like clocks: here the «brusselator», a theoretical model where concentrations X and Y chase each other in a cycle (when B &gt; 1 + A²).');
    var out = nota(G.pan, '', ''), fr = 0.5, Tk = 298;
    var cv = F.tela(G.dx, 0.62), s = [1, 1], A = 1, B = 3, serie = [], tempo = 0;
    function testo() {
      var k = K.arrhenius(1e13, 80e3, Tk), k2 = K.arrhenius(1e13, 80e3, Tk + 10);
      out.innerHTML = 'C-14: ' + t('con il ', 'with ') + (fr * 100).toFixed(0) + '% ' + t('rimasto il reperto ha <b>', 'left the find is <b>') + Math.round(K.etaC14(fr)) + t(' anni</b>.', ' years old</b>.') + '<br>' +
        'Arrhenius (Ea = 80 kJ/mol, A = 10¹³ s⁻¹), ' + Tk + ' K: t½ = <b>' + fmt(K.dimezzamento(k)) + ' s</b>; ' + t('10 K in più: ', '10 K more: ') + '<b>×' + (k2 / k).toFixed(1) + '</b> ' + t('più veloce.', 'faster.');
    }
    F.cursore(G.pan, ['Carbonio-14 rimasto', 'Carbon-14 left'], 0.01, 1, 0.01, fr, function (v) { fr = v; testo(); }, function (v) { return (v * 100).toFixed(0) + '%'; });
    F.cursore(G.pan, ['Temperatura (K)', 'Temperature (K)'], 250, 500, 1, Tk, function (v) { Tk = v; testo(); }, function (v) { return v + ' K'; });
    F.cursore(G.pan, ['Orologio chimico: B', 'Chemical clock: B'], 1.2, 4, 0.1, B, function (v) { B = v; }, function (v) { return v.toFixed(1); });
    testo();
    F.anima(cv, function (dt) {
      var n = Math.min(100, Math.max(1, Math.round(dt * 3 / 0.02)));
      for (var i = 0; i < n; i++) { s = K.brusselator(s, A, B, 0.02); tempo += 0.02; if (i % 3 === 0) serie.push([tempo, s[0], s[1]]); }
      while (serie.length > 500) serie.shift();
      var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, t0 = serie.length ? serie[0][0] : 0, span = Math.max(1, tempo - t0);
      function riga(j, col) {
        q.strokeStyle = col; q.lineWidth = 2; q.beginPath();
        serie.forEach(function (z, k) { var x = 8 + (z[0] - t0) / span * (W - 16), y = H - 20 - Math.min(7, z[j]) / 7 * (H - 40); if (k) q.lineTo(x, y); else q.moveTo(x, y); });
        q.stroke();
      }
      riga(1, '#5eead4'); riga(2, '#ff8f6b');
      q.fillStyle = '#cfe3f7'; q.font = '12px system-ui';
      q.fillText('X = ' + s[0].toFixed(2) + '   Y = ' + s[1].toFixed(2) + '   ' + (B > 1 + A * A ? t('oscilla', 'oscillating') : t('si ferma', 'settles')), 8, 14);
      return true;
    }, { ricomincia: function () { s = [1, 1]; serie = []; tempo = 0; } });
  }

  /* ── 8 · le scale del tempo ───────────────────────────────────────────── */
  function schedaScale(div) {
    var G = griglia(div);
    nota(G.pan,
      'Dal tempo di Planck all’età dell’universo ci sono circa <b>61 potenze di dieci</b>. La nostra esperienza ne abita pochissime. Il punto scorre sulla scala logaritmica: ogni tacca è mille volte, milioni di volte la precedente.',
      'From the Planck time to the age of the universe there are about <b>61 powers of ten</b>. Our experience lives in very few. The dot sweeps the logarithmic scale: each mark is thousands or millions of times the previous one.');
    var cv = F.tela(G.dx, 1.25), S = K.SCALE, lo = Math.log10(S[0][0]), hi = Math.log10(S[S.length - 1][0]), p = 0;
    F.anima(cv, function (dt) {
      p = (p + dt / 14) % 1;
      var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, x = 18, y0 = H - 16, h = H - 32, lp = lo + p * (hi - lo);
      q.strokeStyle = '#33506e'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y0); q.lineTo(x, y0 - h); q.stroke();
      q.font = '11px system-ui'; q.textAlign = 'left';
      var prima = 1e9;
      S.forEach(function (r) {
        var y = y0 - (Math.log10(r[0]) - lo) / (hi - lo) * h, vicino = Math.abs(Math.log10(r[0]) - lp) < 2.5;
        var yt = Math.min(y, prima - 13); prima = yt;
        q.fillStyle = vicino ? '#ffd24a' : '#5eead4'; q.beginPath(); q.arc(x, y, vicino ? 4.5 : 3, 0, 7); q.fill();
        q.strokeStyle = '#1f3350'; q.lineWidth = 1; q.beginPath(); q.moveTo(x + 5, y); q.lineTo(x + 16, yt); q.stroke();
        q.fillStyle = vicino ? '#ffd24a' : '#cfe3f7'; q.fillText('10^' + Math.round(Math.log10(r[0])) + ' s · ' + t(r[1], r[2]), x + 18, yt + 4);
      });
      q.fillStyle = '#ff8f6b'; q.beginPath(); q.arc(x, y0 - p * h, 6, 0, 7); q.fill();
      return true;
    }, { ricomincia: function () { p = 0; } });
  }

  /* ── 9 · esercizi ─────────────────────────────────────────────────────── */
  function schedaEsercizi(div) {
    var pan = el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pan);
    nota(pan, 'Venti esercizi sui temi delle altre schede. Scrivi il risultato (va bene con un errore fino al 2%), poi controlla; «Soluzione» mostra la formula.',
      'Twenty exercises on the themes of the other tabs. Type your result (up to 2% error is fine), then check; «Solution» shows the formula.');
    var n = 0, testo = el('div', { 'class': 'bsiFX-nota bsiT-testo' }), esito = el('div', { 'class': 'bsiFX-nota bsiT-esito', 'aria-live': 'polite' });
    var inp = el('input', { type: 'text', inputmode: 'decimal', 'class': 'bsiT-risp', 'aria-label': t('Il tuo risultato', 'Your answer'), style: 'width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #2b456b;background:#0a1628;color:#e8f4ff;font-size:1rem' });
    pan.appendChild(testo); pan.appendChild(inp);
    function mostra() {
      var e = K.esercizio(n);
      testo.innerHTML = '<b>' + t('Esercizio ', 'Exercise ') + (n + 1) + '/20</b><br>' + tt(e.q) + ' (' + tt(e.u) + ')';
      inp.value = ''; esito.textContent = '';
    }
    F.bottone(pan, ['✔ Controlla', '✔ Check'], function () {
      var e = K.esercizio(n), v = Number(String(inp.value).trim().replace(/\s/g, '').replace(',', '.'));
      if (!inp.value.trim() || !isFinite(v)) { esito.textContent = t('Scrivi un numero.', 'Type a number.'); return; }
      esito.textContent = Math.abs(v - e.v) <= 0.02 * Math.abs(e.v) ? t('✅ Esatto!', '✅ Correct!') : t('❌ Non ancora: riprova o guarda la soluzione.', '❌ Not yet: try again or see the solution.');
    });
    F.bottone(pan, ['💡 Soluzione', '💡 Solution'], function () { var e = K.esercizio(n); esito.textContent = e.s + ' = ' + fmt(e.v) + ' ' + tt(e.u); });
    F.bottone(pan, ['⏭ Prossimo', '⏭ Next'], function () { n = (n + 1) % 20; mostra(); });
    pan.appendChild(esito); mostra();
  }

  F.sezione('stempo', {
    titolo: ['⏳ Il tempo', '⏳ Time'],
    sotto: [
      'La natura del tempo fra fisica, chimica e matematica, sui temi di «L’ordine del tempo» di Carlo Rovelli: il tempo che rallenta con la gravità e la velocità (e il GPS che lo corregge), il presente che non esiste altrove, la freccia che nasce dall’entropia e dallo sfocare, il ritorno di Poincaré, il tempo granulare di Planck e termico, e la matematica della reversibilità. Ogni numero è verificato.',
      'The nature of time across physics, chemistry and mathematics, on the themes of Carlo Rovelli’s «The Order of Time»: time slowing with gravity and speed (and GPS correcting it), the present that does not exist elsewhere, the arrow born of entropy and blurring, Poincaré recurrence, granular Planck and thermal time, and the mathematics of reversibility. Every number is verified.'
    ],
    schede: [
      { nome: ['🕳️ Rallenta', '🕳️ Slows'], costruisci: schedaRallenta },
      { nome: ['🌐 Il presente', '🌐 The present'], costruisci: schedaPresente },
      { nome: ['➡️ La freccia', '➡️ The arrow'], costruisci: schedaFreccia },
      { nome: ['🔁 Il ritorno', '🔁 Recurrence'], costruisci: schedaRitorno },
      { nome: ['⚛️ Planck e calore', '⚛️ Planck & heat'], costruisci: schedaQuanti },
      { nome: ['∞ Gruppo o semigruppo', '∞ Group or semigroup'], costruisci: schedaMate },
      { nome: ['⚗️ Tempo chimico', '⚗️ Chemical time'], costruisci: schedaChimica },
      { nome: ['📏 Le scale', '📏 Scales'], costruisci: schedaScale },
      { nome: ['✏️ Esercizi', '✏️ Exercises'], costruisci: schedaEsercizi }
    ],
    ridisegna: []
  });

})(window);
