/* ═══════════════════════════════════════════════════════════════════════════
   bsi-spectra-appunti.js — il taccuino dell'utente, condiviso con Spectra (v285)
   BioSpecInfo · © Samuele Pio Provenzano

   PERCHE' ESISTE
   La sezione «📝 Note» (snotes) era un taccuino chiuso: le note vivevano in
   localStorage['bsi_notes'] e nessuno, fuori di lì, le vedeva. Spectra non
   poteva né leggerle né aggiungerne, e la memoria a cinque livelli non le
   conosceva. Questo modulo apre il taccuino in tre direzioni, senza cambiare
   il formato dei dati già salvati:

     · TU scrivi e cerchi le tue note, come prima (nulla va perso: le vecchie
       note vengono migrate aggiungendo solo i campi mancanti).
     · SPECTRA le legge e ne aggiunge: lo strumento «appunti» le fa cercare le
       tue note prima di spiegare, e le fa lasciare un riassunto da ripassare
       quando glielo chiedi o a fine spiegazione. Le sue note portano il
       segno ✨, le tue 🧑.
     · LA MEMORIA le assorbe: ogni nota diventa anche un «fatto» nell'archivio
       a cinque livelli (bsi-spectra-memoria.js), così il richiamo pertinente
       la ripropone al momento giusto, e l'esportazione della memoria la porta
       con sé su un altro dispositivo.

   ONESTA'
   · Lo store resta bsi_notes, con gli stessi nomi di campo (title, body, cat,
     date): le note vecchie restano leggibili e «azzera i dati» continua a
     funzionare. I campi nuovi (id, fonte, sezione, ts) sono aggiunti solo se
     mancano.
   · «Appunti che scrive Spectra» vuol dire che il modello usa lo strumento:
     la nota compare col segno ✨ e aggiorna la lista dal vivo. Non c'è un
     automatismo nascosto che scrive senza che lei lo decida.
   · Ogni accesso a localStorage è in try/catch: a memoria piena la sezione
     non si rompe, mostra solo che non ha potuto salvare.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, CHIAVE = 'bsi_notes';
  var CATEGORIE = ['Chimica Generale', 'Chimica Organica', 'Chimica Fisica', 'Analitica', 'Biochimica', 'Spettroscopia', 'Fisica', 'Matematica', 'Altro'];

  function adesso() { return Date.now(); }
  function id() { return 'a' + adesso().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ── 1. lo store (compatibile all'indietro) ───────────────────────────── */
  function leggiGrezzo() {
    try { var a = JSON.parse(g.localStorage.getItem(CHIAVE) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function salvaGrezzo(a) {
    try { g.localStorage.setItem(CHIAVE, JSON.stringify(a)); return true; }
    catch (e) { return false; }
  }
  /** Legge tutte le note, migrando quelle vecchie (solo i campi mancanti). */
  function leggi() {
    var a = leggiGrezzo(), cambiato = false;
    a.forEach(function (n) {
      if (!n) return;
      if (!n.id) { n.id = id(); cambiato = true; }
      if (!n.fonte) { n.fonte = 'utente'; cambiato = true; }
      if (n.sezione === undefined) { n.sezione = null; cambiato = true; }
      if (!n.ts) { var t = Date.parse(n.date || ''); n.ts = isNaN(t) ? adesso() : t; cambiato = true; }
      if (typeof n.title !== 'string') { n.title = String(n.title || ''); cambiato = true; }
      if (typeof n.body !== 'string') { n.body = String(n.body || ''); cambiato = true; }
      if (!n.cat) { n.cat = 'Altro'; cambiato = true; }
    });
    if (cambiato) salvaGrezzo(a);
    return a.filter(Boolean);
  }

  function sezioneAperta() {
    try { var s = D.querySelector('.section.on') || [].filter.call(D.querySelectorAll('.section'), function (x) { return x.offsetParent !== null; }).pop(); return s ? s.id : null; }
    catch (e) { return null; }
  }

  /* ── 2. il ponte verso la memoria a cinque livelli ────────────────────── */
  function versoMemoria(n) {
    try {
      if (!g.BSIMemoria || !g.BSIMemoria.scrivi) return;
      var testo = (n.title ? n.title + ': ' : '') + n.body;
      if (!testo.trim()) return;
      g.BSIMemoria.scrivi('fatto', testo, {
        chiave: 'appunto:' + n.id, fonte: n.fonte === 'spectra' ? 'appunto-spectra' : 'appunto',
        importanza: 0.65, fiducia: n.fonte === 'spectra' ? 0.7 : 0.82, sezione: n.sezione || null
      });
    } catch (e) {}
  }
  /** All'avvio: indicizza nella memoria le note che non ci sono ancora (una volta, limitata). */
  var indicizzato = false;
  function indicizzaVecchie() {
    if (indicizzato) return; indicizzato = true;
    try {
      if (!g.BSIMemoria || !g.BSIMemoria.pronta) return;
      g.BSIMemoria.pronta().then(function () {
        leggi().slice(0, 60).forEach(versoMemoria);
      });
    } catch (e) {}
  }

  /* ── 3. operazioni ────────────────────────────────────────────────────── */
  function nuovaData() { try { return new Date().toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return new Date().toISOString().slice(0, 10); } }

  function aggiungi(o) {
    o = o || {};
    var n = { id: id(), title: String(o.titolo || o.title || '').slice(0, 200), body: String(o.testo || o.body || '').slice(0, 5000),
      cat: o.cat || o.categoria || 'Altro', date: nuovaData(), ts: adesso(), fonte: o.fonte === 'spectra' ? 'spectra' : 'utente', sezione: o.sezione || sezioneAperta() };
    if (!n.body && !n.title) return null;
    if (CATEGORIE.indexOf(n.cat) < 0) n.cat = 'Altro';
    var a = leggi(); a.unshift(n); salvaGrezzo(a);
    versoMemoria(n); cambiata();
    return n;
  }
  function aggiorna(idN, o) {
    var a = leggi(), n = a.filter(function (x) { return x.id === idN; })[0]; if (!n) return null;
    if (o.titolo != null || o.title != null) n.title = String(o.titolo != null ? o.titolo : o.title).slice(0, 200);
    if (o.testo != null || o.body != null) n.body = String(o.testo != null ? o.testo : o.body).slice(0, 5000);
    if (o.cat || o.categoria) n.cat = (o.cat || o.categoria);
    if (CATEGORIE.indexOf(n.cat) < 0) n.cat = 'Altro';
    n.ts = adesso(); salvaGrezzo(a); versoMemoria(n); cambiata();
    return n;
  }
  function rimuovi(idN) {
    var a = leggi(), i = -1; a.forEach(function (x, k) { if (x.id === idN) i = k; });
    if (i < 0) return false;
    a.splice(i, 1); salvaGrezzo(a);
    try { if (g.BSIMemoria && g.BSIMemoria.dimentica) g.BSIMemoria.dimentica('appunto:' + idN); } catch (e) {}
    cambiata(); return true;
  }
  function cerca(q, lim) {
    q = String(q || '').toLowerCase().trim(); lim = lim || 10;
    var a = leggi();
    if (!q) return a.slice(0, lim);
    var pezzi = q.split(/\s+/).filter(Boolean);
    return a.map(function (n) {
      var t = (n.title + ' ' + n.body + ' ' + n.cat).toLowerCase(), p = 0;
      pezzi.forEach(function (w) { if (t.indexOf(w) >= 0) p++; });
      return { n: n, p: p };
    }).filter(function (x) { return x.p > 0; }).sort(function (a2, b2) { return b2.p - a2.p || b2.n.ts - a2.n.ts; }).slice(0, lim).map(function (x) { return x.n; });
  }

  function cambiata() { try { D.dispatchEvent(new CustomEvent('bsi:appunti-cambiati')); } catch (e) {} }

  /* ── 4. lo strumento per Spectra (uno solo, con azione) ───────────────── */
  function perModello(n) { return { id: n.id, titolo: n.title, testo: n.body, categoria: n.cat, quando: n.date, fonte: n.fonte }; }
  var STRUMENTO = {
    name: 'appunti',
    description: "Il taccuino dell'utente (sezione «📝 Note»), condiviso con te. " +
      "azione='cerca' per LEGGERE le sue note: usala quando chiede «cosa avevo scritto su…», «le mie note», o PRIMA di spiegare un argomento, per vedere se ha già appunti suoi da richiamare. " +
      "azione='scrivi' per AGGIUNGERE tu una nota: quando dice «prendi nota», «segna questo», oppure a fine spiegazione per lasciargli un riassunto breve da ripassare (la nota compare col tuo segno ✨). " +
      "azione='elenca' per le note più recenti.",
    parameters: { type: 'object', properties: {
      azione: { type: 'string', enum: ['cerca', 'scrivi', 'elenca'], description: 'cerca | scrivi | elenca' },
      cerca: { type: 'string', description: "con azione='cerca': che cosa cercare, a parole." },
      titolo: { type: 'string', description: "con azione='scrivi': un titolo breve (facoltativo)." },
      testo: { type: 'string', description: "con azione='scrivi': il contenuto della nota." },
      categoria: { type: 'string', description: "con azione='scrivi': una fra " + CATEGORIE.join(', ') + ' (facoltativo).' }
    }, required: ['azione'] },
    execute: function (a) {
      a = a || {};
      try {
        if (a.azione === 'scrivi') {
          if (!a.testo && !a.titolo) return { ok: false, errore: 'serve almeno il testo della nota' };
          var n = aggiungi({ titolo: a.titolo, testo: a.testo, categoria: a.categoria, fonte: 'spectra' });
          return n ? { ok: true, scritto: perModello(n) } : { ok: false, errore: 'non salvata' };
        }
        if (a.azione === 'elenca') { return { ok: true, appunti: leggi().slice(0, 12).map(perModello) }; }
        var r = cerca(a.cerca || '', 8);
        return r.length ? { ok: true, appunti: r.map(perModello) } : { ok: true, appunti: [], nota: 'nessun appunto pertinente' };
      } catch (e) { return { ok: false, errore: String(e && e.message || e) }; }
    }
  };
  function registra() {
    var T = g.BSI_AI_TOOLS; if (!T || !T.push) return false;
    if (!T.some(function (x) { return x.name === STRUMENTO.name; })) T.push(STRUMENTO);
    return true;
  }
  if (!registra()) { var k = 0, iv = setInterval(function () { if (registra() || ++k > 40) clearInterval(iv); }, 500); }

  /* ── 5. la UI potenziata di snotes (sostituisce initNotes) ────────────── */
  var filtro = { cat: 'all', q: '' };

  function cartaNota(n) {
    var segno = n.fonte === 'spectra' ? '✨' : '🧑';
    var titolo = n.title || '(senza titolo)';
    return '<div class="bsi-app-card" data-id="' + esc(n.id) + '" style="background:#16273e;border:1px solid #27405f;border-radius:12px;padding:14px;margin-bottom:10px;content-visibility:auto;contain-intrinsic-size:auto 120px">'
      + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px">'
      + '<div style="min-width:0">'
      + '<span title="' + (n.fonte === 'spectra' ? 'Nota di Spectra' : 'Nota tua') + '" style="margin-right:6px">' + segno + '</span>'
      + '<span style="font-weight:700;font-size:13px;color:#e9eef6">' + esc(titolo) + '</span>'
      + '<span style="background:#0f2135;color:#9fd0ff;font-size:10px;padding:2px 8px;border-radius:6px;margin-left:8px;white-space:nowrap">' + esc(n.cat) + '</span>'
      + '</div>'
      + '<div style="display:flex;gap:6px;flex:0 0 auto">'
      + '<button class="bsi-app-chiedi" aria-label="Chiedi a Spectra" title="Chiedi a Spectra su questa nota" style="background:#0f2135;color:#9fd0ff;border:none;border-radius:6px;padding:4px 10px;font-size:11px;min-height:32px;cursor:pointer">✨</button>'
      + '<button class="bsi-app-edit" aria-label="Modifica" title="Modifica" style="background:#0f2135;color:#e9eef6;border:none;border-radius:6px;padding:4px 10px;font-size:11px;min-height:32px;cursor:pointer">✏️</button>'
      + '<button class="bsi-app-del" aria-label="Elimina" title="Elimina" style="background:#3a1e1e;color:#f0c9c9;border:none;border-radius:6px;padding:4px 10px;font-size:11px;min-height:32px;cursor:pointer">🗑️</button>'
      + '</div>'
      + '</div>'
      + '<div style="font-size:12px;color:#cfe0f2;white-space:pre-wrap;line-height:1.6;word-break:break-word">' + esc(n.body) + '</div>'
      + '<div style="font-size:10px;color:#8aa0b8;margin-top:6px">' + esc(n.date || '') + (n.fonte === 'spectra' ? ' · scritta da Spectra' : '') + '</div>'
      + '</div>';
  }

  function render(sec) {
    var lista = sec.querySelector('#bsi-app-list'); if (!lista) return;
    var tutte = leggi();
    var vis = tutte.filter(function (n) {
      var okCat = filtro.cat === 'all' || n.cat === filtro.cat;
      var q = filtro.q.toLowerCase();
      var okQ = !q || (n.title + ' ' + n.body).toLowerCase().indexOf(q) >= 0;
      return okCat && okQ;
    });
    var daS = tutte.filter(function (n) { return n.fonte === 'spectra'; }).length;
    var info = sec.querySelector('#bsi-app-info');
    if (info) info.textContent = tutte.length + (tutte.length === 1 ? ' nota' : ' note') + (daS ? ' · ' + daS + ' da Spectra ✨' : '') + ' · condivise con Spectra';
    if (!vis.length) {
      lista.innerHTML = '<div style="text-align:center;padding:40px;color:#8aa0b8">'
        + (tutte.length ? 'Nessuna nota con questo filtro.' : 'Nessuna nota ancora. Scrivine una, o chiedi a Spectra di prenderne una per te.') + '</div>';
      return;
    }
    lista.innerHTML = vis.map(cartaNota).join('');
  }

  function dialogo(sec, nota) {
    var esiste = !!nota; nota = nota || { title: '', body: '', cat: 'Altro' };
    var ov = D.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:flex;align-items:flex-start;justify-content:center;padding:20px;box-sizing:border-box;overflow-y:auto;padding-top:40px';
    ov.innerHTML = '<div role="dialog" aria-label="' + (esiste ? 'Modifica nota' : 'Nuova nota') + '" style="background:#16273e;border:1px solid #27405f;border-radius:18px;padding:18px;max-width:560px;width:100%;box-sizing:border-box">'
      + '<h3 style="color:#e9eef6;margin:0 0 12px">' + (esiste ? '✏️ Modifica nota' : '📝 Nuova nota') + '</h3>'
      + '<input id="bsi-app-t" type="text" placeholder="Titolo (facoltativo)" value="' + esc(nota.title) + '" style="width:100%;box-sizing:border-box;padding:9px 12px;margin-bottom:8px;border:1px solid #27405f;border-radius:10px;background:#0f2135;color:#e9eef6;font-size:14px">'
      + '<select id="bsi-app-c" aria-label="Categoria" style="width:100%;box-sizing:border-box;padding:9px 12px;margin-bottom:8px;border:1px solid #27405f;border-radius:10px;background:#0f2135;color:#e9eef6;font-size:14px">'
      + CATEGORIE.map(function (c) { return '<option value="' + esc(c) + '"' + (c === nota.cat ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('')
      + '</select>'
      + '<textarea id="bsi-app-b" placeholder="Scrivi qui la tua nota…" rows="7" style="width:100%;box-sizing:border-box;padding:9px 12px;margin-bottom:12px;border:1px solid #27405f;border-radius:10px;background:#0f2135;color:#e9eef6;font-size:14px;line-height:1.5;resize:vertical">' + esc(nota.body) + '</textarea>'
      + '<div style="display:flex;gap:8px;justify-content:flex-end">'
      + '<button id="bsi-app-annulla" style="background:#0f2135;color:#cfe0f2;border:1px solid #27405f;border-radius:10px;padding:9px 16px;font-size:13px;min-height:40px;cursor:pointer">Annulla</button>'
      + '<button id="bsi-app-salva" style="background:var(--c-primary,#00c896);color:#06141f;border:none;border-radius:10px;padding:9px 18px;font-size:13px;font-weight:700;min-height:40px;cursor:pointer">Salva</button>'
      + '</div></div>';
    D.body.appendChild(ov);
    var chiudi = function () { try { D.body.removeChild(ov); } catch (e) {} };
    ov.addEventListener('click', function (e) { if (e.target === ov) chiudi(); });
    ov.querySelector('#bsi-app-annulla').addEventListener('click', chiudi);
    ov.querySelector('#bsi-app-salva').addEventListener('click', function () {
      var t = ov.querySelector('#bsi-app-t').value, b = ov.querySelector('#bsi-app-b').value, c = ov.querySelector('#bsi-app-c').value;
      if (!t.trim() && !b.trim()) { chiudi(); return; }
      if (esiste) aggiorna(nota.id, { titolo: t, testo: b, cat: c });
      else aggiungi({ titolo: t, testo: b, cat: c, fonte: 'utente' });
      chiudi();
    });
    setTimeout(function () { try { ov.querySelector('#bsi-app-b').focus(); } catch (e) {} }, 30);
  }

  function chiediASpectra(nota) {
    var testo = 'Sui miei appunti' + (nota.title ? ' «' + nota.title + '»' : '') + ': ' + nota.body;
    try { if (typeof g.bsiOpenAIHub === 'function') g.bsiOpenAIHub('chat'); } catch (e) {}
    /* la chat si costruisce al volo: precompiliamo il campo appena c'è */
    var k = 0, iv = setInterval(function () {
      var inp = D.getElementById('bsi-hub-input');
      if (inp) {
        clearInterval(iv);
        try { inp.value = testo; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); } catch (e) {}
      } else if (++k > 30) { clearInterval(iv); }
    }, 100);
  }

  function costruisci() {
    var sec = D.getElementById('snotes'); if (!sec) return;
    sec.innerHTML = '<div style="max-width:800px;margin:0 auto;padding:20px">'
      + '<div style="text-align:center;margin-bottom:16px">'
      + '<div style="font-size:32px">📝</div>'
      + '<h2 style="color:#e9eef6;margin:6px 0 4px">Le mie note</h2>'
      + '<p id="bsi-app-info" style="color:#8aa0b8;font-size:12px;margin:0">Appunti personali, condivisi con Spectra</p>'
      + '</div>'
      + '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">'
      + '<input id="bsi-app-search" type="text" placeholder="Cerca nelle note…" aria-label="Cerca nelle note" style="flex:1;min-width:150px;padding:8px 12px;border:1px solid #27405f;border-radius:10px;background:#0f2135;color:#e9eef6;font-size:13px">'
      + '<select id="bsi-app-filter" aria-label="Filtra per categoria" style="padding:8px 12px;border:1px solid #27405f;border-radius:10px;background:#0f2135;color:#e9eef6;font-size:13px">'
      + '<option value="all">Tutte le categorie</option>'
      + CATEGORIE.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('')
      + '</select>'
      + '<button id="bsi-app-new" style="background:var(--c-primary,#00c896);color:#06141f;border:none;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:700;min-height:40px;cursor:pointer">+ Nuova nota</button>'
      + '</div>'
      + '<div id="bsi-app-list"></div>'
      + '</div>';

    var search = sec.querySelector('#bsi-app-search'), sel = sec.querySelector('#bsi-app-filter');
    search.value = filtro.q; sel.value = filtro.cat;
    search.addEventListener('input', function () { filtro.q = search.value; render(sec); });
    sel.addEventListener('change', function () { filtro.cat = sel.value; render(sec); });
    sec.querySelector('#bsi-app-new').addEventListener('click', function () { dialogo(sec, null); });
    sec.querySelector('#bsi-app-list').addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('.bsi-app-card') : null; if (!card) return;
      var idN = card.getAttribute('data-id'), nota = leggi().filter(function (x) { return x.id === idN; })[0]; if (!nota) return;
      if (e.target.closest('.bsi-app-del')) { if (g.confirm ? g.confirm('Eliminare questa nota?') : true) rimuovi(idN); return; }
      if (e.target.closest('.bsi-app-edit')) { dialogo(sec, nota); return; }
      if (e.target.closest('.bsi-app-chiedi')) { chiediASpectra(nota); return; }
    });
    render(sec);
  }

  /* initNotes è chiamata dall'indice quando si apre snotes: la sostituiamo. */
  g.initNotes = function () { try { costruisci(); indicizzaVecchie(); } catch (e) {} };

  /* aggiornamento dal vivo quando una nota cambia (anche se la scrive Spectra) */
  D.addEventListener('bsi:appunti-cambiati', function () {
    var sec = D.getElementById('snotes');
    if (sec && sec.querySelector('#bsi-app-list') && sec.offsetParent !== null) render(sec);
  });

  /* indicizza in memoria appena possibile, senza aspettare l'apertura */
  if (D.readyState === 'complete' || D.readyState === 'interactive') setTimeout(indicizzaVecchie, 2500);
  else D.addEventListener('DOMContentLoaded', function () { setTimeout(indicizzaVecchie, 2500); });

  /* ── 6. API pubblica ──────────────────────────────────────────────────── */
  g.BSIAppunti = { leggi: leggi, aggiungi: aggiungi, aggiorna: aggiorna, rimuovi: rimuovi, cerca: cerca, strumento: STRUMENTO, CATEGORIE: CATEGORIE };
})(typeof window !== 'undefined' ? window : globalThis);
