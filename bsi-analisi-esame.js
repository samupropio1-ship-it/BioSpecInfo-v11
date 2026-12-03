/* ─────────────────────────────────────────────────────────────────────
   bsi-analisi-esame.js — 📐 Esame di Analisi
   ─────────────────────────────────────────────────────────────────────
   Si porta la traccia di un appello di Analisi Matematica — scrivendola,
   caricandone il PDF, una foto o scattandola dal vivo — e lo strumento la
   SEGMENTA nei singoli problemi, li CLASSIFICA (serie, massimi e minimi,
   integrali doppi, forme differenziali, equazioni differenziali, sistemi
   lineari…), li RISOLVE passo per passo riusando l'assistente matematico
   dell'app, e ne disegna il GRAFICO 3D quando ha senso (superfici z=f(x,y),
   punti critici, campi vettoriali).

   Motore IBRIDO: dove il tipo è certo usa i risolutori esatti dell'app
   (BSIAssistente/risolutore); per l'ottimizzazione vincolata aggiunge il
   metodo dei MOLTIPLICATORI DI LAGRANGE (nuovo, qui dentro); le tracce
   libere o illeggibili le affida alla narrazione di Spectra.

   Il nucleo (classificatore, segmentatore, Lagrange numerico) è puro —
   niente DOM — ed è validato a parte: il classificatore sui dieci appelli
   reali di «Istituzioni di Matematiche – II Modulo» (UniBA, Chimica), il
   Lagrange contro risposte da manuale.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  if (!F) return;
  var t = (F && F.t) ? F.t : function (it, en) { return it; };

  /* ════════════════════════════════════════════════════════════════════
     1. TASSONOMIA, CLASSIFICATORE, SEGMENTATORE   (puro, niente DOM)
     ════════════════════════════════════════════════════════════════════ */
  /* L'ordine conta: le più specifiche prima (serie di funzioni prima di serie
     numerica; forma/sistema/edo prima dell'integrale generico). */
  var CLASSI = [
    { id: 'serie-funzioni', et: ['Serie di funzioni', 'Series of functions'],
      re: /serie\s+di\s+funzioni|convergenza\s+(puntuale|uniforme|totale)/i,
      metodo: ['Dominio di convergenza puntuale, poi convergenza totale/uniforme (M-test di Weierstrass); se è geometrica o telescopica se ne calcola la somma.',
               'Pointwise convergence domain, then total/uniform convergence (Weierstrass M-test); if geometric or telescoping, its sum is computed.'],
      grafico: 'nessuno' },
    { id: 'serie-numerica', et: ['Serie numerica', 'Numerical series'],
      re: /convergenza.*\bserie\b|\bserie\b[^]*convergenza|carattere\s+della\s+serie|\bserie\b.*al\s+variare/i,
      metodo: ['Criterio della radice o del rapporto nel parametro, disuguaglianze sull’esponente, studio dei casi di bordo (Leibniz per quelle a segni alterni).',
               'Root or ratio test in the parameter, inequalities on the exponent, boundary cases (Leibniz for alternating ones).'],
      grafico: 'nessuno' },
    { id: 'estremi', et: ['Massimi e minimi', 'Maxima and minima'],
      re: /massimi\s+e\s+minimi|estremi\s+(relativi|assoluti|liberi|vincolati)|punti\s+critici|massimo\s+e\s+minimo/i,
      metodo: ['∇f = 0 per i punti critici, matrice hessiana per classificarli; sul bordo o con un vincolo g = 0 si usano i moltiplicatori di Lagrange, poi il confronto dei valori (Weierstrass) per gli assoluti.',
               '∇f = 0 for critical points, Hessian to classify them; on the boundary or with a constraint g = 0, Lagrange multipliers, then comparison of values (Weierstrass) for the absolute ones.'],
      grafico: 'superficie' },
    { id: 'integrale-doppio', et: ['Integrale doppio', 'Double integral'],
      re: /integrale\s+doppio|∫∫|∬|\bdx\s*dy\b|\bdxdy\b|doppio\s+integrale|in\s+forma\s+polare/i,
      metodo: ['Si descrive il dominio come normale (o in coordinate polari, con dx dy = ρ dρ dθ) e si riduce a due integrali semplici annidati (formule di riduzione).',
               'Describe the domain as normal (or in polar coordinates, with dx dy = ρ dρ dθ) and reduce to two nested single integrals (reduction formulas).'],
      grafico: 'superficie' },
    { id: 'forma-differenziale', et: ['Forma differenziale', 'Differential form'],
      re: /forma\s+differenziale|chiusa\s+ed?\s+esatta|\bprimitiv|integrale\s+curvilineo|campo\s+(vettoriale|conservativo)/i,
      metodo: ['Si verifica se è chiusa (∂M/∂y = ∂N/∂x); su un dominio semplicemente connesso è anche esatta, se ne trova il potenziale U; l’integrale curvilineo si calcola lungo la curva o, se esatta, come U(fine) − U(inizio).',
               'Check if closed (∂M/∂y = ∂N/∂x); on a simply connected domain it is exact, find the potential U; the line integral is computed along the curve or, if exact, as U(end) − U(start).'],
      grafico: 'campo' },
    { id: 'sistema-lineare', et: ['Sistema lineare', 'Linear system'],
      re: /sistema\s+lineare|sistema[^]*al\s+variare\s+di|Rouch[eé]|teorema\s+di\s+Rouch/i,
      metodo: ['Teorema di Rouché–Capelli: si confronta il rango della matrice dei coefficienti con quello della completa al variare del parametro (determinante, riduzione di Gauss) per decidere se e quante soluzioni.',
               'Rouché–Capelli theorem: compare the rank of the coefficient matrix with the augmented one as the parameter varies (determinant, Gaussian elimination) to decide existence and number of solutions.'],
      grafico: 'nessuno' },
    { id: 'edo', et: ['Equazione differenziale', 'Differential equation'],
      re: /equazion[ei]\s+differenzial|problema\s+di\s+Cauchy|soluzioni\s+dell.?equazione|\bEDO\b|y\s*['′’]/i,
      metodo: ['Si riconosce il tipo (variabili separabili, lineare, Bernoulli, omogenea; a ordine superiore per abbassamento o polinomio caratteristico al variare di α) e si integra; con la condizione di Cauchy si fissano le costanti.',
               'Recognise the type (separable, linear, Bernoulli, homogeneous; higher order by order reduction or characteristic polynomial in α) and integrate; the Cauchy condition fixes the constants.'],
      grafico: 'nessuno' },
    { id: 'limite', et: ['Limite', 'Limit'],
      re: /calcolare\s+il\s+limite|\blim\b|limite\s+di|forma\s+indeterminata/i,
      metodo: ['Si riconosce la forma indeterminata e si risolve con sviluppi di Taylor, limiti notevoli o il teorema di de l’Hôpital.',
               'Identify the indeterminate form and solve with Taylor expansions, standard limits or l’Hôpital’s theorem.'],
      grafico: 'nessuno' },
    { id: 'studio', et: ['Studio di funzione', 'Function study'],
      re: /studi(are|o)\s+(la\s+funzione|di\s+funzione|il\s+grafico)|grafico\s+della\s+funzione|tracciare\s+il\s+grafico/i,
      metodo: ['Dominio, simmetrie, limiti e asintoti, derivata prima per monotonia ed estremi, derivata seconda per concavità e flessi, poi il grafico.',
               'Domain, symmetries, limits and asymptotes, first derivative for monotonicity and extrema, second derivative for concavity and inflections, then the graph.'],
      grafico: 'nessuno' },
    { id: 'integrale', et: ['Integrale', 'Integral'],
      re: /calcolare[^]*integrale|integrale\s+(indefinito|definito|improprio|generalizzato)|primitiva\s+di/i,
      metodo: ['Si sceglie la tecnica (sostituzione, per parti, fratti semplici) e si calcola la primitiva; per il definito si applica la formula fondamentale; per l’improprio si studia la convergenza.',
               'Choose the technique (substitution, by parts, partial fractions) and compute the antiderivative; for definite integrals apply the fundamental theorem; for improper ones study convergence.'],
      grafico: 'nessuno' }
  ];
  var ALTRO = { id: 'altro', et: ['Da svolgere con Spectra', 'To solve with Spectra'],
    metodo: ['Traccia libera: la risolve e la spiega Spectra, l’assistente dell’app.',
             'Free-form problem: Spectra, the app’s assistant, solves and explains it.'], grafico: 'nessuno' };

  function classifica(testo) {
    var s = String(testo || '');
    for (var i = 0; i < CLASSI.length; i++) if (CLASSI[i].re.test(s)) return CLASSI[i];
    return ALTRO;
  }

  var APRE = /^\s*(\d+)[.)]\s+(Studiare|Calcolare|Determinare|Risolvere|Data|Dato|Dati|Dire|Stabilire|Trovare|Discutere|Verificare|Scrivere|Sia|Siano|Si\s|Classificare|Esaminare)/;
  function segmenta(testo) {
    var righe = String(testo || '').split(/\r?\n/), problemi = [], cur = null;
    for (var k = 0; k < righe.length; k++) {
      var r = righe[k], m = r.match(APRE);
      if (m) { if (cur) problemi.push(cur); cur = { num: +m[1], testo: r.trim() }; }
      else if (cur) {
        if (/Prova\s+scritta|Corso\s+di\s+Laurea|Esonero|A\.A\.|Appello|^\s*$/i.test(r)) { if (/^\s*$/.test(r)) continue; else continue; }
        if (r.trim()) cur.testo += ' ' + r.trim();
      }
    }
    if (cur) problemi.push(cur);
    /* se non c'è numerazione, l'intera traccia è un unico problema */
    if (!problemi.length && String(testo || '').trim()) problemi.push({ num: 1, testo: String(testo).trim() });
    return problemi;
  }

  /* Pulizia prudente del testo estratto (OCR/PDF): solo glifi sicuri, niente
     euristiche che corromperebbero l'espressione. L'utente rivede e corregge. */
  function normalizza(testo) {
    return String(testo || '')
      .replace(/ /g, ' ')
      .replace(/[−]/g, '-')      /* meno unicode → - */
      .replace(/[·⋅]/g, '*')/* · ⋅ → * */
      .replace(/\bX\b(?=\s*\n|\s*[∞n])/g, 'Σ') /* la X isolata da Σ nell'estrazione */
      .replace(/6=/g, '≠')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+$/gm, '')
      .trim();
  }

  /* ════════════════════════════════════════════════════════════════════
     2. MOLTIPLICATORI DI LAGRANGE   (nuovo; nucleo numerico puro)
     ════════════════════════════════════════════════════════════════════
     Estremi di f(x,y) sul vincolo g(x,y)=0. Il vincolo si parametrizza
     (cerchio, ellisse, retta/segmento); sulla restrizione φ(u)=f(γ(u)) si
     cercano i punti stazionari (φ'(u)=0), poi si confrontano i valori. In
     ciascun punto si calcola λ da ∇f = λ∇g (gradienti numerici centrati). */
  function grad(f, x, y) { var h = 1e-5; return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]; }
  function zeriDi(phi, a, b, N) {
    var z = [], pa = a, da = phi(a), passo = (b - a) / N;
    for (var i = 1; i <= N; i++) {
      var pb = a + i * passo, db = phi(pb);
      if (isFinite(da) && isFinite(db) && da === 0) z.push(pa);
      if (isFinite(da) && isFinite(db) && da * db < 0) {
        var lo = pa, hi = pb;
        for (var j = 0; j < 60; j++) { var mid = (lo + hi) / 2, dm = phi(mid); if (!isFinite(dm)) break; if (da * dm <= 0) hi = mid; else { lo = mid; da = dm; } }
        z.push((lo + hi) / 2);
      }
      pa = pb; da = db;
    }
    return z;
  }
  /* vincolo: {tipo:'cerchio',cx,cy,r} | {tipo:'ellisse',cx,cy,a,b} | {tipo:'retta',a,b,c, s0,s1}  (a x + b y = c) */
  function parametrizza(v) {
    if (v.tipo === 'cerchio') return { g: function (x, y) { return (x - v.cx) * (x - v.cx) + (y - v.cy) * (y - v.cy) - v.r * v.r; }, p: function (u) { return [v.cx + v.r * Math.cos(u), v.cy + v.r * Math.sin(u)]; }, a: 0, b: 2 * Math.PI, periodica: true };
    if (v.tipo === 'ellisse') return { g: function (x, y) { return (x - v.cx) * (x - v.cx) / (v.a * v.a) + (y - v.cy) * (y - v.cy) / (v.b * v.b) - 1; }, p: function (u) { return [v.cx + v.a * Math.cos(u), v.cy + v.b * Math.sin(u)]; }, a: 0, b: 2 * Math.PI, periodica: true };
    /* retta/segmento a x + b y = c, parametro s = x se b≠0, altrimenti s = y */
    var s0 = v.s0 == null ? -10 : v.s0, s1 = v.s1 == null ? 10 : v.s1;
    if (Math.abs(v.b) > 1e-12) return { g: function (x, y) { return v.a * x + v.b * y - v.c; }, p: function (s) { return [s, (v.c - v.a * s) / v.b]; }, a: s0, b: s1, periodica: false };
    return { g: function (x, y) { return v.a * x + v.b * y - v.c; }, p: function (s) { return [(v.c - v.b * s) / v.a, s]; }, a: s0, b: s1, periodica: false };
  }
  function lagrangeNum(f, vincolo) {
    var G = parametrizza(vincolo), phi = function (u) { var p = G.p(u); return f(p[0], p[1]); };
    var dphi = function (u) { var h = 1e-6; return (phi(u + h) - phi(u - h)) / (2 * h); };
    var us = zeriDi(dphi, G.a, G.b - (G.periodica ? (G.b - G.a) / 2880 : 0), 2880);
    if (!G.periodica) { us.push(G.a); us.push(G.b); }
    var punti = [];
    us.forEach(function (u) {
      var p = G.p(u), x = p[0], y = p[1], z = f(x, y);
      if (!isFinite(z)) return;
      var gf = grad(f, x, y), gg = grad(G.g, x, y), ng = gg[0] * gg[0] + gg[1] * gg[1];
      var lam = ng > 1e-12 ? (gf[0] * gg[0] + gf[1] * gg[1]) / ng : NaN;
      /* dedup di punti vicini */
      if (punti.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 1e-4; })) return;
      punti.push({ x: +x.toPrecision(10), y: +y.toPrecision(10), z: z, lam: lam, u: u });
    });
    if (!punti.length) return { punti: [], max: null, min: null };
    var max = punti.reduce(function (A, B) { return B.z > A.z ? B : A; });
    var min = punti.reduce(function (A, B) { return B.z < A.z ? B : A; });
    return { punti: punti, max: max, min: min };
  }

  /* ════════════════════════════════════════════════════════════════════
     3. RISOLUZIONE  (motore ibrido)
     ════════════════════════════════════════════════════════════════════
     L'assistente NL dell'app (BSIAssistente.rispondi) risolve serie, limiti,
     integrali, studi di funzione, derivate ed EDO di uso comune. Gli estremi
     di f(x,y) — liberi o VINCOLATI (Lagrange) — non passano dall'NL: si
     chiamano direttamente il risolutore dell'app (dueVariabili) e, qui
     dentro, il metodo dei moltiplicatori di Lagrange. Il resto, o le tracce
     illeggibili, le narra Spectra. */
  var C = g.BSIMatCAS || (F.calcolo && F.calcolo.cas);
  function RIS() { return (F.calcolo && F.calcolo.risolutore && F.calcolo.risolutore.RISOLUTORI) || null; }

  function pulisciQuery(s) {
    return String(s || '')
      .replace(/^\s*\d+[.)]\s*/, '')
      .replace(/^(Studiare|Calcolare|Determinare|Risolvere|Data|Dato|Dati|Trovare|Dire|Stabilire|Discutere|Verificare|Classificare|Esaminare|Studia|Calcola|Determina|Risolvi)\b[^:]*:/i, '')
      .trim();
  }

  /* vincolo dal testo: cerchio x²+y²=R, ellisse x²/a²+y²/b²=1, retta ax+by=c */
  function parseVincolo(s) {
    s = String(s || ''); var m;
    if ((m = /x\s*\^?\s*2\s*\+\s*y\s*\^?\s*2\s*=\s*([0-9]+(?:\.[0-9]+)?)/i.exec(s))) { var R2 = parseFloat(m[1]); if (R2 > 0) return { tipo: 'cerchio', cx: 0, cy: 0, r: Math.sqrt(R2) }; }
    if ((m = /x\s*\^?\s*2\s*\/\s*([0-9]+(?:\.[0-9]+)?)\s*\+\s*y\s*\^?\s*2\s*\/\s*([0-9]+(?:\.[0-9]+)?)\s*=\s*1\b/i.exec(s))) { var a2 = parseFloat(m[1]), b2 = parseFloat(m[2]); if (a2 > 0 && b2 > 0) return { tipo: 'ellisse', cx: 0, cy: 0, a: Math.sqrt(a2), b: Math.sqrt(b2) }; }
    if ((m = /(-?\d*(?:\.\d+)?)\s*\*?\s*x\s*([+-]\s*\d*(?:\.\d+)?)\s*\*?\s*y\s*=\s*(-?\d+(?:\.\d+)?)/i.exec(s))) {
      var sa = m[1].replace(/\s/g, ''), sb = m[2].replace(/\s/g, '');
      var a = sa === '' || sa === '+' ? 1 : sa === '-' ? -1 : parseFloat(sa);
      var b = sb === '+' ? 1 : sb === '-' ? -1 : parseFloat(sb);
      var c = parseFloat(m[3]);
      if (isFinite(a) && isFinite(b) && isFinite(c) && (a || b)) return { tipo: 'retta', a: a, b: b, c: c, s0: -20, s1: 20 };
    }
    return null;
  }

  function lagrangeSvolgimento(fTxt, vinc) {
    if (!C) return null;
    var e, f; try { e = C.leggi(fTxt); f = C.compila(e); } catch (err) { return null; }
    var fn = function (x, y) { try { var v = f({ x: x, y: y }); return typeof v === 'number' ? v : NaN; } catch (er) { return NaN; } };
    var res = lagrangeNum(fn, vinc); if (!res.punti.length) return null;
    var gtxt = vinc.tipo === 'cerchio' ? ('x² + y² = ' + +(vinc.r * vinc.r).toFixed(6)) : vinc.tipo === 'ellisse' ? ('x²/' + +(vinc.a * vinc.a).toFixed(4) + ' + y²/' + +(vinc.b * vinc.b).toFixed(4) + ' = 1') : (fmt(vinc.a) + 'x + ' + fmt(vinc.b) + 'y = ' + fmt(vinc.c));
    var passi = [];
    passi.push({ titolo: t('Vincolo e metodo', 'Constraint and method'), html: t('Si cercano gli estremi di f sul vincolo g = 0, con ', 'Extrema of f on the constraint g = 0, with ') + '<b>' + gtxt + '</b>. ' + t('Condizione dei moltiplicatori di Lagrange: ∇f = λ∇g con g = 0.', 'Lagrange multipliers condition: ∇f = λ∇g with g = 0.') });
    try { passi.push({ titolo: t('Gradiente di f', 'Gradient of f'), html: '∇f = (' + C.html(C.deriva(e, 'x')) + ', ' + C.html(C.deriva(e, 'y')) + ')' }); } catch (er) { }
    passi.push({ titolo: t('Punti stazionari sul vincolo', 'Stationary points on the constraint'), html: '<div class="anEs-scroll"><table><tr><td><b>(x, y)</b></td><td><b>f</b></td><td><b>λ</b></td></tr>' + res.punti.map(function (p) { return '<tr><td>(' + fmt(p.x) + ', ' + fmt(p.y) + ')</td><td>' + fmt(p.z) + '</td><td>' + fmt(p.lam) + '</td></tr>'; }).join('') + '</table></div>' });
    passi.push({ titolo: t('Estremi assoluti sul vincolo', 'Absolute extrema on the constraint'), html: t('Massimo ', 'Maximum ') + '<b>' + fmt(res.max.z) + '</b> ' + t('in', 'at') + ' (' + fmt(res.max.x) + ', ' + fmt(res.max.y) + ') · ' + t('minimo ', 'minimum ') + '<b>' + fmt(res.min.z) + '</b> ' + t('in', 'at') + ' (' + fmt(res.min.x) + ', ' + fmt(res.min.y) + ')' });
    return { passi: passi, risultato: 'max ' + fmt(res.max.z) + ', min ' + fmt(res.min.z) };
  }

  function estremiSvolgimento(espr) {
    var R = RIS(); if (!R || !R.dueVariabili) return null;
    var parti = String(espr).split(/\s*;\s*|\s+\bsu\b\s+|\s+con\s+vincolo\s+/i);
    var fTxt = estraiFunzione(parti[0]) || parti[0].trim();
    var vinc = (parti[1] ? parseVincolo(parti[1]) : null) || parseVincolo(espr);
    if (vinc) { var L = lagrangeSvolgimento(fTxt, vinc); if (L) return L; }
    try { var o = R.dueVariabili(fTxt); return { passi: o.passi, risultato: o.risultato }; } catch (e) { return null; }
  }

  function risolviTesto(espr, classe) {
    classe = classe || classifica(espr);
    var passi = null, risultato = null, via = '';
    if (classe.id === 'estremi') { var e = estremiSvolgimento(espr); if (e) { passi = e.passi; risultato = e.risultato; via = 'risolutore'; } }
    if (!passi) {
      var A = g.BSIAssistente;
      if (A && A.rispondi) { try { var r = A.rispondi(pulisciQuery(espr), 'matematica'); if (r && r.passi && r.passi.length) { passi = r.passi; risultato = r.risultato; via = 'assistente'; } } catch (er) { } }
    }
    return { classe: classe, passi: passi, risultato: risultato, risolta: !!(passi && passi.length), via: via };
  }

  /* ════════════════════════════════════════════════════════════════════
     4. GRAFICA 3D  (riusa BSILab3D + superficie)
     ════════════════════════════════════════════════════════════════════ */
  function scala(u) { /* rampa blu → verde-acqua → giallo → rosso in [0,1] */
    u = Math.max(0, Math.min(1, u));
    var st = [[0.10, 0.22, 0.45], [0.37, 0.92, 0.83], [0.98, 0.85, 0.30], [0.95, 0.40, 0.33]], n = st.length - 1, q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i;
    return [st[i][0] + (st[i + 1][0] - st[i][0]) * f, st[i][1] + (st[i + 1][1] - st[i][1]) * f, st[i][2] + (st[i + 1][2] - st[i][2]) * f];
  }
  function fmt(v) { if (!isFinite(v)) return '∞'; var a = Math.abs(v); return (a >= 1e-3 && a < 1e5) || v === 0 ? String(+v.toPrecision(5)) : v.toExponential(2); }

  function disegnaSuperficie(div, testo, R) {
    var L3 = g.BSILab3D, lab = F.calcolo && F.calcolo.lab3d;
    if (!L3 || !lab) { div.innerHTML = '<div class="anEs-nota">' + t('grafica 3D non disponibile', '3D graphics unavailable') + '</div>'; return; }
    R = R || 2;
    return L3.caricaThree().then(function () {
      var T = g.THREE, S = new L3.Scena(div, 0.72), N = 64, s;
      try { s = lab.superficie(testo, R, N); } catch (e) { div.innerHTML = '<div class="anEs-nota">⚠ ' + e.message + '</div>'; return; }
      var LL = 3, k = 2 * LL * 0.55 / (s.hi - s.lo || 1), z0 = (s.hi + s.lo) / 2, sc = LL / R;
      var Zs = function (z) { return Math.max(-LL * 0.62, Math.min(LL * 0.62, (z - z0) * k)); };
      var pos = [], col = [], idx = [], i, j;
      for (i = 0; i <= N; i++) for (j = 0; j <= N; j++) {
        var x = -LL + 2 * LL * i / N, y = -LL + 2 * LL * j / N, z = s.Z[i][j], zz = isFinite(z) ? Zs(z) : 0;
        pos.push(x, y, zz); var c = scala(isFinite(z) ? (z - s.lo) / (s.hi - s.lo || 1) : 0); col.push(c[0], c[1], c[2]);
      }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var a = i * (N + 1) + j, b = (i + 1) * (N + 1) + j;
        if ([s.Z[i][j], s.Z[i + 1][j], s.Z[i + 1][j + 1], s.Z[i][j + 1]].every(isFinite)) idx.push(a, b, b + 1, a, b + 1, a + 1);
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      geo.setIndex(idx); geo.computeVertexNormals();
      S.aggiungi(new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55, metalness: 0.05 })));
      S.aggiungi(new T.LineSegments(new T.WireframeGeometry(geo), new T.LineBasicMaterial({ color: 0x0b1a2a, transparent: true, opacity: 0.3 })));
      if (F.calcolo.multi) {
        try {
          var An = F.calcolo.multi.analizza(testo, [-R, R, -R, R]), COL = { minimo: 0x6bcfff, massimo: 0xff8a80, sella: 0xffd24a, indeciso: 0xc9d3df };
          An.critici.forEach(function (p) { if (!isFinite(p.z)) return; S.aggiungi(L3.sfera(T, 0.1, COL[p.tipo] || 0xffffff, p.x * sc, p.y * sc, Zs(p.z), true)); });
        } catch (e) { }
      }
      S.aggiungi(L3.assi(T, LL * 1.1, ['x', 'y', 'z'], 0.3));
      S.didascalia.textContent = 'z = ' + testo;
      S.inquadra(11, -0.9, 1.05);
      return S;
    });
  }

  function disegnaCampo(div, Mtxt, Ntxt, R) {
    var L3 = g.BSILab3D, C = g.BSIMatCAS || (F.calcolo && F.calcolo.cas);
    if (!L3 || !C) { div.innerHTML = '<div class="anEs-nota">' + t('grafica 3D non disponibile', '3D graphics unavailable') + '</div>'; return; }
    R = R || 2.2;
    return L3.caricaThree().then(function () {
      var T = g.THREE, S = new L3.Scena(div, 0.72);
      var P, Q; try { P = C.compila(C.leggi(Mtxt)); Q = C.compila(C.leggi(Ntxt)); } catch (e) { div.innerHTML = '<div class="anEs-nota">⚠ ' + e.message + '</div>'; return; }
      var n = 11, sc = 3 / R, mx = 0, campione = [];
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        var x = -R + 2 * R * i / (n - 1), y = -R + 2 * R * j / (n - 1), u, w;
        try { u = P({ x: x, y: y }); w = Q({ x: x, y: y }); } catch (e) { continue; }
        if (!isFinite(u) || !isFinite(w)) continue;
        var m = Math.hypot(u, w); mx = Math.max(mx, m); campione.push([x, y, u, w, m]);
      }
      var scalaV = mx > 0 ? 0.28 / mx : 0;
      campione.forEach(function (c) {
        var cc = scala(mx > 0 ? c[4] / mx : 0), col = (Math.round(cc[0] * 255) << 16) | (Math.round(cc[1] * 255) << 8) | Math.round(cc[2] * 255);
        var da = [c[0] * sc, c[1] * sc, 0], a = [da[0] + c[2] * scalaV * n, da[1] + c[3] * scalaV * n, 0];
        S.aggiungi(L3.freccia(T, da, a, col, true));
      });
      S.aggiungi(L3.assi(T, 3.2, ['x', 'y', ''], 0.3));
      S.didascalia.textContent = '(' + Mtxt + ', ' + Ntxt + ')';
      S.inquadra(9, -0.6, 0.35);
      return S;
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     5. INTERFACCIA
     ════════════════════════════════════════════════════════════════════ */
  var CSS = '.anEs-wrap{max-width:860px;margin:0 auto}' +
    '.anEs-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    '.anEs-tab{flex:1 1 auto;min-width:84px;padding:9px 8px;border-radius:12px;border:1px solid #2a3a52;background:#0f1d2e;color:#cfe0f2;font:600 .9rem system-ui,sans-serif;cursor:pointer}' +
    '.anEs-tab.on{border-color:#5eead4;background:linear-gradient(135deg,rgba(94,234,212,.2),rgba(124,111,255,.12));color:#fff}' +
    '.anEs-pane{display:none;margin:6px 0}.anEs-pane.on{display:block}' +
    '.anEs-area{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;border-radius:12px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:10px;font:500 .95rem ui-monospace,monospace}' +
    '.anEs-go{margin-top:8px;padding:11px 16px;border:0;border-radius:12px;background:linear-gradient(135deg,#5eead4,#7c6fff);color:#06121f;font:800 1rem system-ui,sans-serif;cursor:pointer}' +
    '.anEs-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.anEs-file{color:#cfe0f2;font:500 .9rem system-ui,sans-serif}' +
    '.anEs-prev{max-width:100%;max-height:230px;border-radius:12px;border:1px solid #2a3a52;margin-top:8px;display:block}' +
    '.anEs-cam{width:100%;max-height:300px;border-radius:12px;background:#000;display:none}' +
    '.anEs-prob{border:1px solid #243a55;border-radius:14px;padding:12px;margin:12px 0;background:#0c1a2b}' +
    '.anEs-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(94,234,212,.22),rgba(124,111,255,.14));color:#dff;font:700 .78rem system-ui,sans-serif;border:1px solid #2f6}' +
    '.anEs-num{font:800 1rem system-ui,sans-serif;color:#9fe7ff;margin-right:8px}' +
    '.anEs-metodo{color:#9fb1c6;font:500 .86rem system-ui,sans-serif;margin:6px 0}' +
    '.anEs-espr{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:8px;font:500 .92rem ui-monospace,monospace;margin:4px 0}' +
    '.anEs-solve{padding:8px 13px;border:0;border-radius:10px;background:#1f6feb;color:#fff;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.anEs-g3d{padding:8px 13px;border:1px solid #5eead4;border-radius:10px;background:transparent;color:#5eead4;font:700 .88rem system-ui,sans-serif;cursor:pointer}' +
    '.anEs-passo{border-left:3px solid #2f6feb;padding:6px 10px;margin:8px 0;background:#0a1828;border-radius:0 10px 10px 0}' +
    '.anEs-passo b.anEs-pt{display:block;color:#9fe7ff;font-size:.9rem;margin-bottom:3px}' +
    '.anEs-ris{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(94,234,212,.1);color:#eafff8;font-weight:600}' +
    '.anEs-nota{color:#9fb1c6;font:500 .86rem system-ui,sans-serif;margin:6px 0}' +
    '.anEs-out table{border-collapse:collapse;max-width:100%}.anEs-out td{padding:2px 8px;border-bottom:1px solid #1d2e44}' +
    '.anEs-scroll{overflow-x:auto}';

  function stile() { if (D.getElementById('anEs-css')) return; var s = D.createElement('style'); s.id = 'anEs-css'; s.textContent = CSS; D.head.appendChild(s); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function renderRisposta(out, espr, classe) {
    var r = risolviTesto(espr, classe), h = '';
    if (r.risolta) {
      h += '<div class="anEs-scroll">';
      r.passi.forEach(function (p) { h += '<div class="anEs-passo"><b class="anEs-pt">' + esc(p.titolo || '') + '</b>' + (p.html || '') + '</div>'; });
      h += '</div>';
      if (r.risultato) h += '<div class="anEs-ris">' + t('Risultato: ', 'Result: ') + esc(r.risultato) + '</div>';
    } else {
      h += '<div class="anEs-nota">' + t('Lo svolgimento esatto automatico non copre questa forma: chiedi a Spectra (apri la chat e incolla il problema) per la spiegazione narrata. Il tipo e il metodo qui sopra restano validi.',
        'The automatic exact solver does not cover this form: ask Spectra (open the chat and paste the problem) for the narrated explanation. The type and method above still hold.') + '</div>';
    }
    out.innerHTML = h;
  }

  function cartaProblema(cont, prob) {
    var cl = classifica(prob.testo);
    var carta = F.el('div', { 'class': 'anEs-prob' });
    carta.appendChild(F.el('div', {}, [
      F.el('span', { 'class': 'anEs-num', testo: '#' + prob.num }),
      F.el('span', { 'class': 'anEs-badge', testo: F.tt ? F.tt(cl.et) : cl.et[0] })
    ]));
    carta.appendChild(F.el('div', { 'class': 'anEs-metodo', testo: (F.tt ? F.tt(cl.metodo) : cl.metodo[0]) }));
    var suggEstremi = cl.id === 'estremi';
    carta.appendChild(F.el('div', { 'class': 'anEs-nota', testo: suggEstremi
      ? t('Funzione da ottimizzare (rivedi/correggi). Per gli estremi vincolati aggiungi « ; » e il vincolo, es. « x^2+y^2 ; x^2+y^2=1 ».', 'Function to optimise (review/fix). For constrained extrema add « ; » and the constraint, e.g. « x^2+y^2 ; x^2+y^2=1 ».')
      : t('Traccia (rivedi e correggi l’espressione prima di risolvere):', 'Trace (review and fix the expression before solving):') }));
    var espr = F.el('textarea', { 'class': 'anEs-espr', rows: 2 });
    espr.value = suggEstremi ? (estraiFunzione(prob.testo) || normalizza(prob.testo)) : normalizza(prob.testo);
    carta.appendChild(espr);
    var riga = F.el('div', { 'class': 'anEs-row' });
    var out = F.el('div', { 'class': 'anEs-out', style: 'width:100%;margin-top:6px' });
    var bSolve = F.el('button', { 'class': 'anEs-solve', type: 'button', testo: '▶ ' + t('Risolvi', 'Solve'), onclick: function () { renderRisposta(out, espr.value, cl); } });
    riga.appendChild(bSolve);
    if (cl.grafico !== 'nessuno') {
      var g3dDiv = F.el('div', { style: 'width:100%;margin-top:8px' });
      var bG = F.el('button', { 'class': 'anEs-g3d', type: 'button', testo: '📊 ' + t('Grafico 3D', '3D graph') });
      bG.addEventListener('click', function () {
        g3dDiv.innerHTML = '<div class="anEs-nota">' + t('disegno…', 'drawing…') + '</div>';
        if (cl.grafico === 'superficie') {
          var fx = estraiFunzione(espr.value); disegnaSuperficie(g3dDiv, fx || 'x^2 + y^2', 2);
        } else if (cl.grafico === 'campo') {
          var mn = estraiCampo(espr.value); disegnaCampo(g3dDiv, mn[0], mn[1], 2.2);
        }
      });
      riga.appendChild(bG);
      carta.appendChild(riga); carta.appendChild(out); carta.appendChild(g3dDiv);
    } else { carta.appendChild(riga); carta.appendChild(out); }
    cont.appendChild(carta);
  }

  /* estrazioni best-effort per il grafico: prendono la prima funzione/coppia
     plausibile dalla traccia; in mancanza, lasciano un default modificabile */
  function estraiFunzione(s) {
    var m = String(s).match(/f\s*\(\s*x\s*,\s*y\s*\)\s*=\s*([^;.\n]+)/i); if (m) return m[1].trim();
    m = String(s).match(/z\s*=\s*([^;.\n]+)/i); if (m) return m[1].trim();
    return null;
  }
  function estraiCampo(s) {
    var m = String(s).match(/([^,()]+)\s*dx\s*\+\s*([^,()]+)\s*dy/i);
    if (m) return [m[1].trim(), m[2].trim()];
    return ['-y', 'x'];
  }

  function costruisci(div) {
    stile();
    div.innerHTML = '';
    var wrap = F.el('div', { 'class': 'anEs-wrap' });

    /* ── pannello di ingresso: 4 metodi ── */
    var area = F.el('textarea', { 'class': 'anEs-area', id: 'anEsIn', placeholder: t('Scrivi o incolla qui la traccia dell’appello (anche più problemi numerati 1. 2. 3. …).', 'Type or paste the exam trace here (even several problems numbered 1. 2. 3. …).') });

    var tabs = F.el('div', { 'class': 'anEs-tabs' });
    var panes = {};
    var METODI = [
      ['scrivi', '✍️ ' + t('Scrittura', 'Typing')],
      ['pdf', '📄 PDF'],
      ['img', '🖼️ ' + t('Immagine', 'Image')],
      ['cam', '📷 ' + t('Fotocamera', 'Camera')]
    ];
    function mostra(id) {
      Object.keys(panes).forEach(function (k) { panes[k].pane.classList.toggle('on', k === id); panes[k].tab.classList.toggle('on', k === id); });
      if (id !== 'cam') fermaCamera();
    }
    METODI.forEach(function (m) {
      var tab = F.el('button', { 'class': 'anEs-tab', type: 'button', testo: m[1], onclick: function () { mostra(m[0]); } });
      var pane = F.el('div', { 'class': 'anEs-pane' });
      tabs.appendChild(tab); panes[m[0]] = { tab: tab, pane: pane };
    });

    /* scrittura */
    panes.scrivi.pane.appendChild(area);

    /* PDF */
    (function () {
      var p = panes.pdf.pane;
      p.appendChild(F.el('div', { 'class': 'anEs-nota', testo: t('Carica il PDF dell’appello: ne estraggo il testo (serve lo strato di testo; una scansione senza testo va fotografata).', 'Upload the exam PDF: I extract its text (a text layer is needed; a scan without text should be photographed).') }));
      var inp = F.el('input', { type: 'file', accept: 'application/pdf,.pdf', 'class': 'anEs-file' });
      var stato = F.el('div', { 'class': 'anEs-nota' });
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        if (!g.BSIDocumento) { stato.textContent = t('lettore PDF non disponibile', 'PDF reader unavailable'); return; }
        stato.textContent = t('leggo il PDF…', 'reading the PDF…');
        g.BSIDocumento.leggi(f).then(function (d) {
          if (d.errore) { stato.textContent = '⚠ ' + d.errore; return; }
          area.value = normalizza(d.testo || ''); mostra('scrivi');
          stato.textContent = t('testo estratto: rivedilo nella scheda Scrittura, poi «Analizza».', 'text extracted: review it in the Typing tab, then “Analyse”.');
        }).catch(function (e) { stato.textContent = '⚠ ' + e.message; });
      });
      p.appendChild(inp); p.appendChild(stato);
    })();

    /* Immagine */
    (function () {
      var p = panes.img.pane;
      p.appendChild(F.el('div', { 'class': 'anEs-nota', testo: t('Carica una foto della traccia. L’app mostra l’immagine: ricopia la traccia qui sotto (nella scheda Scrittura) oppure, se sei online, mandala a Spectra dalla chat per la trascrizione. L’OCR matematico affidabile richiede Spectra.', 'Upload a photo of the trace. The app shows the image: copy the trace below (in the Typing tab) or, if online, send it to Spectra in the chat for transcription. Reliable math OCR needs Spectra.') }));
      var inp = F.el('input', { type: 'file', accept: 'image/*', 'class': 'anEs-file' });
      var prev = F.el('img', { 'class': 'anEs-prev', alt: t('anteprima della traccia', 'trace preview'), style: 'display:none' });
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        var rd = new FileReader(); rd.onload = function () { prev.src = rd.result; prev.style.display = 'block'; }; rd.readAsDataURL(f);
      });
      p.appendChild(inp); p.appendChild(prev);
    })();

    /* Fotocamera dal vivo */
    var camStream = null, camVideo = null;
    function fermaCamera() { if (camStream) { try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) { } camStream = null; } if (camVideo) camVideo.style.display = 'none'; }
    (function () {
      var p = panes.cam.pane;
      p.appendChild(F.el('div', { 'class': 'anEs-nota', testo: t('Inquadra la traccia con la fotocamera e scatta: l’app ne cattura un fotogramma. Poi ricopia la traccia nella scheda Scrittura (o mandala a Spectra online).', 'Point the camera at the trace and capture a frame. Then copy the trace into the Typing tab (or send it to Spectra online).') }));
      var riga = F.el('div', { 'class': 'anEs-row' });
      var video = F.el('video', { 'class': 'anEs-cam', autoplay: '', playsinline: '', muted: '' }); camVideo = video;
      var prev = F.el('img', { 'class': 'anEs-prev', alt: t('fotogramma catturato', 'captured frame'), style: 'display:none' });
      var bAvvia = F.el('button', { 'class': 'anEs-solve', type: 'button', testo: '📷 ' + t('Attiva fotocamera', 'Start camera') });
      var bScatta = F.el('button', { 'class': 'anEs-g3d', type: 'button', testo: '◉ ' + t('Scatta', 'Capture'), style: 'display:none' });
      var stato = F.el('div', { 'class': 'anEs-nota' });
      bAvvia.addEventListener('click', function () {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { stato.textContent = t('Questo dispositivo/browser non dà la fotocamera dal vivo: usa «Immagine» per caricare una foto.', 'This device/browser has no live camera: use “Image” to upload a photo.'); return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) {
          camStream = st; video.srcObject = st; video.style.display = 'block'; bScatta.style.display = ''; stato.textContent = '';
        }).catch(function (e) { stato.textContent = t('Fotocamera non autorizzata o assente: usa «Immagine».', 'Camera not allowed or absent: use “Image”.'); });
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

    /* ── pulsante «Analizza» + risultati ── */
    var risultati = F.el('div', { id: 'anEsOut', style: 'margin-top:10px' });
    var bAnalizza = F.el('button', { 'class': 'anEs-go', id: 'anEsGo', type: 'button', testo: '🔎 ' + t('Analizza la traccia', 'Analyse the trace') });
    bAnalizza.addEventListener('click', function () {
      risultati.innerHTML = '';
      var probs = segmenta(area.value);
      if (!probs.length) { risultati.appendChild(F.el('div', { 'class': 'anEs-nota', testo: t('Scrivi o carica una traccia, poi premi «Analizza».', 'Type or load a trace, then press “Analyse”.') })); return; }
      risultati.appendChild(F.el('div', { 'class': 'anEs-nota', testo: t('Trovati ', 'Found ') + probs.length + t(' problemi. Per ciascuno: tipo, metodo, svolgimento e grafico 3D dove ha senso.', ' problems. For each: type, method, solution and 3D graph where it makes sense.') }));
      probs.forEach(function (pr) { cartaProblema(risultati, pr); });
    });
    wrap.appendChild(bAnalizza);
    wrap.appendChild(risultati);

    /* esempio precompilato (una traccia reale tipica), così la sezione non è vuota */
    area.value = '1. Determinare i massimi e minimi relativi della funzione f(x,y) = x^4 + y^4 - 4*x*y\n2. Calcolare l\'integrale doppio di f(x,y) = x*y sul dominio in forma polare\n3. Data la forma differenziale y dx + x dy, dire se è chiusa ed esatta e trovarne le primitive';

    div.appendChild(wrap);
  }

  /* ════════════════════════════════════════════════════════════════════
     6. REGISTRAZIONE SEZIONE + STRUMENTO IA
     ════════════════════════════════════════════════════════════════════ */
  F.sezione('sanalesame', {
    titolo: ['📐 Esame di Analisi', '📐 Calculus exam'],
    sotto: ['Porta la traccia di un appello di Analisi (scritta, da PDF, da foto o dalla fotocamera): la divido nei problemi, li classifico, li risolvo passo per passo e ne disegno il grafico 3D dove ha senso.',
      'Bring a Calculus exam trace (typed, from PDF, photo or camera): I split it into problems, classify them, solve them step by step and draw the 3D graph where it makes sense.'],
    schede: [{ nome: ['Esame', 'Exam'], costruisci: function (div) { costruisci(div); } }]
  });

  var STRUMENTO = {
    name: 'esame_analisi',
    description: 'Apre «Esame di Analisi» e analizza una traccia di Analisi Matematica: la divide nei singoli problemi, li classifica (serie numeriche e di funzioni, massimi/minimi anche vincolati con Lagrange, integrali doppi, forme differenziali, equazioni differenziali, sistemi lineari, limiti, studi di funzione, integrali) e li risolve passo per passo riusando il risolutore matematico dell\'app, con grafici 3D dove ha senso. Usalo quando l\'utente porta una traccia d\'esame di Analisi da svolgere o da capire.',
    parameters: {
      type: 'object',
      properties: {
        traccia: { type: 'string', description: 'Il testo della traccia, anche con più problemi numerati (1. 2. 3. …). Opzionale: se assente apre solo la sezione.' }
      },
      required: []
    },
    execute: function (a) {
      a = a || {};
      if (typeof g.goSection === 'function') g.goSection('sanalesame'); else if (F && F.apri) F.apri('sanalesame');
      if (!a.traccia) return Promise.resolve({ ok: true, aperto: 'sanalesame' });
      var probs = segmenta(a.traccia);
      var fuori = probs.map(function (pr) {
        var cl = classifica(pr.testo);
        var espr = cl.id === 'estremi' ? (estraiFunzione(pr.testo) || pr.testo) : pr.testo;
        var r = risolviTesto(espr, cl);
        var o = { numero: pr.num, tipo: cl.id, etichetta: cl.et[0], metodo: cl.metodo[0], risolto: r.risolta };
        if (r.risolta) { o.risultato = r.risultato || null; o.passi = r.passi.slice(0, 12).map(function (p) { return { titolo: p.titolo, html: (p.html || '').replace(/<[^>]+>/g, '').slice(0, 600) }; }); }
        return o;
      });
      /* riempie anche il campo della pagina */
      setTimeout(function () { try { var inp = D.getElementById('anEsIn'); if (inp) { inp.value = a.traccia; var go = D.getElementById('anEsGo'); if (go) go.click(); } } catch (e) { } }, 450);
      return Promise.resolve({ ok: true, aperto: 'sanalesame', problemi: fuori });
    }
  };
  function registra() { var Ts = g.BSI_AI_TOOLS; if (!Ts || !Ts.push) return false; if (!Ts.some(function (x) { return x.name === STRUMENTO.name; })) Ts.push(STRUMENTO); return true; }
  if (!registra()) { var kk = 0, ti = setInterval(function () { if (registra() || ++kk > 40) clearInterval(ti); }, 500); }

  /* ════════════════════════════════════════════════════════════════════
     7. EXPORT (per i banchi di prova)
     ════════════════════════════════════════════════════════════════════ */
  g.BSIAnalisiEsame = {
    CLASSI: CLASSI, ALTRO: ALTRO, classifica: classifica, segmenta: segmenta, normalizza: normalizza,
    lagrangeNum: lagrangeNum, parametrizza: parametrizza, parseVincolo: parseVincolo, risolviTesto: risolviTesto,
    estraiFunzione: estraiFunzione, estraiCampo: estraiCampo
  };
})(typeof window !== 'undefined' ? window : globalThis);
