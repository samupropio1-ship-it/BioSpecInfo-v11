/* ═══════════════════════════════════════════════════════════════════════════
   bsi-slide.js — 🖥 le slide: quelle di ogni sezione e quelle di chi studia
   BioSpecInfo · © Samuele Pio Provenzano

   1. LE SLIDE DELLA SEZIONE. Nascono dalla teoria della sezione, dagli
      approfondimenti e dai maestri: nessun testo nuovo, quindi nessun dato che
      non sia già controllato altrove. Le animazioni della sezione compaiono dal
      vivo nella diapositiva. Si aprono insieme alla teoria (si può disattivare)
      e, con ▶, la voce legge evidenziando la riga e gira pagina da sola.
   2. LE MIE SLIDE. PDF, PowerPoint (.pptx) e immagini scelti da chi studia, anche
      da Google Drive attraverso il selettore dei file del dispositivo. Restano in
      questo browser (IndexedDB), legati alla sezione, e si riaprono alla pagina
      lasciata. Non vengono inviati a nessuno.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document; if (!F || !D) return;
  var t = F.t, tt = F.tt, el = F.el, K_AUTO = 'bsi_slide_auto', K_USO = 'bsi_slide_uso';
  function legge(k, d) { try { var v = g.localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function scrive(k, v) { try { g.localStorage.setItem(k, v); } catch (e) { } }
  function nome(id) { var b = D.querySelector('.nav-btn[data-s="' + id + '"]'); return b ? b.textContent.trim() : (g.BSITeoriaDati && g.BSITeoriaDati[id] ? g.BSITeoriaDati[id].titolo : t('Slide', 'Slides')); }
  function calmo() { try { return g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  /* ═══ 1. L'ARCHIVIO SUL DISPOSITIVO ═══ */
  var DB = 'bsi-mie-slide';
  function db(neg, modo, fn) {
    return new Promise(function (ok, no) {
      var r; try { r = g.indexedDB.open(DB, 1); } catch (e) { no(e); return; }
      r.onupgradeneeded = function () { ['file', 'note'].forEach(function (n) { r.result.createObjectStore(n, { keyPath: 'id', autoIncrement: true }); }); };
      r.onerror = function () { no(r.error); };
      r.onsuccess = function () { var d = r.result, tx = d.transaction(neg, modo), q = fn(tx.objectStore(neg)); tx.oncomplete = function () { d.close(); ok(q && q.result); }; tx.onerror = tx.onabort = function () { d.close(); no(tx.error || new Error('archivio')); }; };
    });
  }
  var archivio = {
    metti: function (neg, x) { return db(neg, 'readwrite', function (s) { return s.put(x); }); },
    leggi: function (neg, id) { return db(neg, 'readonly', function (s) { return s.get(id); }); },
    togli: function (neg, id) { return db(neg, 'readwrite', function (s) { return s.delete(id); }); },
    elenco: function (neg) { return db(neg, 'readonly', function (s) { return s.getAll(); }).then(function (a) { return (a || []).reverse(); }).catch(function () { return []; }); }
  };

  /* ═══ 2. DALLA TEORIA ALLE DIAPOSITIVE ═══ */
  /* le frasi: non si taglia dopo un'abbreviazione, un'iniziale o una cifra */
  function frasi(s) {
    var o = [], a = 0, re = /[.!?]\s+/g, m; s = String(s || '');
    while ((m = re.exec(s))) { var prima = s.slice(a, m.index + 1), dopo = s.charAt(m.index + m[0].length);
      if (!/[A-ZÀ-ÝΔΣ«“(0-9]/.test(dopo) || /(^|[\s(«])([A-Za-zÀ-ÿ]|es|cfr|ecc|sec|fig|eq|vol|pag|ca|circa|art|cap|prof|dott|vs|al|approx|Eq|Fig|St|Dr)\.$/.test(prima)) continue;
      o.push(prima.trim()); a = m.index + m[0].length; }
    if (s.slice(a).trim()) o.push(s.slice(a).trim()); return o;
  }
  /* al massimo 3 frasi o circa 380 caratteri per diapositiva */
  function pagine(R) { var o = [], c = [], n = 0; R.forEach(function (r) { if (c.length && (c.length >= 3 || n + r.length > 380)) { o.push(c); c = []; n = 0; } c.push(r); n += r.length; }); if (c.length) o.push(c); return o; }

  function mazzo(id) {
    var T = (g.BSITeoriaDati || {})[id], C = (g.BSICorsi && g.BSICorsi.PER[id]) || [], M = (g.BSIMaestri && g.BSIMaestri.per(id)) || [], S = [];
    function testo(tit, corpo, extra) { var P = pagine(typeof corpo === 'string' ? frasi(corpo) : corpo); P.forEach(function (r, i) { var s = { tipo: 'testo', titolo: tit + (P.length > 1 ? ' (' + (i + 1) + '/' + P.length + ')' : ''), righe: r }; if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; }); S.push(s); }); }
    function formule(tit, L) { for (var i = 0; i < L.length; i += 4) S.push({ tipo: 'formule', titolo: tit, formule: L.slice(i, i + 4) }); }
    if (T) {
      S.push({ tipo: 'titolo', titolo: T.titolo, sotto: nome(id), righe: frasi(T.sintesi) });
      S.push({ tipo: 'vivo', titolo: t('Guardalo dal vivo', 'See it live'), sezione: id });
      T.paragrafi.forEach(function (p) { testo(p.titolo, p.testo); });
      formule(t('Le formule', 'Formulas'), T.formule);
      testo(t('Ipotesi e limiti', 'Assumptions and limits'), T.ipotesi); testo(t('Errori da evitare', 'Mistakes to avoid'), T.errori, { tono: 'ko' });
      if (T.esempio) S.push({ tipo: 'esercizio', titolo: t('Esercizio svolto', 'Worked example'), righe: frasi(T.esempio.testo), soluzione: T.esempio });
    } else if (C.length || M.length) S.push({ tipo: 'titolo', titolo: nome(id), sotto: t('Approfondimenti e maestri', 'In depth and masters'), righe: [] });
    C.forEach(function (s) { testo('📘 ' + tt(s[2]), tt(s[3]), { scheda: s[0] }); if (s[4].length) formule('📘 ' + tt(s[2]), s[4].map(function (f) { return [f[0], t(f[1], f[2])]; }));
      if (g.BSICorsi.VIVE[s[0]]) S.push({ tipo: 'curva', titolo: '📘 ' + tt(s[2]), scheda: s[0] }); });
    M.forEach(function (m) { testo('🧠 ' + m.autori + ' (' + m.anno + ')', t(m.it, m.en), { nota: m }); if (m.formula) formule('🧠 ' + m.autori, [[m.formula[0], t(m.formula[1], m.formula[2])]]); });
    if (g.BSIScopri) { var visti = {}; M.forEach(function (m) { var x = g.BSIScopri.schedaDi(m.id); if (!x || visti[x.id]) return; visti[x.id] = 1; S.push({ tipo: 'scoperta', titolo: '▶ ' + x.n, sotto: tt(x.q), scopri: x }); }); }
    if (T) S.push({ tipo: 'fonti', titolo: t('Fonti', 'Sources'), righe: T.fonti });
    return S;
  }

  function bella(s, soloApici) { return g.BSIMaestri ? g.BSIMaestri.formula(s, soloApici) : String(s); }

  /* la tela della sezione, copiata dal vivo nella diapositiva; si scarta se è vuota (o WebGL che non si lascia copiare) */
  function specchi(id, div) {
    var sez = D.getElementById(id), L = sez ? [].filter.call(sez.querySelectorAll('canvas'), function (c) { return c.width > 200 && c.height > 100 && !c.closest('details:not([open])') && c.getBoundingClientRect().width > 150; }) : [], n = 0;
    L.some(function (c) {
      var p = el('canvas', { width: 32, height: 18 }), q = p.getContext('2d', { willReadFrequently: true }), s = {};
      try { q.drawImage(c, 0, 0, 32, 18); var d = q.getImageData(0, 0, 32, 18).data; for (var i = 0; i < d.length; i += 4) s[d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ',' + d[i + 3]] = 1; } catch (e) { return false; }
      if (Object.keys(s).length < 4) return false;
      var v = el('canvas', { 'class': 'specchio', role: 'img', 'aria-label': c.getAttribute('aria-label') || t('animazione della sezione', 'section animation') }), z = v.getContext('2d'), ult = 0; div.appendChild(v);
      (function giro(ora) { if (n > 1 && !v.isConnected) return; n++; if (!ora || ora - ult > 40) { ult = ora || 0; if (v.width !== c.width || v.height !== c.height) { v.width = c.width; v.height = c.height; } try { z.clearRect(0, 0, v.width, v.height); z.drawImage(c, 0, 0); } catch (e) { return; } } g.requestAnimationFrame(giro); })();
      return true;
    });
    return n > 0 || specchio3D(L, div);
  }
  /* una scena 3D dorme quando è coperta, e la sua tela si legge solo appena disegnata: la si tiene sveglia finché la diapositiva è aperta, e si copia a ogni suo fotogramma */
  function specchio3D(L, div) {
    var c = null, S = null; L.some(function (x) { for (var e = x; e; e = e.parentElement) if (e._scena && e._scena.ren && e._scena.ren.domElement === x) { c = x; S = e._scena; return true; } return false; }); if (!S) return false;
    var v = el('canvas', { 'class': 'specchio', role: 'img', 'aria-label': c.getAttribute('aria-label') || t('animazione della sezione', 'section animation') }), z = v.getContext('2d'); div.appendChild(v); v.width = c.width; v.height = c.height;
    S._specchio = function () { if (!v.isConnected) { S._specchio = null; return; } if (v.width !== c.width || v.height !== c.height) { v.width = c.width; v.height = c.height; } z.drawImage(c, 0, 0); };
    setTimeout(function () { S.sporca = true; if (S._quadro) S._quadro.cambia(); S.avvia(); }, 0); return true;
  }

  /* ═══ 3. IL VISORE ═══ */
  function stile() {
    if (D.getElementById('bsiDP-stile')) return; var s = D.createElement('style'); s.id = 'bsiDP-stile';
    s.textContent = 'body.bsi-finestra #bsi14-fab{clip-path:inset(50%)!important}.bsiDP-avvia{display:inline-flex;align-items:center;gap:6px;margin:6px 8px 6px 0;min-height:38px;padding:6px 14px;border-radius:999px;border:1px solid #a78bfa;background:rgba(167,139,250,.14);color:#e6eef7;font:700 .86rem system-ui,sans-serif;cursor:pointer}' +
      '#bsiDP{position:fixed;inset:0;z-index:100060;background:#050b14;color:#e6eef7;display:flex;flex-direction:column;font:400 1rem/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}' +
      '#bsiDP button,#bsiDP .file,#bsiDP select{min-height:42px;min-width:42px;border-radius:10px;border:1px solid #2a4a6d;background:#0b1c2e;color:#e6eef7;font:600 .86rem system-ui,sans-serif;padding:6px 12px;cursor:pointer;box-sizing:border-box}#bsiDP button[aria-pressed=true]{border-color:#a78bfa;background:#251b45}#bsiDP button:disabled{opacity:.4}' +
      '#bsiDP :focus-visible,.bsiDP-avvia:focus-visible{outline:2px solid #c4b5fd;outline-offset:2px}' +
      '#bsiDP header,#bsiDP footer{flex:none;display:flex;gap:6px;align-items:center;padding:6px 10px;background:#081322;flex-wrap:wrap}#bsiDP header .nm{flex:1 1 120px;min-width:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bsiDP footer{justify-content:center}#bsiDP footer .conta{min-width:64px;text-align:center;font-variant-numeric:tabular-nums}' +
      '#bsiDP .palco{flex:1 1 auto;min-height:0;overflow:auto;display:flex;touch-action:pan-x pan-y pinch-zoom}#bsiDP .dia{margin:auto;width:100%;max-width:980px;box-sizing:border-box;padding:18px clamp(16px,4vw,48px)}' +
      '#bsiDP .dia.entra{animation:bsiDPe .35s ease-out both}@keyframes bsiDPe{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){#bsiDP .dia.entra{animation:none}}' +
      '#bsiDP h2{font:800 clamp(1.25rem,3.6vw,2.1rem)/1.2 system-ui,sans-serif;color:#fff;margin:0 0 .7em;text-wrap:balance}#bsiDP .titolo h2{font-size:clamp(1.6rem,5vw,3rem)}#bsiDP .sotto{color:#c4b5fd;font-weight:700;margin-bottom:.5em}' +
      '#bsiDP ul.rg{list-style:none;margin:0;padding:0;display:grid;gap:.75em}#bsiDP .rg li{font-size:clamp(1.02rem,2.2vw,1.4rem);line-height:1.5;padding:.15em 0 .15em .8em;border-left:3px solid #2a4a6d;overflow-wrap:anywhere}#bsiDP .rg li.ora{border-left-color:#ffd24a;background:rgba(255,210,74,.09);color:#fff}#bsiDP .ko .rg li{border-left-color:#8a3a45}' +
      '#bsiDP .fo{border-top:1px solid #1d3957;padding:.7em 0}#bsiDP .fo b{display:block;font:600 clamp(1.15rem,3vw,1.8rem)/1.5 "Cambria Math","STIX Two Math",serif;color:#fff;overflow-wrap:anywhere}#bsiDP .fo span{color:#b9c9da}#bsiDP .fo.ora b{color:#ffd24a}' +
      '#bsiDP canvas{max-width:100%;height:auto;border-radius:8px}#bsiDP canvas.specchio{display:block;width:100%;max-height:58vh;object-fit:contain}#bsiDP .nt{color:#9fb3c8;font-size:.9rem}#bsiDP a{color:#8ecbff}' +
      '#bsiDP .lista{width:100%;max-width:860px;margin:0 auto;padding:16px;box-sizing:border-box}#bsiDP .voce{display:flex;gap:8px;align-items:center;border-top:1px solid #1d3957;padding:8px 0}#bsiDP .voce>button:first-child{flex:1;text-align:left;background:none;border-color:transparent;min-width:0;overflow-wrap:anywhere}#bsiDP .file{display:inline-flex;align-items:center;background:#251b45;border-color:#a78bfa}#bsiDP .file input{position:absolute;opacity:0;width:1px;height:1px}#bsiDP .file:focus-within{outline:2px solid #c4b5fd}' +
      '#bsiDP .foglio{margin:auto;position:relative;background:#fff;flex:none}#bsiDP .foglio canvas,#bsiDP .foglio img{display:block;max-width:none;border-radius:0}#bsiDP .avv{padding:4px 12px;color:#ffd27a;font-size:.84rem;background:#081322}#bsiDP .avv:empty{display:none}#bsiDP [hidden]{display:none!important}#bsiDP .note{flex:none;max-height:26vh;overflow:auto;white-space:pre-wrap;padding:8px 16px;background:#0b1c2e;border-top:1px solid #2a4a6d;font-size:.95rem}' +
      '#bsiDP label.auto{display:inline-flex;gap:6px;align-items:center;font-size:.84rem;color:#b9c9da;min-height:42px}@media(max-width:600px){#bsiDP footer button{padding:6px 9px}#bsiDP header button,#bsiDP header .file{padding:6px 9px;font-size:.8rem}}';
    D.head.appendChild(s);
  }
  var V = null, prima = null;
  function bott(p, testo, etich, fn) { var b = el('button', { type: 'button', testo: testo, onclick: fn }); if (etich) { b.setAttribute('aria-label', etich); b.title = etich; } p.appendChild(b); return b; }
  function zitto() { if (!V) return; V.giro++; V.suona = false; try { g.BSISpectraVoce && g.BSISpectraVoce.ferma(); } catch (e) { } clearTimeout(V.timer); if (V.bPlay) { V.bPlay.textContent = '▶'; V.bPlay.setAttribute('aria-label', t('Leggi e avanza da solo', 'Read and auto-advance')); } if (V.box) [].forEach.call(V.box.querySelectorAll('.ora'), function (x) { x.classList.remove('ora'); }); }
  function rilascia() { if (V && V.note) { V.note.remove(); V.note = V.bNote = V.bTutto = null; } if (V && V.libro) { try { V.libro.chiudi(); } catch (e) { } V.libro = null; } }
  function chiudi() { if (!V) return; zitto(); rilascia(); if (V.box) V.box.remove(); V = null; D.body.classList.toggle('bsi-finestra', !!(D.getElementById('bsiDP') || D.getElementById('bsiGR') || D.getElementById('bsiMAi'))); if (prima && prima.isConnected) try { prima.focus({ preventScroll: true }); } catch (e) { } prima = null; }

  function apri(id, opz) {
    opz = opz || {}; stile(); if (V) chiudi(); prima = D.activeElement;
    var box = el('div', { id: 'bsiDP', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Slide' }); D.body.appendChild(box); D.body.classList.toggle('bsi-finestra', !!(D.getElementById('bsiDP') || D.getElementById('bsiGR') || D.getElementById('bsiMAi')));
    V = { id: id || '', box: box, i: 0, giro: 0, suona: false, zoom: 1, S: opz.mazzo || (id ? mazzo(id) : []) };
    var h = el('header'); box.appendChild(h); h.appendChild(el('div', { 'class': 'nm', testo: opz.nome || (id ? nome(id) : t('Le mie slide', 'My slides') )}));
    if (V.S.length) V.bSez = bott(h, t('🖥 Sezione', '🖥 Section'), null, function () { sezione(0); });
    V.bMie = bott(h, t('📂 Le mie', '📂 Mine'), t('Le mie slide', 'My slides'), function () { mie(); });
    bott(h, '✕', t('Chiudi le slide', 'Close slides'), chiudi);
    V.avv = el('div', { 'class': 'avv', role: 'status' }); box.appendChild(V.avv);
    V.palco = el('div', { 'class': 'palco' }); box.appendChild(V.palco); V.piede = el('footer'); box.appendChild(V.piede);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); return; } if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); va(1); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); va(-1); }
      if (e.key === 'Tab') { var B = [].filter.call(box.querySelectorAll('button,a[href],input,select,textarea'), function (x) { return !x.disabled && x.offsetParent !== null; }); if (B.length && e.shiftKey && D.activeElement === B[0]) { e.preventDefault(); B[B.length - 1].focus(); } else if (B.length && !e.shiftKey && D.activeElement === B[B.length - 1]) { e.preventDefault(); B[0].focus(); } } });
    var x0 = null, y0 = 0; V.palco.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 && !/^(INPUT|CANVAS|SELECT)$/.test(e.target.tagName) || e.target.closest('.foglio') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; if (e.touches.length > 1) x0 = null; }, { passive: true });
    V.palco.addEventListener('touchend', function (e) { if (x0 == null || !V || V.zoom > 1) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) va(dx < 0 ? 1 : -1); }, { passive: true });
    var ultimo = null; try { ultimo = JSON.parse(legge(K_USO, '{}'))[id]; } catch (e) { }
    if (opz.scheda) V.S.some(function (s, i) { if (s.scheda === opz.scheda || s.nota && s.nota.id === opz.scheda) { V.i = i; return true; } });
    if (opz.mie || !V.S.length) mie(); else if (ultimo && !opz.leggi && !opz.scheda) archivio.leggi('file', ultimo).then(function (r) { if (!V || V.id !== id) return; if (r) apriFile(r); else sezione(0); }, function () { if (V) sezione(0); });
    else { sezione(V.i); if (opz.leggi) suona(); }
    h.lastChild.focus({ preventScroll: true }); return true;
  }
  function ricorda(file) { try { var u = JSON.parse(legge(K_USO, '{}')); if (file) u[V.id] = file; else delete u[V.id]; scrive(K_USO, JSON.stringify(u)); } catch (e) { } }

  function comandi() {
    var p = V.piede; p.textContent = '';
    V.bPrec = bott(p, '◀', t('Precedente', 'Previous'), function () { va(-1); }); V.conta = el('span', { 'class': 'conta', 'aria-live': 'polite' }); p.appendChild(V.conta); V.bSucc = bott(p, '▶▶', t('Successiva', 'Next'), function () { va(1); });
    V.bPlay = bott(p, '▶', t('Leggi e avanza da solo', 'Read and auto-advance'), function () { if (V.suona) zitto(); else suona(); });
  }
  function totale() { return V.libro ? V.libro.n : V.S.length; }
  function va(d) { if (!V || V.modo === 'elenco') return; if (!V.suona && clic(d)) return; var n = V.i + d, era = V.suona; if (n < 0 || n >= totale()) return; zitto(); mostra(n); if (era) suona(); }
  /* le comparse a clic di PowerPoint: prima si completa la diapositiva, poi si passa oltre */
  function clic(d) { var lb = V.libro, F = V.fasi; if (!lb || !lb.fase || !F || F.i !== V.i || F.k + d < 0 || F.k + d > F.n) return false; F.k += d; lb.fase(F.nodo, F.i, F.k, d > 0); conta(); return true; }
  function conta() { var F = V.fasi, q = F && F.i === V.i && F.n; V.conta.textContent = (V.i + 1) + ' / ' + totale() + (q ? ' · ' + F.k + '/' + F.n : ''); V.bPrec.disabled = V.i === 0 && !(q && F.k > 0); V.bSucc.disabled = V.i >= totale() - 1 && !(q && F.k < F.n); if (V.bTutto) { V.bTutto.hidden = !q; V.bTutto.disabled = q && F.k === F.n; } }
  function mostra(n) { V.verso = n >= V.i ? 1 : -1; V.i = n; V.fasi = null; if (V.libro) pagina(n); else dia(n); conta(); }

  /* ── le slide della sezione ── */
  function sezione(n) {
    zitto(); rilascia(); ricorda(null); V.modo = 'sezione'; V.zoom = 1; if (V.bSez) V.bSez.setAttribute('aria-pressed', 'true'); V.bMie.setAttribute('aria-pressed', 'false');
    V.avv.textContent = t('', (g.BSITeoriaDati || {})[V.id] ? 'The theory slides are written in Italian.' : ''); comandi();
    if ((g.BSITeoriaDati || {})[V.id]) { var c = el('input', { type: 'checkbox' }); c.checked = auto(); c.onchange = function () { scrive(K_AUTO, c.checked ? '1' : '0'); }; V.piede.appendChild(el('label', { 'class': 'auto' }, [c, t('Apri con la teoria', 'Open with theory')])); }
    mostra(n || 0);
  }
  function dia(n) {
    var s = V.S[n], d = el('section', { 'class': 'dia entra ' + s.tipo + (s.tono ? ' ' + s.tono : '') }); V.palco.textContent = ''; V.palco.appendChild(d); V.palco.scrollTop = 0; V.dire = [];
    if (s.sotto) d.appendChild(el('div', { 'class': 'sotto', testo: s.sotto })); var h = el('h2', { testo: s.titolo }); d.appendChild(h); V.dire.push([h, s.titolo.replace(/^\P{L}+/u, '').replace(/ \(\d+\/\d+\)$/, '')]);
    if (s.righe && s.righe.length) { var u = el('ul', { 'class': 'rg' }); s.righe.forEach(function (r) { var l = el('li', null, [bella(r, true)]); u.appendChild(l); if (s.tipo !== 'fonti') V.dire.push([l, r]); }); d.appendChild(u); }
    if (s.formule) s.formule.forEach(function (f) { var x = el('div', { 'class': 'fo' }, [el('b', null, [bella(f[0])]), el('span', null, [bella(f[1])])]); d.appendChild(x); V.dire.push([x, f[1]]); });
    if (s.tipo === 'vivo') { if (!specchi(s.sezione, d)) d.appendChild(el('p', { 'class': 'nt', testo: t('Qui compare il disegno della sezione quando la sezione è già aperta.', 'The section drawing appears here once the section is open.') })); bott(d, t('Apri i comandi della sezione', 'Open the section controls'), null, function () { chiudi(); if (g.BSITeoria) g.BSITeoria.chiudi(true); }); }
    if (s.scopri) g.BSIScopri.monta(s.scopri, d);
    if (s.tipo === 'curva') { g.BSICorsi.vivo(s.scheda, d); }
    if (s.soluzione) { var q = el('div', { hidden: '' }); q.appendChild(el('ul', { 'class': 'rg' }, frasi(s.soluzione.soluzione || s.soluzione.svolgimento || '').concat(s.soluzione.risultato ? ['→ ' + s.soluzione.risultato] : []).map(function (r) { return el('li', { testo: r }); }))); var b = bott(d, t('Mostra la soluzione', 'Show the solution'), null, function () { q.hidden = !q.hidden; b.textContent = q.hidden ? t('Mostra la soluzione', 'Show the solution') : t('Nascondi la soluzione', 'Hide the solution'); }); b.style.margin = '14px 0'; d.appendChild(q); }
    if (s.nota && g.BSIMaestri) d.appendChild(g.BSIMaestri.citazione(s.nota));
  }

  /* ── le slide di chi studia ── */
  function mie() {
    zitto(); rilascia(); V.modo = 'elenco'; if (V.bSez) V.bSez.setAttribute('aria-pressed', 'false'); V.bMie.setAttribute('aria-pressed', 'true'); V.avv.textContent = ''; V.piede.textContent = ''; V.palco.textContent = '';
    var L = el('div', { 'class': 'lista' }), io = V; V.palco.appendChild(L); L.appendChild(el('h2', { testo: t('Le mie slide', 'My slides') }));
    L.appendChild(el('p', { 'class': 'nt', testo: t('Scegli PDF, PowerPoint (.pptx) o foto. Vanno bene anche file grandi, fino a 350 MB l’uno: si leggono a pezzi. ✂️ divide un PDF in parti leggere. Sul telefono il selettore mostra anche Google Drive, se l’app Drive è installata. I file restano in questo browser: non vengono inviati e non finiscono nel sito.', 'Choose PDFs, PowerPoint (.pptx) or photos. Large files are fine, up to 350 MB each: they are read in pieces. ✂️ splits a PDF into light parts. On a phone the picker also shows Google Drive if the Drive app is installed. Files stay in this browser: they are not sent anywhere.') }));
    var inp = el('input', { type: 'file', multiple: '', accept: '.pdf,.pptx,image/*,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation' }), st = el('p', { 'class': 'nt', role: 'status' });
    L.appendChild(el('label', { 'class': 'file' }, [t('➕ Aggiungi slide', '➕ Add slides'), inp])); L.appendChild(st);
    inp.onchange = function () { aggiungi(inp.files, V.id, function (m) { st.textContent = m; }).then(function (r) { if (V !== io) return; if (r.length === 1) apriFile(r[0]); else if (r.length) mie(); }); };
    archivio.elenco('file').then(function (A) {
      if (V !== io || V.modo !== 'elenco') return; var qui = A.filter(function (f) { return f.sez === V.id; }), altre = A.filter(function (f) { return f.sez !== V.id; });
      function gruppo(tit, G) { if (!G.length) return; L.appendChild(el('h3', { testo: tit })); G.forEach(function (f) { var v = el('div', { 'class': 'voce' }); bott(v, f.nome, null, function () { apriFile(f); }); v.firstChild.appendChild(el('small', { 'class': 'nt', style: 'display:block', testo: (f.byte / 1048576).toFixed(1) + ' MB' + (f.pagina ? t(' · pagina ', ' · page ') + (f.pagina + 1) : '') + (f.sez !== V.id && f.sez ? ' · ' + nome(f.sez) : '') }));
        if (/\.pdf$/i.test(f.nome) || /pdf/.test(f.tipo)) bott(v, '✂️', t('Alleggerisci e dividi ', 'Lighten and split ') + f.nome, function () { g.BSIGrandi.dividi(f.blob, f.nome).catch(function (e) { V.avv.textContent = '⚠ ' + ((e && e.message) || e); }); });
        bott(v, '🗑', t('Togli ', 'Remove ') + f.nome, function () { if (g.confirm(t('Tolgo «' + f.nome + '» da questo dispositivo? Il file originale non si tocca.', 'Remove “' + f.nome + '” from this device? The original file is not touched.'))) archivio.togli('file', f.id).then(mie); }); L.appendChild(v); }); }
      gruppo(V.id ? t('Di questa sezione', 'For this section') : t('Senza sezione', 'No section'), qui); gruppo(t('Delle altre sezioni', 'For other sections'), altre);
      if (!A.length) L.appendChild(el('p', { testo: t('Non c’è ancora nessuna slide.', 'No slides yet.') }));
      var tot = A.reduce(function (s, f) { return s + (f.byte || 0); }, 0); g.BSIGrandi.spazio().then(function (s) { if (V === io && V.modo === 'elenco' && s.libero != null) L.appendChild(el('p', { 'class': 'nt', testo: t('Slide salvate: ', 'Saved slides: ') + g.BSIGrandi.mb(tot) + t(' · spazio che il browser può ancora usare: circa ', ' · space the browser can still use: about ') + g.BSIGrandi.mb(s.libero) + '.' })); });
    });
  }
  function aggiungi(files, sez, dice) {
    var o = [];
    return [].slice.call(files || []).reduce(function (c, f) { return c.then(function () {
      if (/\.ppt$|\.odp$|\.key$/i.test(f.name)) { dice(t('«' + f.name + '»: questo formato non si apre qui. Esportalo in PDF o .pptx.', '“' + f.name + '”: this format does not open here. Export it to PDF or .pptx.')); return; }
      var r = { sez: sez || '', nome: f.name, tipo: f.type, byte: f.size, quando: Date.now(), pagina: 0, blob: f };
      dice(t('Salvo «' + f.name + '» (' + g.BSIGrandi.mb(f.size) + ')…', 'Saving “' + f.name + '” (' + g.BSIGrandi.mb(f.size) + ')…'));
      return g.BSIGrandi.spazio(f.size).then(function (s) { if (!s.ok) throw new Error('spazio'); return archivio.metti('file', r); }).then(function (id) { r.id = id; o.push(r); dice(''); }, function () { dice(t('Sul dispositivo non c’è spazio per conservare «' + f.name + '»: lo apro solo per ora.', 'There is no room on this device to keep “' + f.name + '”: opening it just for now.')); o.push(r); });
    }); }, Promise.resolve()).then(function () { return o; });
  }

  /* un «libro» ha n, disegna(i, larghezza) → nodo, testo(i), chiudi() */
  function libro(r) {
    var b = r.blob, no = r.nome || '';
    if (/pdf/i.test(r.tipo) || /\.pdf$/i.test(no)) return g.BSIGrandi.apri(b).then(function (doc) {
      var compito = null;
      return { n: doc.numPages, misure: function (i) { return doc.getPage(i + 1).then(function (p) { var v = p.getViewport({ scale: 1 }); return [v.width, v.height]; }); },
        disegna: function (i, w) { return doc.getPage(i + 1).then(function (p) { if (compito) try { compito.cancel(); } catch (e) { } var dpr = g.BSIRisoluzione ? g.BSIRisoluzione.dpr() : (g.devicePixelRatio || 1), v0 = p.getViewport({ scale: 1 }), sc = Math.min(w * dpr, 4000) / v0.width, v = p.getViewport({ scale: sc }), c = el('canvas', { width: Math.round(v.width), height: Math.round(v.height) }); c.style.width = w + 'px'; compito = p.render({ canvasContext: c.getContext('2d'), viewport: v }); return compito.promise.then(function () { return c; }); }); },
        testo: function (i) { return doc.getPage(i + 1).then(function (p) { return p.getTextContent(); }).then(function (tc) { var o = '', y = null; tc.items.forEach(function (it) { if (!it.str) return; var q = it.transform[5]; if (y != null && Math.abs(q - y) > 3) o += '\n'; else if (o) o += ' '; o += it.str; y = q; }); return o.replace(/[ \t]+/g, ' '); }); }, chiudi: function () { doc.destroy(); } };
    });
    if (/\.pptx$/i.test(no) || /presentationml/.test(r.tipo)) return g.BSIPptx.apri(b).then(function (P) {
      return { n: P.n, misure: function () { return Promise.resolve([P.larghezza, P.altezza]); }, testo: P.testo, chiudi: P.chiudi, mancanze: P.mancanze, note: P.note, transizione: P.transizione, passi: P.passi, fase: function (q, i, k, a) { P.fase(q.firstChild, i, k, a); },
        disegna: function (i, w) { return P.disegna(i).then(function (e) { var k = w / P.larghezza, q = el('div', { style: 'width:' + w + 'px;height:' + P.altezza * k + 'px;overflow:hidden' }); e.style.transformOrigin = '0 0'; e.style.transform = 'scale(' + k + ')'; q.appendChild(e); return q; }); } };
    });
    if (/^image\//.test(r.tipo) || /\.(png|jpe?g|webp|gif|bmp)$/i.test(no)) { var u = URL.createObjectURL(b), im = el('img', { alt: no }); im.src = u; return im.decode().then(function () { return { n: 1, misure: function () { return Promise.resolve([im.naturalWidth, im.naturalHeight]); }, disegna: function (i, w) { im.style.width = w + 'px'; return Promise.resolve(im); }, testo: function () { return Promise.resolve(''); }, chiudi: function () { URL.revokeObjectURL(u); }, foto: im }; }); }
    return Promise.reject(new Error(t('formato non riconosciuto', 'unknown format')));
  }
  function apriFile(r) {
    zitto(); rilascia(); var io = V; V.modo = 'file'; V.file = r; V.zoom = 1; if (V.bSez) V.bSez.setAttribute('aria-pressed', 'false'); V.bMie.setAttribute('aria-pressed', 'true'); V.avv.textContent = t('Apro ', 'Opening ') + r.nome + '…'; V.palco.textContent = ''; V.piede.textContent = '';
    return libro(r).then(function (lb) {
      if (V !== io || V.file !== r) { lb.chiudi(); return; } V.libro = lb; if (r.id && V.id) ricorda(r.id); comandi();
      bott(V.piede, '−', t('Riduci', 'Zoom out'), function () { V.zoom = Math.max(1, V.zoom / 1.4); pagina(V.i); }); bott(V.piede, '+', t('Ingrandisci', 'Zoom in'), function () { V.zoom = Math.min(5, V.zoom * 1.4); pagina(V.i); });
      if (g.BSIGrafia) bott(V.piede, t('✍️ Leggi la grafia', '✍️ Read handwriting'), null, function () { grafia(); });
      if (lb.fase) { V.bTutto = bott(V.piede, t('Mostra tutto', 'Show all'), t('Mostra subito tutti gli elementi della diapositiva', 'Show every element of the slide at once'), function () { var F = V.fasi; if (F) { F.k = F.n; lb.fase(F.nodo, F.i, F.k, false); conta(); } }); V.bTutto.hidden = true; } else V.bTutto = null;
      if (lb.note) { V.bNote = bott(V.piede, t('📝 Note', '📝 Notes'), t('Note del relatore', 'Speaker notes'), function () { V.vedeNote = !V.vedeNote; V.bNote.setAttribute('aria-pressed', String(V.vedeNote)); V.note.hidden = !V.vedeNote; }); V.bNote.hidden = true; V.note = el('div', { 'class': 'note', hidden: '' }); V.box.insertBefore(V.note, V.piede); } else V.bNote = null;
      mostra(Math.min(r.pagina || 0, lb.n - 1));
    }).catch(function (e) { if (V !== io) return; mie(); V.avv.textContent = '⚠ ' + t('Non sono riuscito ad aprire «', 'Could not open “') + r.nome + t('»: ', '”: ') + ((e && e.message) || e); });
  }
  function pagina(n) {
    var io = V, lb = V.libro, giro = ++V.giro; V.dire = null; if (V.file.id && V.file.pagina !== n) { V.file.pagina = n; archivio.metti('file', V.file).catch(function () { }); }
    return lb.misure(n).then(function (m) { var W = V.palco.clientWidth, H = V.palco.clientHeight, w = Math.min(W, H * m[0] / m[1]); if (w < W * 0.6 && W < 700) w = W; return lb.disegna(n, Math.max(120, Math.floor(w * V.zoom))); }).then(function (c) {
      if (V !== io || V.i !== n || giro !== V.giro && V.libro !== lb) return; var f = el('div', { 'class': 'foglio' }, [c]); var nuova = V.mostrata !== n; V.mostrata = n; V.palco.textContent = ''; V.palco.appendChild(f); if (nuova && lb.transizione && lb.transizione(n) && f.animate && !calmo()) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
      if (lb.passi) { var np = lb.passi(n), vec = V.fasi && V.fasi.i === n ? V.fasi.k : V.verso < 0 || V.suona ? np : 0; V.fasi = { i: n, n: np, k: vec, nodo: c }; lb.fase(c, n, vec, false); conta(); }
      if (lb.note && V.bNote) lb.note(n).then(function (s) { if (V !== io || V.i !== n || !V.bNote) return; V.bNote.hidden = !s; V.note.textContent = s; V.note.hidden = !s || !V.vedeNote; });
      var q = lb.mancanze ? lb.mancanze(n) : {}, k = Object.keys(q); V.avv.textContent = k.length ? t('In questa diapositiva non si vedono: ', 'Not shown on this slide: ') + k.map(function (x) { return q[x] + ' ' + x; }).join(', ') + t('. Nel PDF esportato ci sono.', '. An exported PDF has them.') : '';
    }).catch(function (e) { if (V === io && !/cancel/i.test(String(e && (e.name || e.message)))) V.avv.textContent = '⚠ ' + ((e && e.message) || e); });
  }
  /* la pagina, ad alta definizione, per il lettore di grafia */
  function grafia() {
    var lb = V.libro, n = V.i, f = V.file, sez = V.id; zitto();
    (lb.foto ? Promise.resolve(lb.foto) : lb.disegna(n, 1100)).then(function (c) { if (c.tagName !== 'CANVAS' && c.tagName !== 'IMG') { V.avv.textContent = t('Una diapositiva PowerPoint ha già il suo testo: usa ▶ per ascoltarla. Per la grafia servono un PDF o una foto.', 'A PowerPoint slide already has its text: use ▶ to hear it. Handwriting needs a PDF or a photo.'); return; } g.BSIGrafia.apri({ immagine: c, nome: f.nome + (lb.n > 1 ? ' · ' + (n + 1) : ''), sez: sez }); });
  }

  /* ── la voce che gira pagina ── */
  function suona() {
    if (!V || V.modo === 'elenco') return; var io = V, giro = ++V.giro, VO = g.BSISpectraVoce; V.suona = true; V.bPlay.textContent = '❚❚'; V.bPlay.setAttribute('aria-label', t('Ferma la lettura', 'Stop reading'));
    function vale() { return V === io && V.giro === giro && V.suona; }
    function dillo(nodo, testo) {
      if (nodo) { [].forEach.call(V.box.querySelectorAll('.ora'), function (x) { x.classList.remove('ora'); }); nodo.classList.add('ora'); try { nodo.scrollIntoView({ block: 'nearest', behavior: calmo() ? 'auto' : 'smooth' }); } catch (e) { } }
      var t0 = Date.now(), p; try { p = VO && VO.parla ? VO.parla(testo) : null; } catch (e) { }
      /* senza voce (o se tace subito) resta il tempo di leggere */
      return Promise.resolve(p).catch(function () { }).then(function () { var resta = Date.now() - t0 < 350 ? Math.max(900, testo.length * 55) : 180; return new Promise(function (ok) { io.timer = setTimeout(ok, resta); }); });
    }
    function giraPagina() {
      if (!vale()) return; var n = V.i, L = V.libro ? V.libro.testo(n).then(function (s) { return s.replace(/\s*\n\s*/g, '\n').split(/\n+/).join('. ').replace(/([.!?:;,])\. /g, '$1 '); }).then(function (s) { return s.trim() ? frasi(s).map(function (x) { return [null, x]; }) : null; }) : Promise.resolve(V.dire);
      L.then(function (R) {
        if (!vale()) return;
        if (!R) { zitto(); V.avv.textContent = t('Questa pagina è un’immagine: non ha testo da leggere. Prova «✍️ Leggi la grafia».', 'This page is an image: it has no text to read. Try “✍️ Read handwriting”.'); return; }
        return R.reduce(function (c, r) { return c.then(function () { if (vale()) return dillo(r[0], r[1]); }); }, Promise.resolve()).then(function () {
          if (!vale()) return; if (V.i >= totale() - 1) { zitto(); return; } var g2 = V.giro; mostra(V.i + 1); V.giro = giro; if (g2 !== giro) return; giraPagina(); });
      });
    }
    giraPagina();
  }

  /* ═══ 4. LE PORTE: il pulsante nelle sezioni, la teoria, la voce ═══ */
  function auto() { return legge(K_AUTO, '1') === '1'; }
  function haSlide(id) { return !!((g.BSITeoriaDati || {})[id] || g.BSICorsi && g.BSICorsi.PER[id] || g.BSIMaestri && g.BSIMaestri.per(id).length); }
  function pulsanti() {
    [].forEach.call(D.querySelectorAll('.section'), function (s) { if (s.offsetParent === null || !haSlide(s.id) || s.getBoundingClientRect().height < 40) return; var gia = s.querySelector('.bsiDP-avvia'); if (gia && gia.closest('.section') === s) return;
      stile(); var b = el('button', { type: 'button', 'class': 'bsiDP-avvia', testo: t('🖥 Slide', '🖥 Slides'), 'aria-label': t('Apri le slide di questa sezione', 'Open the slides of this section'), onclick: function () { apri(s.id); } }), te = s.querySelector('.bsiTE-avvia');
      if (te && te.closest('.section') === s) te.insertAdjacentElement('afterend', b); else { var ti = s.querySelector('.bsiFX-tit, .section-title'); if ((g.BSITeoriaDati || {})[s.id]) return; if (ti && ti.closest('.section') === s) ti.insertAdjacentElement('afterend', b); else s.insertBefore(b, s.firstChild); } });
  }
  /* ogni volta che si apre una teoria (dal pulsante, dall'indice o a voce) si aprono anche le slide; il testo resta sotto */
  D.addEventListener('bsi-teoria-aperta', function (e) { var id = e.detail && e.detail.id; if (id && auto()) setTimeout(function () { if (!V && D.getElementById('bsiTE')) apri(id); }, 30); });
  D.addEventListener('click', function () { setTimeout(pulsanti, 420); }, true);
  D.addEventListener('bsi-lingua', function () { [].forEach.call(D.querySelectorAll('.bsiDP-avvia'), function (b) { b.textContent = t('🖥 Slide', '🖥 Slides'); }); });
  var rz; g.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (V && V.libro) pagina(V.i); }, 250); });
  setInterval(function () { if (!D.hidden && !V) pulsanti(); }, 1700);

  g.BSISlide = { apri: apri, chiudi: chiudi, mazzo: mazzo, frasi: frasi, pagine: pagine, ha: haSlide, libro: libro, apriFile: apriFile, aggiungi: aggiungi, archivio: archivio, pulsanti: pulsanti, DB: DB, aperto: function () { return V && { id: V.id, i: V.i, n: V.modo === 'elenco' ? 0 : totale(), modo: V.modo, suona: V.suona }; } };
})(window);
