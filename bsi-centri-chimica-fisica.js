/* ═══════════════════════════════════════════════════════════════════════════
   bsi-centri-chimica-fisica.js — hub per argomento: il resto della chimica
   BioSpecInfo · © Samuele Pio Provenzano

   PERCHE' ESISTE (v308)
   Terza ondata della riorganizzazione per argomento. Le prime (v271–v272)
   avevano raccolto organica, spettroscopia, biochimica e farmacologia; restava
   però un menù (navGroup4) con oltre trenta voci di chimica generale, fisica e
   analitica messe in fila, con più doppioni palesi: tre «Inorganica», «pKa /
   Tamponi» accanto a «Henderson & Tamponi», «Fasi» accanto ai «Diagrammi di
   fase», «Cinetica» accanto a «Cinetica complessa» e «Cinetica Enzimatica»,
   «Distribuzioni & Statistica» accanto ai «Diagrammi di Distribuzione».

   Con la stessa fabbrica provata (bsi-hub.js) quelle voci diventano schede di
   TRE hub tematici — Struttura e legame, Fisico-chimica, Chimica analitica. I
   pannelli sono SPOSTATI (una sola copia: `appendChild` muove, non copia); i
   pulsanti restano nel DOM, NASCOSTI, così navigazione, catalogo, teoria e
   Spectra non cambiano. Nulla viene cancellato: ogni contenuto è lo stesso,
   solo raccolto dove lo si cerca.

   SCELTE
   · «Inorganica» (navGroup0) e «Inorganica quantistica» confluiscono entrambe
     in «Struttura e legame»; «Inorganica d'esame» resta tra gli esami, come le
     altre sezioni d'esame per disciplina (scelta dell'autore).
   · «Distribuzioni & Statistica» (navGroup0) e «Diagrammi di Distribuzione»
     confluiscono in «Chimica analitica».
   · I calcolatori generali (Calcolatore, Calc. Avanzato, Grafici interattivi) e
     la Stechiometria restano voci a sé: sono strumenti trasversali, non
     doppioni di un argomento.

   Le etichette dei pulsanti stanno nei dizionari di bsi-lingue.js in tutte le
   lingue, come ogni altra voce di navigazione.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica, H = globale.BSIHub;
  if (!F || !H) return;
  var t = F.t;

  /* ── Struttura e legame (struttura atomica, legame, quantistica) ───────── */
  globale.BSICentroStruttura = H.crea({
    id: 'scentrostruttura',
    gruppo: 'navGroup4',
    pulsante: ['⚛️ Struttura e legame', '⚛️ Structure and bonding'],
    titolo: ['⚛️ Struttura e legame', '⚛️ Structure and bonding'],
    intro: [
      'Come sono fatti gli atomi e perché le molecole hanno la forma che hanno: orbitali, teoria del legame, ' +
      'geometria e simmetria, campo cristallino, inorganica e il laboratorio quantistico. Le schede qui sotto sono ' +
      'gli stessi pannelli di prima — <b>spostati</b>, non copiati: non esiste una seconda copia di niente.',
      'How atoms are built and why molecules have the shape they do: orbitals, bonding theory, geometry and symmetry, ' +
      'crystal field, inorganic chemistry and the quantum laboratory. The tabs below are the same panels as before — ' +
      '<b>moved</b>, not copied: there is no second copy of anything.'],
    schede: [
      { id: 'smo', ic: '🔵', nm: ['Orbitali molecolari', 'Molecular orbitals'], nota: t('diagrammi MO', 'MO diagrams') },
      { id: 'sorbitali', ic: '🔮', nm: ['Laboratorio orbitali', 'Orbitals lab'], nota: t('s, p, d, f nello spazio', 's, p, d, f in space') },
      { id: 'svsepr', ic: '🔷', nm: ['VSEPR', 'VSEPR'], nota: t('geometria molecolare', 'molecular geometry') },
      { id: 'ssimm', ic: '🔱', nm: ['Simmetria', 'Symmetry'], nota: t('gruppi puntuali', 'point groups') },
      { id: 'scft', ic: '🔶', nm: ['Campo cristallino', 'Crystal field'], nota: t('complessi dei metalli', 'metal complexes') },
      { id: 'sinorg', ic: '⚗️', nm: ['Inorganica', 'Inorganic'], nota: t('elementi e composti', 'elements and compounds') },
      { id: 'sinorganica', ic: '⚗️', nm: ['Inorganica quantistica', 'Quantum inorganic'], nota: t('legame nei complessi', 'bonding in complexes') },
      { id: 'sqm', ic: '🌌', nm: ['Meccanica quantistica', 'Quantum mechanics'], nota: t('i principi', 'the principles') },
      { id: 'squantum', ic: '🌌', nm: ['Quantum Studio', 'Quantum Studio'], nota: t('esperimenti interattivi', 'interactive experiments') }
    ]
  });

  /* ── Fisico-chimica (termodinamica, cinetica, equilibrio, elettrochimica) ─ */
  globale.BSICentroFisicoChimica = H.crea({
    id: 'scentrofisicochimica',
    gruppo: 'navGroup4',
    pulsante: ['🌡️ Fisico-chimica', '🌡️ Physical chemistry'],
    titolo: ['🌡️ Fisico-chimica', '🌡️ Physical chemistry'],
    intro: [
      'L\'energia delle reazioni e la loro velocità: termodinamica, superfici di energia potenziale, cinetica ' +
      '(semplice, complessa ed enzimatica), equilibrio e Le Chatelier, diagrammi di fase e distillazione, ' +
      'elettrochimica e voltammetria. Gli stessi pannelli di prima, <b>spostati</b> in un posto solo, non copiati.',
      'The energy of reactions and their rate: thermodynamics, potential-energy surfaces, kinetics (simple, complex ' +
      'and enzymatic), equilibrium and Le Chatelier, phase diagrams and distillation, electrochemistry and ' +
      'voltammetry. The same panels as before, <b>moved</b> into one place, not copied.'],
    schede: [
      { id: 'sthermoadv', ic: '🌡️', nm: ['Termodinamica', 'Thermodynamics'], nota: t('entalpia, entropia, G', 'enthalpy, entropy, G') },
      { id: 'senergia', ic: '⚡', nm: ['Diagrammi di energia', 'Energy diagrams'], nota: t('profili di reazione', 'reaction profiles') },
      { id: 'schipes', ic: '🏔️', nm: ['Superficie di energia', 'Energy surface'], nota: t('il cammino di reazione', 'the reaction path') },
      { id: 'skin', ic: '⏱️', nm: ['Cinetica', 'Kinetics'], nota: t('leggi di velocità', 'rate laws') },
      { id: 'schicinet', ic: '🌀', nm: ['Cinetica complessa', 'Complex kinetics'], nota: t('meccanismi a più stadi', 'multi-step mechanisms') },
      { id: 'smm', ic: '⚗️', nm: ['Cinetica enzimatica', 'Enzyme kinetics'], nota: t('Michaelis–Menten', 'Michaelis–Menten') },
      { id: 'schiequil', ic: '⚖️', nm: ['Equilibrio', 'Equilibrium'], nota: t('Le Chatelier', 'Le Chatelier') },
      { id: 'sphase', ic: '📊', nm: ['Fasi', 'Phases'], nota: t('stati e transizioni', 'states and transitions') },
      { id: 'schifasi', ic: '🧊', nm: ['Diagrammi di fase', 'Phase diagrams'], nota: t('p–T e composizione', 'p–T and composition') },
      { id: 'schidist', ic: '🌡️', nm: ['Distillazione e miscele', 'Distillation and mixtures'], nota: t('equilibri liquido-vapore', 'vapour–liquid equilibria') },
      { id: 'snernst', ic: '⚡', nm: ['Elettrochimica', 'Electrochemistry'], nota: t('Nernst e pile', 'Nernst and cells') },
      { id: 'schivolt', ic: '🔋', nm: ['Voltammetria ciclica', 'Cyclic voltammetry'], nota: t('curve corrente-potenziale', 'current–potential curves') }
    ]
  });

  /* ── Chimica analitica (misura, separazione, titolazione, dati) ─────────── */
  globale.BSICentroAnalitica = H.crea({
    id: 'scentroanalitica',
    gruppo: 'navGroup4',
    pulsante: ['⚗️ Chimica analitica', '⚗️ Analytical chemistry'],
    titolo: ['⚗️ Chimica analitica', '⚗️ Analytical chemistry'],
    intro: [
      'Misurare e separare: titolazioni, acidi-basi e tamponi, cromatografia, taratura degli strumenti, ' +
      'chemioinformatica e spazio chimico, distribuzioni e statistica del dato. Le schede sono gli stessi pannelli ' +
      'di prima, <b>spostati</b>, non copiati: «pKa / Tamponi» e «Henderson & Tamponi» ora stanno insieme.',
      'Measuring and separating: titrations, acids-bases and buffers, chromatography, instrument calibration, ' +
      'cheminformatics and chemical space, distributions and data statistics. The tabs are the same panels as ' +
      'before, <b>moved</b>, not copied: "pKa / Buffers" and "Henderson & Buffers" now sit together.'],
    schede: [
      { id: 'stitr', ic: '🧪', nm: ['Titolazione', 'Titration'], nota: t('punto equivalente', 'equivalence point') },
      { id: 'spka', ic: '🧪', nm: ['pKa e tamponi', 'pKa and buffers'], nota: t('acidi, basi, pH', 'acids, bases, pH') },
      { id: 'sbuffer', ic: '📉', nm: ['Henderson–Hasselbalch', 'Henderson–Hasselbalch'], nota: t('capacità tampone', 'buffer capacity') },
      { id: 'scroma', ic: '🧫', nm: ['Cromatografia', 'Chromatography'], nota: t('separazione', 'separation') },
      { id: 'staratura', ic: '📏', nm: ['Taratura', 'Calibration'], nota: t('retta di calibrazione', 'calibration line') },
      { id: 'sdistrib', ic: '📊', nm: ['Distribuzioni e statistica', 'Distributions and statistics'], nota: t('errore e incertezza', 'error and uncertainty') },
      { id: 'sdistr', ic: '📊', nm: ['Diagrammi di distribuzione', 'Distribution diagrams'], nota: t('specie in funzione del pH', 'species vs pH') },
      { id: 'scheminfo', ic: '🧬', nm: ['Chemioinformatica', 'Cheminformatics'], nota: t('descrittori e fingerprint', 'descriptors and fingerprints') },
      { id: 'sspaziochim', ic: '🗺️', nm: ['Spazio chimico', 'Chemical space'], nota: t('similarità e mappe', 'similarity and maps') }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
