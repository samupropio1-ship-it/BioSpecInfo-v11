/* ═══════════════════════════════════════════════════════════════════════════
   bsi-tempo.js — ⏳ Il tempo: le teorie, i calcoli, le animazioni
   BioSpecInfo · © Samuele Pio Provenzano

   Diciotto schede sulla natura del tempo, piu' sei in bsi-tempo-maestri.js. I temi seguono quelli di C. Rovelli,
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
        xl: ['quota (km)', 'altitude (km)'], yl: ['anticipo (ns/anno)', 'gain (ns/year)'] });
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
      'Il «<b>presente</b>» comune a tutto l’universo non esiste. Fra il tuo passato e il tuo futuro c’è una zona — l’<b>altrove</b> — di eventi né prima né dopo: dura tanto quanto la luce impiega ad andare e tornare, <b>2d/c</b>. Vicino è un lampo; lontano è enorme. E per chi si muove, la linea del «contemporaneo» laggiù si sposta di <b>vd/c²</b>.',
      'A single <b>present</b> shared by the whole universe does not exist. Between your past and future lies a zone — the <b>elsewhere</b> — of events neither before nor after: it lasts as long as light takes to go and return, <b>2d/c</b>. Near, an instant; far, enormous. And for someone moving, the line of the «now» out there shifts by <b>vd/c²</b>.');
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
      'Le leggi della meccanica non distinguono passato e futuro: un film del moto, rovesciato, resta lecito. La <b>freccia del tempo</b> è solo <b>statistica</b>: l’entropia <i>S = k ln W</i> cresce perché gli stati «mescolati» sono molti di più. Qui 160 particelle rimbalzano con moto <b>reversibile</b>; eppure, viste con una griglia grossolana, si <b>spargono</b> e S sale. È lo <b>sfocare</b> a dare la freccia.',
      'The laws of mechanics do not tell past from future: a film of motion, reversed, is still legal. The <b>arrow of time</b> is only <b>statistical</b>: entropy <i>S = k ln W</i> grows because «mixed» states vastly outnumber. Here 160 particles bounce with <b>reversible</b> motion; yet, seen through a coarse grid, they <b>spread</b> and S rises. <b>Blurring</b> is what gives the arrow.');
    var cv = F.tela(G.dx, 0.8); var out = nota(G.pan, '', '');
    var N = 160, pos0 = []; for (var i = 0; i < N; i++) pos0.push([0.02 + (i % 13) * 0.012, 0.02 + ((i / 13) | 0) * 0.02, Math.cos(i * 2.4) * 0.5, Math.sin(i * 1.7) * 0.5]);
    var tempo = 0, verso = 1, Smax = Math.log(64);
    var ctl = F.anima(cv, function (dt) {
      tempo += verso * dt * 0.25;
      var pos = K.gas(pos0, tempo);
      var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, L = Math.min(W, H) * 0.86, ox = (W - L) / 2, oy = 8;
      q.strokeStyle = '#1f3350'; q.strokeRect(ox, oy, L, L);
      q.fillStyle = '#5eead4'; pos.forEach(function (z) { q.beginPath(); q.arc(ox + z[0] * L, oy + z[1] * L, 2.2, 0, 7); q.fill(); });
      var S = K.entropiaSfocata(pos, 8);
      q.fillStyle = '#cfe3f7'; q.font = '12px system-ui'; q.textAlign = 'left';
      q.fillText('t = ' + tempo.toFixed(1) + '   S/k = ' + S.toFixed(2) + ' / ' + Smax.toFixed(2), ox, oy + L + 20);
      q.fillStyle = '#1b3a4b'; q.fillRect(ox, oy + L + 28, L, 8); q.fillStyle = '#ff8f6b'; q.fillRect(ox, oy + L + 28, L * S / Smax, 8);
      return true;
    }, { ricomincia: function () { tempo = 0; verso = 1; } });
    F.bottone(G.pan, ['⏪ Inverti tutte le velocità', '⏪ Reverse all velocities'], function () { verso = -verso; });
    out.innerHTML = t('Il moto è reversibile: premi «Inverti tutte le velocità» e le particelle ripercorrono la strada, S scende, a t = 0 l’ordine è tornato. Poi S <b>risale</b> anche dall’altra parte: la freccia parte sempre dallo stato speciale. Con una griglia finissima, che separa ogni particella (nessuno sfocare), S resta costante a ln 160 ≈ 5,08: la freccia nasce dal grossolano.',
      'Motion is reversible: press “Reverse all velocities” and the particles retrace their paths, S falls, at t = 0 order is back. Then S <b>rises again</b> on the other side too: the arrow always starts from the special state. With an extremely fine grid that separates every particle (no blur), S stays constant at ln 160 ≈ 5.08: the arrow comes from coarse-graining.');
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
        xl: ['N', 'N'], yl: ['log₁₀ passi al ritorno', 'log₁₀ steps to return'] });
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
      'Alla scala di <b>Planck</b> — tₚ = √(ħG/c⁵) ≈ 5,4×10⁻⁴⁴ s — ci si aspetta che lo spazio-tempo fluttui e che «prima/dopo» perda senso; nella gravità quantistica a loop il tempo sarebbe <b>granulare</b> (è un’ipotesi: nessun esperimento l’ha ancora provata). Un’altra ipotesi, di Connes e Rovelli, è il <i>tempo termico</i>: quando conosci solo lo stato medio di tante molecole, è il <b>calore</b> a scandire il tempo. La scala è <b>ħ/kT</b>: a temperatura ambiente ~2,5×10⁻¹⁴ s. In chimica fissa l’ordine di grandezza dei moti molecolari termici.',
      'At the <b>Planck</b> scale — tₚ = √(ħG/c⁵) ≈ 5.4×10⁻⁴⁴ s — spacetime is expected to fluctuate and «before/after» to lose meaning; in loop quantum gravity time would be <b>granular</b> (a hypothesis: no experiment has tested it yet). Another hypothesis, by Connes and Rovelli, is <i>thermal time</i>: when you only know the average state of many molecules, it is <b>heat</b> that sets the beat of time. The scale is <b>ħ/kT</b>: at room temperature ~2.5×10⁻¹⁴ s. In chemistry it fixes the order of magnitude of thermal molecular motions.');
    var cv = F.tela(G.dx, 0.6); var out = nota(G.pan, '', ''); var Temp = 300;
    function ridisegna() {
      var xs = [], y = []; for (var TT = 3; TT <= 1000; TT += 5) { xs.push(TT); y.push(K.tempoTermico(TT) * 1e15); }
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: Temp, y: K.tempoTermico(Temp) * 1e15, col: '#ff8f6b' }],
        xl: ['temperatura (K)', 'temperature (K)'], yl: ['ħ/kT (fs)', 'fs'] });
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
      'La <b>reversibilità</b> è una proprietà matematica precisa. Un’evoluzione senza attrito è un <b>gruppo</b> a un parametro: ha l’inverso U(−t), si torna indietro esatti. L’oscillatore ruota nello spazio delle fasi (figura in basso): la macchia gira senza deformarsi, e avanti e indietro sono la stessa legge. La <b>diffusione del calore</b> invece è solo un <b>semigruppo</b>: ∂u/∂t = ∂²u/∂x² smussa i modi come e^(−k²t); all’indietro (t<0) <b>esplodono</b>. La freccia è nell’equazione.',
      '<b>Reversibility</b> is a precise mathematical property. Frictionless evolution is a one-parameter <b>group</b>: it has an inverse U(−t), you return exactly. The oscillator rotates in phase space (lower figure): the patch turns without changing shape, and forward and backward are the same law. <b>Heat diffusion</b>, instead, is only a <b>semigroup</b>: ∂u/∂t = ∂²u/∂x² smooths modes as e^(−k²t); backward (t<0) they <b>blow up</b>. The arrow is in the equation.');
    var cv = F.tela(G.dx, 0.56), cv2 = F.tela(G.dx, 0.56); var out = nota(G.pan, '', ''); var tau = 0.15;
    function ridisegna() {
      var xf = [], yf = []; for (var i = 0; i <= 120; i++) { var x = Math.PI * i / 120; xf.push(x); var u = 0; for (var k = 1; k <= 6; k++) u += (k % 2 ? 1 : -1) / k * Math.sin(k * x) * K.modoCalore(1, k, tau); yf.push(u); }
      var x0 = [], y0 = []; for (i = 0; i <= 120; i++) { x = Math.PI * i / 120; x0.push(x); var v = 0; for (k = 1; k <= 6; k++) v += (k % 2 ? 1 : -1) / k * Math.sin(k * x); y0.push(v); }
      F.grafico(cv, { serie: [{ x: x0, y: y0, col: '#8494a8', larg: 1.5, tratt: true, etich: t('iniziale', 'initial') }, { x: xf, y: yf, col: '#5eead4', larg: 2.5, etich: 't = ' + tau.toFixed(2) }],
        xl: ['x', 'x'], yl: ['u', 'u'], legenda: [{ col: '#5eead4', etich: ['calore a t', 'heat at t'] }] });
      out.innerHTML = t('Calore: i modi alti svaniscono come e^(−k²t). Indietro (t negativo) il modo k=6 va ×<b>', 'Heat: high modes vanish as e^(−k²t). Backward (negative t) mode k=6 goes ×<b>') + fmt(K.modoCalore(1, 6, -tau)) + '</b>: ' + t('diverge. L’oscillatore invece è un gruppo: avanti·indietro = identità.', 'it diverges. The oscillator is a group instead: forward·backward = identity.');
      var P = F.pennello(cv2), q = P.q, L = Math.min(P.W, P.H) * 0.4, cx = P.W / 2, cy = P.H / 2;
      q.strokeStyle = '#33506e'; q.lineWidth = 1; q.beginPath(); q.moveTo(cx - L, cy); q.lineTo(cx + L, cy); q.moveTo(cx, cy - L); q.lineTo(cx, cy + L); q.stroke();
      q.beginPath(); q.arc(cx, cy, L * 0.75, 0, 7); q.stroke();
      function macchia(tt0, col) {
        q.fillStyle = col; q.beginPath();
        [[0.6, -0.15], [0.9, -0.15], [0.9, 0.15], [0.6, 0.15]].forEach(function (z, i) { var w = K.flusso(z, tt0); if (i) q.lineTo(cx + w[0] * L, cy - w[1] * L); else q.moveTo(cx + w[0] * L, cy - w[1] * L); });
        q.closePath(); q.fill();
      }
      macchia(0, 'rgba(132,148,168,.55)'); macchia(tau * 10, '#ff8f6b');
      q.fillStyle = '#cfe3f7'; q.font = '12px system-ui'; q.textAlign = 'left';
      q.fillText(t('oscillatore: posizione →, velocità ↑ (tempo ×10)', 'oscillator: position →, velocity ↑ (time ×10)'), 8, 16);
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
      'Dal tempo di Planck all’età dell’universo ci sono circa <b>61 potenze di dieci</b>. La nostra esperienza ne abita pochissime. Il punto scorre sulla scala logaritmica: fra una tacca e l’altra ci sono spesso migliaia o miliardi di volte.',
      'From the Planck time to the age of the universe there are about <b>61 powers of ten</b>. Our experience lives in very few. The dot sweeps the logarithmic scale: from one mark to the next there is often a factor of thousands or billions.');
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
    nota(pan, 'Quaranta esercizi sui temi delle altre schede. Scrivi il risultato (va bene con un errore fino al 2%), poi controlla; «Soluzione» mostra la formula.',
      'Forty exercises on the themes of the other tabs. Type your result (up to 2% error is fine), then check; «Solution» shows the formula.');
    var n = 0, testo = el('div', { 'class': 'bsiFX-nota bsiT-testo' }), esito = el('div', { 'class': 'bsiFX-nota bsiT-esito', 'aria-live': 'polite' });
    var inp = el('input', { type: 'text', inputmode: 'decimal', 'class': 'bsiT-risp', 'aria-label': t('Il tuo risultato', 'Your answer'), style: 'width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #2b456b;background:#0a1628;color:#e8f4ff;font-size:1rem' });
    pan.appendChild(testo); pan.appendChild(inp);
    function mostra() {
      var e = K.esercizio(n);
      testo.innerHTML = '<b>' + t('Esercizio ', 'Exercise ') + (n + 1) + '/40</b><br>' + tt(e.q) + ' (' + tt(e.u) + ')';
      inp.value = ''; esito.textContent = '';
    }
    F.bottone(pan, ['✔ Controlla', '✔ Check'], function () {
      var e = K.esercizio(n), v = Number(String(inp.value).trim().replace(/\s/g, '').replace(',', '.'));
      if (!inp.value.trim() || !isFinite(v)) { esito.textContent = t('Scrivi un numero.', 'Type a number.'); return; }
      esito.textContent = Math.abs(v - e.v) <= 0.02 * Math.abs(e.v) ? t('✅ Esatto!', '✅ Correct!') : t('❌ Non ancora: riprova o guarda la soluzione.', '❌ Not yet: try again or see the solution.');
    });
    F.bottone(pan, ['💡 Soluzione', '💡 Solution'], function () { var e = K.esercizio(n); esito.textContent = e.s + ' = ' + (+e.v.toPrecision(4)) + ' ' + tt(e.u); });
    F.bottone(pan, ['⏭ Prossimo', '⏭ Next'], function () { n = (n + 1) % 40; mostra(); });
    pan.appendChild(esito); mostra();
  }


  /* ── 10 · gemelli e muoni ─────────────────────────────────────────────── */
  function scrivi(q, x, y, testo, col, al) { q.fillStyle = col || '#cfe3f7'; q.font = '12px system-ui'; q.textAlign = al || 'left'; q.fillText(testo, x, y); }
  function schedaGemelli(div) {
    var G = griglia(div);
    nota(G.pan,
      'Un gemello parte a velocità <i>v</i>, gira e torna: è <b>più giovane</b>. Ogni linea ha il suo tempo proprio, τ = T·√(1 − v²/c²), e fra due incontri la linea dritta è la <b>più lunga</b> in tempo. Non c’è simmetria: solo chi viaggia cambia velocità. Succede davvero ai <b>muoni</b> creati a 15 km di quota: vivono 2,2 µs e senza dilatazione quasi nessuno arriverebbe a terra.',
      'One twin leaves at speed <i>v</i>, turns round and returns: they are <b>younger</b>. Each line has its own proper time, τ = T·√(1 − v²/c²), and between two meetings the straight line is the <b>longest</b> in time. There is no symmetry: only the traveller changes velocity. It really happens to <b>muons</b> made 15 km up: they live 2.2 µs and without dilation almost none would reach the ground.');
    var out = nota(G.pan, '', ''), b = 0.8, D = 10, p = 0, cv = F.tela(G.dx, 0.95);
    function testo() {
      var g2 = K.gemelli(b, D), m = K.muoni(b, 15000);
      out.innerHTML = t('Meta a 10 anni luce. Sulla Terra passano <b>', 'Target 10 light years away. On Earth <b>') + g2.terra.toFixed(1) + t(' anni</b>, a bordo <b>', ' years</b> pass, on board <b>') + g2.bordo.toFixed(1) + t('</b>.', '</b>.') +
        '<br>' + t('Muoni alla stessa velocità, da 15 km: arriva una frazione <b>', 'Muons at the same speed, from 15 km: a fraction <b>') + fmt(m.con) + '</b> ' + t('(senza relatività ', '(without relativity ') + fmt(m.senza) + ').';
    }
    F.cursore(G.pan, ['Velocità v/c', 'Speed v/c'], 0.3, 0.995, 0.005, b, function (v) { b = v; p = 0; testo(); }, function (v) { return v.toFixed(3); });
    testo();
    F.anima(cv, function (dt) {
      p = Math.min(1.25, p + dt / 8); if (p >= 1.25) p = 0;
      var P = F.pennello(cv), q = P.q, g2 = K.gemelli(b, D), f = Math.min(1, p), H = P.H - 48, u = H / g2.terra, x0 = P.W * 0.3, y0 = P.H - 22;
      /* stessa scala per anni e anni luce: la luce sta a 45° */
      function via(T) { return [x0 + b * Math.min(T, g2.terra - T) * u, y0 - T * u]; }
      q.lineWidth = 2; q.strokeStyle = '#5eead4'; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0, y0 - f * H); q.stroke();
      q.strokeStyle = '#ff8f6b'; q.beginPath(); q.moveTo(x0, y0); if (f > 0.5) q.lineTo.apply(q, via(g2.terra / 2)); q.lineTo.apply(q, via(f * g2.terra)); q.stroke();
      q.strokeStyle = '#33506e'; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0 + H / 2, y0 - H / 2); q.lineTo(x0, y0 - H); q.stroke(); q.setLineDash([]);
      var i, passo = Math.max(1, Math.ceil(g2.terra / 40));
      for (i = passo; i <= f * g2.terra + 1e-9; i += passo) { q.fillStyle = '#5eead4'; q.beginPath(); q.arc(x0, y0 - i * u, 2.6, 0, 7); q.fill(); }
      for (i = passo; i <= f * g2.bordo + 1e-9; i += passo) { var z = via(i * g2.terra / g2.bordo); q.fillStyle = '#ffd24a'; q.beginPath(); q.arc(z[0], z[1], 2.6, 0, 7); q.fill(); }
      scrivi(q, x0 - 8, 16, t('Terra: ', 'Earth: ') + (f * g2.terra).toFixed(1), '#5eead4', 'right');
      scrivi(q, x0 + 12, 16, t('A bordo: ', 'On board: ') + (f * g2.bordo).toFixed(1) + t(' anni', ' yr'), '#ff8f6b');
      scrivi(q, 8, P.H - 5, (passo === 1 ? t('ogni punto: 1 anno del proprio orologio', 'each dot: 1 year on its own clock') : t('ogni punto: ' + passo + ' anni', 'each dot: ' + passo + ' years')) + t(' · tratteggio: luce', ' · dashed: light'), '#9fb3c8');
      return true;
    }, { ricomincia: function () { p = 0; } });
  }

  /* ── 11 · buco nero ───────────────────────────────────────────────────── */
  function schedaBucoNero(div) {
    var G = griglia(div);
    nota(G.pan,
      'Vicino a un buco nero fermarsi costa tempo: a distanza r un orologio fermo batte a <b>√(1 − r_s/r)</b> di quello lontano, e all’orizzonte r_s = 2GM/c² il ritmo va a zero. Chi <b>cade</b> attraversa l’orizzonte in un tempo finito del suo orologio; chi guarda da lontano lo vede rallentare e non lo vede <b>mai</b> attraversare. Hanno ragione entrambi: sono due tempi diversi per la stessa caduta.',
      'Near a black hole, standing still costs time: at distance r a static clock ticks at <b>√(1 − r_s/r)</b> of a distant one, and at the horizon r_s = 2GM/c² the rate goes to zero. Whoever <b>falls</b> crosses the horizon in a finite time on their own clock; whoever watches from afar sees them slow down and <b>never</b> sees them cross. Both are right: two different times for the same fall.');
    var out = nota(G.pan, '', ''), lm = 6.63, x = 2, T0 = 0, cv = F.tela(G.dx, 0.7);
    function testo() {
      var m = Math.pow(10, lm), rs = K.raggioS(m), ts = rs / K.c;
      out.innerHTML = t('Massa ', 'Mass ') + fmt(m) + t(' Soli: orizzonte r_s = <b>', ' Suns: horizon r_s = <b>') + fmt(rs / 1000) + ' km</b>.<br>' +
        t('Fermo a ', 'Hovering at ') + x.toFixed(2) + ' r_s: ' + t('un’ora lontano = <b>', 'one distant hour = <b>') + (60 * K.ritmoBucoNero(x)).toFixed(1) + t(' minuti</b> qui.', ' minutes</b> here.') + '<br>' +
        t('Dall’orizzonte al centro, in caduta libera da molto lontano: <b>', 'From horizon to centre, in free fall from very far: <b>') + fmt(K.cadutaPropria(1) * ts) + ' s</b> ' + t('di tempo proprio.', 'of proper time.');
    }
    F.cursore(G.pan, ['Massa (Soli, scala logaritmica)', 'Mass (Suns, logarithmic scale)'], 0.5, 10, 0.01, lm, function (v) { lm = v; testo(); }, function (v) { return fmt(Math.pow(10, v)); });
    F.cursore(G.pan, ['Orologio fermo a r/r_s', 'Static clock at r/r_s'], 1.01, 10, 0.01, x, function (v) { x = v; testo(); }, function (v) { return v.toFixed(2); });
    testo();
    F.anima(cv, function (dt) {
      T0 += dt * 2; if (T0 > 32) T0 = 0;
      var P = F.pennello(cv), q = P.q, xi = 6, u = (P.W - 40) / 6.4, ox = 20;
      var tot = K.cadutaPropria(xi), xp = Math.pow(Math.max(0, (tot - T0) * 1.5), 2 / 3), xl = K.posizioneLontana(xi, T0);
      [[P.H * 0.3, xp, '#ff8f6b', t('orologio di chi cade', 'falling observer’s clock')], [P.H * 0.72, xl, '#5eead4', t('tempo di chi guarda da lontano', 'distant observer’s time')]].forEach(function (z) {
        q.fillStyle = '#000'; q.fillRect(ox, z[0] - 24, u, 48); q.strokeStyle = '#ffd24a'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(ox + u, z[0] - 24); q.lineTo(ox + u, z[0] + 24); q.stroke();
        q.strokeStyle = '#33506e'; q.beginPath(); q.moveTo(ox, z[0]); q.lineTo(ox + 6.3 * u, z[0]); q.stroke();
        q.fillStyle = z[2]; q.beginPath(); q.arc(ox + z[1] * u, z[0], 6, 0, 7); q.fill();
        scrivi(q, ox, z[0] - 32, z[3] + ': r = ' + z[1].toFixed(z[1] < 1.1 && z[1] > 1 ? 4 : 2) + ' r_s', z[2]);
      });
      scrivi(q, ox, P.H - 8, 't = ' + T0.toFixed(1) + ' r_s/c · ' + t('riga gialla: orizzonte', 'yellow line: horizon'), '#9fb3c8');
      return true;
    }, { ricomincia: function () { T0 = 0; } });
  }

  /* ── 12 · prima e dopo: l'ordine e' parziale ──────────────────────────── */
  function schedaOrdine(div) {
    var G = griglia(div);
    nota(G.pan,
      'In matematica «prima di» è una <b>relazione d’ordine</b>. Nel tempo di Newton è <b>totale</b>: di due eventi non simultanei uno viene prima. In relatività è solo <b>parziale</b>, come fra antenati e discendenti: A precede B se un segnale può andare da A a B, |Δx| ≤ c·Δt; altrimenti non c’è ordine. Muovi il cursore: gli eventi legati da una freccia non si scambiano mai, gli altri <b>sì</b>.',
      'In mathematics «before» is an <b>order relation</b>. In Newton’s time it is <b>total</b>: of two non-simultaneous events one comes first. In relativity it is only <b>partial</b>, like ancestors and descendants: A precedes B if a signal can go from A to B, |Δx| ≤ c·Δt; otherwise there is no order. Move the slider: events joined by an arrow never swap, the others <b>do</b>.');
    var out = nota(G.pan, '', ''), b = 0, cv = F.tela(G.dx, 0.85);
    var E = [['A', 0, -1.4], ['B', -1.2, 0.1], ['C', 1.3, 0.3], ['D', 0.1, 1.6], ['E', 2.1, -0.6]];
    function ridisegna() {
      var P = F.pennello(cv), q = P.q, u = Math.min(P.W / 9.4, P.H / 8.2), cx = P.W / 2, cy = P.H / 2;
      var Z = E.map(function (e) { var z = K.boost([e[1], e[2]], b); return { n: e[0], x: z[0], t: z[1], X: cx + z[0] * u, Y: cy - z[1] * u }; });
      q.lineWidth = 1.6; var coppie = 0;
      Z.forEach(function (a, i) { Z.forEach(function (d, j) {
        if (K.ordine([E[i][1], E[i][2]], [E[j][1], E[j][2]]) !== 1) return;
        coppie++;
        var an = Math.atan2(d.Y - a.Y, d.X - a.X), ex = d.X - 12 * Math.cos(an), ey = d.Y - 12 * Math.sin(an);
        q.strokeStyle = '#5eead4'; q.beginPath(); q.moveTo(a.X, a.Y); q.lineTo(ex, ey);
        q.lineTo(ex - 8 * Math.cos(an - 0.45), ey - 8 * Math.sin(an - 0.45)); q.moveTo(ex, ey); q.lineTo(ex - 8 * Math.cos(an + 0.45), ey - 8 * Math.sin(an + 0.45)); q.stroke();
      }); });
      Z.forEach(function (z) { q.fillStyle = '#ff8f6b'; q.beginPath(); q.arc(z.X, z.Y, 9, 0, 7); q.fill(); scrivi(q, z.X, z.Y + 4, z.n, '#081522', 'center'); });
      scrivi(q, 8, 16, t('tempo ↑  spazio →', 'time ↑  space →'), '#9fb3c8');
      var fila = Z.slice().sort(function (a, d) { return a.t - d.t; }).map(function (z) { return z.n; }).join(' → ');
      out.innerHTML = t('Per chi si muove a ', 'For someone moving at ') + b.toFixed(2) + t('c l’ordine è <b>', 'c the order is <b>') + fila + '</b>.<br>' +
        t('Legami causali: ', 'Causal links: ') + coppie + t(' coppie su 10, uguali per tutti.', ' pairs out of 10, the same for everyone.');
    }
    F.cursore(G.pan, ['Velocità di chi osserva (v/c)', 'Observer’s speed (v/c)'], -0.8, 0.8, 0.01, b, function (v) { b = v; ridisegna(); }, function (v) { return v.toFixed(2); });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 13 · quanti: l'ordine conta ──────────────────────────────────────── */
  function schedaCommuta(div) {
    var G = griglia(div);
    nota(G.pan,
      'In meccanica quantistica misurare prima X e poi Z non è come misurare prima Z e poi X: le operazioni <b>non commutano</b>, XZ ≠ ZX. Lo si vede già con le rotazioni: gli stessi due quarti di giro, in ordine diverso, portano la freccia in posti diversi. Connes e Rovelli propongono che da questa non commutatività nasca un primo abbozzo di <b>ordine temporale</b> (è un’ipotesi). Un fatto misurato, invece: uno stato che vive τ non ha energia esatta, la sua riga è larga <b>Δν = 1/(2πτ)</b>.',
      'In quantum mechanics measuring X first and then Z is not like measuring Z first and then X: the operations <b>do not commute</b>, XZ ≠ ZX. Rotations already show it: the same two quarter turns, in a different order, take the arrow to different places. Connes and Rovelli propose that a first hint of <b>temporal order</b> comes from this non-commutativity (a hypothesis). A measured fact, instead: a state that lives τ has no exact energy, its line is <b>Δν = 1/(2πτ)</b> wide.');
    var out = nota(G.pan, '', ''), lt = -8, p = 0, cv = F.tela(G.dx, 0.7);
    function testo() { var ta = Math.pow(10, lt), w = K.larghezzaRiga(ta); out.innerHTML = t('Vita media ', 'Lifetime ') + fmt(ta) + ' s → ' + t('riga larga <b>', 'line width <b>') + fmt(w) + ' Hz</b> = ' + fmt(w / (K.c * 100)) + ' cm⁻¹.'; }
    F.cursore(G.pan, ['Vita media τ (s, scala logaritmica)', 'Lifetime τ (s, logarithmic scale)'], -15, 0, 0.1, lt, function (v) { lt = v; testo(); }, function (v) { return fmt(Math.pow(10, v)); });
    testo();
    F.anima(cv, function (dt) {
      p = (p + dt / 7) % 1;
      var P = F.pennello(cv), q = P.q, L = Math.min(P.W / 6, P.H / 3), a1 = Math.min(1, p / 0.35) * Math.PI / 2, a2 = Math.max(0, Math.min(1, (p - 0.4) / 0.35)) * Math.PI / 2;
      function proietta(v, cx, cy) { return [cx + (v[1] - v[0] * 0.55) * L, cy - (v[2] - v[0] * 0.4) * L]; }
      [[0, 2, t('prima x, poi z', 'x first, then z')], [2, 0, t('prima z, poi x', 'z first, then x')]].forEach(function (o, i) {
        var cx = P.W * (0.25 + 0.5 * i), cy = P.H * 0.52;
        ['x', 'y', 'z'].forEach(function (n, k) { var e = [0, 0, 0]; e[k] = 1.25; var z = proietta(e, cx, cy); q.strokeStyle = '#33506e'; q.lineWidth = 1; q.beginPath(); q.moveTo(cx, cy); q.lineTo(z[0], z[1]); q.stroke(); scrivi(q, z[0] + 4, z[1] - 2, n, '#9fb3c8'); });
        var v = K.ruota(K.ruota([0, 0, 1], o[0], a1), o[1], a2), w = proietta(v, cx, cy);
        q.strokeStyle = i ? '#5eead4' : '#ff8f6b'; q.fillStyle = q.strokeStyle; q.lineWidth = 3.5; q.beginPath(); q.moveTo(cx, cy); q.lineTo(w[0], w[1]); q.stroke(); q.beginPath(); q.arc(w[0], w[1], 5, 0, 7); q.fill();
        scrivi(q, cx, 18, o[2], i ? '#5eead4' : '#ff8f6b', 'center');
        scrivi(q, cx, P.H - 10, '(' + v.map(function (c) { return (Math.round(c * 10) / 10 || 0).toFixed(1); }).join('; ') + ')', '#cfe3f7', 'center');
      });
      return true;
    }, { ricomincia: function () { p = 0; } });
  }

  /* ── 14 · il Sole, la vita, la memoria ────────────────────────────────── */
  function schedaSole(div) {
    var G = griglia(div);
    nota(G.pan,
      'Che cosa fa girare il mondo? Non l’energia, che si conserva, ma la <b>bassa entropia</b>. La Terra restituisce al cielo quasi tutta l’energia che riceve dal Sole, ma in fotoni più freddi: per ogni fotone caldo ne escono circa <b>T_Sole/T_Terra ≈ 20</b>. È questa differenza a nutrire la vita. Anche la <b>memoria</b> ne ha bisogno: una traccia del passato richiede calore disperso, e cancellare un bit costa almeno <b>k_B·T·ln 2</b> (Landauer).',
      'What makes the world go round? Not energy, which is conserved, but <b>low entropy</b>. Earth gives back to the sky almost all the energy it gets from the Sun, but in colder photons: for each hot photon about <b>T_Sun/T_Earth ≈ 20</b> leave. That difference feeds life. <b>Memory</b> needs it too: a trace of the past requires dissipated heat, and erasing one bit costs at least <b>k_B·T·ln 2</b> (Landauer).');
    var out = nota(G.pan, '', ''), Tt = 255, p = 0, cv = F.tela(G.dx, 0.62);
    function testo() {
      var E = K.landauer(Tt);
      out.innerHTML = t('Pianeta a ', 'Planet at ') + Tt + ' K, ' + t('Sole a 5772 K: <b>', 'Sun at 5772 K: <b>') + K.fotoniResi(5772, Tt).toFixed(1) + '</b> ' + t('fotoni fuori per ognuno che entra.', 'photons out for each one in.') + '<br>' +
        t('Cancellare un bit a questa temperatura: ≥ <b>', 'Erasing one bit at this temperature: ≥ <b>') + fmt(E) + ' J</b>; ' + t('un gigabyte (8×10⁹ bit): ', 'one gigabyte (8×10⁹ bits): ') + fmt(E * 8e9) + ' J.<br>' + t('(255 K è la temperatura a cui la Terra irradia verso lo spazio, non quella al suolo.)', '(255 K is the temperature at which Earth radiates to space, not the one at the ground.)');
    }
    F.cursore(G.pan, ['Temperatura del pianeta (K)', 'Planet temperature (K)'], 100, 700, 5, Tt, function (v) { Tt = v; testo(); }, function (v) { return v + ' K'; });
    testo();
    F.anima(cv, function (dt) {
      p = (p + dt / 5) % 1;
      var P = F.pennello(cv), q = P.q, cy = P.H * 0.5, xS = 26, xT = P.W * 0.55, n = Math.round(K.fotoniResi(5772, Tt)), i;
      q.fillStyle = '#ffd24a'; q.beginPath(); q.arc(xS, cy, 20, 0, 7); q.fill(); q.fillStyle = '#3b82c4'; q.beginPath(); q.arc(xT, cy, 16, 0, 7); q.fill();
      function onda(x, y, an, lam, col) { q.strokeStyle = col; q.lineWidth = 1.6; q.beginPath(); for (var s = -12; s <= 12; s += 1) { var h = 4 * Math.sin(s / lam * 6.283) * Math.cos(s / 24 * Math.PI), X = x + s * Math.cos(an) - h * Math.sin(an), Y = y + s * Math.sin(an) + h * Math.cos(an); if (s > -12) q.lineTo(X, Y); else q.moveTo(X, Y); } q.stroke(); }
      if (p < 0.4) onda(xS + 30 + (xT - xS - 60) * p / 0.4, cy, 0, 4, '#ffd24a');
      else { var R0 = 26 + (p - 0.4) / 0.6 * P.W * 0.36; for (i = 0; i < n; i++) { var an = i / n * 6.283; onda(xT + R0 * Math.cos(an), cy + R0 * Math.sin(an), an, 16, '#ff6b6b'); } }
      scrivi(q, 8, 16, t('1 fotone solare entra, ', '1 solar photon in, ') + n + t(' infrarossi escono', ' infrared out'), '#cfe3f7');
      return true;
    }, { ricomincia: function () { p = 0; } });
  }

  /* ── 15 · l'eta' dell'universo ────────────────────────────────────────── */
  function schedaUniverso(div) {
    var G = griglia(div);
    nota(G.pan,
      'Se non c’è un tempo unico, che cosa vuol dire «l’universo ha 13,8 miliardi di anni»? È il tempo segnato da orologi trascinati dall’espansione, che vedono l’universo uguale in ogni direzione: il <b>tempo cosmico</b>, una media comoda, non un orologio assoluto. Si calcola dalle equazioni di Friedmann: con materia ed energia oscura, a(t) cresce come <b>sinh²ᐟ³</b>. La luce con redshift z partì quando le distanze erano (1+z) volte più piccole.',
      'If there is no single time, what does «the universe is 13.8 billion years old» mean? It is the time kept by clocks carried along by the expansion, which see the universe alike in every direction: <b>cosmic time</b>, a convenient average, not an absolute clock. It follows from the Friedmann equations: with matter and dark energy, a(t) grows like <b>sinh²ᐟ³</b>. Light at redshift z set out when distances were (1+z) times smaller.');
    var cv = F.tela(G.dx, 0.62), out = nota(G.pan, '', ''), z = 1;
    function ridisegna() {
      var xs = [], y = []; for (var i = 0; i <= 120; i++) { var T = 0.01 + i * 0.2; xs.push(T); y.push(K.fattoreScala(T)); }
      var oggi = K.etaUniverso(0), tz = K.etaUniverso(z);
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: oggi, y: 1, col: '#ffd24a' }, { x: tz, y: 1 / (1 + z), col: '#ff8f6b' }],
        xl: ['tempo cosmico (miliardi di anni)', 'cosmic time (billion years)'], yl: ['scala a(t), oggi = 1', 'scale a(t), today = 1'] });
      out.innerHTML = t('Oggi (punto giallo): <b>', 'Today (yellow dot): <b>') + oggi.toFixed(2) + t(' miliardi di anni</b>.', ' billion years</b>.') + '<br>z = ' + z.toFixed(1) + ': ' + t('la luce partì a <b>', 'light left at <b>') + tz.toFixed(2) + '</b>, ' + t('ha viaggiato ', 'it travelled for ') + (oggi - tz).toFixed(2) + t(' miliardi di anni.', ' billion years.') +
        '<br>' + t('Dati Planck 2018: H₀ = 67,4 km/s/Mpc, Ωm = 0,315. La radiazione è trascurata: il conto non vale per i primi milioni di anni.', 'Planck 2018 data: H₀ = 67.4 km/s/Mpc, Ωm = 0.315. Radiation is neglected: not valid for the first million years.');
    }
    F.cursore(G.pan, ['Redshift z', 'Redshift z'], 0, 12, 0.1, z, function (v) { z = v; ridisegna(); }, function (v) { return v.toFixed(1); });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 16 · quanto dura una reazione ────────────────────────────────────── */
  function schedaReazione(div) {
    var G = griglia(div);
    nota(G.pan,
      'La <b>termodinamica</b> dice dove va una reazione, la <b>cinetica</b> dice quando. Secondo Eyring k = (k_B·T/h)·e^(−ΔG‡/RT): il fattore k_B·T/h, circa 6×10¹² al secondo, è 1/(2π) volte l’inverso del <b>tempo termico</b> ħ/k_B·T della scheda «Planck e calore». La barriera fa il resto: ogni 5,7 kJ/mol in più, a 298 K, la reazione è dieci volte più lenta. Così il diamante, instabile rispetto alla grafite, dura per sempre.',
      '<b>Thermodynamics</b> says where a reaction goes, <b>kinetics</b> says when. By Eyring k = (k_B·T/h)·e^(−ΔG‡/RT): the factor k_B·T/h, about 6×10¹² per second, is 1/(2π) times the inverse of the <b>thermal time</b> ħ/k_B·T in the «Planck & heat» tab. The barrier does the rest: every extra 5.7 kJ/mol, at 298 K, makes the reaction ten times slower. So diamond, unstable against graphite, lasts for ever.');
    var cv = F.tela(G.dx, 0.62), out = nota(G.pan, '', ''), dG = 90, Tk = 298;
    function durata(s) { return s < 60 ? fmt(s) + ' s' : s < 3600 ? fmt(s / 60) + ' min' : s < 172800 ? fmt(s / 3600) + t(' ore', ' hours') : s < K.ANNO ? fmt(s / 86400) + t(' giorni', ' days') : fmt(s / K.ANNO) + t(' anni', ' years'); }
    function ridisegna() {
      var xs = [], y = []; for (var g1 = 20; g1 <= 200; g1 += 3) { xs.push(g1); y.push(Math.log10(K.dimezzamento(K.eyring(g1 * 1e3, Tk)))); }
      var h = K.dimezzamento(K.eyring(dG * 1e3, Tk));
      F.grafico(cv, { serie: [{ x: xs, y: y, col: '#5eead4', larg: 2.5 }], punti: [{ x: dG, y: Math.log10(h), col: '#ff8f6b' }], xmin: 20, xmax: 200, xl: ['ΔG‡ (kJ/mol)', 'ΔG‡ (kJ/mol)'], yl: ['log₁₀ t½ (s)', 'log₁₀ t½ (s)'] });
      out.innerHTML = 'ΔG‡ = ' + dG + ' kJ/mol, ' + Tk + ' K: t½ = <b>' + durata(h) + '</b>.<br>k_B·T/h = ' + fmt(K.frequenzaEyring(Tk)) + ' s⁻¹.<br>' +
        t('Reazione del primo ordine, senza effetto tunnel né ricrossing.', 'First-order reaction, no tunnelling and no recrossing.');
    }
    F.cursore(G.pan, ['Barriera ΔG‡ (kJ/mol)', 'Barrier ΔG‡ (kJ/mol)'], 20, 200, 1, dG, function (v) { dG = v; ridisegna(); }, function (v) { return v + ' kJ/mol'; });
    F.cursore(G.pan, ['Temperatura (K)', 'Temperature (K)'], 200, 600, 1, Tk, function (v) { Tk = v; ridisegna(); }, function (v) { return v + ' K'; });
    ridisegna(); F.alRidimensiona(ridisegna);
  }

  /* ── 17 · gli orologi ─────────────────────────────────────────────────── */
  var OROLOGI = [[1e-5, 'pendolo di precisione dell’Ottocento (circa)', '19th-century precision pendulum (about)'], [1e-6, 'orologio al quarzo (circa)', 'quartz watch (about)'], [1e-13, 'orologio al cesio commerciale (circa)', 'commercial caesium clock (about)'], [1e-16, 'fontana di cesio', 'caesium fountain'], [1e-18, 'orologio ottico', 'optical clock']];
  function schedaOrologi(div) {
    var G = griglia(div);
    nota(G.pan,
      'Un orologio è un fenomeno che si ripete, più un contatore. Galileo pensava il pendolo <b>isocrono</b>: lo è solo per piccole oscillazioni. Il periodo vero cresce con l’ampiezza, T = 2π√(L/g) / M(1, cos θ₀/2), con M la media aritmetico-geometrica di Gauss. Oggi il secondo è 9 192 631 770 oscillazioni del <b>cesio-133</b>, e gli orologi ottici distinguono il ritmo del tempo fra due quote che differiscono di <b>un centimetro</b>.',
      'A clock is a repeating phenomenon plus a counter. Galileo thought the pendulum <b>isochronous</b>: it is only for small swings. The true period grows with amplitude, T = 2π√(L/g) / M(1, cos θ₀/2), with M Gauss’s arithmetic–geometric mean. Today the second is 9,192,631,770 oscillations of <b>caesium-133</b>, and optical clocks tell apart the rate of time at two heights differing by <b>one centimetre</b>.');
    var out = nota(G.pan, '', ''), gr = 60, cv = F.tela(G.dx, 0.6), s, T0;
    function daCapo() { s = [gr * Math.PI / 180, 0]; T0 = 0; }
    function testo() {
      var r = K.periodoPendolo(gr * Math.PI / 180);
      out.innerHTML = t('Ampiezza ', 'Amplitude ') + gr + '°: ' + t('periodo più lungo del <b>', 'period longer by <b>') + ((r - 1) * 100).toFixed(2) + '%</b>, ' + t('cioè ', 'that is ') + Math.round((1 - 1 / r) * 86400) + t(' secondi persi al giorno.', ' seconds lost per day.') +
        '<table style="margin-top:6px;border-collapse:collapse;font-size:.82rem">' + OROLOGI.map(function (o) { var h = K.dislivello(o[0]); return '<tr><td style="padding:1px 8px 1px 0">' + t(o[1], o[2]) + '</td><td>10^' + Math.round(Math.log10(o[0])) + '</td><td style="padding-left:8px">' + (o[0] < 1e-12 ? (h >= 1 ? fmt(+h.toPrecision(2)) + ' m' : fmt(+(h * 100).toPrecision(2)) + ' cm') : '—') + '</td></tr>'; }).join('') + '</table>' + t('Incertezza relativa, e dislivello che l’orologio riesce a sentire.', 'Relative uncertainty, and the height difference the clock can feel.');
    }
    F.cursore(G.pan, ['Ampiezza (gradi)', 'Amplitude (degrees)'], 2, 170, 1, gr, function (v) { gr = v; daCapo(); testo(); }, function (v) { return v + '°'; });
    daCapo(); testo();
    F.anima(cv, function (dt) {
      var h = Math.min(0.1, dt) * 3, n = 6; for (var i = 0; i < n; i++) s = K.passoPendolo(s, h / n); T0 += h;
      var P = F.pennello(cv), q = P.q, L = P.H * 0.36, cy = P.H * 0.48;
      [[s[0], '#ff8f6b', t('pendolo vero', 'true pendulum')], [gr * Math.PI / 180 * Math.cos(T0), '#5eead4', t('piccole oscillazioni', 'small-swing formula')]].forEach(function (z, i) {
        var cx = P.W * (0.27 + 0.46 * i), x = cx + L * Math.sin(z[0]), y = cy + L * Math.cos(z[0]);
        q.strokeStyle = '#9fb3c8'; q.lineWidth = 2; q.beginPath(); q.moveTo(cx, cy); q.lineTo(x, y); q.stroke(); q.fillStyle = z[1]; q.beginPath(); q.arc(x, y, 9, 0, 7); q.fill(); scrivi(q, cx, P.H - 8, z[2], z[1], 'center');
      });
      return true;
    }, { ricomincia: daCapo });
  }

  /* ── 18 · certo o ipotesi? ────────────────────────────────────────────── */
  var STATO = [
    ['✅', 'Gli orologi rallentano con la velocità e la gravità', 'Clocks slow down with speed and gravity', 'misurato: aerei, GPS, orologi ottici a quote diverse', 'measured: aircraft, GPS, optical clocks at different heights'],
    ['✅', 'Non c’è un «adesso» unico per tutto l’universo', 'There is no single «now» for the whole universe', 'conseguenza della relatività ristretta, verificata con grande precisione', 'consequence of special relativity, tested to high precision'],
    ['✅', 'L’entropia di un sistema isolato macroscopico cresce', 'The entropy of a macroscopic isolated system grows', 'secondo principio: nessuna eccezione nota su scala macroscopica', 'second law: no known macroscopic exception'],
    ['✅', 'L’interazione debole distingue, di poco, i due versi del tempo', 'The weak interaction tells the two time directions slightly apart', 'misurato nei mesoni K e B; troppo piccolo per spiegare la freccia', 'measured in K and B mesons; too small to explain the arrow'],
    ['❓', 'Perché l’entropia era bassa all’inizio', 'Why entropy was low at the beginning', 'problema aperto; Rovelli propone che dipenda dal nostro punto di vista', 'open problem; Rovelli proposes that it depends on our perspective'],
    ['💭', 'Il tempo è fatto di grani', 'Time comes in grains', 'previsto dalla gravità quantistica a loop; nessuna prova sperimentale', 'predicted by loop quantum gravity; no experimental evidence'],
    ['💭', 'Il tempo nasce dal calore (tempo termico)', 'Time emerges from heat (thermal time)', 'ipotesi di Connes e Rovelli, 1994; non verificata', 'Connes–Rovelli hypothesis, 1994; not verified'],
    ['💬', 'Lo scorrere del tempo è legato alla nostra memoria', 'The flow of time is tied to our memory', 'idea filosofica, da Agostino a Husserl; la discute anche il libro', 'a philosophical idea, from Augustine to Husserl; discussed in the book too']
  ];
  function schedaCerto(div) {
    var pan = el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pan);
    nota(pan, 'Il libro mescola volutamente fisica assodata, ricerca in corso e filosofia. Ecco come distinguerle: ✅ misurato o dimostrato · ❓ problema aperto · 💭 ipotesi scientifica · 💬 riflessione filosofica.',
      'The book deliberately mixes established physics, ongoing research and philosophy. Here is how to tell them apart: ✅ measured or proven · ❓ open problem · 💭 scientific hypothesis · 💬 philosophical reflection.');
    STATO.forEach(function (r) { pan.appendChild(el('div', { 'class': 'bsiFX-nota bsiT-stato', html: r[0] + ' <b>' + t(r[1], r[2]) + '</b><br>' + t(r[3], r[4]) })); });
  }

  F.sezione('stempo', {
    titolo: ['⏳ Il tempo', '⏳ Time'],
    sotto: [
      'La natura del tempo fra fisica, chimica e matematica, sui temi di «L’ordine del tempo» di Carlo Rovelli: il tempo che rallenta con la gravità e la velocità (e il GPS che lo corregge), il presente che non esiste altrove, la freccia che nasce dall’entropia e dallo sfocare, il ritorno di Poincaré, il tempo di Planck e quello termico, la matematica della reversibilità; e poi i gemelli, i buchi neri, l’ordine causale, i quanti, il Sole e la memoria, l’età dell’universo, la velocità delle reazioni e gli orologi. L’ultima tavola separa ciò che è misurato da ciò che è ipotesi.',
      'The nature of time across physics, chemistry and mathematics, on the themes of Carlo Rovelli’s «The Order of Time»: time slowing with gravity and speed (and GPS correcting it), the present that does not exist elsewhere, the arrow born of entropy and blurring, Poincaré recurrence, Planck and thermal time, the mathematics of reversibility; then the twins, black holes, causal order, quanta, the Sun and memory, the age of the universe, reaction rates and clocks. The last table separates what is measured from what is hypothesis.'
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
      { nome: ['👯 I gemelli', '👯 The twins'], costruisci: schedaGemelli },
      { nome: ['⚫ Buco nero', '⚫ Black hole'], costruisci: schedaBucoNero },
      { nome: ['🔀 Prima e dopo', '🔀 Before and after'], costruisci: schedaOrdine },
      { nome: ['🎲 I quanti', '🎲 Quanta'], costruisci: schedaCommuta },
      { nome: ['☀️ Sole e memoria', '☀️ Sun and memory'], costruisci: schedaSole },
      { nome: ['🌌 L’universo', '🌌 The universe'], costruisci: schedaUniverso },
      { nome: ['🧪 Durata di una reazione', '🧪 How long a reaction takes'], costruisci: schedaReazione },
      { nome: ['🕰️ Gli orologi', '🕰️ Clocks'], costruisci: schedaOrologi }
    ].concat(g.BSITempoMaestri || [], [
      { nome: ['🧭 Certo o ipotesi?', '🧭 Fact or hypothesis?'], costruisci: schedaCerto },
      { nome: ['✏️ Esercizi', '✏️ Exercises'], costruisci: schedaEsercizi }
    ]),
    ridisegna: []
  });

})(window);
