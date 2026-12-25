/* ═══════════════════════════════════════════════════════════════════════════
   bsi-emf.js — le immagini EMF e WMF, disegnate nel browser
   BioSpecInfo · © Samuele Pio Provenzano

   Le strutture copiate da ChemDraw e le formule di MathType stanno nelle slide
   come metafile di Windows: elenchi di comandi («muovi, linea, testo»), che il
   browser non sa aprire. Qui i comandi vengono eseguiti su una tela.
   Formati: [MS-EMF] e [MS-WMF], documentati da Microsoft.

   NON FA: EMF+ puro (senza i comandi EMF classici), motivi, regioni complesse e
   operazioni raster. In quei casi `ignorati` lo dice.

   USO  BSIEmf.disegna(Uint8Array, larghezza) → {tela, w, h, ignorati} oppure null
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  /* il carattere Symbol usa codici propri: qui il loro Unicode, da 0x20 in poi */
  var SIM = ' !∀#∃%&∍()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_‾αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼',
    SIM2 = '€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…⏐⎯↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈®©™∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪ 〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭';
  function simbolo(s) { return Array.from(s).map(function (c) { var k = c.charCodeAt(0) & 255; return k >= 0x20 && k < 0x7f ? Array.from(SIM)[k - 0x20] : k >= 0xa0 && k < 0xff ? Array.from(SIM2)[k - 0xa0] : c; }).join(''); }
  function colore(v) { return 'rgb(' + (v & 255) + ',' + (v >> 8 & 255) + ',' + (v >> 16 & 255) + ')'; }

  /* un'immagine DIB (il formato dei .bmp) → tela */
  function dib(V, h, b) {
    var testa = V.getUint32(h, true), W, H, bpp, cmp = 0, nc = 0, core = testa === 12;
    if (core) { W = V.getUint16(h + 4, true); H = V.getUint16(h + 6, true); bpp = V.getUint16(h + 10, true); }
    else { W = V.getInt32(h + 4, true); H = V.getInt32(h + 8, true); bpp = V.getUint16(h + 14, true); cmp = V.getUint32(h + 16, true); nc = V.getUint32(h + 32, true); }
    var giu = H > 0; H = Math.abs(H); if (!W || !H || W * H > 4e7 || (cmp !== 0 && cmp !== 3)) return null;
    var pal = [], p = h + testa, np = bpp <= 8 ? nc || 1 << bpp : 0, i, ps = core ? 3 : 4; for (i = 0; i < np; i++, p += ps) pal.push([V.getUint8(p + 2), V.getUint8(p + 1), V.getUint8(p)]);
    var ms = cmp === 3 ? [V.getUint32(h + 40, true), V.getUint32(h + 44, true), V.getUint32(h + 48, true)] : bpp === 16 ? [0x7c00, 0x3e0, 0x1f] : null; if (b == null) b = p + (cmp === 3 && testa === 40 ? 12 : 0);
    var sh = ms && ms.map(function (m) { var s = 0; while (m && !(m & 1)) { m >>>= 1; s++; } return [s, m || 1]; }), c = g.document.createElement('canvas'); c.width = W; c.height = H;
    var q = c.getContext('2d'), im = q.createImageData(W, H), D = im.data, riga = (W * bpp + 31 >> 5) * 4, x, y, k, r, o, alfa = false;
    for (y = 0; y < H; y++) { r = b + (giu ? H - 1 - y : y) * riga; o = y * W * 4; if (r + riga > V.byteLength) continue;
      for (x = 0; x < W; x++, o += 4) { D[o + 3] = 255;
        if (bpp <= 8) { k = V.getUint8(r + (x * bpp >> 3)); if (bpp < 8) k = k >> (8 - bpp - (x * bpp & 7)) & ((1 << bpp) - 1); k = pal[k] || [0, 0, 0]; D[o] = k[0]; D[o + 1] = k[1]; D[o + 2] = k[2]; }
        else if (ms) { k = bpp === 16 ? V.getUint16(r + x * 2, true) : V.getUint32(r + x * 4, true); for (i = 0; i < 3; i++) D[o + i] = ((k & ms[i]) >>> sh[i][0]) / sh[i][1] * 255; }
        else { k = r + x * bpp / 8; D[o] = V.getUint8(k + 2); D[o + 1] = V.getUint8(k + 1); D[o + 2] = V.getUint8(k); if (bpp === 32 && V.getUint8(k + 3)) alfa = true; } } }
    if (alfa && !ms) for (y = 0; y < H; y++) for (x = 0; x < W; x++) D[(y * W + x) * 4 + 3] = V.getUint8(b + (giu ? H - 1 - y : y) * riga + x * 4 + 3);
    q.putImageData(im, 0, 0); return c;
  }

  /* lo stato e i comandi comuni ai due formati */
  function Pittore(tela, k, x0, y0) {
    var q = tela.getContext('2d'), S = { m: [1, 0, 0, 1, 0, 0], wo: [0, 0], we: [1, 1], vo: [0, 0], ve: [1, 1], map: 1, pen: { c: '#000', w: 0 }, bru: null, font: { h: 12, f: 'Arial' }, tc: '#000', bg: '#fff', op: false, al: 0, pf: 'evenodd', p: [0, 0] }, pila = [], T = this, ogg = {}, via = false;
    T.S = S; T.q = q; T.ogg = ogg; T.ign = {}; T.fatti = 0;
    function P(x, y) { var m = S.m, X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; if (S.map >= 7) { X = (X - S.wo[0]) * S.ve[0] / S.we[0] + S.vo[0]; Y = (Y - S.wo[1]) * S.ve[1] / S.we[1] + S.vo[1]; } else { X = X - S.wo[0] + S.vo[0]; Y = Y - S.wo[1] + S.vo[1]; } return [(X - x0) * k, (Y - y0) * k]; }
    function scala() { var a = P(0, 0), b = P(1, 0), c = P(0, 1); return [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])]; }
    T.P = P; T.scala = scala;
    function inizia() { if (!via) q.beginPath(); }
    function tratto() { if (!S.pen) return; q.strokeStyle = S.pen.c; var w = Math.max(S.pen.w * (S.pen.cos ? k : scala()[0]), 0.9); q.lineWidth = w; q.lineJoin = S.pen.join || 'round'; q.lineCap = S.pen.cap || 'round'; q.setLineDash((S.pen.dash || []).map(function (d) { return d * Math.max(w, 1); })); q.stroke(); q.setLineDash([]); }
    function pieno() { if (S.bru) { q.fillStyle = S.bru; q.fill(S.pf); } }
    T.fine = function (riempi, traccia) { if (via) return; T.fatti++; if (riempi) pieno(); if (traccia) tratto(); };
    T.linee = function (pts, chiusa) { inizia(); pts.forEach(function (p, i) { p = P(p[0], p[1]); if (i) q.lineTo(p[0], p[1]); else q.moveTo(p[0], p[1]); }); if (chiusa) q.closePath(); T.fine(chiusa, true); };
    T.gruppo = function (L, chiusa) { inizia(); L.forEach(function (pts) { pts.forEach(function (p, i) { p = P(p[0], p[1]); if (i) q.lineTo(p[0], p[1]); else q.moveTo(p[0], p[1]); }); if (chiusa) q.closePath(); }); T.fine(chiusa, true); };
    T.bezier = function (pts, da) { inizia(); var a = P((da || pts[0])[0], (da || pts[0])[1]), i = da ? 0 : 1; if (!da || !via) q.moveTo(a[0], a[1]); for (; i + 2 < pts.length; i += 3) { var u = P(pts[i][0], pts[i][1]), v = P(pts[i + 1][0], pts[i + 1][1]), w = P(pts[i + 2][0], pts[i + 2][1]); q.bezierCurveTo(u[0], u[1], v[0], v[1], w[0], w[1]); } T.fine(false, true); };
    T.fino = function (pts) { if (!via) { q.beginPath(); var a = P(S.p[0], S.p[1]); q.moveTo(a[0], a[1]); } pts.forEach(function (p) { var b = P(p[0], p[1]); q.lineTo(b[0], b[1]); }); S.p = pts[pts.length - 1]; T.fine(false, true); };
    T.muovi = function (x, y) { S.p = [x, y]; if (via) { var a = P(x, y); q.moveTo(a[0], a[1]); } };
    T.rett = function (l, t, r, b) { T.linee([[l, t], [r, t], [r, b], [l, b]], true); };
    T.arco = function (l, t, r, b, a0, a1, tipo) { var c = P((l + r) / 2, (t + b) / 2), s = scala(); inizia(); if (a0 == null) { a0 = 0; a1 = -2 * Math.PI; } else if (tipo === 2) q.moveTo(c[0], c[1]); q.ellipse(c[0], c[1], Math.abs(r - l) / 2 * s[0], Math.abs(b - t) / 2 * s[1], 0, a0, a1, true); if (tipo) q.closePath(); T.fine(tipo !== 0, true); };
    /* l'arco dei metafile va in senso antiorario dal primo raggio al secondo */
    T.arco4 = function (l, t, r, b, xs, ys, xe, ye, tipo) { var cx = (l + r) / 2, cy = (t + b) / 2, A = (r - l) / 2 || 1, B = (b - t) / 2 || 1; T.arco(l, t, r, b, Math.atan2((ys - cy) / B, (xs - cx) / A), Math.atan2((ye - cy) / B, (xe - cx) / A), tipo); };
    T.testo = function (x, y, s, dx) {
      if (!s) return; var F = S.font, sc = scala(), a = S.al & 1 ? S.p : [x, y], p = P(a[0], a[1]), h = Math.max(1, Math.abs(F.h || 12) * sc[1] / (F.h > 0 ? 1.15 : 1)); T.fatti++;
      if (/symbol/i.test(F.f) && !/segoe/i.test(F.f)) s = simbolo(s); else s = s.replace(/[\uf000-\uf0ff]/g, simbolo);
      q.save(); q.translate(p[0], p[1]); if (F.e) q.rotate(-F.e * Math.PI / 1800); q.font = (F.i ? 'italic ' : '') + (F.b >= 600 ? '700 ' : '') + h + 'px "' + String(F.f).replace(/["\\]/g, '') + '",Arial,Helvetica,sans-serif'; q.textBaseline = (S.al & 24) === 24 ? 'alphabetic' : S.al & 8 ? 'bottom' : 'top';
      var tot = dx ? dx.reduce(function (u, v) { return u + v; }, 0) * sc[0] : q.measureText(s).width, o = (S.al & 6) === 6 ? -tot / 2 : S.al & 2 ? -tot : 0; q.fillStyle = S.tc;
      if (S.op) { q.save(); q.fillStyle = S.bg; q.fillRect(o, q.textBaseline === 'top' ? 0 : -h, tot, h * 1.15); q.restore(); }
      if (dx && dx.length >= s.length) { var u = o; for (var i = 0; i < s.length; i++) { q.fillText(s[i], u, 0); u += dx[i] * sc[0]; } } else q.fillText(s, o, 0);
      q.restore();
    };
    T.immagine = function (c, x, y, w, h, sx, sy, sw, sh) { var a = P(x, y), b = P(x + w, y + h); if (!c) { T.no('immagine compressa'); return; } T.fatti++; q.save(); q.translate(a[0], a[1]); q.scale(b[0] < a[0] ? -1 : 1, b[1] < a[1] ? -1 : 1); q.drawImage(c, sx || 0, sy || 0, sw || c.width, sh || c.height, 0, 0, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); q.restore(); };
    T.salva = function () { pila.push(Object.assign({}, S, { m: S.m.slice(), wo: S.wo.slice(), we: S.we.slice(), vo: S.vo.slice(), ve: S.ve.slice(), p: S.p.slice() })); q.save(); };
    T.ripristina = function (n) { var j = n < 0 ? -n : pila.length - n + 1; while (j-- > 0 && pila.length) { Object.assign(S, pila.pop()); q.restore(); } };
    T.apriVia = function () { q.beginPath(); via = true; }; T.chiudiVia = function () { via = false; }; T.figura = function () { q.closePath(); };
    T.taglia = function (l, t, r, b) { var a = P(l, t), c = P(r, b); q.beginPath(); q.rect(Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1])); q.clip(); };
    T.no = function (n) { T.ign[n] = (T.ign[n] || 0) + 1; };
    T.usa = function (o) { if (!o) return; if (o.t === 'pen') S.pen = o.v; else if (o.t === 'bru') S.bru = o.v; else if (o.t === 'font') S.font = o.v; };
  }
  var TRATTI = { 1: [4, 2], 2: [1, 2], 3: [4, 2, 1, 2], 4: [4, 2, 1, 2, 1, 2] };
  function penna(st, w, c) { return { t: 'pen', v: (st & 15) === 5 ? null : { c: colore(c), w: w, dash: TRATTI[st & 15], cap: { 0x100: 'square', 0x200: 'butt' }[st & 0xf00], join: { 0x1000: 'bevel', 0x2000: 'miter' }[st & 0xf000] } }; }
  function pennello(st, c, T) { if (st === 1) return { t: 'bru', v: null }; if (st > 1 && T) T.no('motivo'); return { t: 'bru', v: colore(c) }; }
  var FISSI = [pennello(0, 0xffffff), pennello(0, 0xc0c0c0), pennello(0, 0x808080), pennello(0, 0x404040), pennello(0, 0), pennello(1), penna(0, 0, 0xffffff), penna(0, 0, 0), penna(5)];

  function emf(V, larg) {
    var u = function (o) { return V.getUint32(o, true); }, i = function (o) { return V.getInt32(o, true); }, s = function (o) { return V.getInt16(o, true); }, f = function (o) { return V.getFloat32(o, true); };
    var B = [i(8), i(12), i(16), i(20)], F = [i(24), i(28), i(32), i(36)], dev = [i(72), i(76)], mm = [i(80), i(84)];
    /* la cornice (centesimi di mm) dà la misura vera, tradotta nei pixel del dispositivo */
    var x0 = F[0] / 100 * dev[0] / mm[0], y0 = F[1] / 100 * dev[1] / mm[1], W = (F[2] - F[0]) / 100 * dev[0] / mm[0], H = (F[3] - F[1]) / 100 * dev[1] / mm[1];
    if (!(W > 0 && H > 0)) { x0 = B[0]; y0 = B[1]; W = B[2] - B[0]; H = B[3] - B[1]; } if (!(W > 0 && H > 0)) return null;
    var k = Math.min(larg / W, 3000 / H), c = g.document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    var T = new Pittore(c, k, x0, y0), S = T.S, o = 0, t, n, j, a, piu = false;
    function pti(da, q, corti) { var L = []; for (var z = 0; z < q; z++) L.push(corti ? [s(da + z * 4), s(da + z * 4 + 2)] : [i(da + z * 8), i(da + z * 8 + 4)]); return L; }
    function moltiplica(A, C) { return [A[0] * C[0] + A[1] * C[2], A[0] * C[1] + A[1] * C[3], A[2] * C[0] + A[3] * C[2], A[2] * C[1] + A[3] * C[3], A[4] * C[0] + A[5] * C[2] + C[4], A[4] * C[1] + A[5] * C[3] + C[5]]; }
    for (var giri = 0; o + 8 <= V.byteLength && giri < 4e5; giri++) {
      t = u(o); n = u(o + 4); if (n < 8 || o + n > V.byteLength) break; var p = o + 8, corti = t >= 85 && t <= 91;
      try { switch (t) {
        case 2: case 85: T.bezier(pti(o + 28, u(o + 24), corti)); break;
        case 3: case 86: T.linee(pti(o + 28, u(o + 24), corti), true); break;
        case 4: case 87: T.linee(pti(o + 28, u(o + 24), corti), false); break;
        case 5: case 88: a = pti(o + 28, u(o + 24), corti); T.bezier(a, S.p); S.p = a[a.length - 1]; break;
        case 6: case 89: T.fino(pti(o + 28, u(o + 24), corti)); break;
        case 7: case 8: case 90: case 91: var np = u(o + 24), z = o + 32 + np * 4, L = []; for (j = 0; j < np; j++) { a = u(o + 32 + j * 4); L.push(pti(z, a, corti)); z += a * (corti ? 4 : 8); } T.gruppo(L, t === 8 || t === 91); break;
        case 9: S.we = [i(p) || 1, i(p + 4) || 1]; break; case 10: S.wo = [i(p), i(p + 4)]; break; case 11: S.ve = [i(p) || 1, i(p + 4) || 1]; break; case 12: S.vo = [i(p), i(p + 4)]; break;
        case 31: S.ve = [S.ve[0] * i(p) / i(p + 4), S.ve[1] * i(p + 8) / i(p + 12)]; break; case 32: S.we = [S.we[0] * i(p) / i(p + 4), S.we[1] * i(p + 8) / i(p + 12)]; break;
        case 17: S.map = u(p); break; case 18: S.op = u(p) === 2; break; case 19: S.pf = u(p) === 1 ? 'evenodd' : 'nonzero'; break; case 22: S.al = u(p); break; case 24: S.tc = colore(u(p)); break; case 25: S.bg = colore(u(p)); break;
        case 27: T.muovi(i(p), i(p + 4)); break; case 54: T.fino([[i(p), i(p + 4)]]); break;
        case 30: T.taglia(i(p), i(p + 4), i(p + 8), i(p + 12)); break;
        case 33: T.salva(); break; case 34: T.ripristina(i(p)); break;
        case 35: S.m = [f(p), f(p + 4), f(p + 8), f(p + 12), f(p + 16), f(p + 20)]; break;
        case 36: a = [f(p), f(p + 4), f(p + 8), f(p + 12), f(p + 16), f(p + 20)]; j = u(p + 24); S.m = j === 1 ? [1, 0, 0, 1, 0, 0] : j === 2 ? moltiplica(a, S.m) : j === 3 ? moltiplica(S.m, a) : a; break;
        case 37: j = u(p); T.usa(j & 0x80000000 ? FISSI[j & 0xff] : T.ogg[j]); break; case 40: delete T.ogg[u(p)]; break;
        case 38: T.ogg[u(p)] = penna(u(p + 4), i(p + 8), u(p + 16)); break;
        case 39: T.ogg[u(p)] = pennello(u(p + 4), u(p + 8), T); break;
        case 95: j = penna(u(p + 20), u(p + 24), u(p + 32)); if (j.v && !(u(p + 20) & 0x10000)) j.v.cos = true; T.ogg[u(p)] = j; break;
        case 82: a = ''; for (j = 0; j < 32; j++) { var ch = V.getUint16(p + 32 + j * 2, true); if (!ch) break; a += String.fromCharCode(ch); } T.ogg[u(p)] = { t: 'font', v: { h: i(p + 4), e: i(p + 12), b: i(p + 20), i: V.getUint8(p + 24), f: a || 'Arial' } }; break;
        case 42: T.arco(i(p), i(p + 4), i(p + 8), i(p + 12), null, null, 1); break; case 43: T.rett(i(p), i(p + 4), i(p + 8), i(p + 12)); break; case 44: T.rett(i(p), i(p + 4), i(p + 8), i(p + 12)); break;
        case 45: case 46: case 47: T.arco4(i(p), i(p + 4), i(p + 8), i(p + 12), i(p + 16), i(p + 20), i(p + 24), i(p + 28), t - 45); break;
        case 59: T.apriVia(); break; case 60: T.chiudiVia(); break; case 61: T.figura(); break; case 62: T.fine(true, false); break; case 63: T.fine(true, true); break; case 64: T.fine(false, true); break; case 67: T.q.clip(S.pf); break;
        case 83: case 84: a = ''; j = u(o + 44); z = o + u(o + 48); for (var y = 0; y < j; y++) a += String.fromCharCode(t === 84 ? V.getUint16(z + y * 2, true) : V.getUint8(z + y)); var od = u(o + 72), dx = null; if (od && !(u(o + 52) & 0x2000)) { dx = []; for (y = 0; y < j; y++) dx.push(i(o + od + y * 4)); } if (!(u(o + 52) & 0x10)) T.testo(i(o + 36), i(o + 40), a, dx); else T.no('testo a glifi'); break;
        case 76: case 77: if (u(o + 84 + 4)) T.immagine(dib(V, o + u(o + 84), o + u(o + 92)), i(o + 24), i(o + 28), i(o + 32), i(o + 36), i(o + 44), i(o + 48), t === 77 ? i(o + 100) : 0, t === 77 ? i(o + 104) : 0); break;
        case 81: T.immagine(dib(V, o + u(o + 48), o + u(o + 56)), i(o + 24), i(o + 28), i(o + 72), i(o + 76), i(o + 32), i(o + 36), i(o + 40), i(o + 44)); break;
        case 114: T.immagine(dib(V, o + u(o + 84), o + u(o + 92)), i(o + 24), i(o + 28), i(o + 32), i(o + 36), i(o + 44), i(o + 48), i(o + 100), i(o + 104)); break;
        case 70: if (n >= 16 && u(o + 12) === 0x2b464d45) piu = true; break;
        case 118: T.no('sfumatura'); break;
      } } catch (e) { T.no('comando ' + t); }
      if (t === 14) break; o += n;
    }
    if (piu && !T.fatti) return null;
    return { tela: c, w: W, h: H, ignorati: T.ign };
  }

  function wmf(V, larg) {
    var s = function (o) { return V.getInt16(o, true); }, u = function (o) { return V.getUint16(o, true); }, d = function (o) { return V.getUint32(o, true); };
    var pos = d(0) === 0x9ac6cdd7, o = pos ? 22 : 0, B = pos ? [s(6), s(8), s(10), s(12)] : null, o0 = o + u(o + 2) * 2, t, n, giri;
    if (!B) { var wo = [0, 0], we = null; for (o = o0, giri = 0; o + 6 <= V.byteLength && giri < 2e5; giri++) { n = d(o) * 2; if (n < 6) break; t = u(o + 4); if (t === 0x20b) wo = [s(o + 8), s(o + 6)]; if (t === 0x20c && !we) we = [s(o + 8), s(o + 6)]; o += n; } if (!we) return null; B = [wo[0], wo[1], wo[0] + we[0], wo[1] + we[1]]; }
    var W = Math.abs(B[2] - B[0]), H = Math.abs(B[3] - B[1]); if (!W || !H) return null;
    var k = Math.min(larg / W, 3000 / H), c = g.document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    var T = new Pittore(c, k, 0, 0), S = T.S, j, a, p, tab = []; S.map = 8; S.wo = [B[0], B[1]]; S.we = [B[2] - B[0], B[3] - B[1]]; S.ve = [W, H]; S.bru = '#fff';
    function metti(x) { for (var z = 0; tab[z]; z++); tab[z] = x; } function pti(da, q) { var L = []; for (var z = 0; z < q; z++) L.push([s(da + z * 4), s(da + z * 4 + 2)]); return L; }
    function str(da, q) { var b = new Uint8Array(V.buffer, V.byteOffset + da, Math.min(q, V.byteLength - da)); return /symbol|mt extra|wingding/i.test(S.font.f) ? String.fromCharCode.apply(null, b) : new TextDecoder('windows-1252').decode(b); }
    for (o = o0, giri = 0; o + 6 <= V.byteLength && giri < 2e5; giri++) {
      n = d(o) * 2; t = u(o + 4); p = o + 6; if (n < 6 || !t || o + n > V.byteLength) break;
      try { switch (t) {
        case 0x20b: S.wo = [s(p + 2), s(p)]; break; case 0x20c: S.we = [s(p + 2) || 1, s(p) || 1]; break; case 0x102: S.op = u(p) === 2; break; case 0x106: S.pf = u(p) === 1 ? 'evenodd' : 'nonzero'; break;
        case 0x12e: S.al = u(p); break; case 0x209: S.tc = colore(d(p)); break; case 0x201: S.bg = colore(d(p)); break; case 0x1e: T.salva(); break; case 0x127: T.ripristina(s(p)); break;
        case 0x2fa: metti(penna(u(p), s(p + 2), d(p + 6))); break; case 0x2fc: metti(pennello(u(p), d(p + 2), T)); break;
        case 0x2fb: a = ''; for (j = 0; j < 32 && p + 18 + j < o + n; j++) { var ch = V.getUint8(p + 18 + j); if (!ch) break; a += String.fromCharCode(ch); } metti({ t: 'font', v: { h: s(p), e: s(p + 4), b: s(p + 8), i: V.getUint8(p + 10), f: a || 'Arial' } }); break;
        case 0xf7: case 0x6ff: case 0x142: case 0x1f9: metti({ t: 'altro' }); if (t === 0x142 || t === 0x1f9) T.no('motivo'); break;
        case 0x12d: T.usa(tab[u(p)]); break; case 0x1f0: tab[u(p)] = null; break;
        case 0x324: T.linee(pti(p + 2, u(p)), true); break; case 0x325: T.linee(pti(p + 2, u(p)), false); break;
        case 0x538: var np = u(p), z = p + 2 + np * 2, L = []; for (j = 0; j < np; j++) { a = u(p + 2 + j * 2); L.push(pti(z, a)); z += a * 4; } T.gruppo(L, true); break;
        case 0x214: T.muovi(s(p + 2), s(p)); break; case 0x213: T.fino([[s(p + 2), s(p)]]); break;
        case 0x41b: T.rett(s(p + 6), s(p + 4), s(p + 2), s(p)); break; case 0x61c: T.rett(s(p + 10), s(p + 8), s(p + 6), s(p + 4)); break; case 0x418: T.arco(s(p + 6), s(p + 4), s(p + 2), s(p), null, null, 1); break;
        case 0x817: case 0x81a: case 0x830: T.arco4(s(p + 14), s(p + 12), s(p + 10), s(p + 8), s(p + 6), s(p + 4), s(p + 2), s(p), t === 0x817 ? 0 : t === 0x81a ? 2 : 1); break;
        case 0x416: T.taglia(s(p + 6), s(p + 4), s(p + 2), s(p)); break;
        case 0x521: j = u(p); a = p + 2 + j + (j & 1); T.testo(s(a + 2), s(a), str(p + 2, j)); break;
        case 0xa32: j = u(p + 4); var op = u(p + 6), q0 = p + 8 + (op & 6 ? 8 : 0), dd = q0 + j + (j & 1), dx = null; if (dd + j * 2 <= o + n && j) { dx = []; for (z = 0; z < j; z++) dx.push(s(dd + z * 2)); } T.testo(s(p + 2), s(p), str(q0, j), dx); break;
        case 0xf43: T.immagine(dib(V, p + 22), s(p + 20), s(p + 18), s(p + 16), s(p + 14), s(p + 12), s(p + 10), s(p + 8), s(p + 6)); break;
        case 0xb41: if (n > 32) T.immagine(dib(V, p + 20), s(p + 18), s(p + 16), s(p + 14), s(p + 12), s(p + 10), s(p + 8), s(p + 6), s(p + 4)); break;
        case 0x940: if (n > 30) T.immagine(dib(V, p + 16), s(p + 14), s(p + 12), s(p + 10), s(p + 8), s(p + 6), s(p + 4)); break;
      } } catch (e) { T.no('comando ' + t.toString(16)); }
      o += n;
    }
    return T.fatti ? { tela: c, w: W, h: H, ignorati: T.ign } : null;
  }

  function disegna(b, larg) {
    if (!b || b.length < 40) return null; var V = new DataView(b.buffer, b.byteOffset, b.byteLength); larg = larg || 1200;
    if (V.getUint32(0, true) === 1 && V.getUint32(40, true) === 0x464d4520) return emf(V, larg);
    var t = V.getUint32(0, true); if (t === 0x9ac6cdd7 || (t & 0xffff) === 1 || (t & 0xffff) === 2) return wmf(V, larg);
    return null;
  }
  g.BSIEmf = { disegna: disegna, simbolo: simbolo };
})(typeof window !== 'undefined' ? window : globalThis);
