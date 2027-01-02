/* ═══════════════════════════════════════════════════════════════════════════
   bsi-barra.js — la barra in basso e «Cerca e vai» (v376)
   BioSpecInfo · © Samuele Pio Provenzano

   Fino alla v375 quattro pulsanti rotondi senza nome stavano uno sopra l'altro a
   destra, coprivano il testo e comparivano solo quando tutta l'app era carica.
   Ora c'è una barra sola, con i nomi: le due materie in cui non ci si trova,
   Spectra al centro, Cerca, Strumenti. È scritta in testa a index.html, quindi si
   vede subito; qui i pulsanti veri (le icone in 3D delle materie, il volto di
   Spectra, ✨) prendono posto al suo interno, e un tocco dato prima parte ora.

   CERCA E VAI trova ogni sezione e ogni scheda dentro le sezioni, anche con un
   refuso; senza scrivere nulla mostra le ultime aperte e le preferite (★).
   Ctrl+K la apre dalla tastiera.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return; var B = D.getElementById('bsi-barra'), pan = null, prima = null, indice = null, scelto = 0, vista = [], filtro = '';
  function en() { return !!(g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() === 'en'); } function t(a, b) { return en() ? b : a; }
  function el(n, a, testo) { var e = D.createElement(n); Object.keys(a || {}).forEach(function (k) { e.setAttribute(k, a[k]); }); if (testo != null) e.textContent = testo; return e; }
  function leggi(k) { try { var v = JSON.parse(g.localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } } function scrivi(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ── i pulsanti veri prendono posto nella barra (le misure sono in testa a index.html) ── */
  var s = el('style', { id: 'bsiBR-posti' });
  s.textContent = [
    '#bsi-barra.pronta-materie button[data-v]:nth-child(-n+2){visibility:hidden}#bsi-barra.pronta-strumenti [data-v=strumenti] i{visibility:hidden}#bsi-barra.pronta-spectra .sp i{visibility:hidden}',
    'body.bsiLZ-aperto #bsi-barra,body.bsiJV-aperto #bsi-barra,body.bsi-finestra #bsi-barra,body:has(>.bsiPT) #bsi-barra{visibility:hidden!important}body.bsiLZ-aperto #bsi-barra *,body.bsiJV-aperto #bsi-barra *,body.bsi-finestra #bsi-barra *{visibility:hidden!important}',
    '.bsiAB-nome{left:50%!important;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%)!important}html.bsi-margine .bsiAB-nome,html.bsi-scrive .bsiAB-nome{display:none}',
    /* mentre si scrive sul telefono la tastiera sale: la barra non deve salirci sopra */
    '@media (max-width:760px){html.bsi-scrive :is(#bsi-barra,#bsi-materie,#bsiJV-fab,#bsi14-fab){translate:0 130px}}',
    '#bsiCV{position:fixed;inset:0;z-index:100060;background:rgba(2,8,16,.72);display:flex;justify-content:center;align-items:flex-start}#bsiCV .f{background:#0a1628;color:#e9eef6;width:min(720px,100%);height:100%;max-height:100dvh;display:flex;flex-direction:column;font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}@media (min-width:760px){#bsiCV .f{margin-top:6vh;height:auto;max-height:84vh;border-radius:18px;border:1px solid #24507a;overflow:hidden}}',
    '#bsiCV .t{display:flex;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 8px;align-items:center}#bsiCV input{flex:1;min-width:0;min-height:48px;box-sizing:border-box;border-radius:14px;border:1.5px solid #2c5f8f;background:#0f2138;color:#fff;font:500 17px/1.2 inherit;font-family:inherit;padding:0 14px}#bsiCV input:focus{outline:2px solid #5eead4;outline-offset:1px}#bsiCV .x{width:48px;height:48px;border-radius:14px;border:1px solid #2c5f8f;background:#0f2138;color:#fff;font-size:18px;cursor:pointer;flex:none}',
    '#bsiCV .c{display:flex;gap:8px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:none}#bsiCV .c button{flex:none;min-height:44px;padding:0 15px;border-radius:22px;border:1px solid #2c5f8f;background:#0f2138;color:#d5e2f0;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}#bsiCV .c button[aria-pressed=true]{background:#5eead4;border-color:#5eead4;color:#04211c}',
    '#bsiCV .l{overflow-y:auto;flex:1;padding:0 8px calc(16px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain}#bsiCV h3{margin:14px 8px 6px;font-size:13px;color:#9fb6cd;font-weight:700}#bsiCV .r{display:flex;align-items:stretch;border-radius:12px}#bsiCV .r.su{background:#153052}#bsiCV .r>button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;min-height:52px}#bsiCV .r .v{flex:1;min-width:0;text-align:left;padding:7px 10px;border-radius:12px}#bsiCV .r .v b{display:block;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bsiCV .r .v span{display:block;font-size:13px;color:#a9bdd2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bsiCV .r .s{width:48px;font-size:20px;color:#7f97ae;border-radius:12px}#bsiCV .r .s[aria-pressed=true]{color:#ffc45a}#bsiCV button:focus-visible{outline:2px solid #5eead4;outline-offset:-2px}#bsiCV .n{padding:22px 12px;color:#a9bdd2}@media print{#bsiCV{display:none}}'
  ].join('\n'); D.head.appendChild(s);

  var COME = { materie: function () { return D.querySelector('#bsi-materie .bsi-mat-fab'); }, spectra: function () { return D.querySelector('#bsiJV-fab .bsiVO-ico'); }, strumenti: function () { return D.getElementById('bsi14-fab') && g.bsi14; } };
  function pronti() { var k = 0; Object.keys(COME).forEach(function (n) { if (COME[n]()) { if (B) B.classList.add('pronta-' + n); k++; } }); sbriga(); return k === 3; }
  /** esegue una voce della barra; false se la parte che serve non è ancora pronta */
  function fai(v) {
    if (v === 'cerca') { if (!g.BSIFisica) return false; apri(); return true; }
    if (v === 'strumenti') { if (!COME.strumenti()) return false; D.getElementById('bsi14-fab').click(); return true; }
    if (v === 'spectra') { if (!COME.spectra() || !g.BSISpectraLive) return false; D.getElementById('bsiJV-fab').click(); return true; }
    if (!g.BSIMaterie || !COME.materie()) return false; g.BSIMaterie.imposta(v); return true;
  }
  function sbriga() { var v = g.BSIBarraCoda; if (!v || !fai(v)) return; g.BSIBarraCoda = null; if (B) [].forEach.call(B.querySelectorAll('.attesa'), function (b) { b.classList.remove('attesa'); }); }
  function voci() { if (!B) return; if (!en() && !voci.dopo) { try { if (g.localStorage.getItem('bsi-lingua') === 'en') { voci.dopo = 1; setTimeout(voci, 2500); return; } } catch (e) { } } /* la lingua arriva dopo: le etichette inglesi ci sono già */ var b = B.querySelectorAll('button span'), M = g.BSIMaterie; if (M) { var o = ['chimica', 'fisica', 'matematica'].filter(function (x) { return x !== M.corrente(); }); [0, 1].forEach(function (i) { B.children[i].setAttribute('data-v', o[i]); b[i].textContent = M.MATERIE[o[i]].nm[en() ? 1 : 0]; }); } b[3].textContent = t('Cerca', 'Search'); b[4].textContent = t('Strumenti', 'Tools'); B.setAttribute('aria-label', t('Barra principale', 'Main bar')); indice = lez = null; rifai(); }

  /* ── che cosa si può cercare ── */
  function norma(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9α-ω]+/g, ' ').trim(); }
  function pulito(x) { return String(x || '').replace(/\s+/g, ' ').trim(); }
  function crea() {
    if (indice) return indice; indice = []; var visti = {}, F = g.BSIFisica, M = g.BSIMaterie;
    [].forEach.call(D.querySelectorAll('.nav-btn[data-s]'), function (b) {
      var id = b.dataset.s; if (visti[id] || !D.getElementById(id)) return; visti[id] = 1; var p = b.closest('.nav-group-panel'), n = p ? +p.id.replace('navGroup', '') : -1, tab = D.querySelector('.nav-group-tab[data-group="' + n + '"]'), gr = pulito(tab && tab.textContent), nome = pulito(b.textContent), m = M && M.materiaDi(n) || 'studio';
      indice.push({ k: id, id: id, nome: nome, sotto: gr, m: m, q: norma(nome), gr: gr });
      ((F && F.schede && F.schede(id)) || []).forEach(function (x) { var s0 = pulito(x.nome && (x.nome[en() ? 1 : 0] || x.nome[0])); if (s0) indice.push({ k: id + '|' + x.nome[0], id: id, scheda: x.nome[0], nome: s0, sotto: nome, m: m, q: norma(s0), q2: norma(nome) }); });
    });
    [].forEach.call((g.bsi14 && g.bsi14.costruisci(), D.querySelectorAll('#bsi14-sheet .bsi14-row[data-key]')), function (r) { var n = pulito((r.querySelector('.bsi14-nm') || r).textContent), d = pulito((r.querySelector('.bsi14-ds') || {}).textContent), i = pulito((r.querySelector('.bsi14-ic') || {}).textContent); indice.push({ k: '*' + r.dataset.key, azione: r.dataset.key, nome: i + ' ' + n, sotto: d || t('Strumento', 'Tool'), m: 'strumenti', q: norma(n), q2: norma(d) }); });
    return indice;
  }
  /* una lettera sbagliata, mancante, in più o scambiata */
  function quasi(a, b) { if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = a.length, k = b.length; while (i < j && i < k && a[i] === b[i]) i++; while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; } return j - i <= 1 && k - i <= 1 || (j - i === 2 && k - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); }
  function punti(v, P) {
    var tot = 0; for (var i = 0; i < P.length; i++) { var w = P[i], k = v.q.indexOf(w), x = 0; if (k === 0) x = 12; else if (k > 0 && v.q[k - 1] === ' ') x = 9; else if (k > 0) x = 4; else if (v.q2 && (' ' + v.q2).indexOf(' ' + w) >= 0) x = 2; else if (w.length > 3) { var pa = v.q.split(' '); for (var j = 0; j < pa.length && !x; j++) if (quasi(w, pa[j]) || (pa[j].length > w.length && quasi(w, pa[j].slice(0, w.length)))) x = 1.5; } if (!x) return 0; tot += x; }
    return tot + (v.scheda || v.azione ? 0 : 3) - Math.min(3, v.q.length / 30);
  }
  function cerca(q, m) { var P = norma(q).split(' ').filter(Boolean), L = crea().filter(function (v) { return !m || v.m === m; }); if (!P.length) return L; return L.map(function (v, i) { return [punti(v, P), i, v]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }); }

  /* ── dentro le lezioni di teoria: «dna» non è il nome di nessuna sezione, ma se ne parla in tante ── */
  var lez = null, lezDi = null;
  function teoria(q, gia) {
    var P = norma(q).split(' ').filter(function (w) { return w.length > 2; }), T = g.BSITeoriaDati; if (!P.length || !T) return []; if (!lez || lezDi !== T) { lezDi = T; lez = []; var per = {}; crea().forEach(function (v) { if (!v.scheda && !v.azione) per[v.id] = v; }); Object.keys(T).forEach(function (id) { if (per[id]) lez.push({ v: per[id], p: (T[id].paragrafi || []).map(function (x) { return { ti: x.titolo, a: ' ' + norma(x.titolo), b: ' ' + norma(x.testo) }; }) }); }); }
    return lez.map(function (L) {
      if (gia[L.v.id] || (filtro && L.v.m !== filtro)) return null; var tot = 0, top = 0, ti = ''; L.p.forEach(function (x) { var s = 0; for (var i = 0; i < P.length; i++) { var w = ' ' + P[i], n = (x.a.indexOf(w) >= 0 ? 6 : 0) + Math.min(4, x.b.split(w).length - 1); if (!n) return; s += n; } tot += s; if (s > top) { top = s; ti = x.ti; } }); return tot ? [tot, { k: L.v.k, id: L.v.id, nome: L.v.nome, sotto: '📖 ' + ti, m: L.v.m }] : null;
    }).filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10).map(function (x) { return x[1]; });
  }

  /* ── ultime aperte ── */
  var ultima = null; function segna(k) { if (!k || k === ultima || k === 'sdashboard') return; ultima = k; var L = leggi('bsi-ultime').filter(function (x) { return x !== k; }); L.unshift(k); scrivi('bsi-ultime', L.slice(0, 8)); }
  function guarda() { var x = D.querySelector('.section.on'); if (x && x.id && D.querySelector('.nav-btn[data-s="' + x.id + '"]') && String(ultima || '').split('|')[0] !== x.id) segna(x.id); }
  D.addEventListener('click', function () { setTimeout(guarda, 350); }, true);

  function vai(v) { chiudi(true); if (v.azione) { g.bsi14.azione(v.azione); return; } if (v.scheda && g.BSIFisica && g.BSIFisica.vai) g.BSIFisica.vai(v.id, v.scheda); else g.goSection(v.id); segna(v.k); }
  function riga(v) {
    var r = el('div', { 'class': 'r' }), b = el('button', { type: 'button', 'class': 'v' }), pf = leggi('bsi-preferite'); b.appendChild(el('b', {}, v.nome)); b.appendChild(el('span', {}, v.sotto)); b.onclick = function () { vai(v); }; r.appendChild(b); vista.push({ r: r, v: v });
    var s1 = el('button', { type: 'button', 'class': 's', 'aria-pressed': String(pf.indexOf(v.k) >= 0), 'aria-label': t('Preferita: ', 'Favourite: ') + v.nome }, pf.indexOf(v.k) >= 0 ? '★' : '☆'); s1.onclick = function () { var L = leggi('bsi-preferite'), i = L.indexOf(v.k); if (i >= 0) L.splice(i, 1); else L.unshift(v.k); scrivi('bsi-preferite', L); s1.setAttribute('aria-pressed', String(i < 0)); s1.textContent = i < 0 ? '★' : '☆'; }; r.appendChild(s1); return r;
  }
  var resto = null, subito = 0;
  /* i nomi sono cambiati (la lingua arriva un attimo dopo l'apertura): l'elenco già aperto si rifà, e un Invio dato a vuoto in quell'attimo vale adesso */
  function rifai() {
    if (!pan || !pan.querySelector('.l')) return; var k = vista[scelto] && vista[scelto].v.k, qui = pan.querySelector('.l').scrollTop; mostra();
    if (subito && Date.now() - subito < 6000 && vista[0]) { subito = 0; vai(vista[0].v); return; }
    for (var i = 0; i < vista.length; i++) if (vista[i].v.k === k) { accendi(i, true); break; } pan.querySelector('.l').scrollTop = qui;
  }
  function mostra() {
    var lista = pan.querySelector('.l'), q = pan.querySelector('input').value, tutte = crea(), F = D.createDocumentFragment(); vista = []; scelto = 0; resto = null; lista.textContent = '';
    function gruppo(ti, L) { if (!L.length) return; F.appendChild(el('h3', {}, ti)); L.forEach(function (v) { F.appendChild(riga(v)); }); }
    if (norma(q)) { var R = cerca(q, filtro); if (!R.length && !(filtro !== 'strumenti' && teoria(q, {}).length)) F.appendChild(el('p', { 'class': 'n' }, t('Nessuna sezione con questo nome. Prova con una parola sola, oppure cerca nei dati qui sotto.', 'No section by that name. Try a single word, or search the data below.'))); R.slice(0, 50).forEach(function (v) { F.appendChild(riga(v)); }); var gia = {}; R.slice(0, 50).forEach(function (v) { gia[v.id] = 1; }); var Z = filtro === 'strumenti' ? [] : teoria(q, gia);
      gruppo(t('Se ne parla nella teoria', 'Covered in the theory'), Z);
      if (g.bsiCercaDati) { var b = el('div', { 'class': 'r' }), c = el('button', { type: 'button', 'class': 'v' }); c.appendChild(el('b', {}, t('🔬 Cerca «', '🔬 Search "') + pulito(q) + t('» nei dati', '" in the data'))); c.appendChild(el('span', {}, t('Farmaci, formule, amminoacidi, reazioni, biomolecole', 'Drugs, formulas, amino acids, reactions, biomolecules'))); c.onclick = function () { chiudi(true); g.bsiCercaDati(); var i = D.getElementById('globalSearchInput'); if (i) { i.value = q; if (g.runGlobalSearch) g.runGlobalSearch(q); } }; b.appendChild(c); F.appendChild(b); } }
    else {
      var per = {}; tutte.forEach(function (v) { per[v.k] = v; }); var di = function (k) { return leggi(k).map(function (x) { return per[x]; }).filter(function (v) { return v && (!filtro || v.m === filtro); }); };
      gruppo(t('Preferite', 'Favourites'), di('bsi-preferite')); gruppo(t('Ultime aperte', 'Recently opened'), di('bsi-ultime').slice(0, 6));
      /* tutto il resto, un gruppo alla volta mentre si scorre: la finestra si apre senza aspettare */
      var G = [], dove = {}; tutte.forEach(function (v) { if (v.scheda || (filtro && v.m !== filtro)) return; var n = v.azione ? t('Strumenti', 'Tools') : v.gr; if (!dove[n]) { dove[n] = []; G.push([n, dove[n]]); } dove[n].push(v); }); var i = 0; resto = function () { if (i >= G.length) return false; F = D.createDocumentFragment(); gruppo(G[i][0], G[i][1]); i++; lista.appendChild(F); return true; };
    }
    lista.appendChild(F); lista.scrollTop = 0; riempi(); accendi(0, true);
  }
  function riempi() { if (!pan) return; var l = pan.querySelector('.l'); while (resto && l.scrollHeight - l.scrollTop < l.clientHeight * 2.2 && resto()); }
  function accendi(i, zitto) { if (!vista.length) return; if (vista[scelto]) vista[scelto].r.classList.remove('su'); scelto = Math.max(0, Math.min(vista.length - 1, i)); vista[scelto].r.classList.toggle('su', !zitto || !!norma(pan.querySelector('input').value)); if (!zitto) vista[scelto].r.scrollIntoView({ block: 'nearest' }); riempi(); }
  function apri(q) {
    if (pan) { pan.querySelector('input').focus(); return; } prima = D.activeElement; guarda(); filtro = ''; pan = el('div', { id: 'bsiCV', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Cerca e vai', 'Search and go') }); var f = el('div', { 'class': 'f' }), te = el('div', { 'class': 't' }), c = el('div', { 'class': 'c' }), i = el('input', { type: 'search', autocomplete: 'off', enterkeyhint: 'go', placeholder: t('Che cosa vuoi studiare?', 'What do you want to study?'), 'aria-label': t('Cerca una sezione o una scheda', 'Search for a section or a tab') }), x = el('button', { type: 'button', 'class': 'x', 'aria-label': t('Chiudi', 'Close') }, '✕');
    if (typeof q === 'string') i.value = q; x.onclick = function () { chiudi(); }; te.appendChild(i); te.appendChild(x); f.appendChild(te);
    [['', 'Tutto', 'All'], ['chimica', '⚗️ Chimica', '⚗️ Chemistry'], ['fisica', '⚛️ Fisica', '⚛️ Physics'], ['matematica', '📐 Matematica', '📐 Maths'], ['studio', '📚 Studio', '📚 Study'], ['strumenti', '✨ Strumenti', '✨ Tools']].forEach(function (z) { var b = el('button', { type: 'button', 'aria-pressed': String(!z[0]) }, z[en() ? 2 : 1]); b.onclick = function () { filtro = z[0]; [].forEach.call(c.children, function (y) { y.setAttribute('aria-pressed', String(y === b)); }); mostra(); }; c.appendChild(b); });
    f.appendChild(c); var l = el('div', { 'class': 'l' }); l.addEventListener('scroll', riempi, { passive: true }); f.appendChild(l); pan.appendChild(f); pan.addEventListener('click', function (e) { if (e.target === pan) chiudi(); }); D.body.appendChild(pan); var ov = D.body.style.overflow; pan._ov = ov; D.body.style.overflow = 'hidden';
    var coda = 0; i.addEventListener('input', function () { subito = 0; clearTimeout(coda); coda = setTimeout(mostra, 40); }); pan.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } else if (e.key === 'ArrowDown') { e.preventDefault(); accendi(scelto + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); accendi(scelto - 1); } else if (e.key === 'Enter' && e.target === i) { e.preventDefault(); clearTimeout(coda); var k = scelto; if (coda) { mostra(); k = Math.min(k, vista.length - 1); } if (vista[k]) vai(vista[k].v); else subito = Date.now(); } else if (e.key === 'Tab') { var T = [].filter.call(pan.querySelectorAll('button,input'), function (y) { return y.offsetParent; }), a = T[0], z = T[T.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });
    mostra(); i.focus();
  }
  function chiudi(vado) { if (!pan) return; D.body.style.overflow = pan._ov || ''; pan.remove(); pan = null; subito = 0; D.documentElement.classList.remove('bsi-scrive'); if (!vado && prima && prima.focus) try { prima.focus({ preventScroll: true }); } catch (e) { } }

  function campo(e) { return e && e.matches && e.matches('textarea,[contenteditable=true],input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=color]):not([type=file])'); }
  D.addEventListener('focusin', function (e) { D.documentElement.classList.toggle('bsi-scrive', !!campo(e.target)); }); D.addEventListener('focusout', function () { setTimeout(function () { if (!campo(D.activeElement)) D.documentElement.classList.remove('bsi-scrive'); }, 80); });
  D.addEventListener('bsi-lingua', function () { setTimeout(voci, 60); }); D.addEventListener('bsi-materia', function () { setTimeout(voci, 0); });
  if (g.openGlobalSearch) { g.bsiCercaDati = g.openGlobalSearch; g.openGlobalSearch = function () { apri(); }; }
  g.BSIBarra = { fai: fai, apri: apri, chiudi: chiudi, cerca: cerca, teoria: function (q) { return teoria(q, {}); }, indice: crea, pronti: pronti, aperta: function () { return !!pan; } };
  (function attendi(n) { if (!pronti() && n < 400) setTimeout(function () { attendi(n + 1); }, n < 100 ? 60 : 300); })(0);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(voci, 50); }); else voci();
})(window);
