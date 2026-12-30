/* ═══════════════════════════════════════════════════════════════════════════
   bsi-film-lente.js — 🔎 le animazioni vecchie girate alla misura vera del film (v356)
   BioSpecInfo · © Samuele Pio Provenzano

   Le animazioni nate prima di BSIFisica disegnano su una tela di misura fissa: in un
   film 4K venivano ingrandite. Qui, solo durante la ripresa, la tela ha più pixel ma
   continua a dichiarare la misura di prima: ogni linea, scritta e sfumatura viene
   ridisegnata alla misura del film, senza toccare il codice dell'animazione. Finita la
   ripresa, tela e pennello tornano com'erano.
   Fanno eccezione le immagini e i disegni calcolati punto per punto: quelli non hanno
   più dettaglio di quanto ne abbia l'originale, e si ingrandiscono.
   Qui stanno anche le scritte HTML sovrapposte al disegno: si leggono dalla pagina
   (testo, carattere, colore, posizione) e si ridisegnano nel film.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var B = g.BSIFilm, D = g.document; if (!B || !B.K || !g.CanvasRenderingContext2D) return;
  var K = B.K, P = g.CanvasRenderingContext2D.prototype, HC = g.HTMLCanvasElement.prototype, HW = Object.getOwnPropertyDescriptor(HC, 'width'), HH = Object.getOwnPropertyDescriptor(HC, 'height');
  var STATO = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'direction', 'globalAlpha', 'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter'], attive = 0, dis0 = null, mot0 = null;
  function tl(w, h) { var c = D.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  /* chi copia una tela sotto la lente parla nelle misure dichiarate: si traducono in quelle vere */
  function dogana(su) {
    attive += su ? 1 : -1; if (su && attive === 1) {
      dis0 = P.drawImage; mot0 = P.createPattern;
      P.drawImage = function (im) { var L = im && im._lente, a = arguments; if (!L) return dis0.apply(this, a); var X = L.kx(), Y = L.ky(), W = HW.get.call(im), H = HH.get.call(im); return a.length === 3 ? dis0.call(this, im, 0, 0, W, H, a[1], a[2], L.w(), L.h()) : a.length === 5 ? dis0.call(this, im, 0, 0, W, H, a[1], a[2], a[3], a[4]) : dis0.call(this, im, a[1] * X, a[2] * Y, a[3] * X, a[4] * Y, a[5], a[6], a[7], a[8]); };
      P.createPattern = function (im, r) { if (im && im._lente) { var x = tl(im._lente.w(), im._lente.h()); x.getContext('2d').drawImage(im, 0, 0); im = x; } return mot0.call(this, im, r); };
    } else if (!attive) { P.drawImage = dis0; P.createPattern = mot0; }
  }
  /** mette la tela 2D sotto una lente di fattore k; torna la funzione che la toglie (null se non si può) */
  K.lente = function (c, k) {
    if (c._lente) return null; var q; try { q = c.getContext('2d'); } catch (e) { } if (!q) return trePiu(c, k);
    /* w e h sono i pixel che la tela aveva prima. Alcune tele hanno già misure proprie (nitidoCanvas, in index.html): dichiarano una larghezza e ne usano
       un'altra. In quel caso si lascia parlare il loro meccanismo e si moltiplica quello che ne esce */
    var pW = Object.getOwnPropertyDescriptor(c, 'width'), pH = Object.getOwnPropertyDescriptor(c, 'height'), w = HW.get.call(c), h = HH.get.call(c), ult = null, cw = c.clientWidth, ch = c.clientHeight, st = c.style, sw = st.width, sh = st.height, w1, h1, fermo = false; if (!w || !h) return null; k = Math.min(k, 8192 / Math.max(w, h), Math.sqrt(12e6 / (w * h))); if (!(k > 1.05)) return null;
    function sx() { return HW.get.call(c) / w; } function sy() { return HH.get.call(c) / h; }
    function leggi() { var o = { T: q.getTransform(), d: q.getLineDash() }; STATO.forEach(function (n) { o[n] = q[n]; }); return o; } function scrivi(o) { STATO.forEach(function (n) { try { if (o[n] != null) q[n] = o[n]; } catch (e) { } }); q.setLineDash(o.d); q.setTransform(o.T); }
    function copia() { var x = tl(w, h); dis0.call(x.getContext('2d'), c, 0, 0, w, h); return x; }
    function px(s, f) { return String(s).replace(/(-?\d*\.?\d+)px/g, function (_, n) { return +(n * f).toFixed(3) + 'px'; }); }
    function base() { P.setTransform.call(q, sx(), 0, 0, sy(), 0, 0); }
    function mis(nuovoW, nuovoH) { w = Math.max(0, nuovoW | 0); h = Math.max(0, nuovoH | 0); HW.set.call(c, Math.round(w * k)); HH.set.call(c, Math.round(h * k)); if (w && h) base(); }
    function loro(d, v) { ult = null; d.set.call(c, v); var T = ult; w = HW.get.call(c); h = HH.get.call(c); mis(w, h); if (T) q.setTransform.apply(q, T); }
    var s0 = leggi(); dogana(true); var im = copia();
    Object.defineProperty(c, 'width', { configurable: true, get: function () { return pW ? pW.get.call(c) : w; }, set: function (v) { if (pW) loro(pW, v); else mis(v, h); } }); Object.defineProperty(c, 'height', { configurable: true, get: function () { return pH ? pH.get.call(c) : h; }, set: function (v) { if (pH) loro(pH, v); else mis(w, v); } });
    q.setTransform = function (a, b, cc, d, e, f) { var M = a && typeof a === 'object' ? a : null, X = sx(), Y = sy(); ult = [].slice.call(arguments); if (!arguments.length) return base(); if (M) { b = M.b || 0; cc = M.c || 0; d = M.d == null ? 1 : M.d; e = M.e || 0; f = M.f || 0; a = M.a == null ? 1 : M.a; } P.setTransform.call(q, a * X, b * Y, cc * X, d * Y, e * X, f * Y); };
    q.resetTransform = base; q.getTransform = function () { var M = P.getTransform.call(q), X = sx(), Y = sy(); return new g.DOMMatrix([M.a / X, M.b / Y, M.c / X, M.d / Y, M.e / X, M.f / Y]); }; if (P.reset) q.reset = function () { P.reset.call(q); base(); };
    /* ombre e sfocature il browser le misura in pixel veri: vanno moltiplicate */
    ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'].forEach(function (n) { var d = Object.getOwnPropertyDescriptor(P, n); Object.defineProperty(q, n, { configurable: true, get: function () { return d.get.call(q) / sx(); }, set: function (v) { d.set.call(q, v * sx()); } }); });
    var dF = Object.getOwnPropertyDescriptor(P, 'filter'); if (dF) Object.defineProperty(q, 'filter', { configurable: true, get: function () { return px(dF.get.call(q), 1 / sx()); }, set: function (v) { dF.set.call(q, px(v, sx())); } });
    q.getImageData = function (x, y, a, b) { var t = tl(a, b), X = sx(), Y = sy(); var r = t.getContext('2d'); dis0.call(r, c, x * X, y * Y, a * X, b * Y, 0, 0, a, b); return r.getImageData(0, 0, a, b); };
    q.putImageData = function (I, x, y, dx, dy, dw, dh) { if (dx == null) { dx = dy = 0; dw = I.width; dh = I.height; } var t = tl(I.width, I.height); P.putImageData.call(t.getContext('2d'), I, 0, 0); q.save(); base(); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.shadowColor = 'transparent'; if (dF) dF.set.call(q, 'none'); P.clearRect.call(q, x + dx, y + dy, dw, dh); dis0.call(q, t, dx, dy, dw, dh, x + dx, y + dy, dw, dh); q.restore(); };
    ['isPointInPath', 'isPointInStroke'].forEach(function (n) { q[n] = function () { var a = [].slice.call(arguments), i = typeof a[0] === 'object' ? 1 : 0; a[i] *= sx(); a[i + 1] *= sy(); return P[n].apply(q, a); }; });
    c._lente = { kx: sx, ky: sy, w: function () { return w; }, h: function () { return h; } }; mis(w, h); dis0.call(q, im, 0, 0, w, h); scrivi(s0);
    /* una tela senza misura propria nella pagina crescerebbe con i suoi pixel */
    if (Math.abs(c.clientWidth - cw) > 1 || Math.abs(c.clientHeight - ch) > 1) { var bb = g.getComputedStyle(c).boxSizing === 'border-box' ? [c.offsetWidth - c.clientWidth, c.offsetHeight - c.clientHeight] : [0, 0]; fermo = [cw + bb[0] + 'px', ch + bb[1] + 'px']; st.width = fermo[0]; st.height = fermo[1]; }
    return function () {
      if (!c._lente) return; var s = leggi(), x = w && h ? copia() : null; delete c._lente; delete c.width; delete c.height; if (pW) Object.defineProperty(c, 'width', pW); if (pH) Object.defineProperty(c, 'height', pH); ['setTransform', 'resetTransform', 'getTransform', 'reset', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter', 'getImageData', 'putImageData', 'isPointInPath', 'isPointInStroke'].forEach(function (n) { delete q[n]; });
      HW.set.call(c, w); HH.set.call(c, h); if (x) dis0.call(q, x, 0, 0); scrivi(s); if (fermo) { if (st.width === fermo[0]) st.width = sw; if (st.height === fermo[1]) st.height = sh; } dogana(false);
    };
  };
  /* una scena 3D con un renderer suo: si alzano i suoi pixel */
  function trePiu(c, k) {
    var R = g.BSIRisoluzione, r = R && R.renderer && R.renderer().filter(function (x) { return x.domElement === c; })[0]; if (!r) return null; var p = r.getPixelRatio(), m = r.capabilities.maxTextureSize || 4096; k = Math.min(k, m / Math.max(c.width, c.height), Math.sqrt(9e6 / (c.width * c.height))); if (!(k > 1.05)) return null;
    var s = c.style.cssText, f = r.__bsiFisso; r.__bsiFisso = true; r.setPixelRatio(p * k); return function () { r.__bsiFisso = f; r.setPixelRatio(p); c.style.cssText = s; };
  }

  /* ═══ le scritte HTML sopra il disegno ═══ */
  var NO = 'button,input,select,textarea,script,style,noscript,option,.bsiFM-luce,.bsiFM-b,.bsiFX-anim,.bsi3d-barra,.bsi3d-dida,[data-bsi-nofilm]';
  function chiaro(s) { return !s || s === 'transparent' || /,\s*0\)$/.test(s); }
  K.scritte = function (c, M) {
    var p = c.parentNode, r = c.getBoundingClientRect(), o = []; if (!p || !r.width || !r.height) return o; if (!M.L || M.n++ % 10 === 0) { M.n = 1; M.L = []; (function giro(e, liv) { for (var x = e.firstElementChild; x; x = x.nextElementSibling) { if (x === c || M.L.length > 400 || x.matches(NO) || x.namespaceURI !== 'http://www.w3.org/1999/xhtml' || x.tagName === 'CANVAS') continue; var a = x.getBoundingClientRect(); if (a.width && a.height && a.right > r.left && a.left < r.right && a.bottom > r.top + 1 && a.top < r.bottom - 1 && !x.contains(c)) M.L.push(x); if (liv < 8) giro(x, liv + 1); } })(p, 0); }
    M.L.forEach(function (x) {
      if (!x.isConnected) return; var s = g.getComputedStyle(x), a = x.getBoundingClientRect(), op = 1, e; if (s.visibility !== 'visible' || !a.width) return; for (e = x; e && e !== p; e = e.parentElement) op *= +g.getComputedStyle(e).opacity; if (op < 0.02) return;
      function qui(b) { return [(b.left - r.left) / r.width, (b.top - r.top) / r.height, b.width / r.width, b.height / r.height]; }
      if (!chiaro(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0) o.push({ r: qui(a), op: op, fondo: chiaro(s.backgroundColor) ? null : s.backgroundColor, bordo: parseFloat(s.borderTopWidth) > 0 && !chiaro(s.borderTopColor) ? [s.borderTopColor, parseFloat(s.borderTopWidth) / r.width] : null, ra: (parseFloat(s.borderTopLeftRadius) || 0) / r.width });
      for (var n = x.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) {
        var R = D.createRange(), pez = [], re = /\S+\s*/g, m, u; R.selectNodeContents(n); var tutti = R.getClientRects(); if (!tutti.length) continue;
        if (tutti.length === 1) pez.push([n.data, tutti[0]]); else while ((m = re.exec(n.data))) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].trimEnd().length); var b = R.getBoundingClientRect(); u = pez[pez.length - 1]; if (u && Math.abs(u[1].top - b.top) < 2) { u[0] += m[0]; u[1] = { left: u[1].left, top: u[1].top, width: b.right - u[1].left, height: b.height }; } else pez.push([m[0], { left: b.left, top: b.top, width: b.width, height: b.height }]); }
        pez.forEach(function (z) { var y = z[0].replace(/\s+/g, ' ').trim(); if (s.textTransform === 'uppercase') y = y.toUpperCase(); o.push({ r: qui(z[1]), op: op, testo: y, col: s.color, font: [s.fontStyle, s.fontWeight, parseFloat(s.fontSize) / r.width, s.fontFamily] }); });
      }
    }); return o;
  };
  /** disegna le scritte lette da K.scritte nel rettangolo A = [x, y, larghezza, altezza] del film */
  K.scrivi = function (q, L, A) {
    if (!L.length) return; q.save(); q.beginPath(); q.rect(A[0], A[1], A[2], A[3]); q.clip(); q.textAlign = 'left'; q.textBaseline = 'alphabetic';
    L.forEach(function (o) { var x = A[0] + o.r[0] * A[2], y = A[1] + o.r[1] * A[3], w = o.r[2] * A[2], h = o.r[3] * A[3]; q.globalAlpha = o.op;
      if (o.testo) { q.font = o.font[0] + ' ' + o.font[1] + ' ' + o.font[2] * A[2] + 'px ' + o.font[3]; q.fillStyle = o.col; var m = q.measureText(o.testo), a = m.fontBoundingBoxAscent || o.font[2] * A[2] * 0.9, d = m.fontBoundingBoxDescent || o.font[2] * A[2] * 0.2; q.fillText(o.testo, x, y + (h - a - d) / 2 + a, w * 1.02 + 1); return; }
      var ra = Math.min(o.ra * A[2], w / 2, h / 2); q.beginPath(); q.moveTo(x + ra, y); q.arcTo(x + w, y, x + w, y + h, ra); q.arcTo(x + w, y + h, x, y + h, ra); q.arcTo(x, y + h, x, y, ra); q.arcTo(x, y, x + w, y, ra); if (o.fondo) { q.fillStyle = o.fondo; q.fill(); } if (o.bordo) { q.strokeStyle = o.bordo[0]; q.lineWidth = o.bordo[1] * A[2]; q.stroke(); } }); q.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
