/* ═══════════════════════════════════════════════════════════════════════════
   bsi-pdf-grandi.js — file fino a 350 MB senza riempire la memoria
   BioSpecInfo · © Samuele Pio Provenzano

   Un PDF di 280 MB caricato intero blocca un telefono. Qui il file resta sul
   disco e se ne leggono solo i pezzi che servono alla pagina da mostrare.
   Le pagine scelte si possono ricomporre in un PDF leggero: ogni pagina diventa
   un'immagine JPEG, con sotto il suo testo (invisibile ma cercabile) se c'era.
   Serve per gli allegati di Spectra, che accettano al massimo 22 MB, e per
   dividere una dispensa in parti da mettere su Drive.
   CHE COSA SI PERDE nel PDF leggero: collegamenti, indice, nitidezza oltre la
   misura scelta. L'originale non viene toccato. Nulla lascia il dispositivo.

   USO  BSIGrandi.apri(blob) → Promise documento di PDF.js
        BSIGrandi.leggero(blob, {da, a, maxByte, lato, avanza, ferma}) → {parti: [{blob, da, a}]}
        BSIGrandi.scegli(blob, nome, {maxPagine, maxByte}) → finestra → {blob, da, a} o null
        BSIGrandi.dividi(blob, nome) → finestra che scarica le parti
        BSIGrandi.spazio(byte) → {ok, libero, usato}
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var MB = 1048576, MAX = 350 * MB, D = g.document;
  function en() { return !!(g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() !== 'it') || /^en/.test(D.documentElement.lang || ''); }
  function t(a, b) { return en() ? b : a; }
  function mb(n) { return (n / MB).toFixed(n < 10 * MB ? 1 : 0).replace('.', t(',', '.')) + ' MB'; }

  /* ── aprire a pezzi ── */
  function apri(blob) {
    return g.BSIDocumento.caricaPdfJs().then(function (P) {
      var primo = blob.slice(0, Math.min(blob.size, 262144));
      return primo.arrayBuffer().then(function (b) {
        var tr = new P.PDFDataRangeTransport(blob.size, new Uint8Array(b));
        tr.requestDataRange = function (da, a) { blob.slice(da, a).arrayBuffer().then(function (x) { tr.onDataRange(da, new Uint8Array(x)); }, function () { if (doc) doc.destroy(); }); };
        var doc = P.getDocument({ range: tr, length: blob.size, rangeChunkSize: 65536, disableAutoFetch: true, disableStream: true, standardFontDataUrl: './vendor/pdfjs/standard_fonts/', isEvalSupported: false });
        /* in PDF.js 6 si libera la memoria dal compito, non più dal documento */
        return doc.promise.then(function (d) { d.destroy = function () { return doc.destroy(); }; return d; });
      });
    });
  }

  /* ── scrivere un PDF di immagini ── */
  var ENC = new TextEncoder();
  function scrittore() {
    var parti = [], n = 0, off = [], pag = [], num = 3;
    function metti(x) { var b = typeof x === 'string' ? ENC.encode(x) : x; parti.push(b); n += b.length; }
    function oggetto(i, corpo, dati) { off[i] = n; metti(i + ' 0 obj\n' + corpo); if (dati) { metti('\nstream\n'); metti(dati); metti('\nendstream'); } metti('\nendobj\n'); }
    metti('%PDF-1.4\n'); metti(new Uint8Array([37, 226, 227, 207, 211, 10])); oggetto(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
    return {
      get byte() { return n + pag.length * 24 + 300; }, get pagine() { return pag.length; },
      pagina: function (jpg, w, h, L, A, testo) {
        var c = ENC.encode('q ' + L.toFixed(2) + ' 0 0 ' + A.toFixed(2) + ' 0 0 cm /I Do Q\n' + testo), i = num + 1; num += 3;
        oggetto(i, '<</Type/XObject/Subtype/Image/Width ' + w + '/Height ' + h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jpg.length + '>>', jpg);
        oggetto(i + 1, '<</Length ' + c.length + '>>', c);
        oggetto(i + 2, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + L.toFixed(2) + ' ' + A.toFixed(2) + ']/Resources<</XObject<</I ' + i + ' 0 R>>/Font<</F 3 0 R>>>>/Contents ' + (i + 1) + ' 0 R>>'); pag.push(i + 2);
      },
      chiudi: function () {
        oggetto(1, '<</Type/Catalog/Pages 2 0 R>>'); oggetto(2, '<</Type/Pages/Count ' + pag.length + '/Kids[' + pag.map(function (p) { return p + ' 0 R'; }).join(' ') + ']>>');
        var x = n, s = 'xref\n0 ' + (num + 1) + '\n0000000000 65535 f \n'; for (var i = 1; i <= num; i++) s += ('000000000' + off[i]).slice(-10) + ' 00000 n \n';
        metti(s + 'trailer\n<</Size ' + (num + 1) + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF\n'); return new Blob(parti, { type: 'application/pdf' });
      }
    };
  }
  /* il testo in codifica WinAnsi; ciò che non c'è (greco, simboli) diventa «?»: resta comunque nell'immagine */
  var W = {}; '€ ‚ƒ„…†‡ˆ‰Š‹Œ Ž  ‘’“”•–—˜™š›œ žŸ'.split('').forEach(function (c, i) { if (c !== ' ') W[c] = 128 + i; });
  function winansi(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i), k = W[s[i]] || (c < 256 ? c : 63); o += k === 40 || k === 41 || k === 92 ? '\\' + s[i] : k < 32 || k > 126 ? '\\' + ('00' + k.toString(8)).slice(-3) : String.fromCharCode(k); } return o; }
  function strato(P, tc, vp) {
    var o = 'BT 3 Tr\n', n = 0; tc.items.forEach(function (it) { if (!it.str || !it.str.trim()) return; var m = P.Util.transform(vp.transform, it.transform), c = Math.max(1, Math.min(200, Math.hypot(m[2], m[3]))); n++; o += '/F ' + c.toFixed(1) + ' Tf 1 0 0 1 ' + m[4].toFixed(1) + ' ' + (vp.height - m[5]).toFixed(1) + ' Tm (' + winansi(it.str + (it.hasEOL ? ' ' : '')) + ') Tj\n'; });
    return n ? o + 'ET' : '';
  }

  function leggero(blob, o) {
    o = o || {}; var maxB = o.maxByte || Infinity, lato = o.lato || 1700, q = o.qualita || 0.72;
    return Promise.all([apri(blob), g.BSIDocumento.caricaPdfJs()]).then(function (r) {
      var doc = r[0], P = r[1], da = Math.max(1, o.da || 1), a = Math.min(doc.numPages, o.a || doc.numPages), S = scrittore(), parti = [], inizio = da, tela = D.createElement('canvas');
      function fine(ult) { if (S.pagine) parti.push({ blob: S.chiudi(), da: inizio, a: ult }); S = scrittore(); inizio = ult + 1; }
      function una(n) {
        if (n > a) { fine(a); return Promise.resolve(); } if (o.ferma && o.ferma()) return Promise.reject(new Error('annullato'));
        return doc.getPage(n).then(function (pg) {
          var v1 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: lato / Math.max(v1.width, v1.height) }); tela.width = Math.round(v.width); tela.height = Math.round(v.height);
          var x = tela.getContext('2d', { alpha: false }); x.fillStyle = '#fff'; x.fillRect(0, 0, tela.width, tela.height);
          return pg.render({ canvasContext: x, viewport: v }).promise.then(function () { return pg.getTextContent().catch(function () { return { items: [] }; }); }).then(function (tc) {
            var st = strato(P, tc, v1);
            function jpg(qq) { return new Promise(function (ok, no) { tela.toBlob(function (b) { if (b) ok(b); else no(new Error(t('memoria esaurita', 'out of memory'))); }, 'image/jpeg', qq); }); }
            return jpg(q).then(function (b) { return b.size + st.length + 2000 > maxB ? jpg(0.4) : b; }).then(function (b) { return b.arrayBuffer(); }).then(function (b) {
              if (S.pagine && S.byte + b.byteLength + st.length + 1200 > maxB) fine(n - 1);
              S.pagina(new Uint8Array(b), tela.width, tela.height, v1.width, v1.height, st); pg.cleanup(); if (o.avanza) o.avanza(n - da + 1, a - da + 1);
            });
          });
        }).then(function () { return una(n + 1); });
      }
      return una(da).then(function () { tela.width = tela.height = 0; doc.destroy(); return { parti: parti, pagine: a - da + 1 }; }, function (e) { tela.width = tela.height = 0; doc.destroy(); throw e; });
    });
  }

  /* ── lo spazio sul dispositivo ── */
  function spazio(byte) {
    var S = g.navigator.storage; if (!S || !S.estimate) return Promise.resolve({ ok: true, libero: null, usato: null });
    return Promise.resolve(S.persist ? S.persist().catch(function () { }) : null).then(function () { return S.estimate(); }).then(function (e) { var l = Math.max(0, (e.quota || 0) - (e.usage || 0)); return { ok: !byte || l > byte * 1.05, libero: l, usato: e.usage || 0 }; }, function () { return { ok: true, libero: null, usato: null }; });
  }

  /* ── le finestre ── */
  function finestra(titolo) {
    if (!D.getElementById('bsiPG-stile')) { var s = D.createElement('style'); s.id = 'bsiPG-stile'; s.textContent = '#bsiPG{position:fixed;inset:0;z-index:2147483646;background:rgba(3,8,15,.78);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font:400 1rem/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}#bsiPG .q{background:#0b1626;color:#e6eef7;border:1px solid #2a4a6d;border-radius:14px;max-width:560px;width:100%;max-height:100%;overflow:auto;padding:18px;box-sizing:border-box}#bsiPG h2{font:800 1.15rem/1.3 system-ui,sans-serif;margin:0 0 8px;color:#fff}#bsiPG p{margin:8px 0;overflow-wrap:anywhere}#bsiPG label{display:inline-flex;gap:8px;align-items:center;margin:6px 14px 6px 0}#bsiPG input,#bsiPG select{min-height:42px;box-sizing:border-box;background:#071019;color:#e6eef7;border:1px solid #2a4a6d;border-radius:8px;padding:6px 10px;font:inherit}#bsiPG input[type=number]{width:96px}#bsiPG button{min-height:44px;border-radius:10px;border:1px solid #2a4a6d;background:#10243a;color:#e6eef7;font:600 .95rem system-ui,sans-serif;padding:8px 16px;margin:6px 8px 0 0;cursor:pointer}#bsiPG button.forte{background:#5eead4;border-color:#5eead4;color:#04211c}#bsiPG button:disabled{opacity:.45}#bsiPG progress{width:100%;height:12px}#bsiPG :focus-visible{outline:2px solid #c4b5fd;outline-offset:2px}'; D.head.appendChild(s); }
    var prima = D.activeElement, F = D.createElement('div'); F.id = 'bsiPG'; F.setAttribute('role', 'dialog'); F.setAttribute('aria-modal', 'true'); F.setAttribute('aria-label', titolo); var q = D.createElement('div'); q.className = 'q'; F.appendChild(q); var h = D.createElement('h2'); h.textContent = titolo; q.appendChild(h); D.body.appendChild(F);
    var W0 = { nodo: F, q: q, el: function (n, testo, padre) { var e = D.createElement(n); if (testo != null) e.textContent = testo; (padre || q).appendChild(e); return e; }, chiudi: function () { F.remove(); if (prima && prima.isConnected) try { prima.focus({ preventScroll: true }); } catch (e) { } } };
    F.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape' && W0.esci) { e.preventDefault(); W0.esci(); } if (e.key === 'Tab') { var B = [].filter.call(q.querySelectorAll('button,input,select'), function (x) { return !x.disabled && x.offsetParent; }); if (!B.length) return; if (e.shiftKey && D.activeElement === B[0]) { e.preventDefault(); B[B.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === B[B.length - 1]) { e.preventDefault(); B[0].focus(); } } }); return W0;
  }
  function pagine(F, tot, da, a) { var r = F.el('div'), A = []; [[t('Dalla pagina', 'From page'), da], [t('alla', 'to'), a]].forEach(function (x) { var l = F.el('label', x[0], r), i = F.el('input', null, l); i.type = 'number'; i.min = 1; i.max = tot; i.value = x[1]; A.push(i); }); return function () { var x = Math.round(+A[0].value), y = Math.round(+A[1].value); return x >= 1 && y >= x && y <= tot ? [x, y] : null; }; }

  /* solo l'intervallo di pagine, senza convertire nulla */
  function intervallo(tot, nome, max) {
    return new Promise(function (ok) {
      var F = finestra(t('Quali pagine apro?', 'Which pages should I open?')), leggi; F.el('p', '«' + nome + '»: ' + tot + t(' pagine. Se ne aprono al massimo ', ' pages. At most ') + max + t(' per volta.', ' open at a time.'));
      leggi = pagine(F, tot, 1, Math.min(tot, max)); var st = F.el('p'); st.setAttribute('role', 'status'); var b = F.el('button', t('Apri', 'Open')); b.className = 'forte'; F.esci = function () { F.chiudi(); ok(null); };
      b.onclick = function () { var r = leggi(); if (!r || r[1] - r[0] + 1 > max) { st.textContent = '⚠ ' + t('Scegli da 1 a ', 'Choose from 1 to ') + max + t(' pagine, fra 1 e ', ' pages, between 1 and ') + tot + '.'; return; } F.chiudi(); ok(r); }; F.el('button', t('Annulla', 'Cancel')).onclick = F.esci; b.focus();
    });
  }
  /* un estratto leggero, per chi ha un tetto di byte e di pagine */
  function scegli(blob, nome, o) {
    o = o || {}; return apri(blob).then(function (d) { var n = d.numPages; d.destroy(); return n; }).then(function (tot) { return new Promise(function (ok, no) {
      var max = Math.min(tot, o.maxPagine || tot), F = finestra(t('Scegli le pagine da inviare', 'Choose the pages to send')), stop = false, leggi;
      F.el('p', '«' + nome + '»: ' + mb(blob.size) + ', ' + tot + t(' pagine. Il modello accetta al massimo ', ' pages. The model accepts at most ') + (o.maxPagine || tot) + t(' pagine e ', ' pages and ') + mb(o.maxByte || blob.size) + t(': preparo una copia leggera delle pagine che ti servono.', ': I will prepare a light copy of the pages you need.')); leggi = pagine(F, tot, 1, Math.min(max, 40));
      var st = F.el('p'); st.setAttribute('role', 'status'); var pr = F.el('progress'); pr.hidden = true; var b = F.el('button', t('Prepara e allega', 'Prepare and attach')); b.className = 'forte'; F.esci = function () { stop = true; F.chiudi(); ok(null); }; F.el('button', t('Annulla', 'Cancel')).onclick = F.esci; b.focus();
      b.onclick = function () { var r = leggi(); if (!r || r[1] - r[0] + 1 > max) { st.textContent = '⚠ ' + t('Scegli al massimo ', 'Choose at most ') + max + t(' pagine, fra 1 e ', ' pages, between 1 and ') + tot + '.'; return; } b.disabled = true; pr.hidden = false; pr.max = r[1] - r[0] + 1; pr.value = 0;
        var giri = [[1700, 0.72], [1400, 0.6], [1100, 0.5]], i = 0; (function prova() {
          leggero(blob, { da: r[0], a: r[1], lato: giri[i][0], qualita: giri[i][1], maxByte: o.maxByte, ferma: function () { return stop; }, avanza: function (k, n) { pr.value = k; st.textContent = t('Pagina ', 'Page ') + k + ' / ' + n + (i ? t(' · la rifaccio più leggera', ' · making it lighter') : ''); } }).then(function (R) {
            if (stop) return; if (R.parti.length === 1) { F.chiudi(); ok({ blob: R.parti[0].blob, da: r[0], a: r[1] }); return; } if (++i < giri.length) { prova(); return; }
            b.disabled = false; pr.hidden = true; st.textContent = '⚠ ' + t('Anche alleggerite, queste pagine superano il limite: entrano le pagine ', 'Even lightened, these pages exceed the limit: these fit: ') + R.parti[0].da + '–' + R.parti[0].a + '.';
          }).catch(function (e) { if (stop) return; F.chiudi(); no(e); }); })(); };
    }); });
  }
  /* dividere una dispensa in parti da scaricare */
  function dividi(blob, nome) {
    return apri(blob).then(function (d) { var n = d.numPages; d.destroy(); return n; }).then(function (tot) { return new Promise(function (ok) {
      var F = finestra(t('✂️ Alleggerisci e dividi', '✂️ Lighten and split')), stop = false, urls = [], base = nome.replace(/\.pdf$/i, '');
      F.el('p', '«' + nome + '»: ' + mb(blob.size) + ', ' + tot + t(' pagine. Ogni pagina diventa un’immagine nitida, con il testo ancora cercabile se c’era. L’originale resta com’è e nulla viene inviato.', ' pages. Each page becomes a sharp image, with text still searchable if there was any. The original stays as it is and nothing is sent.'));
      var leggi = pagine(F, tot, 1, tot), r1 = F.el('div'), l1 = F.el('label', t('Parti da al massimo', 'Parts of at most'), r1), s1 = F.el('select', null, l1); [[9, t('9 MB (per Drive e Claude)', '9 MB (for Drive and Claude)')], [20, '20 MB'], [50, '50 MB'], [340, t('un solo file', 'a single file')]].forEach(function (x) { var q = F.el('option', x[1], s1); q.value = x[0]; });
      var l2 = F.el('label', t('Definizione', 'Sharpness'), r1), s2 = F.el('select', null, l2); [[1700, t('normale', 'normal')], [2400, t('alta, per scritte piccole', 'high, for small writing')], [1200, t('bassa, più leggera', 'low, lighter')]].forEach(function (x) { var q = F.el('option', x[1], s2); q.value = x[0]; });
      var st = F.el('p'); st.setAttribute('role', 'status'); var pr = F.el('progress'); pr.hidden = true; var L = F.el('div'), b = F.el('button', t('Prepara', 'Prepare')); b.className = 'forte';
      F.esci = function () { stop = true; F.chiudi(); setTimeout(function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); }, 60000); ok(urls.length); }; F.el('button', t('Chiudi', 'Close')).onclick = F.esci; b.focus();
      b.onclick = function () { var r = leggi(); if (!r) { st.textContent = '⚠ ' + t('Pagine fra 1 e ', 'Pages between 1 and ') + tot + '.'; return; } b.disabled = true; L.textContent = ''; pr.hidden = false; pr.max = r[1] - r[0] + 1; pr.value = 0; var t0 = Date.now();
        leggero(blob, { da: r[0], a: r[1], lato: +s2.value, maxByte: +s1.value * MB, ferma: function () { return stop; }, avanza: function (k, n) { pr.value = k; var re = (Date.now() - t0) / k * (n - k) / 1000; st.textContent = t('Pagina ', 'Page ') + k + ' / ' + n + (k > 2 && re > 5 ? t(' · mancano circa ', ' · about ') + (re > 90 ? Math.round(re / 60) + ' min' : Math.round(re) + ' s') + t('', ' left') : ''); } }).then(function (R) {
          if (stop) return; pr.hidden = true; b.disabled = false; var S = R.parti.reduce(function (a, p) { return a + p.blob.size; }, 0); st.textContent = '✓ ' + R.parti.length + (R.parti.length === 1 ? t(' file', ' file') : t(' parti', ' parts')) + ', ' + mb(S) + (R.parti.length > 1 ? t(' in tutto. Scaricale una per una:', ' in all. Download them one by one:') : '.');
          R.parti.forEach(function (p, i) { var u = URL.createObjectURL(p.blob); urls.push(u); var k = F.el('button', '⬇ ' + (R.parti.length > 1 ? t('Parte ', 'Part ') + (i + 1) + ' · ' : '') + 'p. ' + p.da + '–' + p.a + ' · ' + mb(p.blob.size), L); k.onclick = function () { var a = D.createElement('a'); a.href = u; a.download = base + (R.parti.length > 1 ? ' - parte ' + ('0' + (i + 1)).slice(-2) : ' - leggero') + ' (p. ' + p.da + '-' + p.a + ').pdf'; D.body.appendChild(a); a.click(); a.remove(); k.textContent = '✓ ' + k.textContent.replace(/^[⬇✓] /, ''); }; });
        }).catch(function (e) { if (stop) return; pr.hidden = true; b.disabled = false; st.textContent = '⚠ ' + ((e && e.message) || e); }); };
    }); });
  }
  g.BSIGrandi = { MAX: MAX, apri: apri, leggero: leggero, scegli: scegli, intervallo: intervallo, dividi: dividi, spazio: spazio, mb: mb };
})(typeof window !== 'undefined' ? window : globalThis);
