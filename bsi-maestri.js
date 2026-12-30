/* ═══════════════════════════════════════════════════════════════════════════
   bsi-maestri.js — 🧠 I maestri: i lavori originali dietro ogni sezione
   BioSpecInfo · © Samuele Pio Provenzano

   Ogni voce di bsi-maestri-dati.js è un lavoro pubblicato la cui citazione è
   stata confermata su una fonte (PubMed, editore, archivio). Il commento è
   originale e la domanda numerica si corregge da sola. Il riquadro compare nelle
   sezioni pertinenti; l'indice completo sta nel menu ✨.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document, V = g.BSIMaestriDati; if (!F || !D || !V) return;
  var t = F.t, el = F.el, PER = {}, NUM = {};
  V.forEach(function (m) { NUM[m.id] = m; m.sezioni.forEach(function (s) { (PER[s] = PER[s] || []).push(m); }); });
  function per(id) { return PER[id] || []; }
  /* «m_ek_BT», «x_{i+1}», «c^2» → indici e apici veri (mai innerHTML: solo nodi di testo). Nei testi si toccano solo gli apici. */
  function formula(s, soloApici) {
    var o = D.createDocumentFragment(), a = 0, m, re = /([_^])(?:\{((?:[^{}]|\{[^{}]*\})*)\}|([−-]?\d+(?:[.,]\d+)?|[a-z]+|[A-Z]+|[^\s\w{}]))/g; s = String(s);
    while ((m = re.exec(s))) {
      if (m[1] === '_' && soloApici) continue; var c = m[2] != null ? m[2] : m[3];
      if (m[2] == null && m[1] === '_') { if (/^[A-Z]+$/.test(c)) c = c.charAt(0); else if (/^[a-z]{2,}$/.test(c) && s.charAt(re.lastIndex) === '_') c = c.slice(0, -1); re.lastIndex = m.index + 1 + c.length; }
      if (/^[=)(,;.]$/.test(c)) continue; o.appendChild(D.createTextNode(s.slice(a, m.index))); var e = el(m[1] === '_' ? 'sub' : 'sup'); e.appendChild(formula(c)); o.appendChild(e); a = re.lastIndex; }
    o.appendChild(D.createTextNode(s.slice(a))); return o;
  }
  function anno(a) { return a < 0 ? -a + t(' a.C.', ' BC') : a; }
  function stile() {
    if (D.getElementById('bsiMA-stile')) return; var s = D.createElement('style'); s.id = 'bsiMA-stile';
    s.textContent = 'body.bsi-finestra #bsi14-fab{clip-path:inset(50%)!important}.bsiMA{margin:8px 0 14px;border:1px solid #6b5a2a;border-radius:10px;background:#141306;color:#efe9d8;font:400 .95rem/1.6 system-ui,sans-serif}.bsiMA>summary{cursor:pointer;padding:10px 14px;font-weight:700;min-height:24px}.bsiMA .corpo{padding:0 14px 12px}.bsiMA-v{border-top:1px solid #3b3417;padding:4px 0}.bsiMA-v>summary{cursor:pointer;padding:8px 0;font-weight:600;overflow-wrap:anywhere}.bsiMA-v>summary span{color:#d3c07e;font-weight:400}' +
      '.bsiMA p,#bsiMAi p{margin:.4em 0;overflow-wrap:anywhere;color:inherit}.bsiMA-cit{font-size:.88rem;color:#c9bf9f}.bsiMA-cit a{color:#f0cf6a}.bsiMA-fo{font:600 1.1rem/1.5 "Cambria Math","STIX Two Math",serif;overflow-wrap:anywhere;color:#fff;margin:.5em 0}.bsiMA-fo small{display:block;font:400 .88rem/1.5 system-ui,sans-serif;color:#c9bf9f}' +
      '.bsiMA button,#bsiMAi button{min-height:40px;border-radius:9px;border:1px solid #7d6a30;background:#221d0b;color:#fff3cf;font:600 .87rem system-ui,sans-serif;padding:6px 12px;cursor:pointer;margin:3px 6px 3px 0}.bsiMA input,#bsiMAi input{min-height:40px;box-sizing:border-box;border-radius:9px;border:1px solid #7d6a30;background:#0c0b04;color:#fff;font:inherit;padding:4px 10px;max-width:100%}.bsiMA :focus-visible,#bsiMAi :focus-visible{outline:2px solid #f0cf6a;outline-offset:2px}' +
      '#bsiMAi{position:fixed;inset:0;z-index:100050;overflow:auto;background:#0c0b04;color:#efe9d8;font:400 1rem/1.6 system-ui,sans-serif}#bsiMAi .pg{max-width:820px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 48px}#bsiMAi .testa{display:flex;justify-content:space-between;align-items:center;gap:8px}#bsiMAi h1{font:800 1.4rem/1.25 system-ui,sans-serif;margin:6px 0}#bsiMAi input[type=search]{width:100%;margin:8px 0}';
    D.head.appendChild(s);
  }
  function indirizzo(m) { return m.doi ? 'https://doi.org/' + encodeURI(m.doi) : m.url; }
  function citazione(m) {
    var p = el('p', { 'class': 'bsiMA-cit' }); p.appendChild(D.createTextNode(m.autori + ' (' + anno(m.anno) + '), «' + m.titolo + '», ' + m.rivista + (m.vol ? ' ' + m.vol : '') + (m.pag ? ', ' + m.pag : '') + '. '));
    if (indirizzo(m)) p.appendChild(el('a', { href: indirizzo(m), target: '_blank', rel: 'noopener', testo: m.doi ? 'DOI ' + m.doi : t('Leggi la fonte', 'Read the source') })); if (m.pmid) { p.appendChild(D.createTextNode(' · ')); p.appendChild(el('a', { href: 'https://pubmed.ncbi.nlm.nih.gov/' + m.pmid + '/', target: '_blank', rel: 'noopener', testo: 'PubMed ' + m.pmid })); } return p;
  }
  /* il numero scritto da chi studia: virgola o punto, 6,2e-8 oppure 6,2·10^-8 */
  function leggiNumero(s) { s = String(s).trim().replace(/−/g, '-').replace(/\s/g, '').replace(',', '.').replace(/[·x×*]10\^?\(?(-?\d+)\)?$/i, 'e$1').replace(/^10\^\(?(-?\d+)\)?$/, '1e$1'); return s === '' ? NaN : Number(s); }
  function giusto(v, a) { return isFinite(v) && (a === 0 ? Math.abs(v) < 1e-9 : Math.abs(v - a) <= Math.abs(a) * (String(a).replace(/e.*|\D/g, '').replace(/^0+/, '').length >= 6 ? 1e-4 : 0.03)); }
  function mostraNumero(v) { var a = Math.abs(v), s = a && (a < 1e-3 || a >= 1e6) ? v.toExponential(2).replace(/e\+?(-?\d+)/, '·10^$1') : String(+v.toPrecision(4)); return t(s.replace('.', ','), s); }
  var UNITA = { anni: 'years', volte: 'times', 'giri/s': 'rev/s', legami: 'bonds', elettroni: 'electrons', angoli: 'angles', atomi: 'atoms', cicli: 'cycles', cifre: 'digits', conteggi: 'counts', isomeri: 'isomers', piatti: 'plates', molecole: 'molecules', residui: 'residues', violazioni: 'violations', 'miliardi di anni': 'billion years', 'milioni di km': 'million km', 'unità di pH': 'pH units', 'unità/mL': 'units/mL', UA: 'AU', modi: 'ways', frange: 'fringes', nucleoni: 'nucleons', 'unità': 'units', punti: 'points', milioni: 'million', 'molecole/s': 'molecules/s', '″/secolo': '″/century', 'bit/simbolo': 'bit/symbol' };
  function unita(u) { return t(u, UNITA[u] || u); }
  function scheda(m, div, sez) {
    if (g.BSISlide && sez && g.BSISlide.ha(sez)) div.appendChild(el('button', { type: 'button', testo: t('🖥 Apri le slide', '🖥 Open slides'), onclick: function () { g.BSISlide.apri(sez, { scheda: m.id, leggi: true }); } }));
    if (g.BSIScopri) g.BSIScopri.pulsante(m, div);
    div.appendChild(el('p', null, [formula(t(m.it, m.en), true)]));
    if (m.formula) div.appendChild(el('div', { 'class': 'bsiMA-fo' }, [formula(m.formula[0]), el('small', null, [formula(t(m.formula[1], m.formula[2]))])]));
    if (m.prova) { var P = m.prova, i = el('input', { type: 'text', inputmode: 'text', size: '12', 'aria-label': t('La tua risposta', 'Your answer') + (P[3] ? ' (' + unita(P[3]) + ')' : '') }), r = el('p', { 'aria-live': 'polite' }), f = el('form', null, [i, ' ' + unita(P[3]) + ' ', el('button', { type: 'submit', testo: t('Controlla', 'Check') })]);
      f.onsubmit = function (e) { e.preventDefault(); var v = leggiNumero(i.value); if (isNaN(v)) { r.textContent = t('Scrivi un numero, per esempio 6,2e-8.', 'Type a number, for example 6.2e-8.'); return; } r.textContent = (giusto(v, P[2]) ? '✓ ' : '✗ ') + mostraNumero(P[2]) + (P[3] ? ' ' + unita(P[3]) : '') + '. '; r.appendChild(formula(t(P[4], P[5]))); };
      div.appendChild(el('p', null, [el('b', null, ['✏️ ', formula(t(P[0], P[1]))])])); div.appendChild(f); div.appendChild(r); }
    div.appendChild(citazione(m)); if (g.BSIFonti) g.BSIFonti.segna(div);
  }
  function voce(m, sez) {
    var x = el('details', { 'class': 'bsiMA-v', 'data-id': m.id }); x.appendChild(el('summary', null, [m.autori + ', ' + anno(m.anno) + ' ', el('span', { testo: m.titolo })]));
    x.addEventListener('toggle', function () { if (x.open && !x._fatto) { x._fatto = true; var d = el('div'); scheda(m, d, sez); x.appendChild(d); } }); return x;
  }
  function riquadro(id) {
    stile(); var L = per(id), d = el('details', { 'class': 'bsiMA', 'data-sezione': id }); d.appendChild(el('summary', { testo: t('🧠 I maestri: i lavori originali', '🧠 The masters: original papers') + ' (' + L.length + ')' }));
    d.addEventListener('toggle', function () { if (!d.open || d._fatto) return; d._fatto = true; var c = el('div', { 'class': 'corpo' }); L.forEach(function (m) { c.appendChild(voce(m, id)); }); d.appendChild(c); }); return d;
  }
  function aggancia() {
    Object.keys(PER).forEach(function (id) { var s = D.getElementById(id); if (!s || s.offsetParent === null || s.getBoundingClientRect().height < 40 || s.querySelector('.bsiMA[data-sezione="' + id + '"]')) return;
      var tutti = [].filter.call(s.querySelectorAll('.bsiCR,.bsiDP-avvia,.bsiTE-avvia,.bsiFX-tit,.section-title'), function (x) { return x.closest('.section') === s; }), dopo = ['bsiCR', 'bsiDP-avvia', 'bsiTE-avvia', 'bsiFX-tit', 'section-title'].reduce(function (a, c) { return a || tutti.filter(function (x) { return x.classList.contains(c); })[0]; }, null);
      var r = riquadro(id); if (dopo) dopo.insertAdjacentElement('afterend', r); else s.insertBefore(r, s.firstChild); });
  }
  /* ── l'indice: tutti gli autori, con la ricerca ── */
  var I = null, prima = null;
  function chiudi() { if (I) { I.remove(); I = null; D.body.classList.toggle('bsi-finestra', !!(D.getElementById('bsiDP') || D.getElementById('bsiGR') || D.getElementById('bsiMAi'))); if (prima && prima.isConnected) prima.focus({ preventScroll: true }); prima = null; } }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function nomeSez(id) { var b = D.querySelector('.nav-btn[data-s="' + id + '"]'); return b ? b.textContent.trim() : id; }
  function cerca(q) { var p = norm(q).split(/\s+/).filter(Boolean); return V.filter(function (m) { var h = norm([m.autori, m.anno, m.titolo, m.rivista, m.it, m.en, m.sezioni.map(nomeSez).join(' ')].join(' ')); return p.every(function (w) { return h.indexOf(w) >= 0; }); }).sort(function (a, b) { return a.anno - b.anno; }); }
  function indice(q) {
    stile(); chiudi(); prima = D.activeElement; I = el('div', { id: 'bsiMAi', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('I maestri', 'The masters') }); var pg = el('div', { 'class': 'pg' }), x = el('button', { type: 'button', testo: '✕', 'aria-label': t('Chiudi', 'Close'), onclick: chiudi });
    pg.appendChild(el('div', { 'class': 'testa' }, [el('h1', { testo: t('🧠 I maestri', '🧠 The masters') }), x])); pg.appendChild(el('p', { testo: V.length + t(' lavori originali di fisici, chimici, matematici e astronomi, in ordine di anno.', ' original papers by physicists, chemists, mathematicians and astronomers, by year.') }));
    var i = el('input', { type: 'search', placeholder: t('Cerca: Hawking, entropia, 1905…', 'Search: Hawking, entropy, 1905…'), 'aria-label': t('Cerca fra i maestri', 'Search the masters') }), L = el('div'), n = el('p', { role: 'status' }); i.value = q || ''; pg.appendChild(i); pg.appendChild(n); pg.appendChild(L); I.appendChild(pg); D.body.appendChild(I); D.body.classList.toggle('bsi-finestra', !!(D.getElementById('bsiDP') || D.getElementById('bsiGR') || D.getElementById('bsiMAi')));
    function mostra() { L.textContent = ''; var R = cerca(i.value); n.textContent = i.value ? R.length + t(' trovati', ' found') : ''; R.forEach(function (m) { var v = voce(m, null); v.addEventListener('toggle', function () { if (v.open && !v._sez) { v._sez = true; var p = el('p'); m.sezioni.forEach(function (s) { p.appendChild(el('button', { type: 'button', testo: '→ ' + nomeSez(s), onclick: function () { chiudi(); var B = g.BSISpectraLive; if (B && B.calcolo && B.calcolo.apriSezione) B.calcolo.apriSezione(s); else { var b = D.querySelector('.nav-btn[data-s="' + s + '"]'); if (b) b.click(); } } })); }); v.appendChild(p); } }); L.appendChild(v); }); }
    i.addEventListener('input', mostra); I.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); }); mostra(); x.focus({ preventScroll: true });
  }
  var att = 0; D.addEventListener('click', function () { clearTimeout(att); att = setTimeout(aggancia, 500); }, true); setInterval(function () { if (!D.hidden) aggancia(); }, 2700);
  D.addEventListener('bsi-lingua', function () { [].forEach.call(D.querySelectorAll('.bsiMA'), function (x) { x.remove(); }); aggancia(); });
  g.BSIMaestri = { voci: V, per: per, PER: PER, NUM: NUM, citazione: citazione, voce: voce, stile: stile, formula: formula, indirizzo: indirizzo, riquadro: riquadro, aggancia: aggancia, indice: indice, chiudi: chiudi, cerca: cerca, leggiNumero: leggiNumero, giusto: giusto };
})(window);
