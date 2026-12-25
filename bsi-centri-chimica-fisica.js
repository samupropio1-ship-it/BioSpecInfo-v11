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
    famiglie: {
      orb: { ic: '🔮', nm: ['Orbitali', 'Orbitals'], nota: ['atomici e molecolari', 'atomic and molecular'] },
      geo: { ic: '🔷', nm: ['Forma e simmetria', 'Shape and symmetry'], nota: ['VSEPR e gruppi puntuali', 'VSEPR and point groups'] },
      ino: { ic: '⚗️', nm: ['Chimica inorganica', 'Inorganic chemistry'], nota: ['complessi, elementi, calcoli', 'complexes, elements, calculations'] },
      qua: { ic: '🌌', nm: ['Meccanica quantistica', 'Quantum mechanics'], nota: ['principi ed esperimenti', 'principles and experiments'] }
    },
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
      { id: 'smo', fam: 'orb', vista: ['Diagrammi MO', 'MO diagrams'], ic: '🔵', nm: ['Orbitali molecolari', 'Molecular orbitals'], nota: t('diagrammi MO', 'MO diagrams') },
      { id: 'sorbitali', fam: 'orb', vista: ['Orbitali in 3D', 'Orbitals in 3D'], ic: '🔮', nm: ['Laboratorio orbitali', 'Orbitals lab'], nota: t('s, p, d, f nello spazio', 's, p, d, f in space') },
      { id: 'svsepr', fam: 'geo', vista: ['VSEPR', 'VSEPR'], ic: '🔷', nm: ['VSEPR', 'VSEPR'], nota: t('geometria molecolare', 'molecular geometry') },
      { id: 'ssimm', fam: 'geo', vista: ['Simmetria', 'Symmetry'], ic: '🔱', nm: ['Simmetria', 'Symmetry'], nota: t('gruppi puntuali', 'point groups') },
      { id: 'scft', fam: 'ino', vista: ['Campo cristallino', 'Crystal field'], ic: '🔶', nm: ['Campo cristallino', 'Crystal field'], nota: t('complessi dei metalli', 'metal complexes') },
      { id: 'sinorg', fam: 'ino', vista: ['Teoria e composti', 'Theory and compounds'], ic: '⚗️', nm: ['Inorganica', 'Inorganic'], nota: t('elementi e composti', 'elements and compounds') },
      { id: 'sinorganica', fam: 'ino', vista: ['Calcoli quantistici in 3D', 'Quantum calculations in 3D'], ic: '⚗️', nm: ['Inorganica quantistica', 'Quantum inorganic'], nota: t('legame nei complessi', 'bonding in complexes') },
      { id: 'sqm', fam: 'qua', vista: ['I principi', 'The principles'], ic: '🌌', nm: ['Meccanica quantistica', 'Quantum mechanics'], nota: t('i principi', 'the principles') },
      { id: 'squantum', fam: 'qua', vista: ['Quantum Studio', 'Quantum Studio'], ic: '🌌', nm: ['Quantum Studio', 'Quantum Studio'], nota: t('esperimenti interattivi', 'interactive experiments') }
    ]
  });

  /* ── Fisico-chimica (termodinamica, cinetica, equilibrio, elettrochimica) ─ */
  globale.BSICentroFisicoChimica = H.crea({
    id: 'scentrofisicochimica',
    famiglie: {
      ene: { ic: '🌡️', nm: ['Energia e termodinamica', 'Energy and thermodynamics'], nota: ['ΔG, profili, superfici', 'ΔG, profiles, surfaces'] },
      cin: { ic: '⏱️', nm: ['Cinetica', 'Kinetics'], nota: ['semplice, complessa, enzimatica', 'simple, complex, enzymatic'] },
      fas: { ic: '🧊', nm: ['Fasi e miscele', 'Phases and mixtures'], nota: ['diagrammi e distillazione', 'diagrams and distillation'] },
      ele: { ic: '⚡', nm: ['Elettrochimica', 'Electrochemistry'], nota: ['pile e voltammetria', 'cells and voltammetry'] }
    },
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
      { id: 'sthermoadv', fam: 'ene', vista: ['Termodinamica', 'Thermodynamics'], ic: '🌡️', nm: ['Termodinamica', 'Thermodynamics'], nota: t('entalpia, entropia, G', 'enthalpy, entropy, G') },
      { id: 'senergia', fam: 'ene', vista: ['Profili di energia', 'Energy profiles'], ic: '⚡', nm: ['Diagrammi di energia', 'Energy diagrams'], nota: t('profili di reazione', 'reaction profiles') },
      { id: 'schipes', fam: 'ene', vista: ['Superficie di energia', 'Energy surface'], ic: '🏔️', nm: ['Superficie di energia', 'Energy surface'], nota: t('il cammino di reazione', 'the reaction path') },
      { id: 'skin', fam: 'cin', vista: ['Leggi di velocità', 'Rate laws'], ic: '⏱️', nm: ['Cinetica', 'Kinetics'], nota: t('leggi di velocità', 'rate laws') },
      { id: 'schicinet', fam: 'cin', vista: ['Reazioni complesse', 'Complex reactions'], ic: '🌀', nm: ['Cinetica complessa', 'Complex kinetics'], nota: t('meccanismi a più stadi', 'multi-step mechanisms') },
      { id: 'smm', fam: 'cin', vista: ['Enzimi', 'Enzymes'], ic: '⚗️', nm: ['Cinetica enzimatica', 'Enzyme kinetics'], nota: t('Michaelis–Menten', 'Michaelis–Menten') },
      { id: 'schiequil', ic: '⚖️', nm: ['Equilibrio', 'Equilibrium'], nota: t('Le Chatelier', 'Le Chatelier') },
      { id: 'sphase', fam: 'fas', vista: ['Le basi: fasi e regola di Gibbs', 'Basics: phases and Gibbs rule'], ic: '📊', nm: ['Fasi', 'Phases'], nota: t('stati e transizioni', 'states and transitions') },
      { id: 'schifasi', fam: 'fas', vista: ['Diagrammi e superfici 3D', 'Diagrams and 3D surfaces'], ic: '🧊', nm: ['Diagrammi di fase', 'Phase diagrams'], nota: t('p–T e composizione', 'p–T and composition') },
      { id: 'schidist', fam: 'fas', vista: ['Distillazione', 'Distillation'], ic: '🌡️', nm: ['Distillazione e miscele', 'Distillation and mixtures'], nota: t('equilibri liquido-vapore', 'vapour–liquid equilibria') },
      { id: 'snernst', fam: 'ele', vista: ['Nernst e pile', 'Nernst and cells'], ic: '⚡', nm: ['Elettrochimica', 'Electrochemistry'], nota: t('Nernst e pile', 'Nernst and cells') },
      { id: 'schivolt', fam: 'ele', vista: ['Voltammetria', 'Voltammetry'], ic: '🔋', nm: ['Voltammetria ciclica', 'Cyclic voltammetry'], nota: t('curve corrente-potenziale', 'current–potential curves') }
    ]
  });

  /* ── Chimica analitica (misura, separazione, titolazione, dati) ─────────── */
  globale.BSICentroAnalitica = H.crea({
    id: 'scentroanalitica',
    famiglie: {
      aci: { ic: '🧪', nm: ['Acidi, basi e tamponi', 'Acids, bases and buffers'], nota: ['pKa, tamponi, titolazioni', 'pKa, buffers, titrations'] },
      dat: { ic: '📏', nm: ['Taratura e statistica', 'Calibration and statistics'], nota: ['rette, errori, test', 'lines, errors, tests'] },
      che: { ic: '🧬', nm: ['Chemioinformatica', 'Cheminformatics'], nota: ['descrittori, mappe, modelli', 'descriptors, maps, models'] }
    },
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
      { id: 'stitr', fam: 'aci', vista: ['Titolazione', 'Titration'], ic: '🧪', nm: ['Titolazione', 'Titration'], nota: t('punto equivalente', 'equivalence point') },
      { id: 'spka', fam: 'aci', vista: ['Tabelle di pKa', 'pKa tables'], ic: '🧪', nm: ['pKa e tamponi', 'pKa and buffers'], nota: t('acidi, basi, pH', 'acids, bases, pH') },
      { id: 'sbuffer', fam: 'aci', vista: ['Tamponi', 'Buffers'], ic: '📉', nm: ['Henderson–Hasselbalch', 'Henderson–Hasselbalch'], nota: t('capacità tampone', 'buffer capacity') },
      { id: 'scroma', ic: '🧫', nm: ['Cromatografia', 'Chromatography'], nota: t('separazione', 'separation') },
      { id: 'staratura', fam: 'dat', vista: ['Taratura', 'Calibration'], ic: '📏', nm: ['Taratura', 'Calibration'], nota: t('retta di calibrazione', 'calibration line') },
      { id: 'sdistrib', fam: 'dat', vista: ['Distribuzioni e test', 'Distributions and tests'], ic: '📊', nm: ['Distribuzioni e statistica', 'Distributions and statistics'], nota: t('errore e incertezza', 'error and uncertainty') },
      { id: 'sdistr', fam: 'aci', vista: ['Distribuzione delle specie', 'Species distribution'], ic: '📊', nm: ['Diagrammi di distribuzione', 'Distribution diagrams'], nota: t('specie in funzione del pH', 'species vs pH') },
      { id: 'scheminfo', fam: 'che', vista: ['Descrittori e modelli', 'Descriptors and models'], ic: '🧬', nm: ['Chemioinformatica', 'Cheminformatics'], nota: t('descrittori e fingerprint', 'descriptors and fingerprints') },
      { id: 'sspaziochim', fam: 'che', vista: ['Spazio chimico', 'Chemical space'], ic: '🗺️', nm: ['Spazio chimico', 'Chemical space'], nota: t('similarità e mappe', 'similarity and maps') }
    ]
  });

  /* ── v352: tre raccolte trasversali. I nomi dei pulsanti sono quelli già tradotti nei dizionari ── */
  globale.BSICentroCalcoli = H.crea({
    id: 'scentrocalcoli', gruppo: 'navGroup4', pulsante: ['🔢 Calcolatore', '🔢 Calculator'], titolo: ['🔢 Calcolatori', '🔢 Calculators'],
    intro: ['I tre calcolatori di chimica in un posto solo: quello di laboratorio con tutte le formule, quello rapido e quello per biochimica e spettrometria.', 'The three chemistry calculators in one place: the laboratory one with every formula, the quick one, and the one for biochemistry and mass spectrometry.'],
    schede: [
      { id: 'slabcalc', ic: '🧪', nm: ['Laboratorio', 'Laboratory'], nota: t('oltre trenta formule', 'more than thirty formulas') },
      { id: 'scalcav', ic: '🧮', nm: ['Biochimica e MS', 'Biochemistry and MS'], nota: t('pI, Km, gas reali, isotopi', 'pI, Km, real gases, isotopes') },
      { id: 'scalc', ic: '🔢', nm: ['Rapido', 'Quick'], nota: t('formula, diluizione, pH, Lipinski', 'formula, dilution, pH, Lipinski') }
    ]
  });
  globale.BSICentroCerca = H.crea({
    id: 'scentrocerca', gruppo: 'navGroup0', pulsante: ['🔬 Cerca Molecole', '🔬 Molecule Search'], titolo: ['🔬 Cerca e confronta molecole', '🔬 Search and compare molecules'],
    intro: ['Trovare una molecola nelle banche dati, leggerne le proprietà e confrontarla con un’altra.', 'Find a molecule in the databases, read its properties and compare it with another.'],
    schede: [
      { id: 'smolprop', ic: '🧮', nm: ['Proprietà', 'Properties'], nota: t('dalla struttura ai numeri', 'from structure to numbers') },
      { id: 'scompare', ic: '⚖️', nm: ['Confronto', 'Comparison'], nota: t('due molecole fianco a fianco', 'two molecules side by side') },
      { id: 'spubchem', ic: '🔬', nm: ['Banche dati', 'Databases'], nota: t('PubChem, ChEBI, MolView', 'PubChem, ChEBI, MolView') }
    ]
  });
  globale.BSICentroWeb = H.crea({
    id: 'scentroweb', gruppo: 'navGroup0', pulsante: ['🌐 Risorse Web', '🌐 Web Resources'], titolo: ['🌐 Risorse web e bibliografia', '🌐 Web resources and bibliography'],
    intro: ['I siti ufficiali, i libri e le citazioni di chimica, e i siti per lo studio ordinati per argomento.', 'Official chemistry sites, books and citations, and study sites sorted by topic.'],
    schede: [
      { id: 'schiris', ic: '📚', nm: ['Siti ufficiali, libri, citazioni', 'Official sites, books, citations'], nota: t('dal primo anno al dottorato', 'from first year to PhD') },
      { id: 'srisorse', ic: '🌐', nm: ['Siti per lo studio', 'Study sites'], nota: t('per argomento', 'by topic') }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
