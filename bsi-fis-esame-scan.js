/* ─────────────────────────────────────────────────────────────────────
   bsi-fis-esame-scan.js — 🧲 Esame di Fisica · scanner della traccia
   ─────────────────────────────────────────────────────────────────────
   Aggiunge alla sezione «Esame di Fisica» (sfisesame) una scheda che porta
   la traccia di un appello di Fisica Generale — scrivendola, caricandone il
   PDF, una foto o scattandola dal vivo — la SEGMENTA nei singoli problemi,
   li CLASSIFICA e li RISOLVE passo per passo riusando il motore dell'app
   (BSIAssistente.rispondi(...,'fisica') → i ~85 modelli di esameFisica), e
   ne disegna il GRAFICO giusto (velocità-tempo, traiettoria, PV, onda,
   decadimento, orbita 3D…) con i valori davvero estratti dalla traccia.

   Motore IBRIDO: il tipo lo riconosce e lo risolve il motore esatto; mostra
   le ALTERNATIVE (per cambiare modello con un clic quando la scelta è
   incerta) e i DATI estratti; le tracce illeggibili le affida a Spectra.

   Il nucleo (segmentatore, pre-classificatore a parole chiave, generatori di
   curve) è puro — niente DOM — ed è validato a parte: il motore su tracce
   d'esame reali, i generatori di curve contro la fisica da manuale.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  if (!F) return;
  var t = (F && F.t) ? F.t : function (it, en) { return it; };

  /* costanti (SI) */
  var GRAV = 9.81, GNEW = 6.674e-11, RGAS = 8.314, HPL = 6.62607015e-34,
    CLUCE = 2.998e8, EV = 1.602176634e-19, KCOU = 8.988e9;

  /* ════════════════════════════════════════════════════════════════════
     1. SEGMENTATORE + PRE-CLASSIFICATORE A PAROLE CHIAVE   (puro)
     ════════════════════════════════════════════════════════════════════
     La classificazione fine la fa il motore (rispondi); questo pre-classifi-
     catore dà la categoria per l'etichetta e un ripiego quando il motore non
     riconosce la traccia. */
  /* L'ordine conta: dal più specifico al più generico, perché la prima regex
     che calza vince. Le parole generiche (velocità, accelerazione, energia)
     stanno nelle categorie finali, così non rubano i problemi più specifici.
     Serve solo come etichetta di ripiego e quando il motore non riconosce la
     traccia: quando il motore risolve, il titolo giusto lo dà lui. */
  var CATEGORIE = [
    { id: 'astrofisica', et: ['Astrofisica', 'Astrophysics'],
      re: /stella|galassia|hubble|luminosit|magnitudin|parallass|schwarzschild|cosmolog|redshift|sequenza\s+principale/i },
    { id: 'nucleare', et: ['Fisica nucleare', 'Nuclear physics'],
      re: /decadiment|radioattiv|dimezzamento|isotopo|nuclear|energia\s+di\s+legame|attivit[àa]\s+radio|datazione/i },
    { id: 'moderna', et: ['Fisica moderna', 'Modern physics'],
      re: /fotoelettric|fotone|compton|planck|relativit|de\s+broglie|quantist|incertezz|heisenberg|corpo\s+nero|lunghezza\s+d.?onda\s+di/i },
    { id: 'ondeottica', et: ['Onde e ottica', 'Waves and optics'],
      re: /\bonda\b|\bonde\b|rifrazione|snell|\blente\b|diffrazione|interferenza|doppler|\bsuono\b|corda\s+vibrant|polarizz|malus|young|armonic[ah]\s+n/i },
    { id: 'induzione', et: ['Induzione', 'Induction'],
      re: /indott|induzione|faraday|flusso\s+magnetic|barrett|f\.?e\.?m\.?\s+indott/i },
    { id: 'magnetismo', et: ['Magnetismo', 'Magnetism'],
      re: /campo\s+magnetic|lorentz|solenoide|filo\s+percorso|spira|forza\s+magnetic/i },
    { id: 'circuiti', et: ['Circuiti', 'Circuits'],
      re: /resistenz|resistor|\bohm\b|kirchhoff|circuito|corrente.*(serie|parallelo)|batteria\s+da/i },
    { id: 'elettrostatica', et: ['Elettrostatica', 'Electrostatics'],
      re: /caric[ah]\s+puntiform|coulomb|campo\s+elettric|condensatore|capacit[àa]|flusso\s+elettric|gauss|due\s+caric/i },
    { id: 'termodinamica', et: ['Termodinamica', 'Thermodynamics'],
      re: /gas\s+perfett|\bmoli\b|temperatura|\bcalore\b|carnot|rendimento|isoterm|isobar|isocor|adiabat|entropia|calorimetr|termodinam/i },
    { id: 'fluidi', et: ['Fluidi', 'Fluids'],
      re: /pressione\s+idrostat|idrostat|densit[àa]|archimede|portata|bernoulli|torricelli|stevino|viscos|galleggi|profondit/i },
    { id: 'gravitazione', et: ['Gravitazione', 'Gravitation'],
      re: /satellit|\borbit|gravitazion|keplero|velocit[àa]\s+di\s+fuga|\bpianeta\b/i },
    { id: 'oscillazioni', et: ['Oscillazioni', 'Oscillations'],
      re: /\bmolla\b|pendolo|oscilla|armonic|costante\s+elastic|periodo\s+del/i },
    { id: 'urti', et: ['Urti e quantità di moto', 'Collisions and momentum'],
      re: /\burto\b|\burti\b|anelastic|urto\s+elastic|quantit[àa]\s+di\s+moto|impulso/i },
    { id: 'energia', et: ['Lavoro ed energia', 'Work and energy'],
      re: /energia|\blavoro\b|potenza|conservazione|potenzial(?!e\s+elettric)/i },
    { id: 'dinamica', et: ['Dinamica', 'Dynamics'],
      re: /forza(?!\s+(?:di\s+coulomb|elettric|magnetic|di\s+lorentz))|attrito|piano\s+inclinat|atwood|carrucol|newton|trascin|tension|reazione\s+vincol/i },
    { id: 'cinematica', et: ['Cinematica', 'Kinematics'],
      re: /\bmoto\b|velocit|accelera|caduta|\bcade\b|proiettil|gittata|frena|decelera|centripet|circonferenz|rettilineo|uniformemente/i }
  ];
  var ALTRA = { id: 'altro', et: ['Da svolgere con Spectra', 'To solve with Spectra'] };

  function categoriaFis(testo) {
    var s = String(testo || '');
    for (var i = 0; i < CATEGORIE.length; i++) if (CATEGORIE[i].re.test(s)) return CATEGORIE[i];
    return ALTRA;
  }

  /* un problema di fisica raramente è numerato come in Analisi: può aprirsi
     con un numero, oppure con un verbo/soggetto tipico («Un corpo…», «Due
     cariche…», «Calcolare…»). */
  var APRE = /^\s*(?:(\d+)[.)]\s+)?((?:Un|Uno|Una|Due|Tre|Quattro|Il|Lo|La|I|Gli|Le)\b.*?(?:\?|\.)|(?:Calcolare|Determinare|Trovare|Risolvere|Stabilire|Dire|Discutere|Verificare|Si\s+calcoli|Si\s+determini|Si\s+trovi|Quanto|Quale|Con\s+quale|Dopo\s+quanto)\b)/;

  function segmenta(testo) {
    var righe = String(testo || '').split(/\r?\n/), problemi = [], cur = null, num = 0;
    for (var k = 0; k < righe.length; k++) {
      var r = righe[k];
      if (/Prova\s+scritta|Corso\s+di\s+Laurea|Esonero|A\.A\.|Appello|Facolt|Dipartimento|^\s*$/i.test(r)) {
        if (/^\s*$/.test(r)) { if (cur) { problemi.push(cur); cur = null; } }
        continue;
      }
      var m = r.match(APRE);
      /* «…a 40°.» a capo «Calcolare la gittata.»: finché il problema aperto non ha ancora una domanda, la riga lo continua */
      if (m && !m[1] && cur && !/\?|\b(?:calcol|determin|trov|risolv|stabili|discut|verific|quant|qual)/i.test(cur.testo)) { cur.testo += ' ' + r.trim(); continue; }
      if (m) {
        if (cur) problemi.push(cur);
        num++;
        cur = { num: m[1] ? +m[1] : num, testo: r.trim() };
      } else if (cur && r.trim()) {
        cur.testo += ' ' + r.trim();
      } else if (!cur && r.trim()) {
        num++; cur = { num: num, testo: r.trim() };
      }
    }
    if (cur) problemi.push(cur);
    if (!problemi.length && String(testo || '').trim()) problemi.push({ num: 1, testo: String(testo).trim() });
    /* rinumera in ordine 1..n */
    problemi.forEach(function (p, i) { p.num = i + 1; });
    return problemi;
  }

  /* pulizia prudente del testo estratto (OCR/PDF): solo glifi sicuri */
  function normalizza(testo) {
    return String(testo || '')
      .replace(/ /g, ' ')
      .replace(/[−]/g, '-')
      .replace(/[·⋅]/g, '*')
      .replace(/º/g, '°')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+$/gm, '')
      .trim();
  }

  function pulisciQuery(s) {
    return String(s || '').replace(/^\s*\d+[.)]\s*/, '').trim();
  }

  /* ════════════════════════════════════════════════════════════════════
     2. RISOLUZIONE  (motore ibrido: riusa BSIAssistente + esameFisica)
     ════════════════════════════════════════════════════════════════════ */
  function EF() { return (F.calcolo && F.calcolo.esameFisica) || null; }

  function risolviProblema(testo) {
    var A = g.BSIAssistente, cat = categoriaFis(testo);
    var r = null;
    if (A && A.rispondi) { try { r = A.rispondi(pulisciQuery(testo), 'fisica'); } catch (e) { r = null; } }
    if (!r || r.errore || !(r.passi && r.passi.length)) {
      return { categoria: cat, risolta: false, tipo: null, titolo: null, passi: [], risultati: [], dati: {}, alternative: [], errore: r && r.errore };
    }
    return {
      categoria: cat, risolta: true,
      tipo: r.tipo, titolo: r.titolo || (F.tt ? F.tt(cat.et) : cat.et[0]),
      passi: r.passi || [], risultati: r.risultati || [],
      dati: (r.dati && r.dati.dati) ? r.dati.dati : {},
      origine: (r.dati && r.dati.origine) ? r.dati.origine : {},
      alternative: (r.alternative || []).filter(function (a) { return a && a.materia === 'fisica' && a.id !== r.tipo; }).slice(0, 4)
    };
  }

  /* risoluzione per modello scelto (quando l'utente clicca un'alternativa) */
  function risolviId(id, dati) {
    var ef = EF(); if (!ef || !ef.risolvi) return null;
    try {
      var o = ef.risolvi(id, dati || {});
      var mod = (ef.MODELLI || []).filter(function (m) { return m.id === id; })[0];
      return { tipo: id, titolo: mod ? (F.tt ? F.tt(mod.nome) : mod.nome[0]) : id, passi: o.passi || [], risultati: o.risultati || [], dati: o.dati || {} };
    } catch (e) { return null; }
  }

  /* ════════════════════════════════════════════════════════════════════
     3. GENERATORI DI CURVE  (puro: tipo + dati → dati del grafico)
     ════════════════════════════════════════════════════════════════════
     Leggono i dati normalizzati del modello (chiavi come da esameFisica) e
     costruiscono le serie. Ritornano l'oggetto-opzioni per F.grafico, oppure
     { d3: {...} } per il 3D (orbita), oppure null se non c'è grafico. */
  function nums(d, chiavi, def) { for (var i = 0; i < chiavi.length; i++) if (d && isFinite(+d[chiavi[i]])) return +d[chiavi[i]]; return def; }
  function lin(x0, x1, N) { var a = [], i; for (i = 0; i <= N; i++) a.push(x0 + (x1 - x0) * i / N); return a; }
  function mappa(xs, f) { return xs.map(f); }

  var CURVE = {
    mua: function (d) {
      var v0 = nums(d, ['v0'], 0), a = nums(d, ['a'], 0), tin = nums(d, ['t'], 0);
      var tstop = (a < 0 && v0 > 0) ? -v0 / a : 0;
      var tmax = Math.max(tin, tstop, 1); if (!isFinite(tmax) || tmax <= 0) tmax = 5;
      var X = lin(0, tmax, 60);
      return { serie: [{ x: X, y: mappa(X, function (tt) { return v0 + a * tt; }), col: '#5eead4', larg: 2.4, etich: 'v(t)' }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['t (s)', 't (s)'], yl: ['v (m/s)', 'v (m/s)'],
        descr: t('Diagramma velocità–tempo del moto uniformemente accelerato.', 'Velocity–time diagram of uniformly accelerated motion.') };
    },
    caduta: function (d) {
      var h = nums(d, ['h'], 0), v0 = nums(d, ['v0'], 0);
      var disc = v0 * v0 + 2 * GRAV * h, tf = disc > 0 ? (v0 + Math.sqrt(disc)) / GRAV : 1;
      if (!isFinite(tf) || tf <= 0) tf = 1;
      var X = lin(0, tf, 60);
      return { serie: [{ x: X, y: mappa(X, function (tt) { return h + v0 * tt - 0.5 * GRAV * tt * tt; }), col: '#7c6fff', larg: 2.4, etich: 'y(t)' }],
        linee: [{ y: 0, col: '#51607a', etich: t('suolo', 'ground') }], xl: ['t (s)', 't (s)'], yl: ['y (m)', 'y (m)'],
        descr: t('Quota in funzione del tempo nel lancio/caduta verticale.', 'Height versus time in vertical launch/fall.') };
    },
    proiettile: function (d) {
      var v0 = nums(d, ['v0'], 0), th = nums(d, ['th'], 45) * Math.PI / 180, h = nums(d, ['h'], 0);
      var vy = v0 * Math.sin(th), vx = v0 * Math.cos(th);
      var tf = (vy + Math.sqrt(vy * vy + 2 * GRAV * h)) / GRAV; if (!isFinite(tf) || tf <= 0) tf = 1;
      var T = lin(0, tf, 60), X = mappa(T, function (tt) { return vx * tt; }), Y = mappa(T, function (tt) { return h + vy * tt - 0.5 * GRAV * tt * tt; });
      return { serie: [{ x: X, y: Y, col: '#5eead4', larg: 2.4, etich: t('traiettoria', 'trajectory') }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['x (m)', 'x (m)'], yl: ['y (m)', 'y (m)'],
        descr: t('Traiettoria parabolica del proiettile.', 'Parabolic trajectory of the projectile.') };
    },
    circolare: function (d) {
      var r = nums(d, ['r'], 1), U = lin(0, 2 * Math.PI, 80);
      return { serie: [{ x: mappa(U, function (u) { return r * Math.cos(u); }), y: mappa(U, function (u) { return r * Math.sin(u); }), col: '#5eead4', larg: 2.2, etich: t('traiettoria', 'path') }],
        xl: ['x (m)', 'x (m)'], yl: ['y (m)', 'y (m)'], descr: t('Traiettoria circolare del moto circolare uniforme.', 'Circular path of uniform circular motion.') };
    },
    molla: function (d) {
      var m = nums(d, ['m'], 1), k = nums(d, ['k'], 1), A = nums(d, ['A'], 1), w = Math.sqrt(k / m), Tp = 2 * Math.PI / w;
      var X = lin(0, 2 * Tp, 80);
      return { serie: [{ x: X, y: mappa(X, function (tt) { return A * Math.cos(w * tt); }), col: '#7c6fff', larg: 2.4, etich: 'x(t)' }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['t (s)', 't (s)'], yl: ['x (m)', 'x (m)'],
        descr: t('Oscillazione armonica x(t) = A·cos(ωt).', 'Harmonic oscillation x(t) = A·cos(ωt).') };
    },
    pendolo: function (d) {
      var L = nums(d, ['L'], 1), th0 = nums(d, ['th'], 10), w = Math.sqrt(GRAV / L), Tp = 2 * Math.PI / w;
      var X = lin(0, 2 * Tp, 80);
      return { serie: [{ x: X, y: mappa(X, function (tt) { return th0 * Math.cos(w * tt); }), col: '#7c6fff', larg: 2.4, etich: 'θ(t)' }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['t (s)', 't (s)'], yl: ['θ (°)', 'θ (°)'],
        descr: t('Oscillazione del pendolo semplice (piccole ampiezze).', 'Simple pendulum oscillation (small amplitudes).') };
    },
    corda: function (d) {
      var L = nums(d, ['L'], 1), n = Math.max(1, Math.round(nums(d, ['n'], 1))), X = lin(0, L, 80);
      return { serie: [{ x: X, y: mappa(X, function (x) { return Math.sin(n * Math.PI * x / L); }), col: '#5eead4', larg: 2.4, etich: t('armonica n=', 'harmonic n=') + n }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['x (m)', 'x (m)'], yl: [t('ampiezza', 'amplitude'), t('amplitude', 'amplitude')],
        descr: t('Modo normale (onda stazionaria) sulla corda.', 'Normal mode (standing wave) on the string.') };
    },
    ondaem: function (d) {
      var lam = nums(d, ['lam'], 500), E0 = nums(d, ['E0'], 1), X = lin(0, 3 * lam, 90);
      return { serie: [{ x: X, y: mappa(X, function (x) { return E0 * Math.sin(2 * Math.PI * x / lam); }), col: '#5eead4', larg: 2.2, etich: 'E(x)' }],
        linee: [{ y: 0, col: '#51607a' }], xl: ['x (nm)', 'x (nm)'], yl: ['E (V/m)', 'E (V/m)'],
        descr: t('Campo elettrico dell’onda e.m. nello spazio.', 'Electric field of the e.m. wave in space.') };
    },
    isoterma: function (d) {
      var n = nums(d, ['n'], 1), T = nums(d, ['T'], 300), V1 = nums(d, ['V1'], 0.01), V2 = nums(d, ['V2'], 0.03);
      var lo = Math.min(V1, V2), hi = Math.max(V1, V2), X = lin(lo, hi, 60);
      return { serie: [{ x: X, y: mappa(X, function (V) { return n * RGAS * T / V; }), col: '#ffd24a', larg: 2.4, etich: 'P(V)' }],
        xl: ['V (m³)', 'V (m³)'], yl: ['P (Pa)', 'P (Pa)'], descr: t('Isoterma sul piano P–V (iperbole).', 'Isotherm on the P–V plane (hyperbola).') };
    },
    adiabatica: function (d) {
      var n = nums(d, ['n'], 1), T1 = nums(d, ['T1'], 300), V1 = nums(d, ['V1'], 0.02), V2 = nums(d, ['V2'], 0.01), gam = (d && d.gas === 'mono') ? 5 / 3 : 7 / 5;
      var P1 = n * RGAS * T1 / V1, lo = Math.min(V1, V2), hi = Math.max(V1, V2), X = lin(lo, hi, 60);
      return { serie: [{ x: X, y: mappa(X, function (V) { return P1 * Math.pow(V1 / V, gam); }), col: '#ff8a80', larg: 2.4, etich: 'P(V)' }],
        xl: ['V (m³)', 'V (m³)'], yl: ['P (Pa)', 'P (Pa)'], descr: t('Adiabatica P·Vᵞ = cost sul piano P–V.', 'Adiabatic P·Vᵞ = const on the P–V plane.') };
    },
    gasperfetto: function (d) {
      var n = nums(d, ['n'], 1), T = nums(d, ['T'], 300), V = nums(d, ['V'], 0.05);
      var lo = V / 3, hi = V * 3, X = lin(lo, hi, 60), P = n * RGAS * T / V;
      return { serie: [{ x: X, y: mappa(X, function (v) { return n * RGAS * T / v; }), col: '#ffd24a', larg: 2.2, etich: t('isoterma', 'isotherm') }],
        punti: [{ x: V, y: P, col: '#5eead4', r: 5 }], xl: ['V (m³)', 'V (m³)'], yl: ['P (Pa)', 'P (Pa)'],
        descr: t('Stato del gas sul piano P–V, sull’isoterma a T.', 'Gas state on the P–V plane, on the isotherm at T.') };
    },
    carnot: function (d) {
      var T1 = nums(d, ['T1'], 500), T2 = nums(d, ['T2'], 300);
      return { serie: [{ x: [0, 1, 1, 0, 0], y: [T1, T1, T2, T2, T1], col: '#ff8a80', larg: 2.4, etich: t('ciclo', 'cycle') }],
        xl: [t('entropia S (schem.)', 'entropy S (schem.)'), 'S'], yl: ['T (K)', 'T (K)'],
        ymin: Math.min(T2, T1) - (T1 - T2) * 0.2, ymax: T1 + (T1 - T2) * 0.2,
        descr: t('Ciclo di Carnot sul piano T–S (rettangolo).', 'Carnot cycle on the T–S plane (rectangle).') };
    },
    coulomb: function (d) {
      var q1 = Math.abs(nums(d, ['q1'], 1)) * 1e-6, q2 = Math.abs(nums(d, ['q2'], 1)) * 1e-6, r = nums(d, ['r'], 0.2);
      var lo = r / 3, hi = r * 3, X = lin(lo, hi, 60), Fr = KCOU * q1 * q2 / (r * r);
      return { serie: [{ x: X, y: mappa(X, function (x) { return KCOU * q1 * q2 / (x * x); }), col: '#5eead4', larg: 2.4, etich: 'F(r)' }],
        punti: [{ x: r, y: Fr, col: '#ffd24a', r: 5 }], xl: ['r (m)', 'r (m)'], yl: ['F (N)', 'F (N)'],
        descr: t('Forza di Coulomb in funzione della distanza (∝ 1/r²).', 'Coulomb force versus distance (∝ 1/r²).') };
    },
    lorentz: function (d) {
      var q = Math.abs(nums(d, ['q'], 1.6e-19)), m = nums(d, ['m'], 1.67e-27), v = nums(d, ['v'], 1e6), B = nums(d, ['B'], 0.5);
      var R = (q * B) ? m * v / (q * B) : 1, U = lin(0, 2 * Math.PI, 80);
      return { serie: [{ x: mappa(U, function (u) { return R * Math.cos(u); }), y: mappa(U, function (u) { return R * Math.sin(u); }), col: '#7c6fff', larg: 2.2, etich: t('traiettoria', 'path') }],
        xl: ['x (m)', 'x (m)'], yl: ['y (m)', 'y (m)'], descr: t('Traiettoria circolare della carica nel campo magnetico (r = mv/qB).', 'Circular path of the charge in the magnetic field (r = mv/qB).') };
    },
    fotoelettrico: function (d) {
      var W = nums(d, ['W'], 4.3), lam = nums(d, ['lam'], 250);
      var nu0 = W * EV / HPL, nu = CLUCE / (lam * 1e-9), numax = Math.max(nu, nu0) * 1.3;
      var X = lin(nu0, numax, 50);
      return { serie: [{ x: mappa(X, function (f) { return f / 1e14; }), y: mappa(X, function (f) { return (HPL * f - W * EV) / EV; }), col: '#5eead4', larg: 2.4, etich: t('K(ν)', 'K(ν)') }],
        punti: [{ x: nu / 1e14, y: Math.max(0, (HPL * nu - W * EV) / EV), col: '#ffd24a', r: 5 }], linee: [{ y: 0, col: '#51607a' }],
        xl: ['ν (10¹⁴ Hz)', 'ν (10¹⁴ Hz)'], yl: ['K (eV)', 'K (eV)'],
        descr: t('Energia cinetica massima dei fotoelettroni: K = hν − W.', 'Maximum photoelectron kinetic energy: K = hν − W.') };
    },
    decadimento: function (d) {
      var th = nums(d, ['th'], 1), tt = nums(d, ['t'], th), tmax = Math.max(tt, th) * 3;
      var X = lin(0, tmax, 60);
      return { serie: [{ x: X, y: mappa(X, function (x) { return Math.pow(0.5, x / th); }), col: '#ff8a80', larg: 2.4, etich: 'N/N₀' }],
        punti: [{ x: tt, y: Math.pow(0.5, tt / th), col: '#5eead4', r: 5 }], xl: [t('t (stesse unità di t½)', 't (same units as t½)'), 't'], yl: ['N/N₀', 'N/N₀'],
        descr: t('Decadimento radioattivo: frazione rimasta N/N₀ = (½)^(t/t½).', 'Radioactive decay: remaining fraction N/N₀ = (½)^(t/t½).') };
    }
  };
  /* orbita → 3D */
  function curva(tipo, d) {
    if (tipo === 'orbita') { return { d3: 'orbita', M: nums(d, ['M'], 5.972e24), r: nums(d, ['r'], 6.771e6) }; }
    var f = CURVE[tipo]; if (!f) return null;
    try { return f(d || {}); } catch (e) { return null; }
  }
  function haGrafico(tipo) { return tipo === 'orbita' || !!CURVE[tipo]; }

  /* ════════════════════════════════════════════════════════════════════
     4. DISEGNO  (2D con F.grafico; 3D con BSILab3D per l'orbita)
     ════════════════════════════════════════════════════════════════════ */
  function disegna2d(div, opz) {
    div.innerHTML = '';
    var c = F.tela(div, 0.55);
    try { F.grafico(c, opz); } catch (e) { div.innerHTML = '<div class="fsS-nota">⚠ ' + (e && e.message || e) + '</div>'; }
  }
  function disegnaOrbita(div, o) {
    var L3 = g.BSILab3D;
    if (!L3) { div.innerHTML = '<div class="fsS-nota">' + t('grafica 3D non disponibile', '3D graphics unavailable') + '</div>'; return; }
    div.innerHTML = '';
    return L3.caricaThree().then(function () {
      var T = g.THREE, S = new L3.Scena(div, 0.72);
      var Rorb = 3.0, Rc = Math.max(0.5, Rorb * 0.28);
      S.aggiungi(L3.sfera(T, Rc, 0xffc24a, 0, 0, 0, true));          /* corpo centrale */
      /* anello dell'orbita */
      var pts = [], i; for (i = 0; i <= 96; i++) { var u = 2 * Math.PI * i / 96; pts.push(new T.Vector3(Rorb * Math.cos(u), 0, Rorb * Math.sin(u))); }
      S.aggiungi(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x5eead4 })));
      S.aggiungi(L3.sfera(T, 0.18, 0x7c6fff, Rorb, 0, 0, true));      /* satellite */
      S.aggiungi(L3.assi(T, Rorb * 1.3, ['x', '', 'z'], 0.25));
      S.didascalia.textContent = t('orbita circolare', 'circular orbit');
      S.inquadra(10, -0.8, 0.9);
      return S;
    });
  }
  function disegnaGrafico(div, tipo, d) {
    var cu = curva(tipo, d);
    if (!cu) { div.innerHTML = '<div class="fsS-nota">' + t('per questo tipo non disegno un grafico', 'no graph for this type') + '</div>'; return; }
    if (cu.d3 === 'orbita') { disegnaOrbita(div, cu); return; }
    disegna2d(div, cu);
  }

  /* ════════════════════════════════════════════════════════════════════
     5. INTERFACCIA (scheda dentro «Esame di Fisica»)
     ════════════════════════════════════════════════════════════════════ */
  var CSS = '.fsS-wrap{max-width:860px;margin:0 auto}' +
    '.fsS-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    '.fsS-tab{flex:1 1 auto;min-width:84px;padding:9px 8px;border-radius:12px;border:1px solid #2a3a52;background:#0f1d2e;color:#cfe0f2;font:600 .9rem system-ui,sans-serif;cursor:pointer}' +
    '.fsS-tab.on{border-color:#5eead4;background:linear-gradient(135deg,rgba(94,234,212,.2),rgba(124,111,255,.12));color:#fff}' +
    '.fsS-pane{display:none;margin:6px 0}.fsS-pane.on{display:block}' +
    '.fsS-area{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;border-radius:12px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:10px;font:500 .95rem ui-monospace,monospace}' +
    '.fsS-go{margin-top:8px;padding:11px 16px;border:0;border-radius:12px;background:linear-gradient(135deg,#5eead4,#7c6fff);color:#06121f;font:800 1rem system-ui,sans-serif;cursor:pointer}' +
    '.fsS-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.fsS-file{color:#cfe0f2;font:500 .9rem system-ui,sans-serif}' +
    '.fsS-prev{max-width:100%;max-height:230px;border-radius:12px;border:1px solid #2a3a52;margin-top:8px;display:block}' +
    '.fsS-cam{width:100%;max-height:300px;border-radius:12px;background:#000;display:none}' +
    '.fsS-prob{border:1px solid #243a55;border-radius:14px;padding:12px;margin:12px 0;background:#0c1a2b}' +
    '.fsS-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(94,234,212,.22),rgba(124,111,255,.14));color:#dff;font:700 .78rem system-ui,sans-serif;border:1px solid #2f6}' +
    '.fsS-num{font:800 1rem system-ui,sans-serif;color:#9fe7ff;margin-right:8px}' +
    '.fsS-espr{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:8px;font:500 .92rem ui-monospace,monospace;margin:4px 0}' +
    '.fsS-solve{padding:8px 13px;border:0;border-radius:10px;background:#1f6feb;color:#fff;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.fsS-g{padding:8px 13px;border:1px solid #5eead4;border-radius:10px;background:transparent;color:#5eead4;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.fsS-alt{padding:5px 11px;border:1px solid #3a4c68;border-radius:999px;background:#0e1f33;color:#bcd;font:600 .82rem system-ui,sans-serif;cursor:pointer}' +
    '.fsS-alt:hover{border-color:#5eead4;color:#fff}' +
    '.fsS-passo{border-left:3px solid #2f6feb;padding:6px 10px;margin:8px 0;background:#0a1828;border-radius:0 10px 10px 0}' +
    '.fsS-passo b.fsS-pt{display:block;color:#9fe7ff;font-size:.9rem;margin-bottom:3px}' +
    '.fsS-ris{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(94,234,212,.1);color:#eafff8;font-weight:600}' +
    '.fsS-dati{color:#9fb1c6;font:500 .82rem ui-monospace,monospace;margin:6px 0}' +
    '.fsS-nota{color:#9fb1c6;font:500 .86rem system-ui,sans-serif;margin:6px 0}' +
    '.fsS-scroll{overflow-x:auto}';
  function stile() { if (D.getElementById('fsS-css')) return; var s = D.createElement('style'); s.id = 'fsS-css'; s.textContent = CSS; D.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function fmtv(v) { if (typeof v === 'number' && !isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : '—'; if (typeof v !== 'number') return String(v); var a = Math.abs(v); return (a >= 1e-3 && a < 1e6) || v === 0 ? String(+v.toPrecision(5)) : v.toExponential(3); }
  function datiTxt(d) { var ks = Object.keys(d || {}); if (!ks.length) return ''; return ks.map(function (k) { return k + '=' + fmtv(d[k]); }).join('  ·  '); }

  function renderSoluzione(box, sol) {
    var h = '';
    if (sol.risolta || (sol.passi && sol.passi.length)) {
      h += '<div class="fsS-scroll">';
      sol.passi.forEach(function (p) { h += '<div class="fsS-passo"><b class="fsS-pt">' + esc(p.titolo || '') + '</b>' + (p.html || '') + '</div>'; });
      h += '</div>';
      if (sol.risultati && sol.risultati.length) {
        h += '<div class="fsS-ris">' + t('Risultati: ', 'Results: ') +
          sol.risultati.map(function (r) { return esc(r.nome) + ' = ' + fmtv(r.v) + (r.u ? ' ' + esc(r.u) : ''); }).join('  ·  ') + '</div>';
      }
      if (sol.dati && Object.keys(sol.dati).length) {
        var or = sol.origine || {}, letti = {}, supposti = {};
        Object.keys(sol.dati).forEach(function (k) { if (or[k] === 'predefinito') supposti[k] = sol.dati[k]; else if (or[k] !== 'assente') letti[k] = sol.dati[k]; });
        if (Object.keys(letti).length) h += '<div class="fsS-dati">' + t('Dati letti: ', 'Read data: ') + esc(datiTxt(letti)) + '</div>';
        if (Object.keys(supposti).length) h += '<div class="fsS-nota" style="color:#ff8a80">⚠ ' + t('Valori NON trovati nella traccia, messi d’ufficio: ', 'Values NOT found in the trace, filled in by default: ') + esc(datiTxt(supposti)) + t('. I risultati che ne dipendono non sono quelli del tuo problema: aggiungi il dato al testo e premi «Risolvi».', '. Results that depend on them are not those of your problem: add the datum to the text and press “Solve”.') + '</div>';
      }
    } else {
      h += '<div class="fsS-nota">' + t('Il motore esatto non ha riconosciuto questa traccia: aprine il testo nel «Risolutore dei problemi» scegliendo il tipo, oppure chiedi a Spectra dalla chat. La categoria qui sopra resta indicativa.',
        'The exact engine did not recognise this trace: open its text in the “Problem solver” choosing the type, or ask Spectra in the chat. The category above is indicative.') + '</div>';
    }
    box.innerHTML = h;
  }

  function cartaProblema(cont, prob) {
    var sol = risolviProblema(prob.testo);
    var carta = F.el('div', { 'class': 'fsS-prob' });
    var etich = sol.risolta ? sol.titolo : (F.tt ? F.tt(sol.categoria.et) : sol.categoria.et[0]);
    carta.appendChild(F.el('div', {}, [
      F.el('span', { 'class': 'fsS-num', testo: '#' + prob.num }),
      F.el('span', { 'class': 'fsS-badge', testo: etich })
    ]));
    /* testo del problema, modificabile */
    carta.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Traccia (rivedi e correggi prima di risolvere):', 'Trace (review and fix before solving):') }));
    var espr = F.el('textarea', { 'class': 'fsS-espr', rows: 2 });
    espr.value = normalizza(prob.testo);
    carta.appendChild(espr);

    var riga = F.el('div', { 'class': 'fsS-row' });
    var out = F.el('div', { style: 'width:100%;margin-top:6px' });
    var gdiv = F.el('div', { style: 'width:100%;margin-top:8px' });

    function mostraSol(s) {
      renderSoluzione(out, s);
      /* alternative */
      if (s.alternative && s.alternative.length) {
        var ar = F.el('div', { 'class': 'fsS-row', style: 'margin-top:8px' });
        ar.appendChild(F.el('span', { 'class': 'fsS-nota', style: 'margin:0', testo: t('Non è questo? Prova: ', 'Not this one? Try: ') }));
        s.alternative.forEach(function (a) {
          ar.appendChild(F.el('button', { 'class': 'fsS-alt', type: 'button', testo: a.nome, onclick: function () {
            /* i dati si rileggono dal testo per il NUOVO modello: le stesse sigle (T, m, V…) altrove vogliono dire altro */
            var A = g.BSIAssistente, ef = EF(), md = ((ef && ef.MODELLI) || []).filter(function (m) { return m.id === a.id; })[0], est = md && A && A.estraiDati ? A.estraiDati(espr.value, md) : null;
            var alt = risolviId(a.id, est ? est.dati : s.dati) || risolviProblema(espr.value);
            if (est) alt.origine = est.origine;
            alt.alternative = s.alternative; alt.risolta = true; mostraSol(alt);
          } }));
        });
        out.appendChild(ar);
      }
    }

    var bSolve = F.el('button', { 'class': 'fsS-solve', type: 'button', testo: '▶ ' + t('Risolvi', 'Solve'), onclick: function () { mostraSol(risolviProblema(espr.value)); } });
    riga.appendChild(bSolve);
    if (sol.risolta && haGrafico(sol.tipo)) {
      var bG = F.el('button', { 'class': 'fsS-g', type: 'button', testo: '📊 ' + t('Grafico', 'Graph') });
      bG.addEventListener('click', function () {
        gdiv.innerHTML = '<div class="fsS-nota">' + t('disegno…', 'drawing…') + '</div>';
        var s2 = risolviProblema(espr.value);
        disegnaGrafico(gdiv, s2.tipo || sol.tipo, (s2.dati && Object.keys(s2.dati).length) ? s2.dati : sol.dati);
      });
      riga.appendChild(bG);
    }
    carta.appendChild(riga); carta.appendChild(out); carta.appendChild(gdiv);
    mostraSol(sol);
    cont.appendChild(carta);
  }

  var camStream = null, camVideo = null;
  function fermaCamera() { if (camStream) { try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) { } camStream = null; } if (camVideo) camVideo.style.display = 'none'; }

  function costruisci(div) {
    stile();
    div.innerHTML = '';
    var wrap = F.el('div', { 'class': 'fsS-wrap' });
    wrap.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Porta la traccia d’esame: la divido nei problemi, riconosco il tipo e lo risolvo passo per passo (riuso i modelli di «Esame di Fisica»), con il grafico dove ha senso. Rivedi sempre il testo e i dati letti.',
      'Bring the exam trace: I split it into problems, recognise the type and solve it step by step (reusing the “Physics exam” models), with a graph where it makes sense. Always review the text and the read data.') }));

    var area = F.el('textarea', { 'class': 'fsS-area', id: 'fisScanIn', placeholder: t('Scrivi o incolla qui la traccia dell’appello (anche più problemi).', 'Type or paste the exam trace here (even several problems).') });
    var tabs = F.el('div', { 'class': 'fsS-tabs' });
    var panes = {};
    var METODI = [['scrivi', '✍️ ' + t('Scrittura', 'Typing')], ['pdf', '📄 PDF'], ['img', '🖼️ ' + t('Immagine', 'Image')], ['cam', '📷 ' + t('Fotocamera', 'Camera')]];
    function mostra(id) { Object.keys(panes).forEach(function (k) { panes[k].pane.classList.toggle('on', k === id); panes[k].tab.classList.toggle('on', k === id); }); if (id !== 'cam') fermaCamera(); }
    METODI.forEach(function (m) {
      var tab = F.el('button', { 'class': 'fsS-tab', type: 'button', testo: m[1], onclick: function () { mostra(m[0]); } });
      var pane = F.el('div', { 'class': 'fsS-pane' });
      tabs.appendChild(tab); panes[m[0]] = { tab: tab, pane: pane };
    });
    panes.scrivi.pane.appendChild(area);

    /* PDF */
    (function () {
      var p = panes.pdf.pane;
      p.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Carica il PDF dell’appello: ne estraggo il testo (serve lo strato di testo; una scansione senza testo va fotografata).', 'Upload the exam PDF: I extract its text (a text layer is needed; a text-less scan should be photographed).') }));
      var inp = F.el('input', { type: 'file', accept: 'application/pdf,.pdf', 'class': 'fsS-file' });
      var stato = F.el('div', { 'class': 'fsS-nota' });
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        if (!g.BSIDocumento) { stato.textContent = t('lettore PDF non disponibile', 'PDF reader unavailable'); return; }
        stato.textContent = t('leggo il PDF…', 'reading the PDF…');
        g.BSIDocumento.leggi(f).then(function (dd) {
          if (dd.errore) { stato.textContent = '⚠ ' + dd.errore; return; }
          area.value = normalizza(dd.testo || ''); mostra('scrivi');
          stato.textContent = t('testo estratto: rivedilo nella scheda Scrittura, poi «Analizza».', 'text extracted: review it in the Typing tab, then “Analyse”.');
        }).catch(function (e) { stato.textContent = '⚠ ' + e.message; });
      });
      p.appendChild(inp); p.appendChild(stato);
    })();

    /* Immagine */
    (function () {
      var p = panes.img.pane;
      p.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Carica una foto della traccia. L’app mostra l’immagine: ricopia la traccia nella scheda Scrittura oppure, se sei online, mandala a Spectra dalla chat per la trascrizione. L’OCR matematico affidabile richiede Spectra.', 'Upload a photo of the trace. The app shows the image: copy the trace in the Typing tab or, if online, send it to Spectra in the chat for transcription. Reliable math OCR needs Spectra.') }));
      var inp = F.el('input', { type: 'file', accept: 'image/*', 'class': 'fsS-file' });
      var prev = F.el('img', { 'class': 'fsS-prev', alt: t('anteprima della traccia', 'trace preview'), style: 'display:none' });
      inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { prev.src = rd.result; prev.style.display = 'block'; }; rd.readAsDataURL(f); });
      p.appendChild(inp); p.appendChild(prev);
    })();

    /* Fotocamera */
    (function () {
      var p = panes.cam.pane;
      p.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Inquadra la traccia e scatta: l’app cattura un fotogramma. Poi ricopia la traccia nella scheda Scrittura (o mandala a Spectra online).', 'Point the camera at the trace and capture a frame. Then copy the trace into the Typing tab (or send it to Spectra online).') }));
      var riga = F.el('div', { 'class': 'fsS-row' });
      var video = F.el('video', { 'class': 'fsS-cam', autoplay: '', playsinline: '', muted: '' }); camVideo = video;
      var prev = F.el('img', { 'class': 'fsS-prev', alt: t('fotogramma catturato', 'captured frame'), style: 'display:none' });
      var bAvvia = F.el('button', { 'class': 'fsS-solve', type: 'button', testo: '📷 ' + t('Attiva fotocamera', 'Start camera') });
      var bScatta = F.el('button', { 'class': 'fsS-g', type: 'button', testo: '◉ ' + t('Scatta', 'Capture'), style: 'display:none' });
      var stato = F.el('div', { 'class': 'fsS-nota' });
      bAvvia.addEventListener('click', function () {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { stato.textContent = t('Questo dispositivo/browser non dà la fotocamera dal vivo: usa «Immagine».', 'This device/browser has no live camera: use “Image”.'); return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) { camStream = st; video.srcObject = st; video.style.display = 'block'; bScatta.style.display = ''; stato.textContent = ''; })
          .catch(function () { stato.textContent = t('Fotocamera non autorizzata o assente: usa «Immagine».', 'Camera not allowed or absent: use “Image”.'); });
      });
      bScatta.addEventListener('click', function () {
        if (!camStream) return;
        var c = D.createElement('canvas'), w = video.videoWidth || 640, h = video.videoHeight || 480; c.width = w; c.height = h;
        try { c.getContext('2d').drawImage(video, 0, 0, w, h); prev.src = c.toDataURL('image/jpeg', 0.9); prev.style.display = 'block'; } catch (e) { }
        fermaCamera(); bScatta.style.display = 'none';
      });
      riga.appendChild(bAvvia); riga.appendChild(bScatta);
      p.appendChild(riga); p.appendChild(video); p.appendChild(prev); p.appendChild(stato);
    })();

    wrap.appendChild(tabs);
    Object.keys(panes).forEach(function (k) { wrap.appendChild(panes[k].pane); });
    mostra('scrivi');

    var risultati = F.el('div', { id: 'fisScanOut', style: 'margin-top:10px' });
    var bAnalizza = F.el('button', { 'class': 'fsS-go', id: 'fisScanGo', type: 'button', testo: '🔎 ' + t('Analizza la traccia', 'Analyse the trace') });
    bAnalizza.addEventListener('click', function () {
      risultati.innerHTML = '';
      var probs = segmenta(area.value);
      if (!probs.length) { risultati.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Scrivi o carica una traccia, poi premi «Analizza».', 'Type or load a trace, then press “Analyse”.') })); return; }
      risultati.appendChild(F.el('div', { 'class': 'fsS-nota', testo: t('Trovati ', 'Found ') + probs.length + t(' problemi. Per ciascuno: tipo, svolgimento passo per passo e grafico dove ha senso.', ' problems. For each: type, step-by-step solution and graph where it makes sense.') }));
      probs.forEach(function (pr) { cartaProblema(risultati, pr); });
    });
    wrap.appendChild(bAnalizza); wrap.appendChild(risultati);

    area.value = 'Un\'auto viaggia a 20 m/s e frena con decelerazione costante di 5 m/s^2. Calcolare lo spazio di arresto.\nUn proiettile è lanciato con velocità 30 m/s a 40° rispetto all\'orizzontale. Determinare la gittata.\nUna macchina di Carnot lavora tra 600 K e 300 K. Calcolare il rendimento massimo.';

    div.appendChild(wrap);
  }

  /* ════════════════════════════════════════════════════════════════════
     6. HOOK NELLA SEZIONE + STRUMENTO IA
     ════════════════════════════════════════════════════════════════════ */
  g.BSIFisEsameScan = {
    costruisci: costruisci,
    segmenta: segmenta, normalizza: normalizza, categoriaFis: categoriaFis, CATEGORIE: CATEGORIE,
    risolviProblema: risolviProblema, risolviId: risolviId, curva: curva, haGrafico: haGrafico, CURVE: CURVE
  };

  var STRUMENTO = {
    name: 'esame_fisica_scan',
    description: 'Apre «Esame di Fisica» sulla scheda «Scansiona la traccia» e analizza una traccia d\'esame di Fisica Generale: la divide nei singoli problemi, ne riconosce il tipo (cinematica, dinamica, energia, urti, oscillazioni, gravitazione, fluidi, termodinamica, elettrostatica, circuiti, magnetismo, induzione, onde/ottica, fisica moderna, nucleare, astrofisica) e li risolve passo per passo riusando il motore dell\'app, con il grafico giusto (velocità-tempo, traiettoria, P–V, onda, decadimento, orbita 3D). Usalo quando l\'utente porta una traccia d\'esame di Fisica da svolgere o da capire.',
    parameters: { type: 'object', properties: { traccia: { type: 'string', description: 'Il testo della traccia, anche con più problemi. Opzionale: se assente apre solo la scheda.' } }, required: [] },
    execute: function (a) {
      a = a || {};
      if (typeof g.goSection === 'function') g.goSection('sfisesame'); else if (F && F.apri) F.apri('sfisesame');
      function attiva() {
        try {
          var sec = D.getElementById('sfisesame'); if (!sec) return false;
          var barra = sec.querySelector('.bsiFX-schede'); if (!barra) return false;
          var bottoni = barra.querySelectorAll('button'), fatto = false;
          [].forEach.call(bottoni, function (b) { if (/scansiona|scan/i.test(b.textContent || '')) { b.click(); fatto = true; } });
          return fatto;
        } catch (e) { return false; }
      }
      var out = { ok: true, aperto: 'sfisesame' };
      if (a.traccia) {
        var probs = segmenta(a.traccia);
        out.problemi = probs.map(function (pr) {
          var s = risolviProblema(pr.testo), cat = s.categoria;
          var o = { numero: pr.num, categoria: cat.id, tipo: s.tipo, titolo: s.titolo || cat.et[0], risolto: s.risolta };
          if (s.risolta) {
            o.risultati = (s.risultati || []).map(function (r) { return { nome: r.nome, v: r.v, u: r.u }; });
            o.passi = (s.passi || []).slice(0, 12).map(function (p) { return { titolo: p.titolo, html: (p.html || '').replace(/<[^>]+>/g, '').slice(0, 600) }; });
          }
          return o;
        });
      }
      /* attiva la scheda scanner e riempi la pagina */
      setTimeout(function () {
        var n = 0, ti = setInterval(function () { if (attiva() || ++n > 20) { clearInterval(ti); try { if (a.traccia) { var inp = D.getElementById('fisScanIn'); if (inp) { inp.value = a.traccia; var go = D.getElementById('fisScanGo'); if (go) go.click(); } } } catch (e) { } } }, 150);
      }, 300);
      return Promise.resolve(out);
    }
  };
  function registra() { var Ts = g.BSI_AI_TOOLS; if (!Ts || !Ts.push) return false; if (!Ts.some(function (x) { return x.name === STRUMENTO.name; })) Ts.push(STRUMENTO); return true; }
  if (!registra()) { var kk = 0, ti = setInterval(function () { if (registra() || ++kk > 40) clearInterval(ti); }, 500); }
})(typeof window !== 'undefined' ? window : globalThis);
