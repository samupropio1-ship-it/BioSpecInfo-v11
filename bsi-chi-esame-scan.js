/* ─────────────────────────────────────────────────────────────────────
   bsi-chi-esame-scan.js — 🧪 Esame di Chimica · scanner della traccia
   ─────────────────────────────────────────────────────────────────────
   Aggiunge alla sezione «Esame di Chimica» (schiesame) una scheda che porta
   la traccia di un appello di Chimica Generale, Analitica, Fisica, Organica,
   Spettroscopia o Biochimica — scrivendola, caricandone il PDF, una foto o
   scattandola dal vivo — la SEGMENTA nei singoli problemi, li CLASSIFICA e li
   RISOLVE passo per passo riusando il motore dell'app (BSIAssistente.rispondi
   (...,'chimica') → i ~50 modelli di esameChimica, con reazioni bilanciate da
   sole e masse molari IUPAC), e ne disegna il GRAFICO giusto (curva di
   titolazione, cinetica [A](t), Arrhenius, van 't Hoff, Clausius-Clapeyron,
   retta di Lambert-Beer, iperbole di Michaelis-Menten, distribuzione delle
   specie col pH, Nernst, livelli di Bohr) con i valori davvero estratti.

   Motore IBRIDO: il tipo lo riconosce e lo risolve il motore esatto; mostra le
   ALTERNATIVE (per cambiare modello con un clic quando la scelta è incerta) e
   i DATI estratti; le tracce illeggibili le affida a Spectra.

   Il nucleo (segmentatore, pre-classificatore a parole chiave, generatori di
   curve) è puro — niente DOM — ed è validato a parte: il motore su tracce
   d'esame reali, i generatori di curve contro la chimica da manuale.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  if (!F) return;
  var t = (F && F.t) ? F.t : function (it, en) { return it; };

  /* costanti */
  var RGAS = 8.314462618, FAR = 96485.33212, RY = 13.605693;

  /* ════════════════════════════════════════════════════════════════════
     1. SEGMENTATORE + PRE-CLASSIFICATORE A PAROLE CHIAVE   (puro)
     ════════════════════════════════════════════════════════════════════
     La classificazione fine la fa il motore (rispondi); questo pre-classifi-
     catore dà l'area per l'etichetta e un ripiego quando il motore non
     riconosce la traccia. L'ordine conta: dal più specifico al più generico,
     perché la prima regex che calza vince. Le parole generiche (pH, moli,
     massa molare) stanno nelle aree finali, così non rubano i problemi più
     specifici. */
  var CATEGORIE = [
    { id: 'dott', et: ['Avanzatissimo: trasferimento di carica', 'Expert: charge transfer'],
      re: /marcus|regione\s+invertita|effetto\s+isotopico\s+cinetico|\bkie\b|tunnelling|wigner/i },
    { id: 'stat', et: ['Termodinamica statistica', 'Statistical thermodynamics'],
      re: /sackur|tetrode|debye.?h[üu]ckel|forza\s+ionica|coefficiente\s+di\s+attivit|pourbaix|diagramma\s+e.?pH/i },
    { id: 'quant', et: ['Quantistica e spettroscopia', 'Quantum and spectroscopy'],
      re: /particella\s+nella\s+scatola|polien|nella\s+scatola|rotore\s+rigido|oscillatore\s+armonico|rotovibraz/i },
    { id: 'spet', et: ['Spettroscopia: calcoli', 'Spectroscopy: calculations'],
      re: /\bnmr\b|accoppiament|molteplicit|costante\s+di\s+accoppiament|pattern\s+isotop|spettrometria\s+di\s+massa|\bm\/z\b|segnale\s+a\s+\d/i },
    { id: 'bio', et: ['Biochimica: calcoli', 'Biochemistry: calculations'],
      re: /amminoacid|aminoacid|punto\s+isoelettric|isoelettric|\batp\b|michaelis|menten|lineweaver|\bk_?m\b|v_?max|enzim|inibitor/i },
    { id: 'cf', et: ['Chimica fisica: termodinamica', 'Physical chemistry: thermodynamics'],
      re: /van.?t\s*hoff|vanthoff|clausius|clapeyron|tensione\s+di\s+vapore|entalpia\s+di\s+vaporizz|ln\s*k\s+contro/i },
    { id: 'elettro', et: ['Elettrochimica', 'Electrochemistry'],
      re: /\bpila\b|cella\s+galvan|\bnernst\b|elettrod|elettrolis|faraday|potenziale\s+standard|semicella|forza\s+elettromotrice|\bf\.?e\.?m\.?\b/i },
    { id: 'atomo', et: ['Struttura atomica', 'Atomic structure'],
      re: /\bbohr\b|righe\s+spettral|serie\s+di\s+(?:balmer|lyman|paschen)|de\s+broglie|numeri\s+quantici|configurazione\s+elettronic|transizione\s+dell|livello\s+energetic/i },
    { id: 'anal', et: ['Chimica analitica', 'Analytical chemistry'],
      re: /titolazion|titrant|\bedta\b|durezza\s+dell|permanganat|gravimetr|lambert.?beer|beer.?lambert|assorbanz|spettrofotom|coefficiente\s+di\s+estinzion|molar\s+assorb|\bppm\b|\bppb\b|frazioni\s+di\s+distribuzion|curva\s+di\s+titolaz/i },
    { id: 'cin', et: ['Cinetica', 'Kinetics'],
      re: /cinetic|ordine\s+(?:di\s+reazione|zero|uno|due|\d)|legge\s+(?:cinetic|integrat)|arrhenius|energia\s+di\s+attivaz|costante\s+di\s+velocit|tempo\s+di\s+dimezzament|emivita|velocit[àa]\s+di\s+reazion/i },
    { id: 'eq', et: ['Equilibrio chimico', 'Chemical equilibrium'],
      re: /equilibri|tabella\s+ice|\bice\b|quoziente\s+di\s+reazion|\bk_?c\b|\bk_?p\b|le\s+chatelier|azione\s+di\s+massa|si\s+sposta/i },
    { id: 'ab', et: ['Acidi e basi', 'Acids and bases'],
      re: /\bph\b|\bpoh\b|\bacido\b|\bbase\b|acid[ao]\s+(?:debol|fort)|tampone|buffer|henderson|hasselbalch|idrolisi|\bk_?a\b|\bk_?b\b|poliprotic|dissociazion|grado\s+di\s+dissociaz/i },
    { id: 'termo', et: ['Termochimica e termodinamica', 'Thermochemistry and thermodynamics'],
      re: /entalpia|\bhess\b|gibbs|[Δ∆]\s*h[°\b]|[Δ∆]\s*g[°\b]|[Δ∆]\s*s[°\b]|entropia|calorimetr|termochim|energia\s+di\s+formazion|spontane/i },
    { id: 'gas', et: ['Gas', 'Gases'],
      re: /gas\s+perfett|gas\s+ideal|\bpv\s*=\s*nrt\b|legge\s+di\s+dalton|pressione\s+parzial|densit[àa]\s+(?:del\s+)?gas|volume\s+molare|occupano\s+\d/i },
    { id: 'sol', et: ['Soluzioni e solubilità', 'Solutions and solubility'],
      re: /molarit|molalit|frazione\s+molare|diluizion|\bc[₁1]v[₁1]\b|colligativ|solubilit|\bk_?sp\b|prodotto\s+di\s+solubilit|precipita|ione\s+comune|ebullioscop|crioscop|osmotic|sciolt/i },
    { id: 'org', et: ['Chimica organica: calcoli', 'Organic chemistry: calculations'],
      re: /insaturazion|gradi\s+di\s+insaturaz|resa\s+(?:di\s+una\s+)?sintesi|in\s+pi[ùu]\s+stadi|estrazione\s+liquido|cromatograf|piatti\s+teoric|polarimetr|eccesso\s+enantiomeric|potere\s+rotator/i },
    { id: 'stech', et: ['Stechiometria', 'Stoichiometry'],
      re: /reagente\s+limitant|resa\s+(?:teoric|percentual)|bilancia|stechiometr|coefficient\s+stechiometr|rapporto\s+molar|reagiscono|fanno\s+reagire/i },
    { id: 'moli', et: ['La mole e la formula', 'The mole and the formula'],
      re: /massa\s+molare|peso\s+molecolar|\bmoli\b|numero\s+di\s+avogadro|unit[àa]\s+formula|composizione\s+(?:percentual|in\s+massa)|formula\s+(?:minima|molecolare|empiric)/i }
  ];
  var ALTRA = { id: 'altro', et: ['Da svolgere con Spectra', 'To solve with Spectra'] };

  function categoriaChi(testo) {
    var s = String(testo || '');
    for (var i = 0; i < CATEGORIE.length; i++) if (CATEGORIE[i].re.test(s)) return CATEGORIE[i];
    return ALTRA;
  }

  /* un problema di chimica può aprirsi con un numero, con un verbo/soggetto
     tipico («Una soluzione…», «Calcolare…», «Per la reazione…»), oppure con
     una reazione scritta (con la freccia e i reagenti sommati). */
  var APRE = /^\s*(?:(\d+)[.)]\s+)?((?:Un|Uno|Una|Due|Tre|Quattro|Il|Lo|La|I|Gli|Le)\b.*?(?:\?|\.)|(?:Calcolare|Calcola|Determinare|Determina|Trovare|Trova|Risolvere|Stabilire|Dire|Discutere|Verificare|Scrivere|Scrivi|Bilanciare|Bilancia|Sapendo|Data|Dato|Quanti|Quante|Quanto|Quale|Con\s+quale|Dopo\s+quanto|Si\s+calcoli|Si\s+determini|Si\s+trovi|Si\s+consideri|Per\s+(?:la\s+reazione|l.?equilibrio|il\s+composto)|In\s+un\s+calorimetr)\b)/;
  var RX = /(?:->|→|⇌|⟶|=>)/;
  var SOMMA = /[A-Z][a-z]?\d*(?:\([^)]*\)\d*)?\s*\+/;

  function segmenta(testo) {
    var righe = String(testo || '').split(/\r?\n/), problemi = [], cur = null, num = 0;
    for (var k = 0; k < righe.length; k++) {
      var r = righe[k];
      if (/Prova\s+scritta|Corso\s+di\s+Laurea|Esonero|A\.A\.|Appello|Facolt|Dipartimento|^\s*$/i.test(r)) {
        if (/^\s*$/.test(r)) { if (cur) { problemi.push(cur); cur = null; } }
        continue;
      }
      var m = r.match(APRE), reaz = RX.test(r) && SOMMA.test(r);
      if (m || reaz) {
        if (cur) problemi.push(cur);
        num++;
        cur = { num: (m && m[1]) ? +m[1] : num, testo: r.trim() };
      } else if (cur && r.trim()) {
        cur.testo += ' ' + r.trim();
      } else if (!cur && r.trim()) {
        num++; cur = { num: num, testo: r.trim() };
      }
    }
    if (cur) problemi.push(cur);
    if (!problemi.length && String(testo || '').trim()) problemi.push({ num: 1, testo: String(testo).trim() });
    problemi.forEach(function (p, i) { p.num = i + 1; });
    return problemi;
  }

  /* pulizia prudente del testo estratto (OCR/PDF): solo glifi sicuri */
  function normalizza(testo) {
    return String(testo || '')
      .replace(/ /g, ' ')
      .replace(/[−]/g, '-')
      .replace(/[·⋅]/g, '*')
      .replace(/º/g, '°')
      .replace(/⟶|⟹|=>/g, '->')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+$/gm, '')
      .trim();
  }

  function pulisciQuery(s) {
    s = String(s || '').replace(/^\s*\d+[.)]\s*/, '');
    /* gli esponenti delle unità («s^-1») e gli ordinali verrebbero letti come numeri liberi: s^-1 dava t = −1, ordine = −1 */
    s = s.replace(/(^|[^A-Za-z])(s|M|min|h|K|mol|L|cm|m)\s*\^\s*\(?\s*[-−]\s*([123])\)?/g, function (m, p, u, e) { return p + u + '⁻' + { 1: '¹', 2: '²', 3: '³' }[e]; });
    s = s.replace(/\b(primo|secondo|zero|zeresimo|first|second)[-\s]+(ordine|order)\b/gi, function (m, o, w) { return w + ' ' + (/^[pf]/i.test(o) ? 1 : /^s/i.test(o) ? 2 : 0); });
    s = s.replace(/\b(ordine|order)\s+zero\b/gi, '$1 0').replace(/\b(ordine|order)\s+(?:uno|one)\b/gi, '$1 1').replace(/\b(ordine|order)\s+(?:due|two)\b/gi, '$1 2');
    /* k in min⁻¹ o h⁻¹: i tempi vengono convertiti in secondi, la costante no */
    s = s.replace(/(\bk[₁₂12]?\s*=\s*)(\d+(?:[.,]\d+)?(?:e[-+]?\d+)?)\s*(min|h)⁻¹/g, function (m, a, n, u) { return a + String(+(parseFloat(n.replace(',', '.')) / (u === 'h' ? 3600 : 60)).toPrecision(8)) + ' s⁻¹'; });
    /* due volte «k = »: sono k₁ e k₂ */
    if ((s.match(/\bk\s*=/g) || []).length === 2) { var nk = 0; s = s.replace(/\bk(\s*=)/g, function (m, a) { return 'k' + (++nk) + a; }); }
    return s.trim();
  }

  /* ════════════════════════════════════════════════════════════════════
     2. RISOLUZIONE  (motore ibrido: riusa BSIAssistente + esameChimica)
     ════════════════════════════════════════════════════════════════════ */
  function EC() { return (F.calcolo && F.calcolo.esameChimica) || null; }

  function risolviProblema(testo) {
    var A = g.BSIAssistente, cat = categoriaChi(testo);
    var r = null;
    if (A && A.rispondi) { try { r = A.rispondi(pulisciQuery(testo), 'chimica'); } catch (e) { r = null; } }
    if (!r || r.errore || !(r.passi && r.passi.length)) {
      return { categoria: cat, risolta: false, tipo: null, titolo: null, passi: [], risultati: [], dati: {}, alternative: [], errore: r && r.errore };
    }
    return {
      categoria: cat, risolta: true,
      tipo: r.tipo, titolo: r.titolo || (F.tt ? F.tt(cat.et) : cat.et[0]),
      passi: r.passi || [], risultati: r.risultati || [],
      dati: (r.dati && r.dati.dati) ? r.dati.dati : {},
      origine: (r.dati && r.dati.origine) || {},
      alternative: (r.alternative || []).filter(function (a) { return a && a.materia === 'chimica' && a.id !== r.tipo; }).slice(0, 4)
    };
  }

  /* risoluzione per modello scelto (quando l'utente clicca un'alternativa) */
  function risolviId(id, dati, testo) {
    var ec = EC(); if (!ec || !ec.risolvi) return null;
    try {
      var mod = (ec.MODELLI || []).filter(function (m) { return m.id === id; })[0], A = g.BSIAssistente, est = null;
      if (testo && mod && A && A.estraiDati) { try { est = A.estraiDati(pulisciQuery(testo), mod); } catch (e) { est = null; } }
      var o = ec.risolvi(id, (est && est.dati) || dati || {});
      return { tipo: id, titolo: mod ? (F.tt ? F.tt(mod.nome) : mod.nome[0]) : id, passi: o.passi || [], risultati: o.risultati || [], dati: o.dati || {}, origine: (est && est.origine) || {} };
    } catch (e) { return null; }
  }

  /* ════════════════════════════════════════════════════════════════════
     3. GENERATORI DI CURVE  (puro: tipo + dati → dati del grafico)
     ════════════════════════════════════════════════════════════════════
     Leggono i dati normalizzati del modello (chiavi come da esameChimica) e
     costruiscono le serie. Ritornano l'oggetto-opzioni per F.grafico, oppure
     null se non c'è grafico. */
  function nums(d, chiavi, def) { for (var i = 0; i < chiavi.length; i++) if (d && isFinite(+d[chiavi[i]])) return +d[chiavi[i]]; return def; }
  function lin(x0, x1, N) { var a = [], i; for (i = 0; i <= N; i++) a.push(x0 + (x1 - x0) * i / N); return a; }
  function mappa(xs, f) { return xs.map(f); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  var CURVE = {
    cinetica: function (d) {
      var o = Math.round(nums(d, ['ord'], 1)), k = nums(d, ['k'], 0.0231), A0 = nums(d, ['A0'], 0.5), tt = nums(d, ['t'], 60);
      var tmax = Math.max(tt, 1) * 1.6, X = lin(0, tmax, 60);
      var f = o === 0 ? function (x) { return Math.max(0, A0 - k * x); } : o === 1 ? function (x) { return A0 * Math.exp(-k * x); } : function (x) { return 1 / (1 / A0 + k * x); };
      return { serie: [{ x: X, y: mappa(X, f), col: '#5eead4', larg: 2.4, etich: '[A](t)' }],
        punti: [{ x: tt, y: f(tt), col: '#ffd24a', r: 5 }], linee: [{ y: 0, col: '#51607a' }],
        xl: ['t (s)', 't (s)'], yl: ['[A] (M)', '[A] (M)'],
        descr: t('Concentrazione nel tempo per la cinetica di ordine ' + o + '.', 'Concentration over time for order-' + o + ' kinetics.') };
    },
    arrhenius: function (d) {
      var k1 = nums(d, ['k1'], 2.5e-3), T1 = nums(d, ['T1'], 298), k2 = nums(d, ['k2'], 1.8e-2), T2 = nums(d, ['T2'], 323);
      var x1 = 1 / T1, x2 = 1 / T2, y1 = Math.log(k1), y2 = Math.log(k2);
      var xa = Math.min(x1, x2), xb = Math.max(x1, x2), pad = (xb - xa) * 0.3 || 1e-4, X = lin(xa - pad, xb + pad, 2), sl = (y2 - y1) / (x2 - x1);
      return { serie: [{ x: X, y: mappa(X, function (x) { return y1 + sl * (x - x1); }), col: '#7c6fff', larg: 2.4, etich: 'ln k' }],
        punti: [{ x: x1, y: y1, col: '#5eead4', r: 5 }, { x: x2, y: y2, col: '#ffd24a', r: 5 }],
        xl: ['1/T (1/K)', '1/T (1/K)'], yl: ['ln k', 'ln k'],
        descr: t('Diagramma di Arrhenius: la pendenza è −Eₐ/R.', 'Arrhenius plot: the slope is −Eₐ/R.') };
    },
    titolazione: function (d) {
      var Ca = nums(d, ['Ca'], 0.1), Va = nums(d, ['Va'], 25), Ka = nums(d, ['Ka'], 1.8e-5), Cb = nums(d, ['Cb'], 0.1), Kw = 1e-14;
      var na0 = Ca * Va / 1000, Veq = Cb > 0 ? na0 / Cb * 1000 : 25, Vmax = Math.max(Veq * 2, 1);
      /* pH esatto dal bilancio di carica: [Na⁺] + [H⁺] = [A⁻] + [OH⁻], risolto in [H⁺]
         per bisezione in log — liscio su tutta la curva (acido debole, tampone, equivalenza, eccesso). */
      function pH(vb) {
        var V = (Va + vb) / 1000, Ct = na0 / V, Na = Cb * vb / 1000 / V, lo = -14, hi = 0;
        function f(lh) { var H = Math.pow(10, lh); return Na + H - Ct * Ka / (Ka + H) - Kw / H; }
        for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
        return clamp(-((lo + hi) / 2), 0, 14);
      }
      var X = lin(0.001, Vmax, 120);
      return { serie: [{ x: X, y: mappa(X, pH), col: '#5eead4', larg: 2.4, etich: 'pH' }],
        punti: [{ x: Veq, y: pH(Veq), col: '#ffd24a', r: 5 }], linee: [{ y: 7, col: '#51607a', etich: t('neutro', 'neutral') }],
        xmin: 0, xmax: Vmax, ymin: 0, ymax: 14, xl: ['V base (mL)', 'base V (mL)'], yl: ['pH', 'pH'],
        descr: t('Curva di titolazione di un acido debole con base forte; il punto segna l’equivalenza.', 'Titration curve of a weak acid with a strong base; the dot marks equivalence.') };
    },
    beer: function (d) {
      var A = nums(d, ['A'], 0.45), eps = nums(d, ['eps'], 15400), l = nums(d, ['l'], 1);
      var c = (eps * l) > 0 ? A / (eps * l) : 0, cmax = Math.max(c * 1.6, 1e-9), X = lin(0, cmax, 2);
      return { serie: [{ x: X, y: mappa(X, function (x) { return eps * l * x; }), col: '#ffd24a', larg: 2.4, etich: 'A = εlc' }],
        punti: [{ x: c, y: A, col: '#5eead4', r: 5 }], linee: [{ y: A, col: '#51607a' }],
        xl: ['c (mol/L)', 'c (mol/L)'], yl: [t('assorbanza A', 'absorbance A'), 'A'],
        descr: t('Retta di Lambert-Beer: l’assorbanza è proporzionale alla concentrazione.', 'Beer-Lambert line: absorbance is proportional to concentration.') };
    },
    michaelis: function (d) {
      var Vmax = nums(d, ['Vmax'], 50), Km = nums(d, ['Km'], 20), S = nums(d, ['S'], 10);
      var I = nums(d, ['I'], 0), Ki = nums(d, ['Ki'], 1), tp = String((d && d.tipo) || 'competitiva'), al = Ki > 0 ? 1 + I / Ki : 1;
      var Va = tp === 'competitiva' ? Vmax : Vmax / al, Kap = tp === 'competitiva' ? Km * al : tp === 'noncompetitiva' ? Km : Km / al;
      var smax = Math.max(S, Km, I > 0 ? Kap : 0) * 5, X = lin(0, smax, 80), f = function (s) { return Vmax * s / (Km + s); }, fI = function (s) { return Va * s / (Kap + s); };
      return { serie: [{ x: X, y: mappa(X, f), col: '#5eead4', larg: 2.4, etich: 'v([S])' }].concat(I > 0 ? [{ x: X, y: mappa(X, fI), col: '#ff8a80', larg: 2.4, etich: t('con inibitore', 'with inhibitor') }] : []),
        punti: [{ x: S, y: f(S), col: '#ffd24a', r: 5 }, { x: Km, y: Vmax / 2, col: '#7c6fff', r: 4 }].concat(I > 0 ? [{ x: S, y: fI(S), col: '#ff8a80', r: 5 }] : []), linee: [{ y: Vmax, col: '#51607a', etich: 'V_max' }],
        xl: ['[S] (μM)', '[S] (μM)'], yl: ['v (μM/s)', 'v (μM/s)'],
        descr: t('Cinetica di Michaelis-Menten: iperbole saturante (K_M a metà di V_max).', 'Michaelis-Menten kinetics: saturating hyperbola (K_M at half V_max).') };
    },
    vanthoff: function (d) {
      var K1 = nums(d, ['K1'], 1.5e-5), T1 = nums(d, ['T1'], 298), K2 = nums(d, ['K2'], 8.2e-4), T2 = nums(d, ['T2'], 350);
      var x1 = 1 / T1, x2 = 1 / T2, y1 = Math.log(K1), y2 = Math.log(K2);
      var xa = Math.min(x1, x2), xb = Math.max(x1, x2), pad = (xb - xa) * 0.3 || 1e-4, X = lin(xa - pad, xb + pad, 2), sl = (y2 - y1) / (x2 - x1);
      return { serie: [{ x: X, y: mappa(X, function (x) { return y1 + sl * (x - x1); }), col: '#7c6fff', larg: 2.4, etich: 'ln K' }],
        punti: [{ x: x1, y: y1, col: '#5eead4', r: 5 }, { x: x2, y: y2, col: '#ffd24a', r: 5 }],
        xl: ['1/T (1/K)', '1/T (1/K)'], yl: ['ln K', 'ln K'],
        descr: t('Equazione di van ’t Hoff: la pendenza è −ΔH°/R.', 'Van ’t Hoff equation: the slope is −ΔH°/R.') };
    },
    clapeyron: function (d) {
      var p1 = nums(d, ['p1'], 101.325), T1 = nums(d, ['T1'], 373.15), dH = nums(d, ['dH'], 40.7), T2 = nums(d, ['T2'], 343.15);
      var sl = -dH * 1000 / RGAS, x1 = 1 / T1, y1 = Math.log(p1), x2 = 1 / T2, y2 = y1 + sl * (x2 - x1);
      var xa = Math.min(x1, x2), xb = Math.max(x1, x2), pad = (xb - xa) * 0.3 || 1e-4, X = lin(xa - pad, xb + pad, 2);
      return { serie: [{ x: X, y: mappa(X, function (x) { return y1 + sl * (x - x1); }), col: '#ff8a80', larg: 2.4, etich: 'ln p' }],
        punti: [{ x: x1, y: y1, col: '#5eead4', r: 5 }, { x: x2, y: y2, col: '#ffd24a', r: 5 }],
        xl: ['1/T (1/K)', '1/T (1/K)'], yl: ['ln p', 'ln p'],
        descr: t('Clausius-Clapeyron: ln p lineare in 1/T, pendenza −ΔH_vap/R.', 'Clausius-Clapeyron: ln p linear in 1/T, slope −ΔH_vap/R.') };
    },
    distribuzione: function (d) {
      var kas = String(d && d.Ka || '').split(/[,;\s]+/).map(Number).filter(function (v) { return isFinite(v) && v > 0; });
      if (!kas.length) kas = [4.3e-7, 4.8e-11];
      var ph0 = nums(d, ['pH'], 7), X = lin(0, 14, 100), n = kas.length + 1, cols = ['#5eead4', '#7c6fff', '#ffd24a', '#ff8a80', '#9fe7ff'];
      function alphas(ph) { var H = Math.pow(10, -ph), terms = [1], prod = 1; for (var i = 0; i < kas.length; i++) { prod *= kas[i] / H; terms.push(prod); } var tot = terms.reduce(function (a, b) { return a + b; }, 0); return terms.map(function (v) { return v / tot; }); }
      var serie = []; for (var i = 0; i < n; i++) (function (i) { serie.push({ x: X, y: mappa(X, function (ph) { return alphas(ph)[i]; }), col: cols[i % cols.length], larg: 2, etich: 'H' + (kas.length - i) + 'A' }); })(i);
      var pts = alphas(ph0).map(function (a) { return { x: ph0, y: a, col: '#ffffff', r: 4 }; });
      return { serie: serie, punti: pts, xmin: 0, xmax: 14, ymin: 0, ymax: 1, xl: ['pH', 'pH'], yl: [t('frazione α', 'fraction α'), 'α'],
        descr: t('Diagramma di distribuzione delle specie col pH; i punti sono al pH richiesto.', 'Species distribution diagram versus pH; dots are at the requested pH.') };
    },
    pila: function (d) {
      var Ec = nums(d, ['Ec'], 0.34), Ea = nums(d, ['Ea'], -0.76), n = nums(d, ['n'], 2), Q = nums(d, ['Q'], 0.01), T = nums(d, ['T'], 298.15);
      var E0 = Ec - Ea, slope = -2.302585 * RGAS * T / (n * FAR), lq = Math.log10(Q > 0 ? Q : 1e-10);
      var lo = Math.min(lq, -6), hi = Math.max(lq, 6), X = lin(lo, hi, 60), f = function (x) { return E0 + slope * x; };
      return { serie: [{ x: X, y: mappa(X, f), col: '#5eead4', larg: 2.4, etich: 'E' }],
        punti: [{ x: lq, y: f(lq), col: '#ffd24a', r: 5 }], linee: [{ y: E0, col: '#51607a', etich: 'E°' }],
        xl: ['log Q', 'log Q'], yl: ['E (V)', 'E (V)'],
        descr: t('Equazione di Nernst: E cala linearmente con log Q.', 'Nernst equation: E decreases linearly with log Q.') };
    },
    bohr: function (d) {
      var Z = nums(d, ['Z'], 1), ni = Math.round(nums(d, ['ni'], 3)), nf = Math.round(nums(d, ['nf'], 2));
      var nmax = Math.max(ni, nf, 5), levels = [], n;
      for (n = 1; n <= nmax; n++) levels.push({ y: -RY * Z * Z / (n * n), col: '#51607a', etich: 'n=' + n });
      var Eni = -RY * Z * Z / (ni * ni), Enf = -RY * Z * Z / (nf * nf);
      return { serie: [{ x: [0.5, 0.5], y: [Eni, Enf], col: ni > nf ? '#ffd24a' : '#7c6fff', larg: 3, etich: ni > nf ? t('emissione', 'emission') : t('assorbimento', 'absorption') }],
        punti: [{ x: 0.5, y: Eni, col: '#5eead4', r: 5 }, { x: 0.5, y: Enf, col: '#ff8a80', r: 5 }], linee: levels,
        xmin: 0, xmax: 1, xl: ['', ''], yl: ['E (eV)', 'E (eV)'],
        descr: t('Livelli energetici dell’idrogeno (Bohr) e transizione n_i → n_f.', 'Hydrogen energy levels (Bohr) and the n_i → n_f transition.') };
    }
  };
  function curva(tipo, d) { var f = CURVE[tipo]; if (!f) return null; try { return f(d || {}); } catch (e) { return null; } }
  function haGrafico(tipo) { return !!CURVE[tipo]; }

  /* ════════════════════════════════════════════════════════════════════
     4. DISEGNO  (2D con F.grafico)
     ════════════════════════════════════════════════════════════════════ */
  function disegna2d(div, opz) {
    div.innerHTML = '';
    var c = F.tela(div, 0.55);
    try { F.grafico(c, opz); } catch (e) { div.innerHTML = '<div class="csS-nota">⚠ ' + (e && e.message || e) + '</div>'; }
  }
  function disegnaGrafico(div, tipo, d) {
    var cu = curva(tipo, d);
    if (!cu) { div.innerHTML = '<div class="csS-nota">' + t('per questo tipo non disegno un grafico', 'no graph for this type') + '</div>'; return; }
    disegna2d(div, cu);
  }

  /* ════════════════════════════════════════════════════════════════════
     5. INTERFACCIA (scheda dentro «Esame di Chimica»)
     ════════════════════════════════════════════════════════════════════ */
  var CSS = '.csS-wrap{max-width:860px;margin:0 auto}' +
    '.csS-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    '.csS-tab{flex:1 1 auto;min-width:84px;padding:9px 8px;border-radius:12px;border:1px solid #2a3a52;background:#0f1d2e;color:#cfe0f2;font:600 .9rem system-ui,sans-serif;cursor:pointer}' +
    '.csS-tab.on{border-color:#5eead4;background:linear-gradient(135deg,rgba(94,234,212,.2),rgba(124,111,255,.12));color:#fff}' +
    '.csS-pane{display:none;margin:6px 0}.csS-pane.on{display:block}' +
    '.csS-area{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;border-radius:12px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:10px;font:500 .95rem ui-monospace,monospace}' +
    '.csS-go{margin-top:8px;padding:11px 16px;border:0;border-radius:12px;background:linear-gradient(135deg,#5eead4,#7c6fff);color:#06121f;font:800 1rem system-ui,sans-serif;cursor:pointer}' +
    '.csS-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.csS-file{color:#cfe0f2;font:500 .9rem system-ui,sans-serif}' +
    '.csS-prev{max-width:100%;max-height:230px;border-radius:12px;border:1px solid #2a3a52;margin-top:8px;display:block}' +
    '.csS-cam{width:100%;max-height:300px;border-radius:12px;background:#000;display:none}' +
    '.csS-prob{border:1px solid #243a55;border-radius:14px;padding:12px;margin:12px 0;background:#0c1a2b}' +
    '.csS-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(94,234,212,.22),rgba(124,111,255,.14));color:#dff;font:700 .78rem system-ui,sans-serif;border:1px solid #2f6}' +
    '.csS-num{font:800 1rem system-ui,sans-serif;color:#9fe7ff;margin-right:8px}' +
    '.csS-espr{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:8px;font:500 .92rem ui-monospace,monospace;margin:4px 0}' +
    '.csS-solve{padding:8px 13px;border:0;border-radius:10px;background:#1f6feb;color:#fff;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.csS-g{padding:8px 13px;border:1px solid #5eead4;border-radius:10px;background:transparent;color:#5eead4;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.csS-alt{padding:5px 11px;border:1px solid #3a4c68;border-radius:999px;background:#0e1f33;color:#bcd;font:600 .82rem system-ui,sans-serif;cursor:pointer}' +
    '.csS-alt:hover{border-color:#5eead4;color:#fff}' +
    '.csS-passo{border-left:3px solid #2f6feb;padding:6px 10px;margin:8px 0;background:#0a1828;border-radius:0 10px 10px 0}' +
    '.csS-passo b.csS-pt{display:block;color:#9fe7ff;font-size:.9rem;margin-bottom:3px}' +
    '.csS-ris{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(94,234,212,.1);color:#eafff8;font-weight:600}' +
    '.csS-dati{color:#9fb1c6;font:500 .82rem ui-monospace,monospace;margin:6px 0}' +
    '.csS-nota{color:#9fb1c6;font:500 .86rem system-ui,sans-serif;margin:6px 0}' +
    '.csS-scroll{overflow-x:auto}';
  function stile() { if (D.getElementById('csS-css')) return; var s = D.createElement('style'); s.id = 'csS-css'; s.textContent = CSS; D.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function fmtv(v) { if (typeof v !== 'number' || !isFinite(v)) return String(v); var a = Math.abs(v); return (a >= 1e-3 && a < 1e6) || v === 0 ? String(+v.toPrecision(5)) : v.toExponential(3); }
  function datiTxt(d) { var ks = Object.keys(d || {}); if (!ks.length) return ''; return ks.map(function (k) { return k + '=' + fmtv(d[k]); }).join('  ·  '); }

  function renderSoluzione(box, sol) {
    var h = '';
    if (sol.risolta || (sol.passi && sol.passi.length)) {
      h += '<div class="csS-scroll">';
      sol.passi.forEach(function (p) { h += '<div class="csS-passo"><b class="csS-pt">' + esc(p.titolo || '') + '</b>' + (p.html || '') + '</div>'; });
      h += '</div>';
      if (sol.risultati && sol.risultati.length) {
        h += '<div class="csS-ris">' + t('Risultati: ', 'Results: ') +
          sol.risultati.map(function (r) { return esc(r.nome) + ' = ' + fmtv(r.v) + (r.u ? ' ' + esc(r.u) : ''); }).join('  ·  ') + '</div>';
      }
      if (sol.dati && Object.keys(sol.dati).length) {
        var or = sol.origine || {}, letti = {}, supposti = {};
        Object.keys(sol.dati).forEach(function (k) { (or[k] === 'predefinito' ? supposti : letti)[k] = sol.dati[k]; });
        if (Object.keys(letti).length) h += '<div class="csS-dati">' + t('Dati letti: ', 'Read data: ') + esc(datiTxt(letti)) + '</div>';
        if (Object.keys(supposti).length) h += '<div class="csS-dati" style="color:#ffb86b">⚠ ' + t('Dati NON trovati nella traccia, sostituiti da un valore d’esempio (il risultato vale solo se sono giusti): ', 'Data NOT found in the trace, replaced by an example value (the result holds only if they are right): ') + esc(datiTxt(supposti)) + '</div>';
      }
    } else {
      h += '<div class="csS-nota">' + t('Il motore esatto non ha riconosciuto questa traccia: aprine il testo nel «Risolutore dei problemi» scegliendo il tipo, oppure chiedi a Spectra dalla chat. L’area qui sopra resta indicativa.',
        'The exact engine did not recognise this trace: open its text in the “Problem solver” choosing the type, or ask Spectra in the chat. The area above is indicative.') + '</div>';
    }
    box.innerHTML = h;
  }

  function cartaProblema(cont, prob) {
    var sol = risolviProblema(prob.testo);
    var carta = F.el('div', { 'class': 'csS-prob' });
    var etich = sol.risolta ? sol.titolo : (F.tt ? F.tt(sol.categoria.et) : sol.categoria.et[0]);
    carta.appendChild(F.el('div', {}, [
      F.el('span', { 'class': 'csS-num', testo: '#' + prob.num }),
      F.el('span', { 'class': 'csS-badge', testo: etich })
    ]));
    carta.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Traccia (rivedi e correggi prima di risolvere):', 'Trace (review and fix before solving):') }));
    var espr = F.el('textarea', { 'class': 'csS-espr', rows: 2 });
    espr.value = normalizza(prob.testo);
    carta.appendChild(espr);

    var riga = F.el('div', { 'class': 'csS-row' });
    var out = F.el('div', { style: 'width:100%;margin-top:6px' });
    var gdiv = F.el('div', { style: 'width:100%;margin-top:8px' });

    function mostraSol(s) {
      renderSoluzione(out, s);
      if (s.alternative && s.alternative.length) {
        var ar = F.el('div', { 'class': 'csS-row', style: 'margin-top:8px' });
        ar.appendChild(F.el('span', { 'class': 'csS-nota', style: 'margin:0', testo: t('Non è questo? Prova: ', 'Not this one? Try: ') }));
        s.alternative.forEach(function (a) {
          ar.appendChild(F.el('button', { 'class': 'csS-alt', type: 'button', testo: a.nome, onclick: function () {
            var alt = risolviId(a.id, s.dati, espr.value) || risolviProblema(espr.value);
            alt.alternative = s.alternative; alt.risolta = true; mostraSol(alt);
          } }));
        });
        out.appendChild(ar);
      }
    }

    var bSolve = F.el('button', { 'class': 'csS-solve', type: 'button', testo: '▶ ' + t('Risolvi', 'Solve'), onclick: function () { mostraSol(risolviProblema(espr.value)); } });
    riga.appendChild(bSolve);
    if (sol.risolta && haGrafico(sol.tipo)) {
      var bG = F.el('button', { 'class': 'csS-g', type: 'button', testo: '📊 ' + t('Grafico', 'Graph') });
      bG.addEventListener('click', function () {
        gdiv.innerHTML = '<div class="csS-nota">' + t('disegno…', 'drawing…') + '</div>';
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
    var wrap = F.el('div', { 'class': 'csS-wrap' });
    wrap.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Porta la traccia d’esame: la divido nei problemi, riconosco il tipo e lo risolvo passo per passo (riuso i modelli di «Esame di Chimica», con reazioni bilanciate da sole e masse molari IUPAC), con il grafico dove ha senso. Rivedi sempre il testo e i dati letti.',
      'Bring the exam trace: I split it into problems, recognise the type and solve it step by step (reusing the “Chemistry exam” models, with self-balancing reactions and IUPAC molar masses), with a graph where it makes sense. Always review the text and the read data.') }));

    var area = F.el('textarea', { 'class': 'csS-area', id: 'chiScanIn', placeholder: t('Scrivi o incolla qui la traccia dell’appello (anche più problemi).', 'Type or paste the exam trace here (even several problems).') });
    var tabs = F.el('div', { 'class': 'csS-tabs' });
    var panes = {};
    var METODI = [['scrivi', '✍️ ' + t('Scrittura', 'Typing')], ['pdf', '📄 PDF'], ['img', '🖼️ ' + t('Immagine', 'Image')], ['cam', '📷 ' + t('Fotocamera', 'Camera')]];
    function mostra(id) { Object.keys(panes).forEach(function (k) { panes[k].pane.classList.toggle('on', k === id); panes[k].tab.classList.toggle('on', k === id); }); if (id !== 'cam') fermaCamera(); }
    METODI.forEach(function (m) {
      var tab = F.el('button', { 'class': 'csS-tab', type: 'button', testo: m[1], onclick: function () { mostra(m[0]); } });
      var pane = F.el('div', { 'class': 'csS-pane' });
      tabs.appendChild(tab); panes[m[0]] = { tab: tab, pane: pane };
    });
    panes.scrivi.pane.appendChild(area);

    /* PDF */
    (function () {
      var p = panes.pdf.pane;
      p.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Carica il PDF dell’appello: ne estraggo il testo (serve lo strato di testo; una scansione senza testo va fotografata).', 'Upload the exam PDF: I extract its text (a text layer is needed; a text-less scan should be photographed).') }));
      var inp = F.el('input', { type: 'file', accept: 'application/pdf,.pdf', 'class': 'csS-file' });
      var stato = F.el('div', { 'class': 'csS-nota' });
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
      p.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Carica una foto della traccia. L’app mostra l’immagine: ricopia la traccia nella scheda Scrittura oppure, se sei online, mandala a Spectra dalla chat per la trascrizione. L’OCR chimico affidabile richiede Spectra.', 'Upload a photo of the trace. The app shows the image: copy the trace in the Typing tab or, if online, send it to Spectra in the chat for transcription. Reliable chemistry OCR needs Spectra.') }));
      var inp = F.el('input', { type: 'file', accept: 'image/*', 'class': 'csS-file' });
      var prev = F.el('img', { 'class': 'csS-prev', alt: t('anteprima della traccia', 'trace preview'), style: 'display:none' });
      inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { prev.src = rd.result; prev.style.display = 'block'; }; rd.readAsDataURL(f); });
      p.appendChild(inp); p.appendChild(prev);
    })();

    /* Fotocamera */
    (function () {
      var p = panes.cam.pane;
      p.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Inquadra la traccia e scatta: l’app cattura un fotogramma. Poi ricopia la traccia nella scheda Scrittura (o mandala a Spectra online).', 'Point the camera at the trace and capture a frame. Then copy the trace into the Typing tab (or send it to Spectra online).') }));
      var riga = F.el('div', { 'class': 'csS-row' });
      var video = F.el('video', { 'class': 'csS-cam', autoplay: '', playsinline: '', muted: '' }); camVideo = video;
      var prev = F.el('img', { 'class': 'csS-prev', alt: t('fotogramma catturato', 'captured frame'), style: 'display:none' });
      var bAvvia = F.el('button', { 'class': 'csS-solve', type: 'button', testo: '📷 ' + t('Attiva fotocamera', 'Start camera') });
      var bScatta = F.el('button', { 'class': 'csS-g', type: 'button', testo: '◉ ' + t('Scatta', 'Capture'), style: 'display:none' });
      var stato = F.el('div', { 'class': 'csS-nota' });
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

    var risultati = F.el('div', { id: 'chiScanOut', style: 'margin-top:10px' });
    var bAnalizza = F.el('button', { 'class': 'csS-go', id: 'chiScanGo', type: 'button', testo: '🔎 ' + t('Analizza la traccia', 'Analyse the trace') });
    bAnalizza.addEventListener('click', function () {
      risultati.innerHTML = '';
      var probs = segmenta(area.value);
      if (!probs.length) { risultati.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Scrivi o carica una traccia, poi premi «Analizza».', 'Type or load a trace, then press “Analyse”.') })); return; }
      risultati.appendChild(F.el('div', { 'class': 'csS-nota', testo: t('Trovati ', 'Found ') + probs.length + t(' problemi. Per ciascuno: tipo, svolgimento passo per passo e grafico dove ha senso.', ' problems. For each: type, step-by-step solution and graph where it makes sense.') }));
      probs.forEach(function (pr) { cartaProblema(risultati, pr); });
    });
    wrap.appendChild(bAnalizza); wrap.appendChild(risultati);

    area.value = 'Calcolare il pH e il grado di dissociazione di una soluzione 0,1 M di acido acetico con Ka = 1,8e-5.\nAl + Cl2 -> AlCl3: si fanno reagire Al: 10 g e Cl2: 30 g. Trovare il reagente limitante e la massa teorica di AlCl3.\nUna reazione del primo ordine ha k = 0,0231 s^-1 e [A]0 = 0,5 M. Calcolare [A] dopo 60 s e il tempo di dimezzamento.';

    div.appendChild(wrap);
  }

  /* ════════════════════════════════════════════════════════════════════
     6. HOOK NELLA SEZIONE + STRUMENTO IA
     ════════════════════════════════════════════════════════════════════ */
  g.BSIChiEsameScan = {
    costruisci: costruisci,
    segmenta: segmenta, normalizza: normalizza, categoriaChi: categoriaChi, CATEGORIE: CATEGORIE,
    risolviProblema: risolviProblema, risolviId: risolviId, curva: curva, haGrafico: haGrafico, CURVE: CURVE
  };

  var STRUMENTO = {
    name: 'esame_chimica_scan',
    description: 'Apre «Esame di Chimica» sulla scheda «Scansiona la traccia» e analizza una traccia d\'esame di Chimica (Generale, Analitica, Fisica, Organica, Spettroscopia, Biochimica): la divide nei singoli problemi, ne riconosce il tipo (mole e formula, stechiometria e reagente limitante, soluzioni e solubilità, gas, termochimica, cinetica, equilibrio, acidi e basi, elettrochimica, struttura atomica, chimica analitica, chimica fisica, organica, spettroscopia, biochimica) e li risolve passo per passo riusando il motore dell\'app (reazioni bilanciate da sole, masse molari IUPAC), con il grafico giusto (curva di titolazione, cinetica, Arrhenius, van \'t Hoff, Clausius-Clapeyron, Lambert-Beer, Michaelis-Menten, distribuzione delle specie col pH, Nernst, livelli di Bohr). Usalo quando l\'utente porta una traccia d\'esame di Chimica da svolgere o da capire.',
    parameters: { type: 'object', properties: { traccia: { type: 'string', description: 'Il testo della traccia, anche con più problemi. Opzionale: se assente apre solo la scheda.' } }, required: [] },
    execute: function (a) {
      a = a || {};
      if (typeof g.goSection === 'function') g.goSection('schiesame'); else if (F && F.apri) F.apri('schiesame');
      function attiva() {
        try {
          var sec = D.getElementById('schiesame'); if (!sec) return false;
          var barra = sec.querySelector('.bsiFX-schede'); if (!barra) return false;
          var bottoni = barra.querySelectorAll('button'), fatto = false;
          [].forEach.call(bottoni, function (b) { if (/scansiona|scan/i.test(b.textContent || '')) { b.click(); fatto = true; } });
          return fatto;
        } catch (e) { return false; }
      }
      var out = { ok: true, aperto: 'schiesame' };
      if (a.traccia) {
        var probs = segmenta(a.traccia);
        out.problemi = probs.map(function (pr) {
          var s = risolviProblema(pr.testo), cat = s.categoria;
          var o = { numero: pr.num, categoria: cat.id, tipo: s.tipo, titolo: s.titolo || cat.et[0], risolto: s.risolta };
          if (s.risolta) {
            o.risultati = (s.risultati || []).map(function (r) { return { nome: r.nome, v: r.v, u: r.u }; });
            var sup = Object.keys(s.origine || {}).filter(function (k) { return s.origine[k] === 'predefinito'; });
            if (sup.length) o.datiSupposti = sup;
            o.passi = (s.passi || []).slice(0, 12).map(function (p) { return { titolo: p.titolo, html: (p.html || '').replace(/<[^>]+>/g, '').slice(0, 600) }; });
          }
          return o;
        });
      }
      setTimeout(function () {
        var n = 0, ti = setInterval(function () { if (attiva() || ++n > 20) { clearInterval(ti); try { if (a.traccia) { var inp = D.getElementById('chiScanIn'); if (inp) { inp.value = a.traccia; var go = D.getElementById('chiScanGo'); if (go) go.click(); } } } catch (e) { } } }, 150);
      }, 300);
      return Promise.resolve(out);
    }
  };
  function registra() { var Ts = g.BSI_AI_TOOLS; if (!Ts || !Ts.push) return false; if (!Ts.some(function (x) { return x.name === STRUMENTO.name; })) Ts.push(STRUMENTO); return true; }
  if (!registra()) { var kk = 0, ti = setInterval(function () { if (registra() || ++kk > 40) clearInterval(ti); }, 500); }
})(typeof window !== 'undefined' ? window : globalThis);
