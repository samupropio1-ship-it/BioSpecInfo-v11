/* ═══════════════════════════════════════════════════════════════════════════
   bsi-pptx.js — le diapositive di un .pptx, disegnate
   BioSpecInfo · © Samuele Pio Provenzano

   bsi-documento.js di un .pptx legge il testo. Qui la diapositiva si APRE: ogni
   forma al suo posto, con i colori del tema, le immagini, le tabelle, i riquadri
   ereditati dal layout e dallo schema. Tutto nel browser, senza librerie.

   CHE COSA NON DISEGNA, E LO DICE: animazioni e transizioni, grafici e SmartArt
   di PowerPoint, immagini EMF/WMF/TIFF (il browser non le sa aprire), sfumature
   (diventano tinta unita). I caratteri sono quelli del dispositivo, quindi qualche
   riga può andare a capo in un punto diverso. `mancanze(i)` le elenca.

   USO  BSIPptx.apri(arrayBuffer) → Promise {n, larghezza, altezza, disegna(i), testo(i), mancanze(i), chiudi()}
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
  var POLI = { triangle: '50% 0,100% 100%,0 100%', rtTriangle: '0 0,100% 100%,0 100%', diamond: '50% 0,100% 50%,50% 100%,0 50%', rightArrow: '0 25%,65% 25%,65% 0,100% 50%,65% 100%,65% 75%,0 75%', leftArrow: '100% 25%,35% 25%,35% 0,0 50%,35% 100%,35% 75%,100% 75%', upArrow: '25% 100%,25% 35%,0 35%,50% 0,100% 35%,75% 35%,75% 100%', downArrow: '25% 0,25% 65%,0 65%,50% 100%,100% 65%,75% 65%,75% 0', chevron: '0 0,75% 0,100% 50%,75% 100%,0 100%,25% 50%', homePlate: '0 0,80% 0,100% 50%,80% 100%,0 100%', hexagon: '25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%', parallelogram: '20% 0,100% 0,80% 100%,0 100%' };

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
  function riempimento(pr, amb) {
    if (!pr) return null; var s = f(pr, 'solidFill'); if (s) return colore(s, amb);
    var gr = f(pr, 'gradFill', 'gsLst', 'gs'); if (gr) return colore(gr, amb);
    return f(pr, 'noFill') ? 'none' : null;
  }

  function apri(buffer) {
    var Doc = g.BSIDocumento, zip = Doc && Doc.apriZip(buffer), D = g.document;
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
          var c = pr ? riempimento(pr, C.amb) : colore(rf, C.amb); if (c && c !== 'none') tela.style.background = c;
          var b = f(pr, 'blipFill', 'blip'), r = b && q[1][rid(b, 'embed')]; if (r) attese.push(immagine(r.dove).then(function (u) { if (u) { tela.style.backgroundImage = 'url("' + u + '")'; tela.style.backgroundSize = '100% 100%'; } else manca('immagine'); }));
          return true;
        });
        var ID = { x: function (v) { return v / EMU; }, y: function (v) { return v / EMU; }, kx: 1, ky: 1 };
        function mostraMaster(x) { return !x || at(x, 'showMasterSp') !== '0'; }
        if (mostraMaster(C.x) && mostraMaster(C.xl)) albero(f(C.xm, 'cSld', 'spTree'), tela, ID, C.rm, true);
        if (mostraMaster(C.x)) albero(f(C.xl, 'cSld', 'spTree'), tela, ID, C.rl, true);
        albero(f(C.x, 'cSld', 'spTree'), tela, ID, C.r, false);
        return Promise.all(attese).then(function () { return tela; });

        function albero(tr, padre, M, R, sfondo) {
          figli(tr).forEach(function (n) {
            if (n.localName === 'AlternateContent') { var fb = f(n, 'Fallback'), q = fb && fb.firstElementChild ? fb : f(n, 'Choice'); albero(q, padre, M, R, sfondo); return; }
            if (at(f(n, 'nvSpPr', 'cNvPr') || f(n, 'nvPicPr', 'cNvPr') || f(n, 'nvGrpSpPr', 'cNvPr'), 'hidden') === '1') return;
            if (n.localName === 'grpSp') {
              var x = f(n, 'grpSpPr', 'xfrm'), o = f(x, 'off'), e = f(x, 'ext'), co = f(x, 'chOff'), ce = f(x, 'chExt'), N = M;
              if (o && e && co && ce) { var kx = (num(e, 'cx') || 1) / (num(ce, 'cx') || 1), ky = (num(e, 'cy') || 1) / (num(ce, 'cy') || 1), ox = num(o, 'x'), oy = num(o, 'y'), cx = num(co, 'x'), cy = num(co, 'y');
                N = { x: function (v) { return M.x(ox + (v - cx) * kx); }, y: function (v) { return M.y(oy + (v - cy) * ky); }, kx: M.kx * kx, ky: M.ky * ky }; }
              albero(n, padre, N, R, sfondo); return;
            }
            if (sfondo && ph(n)) return;
            if (n.localName === 'sp' || n.localName === 'cxnSp') forma(n, padre, M, R); else if (n.localName === 'pic') foto(n, padre, M, R); else if (n.localName === 'graphicFrame') cornice(n, padre, M);
          });
        }
        function scatola(x, padre, M) {
          var o = f(x, 'off'), e = f(x, 'ext'); if (!o || !e) return null;
          var b = { x: M.x(num(o, 'x')), y: M.y(num(o, 'y')), w: num(e, 'cx') / EMU * M.kx, h: num(e, 'cy') / EMU * M.ky, rot: (num(x, 'rot') || 0) / 60000, fh: at(x, 'flipH') === '1', fv: at(x, 'flipV') === '1' };
          b.div = el('div', 'position:absolute;box-sizing:border-box;left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px' + (b.rot ? ';transform:rotate(' + b.rot + 'deg)' : ''), padre); return b;
        }
        function catena(sp) { var p = ph(sp), a = [sp]; if (p) { var l = cercaPh(C.xl, p, true); if (l) a.push(l); var m = cercaPh(C.xm, l ? ph(l) : p, false); if (m) a.push(m); } return a; }
        function primoDi(K, fn) { for (var j = 0; j < K.length; j++) { var v = fn(K[j]); if (v != null) return v; } return null; }

        function svg(b, corpo) { var h = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="position:absolute;inset:0;overflow:visible;transform:scale(' + (b.fh ? -1 : 1) + ',' + (b.fv ? -1 : 1) + ')">' + corpo + '</svg>'; var d = el('div', 'position:absolute;inset:0', b.div); d.innerHTML = h; }
        function forma(sp, padre, M, R) {
          var K = catena(sp), x = primoDi(K, function (s) { return f(s, 'spPr', 'xfrm'); }), b = scatola(x, padre, M); if (!b) return;
          var pr = f(sp, 'spPr'), gm = at(f(pr, 'prstGeom'), 'prst') || 'rect', st = f(sp, 'style'), am = Object.create(C.amb);
          var pieno = primoDi(K, function (s) { return riempimento(f(s, 'spPr'), C.amb); });
          if (pieno == null && st && at(f(st, 'fillRef'), 'idx') !== '0') pieno = colore(f(st, 'fillRef'), am);
          if (pieno === 'none') pieno = null;
          var ln = primoDi(K, function (s) { return f(s, 'spPr', 'ln'); }), tratto = ln ? riempimento(ln, C.amb) : null;
          if (tratto == null && st && at(f(st, 'lnRef'), 'idx') !== '0') tratto = colore(f(st, 'lnRef'), am); if (tratto === 'none') tratto = null;
          var sp2 = Math.max(0.5, (num(ln, 'w') || 9525) / EMU), dash = f(ln, 'prstDash') && at(f(ln, 'prstDash'), 'val') !== 'solid' ? ' stroke-dasharray="' + 4 * sp2 + ' ' + 3 * sp2 + '"' : '', path = f(pr, 'custGeom', 'pathLst', 'path');
          if (sp.localName === 'cxnSp' || /^(line|straightConnector|bentConnector|curvedConnector)/.test(gm)) {
            var c = tratto || '#000', pt = function (k) { return at(f(ln, k), 'type') && at(f(ln, k), 'type') !== 'none'; }, id = 'p' + Math.random().toString(36).slice(2);
            svg(b, '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker></defs><line x1="0" y1="0" x2="' + b.w + '" y2="' + b.h + '" stroke="' + c + '" stroke-width="' + sp2 + '"' + dash + (pt('headEnd') ? ' marker-start="url(#' + id + ')"' : '') + (pt('tailEnd') ? ' marker-end="url(#' + id + ')"' : '') + '/>');
          } else if (path) {
            var W = num(path, 'w') || 1, H = num(path, 'h') || 1, d = '';
            var P = function (n) { return figli(n, 'pt').map(function (p) { return (+at(p, 'x') || 0) / W * b.w + ' ' + (+at(p, 'y') || 0) / H * b.h; }).join(' '); };
            figli(path).forEach(function (s) { var k = { moveTo: 'M', lnTo: 'L', cubicBezTo: 'C', quadBezTo: 'Q' }[s.localName]; if (k) d += k + P(s); else if (s.localName === 'close') d += 'Z'; });
            svg(b, '<path d="' + d + '" fill="' + (pieno && at(path, 'fill') !== 'none' ? pieno : 'none') + '" stroke="' + (tratto || 'none') + '" stroke-width="' + sp2 + '"' + dash + '/>');
          } else if (POLI[gm]) {
            svg(b, '<polygon points="' + POLI[gm].split(',').map(function (p) { p = p.split(' '); return parseFloat(p[0]) / 100 * b.w + ',' + parseFloat(p[1]) / 100 * b.h; }).join(' ') + '" fill="' + (pieno || 'none') + '" stroke="' + (tratto || 'none') + '" stroke-width="' + sp2 + '"/>');
          } else {
            if (pieno) b.div.style.background = pieno;
            if (tratto) b.div.style.border = sp2 + 'px ' + (dash ? 'dashed ' : 'solid ') + tratto;
            if (gm === 'ellipse') b.div.style.borderRadius = '50%'; else if (/^round/.test(gm)) b.div.style.borderRadius = Math.min(b.w, b.h) * 0.16 + 'px';
          }
          var bl = f(pr, 'blipFill', 'blip'), r = bl && R[rid(bl, 'embed')]; if (r) attese.push(immagine(r.dove).then(function (u) { if (u) { b.div.style.backgroundImage = 'url("' + u + '")'; b.div.style.backgroundSize = '100% 100%'; } else manca('immagine'); }));
          var tx = f(sp, 'txBody'); if (tx && !(bl && r && /^\s*$/.test(tx.textContent))) testo(tx, b, K, colore(f(st, 'fontRef'), am), sp);
        }

        function testo(tx, b, K, colBase, sp) {
          var corpi = K.map(function (s) { return f(s, 'txBody', 'bodyPr'); }), B = function (k) { return primoDi(corpi, function (n) { return at(n, k); }); };
          var tondo = at(f(sp, 'spPr', 'prstGeom'), 'prst') === 'ellipse', ins = function (k, d) { var v = B(k); return (v == null ? d : +v) / EMU + (tondo ? 0.146 * (/^[lr]/.test(k) ? b.w : b.h) : 0); }, anc = B('anchor'), sc = (num(f(f(tx, 'bodyPr'), 'normAutofit'), 'fontScale') || 1e5) / 1e5;
          var ty = K.length > 1 || ph(sp) ? at(ph(sp), 'type') : 'libero', stili = f(C.xm, 'txStyles', /itle$/.test(ty || '') && ty !== 'subTitle' ? 'titleStyle' : ty === 'libero' ? 'otherStyle' : 'bodyStyle');
          var ver = B('vert'), d = el('div', 'position:absolute;inset:0;box-sizing:border-box;display:flex;flex-direction:column;justify-content:' + (anc === 'ctr' ? 'center' : anc === 'b' ? 'flex-end' : 'flex-start') + ';padding:' + ins('tIns', 45720) + 'px ' + ins('rIns', 91440) + 'px ' + ins('bIns', 45720) + 'px ' + ins('lIns', 91440) + 'px' + (ver === 'vert' ? ';writing-mode:vertical-rl' : ver === 'vert270' ? ';writing-mode:vertical-rl;transform:rotate(180deg)' : ''), b.div);
          paragrafi(tx, d, function (lv) { return K.map(function (s) { return f(s, 'txBody', 'lstStyle', 'lvl' + lv + 'pPr'); }).concat([f(stili, 'lvl' + lv + 'pPr')]).filter(Boolean); }, colBase, sc, B('wrap') === 'none');
        }
        function paragrafi(tx, d, livelli, colBase, sc, noWrap) {
          var conta = {};
          figli(tx, 'p').forEach(function (p) {
            var pp = f(p, 'pPr'), lv = (num(pp, 'lvl') || 0) + 1, Q = (pp ? [pp] : []).concat(livelli(lv));
            var al = primoDi(Q, function (n) { return at(n, 'algn'); }), mar = primoDi(Q, function (n) { return at(n, 'marL'); }), ind = primoDi(Q, function (n) { return at(n, 'indent'); }), ls = primoDi(Q, function (n) { return at(f(n, 'lnSpc', 'spcPct'), 'val'); }), sb = primoDi(Q, function (n) { return at(f(n, 'spcBef', 'spcPts'), 'val'); });
            var pu = primoDi(Q, function (n) { return f(n, 'buNone') ? '' : at(f(n, 'buChar'), 'char') || (f(n, 'buAutoNum') ? '#' : null); });
            var e = el('div', 'text-align:' + ({ ctr: 'center', r: 'right', just: 'justify' }[al] || 'left') + ';margin-left:' + (+mar || 0) / EMU + 'px;text-indent:' + (+ind || 0) / EMU + 'px;line-height:' + (1.2 * (ls ? parseFloat(ls) / (/%/.test(ls) ? 100 : 1e5) : 1)) + ';margin-top:' + (+sb || 0) / 100 + 'px;white-space:' + (noWrap ? 'pre' : 'pre-wrap') + ';overflow-wrap:break-word', d);
            var defs = Q.map(function (n) { return f(n, 'defRPr'); }).filter(Boolean), vuoto = true;
            function stileRun(rp) {
              var X = (rp ? [rp] : []).concat(defs), V = function (k) { return primoDi(X, function (n) { return at(n, k); }); };
              var c = primoDi(X, function (n) { var z = riempimento(n, C.amb); return z === 'none' ? null : z; }) || colBase || colore0(), bl = +V('baseline') || 0, sz = (+V('sz') || 1800) / 100 * sc, ft = primoDi(X, function (n) { var z = at(f(n, 'latin'), 'typeface'); return z && z[0] !== '+' ? z.replace(/["';<>\\]/g, '') : null; });
              return 'font-size:' + sz * (bl ? 0.66 : 1) + 'px;color:' + c + (V('b') === '1' ? ';font-weight:700' : '') + (V('i') === '1' ? ';font-style:italic' : '') + (V('u') && V('u') !== 'none' ? ';text-decoration:underline' : '') + (bl ? ';vertical-align:' + (bl > 0 ? 'super' : 'sub') : '') + (ft ? ';font-family:"' + ft + '",Calibri,Carlito,Arial,sans-serif' : '');
            }
            function colore0() { var k = C.amb.tema[C.amb.mappa.tx1 || 'dk1']; return /^[0-9a-f]{6}$/i.test(k || '') ? '#' + k : '#000'; }
            figli(p).forEach(function (r) {
              if (r.localName === 'br') { el('br', '', e); return; }
              if (r.localName === 'r' || r.localName === 'fld') { var s = f(r, 't'); if (!s || !s.textContent) return; if (vuoto && pu) { if (pu === '#') conta[lv] = (conta[lv] || 0) + 1; el('span', stileRun(f(r, 'rPr')) + ';font-weight:400' + (+ind < 0 ? ';display:inline-block;text-indent:0;min-width:' + -ind / EMU + 'px' : ''), e).textContent = (pu === '#' ? conta[lv] + '.' : /[\uf000-\uf0ff]/.test(pu) ? '•' : pu) + ' '; } vuoto = false; el('span', stileRun(f(r, 'rPr')), e).textContent = s.textContent; }
              else if (r.localName === 'm') { vuoto = false; el('span', stileRun(null) + ';font-family:"Cambria Math","STIX Two Math",serif', e).textContent = r.textContent; }
            });
            if (vuoto) { e.style.cssText += ';' + stileRun(f(p, 'endParaRPr')); if (!e.textContent) e.innerHTML = '&nbsp;'; }
          });
        }

        function foto(n, padre, M, R) {
          var x = f(n, 'spPr', 'xfrm') || (ph(n) ? primoDi(catena(n), function (s) { return f(s, 'spPr', 'xfrm'); }) : null), b = scatola(x, padre, M); if (!b) return;
          var bf = f(n, 'blipFill'), sr = f(bf, 'srcRect'), r = R[rid(f(bf, 'blip'), 'embed')], q = function (k) { return (num(sr, k) || 0) / 1e5; }, w = 1 - q('l') - q('r'), h = 1 - q('t') - q('b');
          b.div.style.overflow = 'hidden'; if (f(n, 'nvPicPr', 'nvPr', 'videoFile')) manca('video');
          attese.push(immagine(r && r.dove).then(function (u) {
            if (!u) { manca('immagine'); riserva(b, '🖼'); return; }
            var im = el('img', 'position:absolute;max-width:none;width:' + 100 / w + '%;height:' + 100 / h + '%;left:' + -100 * q('l') / w + '%;top:' + -100 * q('t') / h + '%' + (b.fh || b.fv ? ';transform:scale(' + (b.fh ? -1 : 1) + ',' + (b.fv ? -1 : 1) + ')' : ''), b.div); im.alt = at(f(n, 'nvPicPr', 'cNvPr'), 'descr') || ''; im.src = u; return im.decode ? im.decode().catch(function () { }) : null;
          }));
        }
        function riserva(b, s) { b.div.style.cssText += ';border:1px dashed #888;display:flex;align-items:center;justify-content:center;color:#666;font-size:14px'; b.div.textContent = s; }
        function cornice(n, padre, M) {
          var b = scatola(f(n, 'xfrm'), padre, M), tb = f(n, 'graphic', 'graphicData', 'tbl'); if (!b) return;
          if (!tb) { var uri = at(f(n, 'graphic', 'graphicData'), 'uri') || '', k = /chart/.test(uri) ? 'grafico' : /diagram/.test(uri) ? 'SmartArt' : 'oggetto'; manca(k); riserva(b, { grafico: '📊', SmartArt: '🧩' }[k] || '📎'); return; }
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

    function testo(i) {
      return xml(slides[i].nome).then(function (x) { var o = []; [].forEach.call(x ? x.getElementsByTagName('*') : [], function (p) { if (p.localName !== 'p' || p.closest && p.closest('Fallback')) return; var s = ''; [].forEach.call(p.getElementsByTagName('*'), function (e) { if (e.localName === 't') s += e.textContent; else if (e.localName === 'br') s += ' '; }); if (s.trim()) o.push(s.trim()); }); return o.join('\n'); });
    }

    return Promise.all([xml('ppt/presentation.xml'), rel('ppt/presentation.xml')]).then(function (r) {
      if (!r[0]) throw new Error('non è una presentazione .pptx');
      var sz = f(r[0], 'sldSz'); L = (num(sz, 'cx') || 9144000) / EMU; A = (num(sz, 'cy') || 6858000) / EMU;
      figli(f(r[0], 'sldIdLst'), 'sldId').forEach(function (s) { var q = r[1][rid(s, 'id')]; if (q && q.dove) slides.push({ nome: q.dove, manca: {} }); });
      if (!slides.length) throw new Error('la presentazione è vuota');
      return { n: slides.length, larghezza: L, altezza: A, disegna: disegna, testo: testo, mancanze: function (i) { return slides[i].manca; },
        chiudi: function () { Object.keys(urls).forEach(function (k) { urls[k].then(function (u) { if (u) URL.revokeObjectURL(u); }); }); urls = {}; } };
    });
  }
  g.BSIPptx = { apri: apri, colore: colore };
})(typeof window !== 'undefined' ? window : globalThis);
