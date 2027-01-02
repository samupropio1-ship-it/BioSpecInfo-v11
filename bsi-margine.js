/* ═══════════════════════════════════════════════════════════════════════════
   bsi-margine.js — i pulsanti rotondi si fanno da parte mentre si legge
   BioSpecInfo · © Samuele Pio Provenzano

   Sul telefono i pulsanti fissi a destra coprivano grafici, cursori e testo. Scorrendo
   verso il basso scivolano sotto il bordo con la barra (v376) (uno spicchio visibile sembrava un tasto
   tagliato: v369); appena si risale, o in cima alla pagina, tornano. Si usa la proprietà
   `translate`, che nessun altro script imposta: posizione e visibilità restano le loro.
   Qui sta anche lo stile di «torna su» (↑), che appare solo risalendo.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return;
  var IDS = ['bsi14-fab', 'bsiJV-fab', 'bsi-spectra-fab', 'bsi105-fab', 'bsi-materie', 'bsi-barra'], via = false, y0 = 0;
  function stretto() { return g.innerWidth <= 760; }
  function metti(v) { if (v === via) return; via = v; D.documentElement.classList.toggle('bsi-margine', v); }
  function stile() { var s = D.createElement('style'); s.id = 'bsiMG-stile'; s.textContent = IDS.map(function (i) { return '#' + i; }).join(',') + '{transition:translate .28s ease-out}' + IDS.map(function (i) { return 'html.bsi-margine #' + i; }).join(',') + '{translate:0 130px}html.bsi-margine :is(' + IDS.map(function (i) { return '#' + i; }).join(',') + '):focus-within,html.bsi-margine :is(' + IDS.map(function (i) { return '#' + i; }).join(',') + '):focus-visible{translate:none}@media(prefers-reduced-motion:reduce){' + IDS.map(function (i) { return '#' + i; }).join(',') + '{transition:none}}' +
      /* «torna su»: la pulizia della v17 in index.html eliminava il foglio con queste regole e il pulsante restava grezzo in fondo a ogni pagina */
      '#bsi-scroll-top{position:fixed;left:18px;width:44px;height:44px;border-radius:50%;background:rgba(8,30,38,.92);border:1.5px solid rgba(31,211,154,.55);color:#1fd39a;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;visibility:hidden;transition:opacity .25s}#bsi-scroll-top.visible{opacity:1;pointer-events:auto;visibility:visible}html.bsi-margine #bsi-scroll-top{opacity:0;pointer-events:none;visibility:hidden}'; D.head.appendChild(s); }
  function scorri(e) { var t = e.target, y = t === D || t === D.documentElement || t === D.body ? g.scrollY : 0; if (t !== D && t !== D.documentElement && t !== D.body) return; if (!stretto() || y < 140) metti(false); else if (y > y0 + 6) metti(true); else if (y < y0 - 10) metti(false); y0 = y; }
  stile(); g.addEventListener('scroll', scorri, { passive: true, capture: true }); g.addEventListener('resize', function () { if (!stretto()) metti(false); });
  g.BSIMargine = { metti: metti, stato: function () { return via; }, IDS: IDS };
})(window);
