/* ═══════════════════════════════════════════════════════════════════════════
   bsi-film.js — 🎬 ogni animazione diventa un film (v355)
   BioSpecInfo · © Samuele Pio Provenzano

   Una registrazione dello schermo salta quando il telefono fatica. Qui il film
   si gira come al cinema d'animazione: un fotogramma alla volta, col tempo della
   simulazione che avanza di un passo esatto (1/30 o 1/60 di secondo). Se un
   fotogramma chiede un secondo di calcolo, si aspetta: il film esce fluido lo
   stesso, anche in 4K.
   · 2D (BSIFisica.anima): la scena si ridisegna alla misura del film, non si ingrandisce.
   · 3D (BSILab3D.Scena): ogni fotogramma è la media di più pose, con luce che
     cambia direzione, otturatore aperto per mezzo intervallo (il mosso vero delle
     cineprese) e obiettivo con un'apertura (fuori fuoco vero).
   · Animazioni più vecchie, con un ciclo proprio: durante la ripresa l'orologio
     della pagina (requestAnimationFrame, performance.now, Date.now) lo muove il
     film, quindi avanzano anche loro di passi esatti. Il pulsante 🎬 compare da sé
     su ogni tela che si muove.
   · La codifica la fa il dispositivo (WebCodecs); il file MP4 si compone qui.
     Niente esce dal dispositivo. Dove WebCodecs manca si registra in diretta.
   Qui sta anche il bagliore delle animazioni 2D: una tela piccola sopra la scena,
   che non la modifica.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, F = g.BSIFisica; if (!D || !F) return;
  function en() { try { return !!(g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() === 'en'); } catch (e) { return false; } }
  function t(i, e) { return en() ? e : i; }
  var el = F.el, PI = Math.PI, K = {};

  /* ═══ il file MP4 ═══ */
  function unisci(p) { var n = 0, o, i = 0; p.forEach(function (x) { n += x.length; }); o = new Uint8Array(n); p.forEach(function (x) { o.set(x, i); i += x.length; }); return o; }
  function n(byte) { return function () { var o = [], a = arguments; for (var i = 0; i < a.length; i++) for (var k = byte - 1; k >= 0; k--) o.push(Math.floor(a[i] / Math.pow(256, k)) & 255); return new Uint8Array(o); }; }
  var u8 = n(1), u16 = n(2), u32 = n(4);
  function asc(s) { return new Uint8Array(s.split('').map(function (c) { return c.charCodeAt(0); })); }
  function box(tipo) { var p = [].slice.call(arguments, 1), b = unisci(p); return unisci([u32(b.length + 8), asc(tipo), b]); }
  function tabella(v) { var o = new Uint8Array(v.length * 4), d = new DataView(o.buffer); v.forEach(function (x, i) { d.setInt32(i * 4, x | 0); if (x > 2147483647) d.setUint32(i * 4, x); }); return o; }
  var PRIM = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9 }, TRAS = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, MATR = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 };
  /* le voci del suono (v356): AAC, Opus e ALAC, ciascuno con la sua carta d'identità */
  function voceAudio(a) {
    var testa = [u32(0), u16(0, 1), u32(0, 0), u16(a.canali, 16, 0, 0), u32(a.hz * 65536)], x = a.descrizione; function d(t, b) { return unisci([u8(t, b.length), b]); }
    if (a.codec === 'opus') { var pre = x && x.length > 11 ? x[10] | x[11] << 8 : 312; return box.apply(null, ['Opus'].concat(testa, box('dOps', u8(0, a.canali), u16(pre), u32(a.hz), u16(0), u8(0)))); }
    if (a.codec === 'alac') return box.apply(null, ['alac'].concat(testa, box('alac', u32(0), x)));
    var dc = d(4, unisci([u8(64, 21), n(3)(0), u32(160000, 160000), d(5, new Uint8Array(x))])); return box.apply(null, ['mp4a'].concat(testa, box('esds', u32(0), d(3, unisci([u16(2), u8(0), dc, d(6, u8(2))])))));
  }
  /** v = {W, H, fps, codec, descrizione, colore, campioni: [{dati, chiave, t}], audio: {codec, descrizione, hz, canali, campioni: [{dati, d}]}} (t in microsecondi, d in campioni) → byte del file, indice in testa */
  K.mp4 = function (v) {
    var TS = 90000, d = Math.round(TS / v.fps), N = v.campioni.length, durata = N * d, h264 = /^avc/.test(v.codec), mat = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824), col = v.colore || {};
    var ftyp = box('ftyp', asc('isom'), u32(512), asc('isomiso2' + (h264 ? 'avc1' : 'vp09') + 'mp41')), conf;
    if (h264) conf = box('avcC', new Uint8Array(v.descrizione)); else { var c = v.codec.split('.'); conf = box('vpcC', u32(16777216), u8(+c[1], +c[2], (+c[3] << 4) | 2 | (col.fullRange ? 1 : 0), PRIM[col.primaries] || 1, TRAS[col.transfer] || 1, MATR[col.matrix] == null ? 1 : MATR[col.matrix]), u16(0)); }
    var colr = box('colr', asc('nclx'), u16(PRIM[col.primaries] || 1, TRAS[col.transfer] || 1, MATR[col.matrix] == null ? 1 : MATR[col.matrix]), u8(col.fullRange ? 128 : 0));
    var voce = box(h264 ? 'avc1' : 'vp09', u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(v.W, v.H), u32(4718592, 4718592, 0), u16(1), new Uint8Array(32), u16(24, 65535), conf, colr);
    var chiavi = [], misure = [], scarti = [], fuori = false; v.campioni.forEach(function (s, i) { if (s.chiave) chiavi.push(i + 1); misure.push(s.dati.length); var c = Math.round(s.t * TS / 1e6) - i * d; if (Math.abs(c) > 2) fuori = true; scarti.push(1, c); });
    /* i pezzi del file: senza suono uno solo; col suono, un secondo di immagini e uno di suono a turno, così si legge anche a flusso */
    var A = v.audio && v.audio.campioni.length ? v.audio : null, pz = [[], []], ordine = [], dA = 0, i, j = 0, s, k = 0, F1 = A ? Math.round(v.fps) : N; for (i = 0, s = 1; i < N || A && j < A.campioni.length; s++) { if (i < N) { pz[0].push({ da: i, n: Math.min(F1, N - i) }); ordine.push(pz[0][pz[0].length - 1]); i += F1; } if (A) { k = j; while (j < A.campioni.length && (dA < s * A.hz || i >= N)) dA += A.campioni[j++].d; if (j > k) { pz[1].push({ da: k, n: j - k, au: 1 }); ordine.push(pz[1][pz[1].length - 1]); } } }
    var dati = []; ordine.forEach(function (p) { p.byte = 0; (p.au ? A : v).campioni.slice(p.da, p.da + p.n).forEach(function (x) { p.byte += x.dati.length; dati.push(x.dati); }); });
    function dove(L, off) { var o = off, sc = []; ordine.forEach(function (p) { p.off = o; o += p.byte; }); L.forEach(function (p, i) { if (!i || p.n !== L[i - 1].n) sc.push(i + 1, p.n, 1); }); return [box('stsc', u32(0, sc.length / 3), tabella(sc)), box('stco', u32(0, L.length), tabella(L.map(function (p) { return p.off; })))]; }
    if (A) durata = Math.max(durata, Math.round(dA / A.hz * TS));
    function suono(off) {
      var st = [], co = dove(pz[1], off), minf; A.campioni.forEach(function (x) { var u = st.length; if (u && st[u - 1] === x.d) st[u - 2]++; else st.push(1, x.d); });
      minf = box('minf', box('smhd', u32(0, 0)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))), box('stbl', box('stsd', u32(0, 1), voceAudio(A)), box('stts', u32(0, st.length / 2), tabella(st)), co[0], box('stsz', u32(0, 0, A.campioni.length), tabella(A.campioni.map(function (x) { return x.dati.length; }))), co[1]));
      return box('trak', box('tkhd', u32(3, 0, 0, 2, 0, Math.round(dA / A.hz * TS), 0, 0), u16(0, 0, 256, 0), mat, u32(0, 0)), box('mdia', box('mdhd', u32(0, 0, 0, A.hz, dA), u16(21956, 0)), box('hdlr', u32(0, 0), asc('soun'), u32(0, 0, 0), asc('BioSpecInfo\0')), minf));
    }
    function moov(off) {
      var co = dove(pz[0], off), dV = N * d, stbl = box('stbl', box('stsd', u32(0, 1), voce), box('stts', u32(0, 1, N, d)), box('stss', u32(0, chiavi.length), tabella(chiavi)), fuori ? box('ctts', u32(16777216, N), tabella(scarti)) : new Uint8Array(0), co[0], box('stsz', u32(0, 0, N), tabella(misure)), co[1]);
      var minf = box('minf', box('vmhd', u32(1), u16(0, 0, 0, 0)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))), stbl), mdia = box('mdia', box('mdhd', u32(0, 0, 0, TS, dV), u16(21956, 0)), box('hdlr', u32(0, 0), asc('vide'), u32(0, 0, 0), asc('BioSpecInfo\0')), minf);
      return box('moov', box('mvhd', u32(0, 0, 0, TS, durata, 65536), u16(256, 0), u32(0, 0), mat, u32(0, 0, 0, 0, 0, 0, 3)), box('trak', box('tkhd', u32(3, 0, 0, 1, 0, dV, 0, 0), u16(0, 0, 0, 0), mat, u32(v.W * 65536, v.H * 65536)), mdia), A ? suono(off) : new Uint8Array(0));
    }
    var m = moov(0); m = moov(ftyp.length + m.length + 8); var tot = dati.reduce(function (a, b) { return a + b.length; }, 8);
    return [ftyp, m, u32(tot), asc('mdat')].concat(dati);
  };

  /* ═══ il quadro: misure, inquadratura, scritte ═══ */
  var FORM = { v: [9, 16], q: [1, 1], o: [16, 9] };
  K.misure = function (forma, lato) { var a = FORM[forma] || FORM.v, k = lato / Math.min(a[0], a[1]); return [2 * Math.round(a[0] * k / 2), 2 * Math.round(a[1] * k / 2)]; };
  function dolce(u) { return u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); }
  /** la mossa della camera: a che punto è al tempo u (0…1) → [angolo aggiunto, fattore di distanza, alzata] */
  K.mossa = function (nome, u) { var e = dolce(u); return nome === 'giro' ? [2 * PI * u, 1, 0] : nome === 'entra' ? [0.5 * e, 1.5 - 0.65 * e, 0] : nome === 'lento' ? [0.7 * (e - 0.5), 1 - 0.06 * Math.sin(PI * u), 0.1 * Math.sin(2 * PI * u)] : [0, 1, 0]; };
  /* 10<sup>−9</sup> → 10⁻⁹: sulla tela i segni alti e bassi non esistono */
  var SU = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻', '+': '⁺', n: 'ⁿ', i: 'ⁱ' }, GIU = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '-': '₋', '−': '₋', '+': '₊' };
  K.piano = function (h) {
    function giro(M, v) { return function (_, x) { x = x.replace(/<[^>]*>/g, ''); return x.split('').every(function (c) { return M[c]; }) ? x.split('').map(function (c) { return M[c]; }).join('') : v + (x.length > 1 ? '(' + x + ')' : x); }; }
    h = String(h || '').replace(/<sup>([\s\S]*?)<\/sup>/gi, giro(SU, '^')).replace(/<sub>([\s\S]*?)<\/sub>/gi, giro(GIU, '_')).replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, '\n');
    var x = new g.DOMParser().parseFromString(h, 'text/html').body.textContent || ''; return x.split('\n').map(function (r) { return r.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n');
  };
  function righe(q, s, larg, max) { var o = []; String(s || '').split('\n').forEach(function (p) { var r = ''; p.split(' ').forEach(function (w) { var x = r ? r + ' ' + w : w; if (r && q.measureText(x).width > larg) { o.push(r); r = w; } else r = x; }); if (r) o.push(r); }); if (o.length > max) { o = o.slice(0, max); o[max - 1] = o[max - 1].replace(/\s*\S*$/, '') + ' …'; } return o; }
  var FO = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  /* dove sta la scena 2D nel quadro e quanto è grande: [x, y, larghezza, altezza] */
  K.posto = function (W, H, rap, testi) { var m = W * 0.035, su = testi ? H * (H > W ? 0.13 : 0.12) : m, giu = testi ? H * (H > W ? 0.2 : H === W ? 0.13 : 0.05) : m, w = Math.min(W - 2 * m, (H - su - giu) / rap), h = w * rap; return [(W - w) / 2, su + (H - su - giu - h) * (H > W ? 0.35 : 0.5), w, h]; };

  /* ═══ il bagliore delle animazioni 2D ═══ */
  function tl(w, h) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /** ciò che nella scena è luminoso, sfocato, in una tela piccola: moltiplicata per sé stessa tre volte, resta solo il chiaro */
  function alone(c, B, lato) {
    var k = lato / Math.max(c.width, c.height), w = Math.max(2, Math.round(c.width * k)), h = Math.max(2, Math.round(c.height * k)); if (!B.a || B.a.width !== w || B.a.height !== h) { B.a = tl(w, h); B.b = tl(w, h); }
    var a = B.a.getContext('2d'), b = B.b.getContext('2d'), i; a.globalAlpha = 1; a.globalCompositeOperation = 'copy'; a.imageSmoothingQuality = 'medium'; a.drawImage(c, 0, 0, w, h); b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(B.a, 0, 0);
    a.globalCompositeOperation = 'multiply'; for (i = 0; i < 2; i++) a.drawImage(B.b, 0, 0);
    /* sfocatura: otto copie spostate, a peso decrescente, bastano a questa misura */
    for (i = 1; i <= 2; i++) { b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(B.a, 0, 0); a.globalCompositeOperation = 'source-over'; var P = [[i, 0], [-i, 0], [0, i], [0, -i], [i, i], [-i, -i], [i, -i], [-i, i]]; for (var j = 0; j < 8; j++) { a.globalAlpha = 1 / (j + 2); a.drawImage(B.b, P[j][0], P[j][1]); } }
    a.globalAlpha = 1; return B.a;
  }
  function luceAccesa() { try { if (g.localStorage.getItem('bsi-bagliore') === '0') return false; } catch (e) { } var R = g.BSIRisoluzione; return !(R && (R.modo() === 'risparmio' || R.fattore() < 0.5)); }
  /** chiamata dopo ogni fotogramma 2D. La tela del bagliore sta in un'ombra del documento: chi conta o legge le tele vede solo quella vera */
  function luce(c) {
    var B = c._luce; if (B === false) return; if (!luceAccesa() || !c.width) { if (B && B.o.parentNode) B.o.style.display = 'none'; return; }
    try {
      if (!B) { if (!D.body.attachShadow || !c.parentNode) { c._luce = false; return; } B = c._luce = { n: 0, ms: 0, giro: 1, o: D.createElement('div') }; B.o.setAttribute('aria-hidden', 'true'); B.o.className = 'bsiFM-luce'; B.o.style.cssText = 'position:absolute;pointer-events:none;mix-blend-mode:screen;opacity:.5;overflow:hidden;border-radius:10px;contain:strict'; B.r = B.o.attachShadow({ mode: 'open' }); c.parentNode.insertBefore(B.o, c); if (g.getComputedStyle(c.parentNode).position === 'static') c.parentNode.style.position = 'relative'; }
      if (B.o.style.display) B.o.style.display = ''; if (B.n++ % B.giro) return; var t0 = g.performance.now(), v = alone(c, B, 150); if (v !== B.v) { if (B.v) B.v.remove(); B.v = v; v.style.cssText = 'width:100%;height:100%;display:block'; B.r.appendChild(v); }
      if (B.n % 20 === 1 || B.w !== c.width) { B.w = c.width; var s = B.o.style; s.left = c.offsetLeft + 'px'; s.top = c.offsetTop + 'px'; s.width = c.offsetWidth + 'px'; s.height = c.offsetHeight + 'px'; }
      /* se costa troppo si aggiorna più di rado, e se non basta si spegne */
      B.ms += (g.performance.now() - t0 - B.ms) * 0.1; if (B.n > 30 && B.ms > 4) { if (B.giro >= 4) { B.o.remove(); c._luce = false; } else { B.giro *= 2; B.n = 1; B.ms = 0; } }
    } catch (e) { if (B && B.o) B.o.remove(); c._luce = false; }
  }

  /* ═══ le due sorgenti ═══ */
  function titoloSez(e) { var s = e.closest && e.closest('.section,section'), h = s && s.querySelector('h1,h2,h3,.section-title'); return h ? h.textContent.trim().slice(0, 80) : ''; }
  function nomeDi(e) { var p = e.closest && e.closest('[role=tabpanel]'), h = p && e.closest('#smaestri') && p.querySelector('h3'); if (h) return h.textContent.trim(); return (p && (p.dataset.bsiNome || '').replace(/ — [^—]*$/, '') || e.getAttribute && e.getAttribute('aria-label') || titoloSez(e) || 'BioSpecInfo').replace(/^(?:Simulazione|Simulation|Grafico|Chart): /, '').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').trim(); }
  function due(c) {
    var A = c._film, B = {}, R = g.BSIRisoluzione; return { tipo: '2d', el: c, nome: nomeDi(c), prendi: function (o) { A.prendi(); if (o.inizio && A.ricomincia) A.ricomincia(); }, lascia: function () { if (R && R.forza) R.forza(0); A.lascia(); },
      valori: function () { return A.valori ? K.piano(A.valori()) : ''; },
      scatta: function (q, W, H, dt, o) {
        var w = Math.max(280, c.clientWidth || 600), P = K.posto(W, H, c._rapporto || c.height / c.width, o.testi), r; if (R && R.forza) R.forza(P[2] / w); try { r = A.passo(dt); } finally { if (R && R.forza) R.forza(0); }
        var z = alone(c, B, 150); q.imageSmoothingQuality = 'high'; q.save(); q.globalAlpha = 0.55; var k = Math.max(W / z.width, H / z.height) * 1.3; q.drawImage(z, (W - z.width * k) / 2, (H - z.height * k) / 2, z.width * k, z.height * k); q.restore();
        q.save(); var ra = W * 0.02; q.beginPath(); q.moveTo(P[0] + ra, P[1]); q.arcTo(P[0] + P[2], P[1], P[0] + P[2], P[1] + P[3], ra); q.arcTo(P[0] + P[2], P[1] + P[3], P[0], P[1] + P[3], ra); q.arcTo(P[0], P[1] + P[3], P[0], P[1], ra); q.arcTo(P[0], P[1], P[0] + P[2], P[1], ra); q.clip(); q.drawImage(c, P[0], P[1], P[2], P[3]); q.globalCompositeOperation = 'screen'; q.globalAlpha = 0.5; q.drawImage(z, P[0], P[1], P[2], P[3]); q.restore();
        return { sotto: P[1] + P[3], finita: r === false, dove: P };
      } };
  }
  /* quanto del quadro riempie il soggetto (0…1 in largo e in alto): gli angoli delle scatole di ogni corpo, visti dalla camera */
  function ingombro(S) {
    var T = S.T, c = S.punta(), X = 0, Y = 0, v = new T.Vector3(), M = new T.Matrix4(), n = 0; c.updateMatrixWorld(); c.updateProjectionMatrix(); S.radice.updateMatrixWorld(true);
    S.radice.traverseVisible(function (o) { var q = o.geometry; if (!q || !q.attributes || !q.attributes.position || o.isSprite) return; if (!q.boundingBox) q.computeBoundingBox(); var b = q.boundingBox, k = o.isInstancedMesh ? o.count : 1, s = Math.max(1, k >> 6); for (var i = 0; i < k; i += s) { if (o.isInstancedMesh) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld); for (var j = 0; j < 8; j++) { v.set(j & 1 ? b.max.x : b.min.x, j & 2 ? b.max.y : b.min.y, j & 4 ? b.max.z : b.min.z).applyMatrix4(M).project(c); if (isFinite(v.x + v.y) && v.z < 1) { X = Math.max(X, Math.abs(v.x)); Y = Math.max(Y, Math.abs(v.y)); n++; } } } });
    return n ? [Math.min(1, X), Math.min(1, Y)] : null;
  }
  function tre(S) {
    var c = S.ren.domElement, pr, v0, asp, gi, Q = S._quadro, k0; return { tipo: '3d', el: c, nome: nomeDi(S.box), prendi: function (o) { S._film = true; pr = S.ren.getPixelRatio(); asp = S.cam.aspect; gi = S.gira; S.gira = false; v0 = { r: S.vista.r, th: S.vista.th, ph: S.vista.ph }; if (S._real) S._real.giro++; if (Q) { k0 = [Q.k, Q.kMax]; if (!Q.lento) Q.k = Q.kMax = 1; } this.ult = [0, 1, 0]; this.pri = true; try { this.ing = Q ? null : ingombro(S); } catch (e) { this.ing = null; } },
      lascia: function () { S._film = false; S._dim = null; S.vista.r = v0.r; S.vista.th = v0.th; S.vista.ph = v0.ph; S.gira = gi; if (Q) { Q.k = k0[0]; Q.kMax = k0[1]; } if (S._real) { S._real.libera(); S._real.eta = -1e9; } S.ren.setPixelRatio(pr); S.ren.setSize(c.clientWidth, c.clientHeight, false); S.cam.aspect = asp; S.cam.updateProjectionMatrix(); S.adatta(); S.sporca = true; S.avvia(); },
      valori: function () { return S.didascalia.textContent || ''; },
      scatta: function (q, W, H, dt, o, u, du) {
        var R = S._real, io = this, N = Math.max(1, o.pose || 1), lim = S.ren.capabilities.maxTextureSize || 4096, k = Math.min(1, lim / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
        if (!S._dim || S._dim[0] !== w || S._dim[1] !== h) { S._dim = [w, h]; S.ren.setPixelRatio(1); S.ren.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); }
        if (this.pri) { this.pri = false; this.zoom = 1; } var lar = asp * h / w, za = (this.ing ? Math.max(0.55, Math.min(Math.max(1, lar) * 1.15, Math.max(this.ing[0] * lar / 0.9, this.ing[1] / (o.testi ? 0.72 : 0.92)))) : (lar > 1 ? 1 + (lar - 1) * 0.62 : 1) * (o.testi ? 1.12 : 1)) / (o.zoom || 1); S.vista.r *= za / this.zoom; this.zoom = za;
        /* la mossa si somma ai movimenti propri della scena */
        function va(x) { var m = K.mossa(o.mossa, x), a = io.ult; S.vista.th += m[0] - a[0]; S.vista.r *= m[1] / a[1]; S.vista.ph = Math.max(0.05, Math.min(PI - 0.05, S.vista.ph + m[2] - a[2])); io.ult = m; }
        function tempo(d) { if (d > 0) S.fotogrammi.slice().forEach(function (f) { try { f(d); } catch (e) { } }); }
        if (Object.prototype.hasOwnProperty.call(S, 'disegna') || !R || S.ren.__dorme || S.ren.__perso) { va(u); tempo(dt); var nq = Q ? Math.min(N, Q.max || 1) : 1; while (nq--) S.disegna(); }
        else {
          /* otturatore a 180°: le pose coprono metà dell'intervallo fra due fotogrammi */
          va(u); S.punta(); var vero = R.prima(), sub = Math.min(6, N), ogni = Math.ceil(N / sub), ap = vero ? (o.fuoco || 0) * R.r : 0, fatti = 0; R.bersagli(); R.n = 0;
          for (var j = 0; j < N; j++) { if (j && j % ogni === 0 && dt > 0) { tempo(dt * 0.5 / sub); fatti += dt * 0.5 / sub; va(u + du * 0.5 * j / N); S.punta(); } R.posa(ap); }
          if (S._post) S._post.render(S.sc, S.cam, R.a.texture); else R.passa(R.a.texture, R.a.texture, 1, null); S.ren.setRenderTarget(null); tempo(dt - fatti);
        }
        q.drawImage(c, 0, 0, W, H); return { sotto: H, finita: false, dove: [0, 0, W, H] };
      } };
  }
  /* ═══ l'orologio della pagina ═══ */
  var natR = g.requestAnimationFrame.bind(g), natC = g.cancelAnimationFrame.bind(g), attesi = new Map(), altri = new Map(), coda = [], preso = false, neg = 0, battito = 0, virt = 0, scarto = 0;
  function chiedi(id0, f) { var id = natR(function (ts) { attesi.delete(id); if (id0 != null) altri.delete(id0); battito++; f(ts); }); attesi.set(id, f); if (id0 != null) altri.set(id0, id); return id; }
  g.requestAnimationFrame = function (f) { if (preso && typeof f === 'function') { coda.push([--neg, f]); return neg; } return typeof f === 'function' ? chiedi(null, f) : natR(f); };
  g.cancelAnimationFrame = function (id) { coda = coda.filter(function (x) { return x[0] !== id; }); if (altri.has(id)) { var v = altri.get(id); altri.delete(id); attesi.delete(v); natC(v); } if (id > 0) { attesi.delete(id); natC(id); } };
  K.orologio = {
    /* i fotogrammi già chiesti al browser passano nella coda del film, col loro numero: chi vorrà annullarli potrà ancora farlo */
    prendi: function () { if (preso) return; var nomi = new Map(); altri.forEach(function (v, k) { nomi.set(v, k); }); attesi.forEach(function (f, id) { natC(id); coda.push([nomi.has(id) ? nomi.get(id) : id, f]); }); attesi.clear(); altri.clear(); preso = true; virt = g.performance.now(); scarto = Date.now() - virt; },
    passo: function (dt) {
      virt += dt * 1000; var q = coda, P = g.performance, D0 = Date.now, v = virt; coda = []; battito++;
      try { P.now = function () { return v; }; Date.now = function () { return Math.round(v + scarto); }; q.forEach(function (x) { try { x[1](v); } catch (e) { if (g.console) console.error(e); } }); } finally { delete P.now; Date.now = D0; } return q.length;
    },
    lascia: function () { if (!preso) return; preso = false; var q = coda; coda = []; q.forEach(function (x) { chiedi(x[0], x[1]); }); }
  };
  /* un disegno con un ciclo proprio */
  function viva(c) {
    var B = {}, fondo = '#081522'; for (var e = c; e && e.nodeType === 1; e = e.parentElement) { var k = g.getComputedStyle(e).backgroundColor; if (k && !/^(transparent|rgba\(.*, ?0(\.\d+)?\))$/.test(k)) { fondo = k; break; } }
    return { tipo: 'viva', el: c, nome: nomeDi(c), prendi: function () { K.orologio.prendi(); }, lascia: function () { try { if (this.via) this.via(); } finally { this.via = null; K.orologio.lascia(); } }, valori: function () { return ''; },
      scatta: function (q, W, H, dt, o) { var P = K.posto(W, H, (c.clientHeight || c.height) / (c.clientWidth || c.width), o.testi), z; if (K.lente && !this.gia) { this.gia = true; try { this.via = K.lente(c, P[2] / Object.getOwnPropertyDescriptor(g.HTMLCanvasElement.prototype, 'width').get.call(c)); } catch (e) { if (g.console) console.error(e); } } K.orologio.passo(dt || 1 / (o.fps || 30)); try { z = alone(c, B, 150); } catch (e) { } q.imageSmoothingQuality = 'high'; if (z) { q.save(); q.globalAlpha = 0.5; var k = Math.max(W / z.width, H / z.height) * 1.3; q.drawImage(z, (W - z.width * k) / 2, (H - z.height * k) / 2, z.width * k, z.height * k); q.restore(); } q.fillStyle = fondo; q.fillRect(P[0], P[1], P[2], P[3]); q.drawImage(c, P[0], P[1], P[2], P[3]); return { sotto: P[1] + P[3], finita: false, dove: P }; } };
  }
  function sorgente(x) { return x && x.ren ? tre(x) : x && x._film ? due(x) : x && x.getContext && x.isConnected ? viva(x) : null; }

  /* ═══ il pulsante sulle tele che si muovono da sé ═══
     chi disegna comincia quasi sempre ripulendo la tela: si contano i giri in cui lo fa. Dopo cinque in poco più di un secondo, è un'animazione */
  var natO = g.performance.now.bind(g.performance), mossi = new Set(); function segna(c) { if (c && c._gi !== battito) { c._gi = battito; c._nd = (c._nd || 0) + 1; mossi.add(c); } }
  try { var PR = g.CanvasRenderingContext2D.prototype; ['clearRect', 'fillRect', 'reset'].forEach(function (n) { var f = PR[n]; if (f) PR[n] = function (a, b, c, d) { segna(this.canvas); return n === 'reset' ? f.call(this) : f.call(this, a, b, c, d); }; }); ['WebGLRenderingContext', 'WebGL2RenderingContext'].forEach(function (n) { var Q = g[n] && g[n].prototype, f = Q && Q.clear; if (f) Q.clear = function (m) { segna(this.canvas); return f.call(this, m); }; }); } catch (e) { }
  function adatta3(c) { return c.clientWidth >= 140 && c.clientHeight >= 90 && c.offsetParent && !c.closest('.bsi3d-box,button,#bsiFM,#bsiDP,[class*=bsiVL],.bsiSF,#bsi-spectra,[id^=bsiSP]') && c.getAttribute('aria-hidden') !== 'true' && g.getComputedStyle(c).pointerEvents !== 'none' && !!!c.classList.contains('bsiFX-entra') && !!c.closest('.section,section,[role=dialog],[id*=opup],[id*=odal]'); }
  function pulsante(c) {
    if (c._bFilm && c._bFilm.isConnected || !c.parentNode) return; if (c._film && c.nextElementSibling && /bsiFX-anim/.test(c.nextElementSibling.className)) return; stile(); var p = c.parentNode; if (g.getComputedStyle(p).position === 'static') p.style.position = 'relative';
    var b = c._bFilm = el('button', { type: 'button', 'class': 'bsiFM-b', testo: '🎬', title: t('Gira un film di questa animazione (MP4, fino a 4K)', 'Shoot a film of this animation (MP4, up to 4K)'), 'aria-label': t('Gira un film', 'Shoot a film'), onclick: function (e) { e.preventDefault(); e.stopPropagation(); apri(c); } }); ['pointerdown', 'touchstart', 'mousedown'].forEach(function (n) { b.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    p.insertBefore(b, c.nextSibling); posa(c, b);
  }
  function posa(c, b) { b.style.left = (c.offsetLeft + c.offsetWidth - 42) + 'px'; b.style.top = (c.offsetTop + c.offsetHeight - 40) + 'px'; }
  K.cerca = function () { mossi.forEach(function (c) { var n = c._nd, ora = natO(); c._nd = 0; /* un dispositivo lento ridisegna di rado: valgono anche tre controlli di fila con almeno due disegni, o sei con uno solo */ var pn = n >= 2 ? 1 : n ? 0.5 : 0; c._nv = pn && ora - (c._tv || 0) < 2600 ? (c._nv || 0) + pn : pn; c._tv = ora; if (!c.isConnected) return; if (c._bFilm && c._bFilm.isConnected) posa(c, c._bFilm); else if (n >= 5 || c._nv >= 3) try { if (adatta3(c)) pulsante(c); } catch (e) { } }); mossi.clear(); };
  setInterval(function () { if (!D.hidden && !preso) K.cerca(); }, 1200);

  /* un fotogramma intero: scena, titolo, valori, firma, dissolvenze */
  function quadro(q, W, H, src, o, i, N) {
    var u = N > 1 ? i / (o.mossa === 'giro' ? N : N - 1) : 0, dt = i ? 1 / o.fps : 0, tre3 = src.tipo === '3d', L = Math.min(W, H); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.fillStyle = '#050914'; q.fillRect(0, 0, W, H);
    var r = src.scatta(q, W, H, dt, o, u, N > 1 ? 1 / N : 0); if (o.testi && K.scritte && r.dove) try { K.scrivi(q, K.scritte(src.el, src._scr = src._scr || {}), r.dove); } catch (e) { } q.textAlign = 'center'; q.textBaseline = 'alphabetic';
    var ta = i / o.fps, so = N > 1 && o._sotto && o._sotto.filter(function (s) { return ta >= s.a - 0.15 && ta < s.z + 0.2; })[0];
    if (o.testi) {
      if (i % 6 === 0 || !src._val) src._val = src.valori() || ''; var px = Math.round(L * (W > H ? 0.05 : 0.056)), y, s; if (tre3) { s = q.createLinearGradient(0, 0, 0, H * 0.2); s.addColorStop(0, 'rgba(3,7,16,.8)'); s.addColorStop(1, 'rgba(3,7,16,0)'); q.fillStyle = s; q.fillRect(0, 0, W, H * 0.2); s = q.createLinearGradient(0, H * 0.78, 0, H); s.addColorStop(0, 'rgba(3,7,16,0)'); s.addColorStop(1, 'rgba(3,7,16,.85)'); q.fillStyle = s; q.fillRect(0, H * 0.78, W, H * 0.22); }
      q.font = '700 ' + px + 'px ' + FO; q.fillStyle = '#f2f8ff'; y = H > W ? H * 0.052 + px * 0.5 : px * 1.35; righe(q, o.titolo, W * 0.88, H > W ? 2 : 1).forEach(function (x) { q.fillText(x, W / 2, y); y += px * 1.18; });
      var pv = Math.round(L * 0.034), sp = W > H ? 1 : H === W ? 3 : 6, y0 = tre3 ? H - L * 0.05 - pv * 1.35 * Math.min(sp, 3) : r.sotto + pv * 1.9; q.font = '500 ' + pv + 'px ' + FO; q.fillStyle = '#bcd3e6'; if (!(so && (tre3 || W >= H)) && (tre3 || y0 + pv < H - L * 0.05)) righe(q, src._val, W * 0.9, Math.max(1, Math.min(sp, tre3 ? 3 : Math.floor((H - L * (so ? 0.24 : 0.05) - y0) / pv / 1.35)))).forEach(function (x) { q.fillText(x, W / 2, y0); y0 += pv * 1.35; });
      q.font = '600 ' + Math.round(L * 0.022) + 'px ' + FO; q.fillStyle = 'rgba(94,234,212,.85)'; q.fillText('BioSpecInfo', W / 2, H - L * 0.02);
    }
    /* il sottotitolo: tre righe al massimo, su un fondo scuro che le fa leggere ovunque */
    if (so) { var ps = Math.round(L * 0.04), rr, bw = 0; q.font = '600 ' + ps + 'px ' + FO; rr = righe(q, so.testo, W * 0.84, 9); if (rr.length > 3) { var gi = Math.ceil(rr.length / 3), qu = Math.min(gi - 1, Math.max(0, Math.floor((ta - so.a) / (so.z - so.a) * gi))); rr = rr.slice(qu * 3, qu * 3 + 3); } rr.forEach(function (x) { bw = Math.max(bw, q.measureText(x).width); }); var yb = H - L * 0.06 - rr.length * ps * 1.3; q.fillStyle = 'rgba(3,7,16,.78)'; q.fillRect((W - bw) / 2 - ps * 0.6, yb - ps * 0.25, bw + ps * 1.2, rr.length * ps * 1.3 + ps * 0.4); q.fillStyle = '#fff'; rr.forEach(function (x, j) { q.fillText(x, W / 2, yb + ps * (0.95 + j * 1.3)); }); }
    if (N > 1) { var s1 = i / o.fps, f = Math.min(1, s1 / 0.35, (N - 1 - i) / o.fps / 0.35 + 0.05); if (o.mossa !== 'giro' && f < 1) { q.fillStyle = 'rgba(3,6,14,' + (1 - f) + ')'; q.fillRect(0, 0, W, H); } }
    return r;
  }

  /* ═══ la ripresa ═══ */
  function pausa(ms) { return new Promise(function (r) { setTimeout(r, ms || 0); }); }
  /** il primo formato che il dispositivo sa scrivere: H.264 (si apre ovunque), poi VP9 */
  K.codec = function (W, H, fps, bit) {
    if (!g.VideoEncoder || !g.VideoFrame) return Promise.resolve(null); var mb = Math.ceil(W / 16) * Math.ceil(H / 16), v = mb * fps, l = mb <= 8192 && v <= 245760 ? '28' : mb <= 8704 && v <= 522240 ? '2a' : v <= 983040 ? '33' : '34';
    var C = ['avc1.6400' + l, 'avc1.4d00' + l, 'avc1.42e0' + l, 'vp09.00.51.08'].map(function (c) { var o = { codec: c, width: W, height: H, bitrate: bit, framerate: fps, latencyMode: 'quality' }; if (/^avc/.test(c)) o.avc = { format: 'avc' }; return o; });
    return C.reduce(function (p, c) { return p.then(function (o) { return o || g.VideoEncoder.isConfigSupported(c).then(function (r) { return r.supported ? c : null; }).catch(function () { return null; }); }); }, Promise.resolve(null));
  };
  /** gira il film. o = {forma v|q|o, lato 1080|2160, fps, durata, pose, fuoco, mossa, zoom, titolo, testi, inizio, audio no|musica|voce|file, commento, file}; passo(fatti, tutti, tela); ferma() → true per interrompere */
  function gira(x, o, passo, ferma) {
    var src = sorgente(x); if (!src) return Promise.reject(new Error(t('questa scena non si può filmare', 'this scene cannot be filmed'))); o = Object.assign({ forma: 'v', lato: 1080, fps: 30, durata: 10, pose: 8, fuoco: 0.02, mossa: 'lento', zoom: 1, testi: true, inizio: false, titolo: src.nome, audio: 'no' }, o || {});
    /* il suono si prepara prima: decide lui quanto dura il film, se il commento è lungo */
    var fallito = null, pronto = K.colonna && (o.audio !== 'no' || o.commento) ? K.colonna(o).then(function (r) { o.durata = r.durata; o._sotto = r.sotto; return r.buf; }).catch(function (e) { fallito = e; return null; }) : Promise.resolve(null);
    return pronto.then(function (suono) { return (suono ? K.audio(suono).catch(function () { return null; }) : Promise.resolve(null)).then(function (au) { if (suono && !au) fallito = fallito || new Error('codec'); return ripresa(src, o, passo, ferma, suono, au); }); }).then(function (r) { r.senzaSuono = !!fallito; r.durata = o.durata; r.audio = r.audio || ''; return r; });
  }
  function ripresa(src, o, passo, ferma, suono, au) {
    var M = K.misure(o.forma, o.lato), W = M[0], H = M[1], N = Math.max(2, Math.round(o.durata * o.fps)), c = tl(W, H), q = c.getContext('2d', { alpha: false }), bit = Math.round(W * H * o.fps * (o.fps > 30 ? 0.17 : 0.22)), i = 0; ferma = ferma || function () { return false; };
    function basta() { if (ferma()) { var e = new Error('fermato'); e.fermato = true; throw e; } if (!src.el.isConnected) throw new Error(t('la scena non è più sulla pagina', 'the scene is no longer on the page')); }
    src.prendi(o); g.BSI_RIPRESA = true;
    return K.codec(W, H, o.fps, bit).then(function (conf) { return conf ? esatto(conf) : diretta(); }).then(function (r) { g.BSI_RIPRESA = false; src.lascia(); return r; }, function (e) { g.BSI_RIPRESA = false; src.lascia(); throw e; });
    function esatto(conf) {
      var camp = [], desc = null, col = null, err = null, E = new g.VideoEncoder({ error: function (e) { err = e; }, output: function (k, m) { var b = new Uint8Array(k.byteLength); k.copyTo(b); if (m && m.decoderConfig) { if (m.decoderConfig.description) { var z = m.decoderConfig.description; desc = z.buffer ? new Uint8Array(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength)) : new Uint8Array(z.slice(0)); } col = m.decoderConfig.colorSpace || col; } camp.push({ dati: b, chiave: k.type === 'key', t: k.timestamp }); } }); E.configure(conf);
      function uno() {
        if (err) throw err; basta(); if (i >= N) return E.flush().then(function () { if (err) throw err; E.close(); if (/^avc/.test(conf.codec) && !desc) throw new Error('avcC'); return { blob: new Blob(K.mp4({ W: W, H: H, fps: o.fps, codec: conf.codec, descrizione: desc, colore: col, campioni: camp, audio: au }), { type: 'video/mp4' }), est: 'mp4', codec: conf.codec, W: W, H: H, n: camp.length, esatto: true, audio: au ? au.codec : '' }; });
        if (E.encodeQueueSize > 3) return pausa(8).then(uno);
        quadro(q, W, H, src, o, i, N); var f = new g.VideoFrame(c, { timestamp: Math.round(i * 1e6 / o.fps), duration: Math.round(1e6 / o.fps) }); E.encode(f, { keyFrame: i % (o.fps * 2) === 0 }); f.close(); i++; if (passo) passo(i, N, c); return pausa().then(uno);
      }
      return Promise.resolve().then(uno).catch(function (e) { try { E.close(); } catch (x) { } throw e; });
    }
    /* il ripiego: si riprende in diretta mentre si disegna */
    function diretta() {
      if (!c.captureStream || !g.MediaRecorder) throw new Error(t('questo browser non sa creare video', 'this browser cannot create videos')); o.pose = 1; var tipo = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].filter(function (m) { return g.MediaRecorder.isTypeSupported(m); })[0], pezzi = []; quadro(q, W, H, src, o, 0, N);
      var fl = c.captureStream(o.fps), AC = suono && (g.AudioContext || g.webkitAudioContext), ac = null, sr = null; if (AC) try { ac = new AC(); var de = ac.createMediaStreamDestination(); sr = ac.createBufferSource(); sr.buffer = suono; sr.connect(de); fl.addTrack(de.stream.getAudioTracks()[0]); } catch (e) { sr = null; }
      var R = new g.MediaRecorder(fl, { mimeType: tipo, videoBitsPerSecond: bit }), fine = new Promise(function (ok) { R.onstop = ok; }); R.ondataavailable = function (e) { if (e.data.size) pezzi.push(e.data); }; R.start(500); if (sr) sr.start(); var t0 = g.performance.now();
      function uno() { basta(); if (++i >= N) { R.stop(); return fine.then(function () { if (ac) ac.close(); return { audio: sr ? 'diretta' : '', blob: new Blob(pezzi, { type: tipo.split(';')[0] }), est: /mp4/.test(tipo) ? 'mp4' : 'webm', codec: tipo, W: W, H: H, n: N, esatto: false }; }); } quadro(q, W, H, src, o, i, N); if (passo) passo(i, N, c); return pausa(Math.max(0, t0 + i * 1000 / o.fps - g.performance.now())).then(uno); }
      return pausa(30).then(uno).catch(function (e) { try { R.stop(); } catch (x) { } throw e; });
    }
  }
  /** un solo fotogramma di prova, senza far avanzare il tempo */
  function prova(x, o, lato) { var src = sorgente(x), M = K.misure(o.forma, lato || 540), c = tl(M[0], M[1]); src.prendi({}); try { quadro(c.getContext('2d', { alpha: false }), M[0], M[1], src, Object.assign({}, o, { pose: Math.min(o.pose, 8), mossa: 'fermo' }), 0, 1); } finally { src.lascia(); } return c; }

  /* ═══ la finestra ═══ */
  function stile() { if (D.getElementById('bsiFM-stile')) return; D.head.appendChild(el('style', { id: 'bsiFM-stile', testo: '.bsiFM-b{position:absolute;z-index:4;width:36px;height:34px;padding:0;margin:0;border-radius:8px;border:1px solid #2a4a6e;background:rgba(8,21,34,.8);color:#e6fffb;font:16px/1 system-ui,sans-serif;cursor:pointer}.bsiFM-b:focus-visible{outline:3px solid #ffd54a}@media print{.bsiFM-b{display:none}}#bsiFM{position:fixed;inset:0;z-index:2147483647;background:rgba(3,7,16,.93);color:#e6f2ff;font:15px/1.4 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;padding:max(12px,env(safe-area-inset-top)) 14px max(18px,env(safe-area-inset-bottom))}#bsiFM .in{max-width:940px;margin:0 auto;display:grid;gap:14px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}@media(max-width:700px){#bsiFM .in{grid-template-columns:minmax(0,1fr)}}#bsiFM h2{font-size:1.15rem;margin:0;flex:1;color:#f2f8ff}#bsiFM .te{grid-column:1/-1;display:flex;align-items:center;gap:8px}#bsiFM .sch{display:flex;align-items:center;justify-content:center;min-height:160px}#bsiFM .sch>*{max-width:100%;max-height:min(62vh,640px);border-radius:12px;box-shadow:0 8px 40px #000;display:block}#bsiFM fieldset{border:0;padding:0;margin:0 0 10px;min-width:0}#bsiFM legend{font-size:.82rem;color:#9db4c9;padding:0;margin-bottom:4px}#bsiFM button{min-height:40px;padding:4px 12px;margin:0 6px 6px 0;border-radius:9px;border:1px solid #2a4a6e;background:#0a1b2e;color:#e6f2ff;font:600 .88rem system-ui,sans-serif;cursor:pointer}#bsiFM button[aria-pressed=true]{border-color:#5eead4;color:#5eead4;background:rgba(94,234,212,.12)}#bsiFM button.vai{background:#0f766e;border-color:#5eead4;color:#fff;min-height:48px;font-size:1rem}#bsiFM textarea{width:100%;box-sizing:border-box;border-radius:9px;border:1px solid #2a4a6e;background:#0a1628;color:#e6f2ff;padding:8px 10px;font:inherit;resize:vertical}#bsiFM input[type=file]{min-height:42px;max-width:100%;color:#cfe3f7}#bsiFM textarea:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}#bsiFM input[type=text]{width:100%;box-sizing:border-box;min-height:42px;border-radius:9px;border:1px solid #2a4a6e;background:#0a1628;color:#e6f2ff;padding:6px 10px;font:inherit}#bsiFM input[type=range]{width:100%;accent-color:#5eead4;min-height:32px}#bsiFM progress{width:100%;height:12px;accent-color:#5eead4}#bsiFM .st{font-size:.88rem;color:#bcd3e6;min-height:1.4em}#bsiFM button:focus-visible,#bsiFM input:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}' })); }
  /* una proposta di commento: le prime frasi della spiegazione che sta accanto alla scena */
  function testoDi(e) {
    var p = e.closest && (e.closest('[role=tabpanel]') || e.closest('.section,section,[role=dialog]')); if (!p) return ''; var L = p.querySelectorAll('p,.bsiFX-nota,li'), i, x, o = '';
    for (i = 0; i < L.length && o.length < 160; i++) { if (L[i].querySelector('button,input,canvas') || /doi:|https?:/.test(L[i].textContent)) continue; x = K.piano(L[i].innerHTML).replace(/\n/g, ' '); if (x.length > 60 && /[.!?]$/.test(x)) o += (o ? ' ' : '') + x; }
    var f = K.frasi ? K.frasi(o) : [o], r = ''; f.forEach(function (s) { if ((r + s).length < 330) r += (r ? ' ' : '') + s; else f = []; }); return r.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').trim();
  }
  var aperta = null;
  function chiudi() { if (!aperta) return; aperta.via = true; if (aperta.url) URL.revokeObjectURL(aperta.url); aperta.o.remove(); D.removeEventListener('keydown', aperta.tasti, true); D.body.style.overflow = aperta.ov; var f = aperta.fu; aperta = null; try { f.focus(); } catch (e) { } }
  function apri(x) {
    chiudi(); var src = sorgente(x); if (!src) return null; stile(); var fs = D.fullscreenElement; if (fs) try { D.exitFullscreen(); } catch (e) { }
    var is3 = src.tipo === '3d', o = { forma: 'v', lato: 1080, fps: 30, durata: 10, pose: 8, fuoco: 0.02, mossa: is3 ? 'lento' : 'fermo', zoom: 1, testi: true, inizio: !is3 && !!(x._film && x._film.ricomincia), titolo: src.nome, audio: K.colonna ? 'musica' : 'no', commento: '' }, A = aperta = { fu: D.activeElement, ov: D.body.style.overflow, via: false }, gen = 0;
    var O = A.o = el('div', { id: 'bsiFM', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Gira un film di questa animazione', 'Shoot a film of this animation') }), I = el('div', { 'class': 'in' }), sch = el('div', { 'class': 'sch' }), cm = el('div'), st = el('div', { 'class': 'st', role: 'status', 'aria-live': 'polite' }), pr = el('progress', { max: 1, value: 0, 'aria-label': t('Avanzamento', 'Progress') }); pr.hidden = true;
    var bx = el('button', { type: 'button', testo: '✕', 'aria-label': t('Chiudi', 'Close'), onclick: chiudi }); I.appendChild(el('div', { 'class': 'te' }, [el('h2', { testo: '🎬 ' + t('Film: ', 'Film: ') + src.nome }), bx])); I.appendChild(sch); I.appendChild(cm); O.appendChild(I); D.body.appendChild(O); D.body.style.overflow = 'hidden';
    A.tasti = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chiudi(); } else if (e.key === 'Tab') { var f = [].filter.call(O.querySelectorAll('button,input,textarea,video,a'), function (b) { return b.offsetParent && !b.disabled; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } }; D.addEventListener('keydown', A.tasti, true);
    var co = el('div'); cm.appendChild(co);
    function guarda() { var m = ++gen; setTimeout(function () { if (m !== gen || A.via || A.gira) return; try { var c = prova(x, o); c.setAttribute('role', 'img'); c.setAttribute('aria-label', t('Anteprima del film', 'Film preview')); sch.textContent = ''; sch.appendChild(c); } catch (e) { st.textContent = '⚠ ' + e.message; } }, 60); }
    function scelta(nome, k, voci) { var f = el('fieldset', null, [el('legend', { testo: nome })]), B = voci.map(function (v) { var b = el('button', { type: 'button', testo: v[1], title: v[2] || '', 'aria-pressed': String(o[k] === v[0]), onclick: function () { o[k] = v[0]; B.forEach(function (z, i) { z.setAttribute('aria-pressed', String(voci[i][0] === v[0])); }); guarda(); stima(); } }); f.appendChild(b); return b; }); co.appendChild(f); }
    scelta(t('Forma', 'Shape'), 'forma', [['v', '9:16', t('verticale, per il telefono', 'vertical, for phones')], ['q', '1:1', t('quadrato', 'square')], ['o', '16:9', t('orizzontale', 'horizontal')]]);
    scelta(t('Durata', 'Length'), 'durata', [[6, '6 s'], [10, '10 s'], [20, '20 s'], [30, '30 s']]); scelta(t('Risoluzione', 'Resolution'), 'lato', [[1080, '1080p'], [2160, '4K']]); scelta(t('Fotogrammi al secondo', 'Frames per second'), 'fps', [[30, '30'], [60, '60']]);
    if (is3) { scelta(t('Camera', 'Camera'), 'mossa', [['lento', t('Scorre', 'Drift')], ['giro', t('Giro completo', 'Full turn')], ['entra', t('Si avvicina', 'Move in')], ['fermo', t('Ferma', 'Still')]]); if (!x._quadro) { scelta(t('Luce: pose per fotogramma', 'Light: exposures per frame'), 'pose', [[1, t('Veloce', 'Fast')], [8, t('Alta', 'High')], [32, t('Cinema', 'Cinema')]]); scelta(t('Obiettivo', 'Lens'), 'fuoco', [[0, t('Tutto a fuoco', 'All in focus')], [0.02, t('Naturale', 'Natural')], [0.07, t('Sfocato', 'Shallow')]]); }
      var z = el('input', { type: 'range', min: 0.5, max: 2, step: 0.05, value: 1, 'aria-label': t('Inquadratura', 'Framing') }); z.addEventListener('input', function () { o.zoom = +z.value; guarda(); }); co.appendChild(el('fieldset', null, [el('legend', { testo: t('Inquadratura (più stretta a destra)', 'Framing (tighter to the right)') }), z])); }
    var ti = el('input', { type: 'text', maxlength: 90, value: o.titolo, 'aria-label': t('Titolo', 'Title') }); ti.addEventListener('input', function () { o.titolo = ti.value; guarda(); }); co.appendChild(el('fieldset', null, [el('legend', { testo: t('Titolo', 'Title') }), ti])); scelta(t('Scritte', 'Text'), 'testi', [[true, t('Titolo e valori', 'Title and values')], [false, t('Solo la scena', 'Scene only')]]);
    /* il suono (v356) */
    if (K.colonna) {
      var su = el('div'), ar = el('textarea', { rows: 4, maxlength: 1200, 'aria-label': t('Testo del commento', 'Commentary text'), placeholder: t('Scrivi che cosa deve dire la voce…', 'Write what the voice should say…') }), fi = el('input', { type: 'file', accept: 'audio/*', 'aria-label': t('File audio', 'Audio file') }), nt = el('div', { 'class': 'st' });
      scelta(t('Suono', 'Sound'), 'audio', [['musica', t('🎵 Musica', '🎵 Music'), t('composta qui, dal titolo', 'composed here, from the title')], ['voce', t('🗣 Commento', '🗣 Commentary'), t('voce, musica bassa e sottotitoli', 'voice, soft music and subtitles')], ['file', t('📁 Un mio file', '📁 My own file')], ['no', t('Muto', 'Silent')]]); co.lastChild.addEventListener('click', mostra); co.appendChild(su);
      ar.value = testoDi(src.el); ar.addEventListener('input', function () { o.commento = ar.value; });
      fi.addEventListener('change', function () { var f = fi.files[0]; o.file = null; if (f) f.arrayBuffer().then(function (b) { o.file = b; }); });
      function mostra() { su.textContent = ''; o.commento = o.audio === 'voce' ? ar.value : ''; if (o.audio === 'voce') { su.appendChild(ar); nt.textContent = K.voceNome() === 'ElevenLabs' ? t('Legge ElevenLabs: il testo viene inviato al loro servizio. Se non risponde, legge la voce integrata.', 'ElevenLabs reads it: the text is sent to their service. If it does not answer, the built-in voice reads it.') : t('Legge la voce integrata, senza rete. Il film si allunga quanto serve al testo.', 'The built-in voice reads it, offline. The film gets as long as the text needs.'); su.appendChild(nt); } if (o.audio === 'file') { su.appendChild(fi); nt.textContent = t('Usa solo musica che hai il diritto di usare.', 'Only use music you have the right to use.'); su.appendChild(nt); } }
    }
    function stima() { var n = o.durata * o.fps; st.textContent = n + t(' fotogrammi. Il film si gira uno alla volta: esce fluido anche se il dispositivo è lento. Resta sul tuo dispositivo.', ' frames. The film is shot one at a time: it comes out smooth even on a slow device. It stays on your device.'); }
    var bv = el('button', { type: 'button', 'class': 'vai', testo: t('🎬 Gira il film', '🎬 Shoot the film') }), bs = el('button', { type: 'button', testo: t('■ Ferma', '■ Stop') }), es = el('div'); bs.hidden = true; [bv, bs, pr, st, es].forEach(function (n) { cm.insertBefore(n, co); }); es.style.margin = '0 0 10px'; stima(); guarda(); bx.focus({ preventScroll: true });
    bs.onclick = function () { A.stop = true; };
    bv.onclick = function () {
      if (o.audio === 'file' && !o.file) { st.textContent = t('Scegli prima il file audio.', 'Choose the audio file first.'); return; }
      gen++; A.gira = true; A.stop = false; co.hidden = bv.hidden = true; bs.hidden = pr.hidden = false; es.textContent = ''; pr.value = 0; if (A.url) { URL.revokeObjectURL(A.url); A.url = null; } var t0 = g.performance.now(), ult = 0, mon = null, wl = null; bs.focus();
      /* lo schermo non si spegne a metà ripresa */
      try { if (g.navigator.wakeLock) g.navigator.wakeLock.request('screen').then(function (w) { if (A.gira) wl = w; else w.release(); }).catch(function () { }); } catch (e) { }
      if (o.audio !== 'no') st.textContent = t('Preparo il suono…', 'Preparing the sound…'); gira(x, Object.assign({}, o), function (i, n, c) { var a = g.performance.now(); pr.value = i / n; if (!mon) { mon = tl(c.width / c.height > 1 ? 480 : 270, c.width / c.height > 1 ? 270 : 270 * c.height / c.width); sch.textContent = ''; sch.appendChild(mon); } if (a - ult > 250 || i === n) { ult = a; mon.getContext('2d').drawImage(c, 0, 0, mon.width, mon.height); var r = (a - t0) / i * (n - i) / 1000; st.textContent = t('Fotogramma ', 'Frame ') + i + '/' + n + (i > 5 ? t(' · mancano circa ', ' · about ') + (r > 90 ? Math.round(r / 60) + ' min' : Math.max(1, Math.round(r)) + ' s') + t('', ' left') : ''); } }, function () { return A.stop || A.via; })
        .then(function (r) {
          if (A.via) return; A.url = URL.createObjectURL(r.blob); A.film = r; var v = el('video', { src: A.url, controls: '', loop: '', playsinline: '', 'aria-label': t('Il film', 'The film') }); v.muted = true; sch.textContent = ''; sch.appendChild(v); var pl = v.play(); if (pl) pl.catch(function () { });
          var nome = (o.titolo || 'film').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '.' + r.est; st.textContent = '✓ ' + r.W + '×' + r.H + ' · ' + String(Math.round(r.durata * 10) / 10).replace('.', t(',', '.')) + ' s · ' + (r.audio ? '🔊 · ' : '') + (r.blob.size / 1e6).toFixed(1).replace('.', t(',', '.')) + ' MB' + (r.esatto ? '' : t(' · ripreso in diretta: questo browser non codifica fotogramma per fotogramma', ' · recorded live: this browser cannot encode frame by frame')) + (/^vp09|webm/.test(r.codec) ? t(' · formato VP9: su iPhone o in alcune app potrebbe non aprirsi', ' · VP9 format: it may not open on iPhone or in some apps') : '') + (r.senzaSuono ? t(' · senza suono: questo browser non è riuscito a crearlo', ' · no sound: this browser could not create it') : '');
          es.appendChild(el('button', { type: 'button', 'class': 'vai', testo: t('⬇ Salva', '⬇ Save'), onclick: function () { var a = el('a', { href: A.url, download: nome }); D.body.appendChild(a); a.click(); a.remove(); } }));
          try { var f = new File([r.blob], nome, { type: r.blob.type }); if (g.navigator.canShare && g.navigator.canShare({ files: [f] })) es.appendChild(el('button', { type: 'button', testo: t('↗ Condividi', '↗ Share'), onclick: function () { g.navigator.share({ files: [f], title: o.titolo }).catch(function () { }); } })); } catch (e) { }
        }).catch(function (e) { if (A.via) return; st.textContent = e.fermato ? t('Ripresa interrotta.', 'Shooting stopped.') : '⚠ ' + t('Il film non è riuscito: ', 'The film failed: ') + e.message; A.gira = false; guarda(); })
        .then(function () { A.gira = false; if (wl) wl.release(); if (A.via) return; bs.hidden = pr.hidden = true; co.hidden = bv.hidden = false; bv.textContent = t('🎬 Gira ancora', '🎬 Shoot again'); (es.querySelector('button') || bv).focus(); });
    };
    return A;
  }
  g.BSIFilm = { K: K, luce: luce, apri: apri, chiudi: chiudi, gira: gira, prova: prova, orologio: K.orologio, puo: function (x) { return !!sorgente(x); } };
})(typeof window !== 'undefined' ? window : globalThis);
