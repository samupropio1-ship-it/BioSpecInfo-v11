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
  /* (v375) sul telefono non si disegna più di quanto lo schermo mostra: il doppio dei pixel non si vede e fa scattare tutto. Le foto e i film restano alla misura del modo */
  function tasca() { try { return !!(g.matchMedia && g.matchMedia('(pointer: coarse)').matches) && Math.min(g.screen ? g.screen.width : 9999, g.screen ? g.screen.height : 9999) < 900; } catch (e) { return false; } }
  /** il rapporto pixel/CSS da usare per una tela di w × h px CSS (le misure sono facoltative); pieno = senza l'adattamento */
  var FORZA = 0;   /* bsi-film.js: durante la ripresa le tele 2D si disegnano alla misura del film */
  function dpr(w, h, pieno) {
    if (FORZA && !(w > 0)) return FORZA;
    var d = DEF[modo()], n = nativa(), r = d.k === 0 ? 1 : Math.min(d.max, n * d.k); if (tasca()) r = Math.min(r, n);
    if (!pieno) vivo();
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
    if (!(ms > 2) || ms > 1500 || g.document.hidden || g.BSI_RIPRESA) return; if (salta > 0) { salta -= Math.max(1, ms / 33); return; }
    /* 45 fotogrammi, o due secondi e mezzo: chi è lentissimo non deve aspettare di più */
    camp.push(ms); somma += ms; if (camp.length < 45 && !(somma > 2500 && camp.length > 4)) return; var m = camp.sort(function (a, b) { return a - b; })[camp.length >> 1]; camp = []; somma = 0; if (!fluida() || modo() === 'risparmio' || ora() < blocco) return;
    if (prima) { var serve = m < prima * 0.9; prima = 0; if (!serve) { gr--; FATT = GRADINI[gr]; blocco = ora() + 600000; salta = 20; applica(); return; } }
    if (m > 26 && gr < GRADINI.length - 1 && dpr() > Math.min(nativa(), 2) + 0.01) { prima = m; gr++; FATT = GRADINI[gr]; salta = 20; applica(); }
  }
  /* chi misura: un osservatore solo. Ogni disegno (2D quando chiede il rapporto, 3D quando rende) dice «sono vivo»;
     si contano gli intervalli fra due fotogrammi consecutivi in cui qualcuno ha disegnato. Così vale anche per le
     animazioni con un ciclo proprio, e due scene insieme non si contano due volte */
  var segno = 0, osserva = false, ultimo = 0, vuoti = 0;
  function vivo() { segno++; if (osserva || !g.requestAnimationFrame) return; osserva = true; ultimo = 0; vuoti = 0; segno = 0; g.requestAnimationFrame(guarda); }
  function guarda(t) {
    if (segno) { if (ultimo) fotogramma(t - ultimo); ultimo = t; vuoti = 0; } else { ultimo = 0; if (++vuoti > 20) { osserva = false; return; } }
    segno = 0; g.requestAnimationFrame(guarda);
  }
  /** prepara la tela alla misura giusta: la ricrea solo se cambia, altrimenti la ripulisce (ricrearla a ogni fotogramma costa molto) */
  function misura(c, w, h) {
    w = Math.round(w); h = Math.round(h); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return; }
    var q = c.getContext('2d'); if (q.reset) { q.reset(); return; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.setLineDash([]); q.shadowBlur = 0; q.lineWidth = 1; q.lineCap = 'butt'; q.lineJoin = 'miter'; q.textAlign = 'start'; q.textBaseline = 'alphabetic'; q.clearRect(0, 0, w, h);
  }
  function azzera() { gr = 0; FATT = 1; prima = 0; camp = []; somma = 0; blocco = 0; salta = 30; }
  function latoMax() { return DEF[modo()].lato; }
  /* i renderer three.js: si ricordano quando chiamano setPixelRatio, così un cambio di modo li aggiorna tutti */
  var renderer = [];
  function annota(r) { try { var m = r.capabilities && r.capabilities.maxTextureSize; if (m && m > 1024) MAXTEX = Math.min(16384, m); } catch (e) { } }
  /* PIGMENTI (v376). Nessuna vernice, tessuto o plastica riflette un solo colore puro: nei materiali illuminati i colori
     troppo accesi si riportano verso la saturazione e la riflettanza delle cose vere. Le tinte restano quelle, e restano
     distinguibili; grigi e legno quasi non cambiano. Non tocca ciò che fa luce da sé né i pianeti, che hanno un disegno proprio. */
  function pigmenti(T) {
    var C = T.ShaderChunk; if (!C || !C.color_fragment || C.__pigmenti) return; C.__pigmenti = true;
    C.color_fragment += '\n#if defined( STANDARD ) || defined( PHONG )\n{ vec3 pc = clamp(diffuseColor.rgb, 0., 1.); float pa = max(pc.r, max(pc.g, pc.b)), pb = min(pc.r, min(pc.g, pc.b)), ps = pa > 0. ? 1. - pb/pa : 0.; pc = mix(vec3(dot(pc, vec3(.299, .587, .114))), pc, mix(1., .62, smoothstep(.42, .95, ps)*smoothstep(.12, .5, pa))); diffuseColor.rgb = .03 + pc*.89; }\n#endif\n';
    /* i punti di WebGL nascono quadrati: una stella o una particella è tonda */
    if (C.map_particle_fragment) C.map_particle_fragment += '\n#if !defined( USE_MAP ) && !defined( USE_ALPHAMAP )\n{ vec2 pq = gl_PointCoord - .5; if (dot(pq, pq) > .25) discard; }\n#endif\n';
  }
  function aggancia() {
    var T = g.THREE; if (!T || !T.WebGLRenderer || T.WebGLRenderer.__bsiRis) return !!(T && T.WebGLRenderer && T.WebGLRenderer.__bsiRis);
    pigmenti(T); var Orig = T.WebGLRenderer;
    function R(p) { var r = new Orig(p); annota(r); veglia(r, T); trasparenti(r, T); renderer.push(r); censimento(); if (renderer.length > 80) renderer = renderer.filter(function (x) { return !x.__dorme || x.domElement && x.domElement.isConnected; }); return r; }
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
  function siVede(c) { return !!(c && c.isConnected && c.getClientRects().length); }
  /** rinasce(r, f): quando la grafica torna dopo essere stata tolta, ciò che era stato disegnato dentro la scheda grafica (riflessi dello
      studio, ritratti di galassie…) non c'è più. f lo rifà, prima che la scena si ridisegni (v376) */
  function rinasce(r, f) { (r.__dopo = r.__dopo || []).push(f); }
  function veglia(r, T) {
    /* appena nata una scena non è ancora nella pagina: conta come usata adesso, e non può dormire finché non si è vista almeno una volta */
    var dis = r.render, chiudi = r.dispose, c = r.domElement, ultima = null; r.__uso = ora(); try { r.extensions.get('WEBGL_lose_context'); /* chiesta adesso: a grafica persa non la si ottiene più, e non si può riaccendere */ } catch (e) { }
    r.render = function () {
      if (r.__dorme) { if (!siVede(c)) return; sveglia(r); return; } if (r.__perso) return;
      /* il browser può togliere la grafica prima di avvisare: compilare in quel momento darebbe errore */
      try { if (r.getContext().isContextLost()) return; } catch (e) { }
      if (siVede(c)) { vivo(); r.__visto = true; } r.__uso = ora(); if (!r.getRenderTarget()) ultima = [arguments[0], arguments[1]]; try { return dis.apply(r, arguments); } catch (e) { /* la grafica può sparire a metà disegno: non è un errore della scena, al ritorno si ridisegna */ var via = false; try { via = r.getContext().isContextLost(); } catch (x) { } if (!via) throw e; }
    };
    if (chiudi) r.dispose = function () { renderer = renderer.filter(function (x) { return x !== r; }); return chiudi.apply(r, arguments); };
    if (c && c.addEventListener) { var sfondo = null; c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); r.__perso = true; /* three.js al ritorno dimentica il colore di fondo: le scene risvegliate diventavano nere */ try { sfondo = [r.getClearColor(new T.Color()).clone(), r.getClearAlpha()]; } catch (x) { } if (!r.__dorme) setTimeout(function () { if (r.__perso && siVede(c)) try { r.forceContextRestore(); } catch (x) { } }, 1200); }); c.addEventListener('webglcontextrestored', function () { r.__perso = r.__dorme = false; try { if (sfondo) r.setClearColor(sfondo[0], sfondo[1]); } catch (x) { } (r.__dopo || []).slice().forEach(function (f) { try { f(); } catch (x) { if (g.console) console.error('risveglio', x); } }); try { r.setSize(c.clientWidth || c.width, c.clientHeight || c.height, false); } catch (x) { }
      /* una scena ferma non si ridisegna da sola: la si ridisegna qui, e si avvisa chi ha un suo modo di farlo */
      try { if (ultima) r.render(ultima[0], ultima[1]); } catch (x) { } try { c.dispatchEvent(new CustomEvent('bsi-risveglio')); } catch (x) { } }); }
  }
  /* le superfici trasparenti viste da due lati (orbitali, sfere, membrane) uscivano a righe: i triangoli davanti e dietro
     si mescolavano in ordine casuale. Qui ogni disegno di quel tipo si fa due volte: prima le facce lontane, poi le vicine.
     Si agisce sulla sola selezione delle facce della scheda grafica: nessun programma da ricompilare. */
  function trasparenti(r, T) {
    var orig = r.renderBufferDirect, due = false, gl0 = null, ultimaFaccia = 1029; if (!orig) return;
    function aggancia(gl) {
      if (gl0 === gl || gl.__bsiDue) { gl0 = gl; return; } gl0 = gl; gl.__bsiDue = true; var cf = gl.cullFace; gl.cullFace = function (m) { ultimaFaccia = m; return cf.call(gl, m); };
      ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'].forEach(function (n) { var f = gl[n]; if (!f) return; gl[n] = function () { if (!due || arguments[0] < 4) return f.apply(gl, arguments); gl.enable(gl.CULL_FACE); cf.call(gl, gl.FRONT); f.apply(gl, arguments); cf.call(gl, gl.BACK); f.apply(gl, arguments); cf.call(gl, ultimaFaccia); gl.disable(gl.CULL_FACE); }; });
    }
    r.renderBufferDirect = function (cam, sc, geo, mat) { due = !!(mat && mat.transparent && mat.side === T.DoubleSide && mat.blending === T.NormalBlending && !mat.wireframe); if (due) aggancia(r.getContext()); try { return orig.apply(r, arguments); } finally { due = false; } };
  }
  function sveglia(r) { r.__dorme = false; try { r.forceContextRestore(); } catch (e) { } censimento(); }
  function censimento() {
    var S = renderer.filter(function (r) { return !r.__dorme && !r.__perso; }); if (S.length <= SVEGLIE) return 0; var n = 0;
    S.filter(function (r) { return r.__visto && !siVede(r.domElement) && ora() - (r.__uso || 0) > 1500; }).sort(function (a, b) { return (a.__uso || 0) - (b.__uso || 0); }).slice(0, S.length - SVEGLIE).forEach(function (r) { r.__dorme = true; n++; try { r.forceContextLoss(); } catch (e) { r.__dorme = false; } }); return n;
  }
  if (g.setInterval && g.document && g.document.addEventListener) setInterval(function () { if (renderer.length > SVEGLIE) censimento(); }, 4000);
  function applica() {
    renderer.forEach(function (r) {
      try { annota(r); if (!r.domElement || !r.domElement.isConnected || r.__bsiFisso) return; var c = r.domElement, w = c.clientWidth, h = c.clientHeight; if (w && h) { r.setPixelRatio(dpr(w, h) * (r.__volume || 1)); r.setSize(w, h, false); } } catch (e) { }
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
  g.BSIRisoluzione = { rinasce: rinasce, forza: function (d) { FORZA = d > 0 ? d : 0; }, fotogramma: fotogramma, vivo: vivo, misura: misura, fattore: function () { return FATT; }, azzera: azzera, scene: function () { return { tutte: renderer.length, sveglie: renderer.filter(function (r) { return !r.__dorme && !r.__perso; }).length }; }, censimento: censimento, aggancia: aggancia, dpr: dpr, modo: modo, imposta: imposta, prossimo: prossimo, nome: nome, nativa: nativa, applica: applica, fotoAlta: fotoAlta, foto4K: fotoAlta, foto8K: fotoAlta, latoMax: latoMax, MODI: MODI, maxTex: function () { return MAXTEX; }, renderer: function () { return renderer.slice(); } };
})(typeof window !== 'undefined' ? window : globalThis);
