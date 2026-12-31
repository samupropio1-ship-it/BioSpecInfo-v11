/* ═══════════════════════════════════════════════════════════════════════════
   bsi-ponte-astri.js — 🌉 dal nome di un astro alla sua scena vera (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Gira dentro astro.html. Il modulo ha quasi novecento corpi in elenco, cento fotografie e trentaquattro
   nebulose; le scene vere sono un centinaio. Questo file dice quale scena mostra quel corpo:
     · esatta  = proprio lui (Giove, la Testa di Cavallo…)
     · tipo    = un corpo della stessa specie, e il pulsante lo dichiara.
   Se non c'è né l'una né l'altra il pulsante non compare.

   API  BSIPonteAstri.trova(nome, tipo, categoria) → { id, val, esatta } | null · .apri(…) · .tasto(…)
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var P = null; try { P = g.parent !== g && g.parent.BSIPonteMenu; } catch (e) { }
  var MONDI = 'mercurio venere terra luna marte giove saturno urano nettuno plutone caronte cerere vesta eris haumea makemake io europa ganimede callisto mimas encelado teti dione rea titano giapeto febe ariel umbriel titania oberon miranda tritone fobos deimos'.split(' ');
  /* [nomi, scena, valori dei cursori] — proprio quel corpo */
  var ESATTI = [
    [/pilastri|nebulosa aquila|\bm16\b/, 'astro-nebula'], [/testa di cavallo|barnard 33|\bb33\b/, 'astro-testadicavallo'], [/sagittarius a|\bsgr a\*/, 'astro-blackhole'], [/\bvia lattea$/, 'astro-galaxy'], [/67p|churyumov/, 'astro-comet3d'], [/^(il )?sole\b/, 'astro-starlab'], [/hr 8799/, 'astro-systems'], [/^io\b/, 'mondo-io'], [/^enceladus/, 'mondo-encelado'], [/^4 vesta/, 'mondo-vesta'], [/^titano\b/, 'mondo-titano'], [/^europa\b/, 'mondo-europa'], [/bolle di fermi/, 'astro-fermibubbles']
  ];
  /* la specie: si guarda nome e tipo insieme, vale la prima regola che va bene */
  var PL = function (n) { return ['astro-planetaria', [n]]; };
  var TIPI = {
    neb: [
      [/montagna|pilastro/, ['astro-nebula']],
      [/anello|\bm57\b|ring|otto esploso|southern|retina|spirograf/, PL(0)], [/elica|helix|manubrio|dumbbell|due gusci/, PL(1)], [/clessidra|uovo|boomerang|formica|retta|protoplanetari|freddo noto|hourglass/, PL(2)], [/farfalla|butterfly|planetaria bipolare/, PL(3)], [/occhio di gatto|eschimese|complessa|anse|anelli/, PL(4)], [/planetaria/, PL(0)],
      [/elmo di thor|wolf.?rayet|mezzaluna/, ['astro-wolfrayet']], [/eta carinae|homunculus|omuncolo/, ['astro-hypergiant']], [/supernova|granchio|velo\b|cassiopeia a\b|vela\b/, ['astro-snr']], [/testa di strega|riflessione( blu)?$|merope|iris|\bm78\b/, ['astro-riflessione']], [/proplid|disco/, ['astro-protodisk']], [/oscura|globulo|serpente|sacco|barnard|pipa/, ['astro-molecularcloud']], [/hii|emission|formazione|starburst|vivaio|bolla|protocluster|nube|orione|carena|rosetta|laguna|trifida|cono|fiamma|zampa|tarantola/, ['astro-regionehii']]
    ],
    ammasso: [[/pleiadi|nebulosa/, ['astro-riflessione']], [/collision|galassie|chioma|pandora|bullet|abell/, ['astro-einsteinring']], [/globular|tucan|centauri|\bm13\b/, ['astro-globular']], [/massiccio|super-ammasso|westerlund|r136|3603|gioielli/, ['astro-regionehii']]],
    galassia: [[/collision|fusione|interagent|antenne|topi|girino|stephan|coda mareale/, ['astro-collision']], [/getti|attiva|seyfert|nucleo attivo|\bm87\b|centaurus a/, ['astro-blazar']], [/quasar/, ['astro-quasar']], [/massa intermedia/, ['astro-imbh']], [/via lattea$/, ['astro-galaxy']], [/lente|anello di einstein|croce di einstein/, ['astro-einsteinring']], [/nube di gas/, ['astro-cosmicweb']], [/./, ['astro-galaxies3d']]],
    pianeta: [[/cometa|hale|halley/, ['astro-comet3d']], [/asteroide metallico|asteroid|protopianeta/, ['mondo-vesta']], [/centauro/, ['mondo-febe']], [/anello|ellittico/, ['mondo-haumea']], [/ross/, ['mondo-makemake']], [/plutino/, ['mondo-plutone']], [/kuiper|cubewano|transnettun|oort|nano|lontan|oggetto/, ['mondo-eris']]],
    luna: [[/piccol|minuscol|pastore|troiana|interna|minore|plutone/, ['mondo-fobos']], [/irregolare|retrograda|nordic|gruppo/, ['mondo-febe']], [/vulcanic/, ['mondo-io']], [/oceano|ghiacciata di giove/, ['mondo-europa']], [/urano/, ['mondo-miranda']], [/saturno|teti|dione|ghiacc/, ['mondo-mimas']], [/./, ['mondo-fobos']]],
    esopianeta: [[/errante|vagante|orfano|senza stella/, ['astro-rogueplanet']], [/hot jupiter|caldissim|osiris|gioviano caldo|gigante (gassoso )?caldo|ultra-hot|wasp|hd 209458|hd 189733|51 pegasi/, ['astro-hotjupiter']], [/lava|magma|55 cancri|ultra-?cort|fusa|roccioso rovente|141 ?b|lhs 3844/, ['astro-lavaplanet']], [/ocean|hycean|k2-18|acqua|sub-nettuno temperato|gj 1214/, ['astro-oceanworld']], [/fotografat|immagine diretta|51 eri|beta pic/, ['astro-systems']], [/nana bruna|substellar/, ['astro-browndwarf']], [/./, ['astro-exo']]],
    stella: [[/nana bruna|nane brune|ultrafredda|substellare/, ['astro-browndwarf']], [/cefeide|polaris/, ['astro-cepheid']], [/rr lyr/, ['astro-rrlyrae']], [/wolf.?rayet|^wr 1/, ['astro-wolfrayet']], [/detriti|vega/, ['astro-debrisdisk']], [/protoplanet|hl tau|pds 70|alma/, ['astro-protodisk']], [/4 pianeti fotograf/, ['astro-systems']], [/ipergigant|supergigante rossa|betelgeuse|antares|eta carinae|v838/, ['astro-hypergiant']], [/^nana bianca|sirio b/, ['astro-whitedwarf']], [/rho ophiuchi|nascita/, ['astro-molecularcloud']], [/./, ['astro-starlab']]],
    estremo: [[/^(🕳️ )?buco nero/, ['astro-blackhole']], [/hii|vivaio/, ['astro-regionehii']], [/cometa/, ['astro-comet3d']], [/magnetar/, ['astro-magnetar']], [/lampo radio|\bfrb\b/, ['astro-frb']], [/microquasar/, ['astro-microquasar']], [/mareale|spaghett/, ['astro-tde']], [/kilonova|fusione di stelle di neutroni|gap di massa/, ['astro-kilonova']], [/onda gravitazionale|fusione|due buchi neri|binaria di nane/, ['astro-blackhole']], [/blazar|getto verso|radiogalass/, ['astro-blazar']], [/binario x/, ['astro-xraybinary']], [/massa intermedia/, ['astro-imbh']], [/pulsar|neutroni/, ['astro-pulsar']], [/quasar|seyfert|nucleo galattico/, ['astro-quasar']], [/lampo gamma|gamma-ray|grb|supernova|ipernova|transiente|collasso di stella/, ['astro-supernova']], [/buco nero/, ['astro-blackhole']], [/degenere|nana bianca/, ['astro-whitedwarf']], [/nana rossa|tipo m/, ['astro-starlab']], [/evoluta|gigante|massiccia calda/, ['astro-hypergiant']]],
    fenomeno: [[/supernova/, ['astro-supernova']], [/onde gravitaz/, ['astro-kilonova']], [/gamma/, ['astro-kilonova']], [/lens|lente/, ['astro-einsteinring']], [/hawking/, ['tempo-hawking']], [/aurora|vento solare|magneto/, ['magnetosfera']], [/marea|spaghett|tidal/, ['astro-tde']], [/kilonova/, ['astro-kilonova']], [/materia oscura|energia oscura|espansione/, ['astro-cosmicweb']], [/getti|accrescimento/, ['astro-microquasar']], [/pulsar/, ['astro-pulsar']], [/radio burst|frb/, ['astro-frb']], [/buco nero|orizzonte/, ['astro-blackhole']], [/wormhole/, ['astro-wormhole']]]
  };
  var CAT = { nebulosa: 'neb', nebulose: 'neb', ammasso: 'ammasso', galassia: 'galassia', galassie: 'galassia', pianeta: 'pianeta', 'pianeta nano': 'pianeta', cometa: 'pianeta', luna: 'luna', esopianeta: 'esopianeta', stella: 'stella', stelle: 'stella', estremo: 'estremo', fenomeno: 'fenomeno' };
  function min(s) { return String(s || '').toLowerCase().trim(); }
  function esiste(id) { return !!(P && P.ha(id)); }
  function trova(nome, tipo, cat) {
    var n = min(nome), k = CAT[min(cat)], i, r, w = n.split(/[\s(]/)[0];
    if (k !== 'esopianeta' && k !== 'neb' && k !== 'galassia' && k !== 'ammasso' && MONDI.indexOf(w) >= 0 && esiste('mondo-' + w)) return { id: 'mondo-' + w, val: null, esatta: true };
    for (i = 0; i < ESATTI.length; i++) if (ESATTI[i][0].test(n) && k !== 'esopianeta' && esiste(ESATTI[i][1])) return { id: ESATTI[i][1], val: null, esatta: true };
    if (/sistema solare/.test(min(cat))) k = /cometa/.test(n) ? 'pianeta' : null;
    if (/universo profondo/.test(min(cat))) k = /ammasso|croce|pandora/.test(n) ? 'ammasso' : 'galassia';
    if (k === 'stella' && /^ammasso/.test(n)) k = 'ammasso'; if (k === 'stella' && /^pilastro/.test(n)) k = 'neb';
    if (k === 'stella' && /^cassiopeia a/.test(n)) k = 'neb';
    if (k === 'ammasso' && /croce/.test(n)) return esiste('astro-einsteinring') ? { id: 'astro-einsteinring', val: null, esatta: false } : null;
    if (/deep field|campo profondo/.test(n)) return esiste('astro-map') ? { id: 'astro-map', val: null, esatta: false } : null;
    /* prima il nome (le nebulose famose), poi il tipo */
    r = TIPI[k] || []; var testo = k === 'neb' ? [n, min(tipo)] : [n + ' | ' + min(tipo)];
    for (var q = 0; q < testo.length; q++) for (i = 0; i < r.length; i++) if (testo[q] && r[i][0].test(testo[q]) && esiste(r[i][1][0])) return { id: r[i][1][0], val: r[i][1][1] || null, esatta: false };
    return null;
  }
  function apri(nome, tipo, cat) { var x = trova(nome, tipo, cat); if (!x) return false; P.apri(x.id, x.val); return true; }
  function tasto(nome, tipo, cat) {
    var x = trova(nome, tipo, cat); if (!x) return null; var b = g.document.createElement('button'), nomeS = P.nome(x.id); b.type = 'button'; b.className = 'bsiPA'; b.setAttribute('data-vera', x.id);
    b.textContent = x.esatta ? P.t('🌟 Vedilo dal vero in 3D', '🌟 See it for real in 3D') : P.t('🌟 Un corpo di questo tipo in 3D: ', '🌟 A body of this kind in 3D: ') + nomeS;
    b.addEventListener('click', function (e) { e.stopPropagation(); P.apri(x.id, x.val); }); return b;
  }
  /* mette il pulsante nelle schede già disegnate dal modulo */
  function metti(dove, sel, dati) {
    var c = g.document.querySelector(dove); if (!c) return;
    [].forEach.call(sel ? c.querySelectorAll(sel) : c.children, function (e) { if (e._pa) return; e._pa = 1; var d = dati(e); if (!d) return; var b = tasto(d[0], d[1], d[2]); if (!b) return; (d[3] || e).appendChild(b);
      /* il vecchio «Vedi in 3D» ora aprirebbe la stessa scena: uno solo basta */
      [].forEach.call(e.querySelectorAll('[onclick*="_showBody3D("]'), function (x) { x.remove(); });
      if (d[4]) { var im = g.document.createElement('img'); im.alt = ''; im.className = 'bsiPA-foto'; im.onload = function () { d[4].replaceWith(im); im.onload = null; }; im.src = './img/vere/' + b.getAttribute('data-vera') + '.webp'; } });
  }
  function osserva(dove, sel, dati) { var c = g.document.querySelector(dove); if (!c) return; var f = function () { metti(dove, sel, dati); }; f(); new MutationObserver(f).observe(c, { childList: true, subtree: true }); }
  function indice(a) { var m = {}; (a || []).forEach(function (x) { m[x.n] = x; }); return m; }
  function parti() {
    if (!P) return; var D = g.document, s = D.createElement('style');
    s.textContent = '.bsiPA{display:block;width:100%;min-height:44px;margin-top:9px;padding:9px 12px;border-radius:10px;border:1px solid #00c9b7;background:linear-gradient(135deg,rgba(0,201,183,.24),rgba(124,111,255,.22));color:#e9eef6;font:700 .82rem/1.25 system-ui,sans-serif;cursor:pointer;text-align:left}.bsiPA-foto{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px;margin-bottom:10px}.bsiPA:focus-visible{outline:3px solid #fff}'; D.head.appendChild(s);
    var U = indice(g.UNIVERSE_DB), G = indice(g.TELESCOPE_GALLERY);
    osserva('#cat-grid', null, function (e) { var n = e.firstElementChild && e.firstElementChild.textContent, x = U[n]; return x && [n, x.type, x.cat]; });
    var cc = D.getElementById('catalog-content'); if (cc) new MutationObserver(function () { var h = D.getElementById('cat-grid'); if (h && !h._pa) { h._pa = 1; osserva('#cat-grid', null, function (e) { var n = e.firstElementChild && e.firstElementChild.textContent, x = U[n]; return x && [n, x.type, x.cat]; }); } }).observe(cc, { childList: true });
    osserva('#gallery-grid', null, function (e) { var b = e.lastElementChild, h = b && b.firstElementChild && b.firstElementChild.firstElementChild, x = h && G[h.textContent]; return x && [x.n, x.obj, x.cat, b]; });
    osserva('#cometgrid', null, function (e) { var h = e.querySelector('.cname'); return h && [h.textContent, 'cometa', 'cometa']; });
    osserva('#extreme-container', 'div>div[style*="border-top:3px"]', function (e) { var h = e.children[1]; return h && [h.textContent, '', 'estremo', null, e.firstElementChild]; });
    osserva('#phenomena-container', 'div[style*="border-left:3px"]', function (e) { var h = e.firstElementChild; return h && [h.textContent, '', 'fenomeno']; });
  }
  g.BSIPonteAstri = { trova: trova, apri: apri, tasto: tasto, TIPI: TIPI };
  if (g.document) { if (g.document.readyState === 'loading') g.document.addEventListener('DOMContentLoaded', parti); else parti(); }
})(typeof window !== 'undefined' ? window : globalThis);
