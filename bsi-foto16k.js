/* ═══════════════════════════════════════════════════════════════════════════
   bsi-foto16k.js — la foto 16K di ogni scena 3D (v376)
   BioSpecInfo · © Samuele Pio Provenzano

   Uno schermo mostra i pixel che ha: oltre, la definizione serve a stampare e a
   ingrandire. Un'immagine larga 15 360 punti però non sta né nella tela di un
   browser né nella memoria di un telefono. Qui si fa a pezzi:
     · la scena si disegna un tassello alla volta, ogni volta con l'obiettivo
       puntato solo su quel rettangolo: sono pixel calcolati, non ingranditi;
     · bagliore, ombra di contatto e vignettatura si prendono dall'immagine
       intera, così fra i tasselli non si vedono giunture;
     · le righe finiscono subito dentro un file PNG compresso, scritto qui:
       in memoria resta solo la striscia in corso;
     · alla fine la foto, rimpicciolita, si confronta con lo schermo. Se non
       combaciano si dice e si salva la versione 8K di prima.
   C'è anche la 32K (30 720 punti): oltre 700 milioni di pixel, per stampe
   grandi e ingrandimenti. Molte app di foto non aprono file così grandi.
   Niente esce dal dispositivo.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, F = g.BSIFisica; if (!D || !F) return; var t = F.t, LATO = 15360, LATO32 = 30720;

  /* ── il file PNG, scritto a righe ── */
  var TAV = null; function crc(a, c) { if (!TAV) { TAV = new Uint32Array(256); for (var n = 0; n < 256; n++) { var k = n; for (var j = 0; j < 8; j++) k = k & 1 ? 0xEDB88320 ^ k >>> 1 : k >>> 1; TAV[n] = k >>> 0; } } for (var i = 0; i < a.length; i++) c = TAV[(c ^ a[i]) & 255] ^ c >>> 8; return c; }
  function pezzo(tipo, dati) { var o = new Uint8Array(dati.length + 12), v = new DataView(o.buffer); v.setUint32(0, dati.length); for (var i = 0; i < 4; i++) o[4 + i] = tipo.charCodeAt(i); o.set(dati, 8); v.setUint32(dati.length + 8, (crc(o.subarray(4, dati.length + 8), 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0); return o; }
  function PNG(W, H) {
    var te = new Uint8Array(13), v = new DataView(te.buffer); v.setUint32(0, W); v.setUint32(4, H); te[8] = 8; te[9] = 2;
    var parti = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', te), pezzo('sRGB', new Uint8Array([0]))], peso = 0, cs = new g.CompressionStream('deflate'), w = cs.writable.getWriter(), rd = cs.readable.getReader();
    var fine = (function leggi() { return rd.read().then(function (x) { if (x.done) return; parti.push(pezzo('IDAT', x.value)); peso += x.value.length; if (peso > 3e7) { parti = [new Blob(parti)]; peso = 0; } /* un blob può stare su disco: la memoria resta libera */ return leggi(); }); })(); fine.catch(function () { });
    return { scrivi: function (a) { return w.write(a); }, chiudi: function () { return w.close().then(function () { return fine; }).then(function () { parti.push(pezzo('IEND', new Uint8Array(0))); return new Blob(parti, { type: 'image/png' }); }); }, rompi: function () { try { w.abort().catch(function () { }); } catch (e) { } } };
  }

  /* ── quali scene si possono fare a tasselli: non quelle che disegnano su tutta la tela con un conto proprio ── */
  function adatta(S) {
    if (!g.CompressionStream || S.cam.view && S.cam.view.enabled || S._film || S.ren.__perso || S.ren.__dorme) return false; if (S._quadro) return !S._quadro.o.punti;
    var ok = true; S.sc.traverseVisible(function (o) { var m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(function (x) { if (x.isShaderMaterial && /gl_Position\s*=\s*vec4\(\s*(position|uv)/.test(x.vertexShader) && !(x.uniforms.uRit && /uRit/.test(x.vertexShader))) ok = false; }); }); return ok;
  }
  function riposo() { return new Promise(function (r) { setTimeout(r, 0); }); }

  /** scatta(S, {lato, passo(0…1), ferma()}) → {blob, W, H, scarto} ; scarto = differenza media (0–255) fra la foto rimpicciolita e lo schermo */
  function scatta(S, o) {
    o = o || {}; var ren = S.ren, T = S.T, c = ren.domElement, w = c.clientWidth, h = c.clientHeight, lato = o.lato || LATO, k = lato / Math.max(w, h), W = Math.round(w * k), H = Math.round(h * k), Q = S._quadro, P = S._post, R = S._real, TW = 1024, TH = 512, pr = ren.getPixelRatio(), cam = S.cam, asp = cam.aspect, png, rts = [], dimm = new T.Vector2(); ren.getSize(dimm);
    if (!adatta(S) || !w || !h) return Promise.reject(new Error('inadatta'));
    function rt(x, y, op, ms) { var z = ms && ren.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(x, y, op) : new T.WebGLRenderTarget(x, y, op); if (z.samples != null) z.samples = Math.min(4, ren.capabilities.maxSamples || 4); rts.push(z); return z; }
    S._film = true;
    /* lo schermo di riferimento, piccolo */
    S.disegna(); if (R) clearTimeout(R.att); /* confronto a riquadri larghi: la foto è più nitida dello schermo, conta che le stesse cose stiano negli stessi posti */ var RW = 48, RH = Math.max(8, Math.round(48 * h / w)), rif = D.createElement('canvas'); rif.width = RW; rif.height = RH; var rq = rif.getContext('2d', { willReadFrequently: true }); rq.imageSmoothingQuality = 'high'; rq.drawImage(c, 0, 0, RW, RH); var vero = rq.getImageData(0, 0, RW, RH).data, somma = new Float64Array(RW * RH * 3), conta = new Uint32Array(RW * RH);
    var out = rt(TW, TH, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat }), sc, pose = 1; out.texture.encoding = ren.outputEncoding;
    if (Q) { var hf = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; sc = [rt(TW, TH, hf), rt(TW, TH, hf), rt(TW, TH, hf)]; pose = o.pose || (Q.lento ? 1 : 3); }
    else { var tp = P ? P.rt.texture : null; sc = [rt(TW, TH, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: tp ? tp.type : T.UnsignedByteType }, true)]; sc[0].texture.encoding = P ? P.rt.texture.encoding : ren.outputEncoding; }
    var copia = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D a; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(a, u).rgb, 1.); }' })), cs = new T.Scene(), cc = new T.Camera(); copia.frustumCulled = false; cs.add(copia);
    var tm = ren.toneMapping, sh = ren.shadowMap.autoUpdate, ac = ren.autoClear, B = new Uint8Array(TW * TH * 4);
    /* il renderer deve credere di disegnare l'immagine intera (da lì prende la misura dei punti), senza però allargare la tela */
    function credi(v) { ['width', 'height'].forEach(function (n) { Object.defineProperty(c, n, { configurable: true, get: function () { return 1; }, set: function () { } }); }); try { ren.setPixelRatio(v); } finally { delete c.width; delete c.height; } }
    /* gli sfondi che coprono tutta l'immagine devono sapere quale tassello si sta disegnando */
    var fondi = []; S.sc.traverse(function (o) { var m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(function (q) { if (q.uniforms && q.uniforms.uRit && q.uniforms.uRit.value && fondi.indexOf(q.uniforms.uRit.value) < 0) fondi.push(q.uniforms.uRit.value); }); });
    /* ogni tassello guarda un angolo della scena: la sfera d'ingombro di punti, linee e copie (calcolata quando erano altrove) li farebbe sparire */
    var scarta = [], filoMio = false, punti = [], ing = k / (pr || 1); S.sc.traverse(function (o) { if ((o.isMesh || o.isPoints || o.isLine) && o.frustumCulled) { scarta.push(o); o.frustumCulled = false; } });
    /* lo spessore minimo di una linea è in punti dello schermo: nella foto cresce con lei */
    if (g.BSIFili && !(S._fili && S._fili.g.visible)) try { filoMio = g.BSIFili.passo(S, 0.55) > 0; } catch (e) { }
    /* i punti (stelle, asteroidi) e le righe dei reticoli misurano in pixel: nella foto crescono con lei. Chi guarda già ren.__pieno ha un onBeforeRender suo */
    S.sc.traverse(function (o) {
      var m = o.material; if (!m || !m.isShaderMaterial) return; if (m.uniforms.uFo) m.uniforms.uFo.value = ing;
      if (!o.isPoints || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') || punti.some(function (z) { return z.m === m; }) || !/gl_PointSize\s*=/.test(m.vertexShader)) return;
      punti.push({ m: m, v: m.vertexShader }); m.vertexShader = m.vertexShader.replace(/gl_PointSize\s*=\s*([^;]+);/g, 'gl_PointSize = ($1)*' + ing.toFixed(4) + ';'); m.needsUpdate = true;
    });
    if (S._fili) S._fili.vivi.forEach(function (f) { f.material.uniforms.altezza.value = h * TH / H; });
    function tassello(x, y) {
      var rx = x / W, ry = 1 - (y + TH) / H, rz = TW / W, rw = TH / H; fondi.forEach(function (v) { v.set(rx, ry, rz, rw); }); cam.setViewOffset(W, H, x, y, TW, TH);
      if (Q) {
        var U = Q.U, M = Q.mSomma.uniforms, E = Q.mFine.uniforms, n; ren.toneMapping = T.NoToneMapping; U.uRit.value.set(rx, ry, rz, rw);
        for (n = 1; n <= pose; n++) { U.uSeme.value = (n * 0.61803) % 1; U.uJit.value.set(((n * 0.7548777) % 1 - 0.5) / W, ((n * 0.5698403) % 1 - 0.5) / H); Q.passa(Q.mat, sc[0]); M.a.value = sc[1].texture; M.b.value = sc[0].texture; M.k.value = 1 / n; Q.passa(Q.mSomma, sc[2]); var z = sc[1]; sc[1] = sc[2]; sc[2] = z; }
        E.a.value = sc[1].texture; E.b.value = Q.rt[4].texture; E.gl.value = Q.glow; E.es.value = Q.espo; E.ni.value = 0; E.rit.value.set(rx, ry, rz, rw); Q.passa(Q.mFine, out);
        if (S.radice.children.length && S.radice.visible) { ren.autoClear = false; ren.clearDepth(); ren.render(S.sc, cam); ren.autoClear = ac; }
      } else {
        ren.setRenderTarget(sc[0]); ren.clear(); ren.render(S.sc, cam);
        if (P) { var f = P.mFine.uniforms; f.t.value = sc[0].texture; f.b.value = P.a.texture; f.rit.value.set(rx, ry, rz, rw); P.passo(P.mFine, out); } else { copia.material.uniforms.a.value = sc[0].texture; ren.setRenderTarget(out); var tq = ren.toneMapping; ren.toneMapping = T.NoToneMapping; ren.render(cs, cc); ren.toneMapping = tq; }
      }
      ren.readRenderTargetPixels(out, 0, 0, TW, TH, B);
    }
    function rimetti() {
      scarta.forEach(function (o) { o.frustumCulled = true; }); if (filoMio) g.BSIFili.togli(S); punti.forEach(function (z) { z.m.vertexShader = z.v; z.m.needsUpdate = true; }); S.sc.traverse(function (o) { if (o.material && o.material.uniforms && o.material.uniforms.uFo) o.material.uniforms.uFo.value = 1; });
      fondi.forEach(function (v) { v.set(0, 0, 0, 0); }); cam.clearViewOffset(); cam.aspect = asp; cam.updateProjectionMatrix(); delete ren.__pieno; if (Q) { Q.U.uRit.value.set(0, 0, 0, 0); Q.mFine.uniforms.rit.value.set(0, 0, 1, 1); Q.pose = 0; Q.banda = 0; } if (P) P.mFine.uniforms.rit.value.set(0, 0, 1, 1);
      ren.toneMapping = tm; ren.shadowMap.autoUpdate = sh; ren.autoClear = ac; ren.setRenderTarget(null); rts.forEach(function (x) { x.dispose(); }); copia.geometry.dispose(); copia.material.dispose(); ren.setPixelRatio(pr); ren.setSize(dimm.x, dimm.y, false); S._film = false; S.sporca = true; try { S.disegna(); } catch (e) { } S.avvia();
    }
    var y = 0, riga = new Uint8Array((W * 3 + 1) * TH), L = W * 3 + 1;
    try { png = new PNG(W, H); credi(k); ren.__pieno = [W, H]; ren.shadowMap.autoUpdate = false; } catch (e) { rimetti(); return Promise.reject(e); }
    function striscia() {
      if (o.ferma && o.ferma()) throw new Error('fermata'); if (ren.__perso || ren.getContext().isContextLost()) throw new Error('grafica persa'); var th = Math.min(TH, H - y), x, i, j, q, p;
      for (x = 0; x < W; x += TW) {
        var tw = Math.min(TW, W - x); tassello(x, y);
        for (j = 0; j < th; j++) { p = (TH - 1 - j) * TW * 4; q = j * L + 1 + x * 3; for (i = 0; i < tw; i++) { riga[q++] = B[p++]; riga[q++] = B[p++]; riga[q++] = B[p++]; p++; }
          if (j % 5 === 0) { var ry = Math.min(RH - 1, Math.floor((y + j) * RH / H)); for (i = 0; i < tw; i += 5) { var z = ry * RW + Math.min(RW - 1, Math.floor((x + i) * RW / W)), b = (TH - 1 - j) * TW * 4 + i * 4; somma[3 * z] += B[b]; somma[3 * z + 1] += B[b + 1]; somma[3 * z + 2] += B[b + 2]; conta[z]++; } } }
      }
      /* filtro «differenza dal pixel a sinistra»: le sfumature si comprimono meglio */
      var R2 = riga.slice(0, L * th); for (j = 0; j < th; j++) { var a = j * L; R2[a] = 1; for (i = a + L - 1; i > a + 3; i--) R2[i] = R2[i] - R2[i - 3]; } y += th; if (o.passo) o.passo(Math.min(1, y / H)); return png.scrivi(R2);
    }
    return riposo().then(function giro() { if (y >= H) return null; return striscia().then(riposo).then(giro); }).then(function () { return png.chiudi(); }).then(function (blob) {
      var s = 0, n = 0; for (var i = 0; i < RW * RH; i++) if (conta[i]) for (var q = 0; q < 3; q++) { s += Math.abs(somma[3 * i + q] / conta[i] - vero[4 * i + q]); n++; } rimetti(); return { blob: blob, W: W, H: H, scarto: s / Math.max(1, n) };
    }, function (e) { png.rompi(); rimetti(); throw e; });
  }

  /* ── la finestrella del pulsante 📷 ── */
  function salva(url, nome) { var a = D.createElement('a'); a.href = url; a.download = nome; D.body.appendChild(a); a.click(); a.remove(); }
  function foto8(S) { salva(g.BSIRisoluzione.fotoAlta(S.ren, function () { S.disegna(); }), 'biospecinfo-foto-8k.png'); }
  function apri(S) {
    var v = S.box.querySelector('.bsiFO'); if (v) { if (!v._lavora) v.remove(); return; } var ok = adatta(S), stop = false;
    var b = F.el('div', { 'class': 'bsiFO', role: 'dialog', 'aria-label': t('Salva una foto', 'Save a photo'), style: 'position:absolute;right:8px;top:52px;z-index:6;width:min(290px,calc(100% - 16px));padding:12px;border-radius:14px;border:1px solid #2a4360;background:rgba(6,14,24,.95);color:#dbe6f2;font:14px/1.45 system-ui,sans-serif;display:grid;gap:8px' });
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    function tasto(s, f) { var x = F.el('button', { type: 'button', testo: s, style: 'min-height:44px;border-radius:10px;border:1px solid #2f5b7c;background:#12283c;color:#eaf4ff;font:700 14px system-ui,sans-serif' }); x.addEventListener('click', f); b.appendChild(x); return x; }
    var riga = F.el('div', { role: 'status', testo: ok ? t('16K: 15 360 punti sul lato lungo, circa un minuto, anche oltre 50 MB. 32K: 30 720 punti, alcuni minuti, anche 300 MB; molte app di foto non la aprono, serve un computer.', '16K: 15,360 pixels on the long side, about a minute, possibly over 50 MB. 32K: 30,720 pixels, a few minutes, up to 300 MB; many photo apps cannot open it, you need a computer.') : t('Per questa scena è disponibile la foto 8K.', 'For this scene the 8K photo is available.') }); b.appendChild(riga);
    var scelte = [];
    function grande(lato, nome) {
      b._lavora = true; scelte.forEach(function (x) { x.remove(); }); chiudi.textContent = t('Annulla', 'Cancel');
      return scatta(S, { lato: lato, passo: function (x) { riga.textContent = t('Disegno la foto ', 'Drawing the ') + nome + t(': ', ' photo: ') + Math.round(x * 100) + '%'; }, ferma: function () { return stop || !S.box.isConnected; } }).then(function (r) {
        b._lavora = false; if (r.scarto > 10) { riga.textContent = t('La versione grande di questa scena non corrisponde allo schermo: salvo la foto 8K.', 'The large version of this scene does not match the screen: saving the 8K photo.'); foto8(S); }
        else { var u = URL.createObjectURL(r.blob); salva(u, 'biospecinfo-foto-' + nome.toLowerCase() + '.png'); setTimeout(function () { URL.revokeObjectURL(u); }, 120000); riga.textContent = t('Foto pronta: ', 'Photo ready: ') + r.W + ' × ' + r.H + ', ' + Math.round(r.blob.size / 1e6) + ' MB.'; } chiudi.textContent = t('Chiudi', 'Close');
      }).catch(function (e) {
        b._lavora = false; if (stop || e && e.message === 'fermata') { b.remove(); return; }
        if (lato > LATO && !S.ren.__perso && !S.ren.getContext().isContextLost()) return grande(LATO, '16K');   /* la 32K non ci sta: si prova la 16K */
        riga.textContent = t('La foto grande non è riuscita su questo dispositivo: salvo la foto 8K.', 'The large photo failed on this device: saving the 8K photo.'); chiudi.textContent = t('Chiudi', 'Close'); foto8(S);
      });
    }
    scelte.push(tasto(t('Foto 8K, subito', '8K photo, now'), function () { foto8(S); b.remove(); }));
    if (ok) { scelte.push(tasto(t('Foto 16K', '16K photo'), function () { grande(LATO, '16K'); })); scelte.push(tasto(t('Foto 32K, per stampe grandi', '32K photo, for large prints'), function () { grande(LATO32, '32K'); })); }
    var chiudi = tasto(t('Chiudi', 'Close'), function () { if (b._lavora) stop = true; else b.remove(); }); S.box.appendChild(b); (scelte[1] || scelte[0]).focus();
  }
  g.BSIFoto16K = { apri: apri, scatta: scatta, adatta: adatta, LATO: LATO, LATO32: LATO32 };
})(typeof window !== 'undefined' ? window : globalThis);
