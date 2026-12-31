/* ═══════════════════════════════════════════════════════════════════════════
   bsi-vive.js — 🎬 il tasto «Animazione» in ogni sezione (v357)
   BioSpecInfo · © Samuele Pio Provenzano

   Una casa sola per ogni scena: quelle nuove stanno in bsi-vive-a/b.js, le scoperte
   dei maestri in BSIScoperte; qui si decide soltanto quali mostrare dove. Le sezioni
   senza una scena propria aprono il catalogo, con la ricerca. Gli strumenti che non
   parlano di scienza (lingua, note, file…) restano senza tasto.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, F = g.BSIFisica, S0 = g.BSIScoperte, TE = g.BSIScoperteTesti, V = g.BSIVive; if (!D || !F || !S0 || !V) return;
  var t = F.t, tt = F.tt, el = F.el;
  /* scene dei maestri adatte a sezioni che nelle loro schede non le nominano */
  var EXTRA = {
    sform: ['dalton', 'lavoisier'], sanatomia: ['placca', 'globulo'], sinorgx: ['werner'], schiesame: ['arrhenius', 'lavoisier'], sguidabio: ['krebs', 'sanger'], squizmet: ['krebs'], sglic: ['krebs'], schifasi: ['riscalda'], schidist: ['riscalda'], schiequil: ['titola'], schivolt: ['nernst'], shf: ['pauli'], srotovib: ['vibrazioni'], sdeconv: ['media'], smetodi: ['noe', 'vibrazioni', 'volo'], sfarmquant: ['compressa', 'interazione'], sspaziochim: ['gruppi', 'duefasi'], smatstat: ['taratura', 'media'], smatchim: ['taratura', 'fourier'], sareachim: ['titola', 'coppie', 'mendeleev'], sesplchim: ['cristallo', 'colorante'], schiris: ['lavoisier'],
    sareafis: ['newton', 'maxwell', 'young'], sesplfis: ['galileo', 'fotoelettrico'], sfisesame: ['newton', 'joule', 'coulomb', 'faraday'], sfisriass: ['newton', 'boltzmann', 'maxwell'], sfisform: ['joule', 'coulomb'], sfisgloss: ['planck', 'heisenberg'], sfisris: ['michelson'], sfiscost: ['millikan', 'planck'], sfisclima: ['molina'], sfiselettronica: ['hertz'], sfissolido: ['debroglie'], sfisising: ['boltzmann'], smo: ['colorante', 'coppie', 'pauli'], smecc3d: ['arrhenius', 'hammett'], sanimmech: ['arrhenius', 'rese'], sarrowlab: ['arrhenius', 'hammett'], scostruttore: ['coppie', 'simmetria'], scentrocerca: ['duefasi'], scentro: ['vibrazioni', 'volo', 'noe'], sdinmol: ['riscalda', 'boltzmann'], sastrowh: ['eddington'], sfismateriali: ['galileo'], sfissuono: ['fourier'], sfisfluidi: ['placca'], sfoucault: ['keplero'], sultra3d: ['coppie', 'cristallo'], sfisscene: ['faraday'], scosmo: ['hubble', 'penzias'], sastroelio: ['bradley'], snubeism: ['payne'], sastronasa: ['eddington'], suniverso: ['hubble'], solografia: ['eddington'],
    sareamat: ['eulero', 'fourier', 'gauss'], sesplmat: ['mandelbrot', 'turing'], smatesame: ['leibniz', 'eulero'], sanalesame: ['leibniz', 'ramanujan'], smatriass: ['eulero', 'riemann'], smatform: ['leibniz', 'fourier'], smatgloss: ['cantor'], smattavole: ['leibniz', 'fourier'], smatmappa: ['eulero'], smatris: ['archimede'], smatbasi: ['archimede', 'euclide'], smatlin: ['gauss'], smatsvd: ['gruppi'], smatmulti: ['leibniz'], smatfrenet: ['newton'], smatmarkov: ['pascal'], smatgiochi: ['pascal'], smatnoneucl: ['riemann', 'eratostene'], smattopo: ['eulero'], sanimmat: ['fourier', 'mandelbrot']
  };
  var CATALOGO = { sdashboard: 1, sdiagrammi: 1, scfgraf: 1, stheory: 1, sguida: 1, serrori: 1, smap: 1, srisolutori: 1, sartvivi: 1, scentroweb: 1, srisorse: 1, sarticoli: 1, slinguaggi: 1, soltre: 1 };
  var SENZA = { slingua: 1, snotes: 1, sfilemanager: 1, sstats: 1, smateriali: 1, sai: 1, svocelive: 1, smaestri: 1 };

  function una(id) { if (V.SCENE[id]) return { id: id, nome: tt(V.SCENE[id].nome), fonte: tt(V.SCENE[id].fonte), sez: V.SCENE[id].sez, d: V.SCENE[id] }; var m = null; (TE ? TE.schede : []).forEach(function (x) { if (x.id === id) m = x; }); return m && S0.SIM[id] ? { id: id, nome: '🧠 ' + tt(m.q), chi: m.n, sez: m.s, d: id } : null; }
  function tutte() { return V.ORDINE.concat((TE ? TE.schede : []).map(function (m) { return m.id; })).map(una).filter(Boolean); }
  /** Le scene di una sezione: prima le sue, poi le scoperte che la riguardano. */
  function per(sez) { var o = [], v = {}; function metti(id) { if (!v[id]) { var x = una(id); if (x) { v[id] = 1; o.push(x); } } } V.ORDINE.forEach(function (id) { if (V.SCENE[id].sez.indexOf(sez) >= 0) metti(id); }); (EXTRA[sez] || []).forEach(metti); if (sez !== 'smaestri') (TE ? TE.schede : []).forEach(function (m) { if (m.s.indexOf(sez) >= 0) metti(m.id); }); return o; }
  function nomeSez(id) { var b = D.querySelector('.nav-btn[data-s="' + id + '"]'); return b ? b.textContent.trim() : id; }

  function stile() {
    if (D.getElementById('bsiVV-stile')) return; F.stile(); var s = D.createElement('style'); s.id = 'bsiVV-stile';
    s.textContent = '.bsiVV-avvia{min-height:40px;margin:6px 6px 6px 0;padding:8px 16px;border-radius:999px;border:1px solid #ffb35c;background:linear-gradient(135deg,rgba(255,143,107,.28),rgba(255,210,74,.16));color:#ffe3bd;font:600 .92rem system-ui,sans-serif;cursor:pointer}.bsiVV-avvia:focus-visible,.bsiVV button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}' +
      '.bsiVV{display:block;width:100%;box-sizing:border-box;clear:both;margin:8px 0 18px;padding:14px;border-radius:16px;border:1px solid #2a5f8f;background:linear-gradient(180deg,#0b1a2e,#07111f);color:#e6eef7;text-align:left}.bsiVV h3{margin:0 0 8px;font:700 1.05rem system-ui,sans-serif;color:#fff}.bsiVV .riga{display:flex;gap:8px;align-items:center;justify-content:space-between}' +
      '.bsiVV .voci{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:thin}.bsiVV .voci button,.bsiVV .lista button,.bsiVV .chiudi{min-height:40px;border-radius:12px;border:1px solid #2a5f8f;background:#0f2742;color:#dbe6f2;font:600 .86rem system-ui,sans-serif;padding:8px 12px;cursor:pointer;text-align:left}.bsiVV .voci button{flex:0 0 auto;max-width:270px}.bsiVV [aria-pressed=true]{background:#5eead4;color:#04211c;border-color:#5eead4}' +
      '.bsiVV .fonte{font-size:.82rem;color:#9fb3c8;margin:8px 0 0}.bsiVV .lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:8px;max-height:330px;overflow:auto;margin-bottom:12px}.bsiVV input[type=search]{width:100%;box-sizing:border-box;min-height:44px;border-radius:10px;border:1px solid #2a5f8f;background:#061524;color:#e6eef7;font:inherit;padding:8px 12px;margin:4px 0 10px}@media print{.bsiVV,.bsiVV-avvia{display:none}}';
    s.textContent += '.bsiVT{margin-top:14px;font:400 1rem/1.65 system-ui,sans-serif;color:#dbe6f2}.bsiVT h4{margin:16px 0 6px;font:700 1.05rem system-ui,sans-serif;color:#ffd9a8}.bsiVT p{margin:0 0 8px;max-width:75ch}.bsiVT button{min-height:40px;border-radius:999px;border:1px solid #2a5f8f;background:#0f2742;color:#dbe6f2;font:600 .9rem system-ui,sans-serif;padding:8px 14px;cursor:pointer}.bsiVT .fo{border-left:3px solid #ffb35c;padding:4px 12px;margin:8px 0;font-size:1.06rem;color:#fff;overflow-wrap:anywhere}.bsiVT .fo small{display:block;font-size:.84rem;color:#9fb3c8}.bsiVT ol{margin:0;padding-left:1.5em;max-width:80ch}.bsiVT li{margin:5px 0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.bsiVT .prova{margin-top:8px;color:#9ee6a8;font-weight:600}.bsiVT a,.bsiVV .bsiVT a{color:#8fd0ff;overflow-wrap:anywhere}';
    D.head.appendChild(s);
  }
  function chiudi(sez) { var p = sez && sez.querySelector('.bsiVV'); if (p) { if (p._s && p._s.ctl && p._s.ctl.ferma) p._s.ctl.ferma(); if (p._3) { p._3.spegni(); p._3 = null; } p.remove(); p._via = true; } var b = sez && sez.querySelector('.bsiVV-avvia'); if (b) b.setAttribute('aria-expanded', 'false'); }
  function mostra(p, x) {
    var c = p.querySelector('.scena'); if (p._s && p._s.ctl && p._s.ctl.ferma) p._s.ctl.ferma(); c.textContent = ''; c.appendChild(el('h3', { testo: x.nome })); var d = el('div'); c.appendChild(d); p._s = S0.monta(x.d, d); p._id = x.id; if (p._3) { p._3.spegni(); p._3 = null; } if (V.conTasto && p._s) p._3 = V.conTasto(x.id, p._s, d, function () { return !p._via && p._id === x.id; });
    if (x.chi && g.BSIScopri && g.BSIScopri.teoria) { var st = el('div'), sch = null; TE.schede.forEach(function (z) { if (z.id === x.id) sch = z; }); if (sch) { g.BSIScopri.teoria(sch, st); c.appendChild(st); } }
    if (x.chi) { c.appendChild(el('p', { 'class': 'fonte', testo: x.chi + ' — ' + t('scoperta simulata; i lavori originali sono in «I maestri».', 'simulated discovery; the original papers are in “The masters”.') })); if (D.querySelector('.nav-btn[data-s=smaestri]') && g.BSIMaestri && g.BSIMaestri.apri) c.appendChild(el('button', { type: 'button', 'class': 'bsiVV-avvia', testo: '🧠 ' + t('Apri la scheda', 'Open the card'), onclick: function () { g.BSIMaestri.apri(x.id); } })); }
    else { c.appendChild(el('p', { 'class': 'fonte', testo: t('Modello e fonte: ', 'Model and source: ') + x.fonte })); if (V.teoria) V.teoria(x.id, p._s, c); }
    [].forEach.call(p.querySelectorAll('[data-scena]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-scena') === x.id)); });
  }
  /** Apre il riquadro nella sezione; `quale` sceglie la scena. */
  function apri(id, quale) {
    var sez = D.getElementById(id); if (!sez) return false; stile(); pulsanti(); chiudi(sez); var b = sez.querySelector('.bsiVV-avvia'), mie = per(id), cat = !mie.length || quale === 'catalogo', V1 = cat ? tutte() : mie;
    var p = el('div', { 'class': 'bsiVV', role: 'region', 'aria-label': t('Animazione della sezione', 'Section animation') }), r = el('div', { 'class': 'riga' }), l = el('div', { 'class': cat ? 'lista' : 'voci' });
    r.appendChild(el('h3', { testo: cat ? t('Tutte le animazioni', 'All the animations') + ' (' + V1.length + ')' : t('La sezione in movimento', 'The section in motion') })); r.appendChild(el('button', { type: 'button', 'class': 'chiudi', testo: '✕', 'aria-label': t('Chiudi l’animazione', 'Close the animation'), onclick: function () { chiudi(sez); if (b) b.focus(); } })); p.appendChild(r);
    if (cat) { var c = el('input', { type: 'search', placeholder: t('Cerca: pH, atomo, Fourier…', 'Search: pH, atom, Fourier…'), 'aria-label': t('Cerca un’animazione', 'Search for an animation') }); c.addEventListener('input', function () { var q = c.value.toLowerCase(); [].forEach.call(l.children, function (x) { x.style.display = x._t.indexOf(q) >= 0 ? '' : 'none'; }); }); p.appendChild(c); }
    V1.forEach(function (x) { var k = el('button', { type: 'button', 'data-scena': x.id, 'aria-pressed': 'false', testo: x.nome, onclick: function () { mostra(p, x); if (cat) p.querySelector('.scena').scrollIntoView({ block: 'start' }); } }); k._t = (x.nome + ' ' + (x.chi || '') + ' ' + x.sez.map(nomeSez).join(' ')).toLowerCase(); l.appendChild(k); });
    if (!cat) l.appendChild(el('button', { type: 'button', testo: '🔎 ' + t('Tutte', 'All'), onclick: function () { apri(id, 'catalogo'); } })); p.appendChild(l); p.appendChild(el('div', { 'class': 'scena' }));
    var dopo = b; while (dopo && dopo.nextElementSibling && dopo.nextElementSibling.tagName === 'BUTTON') dopo = dopo.nextElementSibling; if (dopo) dopo.insertAdjacentElement('afterend', p); else sez.insertBefore(p, sez.firstChild); if (b) b.setAttribute('aria-expanded', 'true');
    var x0 = null; V1.forEach(function (x) { if (x.id === quale) x0 = x; }); mostra(p, x0 || V1[0]); return true;
  }
  function pulsanti() {
    [].forEach.call(D.querySelectorAll('.section'), function (sez) {
      if (SENZA[sez.id] || sez.offsetParent === null || sez.getBoundingClientRect().height < 40) return; var gia = sez.querySelector('.bsiVV-avvia'); if (gia && gia.closest('.section') === sez) return; if (!CATALOGO[sez.id] && !per(sez.id).length) return; stile();
      var b = el('button', { type: 'button', 'class': 'bsiVV-avvia', 'aria-expanded': 'false', testo: '🎬 ' + t('Animazione', 'Animation'), onclick: function () { if (sez.querySelector('.bsiVV')) chiudi(sez); else apri(sez.id); } }), te = sez.querySelector('.bsiTE-avvia'), tit = sez.querySelector('.bsiFX-tit, .section-title');
      if (te && te.closest('.section') === sez) te.insertAdjacentElement('afterend', b); else if (tit && tit.closest('.section') === sez) tit.insertAdjacentElement('afterend', b); else sez.insertBefore(b, sez.firstChild);
    });
  }
  function avvia() { setInterval(pulsanti, 1500); D.addEventListener('click', function () { setTimeout(pulsanti, 450); }, true); setTimeout(pulsanti, 1100); D.addEventListener('bsi-lingua', function () { [].forEach.call(D.querySelectorAll('.bsiVV-avvia[aria-expanded]'), function (b) { var s = b.closest('.section'); chiudi(s); b.textContent = '🎬 ' + t('Animazione', 'Animation'); }); }); }
  /** una scena in un riquadro qualsiasi (la usano i moduli del menu ✨): torna la funzione che la spegne, o null */
  V.mostraIn = function (div, id) { var x = una(id); if (!x) return null; stile(); var p = el('div', { 'class': 'bsiVV' }); p.appendChild(el('div', { 'class': 'scena' })); div.appendChild(p); mostra(p, x); return function () { p._via = true; if (p._s && p._s.ctl && p._s.ctl.ferma) p._s.ctl.ferma(); if (p._3) { p._3.spegni(); p._3 = null; } }; };
  V.nomeScena = function (id) { var x = una(id); return x ? x.nome : ''; };
  V.per = per; V.tutte = tutte; V.apri = apri; V.chiudi = function (id) { chiudi(D.getElementById(id)); }; V.pulsanti = pulsanti; V.EXTRA = EXTRA; V.CATALOGO = CATALOGO; V.SENZA = SENZA;
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', avvia); else avvia();
})(typeof window !== 'undefined' ? window : globalThis);
