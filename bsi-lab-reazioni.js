/* ─────────────────────────────────────────────────────────────────────
   bsi-lab-reazioni.js — ⚗️ Laboratorio reazioni
   ─────────────────────────────────────────────────────────────────────
   Si scrivono le specie di una reazione e il laboratorio fa il resto, da
   solo: riconosce se è redox, la bilancia col METODO DELLE SEMIREAZIONI
   (ione-elettrone) in ambiente acido o basico — mostrando le due
   semireazioni passo per passo — oppure, se non è redox, col
   bilanciamento generale. Per ogni specie calcola la massa molare (MM) e,
   data una quantità nota (massa o moli), ricava moli e massa di tutte le
   altre dai coefficienti stechiometrici.

   Il nucleo di calcolo è puro (niente DOM): è validato a parte su reazioni
   classiche (permanganato, bicromato, ossalato, acqua ossigenata, rame +
   acido nitrico, ambiente basico) e verificato chiudendo il bilancio su
   ogni elemento e sulla carica.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  if (!F) return;
  var t = (F && F.t) ? F.t : function (it, en) { return it; };

  /* ══════════════════ NUCLEO DI CALCOLO (puro) ══════════════════ */
  var MA = { H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.180,
    Na:22.990,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.95,K:39.098,Ca:40.078,
    Sc:44.956,Ti:47.867,V:50.942,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,
    Ga:69.723,Ge:72.630,As:74.922,Se:78.971,Br:79.904,Kr:83.798,Rb:85.468,Sr:87.62,Y:88.906,Zr:91.224,
    Nb:92.906,Mo:95.95,Tc:98,Ru:101.07,Rh:102.91,Pd:106.42,Ag:107.87,Cd:112.41,In:114.82,Sn:118.71,
    Sb:121.76,Te:127.60,I:126.90,Xe:131.29,Cs:132.91,Ba:137.33,La:138.91,Ce:140.12,Pr:140.91,Nd:144.24,
    Sm:150.36,Eu:151.96,Gd:157.25,Tb:158.93,Dy:162.50,Ho:164.93,Er:167.26,Tm:168.93,Yb:173.05,Lu:174.97,
    Hf:178.49,Ta:180.95,W:183.84,Re:186.21,Os:190.23,Ir:192.22,Pt:195.08,Au:196.97,Hg:200.59,Tl:204.38,
    Pb:207.2,Bi:208.98,Po:209,Th:232.04,Pa:231.04,U:238.03 };
  var NA = 6.02214076e23;

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var k = b; b = a % b; a = k; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  function parseGruppo(seg) {
    var counts = {}, i = 0, n = seg.length;
    function num() { var m = seg.slice(i).match(/^\d+/); if (m) { i += m[0].length; return parseInt(m[0], 10); } return 1; }
    while (i < n) {
      var c = seg[i];
      if (c === '(' || c === '[') {
        var depth = 1, j = i + 1;
        while (j < n && depth > 0) { if (seg[j] === '(' || seg[j] === '[') depth++; else if (seg[j] === ')' || seg[j] === ']') depth--; j++; }
        var inner = seg.slice(i + 1, j - 1); i = j; var k = num(); var sub = parseGruppo(inner); if (!sub) return null;
        for (var e in sub) counts[e] = (counts[e] || 0) + sub[e] * k;
      } else if (/[A-Z]/.test(c)) {
        var el = c; i++; while (i < n && /[a-z]/.test(seg[i])) { el += seg[i]; i++; }
        var q = num(); counts[el] = (counts[el] || 0) + q;
      } else { i++; }
    }
    return Object.keys(counts).length ? counts : null;
  }
  function contaFormula(f) {
    var tot = {}, segmenti = String(f).split(/[.·*]/);
    for (var si = 0; si < segmenti.length; si++) {
      var seg = segmenti[si].trim(); if (!seg) continue;
      var lead = seg.match(/^(\d+)/), molt = 1;
      if (lead) { molt = parseInt(lead[1], 10); seg = seg.slice(lead[1].length); }
      var part = parseGruppo(seg); if (!part) return null;
      for (var e in part) tot[e] = (tot[e] || 0) + part[e] * molt;
    }
    return Object.keys(tot).length ? tot : null;
  }
  function leggiSpecie(str) {
    str = String(str).trim().replace(/^\d+\s*(?=[A-Z(\[])/, '');   /* un coefficiente gia' scritto non fa parte della formula */
    var s = str; if (!s) return null;
    var carica = 0;
    var mc = s.match(/\^?(\d*)\s*([+-])\s*$/);
    if (mc && (mc[1] !== '' || /\^/.test(s) || /[+-]\s*$/.test(s))) {
      var seg = mc[1] === '' ? 1 : parseInt(mc[1], 10);
      carica = (mc[2] === '+' ? 1 : -1) * seg;
      s = s.slice(0, mc.index).replace(/\^$/, '');
    }
    if (s === 'e') return { atomi: {}, carica: -1, raw: 'e⁻', elettrone: true };
    var atomi = contaFormula(s); if (!atomi) return null;
    return { atomi: atomi, carica: carica, raw: String(str).trim() };
  }
  function massaMolare(atomi) { var M = 0; for (var e in atomi) { if (!MA[e]) return NaN; M += MA[e] * atomi[e]; } return M; }

  var PEROSSIDI = { 'H2O2':1,'Na2O2':1,'BaO2':1,'K2O2':1,'Li2O2':1 };
  function normKey(a) { return Object.keys(a).sort().map(function (e) { return e + a[e]; }).join(''); }
  function numOssidazione(sp) {
    var at = sp.atomi, Q = sp.carica, els = Object.keys(at);
    if (els.length === 1) { var o = {}; o[els[0]] = Q / at[els[0]]; return o; }
    var on = {}, noti = {};
    var raw = (sp.raw || '').replace(/[\^0-9+\-]/g, '');
    var perox = PEROSSIDI[raw] || PEROSSIDI[normKey(at)];
    if (at.F) noti.F = -1;
    ['Li','Na','K','Rb','Cs'].forEach(function (m) { if (at[m]) noti[m] = 1; });
    ['Be','Mg','Ca','Sr','Ba'].forEach(function (m) { if (at[m]) noti[m] = 2; });
    if (at.Al) noti.Al = 3;
    if (at.H) { var soloMet = els.every(function (e) { return e === 'H' || ['Li','Na','K','Rb','Cs','Be','Mg','Ca','Sr','Ba'].indexOf(e) >= 0; }); noti.H = soloMet ? -1 : 1; }
    if (at.O) { if (perox) noti.O = -1; else if (at.F && els.length === 2) noti.O = 2; else noti.O = -2; }
    ['Cl','Br','I'].forEach(function (x) { if (at[x] && !at.O && !at.F && noti[x] === undefined) noti[x] = -1; });
    var som = 0; for (var e in noti) som += noti[e] * at[e];
    var incog = els.filter(function (e) { return noti[e] === undefined; });
    if (incog.length === 0) { for (var e2 in noti) on[e2] = noti[e2]; return on; }
    if (incog.length === 1) { var x = incog[0]; for (var e3 in noti) on[e3] = noti[e3]; on[x] = (Q - som) / at[x]; return on; }
    return null;
  }
  function elementiRedox(reag, prod) {
    var onR = {}, onP = {};
    reag.forEach(function (sp) { var o = numOssidazione(sp); if (o) for (var e in o) (onR[e] = onR[e] || []).push(o[e]); });
    prod.forEach(function (sp) { var o = numOssidazione(sp); if (o) for (var e in o) (onP[e] = onP[e] || []).push(o[e]); });
    var ox = [], rid = [];
    Object.keys(onR).forEach(function (e) {
      if (!onP[e]) return;
      var maxR = Math.max.apply(null, onR[e]), minR = Math.min.apply(null, onR[e]);
      var maxP = Math.max.apply(null, onP[e]), minP = Math.min.apply(null, onP[e]);
      if (maxP > maxR || minP > minR) ox.push(e);
      if (minP < minR || maxP < maxR) rid.push(e);
    });
    return { ox: ox, rid: rid };
  }
  function eRedox(reag, prod) { var c = elementiRedox(reag, prod); return c.ox.length > 0 && c.rid.length > 0; }

  function spAux() {
    return { H2O: { atomi: { H: 2, O: 1 }, carica: 0, raw: 'H2O' }, Hp: { atomi: { H: 1 }, carica: 1, raw: 'H+' },
      OHm: { atomi: { O: 1, H: 1 }, carica: -1, raw: 'OH-' }, e: { atomi: {}, carica: -1, raw: 'e-', elettrone: true } };
  }
  function sommaLato(side, ch) { return side.reduce(function (s, x) { return ch === 'q' ? s + x.sp.carica * x.coef : s + (x.sp.atomi[ch] || 0) * x.coef; }, 0); }
  function semireazione(rSp, pSp, el) {
    var AUX = spAux(), nR = rSp.atomi[el] || 0, nP = pSp.atomi[el] || 0, L = lcm(nR, nP);
    var sx = [{ sp: rSp, coef: L / nR }], dx = [{ sp: pSp, coef: L / nP }];
    var dO = sommaLato(sx, 'O') - sommaLato(dx, 'O'); if (dO > 0) dx.push({ sp: AUX.H2O, coef: dO }); else if (dO < 0) sx.push({ sp: AUX.H2O, coef: -dO });
    var dH = sommaLato(sx, 'H') - sommaLato(dx, 'H'); if (dH > 0) dx.push({ sp: AUX.Hp, coef: dH }); else if (dH < 0) sx.push({ sp: AUX.Hp, coef: -dH });
    var dQ = sommaLato(sx, 'q') - sommaLato(dx, 'q'), nE = Math.abs(dQ);
    if (dQ > 0) sx.push({ sp: AUX.e, coef: dQ }); else if (dQ < 0) dx.push({ sp: AUX.e, coef: -dQ });
    return { sx: sx, dx: dx, nE: nE };
  }
  function scala(semi, k) { function m(l) { return l.map(function (x) { return { sp: x.sp, coef: x.coef * k }; }); } return { sx: m(semi.sx), dx: m(semi.dx), nE: semi.nE * k }; }
  function fondiLato(side) { var map = {}, ord = []; side.forEach(function (x) { var k = x.sp.raw; if (!(k in map)) { map[k] = { sp: x.sp, coef: 0 }; ord.push(k); } map[k].coef += x.coef; }); return ord.map(function (k) { return map[k]; }); }
  function pulisci(s) { return { sx: fondiLato(s.sx), dx: fondiLato(s.dx), nE: s.nE }; }
  function scegliCoppie(reag, prod, elOx, elRid) {
    function onDi(sp, el) { var o = numOssidazione(sp); return (o && o[el] !== undefined) ? o[el] : null; }
    var ordine = (elRid !== 'O' && elRid !== 'H' && (elOx === 'O' || elOx === 'H')) ? ['rid', 'ox'] : ['ox', 'rid'];
    var usedR = {}, usedP = {}, couple = {};
    ordine.forEach(function (which) {
      var el = which === 'ox' ? elOx : elRid, verso = which === 'ox' ? 1 : -1, best = null;
      reag.forEach(function (rs) {
        if (!rs.atomi[el] || usedR[rs.raw]) return; var onr = onDi(rs, el); if (onr === null) return;
        prod.forEach(function (ps) {
          if (!ps.atomi[el] || usedP[ps.raw]) return; var onp = onDi(ps, el); if (onp === null) return;
          var d = onp - onr; if ((verso > 0 && d > 0) || (verso < 0 && d < 0)) { var sc = Math.abs(d); if (!best || sc > best.sc) best = { r: rs, p: ps, sc: sc }; }
        });
      });
      if (best) { usedR[best.r.raw] = true; usedP[best.p.raw] = true; couple[which] = best; }
    });
    return (couple.ox && couple.rid) ? couple : null;
  }
  function bilanciaRedox(reag, prod, ambiente) {
    var cambi = elementiRedox(reag, prod);
    function scegli(arr) { var f = arr.filter(function (e) { return e !== 'O' && e !== 'H'; }); return (f[0] || arr[0]); }
    var elOx = scegli(cambi.ox), elRid = scegli(cambi.rid); if (!elOx || !elRid) return null;
    var coppie = scegliCoppie(reag, prod, elOx, elRid); if (!coppie) return null;
    var rOx = coppie.ox.r, pOx = coppie.ox.p, rRid = coppie.rid.r, pRid = coppie.rid.p;
    var semiOx = semireazione(rOx, pOx, elOx), semiRid = semireazione(rRid, pRid, elRid);
    if (!semiOx.nE || !semiRid.nE) return null;
    var L = lcm(semiOx.nE, semiRid.nE), oxS = scala(semiOx, L / semiOx.nE), ridS = scala(semiRid, L / semiRid.nE);
    var net = {}, ord = [];
    function add(side, sg) { side.forEach(function (x) { var k = x.sp.raw; if (!(k in net)) { net[k] = { sp: x.sp, coef: 0 }; ord.push(k); } net[k].coef += sg * x.coef; }); }
    add(oxS.sx, 1); add(ridS.sx, 1); add(oxS.dx, -1); add(ridS.dx, -1);
    if (net['e-'] && Math.abs(net['e-'].coef) > 1e-9) return null; delete net['e-'];
    var base = null;
    if (ambiente === 'basico' && net['H+'] && Math.abs(net['H+'].coef) > 1e-9) {
      var k2 = net['H+'].coef; delete net['H+']; var AUX = spAux();
      function bump(raw, sp, d) { if (!(raw in net)) { net[raw] = { sp: sp, coef: 0 }; ord.push(raw); } net[raw].coef += d; }
      bump('H2O', AUX.H2O, k2); bump('OH-', AUX.OHm, -k2); base = true;
    }
    var voci = ord.map(function (k) { return net[k]; }).filter(function (v) { return v && Math.abs(v.coef) > 1e-9; });
    var coefs = voci.map(function (v) { return Math.round(Math.abs(v.coef)); });
    var g2 = coefs.reduce(function (a, b) { return gcd(a, b); }, 0) || 1;
    var reagF = [], prodF = [];
    voci.forEach(function (v) { var c = Math.round(Math.abs(v.coef)) / g2; if (v.coef > 0) reagF.push({ sp: v.sp, coef: c }); else prodF.push({ sp: v.sp, coef: c }); });
    return { tipo: 'redox', ambiente: ambiente, elOx: elOx, elRid: elRid, semiOx: pulisci(semiOx), semiRid: pulisci(semiRid), reagenti: reagF, prodotti: prodF, base: base };
  }
  function bilanciaGenerale(reag, prod) {
    var specie = reag.concat(prod), n = specie.length; if (n < 2) return null;
    var elset = {}; specie.forEach(function (sp) { for (var e in sp.atomi) elset[e] = 1; });
    var els = Object.keys(elset), m = els.length, A = [];
    for (var i = 0; i < m; i++) { var row = []; for (var j = 0; j < n; j++) { var c = specie[j].atomi[els[i]] || 0; row.push(j < reag.length ? c : -c); } A.push(row); }
    var qrow = []; for (var j2 = 0; j2 < n; j2++) qrow.push(j2 < reag.length ? specie[j2].carica : -specie[j2].carica);
    if (qrow.some(function (x) { return x !== 0; })) A.push(qrow);
    var aug = A.map(function (r) { return r.concat([0]); });
    var fix = new Array(n + 1).fill(0); fix[0] = 1; fix[n] = 1; aug.push(fix);
    var rows = aug.length, cols = n + 1, piv = 0;
    for (var col = 0; col < n && piv < rows; col++) {
      var mx = piv; for (var r2 = piv + 1; r2 < rows; r2++) if (Math.abs(aug[r2][col]) > Math.abs(aug[mx][col])) mx = r2;
      if (Math.abs(aug[mx][col]) < 1e-10) continue;
      var tmp = aug[piv]; aug[piv] = aug[mx]; aug[mx] = tmp;
      var pv = aug[piv][col]; for (var c2 = 0; c2 < cols; c2++) aug[piv][c2] /= pv;
      for (var r3 = 0; r3 < rows; r3++) { if (r3 === piv) continue; var f = aug[r3][col]; for (var c3 = 0; c3 < cols; c3++) aug[r3][c3] -= f * aug[piv][c3]; }
      piv++;
    }
    var x = new Array(n).fill(0);
    for (var i2 = 0; i2 < Math.min(piv, n); i2++) for (var c4 = 0; c4 < n; c4++) if (Math.abs(aug[i2][c4] - 1) < 1e-8) { x[c4] = aug[i2][n]; break; }
    var scale = 1;
    for (var i3 = 0; i3 < n; i3++) { if (Math.abs(x[i3]) < 1e-8) return null; for (var den = 1; den <= 60; den++) if (Math.abs(x[i3] * den - Math.round(x[i3] * den)) < 0.001) { scale = lcm(scale, den); break; } }
    var coef = x.map(function (v) { return Math.round(v * scale); });
    if (coef.some(function (v) { return v <= 0; })) return null;
    var g3 = coef.reduce(function (a, b) { return gcd(a, b); }, 0) || 1; coef = coef.map(function (v) { return v / g3; });
    return { tipo: 'generale', reagenti: reag.map(function (sp, k) { return { sp: sp, coef: coef[k] }; }), prodotti: prod.map(function (sp, k) { return { sp: sp, coef: coef[reag.length + k] }; }) };
  }
  function verificaBilancio(ris) {
    var el = {}, qL = 0, qR = 0;
    ris.reagenti.forEach(function (x) { for (var e in x.sp.atomi) el[e] = (el[e] || 0) + x.sp.atomi[e] * x.coef; qL += x.sp.carica * x.coef; });
    ris.prodotti.forEach(function (x) { for (var e in x.sp.atomi) el[e] = (el[e] || 0) - x.sp.atomi[e] * x.coef; qR += x.sp.carica * x.coef; });
    var okEl = Object.keys(el).every(function (e) { return Math.abs(el[e]) < 1e-6; });
    return { ok: okEl && Math.abs(qL - qR) < 1e-6, atomi: el, caricaSx: qL, caricaDx: qR };
  }
  function bilancia(reag, prod, ambiente) { var r = eRedox(reag, prod) ? bilanciaRedox(reag, prod, ambiente || 'acido') : null;
    if (r) {
      /* le semireazioni non vedono gli ioni spettatori e il reagente che fa anche da acido (KMnO4 + HCl):
         se il conto non chiude o una specie scritta e' sparita, vale il bilanciamento generale */
      var usate = {}; r.reagenti.concat(r.prodotti).forEach(function (x) { usate[x.sp.raw] = 1; });
      var sparite = reag.concat(prod).some(function (sp) { return !usate[sp.raw] && Object.keys(sp.atomi).some(function (e) { return e !== 'H' && e !== 'O'; }); });
      var chiude = verificaBilancio(r).ok;
      if (chiude && !sparite) return r;
      return bilanciaGenerale(reag, prod) || (chiude ? r : null);
    }
    return bilanciaGenerale(reag, prod); }

  /* legge "A + B -> C + D" (frecce: -> => → ⟶ ⇌ =). Le specie si separano
     con un «+» tra spazi, così la carica attaccata (Fe^2+, H+) resta intatta. */
  function leggiReazione(testo) {
    var parti = String(testo).split(/->|=>|⟶|→|⇌|=/);
    if (parti.length !== 2) return null;
    function lato(s) { return s.split(/\s+\+\s+/).map(function (x) { return x.trim(); }).filter(Boolean).map(leggiSpecie); }
    var reag = lato(parti[0]), prod = lato(parti[1]);
    if (reag.indexOf(null) >= 0 || prod.indexOf(null) >= 0 || !reag.length || !prod.length) return null;
    return { reag: reag, prod: prod };
  }

  /* stechiometria: da una specie nota (massa in g o moli) a tutte le altre */
  function stechiometria(ris, raw, valore, unita) {
    var tutte = ris.reagenti.map(function (x) { return { x: x, lato: 'reag' }; }).concat(ris.prodotti.map(function (x) { return { x: x, lato: 'prod' }; }));
    var base = null; tutte.forEach(function (o) { if (o.x.sp.raw === raw) base = o; });
    if (!base) return null;
    var Mb = massaMolare(base.x.sp.atomi);
    var nBase = unita === 'mol' ? valore : valore / Mb;
    var perCoef = nBase / base.x.coef;
    return tutte.map(function (o) { var M = massaMolare(o.x.sp.atomi), n = perCoef * o.x.coef; return { raw: o.x.sp.raw, sp: o.x.sp, coef: o.x.coef, M: M, n: n, m: n * M, lato: o.lato }; });
  }

  /* ══════════════════ FORMATTAZIONE ══════════════════ */
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function n4(v) { if (!isFinite(v)) return '—'; if (v === 0) return '0'; var a = Math.abs(v); if (a >= 1e-3 && a < 1e5) return String(+v.toPrecision(4)); return v.toExponential(3); }
  /* formula → con pedici e cariche in apice */
  function fChim(raw) {
    var s = String(raw);
    /* carica in coda */
    var car = '';
    var mc = s.match(/\^?(\d*)([+-])\s*$/);
    if (mc && (mc[1] !== '' || /\^/.test(s) || /[+-]$/.test(s))) {
      var seg = mc[1] === '' ? '' : mc[1];
      car = '<sup>' + esc(seg) + (mc[2] === '+' ? '+' : '−') + '</sup>';
      s = s.slice(0, mc.index).replace(/\^$/, '');
    }
    var out = esc(s).replace(/([A-Za-z\)\]])(\d+)/g, function (m, a, d) { return a + '<sub>' + d + '</sub>'; });
    /* idrati · */
    out = out.replace(/[.*·]/g, '·');
    return out + car;
  }
  function eqHtml(ris) {
    function lato(l) { return l.map(function (x) { return (x.coef > 1 ? '<b>' + x.coef + '</b> ' : '') + fChim(x.sp.raw); }).join('  +  '); }
    return lato(ris.reagenti) + '  →  ' + lato(ris.prodotti);
  }
  function semiHtml(semi) {
    function lato(l) { return l.map(function (x) { return (x.coef > 1 ? x.coef + ' ' : '') + fChim(x.sp.raw); }).join(' + '); }
    return lato(semi.sx) + ' → ' + lato(semi.dx);
  }

  /* ══════════════════ INTERFACCIA ══════════════════ */
  var ESEMPI = [
    { l: 'MnO₄⁻ + Fe²⁺ (acido)', v: 'MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', amb: 'acido' },
    { l: 'Cr₂O₇²⁻ + Fe²⁺ (acido)', v: 'Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+', amb: 'acido' },
    { l: 'MnO₄⁻ + C₂O₄²⁻ (acido)', v: 'MnO4^- + C2O4^2- -> Mn^2+ + CO2', amb: 'acido' },
    { l: 'MnO₄⁻ + I⁻ (basico)', v: 'MnO4^- + I^- -> MnO2 + I2', amb: 'basico' },
    { l: 'Cu + HNO₃ dil. (acido)', v: 'Cu + NO3^- -> Cu^2+ + NO', amb: 'acido' },
    { l: 'Combustione C₃H₈', v: 'C3H8 + O2 -> CO2 + H2O', amb: 'acido' },
    { l: 'Al + Cl₂ (redox, bilancio generale)', v: 'Al + Cl2 -> AlCl3', amb: 'acido' },
    { l: 'Neutralizzazione', v: 'H2SO4 + NaOH -> Na2SO4 + H2O', amb: 'acido' }
  ];

  function stile() {
    if (D.getElementById('bsiLabRxCss')) return;
    var s = D.createElement('style'); s.id = 'bsiLabRxCss';
    s.textContent = [
      '.labrx-wrap{max-width:100%;box-sizing:border-box}',
      '.labrx-card{background:#0a1626;border:1px solid #12263c;border-radius:14px;padding:14px;margin:10px 0}',
      '.labrx-in{width:100%;box-sizing:border-box;background:#071221;border:1px solid #1d3650;color:#e8f3ff;border-radius:10px;padding:10px 12px;font-size:15px;font-family:ui-monospace,Menlo,monospace}',
      '.labrx-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}',
      '.labrx-btn{background:linear-gradient(135deg,#0c2a22,#10263a);border:1px solid #1d6b57;color:#5eead4;border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer}',
      '.labrx-btn:active{transform:translateY(1px)}',
      '.labrx-chip{background:#0b1e2e;border:1px solid #1d3650;color:#9fd8ff;border-radius:999px;padding:5px 11px;font-size:12px;cursor:pointer;white-space:nowrap}',
      '.labrx-chip:hover{border-color:#5eead4;color:#5eead4}',
      '.labrx-seg{display:inline-flex;border:1px solid #1d3650;border-radius:10px;overflow:hidden}',
      '.labrx-seg button{background:#071221;color:#9fb3c8;border:0;padding:8px 12px;font-size:13px;cursor:pointer}',
      '.labrx-seg button.on{background:#12324a;color:#5eead4;font-weight:700}',
      '.labrx-eq{font-size:19px;line-height:1.7;color:#eaf6ff;text-align:center;padding:8px 0;overflow-x:auto}',
      '.labrx-badge{display:inline-block;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;margin-bottom:6px}',
      '.labrx-semi{background:#071a16;border:1px solid #1d6b57;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:14px;color:#d6fff2;overflow-x:auto}',
      '.labrx-semi .pass{color:#8fd9c6;font-size:12px;margin-top:4px}',
      '.labrx-tab{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}',
      '.labrx-tab th,.labrx-tab td{border-bottom:1px solid #12263c;padding:6px 8px;text-align:right}',
      '.labrx-tab th:first-child,.labrx-tab td:first-child{text-align:left}',
      '.labrx-tab th{color:#8fa3b8;font-weight:600}',
      '.labrx-err{color:#ff9fa3;font-size:13px;padding:6px 0}',
      '.labrx-note{color:#8fa3b8;font-size:12px;margin-top:6px}'
    ].join('\n');
    D.head.appendChild(s);
  }

  function costruisci(div) {
    stile();
    var w = D.createElement('div'); w.className = 'labrx-wrap';
    w.innerHTML =
      '<div class="labrx-card">' +
      '<div style="font-size:13px;color:#9fb3c8;margin-bottom:6px">' + t('Scrivi la reazione — le specie separate da « + », la freccia « -&gt; ». Le cariche come <code>Fe^2+</code>, <code>MnO4^-</code>.', 'Write the reaction — species separated by « + », arrow « -&gt; ». Charges like <code>Fe^2+</code>, <code>MnO4^-</code>.') + '</div>' +
      '<input class="labrx-in" id="labrxIn" placeholder="MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="labrx-row">' +
      '<span style="font-size:13px;color:#9fb3c8">' + t('Ambiente (se redox):', 'Medium (if redox):') + '</span>' +
      '<span class="labrx-seg" id="labrxAmb"><button data-a="acido" class="on">' + t('Acido', 'Acidic') + '</button><button data-a="basico">' + t('Basico', 'Basic') + '</button></span>' +
      '<button class="labrx-btn" id="labrxGo">⚖️ ' + t('Bilancia', 'Balance') + '</button>' +
      '</div>' +
      '<div class="labrx-row" id="labrxEsempi" style="margin-top:12px"></div>' +
      '</div>' +
      '<div id="labrxOut"></div>';
    div.appendChild(w);

    var inp = w.querySelector('#labrxIn'), out = w.querySelector('#labrxOut'), ambBox = w.querySelector('#labrxAmb');
    var ambiente = 'acido';
    ambBox.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { ambBox.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); ambiente = b.getAttribute('data-a'); if (inp.value.trim()) esegui(); };
    });
    var ec = w.querySelector('#labrxEsempi');
    ESEMPI.forEach(function (ex) {
      var c = D.createElement('span'); c.className = 'labrx-chip'; c.textContent = ex.l;
      c.onclick = function () { inp.value = ex.v; ambiente = ex.amb; ambBox.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-a') === ex.amb); }); esegui(); };
      ec.appendChild(c);
    });
    w.querySelector('#labrxGo').onclick = esegui;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') esegui(); });

    function esegui() {
      out.innerHTML = '';
      var testo = inp.value.trim(); if (!testo) return;
      var lettura = leggiReazione(testo);
      if (!lettura) { out.innerHTML = '<div class="labrx-card labrx-err">' + t('Non riesco a leggere la reazione. Usa il formato « A + B -&gt; C + D » con gli spazi attorno a « + ».', 'I cannot read the reaction. Use « A + B -&gt; C + D » with spaces around « + ».') + '</div>'; return; }
      /* massa molare sconosciuta? */
      var ignoti = [];
      lettura.reag.concat(lettura.prod).forEach(function (sp) { for (var e in sp.atomi) if (!MA[e]) ignoti.push(e); });
      var ris;
      try { ris = bilancia(lettura.reag, lettura.prod, ambiente); } catch (e) { ris = null; }
      if (!ris) { out.innerHTML = '<div class="labrx-card labrx-err">' + t('Non sono riuscito a bilanciare questa reazione in modo univoco. Controlla formule e cariche.', 'I could not balance this reaction uniquely. Check formulas and charges.') + '</div>'; return; }
      var v = verificaBilancio(ris);
      renderRisultato(out, ris, v, ignoti);
    }
  }

  function renderRisultato(out, ris, v, ignoti) {
    var redox = ris.tipo === 'redox';
    var html = '<div class="labrx-card">';
    html += '<span class="labrx-badge" style="' + (redox ? 'background:#10263a;color:#5eead4;border:1px solid #1d6b57' : 'background:#1a1030;color:#c9b6ff;border:1px solid #4a3a7a') + '">' +
      (redox ? t('REDOX · metodo delle semireazioni · ambiente ' + (ris.ambiente === 'basico' ? 'basico' : 'acido'), 'REDOX · half-reaction method · ' + (ris.ambiente === 'basico' ? 'basic' : 'acidic') + ' medium') : t('Bilanciamento generale', 'General balancing')) + '</span>';
    html += '<div class="labrx-eq">' + eqHtml(ris) + '</div>';
    if (!v.ok) html += '<div class="labrx-err">⚠ ' + t('attenzione: il bilancio non chiude, controlla le formule', 'warning: the balance does not close, check the formulas') + '</div>';
    else html += '<div class="labrx-note">✓ ' + t('bilancio verificato: ogni elemento e la carica tornano su entrambi i lati', 'balance verified: every element and the charge match on both sides') + '</div>';
    html += '</div>';

    if (redox) {
      html += '<div class="labrx-card"><div style="font-weight:700;color:#5eead4;margin-bottom:4px">' + t('Le due semireazioni', 'The two half-reactions') + '</div>';
      html += '<div class="labrx-semi"><b>' + t('Ossidazione', 'Oxidation') + '</b> (' + ris.elOx + ' ' + t('cede e⁻', 'loses e⁻') + ')<br>' + semiHtml(ris.semiOx) + '</div>';
      html += '<div class="labrx-semi"><b>' + t('Riduzione', 'Reduction') + '</b> (' + ris.elRid + ' ' + t('acquista e⁻', 'gains e⁻') + ')<br>' + semiHtml(ris.semiRid) + '</div>';
      html += '<div class="labrx-note">' + t('Si pareggiano gli elettroni (minimo comune multiplo), si sommano le semireazioni e si semplificano H⁺/H₂O comuni' + (ris.base ? '; in ambiente basico gli H⁺ si convertono con OH⁻ in H₂O.' : '.'), 'Electrons are matched (LCM), the half-reactions are summed and common H⁺/H₂O are simplified' + (ris.base ? '; in basic medium H⁺ are converted with OH⁻ into H₂O.' : '.')) + '</div></div>';
    }

    /* tabella massa molare */
    var tutte = ris.reagenti.concat(ris.prodotti);
    html += '<div class="labrx-card"><div style="font-weight:700;color:#9fd8ff;margin-bottom:4px">' + t('Massa molare delle specie', 'Molar mass of the species') + '</div>';
    html += '<table class="labrx-tab"><tr><th>' + t('specie', 'species') + '</th><th>' + t('coeff.', 'coeff.') + '</th><th>MM (g/mol)</th></tr>';
    tutte.forEach(function (x) { var M = massaMolare(x.sp.atomi); html += '<tr><td>' + fChim(x.sp.raw) + '</td><td>' + x.coef + '</td><td>' + (isFinite(M) ? n4(M) : '—') + '</td></tr>'; });
    html += '</table>';
    if (ignoti.length) html += '<div class="labrx-note">' + t('massa molare non disponibile per: ', 'molar mass unavailable for: ') + ignoti.join(', ') + '</div>';
    html += '</div>';

    /* pannello stechiometria */
    html += '<div class="labrx-card"><div style="font-weight:700;color:#5eead4;margin-bottom:6px">' + t('Dalla quantità di una specie a tutte le altre', 'From one species to all the others') + '</div>';
    html += '<div class="labrx-row"><select class="labrx-in" id="labrxSp" style="width:auto;flex:1;min-width:120px">';
    tutte.forEach(function (x, i) { html += '<option value="' + esc(x.sp.raw) + '">' + esc(x.sp.raw) + '</option>'; });
    html += '</select><input class="labrx-in" id="labrxVal" style="width:90px" inputmode="decimal" placeholder="10" value="10">';
    html += '<span class="labrx-seg" id="labrxUn"><button data-u="g" class="on">g</button><button data-u="mol">mol</button></span>';
    html += '<button class="labrx-btn" id="labrxCalc">' + t('Calcola', 'Compute') + '</button></div>';
    html += '<div id="labrxSteOut"></div></div>';

    out.innerHTML = html;

    var unita = 'g';
    var unBox = out.querySelector('#labrxUn');
    unBox.querySelectorAll('button').forEach(function (b) { b.onclick = function () { unBox.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); unita = b.getAttribute('data-u'); }; });
    out.querySelector('#labrxCalc').onclick = function () {
      var raw = out.querySelector('#labrxSp').value, val = parseFloat(String(out.querySelector('#labrxVal').value).replace(',', '.'));
      var dst = out.querySelector('#labrxSteOut');
      if (!isFinite(val) || val <= 0) { dst.innerHTML = '<div class="labrx-err">' + t('inserisci una quantità positiva', 'enter a positive quantity') + '</div>'; return; }
      var tab = stechiometria(ris, raw, val, unita);
      if (!tab) { dst.innerHTML = '<div class="labrx-err">—</div>'; return; }
      var h = '<table class="labrx-tab"><tr><th>' + t('specie', 'species') + '</th><th>' + t('lato', 'side') + '</th><th>mol</th><th>' + t('massa (g)', 'mass (g)') + '</th></tr>';
      tab.forEach(function (r) {
        var lat = r.lato === 'reag' ? t('reag.', 'react.') : t('prod.', 'prod.');
        h += '<tr><td>' + fChim(r.raw) + '</td><td style="text-align:left;color:#8fa3b8">' + lat + '</td><td>' + n4(r.n) + '</td><td>' + (isFinite(r.m) ? n4(r.m) : '—') + '</td></tr>';
      });
      h += '</table><div class="labrx-note">' + t('dalla specie nota si ricavano le moli (n = m/MM), poi le moli di ogni specie in proporzione ai coefficienti, infine la massa (m = n·MM).', 'from the known species: moles (n = m/MM), then each species in proportion to the coefficients, then mass (m = n·MM).') + '</div>';
      dst.innerHTML = h;
    };
  }

  /* ══════════════════ REGISTRAZIONE SEZIONE ══════════════════ */
  F.sezione('slabreaz', {
    titolo: ['⚗️ Laboratorio reazioni', '⚗️ Reaction lab'],
    sotto: ['Scrivi le specie: bilancio automatico (generale o redox col metodo delle semireazioni, acido/basico), massa molare, moli e massa di ogni specie.',
      'Write the species: automatic balancing (general or redox by the half-reaction method, acidic/basic), molar mass, moles and mass of every species.'],
    schede: [{ nome: ['Laboratorio', 'The lab'], costruisci: function (div) { costruisci(div); } }]
  });

  /* ══════════════════ STRUMENTO IA (Spectra) ══════════════════ */
  var STRUMENTO = {
    name: 'laboratorio_reazioni',
    description: 'Apre il «Laboratorio reazioni» e bilancia una reazione chimica, da sola redox col metodo delle semireazioni (acido/basico) o generale, calcolando i coefficienti stechiometrici, la massa molare, le moli e la massa di ogni specie. Usalo per bilanciare equazioni, per il metodo ione-elettrone e per la stechiometria.',
    parameters: {
      type: 'object',
      properties: {
        reazione: { type: 'string', description: 'La reazione nel formato "A + B -> C + D", specie separate da « + », cariche come Fe^2+ o MnO4^-. Opzionale: se assente apre solo la sezione.' },
        ambiente: { type: 'string', enum: ['acido', 'basico'], description: 'Ambiente per il bilanciamento redox (default acido).' }
      },
      required: []
    },
    execute: function (a) {
      a = a || {};
      if (typeof g.goSection === 'function') g.goSection('slabreaz');
      else if (F && F.apri) F.apri('slabreaz');
      var amb = a.ambiente === 'basico' ? 'basico' : 'acido';
      if (a.reazione) {
        var lett = leggiReazione(a.reazione);
        if (!lett) return Promise.resolve({ ok: false, errore: 'reazione non leggibile', formato: 'A + B -> C + D' });
        var ris = bilancia(lett.reag, lett.prod, amb);
        if (!ris) return Promise.resolve({ ok: false, errore: 'non bilanciabile in modo univoco' });
        var v = verificaBilancio(ris);
        function lato(l) { return l.map(function (x) { return (x.coef > 1 ? x.coef + ' ' : '') + x.sp.raw; }).join(' + '); }
        var risp = { ok: true, aperto: 'slabreaz', tipo: ris.tipo, bilanciata: lato(ris.reagenti) + ' -> ' + lato(ris.prodotti), verificata: v.ok,
          masse_molari: ris.reagenti.concat(ris.prodotti).map(function (x) { return { specie: x.sp.raw, coeff: x.coef, MM: +massaMolare(x.sp.atomi).toFixed(3) }; }) };
        if (ris.tipo === 'redox') { risp.ambiente = ris.ambiente; risp.semireazione_ossidazione = semiHtml(ris.semiOx).replace(/<[^>]+>/g, ''); risp.semireazione_riduzione = semiHtml(ris.semiRid).replace(/<[^>]+>/g, ''); }
        /* riempie anche il campo della pagina, se c'è */
        setTimeout(function () { try { var inp = D.getElementById('labrxIn'); if (inp) { inp.value = a.reazione; var go = D.getElementById('labrxGo'); if (go) go.click(); } } catch (e) {} }, 400);
        return Promise.resolve(risp);
      }
      return Promise.resolve({ ok: true, aperto: 'slabreaz' });
    }
  };
  function registra() { var Ts = g.BSI_AI_TOOLS; if (!Ts || !Ts.push) return false; if (!Ts.some(function (x) { return x.name === STRUMENTO.name; })) Ts.push(STRUMENTO); return true; }
  if (!registra()) { var kk = 0, ti = setInterval(function () { if (registra() || ++kk > 40) clearInterval(ti); }, 500); }

  /* ══════════════════ EXPORT (per i banchi di prova) ══════════════════ */
  g.BSILabReazioni = {
    MA: MA, leggiSpecie: leggiSpecie, massaMolare: massaMolare, numOssidazione: numOssidazione,
    eRedox: eRedox, elementiRedox: elementiRedox, bilancia: bilancia, bilanciaRedox: bilanciaRedox,
    bilanciaGenerale: bilanciaGenerale, verificaBilancio: verificaBilancio, leggiReazione: leggiReazione,
    stechiometria: stechiometria
  };
})(typeof window !== 'undefined' ? window : globalThis);
