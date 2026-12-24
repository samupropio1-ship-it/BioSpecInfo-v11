/* ═══════════════════════════════════════════════════════════════════════════
   bsi-mat-risolutore.js — il risolutore d'esame: lo SVOLGIMENTO, passo per passo
   BioSpecInfo · © Samuele Pio Provenzano

   Per ogni tipo di esercizio dei programmi di Istituzioni di Matematiche I
   e II (corso di laurea in Chimica) produce uno svolgimento come quello
   che si scrive all'esame: che cosa si fa, perche', con quale teorema, i
   conti intermedi e il risultato. I conti li fa il motore simbolico
   (bsi-mat-cas.js); qui c'e' la STRATEGIA e la spiegazione.

   Ogni risolutore restituisce { passi: [{ titolo, html }], risultato }.
   Dove un passaggio e' numerico (zeri di una funzione trascendente, una
   serie al caso critico) lo dice: lo svolgimento non finge un'esattezza
   che non ha.

   Tipi:  complessi · dominio · limite · studio di funzione · integrale
   indefinito (con i fratti semplici) · integrale definito e improprio ·
   Taylor · serie numeriche · serie di potenze · funzioni di due variabili ·
   massimi e minimi su un compatto · integrali doppi · forme differenziali
   e integrali curvilinei · equazioni differenziali (lineari del primo
   ordine, a variabili separabili, del secondo ordine a coefficienti
   costanti con il metodo di somiglianza, problemi di Cauchy).
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica, C0 = globale.BSIMatCAS;
  if (!F || !C0) return;
  var C = Object.create(C0);
  /* a ±∞ i decadimenti lenti (ln x/√x, −1/ln x) non sono «senza limite» ne' infiniti: se |f| continua a calare con segno fisso il limite e' 0 */
  C.limite = function (e, x, x0, lato, kmax) {
    var L = C0.limite(e, x, x0, lato, kmax);
    if (isFinite(x0) || isFinite(L.valore)) return L;
    var g = C0.funzione(e, x), y = [3, 6, 9, 12, 15].map(function (k) { return g((x0 > 0 ? 1 : -1) * Math.pow(10, k)); });
    if (y.every(function (v, i) { return isFinite(v) && v !== 0 && Math.sign(v) === Math.sign(y[0]) && (!i || Math.abs(v) < 0.9 * Math.abs(y[i - 1])); })) return { valore: 0, metodo: 'numerico' };
    return L;
  };
  var t = F.t;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function H(e) { return C.html(typeof e === 'string' ? C.leggi(e) : e); }
  function S(e) { return C.stampa(e); }
  var B = C.costruisci;

  /* ── numeri «belli»: frazioni, radici, multipli di π ──────────────────── */
  function quadratoLibero(N) { var a = 1, b = N; for (var k = Math.floor(Math.sqrt(N)); k > 1; k--) if (b % (k * k) === 0) { a *= k; b /= k * k; } return [a, b]; }
  function bello(v) {
    if (!isFinite(v)) return v > 0 ? '+∞' : v < 0 ? '−∞' : '∄';
    var s = v < 0 ? '−' : '', a = Math.abs(v);
    if (a < 1e-12) return '0';
    for (var d = 1; d <= 120; d++) { var n = Math.round(a * d); if (Math.abs(a - n / d) < 1e-9 * Math.max(1, a)) return s + (d === 1 ? n : n + '/' + d); }
    for (d = 1; d <= 12; d++) {
      var N = Math.round(a * a * d * d);
      if (N > 0 && N < 1e6 && Math.abs(a * d - Math.sqrt(N)) < 1e-9 * Math.max(1, a * d)) {
        var qr = quadratoLibero(N), num = (qr[0] === 1 ? '' : qr[0]) + '√' + qr[1];
        if (qr[1] === 1) continue;
        return s + (d === 1 ? num : (qr[0] === 1 ? '√' + qr[1] : num) + '/' + d);
      }
    }
    for (d = 1; d <= 12; d++) { var m = Math.round(a / Math.PI * d); if (m && Math.abs(a - m * Math.PI / d) < 1e-9) return s + (m === 1 ? '' : m) + 'π' + (d === 1 ? '' : '/' + d); }
    for (d = 1; d <= 12; d++) { var m2 = Math.round(a / (Math.PI * Math.PI) * d); if (m2 && Math.abs(a - m2 * Math.PI * Math.PI / d) < 1e-9) return s + (m2 === 1 ? '' : m2) + 'π²' + (d === 1 ? '' : '/' + d); }
    for (d = 1; d <= 64; d++) { var m3 = Math.round(a * Math.PI * d); if (m3 && Math.abs(a - m3 / (Math.PI * d)) < 1e-9) return s + m3 + '/' + (d === 1 ? 'π' : '(' + d + 'π)'); }
    var RAD = [2, 3, 5, 6, 7];
    for (var ri = 0; ri < RAD.length; ri++) for (d = 1; d <= 6; d++) for (var qq = -6; qq <= 6; qq++) { if (!qq) continue; var p0 = a * d - qq * Math.sqrt(RAD[ri]), pr = Math.round(p0); if (Math.abs(p0 - pr) < 1e-9 && pr !== 0) { var sgn = s && d === 1 ? -1 : 1, rad = (Math.abs(qq) === 1 ? '' : Math.abs(qq)) + '√' + RAD[ri], txt = (sgn * pr < 0 ? '−' : '') + Math.abs(pr) + (sgn * qq < 0 ? ' − ' : ' + ') + rad; return d === 1 ? txt : s + '(' + txt + ')/' + d; } }
    var la = Math.log(a); for (d = 1; d <= 6; d++) { var k = Math.round(la * d); if (k && Math.abs(la - k / d) < 5e-8) return s + (k === d ? 'e' : d === 1 && k > 0 && k < 10 ? 'e' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[k] : 'e^(' + (d === 1 ? k : k + '/' + d) + ')'); }
    return s + String(+a.toPrecision(7));
  }
  function belloNum(v) { /* come bello ma restituisce un numero «agganciato» */
    for (var d = 1; d <= 120; d++) { var n = Math.round(v * d); if (Math.abs(v - n / d) < 1e-8 * Math.max(1, Math.abs(v))) return n / d; }
    return v;
  }
  /* un numero come nodo esatto (frazione) per il motore simbolico */
  function nodo(v) { var q = belloNum(v); for (var d = 1; d <= 2000; d++) { var n = Math.round(q * d); if (Math.abs(q - n / d) < 1e-9 * Math.max(1, Math.abs(q))) return C.Q(n, d); } return C.num(v); }
  function intervallo(a, b, ca, cb) { return (ca ? '[' : '(') + bello(a) + ', ' + bello(b) + (cb ? ']' : ')'); }
  function nuovo() { var p = []; return { passi: p, passo: function (titolo, html) { p.push({ titolo: titolo, html: html }); } }; }
  function variabile(e, pref) { var vs = C.simboli(e); return vs.indexOf(pref || 'x') >= 0 ? (pref || 'x') : (vs[0] || pref || 'x'); }
  function val(e, amb) { return C.valuta(e, amb); }

  /* ════════════════════════════════════════════════════════════════════
     1. NUMERI COMPLESSI
     ════════════════════════════════════════════════════════════════════ */
  function cx() { return F.calcolo.complessi; }
  function argBello(th) { return bello(th); }
  function complessi(dati) {
    var R = nuovo(), K = cx();
    if (dati.tipo === 'forma') {
      var z = K.leggiZ(dati.z), r = Math.hypot(z[0], z[1]), th = Math.atan2(z[1], z[0]);
      R.passo(t('Forma algebrica', 'Algebraic form'), 'z = ' + esc(K.strZ(z)) + ' ⇒ Re z = ' + bello(z[0]) + ', Im z = ' + bello(z[1]));
      R.passo(t('Modulo', 'Modulus'), '|z| = √(a² + b²) = √(' + bello(z[0] * z[0]) + ' + ' + bello(z[1] * z[1]) + ') = <b>' + bello(r) + '</b>');
      R.passo(t('Argomento', 'Argument'), t('θ è l’angolo con cos θ = a/|z|, sin θ = b/|z| (attenzione al quadrante: arctg(b/a) vale solo se a > 0). ', 'θ is the angle with cos θ = a/|z|, sin θ = b/|z| (mind the quadrant: arctan(b/a) only works if a > 0). ') + 'θ = <b>' + argBello(th) + '</b>');
      R.passo(t('Forme trigonometrica ed esponenziale', 'Trigonometric and exponential forms'), 'z = ' + bello(r) + '·(cos(' + argBello(th) + ') + i·sin(' + argBello(th) + ')) = ' + bello(r) + '·e<sup>i' + argBello(th) + '</sup>');
      if (dati.n) {
        var rn = Math.pow(r, dati.n), thn = th * dati.n, zn = [rn * Math.cos(thn), rn * Math.sin(thn)];
        R.passo(t('Potenza (formula di De Moivre)', 'Power (De Moivre’s formula)'), 'zⁿ = |z|ⁿ·(cos nθ + i sin nθ) = ' + bello(rn) + '·(cos(' + argBello(thn) + ') + i sin(' + argBello(thn) + ')) = <b>' + esc(K.strZ(zn)) + '</b>');
        return { passi: R.passi, risultato: K.strZ(zn), valore: zn };
      }
      return { passi: R.passi, risultato: bello(r) + '·e^(i' + argBello(th) + ')', modulo: r, argomento: th };
    }
    if (dati.tipo === 'radici') {
      var w = K.leggiZ(dati.w), n = dati.n, rw = Math.hypot(w[0], w[1]), tw = Math.atan2(w[1], w[0]), rad = [];
      R.passo(t('Il numero in forma esponenziale', 'The number in exponential form'), 'w = ' + esc(K.strZ(w)) + ' = ' + bello(rw) + '·e<sup>i' + argBello(tw) + '</sup>');
      R.passo(t('Formula delle radici n-esime', 'n-th root formula'), 'z<sub>k</sub> = |w|<sup>1/n</sup>·e<sup>i(θ + 2kπ)/n</sup>, k = 0, …, n − 1: ' + t('sono n punti sul cerchio di raggio ', 'they are n points on the circle of radius ') + bello(Math.pow(rw, 1 / n)) + t(', ai vertici di un poligono regolare', ', at the vertices of a regular polygon'));
      var h = '<table class="bsiFX-tab"><tr><th>k</th><th>' + t('argomento', 'argument') + '</th><th>z<sub>k</sub></th></tr>';
      for (var k = 0; k < n; k++) { var a = (tw + 2 * k * Math.PI) / n, zk = [Math.pow(rw, 1 / n) * Math.cos(a), Math.pow(rw, 1 / n) * Math.sin(a)]; rad.push(zk); h += '<tr><td>' + k + '</td><td>' + argBello(a) + '</td><td class="bsiFX-num">' + esc(strZBello(zk)) + '</td></tr>'; }
      R.passo(t('Le radici', 'The roots'), h + '</table>');
      return { passi: R.passi, risultato: rad.map(strZBello).join('; '), radici: rad };
    }
    /* equazione di secondo grado a coefficienti reali */
    var A = dati.a, Bc = dati.b, Cc = dati.c, D = Bc * Bc - 4 * A * Cc;
    R.passo(t('Discriminante', 'Discriminant'), 'Δ = b² − 4ac = ' + bello(D));
    var sol;
    if (D >= 0) sol = [[(-Bc - Math.sqrt(D)) / (2 * A), 0], [(-Bc + Math.sqrt(D)) / (2 * A), 0]];
    else { sol = [[-Bc / (2 * A), -Math.sqrt(-D) / (2 * A)], [-Bc / (2 * A), Math.sqrt(-D) / (2 * A)]]; R.passo(t('Δ < 0: radici complesse coniugate', 'Δ < 0: complex conjugate roots'), '√Δ = i√' + bello(-D) + ' = ' + bello(Math.sqrt(-D)) + 'i'); }
    R.passo(t('Soluzioni', 'Solutions'), 'z = (−b ± √Δ)/(2a) ⇒ <b>' + sol.map(strZBello).join(' , ') + '</b>');
    return { passi: R.passi, risultato: sol.map(strZBello).join('; '), radici: sol };
  }
  function strZBello(z) {
    var re = Math.abs(z[0]) < 1e-12 ? 0 : z[0], im = Math.abs(z[1]) < 1e-12 ? 0 : z[1];
    if (!im) return bello(re);
    var bi = bello(Math.abs(im)), parteI = (bi === '1' ? '' : bi) + 'i';
    if (!re) return (im < 0 ? '−' : '') + parteI;
    return bello(re) + (im < 0 ? ' − ' : ' + ') + parteI;
  }

  /* ════════════════════════════════════════════════════════════════════
     2. DOMINIO
     ════════════════════════════════════════════════════════════════════ */
  function condizioni(e, x) {
    var out = [], visti = {};
    function add(espr, tipo, motivo) { var k = S(espr) + tipo; if (visti[k]) return; visti[k] = 1; out.push({ espr: espr, tipo: tipo, motivo: motivo }); }
    (function cerca(n) {
      if (n.t === '^' && C.dipende(n.a[0], x)) {
        var p = n.a[1];
        if (p.t === 'n') {
          var v = C.valuta(p), r = C.rationalizza(Math.abs(v), 64), pari = r && r[1] % 2 === 0;
          if (pari) add(n.a[0], v < 0 ? '>0' : '≥0', v < 0 ? t('radice di indice pari al denominatore', 'even-index root in a denominator') : t('radice di indice pari', 'even-index root'));
          else if (v < 0) add(n.a[0], '≠0', t('denominatore', 'denominator'));
          else if (!r) add(n.a[0], '>0', t('potenza a esponente irrazionale', 'power with an irrational exponent'));
        } else if (C.dipende(p, x)) add(n.a[0], '>0', t('base di una potenza a esponente variabile', 'base of a power with a variable exponent'));
      }
      if (n.t === 'f') {
        if (n.n === 'ln' || n.n === 'log') add(n.a[0], '>0', t('argomento del logaritmo', 'logarithm argument'));
        if (n.n === 'asin' || n.n === 'acos') add(n.a[0], '[-1,1]', t('argomento di arcoseno/arcocoseno', 'arcsine/arccosine argument'));
        if (n.n === 'tan') add(B.fn('cos', n.a[0]), '≠0', t('la tangente non esiste dove il coseno è nullo', 'tangent does not exist where cosine vanishes'));
      }
      if (n.a) n.a.forEach(cerca);
    })(e);
    return out;
  }
  var SIMB = { '≠0': '≠ 0', '≥0': '≥ 0', '>0': '> 0', '[-1,1]': '∈ [−1, 1]' };
  function dominio(testo, xv) {
    var e = C.leggi(testo), x = xv || variabile(e), f = C.funzione(e, x), R = nuovo(), cond = condizioni(e, x);
    R.passo(t('Condizioni di esistenza', 'Existence conditions'), cond.length ? '<ul style="margin:4px 0 0 18px;padding:0">' + cond.map(function (c) { return '<li>' + H(c.espr) + ' ' + SIMB[c.tipo] + ' <span style="color:#9fb1c6">(' + c.motivo + ')</span></li>'; }).join('') + '</ul>' : t('Nessuna: polinomi, esponenziali, seno, coseno, arcotangente e radici dispari sono definiti su tutto ℝ.', 'None: polynomials, exponentials, sine, cosine, arctangent and odd roots are defined on all of ℝ.'));
    var periodica = cond.some(function (c) { return c.espr.t === 'f' && c.espr.n === 'cos'; });
    /* la scansione: griglia fitta vicino all'origine, larga lontano */
    var U = 8, L = 1e4, N = 24000, xs = [];
    for (var i = 0; i <= N; i++) { var u = -U + 2 * U * i / N; xs.push(L * Math.sinh(u) / Math.sinh(U)); }
    /* «definita» = non NaN: un ±∞ da trabocco (x·e^(−x) per x → −∞) non toglie punti al dominio */
    var cg = cond.map(function (c) { return { tipo: c.tipo, g: C.funzione(c.espr, x), espr: c.espr }; });
    var def = function (v) { return !isNaN(f(v)) && cg.every(function (c) { var y = c.g(v); return isNaN(y) || (c.tipo === '>0' ? y > 0 : c.tipo === '≥0' ? y >= 0 : true); }); };
    var ok = xs.map(def);
    var tratti = [], ini = null;
    function bordo(a, b) { /* a dentro, b fuori (o viceversa): bisezione */ var fa = def(a); for (var k = 0; k < 80; k++) { var m = (a + b) / 2; if (def(m) === fa) a = m; else b = m; } return belloNum((a + b) / 2); }
    for (i = 0; i <= N; i++) {
      if (ok[i] && ini === null) ini = i === 0 ? -Infinity : bordo(xs[i], xs[i - 1]);
      if (!ok[i] && ini !== null) { tratti.push([ini, bordo(xs[i - 1], xs[i])]); ini = null; }
    }
    if (ini !== null) tratti.push([ini, Infinity]);
    /* punti isolati esclusi: gli zeri delle quantita' «≠ 0» */
    var esclusi = [];
    cond.filter(function (c) { return c.tipo === '≠0' || c.tipo === '>0'; }).forEach(function (c) {
      var g = C.funzione(c.espr, x), cp = C.coeffPolinomio(c.espr, x), z = [];
      if (cp && cp.length > 1) z = C.radiciPolinomio(cp).filter(function (r) { return !r.im; }).map(function (r) { return r.re; });
      else z = zeriTutti(c.espr, x, -50, 50);
      z.forEach(function (v) { v = belloNum(v); if (!esclusi.some(function (w) { return Math.abs(w - v) < 1e-9; })) esclusi.push(v); });
    });
    esclusi.sort(function (a, b) { return a - b; });
    /* spezza i tratti nei punti esclusi */
    var pezzi = [];
    tratti.forEach(function (tr) {
      var cur = tr[0];
      esclusi.forEach(function (p) { if (p > cur + 1e-9 * (1 + Math.abs(p)) && p < tr[1] - 1e-9 * (1 + Math.abs(p))) { pezzi.push([cur, p, true]); cur = p; } });
      pezzi.push([cur, tr[1], false]);
    });
    var chiuso = function (v, dentro) {
      if (!isFinite(v) || esclusi.some(function (p) { return Math.abs(p - v) < 1e-9 * (1 + Math.abs(v)); })) return false;
      if (cg.some(function (c) { return c.tipo === '>0' && Math.abs(c.g(v)) < 1e-9; })) return false;
      /* agli estremi irrazionali (±√2 per √(x² − 2)) f(v) puo' essere NaN per l'arrotondamento: si guarda un soffio piu' dentro */
      return isFinite(f(v)) || isFinite(f(v + dentro * 1e-12 * (1 + Math.abs(v))));
    };
    pezzi = pezzi.filter(function (p) { return p[1] - p[0] > 1e-12 || !isFinite(p[1] - p[0]); });
    /* seno, coseno e tangente danno infiniti pezzi: si elencano quelli di [−2π, 2π] e lo si dice */
    var trig = pezzi.length > 8 && cg.some(function (c) { return oscilla(c.espr); });
    if (trig) { pezzi = pezzi.map(function (p) { return [Math.max(p[0], -2 * Math.PI), Math.min(p[1], 2 * Math.PI), p[2]]; }).filter(function (p) { return p[1] - p[0] > 1e-9; }); esclusi = esclusi.filter(function (p) { return Math.abs(p) <= 2 * Math.PI + 1e-9; }); }
    var str = pezzi.map(function (p) { return intervallo(p[0], p[1], chiuso(p[0], 1), chiuso(p[1], -1)); });
    var dom = str.length === 1 && str[0] === '(−∞, +∞)' ? 'ℝ' : str.join(' ∪ ') || '∅';
    if (trig) dom += ' ' + t('(elenco limitato a [−2π, 2π]: la funzione contiene seno, coseno o tangente e fuori di lì la struttura continua)', '(list restricted to [−2π, 2π]: the function contains sine, cosine or tangent and the pattern continues outside)');
    else if (periodica) dom += ' ' + t('(e, per la tangente, x ≠ π/2 + kπ: l’elenco qui sopra vale nell’intervallo esaminato)', '(and, for the tangent, x ≠ π/2 + kπ: the list above holds in the examined range)');
    R.passo(t('Risoluzione delle condizioni', 'Solving the conditions'), t('Si risolvono le disequazioni e si fa l’intersezione (tutte devono valere insieme). ', 'Solve the inequalities and intersect them (all must hold together). ') + (esclusi.length ? t('Punti esclusi: ', 'Excluded points: ') + esclusi.map(bello).join(', ') + '. ' : '') + '<br>D = <b>' + esc(dom) + '</b>');
    return { passi: R.passi, risultato: dom, intervalli: pezzi, esclusi: esclusi, condizioni: cond };
  }

  /* ════════════════════════════════════════════════════════════════════
     3. LIMITI, CON LA FORMA INDETERMINATA E IL METODO
     ════════════════════════════════════════════════════════════════════ */
  function frazione(e) {
    if (e.t !== '*' && !(e.t === '^' && e.a[1].t === 'n' && C.valuta(e.a[1]) < 0)) return null;
    var fatt = e.t === '*' ? e.a : [e], num = [], den = [];
    fatt.forEach(function (f) { if (f.t === '^' && f.a[1].t === 'n' && C.valuta(f.a[1]) < 0) den.push(C.semplifica(B.pow(f.a[0], nodo(-C.valuta(f.a[1]))))); else num.push(f); });
    if (!den.length) return null;
    return { N: C.semplifica(num.length ? B.mul.apply(null, num) : C.Q(1)), D: C.semplifica(B.mul.apply(null, den)) };
  }
  /* gli zeri reali di un'espressione: con le radici del numeratore se e' razionale (senza limiti di intervallo),
     altrimenti (scartando gli zeri finti da trabocco verso lo 0, come e^x per x → −∞) per cambio di segno fra lo e hi, piu' gli zeri dove la funzione tocca l'asse senza attraversarlo */
  function oscilla(e) { return /(^|[^a-z])(sin|cos|tan)\(/.test(S(e)); }
  function zeriTutti(e, x, lo, hi) {
    var g = C.funzione(e, x), fr = frazione(e), cp = C.coeffPolinomio(fr ? fr.N : e, x), z;
    if (cp && (!fr || C.coeffPolinomio(fr.D, x))) z = cp.length > 1 ? C.radiciPolinomio(cp).filter(function (r) { return !r.im; }).map(function (r) { return r.re; }) : [];
    else {
      z = C.zeri(g, lo, hi, 20000);
      if (!oscilla(e)) z = z.concat(C.zeri(g, -2000, lo, 20000), C.zeri(g, hi, 2000, 20000));
      try { var dg = C.funzione(C.deriva(e, x), x); z = z.concat(C.zeri(dg, lo, hi, 20000).filter(function (v) { return Math.abs(g(v)) < 1e-10; })); } catch (err) { }
    }
    z = z.map(belloNum).filter(function (v) { return isFinite(g(v)) && !(g(v) === 0 && g(v - 1e-3) === 0 && g(v + 1e-3) === 0); }).sort(function (a, b) { return a - b; });
    return z.filter(function (v, i) { return !i || Math.abs(v - z[i - 1]) > 1e-7 * (1 + Math.abs(v)); });
  }
  function termineGuida(s, x0, x) {
    for (var k = 0; k < s.length; k++) if (Math.abs(s[k]) > 1e-10) return { k: k, a: s[k], testo: monomio(s[k], k, x0, x) };
    return null;
  }
  function monomio(a, k, x0, x) {
    var base = x0 === 0 ? x : '(' + x + (x0 > 0 ? ' − ' + bello(x0) : ' + ' + bello(-x0)) + ')';
    if (a < 0 && k > 0) return '−' + monomio(-a, k, x0, x);
    var c = bello(a); if (k === 0) return c;
    var pot = k === 1 ? base : base + String(k).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('');
    return (c === '1' ? '' : c === '−1' ? '−' : (/[\/ ]/.test(c) ? '(' + c + ')' : c) + '·') + pot;
  }
  /* lim a +∞ passando per ln|f| (niente overflow) con estrapolazione di Richardson in 1/x; due griglie diverse devono concordare */
  function limiteLog(e, x) {
    try {
      var L = logValutatore(e, x), g = function (k) { var q = L(k); return q.s * Math.exp(q.l); };
      var prova = function (base) { var y = [], j; for (j = 4; j <= 11; j++) y.push(g(base * Math.pow(2, j))); if (!y.every(isFinite)) return NaN; var z = y.slice(1).map(function (v, i) { return 2 * v - y[i]; }), w = z.slice(1).map(function (v, i) { return (4 * v - z[i]) / 3; }), n = w.length; return Math.abs(w[n - 1] - w[n - 2]) < 2e-6 * (1 + Math.abs(w[n - 1])) ? w[n - 1] : NaN; };
      var a = prova(1), b = prova(1.37); if (!(Math.abs(a - b) < 1e-5 * (1 + Math.abs(a)))) return null;
      if (Math.abs(a) < 1e-7) return 0;
      var ln = Math.log(Math.abs(a)); for (var d = 1; d <= 6; d++) { var n = Math.round(ln * d); if (n && Math.abs(ln - n / d) < 3e-6) return Math.sign(a) * Math.exp(n / d); }
      return +a.toPrecision(6) === Math.round(a) ? Math.round(a) : belloNum(+a.toPrecision(7));
    } catch (err) { return null; }
  }
  function limite(testo, x0testo, opz) {
    var e = C.leggi(testo), x = variabile(e), R = nuovo();
    var x0 = /^\s*[+]?(∞|inf|\+inf|infinito)\s*$/i.test(x0testo) ? Infinity : /^\s*-\s*(∞|inf|infinito)\s*$/i.test(x0testo) ? -Infinity : C.valuta(C.leggi(String(x0testo)));
    var lato = opz && opz.lato, f = C.funzione(e, x), r = C.limite(e, x, x0, lato), fr = frazione(e);
    if (x0 === Infinity && isNaN(r.valore)) { var lv = limiteLog(e, x); if (lv !== null) { r = { valore: lv, metodo: 'numerico' }; } }
    var fx0 = isFinite(x0) ? f(x0) : NaN, dove = isFinite(x0) ? bello(x0) : (x0 > 0 ? '+∞' : '−∞');
    if (isFinite(x0) && isFinite(fx0) && Math.abs(f(x0 + 1e-7) - fx0) < 1e-4 * (1 + Math.abs(fx0)) && Math.abs(f(x0 - 1e-7) - fx0) < 1e-4 * (1 + Math.abs(fx0))) {
      R.passo(t('Sostituzione diretta', 'Direct substitution'), t('La funzione è continua in ', 'The function is continuous at ') + dove + t(': il limite è il valore della funzione. ', ': the limit is the function value. ') + 'f(' + dove + ') = <b>' + bello(fx0) + '</b>');
      return { passi: R.passi, risultato: bello(fx0), valore: fx0 };
    }
    if (isFinite(x0) && fr) {
      var N0 = C.funzione(fr.N, x)(x0), D0 = C.funzione(fr.D, x)(x0);
      R.passo(t('Forma del limite', 'Form of the limit'), t('Numeratore N(x) = ', 'Numerator N(x) = ') + H(fr.N) + ' → ' + bello(N0) + '; ' + t('denominatore D(x) = ', 'denominator D(x) = ') + H(fr.D) + ' → ' + bello(D0) + (Math.abs(N0) < 1e-12 && Math.abs(D0) < 1e-12 ? ' ⇒ <b>' + t('forma indeterminata 0/0', 'indeterminate form 0/0') + '</b>' : ''));
      try {
        var sN = C.serie(fr.N, x, x0, 10), sD = C.serie(fr.D, x, x0, 10), gN = termineGuida(sN, x0, x), gD = termineGuida(sD, x0, x);
        if (gN && gD && (gN.k > 0 || gD.k > 0)) {
          R.passo(t('Sviluppi di Taylor (resto di Peano)', 'Taylor expansions (Peano remainder)'), 'N(x) = ' + esc(gN.testo) + ' + o(' + esc(monomio(1, gN.k || 1, x0, x)) + ')<br>D(x) = ' + esc(gD.testo) + ' + o(' + esc(monomio(1, gD.k || 1, x0, x)) + ')<br>' +
            t('Si confrontano gli ordini di infinitesimo: ', 'Compare the orders of the infinitesimals: ') + 'N ' + t('di ordine ', 'of order ') + gN.k + ', D ' + t('di ordine ', 'of order ') + gD.k + '.');
          var concl = gN.k > gD.k ? t('N è di ordine superiore: il limite è 0.', 'N has higher order: the limit is 0.') : gN.k === gD.k ? t('Stesso ordine: il limite è il rapporto dei coefficienti ', 'Same order: the limit is the ratio of the coefficients ') + (Math.abs(gD.a - 1) < 1e-12 ? bello(gN.a) : bello(gN.a) + ' : ' + bello(gD.a) + ' = ' + bello(belloNum(gN.a / gD.a))) + '.' : t('D è di ordine superiore: il limite è infinito, con il segno che dipende dal lato.', 'D has higher order: the limit is infinite, with a sign depending on the side.');
          R.passo(t('Conclusione', 'Conclusion'), concl);
        } else if (gN && gD && Math.abs(D0) < 1e-12) {
          R.passo(t('Forma c/0', 'Form c/0'), t('Il numeratore tende a ', 'The numerator tends to ') + bello(N0) + t(' ≠ 0 e il denominatore a 0: il limite è infinito; il segno si legge dal segno del denominatore a destra e a sinistra.', ' ≠ 0 and the denominator to 0: the limit is infinite; its sign comes from the sign of the denominator on each side.'));
        }
      } catch (err) {
        R.passo(t('Metodo', 'Method'), t('Gli sviluppi in serie non esistono in questo punto (radici, logaritmi in 0): si procede con i limiti notevoli e il confronto, qui calcolato numericamente.', 'Series expansions do not exist at this point (roots, logarithms at 0): proceed with standard limits and comparison, computed numerically here.'));
      }
    } else if (!isFinite(x0) && fr) {
      var cN = C.coeffPolinomio(fr.N, x), cD = C.coeffPolinomio(fr.D, x);
      if (cN && cD) {
        var gn = cN.length - 1, gd = cD.length - 1;
        R.passo(t('Rapporto di polinomi a ∞', 'Ratio of polynomials at ∞'), t('Si raccoglie la potenza più alta: conta solo il rapporto dei termini di grado massimo. ', 'Factor out the highest power: only the ratio of the leading terms matters. ') + t('Grado di N = ', 'Degree of N = ') + gn + ', ' + t('grado di D = ', 'degree of D = ') + gd + '. ' +
          (gn < gd ? t('Grado del numeratore minore: limite 0.', 'Lower numerator degree: limit 0.') : gn === gd ? t('Gradi uguali: limite = rapporto dei coefficienti direttori = ', 'Equal degrees: limit = ratio of leading coefficients = ') + bello(cN[gn]) + '/' + bello(cD[gd]) + '.' : t('Grado del numeratore maggiore: limite infinito (segno dai coefficienti direttori e dal verso).', 'Higher numerator degree: infinite limit (sign from the leading coefficients and the direction).')));
      } else R.passo(t('Gerarchia degli infiniti', 'Hierarchy of infinities'), t('A ±∞: logaritmi ≪ potenze ≪ esponenziali ≪ fattoriali. Il termine che domina numeratore e denominatore decide il limite.', 'At ±∞: logarithms ≪ powers ≪ exponentials ≪ factorials. The dominant term of numerator and denominator decides the limit.'));
    } else if (e.t === '^' && C.dipende(e.a[1], x)) {
      var g = C.semplifica(B.mul(e.a[1], B.fn('ln', e.a[0]))), rg = C.limite(g, x, x0, lato); var esponente = rg.valore;
      R.passo(t('Forma esponenziale', 'Exponential form'), t('Si scrive f = e^(g·ln b): ', 'Write f = e^(g·ln b): ') + H(e) + ' = e<sup>' + H(g) + '</sup>. ' + t('Basta il limite dell’esponente: ', 'The exponent limit is enough: ') + bello(rg.valore) + ' ⇒ ' + t('limite = e^(', 'limit = e^(') + bello(rg.valore) + ')');
    }
    var ris;
    if (typeof esponente === 'number' && isFinite(esponente) && Math.abs(Math.exp(esponente) - r.valore) < 1e-5 * (1 + Math.abs(r.valore))) { r.valore = Math.exp(esponente); }
    if (isNaN(r.valore) && r.sinistro !== undefined) { ris = t('non esiste (sinistro ', 'does not exist (left ') + bello(r.sinistro) + t(', destro ', ', right ') + bello(r.destro) + ')'; }
    else ris = isNaN(r.valore) ? t('non esiste', 'does not exist') : bello(r.valore);
    R.passo(t('Risultato', 'Result'), 'lim<sub>' + x + '→' + dove + (lato === '+' || r.lato === '+' ? '⁺' : lato === '-' || r.lato === '-' ? '⁻' : '') + '</sub> ' + H(e) + ' = <b>' + esc(ris) + '</b>' + (r.metodo === 'numerico' ? ' <span style="color:#9fb1c6">(' + t('valore confermato numericamente', 'value confirmed numerically') + ')</span>' : ''));
    return { passi: R.passi, risultato: ris, valore: r.valore, sinistro: r.sinistro, destro: r.destro };
  }

  /* ════════════════════════════════════════════════════════════════════
     4. STUDIO DI FUNZIONE COMPLETO
     ════════════════════════════════════════════════════════════════════ */
  function segnoIntervalli(g, punti, a, b) {
    var p = [a].concat(punti.filter(function (v) { return v > a && v < b; }), [b]), out = [];
    for (var i = 0; i < p.length - 1; i++) {
      var lo = p[i], hi = p[i + 1], prove = !isFinite(lo) && !isFinite(hi) ? [0, 0.7, -1.3, 5] : !isFinite(lo) ? [hi - 1 - Math.abs(hi), hi - 0.3, hi - 0.01] : !isFinite(hi) ? [lo + 1 + Math.abs(lo), lo + 0.3, lo + 0.01] : [(lo + hi) / 2, lo + (hi - lo) * 0.3, lo + (hi - lo) * 0.8];
      var m = prove.filter(function (q) { return isFinite(g(q)) && g(q) !== 0; })[0]; if (m === undefined) m = prove[0];
      var v = g(m);
      if (hi - lo < 1e-7 * (1 + Math.abs(isFinite(lo) ? lo : 0))) continue; /* due punti che coincidono a meno dell'arrotondamento */
      out.push({ a: lo, b: hi, m: m, segno: v > 0 ? '+' : v < 0 ? '−' : '0' });
    }
    return out;
  }
  function tabellaSegni(righe) {
    return '<table class="bsiFX-tab" style="width:auto">' + righe.map(function (r) { return '<tr><td>' + intervallo(r.a, r.b, false, false) + '</td><td style="text-align:center;font-weight:800;color:' + (r.segno === '+' ? '#5eead4' : '#ff8a80') + '">' + r.segno + '</td>' + (r.extra ? '<td>' + r.extra + '</td>' : '') + '</tr>'; }).join('') + '</table>';
  }
  /* per una funzione razionale N/D le derivate si scrivono come Aₖ/Dᵏ⁺¹, con i numeratori espansi:
     f′ = (N′D − ND′)/D², f″ = (A₁′D − 2A₁D′)/D³ (si semplifica un fattore D) */
  function derivateRazionali(e, x) {
    var fr = frazione(e); if (!fr) return null;
    var N = fr.N, D = C.espandi(fr.D);
    if (!C.coeffPolinomio(N, x) || !C.coeffPolinomio(D, x)) return null;
    var dD = C.deriva(D, x);
    var A1 = C.espandi(C.semplifica(B.sub(B.mul(C.deriva(N, x), D), B.mul(N, dD))));
    var A2 = C.espandi(C.semplifica(B.sub(B.mul(C.deriva(A1, x), D), B.mul(C.Q(2), A1, dD))));
    var Ds = S(D), den = function (k) { return (/\s/.test(Ds) ? '(' + Ds + ')' : Ds) + '⁰¹²³⁴⁵⁶⁷⁸⁹'[k]; };
    return { d1: '(' + S(A1) + ')/' + den(2), d2: '(' + S(A2) + ')/' + den(3), A1: A1, A2: A2 };
  }
  function studio(testo) {
    var e = C.leggi(testo), x = variabile(e), f = C.funzione(e, x), R = nuovo();
    var D = dominio(testo, x);
    R.passo(t('1. Dominio', '1. Domain'), D.passi.map(function (p) { return p.html; }).join('<br>'));
    var vals = [0.13, 0.31, 0.7, 1.3, 2.1, 3.7, 5.3, 12.9].map(function (v) { return [f(v), f(-v)]; }).filter(function (p) { return isFinite(p[0]) || isFinite(p[1]); });
    var pari = vals.length && vals.every(function (p) { return Math.abs(p[0] - p[1]) < 1e-9 * (1 + Math.abs(p[0])); }), disp = vals.length && vals.every(function (p) { return Math.abs(p[0] + p[1]) < 1e-9 * (1 + Math.abs(p[0])); });
    R.passo(t('2. Simmetrie', '2. Symmetry'), pari ? t('f(−x) = f(x): <b>pari</b>, grafico simmetrico rispetto all’asse y.', 'f(−x) = f(x): <b>even</b>, graph symmetric about the y axis.') : disp ? t('f(−x) = −f(x): <b>dispari</b>, simmetrico rispetto all’origine.', 'f(−x) = −f(x): <b>odd</b>, symmetric about the origin.') : t('Né pari né dispari.', 'Neither even nor odd.'));
    var estr = D.intervalli.reduce(function (a, p) { return a.concat([p[0], p[1]]); }, []).filter(isFinite);
    var lo = estr.length ? Math.min.apply(null, estr) - 10 : -10, hi = estr.length ? Math.max.apply(null, estr) + 10 : 10;
    /* con seno, coseno o tangente gli zeri sono infiniti: lo studio si fa (e si dichiara) su [−2π, 2π] */
    var osc = oscilla(e), LO = -Infinity, HI = Infinity;
    if (osc) { LO = Math.max(lo, -2 * Math.PI); HI = Math.min(hi, 2 * Math.PI); lo = LO - 1e-3; hi = HI + 1e-3; }
    var zeri = zeriTutti(e, x, lo, hi), f0 = f(0);
    R.passo(t('3. Intersezioni con gli assi', '3. Intercepts'), (isFinite(f0) ? t('Asse y: f(0) = ', 'y axis: f(0) = ') + bello(f0) + '. ' : t('x = 0 non è nel dominio. ', 'x = 0 is not in the domain. ')) + t('Asse x (f(x) = 0): ', 'x axis (f(x) = 0): ') + (zeri.length ? 'x = ' + zeri.map(bello).join(', ') : t('nessuna', 'none')) + (osc ? t(' — la funzione contiene seno, coseno o tangente: da qui in poi l’esame è limitato a [−2π, 2π]', ' — the function contains sine, cosine or tangent: from here on the analysis is restricted to [−2π, 2π]') : ''));
    var rotture = D.intervalli.reduce(function (a, p) { return a.concat([p[0], p[1]]); }, []).filter(isFinite);
    var punti = zeri.concat(rotture).sort(function (a, b) { return a - b; });
    var sg = segnoIntervalli(f, punti, LO, HI).filter(function (s) { return isFinite(f(s.m)); });
    R.passo(t('4. Segno', '4. Sign'), tabellaSegni(sg));
    /* limiti agli estremi e asintoti */
    var lim = [], asint = [];
    D.intervalli.forEach(function (p) {
      [[p[0], '+'], [p[1], '-']].forEach(function (q) {
        var v = q[0];
        if (!isFinite(v)) { var L = C.limite(e, x, v); lim.push('lim<sub>x→' + (v > 0 ? '+∞' : '−∞') + '</sub> f = ' + bello(L.valore)); if (isFinite(L.valore)) asint.push(t('orizzontale y = ', 'horizontal y = ') + bello(L.valore) + (v > 0 ? t(' a +∞', ' at +∞') : t(' a −∞', ' at −∞'))); else if (Math.abs(L.valore) === Infinity) { var m = C.aggancia(C.limite(C.semplifica(B.div(e, C.simbolo(x))), x, v).valore); if (isFinite(m) && m !== 0) { var qq = C.aggancia(C.limite(C.semplifica(B.sub(e, B.mul(C.num(m), C.simbolo(x)))), x, v, null, 9).valore); if (isFinite(qq)) asint.push(t('obliquo y = ', 'oblique y = ') + (m === 1 ? '' : bello(m)) + 'x' + (qq ? (qq > 0 ? ' + ' : ' − ') + bello(Math.abs(qq)) : '') + (v > 0 ? t(' a +∞', ' at +∞') : t(' a −∞', ' at −∞'))); } } return; }
        if (isFinite(f(v)) && D.esclusi.every(function (w) { return Math.abs(w - v) > 1e-9; })) return;
        var L2 = C.limite(e, x, v, q[1]);
        lim.push('lim<sub>x→' + bello(v) + (q[1] === '+' ? '⁺' : '⁻') + '</sub> f = ' + bello(L2.valore));
        if (Math.abs(L2.valore) === Infinity && asint.indexOf(t('verticale x = ', 'vertical x = ') + bello(v)) < 0) asint.push(t('verticale x = ', 'vertical x = ') + bello(v));
      });
    });
    R.passo(t('5. Limiti agli estremi del dominio', '5. Limits at the domain endpoints'), lim.join('<br>') || '—');
    R.passo(t('6. Asintoti', '6. Asymptotes'), asint.join('<br>') || t('nessuno', 'none'));
    var d1 = C.deriva(e, x), f1 = C.funzione(d1, x), nulla = function (g) { return [0.137, 0.71, 1.83, 3.3, 7.7, 13.1, -0.137, -0.71, -1.83, -3.3, -7.7, -13.1].every(function (v) { return !isFinite(g(v)) || Math.abs(g(v)) < 1e-12; }); }, crit = nulla(f1) ? [] : zeriTutti(d1, x, lo, hi).filter(function (v) { return isFinite(f(v)); }), DR = derivateRazionali(e, x);
    /* i punti del dominio dove f′ non esiste (|x| in 0, x^(2/3) in 0): anche li' puo' esserci un estremo */
    var angoli = [];
    (function cerca(q) { if (q.t === 'f' && q.n === 'abs') angoli = angoli.concat(zeriTutti(q.a[0], x, lo, hi)); (q.a || []).forEach(cerca); })(e);
    condizioni(d1, x).forEach(function (c) { if (c.tipo !== '[-1,1]') angoli = angoli.concat(zeriTutti(c.espr, x, lo, hi)); });
    angoli = angoli.sort(function (a, b) { return a - b; }).filter(function (v, i, arr) { return (!i || Math.abs(v - arr[i - 1]) > 1e-7) && isFinite(f(v)) && isFinite(f(v - 1e-6)) && isFinite(f(v + 1e-6)) && Math.abs(f(v + 1e-9) - f(v - 1e-9)) < 1e-2 && !isFinite(f1(v)) && crit.indexOf(v) < 0; });
    if (DR) { var cp1 = C.coeffPolinomio(DR.A1, x); if (cp1 && cp1.length > 1) crit = C.radiciPolinomio(cp1).filter(function (z) { return !z.im; }).map(function (z) { return belloNum(z.re); }).filter(function (v, i, arr) { return arr.indexOf(v) === i && isFinite(f(v)); }); }
    var mon = segnoIntervalli(f1, crit.concat(rotture, angoli).sort(function (a, b) { return a - b; }), LO, HI).filter(function (s) { return isFinite(f(s.m)); });
    mon.forEach(function (s) { s.extra = s.segno === '+' ? t('f crescente ↗', 'f increasing ↗') : s.segno === '0' ? t('f costante', 'f constant') : t('f decrescente ↘', 'f decreasing ↘'); });
    var estremi = crit.filter(function (c) { return isFinite(f(c)); }).map(function (c) { var a = f1(c - 1e-5), b = f1(c + 1e-5); return { x: c, y: f(c), tipo: a > 0 && b < 0 ? 'max' : a < 0 && b > 0 ? 'min' : 'flesso a tangente orizzontale' }; });
    angoli.forEach(function (c) { var a = f(c - 1e-6) - f(c), b = f(c + 1e-6) - f(c); if (a * b > 0) estremi.push({ x: c, y: f(c), tipo: a > 0 ? 'min' : 'max' }); });
    R.passo(t('7. Derivata prima e monotonia', '7. First derivative and monotonicity'), "f′(x) = " + (DR ? esc(DR.d1) + t(' (regola del quoziente, numeratore sviluppato)', ' (quotient rule, numerator expanded)') : H(d1)) + '<br>' + t('Punti critici (f′ = 0): ', 'Critical points (f′ = 0): ') + (crit.length ? crit.map(bello).join(', ') : '—') + (angoli.length ? t('; punti in cui f′ non esiste: ', '; points where f′ does not exist: ') + angoli.map(bello).join(', ') : '') + '<br>' + tabellaSegni(mon) +
      (estremi.length ? estremi.map(function (p) { return (p.tipo === 'max' ? t('massimo relativo', 'local maximum') : p.tipo === 'min' ? t('minimo relativo', 'local minimum') : t('flesso a tangente orizzontale', 'stationary inflection')) + ' in (' + bello(p.x) + ', ' + bello(p.y) + ')'; }).join('<br>') : ''));
    var d2 = C.deriva(d1, x), f2 = C.funzione(d2, x), piatta = nulla(f2), z2 = piatta ? [] : zeriTutti(DR ? DR.A2 : d2, x, lo, hi).filter(function (v) { return isFinite(f(v)); });
    /* un flesso e' uno zero di f″ dove f″ cambia segno: x⁴ ha f″(0) = 0 ma non ha flessi */
    var fl = z2.filter(function (c, i) { var dd = Math.min(1e-3 * (1 + Math.abs(c)), (i ? c - z2[i - 1] : 1) / 3, (i < z2.length - 1 ? z2[i + 1] - c : 1) / 3); return f2(c - dd) * f2(c + dd) < 0; });
    var conc = segnoIntervalli(piatta ? function () { return 0; } : f2, fl.concat(rotture, angoli).sort(function (a, b) { return a - b; }), LO, HI).filter(function (s) { return isFinite(f(s.m)); });
    conc.forEach(function (s) { s.extra = s.segno === '+' ? t('concava verso l’alto ∪', 'concave up ∪') : s.segno === '0' ? t('tratto rettilineo', 'straight stretch') : t('concava verso il basso ∩', 'concave down ∩'); });
    R.passo(t('8. Derivata seconda, concavità, flessi', '8. Second derivative, concavity, inflections'), "f″(x) = " + (DR ? esc(DR.d2) + t(' (si è semplificato un fattore del denominatore)', ' (one denominator factor cancelled)') : H(d2)) + '<br>' + tabellaSegni(conc) + (fl.length ? t('Flessi in x = ', 'Inflections at x = ') + fl.filter(function (v) { return isFinite(f(v)); }).map(bello).join(', ') : ''));
    R.passo(t('9. Grafico', '9. Graph'), t('Si mettono insieme le informazioni: dominio, segno, asintoti, monotonia, concavità. Il grafico è qui accanto.', 'Put the information together: domain, sign, asymptotes, monotonicity, concavity. The graph is alongside.'));
    return { passi: R.passi, risultato: t('studio completo', 'full analysis'), e: e, x: x, zeri: zeri, estremi: estremi, flessi: fl, asintoti: asint, dominio: D.risultato, grafico: true };
  }

  /* ════════════════════════════════════════════════════════════════════
     5. INTEGRALI INDEFINITI, CON I FRATTI SEMPLICI
     ════════════════════════════════════════════════════════════════════ */
  function risolviLineare(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
      if (Math.abs(M[c][c]) < 1e-14) return null;
      for (i = 0; i < n; i++) if (i !== c) { var f = M[i][c] / M[c][c]; for (var j = c; j <= n; j++) M[i][j] -= f * M[c][j]; }
    }
    return M.map(function (r, i) { return r[n] / r[i]; });
  }
  function minimiQuadrati(fi, y) { /* fi[k][j] = φ_j(x_k) */ var m = fi[0].length, A = [], b = []; for (var i = 0; i < m; i++) { A.push([]); for (var j = 0; j < m; j++) { var s = 0; for (var k = 0; k < fi.length; k++) s += fi[k][i] * fi[k][j]; A[i].push(s); } var sb = 0; for (k = 0; k < fi.length; k++) sb += fi[k][i] * y[k]; b.push(sb); } return risolviLineare(A, b); }
  function poliStr(c, x) { /* coefficienti c[k] di x^k */ var p = []; for (var k = c.length - 1; k >= 0; k--) if (Math.abs(c[k]) > 1e-12) p.push('(' + belloNum(c[k]) + ')*' + x + '^' + k); return p.length ? p.join(' + ') : '0'; }
  function dividiPoli(N, D) { var q = new Array(Math.max(1, N.length - D.length + 1)).fill(0), r = N.slice(); for (var k = N.length - D.length; k >= 0; k--) { var c = r[k + D.length - 1] / D[D.length - 1]; q[k] = c; for (var j = 0; j < D.length; j++) r[k + j] -= c * D[j]; } r = r.slice(0, D.length - 1); while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop(); return { q: q, r: r }; }
  function fratti(e, x) {
    var fr = frazione(e); if (!fr) return null;
    var cN = C.coeffPolinomio(fr.N, x), cD = C.coeffPolinomio(fr.D, x);
    if (!cN || !cD || cD.length < 2) return null;
    var R = nuovo(), quoz = null, resto = cN;
    if (cN.length >= cD.length) {
      var dv = dividiPoli(cN, cD); quoz = dv.q; resto = dv.r;
      R.passo(t('Divisione dei polinomi', 'Polynomial division'), t('Il grado del numeratore non è minore di quello del denominatore: si divide. ', 'The numerator degree is not lower than the denominator’s: divide. ') + 'N/D = ' + H(C.leggi(poliStr(quoz, x))) + ' + ' + H(C.leggi('(' + poliStr(resto, x) + ')/(' + poliStr(cD, x) + ')')));
    }
    /* radici del denominatore, raggruppate con la molteplicita' */
    var rad = C.radiciPolinomio(cD), reali = [], cpl = [];
    rad.forEach(function (z) {
      if (!z.im) { var g = reali.filter(function (q) { return Math.abs(q.r / q.m - z.re) < 1e-5 * (1 + Math.abs(z.re)); })[0]; if (g) { g.r += z.re; g.m++; } else reali.push({ r: z.re, m: 1 }); }
      else if (z.im > 0) cpl.push({ a: z.re, b: z.im });
    });
    reali.forEach(function (q) { q.r = belloNum(q.r / q.m); });
    if (cpl.some(function (q, i) { return cpl.some(function (w, j) { return j !== i && Math.abs(w.a - q.a) + Math.abs(w.b - q.b) < 1e-5; }); })) return null;
    cpl.forEach(function (q) { q.p = belloNum(-2 * q.a); q.q = belloNum(q.a * q.a + q.b * q.b); });
    var fattori = reali.map(function (q) { return (q.r === 0 ? x : '(' + x + (q.r > 0 ? ' − ' + bello(q.r) : ' + ' + bello(-q.r)) + ')') + (q.m > 1 ? String(q.m).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('') : ''); })
      .concat(cpl.map(function (q) { return '(' + S(C.leggi(x + '^2 + (' + q.p + ')*' + x + ' + (' + q.q + ')')) + ')'; }));
    R.passo(t('Scomposizione del denominatore', 'Factorising the denominator'), 'D(x) = ' + (cD[cD.length - 1] !== 1 ? bello(cD[cD.length - 1]) + '·' : '') + esc(fattori.join('·')) + (cpl.length ? t(' — i fattori di secondo grado hanno Δ < 0 (irriducibili)', ' — the quadratic factors have Δ < 0 (irreducible)') : ''));
    /* la base dei fratti semplici e i coefficienti */
    var base = [];
    reali.forEach(function (q) { for (var k = 1; k <= q.m; k++) base.push({ tipo: 'r', r: q.r, k: k }); });
    cpl.forEach(function (q) { base.push({ tipo: 'qx', p: q.p, q: q.q }); base.push({ tipo: 'q1', p: q.p, q: q.q }); });
    function phi(b, v) { if (b.tipo === 'r') return 1 / Math.pow(v - b.r, b.k); var Q = v * v + b.p * v + b.q; return b.tipo === 'qx' ? v / Q : 1 / Q; }
    var Nr = function (v) { var s = 0; for (var k = resto.length - 1; k >= 0; k--) s = s * v + resto[k]; return s; }, Dv = function (v) { var s = 0; for (var k = cD.length - 1; k >= 0; k--) s = s * v + cD[k]; return s; };
    var pts = [], ys = [];
    for (var i = 0; pts.length < base.length + 6; i++) { var v = -3.37 + i * 0.731; if (Math.abs(Dv(v)) < 1e-3) continue; pts.push(base.map(function (b) { return phi(b, v); })); ys.push(Nr(v) / Dv(v)); }
    var coef = minimiQuadrati(pts, ys); if (!coef) return null;
    coef = coef.map(belloNum);
    var lettere = 'ABCDEFGHIJKLMNOP', decomp = [], integr = [];
    base.forEach(function (b, j) {
      var c = coef[j];
      if (b.tipo === 'r') {
        var den = '(' + x + ' - (' + b.r + '))';
        var ds = S(C.leggi(den + (b.k > 1 ? '^' + b.k : '')));
        decomp.push(lettere[j] + '/' + esc(/\s/.test(ds) && ds.charAt(0) !== '(' ? '(' + ds + ')' : ds));
        if (Math.abs(c) < 1e-12) return;
        integr.push(b.k === 1 ? '(' + c + ')*ln(abs(' + den + '))' : '(' + (-c / (b.k - 1)) + ')/' + den + '^' + (b.k - 1));
      } else if (b.tipo === 'qx') {
        var Bq = c, Cq = coef[j + 1], d = 4 * b.q - b.p * b.p, rq = Math.sqrt(d), Qs = '(' + x + '^2 + (' + b.p + ')*' + x + ' + (' + b.q + '))';
        decomp.push('(' + lettere[j] + x + ' + ' + lettere[j + 1] + ')/' + esc(S(C.leggi(Qs))));
        if (Math.abs(Bq) > 1e-12) integr.push('(' + Bq / 2 + ')*ln(' + Qs + ')');
        var k2 = Cq - Bq * b.p / 2;
        if (Math.abs(k2) > 1e-12) integr.push('(' + (2 * k2 / rq) + ')*atan((2*' + x + ' + (' + b.p + '))/(' + rq + '))');
      }
    });
    R.passo(t('Fratti semplici', 'Partial fractions'), t('Si cerca ', 'Look for ') + (quoz ? 'R(x)/D(x)' : 'f(x)') + ' = ' + decomp.join(' + ') + '<br>' + t('Uguagliando i numeratori (o con il principio di identità dei polinomi): ', 'Equating numerators (identity principle for polynomials): ') + base.map(function (b, j) { return lettere[j] + ' = ' + bello(coef[j]); }).join(', '));
    var Fr = C.integra(e, x) || C.semplifica(C.leggi((quoz ? [C.stampa(C.integra(C.leggi(poliStr(quoz, x)), x))] : []).concat(integr).join(' + ') || '0'));
    R.passo(t('Integrazione termine a termine', 'Term-by-term integration'), '∫ A/(x − r) dx = A·ln|x − r| · ∫ A/(x − r)ᵏ dx = −A/((k − 1)(x − r)ᵏ⁻¹) · ∫ (Bx + C)/(x² + px + q) dx = (B/2)·ln(x² + px + q) + (C − Bp/2)·(2/√(4q − p²))·arctg((2x + p)/√(4q − p²))');
    return { passi: R.passi, primitiva: Fr };
  }
  var NOMI_METODO = {
    linearita: ['Linearità: l’integrale di una somma è la somma degli integrali', 'Linearity: the integral of a sum is the sum of the integrals'],
    costante: ['Le costanti escono dall’integrale', 'Constants come out of the integral'],
    espansione: ['Si sviluppa il prodotto', 'Expand the product'],
    trigonometria: ['Formule trigonometriche (sin²u = (1 − cos 2u)/2, cos²u = (1 + cos 2u)/2, prodotto in somma, sin³u = sin u·(1 − cos²u)); si riscrive', 'Trigonometric identities (sin²u = (1 − cos 2u)/2, cos²u = (1 + cos 2u)/2, product to sum, sin³u = sin u·(1 − cos²u)); rewrite as'],
    tabella: ['Integrale immediato (tabella)', 'Standard integral (table)'],
    parti: ['Integrazione per parti: ∫ u dv = u·v − ∫ v du', 'Integration by parts: ∫ u dv = u·v − ∫ v du'],
    sostituzione: ['Sostituzione', 'Substitution']
  };
  function integraleIndefinito(testo) {
    var e = C.leggi(testo), x = variabile(e), R = nuovo(), Fp = null;
    R.passo(t('Integrale', 'Integral'), '∫ ' + H(e) + ' d' + x);
    var fr = fratti(e, x);
    if (fr && C.uguali(C.deriva(fr.primitiva, x), e, [x])) { fr.passi.forEach(function (p) { R.passo(p.titolo, p.html); }); Fp = fr.primitiva; }
    else {
      var reg = []; Fp = C.integra(e, x, reg);
      var visti = {}, utili = reg.filter(function (r) { var k = r.metodo + JSON.stringify(r.dettagli); if (visti[k] || /__u/.test(k)) return false; visti[k] = 1; return r.metodo === 'parti' || r.metodo === 'sostituzione' || r.metodo === 'espansione' || r.metodo === 'trigonometria' || (r.metodo === 'linearita'); });
      if (Fp) {
        var principali = utili.filter(function (r) { return r.metodo !== 'linearita'; });
        if (!principali.length) R.passo(F.tt(NOMI_METODO.tabella), t('L’integrando (o ciascun addendo) è nella tabella degli integrali immediati, eventualmente con argomento lineare ax + b (si divide per a).', 'The integrand (or each term) is in the table of standard integrals, possibly with a linear argument ax + b (divide by a).'));
        principali.slice().reverse().forEach(function (r) {
          var d = r.dettagli;
          if (r.metodo === 'parti') R.passo(F.tt(NOMI_METODO.parti), 'u = ' + esc(d.u) + ', dv = ' + esc(d.dv) + ' d' + x + ' ⇒ v = ' + esc(d.v) + t('; resta da integrare v·du = ', '; it remains to integrate v·du = ') + esc(d.resto) + ' d' + x + '<br><span style="color:#9fb1c6">' + t('Si sceglie come u il fattore che derivando si semplifica (polinomi, logaritmi, arcotangenti).', 'Choose as u the factor that simplifies when differentiated (polynomials, logarithms, arctangents).') + '</span>');
          else if (r.metodo === 'sostituzione') R.passo(F.tt(NOMI_METODO.sostituzione), 'u = ' + esc(d.u) + ', du = ' + esc(d.du) + ' d' + x + ' ⇒ ∫ ' + esc(d.integrando) + ' du = ' + esc(d.Fu) + '<br><span style="color:#9fb1c6">' + t('Funziona perché nell’integrando compare la derivata di u (a meno di una costante).', 'It works because the derivative of u appears in the integrand (up to a constant).') + '</span>');
          else if (r.metodo === 'espansione') R.passo(F.tt(NOMI_METODO.espansione), H(d.espr));
          else if (r.metodo === 'trigonometria') R.passo(F.tt(NOMI_METODO.trigonometria), H(d.espr));
        });
      }
    }
    if (!Fp) {
      R.passo(t('Nessuna primitiva elementare', 'No elementary antiderivative'), t('Il motore non trova una primitiva in forma chiusa: o non esiste fra le funzioni elementari (come per e^(−x²), sin(x)/x), o richiede una sostituzione che qui non è prevista. Un integrale definito si può comunque calcolare numericamente.', 'The engine finds no closed-form antiderivative: either none exists among elementary functions (as for e^(−x²), sin(x)/x), or it needs a substitution not covered here. A definite integral can still be computed numerically.'));
      return { passi: R.passi, risultato: null };
    }
    R.passo(t('Risultato', 'Result'), '∫ ' + H(e) + ' d' + x + ' = <b>' + H(Fp) + ' + c</b><br><span style="color:#9fb1c6">' + t('Verifica: derivando si riottiene l’integrando ✓', 'Check: differentiating gives back the integrand ✓') + '</span>');
    return { passi: R.passi, risultato: S(Fp) + ' + c', primitiva: Fp };
  }

  /* ════════════════════════════════════════════════════════════════════
     6. INTEGRALI DEFINITI E IMPROPRI
     ════════════════════════════════════════════════════════════════════ */
  function leggiEstremo(s) { s = String(s).trim(); if (/^\+?(∞|inf|infinito)$/i.test(s)) return Infinity; if (/^-(∞|inf|infinito)$/i.test(s)) return -Infinity; return C.valuta(C.leggi(s)); }
  /* Simpson su 7 pezzi: su un intero periodo di seno e coseno i primi 5 nodi cadono in punti simmetrici e l'errore stimato e' falsamente zero */
  function aPezzi(f, a, b, tol) { var v = 0, ok = true; for (var k = 0; k < 7; k++) { var q = C.integraleDefinito(f, a + (b - a) * k / 7, k === 6 ? b : a + (b - a) * (k + 1) / 7, tol); v += q.valore; ok = ok && q.affidabile; } return { valore: v, affidabile: ok }; }
  /* quadratura a doppio esponenziale: gestisce estremi illimitati integrabili e intervalli infiniti; attendibile solo se dimezzando il passo il valore non cambia */
  function doppioEsp(f, a, b) {
    function giro(h) {
      var S = 0, k, u, x, dx, P2 = Math.PI / 2, inf = !isFinite(a) || !isFinite(b);
      if (!isFinite(a) && !isFinite(b)) { for (k = -Math.round(4.6 / h); k <= Math.round(4.6 / h); k++) { u = k * h; x = Math.sinh(P2 * Math.sinh(u)); dx = P2 * Math.cosh(u) * Math.cosh(P2 * Math.sinh(u)); u = f(x) * dx; if (isFinite(u)) S += u; } return S * h; }
      if (inf) { var c0 = isFinite(a) ? a : b, sg = isFinite(a) ? 1 : -1; for (k = -Math.round(5.2 / h); k <= Math.round(5.2 / h); k++) { u = k * h; x = Math.exp(P2 * Math.sinh(u)); dx = x * P2 * Math.cosh(u); u = f(c0 + sg * x) * dx; if (isFinite(u)) S += u; } return S * h; }
      for (k = -Math.round(4 / h); k <= Math.round(4 / h); k++) { u = k * h; var q = P2 * Math.sinh(u), e1 = Math.exp(-Math.abs(q)), d = e1 / (e1 + 1 / e1), c = 1 / Math.cosh(q); x = q < 0 ? a + (b - a) * d : b - (b - a) * d; if (x === a || x === b) continue; u = f(x) * P2 * Math.cosh(u) * c * c * (b - a) / 2; if (isFinite(u)) S += u; } return S * h;
    }
    var v1 = giro(1 / 16), v2 = giro(1 / 32), v3 = giro(1 / 64);
    return { valore: v3, affidabile: isFinite(v3) && Math.abs(v3 - v2) < 1e-7 * (1 + Math.abs(v3)) && Math.abs(v2 - v1) < 1e-4 * (1 + Math.abs(v2)) };
  }
  function numericoImproprio(f, a, b) {
    if (isFinite(a) && isFinite(b)) {
      if (isFinite(f(a)) && isFinite(f(b)) && Math.abs(f(a)) < 1e8 && Math.abs(f(b)) < 1e8) return aPezzi(f, a, b, 1e-11);
      /* estremi illimitati: x = a + (b − a)·(3u² − 2u³) smorza le singolarita' integrabili */
      return aPezzi(function (u) { var w = 1 - u, xu = u < 0.5 ? a + (b - a) * u * u * (3 - 2 * u) : b - (b - a) * w * w * (3 - 2 * w); return f(xu) * (b - a) * 6 * u * w; }, 0, 1, 1e-10);
    }
    /* x = a + t/(1 − t) su [0, 1) */
    if (isFinite(a)) return C.integraleDefinito(function (u) { var v = a + u / (1 - u); return f(v) / ((1 - u) * (1 - u)); }, 0, 1 - 1e-12, 1e-11);
    if (isFinite(b)) return C.integraleDefinito(function (u) { var v = b - u / (1 - u); return f(v) / ((1 - u) * (1 - u)); }, 0, 1 - 1e-12, 1e-11);
    var r1 = numericoImproprio(f, 0, Infinity), r2 = numericoImproprio(f, -Infinity, 0);
    return { valore: r1.valore + r2.valore, affidabile: r1.affidabile && r2.affidabile };
  }
  function ordine(f, vicino, lontano) { var a = Math.abs(f(vicino)), b = Math.abs(f(lontano)); return Math.log(b / a) / Math.log(Math.abs(lontano) / Math.abs(vicino)); }
  /* l'esponente p di |f| ~ 1/|x|^p per x → ±∞, con la frase che ne segue */
  function ordineInf(f, s) {
    var ys = [1e4, 1.7e4, 3.1e4, 5.3e4, 7.9e4, 1e5].map(function (v) { return f(s * v); });
    if (ys.some(function (v) { return v > 0; }) && ys.some(function (v) { return v < 0; })) return t(': f continua a cambiare segno, il confronto con 1/x^p non decide', ': f keeps changing sign, comparison with 1/x^p does not decide');
    if (ys[5] === 0) return t(' |f| cala più in fretta di ogni potenza: converge', ' |f| falls faster than any power: converges');
    var p = -ordine(f, s * 1e4, s * 1e5), p2 = -ordine(f, s * 1e7, s * 1e8);
    if (!isFinite(p)) return t(' |f| cresce più in fretta di ogni potenza: diverge', ' |f| grows faster than any power: diverges');
    if (Math.abs(p - 1) < 0.25 && isFinite(p2) && Math.abs(p2 - p) > 0.01) return t(' |f| ~ 1/x a meno di potenze di ln x: caso critico, decide il limite della primitiva', ' |f| ~ 1/x up to powers of ln x: critical case, the limit of the antiderivative decides');
    return t(' |f| ~ 1/|x|^p con p ≈ ', ' |f| ~ 1/|x|^p with p ≈ ') + (+p.toFixed(2)) + (p > 1.02 ? t(' > 1: converge (confronto con 1/x^p)', ' > 1: converges (comparison with 1/x^p)') : t(' ≤ 1: diverge', ' ≤ 1: diverges'));
  }
  /* un valore numerico buono a 10 cifre si riconosce come frazione semplice, radice o multiplo di π, π² */
  function belloDE(v) { var c = [1, Math.PI, Math.PI * Math.PI, Math.sqrt(Math.PI)]; for (var i = 0; i < c.length; i++) for (var d = 1; d <= 12; d++) { var n = Math.round(v / c[i] * d); if (n && Math.abs(n) < 50 && Math.abs(v / c[i] * d - n) < 2e-8 * d) return n * c[i] / d; } return v; }
  function integraleDefinito(testo, at, bt) {
    var e = C.leggi(testo), x = variabile(e), f = C.funzione(e, x), R = nuovo(), a = leggiEstremo(at), b = leggiEstremo(bt);
    R.passo(t('Integrale', 'Integral'), '∫<sub>' + bello(a) + '</sub><sup>' + bello(b) + '</sup> ' + H(e) + ' d' + x);
    /* singolarita' interne */
    var sing = [];
    if (isFinite(a) && isFinite(b)) { for (var i = 0; i <= 4000; i++) { var v = a + (b - a) * i / 4000; if (!isFinite(f(v)) && i > 0 && i < 4000) { var s = belloNum(v); if (!sing.some(function (w) { return Math.abs(w - s) < 1e-9; })) sing.push(s); } } }
    /* i poli che la griglia salta (1/x su [−1, 2], tan x su [0, π]): gli zeri delle quantita' che non possono annullarsi */
    var basso = Math.min(a, b), alto = Math.max(a, b);
    condizioni(e, x).forEach(function (c) {
      if (c.tipo === '[-1,1]' || c.tipo === '≥0') return;
      zeriTutti(c.espr, x, isFinite(basso) ? basso : -50, isFinite(alto) ? alto : 50).forEach(function (s) { if (s > basso + 1e-9 && s < alto - 1e-9 && !sing.some(function (w) { return Math.abs(w - s) < 1e-7; })) sing.push(s); });
    });
    sing.sort(function (p, q) { return p - q; });
    var improprio = !isFinite(a) || !isFinite(b) || !isFinite(f(a)) || !isFinite(f(b)) || sing.length, diverge = false;
    if (improprio) {
      var note = [];
      if (b === Infinity) note.push(t('a +∞', 'at +∞') + ordineInf(f, 1));
      if (a === -Infinity) note.push(t('a −∞', 'at −∞') + ordineInf(f, -1));
      [a, b].concat(sing).forEach(function (c) {
        if (!isFinite(c) || (isFinite(f(c)) && sing.indexOf(c) < 0)) return;
        var lato = c === basso ? 1 : -1, p3 = -ordine(function (h) { return f(c + lato * h); }, 1e-3, 1e-5);
        if (!isFinite(p3)) { lato = -lato; p3 = -ordine(function (h) { return f(c + lato * h); }, 1e-3, 1e-5); }
        if (p3 >= 0.98 && !(Math.abs(p3 - 1) < 0.35 && Math.abs(f(c + lato * 1e-5) * 1e-5) < 0.5 * Math.abs(f(c + lato * 1e-3) * 1e-3))) diverge = true;
        note.push(t('vicino a ', 'near ') + bello(c) + t(' |f| ~ 1/|x − c|^p con p ≈ ', ' |f| ~ 1/|x − c|^p with p ≈ ') + (+p3.toFixed(2)) + (p3 < 0.98 ? t(' < 1: integrabile', ' < 1: integrable') : t(' ≥ 1: non integrabile (diverge)', ' ≥ 1: not integrable (diverges)')));
      });
      R.passo(t('Integrale improprio: convergenza', 'Improper integral: convergence'), t('L’integrale è improprio (estremo infinito o funzione illimitata). Criterio del confronto asintotico con le potenze: ', 'The integral is improper (infinite endpoint or unbounded function). Asymptotic comparison with powers: ') + '<br>' + note.join('<br>'));
    }
    var I = integraleIndefinito(testo), val = null;
    if (I.primitiva) {
      var Fp = I.primitiva, FF = C.funzione(Fp, x);
      var estremo = function (c, lato) { if (isFinite(c) && isFinite(FF(c)) && (isFinite(f(c)) || Math.abs(FF(c + (lato === '+' ? 1e-12 : -1e-12)) - FF(c)) < 1e-4)) return FF(c); return C.limite(Fp, x, c, lato).valore; };
      if (sing.length && !diverge) {
        var nodi = [basso].concat(sing, [alto]), som = 0; for (var kk = 0; kk < nodi.length - 1; kk++) som += estremo(nodi[kk + 1], '-') - estremo(nodi[kk], '+');
        val = a <= b ? som : -som;
        R.passo(t('Si spezza nei punti singolari', 'Splitting at the singular points'), t('Primitiva: ', 'Antiderivative: ') + 'F(' + x + ') = ' + H(Fp) + t('; la funzione non è definita in ', '; the function is undefined at ') + sing.map(bello).join(', ') + t(', dove però è integrabile: si sommano i limiti di F su ciascun pezzo. Totale: ', ', where it is nevertheless integrable: add the limits of F on each piece. Total: ') + '<b>' + bello(val) + '</b>');
      } else if (!sing.length) {
        var Fb = estremo(b, a <= b ? '-' : '+'), Fa = estremo(a, a <= b ? '+' : '-'); val = Fb - Fa;
        R.passo(t('Teorema fondamentale del calcolo', 'Fundamental theorem of calculus'), t('Primitiva: ', 'Antiderivative: ') + 'F(' + x + ') = ' + H(Fp) + '<br>' + (improprio ? t('Per un integrale improprio si calcola il limite di F agli estremi: ', 'For an improper integral take the limit of F at the endpoints: ') : '') + 'F(' + bello(b) + ') − F(' + bello(a) + ') = ' + bello(Fb) + ' − (' + bello(Fa) + ') = <b>' + bello(val) + '</b>');
      } else R.passo(t('Attenzione', 'Caution'), t('La funzione non è continua in ', 'The function is not continuous at ') + sing.map(bello).join(', ') + t(': il teorema fondamentale non si applica su tutto l’intervallo. Si spezza nei punti singolari.', ': the fundamental theorem does not apply over the whole interval. Split at the singular points.'));
    }
    var num = { valore: NaN, affidabile: false }, ris;
    if (!diverge) { var nn = [a].concat(a <= b ? sing : sing.slice().reverse(), [b]); num = { valore: 0, affidabile: true }; for (var kn = 0; kn < nn.length - 1; kn++) { var pz = numericoImproprio(f, nn[kn], nn[kn + 1]); num.valore += pz.valore; num.affidabile = num.affidabile && pz.affidabile; }
      /* i passi dicono «converge» ma l'integrazione ordinaria non basta: doppio esponenziale */
      if (improprio && !num.affidabile && !/diverge|critic/.test(note.join(' '))) { var de = { valore: 0, affidabile: true }; for (kn = 0; kn < nn.length - 1; kn++) { pz = doppioEsp(f, nn[kn], nn[kn + 1]); de.valore += pz.valore; de.affidabile = de.affidabile && pz.affidabile; } if (de.affidabile) { num = de; num.de = true; } } }
    if (diverge && isFinite(val)) val = null;
    /* al caso critico (1/x con potenze di ln x) l'integrazione numerica fino a ∞ non e' un controllo attendibile */
    var lento = improprio && /critic/.test(note.join(' ')), finito = isFinite(a) && isFinite(b);
    if (isNaN(val)) val = null;
    if (val !== null && isFinite(val)) { ris = bello(val); if (!lento && Math.abs(val - num.valore) > 1e-5 * (1 + Math.abs(val))) R.passo(t('Controllo', 'Check'), t('Il valore numerico non coincide: probabile divergenza o discontinuità.', 'The numerical value does not match: probable divergence or discontinuity.')); }
    else ris = diverge && !(Math.abs(val) === Infinity) ? t('diverge (non esiste come integrale improprio)', 'diverges (it does not exist as an improper integral)') : (val === Infinity || val === -Infinity) ? (val > 0 ? '+∞' : '−∞') + t(' (diverge)', ' (diverges)') : (num.affidabile || (improprio && finito)) && isFinite(num.valore) ? (num.de && bello(belloDE(num.valore)).length < 12 ? bello(belloDE(num.valore)) + t(' (riconosciuto dal valore numerico)', ' (recognised from the numerical value)') : '≈ ' + (+num.valore.toPrecision(10))) : improprio && !/diverge/.test(note.join(' ')) ? t('non calcolato: la funzione oscilla o decade lentamente, la convergenza va studiata a mano', 'not computed: the function oscillates or decays slowly, study its convergence by hand') : t('diverge o non è calcolabile', 'diverges or cannot be computed');
    R.passo(t('Risultato', 'Result'), '<b>' + esc(ris) + '</b>' + (isFinite(num.valore) && !lento && (val === null ? num.affidabile || finito : isFinite(val)) ? ' <span style="color:#9fb1c6">(' + t('controllo numerico: ', 'numerical check: ') + (+num.valore.toPrecision(10)) + ')</span>' : ''));
    return { passi: R.passi, risultato: ris, valore: val !== null ? val : num.valore };
  }

  /* ════════════════════════════════════════════════════════════════════
     7. TAYLOR
     ════════════════════════════════════════════════════════════════════ */
  function taylor(testo, x0t, n) {
    var e = C.leggi(testo), x = variabile(e), x0 = C.valuta(C.leggi(String(x0t))), R = nuovo(), c = C.serie(e, x, x0, n + 8).slice(0, n + 1), fatt = 1, righe = [];
    if (c.some(function (v) { return !isFinite(v); })) { R.passo(t('Polinomio non definito', 'Polynomial not defined'), t('In questo punto f (o una sua derivata) non è finita: lo sviluppo di Taylor non esiste.', 'At this point f (or one of its derivatives) is not finite: the Taylor expansion does not exist.')); return { passi: R.passi, risultato: t('non esiste', 'does not exist'), coeff: c }; }
    for (var k = 0; k <= n; k++) { if (k) fatt *= k; righe.push('<tr><td>' + k + '</td><td class="bsiFX-num">f<sup>(' + k + ')</sup>(' + bello(x0) + ') = ' + bello(c[k] * fatt) + '</td><td class="bsiFX-num">' + bello(c[k]) + '</td></tr>'); }
    R.passo(t('Coefficienti', 'Coefficients'), t('Formula di Taylor: f(x) = Σ f⁽ᵏ⁾(x₀)/k!·(x − x₀)ᵏ + o((x − x₀)ⁿ). ', 'Taylor’s formula: f(x) = Σ f⁽ᵏ⁾(x₀)/k!·(x − x₀)ᵏ + o((x − x₀)ⁿ). ') + '<table class="bsiFX-tab" style="width:auto"><tr><th>k</th><th>' + t('derivata', 'derivative') + '</th><th>f⁽ᵏ⁾/k!</th></tr>' + righe.join('') + '</table>');
    var termini = []; c.forEach(function (v, k) { if (Math.abs(v) > 1e-12) termini.push(monomio(v, k, x0, x)); });
    var p = termini.join(' + ').replace(/\+ −/g, '− ') || '0';
    R.passo(t('Polinomio', 'Polynomial'), 'f(x) = <b>' + esc(p) + '</b> + o(' + esc(monomio(1, n, x0, x)) + ')');
    return { passi: R.passi, risultato: p, coeff: c };
  }

  /* ════════════════════════════════════════════════════════════════════
     8. SERIE NUMERICHE
     ════════════════════════════════════════════════════════════════════ */
  /* il termine generale valutato nello spazio dei logaritmi: n!, 3ⁿ, nⁿ non traboccano */
  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp);
    var ser = 1.000000000190015; for (var j = 0; j < 6; j++) ser += c[j] / ++y;
    return -tmp + Math.log(2.5066282746310005 * ser / x);
  }
  function logValutatore(e, n) {
    function L(q, k) {
      var amb = {}; amb[n] = k;
      switch (q.t) {
        case 'n': var v = C.valuta(q); return { l: Math.log(Math.abs(v)), s: Math.sign(v) };
        case 's': var w = C.valuta(q, amb); return { l: Math.log(Math.abs(w)), s: Math.sign(w) };
        case '*': return q.a.reduce(function (acc, f) { var r = L(f, k); return { l: acc.l + r.l, s: acc.s * r.s }; }, { l: 0, s: 1 });
        case '^':
          var xv = C.valuta(q.a[1], amb), b = L(q.a[0], k);
          if (b.s === 0) return xv > 0 ? { l: -Infinity, s: 0 } : { l: Infinity, s: 1 };
          var sg = b.s > 0 ? 1 : (Math.abs(xv - Math.round(xv)) < 1e-9 ? (Math.round(xv) % 2 ? -1 : 1) : NaN);
          return { l: xv * b.l, s: sg };
        case 'f':
          if (q.n === 'fact') { var u = C.valuta(q.a[0], amb); return { l: lgamma(u + 1), s: 1 }; }
          if (q.n === 'exp') return { l: C.valuta(q.a[0], amb), s: 1 };
          var z = C.valuta(q, amb); return { l: Math.log(Math.abs(z)), s: Math.sign(z) };
        case '+':
          var parti = q.a.map(function (f) { return L(f, k); }), m = Math.max.apply(null, parti.map(function (r) { return r.l; }));
          if (!isFinite(m)) return { l: m, s: 1 };
          var sum = parti.reduce(function (acc, r) { return acc + r.s * Math.exp(r.l - m); }, 0);
          return { l: m + Math.log(Math.abs(sum)), s: Math.sign(sum) };
      }
      return { l: NaN, s: NaN };
    }
    var E = C.semplifica(e);
    return function (k) { return L(E, k); };
  }
  function limSucc(g) {
    var ks = [], v = [];
    for (var j = 1; j <= 8; j++) { var k = Math.pow(10, j), y = g(k); ks.push(k); v.push(y); }
    var fin = v.filter(isFinite), n = fin.length;
    if (n >= 3) for (var i = 2; i < n; i++) {
      var y2 = fin[i], d1 = Math.abs(y2 - fin[i - 1]), d2 = Math.abs(fin[i - 1] - fin[i - 2]);
      if (d1 <= 1e-6 * (1 + Math.abs(y2)) && d2 <= 1e-3 * (1 + Math.abs(y2))) { if (d1 > 0 && d2 / d1 > 8 && d2 / d1 < 12) y2 = (10 * y2 - fin[i - 1]) / 9; return Math.abs(y2) < 1e-7 ? 0 : C.aggancia(y2); }
    }
    var last = v[v.length - 1];
    if (last === Infinity || last === -Infinity) return last;
    /* decadimento lento a zero (come 1/√n): modulo che cala con rapporto costante, segno fisso */
    if (n >= 4) { var u4 = fin.slice(-4); if (u4.every(function (y) { return Math.sign(y) === Math.sign(u4[0]) && y !== 0; }) && u4.every(function (y, q) { return q === 0 || Math.abs(y) < 0.9 * Math.abs(u4[q - 1]); })) { var rr = Math.abs(u4[3] / u4[2]), rp = Math.abs(u4[2] / u4[1]); if (Math.abs(rr - rp) < 0.05 * rp) return 0; } }
    if (n >= 4) { var dd = []; for (i = n - 3; i < n; i++) dd.push(fin[i] - fin[i - 1]); if (dd.every(function (d) { return d > 0; }) && dd.every(function (d, q) { return q === 0 || d >= 0.8 * dd[q - 1]; })) return Infinity; if (dd.every(function (d) { return d < 0; }) && dd.every(function (d, q) { return q === 0 || d <= 0.8 * dd[q - 1]; })) return -Infinity; }
    return NaN;
  }
  /* limite di successione che non si fida dei soli indici pari 10^j: se per n = 10^j + 1 viene altro, il limite non esiste */
  function limPariDispari(g) {
    var u = limSucc(g), v = limSucc(function (k) { return g(k + 1); });
    return u === v || Math.abs(u - v) <= 1e-5 * (1 + Math.abs(u)) ? u : NaN;
  }
  /* il massimo dei termini in una finestra: per le successioni che oscillano (sin n, 2 + (−1)ⁿ) e' l'inviluppo di |a_n| */
  function inviluppo(La, radice) { return function (k) { var m = -Infinity; for (var j = 0; j < 45; j++) m = Math.max(m, La(k + j).l / (radice ? k + j : 1)); return m; }; }
  /* a_n ~ c/(n^p·(ln n)^q): p e q dalle pendenze di ln|a_n| contro ln n fra 10³ e 10⁶ */
  function andamento(l) {
    var y = [1e3, 1e4, 1e5, 1e6].map(l), w = [1e3, 1e4, 1e5, 1e6].map(function (k) { return Math.log(Math.log(k)); }), D = Math.LN10;
    var s = [0, 1, 2].map(function (i) { return -(y[i + 1] - y[i]) / D; }), d1 = s[1] - s[0], d2 = s[2] - s[1], p, q = 0;
    function tondo(v, tol) { for (var d = 1; d <= 12; d++) if (Math.abs(v - Math.round(v * d) / d) < tol) return Math.round(v * d) / d; return Math.round(v * 1e4) / 1e4; }
    if (!isFinite(s[1])) return { p: Infinity, q: 0, c: 1 };
    if (Math.abs(d1) < 1.5e-3 || !isFinite(s[2])) p = tondo(s[1], 5e-4);
    else if (s[2] > 3 && d2 > 0) return { p: Infinity, q: 0, c: 1 };
    else if (Math.abs(d2) < 1e-4 || Math.abs(d2 / d1) < 0.5) p = tondo(s[2] + (Math.abs(d2 / d1) < 0.5 ? d2 * (d2 / d1) / (1 - d2 / d1) : 0), 3e-3);
    else { q = d2 / ((w[3] - w[2] - w[2] + w[1]) / D); p = tondo(s[2] - q * (w[3] - w[2]) / D, 0.02); q = Math.abs(q - Math.round(q * 2) / 2) < 0.2 ? Math.round(q * 2) / 2 : Math.round(q * 100) / 100; }
    return { p: p, q: q, c: Math.exp(y[2] + p * Math.log(1e5) + q * w[2]) };
  }
  /* Fattori lenti: con p = 1 decide b_n = n·a_n ~ c/((ln n)^q·(ln ln n)^r). I logaritmi si calcolano fino a n = 10³⁰⁰,
     altrimenti q = 1 e q = 1,1 (o un fattore ln ln n) non si distinguono. Ritorna null se i valori non sono attendibili. */
  function fattoriLenti(l) {
    var N = [1e6, 1e12, 1e25, 1e50, 1e100, 1e200, 1e300], b = N.map(function (n) { return l(n) + Math.log(n); }), w = N.map(function (n) { return Math.log(Math.log(n)); }), v = w.map(Math.log), i;
    for (i = 0; i < N.length; i++) if (!isFinite(b[i]) || Math.abs(b[i]) > 60 || (i && Math.abs(b[i] - b[i - 1]) > 12)) return null;
    var sec = function (i, j) { return -(b[j] - b[i]) / (w[j] - w[i]); }, s1 = sec(2, 4), s2 = sec(4, 6);
    function tondo(x) { var k = Math.round(x * 20) / 20; return Math.abs(x - k) < 2e-3 ? k : x; }
    if (Math.abs(s1 - s2) < 1e-6) return { q: tondo(s2), r: 0, sicuro: true };
    /* due incognite (q, r) da due secanti, la terza fa da controllo */
    var e1 = (v[4] - v[2]) / (w[4] - w[2]), e2 = (v[6] - v[4]) / (w[6] - w[4]), rr = (s1 - s2) / (e1 - e2), q = s2 - rr * e2, e3 = (v[5] - v[3]) / (w[5] - w[3]);
    return { q: tondo(q), r: tondo(rr), sicuro: Math.abs(sec(3, 5) - (q + rr * e3)) < 5e-3 };
  }
  /* a_n → 0 lentissimo (1/(ln n)³, 1/√(ln n)): su n fino a 10³⁰⁰ ln|a_n| continua a scendere in proporzione a ln ln n */
  function lentoAZero(l) { var N = [1e12, 1e50, 1e300], y = N.map(l), w = N.map(function (n) { return Math.log(Math.log(n)); }); if (!y.every(function (q) { return isFinite(q) && Math.abs(q) < 1e4; })) return false; var a = (y[1] - y[0]) / (w[1] - w[0]), b = (y[2] - y[1]) / (w[2] - w[1]); return a < -0.05 && b < -0.05 && b / a > 0.4 && b / a < 2.5; }
  /* il rapporto fra termini tende a 1 (e non a 0,99999…): |ln rapporto| cala al crescere di n */
  function tendeAUno(La) { var m = function (n) { var z = 0; for (var j = 0; j < 12; j++) z = Math.max(z, Math.abs(La(n + j + 1).l - La(n + j).l)); return z; }, a = m(1e3), b = m(1e6); return isFinite(a) && isFinite(b) && b < 0.2 * a + 1e-13; }
  function serieNumerica(testo, n0, sottoserie) {
    var e = typeof testo === 'string' ? C.leggi(testo) : testo, n = variabile(e, 'n'), La = logValutatore(e, n), R = nuovo(); n0 = n0 == null ? 1 : n0;
    var a = function (k) { var r = La(k); return r.s * Math.exp(r.l); };
    R.passo(t('Serie', 'Series'), 'Σ<sub>' + n + '=' + n0 + '</sub><sup>∞</sup> ' + H(e));
    var segni = []; for (var k = n0 + 5; k < n0 + 60; k++) segni.push(La(k).s);
    var positiva = segni.every(function (q) { return q >= 0; }) || segni.every(function (q) { return q <= 0; }), alterna = !positiva && segni.every(function (q, i) { return i === 0 || q === -segni[i - 1]; });
    var Li = inviluppo(La), L0 = positiva ? limPariDispari(a) : limSucc(function (k) { return Math.exp(alterna ? La(k).l : Li(k)); });
    if (L0 !== 0 && Math.abs(L0) !== Infinity && (lentoAZero(function (k) { return La(k).l; }))) L0 = 0;
    if (positiva && L0 !== 0) { var Lsup = limSucc(function (k) { return Math.exp(Li(k)); }); if (Lsup === 0) L0 = 0; } /* |sin n|/n: oscilla ma l'inviluppo va a 0 */
    if (!positiva && L0 !== 0) L0 = NaN; /* cambia segno e |a_n| non va a 0: a_n non ha limite */
    R.passo(t('Condizione necessaria', 'Necessary condition'), t('Se la serie converge allora a_n → 0. ', 'If the series converges then a_n → 0. ') + 'lim a<sub>n</sub> = ' + bello(L0) + (L0 === 0 ? t(': la condizione è soddisfatta (ma non basta).', ': the condition holds (but is not sufficient).') : ''));
    if (L0 !== 0) {
      var nonTende = isNaN(L0) ? t('non converge (il termine generale non tende a 0: oscilla)', 'does not converge (the general term does not tend to 0: it oscillates)') : t('diverge (il termine generale non tende a 0)', 'diverges (the general term does not tend to 0)');
      R.passo(t('Conclusione', 'Conclusion'), '<b>' + nonTende + '</b>');
      return { passi: R.passi, risultato: nonTende, carattere: isNaN(L0) ? 'indeterminata' : 'diverge' };
    }
    var conN = (function cerca(q) { return q.t === '^' && C.dipende(q.a[1], n) || (q.a || []).some(cerca); })(e), fatt = (function cerca(q) { return (q.t === 'f' && q.n === 'fact') || (q.a || []).some(cerca); })(e);
    function studioPositivo(etichetta) {
      var Lr = limPariDispari(function (k) { return Math.exp(La(k + 1).l - La(k).l); }); if (Math.abs(Lr - 1) < 1e-3 || isNaN(Lr)) { if (tendeAUno(La)) Lr = 1; } var senza = isNaN(Lr);
      R.passo(t('Criterio del rapporto', 'Ratio test') + etichetta, 'lim |a<sub>n+1</sub>|/|a<sub>n</sub>| ' + (senza ? t('non esiste: il criterio non si applica', 'does not exist: the test does not apply') : '= ' + bello(Lr)) + (senza ? '' : Lr < 1 - 1e-9 ? t(' < 1: converge', ' < 1: converges') : Lr > 1 + 1e-9 ? t(' > 1: diverge', ' > 1: diverges') : t(' = 1: il criterio non decide', ' = 1: the test is inconclusive')) + (fatt ? '<br><span style="color:#9fb1c6">' + t('Con i fattoriali il rapporto è la scelta naturale: (n+1)!/n! = n + 1.', 'With factorials the ratio test is the natural choice: (n+1)!/n! = n + 1.') + '</span>' : ''));
      if (Lr < 1 - 1e-9) return 'converge';
      if (Lr > 1 + 1e-9) return 'diverge';
      if (conN || senza) {
        var Lq = limSucc(function (k) { return Math.exp(senza ? inviluppo(La, true)(k) : La(k).l / k); });
        R.passo(t('Criterio della radice', 'Root test') + etichetta, (senza ? 'lim sup' : 'lim') + ' |a<sub>n</sub>|<sup>1/n</sup> = ' + bello(Lq));
        if (Lq < 1 - 1e-9) return 'converge'; if (Lq > 1 + 1e-9) return 'diverge';
      }
      var An = andamento(senza || !(positiva || alterna) ? Li : function (k) { return La(k).l; }), pr = An.p;
      if (pr === Infinity) { R.passo(t('Confronto asintotico', 'Asymptotic comparison') + etichetta, t('|a_n| cala più in fretta di ogni potenza 1/n^p: converge per confronto con 1/n².', '|a_n| falls faster than any power 1/n^p: it converges by comparison with 1/n².')); return 'converge'; }
      /* se n·a_n varia solo per logaritmi fino a n = 10³⁰⁰, p vale 1 e decidono i logaritmi */
      var FL = senza ? null : fattoriLenti(function (k) { return La(k).l; }); if (FL && (FL.q || FL.r)) { pr = 1; An = { p: 1, q: 0, c: An.c }; } else FL = null;
      if (!FL) R.passo(t('Confronto asintotico', 'Asymptotic comparison') + etichetta, t('Per n grande |a_n| si comporta come c/n^p', 'For large n |a_n| behaves like c/n^p') + (An.q ? t(' a meno di un fattore (ln n)^(−q), q ≈ ', ' up to a factor (ln n)^(−q), q ≈ ') + bello(An.q) + ',' : '') + t(' con p ≈ ', ' with p ≈ ') + bello(pr) + (An.q ? '. ' : ' (c ≈ ' + (+An.c.toPrecision(3)) + '). ') + t('Σ1/n^p converge se e solo se p > 1. ', 'Σ1/n^p converges iff p > 1. ') + (pr === 1 && An.q ? t('Caso critico p = 1: si confronta con 1/(n·(ln n)^q), che converge se e solo se q > 1.', 'Critical case p = 1: compare with 1/(n·(ln n)^q), which converges iff q > 1.') : ''));
      if (FL) {
        {
          var nq = +FL.q.toFixed(3), nr = +FL.r.toFixed(3), critico = Math.abs(FL.q - 1) < 0.012;
          R.passo(t('Fattori logaritmici', 'Logarithmic factors') + etichetta, t('Il caso p = 1 è critico: decidono i logaritmi. |a_n| ~ c/(n·(ln n)^q·(ln ln n)^r) con q ≈ ', 'The case p = 1 is critical: the logarithms decide. |a_n| ~ c/(n·(ln n)^q·(ln ln n)^r) with q ≈ ') + bello(nq) + (Math.abs(nr) > 0.02 ? ', r ≈ ' + bello(nr) : '') + '. ' + t('Criterio dell’integrale: converge se q > 1, oppure se q = 1 e r > 1.', 'Integral test: it converges if q > 1, or if q = 1 and r > 1.'));
          if (!FL.sicuro && critico) return 'indecisa';
          return (critico ? FL.r > 1.02 : FL.q > 1) ? 'converge' : 'diverge';
        }
      }
      return pr > 1 || (pr === 1 && An.q > 1) ? 'converge' : 'diverge';
    }
    var ris, car;
    if (positiva) { car = studioPositivo(''); ris = car === 'converge' ? t('converge', 'converges') : car === 'indecisa' ? t('caso critico: il risolutore non decide, serve il criterio dell’integrale a mano', 'critical case: the solver does not decide, use the integral test by hand') : (segni[0] < 0 ? t('diverge negativamente', 'diverges to −∞') : t('diverge positivamente', 'diverges to +∞')); }
    else if (alterna) {
      /* «definitivamente» decrescente: si guarda lontano, non i primi termini */
      var decr = true; for (k = 10000; k < 10300; k++) if (La(k + 1).l > La(k).l + 1e-10 * (1 + Math.abs(La(k).l))) decr = false;
      R.passo(t('Serie a segni alterni: criterio di Leibniz', 'Alternating series: Leibniz test'), '|a<sub>n</sub>| → 0 ' + (decr ? t('ed è definitivamente decrescente: la serie <b>converge</b>.', 'and is eventually decreasing: the series <b>converges</b>.') : t('ma non risulta decrescente: Leibniz non si applica.', 'but is not decreasing: Leibniz does not apply.')));
      var ass = studioPositivo(' (' + t('serie dei valori assoluti', 'series of absolute values') + ')');
      car = ass === 'indecisa' ? 'indecisa' : decr ? (ass === 'converge' ? 'assoluta' : 'semplice') : ass === 'converge' ? 'assoluta' : 'indecisa';
      ris = car === 'assoluta' ? t('converge assolutamente', 'converges absolutely') : car === 'semplice' ? t('converge semplicemente (non assolutamente)', 'converges conditionally (not absolutely)') : t('carattere da approfondire', 'character needs further study');
    } else {
      var as2 = studioPositivo(' (' + t('valori assoluti', 'absolute values') + ')');
      car = as2 === 'converge' ? 'assoluta' : 'indecisa';
      ris = as2 === 'converge' ? t('converge assolutamente (quindi converge)', 'converges absolutely (hence converges)') : t('la serie dei moduli diverge: il carattere va studiato altrimenti', 'the series of moduli diverges: study the character otherwise');
    }
    var somma = null;
    if (!sottoserie) {
      var q1 = a(n0 + 1) / a(n0), q2 = a(n0 + 7) / a(n0 + 6);
      if (isFinite(q1) && Math.abs(q1 - q2) < 1e-12 * (1 + Math.abs(q1)) && Math.abs(q1) < 1) { somma = a(n0) / (1 - q1); R.passo(t('Serie geometrica', 'Geometric series'), t('Il rapporto fra termini consecutivi è costante, q = ', 'The ratio of consecutive terms is constant, q = ') + bello(belloNum(q1)) + ': S = a<sub>' + n0 + '</sub>/(1 − q) = <b>' + bello(belloNum(somma)) + '</b>'); }
      else if (car === 'converge' || car === 'assoluta' || car === 'semplice') { var s2 = 0; for (k = n0; k < n0 + 200000; k++) s2 += a(k); R.passo(t('Somma', 'Sum'), 'S<sub>200000</sub> ≈ ' + (+s2.toPrecision(8)) + ' <span style="color:#9fb1c6">(' + t('stima numerica; la somma esatta di solito non si chiede', 'numerical estimate; the exact sum is usually not asked') + ')</span>'); }
    }
    R.passo(t('Conclusione', 'Conclusion'), t('La serie ', 'The series ') + '<b>' + ris + '</b>');
    return { passi: R.passi, risultato: ris, carattere: car, somma: somma };
  }
  function seriePotenze(testo, x0t) {
    var e = C.leggi(testo), n = 'n', R = nuovo(), x0 = C.valuta(C.leggi(String(x0t || '0'))), Lc = logValutatore(e, n);
    R.passo(t('Serie di potenze', 'Power series'), 'Σ ' + H(e) + '·(x − ' + bello(x0) + ')<sup>n</sup>');
    var L = limPariDispari(function (k) { return Math.exp(Lc(k + 1).l - Lc(k).l); }), conRadice = isNaN(L), Lic = inviluppo(Lc, true);
    if (conRadice) L = limSucc(function (k) { return Math.exp(Lic(k)); });
    var Rr = L === 0 ? Infinity : !isFinite(L) ? 0 : belloNum(1 / L);
    /* R = 1/e o e: agli estremi l'errore si moltiplica per n, quindi serve il valore esatto */
    if (isFinite(Rr) && Rr > 0) { var lr = Math.log(1 / L); for (var de = 1; de <= 4; de++) { var ne = Math.round(lr * de); if (ne && Math.abs(lr - ne / de) < 2e-6) { Rr = Math.exp(ne / de); break; } } }
    R.passo(t('Raggio di convergenza (criterio del rapporto)', 'Radius of convergence (ratio test)'), (conRadice ? t('il rapporto non ha limite, si usa la radice: ', 'the ratio has no limit, use the root: ') + 'L = lim sup |c<sub>n</sub>|<sup>1/n</sup> = ' : 'L = lim |c<sub>n+1</sub>/c<sub>n</sub>| = ') + bello(L) + ' ⇒ R = 1/L = <b>' + bello(Rr) + '</b>' + t(' — per |x − x₀| < R converge assolutamente, per |x − x₀| > R diverge.', ' — for |x − x₀| < R it converges absolutely, for |x − x₀| > R it diverges.'));
    if (!isFinite(Rr) || Rr === 0) { var r0 = Rr === 0 ? t('converge solo in x = ', 'converges only at x = ') + bello(x0) : t('converge per ogni x reale', 'converges for every real x'); R.passo(t('Insieme di convergenza', 'Convergence set'), '<b>' + r0 + '</b>'); return { passi: R.passi, risultato: r0, raggio: Rr }; }
    var estremi = [x0 - Rr, x0 + Rr].map(function (xe) {
      var termine = C.semplifica(B.mul(e, B.pow(nodo(xe - x0), C.simbolo('n'))));
      var s = serieNumerica(termine, 1, true), conv = s.carattere === 'converge' || s.carattere === 'assoluta' || s.carattere === 'semplice';
      return { x: xe, conv: conv, txt: s.risultato, termine: termine };
    });
    estremi.forEach(function (q) { R.passo(t('Estremo x = ', 'Endpoint x = ') + bello(belloNum(q.x)), t('Si ottiene la serie numerica Σ ', 'This gives the numerical series Σ ') + H(q.termine) + t(', che ', ', which ') + q.txt); });
    var ins = (estremi[0].conv ? '[' : '(') + bello(belloNum(estremi[0].x)) + ', ' + bello(belloNum(estremi[1].x)) + (estremi[1].conv ? ']' : ')');
    R.passo(t('Insieme di convergenza', 'Convergence set'), '<b>' + ins + '</b>');
    return { passi: R.passi, risultato: ins, raggio: Rr };
  }

  /* ════════════════════════════════════════════════════════════════════
     9. FUNZIONI DI DUE VARIABILI
     ════════════════════════════════════════════════════════════════════ */
  function f2(e) { var c = C.compila(e), amb = {}; return function (x, y) { amb.x = x; amb.y = y; return c(amb); }; }
  /* i punti critici del motore, ripuliti: via quelli dove f o le derivate non esistono e quelli «finti» dove tutto e' quasi zero (code di e^(−x²−y²));
     i grappoli attorno a un punto degenere (x⁴ + y⁴ in 0) si riducono al punto */
  function criticiPuliti(testo, box, e, fx, fy) {
    /* piu' griglie di partenza, sempre piu' fitte attorno al centro: con una sola (passo 1,2) Newton manca (±1/√2, 0) di x·e^(−x²−y²) */
    var mx = (box[0] + box[1]) / 2, my = (box[2] + box[3]) / 2, critici = [1, 0.55, 0.23].reduce(function (acc, k) { return acc.concat(F.calcolo.multi.analizza(testo, [mx + (box[0] - mx) * k, mx + (box[1] - mx) * k, my + (box[2] - my) * k, my + (box[3] - my) * k]).critici); }, []);
    var c0 = C.compila(e), cx1 = C.compila(fx), cy1 = C.compila(fy), H2 = [C.compila(C.deriva(fx, 'x')), C.compila(C.deriva(fx, 'y')), C.compila(C.deriva(fy, 'y'))], out = [];
    var gr = function (q) { return Math.hypot(cx1(q), cy1(q)); };
    critici.forEach(function (p) {
      var q = { x: p.x, y: p.y };
      [1, 10, 100].some(function (m) { var s = { x: Math.round(p.x * m) / m, y: Math.round(p.y * m) / m }; if (Math.hypot(s.x - p.x, s.y - p.y) < 2e-3 && gr(s) <= Math.max(gr(p), 1e-13)) { q = s; return true; } return false; });
      var g = gr(q), h = H2.map(function (w) { return w(q); }), scala = Math.max(Math.abs(h[0]), Math.abs(h[1]), Math.abs(h[2])), z = c0(q);
      if (!isFinite(g) || !isFinite(z) || h.some(function (v) { return !isFinite(v); })) return;
      var a = { x: q.x + 0.05, y: q.y }, b = { x: q.x, y: q.y + 0.05 };
      if (g > 0 && scala < 1e-3 && !(g < 1e-3 * Math.max(gr(a), gr(b)))) return;
      if (out.some(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) < 1e-4; })) return;
      var det = h[0] * h[2] - h[1] * h[1], nullo = Math.abs(det) < 1e-9 * (1 + scala * scala);
      out.push({ x: q.x, y: q.y, z: z, detH: nullo ? 0 : det, tipo: nullo ? 'indeciso' : det < 0 ? 'sella' : h[0] > 0 ? 'minimo' : 'massimo' });
    });
    return out;
  }
  function dueVariabili(testo, punto, dir) {
    var e = C.leggi(testo), R = nuovo(), fx = C.deriva(e, 'x'), fy = C.deriva(e, 'y'), cond = condizioni(e, 'x').concat(condizioni(e, 'y').filter(function (c) { return !C.dipende(c.espr, 'x'); }));
    R.passo(t('Dominio', 'Domain'), cond.length ? cond.map(function (c) { return H(c.espr) + ' ' + SIMB[c.tipo]; }).join(' , ') + t(' (regione del piano)', ' (a region of the plane)') : 'ℝ²');
    R.passo(t('Derivate parziali', 'Partial derivatives'), '∂f/∂x = ' + H(fx) + '<br>∂f/∂y = ' + H(fy));
    var out = { passi: R.passi };
    if (punto) {
      var P = { x: punto[0], y: punto[1] }, gx = val(fx, P), gy = val(fy, P), f0 = val(e, P);
      R.passo(t('Gradiente in ', 'Gradient at ') + '(' + bello(punto[0]) + ', ' + bello(punto[1]) + ')', '∇f = (' + bello(gx) + ', ' + bello(gy) + ') · |∇f| = ' + bello(Math.hypot(gx, gy)) + t(' (direzione di massima crescita)', ' (direction of steepest ascent)'));
      R.passo(t('Piano tangente', 'Tangent plane'), 'z = f(x₀, y₀) + f<sub>x</sub>(x − x₀) + f<sub>y</sub>(y − y₀) ⇒ z = ' + bello(f0) + ' + ' + bello(gx) + '(x − ' + bello(punto[0]) + ') + ' + bello(gy) + '(y − ' + bello(punto[1]) + ')');
      if (dir) { var nv = Math.hypot(dir[0], dir[1]), dd = (gx * dir[0] + gy * dir[1]) / nv; R.passo(t('Derivata direzionale', 'Directional derivative'), '∂f/∂v = ∇f · v/|v| = (' + bello(gx) + '·' + bello(dir[0]) + ' + ' + bello(gy) + '·' + bello(dir[1]) + ')/' + bello(nv) + ' = <b>' + bello(dd) + '</b>'); out.direzionale = dd; }
      out.gradiente = [gx, gy];
    }
    var A = { critici: criticiPuliti(testo, [-6, 6, -6, 6], e, fx, fy) }, linea = A.critici.filter(function (p) { return p.detH === 0; }).length > 3;
    var fxx = C.deriva(fx, 'x'), fxy = C.deriva(fx, 'y'), fyy = C.deriva(fy, 'y');
    R.passo(t('Punti critici', 'Critical points'), t('Si risolve il sistema ∇f = 0: ', 'Solve the system ∇f = 0: ') + '{ ' + H(fx) + ' = 0 ; ' + H(fy) + ' = 0 }<br>' + (A.critici.length ? A.critici.map(function (p) { return '(' + bello(belloNum(p.x)) + ', ' + bello(belloNum(p.y)) + ')'; }).join(', ') : t('nessuno nel riquadro [−6, 6]²', 'none in the box [−6, 6]²')) + (linea ? t(' — i punti critici degeneri non sono isolati: formano una o più linee, qui ce n’è solo un campione', ' — the degenerate critical points are not isolated: they form one or more lines, only a sample is shown') : ''));
    if (A.critici.length) {
      R.passo(t('Matrice hessiana e classificazione', 'Hessian matrix and classification'), 'H = [ ' + H(fxx) + ' , ' + H(fxy) + ' ; ' + H(fxy) + ' , ' + H(fyy) + ' ]<br>' +
        A.critici.map(function (p) { var hxx = val(fxx, p), det = p.detH; return '(' + bello(belloNum(p.x)) + ', ' + bello(belloNum(p.y)) + '): det H = ' + bello(belloNum(det)) + ', f<sub>xx</sub> = ' + bello(belloNum(hxx)) + ' ⇒ <b>' + (p.tipo === 'minimo' ? t('minimo relativo', 'local minimum') : p.tipo === 'massimo' ? t('massimo relativo', 'local maximum') : p.tipo === 'sella' ? t('punto di sella', 'saddle point') : t('il test non decide (det H = 0)', 'inconclusive (det H = 0)')) + '</b>'; }).join('<br>') +
        '<br><span style="color:#9fb1c6">' + t('det H > 0 e f_xx > 0: minimo; det H > 0 e f_xx < 0: massimo; det H < 0: sella; det H = 0: serve altro.', 'det H > 0 and f_xx > 0: minimum; det H > 0 and f_xx < 0: maximum; det H < 0: saddle; det H = 0: more is needed.') + '</span>');
    }
    var spig = estremiNonDerivabili(e, A.critici);
    if (spig.length) { R.passo(t('Punti in cui f non è differenziabile', 'Points where f is not differentiable'), t('Il gradiente lì non esiste, quindi il sistema ∇f = 0 non li trova: vanno guardati a parte, con la definizione. Confrontando f con i valori vicini: ', 'The gradient does not exist there, so the system ∇f = 0 misses them: check them separately, from the definition. Comparing f with nearby values: ') + spig.map(function (p) { return '(' + bello(p.x) + ', ' + bello(p.y) + ') ⇒ <b>' + (p.tipo === 'minimo' ? t('minimo relativo', 'local minimum') : t('massimo relativo', 'local maximum')) + '</b>, f = ' + bello(belloNum(p.z)); }).join('; ')); A.critici = A.critici.concat(spig); }
    out.critici = A.critici; out.risultato = A.critici.map(function (p) { return p.tipo + ' (' + bello(belloNum(p.x)) + ', ' + bello(belloNum(p.y)) + ')'; }).join('; ') || '—';
    return out;
  }
  /* minimi e massimi stretti nei punti in cui compare |·| o una radice che si annulla: griglia, raffinamento, controllo su cerchi piccoli */
  function estremiNonDerivabili(e, noti) {
    if (!/abs|sqrt|\^\(?1\/2|√|\|/.test(S(e))) return [];
    var f = f2(e), out = [], N = 97, L = 6;
    [1, -1].forEach(function (sg) {
      var g = function (x, y) { var v = f(x, y); return isFinite(v) ? sg * v : -Infinity; }, M = [], i, j; for (i = 0; i <= N; i++) { M.push([]); for (j = 0; j <= N; j++) M[i].push(g(-L + 2 * L * i / N, -L + 2 * L * j / N)); }
      for (i = 1; i < N; i++) for (j = 1; j < N; j++) {
        var c = M[i][j], top = c > -Infinity; for (var a = -1; a <= 1 && top; a++) for (var b = -1; b <= 1; b++) if ((a || b) && M[i + a][j + b] > c) { top = false; break; } if (!top) continue;
        var x = -L + 2 * L * i / N, y = -L + 2 * L * j / N; for (var h = 2 * L / N; h > 1e-12; ) { var m = false; for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) if (g(x + a * h, y + b * h) > g(x, y)) { x += a * h; y += b * h; m = true; } if (!m) h /= 2; }
        var rx = +x.toFixed(6) || 0, ry = +y.toFixed(6) || 0; if (g(rx, ry) >= g(x, y) - 1e-9) { x = rx; y = ry; } x = belloNum(x); y = belloNum(y);
        var stretto = true; [1e-2, 1e-4].forEach(function (rag) { for (var k = 0; k < 24; k++) if (!(g(x + rag * Math.cos(k * Math.PI / 12), y + rag * Math.sin(k * Math.PI / 12)) < g(x, y) - 1e-14)) stretto = false; });
        var spigolo = Math.abs(g(x + 1e-5, y) + g(x - 1e-5, y) - 2 * g(x, y)) > 1e-7 || Math.abs(g(x, y + 1e-5) + g(x, y - 1e-5) - 2 * g(x, y)) > 1e-7;
        if (stretto && spigolo && !out.concat(noti).some(function (q) { return Math.hypot(q.x - x, q.y - y) < 1e-3; })) out.push({ x: x, y: y, z: f(x, y), detH: NaN, tipo: sg > 0 ? 'massimo' : 'minimo' });
      }
    });
    return out.slice(0, 12);
  }
  function maxMinCompatto(testo, dom) {
    var e = C.leggi(testo), f = f2(e), R = nuovo(), cand = [];
    var bx = dom.tipo === 'rettangolo' ? [dom.a, dom.b, dom.c, dom.d] : dom.tipo === 'disco' ? [dom.cx - dom.r, dom.cx + dom.r, dom.cy - dom.r, dom.cy + dom.r] : [Math.min(dom.v[0][0], dom.v[1][0], dom.v[2][0]), Math.max(dom.v[0][0], dom.v[1][0], dom.v[2][0]), Math.min(dom.v[0][1], dom.v[1][1], dom.v[2][1]), Math.max(dom.v[0][1], dom.v[1][1], dom.v[2][1])];
    var A = { critici: criticiPuliti(testo, bx, e, C.deriva(e, 'x'), C.deriva(e, 'y')) };
    function dentro(x, y) {
      if (dom.tipo === 'rettangolo') return x > dom.a && x < dom.b && y > dom.c && y < dom.d;
      if (dom.tipo === 'disco') return Math.hypot(x - dom.cx, y - dom.cy) < dom.r - 1e-12;
      var v = dom.v, s = function (p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }, d1 = s(v[0], v[1], [x, y]), d2 = s(v[1], v[2], [x, y]), d3 = s(v[2], v[0], [x, y]);
      return (d1 > 1e-12 && d2 > 1e-12 && d3 > 1e-12) || (d1 < -1e-12 && d2 < -1e-12 && d3 < -1e-12);
    }
    var interni = A.critici.filter(function (p) { return dentro(p.x, p.y); });
    interni.forEach(function (p) { cand.push({ x: p.x, y: p.y, dove: t('interno', 'interior') }); });
    R.passo(t('Teorema di Weierstrass', 'Weierstrass theorem'), t('f è continua su un insieme chiuso e limitato: massimo e minimo assoluti esistono. Si cercano fra i punti critici interni e sul bordo.', 'f is continuous on a closed bounded set: absolute maximum and minimum exist. Look among interior critical points and on the boundary.'));
    R.passo(t('Punti critici interni', 'Interior critical points'), interni.length ? interni.map(function (p) { return '(' + bello(belloNum(p.x)) + ', ' + bello(belloNum(p.y)) + ')'; }).join(', ') : t('nessuno', 'none'));
    /* f puo' non essere derivabile in qualche punto interno (√(x² + y²), |x| + |y|): una ricerca su griglia, poi raffinata, non lascia sfuggire un estremo */
    var spigoli = [1, -1].map(function (sg) {
      var m = null, N = 120, i, j; for (i = 1; i < N; i++) for (j = 1; j < N; j++) { var px = bx[0] + (bx[1] - bx[0]) * i / N, py = bx[2] + (bx[3] - bx[2]) * j / N, v = sg * f(px, py); if (dentro(px, py) && isFinite(v) && (!m || v > m.v)) m = { x: px, y: py, v: v }; }
      if (!m) return null;
      for (var h = Math.max(bx[1] - bx[0], bx[3] - bx[2]) / N; h > 1e-13; ) { var mosso = false; for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) { var qx = m.x + i * h, qy = m.y + j * h, w = sg * f(qx, qy); if (dentro(qx, qy) && w > m.v) { m = { x: qx, y: qy, v: w }; mosso = true; } } if (!mosso) h /= 2; }
      var tondi = { x: +m.x.toFixed(6), y: +m.y.toFixed(6) }; if (dentro(tondi.x, tondi.y) && sg * f(tondi.x, tondi.y) >= m.v - 1e-9) m = { x: tondi.x || 0, y: tondi.y || 0, v: sg * f(tondi.x, tondi.y) };
      return { x: m.x, y: m.y, z: sg * m.v, sg: sg };
    }).filter(Boolean);
    var lati = [];
    if (dom.tipo === 'disco') lati.push({ nome: t('circonferenza x = ', 'circle x = ') + bello(dom.cx) + ' + ' + bello(dom.r) + 'cos t, y = ' + bello(dom.cy) + ' + ' + bello(dom.r) + 'sin t', p: function (u) { return [dom.cx + dom.r * Math.cos(u), dom.cy + dom.r * Math.sin(u)]; }, a: 0, b: 2 * Math.PI });
    else {
      var V = dom.tipo === 'rettangolo' ? [[dom.a, dom.c], [dom.b, dom.c], [dom.b, dom.d], [dom.a, dom.d]] : dom.v;
      V.forEach(function (P, i) { var Q = V[(i + 1) % V.length]; lati.push({ nome: t('lato da ', 'side from ') + '(' + bello(P[0]) + ', ' + bello(P[1]) + ') ' + t('a', 'to') + ' (' + bello(Q[0]) + ', ' + bello(Q[1]) + ')', p: function (u) { return [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u]; }, a: 0, b: 1 }); cand.push({ x: P[0], y: P[1], dove: t('vertice', 'vertex') }); });
    }
    var bordoTxt = lati.map(function (l) {
      var g = function (u) { var p = l.p(u); return f(p[0], p[1]); }, dg = function (u) { var h = 1e-6; return (g(u + h) - g(u - h)) / (2 * h); }, z = C.zeri(dg, l.a, l.b, 4000);
      var camp = []; for (var ic = 0; ic <= 60; ic++) camp.push(g(l.a + (l.b - l.a) * ic / 60));
      if (Math.max.apply(null, camp) - Math.min.apply(null, camp) < 1e-11 * (1 + Math.abs(camp[0]))) { if (dom.tipo === 'disco') { var pc = l.p(0); cand.push({ x: pc[0], y: pc[1], dove: t('bordo (tutti i punti)', 'boundary (every point)') }); } return l.nome + ': ' + t('la restrizione è costante, vale ', 'the restriction is constant, equal to ') + bello(belloNum(+camp[0].toFixed(10))); }
      if (dom.tipo === 'disco' && z.length > 1 && Math.abs(z[z.length - 1] - z[0] - 2 * Math.PI) < 1e-6) z.pop(); /* t = 0 e t = 2π sono lo stesso punto */
      z.forEach(function (u) { var p = l.p(u); cand.push({ x: p[0], y: p[1], dove: t('bordo', 'boundary') }); });
      return l.nome + ': ' + (z.length ? t('punti stazionari della restrizione in ', 'stationary points of the restriction at ') + z.map(function (u) { var p = l.p(u); return '(' + bello(belloNum(+p[0].toFixed(9))) + ', ' + bello(belloNum(+p[1].toFixed(9))) + ')'; }).join(', ') : t('restrizione monotona', 'monotone restriction'));
    });
    R.passo(t('Bordo', 'Boundary'), t('Su ogni pezzo del bordo f diventa una funzione di una variabile (si parametrizza); se ne cercano i punti stazionari, più gli estremi dei pezzi.', 'On each piece of the boundary f becomes a function of one variable (parametrise); find its stationary points, plus the endpoints of the pieces.') + '<br>' + bordoTxt.join('<br>'));
    cand.forEach(function (p) { p.x = belloNum(+p.x.toFixed(10)); p.y = belloNum(+p.y.toFixed(10)); p.z = f(p.x, p.y); });
    spigoli.forEach(function (s) { if (cand.every(function (p) { return s.sg * (s.z - p.z) > 1e-7 * (1 + Math.abs(p.z)); })) cand.push({ x: s.x, y: s.y, z: s.z, dove: t('interno, trovato numericamente (f lì può non essere derivabile)', 'interior, found numerically (f may not be differentiable there)') }); });
    var mx = cand.reduce(function (a, b) { return b.z > a.z ? b : a; }), mn = cand.reduce(function (a, b) { return b.z < a.z ? b : a; });
    R.passo(t('Confronto dei valori', 'Comparing the values'), '<table class="bsiFX-tab" style="width:auto">' + cand.map(function (p) { return '<tr><td>(' + bello(p.x) + ', ' + bello(p.y) + ')</td><td>' + p.dove + '</td><td class="bsiFX-num">' + bello(belloNum(+p.z.toFixed(10))) + '</td></tr>'; }).join('') + '</table>' +
      t('Massimo assoluto ', 'Absolute maximum ') + '<b>' + bello(belloNum(+mx.z.toFixed(10))) + '</b> ' + t('in', 'at') + ' (' + bello(mx.x) + ', ' + bello(mx.y) + ') · ' + t('minimo assoluto ', 'absolute minimum ') + '<b>' + bello(belloNum(+mn.z.toFixed(10))) + '</b> ' + t('in', 'at') + ' (' + bello(mn.x) + ', ' + bello(mn.y) + ')');
    return { passi: R.passi, risultato: 'max ' + bello(belloNum(+mx.z.toFixed(10))) + ', min ' + bello(belloNum(+mn.z.toFixed(10))), max: mx.z, min: mn.z };
  }

  /* ════════════════════════════════════════════════════════════════════
     10. INTEGRALI DOPPI
     ════════════════════════════════════════════════════════════════════ */
  /* chi scrive «theta», «t» o «ϑ» intende l'angolo */
  function conTheta(q) { return String(q).replace(/\b(theta|teta|t)\b|ϑ/gi, 'θ'); }
  function integraleDoppio(d) {
    var R = nuovo(), e = C.leggi(d.f), polari = d.tipo === 'polari';
    if (polari) d = { f: d.f, tipo: d.tipo, a: d.a, b: d.b, g1: conTheta(d.g1), g2: conTheta(d.g2) };
    var esterna = polari ? 'θ' : d.tipo === 'y' ? 'y' : 'x', interna = polari ? 'r' : d.tipo === 'y' ? 'x' : 'y';
    var integrando = e;
    if (polari) {
      integrando = C.semplifica(B.mul(C.sostituisci(C.sostituisci(e, 'x', C.leggi('r*cos(θ)')), 'y', C.leggi('r*sin(θ)')), C.simbolo('r')));
      R.passo(t('Coordinate polari', 'Polar coordinates'), 'x = r cos θ, y = r sin θ, dx dy = <b>r</b> dr dθ ⇒ ' + t('integrando ', 'integrand ') + H(integrando));
    }
    var g1 = C.leggi(String(d.g1)), g2 = C.leggi(String(d.g2)); [g1, g2].forEach(function (g) { (function visita(q) { if (q.t === 'x' || q.t === 'v' || q.t === 's') { var nome = q.n || q.v || q.nome; if (typeof nome === 'string' && nome !== esterna && nome !== 'e' && nome !== 'π' && nome !== 'pi') throw new Error(t('gli estremi interni possono dipendere solo da ', 'inner limits may depend only on ') + esterna + t(', non da ', ', not on ') + nome); } (q.a || []).forEach(visita); })(g); }); var a = C.valuta(C.leggi(String(d.a))), b = C.valuta(C.leggi(String(d.b)));
    R.passo(t('Dominio normale', 'Normal domain'), bello(a) + ' ≤ ' + esterna + ' ≤ ' + bello(b) + ', ' + H(g1) + ' ≤ ' + interna + ' ≤ ' + H(g2) + '<br>' + t('Formula di riduzione: ', 'Reduction formula: ') + '∬ f = ∫<sub>' + bello(a) + '</sub><sup>' + bello(b) + '</sup> ( ∫<sub>' + S(g1) + '</sub><sup>' + S(g2) + '</sup> f d' + interna + ' ) d' + esterna);
    var Gi = C.integra(integrando, interna), valore = null, saltato = false;
    if (Gi) {
      var h = C.semplifica(B.sub(C.sostituisci(Gi, interna, g2), C.sostituisci(Gi, interna, g1)));
      R.passo(t('Integrale interno', 'Inner integral'), '∫ ' + H(integrando) + ' d' + interna + ' = ' + H(Gi) + '<br>' + t('tra gli estremi: ', 'between the limits: ') + 'h(' + esterna + ') = ' + H(h));
      var He = C.integra(h, esterna);
      if (He) {
        var FF = C.funzione(He, esterna), hf = C.funzione(h, esterna); valore = FF(b) - FF(a);
        /* il teorema fondamentale chiede h continua su [a, b]: se la primitiva non torna con l'integrale numerico di h, non si usa */
        var hn = aPezzi(hf, a, b, 1e-10).valore; if (!(Math.abs(hn - valore) < 1e-6 * (1 + Math.abs(valore)))) saltato = true;
        R.passo(t('Integrale esterno', 'Outer integral'), '∫ h d' + esterna + ' = ' + H(He) + (saltato ? t(' — ma l’integranda h non è continua sull’intervallo: il teorema fondamentale non si applica', ' — but the integrand h is not continuous on the interval: the fundamental theorem does not apply') : ' ⇒ ' + t('valore ', 'value ') + '<b>' + bello(valore) + '</b>'));
      }
    }
    /* controllo numerico: Simpson annidato */
    var fi = C.compila(integrando), G1 = C.funzione(g1, esterna), G2 = C.funzione(g2, esterna), amb = {};
    var num = saltato ? NaN : aPezzi(function (s) { var lo = G1(s), hi = G2(s); return C.integraleDefinito(function (u) { amb[esterna] = s; amb[interna] = u; return fi(amb); }, lo, hi, 1e-10).valore; }, a, b, 1e-9).valore;
    if (saltato) {
      var est = doppioEsp(function (s) { var lo = G1(s), hi = G2(s); if (hi === lo) return 0; return doppioEsp(function (u) { amb[esterna] = s; amb[interna] = u; return fi(amb); }, lo, hi).valore; }, a, b);
      if (est.affidabile) { R.passo(t('Integrale improprio', 'Improper integral'), t('La primitiva non si può valutare in un estremo (per esempio 0·ln 0): si prende il limite. Il valore è confermato da una quadratura adatta alle singolarità integrabili: ', 'The antiderivative cannot be evaluated at an endpoint (e.g. 0·ln 0): take the limit. The value is confirmed by a quadrature suited to integrable singularities: ') + '≈ <b>' + (+est.valore.toPrecision(10)) + '</b>'); return { passi: R.passi, risultato: bello(belloDE(est.valore)), valore: est.valore }; }
      R.passo(t('Attenzione', 'Caution'), t('La funzione è illimitata nel dominio o gli estremi non sono valutabili: l’integrale è improprio e qui non si riesce a stabilire se converge.', 'The function is unbounded on the domain or the limits cannot be evaluated: the integral is improper and its convergence cannot be settled here.')); return { passi: R.passi, risultato: t('improprio: non calcolato', 'improper: not computed'), valore: NaN };
    }
    if (valore === null || !isFinite(valore)) { valore = num; R.passo(t('Calcolo numerico', 'Numerical evaluation'), t('Una delle primitive non è elementare: il valore è calcolato numericamente. ', 'One antiderivative is not elementary: the value is computed numerically. ') + '≈ <b>' + (+num.toPrecision(10)) + '</b>'); }
    else R.passo(t('Controllo', 'Check'), t('Integrazione numerica: ', 'Numerical integration: ') + (+num.toPrecision(10)) + (Math.abs(num - valore) < 1e-6 * (1 + Math.abs(valore)) ? ' ✓' : ' ✗'));
    return { passi: R.passi, risultato: bello(valore), valore: valore };
  }

  /* ════════════════════════════════════════════════════════════════════
     11. FORME DIFFERENZIALI E INTEGRALI CURVILINEI
     ════════════════════════════════════════════════════════════════════ */
  function formeDifferenziali(d) {
    var R = nuovo(), M = C.leggi(d.M), N = C.leggi(d.N), My = C.deriva(M, 'y'), Nx = C.deriva(N, 'x'), chiusa = C.uguali(My, Nx, ['x', 'y']);
    R.passo(t('Forma', 'Form'), 'ω = ' + H(M) + ' dx + ' + H(N) + ' dy');
    R.passo(t('È chiusa?', 'Is it closed?'), '∂M/∂y = ' + H(My) + ' , ∂N/∂x = ' + H(Nx) + ' ⇒ ' + (chiusa ? t('<b>chiusa</b>. Su un dominio semplicemente connesso (per esempio un rettangolo o tutto ℝ²) è anche esatta.', '<b>closed</b>. On a simply connected domain (e.g. a rectangle or all of ℝ²) it is also exact.') : t('<b>non chiusa</b>, quindi non esatta: l’integrale dipende dal cammino.', '<b>not closed</b>, hence not exact: the integral depends on the path.')));
    var U = null;
    if (chiusa) { var r = F.calcolo.multi.esatto(M, N, 'x', 'y'); U = r.potenziale; if (U) R.passo(t('Potenziale', 'Potential'), t('U = ∫ M dx + g(y), con g fissata da ∂U/∂y = N: ', 'U = ∫ M dx + g(y), with g fixed by ∂U/∂y = N: ') + 'U(x, y) = <b>' + H(U) + '</b> + c'); }
    var out = { passi: R.passi, chiusa: chiusa, potenziale: U, risultato: chiusa ? t('chiusa', 'closed') : t('non chiusa', 'not closed') };
    if (d.xt) {
      var xt = C.leggi(d.xt), yt = C.leggi(d.yt), ta = C.valuta(C.leggi(String(d.t0))), tb = C.valuta(C.leggi(String(d.t1)));
      var integ = C.semplifica(B.add(B.mul(C.sostituisci(C.sostituisci(M, 'x', xt), 'y', yt), C.deriva(xt, 't')), B.mul(C.sostituisci(C.sostituisci(N, 'x', xt), 'y', yt), C.deriva(yt, 't'))));
      R.passo(t('Integrale curvilineo', 'Line integral'), t('Lungo γ(t) = (', 'Along γ(t) = (') + H(xt) + ', ' + H(yt) + '), t ∈ [' + bello(ta) + ', ' + bello(tb) + ']: ∫<sub>γ</sub> ω = ∫ [M(γ)x′(t) + N(γ)y′(t)] dt = ∫ ' + H(integ) + ' dt');
      var P = C.integra(integ, 't'), v;
      if (P) { var FF = C.funzione(P, 't'); v = FF(tb) - FF(ta); } else v = C.integraleDefinito(C.funzione(integ, 't'), ta, tb, 1e-11).valore;
      var extra = '';
      if (U) { var UU = f2(U), A0 = [C.valuta(xt, { t: ta }), C.valuta(yt, { t: ta })], B0 = [C.valuta(xt, { t: tb }), C.valuta(yt, { t: tb })]; extra = '<br>' + t('Con il potenziale: U(fine) − U(inizio) = ', 'With the potential: U(end) − U(start) = ') + bello(belloNum(UU(B0[0], B0[1]) - UU(A0[0], A0[1]))) + t(' — stesso valore: per una forma esatta conta solo dove si parte e dove si arriva.', ' — same value: for an exact form only start and end points matter.'); }
      R.passo(t('Valore', 'Value'), '<b>' + bello(belloNum(v)) + '</b>' + extra);
      out.integrale = v; out.risultato += '; ∫ = ' + bello(belloNum(v));
      var p0 = [C.valuta(xt, { t: ta }), C.valuta(yt, { t: ta })], p1 = [C.valuta(xt, { t: tb }), C.valuta(yt, { t: tb })];
      if (chiusa && Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) < 1e-9 && Math.abs(v) > 1e-7) { R.passo(t('È esatta?', 'Is it exact?'), t('La curva è chiusa e l’integrale non è zero: ω <b>non è esatta</b> nel suo dominio, che non è semplicemente connesso (la curva gira attorno a un punto escluso). Resta esatta in ogni parte semplicemente connessa.', 'The curve is closed and the integral is not zero: ω is <b>not exact</b> on its domain, which is not simply connected (the curve winds around an excluded point). It remains exact on every simply connected part.')); out.risultato += t('; non esatta nel suo dominio', '; not exact on its domain'); }
    }
    return out;
  }

  /* ════════════════════════════════════════════════════════════════════
     12. EQUAZIONI DIFFERENZIALI
     ════════════════════════════════════════════════════════════════════ */
  /* |u| = u, oppure −u se u e' negativo nel punto del dato iniziale */
  function togliAbs(e, x0) { if (e.t === 'f' && e.n === 'abs') { var u = togliAbs(e.a[0], x0); return x0 !== undefined && C.valuta(u, { x: x0 }) < 0 ? C.semplifica(B.mul(C.Q(-1), u)) : u; } if (!e.a) return e; return C.semplifica({ t: e.t, n: e.n, a: e.a.map(function (q) { return togliAbs(q, x0); }) }); }
  function lineare1(d) {
    var R = nuovo(), a = C.leggi(d.a), b = C.leggi(d.b);
    R.passo(t('Equazione', 'Equation'), "y′ + " + H(a) + '·y = ' + H(b) + t(' — lineare del primo ordine', ' — first-order linear'));
    var A = C.integra(a, 'x'); if (!A) { R.passo(t('Primitiva di a(x)', 'Antiderivative of a(x)'), t('non elementare: la formula resta valida ma si calcola numericamente', 'not elementary: the formula still holds but must be evaluated numerically')); return { passi: R.passi, risultato: null }; }
    var conAbs = /\|/.test(S(A));
    A = togliAbs(A, d.x0 != null ? C.valuta(C.leggi(String(d.x0))) : undefined);
    if (conAbs) R.passo(t('Nota sul valore assoluto', 'Note on the absolute value'), d.x0 != null ? t('Si lavora sull’intervallo che contiene il dato iniziale: lì il segno dell’argomento è fissato, e |u| = u se u > 0, |u| = −u se u < 0.', 'Work on the interval containing the initial datum: there the sign of the argument is fixed, and |u| = u if u > 0, |u| = −u if u < 0.') : t('Si lavora su un intervallo dove l’argomento è positivo, così |u| = u.', 'Work on an interval where the argument is positive, so |u| = u.'));
    var mu = C.semplifica(B.fn('exp', A)), integ = C.semplifica(B.mul(b, mu)), P = C.integra(integ, 'x');
    if (!P && conAbs) { var Gs = C.integra(C.semplifica(C.sostituisci(integ, 'x', B.mul(C.Q(-1), C.simbolo('x')))), 'x'); if (Gs) P = C.semplifica(B.mul(C.Q(-1), C.sostituisci(Gs, 'x', B.mul(C.Q(-1), C.simbolo('x'))))); }
    R.passo(t('Formula risolutiva', 'Solution formula'), 'A(x) = ∫a(x)dx = ' + H(A) + ' ; ' + t('fattore integrante ', 'integrating factor ') + 'e<sup>A(x)</sup> = ' + H(mu) + '<br>y(x) = e<sup>−A(x)</sup>·( ∫ b(x)e<sup>A(x)</sup> dx + c )');
    if (!P) { R.passo(t('Integrale', 'Integral'), '∫ ' + H(integ) + ' dx ' + t('non è elementare.', 'is not elementary.')); return { passi: R.passi, risultato: null }; }
    var gen = C.espandi(C.semplifica(B.div(B.add(P, C.simbolo('c')), mu)));
    R.passo(t('Integrale generale', 'General solution'), '∫ ' + H(integ) + ' dx = ' + H(P) + '<br>y(x) = <b>' + H(gen) + '</b>');
    var out = { passi: R.passi, generale: gen, risultato: S(gen) };
    if (d.x0 != null) {
      var x0 = C.valuta(C.leggi(String(d.x0))), y0 = C.valuta(C.leggi(String(d.y0))), amb = { x: x0, c: 0 }, base = C.valuta(gen, amb); amb.c = 1; var coef = C.valuta(gen, amb) - base, c = belloNum((y0 - base) / coef);
      var part = C.espandi(C.semplifica(C.sostituisci(gen, 'c', nodo(c))));
      R.passo(t('Problema di Cauchy', 'Cauchy problem'), 'y(' + bello(x0) + ') = ' + bello(y0) + ' ⇒ c = ' + bello(c) + ' ⇒ y(x) = <b>' + H(part) + '</b>');
      out.particolare = part; out.risultato = S(part);
    }
    return out;
  }
  function separabile(d) {
    var R = nuovo(), g = C.leggi(d.g), h = C.leggi(d.h);
    R.passo(t('Equazione', 'Equation'), "y′ = " + H(g) + ' · ' + H(h) + t(' — a variabili separabili', ' — separable'));
    var ch = C.coeffPolinomio(h, 'y'), zeri = ch && ch.length > 1 ? C.radiciPolinomio(ch).filter(function (z) { return !z.im; }).map(function (z) { return belloNum(z.re); }) : C.zeri(C.funzione(h, 'y'), -20, 20, 8000).map(belloNum);
    R.passo(t('Soluzioni costanti', 'Constant solutions'), t('Dove h(y) = 0 la funzione costante è soluzione: ', 'Where h(y) = 0 the constant function is a solution: ') + (zeri.length ? zeri.map(function (z) { return 'y = ' + bello(z); }).join(', ') : t('nessuna', 'none')));
    if (d.x0 != null) {
      var yc = C.valuta(C.leggi(String(d.y0))), hc = C.valuta(h, { y: yc });
      if (Math.abs(hc) < 1e-12) {
        var lip = isFinite(C.valuta(C.deriva(h, 'y'), { y: yc })), kost = nodo(yc);
        R.passo(t('Problema di Cauchy', 'Cauchy problem'), 'y(' + bello(C.valuta(C.leggi(String(d.x0)))) + ') = ' + bello(yc) + t(' e h(y₀) = 0: non si può dividere per h(y). La soluzione è la costante ', ' and h(y₀) = 0: dividing by h(y) is not allowed. The solution is the constant ') + '<b>y(x) = ' + bello(yc) + '</b>' + (lip ? t(' (unica, per il teorema di Cauchy-Lipschitz)', ' (unique, by the Cauchy-Lipschitz theorem)') : t(' — ma h′ non è limitata in y₀: l’unicità non è garantita e possono esserci altre soluzioni', ' — but h′ is unbounded at y₀: uniqueness is not guaranteed and other solutions may exist')));
        return { passi: R.passi, implicita: null, esplicita: kost, risultato: 'y = ' + S(kost) };
      }
    }
    var Hy = C.integra(C.semplifica(B.div(C.Q(1), h)), 'y'), Gx = C.integra(g, 'x');
    if (!Hy || !Gx) { R.passo(t('Separazione', 'Separation'), t('Una delle due primitive non è elementare.', 'One of the antiderivatives is not elementary.')); return { passi: R.passi, risultato: null }; }
    R.passo(t('Separazione delle variabili', 'Separating the variables'), '∫ dy/h(y) = ∫ g(x) dx ⇒ ' + H(Hy) + ' = ' + H(Gx) + ' + c');
    var out = { passi: R.passi, implicita: [Hy, Gx], risultato: S(Hy) + ' = ' + S(Gx) + ' + c' };
    var c = null;
    if (d.x0 != null) {
      var x0 = C.valuta(C.leggi(String(d.x0))), y0 = C.valuta(C.leggi(String(d.y0)));
      c = belloNum(C.valuta(Hy, { y: y0 }) - C.valuta(Gx, { x: x0 }));
      R.passo(t('Problema di Cauchy', 'Cauchy problem'), 'y(' + bello(x0) + ') = ' + bello(y0) + ' ⇒ c = ' + bello(c));
    }
    /* forma esplicita nei casi tipici */
    var sH = S(Hy), cc = c === null ? C.simbolo('c') : C.num(c), Gc = C.semplifica(B.add(Gx, cc)), espl = null;
    var m;
    if ((m = /^(−?)(\d*(?:\/\d+)?)·?ln\(\|y\|\)(?:\/(\d+))?$/.exec(sH))) {
      /* k·ln|y| = G + c  ⇒  y = K·e^(G/k) */
      var kk = C.leggi('(' + (m[1] ? '-1' : '1') + ')*(' + (m[2] || '1') + ')/(' + (m[3] || '1') + ')'), Gk = C.semplifica(B.div(Gx, kk));
      if (c !== null) { var x0s = C.valuta(C.leggi(String(d.x0))), Kc = C.valuta(C.leggi(String(d.y0))) / Math.exp(C.valuta(Gk, { x: x0s })); espl = C.semplifica(B.mul(nodo(Kc), B.fn('exp', Gk))); }
      else espl = C.semplifica(B.mul(C.simbolo('K'), B.fn('exp', Gk)));
    }
    else if (sH === '−1/y') espl = C.semplifica(B.div(C.Q(-1), Gc));
    else if (sH === 'atan(y)') espl = C.semplifica(B.fn('tan', Gc));
    else if (sH === 'y²/2') espl = C.semplifica(B.pow(B.mul(C.Q(2), Gc), C.Q(1, 2)));
    else if (sH === 'y') espl = Gc;
    else if (/^−?1\/\(2y²\)$/.test(sH) && sH.charAt(0) === '−') espl = C.semplifica(B.pow(B.mul(C.Q(-2), Gc), C.Q(-1, 2)));
    if (espl) {
      if (c !== null && d.y0 != null) { var yv = C.valuta(espl, { x: C.valuta(C.leggi(String(d.x0))) }); if (Math.abs(yv - C.valuta(C.leggi(String(d.y0)))) > 1e-8) { espl = C.semplifica(B.mul(C.Q(-1), espl)); } }
      R.passo(t('Forma esplicita', 'Explicit form'), 'y(x) = <b>' + H(espl) + '</b>' + (/ln\(\|y\|\)/.test(sH) && c === null ? t(' (con la costante positiva o negativa: e^c diventa una costante K ≠ 0 qualsiasi)', ' (with a positive or negative constant: e^c becomes any constant K ≠ 0)') : ''));
      out.esplicita = espl; out.risultato = 'y = ' + S(espl);
    }
    return out;
  }
  function analizzaForzante(f) {
    /* termini del tipo  polinomio · e^(αx) · cos/sin(βx) */
    var ex = C.espandi(C.leggi(f)), termini = ex.t === '+' ? ex.a : [ex], gruppi = {};
    termini.forEach(function (tm) {
      var fatt = tm.t === '*' ? tm.a : [tm], al = 0, be = 0, gr = 0;
      fatt.forEach(function (q) {
        if (q.t === 'f' && q.n === 'exp') al += C.valuta(C.deriva(q.a[0], 'x'));
        else if (q.t === 'f' && (q.n === 'sin' || q.n === 'cos')) be = Math.abs(C.valuta(C.deriva(q.a[0], 'x')));
        else if (q.t === 's' && q.n === 'x') gr += 1;
        else if (q.t === '^' && q.a[0].t === 's' && q.a[0].n === 'x') gr += C.valuta(q.a[1]);
      });
      var k = al + '|' + be; if (!gruppi[k]) gruppi[k] = { al: al, be: be, gr: 0 }; gruppi[k].gr = Math.max(gruppi[k].gr, gr);
    });
    return Object.keys(gruppi).map(function (k) { return gruppi[k]; });
  }
  function edoTxt(q) {
    var nomi = ["y″", "y′", 'y'], out = '';
    q.forEach(function (c, i) { if (!c) return; var a = Math.abs(c), segno = c < 0 ? (out ? ' − ' : '−') : (out ? ' + ' : ''); out += segno + (a === 1 ? '' : bello(a)) + nomi[i]; });
    return out || '0';
  }
  function secondoOrdine(d) {
    var R = nuovo(), a = d.a, b = d.b, c = d.c, f = d.f || '0', Df = b * b - 4 * a * c;
    R.passo(t('Equazione', 'Equation'), edoTxt([a, b, c]) + ' = ' + H(C.leggi(f)) + t(' — lineare del secondo ordine a coefficienti costanti', ' — second-order linear with constant coefficients'));
    R.passo(t('Equazione caratteristica', 'Characteristic equation'), bello(a) + 'λ² + ' + bello(b) + 'λ + ' + bello(c) + ' = 0 · Δ = ' + bello(Df));
    var y1, y2, radici;
    if (Df > 1e-12) { var r1 = belloNum((-b - Math.sqrt(Df)) / (2 * a)), r2 = belloNum((-b + Math.sqrt(Df)) / (2 * a)); radici = [[r1, 0], [r2, 0]]; y1 = 'e^((' + r1 + ')*x)'; y2 = 'e^((' + r2 + ')*x)'; R.passo(t('Radici reali distinte', 'Distinct real roots'), 'λ₁ = ' + bello(r1) + ', λ₂ = ' + bello(r2) + ' ⇒ y₀ = c₁e<sup>λ₁x</sup> + c₂e<sup>λ₂x</sup>'); }
    else if (Df > -1e-12) { var r = belloNum(-b / (2 * a)); radici = [[r, 0], [r, 0]]; y1 = 'e^((' + r + ')*x)'; y2 = 'x*e^((' + r + ')*x)'; R.passo(t('Radice doppia', 'Double root'), 'λ = ' + bello(r) + ' ⇒ y₀ = (c₁ + c₂x)e<sup>λx</sup>'); }
    else { var al = belloNum(-b / (2 * a)), be = Math.sqrt(-Df) / (2 * Math.abs(a)); radici = [[al, be], [al, -be]]; y1 = 'e^((' + al + ')*x)*cos((' + be + ')*x)'; y2 = 'e^((' + al + ')*x)*sin((' + be + ')*x)'; R.passo(t('Radici complesse coniugate', 'Complex conjugate roots'), 'λ = ' + bello(al) + ' ± ' + bello(be) + 'i ⇒ y₀ = e<sup>αx</sup>(c₁cos βx + c₂sin βx)'); }
    var Y1 = C.leggi(y1), Y2 = C.leggi(y2);
    R.passo(t('Integrale generale dell’omogenea', 'General solution of the homogeneous equation'), 'y₀(x) = c₁·' + H(Y1) + ' + c₂·' + H(Y2));
    /* soluzione particolare: metodo di somiglianza */
    var yp = C.Q(0);
    if (f.trim() !== '0') {
      var gr = analizzaForzante(f), testi = [], incognite = [], ans = [];
      gr.forEach(function (g, gi) {
        var molt = radici.filter(function (z) { return Math.abs(z[0] - g.al) < 1e-9 && Math.abs(Math.abs(z[1]) - g.be) < 1e-9; }).length;
        if (g.be) molt = Math.min(1, molt);
        var P = [], Q = [];
        for (var k = 0; k <= g.gr; k++) { var p = 'p' + gi + '_' + k; P.push(p + '*x^' + k); incognite.push(p); if (g.be) { var q = 'q' + gi + '_' + k; Q.push(q + '*x^' + k); incognite.push(q); } }
        var forma = (molt ? 'x^' + molt + '*' : '') + (g.al ? 'e^((' + g.al + ')*x)*' : '') + (g.be ? '((' + P.join('+') + ')*cos((' + g.be + ')*x) + (' + Q.join('+') + ')*sin((' + g.be + ')*x))' : '(' + P.join('+') + ')');
        ans.push(forma);
        testi.push(t('termine con α = ', 'term with α = ') + bello(g.al) + (g.be ? ', β = ' + bello(g.be) : '') + t(', grado ', ', degree ') + g.gr + (molt ? t('; α', '; α') + (g.be ? '+iβ' : '') + t(' è radice caratteristica di molteplicità ', ' is a characteristic root of multiplicity ') + molt + t(': si moltiplica per x', ': multiply by x') + (molt > 1 ? '^' + molt : '') : ''));
      });
      var Ya = C.leggi(ans.join(' + ')), Ly = C.semplifica(B.add(B.mul(C.num(a), C.deriva(C.deriva(Ya, 'x'), 'x')), B.mul(C.num(b), C.deriva(Ya, 'x')), B.mul(C.num(c), Ya)));
      R.passo(t('Metodo di somiglianza', 'Method of undetermined coefficients'), testi.join('<br>') + '<br>' + t('Si cerca ', 'Try ') + 'y<sub>p</sub> = ' + H(Ya));
      var Lf = C.compila(Ly), ff = C.funzione(C.leggi(f), 'x'), righe = [], ys = [];
      for (var i = 0; i < incognite.length + 8; i++) {
        var xv = -1.3 + 0.37 * i, amb0 = { x: xv }; incognite.forEach(function (u) { amb0[u] = 0; });
        var r0 = Lf(amb0); righe.push(incognite.map(function (u) { var am = Object.assign({}, amb0); am[u] = 1; return Lf(am) - r0; })); ys.push(ff(xv) - r0);
      }
      var sol = minimiQuadrati(righe, ys);
      /* la verifica: a·y_p″ + b·y_p′ + c·y_p deve ridare f, altrimenti f non e' del tipo polinomio·e^(αx)·cos/sin(βx) */
      var vale = function (q) { var res = C.funzione(C.semplifica(B.add(B.mul(C.num(a), C.deriva(C.deriva(q, 'x'), 'x')), B.mul(C.num(b), C.deriva(q, 'x')), B.mul(C.num(c), q))), 'x'), n = 0; for (var kv = 0; kv < 14; kv++) { var xx = 0.23 + 0.31 * kv, y1v = res(xx), y2v = ff(xx); if (!isFinite(y1v) || !isFinite(y2v)) continue; if (Math.abs(y1v - y2v) > 1e-6 * (1 + Math.abs(y2v))) return false; n++; } return n >= 3; };
      var cand = null;
      if (sol && sol.every(isFinite)) { var sostituzioni = Ya; incognite.forEach(function (u, k) { sostituzioni = C.sostituisci(sostituzioni, u, nodo(sol[k])); }); cand = C.semplifica(sostituzioni); }
      if (!cand || !vale(cand)) {
        R.passo(t('Il metodo di somiglianza non si applica', 'Undetermined coefficients do not apply'), t('Il termine noto non è (o non è scritto come) somma di prodotti polinomio · e^(αx) · cos/sin(βx): il tentativo qui sopra non verifica l’equazione. Si usa la variazione delle costanti: y_p = −Y₁·∫Y₂f/(aW) dx + Y₂·∫Y₁f/(aW) dx, con W = Y₁Y₂′ − Y₁′Y₂.', 'The forcing term is not (or is not written as) a sum of products polynomial · e^(αx) · cos/sin(βx): the trial above does not satisfy the equation. Use variation of constants: y_p = −Y₁·∫Y₂f/(aW) dx + Y₂·∫Y₁f/(aW) dx, with W = Y₁Y₂′ − Y₁′Y₂.'));
        var W0 = C.valuta(B.sub(B.mul(Y1, C.deriva(Y2, 'x')), B.mul(C.deriva(Y1, 'x'), Y2)), { x: 0 }), invW = B.mul(nodo(1 / (a * W0)), B.fn('exp', B.mul(nodo(b / a), C.simbolo('x')))), fL = C.leggi(f);
        var I1 = C.integra(C.semplifica(B.mul(Y2, fL, invW)), 'x'), I2 = C.integra(C.semplifica(B.mul(Y1, fL, invW)), 'x');
        yp = I1 && I2 ? C.semplifica(B.add(B.mul(C.Q(-1), Y1, I1), B.mul(Y2, I2))) : null;
        if (!yp || !vale(yp)) {
          R.passo(t('Integrali non trovati', 'Integrals not found'), t('Il motore non trova queste primitive in forma chiusa: resta valida la formula, e l’integrale generale è y = c₁Y₁ + c₂Y₂ + y_p.', 'The engine finds no closed form for these antiderivatives: the formula still holds, and the general solution is y = c₁Y₁ + c₂Y₂ + y_p.'));
          return { passi: R.passi, generale: null, particolare: null, risultato: null };
        }
        R.passo(t('Soluzione particolare', 'Particular solution'), 'y<sub>p</sub>(x) = <b>' + H(yp) + '</b>');
      } else {
        yp = cand;
        R.passo(t('Coefficienti', 'Coefficients'), t('Sostituendo y_p nell’equazione e uguagliando i coefficienti: ', 'Substituting y_p into the equation and equating coefficients: ') + incognite.map(function (u, k) { return u.replace(/_/, '').replace(/(\d)/, '<sub>$1</sub>') + ' = ' + bello(belloNum(sol[k])); }).join(', ') + '<br>y<sub>p</sub>(x) = <b>' + H(yp) + '</b>');
      }
    }
    var gen = C.semplifica(B.add(B.mul(C.simbolo('c1'), Y1), B.mul(C.simbolo('c2'), Y2), yp));
    R.passo(t('Integrale generale', 'General solution'), 'y(x) = y₀ + y<sub>p</sub> = <b>' + H(gen) + '</b>');
    var out = { passi: R.passi, generale: gen, particolare: yp, risultato: S(gen) };
    if (d.x0 != null) {
      var x0 = C.valuta(C.leggi(String(d.x0))), v0 = C.valuta(C.leggi(String(d.y0))), v1 = C.valuta(C.leggi(String(d.y1)));
      var fY1 = C.funzione(Y1, 'x'), fY2 = C.funzione(Y2, 'x'), dY1 = C.funzione(C.deriva(Y1, 'x'), 'x'), dY2 = C.funzione(C.deriva(Y2, 'x'), 'x'), fp = C.funzione(yp, 'x'), dp = C.funzione(C.deriva(yp, 'x'), 'x');
      var s = risolviLineare([[fY1(x0), fY2(x0)], [dY1(x0), dY2(x0)]], [v0 - fp(x0), v1 - dp(x0)]);
      var c1 = belloNum(s[0]), c2 = belloNum(s[1]), part = C.semplifica(C.sostituisci(C.sostituisci(gen, 'c1', nodo(c1)), 'c2', nodo(c2)));
      R.passo(t('Problema di Cauchy', 'Cauchy problem'), "y(" + bello(x0) + ') = ' + bello(v0) + ", y′(" + bello(x0) + ') = ' + bello(v1) + ' ⇒ ' + t('sistema in c₁, c₂: ', 'system in c₁, c₂: ') + 'c₁ = ' + bello(c1) + ', c₂ = ' + bello(c2) + '<br>y(x) = <b>' + H(part) + '</b>');
      out.cauchy = part; out.risultato = S(part);
    }
    return out;
  }

  /* ════════════════════════════════════════════════════════════════════
     13. AVANZATO E AVANZATISSIMO
     ════════════════════════════════════════════════════════════════════ */
  function autovalori(testo) {
    var R = nuovo(), LA = F.calcolo.lineare, A = LA.leggiMatrice(testo), K = A.campo, E = LA.autovalori(A.M, K);
    R.passo(t('Matrice', 'Matrix'), 'A = [ ' + A.M.map(function (r) { return r.map(K.str).join('  '); }).join(' ; ') + ' ]');
    var pol = E.pol.map(function (c, k) { return { c: K.val(c), k: k }; }).filter(function (q) { return Math.abs(q.c) > 1e-14; }).reverse().map(function (q, i) { var cs = bello(Math.abs(q.c)), mon = q.k === 0 ? '' : q.k === 1 ? 'λ' : 'λ' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[q.k]; return (i ? (q.c < 0 ? ' − ' : ' + ') : (q.c < 0 ? '−' : '')) + (cs === '1' && q.k ? '' : cs) + mon; }).join('');
    R.passo(t('Polinomio caratteristico', 'Characteristic polynomial'), 'p(λ) = det(λI − A) = ' + esc(pol) + ' = 0');
    R.passo(t('Autovalori e autospazi', 'Eigenvalues and eigenspaces'), E.valori.filter(function (d) { return !(d.im < 0); }).map(function (d) { return 'λ = <b>' + (d.im ? bello(d.re) + ' ± ' + bello(Math.abs(d.im)) + 'i' : bello(d.re)) + '</b> (' + t('molteplicità algebrica ', 'algebraic multiplicity ') + d.molt + (d.vettori ? ', ' + t('geometrica ', 'geometric ') + d.vettori.length + '; ' + t('autovettori ', 'eigenvectors ') + d.vettori.map(function (v) { return '(' + v.join(', ') + ')'; }).join(', ') : '') + ')'; }).join('<br>'));
    var reali = E.valori.filter(function (d) { return !d.im; }), diag = !E.valori.some(function (d) { return d.im; }) && reali.every(function (d) { return d.vettori && d.vettori.length === d.molt; });
    R.passo(t('Diagonalizzabilità', 'Diagonalisability'), diag ? t('Per ogni autovalore molteplicità geometrica = algebrica: A = P D P⁻¹ con D diagonale degli autovalori e P con gli autovettori in colonna.', 'For every eigenvalue geometric = algebraic multiplicity: A = P D P⁻¹ with D the diagonal of eigenvalues and P the eigenvectors as columns.') + (E.simmetrica ? t(' A è simmetrica: P si può scegliere ortogonale (teorema spettrale).', ' A is symmetric: P can be chosen orthogonal (spectral theorem).') : '') : t('Non diagonalizzabile su ℝ (autovalori complessi o molteplicità geometrica minore).', 'Not diagonalisable over ℝ (complex eigenvalues or smaller geometric multiplicity).'));
    return { passi: R.passi, risultato: E.valori.filter(function (d) { return !(d.im < 0); }).map(function (d) { return d.im ? bello(d.re) + '±' + bello(Math.abs(d.im)) + 'i' : bello(d.re) + (d.molt > 1 ? '(×' + d.molt + ')' : ''); }).join(', '), valori: E.valori, diagonalizzabile: diag };
  }
  function lin2(p, q) { var o = ''; [[p, 'x'], [q, 'y']].forEach(function (z) { if (!z[0]) return; var a = Math.abs(z[0]); o += (z[0] < 0 ? (o ? ' − ' : '−') : (o ? ' + ' : '')) + (a === 1 ? '' : bello(a)) + z[1]; }); return o || '0'; }
  function sistemaEDO(d) {
    var R = nuovo(), a = +d.a, b = +d.b, c = +d.c, e = +d.d, x0 = +d.x0, y0 = +d.y0, tr = a + e, det = a * e - b * c, D = tr * tr - 4 * det;
    R.passo(t('Sistema', 'System'), "x′ = " + lin2(a, b) + " ; y′ = " + lin2(c, e) + ' — ' + t('in forma matriciale X′ = AX', 'in matrix form X′ = AX'));
    R.passo(t('Autovalori di A', 'Eigenvalues of A'), 'λ² − (tr A)λ + det A = 0: tr = ' + bello(tr) + ', det = ' + bello(det) + ', Δ = ' + bello(D));
    var sx, sy, tipo;
    function vett(l) { return Math.abs(b) > 1e-12 ? [b, l - a] : Math.abs(c) > 1e-12 ? [l - e, c] : (Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1]); }
    if (D > 1e-12) {
      var l1 = belloNum((tr - Math.sqrt(D)) / 2), l2 = belloNum((tr + Math.sqrt(D)) / 2), v1 = vett(l1), v2 = vett(l2);
      var s = risolviLineare([[v1[0], v2[0]], [v1[1], v2[1]]], [x0, y0]), c1 = belloNum(s[0]), c2 = belloNum(s[1]);
      R.passo(t('Autovalori reali distinti', 'Distinct real eigenvalues'), 'λ₁ = ' + bello(l1) + ', v₁ = (' + bello(v1[0]) + ', ' + bello(v1[1]) + ') ; λ₂ = ' + bello(l2) + ', v₂ = (' + bello(v2[0]) + ', ' + bello(v2[1]) + ')<br>X(t) = c₁v₁e<sup>λ₁t</sup> + c₂v₂e<sup>λ₂t</sup>; ' + t('dal dato iniziale', 'from the initial datum') + ' c₁ = ' + bello(c1) + ', c₂ = ' + bello(c2));
      sx = '(' + c1 * v1[0] + ')*e^((' + l1 + ')*t) + (' + c2 * v2[0] + ')*e^((' + l2 + ')*t)'; sy = '(' + c1 * v1[1] + ')*e^((' + l1 + ')*t) + (' + c2 * v2[1] + ')*e^((' + l2 + ')*t)';
      tipo = l1 * l2 === 0 ? t('non isolato: λ = 0 è un autovalore e c’è un’intera retta di punti di equilibrio', 'non-isolated: λ = 0 is an eigenvalue and there is a whole line of equilibria') + (l1 + l2 < 0 ? t(' (stabile, non asintoticamente)', ' (stable, not asymptotically)') : t(' (instabile)', ' (unstable)')) : l1 * l2 < 0 ? t('sella', 'saddle') : l2 < 0 ? t('nodo stabile', 'stable node') : t('nodo instabile', 'unstable node');
    } else if (D < -1e-12) {
      var al = belloNum(tr / 2), be = Math.sqrt(-D) / 2;
      /* soluzione reale: X = e^(αt)[ cos βt·X0 + sin βt·(A − αI)X0/β ] */
      var w = [((a - al) * x0 + b * y0) / be, (c * x0 + (e - al) * y0) / be];
      R.passo(t('Autovalori complessi', 'Complex eigenvalues'), 'λ = ' + bello(al) + ' ± ' + bello(be) + 'i ⇒ X(t) = e<sup>αt</sup>[cos(βt)·X₀ + sin(βt)·(A − αI)X₀/β]');
      sx = 'e^((' + al + ')*t)*((' + x0 + ')*cos((' + be + ')*t) + (' + belloNum(w[0]) + ')*sin((' + be + ')*t))'; sy = 'e^((' + al + ')*t)*((' + y0 + ')*cos((' + be + ')*t) + (' + belloNum(w[1]) + ')*sin((' + be + ')*t))';
      tipo = Math.abs(al) < 1e-12 ? t('centro', 'centre') : al < 0 ? t('fuoco stabile', 'stable focus') : t('fuoco instabile', 'unstable focus');
    } else {
      var l = belloNum(tr / 2), N = [[a - l, b], [c, e - l]], NX = [N[0][0] * x0 + N[0][1] * y0, N[1][0] * x0 + N[1][1] * y0];
      R.passo(t('Autovalore doppio', 'Double eigenvalue'), 'λ = ' + bello(l) + ' ⇒ X(t) = e<sup>λt</sup>[X₀ + t(A − λI)X₀] ' + t('(perché (A − λI)² = 0)', '(because (A − λI)² = 0)'));
      sx = 'e^((' + l + ')*t)*((' + x0 + ') + (' + belloNum(NX[0]) + ')*t)'; sy = 'e^((' + l + ')*t)*((' + y0 + ') + (' + belloNum(NX[1]) + ')*t)';
      tipo = l === 0 ? (N[0][0] || N[0][1] || N[1][0] || N[1][1] ? t('non isolato: λ = 0 doppio, c’è una retta di punti di equilibrio (instabile)', 'non-isolated: double λ = 0, there is a line of equilibria (unstable)') : t('non isolato: A = 0, ogni punto è di equilibrio', 'non-isolated: A = 0, every point is an equilibrium')) : l < 0 ? t('nodo stabile degenere', 'stable degenerate node') : t('nodo instabile degenere', 'unstable degenerate node');
    }
    var X = C.espandi(C.semplifica(C.leggi(sx))), Y = C.espandi(C.semplifica(C.leggi(sy)));
    R.passo(t('Soluzione del problema di Cauchy', 'Solution of the Cauchy problem'), 'x(t) = <b>' + H(X) + '</b><br>y(t) = <b>' + H(Y) + '</b>');
    R.passo(t('Origine', 'Origin'), t('Punto di equilibrio di tipo ', 'Equilibrium of type ') + '<b>' + tipo + '</b>');
    return { passi: R.passi, risultato: 'x = ' + S(X) + ' ; y = ' + S(Y), x: X, y: Y, tipo: tipo };
  }
  function fourier(testo, N) {
    var R = nuovo(), e = C.leggi(testo), x = variabile(e), f = C.funzione(e, x); N = N || 5;
    R.passo(t('Coefficienti su [−π, π]', 'Coefficients on [−π, π]'), 'a₀ = (1/π)∫f, aₙ = (1/π)∫f cos(nx) dx, bₙ = (1/π)∫f sin(nx) dx; f ~ a₀/2 + Σ(aₙcos nx + bₙsin nx)');
    var pari = [0.4, 1.1, 2.3].every(function (v) { return Math.abs(f(v) - f(-v)) < 1e-9; }), disp = [0.4, 1.1, 2.3].every(function (v) { return Math.abs(f(v) + f(-v)) < 1e-9; });
    if (pari) R.passo(t('Simmetria', 'Symmetry'), t('f pari: tutti i bₙ = 0 (serie di soli coseni).', 'f even: all bₙ = 0 (cosine series).'));
    if (disp) R.passo(t('Simmetria', 'Symmetry'), t('f dispari: tutti gli aₙ = 0 (serie di soli seni).', 'f odd: all aₙ = 0 (sine series).'));
    /* 17 pezzi di uguale ampiezza: i punti di Simpson non cadono sugli zeri di sin(nx), cos(nx) */
    function I(g) { var s = 0, m = 17; for (var k = 0; k < m; k++) s += C.integraleDefinito(g, -Math.PI + 2 * Math.PI * k / m, -Math.PI + 2 * Math.PI * (k + 1) / m, 1e-12).valore; return s / Math.PI; }
    var a = [], b = [], righe = [];
    for (var n = 0; n <= N; n++) { var an = disp ? 0 : I(function (v) { return f(v) * Math.cos(n * v); }), bn = pari || !n ? 0 : I(function (v) { return f(v) * Math.sin(n * v); }); a.push(belloNum(an)); b.push(belloNum(bn)); righe.push('<tr><td>' + n + '</td><td class="bsiFX-num">' + bello(a[n]) + '</td><td class="bsiFX-num">' + (n ? bello(b[n]) : '—') + '</td></tr>'); }
    R.passo(t('Coefficienti', 'Coefficients'), '<table class="bsiFX-tab" style="width:auto"><tr><th>n</th><th>aₙ</th><th>bₙ</th></tr>' + righe.join('') + '</table>');
    /* forma chiusa dei coefficienti, quando si riconosce */
    var tentativo = [];
    [['bn', b], ['an', a]].forEach(function (q) { var arr = q[1]; if (arr.slice(1, 5).filter(function (v) { return Math.abs(v) > 1e-12; }).length < 2) return; var k = [1, 2, 3, 4].map(function (n) { return arr[n] * n; }), k2 = [1, 2, 3, 4].map(function (n) { return arr[n] * n * n; }); if (k.every(function (v, i) { return Math.abs(Math.abs(v) - Math.abs(k[0])) < 1e-8 || Math.abs(v) < 1e-10; })) tentativo.push(q[0].replace('n', 'ₙ') + ' ∝ 1/n (|' + q[0].replace('n', 'ₙ') + '·n| = ' + bello(Math.abs(k[0]) || Math.abs(k[1])) + ')'); else if (k2.every(function (v) { return Math.abs(Math.abs(v) - Math.abs(k2[0])) < 1e-8 || Math.abs(v) < 1e-10; })) tentativo.push(q[0].replace('n', 'ₙ') + ' ∝ 1/n² (|' + q[0].replace('n', 'ₙ') + '·n²| = ' + bello(Math.abs(k2[0]) || Math.abs(k2[1])) + ')'); });
    if (tentativo.length) R.passo(t('Andamento dei coefficienti', 'Coefficient behaviour'), tentativo.join('<br>') + '<br>' + t('Più la funzione è liscia, più in fretta calano (1/n se ha salti, 1/n² se è continua con derivata a salti).', 'The smoother the function, the faster they fall (1/n with jumps, 1/n² if continuous with a jumping derivative).'));
    var termini = []; if (Math.abs(a[0]) > 1e-12) termini.push(bello(a[0] / 2));
    var coefTxt = function (v) { var bv = bello(v); return bv === '1' ? '' : bv === '−1' ? '−' : bv + '·'; };
    for (n = 1; n <= N; n++) { if (Math.abs(a[n]) > 1e-12) termini.push(coefTxt(a[n]) + 'cos(' + (n > 1 ? n : '') + 'x)'); if (Math.abs(b[n]) > 1e-12) termini.push(coefTxt(b[n]) + 'sin(' + (n > 1 ? n : '') + 'x)'); }
    var serie = termini.join(' + ').replace(/\+ −/g, '− ') + ' + …';
    R.passo(t('Serie', 'Series'), 'f(x) ~ <b>' + esc(serie) + '</b><br>' + t('Converge a f nei punti di continuità e alla media dei limiti destro e sinistro nei salti (Dirichlet).', 'It converges to f at points of continuity and to the mean of the one-sided limits at jumps (Dirichlet).'));
    return { passi: R.passi, risultato: serie, a: a, b: b };
  }
  function laplace(testo) {
    var R = nuovo(), e = C.leggi(testo), tv = variabile(e, 't');
    R.passo(t('Definizione', 'Definition'), 'ℒ{f}(s) = ∫₀^∞ f(' + tv + ')e<sup>−s' + tv + '</sup> d' + tv + t(' (per s abbastanza grande perché l’integrale converga)', ' (for s large enough for the integral to converge)'));
    var integ = C.semplifica(B.mul(e, B.fn('exp', B.mul(C.Q(-1), C.simbolo('s'), C.simbolo(tv))))), G = C.integra(integ, tv), Fs = null;
    if (G) {
      var amb = function (sv, tt) { var o = { s: sv }; o[tv] = tt; return o; };
      var inf = Math.abs(C.valuta(G, amb(7, 60))) < 1e-9;
      if (inf) {
        Fs = C.espandi(C.semplifica(B.mul(C.Q(-1), C.sostituisci(G, tv, C.Q(0)))));
        R.passo(t('Primitiva', 'Antiderivative'), '∫ ' + H(integ) + ' d' + tv + ' = ' + H(G) + t(' → 0 per ', ' → 0 as ') + tv + ' → ∞ ' + t('(per s abbastanza grande: maggiore dell’esponente di crescita di f)', '(for s large enough: greater than the growth exponent of f)'));
      }
    }
    if (Fs) {
      var ok = [2.5, 4].every(function (sv) { var g = C.funzione(C.sostituisci(integ, 's', C.num(sv)), tv); var num = C.integraleDefinito(function (u) { var v = u / (1 - u); return g(v) / ((1 - u) * (1 - u)); }, 0, 1 - 1e-12, 1e-11).valore; return Math.abs(num - C.valuta(Fs, { s: sv })) < 1e-6 * (1 + Math.abs(num)); });
      R.passo(t('Trasformata', 'Transform'), 'F(s) = 0 − G(0) = <b>' + H(Fs) + '</b>' + (ok ? ' ✓ <span style="color:#9fb1c6">(' + t('controllo numerico per s = 2,5 e 4', 'numerical check at s = 2.5 and 4') + ')</span>' : ''));
      R.passo(t('Tabella da ricordare', 'Table to remember'), 'ℒ{1} = 1/s · ℒ{tⁿ} = n!/sⁿ⁺¹ · ℒ{e^(at)} = 1/(s − a) · ℒ{sin ωt} = ω/(s² + ω²) · ℒ{cos ωt} = s/(s² + ω²) · ℒ{e^(at)f(t)} = F(s − a) · ℒ{f′} = sF − f(0)');
      return { passi: R.passi, risultato: S(Fs), F: Fs };
    }
    R.passo(t('Trasformata', 'Transform'), t('Non si trova in forma chiusa con i metodi del motore.', 'No closed form found with the engine’s methods.'));
    return { passi: R.passi, risultato: null };
  }
  function integraleTriplo(d) {
    var R = nuovo(), e = C.leggi(d.f), sist = d.tipo, lim = d.lim.split(';').map(function (q) { return q.split(',').map(function (v) { if (sist !== 'cartesiane') v = conTheta(v).replace(/\brho\b/gi, 'ρ').replace(/\b(phi|fi)\b/gi, 'φ'); return C.leggi(v); }); });
    var vars = sist === 'sferiche' ? ['ρ', 'φ', 'θ'] : sist === 'cilindriche' ? ['r', 'θ', 'z'] : ['x', 'y', 'z'], integ = e, jac = '1';
    if (sist === 'sferiche') { integ = C.sostituisci(C.sostituisci(C.sostituisci(e, 'x', C.leggi('ρ*sin(φ)*cos(θ)')), 'y', C.leggi('ρ*sin(φ)*sin(θ)')), 'z', C.leggi('ρ*cos(φ)')); jac = 'ρ²·sin φ'; integ = C.semplifica(B.mul(integ, C.leggi('ρ^2*sin(φ)'))); }
    if (sist === 'cilindriche') { integ = C.sostituisci(C.sostituisci(e, 'x', C.leggi('r*cos(θ)')), 'y', C.leggi('r*sin(θ)')); jac = 'r'; integ = C.semplifica(B.mul(integ, C.simbolo('r'))); }
    R.passo(t('Coordinate', 'Coordinates'), sist + t(': jacobiano ', ': Jacobian ') + jac + ' ⇒ ' + t('integrando ', 'integrand ') + H(integ));
    /* si integra per prima la variabile che non compare negli estremi delle altre */
    var resta = [0, 1, 2], ord = [], var2 = vars.some(function (v) { return lim.some(function (l) { return C.dipende(l[0], v) || C.dipende(l[1], v); }); });
    while (resta.length) { var sc = resta.filter(function (i) { return !resta.some(function (j) { return j !== i && (C.dipende(lim[j][0], vars[i]) || C.dipende(lim[j][1], vars[i])); }) && !C.dipende(lim[i][0], vars[i]) && !C.dipende(lim[i][1], vars[i]); })[0]; if (sc == null) throw new Error(t('gli estremi dipendono l’uno dall’altro in circolo', 'the limits depend on each other in a circle')); ord.push(sc); resta.splice(resta.indexOf(sc), 1); }
    R.passo(t('Dominio', 'Domain'), vars.map(function (v, i) { return H(lim[i][0]) + ' ≤ ' + v + ' ≤ ' + H(lim[i][1]); }).join(', ') + (var2 ? t(' — estremi variabili: si integra prima in ', ' — variable limits: integrate first in ') + ord.map(function (i) { return vars[i]; }).join(t(', poi in ', ', then in ')) + '.' : t(' — estremi costanti: l’integrale si fa variabile per variabile (Fubini).', ' — constant limits: integrate one variable at a time (Fubini).')));
    var cur = integ, val = null, ok = true;
    for (var i = 0; i < 3 && ok; i++) {
      var vi = vars[ord[i]], li = lim[ord[i]], P = C.integra(cur, vi);
      if (!P) { ok = false; break; }
      cur = C.semplifica(B.sub(C.sostituisci(P, vi, li[1]), C.sostituisci(P, vi, li[0])));
      R.passo(t('Integrazione in ', 'Integrating in ') + vi, '∫ … d' + vi + ' = ' + H(cur));
    }
    if (ok) val = C.valuta(cur, {});
    if (val === null || !isFinite(val)) {
      var fi = C.compila(integ), LI = lim.map(function (l) { return l.map(C.compila); }), amb = {};
      var liv = function (k) { if (k < 0) return fi(amb); var q = ord[k], lo = LI[q][0](amb), hi = LI[q][1](amb); return C.integraleDefinito(function (u) { amb[vars[q]] = u; return liv(k - 1); }, lo, hi, 1e-8).valore; };
      val = liv(2); R.passo(t('Calcolo numerico', 'Numerical evaluation'), '≈ ' + (+val.toPrecision(9)));
    }
    R.passo(t('Risultato', 'Result'), '<b>' + bello(belloNum(val)) + '</b>');
    return { passi: R.passi, risultato: bello(belloNum(val)), valore: val };
  }

  /* ════════════════════════════════════════════════════════════════════
     14. MAGISTRALE E DOTTORATO
     ════════════════════════════════════════════════════════════════════ */
  function residui(testo) {
    var R = nuovo(), e = C.leggi(testo), x = variabile(e), fr = frazione(e);
    if (!fr) throw new Error(t('serve una funzione razionale P(x)/Q(x)', 'a rational function P(x)/Q(x) is needed'));
    var cN = C.coeffPolinomio(fr.N, x), cD = C.coeffPolinomio(fr.D, x);
    if (!cN || !cD) throw new Error(t('numeratore e denominatore devono essere polinomi', 'numerator and denominator must be polynomials'));
    R.passo(t('Ipotesi', 'Hypotheses'), t('grado Q − grado P = ', 'deg Q − deg P = ') + (cD.length - cN.length) + (cD.length - cN.length >= 2 ? t(' ≥ 2: il contributo del semicerchio grande tende a 0 (lemma di Jordan/stima ML).', ' ≥ 2: the large semicircle contributes nothing (ML estimate).') : t(' < 2: l’integrale non converge.', ' < 2: the integral does not converge.')));
    if (cN.length > 1 || cN[0] !== 0) if (cD.length - cN.length < 2) return { passi: R.passi, risultato: t('l’integrale non converge', 'the integral does not converge'), valore: NaN };
    var rad = C.radiciPolinomio(cD);
    if (rad.some(function (z) { return Math.abs(z.im) < 1e-9; })) throw new Error(t('Q ha zeri reali: l’integrale è improprio sull’asse (serve il valore principale)', 'Q has real zeros: the integral is singular on the axis (principal value needed)'));
    var sup = rad.filter(function (z) { return z.im > 0; });
    function polC(c, z) { var r = [0, 0]; for (var k = c.length - 1; k >= 0; k--) r = [r[0] * z[0] - r[1] * z[1] + c[k], r[0] * z[1] + r[1] * z[0]]; return r; }
    var dD = cD.slice(1).map(function (v, i) { return v * (i + 1); }), somma = [0, 0], righe = [];
    function prodC(p, q) { return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; }
    function divC(p, q) { var m = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / m, (p[1] * q[0] - p[0] * q[1]) / m]; }
    /* i coefficienti di Taylor di un polinomio reale in z₀ */
    function taylorC(c, z, m) { var w = c.map(function (v) { return [v, 0]; }), out = []; for (var j = 0; j < m; j++) { for (var k = w.length - 2; k >= j; k--) w[k] = [w[k][0] + w[k + 1][0] * z[0] - w[k + 1][1] * z[1], w[k][1] + w[k + 1][0] * z[1] + w[k + 1][1] * z[0]]; out.push(w[j] || [0, 0]); } return out; }
    var distinti = []; sup.forEach(function (z) { var g = distinti.filter(function (q) { return Math.hypot(q.re - z.re, q.im - z.im) < 1e-6; })[0]; if (g) g.m++; else distinti.push({ re: z.re, im: z.im, m: 1 }); });
    distinti.forEach(function (z) {
      var zz = [z.re, z.im];
      if (z.m > 1) {
        /* polo di ordine m: P/Q = (Σp_j h^j)/(h^m Σq_{m+j} h^j); il residuo e' il coefficiente di h^(m−1) del quoziente */
        var pt = taylorC(cN, zz, z.m), qt = taylorC(cD, zz, 2 * z.m).slice(z.m), g = [];
        for (var i = 0; i < z.m; i++) { var s = pt[i]; for (var j = 1; j <= i; j++) { var pq = prodC(qt[j], g[i - j]); s = [s[0] - pq[0], s[1] - pq[1]]; } g.push(divC(s, qt[0])); }
        var rm = g[z.m - 1]; somma = [somma[0] + rm[0], somma[1] + rm[1]];
        righe.push('z = ' + strZBello(zz) + t(' (polo di ordine ', ' (pole of order ') + z.m + '): Res = 1/(' + z.m + ' − 1)!·lim dᵐ⁻¹/dzᵐ⁻¹[(z − z₀)ᵐ·f(z)] = ' + strZBello([belloNum(rm[0]), belloNum(rm[1])]));
        return;
      }
      var num = polC(cN, zz), den = polC(dD, zz), d2 = den[0] * den[0] + den[1] * den[1], res = [(num[0] * den[0] + num[1] * den[1]) / d2, (num[1] * den[0] - num[0] * den[1]) / d2];
      somma = [somma[0] + res[0], somma[1] + res[1]];
      righe.push('z = ' + strZBello([z.re, z.im]) + ': Res = P(z)/Q′(z) = ' + strZBello([belloNum(res[0]), belloNum(res[1])]));
    });
    R.passo(t('Poli nel semipiano superiore e residui', 'Poles in the upper half-plane and residues'), righe.join('<br>') + '<br><span style="color:#9fb1c6">' + t('(poli semplici; per un polo multiplo si usa la derivata di ordine m − 1)', '(simple poles; for a multiple pole use the derivative of order m − 1)') + '</span>');
    var v = -2 * Math.PI * somma[1];
    var rp = bello(v / Math.PI), forma = /^[−\d√/()+ ]+$/.test(rp) && !/\./.test(rp) ? (rp === '1' ? 'π' : (/[+ ]/.test(rp) ? '(' + rp + ')' : rp) + '·π') : bello(v);
    R.passo(t('Teorema dei residui', 'Residue theorem'), '∫₋∞^∞ f dx = 2πi·Σ Res = <b>' + forma + '</b>');
    var f = C.funzione(e, x), num2 = C.integraleDefinito(function (u) { var w = u / (1 - u * u); return f(w) * (1 + u * u) / Math.pow(1 - u * u, 2); }, -1 + 1e-12, 1 - 1e-12, 1e-11).valore;
    R.passo(t('Controllo numerico', 'Numerical check'), (+num2.toPrecision(10)) + (Math.abs(num2 - v) < 1e-6 * (1 + Math.abs(v)) ? ' ✓' : ' ✗'));
    return { passi: R.passi, risultato: forma, valore: v };
  }
  function calore(d) {
    var R = nuovo(), e = C.leggi(d.f), L = C.valuta(C.leggi(String(d.L))), al = +d.alfa, x0 = +d.x, t0 = +d.t, N = 40, f = C.funzione(e, 'x');
    R.passo(t('Problema', 'Problem'), 'u_t = α u_xx, 0 < x < L, u(0, t) = u(L, t) = 0, u(x, 0) = ' + H(e) + ' (α = ' + bello(al) + ', L = ' + bello(L) + ')');
    R.passo(t('Separazione delle variabili', 'Separation of variables'), 'u = X(x)T(t) ⇒ X″ + λX = 0, X(0) = X(L) = 0 ⇒ λₙ = (nπ/L)², Xₙ = sin(nπx/L), Tₙ = e^(−αλₙt)');
    var b = [];
    for (var n = 1; n <= N; n++) { var bn = 2 / L * C.integraleDefinito(function (s) { return f(s) * Math.sin(n * Math.PI * s / L); }, 0, L, 1e-11).valore; b.push(belloNum(bn)); }
    R.passo(t('Coefficienti dal dato iniziale', 'Coefficients from the initial datum'), 'bₙ = (2/L)∫₀ᴸ f(x) sin(nπx/L) dx: ' + b.slice(0, 5).map(function (v, i) { return 'b' + '₁₂₃₄₅'[i] + ' = ' + bello(v); }).join(', ') + ', …');
    var u = 0; b.forEach(function (bn, i) { var k = (i + 1) * Math.PI / L; u += bn * Math.sin(k * x0) * Math.exp(-al * k * k * t0); });
    R.passo(t('Soluzione', 'Solution'), 'u(x, t) = Σ bₙ e^(−α(nπ/L)²t) sin(nπx/L) ⇒ u(' + bello(x0) + ', ' + bello(t0) + ') = <b>' + (+u.toPrecision(8)) + '</b>' + t(' (40 termini). I modi alti si smorzano in fretta: a tempi lunghi resta il primo.', ' (40 terms). High modes decay fast: at long times the first remains.'));
    return { passi: R.passi, risultato: String(+u.toPrecision(8)), valore: u, b: b };
  }

  var RISOLUTORI = {
    complessi: complessi, dominio: dominio, limite: limite, studio: studio, integraleIndefinito: integraleIndefinito, integraleDefinito: integraleDefinito,
    taylor: taylor, serieNumerica: serieNumerica, seriePotenze: seriePotenze, dueVariabili: dueVariabili, maxMinCompatto: maxMinCompatto,
    integraleDoppio: integraleDoppio, formeDifferenziali: formeDifferenziali, lineare1: lineare1, separabile: separabile, secondoOrdine: secondoOrdine,
    autovalori: autovalori, sistemaEDO: sistemaEDO, fourier: fourier, laplace: laplace, integraleTriplo: integraleTriplo, residui: residui, calore: calore
  };
  F.calcolo.risolutore = { lin2: lin2, edoTxt: edoTxt, RISOLUTORI: RISOLUTORI, bello: bello, belloNum: belloNum, condizioni: condizioni, fratti: fratti };
})(typeof window !== 'undefined' ? window : globalThis);
