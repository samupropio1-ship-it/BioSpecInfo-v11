/* ═══════════════════════════════════════════════════════════════════════════
   bsi-ponte-astro.js — 🌉 Astrochimica 3D PRO usa le scene vere delle sezioni (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Il modulo PRO (astro.html, dal menu ✨) aveva una sua copia di molti argomenti: buco nero,
   wormhole, sistema solare, galassie… Una sola versione per argomento: i suoi pulsanti aprono
   qui la scheda della sezione di casa, costruita dallo stesso codice. Così ogni miglioria vale
   in tutti e due i posti. Quello che non ha un equivalente resta nel modulo.

   API  BSIPonteAstro.ha(scena) · .nome(scena) · .apri(scena) → riquadro · .chiudi() · .SCENE
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document; if (!F || !D) return;
  var t = F.t, tt = F.tt, el = F.el, ora = null;
  /* scena del modulo → [sezione, inizio del nome della scheda, scenario dello spaccato] */
  var SP = ['sastrospaccato', 'Gli scenari'];
  var SCENE = {
    blackhole: ['sastrobh', 'Buco nero rotante'], quasar: ['sastrobh', 'Nasce un quasar'], wormhole: ['sastrowh', 'Il wormhole'],
    solar: ['sastrosole', 'Sistema solare alla data'], iomoon: ['sastrosole', 'Mondi dal vero'], exo: ['sastroeso', 'Sistema e zona abitabile'],
    galaxy: ['sastrogal', 'Quattro galassie'], galaxies3d: ['sastrogal', 'Tipi di Hubble'], collision: ['sastrogal', 'Collisione'], map: ['suniverso', 'L’universo nel palmo'],
    einsteinring: ['sastrooscura', 'La lente gravitazionale'], cosmicweb: ['sastrooscura', 'La rete cosmica'], nebula: ['snubeism', 'Pilastri'],
    supernova: SP.concat('supernova'), pulsar: SP.concat('pulsar'), kilonova: SP.concat('kilonova'), cepheid: SP.concat('cefeide'), browndwarf: SP.concat('nanabruna'), whitedwarf: SP.concat('nanabianca'), tde: SP.concat('tde')
  };
  function nudo(s) { return String(s).replace(/[^\wÀ-ÿ’' ]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function scheda(n) { var v = SCENE[n]; if (!v) return null; var q = nudo(v[1]); return F.schede(v[0]).filter(function (x) { return nudo(x.nome[0]).indexOf(q) >= 0; })[0] || null; }
  function spaccato(v) { var d = v[2] && g.BSISpaccatoDati; return d ? d.perId(v[2]) : null; }
  function ha(n) { var v = SCENE[n]; return !!(v && scheda(n) && (!v[2] || spaccato(v))); }
  function nome(n) { if (!ha(n)) return ''; var s = spaccato(SCENE[n]); return s ? (s.emoji ? s.emoji + ' ' : '') + tt(s.titolo) : tt(scheda(n).nome); }

  function stile() {
    if (D.getElementById('bsiPT-stile')) return;
    D.head.appendChild(el('style', { id: 'bsiPT-stile', testo: '.bsiPT{position:fixed;inset:0;z-index:10010;background:#030812;color:#e9eef6;display:flex;flex-direction:column}.bsiPT-testa{display:flex;gap:8px;align-items:center;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid #1d3550}.bsiPT-testa b{flex:1;min-width:0;font:700 1rem/1.25 system-ui,sans-serif;overflow-wrap:anywhere}.bsiPT-testa button{min-height:44px;min-width:44px;padding:0 14px;border-radius:12px;border:1px solid #00c9b7;background:#0c1f33;color:#5eead4;font:700 .9rem system-ui,sans-serif;cursor:pointer}.bsiPT-corpo{flex:1;overflow:auto;padding:12px;padding-bottom:max(24px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}@media(max-width:760px){.bsiPT .bsiFX-griglia{display:flex;flex-direction:column}.bsiPT .bsiFX-griglia>*{width:100%;box-sizing:border-box}.bsiPT .bsiFX-griglia>.bsiFX-pannello:not(:only-child){order:2}}' }));
  }
  /* la scheda grafica regge poche scene insieme: chiudendo si liberano */
  function libera(box) { [].forEach.call(box.querySelectorAll('canvas'), function (c) { var e = c, S = null; for (; e && e !== box && !S; e = e.parentNode) S = e._scena || null; if (S && S.ren) try { S.ren.dispose(); S.ren.forceContextLoss(); } catch (x) { } }); }
  function chiudi() { if (!ora) return; var o = ora; ora = null; if (o.corpo._sp && o.corpo._sp.distruggi) try { o.corpo._sp.distruggi(); } catch (e) { } D.removeEventListener('keydown', o.tasto, true); libera(o.box); o.box.remove(); if (o.prima && o.prima.focus) try { o.prima.focus(); } catch (e) { } }
  function apri(n) {
    if (!ha(n)) return null; chiudi(); stile();
    var v = SCENE[n], c = scheda(n), corpo = el('div', { 'class': 'bsiPT-corpo bsiFX' }), nm = nome(n), box = el('div', { 'class': 'bsiPT', role: 'dialog', 'aria-modal': 'true', 'aria-label': nm });
    var ind = el('button', { type: 'button', testo: t('↩ Indietro', '↩ Back'), onclick: chiudi });
    box.appendChild(el('div', { 'class': 'bsiPT-testa' }, [ind, el('b', { testo: nm }), el('button', { type: 'button', testo: t('Teoria →', 'Theory →'), title: t('Apri la sezione completa', 'Open the full section'), onclick: function () { chiudi(); var o = D.getElementById('bsi-astro-ov'); if (o) o.style.display = 'none'; F.vai(v[0], v[1]); } })]));
    box.appendChild(corpo); ora = { box: box, corpo: corpo, prima: D.activeElement, tasto: function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } } }; D.addEventListener('keydown', ora.tasto, true); D.body.appendChild(box);
    var ri = []; corpo._ridisegna = ri; if (F.stile) F.stile();
    try { if (v[2] && g.BSISpaccato) { var q = el('div'); corpo.appendChild(q); corpo._sp = g.BSISpaccato.crea(q, v[2]); } else c.costruisci(corpo, function (f) { F.alRidimensiona(f); }); } catch (err) { corpo.textContent = '⚠ ' + ((err && err.message) || err); if (g.console) console.error(err); }
    setTimeout(function () { g.dispatchEvent(new Event('resize')); }, 40); try { ind.focus({ preventScroll: true }); } catch (e) { } return box;
  }
  g.BSIPonteAstro = { SCENE: SCENE, ha: ha, nome: nome, apri: apri, chiudi: chiudi, aperto: function () { return ora && ora.box; } };
})(typeof window !== 'undefined' ? window : globalThis);
