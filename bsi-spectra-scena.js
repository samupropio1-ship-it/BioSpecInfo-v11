/* ════════════════════════════════════════════════════════════════════════════
   bsi-spectra-scena.js — 🧊 SPECTRA NON È PIÙ UNA SFERA: È LA SCENA 3D DELL'ARGOMENTO (v362)

   Si apre una sezione, la sfera scoppia e al suo posto c'è la simulazione 3D di quella sezione: solida,
   illuminata, con ombre e modello che gira davvero (le 132 scene «Dal vero» di bsi-vive-3d.js).
     · nella figura grande la scena occupa tutto il riquadro: si gira con le dita, si filma, va a tutto schermo;
       dove l'ologramma a destra segue la lezione («Esplora», ologramma interattivo) sta a sinistra;
     · nel pallino c'è la stessa scena in piccolo. Quando la figura è sullo schermo il disegno è uno solo e il
       pallino ne riceve una copia: mai due volte lo stesso lavoro.
   L'area con l'assistente si apre dal pallino: lì Spectra resta l'argomento da cui si arriva.
   Se una frase nomina una scoperta che ha la sua scena, Spectra diventa quella finché ne parla.

   Una scena sola alla volta: quella vecchia si spegne e restituisce la memoria della scheda grafica.
   Senza una scheda grafica vera restano le particelle di bsi-spectra-abito.js.
   In Risparmio e con «riduci movimento» il pallino mostra la scena ferma.

   API: BSISpectraScena.di(sezione) → id della scena · .ora() → { id, dove, S } · .mostra(id) → Promise · .parla(id, secondi)
   ════════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, A = g.BSISpectraAbito, Z = g.BSISpectraSezioni, V = g.BSIVive, SC = g.BSIScoperte, L3 = g.BSILab3D, F = g.BSIFisica; if (!D || !A || !Z || !V || !V.tre || !SC || !L3 || !F) return;
  var calmo = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches, LATO = 160;
  function fermo() { return calmo || !!(g.BSIRisoluzione && g.BSIRisoluzione.modo && g.BSIRisoluzione.modo() === 'risparmio'); }

  /* ── quale scena per quale sezione ── */
  /* le sezioni di servizio non hanno una scena propria: qui quella che racconta meglio a che cosa servono */
  var ALTRE = { sdashboard: 'rutherford', scfgraf: 'boltzmann', srisolutori: 'galileo', stheory: 'lavoisier', sguida: 'keplero', serrori: 'pasteur', scentroweb: 'hubble', sarticoli: 'franklin', sai: 'turing', smaestri: 'curie', soltre: 'interstellar', sartvivi: 'jinek', smap: 'eulero', smateriali: 'cristallo', snotes: 'memoria', sfilemanager: 'shannon', sstats: 'gauss', slingua: 'shannon', slinguaggi: 'turing', sdiagrammi: 'feynman', srisorse: 'archimede', svocelive: 'hertz' }, SCELTE = null;
  /* dove più scene andrebbero bene, quella che è l'argomento della sezione */
  var GIUSTE = { scentrorganica: 'kekule', smol: 'kroto', scostruttore: 'kekule', ssimm: 'simmetria', sinorganica: 'werner', scristalli: 'cristallo', sfissolido: 'cristallo', sfismateriali: 'cristallo', scentrobiochimica: 'krebs', squizmet: 'krebs', sstruct: 'pauling', s3dpro: 'anfinsen', smacro3d: 'franklin', sbiolab3d: 'boyer', sqm: 'young', sschrod: 'schrodinger', sorbitali: 'bohr', squantum: 'heisenberg', sfotosup: 'fotoelettrico', sfislaser: 'planck', sfispart: 'dirac', snucleare: 'meitner', sglyc: 'krebs', sdinmol: 'boltzmann', sthermoadv: 'clausius', sfistermo: 'kelvin',
    sfisem: 'maxwell', sfisonde: 'young', sfisrel: 'michelson', stempo: 'orologio', scosmo: 'penzias', suniverso: 'hubble', sfisastro: 'bethe', sastrospaccato: 'chandrasekhar', sastrobh: 'interstellar', sastrowh: 'thorne', solografia: 'hawking', sastroelio: 'eddington', sastronasa: 'hubble', sastrocosmo: 'penzias', sanalesame: 'leibniz', smatnoneucl: 'riemann' };
  function scelte() {
    if (SCELTE) return SCELTE; var uso = {}, visto = {}, ordine = [], prec = null; SCELTE = {};
    [].map.call(D.querySelectorAll('.nav-btn[data-s]'), function (b) { return b.dataset.s; }).concat(Object.keys(Z.MAPPA)).forEach(function (s) { if (Z.MAPPA[s] && !visto[s]) { visto[s] = 1; ordine.push(s); } });
    ordine.forEach(function (s) { var L = V.per(s).map(function (x) { return x.id; }).filter(function (id) { return V.TRE[id]; }), m = null, u = Infinity; if (GIUSTE[s] && V.TRE[GIUSTE[s]]) L = [GIUSTE[s]]; else if (!L.length && ALTRE[s]) L = [ALTRE[s]]; L.forEach(function (id) { var v = (uso[id] || 0) + (id === prec ? 100 : 0); if (v < u) { u = v; m = id; } }); if (m) { SCELTE[s] = prec = m; uso[m] = (uso[m] || 0) + 1; } });
    return SCELTE;
  }
  function di(s) { return scelte()[s] || null; }

  /* ── c'è una scheda grafica vera? ── */
  var puo = null;
  function scheda() {
    if (puo !== null) return puo || !!g.BSI_SCENA_PIENA; try { var c = D.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'), ex = gl && gl.getExtension('WEBGL_debug_renderer_info'); puo = !!gl && !(ex && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL))); var p = gl && gl.getExtension('WEBGL_lose_context'); if (p) p.loseContext(); } catch (e) { puo = false; }
    return puo || !!g.BSI_SCENA_PIENA;
  }

  var CSS = '.bsiSN{position:absolute;overflow:hidden;opacity:0;transform:scale(.3) rotate(-14deg);transition:transform .95s cubic-bezier(.2,.9,.25,1),opacity .6s}.bsiSN.su{opacity:1;transform:none}.bsiSN.via{opacity:0;transform:scale(1.7);filter:blur(5px);transition:transform .7s ease-in,opacity .6s,filter .7s;pointer-events:none}' +
    '.bsiSN .bsiV3{position:absolute;inset:0;margin:0;padding:0}.bsiSN .bsiV3>.fonte{display:none}.bsiSN .bsi3d-box{position:absolute;inset:0;border:0;border-radius:0;background:none}.bsiSN .bsi3d-box:not(:fullscreen) .bsi3d-tela{width:100%!important;height:100%!important}.bsiSN .bsiSN-modello{position:absolute;left:-9999px;top:0;width:300px;height:300px;overflow:hidden;visibility:hidden}' +
    '.bsiSN.fig .bsi3d-tela{touch-action:pan-y}.bsiSN.fig .bsi3d-box:not(:fullscreen) .bsi3d-barra{top:8px;left:8px;right:auto}.bsiSN.fig .bsi3d-dida{left:12px;right:12px;bottom:28px;font:600 13px/1.35 system-ui}' +
    '.bsiSN.fig.meta .bsi3d-barra,.bsiSN.fig.meta .bsi3d-dida{display:none}.bsiSN.pal{inset:0;border-radius:50%;pointer-events:none}.bsiSN.pal .bsi3d-barra,.bsiSN.pal .bsi3d-dida{display:none}' +
    '#bsiMO .bsiSN.palco{position:absolute;display:block;inset:0;padding:0;pointer-events:auto}#bsiMO .bsiSN.palco.via{pointer-events:none}.bsiSN.palco .bsi3d-tela{touch-action:none}.bsiSN.palco .bsi3d-dida{display:none}#bsiMO .bsiSN.palco .bsi3d-box:not(:fullscreen) .bsi3d-barra{top:var(--su,64px);left:12px;right:auto}#bsiMO.vero>canvas{visibility:hidden}' +
    '.bsiSF>canvas{transition:transform .9s,opacity .7s,filter .9s}.bsiSF.bsiSN-si>canvas{transform:scale(1.8);opacity:0;filter:blur(7px)}.bsiSF.bsiSN-meta>canvas{transform:none;opacity:1;filter:none}@media (prefers-reduced-motion:reduce){.bsiSN,.bsiSN.via,.bsiSF>canvas{transition:none}}@media print{.bsiSN{display:none}}';

  var C = null, turno = 0, sezione = null, tema = null, voceT = 0, coda = 0;   /* C: la scena di adesso { id, casa, s, h, S, dove } */
  function figura() { var f = g.BSISpectraFigura && g.BSISpectraFigura.figura; return f && f.ren && f.box && f.box.isConnected && f.box.offsetParent ? f : null; }
  function mezza(f) { var p = f.box.parentElement; return !!(f.olo && f.olo.fisso) || !!f.box.closest('#bsi-olo-ov,[id^="sespl"]') || !p; }

  /* dove sta la scena: nella figura se si vede, altrimenti nel pallino */
  function colloca() {
    if (!C || !C.S || palchi) return; var f = figura(), pal = D.getElementById('bsiJV-fab'), casa = C.casa, dove = f ? 'fig' : 'pal', padre = f ? f.box : pal; if (!padre) return; if (C.S._film || D.fullscreenElement === C.S.box) return;
    if (casa.parentNode !== padre || C.dove !== dove) {
      C.dove = dove; if (f) f.box.insertBefore(casa, f.ren.domElement.nextSibling); else pal.appendChild(casa); casa.classList.toggle('fig', !!f); casa.classList.toggle('pal', !f); casa.inert = !f; if (f) casa.removeAttribute('aria-hidden'); else casa.setAttribute('aria-hidden', 'true');
      C.misura = ''; C.nata = g.performance.now(); C.S.visibile = true;
    }
    var m = 'pal'; if (f) { var c = f.ren.domElement, w = c.offsetWidth, h = c.offsetHeight; if (mezza(f)) w = Math.round(w * 0.56); m = [c.offsetTop, w, h].join(); if (m !== C.misura) casa.style.cssText = 'left:0;top:' + c.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px'; f.box.classList.toggle('bsiSN-meta', mezza(f)); casa.classList.toggle('meta', mezza(f)); } else casa.style.cssText = '';
    if (m !== C.misura) { C.misura = m; C.S.adatta(); }
    C.S.sporca = true; C.S.avvia(); lascia();
  }
  /* mentre Spectra parla di una cosa che non ha una scena, si fa da parte e lascia il posto alle particelle */
  function lascia() { var f = figura(), S = f && f.spectra, altro = !!(S && S.formaVuole && !voceT); if (f) { f.box.classList.toggle('bsiSN-si', !!(C && C.S && C.dove === 'fig' && !altro && C.casa.classList.contains('su'))); if (!f.box.classList.contains('bsiSN-si') || mezza(f)) f.nascosta = 0; else if (!f.nascosta) f.nascosta = g.performance.now(); if (S && S.eclissi) S.eclissi(f.box.classList.contains('bsiSN-si')); } if (C && C.pronta) C.casa.classList.toggle('su', !(altro && C.dove === 'fig')); }

  function nome(id) { var FF = !V.TRE[id] && g.BSISpectraMorfosi && g.BSISpectraMorfosi.FORME[id]; if (FF) return F.tt(FF.nome); var e = (g.BSISpectraDiventa.scene() || []).filter(function (x) { return x.id === id; })[0]; return e ? e.chi || F.tt(e.nome) : id; }

  /** una scena montata qui: stesse funzioni di sempre, ma la misura la decide il posto in cui sta */
  function addestra(c, palco) {
    var S = c.S, T = S.T, prima = S.adatta, dis = S.disegna, ultimo = 0, conta = 0; S.ren.__bsiFisso = true;
    S.adatta = function () {
      if (S._film || D.fullscreenElement === S.box) { S.cam.fov = 42; if (S.cam.view) S.cam.clearViewOffset(); return prima.call(S); } if (palco) return palco(S); var fig = c.dove === 'fig', w = fig ? c.casa.clientWidth : LATO, h = fig ? c.casa.clientHeight : LATO; if (!w || !h) return;
      var pr = fig ? (g.BSIRisoluzione ? g.BSIRisoluzione.dpr(w, h) : 1) : 1.25; S.ren.setPixelRatio(pr); S.ren.setSize(w, h, false); S.cam.aspect = w / h;
      /* le scene sono inquadrate per un riquadro largo: se è stretto si apre l'obiettivo finché i lati rientrano */
      var zoom = fig ? Math.max(1, 1.3 / S.cam.aspect) : 0.8;   /* nel pallino ci si avvicina: conta il soggetto */ S.cam.fov = Math.min(74, 2 * Math.atan(Math.tan(21 * Math.PI / 180) * zoom) * 180 / Math.PI); S.cam.updateProjectionMatrix(); S.sporca = true; ultimo = 0;   /* cambiare misura svuota la tela: il prossimo disegno non si salta */ S.avvia();
    };
    S.disegna = function () {
      if (c.dove === 'pal' && !S._film) { var o = g.performance.now(); if (Math.abs(o - ultimo) < 45) return; ultimo = o; if (fermo() && o - c.nata > 1200) S.visibile = false; }   /* venti immagini al secondo bastano a 58 px */
      dis.apply(S, arguments);
      if (c === C && c.dove === 'fig' && !S._film && conta++ % 3 === 0) copia(S.ren.domElement);
    };
    void T;
  }
  function copia(da) { var t2 = A.tela(), q = t2 && t2.getContext('2d'); if (!q || !da.width) return; var l = Math.min(da.width, da.height), W = t2.width; q.clearRect(0, 0, W, W); q.drawImage(da, (da.width - l) / 2, (da.height - l) / 2, l, l, 0, 0, W, W); }

  function togli(c) {
    if (!c) return; c.casa.classList.remove('su'); c.casa.classList.add('via'); c.casa.inert = true;
    setTimeout(function () { try { if (c.s && c.s.ctl && c.s.ctl.ferma) c.s.ctl.ferma(); } catch (e) { } var r = c.S && c.S.ren; try { c.h.spegni(); } catch (e) { } if (r) try { r.forceContextLoss(); } catch (e) { } c.casa.remove(); }, calmo ? 0 : 750);
  }
  /** Spectra diventa la scena `id` */
  function mostra(id) {
    if (C && C.id === id) { colloca(); return C.attesa; } if (!cePer(id) || !scheda()) return Promise.resolve(false); var vecchia = C, mio = ++turno;
    var c = nasci(id, function () { return mio === turno && !palchi; }, null, function (c) { C = c; togli(vecchia); colloca(); }, function (c) { lascia(); A.dichiara(nome(id)); try { D.dispatchEvent(new CustomEvent('bsi-spectra-scena', { detail: { id: id, dove: c.dove } })); } catch (e) { } });
    return c ? c.attesa : Promise.resolve(false);
  }
  /* una scoperta («Dal vero») oppure una forma dello spettacolo, costruita da bsi-spectra-solidi.js */
  function cePer(id) { var B = g.BSISpectraSolidi; return !!(V.TRE[id] || (B && B.puo(id))); }
  /** costruisce la scena `id` fuori vista; quando è pronta la consegna a `pronta`, la accende e chiama `poi` */
  function nasci(id, vale, palco, pronta, poi) {
    var B = g.BSISpectraSolidi, sc = B && B.scenaDi(id), fa = null; if (sc) id = sc; else if (!V.TRE[id]) fa = B && B.costruisci(id);
    if (!D.getElementById('bsiSN-stile')) { var st = D.createElement('style'); st.id = 'bsiSN-stile'; st.textContent = CSS; D.head.appendChild(st); }
    var casa = D.createElement('div'), mod = D.createElement('div'), d = D.createElement('div'), c = { id: id, casa: casa, dove: null }; casa.className = 'bsiSN'; mod.className = 'bsiSN-modello'; mod.setAttribute('aria-hidden', 'true'); mod.inert = true;
    /* si costruisce fuori vista: la scena di prima resta finché quella nuova non è pronta */
    var fuori = D.createElement('div'); fuori.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:320px;overflow:hidden'; fuori.appendChild(casa); casa.style.cssText = 'left:0;top:0;width:320px;height:320px'; D.body.appendChild(fuori); mod.appendChild(d); casa.appendChild(mod);
    try { c.s = fa ? { nome: g.BSISpectraMorfosi.FORME[id].nome, t: 0 } : SC.monta(V.SCENE[id] || id, d); var perno = D.createElement('div'); casa.insertBefore(perno, mod); c.h = V.tre(id, c.s, perno, fa); perno.remove(); } catch (e) { fuori.remove(); return null; } if (!c.h) { fuori.remove(); return null; }
    c.attesa = new Promise(function (ok) {
      var n = 0; (function aspetta() {
        if (!vale()) { togli(c); setTimeout(function () { fuori.remove(); }, 800); return ok(false); }
        if (c.h.S && c.h.S.fotogrammi.length) { c.S = c.h.S; addestra(c, palco); c.pronta = true; pronta(c); fuori.remove(); void casa.offsetWidth; casa.classList.add('su'); if (poi) poi(c); return ok(id); }
        if (++n > 300 || !casa.querySelector('.bsiV3')) { togli(c); fuori.remove(); return ok(false); } setTimeout(aspetta, 40);
      })();
    }); return c;
  }
  /* ── il palco: la stessa materia a tutto schermo, per «✨ Spectra 3D» ── */
  var palchi = 0;
  /** palco(padre, prima, spazio): spazio() → { w, h, su, giu } dice quanto coprono i tasti in alto e il pannello in basso */
  function palco(padre, prima, spazio) {
    if (!scheda() || !g.BSISpectraSolidi) return null; if (!D.getElementById('bsiSN-stile')) { var st = D.createElement('style'); st.id = 'bsiSN-stile'; st.textContent = CSS; D.head.appendChild(st); }
    var P = null, giro = 0, vivo = true; palchi++; g.BSISpectraSolidi.aperto = true; if (C && C.S) C.S.visibile = false;   /* una scena sola per volta: quella del pallino aspetta */
    function adatta(S) { var q = spazio(), pr = g.BSIRisoluzione ? g.BSIRisoluzione.dpr(q.w, q.h) : 1, chi = [q.w, q.h, q.su, q.giu, pr].join(); if (S._palco === chi && S.cam.view && S.cam.view.enabled) return; S._palco = chi; var li = Math.max(150, q.h - q.su - q.giu), k = Math.max(1, 1.3 * li / q.w) * q.h / li; S.ren.setPixelRatio(pr); S.ren.setSize(q.w, q.h, false); S.cam.aspect = q.w / q.h; S.cam.fov = Math.min(118, 2 * Math.atan(Math.tan(21 * Math.PI / 180) * k) * 180 / Math.PI); S.cam.setViewOffset(q.w, q.h, 0, (q.giu - q.su) / 2, q.w, q.h); S.cam.updateProjectionMatrix(); S.box.style.setProperty('--su', (q.su - 46) + 'px'); S.sporca = true; if (S.fotogrammi.length) S.disegna();   /* cambiare misura cancella l'immagine: si ridisegna subito, niente lampo nero */ S.avvia(); }
    return {
      mostra: function (id) { if (!vivo) return Promise.resolve(false); if (P && P.chiave === id) return P.attesa; var mio = ++giro, v = P, c = nasci(id, function () { return vivo && mio === giro; }, adatta, function (c) { P = c; c.dove = 'palco'; c.chiave = id; togli(v); c.casa.style.cssText = ''; c.casa.classList.add('palco'); padre.insertBefore(c.casa, prima); c.S.visibile = true; c.S.adatta(); }, null); return c ? c.attesa : Promise.resolve(false); },
      misura: function () { if (P && P.S) P.S.adatta(); }, ora: function () { return P; },
      spegni: function () { if (!vivo) return; vivo = false; togli(P); P = null; palchi--; g.BSISpectraSolidi.aperto = palchi > 0; if (!palchi && C && C.S) { C.S.visibile = true; colloca(); } }
    };
  }
  /* l'argomento che resta quando si apre l'area con l'assistente */
  function argomento(s) { return /^sarea(chim|fis|mat)$/.test(s) && tema ? tema : s; }
  function segui(s) { if (!s) return; if (!/^sarea/.test(s)) tema = s; sezione = s; voceT = 0; clearTimeout(coda); coda = setTimeout(function () { var id = di(argomento(s)); if (id) mostra(id); }, 380); }
  function parla(id, sec) { if (!cePer(id) || !scheda()) return false; voceT = 1; clearTimeout(parla._t); mostra(id); parla._t = setTimeout(function () { voceT = 0; var z = di(argomento(sezione)); if (z) mostra(z); }, (sec || 12) * 1000); return true; }

  function avvia() {
    D.addEventListener('bsi-spectra-abito', function (e) { if (e.detail && e.detail.sez !== sezione) segui(e.detail.sez); });
    setInterval(function () { if (!D.hidden && C) colloca(); }, 500); g.addEventListener('resize', function () { if (C) { C.misura = ''; colloca(); } });
    D.addEventListener('bsi-lingua', function () { if (C) A.dichiara(nome(C.id), true); });
    var o = A.ora(); if (o && o.sez) segui(o.sez);
  }
  g.BSISpectraScena = { di: di, scelte: scelte, possibile: scheda, nome: nome, mostra: mostra, palco: palco, cePer: cePer, parla: parla, colloca: colloca, attiva: function () { return !!(C && C.pronta); }, ora: function () { return C ? { id: C.id, dove: C.dove, S: C.S, casa: C.casa } : null; }, sezione: function () { return sezione; } };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', avvia); else avvia();
})(typeof window !== 'undefined' ? window : globalThis);
