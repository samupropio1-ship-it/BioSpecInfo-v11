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
    blackhole: ['sastrobh', 'Buco nero rotante'], quasar: ['sastrobh', 'Nasce un quasar'],
    solar: ['sastrosole', 'Sistema solare alla data'], iomoon: ['sastrosole', 'Mondi dal vero', null, 'io'], dwarfplanet: ['sastrosole', 'Mondi dal vero', null, 'plutone'], journey: ['suniverso', 'Vola nell’universo'], starlab: ['sastrostelle', 'Stella in sezione'], exo: ['sastroeso', 'Sistema e zona abitabile'],
    galaxy: ['sastrogal', 'Quattro galassie'], galaxies3d: ['sastrogal', 'Tipi di Hubble'], collision: ['sastrogal', 'Collisione'], map: ['suniverso', 'L’universo nel palmo'],
    einsteinring: ['sastrooscura', 'La lente gravitazionale'], cosmicweb: ['sastrooscura', 'La rete cosmica'], nebula: ['snubeism', 'Pilastri'],
    supernova: SP.concat('supernova'), pulsar: SP.concat('pulsar'), kilonova: SP.concat('kilonova'), cepheid: SP.concat('cefeide'), browndwarf: SP.concat('nanabruna'), whitedwarf: SP.concat('nanabianca'), tde: SP.concat('tde')
  };
  /* i corpi del motore «dal vero»: un pulsante, un corpo (bsi-corpi-*.js) */
  var CO = g.BSICorpi, CASA = { sastrostelle: 'Stelle estreme', snubeism: 'Nubi, dischi', sastrogal: 'Blazar e bolle', sastroeso: 'Mondi lontani', sastrosole: 'La cometa', sfotosup: 'Fluorescenza dal vero', sastrowh: 'Attraversa il wormhole', interstellar: 'Interstellar: le scene', scristalli: 'Dentro un cristallo', sfisspin: 'Stern e Gerlach, dal vero', sfisstat: 'Dal vero: condensato', sfisgrav: 'Due stelle che si toccano' };
  if (CO) Object.keys(CO.CORPI).forEach(function (k) { SCENE[k] = [CO.CORPI[k].sez === 'interstellar' ? 'sastrobh' : CO.CORPI[k].sez, CASA[CO.CORPI[k].sez], null, null, k]; });
  function nudo(s) { return String(s).replace(/[^\wÀ-ÿ’' ]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function scheda(n) { var v = SCENE[n]; if (!v) return null; var q = nudo(v[1]); return F.schede(v[0]).filter(function (x) { return nudo(x.nome[0]).indexOf(q) >= 0; })[0] || null; }
  function spaccato(v) { var d = v[2] && g.BSISpaccatoDati; return d ? d.perId(v[2]) : null; }
  function ha(n) { var v = SCENE[n]; return !!(v && scheda(n) && (!v[2] || spaccato(v))); }
  function nome(n) { if (!ha(n)) return ''; if (SCENE[n][4]) return tt(CO.CORPI[n].nome); var s = spaccato(SCENE[n]); return s ? (s.emoji ? s.emoji + ' ' : '') + tt(s.titolo) : tt(scheda(n).nome); }

  function stile() {
    if (D.getElementById('bsiPT-stile')) return;
    D.head.appendChild(el('style', { id: 'bsiPT-stile', testo: 'body:has(>.bsiPT) #bsi14-fab,body:has(>.bsiPT) #bsi-spectra-fab{visibility:hidden!important;pointer-events:none!important}.bsiPT{position:fixed;inset:0;z-index:1000010;background:#030812;color:#e9eef6;display:flex;flex-direction:column}.bsiPT-testa{display:flex;gap:8px;align-items:center;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid #1d3550}.bsiPT-testa b{flex:1;min-width:0;font:700 1rem/1.25 system-ui,sans-serif;overflow-wrap:anywhere}.bsiPT-testa button{min-height:44px;min-width:44px;padding:0 14px;border-radius:12px;border:1px solid #00c9b7;background:#0c1f33;color:#5eead4;font:700 .9rem system-ui,sans-serif;cursor:pointer}.bsiPT-corpo{flex:1;overflow:auto;padding:12px;padding-bottom:max(24px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}@media(max-width:760px){.bsiPT .bsiFX-griglia{display:flex;flex-direction:column}.bsiPT .bsiFX-griglia>*{width:100%;box-sizing:border-box}.bsiPT .bsiFX-griglia>.bsiFX-pannello:not(:only-child){order:2}}' }));
  }
  /* la scheda grafica regge poche scene insieme: chiudendo si liberano */
  function libera(box) { [].forEach.call(box.querySelectorAll('canvas'), function (c) { var e = c, S = null; for (; e && e !== box && !S; e = e.parentNode) S = e._scena || null; if (S && S.ren) try { S.ren.dispose(); S.ren.forceContextLoss(); } catch (x) { } }); }
  function chiudi() { if (!ora) return; var o = ora; ora = null; if (typeof o.spegni === 'function') try { o.spegni(); } catch (e) { } if (o.corpo._sp && o.corpo._sp.distruggi) try { o.corpo._sp.distruggi(); } catch (e) { } D.removeEventListener('keydown', o.tasto, true); libera(o.box); o.box.remove(); if (o.prima && o.prima.focus) try { o.prima.focus(); } catch (e) { } }
  /** Il riquadro a tutto schermo, comune a tutti i moduli del menu ✨.
      o = { nome, teoria: funzione del tasto «Teoria →», costruisci(corpo) → funzione che spegne (facoltativa) } */
  function mostra(o) {
    chiudi(); stile();
    var corpo = el('div', { 'class': 'bsiPT-corpo bsiFX' }), box = el('div', { 'class': 'bsiPT', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.nome });
    var ind = el('button', { type: 'button', testo: t('↩ Indietro', '↩ Back'), onclick: chiudi }), testa = [ind, el('b', { testo: o.nome })];
    if (o.teoria) testa.push(el('button', { type: 'button', testo: t('Teoria →', 'Theory →'), title: t('Apri la sezione completa', 'Open the full section'), onclick: function () { chiudi(); viaModuli(); o.teoria(); } }));
    box.appendChild(el('div', { 'class': 'bsiPT-testa' }, testa));
    box.appendChild(corpo); ora = { box: box, corpo: corpo, prima: D.activeElement, tasto: function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } } }; D.addEventListener('keydown', ora.tasto, true); D.body.appendChild(box);
    corpo._ridisegna = []; if (F.stile) F.stile();
    try { ora.spegni = o.costruisci(corpo); } catch (err) { corpo.textContent = '⚠ ' + ((err && err.message) || err); if (g.console) console.error(err); }
    setTimeout(function () { g.dispatchEvent(new Event('resize')); }, 40); try { ind.focus({ preventScroll: true }); } catch (e) { } return box;
  }
  /* i riquadri dei moduli coprono le sezioni: si tolgono quando si va alla teoria */
  function viaModuli() { ['bsi-astro-ov', 'bsi-chimorga-ov', 'bsi-pro-ov', 'bsi-sim-ov'].forEach(function (i) { var o = D.getElementById(i); if (o) o.style.display = 'none'; }); var q = D.getElementById('bsiQ-ov'), c = D.getElementById('bsiQ-close'); if (q && c && q.style.display === 'flex') c.click(); }
  function scegliCorpo(id) { (function cerca(k) { var d = [].filter.call(D.querySelectorAll('*'), function (e) { return e._stato && e._stato.passa && CO.CORPI[e._stato.id]; })[0]; if (d) { if (d._stato.id !== id) d._stato.passa(id); } else if (k < 40) setTimeout(function () { cerca(k + 1); }, 150); })(0); }
  function corpoVero(id, corpo, val) { var z = el('div'); corpo.appendChild(z); g.BSICinema.scheda(CO.costruttore([id]), 0.95)(z); if (val) (function aspetta(k) { var s = z._stato; if (s && s.v[id]) { val.forEach(function (x, i) { if (x != null) s.v[id][i] = x; }); s.passa(id); } else if (k < 60) setTimeout(function () { aspetta(k + 1); }, 60); })(0); }
  function apri(n, val) {
    if (!ha(n)) return null; var v = SCENE[n], c = scheda(n);
    return mostra({ nome: nome(n), teoria: function () { F.vai(v[0], v[1]); if (v[4]) scegliCorpo(v[4]); }, costruisci: function (corpo) {
      if (v[2] && g.BSISpaccato) { var q = el('div'); corpo.appendChild(q); corpo._sp = g.BSISpaccato.crea(q, v[2]); }
      else if (v[4]) corpoVero(v[4], corpo, val);
      else { c.costruisci(corpo, function (f) { F.alRidimensiona(f); }); if (v[3]) mondo(corpo, v[3]); }
    } });
  }
  function mondo(corpo, id) { (function aspetta(k) { var S = corpo._scena; if (!ora || ora.corpo !== corpo || k > 80) return; if (S && S._mondo && S._mondo.passa) S._mondo.passa(id); else setTimeout(function () { aspetta(k + 1); }, 150); })(0); }
  g.BSIPonteAstro = { SCENE: SCENE, ha: ha, nome: nome, apri: apri, chiudi: chiudi, mostra: mostra, mondo: mondo, libera: libera, nudo: nudo, aperto: function () { return ora && ora.box; } };
})(typeof window !== 'undefined' ? window : globalThis);
