/* ═══════════════════════════════════════════════════════════════════════════
   bsi-conformazioni.js — 🔄 Conformazioni dal vero (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Etano, butano, cicloesano e metilcicloesano che cambiano forma: ogni fotogramma è una geometria
   calcolata (models/conformazioni.json, da tools/genera-conformazioni.py: RDKit, MMFF94; per gli
   anelli il cammino di minima energia fra le due sedie). Sotto, l'energia con il punto che si muove;
   si può guardare lungo il legame C–C, come nella proiezione di Newman.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, B = g.BSICinema; if (!F || !B) return;
  var t = F.t, tt = F.tt, nu = B.nu, R = 8.314462618e-3, KBH = 2.083661912e10, D = null;
  function dati() { return D || (D = g.fetch('./models/conformazioni.json').then(function (r) { if (!r.ok) throw Error('conformazioni ' + r.status); return r.json(); }).catch(function (e) { D = null; throw e; })); }
  /** indice (anche frazionario) → coordinate; gira = la rotazione si richiude su sé stessa */
  function posa(m, u, gira) { var n = m.p.length, i = Math.floor(u), w = u - i, a = m.p[gira ? (i % n + n) % n : Math.max(0, Math.min(n - 1, i))], b = m.p[gira ? ((i + 1) % n + n) % n : Math.max(0, Math.min(n - 1, i + 1))], o = []; for (var k = 0; k < a.length; k += 3) o.push([a[k] * (1 - w) + b[k] * w, a[k + 1] * (1 - w) + b[k + 1] * w, a[k + 2] * (1 - w) + b[k + 2] * w]); return o; }
  function energia(m, u, gira) { var n = m.e.length, i = Math.floor(u), w = u - i, a = gira ? (i % n + n) % n : Math.min(n - 1, i), b = gira ? (a + 1) % n : Math.min(n - 1, a + 1); return m.e[a] * (1 - w) + m.e[b] * w; }
  /** quota di molecole con φ fra 120° e 240° (anti), dalla curva intera, alla temperatura T */
  function quotaAnti(m, T) { var s = 0, a = 0; m.e.forEach(function (e, i) { var p = Math.exp(-e / (R * T)), f = i * 5, q = f === 120 || f === 240 ? 0.5 : f > 120 && f < 240 ? 1 : 0; s += p; a += p * q; }); return a / s; }
  /** giri al secondo con la formula di Eyring, senza entropia */
  function eyring(E, T) { return KBH * T * Math.exp(-E / (R * T)); }
  function assiali(m) { var P = posa(m, 0), o = {}; m.l.forEach(function (l) { [[0, 1], [1, 0]].forEach(function (z) { var c = l[z[0]], h = l[z[1]]; if (m.anello.indexOf(c) < 0 || m.anello.indexOf(h) >= 0) return; var d = [P[h][0] - P[c][0], P[h][1] - P[c][1], P[h][2] - P[c][2]], k = Math.abs(d[2]) / Math.hypot(d[0], d[1], d[2]); o[h] = k > 0.75 ? 'a' : 'e'; }); }); return o; }

  var MOL = {
    etano: { nome: ['Etano', 'Ethane'], sperim: ['Barriera misurata: 12,25 kJ/mol (Weiss e Leroi, 1968).', 'Measured barrier: 12.25 kJ/mol (Weiss and Leroi, 1968).'] },
    butano: { nome: ['Butano', 'Butane'], sperim: ['Il gauche sta sopra l’anti di circa 3–4 kJ/mol, secondo il metodo e lo stato (gas o liquido).', 'Gauche lies about 3–4 kJ/mol above anti, depending on the method and the state (gas or liquid).'] },
    cicloesano: { nome: ['Cicloesano', 'Cyclohexane'], sperim: ['Misurato: la barca ritorta sta circa 23 kJ/mol sopra la sedia (Squillacote, 1975), la barriera è di circa 45 kJ/mol (Anet e Bourn, 1967).', 'Measured: the twist-boat lies about 23 kJ/mol above the chair (Squillacote, 1975), the barrier is about 45 kJ/mol (Anet and Bourn, 1967).'] },
    metilcicloesano: { nome: ['Metilcicloesano', 'Methylcyclohexane'], sperim: ['Misurato: il metile assiale costa circa 7,3 kJ/mol (Booth ed Everett, 1976). Il campo di forza ne dà 5,8.', 'Measured: an axial methyl costs about 7.3 kJ/mol (Booth and Everett, 1976). The force field gives 5.8.'] }
  };
  function forma(id, u, m) {
    if (!m.anello) { var f = (u * 5 % 360 + 360) % 360, v = Math.min(f, 360 - f); if (id === 'etano') { var z = Math.abs((v + 60) % 120 - 60); return z < 12 ? ['eclissata', 'eclipsed'] : z > 48 ? ['sfalsata', 'staggered'] : ['in mezzo', 'in between']; } return v < 12 ? ['eclissata, metili di fronte', 'eclipsed, methyls facing'] : v > 50 && v < 78 ? ['gauche', 'gauche'] : v > 108 && v < 132 ? ['eclissata', 'eclipsed'] : v > 168 ? ['anti', 'anti'] : ['in mezzo', 'in between']; }
    var n = m.e.length - 1, h = n / 2, q = u <= h ? u / h : (n - u) / h, me = id === 'metilcicloesano'; if (q < 0.12) return u < h ? (me ? ['sedia, metile equatoriale', 'chair, equatorial methyl'] : ['sedia', 'chair']) : me ? ['sedia, metile assiale', 'chair, axial methyl'] : ['l’altra sedia', 'the other chair'];
    if (q > 0.93) return ['barca ritorta', 'twist-boat']; var su = m.e.indexOf(Math.max.apply(null, m.e.slice(0, h + 1))), giu = m.e.indexOf(Math.max.apply(null, m.e.slice(h))); return Math.abs(u - su) < 1.3 || Math.abs(u - giu) < 1.3 ? ['semisedia: il valico', 'half-chair: the pass'] : ['in mezzo', 'in between'];
  }

  function scheda(primo) {
    return function (div) {
      var st = { id: MOL[primo] ? primo : 'butano', u: 0, ver: 1, gioca: true, T: 298, m: null, nube: true, vista: 'lib' }, dt_, cv, cur, X = null;
      B.scheda(function (pan) {
        F.scelta(pan, t('Molecola', 'Molecule'), Object.keys(MOL).map(function (k) { return [k, tt(MOL[k].nome)]; }), st.id, function (k) { st.id = k; st.u = 0; st.ver = 1; if (X) X.cambia(); });
        cur = F.cursore(pan, ['Avanti e indietro a mano', 'Back and forth by hand'], 0, 1, 0.001, 0, function (x) { if (!st.m || st.mio) return; st.gioca = false; tasto(); st.u = x * lung(); if (X) X.S.avvia(); }, function () { return st.m && !st.m.anello ? Math.round(((st.u * 5) % 360 + 360) % 360) + '°' : ''; });
        var ri = F.el('div'); pan.appendChild(ri); st.b = F.bottone(ri, ['⏸ Ferma', '⏸ Pause'], function () { st.gioca = !st.gioca; tasto(); if (X) X.S.avvia(); }); st.bn = F.bottone(ri, ['', ''], function () { st.vista = st.vista === 'lib' ? 'asse' : 'lib'; if (X) X.guarda(); });
        cv = F.el('canvas', { 'aria-hidden': 'true', style: 'width:100%;height:150px;display:block;margin:10px 0;border-radius:10px;background:#071321' }); pan.appendChild(cv);
        dt_ = B.nota(pan, ''); F.cursore(pan, ['Temperatura (K)', 'Temperature (K)'], 150, 600, 1, 298, function (x) { st.T = x; scrivi(); }, function (x) { return Math.round(x) + ' K'; });
        B.casella(pan, ['Mostra la nube di elettroni', 'Show the electron cloud'], true, function (x) { st.nube = x; if (X) X.nube(); });
        B.nota(pan, t('<b>Che cosa è vero e che cosa è disegno.</b> Le forme e le energie sono calcolate con un campo di forza (MMFF94) su molecole isolate: vicine alle misure, non uguali. La nube è una superficie a densità costante ricostruita da atomi isolati. Colori e velocità sono scelti: il moto vero è a scatti casuali e molto più rapido.', '<b>What is real and what is drawing.</b> Shapes and energies are computed with a force field (MMFF94) on isolated molecules: close to measurements, not equal. The cloud is a constant-density surface rebuilt from isolated atoms. Colours and speed are chosen: the real motion comes in random jumps and is far faster.'));
        return { tre: monta };
      }, 0.9)(div); div._stato = st;
      function lung() { return st.m ? (st.m.anello ? st.m.e.length - 1 : st.m.e.length) : 1; }
      function tasto() { st.b.textContent = st.gioca ? t('⏸ Ferma', '⏸ Pause') : t('▶ Muovi', '▶ Move'); }
      function scrivi() {
        var m = st.m; if (!m) return; var gi = !m.anello, E = energia(m, st.u, gi), h = '<b>' + tt(forma(st.id, st.u, m)) + '</b> · E = ' + nu(E, 1) + ' kJ/mol<br>', mx = Math.max.apply(null, m.e);
        if (st.id === 'butano') { var a = quotaAnti(m, st.T); h += t('A ', 'At ') + st.T + ' K: ' + t('anti ', 'anti ') + nu(100 * a, 0) + ' %, gauche ' + nu(100 * (1 - a), 0) + ' % (' + t('dalla curva intera', 'from the whole curve') + ')<br>'; }
        else if (st.id === 'metilcicloesano') { var d = m.e[m.e.length - 1], k = Math.exp(-d / (R * st.T)); h += t('A ', 'At ') + st.T + ' K: ' + t('equatoriale ', 'equatorial ') + nu(100 / (1 + k), 1) + ' %, ' + t('assiale ', 'axial ') + nu(100 * k / (1 + k), 1) + ' %<br>'; }
        if (st.id !== 'butano') { var v = eyring(mx, st.T); h += t('Salti al secondo a ', 'Jumps per second at ') + st.T + ' K: ' + t('circa ', 'about ') + (v >= 1e4 || v < 0.01 ? B.sc(v, 0) : nu(v, v < 10 ? 2 : 0)) + ' (' + t('formula di Eyring con la barriera calcolata, senza entropia', 'Eyring formula with the computed barrier, no entropy') + ')<br>'; }
        dt_.innerHTML = h + '<small>' + tt(MOL[st.id].sperim) + '</small>'; st.bn.textContent = gi ? (st.vista === 'lib' ? t('👁 Lungo il legame (Newman)', '👁 Along the bond (Newman)') : t('👁 Di lato', '👁 From the side')) : st.vista === 'lib' ? t('👁 Dall’alto', '👁 From above') : t('👁 Di lato', '👁 From the side'); grafico(E, mx);
      }
      function grafico(E, mx) {
        var W = cv.clientWidth, H = 150, p = Math.min(2, g.BSIRisoluzione ? g.BSIRisoluzione.dpr() : 1.5); if (!W) return; if (cv.width !== Math.round(W * p)) { cv.width = Math.round(W * p); cv.height = H * p; } var q = cv.getContext('2d'), m = st.m, n = lung(), x = function (i) { return 34 + (W - 46) * i / n; }, y = function (e) { return H - 24 - (H - 44) * e / mx; }, i; q.setTransform(p, 0, 0, p, 0, 0); q.clearRect(0, 0, W, H);
        q.font = '11px system-ui,sans-serif'; q.fillStyle = '#9fb3c8'; q.textAlign = 'right'; [0, mx].forEach(function (e) { q.fillText(nu(e, 0), 28, y(e) + 4); q.strokeStyle = 'rgba(140,170,200,.22)'; q.beginPath(); q.moveTo(34, y(e)); q.lineTo(W - 12, y(e)); q.stroke(); }); q.textAlign = 'left'; q.fillText('kJ/mol', 6, 13);
        var gr = q.createLinearGradient(0, y(mx), 0, y(0)); gr.addColorStop(0, 'rgba(255,143,107,.55)'); gr.addColorStop(1, 'rgba(45,212,191,.05)'); q.beginPath(); q.moveTo(x(0), y(0)); for (i = 0; i <= n * 4; i++) q.lineTo(x(i / 4), y(energia(m, i / 4, !m.anello))); q.lineTo(x(n), y(0)); q.closePath(); q.fillStyle = gr; q.fill(); q.beginPath(); for (i = 0; i <= n * 4; i++) q[i ? 'lineTo' : 'moveTo'](x(i / 4), y(energia(m, i / 4, !m.anello))); q.strokeStyle = '#5eead4'; q.lineWidth = 2; q.stroke();
        q.textAlign = 'center'; q.fillStyle = '#9fb3c8'; if (!m.anello) [0, 60, 120, 180, 240, 300, 360].forEach(function (f) { q.fillText(f + '°', x(f / 5), H - 7); }); else [[0, t('sedia', 'chair')], [n / 2, t('barca ritorta', 'twist-boat')], [n, t('sedia', 'chair')]].forEach(function (z) { q.fillText(z[1], Math.max(48, Math.min(W - 28, x(z[0]))), H - 7); });
        q.beginPath(); q.arc(x(m.anello ? st.u : (st.u % n + n) % n), y(E), 6, 0, 7); q.fillStyle = '#ffd24a'; q.fill(); q.strokeStyle = '#04211c'; q.stroke();
      }
      function monta(S, T) {
        S.ren.setClearColor(0x05090f, 1); S.sc.add(g.BSIMolVere.sfondo(T)); var G = null, voglio = null, ul = 0;
        dati().then(function (d) {
          X = { S: S, nube: function () { if (G) G.nube(st.nube); S.sporca = true; S.avvia(); },
            guarda: function (subito) { var gi = !st.m.anello, as = st.vista === 'asse'; voglio = gi ? (as ? [11, 0.0001, 1.5707] : [12, 1.05, 1.2]) : as ? [15, -1.57, 0.12] : [15, -1.35, 1.32]; if (subito) { S.inquadra(voglio[0], voglio[1], voglio[2]); voglio = null; } S.avvia(); scrivi(); },
            cambia: function () {
              if (G) { S.radice.remove(G); if (G.libera) G.libera(); } var m = st.m = d[st.id], as; G = g.BSIMolVere.gruppo(T, { el: m.a, x: posa(m, 0, !m.anello), leg: m.l.map(function (l) { return [l[0], l[1], 1]; }) }, { nube: true, iso: 0.02 }); G.sempre = false; G.scale.setScalar(1.25); G.nube(st.nube); S.aggiungi(G);
              if (m.anello) { as = assiali(m); Object.keys(as).forEach(function (h) { var c = as[h] === 'a' ? [0.10, 0.45, 1] : [1, 0.50, 0.08]; G.accendiAtomo(+h, c, 0.75); }); }
              S.didascalia.textContent = m.anello ? t('Blu: assiali all’inizio. Arancio: equatoriali. Dopo il giro si sono scambiati', 'Blue: axial at the start. Orange: equatorial. After the flip they have swapped') : tt(MOL[st.id].nome) + ' — ' + t('rotazione attorno al legame C–C centrale', 'rotation about the central C–C bond'); st.vista = 'lib'; X.guarda(true); } };
          X.cambia(); tasto();
          S.ogniFotogramma(function (dt) {
            var m = st.m, n = lung(), v; dt = Math.min(dt, 0.06); if (voglio) { var k = 1 - Math.exp(-dt * 5), a = S.vista, r = 0; ['r', 'th', 'ph'].forEach(function (q, i) { var z = voglio[i] - a[q]; if (q === 'th') z = Math.atan2(Math.sin(z), Math.cos(z)); a[q] += z * k; r += Math.abs(z); }); if (r < 0.01) voglio = null; }
            /* si ferma un momento nei punti stabili, passa svelta sui valichi */
            if (st.gioca) { var E = energia(m, st.u, !m.anello), mx = Math.max.apply(null, m.e); v = (0.35 + 0.9 * E / mx) * (m.anello ? 7 : 13); st.u += st.ver * v * dt; if (m.anello) { if (st.u >= n) { st.u = n; st.ver = -1; } if (st.u <= 0) { st.u = 0; st.ver = 1; } } else st.u = (st.u + n) % n; }
            G.posiziona(posa(m, st.u, !m.anello)); ul += dt; if (ul > 0.08) { ul = 0; st.mio = true; if (cur) { cur.value = String(st.u / n); if (st.gioca) cur.dispatchEvent(new Event('input')); } st.mio = false; scrivi(); } return true;
          }); S.avvia();
        }).catch(function (e) { S.didascalia.textContent = '⚠ ' + e.message; });
      }
      B.studio(div, { testo: [
        ['I legami singoli girano. Girando, la molecola cambia forma senza rompere nulla: sono le <b>conformazioni</b>. Alcune sono più comode di altre. Nell’etano la forma <b>sfalsata</b> è la più bassa; in quella <b>eclissata</b> i legami C–H stanno uno davanti all’altro e gli elettroni si respingono.', 'Single bonds turn. As they turn, the molecule changes shape without breaking anything: these are <b>conformations</b>. Some are more comfortable than others. In ethane the <b>staggered</b> form is lowest; in the <b>eclipsed</b> one the C–H bonds face each other and the electrons repel.'],
        ['Nel <b>butano</b> contano anche i due metili: lontani (<b>anti</b>) la molecola è più stabile, a 60° (<b>gauche</b>) si toccano un poco, uno davanti all’altro è il punto più alto. A temperatura ambiente una molecola su tre circa è gauche.', 'In <b>butane</b> the two methyls matter too: far apart (<b>anti</b>) the molecule is most stable, at 60° (<b>gauche</b>) they touch slightly, face to face is the highest point. At room temperature about one molecule in three is gauche.'],
        ['Il <b>cicloesano</b> non è piatto: piegandosi a <b>sedia</b> tiene gli angoli vicini a 109,5° e tutti i legami sfalsati. Ogni carbonio ha un idrogeno <b>assiale</b> (su o giù) e uno <b>equatoriale</b> (di lato). L’anello si ribalta passando dalla semisedia, il punto più alto, e dalla barca ritorta: alla fine assiali ed equatoriali si sono scambiati, come mostrano i colori.', '<b>Cyclohexane</b> is not flat: by folding into a <b>chair</b> it keeps angles near 109.5° and all bonds staggered. Each carbon has an <b>axial</b> hydrogen (up or down) and an <b>equatorial</b> one (sideways). The ring flips through the half-chair, the highest point, and the twist-boat: at the end axial and equatorial have swapped, as the colours show.'],
        ['Un gruppo grande sta meglio in <b>equatoriale</b>. In assiale tocca i due idrogeni assiali dalla stessa parte: sono le interazioni 1,3-diassiali. Il costo si chiama valore A.', 'A large group prefers the <b>equatorial</b> position. When axial it touches the two axial hydrogens on the same side: these are the 1,3-diaxial interactions. The cost is called the A value.']],
        formule: [['N₁/N₂ = (g₁/g₂) e^(−ΔE/RT)', 'Quante molecole ci sono in ciascuna forma. Il gauche vale doppio (g = 2) perché ci sono due gauche.', 'How many molecules are in each form. Gauche counts twice (g = 2) because there are two of them.'], ['k = (k_B T/h) e^(−ΔG‡/RT)', 'Quante volte al secondo si salta il valico.', 'How many times a second the pass is crossed.']],
        quiz: [[['Dopo il ribaltamento dell’anello, un idrogeno assiale diventa…', 'After the ring flip, an axial hydrogen becomes…'], [['Ancora assiale', 'Still axial'], ['Equatoriale', 'Equatorial'], ['Si stacca', 'It breaks off']], 1, ['Tutti gli assiali diventano equatoriali e viceversa, senza rompere legami.', 'All axial positions become equatorial and vice versa, with no bond broken.']],
          [['Perché a temperatura ambiente l’NMR ¹H del cicloesano dà un solo segnale?', 'Why does cyclohexane’s ¹H NMR show one signal at room temperature?'], [['Gli idrogeni sono tutti assiali', 'All hydrogens are axial'], ['L’anello si ribalta troppo in fretta per distinguerli', 'The ring flips too fast to tell them apart'], ['L’anello è piatto', 'The ring is flat']], 1, ['A circa 100 000 giri al secondo lo strumento vede la media. Raffreddando i segnali si separano.', 'At about 100,000 flips a second the instrument sees the average. On cooling the signals split.']]],
        fonti: [['S. Weiss, G. E. Leroi (1968), J. Chem. Phys. 48, 962.', '10.1063/1.1668849'], ['F. A. L. Anet, A. J. R. Bourn (1967), J. Am. Chem. Soc. 89, 760.', '10.1021/ja00980a006'], ['M. Squillacote et al. (1975), J. Am. Chem. Soc. 97, 3244.', '10.1021/ja00844a068'], ['H. Booth, J. R. Everett (1976), J. Chem. Soc., Chem. Commun., 278.', '10.1039/c39760000278'], ['T. A. Halgren, R. B. Nachbar (1996), J. Comput. Chem. 17, 587 (MMFF94).', '10.1002/(sici)1096-987x(199604)17:5/6<587::aid-jcc4>3.0.co;2-q'], ['G. Henkelman et al. (2000), J. Chem. Phys. 113, 9901.', '10.1063/1.1329672']] });
    };
  }
  g.BSIConformazioni = { MOL: MOL, scheda: scheda, dati: dati, K: { posa: posa, energia: energia, quotaAnti: quotaAnti, eyring: eyring, assiali: assiali, forma: forma } };
  F.schede('smecc3d').push({ nome: ['🔄 Conformazioni dal vero', '🔄 Conformations, for real'], costruisci: scheda('butano') });
})(typeof window !== 'undefined' ? window : globalThis);
