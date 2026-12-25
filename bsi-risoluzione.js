/* ═══════════════════════════════════════════════════════════════════════
   bsi-risoluzione.js — la risoluzione di tutte le animazioni (v266)
   BioSpecInfo · © Samuele Pio Provenzano

   Un solo punto decide quanti pixel disegnano tutte le tele, 2D e 3D. Dalla
   v266 il massimo è 8K (richiesta dell'autore: «qualità 8K per ogni
   animazione»). I modi, in ordine sul pulsante:

     · «8K» (predefinita) — supercampionamento spinto: 2× i pixel fisici
       dello schermo (fino a 6×), con un tetto di 7680 px sul lato lungo e
       7680×4320 pixel per tela; a schermo intero su un monitor 4K la scena
       si disegna a 8K e viene poi rimpicciolita, così i bordi sono
       perfettamente lisci;
     · «4K» — 1,5× i pixel fisici (fino a 4×), tetto 3840×2160;
     · «Nativa» — esattamente i pixel fisici dello schermo (fino a 4×);
     · «Risparmio» — 1×, per i telefoni lenti o la batteria scarica.

   Sicurezza: il lato di ogni tela 3D è limitato alla dimensione massima di
   texture della GPU (letta dai renderer, altrimenti 8192), così l'8K non
   lascia mai una tela nera su schede deboli. Le vecchie preferenze «ultra»
   restano valide e valgono «4K».

   FLUIDITÀ (v350): si parte sempre dal massimo del modo. Se i fotogrammi
   rallentano davvero (mediana sopra 26 ms) si disegna con meno pixel, un
   gradino alla volta, e mai sotto quelli fisici dello schermo (al più 2×);
   se un gradino non serve, perché il freno non sono i pixel, si torna su.
   In pausa la tela torna alla qualità piena. `bsi-fluida` = 0 la spegne.

   SCENE 3D (v350): i browser tengono aperte circa 16 grafiche 3D e poi
   spengono le più vecchie, che diventano nere. Qui si addormentano prima
   quelle che non si vedono, e si risvegliano quando tornano sullo schermo.

   BSIRisoluzione.dpr(larghezza, altezza) dà il rapporto; imposta(modo) lo
   cambia, lo ricorda e lo applica subito a tutti i renderer e alle tele 2D.
   ═══════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var CHIAVE = 'bsi-risoluzione';
  /* ogni modo: fattore sul DPR fisico, tetto DPR, lato massimo (px), pixel massimi (px²) */
  var DEF = {
    max8k:     { k: 2.0, max: 6, lato: 7680, pixel: 7680 * 4320 },
    ultra:     { k: 1.5, max: 4, lato: 3840, pixel: 3840 * 2160 },
    nativa:    { k: 1.0, max: 4, lato: 3840, pixel: 3840 * 2160 },
    risparmio: { k: 0.0, max: 1, lato: 2560, pixel: 2560 * 1440 }
  };
  var MODI = ['max8k', 'ultra', 'nativa', 'risparmio'];
  var NOMI = { max8k: ['8K', '8K'], ultra: ['4K', '4K'], nativa: ['Nativa', 'Native'], risparmio: ['Risparmio', 'Saver'] };
  var MAXTEX = 8192;   /* aggiornato dai renderer reali */
  function modo() { try { var m = g.localStorage.getItem(CHIAVE); if (m === 'ultra8k') m = 'max8k'; if (DEF[m]) return m; } catch (e) { } return 'max8k'; }
  function nativa() { return Math.max(1, +g.devicePixelRatio || 1); }
  /** il rapporto pixel/CSS da usare per una tela di w × h px CSS (le misure sono facoltative); pieno = senza l'adattamento */
  function dpr(w, h, pieno) {
    var d = DEF[modo()], n = nativa(), r = d.k === 0 ? 1 : Math.min(d.max, n * d.k);
    if (!pieno && FATT < 1) r = Math.max(Math.min(r, n, 2), r * FATT);
    if (w > 0 && h > 0) { r = Math.min(r, Math.max(1, Math.min(d.lato / Math.max(w, h), Math.sqrt(d.pixel / (w * h))))); r = Math.min(r, Math.max(1, MAXTEX / Math.max(w, h))); }
    return Math.round(r * 100) / 100;
  }
  /* ── la fluidità: un regolatore unico, perché il telefono è uno solo ── */
  var FATT = 1, GRADINI = [1, 0.7, 0.5, 0.34], gr = 0, camp = [], somma = 0, prima = 0, blocco = 0, salta = 30;
  function ora() { return g.performance ? g.performance.now() : Date.now(); }
  function fluida() { try { return g.localStorage.getItem('bsi-fluida') !== '0'; } catch (e) { return true; } }
  /** ogni animazione dice quanto è durato il suo fotogramma (ms) */
  function fotogramma(ms) {
    if (!(ms > 2) || ms > 1500 || g.document.hidden) return; if (salta > 0) { salta -= Math.max(1, ms / 33); return; }
    /* 45 fotogrammi, o due secondi e mezzo: chi è lentissimo non deve aspettare di più */
    camp.push(ms); somma += ms; if (camp.length < 45 && !(somma > 2500 && camp.length > 4)) return; var m = camp.sort(function (a, b) { return a - b; })[camp.length >> 1]; camp = []; somma = 0; if (!fluida() || modo() === 'risparmio' || ora() < blocco) return;
    if (prima) { var serve = m < prima * 0.9; prima = 0; if (!serve) { gr--; FATT = GRADINI[gr]; blocco = ora() + 600000; salta = 20; applica(); return; } }
    if (m > 26 && gr < GRADINI.length - 1 && dpr() > Math.min(nativa(), 2) + 0.01) { prima = m; gr++; FATT = GRADINI[gr]; salta = 20; applica(); }
  }
  function azzera() { gr = 0; FATT = 1; prima = 0; camp = []; somma = 0; blocco = 0; salta = 30; }
  function latoMax() { return DEF[modo()].lato; }
  /* i renderer three.js: si ricordano quando chiamano setPixelRatio, così un cambio di modo li aggiorna tutti */
  var renderer = [];
  function annota(r) { try { var m = r.capabilities && r.capabilities.maxTextureSize; if (m && m > 1024) MAXTEX = Math.min(16384, m); } catch (e) { } }
  function aggancia() {
    var T = g.THREE; if (!T || !T.WebGLRenderer || T.WebGLRenderer.__bsiRis) return !!(T && T.WebGLRenderer && T.WebGLRenderer.__bsiRis);
    var Orig = T.WebGLRenderer;
    function R(p) { var r = new Orig(p); annota(r); veglia(r); renderer.push(r); censimento(); if (renderer.length > 80) renderer = renderer.filter(function (x) { return !x.__dorme || x.domElement && x.domElement.isConnected; }); return r; }
    R.prototype = Orig.prototype; R.__bsiRis = true; Object.keys(Orig).forEach(function (k) { R[k] = Orig[k]; });
    try { T.WebGLRenderer = R; } catch (e) { return false; }
    try { if (T.Texture && (T.Texture.DEFAULT_ANISOTROPY || 1) < 16) T.Texture.DEFAULT_ANISOTROPY = 16; } catch (e) { }
    return true;
  }
  if (!aggancia()) {
    try { g.document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'SCRIPT') aggancia(); }, true); } catch (e) { }
    var k = 0, ti = setInterval(function () { if (aggancia() || ++k > 3600) clearInterval(ti); }, 1000);
  }
  /* ── le scene 3D: al massimo 8 sveglie ── */
  var SVEGLIE = 8;
  function siVede(c) { return !!(c && c.isConnected && c.offsetParent !== null); }
  function veglia(r) {
    var dis = r.render, chiudi = r.dispose, ult = 0, c = r.domElement;
    r.render = function () {
      if (r.__dorme) { if (!siVede(c)) return; sveglia(r); return; } if (r.__perso) return;
      var t0 = ora(); if (ult && t0 - ult > 3 && siVede(c)) fotogramma(t0 - ult); if (!ult || t0 - ult > 3) ult = t0; r.__uso = t0; return dis.apply(r, arguments);
    };
    if (chiudi) r.dispose = function () { renderer = renderer.filter(function (x) { return x !== r; }); return chiudi.apply(r, arguments); };
    if (c && c.addEventListener) { c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); r.__perso = true; if (!r.__dorme) setTimeout(function () { if (r.__perso && siVede(c)) try { r.forceContextRestore(); } catch (x) { } }, 1200); }); c.addEventListener('webglcontextrestored', function () { r.__perso = r.__dorme = false; ult = 0; try { r.setSize(c.clientWidth || c.width, c.clientHeight || c.height, false); } catch (x) { } }); }
  }
  function sveglia(r) { r.__dorme = false; try { r.forceContextRestore(); } catch (e) { } censimento(); }
  function censimento() {
    var S = renderer.filter(function (r) { return !r.__dorme && !r.__perso; }); if (S.length <= SVEGLIE) return 0; var n = 0;
    S.filter(function (r) { return !siVede(r.domElement) && ora() - (r.__uso || 0) > 1500; }).sort(function (a, b) { return (a.__uso || 0) - (b.__uso || 0); }).slice(0, S.length - SVEGLIE).forEach(function (r) { r.__dorme = true; n++; try { r.forceContextLoss(); } catch (e) { r.__dorme = false; } }); return n;
  }
  if (g.setInterval && g.document && g.document.addEventListener) setInterval(function () { if (renderer.length > SVEGLIE) censimento(); }, 4000);
  function applica() {
    renderer.forEach(function (r) {
      try { annota(r); if (!r.domElement || !r.domElement.isConnected || r.__bsiFisso) return; var c = r.domElement, w = c.clientWidth, h = c.clientHeight; if (w && h) { r.setPixelRatio(dpr(w, h)); r.setSize(w, h, false); } } catch (e) { }
    });
    try { g.dispatchEvent(new Event('resize')); g.dispatchEvent(new CustomEvent('bsi-risoluzione', { detail: { modo: modo(), dpr: dpr() } })); } catch (e) { }
  }
  function imposta(m) { if (m === 'ultra8k') m = 'max8k'; if (!DEF[m]) return modo(); try { g.localStorage.setItem(CHIAVE, m); } catch (e) { } azzera(); applica(); return m; }
  function prossimo() { return imposta(MODI[(MODI.indexOf(modo()) + 1) % MODI.length]); }
  function nome(m) { var l = (g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() === 'en') ? 1 : 0; return NOMI[m || modo()][l]; }
  /** una foto PNG alla massima risoluzione del modo (8K per impostazione) di un renderer: disegna(r) fa il render; torna il dataURL */
  function fotoAlta(r, disegna) {
    var c = r.domElement, w = c.clientWidth || c.width, h = c.clientHeight || c.height, pr = r.getPixelRatio(), lato = Math.min(latoMax(), MAXTEX), k = lato / Math.max(w, h);
    r.setPixelRatio(k); r.setSize(w, h, false); disegna(r); var url = c.toDataURL('image/png');
    r.setPixelRatio(pr); r.setSize(w, h, false); disegna(r); return url;
  }
  g.BSIRisoluzione = { fotogramma: fotogramma, fattore: function () { return FATT; }, azzera: azzera, scene: function () { return { tutte: renderer.length, sveglie: renderer.filter(function (r) { return !r.__dorme && !r.__perso; }).length }; }, censimento: censimento, aggancia: aggancia, dpr: dpr, modo: modo, imposta: imposta, prossimo: prossimo, nome: nome, nativa: nativa, applica: applica, fotoAlta: fotoAlta, foto4K: fotoAlta, foto8K: fotoAlta, latoMax: latoMax, MODI: MODI, maxTex: function () { return MAXTEX; }, renderer: function () { return renderer.slice(); } };
})(typeof window !== 'undefined' ? window : globalThis);
