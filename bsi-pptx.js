/* ═══════════════════════════════════════════════════════════════════════════
   bsi-pptx.js — le diapositive di un .pptx, disegnate
   BioSpecInfo · © Samuele Pio Provenzano

   bsi-documento.js di un .pptx legge il testo. Qui la diapositiva si APRE: ogni
   forma al suo posto, con i colori del tema, le immagini, le tabelle, i riquadri
   ereditati dal layout e dallo schema, i grafici (bsi-pptx-grafici.js), gli
   SmartArt, le immagini EMF/WMF (bsi-emf.js), le formule, le comparse a clic e
   le note del relatore. Tutto nel browser, senza librerie.

   CHE COSA NON DISEGNA, E LO DICE: immagini TIFF, video in formati che il browser
   non sa aprire o solo collegati, qualche grafico raro.
   `mancanze(i)` li elenca. LE APPROSSIMAZIONI: i caratteri sono quelli del
   dispositivo, quindi qualche riga può andare a capo in un punto diverso; ogni
   animazione diventa una dissolvenza, un'entrata, una rotazione o un percorso;
   ogni transizione è una dissolvenza; i rilievi 3D non ci sono.

   USO  BSIPptx.apri(blob o arrayBuffer) → Promise {n, larghezza, altezza, disegna(i), testo(i), note(i), mancanze(i),
        passi(i) → quanti clic, fase(nodo, i, k, anima) → mostra lo stato dopo k clic, chiudi()}
        (misure in punti; disegna(i) dà un elemento largo `larghezza` px, da scalare)
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var EMU = 12700;
  function figli(n, nome) { var r = []; if (n) for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (!nome || c.localName === nome) r.push(c); return r; }
  function f(n) { for (var i = 1; i < arguments.length && n; i++) n = figli(n, arguments[i])[0] || null; return n; }
  function at(n, k) { return n && n.hasAttribute(k) ? n.getAttribute(k) : null; }
  function num(n, k) { var v = at(n, k); return v == null ? null : +v; }
  function rid(n, k) { return n ? n.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', k) : null; }
  function unisci(base, rel) { if (rel[0] === '/') return rel.slice(1); var p = base.split('/'); p.pop(); rel.split('/').forEach(function (x) { if (x === '..') p.pop(); else if (x !== '.') p.push(x); }); return p.join('/'); }

  /* le forme a poligono: vertici in percentuale del riquadro */
  var POLI = { triangle: '50% 0,100% 100%,0 100%', rtTriangle: '0 0,100% 100%,0 100%', diamond: '50% 0,100% 50%,50% 100%,0 50%', rightArrow: '0 25%,65% 25%,65% 0,100% 50%,65% 100%,65% 75%,0 75%', leftArrow: '100% 25%,35% 25%,35% 0,0 50%,35% 100%,35% 75%,100% 75%', upArrow: '25% 100%,25% 35%,0 35%,50% 0,100% 35%,75% 35%,75% 100%', downArrow: '25% 0,25% 65%,0 65%,50% 100%,100% 65%,75% 65%,75% 0', chevron: '0 0,75% 0,100% 50%,75% 100%,0 100%,25% 50%', homePlate: '0 0,80% 0,100% 50%,80% 100%,0 100%', hexagon: '25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%', parallelogram: '20% 0,100% 0,80% 100%,0 100%',
    trapezoid: '22% 0,78% 0,100% 100%,0 100%', pentagon: '50% 0,100% 38%,81% 100%,19% 100%,0 38%', octagon: '29% 0,71% 0,100% 29%,100% 71%,71% 100%,29% 100%,0 71%,0 29%', plus: '25% 0,75% 0,75% 25%,100% 25%,100% 75%,75% 75%,75% 100%,25% 100%,25% 75%,0 75%,0 25%,25% 25%', mathPlus: '42% 13%,58% 13%,58% 42%,87% 42%,87% 58%,58% 58%,58% 87%,42% 87%,42% 58%,13% 58%,13% 42%,42% 42%', mathMinus: '13% 40%,87% 40%,87% 60%,13% 60%',
    star4: '50% 0,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0 50%,37% 37%', star5: '50% 0,61% 38%,100% 38%,69% 62%,81% 100%,50% 76%,19% 100%,31% 62%,0 38%,39% 38%', star6: '50% 0,67% 25%,100% 25%,83% 50%,100% 75%,67% 75%,50% 100%,33% 75%,0 75%,17% 50%,0 25%,33% 25%', leftRightArrow: '0 50%,20% 0,20% 25%,80% 25%,80% 0,100% 50%,80% 100%,80% 75%,20% 75%,20% 100%', upDownArrow: '50% 0,100% 20%,75% 20%,75% 80%,100% 80%,50% 100%,0 80%,25% 80%,25% 20%,0 20%', notchedRightArrow: '0 25%,65% 25%,65% 0,100% 50%,65% 100%,65% 75%,0 75%,12% 50%',
    lightningBolt: '39% 0,59% 28%,51% 31%,77% 56%,68% 58%,100% 100%,46% 69%,56% 64%,23% 45%,35% 39%,0 18%', flowChartDecision: '50% 0,100% 50%,50% 100%,0 50%', flowChartInputOutput: '20% 0,100% 0,80% 100%,0 100%', flowChartPreparation: '20% 0,80% 0,100% 50%,80% 100%,20% 100%,0 50%', flowChartManualOperation: '0 0,100% 0,80% 100%,20% 100%', flowChartMerge: '0 0,100% 0,50% 100%', flowChartExtract: '50% 0,100% 100%,0 100%', wedgeRectCallout: '0 0,100% 0,100% 100%,42% 100%,29% 125%,17% 100%,0 100%', snip1Rect: '0 0,83% 0,100% 17%,100% 100%,0 100%' };
  /* le forme a tratti: percorsi su un riquadro 100×100, senza riempimento */
  /* le frecce: la punta dipende dal lato corto, non dalla larghezza */
  var PUNTE = { rightArrow: 1, leftArrow: 1, upArrow: 1, downArrow: 1, leftRightArrow: 1, chevron: 1, homePlate: 1 };
  function punta(gm, b, pr) {
    var A = {}, su = /^(up|down)/.test(gm), l = su ? b.h : b.w, m = Math.min(b.w, b.h); figli(f(pr, 'prstGeom', 'avLst'), 'gd').forEach(function (x) { A[at(x, 'name')] = +String(at(x, 'fmla')).replace('val ', '') / 1e5; });
    var t = Math.min(100, (A.adj2 != null ? A.adj2 : A.adj != null ? A.adj : 0.5) * m / l * 100), c = (1 - (A.adj1 != null ? A.adj1 : 0.5)) * 50, u = 100 - t, P;
    if (gm === 'chevron') P = [[0, 0], [u, 0], [100, 50], [u, 100], [0, 100], [t, 50]]; else if (gm === 'homePlate') P = [[0, 0], [u, 0], [100, 50], [u, 100], [0, 100]];
    else if (gm === 'leftRightArrow') { t = Math.min(t, 50); u = 100 - t; P = [[0, 50], [t, 0], [t, c], [u, c], [u, 0], [100, 50], [u, 100], [u, 100 - c], [t, 100 - c], [t, 100]]; }
    else P = [[0, c], [u, c], [u, 0], [100, 50], [u, 100], [u, 100 - c], [0, 100 - c]];
    if (/^(left|up)Arrow/.test(gm)) P = P.map(function (p) { return [100 - p[0], p[1]]; }); if (su) P = P.map(function (p) { return [p[1], p[0]]; });
    return P.map(function (p) { return p[0] + '% ' + p[1] + '%'; }).join(',');
  }
  var CURVE = { leftBrace: 'M100 0Q50 0 50 8V42Q50 50 0 50Q50 50 50 58V92Q50 100 100 100', rightBrace: 'M0 0Q50 0 50 8V42Q50 50 100 50Q50 50 50 58V92Q50 100 0 100', leftBracket: 'M100 0Q0 0 0 8V92Q0 100 100 100', rightBracket: 'M0 0Q100 0 100 8V92Q100 100 0 100', arc: 'M50 0A50 50 0 0 1 100 50', bracketPair: 'M12 0Q0 0 0 12V88Q0 100 12 100M88 0Q100 0 100 12V88Q100 100 88 100' };
  var PIENE = { can: 'M0 12A50 12 0 0 1 100 12V88A50 12 0 0 1 0 88ZM100 12A50 12 0 0 1 0 12', donut: 'M50 0A50 50 0 1 1 49.9 0ZM50 25A25 25 0 1 0 50.1 25Z', cloud: 'M25 85A18 18 0 0 1 12 55A18 20 0 0 1 22 25A20 20 0 0 1 50 14A20 20 0 0 1 80 25A18 20 0 0 1 90 58A18 18 0 0 1 74 84A20 16 0 0 1 48 90A20 16 0 0 1 25 85Z', heart: 'M50 25C60-10 110 5 97 45C90 68 65 85 50 100C35 85 10 68 3 45C-10 5 40-10 50 25Z', flowChartTerminator: 'M18 0H82A18 50 0 0 1 82 100H18A18 50 0 0 1 18 0Z', chord: 'M85 85A50 50 0 1 1 50 0Z', pie: 'M50 50L100 50A50 50 0 1 1 50 0Z', teardrop: 'M50 0H100V50A50 50 0 1 1 50 0Z', cube: 'M0 25L25 0H100V75L75 100H0ZM0 25H75V100M75 25L100 0' };

  /* ── i colori ── */
  var NOMI = { black: '000000', white: 'FFFFFF', red: 'FF0000', green: '008000', blue: '0000FF', yellow: 'FFFF00', gray: '808080', orange: 'FFA500' };
  function hsl(r, gg, b) { r /= 255; gg /= 255; b /= 255; var M = Math.max(r, gg, b), m = Math.min(r, gg, b), l = (M + m) / 2, d = M - m, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = M === r ? ((gg - b) / d + 6) % 6 : M === gg ? (b - r) / d + 2 : (r - gg) / d + 4; } return [h, s, l]; }
  function rgb(h, s, l) { var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2, v = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x]; return v.map(function (q) { return Math.round(255 * Math.min(1, Math.max(0, q + m))); }); }
  function colore(nodo, amb) {
    var c = nodo && nodo.firstElementChild; while (c && !/Clr$/.test(c.localName)) c = c.nextElementSibling; if (!c) return null;
    var e = null, v = at(c, 'val');
    if (c.localName === 'srgbClr') e = v; else if (c.localName === 'sysClr') e = at(c, 'lastClr') || (v === 'window' ? 'FFFFFF' : '000000');
    else if (c.localName === 'prstClr') e = NOMI[v] || '808080';
    else if (c.localName === 'schemeClr') { if (v === 'phClr') return amb.ph || null; e = amb.tema[amb.mappa[v] || v]; }
    if (!e || !/^[0-9a-f]{6}$/i.test(e)) return null;
    var q = [0, 2, 4].map(function (i) { return parseInt(e.substr(i, 2), 16); }), a = 1;
    figli(c).forEach(function (m) { var x = (num(m, 'val') || 0) / 1e5, h;
      if (m.localName === 'lumMod' || m.localName === 'lumOff') { h = hsl(q[0], q[1], q[2]); h[2] = Math.min(1, Math.max(0, m.localName === 'lumMod' ? h[2] * x : h[2] + x)); q = rgb(h[0], h[1], h[2]); }
      else if (m.localName === 'shade') q = q.map(function (k) { return k * x; });
      else if (m.localName === 'tint') q = q.map(function (k) { return 255 - (255 - k) * x; });
      else if (m.localName === 'alpha') a = x; });
    return 'rgba(' + q.map(Math.round).join(',') + ',' + a + ')';
  }
  /* una sfumatura vera: le fermate e l'angolo (OOXML parte da sinistra, i CSS dal basso) */
  function sfumatura(pr, amb) {
    var gf = f(pr, 'gradFill'); if (!gf) return null; var S = figli(f(gf, 'gsLst'), 'gs').map(function (s) { return [(num(s, 'pos') || 0) / 1000, colore(s, amb)]; }).filter(function (s) { return s[1]; }).sort(function (a, b) { return a[0] - b[0]; }); if (S.length < 2) return null;
    var L = S.map(function (s) { return s[1] + ' ' + s[0] + '%'; }).join(','), a = (num(f(gf, 'lin'), 'ang') || 0) / 60000; return { css: f(gf, 'path') ? 'radial-gradient(farthest-corner,' + L + ')' : 'linear-gradient(' + (a + 90) + 'deg,' + L + ')', fermate: S, angolo: a };
  }
  function riempimento(pr, amb) {
    if (!pr) return null; var s = f(pr, 'solidFill'); if (s) return colore(s, amb);
    var gr = f(pr, 'gradFill', 'gsLst', 'gs'); if (gr) return colore(gr, amb);
    return f(pr, 'noFill') ? 'none' : null;
  }

  /* ── le formule di Office (OMML) → MathML, che il browser sa comporre ── */
  function formula(n) {
    function X(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    function F(m) { return '<mrow>' + figli(m).map(T).join('') + '</mrow>'; } function k(m, q, p) { var z = f(m, q, p); return z ? (z.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/math', 'val') || at(z, 'm:val') || at(z, 'val') || '') : null; }
    function acceso(m, q, p) { var z = k(m, q, p); return z != null && !/^(0|off|false)$/.test(z); }
    function T(m) {
      switch (m.localName) {
        case 'r': var s = figli(m, 't').map(function (e) { return e.textContent; }).join(''), dritto = acceso(m, 'rPr', 'nor') || k(m, 'rPr', 'sty') === 'p'; if (acceso(m, 'rPr', 'nor')) return '<mtext>' + X(s) + '</mtext>';
          return (s.match(/\d+(?:[.,]\d+)?|[A-Za-z\u00c0-\u024f\u0370-\u03ff\u2100-\u214f]|[\ud800-\udbff][\udc00-\udfff]|\s+|[^]/g) || []).map(function (c) { return /^\d/.test(c) ? '<mn>' + c + '</mn>' : /^\s/.test(c) ? '<mspace width=".25em"/>' : /^[A-Za-z\u00c0-\u024f\u0370-\u03ff\u2100-\u214f\ud800-\udbff]/.test(c) ? '<mi' + (dritto ? ' mathvariant="normal"' : '') + '>' + c + '</mi>' : '<mo>' + X(c === '-' ? '−' : c) + '</mo>'; }).join('');
        case 'f': var ty = k(m, 'fPr', 'type'); return ty === 'lin' ? F(f(m, 'num')) + '<mo>/</mo>' + F(f(m, 'den')) : '<mfrac' + (ty === 'noBar' ? ' linethickness="0"' : '') + '>' + F(f(m, 'num')) + F(f(m, 'den')) + '</mfrac>';
        case 'sSup': return '<msup>' + F(f(m, 'e')) + F(f(m, 'sup')) + '</msup>'; case 'sSub': return '<msub>' + F(f(m, 'e')) + F(f(m, 'sub')) + '</msub>'; case 'sSubSup': return '<msubsup>' + F(f(m, 'e')) + F(f(m, 'sub')) + F(f(m, 'sup')) + '</msubsup>'; case 'sPre': return '<mmultiscripts>' + F(f(m, 'e')) + '<mprescripts/>' + F(f(m, 'sub')) + F(f(m, 'sup')) + '</mmultiscripts>';
        case 'rad': return acceso(m, 'radPr', 'degHide') || !f(m, 'deg') || !f(m, 'deg').textContent ? '<msqrt>' + F(f(m, 'e')) + '</msqrt>' : '<mroot>' + F(f(m, 'e')) + F(f(m, 'deg')) + '</mroot>';
        case 'nary': var c = k(m, 'naryPr', 'chr'); if (c == null) c = '∫'; var tg = k(m, 'naryPr', 'limLoc') === 'undOvr' || (k(m, 'naryPr', 'limLoc') == null && c !== '∫') ? ['munderover', 'munder', 'mover'] : ['msubsup', 'msub', 'msup'], a = !acceso(m, 'naryPr', 'subHide') && f(m, 'sub') && f(m, 'sub').textContent, b = !acceso(m, 'naryPr', 'supHide') && f(m, 'sup') && f(m, 'sup').textContent, o = '<mo largeop="true">' + X(c) + '</mo>'; return (a && b ? '<' + tg[0] + '>' + o + F(f(m, 'sub')) + F(f(m, 'sup')) + '</' + tg[0] + '>' : a ? '<' + tg[1] + '>' + o + F(f(m, 'sub')) + '</' + tg[1] + '>' : b ? '<' + tg[2] + '>' + o + F(f(m, 'sup')) + '</' + tg[2] + '>' : o) + F(f(m, 'e'));
        case 'd': var b1 = k(m, 'dPr', 'begChr'), b2 = k(m, 'dPr', 'endChr'), se = k(m, 'dPr', 'sepChr') || '|'; return '<mrow><mo fence="true">' + X(b1 == null ? '(' : b1) + '</mo>' + figli(m, 'e').map(F).join('<mo>' + X(se) + '</mo>') + '<mo fence="true">' + X(b2 == null ? ')' : b2) + '</mo></mrow>';
        case 'func': return '<mrow>' + F(f(m, 'fName')) + '<mo>&#x2061;</mo>' + F(f(m, 'e')) + '</mrow>'; case 'limLow': return '<munder>' + F(f(m, 'e')) + F(f(m, 'lim')) + '</munder>'; case 'limUpp': return '<mover>' + F(f(m, 'e')) + F(f(m, 'lim')) + '</mover>';
        case 'acc': return '<mover accent="true">' + F(f(m, 'e')) + '<mo>' + ({ '\u0302': '^', '\u0303': '~', '\u0304': '¯', '\u0305': '¯', '\u0307': '˙', '\u0308': '¨', '\u20d7': '→' }[k(m, 'accPr', 'chr')] || X(k(m, 'accPr', 'chr') || '^')) + '</mo></mover>'; case 'bar': return k(m, 'barPr', 'pos') === 'top' ? '<mover>' + F(f(m, 'e')) + '<mo>¯</mo></mover>' : '<munder>' + F(f(m, 'e')) + '<mo>_</mo></munder>';
        case 'groupChr': var gc = X(k(m, 'groupChrPr', 'chr') || '⏟'), su = k(m, 'groupChrPr', 'pos') === 'top'; return su ? '<mover>' + F(f(m, 'e')) + '<mo>' + gc + '</mo></mover>' : '<munder>' + F(f(m, 'e')) + '<mo>' + gc + '</mo></munder>';
        case 'm': return '<mtable>' + figli(m, 'mr').map(function (r) { return '<mtr>' + figli(r, 'e').map(function (e) { return '<mtd>' + F(e) + '</mtd>'; }).join('') + '</mtr>'; }).join('') + '</mtable>'; case 'eqArr': return '<mtable columnalign="left">' + figli(m, 'e').map(function (e) { return '<mtr><mtd>' + F(e).replace(/<mo>&amp;<\/mo>/g, '') + '</mtd></mtr>'; }).join('') + '</mtable>';
        case 'oMath': case 'oMathPara': case 'box': case 'borderBox': case 'phant': case 'e': return F(m);
        default: return /Pr$/.test(m.localName) ? '' : figli(m).length ? F(m) : '';
      }
    }
    return '<math xmlns="http://www.w3.org/1998/Math/MathML"' + (n.getElementsByTagName('m:oMathPara').length || n.localName === 'oMathPara' ? ' display="block"' : '') + '>' + F(n) + '</math>';
  }

  /* ── le comparse a clic: dalla sequenza principale di PowerPoint ── */
  function sequenza(x) {
    var P = [], seq = null; [].some.call(x ? x.getElementsByTagName('*') : [], function (e) { if (e.localName === 'cTn' && at(e, 'nodeType') === 'mainSeq') { seq = e; return true; } }); if (!seq) return { passi: P, subito: null };
    var subito = null;
    figli(f(seq, 'childTnLst')).forEach(function (par) {
      var ct = f(par, 'cTn'), auto_ = figli(f(ct, 'stCondLst'), 'cond').some(function (c) { return at(c, 'evt') === 'onBegin'; }), E = [];
      (function giu(n, rit) { figli(f(n, 'childTnLst')).forEach(function (k) { var c = f(k, 'cTn'); if (!c) return; var d = +at(f(c, 'stCondLst', 'cond'), 'delay') || 0, cl = at(c, 'presetClass');
        if (!cl) { giu(c, rit + d); return; } var vis = {}; [].forEach.call(c.getElementsByTagName('*'), function (e) { if (e.localName !== 'spTgt') return; var pr = f(e, 'txEl', 'pRg'), id = at(e, 'spid'); vis[id + '#' + (pr ? at(pr, 'st') + '-' + at(pr, 'end') : '')] = { sp: id, da: pr ? num(pr, 'st') : null, a: pr ? num(pr, 'end') : null }; });
        var mo = null, dur = 0, to = null; [].forEach.call(c.getElementsByTagName('*'), function (e) { if (e.localName === 'animMotion') mo = at(e, 'path'); if (e.localName === 'cTn' && +at(e, 'dur') > 1) dur = Math.max(dur, +at(e, 'dur')); if (e.localName === 'animRot') to = (num(e, 'by') || 0) / 60000; });
        for (var q in vis) E.push({ sp: vis[q].sp, da: vis[q].da, a: vis[q].a, cl: cl, id: +at(c, 'presetID') || 0, rit: rit + d, dur: Math.min(dur || 400, 4000), path: mo, giro: to }); }); })(ct, 0);
      if (!E.length) return; if (auto_ && !P.length && !subito) subito = E; else P.push(E);
    });
    return { passi: P, subito: subito };
  }

  /* un Blob si legge a pezzi (anche centinaia di MB); un ArrayBuffer va bene lo stesso */
  function apri(x) { var Doc = g.BSIDocumento; if (!Doc) return Promise.reject(new Error('archivio non valido')); return (x && x.slice && x.size != null ? Doc.apriZipBlob(x) : Promise.resolve(Doc.apriZip(x))).then(apriArchivio); }
  function apriArchivio(zip) {
    var Doc = g.BSIDocumento, D = g.document;
    if (!zip) return Promise.reject(new Error('archivio non valido'));
    var voci = {}, xmlFatti = {}, relFatti = {}, urls = {}, slides = [], L, A;
    zip.voci.forEach(function (v) { voci[v.nome] = v; });
    function byte(nome) { return voci[nome] ? Doc.estraiDaZip(zip, voci[nome]) : Promise.resolve(null); }
    function xml(nome) { return xmlFatti[nome] || (xmlFatti[nome] = byte(nome).then(function (b) { return b ? new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml').documentElement : null; })); }
    function rel(nome) {
      if (relFatti[nome]) return relFatti[nome];
      var p = nome.split('/'), u = p.pop();
      return (relFatti[nome] = xml(p.concat('_rels', u + '.rels').join('/')).then(function (x) { var r = {}; figli(x, 'Relationship').forEach(function (e) { r[at(e, 'Id')] = { tipo: String(at(e, 'Type')).split('/').pop(), dove: at(e, 'TargetMode') === 'External' ? null : unisci(nome, at(e, 'Target') || '') }; }); return r; }));
    }
    function primo(r, tipo) { for (var k in r) if (r[k].tipo === tipo) return r[k].dove; return null; }
    function immagine(nome) {
      if (!nome || !voci[nome]) return Promise.resolve(null);
      var est = nome.split('.').pop().toLowerCase(), M = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp', bmp: 'image/bmp' };
      if ((est === 'emf' || est === 'wmf') && g.BSIEmf) return urls[nome] || (urls[nome] = byte(nome).then(function (b) { var r = null; try { r = g.BSIEmf.disegna(b, 1600); } catch (e) { } return r ? new Promise(function (ok) { r.tela.toBlob(function (z) { ok(z ? URL.createObjectURL(z) : null); }); }) : null; }));
      if (!M[est]) return Promise.resolve(null);
      return urls[nome] || (urls[nome] = byte(nome).then(function (b) { return b ? URL.createObjectURL(new Blob([b], { type: M[est] })) : null; }));
    }

    function el(tag, stile, padre) { var e = D.createElement(tag); if (stile) e.style.cssText = stile; if (padre) padre.appendChild(e); return e; }

    /* ── una diapositiva: slide + layout + schema + tema ── */
    function contesto(nome) {
      var C = { nome: nome };
      return Promise.all([xml(nome), rel(nome)]).then(function (r) { C.x = r[0]; C.r = r[1]; C.lay = primo(C.r, 'slideLayout'); return C.lay ? Promise.all([xml(C.lay), rel(C.lay)]) : [null, {}]; })
        .then(function (r) { C.xl = r[0]; C.rl = r[1]; C.mas = primo(C.rl, 'slideMaster'); return C.mas ? Promise.all([xml(C.mas), rel(C.mas)]) : [null, {}]; })
        .then(function (r) { C.xm = r[0]; C.rm = r[1]; var th = primo(C.rm, 'theme'); return th ? xml(th) : null; })
        .then(function (th) {
          C.amb = { tema: { dk1: '000000', lt1: 'FFFFFF' }, mappa: { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' } };
          var ft = f(th, 'themeElements', 'fontScheme'); C.car = { '+mj': at(f(ft, 'majorFont', 'latin'), 'typeface'), '+mn': at(f(ft, 'minorFont', 'latin'), 'typeface') };
          C.riemp = figli(f(th, 'themeElements', 'fmtScheme', 'fillStyleLst'));
          figli(f(th, 'themeElements', 'clrScheme')).forEach(function (c) { var k = c.firstElementChild; C.amb.tema[c.localName] = at(k, 'lastClr') || at(k, 'val'); });
          var m = f(C.xm, 'clrMap'), o = f(C.x, 'clrMapOvr', 'overrideClrMapping'); if (o) m = o;
          if (m) [].forEach.call(m.attributes, function (a) { C.amb.mappa[a.name] = a.value; });
          return C;
        });
    }
    function ph(sp) { return f(sp, 'nvSpPr', 'nvPr', 'ph') || f(sp, 'nvPicPr', 'nvPr', 'ph'); }
    function stessoTipo(a, b) { var n = function (x) { return x === 'ctrTitle' ? 'title' : x === 'subTitle' ? 'body' : (x || 'body'); }; return n(a) === n(b); }
    function cercaPh(x, p, perIdx) {
      var L2 = figli(f(x, 'cSld', 'spTree'), 'sp').filter(ph), ty = at(p, 'type'), ix = at(p, 'idx');
      return (perIdx && ix && L2.filter(function (s) { return at(ph(s), 'idx') === ix; })[0]) || L2.filter(function (s) { return stessoTipo(at(ph(s), 'type'), ty); })[0] || null;
    }

    function disegna(i) {
      var S = slides[i]; S.manca = {};
      function manca(k) { S.manca[k] = (S.manca[k] || 0) + 1; }
      return contesto(S.nome).then(function (C) {
        var tela = el('div', 'position:relative;overflow:hidden;background:#fff;color:#000;width:' + L + 'px;height:' + A + 'px;font:18px/1.2 Calibri,Carlito,Arial,sans-serif;text-align:left'), attese = [];
        /* lo sfondo */
        [[C.x, C.r], [C.xl, C.rl], [C.xm, C.rm]].some(function (q) {
          var bg = f(q[0], 'cSld', 'bg'), pr = f(bg, 'bgPr'), rf = f(bg, 'bgRef'); if (!pr && !rf) return false;
          var c = pr ? riempimento(pr, C.amb) : colore(rf, C.amb), gs = sfumatura(pr, C.amb); if (c && c !== 'none') tela.style.background = gs ? gs.css : c;
          var b = f(pr, 'blipFill', 'blip'), r = b && q[1][rid(b, 'embed')]; if (r) attese.push(immagine(r.dove).then(function (u) { if (u) { tela.style.backgroundImage = 'url("' + u + '")'; tela.style.backgroundSize = '100% 100%'; } else manca('immagine'); }));
          return true;
        });
        var M1 = 1, ID = { x: function (v) { return v / EMU; }, y: function (v) { return v / EMU; }, kx: 1, ky: 1 };
        function mostraMaster(x) { return !x || at(x, 'showMasterSp') !== '0'; }
        if (mostraMaster(C.x) && mostraMaster(C.xl)) albero(f(C.xm, 'cSld', 'spTree'), tela, ID, C.rm, true);
        if (mostraMaster(C.x)) albero(f(C.xl, 'cSld', 'spTree'), tela, ID, C.rl, true);
        albero(f(C.x, 'cSld', 'spTree'), tela, ID, C.r, false);
        S.seq = sequenza(f(C.x, 'timing')); S.transizione = [].some.call(C.x.getElementsByTagName('*'), function (e) { return e.localName === 'transition'; });
        return Promise.all(attese).then(function () { return tela; });

        function albero(tr, padre, M, R, sfondo) {
          figli(tr).forEach(function (n) {
            if (n.localName === 'AlternateContent') { var fb = f(n, 'Fallback'), sc = f(n, 'Choice'), q = fb && fb.firstElementChild && at(sc, 'Requires') !== 'a14' ? fb : sc; albero(q, padre, M, R, sfondo); return; }
            if (at(f(n, 'nvSpPr', 'cNvPr') || f(n, 'nvPicPr', 'cNvPr') || f(n, 'nvGrpSpPr', 'cNvPr'), 'hidden') === '1') return;
            if (n.localName === 'grpSp') {
              var x = f(n, 'grpSpPr', 'xfrm'), o = f(x, 'off'), e = f(x, 'ext'), co = f(x, 'chOff'), ce = f(x, 'chExt'), N = M;
              if (o && e && co && ce) { var kx = (num(e, 'cx') || 1) / (num(ce, 'cx') || 1), ky = (num(e, 'cy') || 1) / (num(ce, 'cy') || 1), ox = num(o, 'x'), oy = num(o, 'y'), cx = num(co, 'x'), cy = num(co, 'y');
                var gr = el('div', 'position:absolute;left:0;top:0;width:' + L + 'px;height:' + A + 'px;pointer-events:none', padre), gx = M.x(ox), gy = M.y(oy), gw = num(e, 'cx') / EMU * M.kx, gh = num(e, 'cy') / EMU * M.ky, ro = (num(x, 'rot') || 0) / 60000; padre = gr; if (!sfondo) gr.dataset.sp = at(f(n, 'nvGrpSpPr', 'cNvPr'), 'id') || '';
                if (ro || at(x, 'flipH') === '1' || at(x, 'flipV') === '1') { gr.style.transformOrigin = (gx + gw / 2) + 'px ' + (gy + gh / 2) + 'px'; gr.style.transform = 'rotate(' + ro + 'deg) scale(' + (at(x, 'flipH') === '1' ? -1 : 1) + ',' + (at(x, 'flipV') === '1' ? -1 : 1) + ')'; }
                N = { x: function (v) { return M.x(ox + (v - cx) * kx); }, y: function (v) { return M.y(oy + (v - cy) * ky); }, kx: M.kx * kx, ky: M.ky * ky }; }
              albero(n, padre, N, R, sfondo); return;
            }
            if (sfondo && ph(n)) return; var quanti = padre.childNodes.length;
            if (n.localName === 'sp' || n.localName === 'cxnSp') forma(n, padre, M, R); else if (n.localName === 'pic') foto(n, padre, M, R); else if (n.localName === 'graphicFrame') cornice(n, padre, M, R);
            var idf = at(f(n, 'nvSpPr', 'cNvPr') || f(n, 'nvPicPr', 'cNvPr') || f(n, 'nvCxnSpPr', 'cNvPr') || f(n, 'nvGraphicFramePr', 'cNvPr'), 'id'); if (!sfondo && idf) for (; quanti < padre.childNodes.length; quanti++) padre.childNodes[quanti].dataset.sp = idf;
          });
        }
        function scatola(x, padre, M) {
          var o = f(x, 'off'), e = f(x, 'ext'); if (!o || !e) return null;
          var b = { x: M.x(num(o, 'x')), y: M.y(num(o, 'y')), w: num(e, 'cx') / EMU * M.kx, h: num(e, 'cy') / EMU * M.ky, rot: (num(x, 'rot') || 0) / 60000, fh: at(x, 'flipH') === '1', fv: at(x, 'flipV') === '1' };
          b.div = el('div', 'position:absolute;box-sizing:border-box;left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px' + (b.rot ? ';transform:rotate(' + b.rot + 'deg)' : ''), padre); return b;
        }
        function catena(sp) { var p = ph(sp), a = [sp]; if (p) { var l = cercaPh(C.xl, p, true); if (l) a.push(l); var m = cercaPh(C.xm, l ? ph(l) : p, false); if (m) a.push(m); } return a; }
        function primoDi(K, fn) { for (var j = 0; j < K.length; j++) { var v = fn(K[j]); if (v != null) return v; } return null; }

        /* l'ombra esterna: distanza, direzione, sfocatura e colore del file */
        function ombra(b, pr) { var o = f(pr, 'effectLst', 'outerShdw'); if (!o) return; var a = (num(o, 'dir') || 0) / 60000 * Math.PI / 180 - b.rot * Math.PI / 180, d = (num(o, 'dist') || 0) / EMU * M1; b.div.style.filter = 'drop-shadow(' + (d * Math.cos(a)).toFixed(2) + 'px ' + (d * Math.sin(a)).toFixed(2) + 'px ' + ((num(o, 'blurRad') || 0) / EMU * M1 / 2).toFixed(2) + 'px ' + (colore(o, C.amb) || 'rgba(0,0,0,.4)') + ')'; }
        function svg(b, corpo) { var h = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="position:absolute;inset:0;overflow:visible;transform:scale(' + (b.fh ? -1 : 1) + ',' + (b.fv ? -1 : 1) + ')">' + corpo + '</svg>'; var d = el('div', 'position:absolute;inset:0', b.div); d.innerHTML = h; }
        function forma(sp, padre, M, R) {
          var K = catena(sp), x = primoDi(K, function (s) { return f(s, 'spPr', 'xfrm'); }), b = scatola(x, padre, M); if (!b) return;
          var pr = f(sp, 'spPr'), gm = at(f(pr, 'prstGeom'), 'prst') || 'rect', st = f(sp, 'style'), am = Object.create(C.amb);
          var pieno = primoDi(K, function (s) { return riempimento(f(s, 'spPr'), C.amb); });
          if (pieno == null && st && at(f(st, 'fillRef'), 'idx') !== '0') pieno = colore(f(st, 'fillRef'), am);
          if (pieno === 'none') pieno = null;
          var sfu = pieno && primoDi(K, function (s) { var p = f(s, 'spPr'); return f(p, 'gradFill') ? sfumatura(p, C.amb) || 0 : f(p, 'solidFill') || f(p, 'noFill') ? 0 : null; }), sid = 's' + Math.random().toString(36).slice(2), vern = pieno, def = '';
          if (sfu == null && pieno && st) { var rs = C.riemp && C.riemp[at(f(st, 'fillRef'), 'idx') - 1]; if (rs && rs.localName === 'gradFill') { am.ph = pieno; sfu = sfumatura({ firstElementChild: rs, hasAttribute: function () { return false; } }, am); } } sfu = sfu || null;
          if (sfu) { var an = sfu.angolo * Math.PI / 180, dx = Math.cos(an) / 2, dy = Math.sin(an) / 2; def = '<defs><linearGradient id="' + sid + '" x1="' + (0.5 - dx) + '" y1="' + (0.5 - dy) + '" x2="' + (0.5 + dx) + '" y2="' + (0.5 + dy) + '">' + sfu.fermate.map(function (s) { return '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient></defs>'; vern = 'url(#' + sid + ')'; }
          var ln = primoDi(K, function (s) { return f(s, 'spPr', 'ln'); }), tratto = ln ? riempimento(ln, C.amb) : null;
          if (tratto == null && st && at(f(st, 'lnRef'), 'idx') !== '0') tratto = colore(f(st, 'lnRef'), am); if (tratto === 'none') tratto = null;
          var sp2 = Math.max(0.5, (num(ln, 'w') || 9525) / EMU), dash = f(ln, 'prstDash') && at(f(ln, 'prstDash'), 'val') !== 'solid' ? ' stroke-dasharray="' + 4 * sp2 + ' ' + 3 * sp2 + '"' : '', path = f(pr, 'custGeom', 'pathLst', 'path');
          if (sp.localName === 'cxnSp' || /^(line|straightConnector|bentConnector|curvedConnector)/.test(gm)) {
            var c = tratto || '#000', pt = function (k) { return at(f(ln, k), 'type') && at(f(ln, k), 'type') !== 'none'; }, id = 'p' + Math.random().toString(36).slice(2);
            svg(b, '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker></defs><path fill="none" d="' + (/^bentConnector[3-5]/.test(gm) ? 'M0 0H' + b.w * gomito(pr) + 'V' + b.h + 'H' + b.w : gm === 'bentConnector2' ? 'M0 0H' + b.w + 'V' + b.h : /^curvedConnector/.test(gm) ? 'M0 0C' + b.w / 2 + ' 0 ' + b.w / 2 + ' ' + b.h + ' ' + b.w + ' ' + b.h : 'M0 0L' + b.w + ' ' + b.h) + '" stroke="' + c + '" stroke-width="' + sp2 + '"' + dash + (pt('headEnd') ? ' marker-start="url(#' + id + ')"' : '') + (pt('tailEnd') ? ' marker-end="url(#' + id + ')"' : '') + '/>');
          } else if (path) {
            var W = num(path, 'w') || 1, H = num(path, 'h') || 1, d = '', ux = 0, uy = 0;
            var P = function (n) { return figli(n, 'pt').map(function (p) { return (+at(p, 'x') || 0) / W * b.w + ' ' + (+at(p, 'y') || 0) / H * b.h; }).join(' '); };
            figli(path).forEach(function (s) { var k = { moveTo: 'M', lnTo: 'L', cubicBezTo: 'C', quadBezTo: 'Q' }[s.localName], up = figli(s, 'pt').pop(); if (k) { d += k + P(s); ux = (+at(up, 'x') || 0) / W * b.w; uy = (+at(up, 'y') || 0) / H * b.h; } else if (s.localName === 'close') d += 'Z';
              else if (s.localName === 'arcTo') { var rx = (+at(s, 'wR') || 0) / W * b.w, ry = (+at(s, 'hR') || 0) / H * b.h, a0 = (+at(s, 'stAng') || 0) / 60000 * Math.PI / 180, sw = (+at(s, 'swAng') || 0) / 60000 * Math.PI / 180, cx = ux - rx * Math.cos(a0), cy = uy - ry * Math.sin(a0); for (var z = 1; z <= 2; z++) { ux = cx + rx * Math.cos(a0 + sw * z / 2); uy = cy + ry * Math.sin(a0 + sw * z / 2); d += 'A' + rx + ' ' + ry + ' 0 0 ' + (sw > 0 ? 1 : 0) + ' ' + ux + ' ' + uy; } } });
            svg(b, def + '<path d="' + d + '" fill="' + (pieno && at(path, 'fill') !== 'none' ? vern : 'none') + '" stroke="' + (tratto || 'none') + '" stroke-width="' + sp2 + '"' + dash + '/>');
          } else if (POLI[gm] || PUNTE[gm]) {
            svg(b, def + '<polygon points="' + (PUNTE[gm] ? punta(gm, b, pr) : POLI[gm]).split(',').map(function (p) { p = p.split(' '); return parseFloat(p[0]) / 100 * b.w + ',' + parseFloat(p[1]) / 100 * b.h; }).join(' ') + '" fill="' + (vern || 'none') + '" stroke="' + (tratto || 'none') + '" stroke-width="' + sp2 + '"/>');
          } else if (CURVE[gm] || PIENE[gm]) {
            svg(b, def + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="' + b.w + '" height="' + b.h + '" style="overflow:visible"><path vector-effect="non-scaling-stroke" d="' + (CURVE[gm] || PIENE[gm]) + '" fill="' + (PIENE[gm] && vern || 'none') + '" stroke="' + (tratto || 'none') + '" stroke-width="' + sp2 + '"/></svg>');
          } else {
            if (pieno) b.div.style.background = sfu ? sfu.css : pieno;
            if (tratto) b.div.style.border = sp2 + 'px ' + (dash ? 'dashed ' : 'solid ') + tratto;
            if (gm === 'ellipse') b.div.style.borderRadius = '50%'; else if (/^round/.test(gm)) b.div.style.borderRadius = Math.min(b.w, b.h) * 0.16 + 'px';
          }
          ombra(b, pr);
          var bl = f(pr, 'blipFill', 'blip'), r = bl && R[rid(bl, 'embed')]; if (r) attese.push(immagine(r.dove).then(function (u) { if (u) { b.div.style.backgroundImage = 'url("' + u + '")'; b.div.style.backgroundSize = '100% 100%'; } else manca('immagine'); }));
          var tx = f(sp, 'txBody'); if (tx && !(bl && r && /^\s*$/.test(tx.textContent))) testo(tx, b, K, colore(f(st, 'fontRef'), am), sp);
        }

        function gomito(pr) { var v = figli(f(pr, 'prstGeom', 'avLst'), 'gd').filter(function (x) { return at(x, 'name') === 'adj1'; })[0], m = v && String(at(v, 'fmla')).match(/-?\d+/); return m ? m[0] / 1e5 : 0.5; }
        function testo(tx, b, K, colBase, sp) {
          var corpi = K.map(function (s) { return f(s, 'txBody', 'bodyPr'); }), B = function (k) { return primoDi(corpi, function (n) { return at(n, k); }); };
          var tondo = at(f(sp, 'spPr', 'prstGeom'), 'prst') === 'ellipse', ins = function (k, d) { var v = B(k); return (v == null ? d : +v) / EMU + (tondo ? 0.146 * (/^[lr]/.test(k) ? b.w : b.h) : 0); }, anc = B('anchor'), sc = (num(f(f(tx, 'bodyPr'), 'normAutofit'), 'fontScale') || 1e5) / 1e5;
          var ty = K.length > 1 || ph(sp) ? at(ph(sp), 'type') : 'libero', stili = f(C.xm, 'txStyles', /itle$/.test(ty || '') && ty !== 'subTitle' ? 'titleStyle' : ty === 'libero' ? 'otherStyle' : 'bodyStyle');
          var ver = B('vert'), d = el('div', 'position:absolute;inset:0;box-sizing:border-box;display:flex;flex-direction:column;justify-content:' + (anc === 'ctr' ? 'center' : anc === 'b' ? 'flex-end' : 'flex-start') + ';padding:' + ins('tIns', 45720) + 'px ' + ins('rIns', 91440) + 'px ' + ins('bIns', 45720) + 'px ' + ins('lIns', 91440) + 'px' + (ver === 'vert' ? ';writing-mode:vertical-rl' : ver === 'vert270' ? ';writing-mode:vertical-rl;transform:rotate(180deg)' : ''), b.div);
          paragrafi(tx, d, function (lv) { return K.map(function (s) { return f(s, 'txBody', 'lstStyle', 'lvl' + lv + 'pPr'); }).concat([f(stili, 'lvl' + lv + 'pPr')]).filter(Boolean); }, colBase, sc, B('wrap') === 'none');
        }
        function paragrafi(tx, d, livelli, colBase, sc, noWrap) {
          var conta = {};
          figli(tx, 'p').forEach(function (p, ip) {
            var pp = f(p, 'pPr'), lv = (num(pp, 'lvl') || 0) + 1, Q = (pp ? [pp] : []).concat(livelli(lv));
            var al = primoDi(Q, function (n) { return at(n, 'algn'); }), mar = primoDi(Q, function (n) { return at(n, 'marL'); }), ind = primoDi(Q, function (n) { return at(n, 'indent'); }), ls = primoDi(Q, function (n) { return at(f(n, 'lnSpc', 'spcPct'), 'val'); }), sb = primoDi(Q, function (n) { var q = f(n, 'spcBef', 'spcPct'); return q ? parseFloat(at(q, 'val')) / (/%/.test(at(q, 'val')) ? 100 : 1e5) * (+primoDi(Q, function (z) { return at(f(z, 'defRPr'), 'sz'); }) || 1800) * sc : at(f(n, 'spcBef', 'spcPts'), 'val'); });
            var pu = primoDi(Q, function (n) { return f(n, 'buNone') ? '' : at(f(n, 'buChar'), 'char') || (f(n, 'buAutoNum') ? '#' : null); });
            var e = el('div', 'text-align:' + ({ ctr: 'center', r: 'right', just: 'justify' }[al] || 'left') + ';margin-left:' + (+mar || 0) / EMU + 'px;text-indent:' + (+ind || 0) / EMU + 'px;line-height:' + (1.2 * (ls ? parseFloat(ls) / (/%/.test(ls) ? 100 : 1e5) : 1)) + ';margin-top:' + (+sb || 0) / 100 + 'px;white-space:' + (noWrap ? 'pre' : 'pre-wrap') + ';overflow-wrap:break-word', d); e.dataset.p = ip;
            var defs = Q.map(function (n) { return f(n, 'defRPr'); }).filter(Boolean), vuoto = true;
            function stileRun(rp) {
              var X = (rp ? [rp] : []).concat(defs), V = function (k) { return primoDi(X, function (n) { return at(n, k); }); };
              var c = primoDi(X, function (n) { if (colBase && n.parentNode.parentNode && n.parentNode.parentNode.localName === 'otherStyle') return null; var z = riempimento(n, C.amb); return z === 'none' ? null : z; }) || colBase || colore0(), bl = +V('baseline') || 0, sz = (+V('sz') || 1800) / 100 * sc, ft = primoDi(X, function (n) { var z = at(f(n, 'latin'), 'typeface'); if (z && z[0] === '+') z = C.car[z.slice(0, 3)]; return z ? z.replace(/["';<>\\]/g, '') : null; });
              return 'font-size:' + sz * (bl ? 0.66 : 1) + 'px;color:' + c + (V('b') === '1' ? ';font-weight:700' : '') + (V('i') === '1' ? ';font-style:italic' : '') + (V('u') && V('u') !== 'none' ? ';text-decoration:underline' : '') + (bl ? ';vertical-align:' + (bl > 0 ? 'super' : 'sub') : '') + (ft ? ';font-family:"' + ft + '",Calibri,Carlito,Arial,sans-serif' : '');
            }
            function colore0() { var k = C.amb.tema[C.amb.mappa.tx1 || 'dk1']; return /^[0-9a-f]{6}$/i.test(k || '') ? '#' + k : '#000'; }
            figli(p).forEach(function (r) {
              if (r.localName === 'AlternateContent') { r = f(r, 'Choice', 'm') || f(r, 'Fallback', 'r') || r; }
              if (r.localName === 'br') { el('br', '', e); return; }
              if (r.localName === 'r' || r.localName === 'fld') { var s = f(r, 't'); if (!s || !s.textContent) return; if (vuoto && pu) { if (pu === '#') conta[lv] = (conta[lv] || 0) + 1; el('span', stileRun(f(r, 'rPr')) + ';font-weight:400' + (+ind < 0 ? ';display:inline-block;text-indent:0;min-width:' + -ind / EMU + 'px' : ''), e).textContent = (pu === '#' ? conta[lv] + '.' : /[\uf000-\uf0ff]/.test(pu) ? '•' : pu) + ' '; } vuoto = false; el('span', stileRun(f(r, 'rPr')), e).textContent = s.textContent; }
              else if (r.localName === 'm') { vuoto = false; el('span', stileRun(null) + ';font-family:"Cambria Math","STIX Two Math",serif', e).innerHTML = formula(r); }
            });
            if (vuoto) { e.style.cssText += ';' + stileRun(f(p, 'endParaRPr')); if (!e.textContent) e.innerHTML = '&nbsp;'; }
          });
        }

        function foto(n, padre, M, R) {
          var x = f(n, 'spPr', 'xfrm') || (ph(n) ? primoDi(catena(n), function (s) { return f(s, 'spPr', 'xfrm'); }) : null), b = scatola(x, padre, M); if (!b) return;
          var bf = f(n, 'blipFill'), sr = f(bf, 'srcRect'), r = R[rid(f(bf, 'blip'), 'embed')], q = function (k) { return (num(sr, k) || 0) / 1e5; }, w = 1 - q('l') - q('r'), h = 1 - q('t') - q('b');
          if (f(n, 'spPr', 'effectLst')) ombra(b, f(n, 'spPr')); b.div.style.overflow = 'hidden'; if (f(n, 'nvPicPr', 'nvPr', 'videoFile')) video(n, b, R);
          attese.push(immagine(r && r.dove).then(function (u) {
            if (!u) { manca('immagine'); riserva(b, '🖼'); return; }
            var im = el('img', 'position:absolute;max-width:none;width:' + 100 / w + '%;height:' + 100 / h + '%;left:' + -100 * q('l') / w + '%;top:' + -100 * q('t') / h + '%' + (b.fh || b.fv ? ';transform:scale(' + (b.fh ? -1 : 1) + ',' + (b.fv ? -1 : 1) + ')' : ''), b.div); im.alt = at(f(n, 'nvPicPr', 'cNvPr'), 'descr') || ''; im.src = u; return im.decode ? im.decode().catch(function () { }) : null;
          }));
        }
        /* un video incorporato: si estrae dal file solo quando lo si avvia */
        function video(n, b, R) {
          var dove = null; [].forEach.call(f(n, 'nvPicPr', 'nvPr').getElementsByTagName('*'), function (e) { var r = R[rid(e, 'embed')] || R[rid(e, 'link')]; if (r && r.dove && voci[r.dove]) dove = r.dove; });
          var est = String(dove).split('.').pop().toLowerCase(), M2 = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg' }[est]; if (!dove || !M2) { manca('video'); return; }
          var t0 = el('button', 'position:absolute;inset:0;margin:auto;width:64px;height:64px;min-width:0;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.6);color:#fff;font-size:26px;padding:0;cursor:pointer;z-index:2', b.div); t0.type = 'button'; t0.textContent = '▶'; t0.setAttribute('aria-label', 'Video'); t0.dataset.video = dove;
          t0.onclick = function (ev) { ev.stopPropagation(); t0.textContent = '…'; (urls[dove] || (urls[dove] = byte(dove).then(function (x) { return x ? URL.createObjectURL(new Blob([x], { type: M2 })) : null; }))).then(function (u) { if (!u) { t0.textContent = '⚠'; return; } var v = el('video', 'position:absolute;inset:0;width:100%;height:100%;background:#000;z-index:3', b.div); v.controls = true; v.playsInline = true; v.src = u; v.onerror = function () { v.remove(); t0.textContent = '⚠'; t0.title = 'formato non leggibile dal browser'; }; t0.style.display = 'none'; v.play && v.play().catch(function () { }); }); };
        }
        function riserva(b, s) { b.div.style.cssText += ';border:1px dashed #888;display:flex;align-items:center;justify-content:center;color:#666;font-size:14px'; b.div.textContent = s; }
        /* un grafico: i valori salvati nel file, ridisegnati */
        function grafico(n, b, R, k) {
          var c = f(n, 'graphic', 'graphicData', 'chart'), r = R[rid(c, 'id')]; if (!r || !g.BSIPptxGrafici) { manca(k); riserva(b, '📊'); return; }
          attese.push(xml(r.dove).then(function (x) { var o = null; try { o = x && g.BSIPptxGrafici.svg(x, C.amb, Math.round(b.w), Math.round(b.h)); } catch (e) { if (g.console) console.warn('grafico', e); } if (!o) { manca(k); riserva(b, '📊'); return; } b.div.innerHTML = o.svg; b.div.firstChild.style.cssText = 'display:block;width:100%;height:100%'; o.manca.forEach(manca); }));
        }
        /* uno SmartArt: il disegno che PowerPoint salva accanto ai dati; senza, l'elenco dei testi */
        function schema(n, b, R) {
          var ids = f(n, 'graphic', 'graphicData', 'relIds'), rd = R[rid(ids, 'dm')]; if (!rd) { manca('SmartArt'); riserva(b, '🧩'); return; }
          attese.push(xml(rd.dove).then(function (x) {
            var de = null; [].forEach.call(x ? x.getElementsByTagName('*') : [], function (e) { if (e.localName === 'dataModelExt') de = e; }); var q = de && R[at(de, 'relId')], dove = q && q.dove; if (!dove) { var soli = Object.keys(R).filter(function (k) { return R[k].tipo === 'diagramDrawing'; }); if (soli.length === 1 && Object.keys(R).filter(function (k) { return R[k].tipo === 'diagramData'; }).length === 1) dove = R[soli[0]].dove; }
            return (dove ? Promise.all([xml(dove), rel(dove)]) : Promise.resolve([null, {}])).then(function (y) {
              var tr = f(y[0], 'spTree'); if (tr) { var qui = attese.length; albero(tr, b.div, { x: function (v) { return v / EMU * M0(b, n, 'cx'); }, y: function (v) { return v / EMU * M0(b, n, 'cy'); }, kx: M0(b, n, 'cx'), ky: M0(b, n, 'cy') }, y[1], false); [].forEach.call(b.div.querySelectorAll('[data-sp]'), function (z) { delete z.dataset.sp; }); return Promise.all(attese.slice(qui)); }
              var V = []; figli(f(x, 'ptLst'), 'pt').forEach(function (p) { if (/^(doc|pres|parTrans|sibTrans)$/.test(at(p, 'type') || '')) return; var s = figli(f(p, 't'), 'p').map(function (z) { return z.textContent; }).join(' ').trim(); if (s) V.push(s); }); if (!V.length) { manca('SmartArt'); riserva(b, '🧩'); return; }
              b.div.style.cssText += ';display:flex;flex-wrap:wrap;gap:6px;align-content:center;justify-content:center'; V.forEach(function (s) { el('div', 'background:#' + (C.amb.tema.accent1 || '4472C4') + ';color:#fff;border-radius:6px;padding:6px 10px;font-size:' + Math.max(9, Math.min(18, b.h / V.length / 1.6)) + 'px', b.div).textContent = s; }); manca('disposizione dello SmartArt');
            });
          }));
        }
        function M0(b, n, k) { return (k === 'cx' ? b.w : b.h) / ((num(f(n, 'xfrm', 'ext'), k) || 1) / EMU); }
        function cornice(n, padre, M, R) {
          var b = scatola(f(n, 'xfrm'), padre, M), tb = f(n, 'graphic', 'graphicData', 'tbl'); if (!b) return;
          if (!tb) { var uri = at(f(n, 'graphic', 'graphicData'), 'uri') || '', k = /chart/.test(uri) ? 'grafico' : /diagram/.test(uri) ? 'SmartArt' : 'oggetto'; if (k === 'grafico') { grafico(n, b, R, k); return; } if (k === 'SmartArt') { schema(n, b, R); return; }
            /* un oggetto incorporato (ChemDraw, MathType, Excel) porta con sé la sua immagine */
            var pi = null; [].some.call(n.getElementsByTagName('*'), function (e) { if (e.localName === 'pic') { pi = e; return true; } }); if (pi) { b.div.remove(); foto(pi, padre, M, R); return; } manca(k); riserva(b, { grafico: '📊', SmartArt: '🧩' }[k] || '📎'); return; }
          b.div.style.height = 'auto'; var T = el('table', 'border-collapse:collapse;table-layout:fixed;width:100%', b.div), cg = el('colgroup', '', T);
          figli(f(tb, 'tblGrid'), 'gridCol').forEach(function (c) { el('col', 'width:' + num(c, 'w') / EMU * M.kx + 'px', cg); });
          var testa = at(f(tb, 'tblPr'), 'firstRow') === '1', acc = '#' + (C.amb.tema.accent1 || '4472C4');
          figli(tb, 'tr').forEach(function (tr, ri) { var R2 = el('tr', 'height:' + num(tr, 'h') / EMU * M.ky + 'px', T);
            figli(tr, 'tc').forEach(function (tc) { if (at(tc, 'hMerge') === '1' || at(tc, 'vMerge') === '1') return; var pr = f(tc, 'tcPr'), c = riempimento(pr, C.amb), forte = testa && ri === 0 && c == null; if (c === 'none') c = null;
              var td = el('td', 'border:1px solid #bbb;padding:3.6px 7.2px;vertical-align:' + ({ ctr: 'middle', b: 'bottom' }[at(pr, 'anchor')] || 'top') + (c || forte ? ';background:' + (c || acc) : ''), R2); if (at(tc, 'gridSpan')) td.colSpan = +at(tc, 'gridSpan'); if (at(tc, 'rowSpan')) td.rowSpan = +at(tc, 'rowSpan');
              paragrafi(f(tc, 'txBody'), td, function () { return []; }, forte ? '#fff' : null, 1); }); });
        }
      });
    }

    /* lo stato della diapositiva dopo k clic */
    function fase(nodo, i, k, anima) {
      var Q = slides[i].seq || { passi: [] }, tutti = (Q.subito ? [Q.subito] : [[]]).concat(Q.passi), stato = new Map(), calmo = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function nodi(e) { var S = [].slice.call(nodo.querySelectorAll('[data-sp="' + e.sp + '"]')); if (e.da == null) return S; var P = []; S.forEach(function (s) { [].forEach.call(s.querySelectorAll('[data-p]'), function (p) { if (+p.dataset.p >= e.da && +p.dataset.p <= e.a) P.push(p); }); }); return P; }
      tutti.forEach(function (E, j) { E.forEach(function (e) { nodi(e).forEach(function (n) { if (!stato.has(n)) stato.set(n, { v: e.cl !== 'entr', d: [0, 0] }); if (j > k) return; var s = stato.get(n); if (e.cl === 'entr') s.v = true; if (e.cl === 'exit') s.v = false; if (e.path) { var pf = punti(e.path).pop(); if (pf) s.d = [pf[0] * L, pf[1] * A]; } }); }); });
      stato.forEach(function (s, n) { n.getAnimations && n.getAnimations().forEach(function (a) { a.cancel(); }); n.style.visibility = s.v ? '' : 'hidden'; n.style.translate = s.d[0] || s.d[1] ? s.d[0] + 'px ' + s.d[1] + 'px' : ''; });
      if (anima && !calmo && tutti[k]) tutti[k].forEach(function (e) { nodi(e).forEach(function (n) {
        if (!n.animate) return; var o = { duration: Math.max(150, e.dur), delay: e.rit, fill: 'backwards', easing: 'ease-out' }, F = null;
        if (e.path) { F = punti(e.path).map(function (p) { return { translate: p[0] * L + 'px ' + p[1] * A + 'px' }; }); o.easing = 'ease-in-out'; if (F.length < 2) F = null; }
        else if (e.cl === 'emph') F = e.giro ? [{ rotate: '0deg' }, { rotate: e.giro + 'deg' }] : [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }];
        else { F = e.id === 2 ? [{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }] : e.id === 22 || e.id === 18 ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }] : e.id === 23 || e.id === 53 ? [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1 }] : [{ opacity: 0 }, { opacity: 1 }]; if (e.cl === 'exit') { n.style.visibility = ''; F.reverse(); o.fill = 'both'; } }
        if (F) { var an = n.animate(F, o); if (e.cl === 'exit') an.onfinish = function () { n.style.visibility = 'hidden'; an.cancel(); }; } }); });
    }
    /* il percorso di un'animazione, in frazioni della diapositiva: le curve diventano punti */
    function punti(d) { var R = [], q = null, m, re = /([MLCZE])([^MLCZE]*)/gi, s0 = null; while ((m = re.exec(d))) { var v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number), T = m[1].toUpperCase(), rl = m[1] !== T && T !== 'E', i, j; if (T === 'E') break; if (T === 'Z') { if (s0) R.push(s0); continue; }
      if (T === 'C') for (i = 0; i + 5 < v.length; i += 6) { var a = q || [0, 0], c = v.slice(i, i + 6).map(function (x, z) { return rl ? x + a[z % 2] : x; }); for (j = 1; j <= 8; j++) { var t = j / 8, u = 1 - t; R.push([0, 1].map(function (z) { return u * u * u * a[z] + 3 * u * u * t * c[z] + 3 * u * t * t * c[z + 2] + t * t * t * c[z + 4]; })); } q = [c[4], c[5]]; }
      else for (i = 0; i + 1 < v.length; i += 2) { q = rl && q ? [q[0] + v[i], q[1] + v[i + 1]] : [v[i], v[i + 1]]; if (!s0) s0 = q; R.push(q); } } return R; }

    function note(i) { return rel(slides[i].nome).then(function (r) { var d = primo(r, 'notesSlide'); return d ? xml(d) : null; }).then(function (x) { var o = []; figli(f(x, 'cSld', 'spTree'), 'sp').forEach(function (s) { if (at(ph(s), 'type') === 'body') figli(f(s, 'txBody'), 'p').forEach(function (p) { var z = ''; figli(p).forEach(function (r) { z += r.localName === 'br' ? '\n' : (f(r, 't') || {}).textContent || ''; }); if (z.trim()) o.push(z.trim()); }); }); return o.join('\n'); }); }

    function testo(i) {
      return xml(slides[i].nome).then(function (x) { var o = []; [].forEach.call(x ? x.getElementsByTagName('*') : [], function (p) { if (p.localName !== 'p' || p.closest && p.closest('Fallback')) return; var s = ''; [].forEach.call(p.getElementsByTagName('*'), function (e) { if (e.localName === 't') s += e.textContent; else if (e.localName === 'br') s += ' '; }); if (s.trim()) o.push(s.trim()); }); return o.join('\n'); });
    }

    return Promise.all([xml('ppt/presentation.xml'), rel('ppt/presentation.xml')]).then(function (r) {
      if (!r[0]) throw new Error('non è una presentazione .pptx');
      var sz = f(r[0], 'sldSz'); L = (num(sz, 'cx') || 9144000) / EMU; A = (num(sz, 'cy') || 6858000) / EMU;
      figli(f(r[0], 'sldIdLst'), 'sldId').forEach(function (s) { var q = r[1][rid(s, 'id')]; if (q && q.dove) slides.push({ nome: q.dove, manca: {} }); });
      if (!slides.length) throw new Error('la presentazione è vuota');
      return { n: slides.length, larghezza: L, altezza: A, disegna: disegna, testo: testo, note: note, fase: fase, transizione: function (i) { return !!slides[i].transizione; }, passi: function (i) { return slides[i].seq ? slides[i].seq.passi.length : 0; }, mancanze: function (i) { return slides[i].manca; },
        chiudi: function () { Object.keys(urls).forEach(function (k) { urls[k].then(function (u) { if (u) URL.revokeObjectURL(u); }); }); urls = {}; } };
    });
  }
  g.BSIPptx = { apri: apri, colore: colore, formula: formula };
})(typeof window !== 'undefined' ? window : globalThis);
