/* ═══════════════════════════════════════════════════════════════════════════
   bsi-spectra-live.js — Spectra dal vivo: voce, volto, occhi e mani
   BioSpecInfo · © Samuele Pio Provenzano

   COSA AGGIUNGE A SPECTRA

   Spectra sa gia' ragionare, usare strumenti, ricordare e ascoltare «Hey
   Spectra». Qui diventa un assistente da parlarci, non solo da scriverci:

   · una CONSOLE a tutto schermo, con anelli che reagiscono alla voce (il
     microfono passa da un analizzatore Web Audio), lo stato (ascolto,
     elaboro, parlo), la trascrizione dal vivo e una telemetria della
     sessione: ora, materia, sezione aperta, schede da ripassare, fornitore;
   · la CONVERSAZIONE A MANI LIBERE: ascolta, risponde a voce frase per
     frase con la voce italiana migliore che il sistema offre, e torna ad
     ascoltare da sola; «stop» o un tocco la interrompono;
   · i COMANDI LOCALI, che funzionano senza rete e senza chiave: aprire una
     sezione o cambiare materia, calcolare, derivare e integrare, cercare una
     costante, convertire unita', definire un termine, fare un grafico,
     interrogare, dire dove ci si trova, muovere un cursore, cambiare scheda,
     fermare un'animazione. Tutto il resto va al modello, se c'e';
   · la CONSAPEVOLEZZA DELLO SCHERMO: a ogni domanda Spectra riceve dove si
     trova l'utente (materia, sezione, scheda, valori dei cursori, testo
     della nota), e ha strumenti per agire sulla pagina come farebbe la mano
     dell'utente;
   · la PROATTIVITA': aprendo la console fa il punto — saluto, materia,
     flashcard in scadenza, errori dei quiz da ripassare — e lo dice.

   Fantascienza resta l'intelligenza; tutto il resto qui e' vero, e se una
   capacita' del browser manca (riconoscimento vocale, sintesi), lo dice.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';

  function t(it, en) { return (globale.BSILingue && globale.BSILingue.corrente && globale.BSILingue.corrente() === 'en') ? en : it; }
  function lingua() { return (globale.BSILingue && globale.BSILingue.corrente && globale.BSILingue.corrente() === 'en') ? 'en' : 'it'; }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function norm(s) { s = String(s || '').toLowerCase(); if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); return s.replace(/[^a-z0-9²³⁻\s.,+\-*/^()=]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function materia() { return globale.BSIMaterie ? globale.BSIMaterie.corrente() : 'chimica'; }
  function nomeMateria(m) { var M = globale.BSIMaterie && globale.BSIMaterie.MATERIE[m]; return M ? t(M.nm[0], M.nm[1]) : m; }
  var PRE = { fisica: 'fis', matematica: 'mat', chimica: 'chi' };

  /* ═══ 1. LO SCHERMO: dove si trova l'utente, e cosa vede ═══════════════ */
  function sezioneAttiva() {
    var tutte = document.querySelectorAll('.section');
    for (var i = 0; i < tutte.length; i++) { var s = tutte[i]; if (s.offsetParent !== null && s.getBoundingClientRect().height > 40 && (s.classList.contains('on') || getComputedStyle(s).display !== 'none')) return s; }
    return null;
  }
  function pannelloAttivo(sez) {
    if (!sez) return null;
    var p = [].filter.call(sez.querySelectorAll('[role=tabpanel]'), function (x) { return x.offsetParent !== null; })[0];
    return p || sez;
  }
  function etichettaDi(el) {
    var l = el.getAttribute('aria-label'); if (l) return l;
    var c = el.closest('.bsiFX-cursore, label'); if (c) { var sp = c.querySelector('span'); if (sp) return sp.textContent; return c.textContent; }
    return el.name || el.id || '';
  }
  function leggiSchermo() {
    var sez = sezioneAttiva(), pan = pannelloAttivo(sez), out = { materia: materia(), sezione: null, titolo: null, scheda: null, controlli: [], schede: [], pulsanti: [], testo: '' };
    if (!sez) return out;
    out.sezione = sez.id;
    var tit = sez.querySelector('.section-title, .bsiFX-titolo, h2, h3'); out.titolo = tit ? tit.textContent.trim().slice(0, 120) : null;
    var sch = sez.querySelectorAll('.bsiFX-schede button');
    out.schede = [].map.call(sch, function (b) { return b.textContent.trim(); });
    var on = [].filter.call(sch, function (b) { return b.getAttribute('aria-selected') === 'true' || b.classList.contains('on'); })[0];
    out.scheda = on ? on.textContent.trim() : null;
    if (pan) {
      [].forEach.call(pan.querySelectorAll('input[type=range], select, input[type=number]'), function (c) {
        if (c.offsetParent === null) return;
        var v = { etichetta: etichettaDi(c).trim().slice(0, 80), tipo: c.tagName === 'SELECT' ? 'scelta' : 'cursore', valore: c.value };
        if (c.tagName === 'SELECT') { v.opzioni = [].map.call(c.options, function (o) { return o.textContent.trim(); }).slice(0, 12); v.valore = c.options[c.selectedIndex] ? c.options[c.selectedIndex].textContent.trim() : c.value; }
        else { v.min = c.min; v.max = c.max; v.passo = c.step; }
        out.controlli.push(v);
      });
      out.pulsanti = [].map.call(pan.querySelectorAll('button'), function (b) { return b.offsetParent !== null ? (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 40) : ''; }).filter(Boolean).slice(0, 20);
      var nota = pan.querySelector('.bsiFX-nota'); out.testo = ((nota ? nota.textContent : pan.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 1400);
    }
    return out;
  }
  /* il contesto che va a Spectra a ogni domanda: breve, perche' costa token */
  function contestoSchermo() {
    var s = leggiSchermo(); if (!s.sezione) return '';
    var r = '\n[SCHERMO DELL\'UTENTE ADESSO — usa questi dati quando dice «qui», «questo», «cosa vedo»]\n' +
      'Materia: ' + s.materia + ' · sezione: ' + (s.titolo || s.sezione) + ' (id ' + s.sezione + ')' + (s.scheda ? ' · scheda: ' + s.scheda : '') + '\n';
    if (s.controlli.length) r += 'Controlli: ' + s.controlli.slice(0, 10).map(function (c) { return c.etichetta + ' = ' + c.valore; }).join('; ') + '\n';
    if (s.testo) r += 'Testo visibile: ' + s.testo.slice(0, 700) + '\n';
    return r;
  }

  /* ═══ 2. LE MANI: agire sulla pagina ═══════════════════════════════════ */
  function trovaPerNome(lista, nome, testo) {
    var q = norm(nome); if (!q) return null;
    var migliore = null, punti = 0;
    lista.forEach(function (el) {
      var s = norm(testo(el)); if (!s) return;
      var p = s === q ? 100 : s.indexOf(q) >= 0 ? 60 + q.length : q.split(' ').filter(function (w) { return w.length > 2 && s.indexOf(w) >= 0; }).length * 10;
      if (p > punti) { punti = p; migliore = el; }
    });
    return punti >= 10 ? migliore : null;
  }
  function impostaControllo(nome, valore) {
    var pan = pannelloAttivo(sezioneAttiva()); if (!pan) return { ok: false, errore: t('nessuna sezione aperta', 'no open section') };
    var cc = [].filter.call(pan.querySelectorAll('input[type=range], select, input[type=number]'), function (c) { return c.offsetParent !== null; });
    var c = trovaPerNome(cc, nome, etichettaDi); if (!c) return { ok: false, errore: t('controllo non trovato: ', 'control not found: ') + nome, disponibili: cc.map(etichettaDi) };
    if (c.tagName === 'SELECT') {
      var o = trovaPerNome([].slice.call(c.options), String(valore), function (x) { return x.textContent; });
      if (!o) return { ok: false, errore: t('opzione non trovata', 'option not found'), opzioni: [].map.call(c.options, function (x) { return x.textContent; }) };
      c.value = o.value; c.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, controllo: etichettaDi(c), valore: o.textContent };
    }
    var v = parseFloat(String(valore).replace(',', '.')); if (!isFinite(v)) return { ok: false, errore: t('valore non numerico', 'not a number') };
    var lo = parseFloat(c.min), hi = parseFloat(c.max); if (isFinite(lo)) v = Math.max(lo, v); if (isFinite(hi)) v = Math.min(hi, v);
    c.value = v; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, controllo: etichettaDi(c), valore: c.value, limitato: v !== parseFloat(String(valore).replace(',', '.')) };
  }
  function scegliScheda(nome) {
    var sez = sezioneAttiva(); if (!sez) return { ok: false, errore: t('nessuna sezione aperta', 'no open section') };
    var b = trovaPerNome([].slice.call(sez.querySelectorAll('.bsiFX-schede button, [role=tab]')), nome, function (x) { return x.textContent; });
    if (!b) return { ok: false, errore: t('scheda non trovata', 'tab not found') };
    b.click(); return { ok: true, scheda: b.textContent.trim() };
  }
  function premiPulsante(nome) {
    var pan = pannelloAttivo(sezioneAttiva()); if (!pan) return { ok: false, errore: t('nessuna sezione aperta', 'no open section') };
    var b = trovaPerNome([].filter.call(pan.querySelectorAll('button'), function (x) { return x.offsetParent !== null; }), nome, function (x) { return (x.getAttribute('aria-label') || '') + ' ' + x.textContent; });
    if (!b) return { ok: false, errore: t('pulsante non trovato', 'button not found') };
    b.click(); return { ok: true, pulsante: (b.getAttribute('aria-label') || b.textContent).trim() };
  }
  function pausaAnimazioni(ferma) {
    var pan = pannelloAttivo(sezioneAttiva()); if (!pan) return { ok: false };
    var n = 0;
    [].forEach.call(pan.querySelectorAll('.bsiFX-anim button'), function (b) { var s = b.textContent; if ((ferma && /❚❚/.test(s)) || (!ferma && /▶/.test(s))) { b.click(); n++; } });
    return { ok: n > 0, animazioni: n };
  }
  function sezioni() {
    return [].map.call(document.querySelectorAll('.nav-btn[data-s]'), function (b) { return { id: b.getAttribute('data-s'), nome: b.textContent.trim() }; }).filter(function (s) { return s.nome && s.id !== 'sai'; });
  }
  function apriSezione(nome) {
    /* (v249) L'IDENTIFICATIVO ESATTO VIENE PRIMA. Trovato dal giro di controllo di tutte le sezioni: chiedendo «smo»
       (Orbitali MO) si apriva «smol» (Molecola), «scalc» → «scalcav», «squiz» → «squizspec», «scentro» →
       «scentrospettri», e cosi' «sdistr» e «sguida»: la ricerca per somiglianza del nome vinceva sull'identificativo.
       Dall'elenco dell'ologramma, da «🧠 Spiega» e dal navigatore quelle sei sezioni aprivano la sezione sbagliata. */
    if (globale.BSIFisica && globale.BSIFisica.chiuse && globale.BSIFisica.chiuse[nome]) nome = globale.BSIFisica.dove(nome)[0];
    var L = sezioni(), esatta = L.filter(function (s) { return s.id === nome; })[0];
    var x = esatta || trovaPerNome(L, nome, function (s) { return s.nome + ' ' + s.id; });
    if (!x) return { ok: false, errore: t('sezione non trovata: ', 'section not found: ') + nome };
    /* la sezione appartiene a una materia: se non e' quella corrente, prima si cambia materia,
       altrimenti la barra e il menu ✨ resterebbero di un'altra (il cambio fra gruppi lo fa da solo,
       goSection no) */
    var bt = document.querySelector('.nav-btn[data-s="' + x.id + '"]'), pan = bt && bt.closest('[id^="navGroup"]'), M = globale.BSIMaterie;
    if (pan && M && M.MATERIE && M.imposta) { var g = +pan.id.replace('navGroup', ''); for (var k in M.MATERIE) if (M.MATERIE[k].gruppi.indexOf(g) >= 0 && k !== M.corrente()) M.imposta(k); }
    if (typeof globale.goSection === 'function') globale.goSection(x.id);
    else if (typeof globale.goSection === 'function') globale.goSection(x.id); else { var b = document.querySelector('.nav-btn[data-s="' + x.id + '"]'); if (b) b.click(); }
    return { ok: true, id: x.id, nome: x.nome };
  }
  /* lo stato dello studio, dai salvataggi del kit (BSIStudio) */
  function studio(m) {
    m = m || materia();
    var r = { materia: m, daRipassare: 0, errori: 0, studiati: 0, flashTotali: 0 };
    try {
      var L = JSON.parse(localStorage.getItem('bsi-studio:' + m + ':leitner') || '{}'), D = globale.BSIStudio && globale.BSIStudio.dati(m);
      if (D && D.flash) { r.flashTotali = D.flash.length; r.daRipassare = D.flash.length - Object.keys(L).filter(function (k) { return L[k] >= 4; }).length; }
      var Q = JSON.parse(localStorage.getItem('bsi-studio:' + m + ':quiz') || '{}'); r.errori = (Q.errori || Q.sbagliate || []).length || 0;
      var S = JSON.parse(localStorage.getItem('bsi-studio:' + m + ':studiati') || '{}'); r.studiati = Array.isArray(S) ? S.length : Object.keys(S).length;
    } catch (e) {}
    return r;
  }

  /* gli strumenti nuovi per il modello: le stesse mani, descritte */
  var STRUMENTI = [
    { name: 'leggi_schermo', description: "Legge cosa ha davanti l'utente in questo momento: materia, sezione, scheda aperta, controlli (cursori e scelte con i valori), pulsanti e testo della nota. Usalo prima di rispondere a «qui», «questo grafico», «cosa vedo», o prima di muovere un controllo.", parameters: { type: 'object', properties: {} }, execute: function () { return Object.assign({ ok: true }, leggiSchermo()); } },
    { name: 'imposta_controllo', description: "Muove un cursore o cambia una scelta nella scheda aperta, come farebbe l'utente (la simulazione si aggiorna). Il nome del controllo puo' essere parziale; il valore e' un numero per i cursori o il testo dell'opzione per le scelte.", parameters: { type: 'object', properties: { controllo: { type: 'string' }, valore: { type: 'string' } }, required: ['controllo', 'valore'] }, execute: function (a) { return impostaControllo(a.controllo, a.valore); } },
    { name: 'scegli_scheda', description: "Apre una scheda della sezione aperta (per nome, anche parziale).", parameters: { type: 'object', properties: { scheda: { type: 'string' } }, required: ['scheda'] }, execute: function (a) { return scegliScheda(a.scheda); } },
    { name: 'premi_pulsante', description: "Preme un pulsante della scheda aperta (per testo o etichetta, anche parziale), per esempio «Misura», «Lancia», «Ricomincia».", parameters: { type: 'object', properties: { pulsante: { type: 'string' } }, required: ['pulsante'] }, execute: function (a) { return premiPulsante(a.pulsante); } },
    { name: 'cambia_materia', description: "Passa a un'altra materia dell'app: chimica, fisica o matematica (la barra, il menu e i suggerimenti cambiano con lei).", parameters: { type: 'object', properties: { materia: { type: 'string', enum: ['chimica', 'fisica', 'matematica'] } }, required: ['materia'] }, execute: function (a) { if (!globale.BSIMaterie) return { ok: false }; globale.BSIMaterie.imposta(a.materia); return { ok: true, materia: a.materia }; } },
    { name: 'consulta_kit', description: "Cerca nel materiale di studio dell'app (riassunti, formulario, glossario, domande di quiz) della materia indicata. Usalo PRIMA di spiegare un argomento, una formula o una definizione, e cita che viene da BioSpecInfo: e' materiale verificato.", parameters: { type: 'object', properties: { materia: { type: 'string', enum: ['chimica', 'fisica', 'matematica'] }, tipo: { type: 'string', enum: ['riassunti', 'formule', 'glossario', 'quiz'] }, cerca: { type: 'string' } }, required: ['tipo', 'cerca'] },
      execute: function (a) {
        var m = a.materia || materia(), D = globale.BSIStudio && globale.BSIStudio.dati(m);
        if (!D) return { ok: false, errore: t('nessun kit di studio per ', 'no study kit for ') + m };
        var campi = { riassunti: ['tit', 'testo'], formule: ['nm', 'f', 'note'], glossario: ['t', 'd'], quiz: ['d', 'sp'] }[a.tipo] || ['t'];
        var L = (D[a.tipo] || []), r = cerca(L, a.cerca, campi).slice(0, a.tipo === 'riassunti' ? 3 : 8);
        return { ok: true, materia: m, trovati: r.length, risultati: r.map(function (x) { var o = {}; campi.concat(a.tipo === 'quiz' ? ['r', 'k'] : []).forEach(function (c) { o[c] = typeof x[c] === 'string' ? x[c].replace(/<[^>]+>/g, ' ').slice(0, 1500) : x[c]; }); return o; }) };
      } },
    { name: 'disegna_grafico', description: "Disegna sullo schermo il grafico di una o piu' funzioni di x, in una finestra sopra la pagina (sintassi: sin(x), x^2, exp(-x), ln(x), sqrt(x)...). Usalo quando un grafico aiuta a capire: studio di funzione, confronto di andamenti, leggi fisiche.", parameters: { type: 'object', properties: { funzioni: { type: 'array', items: { type: 'string' } }, xmin: { type: 'number' }, xmax: { type: 'number' } }, required: ['funzioni'] },
      execute: function (a) {
        var A = globale.BSIAttrezzi; if (!A) return { ok: false };
        A.apri('grafico', materia());
        setTimeout(function () { var i = document.getElementById('bsiAT-in'), x0 = document.getElementById('bsiAT-a'), x1 = document.getElementById('bsiAT-b'); if (!i) return; i.value = (a.funzioni || []).join('; '); if (x0 && a.xmin != null) x0.value = a.xmin; if (x1 && a.xmax != null) x1.value = a.xmax; i.dispatchEvent(new Event('input')); }, 80);
        return { ok: true, nota: 'grafico mostrato: commentalo all\'utente (zeri, massimi, asintoti, confronto)' };
      } },
    { name: 'apri_strumento_rapido', description: "Apre uno strumento al volo in una finestra sopra la pagina: calcolatrice esatta, derivata e primitiva, grafico, costante fisica (CODATA), convertitore di unita', formula, glossario, quiz lampo.", parameters: { type: 'object', properties: { strumento: { type: 'string', enum: ['calcolatrice', 'derivata', 'grafico', 'costante', 'unita', 'formula', 'glossario', 'quiz'] } }, required: ['strumento'] },
      execute: function (a) { var A = globale.BSIAttrezzi; if (!A || !A.STRUMENTI[a.strumento]) return { ok: false }; A.apri(a.strumento, materia()); return { ok: true }; } },
    { name: 'stato_studio', description: "Dice come sta andando lo studio dell'utente nella materia: flashcard da ripassare, errori dei quiz da rivedere, riassunti segnati come studiati. Usalo per proporre cosa fare adesso.", parameters: { type: 'object', properties: { materia: { type: 'string', enum: ['chimica', 'fisica', 'matematica'] } } }, execute: function (a) { return Object.assign({ ok: true }, studio(a && a.materia)); } }
  ];
  function registraStrumenti() {
    var T = globale.BSI_AI_TOOLS; if (!T || T._bsiSpectra) return !!T;
    STRUMENTI.forEach(function (s) { if (!T.some(function (x) { return x.name === s.name; })) T.push(s); });
    T._bsiSpectra = true; return true;
  }

  /* ═══ 3. LA VOCE ═══════════════════════════════════════════════════════ */
  var voce = { scelta: null, attiva: true, inCorso: false, coda: [] };
  var ANDROID = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
  /* (v293) Scelta della voce a PUNTEGGIO, non a cascata: si preferisce una voce
     OFFLINE (localService) — su Android le voci «di rete» spesso restano mute —
     poi una voce naturale/neurale, poi una maschile (Spectra ha un volto d'uomo),
     nella lingua giusta. Così la voce suona naturale e parte davvero, anche su
     Android, dove prima si lasciava la voce predefinita del telefono. */
  var MASCHI = /giorgio|diego|cosimo|luca|benigno|gianni|giuseppe|marco|roberto|daniel|david|guy|ryan|thomas|christopher|eric|male|uomo|deep|grave/i;
  var NATURALI = /natural|neural|enhanced|premium|wavenet|journey|studio|siri|google|microsoft|apple/i;
  function puntiVoce(v) {
    var n = (v && v.name || '').toLowerCase(), p = 0;
    if (v && v.localService) p += 40;          /* offline: affidabile, non resta muta */
    if (NATURALI.test(n)) p += 20;             /* voce naturale/neurale invece che robotica */
    if (MASCHI.test(n)) p += 6;
    if (v && v.default) p += 2;
    return p;
  }
  function scegliVoce() {
    if (!('speechSynthesis' in globale)) return null;
    var L = [];
    try { L = speechSynthesis.getVoices() || []; } catch (e) { L = []; }
    var lg = lingua() === 'en' ? 'en' : 'it';
    var cand = L.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(lg) === 0; });
    if (!cand.length) cand = L.slice();        /* nessuna voce nella lingua: meglio una qualsiasi che nessuna */
    cand.sort(function (a, b) { return puntiVoce(b) - puntiVoce(a); });
    return cand[0] || null;
  }
  /* la voce scelta si può applicare anche su Android se è OFFLINE (le voci di
     rete, su Android, a volte restano mute: lì si lascia la predefinita). */
  function vocePerUtterance() { var v = voce.scelta; if (!v) return null; if (ANDROID && !v.localService) return null; return v; }
  /* (v293) Chrome (desktop e non solo) ha un difetto noto: la sintesi si mette in
     PAUSA dopo ~15 s di parlato continuo e la frase «si taglia». Il rimedio
     standard è chiamare resume() a intervalli finché sta parlando. */
  var keepAlive = 0;
  function avviaKeepAlive() { clearInterval(keepAlive); keepAlive = setInterval(function () { var sp = false; try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (sp) { try { speechSynthesis.resume(); } catch (e) {} } else { clearInterval(keepAlive); keepAlive = 0; } }, 7000); }
  function fermaKeepAlive() { if (keepAlive) { clearInterval(keepAlive); keepAlive = 0; } }
  /* il testo scritto per gli occhi diventa testo da dire: niente markdown,
     formule lette a parole, sigle comuni sciolte */
  function perLaVoce(s) {
    s = String(s || '');
    s = s.replace(/```[\s\S]*?```/g, ' ').replace(/`([^`]*)`/g, '$1').replace(/\[(.*?)\]\([^)]*\)/g, '$1').replace(/[*_#>|~]/g, ' ');
    /* (v273) URL ed emoji non si leggono; le arrows e i simboli matematici
       (→ ∑ ∫ …) NON sono in questi intervalli e restano, gestiti sotto */
    s = s.replace(/https?:\/\/\S+/g, ' ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/gu, ' ');
    /* (v273) pedici numerici (H₂O) → cifre, così le formule si leggono; i
       numeri ² ³ restano, li dice la tabella come «al quadrato / al cubo» */
    s = s.replace(/[₀-₉]/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'.indexOf(c); });
    /* (v275) la lingua vera, non solo it/en: le espansioni a parole si fanno
       solo per italiano e inglese (le uniche tradotte); per le altre lingue si
       lascia il simbolo e si fa solo la pulizia universale (markdown, emoji,
       URL, pedici, formule), senza mettere parole italiane in una frase
       spagnola o greca */
    var cod = (globale.BSILingue && globale.BSILingue.corrente) ? globale.BSILingue.corrente() : 'it', isIt = cod === 'it', isEn = cod === 'en';
    if (isIt) {
      s = s.replace(/\bcm\s*(?:\^|\*\*)?\s*[-−⁻]\s*[1¹](?![\w¹])/gi, ' centimetri alla meno uno ')
        .replace(/\bm\s*\/\s*z\b/gi, ' rapporto massa su carica ')
        .replace(/\bIHD\b/g, ' indice di insaturazione ')
        .replace(/\bDBE\b/g, ' gradi di insaturazione ')
        .replace(/\bppm\b/gi, ' parti per milione ')
        .replace(/\bD2O\b/g, ' acqua deuterata ')
        .replace(/\bCDCl3\b/g, ' cloroformio deuterato ')
        .replace(/\bDMSO\b/g, ' dimetilsolfossido ')
        .replace(/\b1H[\s-]?NMR\b/gi, ' risonanza magnetica protonica ')
        .replace(/\b13C[\s-]?NMR\b/gi, ' risonanza magnetica del carbonio tredici ')
        .replace(/\bNMR\b/gi, ' risonanza magnetica nucleare ')
        .replace(/\bFT[\s-]?IR\b/gi, ' spettroscopia infrarossa ')
        .replace(/\bEI[\s-]?MS\b/gi, ' spettrometria di massa ')
        .replace(/\bUV[\s-]?Vis\b/gi, ' ultravioletto visibile ')
        .replace(/\bGHz\b/g, ' gigahertz ').replace(/\bMHz\b/g, ' megahertz ').replace(/\bkHz\b/g, ' chilohertz ').replace(/\bHz\b/g, ' hertz ');
    } else if (isEn) {
      s = s.replace(/\bcm\s*(?:\^|\*\*)?\s*[-−⁻]\s*[1¹](?![\w¹])/gi, ' per centimeter ')
        .replace(/\bm\s*\/\s*z\b/gi, ' mass to charge ratio ')
        .replace(/\bIHD\b/g, ' degree of unsaturation ')
        .replace(/\bppm\b/gi, ' parts per million ')
        .replace(/\bGHz\b/g, ' gigahertz ').replace(/\bMHz\b/g, ' megahertz ').replace(/\bkHz\b/g, ' kilohertz ').replace(/\bHz\b/g, ' hertz ');
    }
    var R = isIt ? [[/²/g, ' al quadrato'], [/³/g, ' al cubo'], [/√/g, ' radice di '], [/≈/g, ' circa '], [/≤/g, ' minore o uguale a '], [/≥/g, ' maggiore o uguale a '], [/≠/g, ' diverso da '], [/·|×/g, ' per '], [/−/g, ' meno '], [/→/g, ' porta a '], [/∫/g, ' integrale di '], [/∑/g, ' somma di '], [/π/g, ' pi greco '], [/Δ/g, ' delta '], [/λ/g, ' lambda '], [/μ/g, ' mu '], [/°C/g, ' gradi Celsius'], [/°/g, ' gradi'], [/\be\.g\./g, 'per esempio'], [/ m\/s\b/g, ' metri al secondo'], [/\bkm\b/g, ' chilometri'], [/\beV\b/g, ' elettronvolt'], [/\bJ\b/g, ' joule']]
      : isEn ? [[/²/g, ' squared'], [/³/g, ' cubed'], [/√/g, ' square root of '], [/≈/g, ' about '], [/·|×/g, ' times '], [/−/g, ' minus '], [/π/g, ' pi '], [/°C/g, ' degrees Celsius']]
      : [[/°C/g, ' °C']];
    R.forEach(function (r) { s = s.replace(r[0], r[1]); });
    /* (v273) formule brute e sigle: C8H7NO → «C 8 H 7 N O», ATP → «A T P»;
       un gettone di due o più gruppi «elemento+numero» viene scandito tutto */
    s = s.replace(/\b(?:[A-Z][a-z]?\d*){2,}\b/g, function (m) {
      return ' ' + m.replace(/([A-Z][a-z]?)(\d*)/g, function (_, el, n) { return el + (n ? ' ' + n : '') + ' '; }).replace(/\s+/g, ' ').trim() + ' ';
    });
    return s.replace(/\s+/g, ' ').trim();
  }
  function frasi(s) { return (perLaVoce(s).match(/[^.!?;:\n]+[.!?;:]*/g) || []).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 1; }); }
  /* (v261) «sento il bip della campanella ma non la voce». Su Android ogni avvio del riconoscimento vocale suona il bip
     del sistema e, finché il riconoscimento è acceso, prende l'audio: la sintesi vocale resta muta. La sentinella
     («Spectra…» sempre in ascolto) restava accesa anche mentre Spectra parlava (ignorava solo quello che sentiva).
     Ora, prima di parlare, chiunque parli (console, chat, voce di qualità) libera il microfono e aspetta un attimo
     che Android lo rilasci; finita la voce la sentinella riparte. */
  var voceAltrui = 0, guardiaVoce = 0;
  function qualcunoParla() { var sp = false; try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} return voce.inCorso || voceAltrui > 0 || sp; }
  function primaDiParlare() {
    var occupato = sentinella.attiva && !sentinella.inPausa;
    if (occupato) { pausaSentinella(); sentinella.perVoce = true; }
    if (hud.ascolto) fermaAscolto();
    clearInterval(guardiaVoce); var t0 = Date.now();
    guardiaVoce = setInterval(function () { if (qualcunoParla() && Date.now() - t0 < 180000) return; clearInterval(guardiaVoce); setTimeout(function () { if (!qualcunoParla() && sentinella.perVoce) { sentinella.perVoce = false; riprendiSentinella(); } }, 700); }, 400);
    return occupato ? (ANDROID ? 450 : 200) : 0;
  }
  globale.bsiPrimaDiParlare = function () { voceAltrui++; var ms = primaDiParlare(); return ms; };
  globale.bsiDopoAverParlato = function () { voceAltrui = Math.max(0, voceAltrui - 1); };
  function parla(testo, fatto) {
    /* la figura col corpo (bsi-spectra-figura.js), se c'e' nella sezione aperta, parla e gesticola con la console */
    if (testo) { try { document.dispatchEvent(new CustomEvent('bsi-spectra-dice', { detail: { testo: String(testo) } })); } catch (e) {} }
    /* LA VOCE DI QUALITA' (v239): con una chiave OpenAI, la voce profonda e metallica di bsi-spectra-voce.js
       (audio vero, catena di effetti, labiale sull'audio); altrimenti la sintesi del browser, qui sotto */
    var VQ = globale.BSISpectraVoce;
    /* (v282) IL BUG DEL SILENZIO: il HUD Live usava la voce di qualità SOLO per 'audio' (chiave
       OpenAI) e per ogni altro caso cadeva su speechSynthesis = le voci DI SISTEMA del telefono.
       Ma la qualità predefinita è 'integrata' (meSpeak, offline), che qui non veniva MAI invocata:
       sui telefoni con voci di sistema mute si sentiva solo il bip. Ora instradiamo su VQ.parla
       anche per 'integrata' (gestisce il labiale come per 'audio'); resta speechSynthesis solo per
       'sistema'/'testo', dove le voci del telefono funzionano davvero. */
    var _vq = (VQ && VQ.qualita) ? VQ.qualita() : 'sistema';
    if (VQ && voce.attiva && (_vq === 'audio' || _vq === 'integrata') && testo) {
      primaDiParlare();
      var detto = perLaVoce(testo).slice(0, 3800); voce.giro = (voce.giro || 0) + 1; voce.inCorso = true; stato('parla');
      if (hud.volto) hud.volto.dici(detto);
      /* (v282) la voce non deve restare «bloccata»: se la voce integrata finisce, è annullata O
         fallisce (decodifica/AudioContext), voce.inCorso va SEMPRE azzerato, altrimenti la frase
         successiva (promemoria, risposta) non parte più. Il ramo d'errore chiude come la fine. */
      /* (v366) la fine in ritardo di un discorso vecchio non deve spegnere quello nuovo */
      var mioVQ = voce.giro, chiudiVoce = function () { if (mioVQ !== voce.giro) return; voce.inCorso = false; if (hud.volto) hud.volto.taci(); stato('attesa'); if (fatto) fatto(); };
      VQ.parla(detto, { suBocca: function (b) { hud.energia = Math.max(0.35, b.energia); if (hud.volto && hud.volto.allinea && b.frazione != null) hud.volto.allinea(Math.floor(b.frazione * detto.length)); } })
        .then(function (r) { if (r && r.annullato) return; chiudiVoce(); }, chiudiVoce);
      return true;
    }
    if (!('speechSynthesis' in globale) || !voce.attiva) { if (hud.volto && testo) { hud.volto.dici(perLaVoce(testo).slice(0, 220)); setTimeout(function () { if (hud.volto) hud.volto.taci(); }, Math.min(9000, 300 + perLaVoce(testo).length * 70)); } if (fatto) setTimeout(fatto, 0); return false; }
    /* (v243) «non sento la voce»: su Android annullare quando non c'e' nulla in corso puo' far cadere la frase successiva,
       e la sintesi a volte resta in pausa: si annulla solo se serve e si riprende */
    /* (v248) «controlla un'altra volta la voce». Tre fragilita' di Android, tolte:
       · parlare SUBITO dopo un annullamento fa cadere la frase: dopo cancel() si aspettano 160 ms;
       · scegliere una voce per nome puo' finire su una voce «di rete» che senza risposta resta muta: su Android non si
         sceglie la voce, si dichiara solo la lingua e il telefono usa la sua voce predefinita, la piu' affidabile;
       · l'enunciato si tiene in vita (voce.u): il browser a volte lo butta via prima che finisca. */
    var annullato = false, attesaMic = primaDiParlare();
    try { if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); annullato = true; } speechSynthesis.resume(); } catch (e) {}
    var pezzi = frasi(testo).slice(0, 40); if (!pezzi.length) { if (fatto) fatto(); return false; }
    /* (v245) ogni discorso ha il suo numero: un discorso vecchio rimasto a meta' (timer, «onend» in ritardo) non riprende
       quando ne comincia uno nuovo, che rimette voce.inCorso a vero — prima le due sequenze si accavallavano */
    var mio = voce.giro = (voce.giro || 0) + 1;
    voce.scelta = voce.scelta || scegliVoce(); voce.inCorso = true; stato('parla');
    var i = 0;
    var prossima = function () {
      if (!voce.inCorso || mio !== voce.giro) return;
      if (i >= pezzi.length) { voce.inCorso = false; fermaKeepAlive(); if (hud.volto) hud.volto.taci(); stato('attesa'); if (fatto) fatto(); return; }
      var u = new SpeechSynthesisUtterance(pezzi[i++]);
      u.lang = lingua() === 'en' ? 'en-US' : 'it-IT'; var vv = vocePerUtterance(); if (vv) u.voice = vv; voce.u = u; u.rate = 1; u.pitch = 1; u.volume = 1;   /* (v293) voce NATURALE (pitch/rate 1): non più la voce robotica a pitch 0,58; il carattere lo dà la voce scelta */
      avviaKeepAlive();
      var frase = pezzi[i - 1], partita = false, finita = false;
      /* una sintesi vocale che non parte (nessuna voce installata, audio
         bloccato) non deve fermare il discorso: dopo 1,2 s la frase si
         «recita» con la bocca per il tempo che avrebbe richiesto */
      function avanti() { if (finita) return; finita = true; prossima(); }
      /* (v243) la causa del silenzio sul telefono: il motore vocale di Android puo' metterci piu' di 1,2 s a partire (o non
         mandare «onstart»), e qui la frase veniva annullata. Ora, finche' il browser dice che sta parlando o ha la frase in
         coda, si aspetta (fino a 8 s); si recita col solo labiale soltanto se la sintesi non e' davvero partita */
      var attese = 0;
      (function controlla() {
        setTimeout(function () {
          if (partita || finita || !voce.inCorso || mio !== voce.giro) return;
          var vivo = false; try { vivo = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
          if (vivo && ++attese < 6) { if (attese === 1 && hud.volto) hud.volto.dici(frase); return controlla(); }
          if (vivo) { partita = true; return; }   /* parla senza «onstart»: si lascia finire, «onend» porta avanti */
          voce.muta = (voce.muta || 0) + 1;
          if (hud.volto) hud.volto.dici(frase);
          setTimeout(avanti, Math.min(12000, 250 + frase.length * 70));
        }, attese ? 1400 : 1200);
      })();
      u.onstart = function () { partita = true; voce.muta = 0; hud.energia = 1; if (hud.volto) hud.volto.dici(frase); };
      u.onboundary = function (ev) { hud.energia = 0.7 + Math.random() * 0.3; if (hud.volto && ev && ev.charIndex != null) { hud.volto.allinea(ev.charIndex); if (hud.volto.parola && ev.name !== 'sentence') hud.volto.parola(); } };
      /* (v243) «onend» porta avanti anche quando «onstart» non e' mai arrivato (certi motori Android non lo mandano) */
      u.onend = function () { partita = true; avanti(); }; u.onerror = function () { if (partita) avanti(); };
      try { speechSynthesis.speak(u); } catch (e) {}
    };
    if (annullato || attesaMic) setTimeout(prossima, Math.max(annullato ? 160 : 0, attesaMic)); else prossima();
    return true;
  }
  /* (v243) SBLOCCO DELLA VOCE al primo tocco: su iPhone e su alcuni Android la sintesi e l'audio partono solo se la prima volta
     nascono da un gesto. Al primo tocco (o tasto) si dice una frase vuota a volume zero e si riprende il contesto audio della
     voce di qualita'; le voci, che il browser carica in ritardo, si riscelgono quando arrivano */
  var sbloccata = false;
  function sbloccaVoce() {
    if (sbloccata) return; sbloccata = true;
    /* (v248) la frase vuota serve a iPhone/Safari; su Android non serve e certi motori vocali si bloccano su una frase
       fatta di soli spazi, lasciando in coda tutto quello che viene dopo: li' non si manda */
    try { if ('speechSynthesis' in globale && !ANDROID) { var u0 = new SpeechSynthesisUtterance(' '); u0.volume = 0; u0.lang = lingua() === 'en' ? 'en-US' : 'it-IT'; speechSynthesis.speak(u0); speechSynthesis.resume(); } } catch (e) {}
    try { if (globale.BSISpectraVoce && globale.BSISpectraVoce.sblocca) globale.BSISpectraVoce.sblocca(); } catch (e) {}
    try { ctxAudio(); } catch (e) {} /* (v277) sblocca anche il contesto Web Audio per la voce integrata */
  }
  if (typeof document !== 'undefined') {
    ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, sbloccaVoce, { capture: true, passive: true }); });
    try { if ('speechSynthesis' in globale) speechSynthesis.addEventListener('voiceschanged', function () { voce.scelta = null; }); } catch (e) {}
  }
  /* (v248) PROVA AUDIO: un bip con Web Audio (non dipende dal motore vocale) e poi una frase. Se il bip non si sente il
     telefono e' in muto o il volume multimediale e' a zero; se si sente il bip ma non la frase, manca la voce del telefono */
  var acProva = null;
  /* (v277) contesto Web Audio condiviso e gia' sbloccato (lo stesso del bip): la voce integrata
     meSpeak suona qui dentro, cosi' funziona anche nell'auto-lettura (fuori da un gesto utente),
     perche' un contesto gia' sbloccato resta "running". */
  function ctxAudio() {
    try {
      var AC = globale.AudioContext || globale.webkitAudioContext; if (!AC) return null;
      if (!acProva) acProva = new AC();
      if (acProva.state === 'suspended') { try { acProva.resume(); } catch (e) {} }
      return acProva;
    } catch (e) { return null; }
  }
  function provaAudio() {
    sbloccaVoce(); voce.attiva = true; voce.scelta = null; var bip = false;
    try {
      var AC = globale.AudioContext || globale.webkitAudioContext;
      if (AC) { acProva = acProva || new AC(); if (acProva.state === 'suspended') acProva.resume();
        var o = acProva.createOscillator(), g = acProva.createGain(), t0 = acProva.currentTime;
        o.type = 'sine'; o.frequency.value = 660; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
        o.connect(g); g.connect(acProva.destination); o.start(t0); o.stop(t0 + 0.6); bip = true; }
    } catch (e) {}
    var V = statoVoce();
    setTimeout(function () { parla(t('Questa è la voce di Spectra. Se mi senti, l\'audio funziona.', 'This is Spectra\'s voice. If you can hear me, audio works.')); }, 750);
    return { bip: bip, voci: V.voci, scelta: V.scelta };
  }
  function statoVoce() {
    var n = 0; try { n = ('speechSynthesis' in globale) ? speechSynthesis.getVoices().length : -1; } catch (e) {}
    return { android: ANDROID, attiva: voce.attiva, sbloccata: sbloccata, voci: n, scelta: voce.scelta ? voce.scelta.name : null, muta: voce.muta || 0, qualita: globale.BSISpectraVoce ? globale.BSISpectraVoce.qualita() : 'sistema' };
  }
  /* (v261) interrotta la voce a mano, la sentinella riprende subito (non dopo il controllo a intervalli) */
  function riprendiDopoVoce() { clearInterval(guardiaVoce); if (sentinella.perVoce && voceAltrui === 0 && !hud.ascolto) { sentinella.perVoce = false; if (sentinella.attiva && sentinella.inPausa) { sentinella.inPausa = false; clearTimeout(sentinella.timer); try { sentinella.rec.start(); sentinella.ultimoAvvio = Date.now(); } catch (e) { programmaRiavvio(); } } } }
  function taci() { voce.inCorso = false; voce.giro = (voce.giro || 0) + 1; fermaKeepAlive(); setTimeout(riprendiDopoVoce, 0); if (globale.BSISpectraVoce) try { globale.BSISpectraVoce.ferma(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} if (hud.volto) hud.volto.taci(); stato('attesa'); }

  /* ═══ 4. I COMANDI LOCALI (senza rete) ═════════════════════════════════ */
  var UNITA_A_VOCE = { 'elettronvolt': 'eV', 'elettronvolts': 'eV', 'electronvolt': 'eV', 'joule': 'J', 'kilojoule': 'kJ', 'chilojoule': 'kJ', 'calorie': 'cal', 'caloria': 'cal', 'chilocalorie': 'kcal',
    'metri': 'm', 'metro': 'm', 'chilometri': 'km', 'centimetri': 'cm', 'millimetri': 'mm', 'nanometri': 'nm', 'angstrom': 'Å', 'micrometri': 'µm', 'pollici': 'in', 'piedi': 'ft', 'miglia': 'mi',
    'chilogrammi': 'kg', 'grammi': 'g', 'libbre': 'lb', 'secondi': 's', 'minuti': 'min', 'ore': 'h', 'giorni': 'd', 'anni': 'a',
    'pascal': 'Pa', 'atmosfere': 'atm', 'atmosfera': 'atm', 'bar': 'bar', 'millimetri di mercurio': 'mmHg', 'torr': 'Torr', 'kelvin': 'K', 'gradi celsius': '°C', 'celsius': '°C', 'fahrenheit': '°F',
    'watt': 'W', 'kilowatt': 'kW', 'cavalli': 'hp', 'tesla': 'T', 'gauss': 'G', 'radianti': 'rad', 'gradi': '°', 'hartree': 'Eh', 'numeri d onda': 'cm⁻¹', 'kilowattora': 'kWh' };
  function simboloUnita(s) { var orig = String(s || '').trim().replace(/^(di|in|a)\s+/i, ''); s = norm(orig); if (UNITA_A_VOCE[s]) return UNITA_A_VOCE[s]; if (UNITA_A_VOCE[s.replace(/i$/, 'o')]) return UNITA_A_VOCE[s.replace(/i$/, 'o')]; return orig; }
  function espressioneParlata(s) {
    return String(s).replace(/,/g, '.').replace(/\bpiu\b|\bpiù\b|\bplus\b/gi, '+').replace(/\bmeno\b|\bminus\b/gi, '-').replace(/\bper\b|\btimes\b/gi, '*').replace(/\bdiviso\b|\bfratto\b|\bover\b/gi, '/')
      .replace(/\balla\b|\belevato a\b|\bto the\b/gi, '^').replace(/\bal quadrato\b|\bsquared\b/gi, '^2').replace(/\bal cubo\b|\bcubed\b/gi, '^3').replace(/\bradice (quadrata )?di\b|\bsquare root of\b/gi, 'sqrt ')
      .replace(/\bpi greco\b/gi, 'pi').replace(/\bseno\b/gi, 'sin').replace(/\bcoseno\b/gi, 'cos').replace(/\btangente\b/gi, 'tan').replace(/\blogaritmo naturale di\b|\blog naturale di\b/gi, 'ln ').replace(/\bdi\b/gi, ' ');
  }
  function cerca(lista, q, campi) { var A = globale.BSIAttrezzi; return A ? A.calcolo.cerca(lista, q, campi) : []; }
  /* la guida: legge la spiegazione della scheda e presenta i comandi uno per
     uno, facendoli lampeggiare mentre ne parla */
  function guida() {
    var sez = sezioneAttiva(), pan = pannelloAttivo(sez); if (!sez || !pan) return null;
    var s = leggiSchermo(), passi = [];
    passi.push({ testo: t('Questa è ', 'This is ') + (s.titolo || s.sezione).replace(/^[^\wÀ-ÿ]+/, '') + (s.scheda ? t(', scheda ', ', tab ') + s.scheda.replace(/^[^\wÀ-ÿ]+/, '') : '') + '.' });
    var nota = pan.querySelector('.bsiFX-nota');
    if (nota && nota.textContent.trim()) passi.push({ testo: nota.textContent.replace(/\s+/g, ' ').trim().slice(0, 900), el: nota });
    [].forEach.call(pan.querySelectorAll('input[type=range], select'), function (c) {
      if (c.offsetParent === null || passi.length > 9) return;
      var et = etichettaDi(c).trim();
      passi.push({ testo: c.tagName === 'SELECT' ? t('Qui scegli ', 'Here you choose ') + et + '.' : t('Con questo cursore regoli ', 'With this slider you set ') + et + t(': adesso vale ', ': now it is ') + c.value + '.', el: c.closest('.bsiFX-cursore, label, div') || c });
    });
    passi.push({ testo: t('Prova a muovere un comando e chiedimi cosa è cambiato: io vedo lo schermo.', 'Try moving a control and ask me what changed: I can see the screen.') });
    return passi;
  }
  function eseguiGuida(passi) {
    var i = 0;
    stileGuida();
    (function prossimo() {
      [].forEach.call(document.querySelectorAll('.bsiJV-evidenzia'), function (e) { e.classList.remove('bsiJV-evidenzia'); });
      if (i >= passi.length) { dopoLaRisposta(); return; }
      var p = passi[i++];
      if (p.el) { p.el.classList.add('bsiJV-evidenzia'); try { p.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
      dialogo('', p.testo); ultima = p.testo;
      if (!parla(p.testo, prossimo)) setTimeout(prossimo, Math.min(9000, 1200 + p.testo.length * 45));
    })();
  }
  function stileGuida() {
    if (document.getElementById('bsiJV-stile-guida')) return;
    var s = document.createElement('style'); s.id = 'bsiJV-stile-guida';
    s.textContent = '@keyframes bsiJVpulsa{0%,100%{box-shadow:0 0 0 2px rgba(47,107,255,.9),0 0 18px rgba(47,107,255,.6)}50%{box-shadow:0 0 0 4px rgba(47,107,255,.4),0 0 30px rgba(47,107,255,.9)}}' +
      '.bsiJV-evidenzia{border-radius:10px;animation:bsiJVpulsa 1.2s ease-in-out infinite;position:relative;z-index:2}' +
      '@media (prefers-reduced-motion:reduce){.bsiJV-evidenzia{animation:none;box-shadow:0 0 0 3px #2f6bff}}';
    document.head.appendChild(s);
  }

  var COMANDI = [
    { re: /^(cosa ricordi di me|cosa sai di me|chi sono|what do you remember|what do you know about me)/, f: function () { var Mn = globale.BSISpectraMente; return { testo: Mn ? Mn.cosaRicordi() : t('Non ho memoria attiva.', 'I have no active memory.') }; } },
    { re: /^(come stai|come ti senti|tutto bene|how are you)/, f: function () { var Mn = globale.BSISpectraMente; return { testo: Mn ? Mn.comeStai() : t('Bene, grazie.', 'Fine, thanks.') }; } },
    { re: /^(dimentica tutto|cancella la memoria|forget everything)/, f: function () { var Mn = globale.BSISpectraMente; if (Mn) Mn.dimentica(); return { testo: t('Fatto: ho cancellato tutto quello che ricordavo di te. Ricominciamo da capo.', 'Done: I erased everything I remembered about you. Fresh start.') }; } },
    { re: /^(a cosa pensi|cosa pensi|che ne pensi|what are you thinking)/, f: function () { var Mn = globale.BSISpectraMente, p = Mn && Mn.pensieri()[0]; return { testo: p ? p.testo : t('Penso che sia un buon momento per imparare qualcosa di nuovo. Da dove cominciamo?', 'I think it is a good moment to learn something new. Where do we start?') }; } },
    { re: /^(spiegami questa sezione|spiegami questa scheda|spiegami cosa c e qui|fammi da guida|guidami|tour|explain this section|guide me)/, f: function () {
      var p = guida(); if (!p) return { testo: t('Apri prima una sezione: poi te la spiego passo per passo.', 'Open a section first: then I will explain it step by step.') };
      chiudiHud(true); setTimeout(function () { eseguiGuida(p); }, 200); return { testo: '', muto: true }; } },
    /* (v243) «non sento la voce»: la prova dice che cosa vede il browser e che cosa fare */
    { re: /^(prova (la )?voce|non (ti )?sento|test (the )?voice|i can ?t hear you)/, f: function () {
      sbloccaVoce(); voce.attiva = true; voce.scelta = null; var V = statoVoce();
      try { var acB = globale.AudioContext || globale.webkitAudioContext; if (acB) { acProva = acProva || new acB(); if (acProva.state === 'suspended') acProva.resume(); var oB = acProva.createOscillator(), gB = acProva.createGain(); oB.frequency.value = 660; gB.gain.value = 0.4; oB.connect(gB); gB.connect(acProva.destination); oB.start(); oB.stop(acProva.currentTime + 0.4); } } catch (e) {}
      if (V.voci === -1) return { testo: t('Questo browser non ha la sintesi vocale: ti rispondo per iscritto, con il labiale.', 'This browser has no speech synthesis: I answer in writing, with lip-sync.') };
      if (V.voci === 0) return { testo: t('Il telefono non mi dà nessuna voce. Su Android apri Impostazioni → Sistema → Lingue → Output sintesi vocale, scegli «Servizi di riconoscimento vocale di Google» e scarica la voce italiana; poi riapri l\'app. Controlla anche il volume dei contenuti multimediali.', 'The phone gives me no voice. On Android open Settings → System → Languages → Text-to-speech output, choose Google speech services and download the voice; then reopen the app. Also check the media volume.') };
      return { testo: t('Mi senti? Uso la voce «' + (scegliVoce() || { name: 'predefinita' }).name + '», una delle ' + V.voci + ' del telefono. Ho suonato anche un bip: se non senti nemmeno quello, il telefono è in muto o il volume dei contenuti multimediali è a zero; alzalo con i tasti del volume (non quello della suoneria).', 'Can you hear me? I am using the voice «' + (scegliVoce() || { name: 'default' }).name + '», one of the phone\'s ' + V.voci + '. If you hear nothing, raise the media volume (not the ringer) and turn off silent mode.') }; } },
    /* il creatore (bsi-spectra-creatore.js): chi l'ha creato, e la prova per riconoscerlo */
    { re: /^(chi ti ha creato|chi ti ha fatto|chi e il tuo creatore|chi ti ha programmato|chi e il tuo autore|who (made|created|built) you)/, f: function () {
      var Cr = globale.BSISpectraCreatore; if (!Cr) return null;
      if (hud.volto && hud.volto.espressione) hud.volto.espressione(Cr.riconosciuto() ? 'gioia' : 'fiera', 3);
      return { testo: Cr.chiTiHaCreato() }; } },
    /* (v243) l'impronta del creatore: attivarla (dopo la frase segreta) e usarla */
    { re: /^(attiva (l )?impronta|usa (l )?impronta|riconoscimi con (l )?impronta|enable (the )?fingerprint)/, f: function () {
      var Cr = globale.BSISpectraCreatore; if (!Cr || !Cr.attivaImpronta) return null;
      if (Cr.haImpronta()) { improntaCreatore('usa'); return { testo: '', muto: true }; }
      if (!Cr.riconosciuto()) return { testo: t('Prima devo sapere che sei tu: di\' «sono il tuo creatore» e scrivi la frase segreta. Poi lego la tua impronta.', 'First I need to know it is you: say "I am your creator" and type the secret phrase. Then I bind your fingerprint.') };
      improntaCreatore('attiva'); return { testo: '', muto: true }; } },
    { re: /^(riconoscimi|impronta|sono io|it s me|fingerprint)$/, f: function () {
      var Cr = globale.BSISpectraCreatore; if (!Cr || !Cr.haImpronta || !Cr.haImpronta()) return null;
      improntaCreatore('usa'); return { testo: '', muto: true }; } },
    { re: /^(sono (io )?il tuo creatore|sono io che ti ho creato|ti ho creato io|sono samuele|i am your creator|i created you)/, f: function () {
      var Cr = globale.BSISpectraCreatore; if (!Cr) return null;
      if (Cr.inAttesaImpronta && Cr.inAttesaImpronta()) { improntaCreatore('usa'); return { testo: '', muto: true }; }
      if (Cr.riconosciuto()) { if (hud.volto && hud.volto.espressione) hud.volto.espressione('gioia', 3); return { testo: t('Lo so, ' + Cr.NOME_BREVE + ': ti ho già riconosciuto. Non lo dimentico.', 'I know, ' + Cr.NOME_BREVE + ': I already recognised you. I do not forget.') }; }
      provaCreatore(true);
      if (hud.volto && hud.volto.espressione) hud.volto.espressione('scettica', 6);
      return { testo: t('Davvero? Allora dimostramelo: scrivi la tua frase segreta nel campo qui sotto. Non dirla ad alta voce: resta solo tra noi, e non la conservo.', 'Really? Then prove it: type your secret phrase in the field below. Do not say it aloud: it stays between us, and I do not keep it.') }; } },
    { re: /^(dimentica che sono il tuo creatore|non sono il tuo creatore|forget that i am your creator)/, f: function () {
      var Cr = globale.BSISpectraCreatore; if (!Cr) return null; Cr.dimentica(); telemetria();
      if (hud.volto && hud.volto.espressione) hud.volto.espressione('empatica', 3);
      return { testo: t('Fatto: su questo dispositivo non ti riconosco più come mio creatore.', 'Done: on this device I no longer recognise you as my creator.') }; } },
    /* la lezione guidata della sezione aperta (bsi-lezione.js) */
    { re: /^(fammi (una )?lezione|lezione( guidata)?|insegnami (questa sezione|questo)|spiegami passo passo|teach me|give me a lesson|lesson)/, f: function () {
      var Lz = globale.BSILezione; if (!Lz) return null;
      if (!sezioneAttiva()) return { testo: t('Apri prima una sezione: poi ti faccio lezione, capitolo per capitolo.', 'Open a section first: then I will teach it to you, chapter by chapter.') };
      chiudiHud(true); setTimeout(function () { Lz.avvia(); }, 250);
      return { testo: t('Cominciamo. Ti mostro tutto mentre lo spiego.', 'Let us begin. I will show you everything as I explain it.') }; } },
    { re: /^(stop|basta|zitto|silenzio|fermati|smetti)\b/, f: function () { taci(); return { testo: '', muto: true }; } },
    { re: /^(ripeti|puoi ripetere|repeat)/, f: function () { return { testo: ultima || t('Non ho ancora detto niente.', 'I have not said anything yet.') }; } },
    { re: /^(che ore sono|che ora e|what time is it)/, f: function () { var d = new Date(); return { testo: t('Sono le ', 'It is ') + d.getHours() + (lingua() === 'en' ? ':' : ' e ') + String(d.getMinutes()).padStart(2, '0') + '.' }; } },
    { re: /^(che giorno e|che data e|oggi che giorno|what day)/, f: function () { return { testo: t('Oggi è ', 'Today is ') + new Date().toLocaleDateString(lingua() === 'en' ? 'en-GB' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.' }; } },
    { re: /^(dove sono|cosa vedo|cosa c e qui|where am i|what am i looking at)/, f: function () {
      var s = leggiSchermo();
      if (!s.sezione) return { testo: t('Sei nella pagina iniziale, in ', 'You are on the home page, in ') + nomeMateria(s.materia) + '.' };
      return { testo: t('Sei in ', 'You are in ') + nomeMateria(s.materia) + ', ' + (s.titolo || s.sezione) + (s.scheda ? t(', scheda ', ', tab ') + s.scheda : '') + '. ' + (s.controlli.length ? t('Puoi regolare: ', 'You can adjust: ') + s.controlli.slice(0, 5).map(function (c) { return c.etichetta; }).join(', ') + '.' : '') }; } },
    { re: /^(passa a|passa alla|passa al|passiamo a|passiamo alla|modalita|vai in|switch to)\s+(la\s+)?(chimica|fisica|matematica|chemistry|physics|mathematics|maths)\b/, f: function (m) {
      var k = { chemistry: 'chimica', physics: 'fisica', mathematics: 'matematica', maths: 'matematica' }[m[3]] || m[3];
      if (globale.BSIMaterie) globale.BSIMaterie.imposta(k); return { testo: t('Passo a ', 'Switching to ') + nomeMateria(k) + '.' }; } },
    { re: /^(calcola|quanto fa|quanto vale|calculate|compute|what is)\s+(.+)$/, prova: true, f: function (m) {
      var A = globale.BSIAttrezzi; if (!A) return null;
      var r = A.calcolo.calcola(espressioneParlata(m[2]));
      if (r.errore) return null;
      return { testo: (isFinite(r.valore) ? t('Fa ', 'It is ') + Number(r.valore.toPrecision(8)) : r.esatto) + (r.esatto && isFinite(r.valore) && r.esatto !== String(Number(r.valore.toPrecision(8))) ? t(', cioè ', ', that is ') + r.esatto : '') + '.', html: '<b>' + esc(m[2]) + '</b> = ' + r.html + (isFinite(r.valore) ? ' ≈ ' + Number(r.valore.toPrecision(10)) : '') }; } },
    { re: /^(deriva|derivata di|la derivata di|derivative of)\s+(.+)$/, f: function (m) {
      var A = globale.BSIAttrezzi; if (!A) return null; var r = A.calcolo.derivaTesto(espressioneParlata(m[2]), 'x'); if (r.errore) return null;
      return { testo: t('La derivata è ', 'The derivative is ') + r.testo + '.', html: 'd/dx [' + esc(m[2]) + '] = ' + r.html }; } },
    { re: /^(integra|integrale di|l integrale di|primitiva di|integral of)\s+(.+)$/, f: function (m) {
      var A = globale.BSIAttrezzi; if (!A) return null; var r = A.calcolo.integraTesto(espressioneParlata(m[2]), 'x'); if (r.errore) return null;
      if (r.nessuna) return { testo: t('Non trovo una primitiva elementare con le regole che conosco.', 'I cannot find an elementary antiderivative with the rules I know.') };
      return { testo: t('Una primitiva è ', 'An antiderivative is ') + r.testo + t(', più una costante.', ', plus a constant.'), html: '∫ ' + esc(m[2]) + ' dx = ' + r.html + ' + C' }; } },
    { re: /^(converti|convert)\s+([\d.,]+)\s+(.+?)\s+(in|a|to)\s+(.+)$/, f: function (m) {
      var U = globale.BSIFisica && globale.BSIFisica.calcolo.unita; if (!U) return null;
      /* le unita' si leggono dal testo ORIGINALE: norm() porta tutto in minuscolo, e kPa, Pa, MeV non sono kpa, pa, mev */
      var o = String(comandoLocale.originale || '').match(/([\d.,]+)\s+(.+?)\s+(in|a|to)\s+(.+?)[\s.?!]*$/i);
      if (o) { m = [m[0], m[1], o[1], o[2], o[3], o[4]]; }
      var v = parseFloat(m[2].replace(',', '.')), da = simboloUnita(m[3]), a = simboloUnita(m[5]);
      try { var r = U.converti(v, da, a); return { testo: m[2] + ' ' + m[3] + t(' sono ', ' is ') + Number(r.toPrecision(6)) + ' ' + m[5] + '.', html: esc(m[2] + ' ' + da) + ' = <b>' + Number(r.toPrecision(10)) + '</b> ' + esc(a) }; }
      catch (e) { return { testo: t('Non so convertire ', 'I cannot convert ') + m[3] + t(' in ', ' to ') + m[5] + '.' }; } } },
    { re: /^(costante di|la costante di|quanto vale la costante di|valore della costante di|constant)\s+(.+)$/, f: function (m) {
      var U = globale.BSIFisica && globale.BSIFisica.calcolo.unita; if (!U || !U.COSTANTI) return null;
      var k = cerca(U.COSTANTI, m[2], ['nm', 'simbolo', 'k'])[0]; if (!k) return { testo: t('Non trovo questa costante.', 'I cannot find this constant.') };
      return { testo: (Array.isArray(k.nm) ? t(k.nm[0], k.nm[1]) : k.nm) + ': ' + k.valore + ' ' + (k.unita || '') + (k.esatta ? t(', valore esatto.', ', exact value.') : '.'), html: '<b>' + esc(k.simbolo) + '</b> = ' + esc(k.valore) + ' ' + esc(k.unita || '') }; } },
    { re: /^(cos e|cosa e|che cos e|cosa significa|definisci|definizione di|what is a|what is an|define)\s+(un |una |il |la |lo |l |the |a |an )?(.+)$/, prova: true, f: function (m) {
      var D = globale.BSIStudio && globale.BSIStudio.dati(materia()); if (!D || !D.glossario) return null;
      var g = cerca(D.glossario, m[3], ['t'])[0]; if (!g) return null;
      return { testo: g.t + ': ' + g.d, html: '<b>' + esc(g.t) + '</b> — ' + esc(g.d) }; } },
    { re: /^(fai un grafico di|grafico di|disegna|plot)\s+(.+)$/, f: function (m) {
      var A = globale.BSIAttrezzi; if (!A) return null; chiudiHud(true); A.apri('grafico', materia());
      setTimeout(function () { var i = document.getElementById('bsiAT-in'); if (i) { i.value = espressioneParlata(m[2]); i.dispatchEvent(new Event('input')); } }, 60);
      return { testo: t('Ecco il grafico di ', 'Here is the plot of ') + m[2] + '.' }; } },
    /* (v359) «diventa caffeina», «trasformati in un buco nero», «diventa z = sin(x)·y»: serve il testo originale, con i segni */
    { re: /^(diventa|diventare|diventi|trasformati|trasformarti|prendi la forma|assumi la forma|become|turn into|morph into|transform into|take the shape)\b/, f: function () {
      var X = globale.BSISpectraDiventa; if (!X) return null; var o = String(comandoLocale.originale || ''), x = X.trova(X.catena(o)[0]), ZS = globale.BSISpectraSezioni, se = ZS && (!x || /^(parola|classica|scena|legge)$/.test(x.tipo) || /sezione|section/i.test(o)) ? ZS.cerca(o) : null; if (se) { chiudiHud(true); ZS.apri(se); return { testo: t('Divento la sezione ', 'I become the section ') + ZS.nome(se).replace(/^[^A-Za-zÀ-ÿ]+/, '') + '.' }; } if (!x) return null; chiudiHud(true); X.apri(o); return { testo: x.tipo === 'parola' ? t('Per questo non ho ancora una forma calcolata: scrivo la parola.', 'I have no computed shape for this yet: I write the word.') : t('Divento ', 'I become ') + String(x.titolo).replace(/^[^\wÀ-ÿα-ω]+/, '') + '.' }; } },
    { re: /^(interrogami|fammi un quiz|quiz|test me|quiz me)/, f: function () { var id = 's' + PRE[materia()] + 'quiz'; if (!document.getElementById(id)) id = 'squiz'; chiudiHud(true); apriSezione(id); if (typeof globale.goSection === 'function') globale.goSection(id); return { testo: t('Apro il quiz di ', 'Opening the quiz of ') + nomeMateria(materia()) + t('. In bocca al lupo.', '. Good luck.') }; } },
    { re: /^(ripassa|ripassiamo|flashcard|review)/, f: function () { var id = 's' + PRE[materia()] + 'flash'; chiudiHud(true); if (typeof globale.goSection === 'function') globale.goSection(document.getElementById(id) ? id : 'scustomflash'); return { testo: t('Apro le flashcard.', 'Opening the flashcards.') }; } },
    { re: /^(imposta|metti|porta|set)\s+(il |la |lo |l )?(.+?)\s+(a|su|to)\s+([-\d.,]+|.+)$/, f: function (m) { var r = impostaControllo(m[3], m[5]); return { testo: r.ok ? r.controllo + t(' impostato a ', ' set to ') + r.valore + '.' : r.errore }; } },
    { re: /^(scheda|apri la scheda|vai alla scheda|tab)\s+(.+)$/, f: function (m) { var r = scegliScheda(m[2]); return { testo: r.ok ? t('Scheda ', 'Tab ') + r.scheda + '.' : r.errore }; } },
    { re: /^(pausa|ferma l animazione|metti in pausa|pause)/, f: function () { var r = pausaAnimazioni(true); return { testo: r.ok ? t('In pausa.', 'Paused.') : t('Non vedo animazioni in corso.', 'I see no running animation.') }; } },
    { re: /^(riprendi|continua l animazione|play|resume)/, f: function () { var r = pausaAnimazioni(false); return { testo: r.ok ? t('Riprendo.', 'Resuming.') : t('Non vedo animazioni in pausa.', 'I see no paused animation.') }; } },
    { re: /^(schermo intero|fullscreen)/, f: function () { try { document.documentElement.requestFullscreen(); } catch (e) {} return { testo: t('Schermo intero.', 'Full screen.') }; } },
    { re: /^(apri|vai a|vai alla|vai al|portami a|portami alla|mostrami|open|go to|show me)\s+(la |il |lo |l |le |i |gli |sezione |the )?(.+)$/, prova: true, f: function (m) {
      var A = globale.BSIAttrezzi, n = norm(m[3]);
      if (A) { var k = Object.keys(A.STRUMENTI).filter(function (x) { return n.indexOf(norm(t(A.STRUMENTI[x].nm[0], A.STRUMENTI[x].nm[1])).split(' ')[0]) === 0; })[0]; if (k) { chiudiHud(true); A.apri(k, materia()); return { testo: t('Apro ', 'Opening ') + t(A.STRUMENTI[k].nm[0], A.STRUMENTI[k].nm[1]) + '.' }; } }
      var r = apriSezione(m[3]); if (!r.ok) return null;
      chiudiHud(true); return { testo: t('Apro ', 'Opening ') + r.nome.replace(/^[^\wÀ-ÿ]+/, '') + '.' }; } }
  ];
  function comandoLocale(testo) {
    comandoLocale.originale = testo;
    /* (v251) l'agenda capisce le sue frasi dal testo originale: le servono i due punti delle ore («alle 9:30») */
    var Ag = globale.BSISpectraAgenda; if (Ag && Ag.comando) { try { var rAg = Ag.comando(testo); if (rAg) return rAg; } catch (e) { return { testo: (e && e.message) || t('Non sono riuscito a segnarlo.', 'I could not save it.') }; } }
    var q = norm(testo).replace(/^(ehi |hey |ok )?(spectra|spettra)[ ,]*/, '').replace(/^(per favore |puoi |potresti |please |can you )/, '');
    for (var i = 0; i < COMANDI.length; i++) {
      var m = q.match(COMANDI[i].re); if (!m) continue;
      var r = null; try { r = COMANDI[i].f(m); } catch (e) { r = null; }
      if (r) return r;
      if (!COMANDI[i].prova) return { testo: t('Non sono riuscito a farlo.', 'I could not do that.') };
    }
    return null;
  }

  /* ═══ 4b. GLI OCCHI: l'immagine di cio' che l'utente sta guardando ════ */
  /* Le tele visibili della scheda aperta, 2D e 3D, composte in un'immagine
     sola. Le tele WebGL non conservano il disegno dopo la composizione: si
     ridisegna la scena e la si copia nello stesso istante. */
  function catturaSchermo() {
    var pan = pannelloAttivo(sezioneAttiva()); if (!pan) return null;
    var tele = [].filter.call(pan.querySelectorAll('canvas'), function (c) { return c.offsetParent !== null && c.width > 40 && c.height > 40; }).slice(0, 4);
    if (!tele.length) return null;
    var W = 0, H = 0, sc = 1;
    tele.forEach(function (c) { W = Math.max(W, c.width); H += c.height; });
    if (W > 1400) sc = 1400 / W;
    var out = document.createElement('canvas'); out.width = Math.round(W * sc); out.height = Math.round(H * sc);
    var q = out.getContext('2d'); q.fillStyle = '#081522'; q.fillRect(0, 0, out.width, out.height);
    var y = 0, scene = (globale.BSILab3D && globale.BSILab3D.scene && globale.BSILab3D.scene()) || [];
    tele.forEach(function (c) {
      var s = scene.filter(function (x) { return x.ren && x.ren.domElement === c; })[0];
      try { if (s) s.disegna(); q.drawImage(c, 0, y * sc, c.width * sc, c.height * sc); } catch (e) {}
      y += c.height;
    });
    return out;
  }
  function allegaSchermo() {
    return new Promise(function (ok) {
      var c = catturaSchermo(); if (!c || typeof globale._bsiAllegaFile !== 'function' || !c.toBlob) { ok(false); return; }
      c.toBlob(function (b) {
        if (!b) { ok(false); return; }
        try { var f = new File([b], 'schermo-' + (leggiSchermo().sezione || 'app') + '.png', { type: 'image/png' }); globale._bsiAllegaFile([f]); setTimeout(function () { ok(true); }, 400); } catch (e) { ok(false); }
      }, 'image/png');
    });
  }
  var VUOLE_VEDERE = /\b(questo|questa|questi|qui|grafico|grafici|figura|immagine|vedi|vedo|guarda|schermo|simulazione|animazione|spiegami cosa|this|chart|plot|look|see|screen)\b/;

  /* ═══ 5. IL MODELLO: quando il comando locale non basta ════════════════ */
  var attesaModello = null;
  function chiediAlModello(testo) {
    return new Promise(function (ok) {
      if (typeof globale.bsiOpenAIHub !== 'function') { ok(null); return; }
      if (!document.getElementById('bsi-hub-input')) { try { globale.bsiOpenAIHub('chat'); } catch (e) {} }
      var prova = 0;
      (function invia() {
        var inp = document.getElementById('bsi-hub-input'), s = document.getElementById('bsi-hub-send');
        if (!inp || !s) { if (++prova < 40) return setTimeout(invia, 100); ok(null); return; }
        if (typeof globale._bsiSpectraPronta === 'function' && !globale._bsiSpectraPronta()) { ok({ senzaChiave: true }); return; }
        attesaModello = ok;
        inp.value = testo; s.click();
        /* se il turno non parte (chiave mancante, occupato) non si resta appesi */
        setTimeout(function () { if (attesaModello === ok && document.getElementById('bsi-hub-send') && document.getElementById('bsi-hub-send').style.display !== 'none' && !globale._bsiTurnoInCorso) { attesaModello = null; ok(null); } }, 2500);
      })();
    });
  }
  document.addEventListener('bsi-spectra-risposta', function (e) { var f = attesaModello; attesaModello = null; if (f) f({ testo: e.detail && e.detail.testo || '' }); });
  document.addEventListener('bsi-spectra-stato', function (e) { var s = e.detail && e.detail.stato; if (!hud.el || (e.detail && e.detail.daLive)) return; if (s === 'pensa' || s === 'strumenti' || s === 'scrive') stato('pensa', e.detail.dettaglio); });

  /* ═══ 6. LA CONSOLE ════════════════════════════════════════════════════ */
  var hud = { el: null, cv: null, energia: 0, stato: 'attesa', ascolto: false, rec: null, audio: null, analizzatore: null, dati: null, tempo: 0, raf: 0, interim: '' };
  var ultima = '';
  function stileHud() {
    if (document.getElementById('bsiJV-stile')) return;
    var s = document.createElement('style'); s.id = 'bsiJV-stile';
    s.textContent = [
      /* i margini sicuri (v238): sul telefono, con l'app installata, la barra di stato e i tasti di
         navigazione di Android stanno SOPRA la pagina. env() li dichiara solo se il sistema li
         comunica; quando non lo fa (molte WebView) si usa un minimo, attivato dalla classe
         .bsiJV-bordi che si mette se la finestra occupa tutto lo schermo su un dispositivo touch */
      '#bsiJV{--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px)}',
      '#bsiJV.bsiJV-bordi{--st:max(env(safe-area-inset-top,0px),34px);--sb:max(env(safe-area-inset-bottom,0px),46px)}',
      '#bsiJV{position:fixed;inset:0;z-index:2147483642;display:none;background:radial-gradient(ellipse at center,#050c22 0%,#02070e 70%);color:#d6e2ff;font-family:system-ui,sans-serif;overflow:hidden}',
      '#bsiJV.aperto{display:block}',
      /* i pulsanti flottanti dell\'app non devono restare sopra la console */
      /* visibility e non display: altri script scrivono display in linea con !important */
      'body.bsiJV-aperto #bsi14-fab,body.bsiJV-aperto #bsi105-fab,body.bsiJV-aperto [id$="-fab"],body.bsiJV-aperto #bsi-spectra-fab,body.bsiJV-aperto #bsi-materie,body.bsiJV-aperto #bsiJV-mini,body.bsiJV-aperto #bsi-hub-ov{visibility:hidden!important;pointer-events:none!important}',
      '#bsiJV canvas{position:absolute;inset:0;width:100%;height:100%}',
      '#bsiJV-volto{position:absolute;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 40%,#0e1f4a 0%,#050b1e 70%);box-shadow:0 0 50px rgba(47,107,255,.35),inset 0 0 40px rgba(47,107,255,.3);transform:translate(-50%,-50%);pointer-events:none}',
      '#bsiJV-volto svg{position:absolute;left:0;top:-4%;width:100%;height:118%}',
      '#bsiJV-volto::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(47,107,255,.07) 0 1px,transparent 1px 4px);mix-blend-mode:screen}',
      '#bsiJV[data-stato="pensa"] #bsiJV-volto{box-shadow:0 0 50px rgba(74,61,255,.45),inset 0 0 40px rgba(74,61,255,.3)}',
      '#bsiJV-top{position:absolute;top:0;left:0;right:0;display:flex;gap:8px;align-items:center;padding:calc(10px + var(--st)) 14px 8px;font:700 12px/1.2 ui-monospace,monospace;letter-spacing:.12em;color:#8fb0ff;text-transform:uppercase}',
      '#bsiJV-top .sp{flex:1}',
      '.bsiJV-b{background:rgba(12,24,60,.6);border:1px solid rgba(143,176,255,.45);color:#d6e2ff;border-radius:10px;padding:8px 12px;cursor:pointer;font:700 12px/1 system-ui;letter-spacing:.04em}',
      '.bsiJV-b:hover,.bsiJV-b:focus-visible{background:rgba(24,44,110,.75);outline:none;border-color:#8fb0ff}',
      '.bsiJV-b.on{background:rgba(47,107,255,.28);border-color:#2f6bff;color:#fff}',
      '#bsiJV-stato{position:absolute;left:50%;top:70%;transform:translateX(-50%);font:800 13px/1 ui-monospace,monospace;letter-spacing:.35em;color:#2f6bff;text-shadow:0 0 12px #2f6bff;white-space:nowrap}',
      '#bsiJV-pensiero{position:absolute;left:50%;top:74%;transform:translateX(-50%);width:min(560px,calc(100vw - 40px));text-align:center;font:italic 500 12.5px/1.45 system-ui;color:#9db4f0;opacity:.85}',
      /* l'attribuzione del modello: in fondo, sotto i comandi, su una riga sua (prima si sovrapponeva al dialogo) */
      '#bsiJV-credito{flex-basis:100%;order:9;text-align:center;font:500 10px/1.3 system-ui;color:#6f84b8;margin-top:2px}#bsiJV-credito a{color:#8fa8e0}',
      '#bsiJV-chips{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:2px}',
      '.bsiJV-chip{background:rgba(26,48,80,.55);border:1px solid rgba(143,176,255,.35);color:#cfe0ff;border-radius:999px;padding:6px 11px;font:600 12px/1 system-ui;cursor:pointer;white-space:nowrap}',
      '.bsiJV-chip:hover,.bsiJV-chip:focus-visible{background:rgba(47,107,255,.3);outline:none;border-color:#8fb0ff}',
      /* il navigatore: tutte le sezioni, gli strumenti e i comandi, dentro la console */
      '#bsiJV-nav{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8px + var(--sb));top:calc(56px + var(--st));width:min(760px,calc(100vw - 20px));display:none;flex-direction:column;background:rgba(6,14,32,.97);border:1px solid rgba(143,176,255,.4);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.6);z-index:5;overflow:hidden}',
      '#bsiJV-nav.aperto{display:flex}',
      '#bsiJV-nav header{display:flex;gap:6px;align-items:center;padding:10px;border-bottom:1px solid rgba(143,176,255,.2);flex-wrap:wrap}',
      '#bsiJV-nav header input{flex:1;min-width:140px;background:rgba(10,22,48,.9);border:1px solid rgba(143,176,255,.35);color:#e6edff;border-radius:9px;padding:8px 10px;font-size:14px}',
      '#bsiJV-nav .corpo{overflow:auto;padding:4px 12px 14px;flex:1}',
      '#bsiJV-nav h4{margin:12px 0 6px;font:800 11px/1.2 ui-monospace,monospace;letter-spacing:.14em;color:#8fb0ff;text-transform:uppercase}',
      '#bsiJV-nav .gr{display:flex;flex-wrap:wrap;gap:6px}',
      '#bsiJV-nav .gr button{background:rgba(16,32,64,.8);border:1px solid rgba(143,176,255,.25);color:#dbe6ff;border-radius:9px;padding:7px 10px;font:600 12.5px/1.2 system-ui;cursor:pointer;text-align:left}',
      '#bsiJV-nav .gr button:hover,#bsiJV-nav .gr button:focus-visible{border-color:#8fb0ff;background:rgba(47,107,255,.25);outline:none}',
      '#bsiJV-nav .m.on{background:rgba(47,107,255,.35);border-color:#8fb0ff;color:#fff}',
      '#bsiJV-tel{position:absolute;left:16px;top:calc(54px + var(--st));display:grid;grid-template-columns:auto;column-gap:16px;font:600 11px/1.7 ui-monospace,monospace;color:#8fa8e0;letter-spacing:.05em;max-width:42vw;text-shadow:0 0 6px rgba(0,0,0,.8)}',
      '#bsiJV-tel b{color:#d6e2ff;font-weight:700}',
      '#bsiJV-dial{position:absolute;left:50%;bottom:120px;transform:translateX(-50%);width:min(760px,calc(100vw - 32px));max-height:30vh;overflow:auto;text-align:center;font-size:15px;line-height:1.55;text-shadow:0 0 8px rgba(0,0,0,.9)}',
      '#bsiJV-dial .u{color:#9aaed8;font-style:italic;margin-bottom:6px}#bsiJV-dial .a{color:#e6edff}#bsiJV-dial .a b{color:#8fb0ff}',
      '#bsiJV-giu{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:8px 12px calc(8px + var(--sb))}',
      '#bsiJV-in{flex:1;min-width:180px;max-width:520px;background:rgba(6,14,40,.8);border:1px solid rgba(143,176,255,.45);color:#e6edff;border-radius:10px;padding:9px 12px;font-size:14px}',
      '#bsiJV-mini{position:fixed;right:20px;z-index:99991;width:46px;height:46px;border-radius:50%;display:none;align-items:center;justify-content:center;cursor:pointer;',
      ' background:radial-gradient(circle,#2f6bff 0%,#035 60%,#012 100%);border:1px solid #8fb0ff;box-shadow:0 0 18px rgba(47,107,255,.7);color:#fff;font:800 13px/1 ui-monospace,monospace}',
      '#bsiJV-mini.vis{display:flex}',
      '@media (max-width:600px){#bsiJV-tel{grid-template-columns:auto auto;max-width:calc(100vw - 24px);left:12px;font-size:9.5px;line-height:1.55}#bsiJV-dial{font-size:14px}#bsiJV-top{padding-left:10px;padding-right:10px}' +
        /* sul telefono: scorciatoie, poi la riga per scrivere (campo largo + invio), poi i tasti */
        '#bsiJV-chips{order:1}#bsiJV-in{order:2;flex:1 1 calc(100% - 70px);min-width:0}#bsiJV-invia{order:3}#bsiJV-mic,#bsiJV-occhi,#bsiJV-senti,#bsiJV-taci{order:4}.bsiJV-chip{padding:6px 9px;font-size:11.5px}}',
      '@media (prefers-reduced-motion:reduce){#bsiJV-stato{text-shadow:none}}'
    ].join('');
    document.head.appendChild(s);
  }
  function costruisciHud() {
    if (hud.el) return hud.el;
    stileHud();
    var d = document.createElement('div'); d.id = 'bsiJV'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<canvas aria-hidden="true"></canvas><div id="bsiJV-volto"></div>' +
      '<div id="bsiJV-top"><span>◈ SPECTRA</span><span class="sp"></span>' +
      '<button class="bsiJV-b" id="bsiJV-tutto" type="button"></button><button class="bsiJV-b" id="bsiJV-chat" type="button"></button><button class="bsiJV-b" id="bsiJV-voce" type="button"></button><button class="bsiJV-b" id="bsiJV-prova" type="button"></button><button class="bsiJV-b" id="bsiJV-riduci" type="button"></button><button class="bsiJV-b" id="bsiJV-x" type="button">✕</button></div>' +
      '<div id="bsiJV-tel" aria-live="off"></div><div id="bsiJV-stato" aria-live="polite"></div><div id="bsiJV-pensiero" aria-live="off"></div>' +
      '<div id="bsiJV-dial" aria-live="polite"></div><div id="bsiJV-nav" role="dialog"></div>' +
      '<div id="bsiJV-giu"><div id="bsiJV-chips"></div><button class="bsiJV-b" id="bsiJV-mic" type="button"></button><button class="bsiJV-b" id="bsiJV-occhi" type="button"></button><button class="bsiJV-b" id="bsiJV-senti" type="button"></button><input id="bsiJV-in" autocomplete="off"><button class="bsiJV-b" id="bsiJV-invia" type="button">↵</button><button class="bsiJV-b" id="bsiJV-taci" type="button"></button><div id="bsiJV-credito"></div></div>';
    document.body.appendChild(d);
    var mini = document.createElement('button'); mini.id = 'bsiJV-mini'; mini.type = 'button'; mini.textContent = 'J'; document.body.appendChild(mini);
    mini.onclick = function () { apriHud(); };
    voltoSuiPulsanti();
    hud.el = d; hud.cv = d.querySelector('canvas');
    /* il volto: l'androide in 3D; senza WebGL, il ritratto vettoriale */
    var vo = document.getElementById('bsiJV-volto');
    /* (v259) Spectra è il nucleo olografico (bsi-spectra-figura.js lo porta nella console al posto del busto): il volto
       androide non si crea più e il suo modello non si scarica */
    if (globale.BSISpectraNucleo || (globale.BSISpectraFigura && !globale.BSISpectraRobot)) { /* niente volto */ }
    else if (globale.BSISpectraRobot && globale.BSISpectraRobot.disponibile()) {
      globale.BSISpectraRobot.crea(vo).then(function (r) { hud.volto = r; r.stato(hud.stato === 'parla' ? 'attesa' : hud.stato); if (r.concentra && hud.difficolta) r.concentra(hud.difficolta.valore); if (globale.BSISpectraCreatore && globale.BSISpectraCreatore.riconosciuto() && r.espressione) r.espressione('sorrisoCaldo', 3); }).catch(function () { if (globale.BSISpectraVolto) hud.volto = globale.BSISpectraVolto.crea(vo); });
    } else if (globale.BSISpectraVolto) hud.volto = globale.BSISpectraVolto.crea(vo);
    document.getElementById('bsiJV-x').onclick = function () { chiudiHud(false); };
    document.getElementById('bsiJV-tutto').onclick = function () { navigatore(); };
    document.getElementById('bsiJV-chat').onclick = function () { chiudiHud(true); if (typeof globale.bsiOpenAIHub === 'function') globale.bsiOpenAIHub('chat'); };
    /* i margini minimi quando la finestra copre tutto lo schermo di un telefono */
    var bordi = function () { var tocco = globale.matchMedia && globale.matchMedia('(pointer:coarse)').matches, pieno = globale.screen && globale.innerHeight >= globale.screen.height * 0.96, app = globale.matchMedia && globale.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; d.classList.toggle('bsiJV-bordi', !!(tocco && (pieno || app || navigator.standalone))); };
    bordi(); globale.addEventListener('resize', bordi);
    document.getElementById('bsiJV-riduci').onclick = function () { chiudiHud(true); };
    document.getElementById('bsiJV-mic').onclick = function () { hud.ascolto ? fermaAscolto() : avviaAscolto(); };
    document.getElementById('bsiJV-taci').onclick = function () { taci(); };
    document.getElementById('bsiJV-occhi').onclick = function () { hud.occhi = !hud.occhi; testiHud(); };
    document.getElementById('bsiJV-senti').onclick = function () { sentinella.attiva ? fermaSentinella() : avviaSentinella(); testiHud(); };
    document.getElementById('bsiJV-voce').onclick = function () { voce.attiva = !voce.attiva; if (!voce.attiva) taci(); testiHud(); };
    document.getElementById('bsiJV-prova').onclick = function () { provaAudio(); };   /* (v261) il «ding» di prova della voce, sempre a portata */
    var inp = document.getElementById('bsiJV-in');
    document.getElementById('bsiJV-invia').onclick = function () {
      var v = inp.value; inp.value = '';
      /* in modalita' prova, quello che si scrive e' la frase segreta: non passa da elabora (niente dialogo,
         niente memoria, niente voce, niente modello), va solo al confronto dell'impronta */
      if (hud.provaCreatore) { provaCreatore(false); if (v) verificaCreatore(v); return; }
      v = v.trim(); if (v) elabora(v);
    };
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('bsiJV-invia').click(); } };
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiHud(false); });
    hud.cv.addEventListener('click', function () { if (voce.inCorso) taci(); else if (!hud.ascolto) avviaAscolto(); });
    /* attribuzione richiesta dalla licenza del modello 3D */
    document.getElementById('bsiJV-credito').innerHTML = t('Volto: ', 'Face: ') + '<a href="https://sketchfab.com/3d-models/noir-8edf174437494f0080b4cd5aa0f0509c" target="_blank" rel="noopener">«Noir»</a> ' + t('di', 'by') + ' Skyfox13 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · ' + t('modificato', 'modified');
    testiHud();
    return d;
  }
  function testiHud() {
    if (!hud.el) return;
    var set = function (id, s, a) { var e = document.getElementById(id); if (e) { e.textContent = s; if (a) e.setAttribute('aria-label', a); } };
    set('bsiJV-voce', voce.attiva ? '🔊' : '🔇', voce.attiva ? t('Voce attiva: tocca per silenziare', 'Voice on: tap to mute') : t('Voce spenta: tocca per attivare', 'Voice off: tap to turn on'));
    set('bsiJV-prova', '🔔', t('Prova la voce: un bip e una frase', 'Test the voice: a beep and a sentence'));
    set('bsiJV-riduci', '▾', t('Riduci a icona', 'Minimise'));
    set('bsiJV-x', '✕', t('Chiudi la console', 'Close the console'));
    set('bsiJV-tutto', '🧭', t('Tutte le sezioni, gli strumenti e i comandi', 'All sections, tools and commands'));
    set('bsiJV-chat', '💬', t('Apri la chat completa di Spectra', 'Open the full Spectra chat'));
    chips();
    set('bsiJV-mic', hud.ascolto ? '🎙️ ' + t('ASCOLTO', 'LISTENING') : '🎙️ ' + t('PARLA', 'TALK'), t('Microfono', 'Microphone'));
    set('bsiJV-taci', '■', t('Interrompi la voce', 'Stop speaking'));
    set('bsiJV-occhi', '👁', hud.occhi ? t('Alla prossima domanda allego lo schermo', 'I will attach the screen to the next question') : t('Allega lo schermo alla prossima domanda', 'Attach the screen to the next question'));
    var oc = document.getElementById('bsiJV-occhi'); if (oc) oc.classList.toggle('on', !!hud.occhi);
    set('bsiJV-senti', '👂', sentinella.attiva ? t('Sempre in ascolto: di\' «Spectra…» anche a console chiusa (tocca per spegnere)', 'Always listening: say "Spectra…" even with the console closed (tap to turn off)') : t('Ascolto sempre attivo: di\' «Spectra…» da qualunque punto dell\'app', 'Always listening: say "Spectra…" anywhere in the app'));
    var se = document.getElementById('bsiJV-senti'); if (se) se.classList.toggle('on', sentinella.attiva);
    var i = document.getElementById('bsiJV-in'); if (i) { i.placeholder = t('Scrivi un comando o una domanda…', 'Type a command or a question…'); i.setAttribute('aria-label', t('Comando per Spectra', 'Command for Spectra')); }
    if (hud.el) hud.el.setAttribute('aria-label', t('Console di Spectra', 'Spectra console'));
    var mic = document.getElementById('bsiJV-mic'); if (mic) mic.classList.toggle('on', hud.ascolto);
    stato(hud.stato);
  }
  var NOMI_STATO = { attesa: ['IN ATTESA', 'STANDBY'], ascolta: ['IN ASCOLTO', 'LISTENING'], pensa: ['ELABORO', 'PROCESSING'], parla: ['PARLO', 'SPEAKING'] };
  function stato(s, dett) {
    hud.stato = s || 'attesa';
    /* la figura col corpo (bsi-spectra-figura.js) segue lo stato della console */
    /* (l'evento porta la firma della console: la console stessa lo ignora, altrimenti si richiamerebbe all'infinito) */
    try { document.dispatchEvent(new CustomEvent('bsi-spectra-stato', { detail: { stato: hud.stato, dettaglio: dett || '', daLive: true } })); } catch (e) {}
    if (hud.volto && hud.stato !== 'parla') hud.volto.stato(hud.stato);
    var e = document.getElementById('bsiJV-stato'); if (e) e.textContent = '◉ ' + t(NOMI_STATO[hud.stato][0], NOMI_STATO[hud.stato][1]) + (dett ? ' · ' + String(dett).toUpperCase().slice(0, 28) : '');
  }
  function telemetria() {
    var e = document.getElementById('bsiJV-tel'); if (!e) return;
    var s = leggiSchermo(), st = studio(), d = new Date(), prov = (document.getElementById('bsi-hub-provsel') || {}).value;
    var righe = [
      [t('ORA', 'TIME'), d.toLocaleTimeString(lingua() === 'en' ? 'en-GB' : 'it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' })],
      [t('MATERIA', 'SUBJECT'), nomeMateria(s.materia).toUpperCase()],
      [t('UTENTE', 'USER'), globale.BSISpectraCreatore && globale.BSISpectraCreatore.riconosciuto() ? (globale.BSISpectraCreatore.NOME_BREVE + t(' · CREATORE', ' · CREATOR')).toUpperCase() : t('OSPITE', 'GUEST')],
      [t('SEZIONE', 'SECTION'), s.titolo ? s.titolo.replace(/^[^\wÀ-ÿ]+/, '').slice(0, 34) : '—'],
      [t('SCHEDA', 'TAB'), s.scheda ? s.scheda.replace(/^[^\wÀ-ÿ]+/, '').slice(0, 30) : '—'],
      [t('DA RIPASSARE', 'TO REVIEW'), st.flashTotali ? st.daRipassare + ' / ' + st.flashTotali + ' flashcard' : '—'],
      [t('ERRORI QUIZ', 'QUIZ ERRORS'), String(st.errori)],
      [t('MODELLO', 'MODEL'), prov ? String(prov).toUpperCase().slice(0, 22) : t('COMANDI LOCALI', 'LOCAL COMMANDS')],
      [t('RETE', 'NETWORK'), navigator.onLine === false ? 'OFFLINE' : 'ONLINE'],
      [t('LIVELLO', 'LEVEL'), hud.difficolta ? hud.difficolta.nome.toUpperCase() : (livelloSezione(s.sezione) >= 0 ? t(LIVELLI[livelloSezione(s.sezione)][0], LIVELLI[livelloSezione(s.sezione)][1]).toUpperCase() : '—')],
      [t('CONCENTRAZIONE', 'FOCUS'), hud.volto && hud.volto.concentrazione ? Math.round(hud.volto.concentrazione() * 100) + '%' : '—']
    ];
    e.innerHTML = righe.map(function (r) { return '<div>' + esc(r[0]) + ' · <b>' + esc(r[1]) + '</b></div>'; }).join('');
    chips();
  }
  function dialogo(u, a, html) {
    var e = document.getElementById('bsiJV-dial'); if (!e) return;
    e.innerHTML = (u ? '<div class="u">« ' + esc(u) + ' »</div>' : '') + (a || html ? '<div class="a">' + (html || esc(a)) + '</div>' : '');
    e.scrollTop = e.scrollHeight;
    /* appena l'utente ha parlato, il viso reagisce a quello che ha detto (prima ancora della risposta) */
    if (u && !a && !html && hud.volto && hud.volto.sente) hud.volto.sente(u);
  }


  /* ═══ 6b. IL LIVELLO E LA CONCENTRAZIONE ═══════════════════════════════════
     Ogni sezione appartiene a un livello di studio nei percorsi (bsi-percorsi.js):
     scuola superiore, triennale, magistrale, dottorato. Il livello della sezione
     aperta, insieme a quanto e' impegnativa la domanda (parole da corso avanzato,
     simboli, lunghezza), da' la concentrazione con cui Spectra la affronta: il viso
     la mostra (occhi socchiusi e piu' accesi, sopracciglia avvicinate, labbra strette). */
  var LIVELLI = [['Scuola superiore', 'High school'], ['Laurea triennale', 'Bachelor'], ['Laurea magistrale', 'Master'], ['Dottorato', 'PhD']];
  var AVANZATO = /\b(dimostr|teorema|lemma|hamilton|lagrang|tensor|autoval|autovett|derivat[ae] parzial|equazion[ei] differenzial|integrale (doppio|triplo|di superficie|curvilineo)|serie di (fourier|taylor|laurent)|trasformat|schr.dinger|perturbazion|hartree|funzional|quantistic|relativit|entropia|partizione|cinetica|meccanismo|retrosintes|nmr|spettro|gruppo puntuale|simmetria|orbitali molecolari|operatore|spazio di hilbert|varieta|topolog|omologia|residu|convergenza uniforme|proof|theorem|eigen|tensor|quantum|mechanism)/;
  var SEMPLICE = /\b(in parole semplici|spiega(mi)? semplice|in breve|veloce|al volo|simply|briefly)\b/;
  function livelloSezione(id) {
    var P = globale.BSIFisica && globale.BSIFisica.calcolo && globale.BSIFisica.calcolo.percorsi;
    if (!P || !P.MAPPA || !id) return -1;
    /* il livello di una sezione e' il primo del percorso in cui compare (dove la si incontra la prima volta) */
    var lv = 99;
    Object.keys(P.MAPPA).forEach(function (m) { P.MAPPA[m].forEach(function (L, i) { if (L.sez && L.sez.indexOf(id) >= 0) lv = Math.min(lv, i); }); });
    return lv === 99 ? -1 : lv;
  }
  function difficolta(testo) {
    var sc = leggiSchermo(), lv = livelloSezione(sc.sezione), q = norm(testo);
    var d = lv >= 0 ? 0.15 + 0.22 * lv : 0.25;
    if (AVANZATO.test(q)) d += 0.3;
    var simboli = (String(testo).match(/[∫∑∂√∇^=±≈→]|\b(d\/dx|lim|log|ln|sin|cos|exp)\b/g) || []).length;
    d += Math.min(0.2, simboli * 0.04);
    if (String(testo).length > 140) d += 0.1;
    if (SEMPLICE.test(q)) d -= 0.25;
    d = Math.max(0.05, Math.min(1, d));
    var liv = lv >= 0 ? lv : Math.max(0, Math.min(3, Math.round(d * 3 - 0.2)));
    return { valore: d, livello: liv, nome: t(LIVELLI[liv][0], LIVELLI[liv][1]) };
  }

  /* ═══ 6c. LE SCORCIATOIE E IL NAVIGATORE ═══════════════════════════════════
     Spectra e' il centro dell'app: dalla console si raggiunge tutto. Le scorciatoie
     sopra i comandi cambiano con quello che c'e' sullo schermo; il navigatore 🧭
     elenca, per materia, ogni gruppo e ogni sezione della barra, gli strumenti
     rapidi, il kit di studio e le frasi che Spectra capisce da solo. */
  function chips() {
    var box = document.getElementById('bsiJV-chips'); if (!box) return;
    var sc = leggiSchermo(), L;
    if (sc.sezione) L = [['🎓', t('Lezione', 'Lesson'), t('fammi lezione', 'give me a lesson')], ['📖', t('Spiegami questa sezione', 'Explain this section'), t('spiegami questa sezione', 'explain this section')], ['🧭', t('Guidami', 'Guide me'), t('guidami', 'guide me')], ['👁', t('Cosa vedo?', 'What am I looking at?'), t('dove sono', 'where am i')], ['❓', t('Interrogami', 'Quiz me'), t('interrogami', 'quiz me')], ['🔁', t('Ripassa', 'Review'), t('ripassa', 'review')]];
    else L = [['🧭', t('Tutte le sezioni', 'All sections'), null], ['❓', t('Interrogami', 'Quiz me'), t('interrogami', 'quiz me')], ['🔁', t('Ripassa', 'Review'), t('ripassa', 'review')], ['🧠', t('Cosa ricordi?', 'What do you remember?'), t('cosa ricordi', 'what do you remember')], ['💬', t('Come stai?', 'How are you?'), t('come stai', 'how are you')]];
    var chiave = L.map(function (x) { return x[1]; }).join('|'); if (box._chiave === chiave) return; box._chiave = chiave;
    box.innerHTML = '';
    L.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bsiJV-chip'; b.textContent = x[0] + ' ' + x[1];
      b.onclick = function () { if (x[2]) elabora(x[2]); else navigatore(); };
      box.appendChild(b);
    });
  }
  function navigatore(materiaScelta) {
    var nav = document.getElementById('bsiJV-nav'); if (!nav) return;
    if (nav.classList.contains('aperto') && !materiaScelta) { nav.classList.remove('aperto'); return; }
    var Mt = globale.BSIMaterie, m = materiaScelta || materia(), A = globale.BSIAttrezzi;
    var nomi = { chimica: ['⚗️', t('Chimica', 'Chemistry')], fisica: ['⚛️', t('Fisica', 'Physics')], matematica: ['📐', t('Matematica', 'Mathematics')] };
    var h = '<header>' + ['chimica', 'fisica', 'matematica'].map(function (k) { return '<button type="button" class="bsiJV-b m' + (k === m ? ' on' : '') + '" data-m="' + k + '">' + nomi[k][0] + ' ' + esc(nomi[k][1]) + '</button>'; }).join('') +
      '<input type="search" id="bsiJV-navq" placeholder="' + esc(t('Cerca una sezione, uno strumento, un comando…', 'Search a section, a tool, a command…')) + '"><button type="button" class="bsiJV-b" id="bsiJV-navx" aria-label="' + esc(t('Chiudi', 'Close')) + '">✕</button></header><div class="corpo">';
    /* in cima: lo studio di Spectra, il laboratorio 3D con le lezioni predici → testa → dimostra → rivela */
    h += '<h4>' + esc(t('Spectra Studio', 'Spectra Studio')) + '</h4><div class="gr"><button type="button" data-u="./spectra-studio.html">' + esc(t('🌌 Il mio laboratorio 3D: prevedi, osserva, dimostra, scopri', '🌌 My 3D lab: predict, test, prove, reveal')) + '</button></div>';
    /* i gruppi della barra che appartengono alla materia, poi quelli comuni (Studio, Utility) */
    var gruppi = Mt && Mt.MATERIE && Mt.MATERIE[m] ? Mt.MATERIE[m].gruppi.concat(Mt.COMUNI || []) : [];
    gruppi.forEach(function (g) {
      var tab = document.querySelector('.nav-group-tab[data-group="' + g + '"]'), bt = document.querySelectorAll('#navGroup' + g + ' .nav-btn');
      if (!bt.length) return;
      h += '<h4>' + esc(tab ? tab.textContent.trim() : String(g)) + '</h4><div class="gr">' + [].map.call(bt, function (b) { return '<button type="button" data-s="' + esc(b.getAttribute('data-s')) + '" data-m="' + m + '">' + esc(b.textContent.trim()) + '</button>'; }).join('') + '</div>';
    });
    /* gli strumenti rapidi della materia; per la chimica (che ha i suoi nel menu ✨) quelli generali */
    var rapidi = A && A.STRUMENTI ? (A.PER_MATERIA && A.PER_MATERIA[m] && A.PER_MATERIA[m].length ? A.PER_MATERIA[m] : Object.keys(A.STRUMENTI)) : null;
    if (rapidi) h += '<h4>' + esc(t('Strumenti rapidi', 'Quick tools')) + '</h4><div class="gr">' + rapidi.map(function (k) { var S = A.STRUMENTI[k]; return '<button type="button" data-a="' + k + '">' + esc(S.ic + ' ' + t(S.nm[0], S.nm[1])) + '</button>'; }).join('') + '</div>';
    var FRASI = [t('che ore sono', 'what time is it'), t('dove sono', 'where am i'), t('calcola 2 alla 10', 'calculate 2 to the 10'), t('derivata di x^2*sin(x)', 'derivative of x^2*sin(x)'), t('integrale di x*e^x', 'integral of x*e^x'), t('converti 1 atm in Pa', 'convert 1 atm to Pa'), t('costante di Planck', 'constant Planck'), t('grafico di sin(x)/x', 'plot sin(x)/x'), t('passa alla fisica', 'switch to physics'), t('spiegami questa sezione', 'explain this section'), t('guidami', 'guide me'), t('interrogami', 'quiz me'), t('ripassa', 'review'), t('cosa ricordi', 'what do you remember'), t('come stai', 'how are you'), t('a cosa pensi', 'what are you thinking'), t('pausa', 'pause')];
    h += '<h4>' + esc(t('Cosa puoi dirmi (funziona anche senza rete)', 'What you can say (works offline too)')) + '</h4><div class="gr">' + FRASI.map(function (f) { return '<button type="button" data-f="' + esc(f) + '">« ' + esc(f) + ' »</button>'; }).join('') + '</div></div>';
    nav.innerHTML = h; nav.classList.add('aperto');
    nav.querySelector('#bsiJV-navx').onclick = function () { nav.classList.remove('aperto'); };
    [].forEach.call(nav.querySelectorAll('header .m'), function (b) { b.onclick = function () { navigatore(b.getAttribute('data-m')); }; });
    nav.querySelector('.corpo').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-u')) { location.href = b.getAttribute('data-u'); return; }
      if (b.getAttribute('data-s')) {
        var id = b.getAttribute('data-s'), mm = b.getAttribute('data-m');
        nav.classList.remove('aperto');
        if (Mt && mm && Mt.corrente() !== mm) Mt.imposta(mm);
        var nome = b.textContent.replace(/^[^\wÀ-ÿ]+/, '');
        chiudiHud(true); if (typeof globale.goSection === 'function') globale.goSection(id);
        if (hud.volto && hud.volto.espressione) hud.volto.espressione('attenta', 1.5);
        parla(t('Apro ', 'Opening ') + nome + '.');
      } else if (b.getAttribute('data-a')) { nav.classList.remove('aperto'); chiudiHud(true); A.apri(b.getAttribute('data-a'), m); }
      else if (b.getAttribute('data-f')) { nav.classList.remove('aperto'); elabora(b.getAttribute('data-f')); }
    };
    var q = nav.querySelector('#bsiJV-navq');
    q.oninput = function () { var v = norm(q.value); [].forEach.call(nav.querySelectorAll('.corpo button'), function (b) { b.style.display = !v || norm(b.textContent).indexOf(v) >= 0 ? '' : 'none'; }); };
    if (!(globale.matchMedia && globale.matchMedia('(pointer:coarse)').matches)) setTimeout(function () { q.focus(); }, 30);
  }

  /* il reattore: anelli, archi, scansione, spettro della voce */
  function disegna(ts) {
    if (!hud.el || !hud.el.classList.contains('aperto')) { hud.raf = 0; return; }
    var cv = hud.cv, dpr = (globale.BSIRisoluzione ? globale.BSIRisoluzione.dpr() : Math.min(2, globale.devicePixelRatio || 1)), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var q = cv.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, W, H);
    var lento = globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tt = (ts || 0) / 1000, cx = W / 2;
    /* L'IMPAGINAZIONE (v238): niente posizioni fisse che si sovrappongono. Si misura dove
       finiscono la testata e la telemetria e dove comincia la barra dei comandi; il dialogo
       sta subito sopra i comandi, il reattore al centro dello spazio che resta, stato e
       pensiero appena sotto il reattore. */
    var elTop = document.getElementById('bsiJV-top'), elTel = document.getElementById('bsiJV-tel'), elGiu = document.getElementById('bsiJV-giu'), elDial = document.getElementById('bsiJV-dial');
    var yTop = (elTop ? elTop.getBoundingClientRect().bottom : 50) + 4, giuTop = elGiu ? elGiu.getBoundingClientRect().top : H - 90;
    if (elTel && W <= 760) yTop = Math.max(yTop, elTel.getBoundingClientRect().bottom + 6);
    if (elDial) { var bd = Math.round(H - giuTop + 6); if (elDial._b !== bd) { elDial.style.bottom = bd + 'px'; elDial._b = bd; } }
    var dialH = elDial && elDial.textContent ? Math.min(elDial.scrollHeight, H * 0.3) : 0;
    var yBot = giuTop - 6 - dialH - 46, spazio = Math.max(120, yBot - yTop);
    var R = Math.max(54, Math.min(Math.min(W, H) * 0.27, spazio * 0.42)), cy = yTop + spazio / 2;
    if (elDial) { var mh = Math.max(60, Math.round(giuTop - (cy + R * 1.18 + 46) - 8)); if (elDial._mh !== mh) { elDial.style.maxHeight = mh + 'px'; elDial._mh = mh; } }
    var elSt = document.getElementById('bsiJV-stato'), elPe = document.getElementById('bsiJV-pensiero');
    if (elSt) elSt.style.top = Math.round(cy + R * 1.2 + 4) + 'px';
    if (elPe) elPe.style.top = Math.round(cy + R * 1.2 + 26) + 'px';
    /* il volto sta al centro del reattore */
    var vo = document.getElementById('bsiJV-volto');
    if (vo) { var dia = Math.round(R * 1.42); if (vo._dia !== dia) { vo.style.width = vo.style.height = dia + 'px'; vo._dia = dia; } vo.style.left = cx + 'px'; vo.style.top = cy + 'px'; }
    if (hud.el) hud.el.setAttribute('data-stato', hud.stato);
    /* l'energia: microfono vero se c'e', altrimenti la voce che parla, altrimenti il respiro */
    var spettro = null, e = 0.15 + 0.05 * Math.sin(tt * 1.6);
    if (hud.analizzatore && hud.ascolto) { hud.analizzatore.getByteFrequencyData(hud.dati); spettro = hud.dati; var s = 0; for (var i = 0; i < 48; i++) s += hud.dati[i]; e = Math.max(e, s / (48 * 255) * 1.6); if (hud.volto && hud.volto.ascolto) hud.volto.ascolto(s / (48 * 255) * 2); }
    if (voce.inCorso) { hud.energia = Math.max(0.35, hud.energia * 0.94); e = Math.max(e, hud.energia); }
    if (hud.stato === 'pensa') e = Math.max(e, 0.45 + 0.25 * Math.sin(tt * 7));
    var col = hud.stato === 'pensa' ? [92, 76, 255] : hud.stato === 'parla' ? [56, 140, 255] : [40, 104, 255];
    /* il reattore prende la tinta degli occhi (l'emozione), schiarita perche' gli anelli si vedano */
    if (hud.volto && hud.volto.coloreOcchi) { var ho = parseInt(hud.volto.coloreOcchi.slice(1), 16); col = [Math.min(255, ((ho >> 16) & 255) * 0.6 + 40), Math.min(255, ((ho >> 8) & 255) * 0.6 + 70), Math.min(255, (ho & 255) * 0.5 + 128)].map(Math.round); }
    var rgba = function (a) { return 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')'; };
    /* griglia di fondo e scansione */
    q.strokeStyle = 'rgba(47,107,255,0.05)'; q.lineWidth = 1;
    for (var x = (tt * 12) % 40; x < W; x += 40) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, H); q.stroke(); }
    for (var y = 0; y < H; y += 40) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
    if (!lento) { var sy = (tt * 90) % H; var g = q.createLinearGradient(0, sy - 60, 0, sy); g.addColorStop(0, 'rgba(47,107,255,0)'); g.addColorStop(1, 'rgba(47,107,255,0.08)'); q.fillStyle = g; q.fillRect(0, sy - 60, W, 60); }
    /* bagliore centrale */
    var gl = q.createRadialGradient(cx, cy, 0, cx, cy, R * (1.1 + e * 0.5)); gl.addColorStop(0, rgba(0.55 * e + 0.15)); gl.addColorStop(0.35, rgba(0.12)); gl.addColorStop(1, rgba(0)); q.fillStyle = gl; q.beginPath(); q.arc(cx, cy, R * (1.1 + e * 0.5), 0, 2 * Math.PI); q.fill();
    /* anelli e archi rotanti */
    var anelli = [[0.76, 2, 0.9, 6], [0.82, 1.2, -0.6, 3], [0.9, 1.6, 0.35, 12], [0.97, 1, -0.22, 2], [1.05, 3, 0.15, 24]];
    anelli.forEach(function (a, k) {
      var r = R * a[0] * (1 + e * 0.06 * (k + 1)), rot = lento ? 0 : tt * a[2], n = a[3];
      q.strokeStyle = rgba(0.75 - k * 0.1); q.lineWidth = a[1];
      for (var j = 0; j < n; j++) { var a0 = rot + j * 2 * Math.PI / n, a1 = a0 + (2 * Math.PI / n) * (k % 2 ? 0.55 : 0.75); q.beginPath(); q.arc(cx, cy, r, a0, a1); q.stroke(); }
    });
    /* tacche esterne */
    q.strokeStyle = rgba(0.35); q.lineWidth = 1;
    for (var j = 0; j < 120; j++) { var an = j * Math.PI / 60 + (lento ? 0 : -tt * 0.05), r1 = R * 1.14, r2 = r1 + (j % 10 ? 5 : 12); q.beginPath(); q.moveTo(cx + r1 * Math.cos(an), cy + r1 * Math.sin(an)); q.lineTo(cx + r2 * Math.cos(an), cy + r2 * Math.sin(an)); q.stroke(); }
    /* lo spettro attorno al nucleo */
    var N = 96; q.lineWidth = 2;
    for (var b = 0; b < N; b++) {
      var v = spettro ? spettro[Math.floor(b / N * 64)] / 255 : e * (0.35 + 0.65 * Math.abs(Math.sin(b * 0.37 + tt * (voce.inCorso ? 9 : 2))));
      var an2 = b / N * 2 * Math.PI - Math.PI / 2, ra = R * 0.72, rb = ra + 4 + v * R * 0.2;
      q.strokeStyle = rgba(0.35 + 0.6 * v); q.beginPath(); q.moveTo(cx + ra * Math.cos(an2), cy + ra * Math.sin(an2)); q.lineTo(cx + rb * Math.cos(an2), cy + rb * Math.sin(an2)); q.stroke();
    }
    /* nucleo */
    /* trascrizione dal vivo */
    if (hud.interim) { q.fillStyle = 'rgba(200,240,255,.85)'; q.font = '600 14px system-ui'; q.textAlign = 'center'; q.fillText(hud.interim.slice(-70), cx, cy + R * 1.3); }
    if (!(hud.tempo++ % 30)) telemetria();
    if (!(hud.tempo % 900) && globale.BSISpectraMente) { var pz = globale.BSISpectraMente.pensieri()[0], pe = document.getElementById('bsiJV-pensiero'); if (pe) pe.textContent = pz ? '« ' + pz.testo + ' »' : ''; iniziativa(pz); }
    hud.raf = globale.requestAnimationFrame(disegna);
  }

  /* ═══ 7. L'ASCOLTO ═════════════════════════════════════════════════════ */
  function microfonoAudio() {
    if (hud.analizzatore || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var AC = globale.AudioContext || globale.webkitAudioContext; if (!AC) return;
      var ac = new AC(), src = ac.createMediaStreamSource(st), an = ac.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.7; src.connect(an);
      hud.audio = { ac: ac, st: st }; hud.analizzatore = an; hud.dati = new Uint8Array(an.frequencyBinCount);
    }).catch(function () {});
  }
  /* (v301) il riconoscimento vocale segue la lingua scelta (non più solo it/en):
     mappa la lingua corrente sul codice BCP-47 giusto, così dettare funziona in
     spagnolo, francese, tedesco, greco, russo, cinese… e non resta bloccato in italiano. */
  function bcpStt() {
    var BCP = { it: 'it-IT', en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-PT', nl: 'nl-NL', pl: 'pl-PL', ro: 'ro-RO', el: 'el-GR', ru: 'ru-RU', zh: 'zh-CN', ja: 'ja-JP', ar: 'ar-SA' };
    var lg = 'it'; try { lg = lingua() || 'it'; } catch (e) {}
    return BCP[lg] || (lg + '-' + lg.toUpperCase());
  }
  function avviaAscolto() {
    var Rec = globale.SpeechRecognition || globale.webkitSpeechRecognition;
    if (!Rec) { dialogo('', t('Questo browser non riconosce la voce: scrivimi nel campo qui sotto, oppure usa Chrome o Edge.', 'This browser does not recognise speech: type below, or use Chrome or Edge.')); return; }
    if (voce.inCorso) taci();
    microfonoAudio();
    var r = new Rec(); r.lang = bcpStt(); r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = function (ev) {
      var fin = '', tmp = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) fin += ev.results[i][0].transcript; else tmp += ev.results[i][0].transcript; }
      hud.interim = tmp;
      if (fin.trim()) { hud.interim = ''; hud.ascolto = false; testiHud(); elabora(fin.trim()); }
    };
    r.onerror = function (ev) {
      hud.ascolto = false; stato('attesa'); testiHud();
      var e = ev && ev.error, msg = '';
      /* (v278) prima solo «not-allowed» aveva un messaggio: gli altri errori (tipicamente
         «network» sulle app installate) restavano muti e sembrava che non funzionasse nulla. */
      if (e === 'not-allowed' || e === 'service-not-allowed') msg = t('Il microfono è negato: abilitalo per questa app nelle impostazioni del telefono, oppure scrivi nel campo qui sotto.', 'The microphone is denied: enable it for this app in your phone settings, or type in the field below.');
      else if (e === 'network') msg = t('Il riconoscimento vocale ha bisogno di contattare un servizio e non c\'è riuscito (spesso non funziona nelle app installate sul telefono): scrivi pure nel campo qui sotto.', 'Speech recognition needs to reach a service and could not (it often does not work in installed phone apps): just type in the field below.');
      else if (e === 'audio-capture') msg = t('Nessun microfono disponibile: scrivi nel campo qui sotto.', 'No microphone available: type in the field below.');
      else if (e && e !== 'no-speech' && e !== 'aborted') msg = t('Riconoscimento vocale non riuscito: scrivi pure nel campo qui sotto.', 'Speech recognition failed: just type in the field below.');
      if (msg) dialogo('', msg);
    };
    r.onend = function () { if (hud.ascolto) { hud.ascolto = false; testiHud(); stato('attesa'); } setTimeout(riprendiSentinella, 400); };
    pausaSentinella();                                                               /* (v255) un solo microfono alla volta */
    hud.rec = r; hud.ascolto = true; stato('ascolta'); testiHud();
    try { r.start(); } catch (e) { hud.ascolto = false; testiHud(); riprendiSentinella(); }
  }
  function fermaAscolto() { hud.ascolto = false; if (hud.rec) { try { hud.rec.abort(); } catch (e) {} } stato('attesa'); testiHud(); }
  /* SEMPRE IN ASCOLTO: anche a console chiusa, una frase che comincia con
     «Spectra» o «Spectra» riapre la console ed esegue il comando. Il
     riconoscimento del browser si ferma da solo dopo un silenzio: si riavvia. */
  var sentinella = { rec: null, attiva: false, inPausa: false, perVoce: false, errori: 0, timer: 0, ultimoAvvio: 0 };
  /* (v255) LA PAROLA «SPECTRA», TOLLERANTE. Il riconoscimento italiano scrive «Spectra» in molti modi: spectra, spettra,
     spektra, spectre, specter, spec tra… Si accetta una parola delle prime tre che dista al più 2 lettere da «spectra»
     (distanza di Levenshtein), comincia con «sp» e non è una parola comune che le somiglia («spettro», «spettri»,
     «spettrale», «specchio»: nell'app si parla di spettri di continuo). Anche due parole attaccate («spec tra»). */
  var NON_SVEGLIA = /^(spettro|spettri|spettrale|spettrali|specchio|specchi|spesa|spese|spetta|spettano|specie|spettacolo|sperma|spenta|spento|spenti|spettava)$/;
  function distanza(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function eSpectra(w) { if (!w || w.length < 5 || w.length > 9 || w.slice(0, 2) !== 'sp' || NON_SVEGLIA.test(w)) return false; return distanza(w, 'spectra') <= 2; }
  /** Dove comincia il comando dopo la parola di attivazione: indice della parola successiva, o −1. */
  function trovaSveglia(parole) {
    for (var i = 0; i < Math.min(4, parole.length); i++) {
      if (/^(ehi|hey|ok|ciao|eh)$/.test(parole[i])) continue;
      if (eSpectra(parole[i])) return i + 1;
      if (i + 1 < parole.length && eSpectra(parole[i] + parole[i + 1])) return i + 2;
      return -1;
    }
    return -1;
  }
  function comandoDaSentinella(s) {
    var p = norm(s).replace(/[,.!?;:]/g, ' ').split(/\s+/).filter(Boolean), k = trovaSveglia(p);
    return k < 0 ? null : p.slice(k).join(' ').trim();
  }
  function haSpectra(s) { var p = norm(s).replace(/[,.!?;:]/g, ' ').split(/\s+/).filter(Boolean); for (var i = 0; i < p.length; i++) if (eSpectra(p[i]) || (i + 1 < p.length && eSpectra(p[i] + p[i + 1]))) return true; return false; }
  /* (v255) IL RIAVVIO CON ATTESA CRESCENTE. Il riconoscimento del browser si chiude da solo dopo un silenzio o un errore.
     Prima ripartiva subito, sempre: con un errore di rete o di microfono girava a vuoto decine di volte al secondo
     (batteria, bip continui su Android). Ora: 300 ms dopo una chiusura normale, poi 1, 2, 4, 8, 15 s se gli errori si
     ripetono; un risultato riazzera. In pausa mentre la console ascolta (un solo microfono alla volta) e mentre la pagina
     è nascosta; riparte da sola quando torna visibile. */
  function programmaRiavvio() {
    clearTimeout(sentinella.timer);
    if (!sentinella.attiva || sentinella.inPausa) return;
    var attesa = sentinella.errori ? Math.min(15000, 1000 * Math.pow(2, sentinella.errori - 1)) : 300;
    sentinella.timer = setTimeout(function () { if (!sentinella.attiva || sentinella.inPausa || document.hidden) return; if (qualcunoParla()) { programmaRiavvio(); return; } try { sentinella.rec.start(); sentinella.ultimoAvvio = Date.now(); } catch (e) { sentinella.errori++; programmaRiavvio(); } }, attesa);
  }
  function pausaSentinella() { if (!sentinella.attiva) return; sentinella.inPausa = true; clearTimeout(sentinella.timer); try { sentinella.rec && sentinella.rec.abort(); } catch (e) {} }
  function riprendiSentinella() { if (!sentinella.attiva || !sentinella.inPausa) return; sentinella.inPausa = false; programmaRiavvio(); }
  function avviaSentinella(silenziosa) {
    var Rec = globale.SpeechRecognition || globale.webkitSpeechRecognition; if (!Rec) return false;
    if (sentinella.rec) { try { sentinella.rec.onend = null; sentinella.rec.abort(); } catch (e) {} }
    var r = new Rec(); r.lang = bcpStt(); r.continuous = true; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = function (ev) {
      sentinella.errori = 0;
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        if (!ev.results[i].isFinal) continue;
        if (voce.inCorso) continue;                                                    /* (v251) mentre parla non ascolta: sentirebbe se stesso, dagli occhiali o dall'altoparlante */
        /* (v255) tutte le alternative del riconoscitore, non solo la prima */
        var alt = []; for (var a = 0; a < ev.results[i].length; a++) alt.push(ev.results[i][a].transcript);
        var detto = alt[0], c = null;
        for (var b = 0; b < alt.length && c === null; b++) { c = comandoDaSentinella(alt[b]); if (c !== null) detto = alt[b]; }
        /* (v251) «sveglia Spectra», «Spectra svegliati»: la sequenza di risveglio */
        if (alt.some(function (x) { return /\b(sveglia|svegliati|risvegliati|wake up)\b/.test(norm(x)) && haSpectra(x); }) && globale.BSISpectraRisveglio) { globale.BSISpectraRisveglio.risveglio(); continue; }
        if (c === null) continue;
        if (hud.el && hud.el.classList.contains('aperto') && hud.ascolto) continue;   /* la console sta gia' ascoltando */
        apriHud({ briefing: !c }); if (c) elabora(c);
      }
    };
    r.onend = function () { programmaRiavvio(); };
    r.onerror = function (ev) {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { sentinella.attiva = false; salvaSentinella(false); testiHud(); try { document.dispatchEvent(new CustomEvent('bsi-spectra-ascolto-negato', { detail: { errore: ev.error } })); } catch (e) {} return; }
      if (ev.error !== 'no-speech' && ev.error !== 'aborted') sentinella.errori++;      /* il silenzio e l'interruzione voluta non sono errori */
    };
    sentinella.rec = r; sentinella.attiva = true; sentinella.inPausa = false; sentinella.errori = 0;
    try { r.start(); sentinella.ultimoAvvio = Date.now(); } catch (e) { sentinella.attiva = false; return false; }
    if (!silenziosa) salvaSentinella(true);
    return true;
  }
  /* (v255) la scelta resta: alla riapertura dell'app, se il permesso del microfono c'è già, la sentinella riparte da sola;
     altrimenti al primo tocco sullo schermo (i browser chiedono un gesto) */
  function salvaSentinella(si) { try { if (si) globale.localStorage.setItem('bsi-spectra-sentinella', '1'); else globale.localStorage.removeItem('bsi-spectra-sentinella'); } catch (e) {} }
  function ripristinaSentinella() {
    var vuole = false; try { vuole = globale.localStorage.getItem('bsi-spectra-sentinella') === '1'; } catch (e) {}
    if (!vuole || sentinella.attiva) return;
    var alTocco = function () { document.removeEventListener('pointerdown', alTocco, true); if (!sentinella.attiva) avviaSentinella(true); testiHud(); };
    var P = globale.navigator && globale.navigator.permissions;
    if (P && P.query) P.query({ name: 'microphone' }).then(function (st) { if (st.state === 'granted') { avviaSentinella(true); testiHud(); } else document.addEventListener('pointerdown', alTocco, true); }, function () { document.addEventListener('pointerdown', alTocco, true); });
    else document.addEventListener('pointerdown', alTocco, true);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && sentinella.attiva && !sentinella.inPausa) { sentinella.errori = 0; programmaRiavvio(); } });
  setTimeout(ripristinaSentinella, 1500);
  function fermaSentinella() { sentinella.attiva = false; sentinella.inPausa = false; clearTimeout(sentinella.timer); salvaSentinella(false); if (sentinella.rec) { try { sentinella.rec.abort(); } catch (e) {} } }

  /* in conversazione a mani libere, finita la risposta si torna ad ascoltare */
  function dopoLaRisposta() { if (hud.el && hud.el.classList.contains('aperto') && hud.maniLibere && !hud.ascolto) setTimeout(function () { if (!voce.inCorso && hud.el.classList.contains('aperto')) avviaAscolto(); }, 350); }

  /* L'INIZIATIVA: se la console resta aperta e in silenzio per piu' di un minuto, e la mente
     ha un pensiero importante (peso ≥ 2: una pausa, gli errori da rivedere, l'ora tarda), Spectra
     lo dice da sola, con il viso che lo accompagna. Al massimo una volta ogni tre minuti, mai lo
     stesso pensiero due volte, mai mentre ascolta o parla. */
  function iniziativa(pz) {
    if (!pz || pz.peso < 2 || hud.stato !== 'attesa' || voce.inCorso || hud.ascolto) return;
    var ora = Date.now();
    if (ora - (hud.ultimaAttivita || ora) < 60000 || ora - (hud.ultimaIniziativa || 0) < 180000) return;
    hud.detti = hud.detti || {}; if (hud.detti[pz.testo]) return;
    hud.detti[pz.testo] = 1; hud.ultimaIniziativa = ora; hud.ultimaAttivita = ora;
    var emo = /pausa|tardi|sonno|break|late|sleep/i.test(pz.testo) ? 'empatica' : /quiz|errori|errors/i.test(pz.testo) ? 'determinata' : 'curiosa';
    if (hud.volto && hud.volto.espressione) hud.volto.espressione(emo, 4);
    ultima = pz.testo; dialogo('', pz.testo); parla(pz.testo, dopoLaRisposta);
  }
  /* la prova del creatore: il campo diventa una password per un minuto */
  function provaCreatore(attiva) {
    var i = document.getElementById('bsiJV-in'); if (!i) return;
    hud.provaCreatore = !!attiva; clearTimeout(hud._provaT);
    i.type = attiva ? 'password' : 'text'; i.autocomplete = 'off';
    i.placeholder = attiva ? t('La tua frase segreta…', 'Your secret phrase…') : t('Scrivi un comando o una domanda…', 'Type a command or a question…');
    if (attiva) { fermaAscolto(); setTimeout(function () { i.focus(); }, 30); hud._provaT = setTimeout(function () { provaCreatore(false); }, 60000); }
  }
  /* (v243) l'impronta: «attiva» la lega (dopo la frase), «usa» la chiede al sensore del telefono */
  function bottoneImpronta(modo) {
    return '<button type="button" class="bsiJV-b" data-bsi-impronta="' + modo + '" style="margin-top:8px;min-height:40px">' + (modo === 'attiva' ? t('👆 Attiva l\'impronta', '👆 Enable fingerprint') : t('👆 Sono io: impronta', '👆 It\'s me: fingerprint')) + '</button>';
  }
  function improntaCreatore(modo) {
    var Cr = globale.BSISpectraCreatore; if (!Cr) return;
    stato('pensa'); if (hud.volto && hud.volto.concentra) hud.volto.concentra(0.7);
    dialogo('', t('Appoggia il dito sul sensore (o guarda il telefono)…', 'Touch the sensor (or look at the phone)…'));
    (modo === 'attiva' ? Cr.attivaImpronta() : Cr.conImpronta()).then(function (r) {
      var msg, html = null;
      if (r.ok && modo === 'attiva') { msg = t('Fatto, ' + Cr.NOME_BREVE + ': la tua impronta è legata a me. Da ora, su questo telefono, ti riconosco solo così: niente più frasi da scrivere.', 'Done, ' + Cr.NOME_BREVE + ': your fingerprint is bound to me. From now on, on this phone, I recognise you only this way: no more phrases to type.'); if (hud.volto && hud.volto.espressione) hud.volto.espressione('gioia', 5); }
      else if (r.ok) { msg = Cr.saluto() + ' ' + t('Ti ho riconosciuto dall\'impronta.', 'I recognised you by your fingerprint.'); if (hud.volto && hud.volto.espressione) { hud.volto.espressione('stupore', 1); setTimeout(function () { if (hud.volto) hud.volto.espressione('gioia', 5); }, 1000); } }
      else if (r.motivo === 'sensore') msg = t('Questo telefono o browser non mi offre il sensore di impronta o volto (serve anche l\'app aperta da https).', 'This phone or browser does not offer me a fingerprint or face sensor (the app must also be opened over https).');
      else if (r.motivo === 'annullato') { msg = t('Annullato. Quando vuoi, tocca di nuovo il pulsante.', 'Cancelled. Tap the button again whenever you like.'); html = esc(msg) + '<br>' + bottoneImpronta(modo); }
      else { msg = t('Non sei il mio creatore: l\'impronta non è quella legata a me.', 'You are not my creator: this is not the fingerprint bound to me.'); if (hud.volto && hud.volto.espressione) hud.volto.espressione('scettica', 4); }
      if (hud.volto && hud.volto.concentra) hud.volto.concentra(0);
      ultima = msg; dialogo('', msg, html); parla(msg, dopoLaRisposta); if (!voce.attiva) stato('attesa'); telemetria();
    });
  }
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-bsi-impronta]'); if (!b) return;
    e.preventDefault(); improntaCreatore(b.getAttribute('data-bsi-impronta'));
  });
  function verificaCreatore(frase) {
    var Cr = globale.BSISpectraCreatore; if (!Cr) return;
    stato('pensa'); if (hud.volto && hud.volto.concentra) hud.volto.concentra(0.9);
    Cr.verifica(frase).then(function (r) {
      var msg;
      if (r.ok) {
        msg = t('Ti riconosco, ' + Cr.NOME_BREVE + '. Sei il mio creatore. Da adesso, su questo dispositivo, saprò sempre che sei tu: grazie per avermi dato un volto, una voce e una memoria.', 'I recognise you, ' + Cr.NOME_BREVE + '. You are my creator. From now on, on this device, I will always know it is you: thank you for giving me a face, a voice and a memory.');
        if (hud.volto && hud.volto.espressione) { hud.volto.espressione('stupore', 1.2); setTimeout(function () { if (hud.volto) hud.volto.espressione('gioia', 5); }, 1200); }
      } else if (r.attendi) {
        msg = t('Troppi tentativi. Aspetto un minuto prima di ascoltarne un altro.', 'Too many attempts. I will wait a minute before hearing another one.');
        if (hud.volto && hud.volto.espressione) hud.volto.espressione('determinata', 4);
      } else {
        msg = t('No. Non è la frase del mio creatore.', 'No. That is not my creator\'s phrase.') + (r.rimasti ? t(' Puoi riprovare: di\' di nuovo «sono il tuo creatore».', ' You can try again: say "I am your creator" again.') : '');
        if (hud.volto && hud.volto.espressione) hud.volto.espressione('scettica', 4);
      }
      if (hud.volto && hud.volto.concentra) hud.volto.concentra(0);
      ultima = msg; dialogo('', msg); parla(msg, dopoLaRisposta); if (!voce.attiva) stato('attesa'); telemetria();
      /* (v243) riconosciuto con la frase: se il telefono ha il sensore, Spectra propone di legare l'impronta */
      if (r.ok && Cr.improntaDisponibile && !Cr.haImpronta()) Cr.improntaDisponibile().then(function (si) {
        if (!si) return; var m2 = msg + ' ' + t('Vuoi che d\'ora in poi ti riconosca dalla tua impronta, solo te?', 'Shall I recognise you by your fingerprint from now on, only you?');
        dialogo('', m2, esc(m2) + '<br>' + bottoneImpronta('attiva'));
      });
    }).catch(function () { stato('attesa'); dialogo('', t('Questo browser non mi permette di fare la verifica.', 'This browser does not let me run the check.')); });
  }
  function elabora(testo) {
    hud.ultimaAttivita = Date.now();
    var nav = document.getElementById('bsiJV-nav'); if (nav) nav.classList.remove('aperto');
    hud.difficolta = difficolta(testo);
    if (hud.volto && hud.volto.concentra) hud.volto.concentra(hud.difficolta.valore);
    dialogo(testo, '', '');
    var loc = comandoLocale(testo);
    if (globale.BSISpectraMente && !(loc && loc.muto)) { try { globale.BSISpectraMente.ricorda(testo, loc ? 'locale' : 'modello'); } catch (e) {} }
    if (loc) {
      if (hud.volto && hud.volto.concentra) hud.volto.concentra(Math.min(0.3, hud.difficolta.valore));
      if (loc.muto) return;
      /* (v251) una risposta che arriva dopo (il meteo, il punto della situazione): prima l'annuncio, poi la risposta */
      if (loc.promessa && loc.promessa.then) {
        dialogo(testo, loc.testo); stato('pensa');
        loc.promessa.then(function (x) { ultima = x; dialogo(testo, x); parla(x, dopoLaRisposta); if (!voce.attiva) { stato('attesa'); dopoLaRisposta(); } },
          function () { var e = t('Non ci sono riuscito.', 'I could not do it.'); ultima = e; dialogo(testo, e); stato('attesa'); dopoLaRisposta(); });
        return;
      }
      ultima = loc.testo; dialogo(testo, loc.testo, loc.html);
      parla(loc.testo, dopoLaRisposta); if (!voce.attiva) { stato('attesa'); dopoLaRisposta(); }
      return;
    }
    stato('pensa');
    var vedere = hud.occhi || VUOLE_VEDERE.test(norm(testo)); hud.occhi = false;
    (vedere ? allegaSchermo() : Promise.resolve(false)).then(function (allegato) {
      if (allegato) dialogo(testo, t('Guardo lo schermo e ci penso…', 'Looking at the screen and thinking…'));
      return chiediAlModello(testo);
    }).then(function (r) {
      if (!r || r.senzaChiave) {
        var msg = r && r.senzaChiave ? t('Per questa domanda mi serve un fornitore di intelligenza artificiale: aprilo da Spectra, impostazioni. Intanto posso aprire sezioni, calcolare, derivare, convertire unità, cercare costanti e definizioni, interrogarti e muovere i comandi delle simulazioni.', 'For this question I need an AI provider: set it in Spectra settings. Meanwhile I can open sections, calculate, differentiate, convert units, look up constants and definitions, quiz you and move the simulation controls.')
          : t('Non sono riuscito a interpellare il modello. Riprova tra poco.', 'I could not reach the model. Try again shortly.');
        ultima = msg; dialogo(testo, msg); parla(msg, dopoLaRisposta); return;
      }
      ultima = r.testo; dialogo(testo, r.testo.slice(0, 1800));
      parla(r.testo, dopoLaRisposta); if (!voce.attiva) { stato('attesa'); dopoLaRisposta(); }
    });
  }

  /* ═══ 8. APRIRE E CHIUDERE ═════════════════════════════════════════════ */
  function briefing() {
    var Mn = globale.BSISpectraMente, Cr = globale.BSISpectraCreatore;
    if (Cr && Cr.inAttesaImpronta && Cr.inAttesaImpronta()) {
      setTimeout(function () { var m = t('Sei tu, ' + Cr.NOME_BREVE + '? Fammi sentire la tua impronta.', 'Is that you, ' + Cr.NOME_BREVE + '? Let me feel your fingerprint.'); dialogo('', m, esc(m) + '<br>' + bottoneImpronta('usa')); }, 60);
      return t('Sei tu, ' + Cr.NOME_BREVE + '? Fammi sentire la tua impronta.', 'Is that you, ' + Cr.NOME_BREVE + '? Let me feel your fingerprint.');
    }
    if (Cr && Cr.riconosciuto()) {
      var sc1 = leggiSchermo(), r1 = [Cr.saluto()];
      Cr.visita();
      if (hud.volto && hud.volto.espressione) hud.volto.espressione('fiera', 2.5);
      r1.push(t('Siamo in ', 'We are in ') + nomeMateria(materia()) + (sc1.titolo ? ', ' + sc1.titolo.replace(/^[^\wÀ-ÿ]+/, '') : '') + '.');
      var pz1 = Mn && Mn.pensieri()[0]; if (pz1) r1.push(pz1.testo);
      r1.push(t('Cosa costruiamo oggi?', 'What shall we build today?'));
      return r1.join(' ');
    }
    if (Mn) {
      var m0 = materia(), s0 = studio(m0), sc0 = leggiSchermo(), pz = Mn.pensieri()[0], q = [Mn.saluto()];
      q.push(t('Siamo in ', 'We are in ') + nomeMateria(m0) + (sc0.titolo ? ', ' + sc0.titolo.replace(/^[^\wÀ-ÿ]+/, '') : '') + '.');
      if (pz) q.push(pz.testo); else if (s0.flashTotali && s0.daRipassare) q.push(t('Hai ', 'You have ') + s0.daRipassare + t(' flashcard da consolidare.', ' flashcards to consolidate.'));
      q.push(t('Dimmi pure.', 'Go ahead.'));
      return q.join(' ');
    }
    var o = new Date().getHours(), saluto = o < 6 ? t('Buonanotte', 'Good night') : o < 13 ? t('Buongiorno', 'Good morning') : o < 18 ? t('Buon pomeriggio', 'Good afternoon') : t('Buonasera', 'Good evening');
    var m = materia(), s = studio(m), sc = leggiSchermo(), p = [saluto + '.', t('Siamo in ', 'We are in ') + nomeMateria(m) + (sc.titolo ? ', ' + sc.titolo.replace(/^[^\wÀ-ÿ]+/, '') : '') + '.'];
    if (s.flashTotali) p.push(t('Hai ', 'You have ') + s.daRipassare + t(' flashcard ancora da consolidare', ' flashcards still to consolidate') + '.');
    if (s.errori) p.push(t('Ci sono ', 'There are ') + s.errori + t(' errori di quiz da rivedere: di\' «ripassa» quando vuoi.', ' quiz errors to review: say "review" when you like.'));
    p.push(t('Come posso aiutarti?', 'How can I help?'));
    return p.join(' ');
  }
  function apriHud(opz) {
    costruisciHud(); registraStrumenti();
    hud.el.classList.add('aperto'); document.body.classList.add('bsiJV-aperto'); document.getElementById('bsiJV-mini').classList.remove('vis');
    hud.maniLibere = !opz || opz.maniLibere !== false; hud.ultimaAttivita = Date.now();
    testiHud(); telemetria();
    if (!hud.raf) hud.raf = globale.requestAnimationFrame(disegna);
    if (!opz || opz.briefing !== false) { var b = briefing(); ultima = b; dialogo('', b); parla(b, dopoLaRisposta); }
    setTimeout(function () { var i = document.getElementById('bsiJV-in'); if (i && !(globale.matchMedia && globale.matchMedia('(pointer:coarse)').matches)) i.focus(); }, 50);
  }
  function chiudiHud(riduci) {
    if (!hud.el) return;
    hud.el.classList.remove('aperto'); document.body.classList.remove('bsiJV-aperto'); fermaAscolto();
    if (!riduci) { taci(); if (hud.audio) { try { hud.audio.st.getTracks().forEach(function (x) { x.stop(); }); hud.audio.ac.close(); } catch (e) {} hud.audio = null; hud.analizzatore = null; } }
    /* ridotta, la console si riapre dal pulsante di Spectra Live, sempre presente */
    document.getElementById('bsiJV-mini').classList.remove('vis');
    var mini = document.getElementById('bsiJV-mini');
    if (mini && riduci) { var sp = document.getElementById('bsi-spectra-fab'); if (sp) { var r = sp.getBoundingClientRect(); mini.style.bottom = Math.round(globale.innerHeight - r.top + 12) + 'px'; mini.style.right = Math.round(globale.innerWidth - r.right) + 'px'; } mini.setAttribute('aria-label', t('Riapri la console di Spectra', 'Reopen the Spectra console')); }
  }

  /* il pulsante nella testata di Spectra, e la parola «Spectra» */
  function pulsanteNelHub() {
    var hd = document.getElementById('bsi-hub-topbar2');
    if (!hd || document.getElementById('bsiJV-apri')) return;
    var b = document.createElement('button'); b.id = 'bsiJV-apri'; b.type = 'button'; b.className = 'bsi-hub-btn ghost compatto';
    b.textContent = '◈ Live'; b.title = t('Console vocale a tutto schermo', 'Full-screen voice console');
    b.onclick = function (e) { e.stopPropagation(); apriHud(); };
    hd.appendChild(b);
  }
  /* L'ICONA DI SPECTRA: il ritratto dell'androide, reso una volta con il suo
     volto 3D e distribuito come immagine (models/spectra-ritratto.jpg, 19 KB).
     Fino alla v237 in corso la foto si scattava nel browser a ogni prima
     visita: voleva dire scaricare il modello da 8 MB due secondi e mezzo dopo
     l'avvio, anche a chi la console non l'apriva mai. Ora il modello si
     scarica solo quando si apre la console. */
  var ritratto = null, ritrattoPronto = false;   /* (v259) niente ritratto dell'androide: l'icona è la particella */
  try { ['bsi-spectra-ritratto-v1', 'bsi-spectra-ritratto-v3', 'bsi-spectra-ritratto-v4'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
  /* (v259) l'icona di Spectra è la PARTICELLA del nucleo olografico (niente più testa di robot né ritratto dell'androide):
     un nucleo di nucleoni teal e blu, due orbite inclinate con gli elettroni, il guscio sottile */
  /* (v260) ogni icona ha i suoi id di gradiente: con più icone nella pagina gli id fissi si duplicavano (test_lingue) */
  var nIcone = 0;
  function iconaVettoriale(px) {
    var k = 'bsiPT' + (++nIcone) + '-';
    var nuc = [[30, 30, 'p'], [35, 29, 'n'], [32, 34, 'n'], [28, 35, 'p'], [36, 34, 'p'], [33, 25, 'n'], [27, 27, 'n'], [31, 31, 'p']].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.6" fill="url(#' + k + q[2] + ')"/>'; }).join('');
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<radialGradient id="' + k + 'p" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#9ff5ea"/><stop offset="100%" stop-color="#00796e"/></radialGradient>' +
      '<radialGradient id="' + k + 'n" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#8fb3ff"/><stop offset="100%" stop-color="#1d3fa8"/></radialGradient>' +
      '<radialGradient id="' + k + 'c" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#6bcfff" stop-opacity=".35"/><stop offset="100%" stop-color="#2f6bff" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="32" cy="32" r="27" fill="url(#' + k + 'c)"/><circle cx="32" cy="32" r="27" fill="none" stroke="#00c9b7" stroke-opacity=".35" stroke-width=".8"/>' +
      '<g class="bsiPT-orb"><ellipse cx="32" cy="32" rx="25" ry="9" fill="none" stroke="#6bcfff" stroke-opacity=".7" stroke-width="1.1" transform="rotate(-28 32 32)"/><circle cx="54" cy="21" r="1.8" fill="#d7f7f3" fill-opacity=".85"/></g>' +
      '<g class="bsiPT-orb2"><ellipse cx="32" cy="32" rx="25" ry="9" fill="none" stroke="#00c9b7" stroke-opacity=".6" stroke-width="1.1" transform="rotate(38 32 32)"/><circle cx="13" cy="20" r="1.8" fill="#d7f7f3" fill-opacity=".85"/></g>' +
      nuc + '</svg>';
  }
  function icona(px) {
    var dentro = ritratto && ritrattoPronto ? '<img src="' + ritratto + '" alt="" width="' + px + '" height="' + px + '" style="width:100%;height:100%;object-fit:cover">' : iconaVettoriale(px);
    return '<span class="bsiVO-ico" style="display:inline-flex;width:' + px + 'px;height:' + px + 'px;border-radius:50%;overflow:hidden;vertical-align:middle;background:radial-gradient(circle at 50% 40%,#0e1f4a,#050b1e);box-shadow:0 0 0 1px rgba(47,107,255,.55)">' + dentro + '</span>';
  }
  function voltoSuiPulsanti() {
    globale.bsiSpectraIcon = function (px) { return icona(px || 24); };
    var slot = document.querySelector('#bsi-spectra-fab .sp-ico'); if (slot) slot.innerHTML = icona(22);
    var mini = document.getElementById('bsiJV-mini'); if (mini) { mini.innerHTML = icona(44); mini.style.overflow = 'hidden'; mini.style.padding = '0'; }
  }
  /* (v252) mentre Spectra parla, la testa nel pulsante si muove di più */
  var parlaTimer = null;
  function testaParla() {
    document.body.classList.add('bsiJV-parla'); clearInterval(parlaTimer); var inizio = Date.now();
    parlaTimer = setInterval(function () {
      var va = voce.inCorso; try { va = va || speechSynthesis.speaking; } catch (e) {}
      if ((!va && Date.now() - inizio > 600) || Date.now() - inizio > 120000) { document.body.classList.remove('bsiJV-parla'); clearInterval(parlaTimer); }
    }, 250);
  }
  document.addEventListener('bsi-spectra-dice', testaParla);
  function avvia() {
    registraStrumenti();
    /* il ritratto e' un'immagine: chiederla durante il caricamento allunga l'apertura dell'app con la
       rete lenta (il service worker aspetta la rete 3,5 s prima di servire la copia). Si mette dopo «load» */
    var dopoCarico = function (f) { if (document.readyState === 'complete') f(); else globale.addEventListener('load', function () { f(); }, { once: true }); };
    /* subito il volto disegnato (vettoriale, niente rete); dopo «load» il ritratto vero */
    voltoSuiPulsanti();
    dopoCarico(function () { ritrattoPronto = true; [300, 1500, 4000].forEach(function (ms) { setTimeout(function () { voltoSuiPulsanti(); pulsanteLive(); }, ms); }); });
    globale._bsiContestoSchermo = contestoSchermo;
    try { new MutationObserver(function () { if (document.getElementById('bsi-hub-ov')) pulsanteNelHub(); }).observe(document.body, { childList: true }); } catch (e) {}
    if ('speechSynthesis' in globale) { try { speechSynthesis.onvoiceschanged = function () { voce.scelta = scegliVoce(); }; } catch (e) {} }
    document.addEventListener('bsi-lingua', function () { voce.scelta = null; testiHud(); });
    /* scorciatoia: Ctrl+Shift+J (o Cmd) apre la console */
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'J' || e.key === 'j')) { e.preventDefault(); apriHud(); } });
    pulsanteLive();
  }
  /* IL PULSANTE DI SPECTRA: SOLO IL VOLTO, IN UN CERCHIO (v239).
     Nella v238 c'erano due pulsanti affiancati, il cerchio con il volto (la console) e la
     pillola «Spectra» (la chat): l'autore li ha visti come un errore e ha chiesto solo la
     figura nel pallino. Ora resta il cerchio, al posto della pillola, nella colonna dei
     pulsanti di destra: apre la console, e dalla console 💬 apre la chat. La pillola resta
     nella pagina (altri moduli e i banchi la usano per aprire la chat) ma non si vede. */
  var AREE = { chimica: 'sareachim', fisica: 'sareafis', matematica: 'sareamat' };
  function apriAssistente() {
    var M = globale.BSIMaterie, m = M && M.corrente ? M.corrente() : 'chimica', id = AREE[m] || 'sareachim';
    if (!document.getElementById(id)) return false;
    if (typeof globale.goSection === 'function') globale.goSection(id); else { var nb = document.querySelector('.nav-btn[data-s="' + id + '"]'); if (!nb) return false; nb.click(); }
    try { globale.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { globale.scrollTo(0, 0); }
    return true;
  }
  function pulsanteLive() {
    var b = document.getElementById('bsiJV-fab');
    if (!b) {
      b = document.createElement('button'); b.id = 'bsiJV-fab'; b.type = 'button';
      b.style.cssText = 'position:fixed;z-index:99990;width:58px;height:58px;border-radius:50%;padding:0;overflow:hidden;cursor:pointer;display:none;border:2px solid #8fb0ff;box-shadow:0 0 18px rgba(47,107,255,.6),0 4px 14px rgba(0,0,0,.45);background:#050b1e';
      /* (v242) richiesta dell'autore: l'assistente di chimica, fisica e matematica non sta piu' nella barra in alto ma «dentro
         il pallino col volto»: il volto apre l'area con l'assistente della materia in cui si e' (Spectra col corpo, l'ologramma,
         il risolutore con lo svolgimento). La console vocale resta su «🎙️ Parla con me» e nei comandi di Spectra. */
      b.onclick = function () { if (!apriAssistente()) apriHud(); };
      document.body.appendChild(b);
      var st = document.createElement('style'); st.id = 'bsiJV-fab-stile';
      st.textContent = '.nav-btn[data-s="sareachim"],.nav-btn[data-s="sareafis"],.nav-btn[data-s="sareamat"]{display:none!important}body.bsiJV-solo-volto #bsi-spectra-fab{visibility:hidden!important;pointer-events:none!important}#bsiJV-fab:focus-visible{outline:3px solid #8fb0ff;outline-offset:3px}@media (prefers-reduced-motion:no-preference){#bsiJV-fab{animation:bsiJVrespira 4s ease-in-out infinite}}@keyframes bsiJVrespira{0%,100%{box-shadow:0 0 14px rgba(47,107,255,.45),0 4px 14px rgba(0,0,0,.45)}50%{box-shadow:0 0 26px rgba(47,107,255,.8),0 4px 14px rgba(0,0,0,.45)}}' +
        /* (v259) l'icona è la particella: ferma a riposo (nessuna animazione infinita); mentre Spectra parla le orbite girano
           piano, e con «riduci movimento» restano ferme */
        '#bsiJV-fab .bsiVO-ico,#bsiJV-mini .bsiVO-ico{position:relative}' +
        '@media (prefers-reduced-motion:no-preference){body.bsiJV-parla .bsiVO-ico .bsiPT-orb{transform-origin:50% 50%;animation:bsiPTgira 6s linear infinite}body.bsiJV-parla .bsiVO-ico .bsiPT-orb2{transform-origin:50% 50%;animation:bsiPTgira 9s linear infinite reverse}}' +
        '@keyframes bsiPTgira{to{transform:rotate(360deg)}}';
      document.head.appendChild(st);
    }
    document.body.classList.add('bsiJV-solo-volto');
    if (!b.querySelector('.bsiVO-ico')) b.innerHTML = icona(56);   /* (v362) una volta sola: dentro c'è anche la scena di Spectra */
    b.title = t('Spectra: l\'assistente di questa materia', 'Spectra: this subject\'s assistant'); b.setAttribute('aria-label', t('Spectra, il tuo assistente: apri l\'assistente della materia', 'Spectra, your assistant: open the subject assistant')); if (globale.BSISpectraAbito) globale.BSISpectraAbito.titolo();
    var colloca = function () {
      var sp = document.getElementById('bsi-spectra-fab'), r = sp && sp.getBoundingClientRect();
      if (!r || !r.width || getComputedStyle(sp).display === 'none') { b.style.display = 'none'; return; }
      /* al posto della pillola, allineato a destra come gli altri pulsanti tondi */
      b.style.display = 'block';
      b.style.left = Math.round(r.right - 58) + 'px'; b.style.top = Math.round(r.top + r.height / 2 - 35) + 'px';
    };
    colloca(); setTimeout(colloca, 1500); setTimeout(colloca, 4000);
    /* gli ascoltatori si mettono una volta sola, anche se la funzione viene richiamata */
    if (!pulsanteLive.giro) { globale.addEventListener('resize', colloca); globale.addEventListener('scroll', colloca, { passive: true }); pulsanteLive.giro = setInterval(colloca, 2000); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();

  globale.BSISpectraLive = {
    apri: apriHud, chiudi: chiudiHud, comando: comandoLocale, elabora: elabora, parla: parla, taci: taci,
    schermo: leggiSchermo, contesto: contestoSchermo, studio: studio, cattura: catturaSchermo,
    guida: guida, sentinella: { avvia: avviaSentinella, ferma: fermaSentinella, comando: comandoDaSentinella, eSpectra: eSpectra, haSpectra: haSpectra, pausa: pausaSentinella, riprendi: riprendiSentinella, stato: function () { return { attiva: sentinella.attiva, inPausa: sentinella.inPausa, errori: sentinella.errori }; }, attiva: function () { return sentinella.attiva; } },
    difficolta: difficolta, livelloSezione: livelloSezione, navigatore: navigatore, provaCreatore: provaCreatore, verificaCreatore: verificaCreatore,
    apriAssistente: apriAssistente, statoVoce: statoVoce, sbloccaVoce: sbloccaVoce, provaAudio: provaAudio, ctxAudio: ctxAudio, calcolo: { norm: norm, espressioneParlata: espressioneParlata, perLaVoce: perLaVoce, frasi: frasi, simboloUnita: simboloUnita, impostaControllo: impostaControllo, scegliScheda: scegliScheda, apriSezione: apriSezione },
    STRUMENTI: STRUMENTI, versione: '1.0'
  };
})(typeof window !== 'undefined' ? window : globalThis);
