/* ═══════════════════════════════════════════════════════════════════════════
   bsi-risolutori-hub.js — 🎯 Risolutore multi-materia
   BioSpecInfo · © Samuele Pio Provenzano

   Un UNICO punto d'ingresso ai risolutori già presenti nell'app: Chimica,
   Fisica, Matematica e Analisi. NON duplica la logica: ogni scheda è un
   collegamento (goSection) alla sezione d'esame dedicata, che resta dov'è,
   nella sua disciplina. Qui si sceglie la materia, di là si caricano i
   materiali (foto della traccia o testo) e si ottiene lo svolgimento
   passo-passo con i grafici e gli esercizi risolti.

   Vive nel gruppo «Studio» (navGroup5, materia comune): è una comodità, non
   una nuova capacità.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t;

  function vai(id) {
    try { if (globale.BSISpectraLive && globale.BSISpectraLive.calcolo && globale.BSISpectraLive.calcolo.apriSezione) { globale.BSISpectraLive.calcolo.apriSezione(id); return; } } catch (e) { }
    if (typeof globale.goSection === 'function') globale.goSection(id);
  }

  /* apre il risolutore e, se ha una scheda «Scansiona la traccia» (chimica, fisica),
     ci passa subito, così il pulsante per caricare il file (PDF/foto) è già davanti.
     Per Analisi il caricamento è nella scheda unica: basta aprire la sezione. */
  function vaiScan(id) {
    vai(id);
    var tent = 0, ti = setInterval(function () {
      var sec = document.getElementById(id);
      var barra = sec && sec.querySelector('.bsiFX-schede');
      if (barra) {
        var btns = barra.querySelectorAll('button'), fatto = false;
        [].forEach.call(btns, function (b) { if (/scansiona|scan|carica|foto|immagine|\bpdf\b|file/i.test(b.textContent || '')) { b.click(); fatto = true; } });
        clearInterval(ti); return;
      }
      if (++tent > 40) clearInterval(ti);
    }, 150);
  }

  var MATERIE = [
    { id: 'schiesame', ic: '🧪', nm: ['Chimica', 'Chemistry'], col: '#5eead4', scan: true, nota: ['stechiometria, equilibri, pH, redox, termodinamica, cinetica', 'stoichiometry, equilibria, pH, redox, thermodynamics, kinetics'] },
    { id: 'sfisesame', ic: '🧲', nm: ['Fisica', 'Physics'], col: '#9d8cff', scan: true, nota: ['meccanica, elettromagnetismo, termodinamica, onde, moderna', 'mechanics, electromagnetism, thermodynamics, waves, modern'] },
    { id: 'sanalesame', ic: '📐', nm: ['Analisi', 'Calculus'], col: '#7fd3ff', scan: true, nota: ['limiti, derivate, integrali, serie, equazioni differenziali', 'limits, derivatives, integrals, series, differential equations'] },
    { id: 'smatesame', ic: '🎓', nm: ['Matematica', 'Mathematics'], col: '#ffc45a', scan: false, nota: ['algebra, geometria, probabilità, trigonometria, calcolo', 'algebra, geometry, probability, trigonometry, calculus'] }
  ];

  function schedaScegli(div) {
    var pan = F.el('div', { 'class': 'bsiFX-pannello' }); div.appendChild(pan);
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'Un <b>unico punto d’ingresso</b> ai risolutori per materia. Scegli la disciplina: si apre il risolutore dedicato, dove carichi i tuoi materiali (una <b>foto</b> della traccia o il <b>testo</b> incollato) e ottieni lo svolgimento <b>passo-passo</b>, con le formule, i grafici e gli esercizi risolti.',
      'A <b>single entry point</b> to the per-subject solvers. Pick the discipline: its dedicated solver opens, where you load your materials (a <b>photo</b> of the problem or pasted <b>text</b>) and get the <b>step-by-step</b> working, with formulae, graphs and solved exercises.') }));

    var griglia = F.el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:8px' });
    MATERIE.forEach(function (m) {
      var card = F.el('div', { style: 'text-align:left;border:1px solid ' + m.col + '66;background:linear-gradient(135deg,' + m.col + '1f,rgba(124,111,255,.06));border-radius:12px;padding:12px;color:#e8f2ff;display:flex;flex-direction:column;gap:6px' });
      card.appendChild(F.el('div', { style: 'font:800 1.05rem system-ui;color:' + m.col, testo: m.ic + ' ' + F.tt(m.nm) }));
      card.appendChild(F.el('div', { style: 'font-size:.78rem;color:#9fb3c8;line-height:1.4', testo: F.tt(m.nota) }));
      var azioni = F.el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:2px' });
      var bApri = F.el('button', { type: 'button', 'aria-label': t('Apri il risolutore di ', 'Open the solver for ') + F.tt(m.nm), style: 'flex:1 1 auto;min-height:38px;border:1px solid ' + m.col + '88;background:' + m.col + '22;color:#eaf6ff;border-radius:9px;font:600 .82rem system-ui;cursor:pointer;padding:4px 8px', testo: t('Apri il risolutore →', 'Open the solver →') });
      bApri.addEventListener('click', function () { vai(m.id); });
      azioni.appendChild(bApri);
      if (m.scan) {
        var bFile = F.el('button', { type: 'button', 'aria-label': t('Carica un file e risolvi: ', 'Upload a file and solve: ') + F.tt(m.nm), style: 'flex:1 1 auto;min-height:38px;border:1px solid #2a8fbf;background:#0a2436;color:#9fd8ff;border-radius:9px;font:600 .82rem system-ui;cursor:pointer;padding:4px 8px', testo: t('📎 Carica file e risolvi', '📎 Upload file & solve') });
        bFile.addEventListener('click', function () { vaiScan(m.id); });
        azioni.appendChild(bFile);
      }
      card.appendChild(azioni);
      griglia.appendChild(card);
    });
    pan.appendChild(griglia);
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', style: 'margin-top:8px', html: t(
      '📎 <b>Carica file e risolvi</b> apre il risolutore sulla scheda di caricamento: scegli <b>PDF</b>, <b>foto</b> o <b>fotocamera</b> della traccia e l’app la analizza e la risolve passo-passo. (La matematica usa l’inserimento scritto o i modelli pronti.)',
      '📎 <b>Upload file & solve</b> opens the solver on the upload tab: pick the <b>PDF</b>, a <b>photo</b> or the <b>camera</b> of the problem and the app analyses and solves it step by step. (Mathematics uses typed input or ready templates.)') }));

    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', style: 'margin-top:12px', html: t(
      '<b>Come funziona:</b> ogni risolutore accetta una foto della traccia (riconoscimento OCR) oppure il testo incollato, capisce il tipo di esercizio, mostra lo svolgimento passo-passo con le formule, disegna i grafici e verifica il risultato. Tutto resta sul dispositivo; con un modello AI attivo la spiegazione è più ricca, ma anche senza, il risolutore locale lavora.',
      '<b>How it works:</b> each solver takes a photo of the problem (OCR) or pasted text, recognises the exercise type, shows the step-by-step working with formulae, draws the graphs and checks the result. Everything stays on the device; with an active AI model the explanation is richer, but even without it the local solver works.') }));
  }

  F.sezione('srisolutori', {
    titolo: ['🎯 Risolutore multi-materia', '🎯 Multi-subject solver'],
    sotto: [
      'Un unico punto d’ingresso ai risolutori di chimica, fisica, matematica e analisi: scegli la materia, carichi i materiali e ottieni lo svolgimento passo-passo con grafici ed esercizi risolti. I risolutori restano quelli dedicati di ciascuna disciplina.',
      'A single entry point to the chemistry, physics, mathematics and calculus solvers: pick the subject, load your materials and get the step-by-step working with graphs and solved exercises. The solvers remain each discipline’s dedicated ones.'
    ],
    schede: [{ nome: ['Scegli la materia', 'Pick the subject'], costruisci: schedaScegli }]
  });

})(window);
