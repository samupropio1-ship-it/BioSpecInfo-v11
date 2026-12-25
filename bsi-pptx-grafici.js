/* ═══════════════════════════════════════════════════════════════════════════
   bsi-pptx-grafici.js — i grafici di PowerPoint, ridisegnati dai loro numeri
   BioSpecInfo · © Samuele Pio Provenzano

   Un grafico in un .pptx non è un'immagine: è una tabella di valori con le sue
   regole (tipo, assi, colori). Qui si leggono i valori salvati nel file e si
   disegna un SVG. Tipi: colonne, barre, linee, aree (affiancate, in pila, al
   100 %), torta, ciambella, dispersione, bolle, radar, misti con asse a destra,
   assi logaritmici, etichette dei dati, barre d'errore, tendenza lineare.
   I grafici 3D si disegnano in piano, con gli stessi valori.

   USO  BSIPptxGrafici.svg(chartSpace, {tema, mappa}, larghezza, altezza) → {svg, manca:[…]}
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  function figli(n, nome) { var r = []; if (n) for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (!nome || c.localName === nome) r.push(c); return r; }
  function f(n) { for (var i = 1; i < arguments.length && n; i++) n = figli(n, arguments[i])[0] || null; return n; }
  function v(n) { return n ? n.getAttribute('val') : null; }
  function vero(n) { return !!n && v(n) !== '0' && v(n) !== 'false'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function testoDi(n) { var o = ''; if (n) [].forEach.call(n.getElementsByTagName('*'), function (e) { if (e.localName === 't') o += e.textContent; else if (e.localName === 'p' && o) o += ' '; }); return o.trim(); }
  /* i valori salvati: i buchi restano buchi */
  function valori(n, testo) { var c = n && (f(n, 'numRef', 'numCache') || f(n, 'numLit') || f(n, 'strRef', 'strCache') || f(n, 'strLit')), m = n && f(n, 'multiLvlStrRef', 'multiLvlStrCache'); if (m) { var L = f(m, 'lvl'), r0 = []; figli(L, 'pt').forEach(function (p) { r0[+p.getAttribute('idx')] = (f(p, 'v') || {}).textContent || ''; }); return r0; } if (!c) return null; var r = [], k = +v(f(c, 'ptCount')) || 0; for (var i = 0; i < k; i++) r.push(testo ? '' : null); figli(c, 'pt').forEach(function (p) { var x = (f(p, 'v') || {}).textContent; r[+p.getAttribute('idx')] = testo ? x : isFinite(parseFloat(x)) ? parseFloat(x) : null; }); r.fmt = (f(c, 'formatCode') || {}).textContent || ''; return r; }
  function EN() { return /^en/.test((g.document && g.document.documentElement.lang) || ''); }
  function dec1(s) { return EN() ? s : s.replace('.', ','); }
  function data1900(x) { var d = new Date(Math.round((x - 25569) * 864e5)); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }
  function numero(x, fmt, passo) {
    if (x == null || !isFinite(x)) return ''; fmt = String(fmt || '').split(';')[0];
    if (/[dy]{2}/i.test(fmt) && !/[0#]/.test(fmt)) return data1900(x);
    var pc = /%/.test(fmt), y = pc ? x * 100 : x, m = fmt.match(/\.(0+)/), dec = m ? m[1].length : /^(general|standard)?$/i.test(fmt) ? null : /[0#]/.test(fmt) ? 0 : null;
    if (/E[+-]0/i.test(fmt)) return x.toExponential(dec == null ? 1 : dec).replace('.', EN() ? '.' : ',').replace('e+', '·10^').replace('e-', '·10^−');
    if (dec == null || (passo && dec < 6 && Math.abs(passo * (pc ? 100 : 1)) < Math.pow(10, -dec) * 0.999)) { if (!pc && y !== 0 && (Math.abs(y) >= 1e7 || Math.abs(y) < 1e-4)) return y.toExponential(1).replace('.', EN() ? '.' : ',').replace('e+', '·10^').replace('e-', '·10^−'); return dec1(String(+y.toPrecision(6))).replace('-', '−') + (pc ? '%' : ''); }
    var s = Math.abs(y).toFixed(dec).split('.'); if (/#,##/.test(fmt)) s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, '.'); return (y < 0 ? '−' : '') + s.join(EN() ? '.' : ',') + (pc ? '%' : '');
  }
  function passoBello(d) { var e = Math.pow(10, Math.floor(Math.log10(d))), m = d / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; }
  function scala(min, max, asse, quanti) {
    var sc = f(asse, 'scaling'), lg = +v(f(sc, 'logBase')) || 0, a = v(f(sc, 'min')), b = v(f(sc, 'max')), um = +v(f(asse, 'majorUnit')) || 0, T = [], x;
    if (!isFinite(min)) { min = 0; max = 1; }
    if (lg > 1) { var lo = Math.log(a != null && +a > 0 ? +a : min > 0 ? min : 1) / Math.log(lg), hi = Math.log(b != null ? +b : max > 0 ? max : 10) / Math.log(lg); if (a == null) lo = Math.floor(lo + 1e-9); if (b == null) hi = Math.ceil(hi - 1e-9); if (hi <= lo) hi = lo + 1; for (x = Math.ceil(lo - 1e-9); x <= hi + 1e-9; x++) T.push(Math.pow(lg, x)); return { p: function (y) { return y > 0 ? (Math.log(y) / Math.log(lg) - lo) / (hi - lo) : 0; }, T: T, passo: 0, min: Math.pow(lg, lo), max: Math.pow(lg, hi), giu: v(f(sc, 'orientation')) === 'maxMin' }; }
    if (min === max) { if (min > 0) min = 0; else if (max < 0) max = 0; else max = 1; }
    if (a == null && min > 0 && min < max * 5 / 6) min = 0; if (b == null && max < 0 && max > min * 5 / 6) max = 0;
    var p = um || passoBello(((b != null ? +b : max) - (a != null ? +a : min)) / (quanti || 6));
    var A = a != null ? +a : Math.floor(min / p + 1e-9) * p, B = b != null ? +b : Math.ceil(max / p * (1 + 1e-9)) * p; if (b == null && B - max < p * 0.05 && max > 0) B += p; if (B <= A) B = A + p;
    for (x = Math.ceil(A / p - 1e-9) * p; x <= B + p * 1e-6 && T.length < 200; x += p) T.push(Math.abs(x) < p * 1e-6 ? 0 : x);
    return { p: function (y) { return (y - A) / (B - A); }, T: T, passo: p, min: A, max: B, giu: v(f(sc, 'orientation')) === 'maxMin' };
  }

  function svg(radice, amb, W, H) {
    var ch = f(radice, 'chart'), pa = f(ch, 'plotArea'), col = g.BSIPptx.colore, manca = [], O = [], ink = '#404040', fs = Math.max(7, Math.min(16, (+((f(radice, 'txPr', 'p', 'pPr', 'defRPr') || radice).getAttribute('sz')) || 1200) / 100));
    if (!pa) return null; var ct = f(radice, 'txPr', 'p', 'pPr', 'defRPr', 'solidFill'); if (ct) ink = col(ct, amb) || ink; else { var k1 = amb.tema[amb.mappa.tx1 || 'dk1']; if (k1) ink = '#' + k1; }
    function acc(i) { var c = amb.tema['accent' + (i % 6 + 1)] || ['4472C4', 'ED7D31', 'A5A5A5', 'FFC000', '5B9BD5', '70AD47'][i % 6]; var n = parseInt(c, 16), k = Math.floor(i / 6) ? 0.6 : 1; return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (x) { return Math.round(x * k); }).join(',') + ')'; }
    function pieno(sp, d) { if (!sp) return d; if (f(sp, 'noFill')) return 'none'; var s = f(sp, 'solidFill') || f(sp, 'gradFill', 'gsLst', 'gs'); return s && col(s, amb) || d; }
    function riga(sp, d, w) { var ln = f(sp, 'ln'); if (ln && f(ln, 'noFill')) return null; return { c: ln && f(ln, 'solidFill') && col(f(ln, 'solidFill'), amb) || d, w: ln && ln.getAttribute('w') ? Math.max(0.6, ln.getAttribute('w') / 12700) : w, d: ln && f(ln, 'prstDash') && v(f(ln, 'prstDash')) !== 'solid' ? ' stroke-dasharray="5 3"' : '' }; }
    function T(x, y, s, o) { o = o || {}; O.push('<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + (o.c || ink) + '" font-size="' + (o.s || fs) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.b ? ' font-weight="700"' : '') + (o.r ? ' transform="rotate(' + o.r + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"' : '') + '>' + esc(s).replace(/\^(−?\d+)/g, function (_, e) { return '<tspan dy="-' + (o.s || fs) * 0.4 + '" font-size="70%">' + e + '</tspan>'; }) + '</text>'); }
    function L(x1, y1, x2, y2, c, w, d) { O.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '"' + (d || '') + '/>'); }
    function segno(tp, x, y, r, c) { var m = { square: 'M-1-1H1V1H-1Z', diamond: 'M0-1.3L1.3 0L0 1.3L-1.3 0Z', triangle: 'M0-1.2L1.2 1H-1.2Z', x: 'M-1-1L1 1M1-1L-1 1', plus: 'M0-1V1M-1 0H1', star: 'M-1-1L1 1M1-1L-1 1M0-1V1', dash: 'M-1 0H1' }[tp]; O.push(m ? '<path d="' + m + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + r + ')" fill="' + (/^(x|plus|star|dash)$/.test(tp) ? 'none' : c) + '" stroke="' + c + '" stroke-width="' + (1.5 / r) + '"/>' : '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '"/>'); }

    /* ── lettura ── */
    var tipi = figli(pa).filter(function (n) { return /Chart$/.test(n.localName); }), assi = {}; figli(pa).forEach(function (n) { if (/Ax$/.test(n.localName)) assi[v(f(n, 'axId'))] = n; });
    var serie = [], cont = 0;
    tipi.forEach(function (tn) {
      var tp = tn.localName.replace(/3?D?Chart$/, ''), gr = v(f(tn, 'grouping')) || (tp === 'bar' ? 'clustered' : 'standard'), ids = figli(tn, 'axId').map(v), va = tp === 'scatter' || tp === 'bubble' ? null : vero(f(tn, 'varyColors'));
      if (/^(stock|surface|ofPie)$/.test(tp)) { manca.push(tp === 'stock' ? 'grafico azionario' : tp === 'surface' ? 'grafico a superficie' : 'torta di torta'); if (tp !== 'ofPie') return; tp = 'pie'; }
      figli(tn, 'ser').forEach(function (s) {
        var i = v(f(s, 'idx')) != null ? +v(f(s, 'idx')) : cont, sp = f(s, 'spPr'), dl = f(s, 'dLbls') || f(tn, 'dLbls'), S = { tp: tp, gr: gr, ids: ids, oriz: v(f(tn, 'barDir')) === 'bar', gap: +v(f(tn, 'gapWidth')) || 150, sov: +v(f(tn, 'overlap')) || 0, i: i, tn: tn, sp: sp, buco: +v(f(tn, 'holeSize')) || 50, primo: +v(f(tn, 'firstSliceAng')) || 0, stile: v(f(tn, 'scatterStyle')) || v(f(tn, 'radarStyle')) };
        var tx = f(s, 'tx'); S.nome = tx ? (valori(tx, true) || [])[0] || (f(tx, 'v') || {}).textContent || '' : 'Serie ' + (cont + 1);
        S.cat = valori(f(s, 'cat'), true); S.catFmt = S.cat && S.cat.fmt; S.y = valori(f(s, 'val') || f(s, 'yVal')) || []; S.x = tp === 'scatter' || tp === 'bubble' ? valori(f(s, 'xVal')) : null; S.z = valori(f(s, 'bubbleSize'));
        if (S.x && S.x.every(function (q) { return q == null; })) S.x = null;
        S.col = /^(line|scatter|radar)$/.test(tp) ? (riga(sp, null) || {}).c || pieno(f(s, 'marker', 'spPr'), null) || acc(i) : pieno(sp, acc(i)); if (S.col === 'none') S.col = (riga(sp, acc(i)) || { c: 'none' }).c;
        S.ln = riga(sp, S.col, tp === 'area' || tp === 'bar' ? 0 : 2.25); S.liscia = vero(f(s, 'smooth')) || (tp === 'scatter' && /smooth/.test(S.stile) && !f(s, 'smooth')); S.mk = v(f(s, 'marker', 'symbol')); S.mr = (+v(f(s, 'marker', 'size')) || 5) / 2 + 0.7; S.mc = pieno(f(s, 'marker', 'spPr'), S.col); if (S.mc === 'none') S.mc = S.col;
        S.pc = {}; figli(s, 'dPt').forEach(function (d) { S.pc[v(f(d, 'idx'))] = pieno(f(d, 'spPr'), null); }); S.vario = va;
        S.eti = dl && !vero(f(dl, 'delete')) ? { val: vero(f(dl, 'showVal')), pct: vero(f(dl, 'showPercent')), cat: vero(f(dl, 'showCatName')), ser: vero(f(dl, 'showSerName')), fmt: f(dl, 'numFmt') && f(dl, 'numFmt').getAttribute('formatCode') } : {}; if (!S.eti.fmt || /general/i.test(S.eti.fmt)) S.eti.fmt = S.eti.pct ? '0%' : S.y.fmt;
        S.err = figli(s, 'errBars').map(function (e) { return { dir: v(f(e, 'errDir')) || 'y', tipo: v(f(e, 'errValType')), v: +v(f(e, 'val')) || 0, piu: valori(f(e, 'plus')), meno: valori(f(e, 'minus')), lato: v(f(e, 'errBarType')) || 'both' }; });
        S.tend = figli(s, 'trendline').map(function (t) { return { tipo: v(f(t, 'trendlineType')), c: (riga(f(t, 'spPr'), S.col, 1.5) || { c: S.col }).c, eq: vero(f(t, 'dispEq')), r2: vero(f(t, 'dispRSqr')) }; });
        serie.push(S); cont++;
      });
    });
    if (!serie.length) return null;
    var tot = Math.max.apply(null, serie.map(function (s) { return s.y.length; })), cat = (serie.filter(function (s) { return s.cat && s.cat.length; })[0] || {}).cat || [], cf = (serie.filter(function (s) { return s.cat; })[0] || {}).catFmt;
    if (cf && /[dy]{2}/i.test(cf)) cat = cat.map(function (c) { return c ? data1900(+c) : ''; });
    var pie = /^(pie|doughnut)$/.test(serie[0].tp), rad = serie[0].tp === 'radar';

    /* ── sfondo, titolo, legenda ── */
    var sf = pieno(f(radice, 'spPr'), null); if (sf && sf !== 'none') O.push('<rect width="' + W + '" height="' + H + '" fill="' + sf + '"/>');
    var bx = { l: 8, t: 6, r: W - 8, b: H - 6 }, ti = f(ch, 'title'), ts = ti ? testoDi(f(ti, 'tx')) || (serie.length === 1 ? serie[0].nome : '') : (!f(ch, 'autoTitleDeleted') || !vero(f(ch, 'autoTitleDeleted'))) && serie.length === 1 && pie ? serie[0].nome : '';
    if (ts) { var s1 = Math.min(fs * 1.35, W / Math.max(6, ts.length) * 1.8); T(W / 2, bx.t + s1, ts, { s: s1, b: true }); bx.t += s1 * 1.6; }
    var lg = f(ch, 'legend'); if (lg) {
      var cel = {}; figli(lg, 'legendEntry').forEach(function (e) { if (vero(f(e, 'delete'))) cel[v(f(e, 'idx'))] = 1; });
      var V = (pie || (serie.length === 1 && serie[0].vario && serie[0].tp === 'bar') ? cat.map(function (c, i) { return { n: c, c: serie[0].pc[i] || acc(i) }; }) : serie.map(function (s) { return { n: s.nome, c: s.col, l: /^(line|scatter|radar)$/.test(s.tp) }; })).filter(function (_, i) { return !cel[i]; }), po = v(f(lg, 'legendPos')) || 'r', lw = function (n) { return String(n).length * fs * 0.52 + fs * 2.4; };
      if (po === 'b' || po === 't') { var righe = [[]], x0 = 0; V.forEach(function (e) { var w = lw(e.n); if (x0 + w > W - 20 && x0) { righe.push([]); x0 = 0; } righe[righe.length - 1].push(e); x0 += w; }); var hh = righe.length * fs * 1.5, y = po === 'b' ? bx.b - hh + fs : bx.t + fs; righe.forEach(function (R) { var w = R.reduce(function (a, e) { return a + lw(e.n); }, 0), x = (W - w) / 2; R.forEach(function (e) { voce(x, y, e); x += lw(e.n); }); y += fs * 1.5; }); if (po === 'b') bx.b -= hh + 3; else bx.t += hh + 3; }
      else { var mw = Math.min(W * 0.4, Math.max.apply(null, V.map(function (e) { return lw(e.n); }))), yy = Math.max(bx.t + fs, (bx.t + bx.b) / 2 - V.length * fs * 0.75 + fs), xx = po === 'l' ? bx.l : bx.r - mw; V.forEach(function (e, i) { voce(xx, yy + i * fs * 1.5, e, mw); }); if (po === 'l') bx.l += mw + 6; else bx.r -= mw + 6; }
    }
    function voce(x, y, e, mx) { if (e.l) L(x, y - fs * 0.35, x + fs * 1.3, y - fs * 0.35, e.c, 2.5); else O.push('<rect x="' + x + '" y="' + (y - fs * 0.75) + '" width="' + fs * 0.8 + '" height="' + fs * 0.8 + '" fill="' + e.c + '"/>'); var n = String(e.n), q = mx ? Math.floor((mx - fs * 2) / fs / 0.52) : 99; T(x + fs * (e.l ? 1.6 : 1.1), y, n.length > q + 1 ? n.slice(0, q) + '…' : n, { a: 'start' }); }

    /* ── torta, ciambella, radar ── */
    if (pie) {
      var R = Math.min(bx.r - bx.l, bx.b - bx.t) / 2 - (serie[0].eti.cat ? fs * 1.6 : 4), cx = (bx.l + bx.r) / 2, cy = (bx.t + bx.b) / 2, dn = serie[0].tp === 'doughnut', r0 = dn ? R * serie[0].buco / 100 : 0;
      (dn ? serie : serie.slice(0, 1)).forEach(function (s, j, A) { var q = s.y.map(function (y) { return Math.max(0, y || 0); }), sm = q.reduce(function (a, b) { return a + b; }, 0) || 1, a = s.primo * Math.PI / 180 - Math.PI / 2, i0 = r0 + (R - r0) * j / A.length, i1 = r0 + (R - r0) * (j + 1) / A.length;
        q.forEach(function (y, i) { if (!y) return; var b = a + 2 * Math.PI * Math.min(y / sm, 0.99999), p = function (r, z) { return (cx + r * Math.cos(z)).toFixed(2) + ' ' + (cy + r * Math.sin(z)).toFixed(2); }, G = b - a > Math.PI ? 1 : 0; O.push('<path data-dato="' + y + '" d="M' + p(i1, a) + 'A' + i1 + ' ' + i1 + ' 0 ' + G + ' 1 ' + p(i1, b) + (i0 ? 'L' + p(i0, b) + 'A' + i0 + ' ' + i0 + ' 0 ' + G + ' 0 ' + p(i0, a) : 'L' + cx + ' ' + cy) + 'Z" fill="' + (s.pc[i] || acc(i)) + '" stroke="#fff" stroke-width="1"/>');
          var e = [], m = (a + b) / 2; if (s.eti.cat) e.push(cat[i]); if (s.eti.val) e.push(numero(y, s.eti.pct ? s.y.fmt : s.eti.fmt)); if (s.eti.pct) e.push(numero(y / sm, /%/.test(s.eti.fmt) ? s.eti.fmt : '0%')); if (e.length) { var rr = s.eti.cat && !dn ? R + fs * 0.9 : (i0 + i1) / 2 + (i0 ? 0 : R * 0.15); T(cx + rr * Math.cos(m), cy + rr * Math.sin(m) + fs * 0.35, e.join(' · '), { a: s.eti.cat && !dn ? (Math.cos(m) > 0.2 ? 'start' : Math.cos(m) < -0.2 ? 'end' : 'middle') : 'middle' }); } a = b; }); });
      return fatto();
    }
    if (rad) {
      var Rr = Math.min(bx.r - bx.l, bx.b - bx.t) / 2 - fs * 1.6, X0 = (bx.l + bx.r) / 2, Y0 = (bx.t + bx.b) / 2, ay = assi[serie[0].ids[1]], es = estremi(serie), Q = scala(Math.min(0, es[0]), es[1], ay, 5), pr = function (i, z) { var t = i / tot * 2 * Math.PI - Math.PI / 2; return [X0 + Rr * z * Math.cos(t), Y0 + Rr * z * Math.sin(t)]; };
      Q.T.forEach(function (z) { O.push('<polygon points="' + Array.from({ length: tot }, function (_, i) { return pr(i, Q.p(z)).join(); }).join(' ') + '" fill="none" stroke="#b9b9b9" stroke-width=".7"/>'); T(X0 - 4, Y0 - Rr * Q.p(z) + 3, numero(z, '', Q.passo), { a: 'end', s: fs * 0.8 }); }); for (var ir = 0; ir < tot; ir++) { var pz = pr(ir, 1), pl = pr(ir, 1 + fs / Rr); L(X0, Y0, pz[0], pz[1], '#b9b9b9', 0.7); T(pl[0], pl[1] + fs * 0.35, cat[ir] || ir + 1, { a: pl[0] > X0 + 5 ? 'start' : pl[0] < X0 - 5 ? 'end' : 'middle' }); }
      serie.forEach(function (s) { O.push('<polygon data-dato="1" points="' + s.y.map(function (y, i) { return pr(i, Q.p(y || 0)).join(); }).join(' ') + '" fill="' + (s.stile === 'filled' ? s.col : 'none') + '" fill-opacity=".5" stroke="' + s.col + '" stroke-width="2.2"/>'); }); return fatto();
    }
    function estremi(L0, k) { k = k || 'y'; var a = Infinity, b = -Infinity; L0.forEach(function (s) { (s[k] || []).forEach(function (y) { if (y != null) { a = Math.min(a, y); b = Math.max(b, y); } }); }); return [a, b]; }

    /* ── gli assi ── */
    var gruppi = {}; serie.forEach(function (s) { var k = s.ids.join(); (gruppi[k] = gruppi[k] || []).push(s); });
    var chiavi = Object.keys(gruppi), oriz = serie.some(function (s) { return s.tp === 'bar' && s.oriz; }), G = chiavi.slice(0, 2).map(function (k, j) {
      var S = gruppi[k], A = S[0].ids.map(function (i) { return assi[i]; }).filter(Boolean), xy = /^(scatter|bubble)$/.test(S[0].tp), aV = xy ? A.filter(function (n) { return /^[lr]$/.test(v(f(n, 'axPos'))); })[0] || A[1] : A.filter(function (n) { return n.localName === 'valAx'; })[0], aX = A.filter(function (n) { return n !== aV; })[0], e = [Infinity, -Infinity], pile = {};
      S.forEach(function (s) { var st = /stacked/i.test(s.gr) && !xy; s.base = []; s.cima = s.y.map(function (y, i) { if (!st || y == null) { s.base[i] = 0; if (y != null) { e[0] = Math.min(e[0], y); e[1] = Math.max(e[1], y); } return y; }
        var q = s.gr === 'percentStacked' ? S.filter(function (z) { return z.tp === s.tp; }).reduce(function (a, z) { return a + Math.abs(z.y[i] || 0); }, 0) || 1 : 1, kk = s.tp + i + (y < 0 && s.tp === 'bar' ? '-' : '+'), b = pile[kk] || 0; pile[kk] = b + y / q; s.base[i] = b; e[0] = Math.min(e[0], b, pile[kk]); e[1] = Math.max(e[1], b, pile[kk]); return pile[kk]; });
        s.err.forEach(function (r) { if (r.dir === 'y') s.y.forEach(function (y, i) { if (y != null) { e[0] = Math.min(e[0], s.cima[i] - errore(r, y, i, 0)); e[1] = Math.max(e[1], s.cima[i] + errore(r, y, i, 1)); } }); }); });
      if (S.some(function (s) { return s.tp === 'bar' || s.tp === 'area'; })) { e[0] = Math.min(0, e[0]); e[1] = Math.max(0, e[1]); }
      var pct = S[0].gr === 'percentStacked', Qy = scala(e[0], pct ? Math.min(e[1], 1) : e[1], aV, Math.max(3, Math.min(8, (bx.b - bx.t) / fs / 3)));
      if (pct) { if (e[0] >= 0) Qy = scala(0, 1, null, 5); Qy.max = Math.min(Qy.max, 1); Qy.T = Qy.T.filter(function (z) { return z <= 1.0001; }); Qy.p = function (y) { return (y - Qy.min) / (1 - Qy.min); }; Qy.fmt = '0%'; }
      var nf = f(aV, 'numFmt'); Qy.fmt = Qy.fmt || (nf && nf.getAttribute('sourceLinked') !== '1' ? nf.getAttribute('formatCode') : S[0].y.fmt || (nf && nf.getAttribute('formatCode')));
      var Qx = null; if (xy) { var ex = estremi(S, 'x'); if (!isFinite(ex[0])) ex = [1, tot]; Qx = scala(ex[0], ex[1], aX, Math.max(3, Math.min(9, (bx.r - bx.l) / fs / 5))); var nx = f(aX, 'numFmt'); Qx.fmt = nx && nx.getAttribute('sourceLinked') !== '1' ? nx.getAttribute('formatCode') : ''; }
      return { S: S, aV: aV, aX: aX, xy: xy, y: Qy, x: Qx, destra: j === 1 };
    });
    if (chiavi.length > 2) manca.push('un terzo asse');
    function errore(r, y, i, su) { var q = r.tipo === 'percentage' ? Math.abs(y) * r.v / 100 : r.tipo === 'cust' ? ((su ? r.piu : r.meno) || [])[i] || ((su ? r.piu : r.meno) || [])[0] || 0 : r.v; return r.lato === 'plus' && !su || r.lato === 'minus' && su ? 0 : q; }
    function nas(a) { return !a || vero(f(a, 'delete')) || v(f(a, 'tickLblPos')) === 'none'; } function tit(a) { return a && !vero(f(a, 'delete')) ? testoDi(f(a, 'title', 'tx')) : ''; }
    var G0 = G[0], tVal = tit(G0.aV), tCat = tit(G0.aX), lung = function (q) { return q.T.reduce(function (m, z) { return Math.max(m, numero(z, q.fmt, q.passo).replace(/\^/, '').length); }, 1) * fs * 0.55 + 6; };
    var cmax = cat.reduce(function (m, c) { return Math.max(m, String(c).length); }, 1), B = { l: bx.l, t: bx.t + fs * 0.6, r: bx.r - fs * 0.8, b: bx.b };
    if (oriz) { if (!nas(G0.aX)) B.l += Math.min(W * 0.35, cmax * fs * 0.52 + 8); if (tCat) B.l += fs * 1.4; if (!nas(G0.aV)) B.b -= fs * 1.5; if (tVal) B.b -= fs * 1.4; }
    else { if (!nas(G0.aV)) B.l += lung(G0.y); if (tVal) B.l += fs * 1.4; if (tCat) B.b -= fs * 1.4; if (G[1] && !nas(G[1].aV)) B.r -= lung(G[1].y) + (tit(G[1].aV) ? fs * 1.4 : 0); }
    var pw = (B.r - B.l) / Math.max(1, tot), gira = !oriz && !G0.xy && cmax * fs * 0.52 > pw * 0.98 && cmax > 3, salta = !oriz && !G0.xy ? Math.max(1, Math.ceil(fs * 1.25 / pw)) : 1; if (!oriz && !nas(G0.aX)) B.b -= gira ? Math.min(H * 0.28, cmax * fs * 0.42 + fs) : fs * 1.5;
    var bw = B.r - B.l, bh = B.b - B.t; if (bw < 20 || bh < 20) return null;
    var psf = pieno(f(pa, 'spPr'), null); if (psf && psf !== 'none') O.push('<rect x="' + B.l + '" y="' + B.t + '" width="' + bw + '" height="' + bh + '" fill="' + psf + '"/>');
    var VY = function (q, y) { var p = q.y.p(y); if (q.y.giu) p = 1 - p; return oriz ? B.l + p * bw : B.b - p * bh; }, giuC = v(f(G0.aX, 'scaling', 'orientation')) === 'maxMin', tra = !G0.xy && (v(f(G0.aV, 'crossBetween')) ? v(f(G0.aV, 'crossBetween')) === 'between' : !serie.every(function (s) { return s.tp === 'area'; }));
    var VX = function (q, i, x) { if (q.xy) { var p = q.x.p(x); return B.l + (q.x.giu ? 1 - p : p) * bw; } var z = tra ? (i + 0.5) / tot : tot > 1 ? i / (tot - 1) : 0.5; if (giuC) z = 1 - z; return oriz ? B.b - z * bh : B.l + z * bw; };
    G.forEach(function (q) { var gx = f(q.aV, 'majorGridlines'), cg = gx ? riga(f(gx, 'spPr'), '#d9d9d9', 0.75) : null;
      q.y.T.forEach(function (z) { var p = VY(q, z); if (cg && !q.destra) { if (oriz) L(p, B.t, p, B.b, cg.c, cg.w); else L(B.l, p, B.r, p, cg.c, cg.w); } if (!nas(q.aV)) { if (oriz) T(p, B.b + fs * 1.2, numero(z, q.y.fmt, q.y.passo)); else T(q.destra ? B.r + 5 : B.l - 5, p + fs * 0.35, numero(z, q.y.fmt, q.y.passo), { a: q.destra ? 'start' : 'end' }); } });
      if (q.xy && !q.destra) { var gz = f(q.aX, 'majorGridlines'); q.x.T.forEach(function (z) { var p = VX(q, 0, z); if (gz) L(p, B.t, p, B.b, '#d9d9d9', 0.75); L(p, B.b, p, B.b + 3, '#8c8c8c', 1); if (!nas(q.aX)) T(p, B.b + fs * 1.25, numero(z, q.x.fmt, q.x.passo)); }); } });
    var zero = Math.max(G0.y.min, Math.min(G0.y.max, 0)); if (v(f(G0.aX, 'crosses')) === 'min' || G0.y.T.length && G0.y.passo === 0) zero = G0.y.min; var pz0 = VY(G0, zero); if (oriz) L(pz0, B.t, pz0, B.b, '#8c8c8c', 1); else L(B.l, pz0, B.r, pz0, '#8c8c8c', 1); if (G0.xy) L(B.l, B.t, B.l, B.b, '#8c8c8c', 1);
    if (!G0.xy && !nas(G0.aX)) for (var c = 0; c < tot; c += salta) { var nm = String(cat[c] == null || cat[c] === '' ? cat.length ? '' : c + 1 : cat[c]), px = VX(G0, c); if (oriz) { var mm = Math.floor(W * 0.35 / fs / 0.52); T(B.l - 5, px + fs * 0.35, nm.length > mm ? nm.slice(0, mm - 1) + '…' : nm, { a: 'end' }); } else if (gira) T(px + fs * 0.3, B.b + fs, nm.length > 26 ? nm.slice(0, 25) + '…' : nm, { a: 'end', r: -45 }); else T(px, B.b + fs * 1.25, nm); }
    if (tVal) { if (oriz) T((B.l + B.r) / 2, bx.b - 2, tVal); else T(bx.l + fs * 0.9, (B.t + B.b) / 2, tVal, { r: -90 }); } if (tCat) { if (oriz) T(bx.l + fs * 0.9, (B.t + B.b) / 2, tCat, { r: -90 }); else T((B.l + B.r) / 2, bx.b - 2, tCat); } if (G[1] && tit(G[1].aV) && !oriz) T(bx.r - 3, (B.t + B.b) / 2, tit(G[1].aV), { r: -90 });

    /* ── i dati: prima le aree, poi le barre, poi linee e punti ── */
    var barre = serie.filter(function (s) { return s.tp === 'bar'; }), inPila = barre.length && /stacked/i.test(barre[0].gr), nb = inPila ? 1 : barre.length;
    ['area', 'bar', 'line', 'bubble', 'scatter'].forEach(function (tp) { G.forEach(function (q) { q.S.filter(function (s) { return s.tp === tp; }).forEach(function (s) {
      var pt = []; s.y.forEach(function (y, i) { if (y == null || (q.xy && s.x && s.x[i] == null)) { pt.push(null); return; } pt.push([VX(q, i, s.x ? s.x[i] : i + 1), VY(q, s.cima[i]), i, y]); });
      if (tp === 'bar') { var pas = (oriz ? bh : bw) / tot, sv = inPila ? 0 : s.sov / 100, lb = pas / (nb - (nb - 1) * sv + s.gap / 100), j = inPila ? 0 : barre.indexOf(s); if (giuC !== false && giuC) j = nb - 1 - j;
        pt.forEach(function (p) { if (!p) return; var a = p[0] + (oriz ? -1 : 1) * ((j - (nb - 1) / 2) * lb * (1 - sv)) - lb / 2, z = VY(q, Math.max(q.y.min, Math.min(q.y.max, inPila ? s.base[p[2]] : q.y.passo ? 0 : q.y.min))), m = Math.min(z, p[1]), h = Math.abs(z - p[1]), cc = s.pc[p[2]] || (s.vario && serie.length === 1 ? acc(p[2]) : s.col), bo = s.ln && s.ln.w ? ' stroke="' + s.ln.c + '" stroke-width="' + s.ln.w + '"' : ''; O.push('<rect data-dato="' + p[3] + '" ' + (oriz ? 'x="' + m.toFixed(1) + '" y="' + a.toFixed(1) + '" width="' + h.toFixed(1) + '" height="' + lb.toFixed(1) : 'x="' + a.toFixed(1) + '" y="' + m.toFixed(1) + '" width="' + lb.toFixed(1) + '" height="' + h.toFixed(1)) + '" fill="' + cc + '"' + bo + '/>'); p[4] = a + lb / 2; if (s.eti.val) { if (oriz) T(inPila ? (z + p[1]) / 2 : p[1] + (p[3] < 0 ? -4 : 4), a + lb / 2 + fs * 0.35, numero(p[3], s.eti.fmt), { a: inPila ? 'middle' : p[3] < 0 ? 'end' : 'start' }); else T(a + lb / 2, inPila ? (z + p[1]) / 2 + fs * 0.35 : p[1] + (p[3] < 0 ? fs : -4), numero(p[3], s.eti.fmt)); } });
      } else {
        var ok = pt.filter(Boolean), tratti = [[]]; pt.forEach(function (p) { if (p) tratti[tratti.length - 1].push(p); else if (tratti[tratti.length - 1].length) tratti.push([]); });
        var via = function (P) { var d = ''; P.forEach(function (p, i) { if (!i) d = 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); else if (s.liscia) { var a = P[i - 2] || P[i - 1], b = P[i - 1], n = P[i + 1] || p; d += 'C' + [b[0] + (p[0] - a[0]) / 6, b[1] + (p[1] - a[1]) / 6, p[0] - (n[0] - b[0]) / 6, p[1] - (n[1] - b[1]) / 6, p[0], p[1]].map(function (z) { return z.toFixed(1); }).join(' '); } else d += 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }); return d; };
        if (tp === 'area') { if (ok.length) O.push('<path data-dato="1" d="' + via(ok) + ok.slice().reverse().map(function (p) { return 'L' + p[0].toFixed(1) + ' ' + VY(q, Math.max(q.y.min, s.base[p[2]])).toFixed(1); }).join('') + 'Z" fill="' + s.col + '"/>'); }
        else if (tp === 'bubble') { var mz = Math.max.apply(null, (s.z || [1]).map(function (z) { return Math.abs(z || 0); })) || 1; ok.forEach(function (p) { O.push('<circle data-dato="' + p[3] + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (Math.min(bw, bh) / 8 * Math.sqrt(Math.abs(s.z && s.z[p[2]] || mz) / mz)).toFixed(1) + '" fill="' + s.col + '" fill-opacity=".7"/>'); }); }
        else {
          if (s.ln && s.ln.w && !(tp === 'scatter' && s.stile === 'marker') && !(tp === 'scatter' && s.stile === 'lineMarker' && f(s.sp, 'ln', 'noFill'))) tratti.forEach(function (P) { if (P.length > 1) O.push('<path data-dato="1" d="' + via(P) + '" fill="none" stroke="' + s.ln.c + '" stroke-width="' + s.ln.w + '" stroke-linejoin="round" stroke-linecap="round"' + s.ln.d + '/>'); });
          if (s.mk !== 'none' && (s.mk || (tp === 'line' ? vero(f(s.tn, 'marker')) : !/^(line|smooth)$/.test(s.stile)))) ok.forEach(function (p) { segno(s.mk || 'circle', p[0], p[1], s.mr, s.pc[p[2]] || s.mc); });
        }
        if (s.eti.val) ok.forEach(function (p) { T(p[0], p[1] - s.mr - 4, numero(p[3], s.eti.fmt)); });
      }
      s.err.forEach(function (r) { pt.forEach(function (p) { if (!p) return; var x = p[4] != null ? p[4] : p[0], C = s.cima[p[2]]; if (r.dir === 'x') { if (!s.x) return; var h1 = VX(q, 0, s.x[p[2]] - errore(r, s.x[p[2]], p[2], 0)), h2 = VX(q, 0, s.x[p[2]] + errore(r, s.x[p[2]], p[2], 1)); L(h1, p[1], h2, p[1], ink, 1); return; } var a = VY(q, C - errore(r, p[3], p[2], 0)), b = VY(q, C + errore(r, p[3], p[2], 1)); if (oriz) { L(a, x, b, x, ink, 1); L(b, x - 3, b, x + 3, ink, 1); L(a, x - 3, a, x + 3, ink, 1); } else { L(x, a, x, b, ink, 1); L(x - 3, b, x + 3, b, ink, 1); L(x - 3, a, x + 3, a, ink, 1); } }); if (/^std/.test(r.tipo)) manca.push('barre d’errore calcolate da PowerPoint'); });
      s.tend.forEach(function (t) { if (t.tipo !== 'linear' || oriz || q.y.passo === 0 || (q.x && q.x.passo === 0)) { manca.push('linea di tendenza'); return; }
        var P = []; s.y.forEach(function (y, i) { if (y != null) P.push([s.x ? s.x[i] : i + 1, y]); }); var R = retta(P); if (!R) return; var a = Math.min.apply(null, P.map(function (p) { return p[0]; })), b = Math.max.apply(null, P.map(function (p) { return p[0]; })), X = function (x) { return VX(q, x - 1, x); };
        L(X(a), VY(q, R.m * a + R.q), X(b), VY(q, R.m * b + R.q), t.c, 1.5, ' stroke-dasharray="3 3"'); var e = []; if (t.eq) e.push('y = ' + numero(R.m) + 'x ' + (R.q < 0 ? '− ' : '+ ') + numero(Math.abs(R.q))); if (t.r2) e.push('R² = ' + dec1(R.r2.toFixed(4))); if (e.length) T(X(b), VY(q, R.m * b + R.q) - fs * 0.8, e.join('   '), { a: 'end' }); });
    }); }); });
    return fatto();
    function fatto() { return { svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Calibri,Carlito,Arial,sans-serif">' + O.join('') + '</svg>', manca: manca.filter(function (m, i, a) { return a.indexOf(m) === i; }), serie: serie.length }; }
  }
  /* minimi quadrati */
  function retta(P) { var n = P.length, sx = 0, sy = 0, xx = 0, xy = 0, yy = 0; if (n < 2) return null; P.forEach(function (p) { sx += p[0]; sy += p[1]; }); var mx = sx / n, my = sy / n; P.forEach(function (p) { xx += (p[0] - mx) * (p[0] - mx); xy += (p[0] - mx) * (p[1] - my); yy += (p[1] - my) * (p[1] - my); }); if (!xx) return null; return { m: xy / xx, q: my - xy / xx * mx, r2: yy ? xy * xy / xx / yy : 1 }; }
  g.BSIPptxGrafici = { svg: svg, retta: retta, scala: scala, numero: numero };
})(typeof window !== 'undefined' ? window : globalThis);
