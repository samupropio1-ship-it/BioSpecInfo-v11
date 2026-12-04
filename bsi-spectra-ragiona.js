/* ─────────────────────────────────────────────────────────────────────
   bsi-spectra-ragiona.js — 🧠 Spectra Ragiona (modalità ragionamento profondo)
   ─────────────────────────────────────────────────────────────────────
   Idea presa da jarvis-base (J.A.R.V.I.S. 1.0 Base, di Andrea Buzzatti,
   licenza MIT — https://github.com/AndreaBuzzatti/jarvis-base): la sua
   modalità «Jarvis ragiona» fa un passaggio di ragionamento profondo e
   DIVIDE la risposta in un SOMMARIO parlato breve e nello SVOLGIMENTO
   completo scritto. Qui la stessa idea è portata DENTRO Spectra, nel
   browser, riusando il ponte che Spectra ha già:

     · il modello e la chiave attivi dell'utente  → window.bsiLLM
     · lo streaming della risposta                → window.bsiStreamChat
     · la voce di Spectra                          → BSISpectraLive.parla

   La chiave NON lascia il dispositivo: è la stessa della chat di Spectra.
   Senza modello (o offline) Spectra ragiona lo stesso, con il risolutore
   locale dell'app (BSIAssistente): niente promesse vuote.

   Il nucleo (il prompt di ragionamento e la divisione sommario/svolgimento)
   è PURO — niente DOM — ed è validato a parte.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  var t = (F && F.t) ? F.t : function (it, en) { return it; };

  /* ════════════════════════════════════════════════════════════════════
     1. NUCLEO PURO — il prompt del ragionamento e la divisione della risposta
     ════════════════════════════════════════════════════════════════════ */
  var PROMPT = "Sei Spectra, l'intelligenza scientifica di BioSpecInfo. Entra in MODALITÀ RAGIONAMENTO PROFONDO: " +
    "prenditi i passaggi che servono, scomponi il problema, invoca gli strumenti per ogni quantità numerica invece " +
    "di stimarla, e verifica i risultati per coerenza dimensionale e ordine di grandezza. " +
    "STRUTTURA OBBLIGATORIA della risposta, in quest'ordine ESATTO: " +
    "1) un SOMMARIO di una-tre frasi, adatto a essere letto ad alta voce (niente simboli illeggibili, niente elenchi); " +
    "2) una riga con SOLO tre trattini: ---; " +
    "3) lo SVOLGIMENTO completo e dettagliato, con i passaggi, le formule e le verifiche. " +
    "Rispondi nella stessa lingua dell'utente.";

  /* Divide la risposta nel SOMMARIO parlato e nello SVOLGIMENTO scritto, sulla
     prima riga fatta di soli --- (o ***, ———, ___). Senza quella riga, prende
     come sommario le prime frasi e come svolgimento tutto il testo. */
  function dividi(testo) {
    var s = String(testo == null ? '' : testo).replace(/\r\n/g, '\n');
    var m = s.match(/\n[ \t]*(?:-{3,}|\*{3,}|—{3,}|_{3,})[ \t]*(?:\n|$)/);
    if (m) {
      var sommario = s.slice(0, m.index).trim();
      var completo = s.slice(m.index + m[0].length).trim();
      if (sommario && completo) return { sommario: sommario, completo: completo, haSplit: true };
    }
    var frasi = s.trim().match(/[^.!?。]+[.!?。]+/g);
    var somm = frasi ? frasi.slice(0, 2).join(' ').trim() : s.trim().slice(0, 240);
    return { sommario: somm || s.trim().slice(0, 240), completo: s.trim(), haSplit: false };
  }

  /* Che cosa Spectra legge ad alta voce: il solo sommario (come jarvis-base). */
  function perParlare(testo) { return dividi(testo).sommario; }

  /* ════════════════════════════════════════════════════════════════════
     2. IL PONTE — modello attivo, streaming, voce   (riuso, nessun segreto)
     ════════════════════════════════════════════════════════════════════ */
  function modelloAttivo() {
    var L = g.bsiLLM; if (!L || !g.bsiStreamChat) return null;
    try { var p = L.provider(), k = p ? L.chiave(p) : null; return (p && k) ? { p: p, k: k } : null; } catch (e) { return null; }
  }
  function online() { return (typeof navigator === 'undefined') || navigator.onLine !== false; }
  function parla(testo) {
    if (!testo) return;
    var L = g.BSISpectraLive;
    if (L && L.parla) { try { L.parla(String(testo).slice(0, 6000)); return; } catch (e) {} }
    try { D.dispatchEvent(new CustomEvent('bsi-spectra-dice', { detail: { testo: String(testo) } })); } catch (e) {}
  }

  /* Via onesta senza modello: il risolutore locale dell'app. */
  function ragionaLocale(domanda) {
    var A = g.BSIAssistente, r = null;
    try { r = (A && A.rispondi) ? A.rispondi(domanda, null) : null; } catch (e) { r = null; }
    if (!r || r.errore || !r.titolo) {
      return { ok: false, sommario: t('Per ragionare a fondo mi serve un modello (scheda 💬 Chat → fornitore e chiave). Posso però aprirti lo strumento giusto dell’app.',
        'To reason in depth I need a model (💬 Chat tab → provider and key). But I can open the right tool of the app for you.'), completo: '', via: 'nessuno' };
    }
    var somm = r.titolo + (r.risultati && r.risultati.length ? ('. ' + r.risultati.map(function (x) { return x.nome + ' = ' + x.v + ' ' + (x.u || ''); }).join('; ')) : '.');
    var completo = (r.passi || []).map(function (p, i) { return (i + 1) + '. ' + (p.titolo || '') + '\n' + String(p.html || '').replace(/<[^>]+>/g, ''); }).join('\n\n');
    return { ok: true, sommario: somm, completo: completo || somm, via: 'locale', titolo: r.titolo };
  }

  /* Il ragionamento vero col modello. Ritorna una Promise con {ok,sommario,completo,via}. */
  function ragiona(domanda, opz) {
    opz = opz || {};
    domanda = String(domanda || '').trim();
    if (!domanda) return Promise.resolve({ ok: false, sommario: '', completo: '', via: 'vuoto' });
    var M = modelloAttivo();
    if (!M || !online()) {
      var loc = ragionaLocale(domanda);
      if (opz.onToken) opz.onToken('', loc.completo || loc.sommario);
      if (opz.parla !== false) parla(loc.sommario);
      if (opz.onDone) opz.onDone(loc);
      return Promise.resolve(loc);
    }
    var messaggi = [{ role: 'user', content: domanda }], acc = '';
    return g.bsiStreamChat(M.p, M.k, messaggi, PROMPT, {
      onToken: function (tok, full) { acc = full; if (opz.onToken) opz.onToken(tok, full); },
      onDone: function () {}
    }).then(function (testo) {
      var d = dividi(testo || acc);
      var out = { ok: true, sommario: d.sommario, completo: d.completo, haSplit: d.haSplit, via: 'modello', testo: testo || acc };
      if (opz.parla !== false) parla(d.sommario);
      if (opz.onDone) opz.onDone(out);
      return out;
    }).catch(function (e) {
      var err = { ok: false, sommario: t('Ragionamento non riuscito: ', 'Reasoning failed: ') + ((e && e.message) || e), completo: '', via: 'errore', errore: (e && e.message) || String(e) };
      if (opz.onDone) opz.onDone(err);
      return err;
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     3. IL PANNELLO — un riquadro sopra l'app (nessuna sezione nuova nel menu)
     ════════════════════════════════════════════════════════════════════ */
  var CSS = '.sRag-velo{position:fixed;inset:0;z-index:99998;background:rgba(4,10,20,.62);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center}' +
    '.sRag-card{width:min(760px,96vw);max-height:88vh;margin:0 0 2vh;display:flex;flex-direction:column;background:#0b1626;border:1px solid #27405e;border-radius:18px 18px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.5);overflow:hidden}' +
    '.sRag-testa{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #1b2f48;background:linear-gradient(135deg,rgba(124,111,255,.18),rgba(94,234,212,.1))}' +
    '.sRag-tit{flex:1;font:800 1.05rem system-ui,sans-serif;color:#eaf2fb}' +
    '.sRag-x{border:0;background:#13273e;color:#cfe0f2;border-radius:10px;width:34px;height:34px;font-size:1.1rem;cursor:pointer}' +
    '.sRag-corpo{padding:14px 16px;overflow-y:auto}' +
    '.sRag-in{width:100%;box-sizing:border-box;min-height:58px;resize:vertical;border-radius:12px;border:1px solid #2a3a52;background:#0a1626;color:#eaf2fb;padding:10px;font:500 .95rem system-ui,sans-serif}' +
    '.sRag-go{margin-top:8px;padding:11px 18px;border:0;border-radius:12px;background:linear-gradient(135deg,#7c6fff,#5eead4);color:#06121f;font:800 1rem system-ui,sans-serif;cursor:pointer}' +
    '.sRag-somm{margin:12px 0;padding:12px 14px;border-radius:12px;background:rgba(94,234,212,.12);border:1px solid #2f6;color:#eafff8;font:600 1rem/1.5 system-ui,sans-serif}' +
    '.sRag-somm b{display:block;color:#5eead4;font-size:.78rem;letter-spacing:.06em;margin-bottom:4px}' +
    '.sRag-full{margin-top:8px;color:#dbe7f6;font:400 .95rem/1.6 system-ui,sans-serif;white-space:pre-wrap;word-wrap:break-word}' +
    '.sRag-full h4{color:#9fe7ff;margin:10px 0 4px}' +
    '.sRag-nota{color:#9fb1c6;font:500 .86rem system-ui,sans-serif;margin:6px 0}';

  function stile() { if (!D.getElementById('sRag-css')) { var s = D.createElement('style'); s.id = 'sRag-css'; s.textContent = CSS; D.head.appendChild(s); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function md(s) { return g.bsiMarkdownToHtml ? g.bsiMarkdownToHtml(String(s || '')) : esc(s).replace(/\n/g, '<br>'); }

  var _velo = null;
  function chiudi() { if (_velo && _velo.parentNode) _velo.parentNode.removeChild(_velo); _velo = null; }
  function apri(domanda) {
    stile(); chiudi();
    var velo = D.createElement('div'); velo.className = 'sRag-velo'; _velo = velo;
    velo.addEventListener('click', function (e) { if (e.target === velo) chiudi(); });
    var card = D.createElement('div'); card.className = 'sRag-card';
    var testa = D.createElement('div'); testa.className = 'sRag-testa';
    testa.innerHTML = '<div class="sRag-tit">🧠 ' + t('Spectra ragiona', 'Spectra reasons') + '</div>';
    var x = D.createElement('button'); x.className = 'sRag-x'; x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', t('chiudi', 'close')); x.onclick = chiudi;
    testa.appendChild(x);
    var corpo = D.createElement('div'); corpo.className = 'sRag-corpo';
    var inp = D.createElement('textarea'); inp.className = 'sRag-in'; inp.id = 'sRagIn';
    inp.placeholder = t('Scrivi un problema o una domanda: Spectra ci ragiona a fondo, ti dice il succo a voce e ti scrive lo svolgimento completo.', 'Type a problem or question: Spectra reasons in depth, tells you the gist aloud and writes the full working.');
    var go = D.createElement('button'); go.className = 'sRag-go'; go.id = 'sRagGo'; go.type = 'button'; go.textContent = '🧠 ' + t('Ragiona', 'Reason');
    var out = D.createElement('div'); out.id = 'sRagOut'; out.style.marginTop = '10px';
    corpo.appendChild(inp); corpo.appendChild(go); corpo.appendChild(out);
    card.appendChild(testa); card.appendChild(corpo); velo.appendChild(card);
    (D.body || D.documentElement).appendChild(velo);

    function esegui() {
      var q = inp.value.trim(); if (!q) { out.innerHTML = '<div class="sRag-nota">' + t('Scrivi prima una domanda.', 'Type a question first.') + '</div>'; return; }
      go.disabled = true;
      out.innerHTML = '<div class="sRag-nota">🧠 ' + (modelloAttivo() && online() ? t('Spectra ragiona…', 'Spectra is reasoning…') : t('Spectra ragiona con il risolutore locale…', 'Spectra reasons with the local solver…')) + '</div>' +
        '<div class="sRag-full" id="sRagLive"></div>';
      var live = D.getElementById('sRagLive');
      ragiona(q, {
        onToken: function (tok, full) { if (live) live.innerHTML = md(dividi(full).completo || full); },
        onDone: function (r) {
          go.disabled = false;
          var h = '';
          if (r.sommario) h += '<div class="sRag-somm"><b>' + t('IN BREVE (detto a voce)', 'IN BRIEF (spoken aloud)') + '</b>' + esc(r.sommario) + '</div>';
          if (r.completo) h += '<h4>' + t('Svolgimento completo', 'Full working') + '</h4><div class="sRag-full">' + md(r.completo) + '</div>';
          if (!r.ok && !r.completo) h += '<div class="sRag-nota">' + esc(r.sommario) + '</div>';
          out.innerHTML = h;
        }
      });
    }
    go.addEventListener('click', esegui);
    if (domanda) { inp.value = String(domanda); esegui(); } else { try { inp.focus(); } catch (e) {} }
    return velo;
  }

  /* ════════════════════════════════════════════════════════════════════
     4. STRUMENTO IA — Spectra può ragionare a comando («ragiona su…»)
     ════════════════════════════════════════════════════════════════════ */
  var STRUMENTO = {
    name: 'spectra_ragiona',
    description: 'Fa ragionare Spectra a FONDO su un problema o una domanda complessa: un passaggio di ragionamento profondo che restituisce un SOMMARIO breve (letto ad alta voce) e lo SVOLGIMENTO completo scritto, mostrati in un riquadro. Usa il modello e la chiave già attivi dell\'utente (nessun dato lascia il dispositivo); senza modello ragiona con il risolutore locale dell\'app. Usalo quando l\'utente chiede di «ragionare», «pensare a fondo», di un\'analisi approfondita o di un problema difficile da svolgere con calma.',
    parameters: {
      type: 'object',
      properties: {
        domanda: { type: 'string', description: 'Il problema o la domanda su cui ragionare a fondo. Opzionale: se assente apre il riquadro vuoto pronto per scrivere.' }
      },
      required: []
    },
    execute: function (a) {
      a = a || {};
      var q = a.domanda ? String(a.domanda).trim() : '';
      try { apri(q); } catch (e) {}
      if (!q) return Promise.resolve({ ok: true, aperto: true });
      return ragiona(q, { parla: true }).then(function (r) {
        return { ok: r.ok, via: r.via, sommario: r.sommario, svolgimento: (r.completo || '').slice(0, 2000) };
      });
    }
  };
  function registra() { var Ts = g.BSI_AI_TOOLS; if (!Ts || !Ts.push) return false; if (!Ts.some(function (x) { return x.name === STRUMENTO.name; })) Ts.push(STRUMENTO); return true; }
  if (!registra()) { var kk = 0, ti = setInterval(function () { if (registra() || ++kk > 40) clearInterval(ti); }, 500); }

  /* ════════════════════════════════════════════════════════════════════
     5. EXPORT (per i banchi di prova e per gli altri moduli)
     ════════════════════════════════════════════════════════════════════ */
  g.BSISpectraRagiona = {
    PROMPT: PROMPT, dividi: dividi, perParlare: perParlare,
    modelloAttivo: modelloAttivo, ragiona: ragiona, ragionaLocale: ragionaLocale,
    apri: apri, chiudi: chiudi, STRUMENTO: STRUMENTO
  };
})(typeof window !== 'undefined' ? window : globalThis);
