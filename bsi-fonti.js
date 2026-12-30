/* ═══════════════════════════════════════════════════════════════════════════
   bsi-fonti.js — ✓ accanto a ogni DOI la scheda dell'archivio, non solo la nostra (v358)
   BioSpecInfo · © Samuele Pio Provenzano

   Le schede stanno in bsi-fonti-dati.js, scaricate da Crossref con tools/riscontra-fonti.js.
   Il riscontro dice che l'opera esiste ed è quella citata: non che l'abbiamo letta per intero
   né che sostenga da sola ogni frase accanto. Lo si scrive anche nella scheda.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return;
  function t(a, b) { return g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() === 'en' ? b : a; }
  function el(n, c, x) { var e = D.createElement(n); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  /* opere originali citate per esteso, ma con il collegamento a un lavoro successivo che ne parla */
  var SECONDARIE = { '10.1007/bf01475683': 1, '10.1055/s-0040-1706902': 1, '10.1007/978-3-030-85532-1_11': 1 };
  var attesa = null;
  function dati() {
    if (g.BSIFontiDati) return Promise.resolve(g.BSIFontiDati);
    if (!attesa) attesa = new Promise(function (ok, no) { var s = el('script'); s.src = 'bsi-fonti-dati.js'; s.onload = function () { if (g.BSIFontiDati) ok(g.BSIFontiDati); else no(new Error('vuoto')); }; s.onerror = function () { attesa = null; no(new Error('rete')); }; D.head.appendChild(s); });
    return attesa;
  }
  function doiDi(u) { var m = /10\.\d{4,9}\/[^\s?#]+/.exec(u || ''); if (!m) return null; try { return decodeURIComponent(m[0]).toLowerCase(); } catch (e) { return m[0].toLowerCase(); } }
  function stile() { if (D.getElementById('bsiFV-stile')) return; var s = el('style'); s.id = 'bsiFV-stile'; s.textContent = '.bsiFV{display:inline-block;vertical-align:top;margin:0 6px;max-width:100%;font-size:.86rem;line-height:1.5}.bsiFV[open]{display:block;margin:4px 0 8px;padding:6px 10px;border-left:3px solid #5eead4;background:#0b1c2b;color:#dbe6f2;border-radius:0 8px 8px 0}.bsiFV>summary{cursor:pointer;min-height:24px;padding:2px 4px;color:#7ee7b0;font-weight:600}.bsiFV.avviso>summary{color:#ffd24a}.bsiFV p{margin:.3em 0;overflow-wrap:anywhere;color:#dbe6f2}.bsiFV b{color:#fff}.bsiFV a{color:#8fd0ff}.bsiFV>summary:focus-visible{outline:2px solid #5eead4;outline-offset:2px}.bsiFR input{width:100%;box-sizing:border-box;min-height:42px;border-radius:9px;border:1px solid #35506b;background:#081522;color:#fff;font:inherit;padding:6px 10px}.bsiFR li{margin:8px 0;overflow-wrap:anywhere}'; D.head.appendChild(s); }
  function riga(x) { return x.a.join(', ') + (x.n > x.a.length ? ' et al.' : '') + (x.y ? ' (' + x.y + ')' : '') + '. ' + x.t + '. ' + x.r + (x.v ? ' ' + x.v : '') + (x.p ? ', ' + x.p : '') + '.'; }
  /** la scheda dell'archivio per un DOI, da aprire; niente se il DOI non è fra quelli riscontrati */
  function scheda(doi, F) {
    var x = F.s[doi]; if (!x) return null; stile(); var sec = SECONDARIE[doi], d = el('details', 'bsiFV' + (x.no || x.rit || sec ? ' avviso' : ''));
    d.appendChild(el('summary', null, x.no ? t('ⓘ non riscontrabile su Crossref', 'ⓘ not checkable on Crossref') : x.rit ? t('⚠ articolo ritirato', '⚠ retracted paper') : sec ? t('ⓘ fonte secondaria', 'ⓘ secondary source') : t('✓ riscontrata su Crossref', '✓ checked on Crossref')));
    if (x.nota) d.appendChild(el('p', null, t(x.nota[0], x.nota[1])));
    if (x.no) { d.appendChild(el('p', null, t('L’archivio non ha questo identificativo: può essere registrato altrove. Il collegamento porta alla pagina dell’editore.', 'The archive does not hold this identifier: it may be registered elsewhere. The link leads to the publisher’s page.'))); return d; }
    if (sec) d.appendChild(el('p', null, t('Il collegamento non apre l’opera originale citata qui sopra, ma un lavoro successivo che ne parla:', 'The link does not open the original work cited above, but a later one that discusses it:')));
    var p = el('p'); p.appendChild(el('b', null, t('Scritto dall’archivio: ', 'Written by the archive: '))); p.appendChild(D.createTextNode(riga(x))); d.appendChild(p);
    if (x.corr) d.appendChild(el('p', null, t('L’archivio segnala una rettifica pubblicata dopo: aprila insieme all’articolo.', 'The archive reports a later published correction: open it with the paper.')));
    p = el('p'); p.appendChild(D.createTextNode(t('Riscontro del ', 'Checked on ') + F.data + ' · ')); var a = el('a', null, t('scheda originale', 'original record')); a.href = 'https://api.crossref.org/works/' + encodeURIComponent(doi); a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); d.appendChild(p);
    d.appendChild(el('p', null, t('Riscontrati: l’opera esiste ed è quella citata. Non è detto che il testo integrale sia stato letto.', 'Checked: the work exists and is the one cited. This does not mean the full text was read.'))); return d;
  }
  /** cerca i collegamenti DOI dentro un riquadro e mette accanto a ciascuno la scheda dell'archivio */
  function segna(div) {
    var L = [].filter.call(div.querySelectorAll('a[href*="/10."]'), function (a) { return !a._fv && !a.closest('.bsiFV') && doiDi(a.getAttribute('href')); }); if (!L.length) return; L.forEach(function (a) { a._fv = 1; });
    dati().then(function (F) { L.forEach(function (a) { var s = scheda(doiDi(a.getAttribute('href')), F); if (s && a.parentNode) a.parentNode.insertBefore(s, a.nextSibling); }); }, function () { /* fuori rete e non ancora in memoria: resta il collegamento */ });
  }
  /** l'elenco completo, cercabile */
  function registro(div) {
    stile(); var b = el('div', 'bsiFR'), stato = el('p', null, t('Carico le schede…', 'Loading records…')); stato.setAttribute('aria-live', 'polite'); b.appendChild(stato); div.appendChild(b);
    dati().then(function (F) {
      var K = Object.keys(F.s).filter(function (k) { return !F.s[k].no; }).sort(function (a, z) { return (F.s[z].y || 0) - (F.s[a].y || 0); }), i = el('input'), ul = el('ul'), piu = el('button', null, t('Mostra altre 40', 'Show 40 more')), n = 40; piu.type = 'button'; piu.style.cssText = 'min-height:42px;padding:6px 14px'; i.type = 'search'; i.setAttribute('aria-label', t('Cerca fra le fonti', 'Search the sources')); i.placeholder = t('autore, titolo, rivista, anno…', 'author, title, journal, year…'); b.insertBefore(i, stato); b.appendChild(ul); b.appendChild(piu);
      function fai() { var q = i.value.toLowerCase().split(/\s+/).filter(Boolean), R = K.filter(function (k) { var s = (riga(F.s[k]) + ' ' + k).toLowerCase(); return q.every(function (w) { return s.indexOf(w) >= 0; }); }); ul.textContent = ''; stato.textContent = R.length + t(' opere con DOI, con la scheda scritta da Crossref (riscontro del ', ' works with a DOI, with the record written by Crossref (checked on ') + F.data + ').'; R.slice(0, n).forEach(function (k) { var li = el('li', null, riga(F.s[k]) + ' '), a = el('a', null, 'DOI ' + k); a.href = 'https://doi.org/' + encodeURI(k); a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); if (F.s[k].rit) li.appendChild(el('b', null, t(' — ritirato', ' — retracted'))); ul.appendChild(li); }); piu.hidden = R.length <= n; }
      i.oninput = function () { n = 40; fai(); }; piu.onclick = function () { n += 40; fai(); }; fai();
    }, function () { stato.textContent = t('Schede non disponibili: serve la rete la prima volta.', 'Records not available: a connection is needed the first time.'); });
  }
  g.BSIFonti = { dati: dati, scheda: scheda, segna: segna, registro: registro, doiDi: doiDi };
})(typeof window !== 'undefined' ? window : globalThis);
