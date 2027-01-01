/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fis-suono.js — 🔊 suono e acustica
   BioSpecInfo · © Samuele Pio Provenzano

   Si vede e SI ASCOLTA (Web Audio, solo dopo un tocco dell'utente):
   · ARMONICHE: corda fissa, canna aperta, canna chiusa; i modi che vibrano,
     f_n = n v/(2L) oppure, nella canna chiusa, solo le dispari (2n − 1)v/(4L);
   · TIMBRO: la stessa nota con armoniche di ampiezza diversa (flauto,
     clarinetto con le sole dispari, violino a dente di sega, onda quadra);
     la forma d'onda e lo spettro;
   · BATTIMENTI E DOPPLER: due toni vicini si ascoltano pulsare a |f₁ − f₂|;
     una sorgente in moto con i fronti d'onda che si addensano davanti, la
     frequenza percepita f v/(v ∓ v_s) e, oltre la velocita' del suono, il
     cono di Mach con sin θ = v/v_s;
   · DECIBEL: L = 10 log(I/I₀), la somma di sorgenti incoerenti (due sorgenti
     uguali danno +3 dB, non il doppio) e la legge dell'inverso del quadrato
     (−6 dB a distanza doppia).
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, fmt = F.fmt;
  function griglia(div) { var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div'); G.appendChild(pan); G.appendChild(dx); div.appendChild(G); return { pan: pan, dx: dx }; }
  function nota(pan) { var n = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(n); return n; }

  /* ═══ calcoli ═══════════════════════════════════════════════════════════ */
  function armoniche(tipo, L, v, n) { var out = []; for (var k = 1; k <= n; k++) out.push(tipo === 'chiusa' ? (2 * k - 1) * v / (4 * L) : k * v / (2 * L)); return out; }
  function velocitaCorda(T, mu) { return Math.sqrt(T / mu); }
  function velocitaAria(Tc) { return 331.3 * Math.sqrt(1 + Tc / 273.15); }
  function doppler(f, v, vs, vo) { return f * (v + (vo || 0)) / (v - vs); } /* sorgente che si avvicina con vs > 0, osservatore che si avvicina con vo > 0 */
  function dB(I) { return 10 * Math.log10(I / 1e-12); }
  function sommaDB(lista) { return 10 * Math.log10(lista.reduce(function (s, L) { return s + Math.pow(10, L / 10); }, 0)); }
  var TIMBRI = {
    sinusoide: [['sinusoide pura (diapason)', 'pure sine (tuning fork)'], [1]],
    flauto: [['flauto (poche armoniche)', 'flute (few harmonics)'], [1, 0.4, 0.15, 0.05, 0.02]],
    clarinetto: [['clarinetto (solo dispari)', 'clarinet (odd only)'], [1, 0, 0.36, 0, 0.18, 0, 0.1, 0, 0.06]],
    violino: [['violino (dente di sega, 1/n)', 'violin (sawtooth, 1/n)'], [1, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 6, 1 / 7, 1 / 8, 1 / 9, 1 / 10]],
    quadra: [['onda quadra (dispari, 1/n)', 'square wave (odd, 1/n)'], [1, 0, 1 / 3, 0, 1 / 5, 0, 1 / 7, 0, 1 / 9, 0, 1 / 11]]
  };
  F.calcolo.suono = { armoniche: armoniche, velocitaCorda: velocitaCorda, velocitaAria: velocitaAria, doppler: doppler, dB: dB, sommaDB: sommaDB, TIMBRI: TIMBRI };

  /* ── l'audio: un contesto solo, creato al primo tocco ─────────────────── */
  var AC = null, suonoAttivo = null;
  function audio() { if (!AC) { var C = globale.AudioContext || globale.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; }
  function ferma() { if (suonoAttivo) { try { suonoAttivo.forEach(function (n) { n.stop(); }); } catch (e) { } suonoAttivo = null; } }
  /* suona per «durata» secondi una somma di sinusoidi [freq, ampiezza] */
  function suona(parziali, durata) {
    var ac = audio(); if (!ac) return false; ferma();
    var g = ac.createGain(), tot = parziali.reduce(function (s, p) { return s + Math.abs(p[1]); }, 0) || 1, ora = ac.currentTime;
    g.gain.setValueAtTime(0, ora); g.gain.linearRampToValueAtTime(0.25 / Math.max(1, tot), ora + 0.03); g.gain.setValueAtTime(0.25 / Math.max(1, tot), ora + durata - 0.08); g.gain.linearRampToValueAtTime(0, ora + durata);
    g.connect(ac.destination);
    suonoAttivo = parziali.filter(function (p) { return p[1] && p[0] > 15 && p[0] < 18000; }).map(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = p[0]; a.gain.value = p[1]; o.connect(a); a.connect(g); o.start(ora); o.stop(ora + durata); return o; });
    return true;
  }
  function bottoneAscolta(pan, azione) { var b = F.bottone(pan, ['🔊 Ascolta', '🔊 Listen'], function () { if (!azione()) b.textContent = t('🔇 audio non disponibile', '🔇 audio unavailable'); }); return b; }

  /* ═══ 1. armoniche ══════════════════════════════════════════════════════ */
  function schedaArmoniche(pan) {
    var st = { tipo: 'corda', L: 0.65, T: 70, mu: 0.0006, n: 1, Tc: 20 }, info, cb = {};
    F.scelta(pan, ['Strumento', 'Instrument'], [['corda', t('corda fissa ai due estremi', 'string fixed at both ends')], ['aperta', t('canna aperta (flauto)', 'open pipe (flute)')], ['chiusa', t('canna chiusa a un estremo (clarinetto)', 'pipe closed at one end (clarinet)')]], st.tipo, function (v) { st.tipo = v; testo(); });
    F.cursore(pan, ['lunghezza L (m)', 'length L (m)'], 0.1, 2, 0.01, st.L, function (v) { st.L = v; testo(); }, function (v) { return v.toFixed(2); });
    F.cursore(pan, ['tensione della corda (N)', 'string tension (N)'], 10, 200, 1, st.T, function (v) { st.T = v; testo(); });
    F.cursore(pan, ['armonica n', 'harmonic n'], 1, 8, 1, st.n, function (v) { st.n = v; testo(); });
    bottoneAscolta(pan, function () { return suona([[freq(), 1]], 1.2); });
    info = nota(pan);
    function v() { return st.tipo === 'corda' ? velocitaCorda(st.T, st.mu) : velocitaAria(st.Tc); }
    function freq() { return armoniche(st.tipo, st.L, v(), st.n)[st.n - 1]; }
    function testo() {
      var A = armoniche(st.tipo, st.L, v(), 6);
      info.innerHTML = 'v = ' + (st.tipo === 'corda' ? '√(T/μ)' : t('331,3 √(1 + T/273,15) (aria a 20 °C)', '331.3 √(1 + T/273.15) (air at 20 °C)')) + ' = ' + fmt(v()) + ' m/s<br>' + t('Armonica scelta: ', 'Chosen harmonic: ') + '<b class="bsiFX-num">' + fmt(freq()) + ' Hz</b><br>' + t('Serie: ', 'Series: ') + A.map(function (f) { return fmt(f); }).join(', ') + ' Hz' + '<br>' + (st.tipo === 'chiusa' ? t('Canna chiusa: un nodo all’estremo chiuso e un ventre a quello aperto, quindi solo armoniche dispari e fondamentale un’ottava più bassa della canna aperta.', 'Closed pipe: a node at the closed end and an antinode at the open one, so only odd harmonics and a fundamental an octave below the open pipe.') : t('Tutte le armoniche intere: ', 'All integer harmonics: ') + 'f_n = n v/(2L).');
      if (cb.nuovo) cb.nuovo();
    }
    testo();
    nota(pan).innerHTML = '<i>' + t('La forma è il modo di vibrare calcolato, la velocità no: una corda vera oscilla centinaia di volte al secondo e si sposta molto meno. Nelle canne i dischi azzurri sono strati d’aria: dove stanno fermi c’è un nodo dello spostamento. La correzione all’estremo aperto è trascurata.', 'The shape is the calculated vibration mode, the speed is not: a real string swings hundreds of times per second and moves far less. In the pipes the blue discs are layers of air: where they stand still there is a displacement node. The open-end correction is neglected.') + '</i>';
    return {
      etichetta: ['Modo di vibrare di una corda o dell’aria in una canna', 'Vibration mode of a string or of the air in a pipe'],
      tre: function (S, T) {
        var P = globale.BSICinema.banco(S, T, 'corda', passo), tt = 0; globale.BSICinema.pausa(S);
        function posa() { P.U.uB.value = (st.tipo === 'corda' ? 0.62 : 0.30 / Math.sqrt(st.n)) * Math.cos(2 * Math.PI * 0.9 * tt); }
        function passo(dt) { if (S.fermo) return false; tt += Math.min(0.05, dt || 0); posa(); return true; }
        cb.nuovo = function () { var ch = st.tipo === 'chiusa'; P.U.uC.value = st.tipo === 'corda' ? 0 : ch ? 2 : 1; P.U.uA.value = ch ? (2 * st.n - 1) * Math.PI / 2 : st.n * Math.PI; posa(); S.didascalia.textContent = t('armonica ', 'harmonic ') + st.n + ' · ' + fmt(freq()) + ' Hz'; P.Q.cambia(); };
        cb.nuovo(); S.vista.bersaglio.set(0, 0, 1.25); S.inquadra(9.8, -1.36, 1.24);
      }
    };
  }

  /* ═══ 2. timbro ═════════════════════════════════════════════════════════ */
  function schedaTimbro(div) {
    var G = griglia(div), st = { tim: 'clarinetto', f0: 220 }, info = nota(G.pan);
    F.scelta(G.pan, ['Timbro', 'Timbre'], Object.keys(TIMBRI).map(function (k) { return [k, F.tt(TIMBRI[k][0])]; }), st.tim, function (v) { st.tim = v; disegna(); });
    F.cursore(G.pan, ['nota fondamentale (Hz)', 'fundamental (Hz)'], 110, 880, 1, st.f0, function (v) { st.f0 = v; disegna(); });
    bottoneAscolta(G.pan, function () { return suona(TIMBRI[st.tim][1].map(function (a, i) { return [st.f0 * (i + 1), a]; }), 1.5); });
    G.pan.appendChild(info);
    var co = F.tela(G.dx, 0.42), cs = F.tela(G.dx, 0.36);
    function disegna() {
      var amp = TIMBRI[st.tim][1], xs = [], ys = [];
      for (var i = 0; i <= 600; i++) { var tt = 3 * i / 600 / st.f0, y = 0; amp.forEach(function (a, k) { y += a * Math.sin(2 * Math.PI * (k + 1) * st.f0 * tt); }); xs.push(tt * 1000); ys.push(y); }
      F.grafico(co, { serie: [{ x: xs, y: ys, col: '#5eead4', larg: 2, etich: ['pressione', 'pressure'] }], xl: ['t (ms)', 't (ms)'], yl: ['forma d’onda', 'waveform'] });
      F.grafico(cs, { barre: amp.map(function (a, k) { return { x: st.f0 * (k + 1), y: a, col: '#ffd24a', larg: 6 }; }), xmin: 0, xmax: st.f0 * (amp.length + 1), ymin: 0, ymax: 1.1, xl: ['frequenza (Hz)', 'frequency (Hz)'], yl: ['ampiezza', 'amplitude'], descr: ['spettro', 'spectrum'] });
      info.innerHTML = t('Stessa nota (', 'Same note (') + st.f0 + ' Hz), ' + t('timbro diverso: cambia solo quanto pesano le armoniche. L’orecchio sente l’altezza della fondamentale e il «colore» dalle armoniche.', 'different timbre: only the weight of the harmonics changes. The ear hears the pitch of the fundamental and the «colour» from the harmonics.') + '<br>' + t('È la stessa analisi di Fourier che separa le righe di uno spettro: un segnale periodico è una somma di sinusoidi a frequenze multiple della fondamentale.', 'It is the same Fourier analysis that separates the lines of a spectrum: a periodic signal is a sum of sinusoids at multiples of the fundamental.');
    }
    disegna(); F.alRidimensiona(disegna);
  }

  /* ═══ 3. battimenti e Doppler ═══════════════════════════════════════════ */
  function schedaDoppler(div) {
    var G = griglia(div), st = { f1: 440, f2: 444, vs: 0.6 }, info = nota(G.pan), info2 = F.el('div', { 'class': 'bsiFX-nota' }), fronti = [], xs = 0, tt = 0, tEm = 0, vivo = {};
    G.pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: '<b>' + t('Battimenti', 'Beats') + '</b>' }));
    F.cursore(G.pan, ['f₁ (Hz)', 'f₁ (Hz)'], 400, 480, 0.5, st.f1, function (v) { st.f1 = v; testo(); }, function (v) { return v.toFixed(1); });
    F.cursore(G.pan, ['f₂ (Hz)', 'f₂ (Hz)'], 400, 480, 0.5, st.f2, function (v) { st.f2 = v; testo(); }, function (v) { return v.toFixed(1); });
    bottoneAscolta(G.pan, function () { return suona([[st.f1, 1], [st.f2, 1]], 3); });
    G.pan.appendChild(info);
    G.pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: '<b>Doppler</b>' }));
    F.cursore(G.pan, ['velocità della sorgente / velocità del suono', 'source speed / speed of sound'], 0, 1.8, 0.05, st.vs, function (v) { st.vs = v; fronti = []; xs = 0; if (vivo.nuovo) vivo.nuovo(); testo(); }, function (v) { return v.toFixed(2); });
    G.pan.appendChild(info2);
    function testo() {
      info.innerHTML = t('Si sentono ', 'You hear ') + '<b>' + fmt(Math.abs(st.f1 - st.f2)) + t(' battimenti al secondo', ' beats per second') + '</b> ' + t('su una nota di ', 'on a note of ') + fmt((st.f1 + st.f2) / 2) + ' Hz.';
      var v = 343, M = st.vs;
      info2.innerHTML = M < 1 ? t('Davanti alla sorgente: ', 'In front of the source: ') + '<b>' + fmt(doppler(440, v, M * v)) + ' Hz</b>, ' + t('dietro: ', 'behind: ') + '<b>' + fmt(doppler(440, v, -M * v)) + ' Hz</b> ' + t('(emessa 440 Hz). I fronti si addensano davanti e si diradano dietro.', '(emitted 440 Hz). Fronts crowd in front and spread behind.') : M === 1 ? t('Alla velocità del suono i fronti si accumulano in un muro: il «muro del suono».', 'At the speed of sound the fronts pile up into a wall: the «sound barrier».') : t('Supersonico (Mach ', 'Supersonic (Mach ') + fmt(M) + t('): i fronti formano un cono di semiapertura θ con sin θ = 1/M = ', '): the fronts form a cone of half-angle θ with sin θ = 1/M = ') + fmt(1 / M) + ' → θ = <b>' + fmt(Math.asin(1 / M) * 180 / Math.PI) + '°</b>' + t('; il cono è il bang sonico.', '; the cone is the sonic boom.');
    }
    testo();
    nota(G.pan).innerHTML = '<i>' + t('Le onde d’acqua fanno da modello al suono: stessi fronti circolari, ma in una vasca e molto più lente. La pallina rossa è la sorgente, i due microfoni neri gli ascoltatori davanti e dietro. Oltre la velocità dell’onda compare il cono di Mach.', 'Water waves stand in for sound: the same circular fronts, but in a tank and much slower. The red ball is the source, the two black microphones the listeners ahead and behind. Beyond the wave speed the Mach cone appears.') + '</i>';
    if (globale.BSICinema) globale.BSICinema.sopra(G.dx, div, 0.62, function (S, T) {
      var An = [], i, c = 1.5; for (i = 0; i < 28; i++) An.push(new T.Vector3()); var P = globale.BSICinema.banco(S, T, 'vasca', function (dt) { if (S.fermo) return false; passo(Math.min(0.05, dt || 0)); return true; }, { uAn: { value: An } }); globale.BSICinema.pausa(S);
      function passo(dt) {
        tt += dt; xs += st.vs * c * dt; if (xs > 5.6) { xs = 0; fronti = []; }
        if (tt - tEm > 0.24) { tEm = tt; fronti.push({ x: -2.8 + xs, t0: tt }); } while (fronti.length > 28) fronti.shift();
        for (i = 0; i < 28; i++) { var f = fronti[i]; if (!f) { An[i].set(0, 0, 0); continue; } var r = (tt - f.t0) * c; An[i].set(f.x, r, Math.min(1, r * 3) * 0.85 / Math.sqrt(1 + 0.9 * r)); }
        P.U.uT.value = tt; P.U.uA.value = -2.8 + xs; P.U.uB.value = Math.sin(2 * Math.PI * tt / 0.24);
        S.didascalia.textContent = t('sorgente a ', 'source at ') + st.vs.toFixed(2) + t(' volte la velocità dell’onda', ' times the wave speed') + (st.vs > 1 ? ' · ' + t('angolo di Mach ', 'Mach angle ') + (Math.asin(1 / st.vs) * 180 / Math.PI).toFixed(0) + '°' : '');
      }
      vivo.nuovo = function () { tEm = tt; if (S.fermo) { for (var k = 0; k < 140; k++) passo(0.015); } else passo(0); P.Q.cambia(); };
      vivo.nuovo(); S.vista.bersaglio.set(0, 0, 0.4); S.inquadra(9.4, -1.5708, 0.85);
    });
  }

  /* ═══ 4. decibel ════════════════════════════════════════════════════════ */
  function schedaDecibel(div) {
    var G = griglia(div), st = { L1: 80, n: 2, r: 1 }, vivo = {}, info;
    F.cursore(G.pan, ['livello di una sorgente a 1 m (dB)', 'level of one source at 1 m (dB)'], 20, 120, 1, st.L1, function (v) { st.L1 = v; disegna(); });
    F.cursore(G.pan, ['sorgenti uguali', 'equal sources'], 1, 10, 1, st.n, function (v) { st.n = v; disegna(); });
    F.cursore(G.pan, ['distanza del fonometro (m)', 'sound-meter distance (m)'], 0.5, 32, 0.5, st.r, function (v) { st.r = v; disegna(); }, function (v) { return v.toFixed(1); });
    info = nota(G.pan); nota(G.pan).innerHTML = '<i>' + t('Ogni tacca del righello raddoppia la distanza (0,5 · 1 · 2 · 4 · 8 · 16 · 32 m): a ogni tacca il fonometro perde 6 dB. La stanza in scena è solo un ambiente: il conto vale in campo libero, senza riflessioni, con sorgenti indipendenti messe alla stessa distanza. Il moto delle membrane è ingrandito.', 'Each mark on the ruler doubles the distance (0.5 · 1 · 2 · 4 · 8 · 16 · 32 m): at each mark the meter loses 6 dB. The room is only a setting: the calculation holds in a free field, with no reflections and independent sources at the same distance. The motion of the cones is exaggerated.') + '</i>';
    var cv = F.tela(G.dx, 0.5);
    function disegna() {
      if (vivo.nuovo) vivo.nuovo();
      var xs = [], ys = [], ys1 = [];
      for (var i = 0; i <= 200; i++) { var r = 0.5 + 31.5 * i / 200, L = st.L1 - 20 * Math.log10(r); xs.push(r); ys1.push(L); ys.push(sommaDB(new Array(st.n).fill(L))); }
      F.grafico(cv, { serie: [{ x: xs, y: ys1, col: '#8494a8', tratt: true, etich: ['una sorgente', 'one source'] }, { x: xs, y: ys, col: '#5eead4', larg: 2, etich: ['tutte insieme', 'all together'] }], linee: [{ y: 85, col: '#ff8a80', etich: t('85 dB: rischio per l’udito su 8 h', '85 dB: hearing risk over 8 h') }], xl: ['distanza (m)', 'distance (m)'], yl: ['L (dB)', 'L (dB)'] });
      info.innerHTML = 'L = 10 log₁₀(I/I₀), I₀ = 10⁻¹² W/m²<br>' + st.n + t(' sorgenti uguali: ', ' equal sources: ') + '<b class="bsiFX-num">+' + fmt(10 * Math.log10(st.n)) + ' dB</b> (' + t('non ', 'not ') + st.n + t(' volte i dB', ' times the dB') + ')<br>' + t('A distanza doppia ', 'At double distance ') + '−20 log 2 = <b>−6,02 dB</b> (' + t('inverso del quadrato: l’intensità diventa 1/4', 'inverse square: intensity becomes 1/4') + ')<br>' + t('La scala logaritmica segue l’orecchio: +10 dB sembra «il doppio del volume», ma è dieci volte l’intensità.', 'The logarithmic scale follows the ear: +10 dB sounds «twice as loud», but it is ten times the intensity.');
    }
    if (globale.BSICinema) globale.BSICinema.sopra(G.dx, div, 0.60, function (S, T) {
      var tp = 0, P = globale.BSICinema.banco(S, T, 'fonometro', function (dt) { if (S.fermo) return false; tp += Math.min(0.05, dt || 0); P.U.uC.value = Math.sin(tp * 19) * Math.min(1, Math.pow(10, (st.L1 - 100) / 40)); return true; }, { uCi: { value: new T.Vector4(0, 0, 0, 0) } }); globale.BSICinema.pausa(S);
      vivo.nuovo = function () { var L = st.L1 - 20 * Math.log10(st.r) + 10 * Math.log10(st.n), c = globale.BSICinema.cifre(L, 1); P.U.uCi.value.set(c[0], c[1], c[2], c[3]); P.U.uA.value = -2.65 + Math.log2(st.r / 0.5); P.U.uB.value = st.n; P.U.uVe.value.x = (st.n - 1) / 2; S.didascalia.textContent = t('a ', 'at ') + fmt(st.r) + ' m: L = ' + L.toFixed(1).replace('.', t(',', '.')) + ' dB'; P.Q.cambia(); };
      vivo.nuovo(); S.vista.bersaglio.set(-.3, -.2, 1.0); S.inquadra(8.0, -1.28, 1.10);
    });
    disegna(); F.alRidimensiona(disegna);
  }

  F.sezione('sfissuono', {
    titolo: ['🔊 Suono e acustica', '🔊 Sound and acoustics'],
    sotto: ['Armoniche di corde e canne, il timbro come somma di armoniche, battimenti, effetto Doppler e cono di Mach, la scala dei decibel: da vedere e da ascoltare.', 'Harmonics of strings and pipes, timbre as a sum of harmonics, beats, the Doppler effect and the Mach cone, the decibel scale: to see and to hear.'],
    schede: [
      { nome: ['🎻 Armoniche', '🎻 Harmonics'], costruisci: function (div) { globale.BSICinema.scheda(schedaArmoniche, 0.6)(div); } },
      { nome: ['🎷 Timbro', '🎷 Timbre'], costruisci: schedaTimbro },
      { nome: ['🚑 Battimenti e Doppler', '🚑 Beats and Doppler'], costruisci: schedaDoppler },
      { nome: ['📢 Decibel', '📢 Decibels'], costruisci: schedaDecibel }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
