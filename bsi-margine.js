/* ═══════════════════════════════════════════════════════════════════════════
   bsi-margine.js — i pulsanti rotondi si fanno da parte mentre si legge
   BioSpecInfo · © Samuele Pio Provenzano

   Sul telefono i pulsanti fissi a destra coprivano grafici, cursori e testo. Scorrendo
   verso il basso scivolano oltre il bordo (ne resta fuori uno spicchio, sempre
   toccabile); risalendo, o in cima alla pagina, tornano. Si usa la proprietà
   `translate`, che nessun altro script imposta: posizione e visibilità restano le loro.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return;
  var IDS = ['bsi14-fab', 'bsiJV-fab', 'bsi-spectra-fab', 'bsi105-fab', 'bsi-materie'], via = false, y0 = 0;
  function stretto() { return g.innerWidth <= 760; }
  function metti(v) { if (v === via) return; via = v; D.documentElement.classList.toggle('bsi-margine', v); }
  function stile() { var s = D.createElement('style'); s.id = 'bsiMG-stile'; s.textContent = IDS.map(function (i) { return '#' + i; }).join(',') + '{transition:translate .28s ease-out}' + IDS.map(function (i) { return 'html.bsi-margine #' + i; }).join(',') + '{translate:calc(100% + 6px) 0}html.bsi-margine :is(' + IDS.map(function (i) { return '#' + i; }).join(',') + '):focus-within,html.bsi-margine :is(' + IDS.map(function (i) { return '#' + i; }).join(',') + '):focus-visible{translate:none}@media(prefers-reduced-motion:reduce){' + IDS.map(function (i) { return '#' + i; }).join(',') + '{transition:none}}'; D.head.appendChild(s); }
  function scorri(e) { var t = e.target, y = t === D || t === D.documentElement || t === D.body ? g.scrollY : 0; if (t !== D && t !== D.documentElement && t !== D.body) return; if (!stretto() || y < 140) metti(false); else if (y > y0 + 6) metti(true); else if (y < y0 - 10) metti(false); y0 = y; }
  stile(); g.addEventListener('scroll', scorri, { passive: true, capture: true }); g.addEventListener('resize', function () { if (!stretto()) metti(false); });
  g.BSIMargine = { metti: metti, stato: function () { return via; }, IDS: IDS };
})(window);
