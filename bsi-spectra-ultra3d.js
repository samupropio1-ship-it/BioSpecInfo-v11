/**
 * bsi-spectra-ultra3d.js — Spectra Ultra-3D (sezione nativa «🧊 Spectra Ultra-3D»)
 *
 * Motore grafico 3D reale su tela (camera orbitale con dito/mouse + zoom), con quarantotto
 * modalità reattive alla voce di Spectra — chimica, fisica, matematica — più un vasto catalogo
 * di argomenti (verso 1000), ciascuno completo di teoria, testo parlato e quiz:
 *   · orbital    — orbitali molecolari / armoniche quantistiche (lobi + / −, campo di punti)
 *   · wave3d     — equazione d'onda smorzata 30×30 (differenze finite, impulsi radiali)
 *   · cosmic     — flusso / risonanza a getti e scie (campo particellare 3D)
 *   · pes3d      — superficie di energia potenziale (stati di transizione, selettività)
 *   · spectrum3d — spettro IR / ¹H-NMR / FID in 3D
 *   · wormhole3d — spaziotempo curvo / ponte di Einstein-Rosen (imbuto di Flamm, gola «throat»,
 *                  geodetiche e particelle relativistiche in transito; curvatura regolabile)
 *   · lattice    — CHIMICA: reticolo cristallino ionico NaCl/FCC (ioni alternati, vibrazioni
 *                  termiche, legami ai primi vicini, coordinazione 6)
 *   · emwave     — FISICA: onda elettromagnetica trasversale (campi E ⊥ B in fase, vettori,
 *                  propagazione)
 *   · mathsurf   — MATEMATICA: superficie z = f(x,y) con punto di sella (paraboloide iperbolico
 *                  x²−y², Hessiana indefinita)
 *   · dorbital   — CHIMICA: orbitale atomico d_z² (due lobi assiali + anello equatoriale, l=2)
 *   · vsepr      — CHIMICA: geometria VSEPR del metano CH₄ (tetraedro sp³, angoli 109,5°)
 *   · benzene    — CHIMICA: aromaticità del benzene (anello + nuvola π delocalizzata, Hückel)
 *   · kepler     — FISICA: orbita ellittica di Keplero (Sole al fuoco, legge delle aree)
 *   · dipole     — FISICA: campo magnetico di dipolo (linee di campo chiuse N→S, ∇·B=0)
 *   · interf     — FISICA: interferenza di due sorgenti (frange costruttive/distruttive)
 *   · lorenz     — MATEMATICA: attrattore di Lorenz (caos deterministico, effetto farfalla)
 *   · torus      — MATEMATICA: toro parametrico (curvatura gaussiana variabile)
 *   · mobius     — MATEMATICA: nastro di Möbius (superficie non orientabile, bordo unico)
 *   · fullerene  — CHIMICA: fullerene C₆₀ (gabbia di 60 atomi, allotropo del carbonio)
 *   · dna        — CHIMICA: doppia elica del DNA (basi appaiate, legami a idrogeno)
 *   · diamond    — CHIMICA: reticolo del diamante (carbonio sp³, rete covalente tetraedrica)
 *   · pendulum   — FISICA: onde di pendoli (periodi diversi, battimenti, T=2π√(L/g))
 *   · efield     — FISICA: campo elettrico di dipolo (linee + → −, legge di Coulomb)
 *   · gas        — FISICA: teoria cinetica dei gas (urti elastici, Ec media ∝ T)
 *   · fibonacci  — MATEMATICA: spirale aurea / fillotassi (angolo aureo, numeri di Fibonacci)
 *   · knot       — MATEMATICA: nodo trifoglio (nodo toroidale non banale, teoria dei nodi)
 *   · helicoid   — MATEMATICA: elicoide (superficie minima, curvatura media nulla)
 *   · graphene   — CHIMICA: grafene (reticolo a nido d'ape sp², banda π, coni di Dirac)
 *   · hbond      — CHIMICA: legame a idrogeno dell'acqua (rete tetraedrica, ≈104,5°)
 *   · moorbital  — CHIMICA: orbitale molecolare σ di H₂ (LCAO, densità internucleare)
 *   · standing   — FISICA: onde stazionarie su corda (armoniche fₙ=n·v/2L, nodi/ventri)
 *   · solenoid   — FISICA: solenoide (campo interno uniforme B=μ₀nI, legge di Ampère)
 *   · bohr       — FISICA: atomo di Bohr (orbite quantizzate rₙ∝n², Eₙ=−13,6/n² eV)
 *   · sierpinski — MATEMATICA: tetraedro di Sierpinski (frattale, dimensione log4/log2)
 *   · platonic   — MATEMATICA: solidi platonici & dualità cubo↔ottaedro (Eulero V−S+F=2)
 *   · drum       — MATEMATICA: membrana circolare (funzioni di Bessel, modi inarmonici)
 *   · packing    — CHIMICA: impacchettamento compatto FCC/CCP (coordinazione 12)
 *   · micelle    — CHIMICA: micella anfifilica autoassemblata (teste idrofile, code idrofobe)
 *   · helixprot  — CHIMICA: α-elica proteica (3,6 residui/giro, legami H i→i+4)
 *   · projectile — FISICA: moto del proiettile (ventaglio di parabole, gittata massima a 45°)
 *   · doppler    — FISICA: effetto Doppler (fronti d'onda compressi/dilatati da sorgente in moto)
 *   · galaxy     — FISICA: galassia a spirale (bracci logaritmici, curva di rotazione piatta)
 *   · phase      — FISICA: ritratto di fase del pendolo (orbite, rotazioni, separatrice)
 *   · rose       — MATEMATICA: rosa polare r=cos(kθ) (curva armonica, petali)
 *   · catenoid   — MATEMATICA: catenoide (superficie minima, duale dell'elicoide)
 *   · klein      — MATEMATICA: bottiglia di Klein (superficie chiusa non orientabile)
 *   · tesseract  — MATEMATICA: ipercubo 4D proiettato (tesseratto rotante nel piano x-w)
 *   · logistic   — MATEMATICA: diagramma di biforcazione (mappa logistica, via al caos)
 *
 * CATALOGO ESTESO (lotti verso 1000): oltre ai 36 argomenti storici 1↔1 con una modalità, un
 * ampio catalogo aggiuntivo — ciascuno con teoria, voce e quiz — riusa la libreria di modalità
 * qui sopra scegliendo la visualizzazione più adatta (vedi la funzione U() e l'array CAT_LOTTI).
 *
 * INTEGRAZIONE NATIVA (niente doppioni, niente conflitti):
 *   · si monta come SEZIONE dell'app con window.BSIFisica.sezione('sultra3d', …);
 *   · NON porta un secondo motore vocale: ogni voce passa da window.BSISpectraLive.parla
 *     (la voce v301 — ElevenLabs/sistema/integrata — con la lingua e la qualità già decise
 *     dall'app); la reattività della tela segue la callback di fine di parla();
 *   · NON installa ascoltatori su tutto il documento, niente «dirottamento della campana»,
 *     niente pulsanti o pannelli flottanti fissi: tutto vive dentro la sua scheda;
 *   · l'animazione gira nel motore comune window.BSIFisica.anima — quindi rispetta
 *     «riduci movimento», si ferma quando la scheda non è visibile e ha i controlli ⏸/▶.
 *
 * Il contenuto scientifico (i cinque argomenti, i testi parlati e i quiz) è quello del
 * modulo caricato dall'utente, portato qui integro.
 */
(function (globale) {
  "use strict";

  if (globale.BSISpectraUltra3D) return;

  var VERSIONE = "ultra3d-1.0";

  // ============================================================================
  // 1. DATABASE SCIENTIFICO BIOSPECINFO (NMR, IR, MS, Chimica Organica, Spettroscopia)
  // ============================================================================
  var BIOSPEC_TOPICS = [
    {
      id: "nmr_karplus_spin",
      category: "1H-NMR & Karplus",
      title: "Accoppiamenti Spin-Spin, Costanti J e Diastereotopia",
      mode: "orbital",
      summary:
        "³J trans/E (14-18 Hz) vs cis/Z (6-12 Hz), orto aromatico (7-9 Hz), meta (1-3 Hz), para (<1 Hz) e protoni diastereotopici in centri chirali.",
      voice:
        "Nel modulo R M N protonico analizziamo costanti di accoppiamento e simmetria magnetica. Una costante vicinale tra quattordici e diciotto hertz indica configurazione trans, mentre tra sei e dodici hertz indica configurazione cis.",
      quiz: {
        q: "Quale valore di costante di accoppiamento vicinale ³J è tipico di due protoni vinilici in configurazione trans?",
        opts: ["14 – 18 Hz", "1 – 3 Hz", "0.2 – 0.8 Hz"],
        ans: 0
      }
    },
    {
      id: "ir_hooke_conjugation",
      category: "FT-IR & Hooke",
      title: "Frequenze Vibrazionali C=O, Coniugazione & Effetti Elettronici",
      mode: "wave3d",
      summary:
        "Legge di Hooke: ν proporzionale a radice di (k/μ). Coniugazione abbassa C=O (~1680-1690 cm⁻¹); sistemi ciclici tesi e esteri/anidridi spostano a frequenze maggiori.",
      voice:
        "Nell'infrarosso la frequenza di stiramento dipende dalla costante di forza del legame e dalla massa ridotta. La coniugazione delocalizza la carica e riduce la costante di forza del carbonile, abbassando il numero d'onda.",
      quiz: {
        q: "Quale effetto sposta tipicamente la banda C=O verso numeri d'onda più bassi rispetto a un chetone alifatico saturo?",
        opts: ["Coniugazione con doppio legame o anello aromatico", "Tensione d'anello a quattro termini", "Effetto induttivo attrattore molto forte sull'ossigeno"],
        ans: 0
      }
    },
    {
      id: "ms_mclafferty_ions",
      category: "EI-MS & Frammentazioni",
      title: "McLafferty, Ione Tropilio (m/z 91) & Regola dell'Azoto",
      mode: "cosmic",
      summary:
        "Riarrangiamento concertato a 6 atomi con trasferimento di H-γ; ione tropilio C7H7+ a m/z 91; massa dispari per un numero dispari di atomi di azoto.",
      voice:
        "In spettrometria di massa a impatto elettronico, il riarrangiamento di McLafferty avviene tramite uno stato di transizione ciclico a sei termini. I composti alchilbenzenici generano spesso il picco a rapporto massa su carica novantuno associato allo ione tropilio.",
      quiz: {
        q: "Quale ione è caratteristico di molti composti alchilbenzenici in spettrometria di massa EI-MS?",
        opts: ["m/z 91 (ione tropilio)", "m/z 18 (ione acqua)", "m/z 44 (solo CO2)"],
        ans: 0
      }
    },
    {
      id: "orgo_selectivity_pes",
      category: "Chimica Organica",
      title: "Selettività Stereochimica & Regiochimica (anti/syn, Zaitsev/Hofmann)",
      mode: "pes3d",
      summary:
        "Addizione anti di Br2 via ione bromonio; HBr/ROOR anti-Markovnikov radicalico; idrogenazione syn con Lindlar; eliminazione E2 Hofmann con basi stericamente ingombrate.",
      voice:
        "In chimica organica la superficie di energia potenziale guida selettività e velocità. Il bromo su un alchene forma uno ione bromonio ciclico e procede con attacco anti; basi ingombrate favoriscono l'eliminazione di Hofmann.",
      quiz: {
        q: "L'idrogenazione catalitica di un alchino interno con catalizzatore di Lindlar produce prevalentemente:",
        opts: ["Un alchene cis per addizione syn", "Un alchene trans per addizione anti", "Un alcano completamente saturo"],
        ans: 0
      }
    },
    {
      id: "spectro_fid_3d",
      category: "Spettroscopia 3D",
      title: "Segnale FID, Trasformata di Fourier & Risonanza Magnetica",
      mode: "spectrum3d",
      summary:
        "Decadimento libero dell'induzione (FID) nel dominio del tempo trasformato in spettro di frequenza (chemical shift δ in ppm e multipletti).",
      voice:
        "Il segnale F I D registra la precessione dei nuclei dopo l'impulso a radiofrequenza e si smorza con i tempi di rilassamento T uno e T due. La trasformata di Fourier converte l'oscillazione temporale nello spettro in parti per milione.",
      quiz: {
        q: "Quale operazione matematica converte il segnale FID dal dominio del tempo al dominio della frequenza NMR?",
        opts: ["Trasformata di Fourier", "Legge di Lambert-Beer", "Equazione di Nernst"],
        ans: 0
      }
    },
    {
      id: "spacetime_wormhole_3d",
      category: "Spaziotempo & Relatività 3D",
      title: "Curvatura Gravitazionale, Pozzo di Potenziale & Ponte Wormhole",
      mode: "wormhole3d",
      summary:
        "Imbuto relativistico tridimensionale con gola di strozzamento (throat), geodetiche orbitali e particelle in transito sincronizzate con il livello vocale di Spectra. Il cursore «Curvatura» regola la profondità del pozzo e il raggio della gola.",
      voice:
        "Nella simulazione spaziotempo in tre dimensioni puoi osservare la curvatura della metrica e il passaggio attraverso la gola del wormhole. Quando parlo, l'energia del campo modula la traiettoria delle particelle lungo la superficie curva.",
      quiz: {
        q: "Quale caratteristica geometrica distingue un wormhole attraversabile (ponte di Einstein-Rosen regolarizzato) da un semplice pozzo gravitazionale?",
        opts: ["Una gola di raggio minimo (throat) che collega due regioni", "L'assenza totale di curvatura", "Un campo esclusivamente magnetico uniforme"],
        ans: 0
      }
    },
    {
      id: "chem_reticolo_fcc",
      category: "Chimica — Stato Solido",
      title: "Reticolo Cristallino, Cella Elementare & Impacchettamento (NaCl / FCC)",
      mode: "lattice",
      summary:
        "Cristallo ionico tipo salgemma (NaCl): ioni sodio e cloruro alternati su due reticoli cubici a facce centrate (FCC) interpenetranti, con vibrazioni termiche attorno all'equilibrio e legami ai primi vicini. Numero di coordinazione 6.",
      voice:
        "Nel cloruro di sodio gli ioni sodio e cloruro si dispongono in un reticolo cubico a facce centrate interpenetrante. Ogni ione ha numero di coordinazione sei, e l'agitazione termica fa vibrare gli ioni attorno alle loro posizioni di equilibrio.",
      quiz: {
        q: "Qual è il numero di coordinazione di ciascun ione nel reticolo del cloruro di sodio (NaCl)?",
        opts: ["6", "4", "12"],
        ans: 0
      }
    },
    {
      id: "phys_onda_em",
      category: "Fisica — Elettromagnetismo",
      title: "Onda Elettromagnetica: Campi E ⊥ B, Propagazione & Polarizzazione",
      mode: "emwave",
      summary:
        "Onda trasversale con campo elettrico E e campo magnetico B oscillanti in fase, perpendicolari fra loro e alla direzione di propagazione. Nel vuoto viaggia alla velocità della luce c = 1/√(ε₀μ₀).",
      voice:
        "In un'onda elettromagnetica il campo elettrico e il campo magnetico oscillano in fase, perpendicolari fra loro e alla direzione di propagazione. Nel vuoto viaggiano alla velocità della luce, pari a uno diviso la radice del prodotto tra permittività e permeabilità del vuoto.",
      quiz: {
        q: "In un'onda elettromagnetica nel vuoto, come sono orientati i campi E e B rispetto alla direzione di propagazione?",
        opts: ["Entrambi perpendicolari alla propagazione e fra loro (onda trasversale)", "Entrambi paralleli alla propagazione (onda longitudinale)", "E parallelo e B perpendicolare alla propagazione"],
        ans: 0
      }
    },
    {
      id: "math_sella_hessiana",
      category: "Matematica — Analisi 2",
      title: "Superfici z = f(x,y), Punti di Sella & Matrice Hessiana",
      mode: "mathsurf",
      summary:
        "Paraboloide iperbolico z = x² − y²: nell'origine il gradiente si annulla ma la Hessiana è indefinita (autovalori di segno opposto), quindi è un punto di sella — né massimo né minimo. Lungo un asse la funzione cresce, lungo l'altro decresce.",
      voice:
        "La superficie z uguale a x quadro meno y quadro è un paraboloide iperbolico. Nell'origine il gradiente è nullo, ma la matrice hessiana è indefinita: lungo un asse la funzione cresce e lungo l'altro decresce. Si tratta di un punto di sella, né massimo né minimo.",
      quiz: {
        q: "Per la superficie z = x² − y², che tipo di punto critico si trova nell'origine?",
        opts: ["Un punto di sella (Hessiana indefinita)", "Un minimo assoluto", "Un massimo locale"],
        ans: 0
      }
    },
    {
      id: "chem_orbitali_d",
      category: "Chimica — Struttura Atomica",
      title: "Orbitali Atomici d, Numeri Quantici & Densità Elettronica (d_z²)",
      mode: "dorbital",
      summary:
        "Orbitale d_z²: due lobi allungati lungo l'asse z più un anello (toro) equatoriale di segno opposto della funzione d'onda. Numero quantico secondario l = 2; per ogni livello esistono cinque orbitali d, che ospitano fino a dieci elettroni.",
      voice:
        "L'orbitale di tipo d zeta quadro ha due lobi allungati lungo l'asse zeta e un anello equatoriale di segno opposto. Gli orbitali d hanno numero quantico secondario uguale a due e sono cinque per ogni livello, con una capacità totale di dieci elettroni.",
      quiz: {
        q: "Quanti orbitali d esistono per un dato livello energetico (numero quantico l = 2)?",
        opts: ["5", "3", "7"],
        ans: 0
      }
    },
    {
      id: "chem_vsepr_metano",
      category: "Chimica — Legame & Geometria",
      title: "Teoria VSEPR, Ibridazione sp³ & Geometria Tetraedrica (CH₄)",
      mode: "vsepr",
      summary:
        "Il metano CH₄ ha carbonio ibridato sp³ con quattro legami σ diretti ai vertici di un tetraedro regolare; gli angoli H–C–H valgono 109,5°, massimizzando la distanza fra le coppie elettroniche secondo la teoria VSEPR.",
      voice:
        "Nel metano il carbonio è ibridato s p tre e forma quattro legami diretti ai vertici di un tetraedro. Secondo la teoria V S E P R le coppie di legame si respingono e si dispongono con angoli di centonove virgola cinque gradi.",
      quiz: {
        q: "Qual è l'angolo di legame H–C–H nel metano a geometria tetraedrica?",
        opts: ["109,5°", "90°", "120°"],
        ans: 0
      }
    },
    {
      id: "chem_aromaticita_benzene",
      category: "Chimica — Organica & Aromaticità",
      title: "Benzene, Delocalizzazione π & Regola di Hückel (4n+2)",
      mode: "benzene",
      summary:
        "Il benzene C₆H₆ è un anello planare esagonale con sei elettroni π delocalizzati in due nuvole sopra e sotto il piano; soddisfa la regola di Hückel (4n+2 con n=1), quindi è aromatico e particolarmente stabile.",
      voice:
        "Nel benzene sei elettroni pi greco sono delocalizzati in due nuvole sopra e sotto il piano dell'anello. La regola di Hückel richiede quattro enne più due elettroni pi greco: con enne uguale a uno otteniamo sei, quindi il benzene è aromatico e molto stabile.",
      quiz: {
        q: "Secondo la regola di Hückel, quanti elettroni π rendono aromatico un anello come il benzene?",
        opts: ["6 (4n+2, con n=1)", "4", "12"],
        ans: 0
      }
    },
    {
      id: "phys_keplero_orbita",
      category: "Fisica — Gravitazione & Meccanica Celeste",
      title: "Leggi di Keplero: Ellisse, Legge delle Aree & Periodo",
      mode: "kepler",
      summary:
        "Prima legge: le orbite sono ellissi con il Sole in un fuoco. Seconda legge (delle aree): il raggio vettore spazza aree uguali in tempi uguali, perciò il pianeta accelera al perielio e rallenta all'afelio. Terza legge: T² ∝ a³.",
      voice:
        "Secondo le leggi di Keplero i pianeti percorrono orbite ellittiche con il Sole in un fuoco. Il raggio vettore spazza aree uguali in tempi uguali, perciò il pianeta va più veloce al perielio e più lento all'afelio. Il quadrato del periodo è proporzionale al cubo del semiasse maggiore.",
      quiz: {
        q: "Per la seconda legge di Keplero, dove un pianeta si muove più velocemente lungo la sua orbita?",
        opts: ["Al perielio (punto più vicino al Sole)", "All'afelio (punto più lontano)", "A velocità costante ovunque"],
        ans: 0
      }
    },
    {
      id: "phys_dipolo_magnetico",
      category: "Fisica — Magnetostatica",
      title: "Campo Magnetico di Dipolo, Linee di Campo & Assenza di Monopoli",
      mode: "dipole",
      summary:
        "Un dipolo magnetico genera linee di campo chiuse che escono dal polo nord e rientrano nel polo sud; la densità delle linee misura l'intensità del campo. Non esistono monopoli magnetici isolati: ∇·B = 0.",
      voice:
        "Un dipolo magnetico produce linee di campo chiuse che escono dal polo nord e rientrano nel polo sud. La densità delle linee indica l'intensità del campo. Non esistono monopoli magnetici isolati: la divergenza del campo magnetico è sempre nulla.",
      quiz: {
        q: "Cosa afferma la legge ∇·B = 0 per il campo magnetico?",
        opts: ["Non esistono monopoli magnetici isolati", "Il campo elettrico è conservativo", "La carica elettrica si conserva"],
        ans: 0
      }
    },
    {
      id: "phys_interferenza",
      category: "Fisica — Ottica Ondulatoria",
      title: "Interferenza di Due Sorgenti, Frange & Principio di Sovrapposizione",
      mode: "interf",
      summary:
        "Due sorgenti coerenti generano un campo d'onda che si somma per sovrapposizione: dove le onde sono in fase si ha interferenza costruttiva (frange chiare), dove sono in opposizione di fase si ha interferenza distruttiva (frange scure).",
      voice:
        "Due sorgenti coerenti emettono onde che si sommano per il principio di sovrapposizione. Dove le creste coincidono l'interferenza è costruttiva, dove una cresta incontra una valle l'interferenza è distruttiva. Nascono così le frange chiare e scure.",
      quiz: {
        q: "Quando due onde coerenti si incontrano in opposizione di fase, l'interferenza è:",
        opts: ["Distruttiva (le onde si annullano)", "Costruttiva (le onde si rinforzano)", "Sempre assente"],
        ans: 0
      }
    },
    {
      id: "math_lorenz_caos",
      category: "Matematica — Sistemi Dinamici & Caos",
      title: "Attrattore di Lorenz, Caos Deterministico & Effetto Farfalla",
      mode: "lorenz",
      summary:
        "Il sistema di Lorenz (ẋ=σ(y−x), ẏ=x(ρ−z)−y, ż=xy−βz) genera un attrattore strano a due ali: traiettoria deterministica ma sensibilissima alle condizioni iniziali (effetto farfalla) e mai periodica.",
      voice:
        "L'attrattore di Lorenz nasce da tre equazioni differenziali accoppiate. La traiettoria disegna due ali e non si ripete mai: è caos deterministico. Una piccola variazione nelle condizioni iniziali porta a evoluzioni completamente diverse, il cosiddetto effetto farfalla.",
      quiz: {
        q: "Cosa descrive l'«effetto farfalla» nell'attrattore di Lorenz?",
        opts: ["La sensibilità estrema alle condizioni iniziali", "Un moto perfettamente periodico", "L'assenza di dipendenza dai parametri"],
        ans: 0
      }
    },
    {
      id: "math_toro_parametrico",
      category: "Matematica — Geometria Differenziale",
      title: "Superfici Parametriche, Toro & Curvatura Gaussiana",
      mode: "torus",
      summary:
        "Il toro è una superficie parametrica a due parametri (u,v). Ha curvatura gaussiana positiva sul bordo esterno, negativa (a sella) sul bordo interno e nulla lungo le circonferenze di sommità e fondo: l'esempio classico di curvatura che cambia segno.",
      voice:
        "Il toro è una superficie descritta da due parametri. La sua curvatura gaussiana è positiva sulla parte esterna, negativa come una sella sulla parte interna e nulla lungo le circonferenze superiore e inferiore. È l'esempio tipico di curvatura che cambia segno.",
      quiz: {
        q: "Sul bordo interno del toro (verso l'asse) la curvatura gaussiana è:",
        opts: ["Negativa (a sella)", "Positiva (a cupola)", "Sempre nulla"],
        ans: 0
      }
    },
    {
      id: "math_mobius_topologia",
      category: "Matematica — Topologia",
      title: "Nastro di Möbius, Superfici Non Orientabili & Bordo Unico",
      mode: "mobius",
      summary:
        "Il nastro di Möbius è una superficie non orientabile con una sola faccia e un solo bordo: percorrendolo si ritorna all'origine capovolti. Tagliato lungo la linea mediana non si divide in due, ma resta un unico anello più lungo.",
      voice:
        "Il nastro di Möbius ha una sola faccia e un solo bordo: è una superficie non orientabile. Se lo percorri torni al punto di partenza ma ribaltato. Tagliandolo lungo la linea centrale non ottieni due nastri, ma un unico anello più lungo.",
      quiz: {
        q: "Quante facce e quanti bordi ha un nastro di Möbius?",
        opts: ["Una faccia e un bordo", "Due facce e due bordi", "Due facce e un bordo"],
        ans: 0
      }
    },
    {
      id: "chem_fullerene_c60",
      category: "Chimica — Nanomateriali & Allotropi",
      title: "Fullerene C₆₀, Allotropi del Carbonio & Gabbia Buckminster",
      mode: "fullerene",
      summary:
        "Il buckminsterfullerene C₆₀ è una gabbia quasi sferica di 60 atomi di carbonio sp² disposti in 20 esagoni e 12 pentagoni (come un pallone da calcio): un allotropo molecolare del carbonio accanto a grafite, diamante e grafene.",
      voice:
        "Il fullerene C sessanta è una gabbia chiusa di sessanta atomi di carbonio, disposti in venti esagoni e dodici pentagoni come un pallone da calcio. È un allotropo molecolare del carbonio, accanto alla grafite, al diamante e al grafene.",
      quiz: {
        q: "Da quanti atomi di carbonio è formata la gabbia del buckminsterfullerene C₆₀?",
        opts: ["60", "12", "100"],
        ans: 0
      }
    },
    {
      id: "chem_dna_elica",
      category: "Chimica — Biochimica",
      title: "DNA: Doppia Elica, Appaiamento di Basi & Legami a Idrogeno",
      mode: "dna",
      summary:
        "Il DNA è una doppia elica antiparallela: due filamenti di zucchero-fosfato avvolti, con le basi azotate appaiate al centro (A–T con due legami a idrogeno, G–C con tre). Il passo dell'elica è di circa 3,4 nm ogni 10 paia di basi.",
      voice:
        "Il D N A è una doppia elica formata da due filamenti antiparalleli di zucchero e fosfato. Le basi azotate si appaiano al centro: adenina con timina tramite due legami a idrogeno, guanina con citosina tramite tre legami a idrogeno.",
      quiz: {
        q: "Nel DNA, quanti legami a idrogeno uniscono la coppia guanina–citosina (G–C)?",
        opts: ["3", "2", "1"],
        ans: 0
      }
    },
    {
      id: "chem_diamante_reticolo",
      category: "Chimica — Stato Solido & Allotropi",
      title: "Diamante: Reticolo Cubico, Carbonio sp³ & Rete Covalente",
      mode: "diamond",
      summary:
        "Nel diamante ogni atomo di carbonio è ibridato sp³ e legato covalentemente ad altri quattro in geometria tetraedrica, formando un reticolo cubico tridimensionale (diamond cubic). La rete covalente continua spiega durezza estrema e alto punto di fusione.",
      voice:
        "Nel diamante ogni atomo di carbonio è ibridato s p tre ed è legato in modo covalente ad altri quattro atomi, con geometria tetraedrica. Si forma così una rete covalente tridimensionale continua, che rende il diamante estremamente duro.",
      quiz: {
        q: "Quanti legami covalenti forma ciascun atomo di carbonio nel reticolo del diamante?",
        opts: ["4 (tetraedrico, sp³)", "3 (planare, sp²)", "6 (ottaedrico)"],
        ans: 0
      }
    },
    {
      id: "phys_pendoli_onda",
      category: "Fisica — Oscillazioni & Moto Armonico",
      title: "Onde di Pendoli, Periodo T = 2π√(L/g) & Battimenti",
      mode: "pendulum",
      summary:
        "Una fila di pendoli di lunghezza crescente ha periodi leggermente diversi (T = 2π√(L/g)). Partiti insieme, si sfasano progressivamente creando onde viaggianti, serpentine e momenti di ricompattamento: un effetto di battimento fra oscillatori armonici.",
      voice:
        "Una fila di pendoli di lunghezza crescente ha periodi leggermente diversi, perché il periodo dipende dalla radice della lunghezza. Partendo insieme, i pendoli si sfasano e si ricompongono creando onde viaggianti, un effetto di battimento tra oscillatori armonici.",
      quiz: {
        q: "Da cosa dipende il periodo di un pendolo semplice secondo T = 2π√(L/g)?",
        opts: ["Dalla lunghezza L (non dalla massa)", "Dalla massa del pendolo", "Dall'ampiezza iniziale, sempre"],
        ans: 0
      }
    },
    {
      id: "phys_campo_elettrico",
      category: "Fisica — Elettrostatica",
      title: "Campo Elettrico di un Dipolo, Linee di Campo & Legge di Coulomb",
      mode: "efield",
      summary:
        "Due cariche opposte (+ e −) generano un campo elettrico le cui linee partono dalla carica positiva e terminano sulla negativa (a differenza del campo magnetico, a linee chiuse). L'intensità segue la legge di Coulomb, proporzionale a 1/r².",
      voice:
        "Due cariche elettriche opposte formano un dipolo. Le linee del campo elettrico partono dalla carica positiva e terminano sulla carica negativa, a differenza del campo magnetico che ha linee chiuse. L'intensità segue la legge di Coulomb e diminuisce con il quadrato della distanza.",
      quiz: {
        q: "Dove iniziano e dove terminano le linee del campo elettrico di un dipolo?",
        opts: ["Partono dalla carica + e terminano sulla −", "Sono linee chiuse senza inizio né fine", "Partono dalla − e terminano sulla +"],
        ans: 0
      }
    },
    {
      id: "phys_gas_cinetico",
      category: "Fisica — Termodinamica & Teoria Cinetica",
      title: "Teoria Cinetica dei Gas, Energia Cinetica Media & Temperatura",
      mode: "gas",
      summary:
        "In un gas ideale le molecole si muovono in modo casuale e urtano elasticamente le pareti, generando la pressione. L'energia cinetica media è proporzionale alla temperatura assoluta: ½m⟨v²⟩ = (3/2)k_BT. Scaldando il gas, le particelle vanno più veloci.",
      voice:
        "Secondo la teoria cinetica, in un gas ideale le molecole si muovono a caso e urtano elasticamente le pareti del contenitore, generando la pressione. L'energia cinetica media delle molecole è proporzionale alla temperatura assoluta: più alta è la temperatura, più veloci sono le particelle.",
      quiz: {
        q: "Nella teoria cinetica dei gas, a cosa è proporzionale l'energia cinetica media delle molecole?",
        opts: ["Alla temperatura assoluta T", "Alla pressione soltanto", "Al volume del contenitore"],
        ans: 0
      }
    },
    {
      id: "math_fibonacci_aurea",
      category: "Matematica — Teoria dei Numeri & Sezione Aurea",
      title: "Successione di Fibonacci, Angolo Aureo & Fillotassi",
      mode: "fibonacci",
      summary:
        "Disponendo i punti con incremento angolare pari all'angolo aureo (≈137,5°, legato a φ = (1+√5)/2) si ottiene la spirale fillotattica di girasoli e pigne: l'impacchettamento più uniforme, in cui il numero delle spirali segue la successione di Fibonacci.",
      voice:
        "Disponendo i semi con un incremento angolare pari all'angolo aureo, circa centotrentasette gradi e mezzo, si ottiene la spirale che vediamo nei girasoli e nelle pigne. È l'impacchettamento più uniforme, e il numero delle spirali segue la successione di Fibonacci.",
      quiz: {
        q: "A quale costante è legato l'angolo aureo (≈137,5°) usato nella fillotassi?",
        opts: ["Alla sezione aurea φ = (1+√5)/2", "Al numero π soltanto", "Al numero di Nepero e"],
        ans: 0
      }
    },
    {
      id: "math_nodo_trifoglio",
      category: "Matematica — Teoria dei Nodi & Topologia",
      title: "Nodi Toroidali, Nodo Trifoglio & Invarianti Topologici",
      mode: "knot",
      summary:
        "Il nodo trifoglio è il più semplice nodo non banale: una curva chiusa nello spazio che non può essere districata in un cerchio senza tagliarla. È un nodo toroidale (p=2, q=3) e si distingue dagli altri tramite invarianti topologici come il polinomio di Jones.",
      voice:
        "Il nodo trifoglio è il nodo non banale più semplice: una curva chiusa nello spazio che non si può sciogliere in un cerchio senza tagliarla. È un nodo toroidale di tipo due-tre, e si riconosce attraverso invarianti topologici come il polinomio di Jones.",
      quiz: {
        q: "Cosa rende il nodo trifoglio un nodo «non banale»?",
        opts: ["Non può essere districato in un cerchio senza tagliarlo", "È identico a una circonferenza", "Ha due componenti separate"],
        ans: 0
      }
    },
    {
      id: "math_elicoide_minima",
      category: "Matematica — Geometria Differenziale & Superfici Minime",
      title: "Elicoide, Superfici Minime & Curvatura Media Nulla",
      mode: "helicoid",
      summary:
        "L'elicoide è una superficie rigata generata da una retta che ruota e trasla lungo un asse (come una scala a chiocciola). È una superficie minima (curvatura media H = 0 in ogni punto), come una pellicola di sapone, ed è localmente isometrica alla catenoide.",
      voice:
        "L'elicoide è una superficie generata da una retta che ruota e si sposta lungo un asse, come una scala a chiocciola. È una superficie minima, con curvatura media nulla in ogni punto, proprio come una pellicola di sapone. È localmente isometrica alla catenoide.",
      quiz: {
        q: "Quale proprietà caratterizza una superficie minima come l'elicoide?",
        opts: ["Curvatura media nulla (H = 0) in ogni punto", "Curvatura gaussiana sempre positiva", "Area infinita per definizione"],
        ans: 0
      }
    },
    {
      id: "chem_grafene_2d",
      category: "Chimica — Nanomateriali 2D & Ibridazione sp²",
      title: "Grafene, Ibridazione sp² & Coni di Dirac",
      mode: "graphene",
      summary:
        "Il grafene è un singolo foglio di atomi di carbonio ibridati sp², disposti in un reticolo a nido d'ape (esagonale). Ogni carbonio forma tre legami σ complanari a 120° e cede un elettrone dell'orbitale p_z alla banda π delocalizzata su tutto il piano. Le bande di valenza e di conduzione si toccano in punti isolati (coni di Dirac): i portatori si comportano come fermioni di Dirac privi di massa, da cui la conducibilità e la mobilità elettronica eccezionali e la resistenza meccanica record.",
      voice:
        "Il grafene è un foglio spesso un solo atomo di carbonio, ibridato esse-pi-due, disposto a nido d'ape. Ogni atomo forma tre legami sigma a centoventi gradi e offre un elettrone pi greco alla nuvola delocalizzata. Nei punti di Dirac la banda di valenza e quella di conduzione si toccano, e gli elettroni si comportano come particelle prive di massa.",
      quiz: {
        q: "Qual è lo stato di ibridazione del carbonio nel grafene?",
        opts: ["sp² con tre legami σ a 120° e banda π delocalizzata", "sp³ tetraedrico come nel diamante", "sp lineare come negli alchini"],
        ans: 0
      }
    },
    {
      id: "chem_legame_idrogeno",
      category: "Chimica — Interazioni Intermolecolari",
      title: "Legame a Idrogeno, Rete Tetraedrica dell'Acqua & Anomalie",
      mode: "hbond",
      summary:
        "La molecola d'acqua è angolare (≈104,5°) e fortemente polare: l'ossigeno elettronegativo porta una parziale carica negativa, gli idrogeni una positiva. Ogni molecola può formare fino a quattro legami a idrogeno (due da donatore, due da accettore) orientati verso i vertici di un tetraedro, creando una rete tridimensionale dinamica. Questa rete spiega le anomalie dell'acqua: punto di ebollizione elevato, alta tensione superficiale, calore specifico elevato e il ghiaccio meno denso dell'acqua liquida.",
      voice:
        "La molecola d'acqua è piegata di circa centoquattro gradi e mezzo ed è molto polare. Ogni molecola forma fino a quattro legami a idrogeno orientati verso i vertici di un tetraedro: due come donatore e due come accettore. Questa rete spiega perché l'acqua bolle a temperatura alta e perché il ghiaccio galleggia, essendo meno denso dell'acqua liquida.",
      quiz: {
        q: "Quanti legami a idrogeno può formare al massimo una singola molecola d'acqua?",
        opts: ["Quattro, in disposizione tetraedrica", "Uno soltanto", "Sei, in disposizione ottaedrica"],
        ans: 0
      }
    },
    {
      id: "chem_orbitale_molecolare",
      category: "Chimica — Orbitali Molecolari (Teoria LCAO)",
      title: "Orbitali Molecolari σ e σ*, Combinazione LCAO & Ordine di Legame",
      mode: "moorbital",
      summary:
        "Nella teoria degli orbitali molecolari due orbitali atomici 1s dell'idrogeno si combinano linearmente (LCAO): la somma in fase genera l'orbitale di legame σ, con densità elettronica accumulata tra i nuclei ed energia più bassa; la differenza fuori fase genera l'antilegame σ* con un piano nodale tra i nuclei ed energia più alta. In H₂ i due elettroni occupano il σ: l'ordine di legame è (2−0)/2 = 1. Riempire anche il σ* (come in un'ipotetica He₂) annullerebbe l'ordine di legame — ed He₂ infatti non esiste.",
      voice:
        "Nella teoria degli orbitali molecolari due orbitali uno-esse si combinano: la somma in fase forma l'orbitale di legame sigma, con densità elettronica concentrata fra i nuclei; la differenza fuori fase forma l'antilegame sigma star, con un piano nodale in mezzo. Nella molecola di idrogeno i due elettroni riempiono il sigma e l'ordine di legame vale uno.",
      quiz: {
        q: "Qual è l'ordine di legame della molecola H₂ secondo la teoria degli orbitali molecolari?",
        opts: ["1 (due elettroni nel σ di legame, nessuno nel σ*)", "0, quindi la molecola non esiste", "2, come un doppio legame"],
        ans: 0
      }
    },
    {
      id: "phys_onde_stazionarie",
      category: "Fisica — Onde Stazionarie & Modi Normali",
      title: "Corda Vibrante, Modi Normali, Nodi e Ventri",
      mode: "standing",
      summary:
        "Una corda fissata ai due estremi può vibrare solo in modi normali discreti: la sovrapposizione di due onde progressive opposte forma un'onda stazionaria. Le frequenze permesse sono fₙ = n·v/(2L) con n = 1, 2, 3… (armoniche), dove v = √(T/μ) dipende dalla tensione T e dalla densità lineare μ. Ogni modo ha nodi (ampiezza nulla, fissi) e ventri (ampiezza massima). La fondamentale (n = 1) fissa l'altezza del suono; le armoniche superiori ne determinano il timbro.",
      voice:
        "Una corda fissata ai due estremi vibra solo in modi normali. Le frequenze permesse sono multipli interi della fondamentale: enne per velocità diviso due elle. La velocità dipende dalla radice della tensione divisa per la densità lineare. Ogni modo ha nodi fermi e ventri di massima oscillazione. La fondamentale dà l'altezza, le armoniche il timbro.",
      quiz: {
        q: "Quali frequenze può assumere una corda fissata ai due estremi (lunghezza L, velocità v)?",
        opts: ["fₙ = n·v/(2L), con n intero positivo", "Qualsiasi frequenza, in modo continuo", "Solo f = v/L, un valore unico"],
        ans: 0
      }
    },
    {
      id: "phys_solenoide_ampere",
      category: "Fisica — Magnetostatica & Legge di Ampère",
      title: "Solenoide, Legge di Ampère & Campo Magnetico Uniforme",
      mode: "solenoid",
      summary:
        "Un solenoide è una bobina di spire percorse da corrente I. Applicando la legge di Ampère (∮B·dl = μ₀·I_concatenata) a un cammino rettangolare, si ricava che all'interno di un solenoide lungo e fitto il campo è uniforme e assiale: B = μ₀·n·I, dove n = N/L è il numero di spire per unità di lunghezza. All'esterno il campo è quasi nullo e le linee si richiudono da un'estremità all'altra. È l'analogo magnetico del condensatore piano e la base di elettromagneti e induttori.",
      voice:
        "Un solenoide è una bobina di spire percorse da corrente. Con la legge di Ampère si dimostra che dentro un solenoide lungo e fitto il campo magnetico è uniforme e diretto lungo l'asse, e vale mu-zero per il numero di spire per unità di lunghezza per la corrente. All'esterno il campo è quasi nullo. È la base di elettromagneti e induttori.",
      quiz: {
        q: "Quanto vale il campo magnetico all'interno di un solenoide ideale lungo con n spire per unità di lunghezza?",
        opts: ["B = μ₀·n·I, uniforme e assiale", "B = 0 ovunque all'interno", "B cresce linearmente con la distanza dall'asse"],
        ans: 0
      }
    },
    {
      id: "phys_atomo_bohr",
      category: "Fisica — Fisica Atomica & Quantizzazione",
      title: "Modello di Bohr, Orbite Quantizzate & Serie Spettrali",
      mode: "bohr",
      summary:
        "Nel modello di Bohr dell'atomo di idrogeno l'elettrone percorre solo orbite circolari con momento angolare quantizzato (L = n·ħ). I raggi crescono come rₙ = n²·a₀ (a₀ = raggio di Bohr ≈ 0,529 Å) e le energie sono quantizzate: Eₙ = −13,6 eV / n². Un salto tra due livelli emette o assorbe un fotone di energia hν = Eₙ₂ − Eₙ₁, generando le righe spettrali (serie di Lyman, Balmer, Paschen). È un modello semiclassico, poi superato dalla meccanica quantistica, ma riproduce esattamente lo spettro dell'idrogeno.",
      voice:
        "Nel modello di Bohr l'elettrone dell'idrogeno occupa solo orbite con momento angolare multiplo di acca tagliato. I raggi crescono con il quadrato del numero quantico e le energie valgono meno tredici virgola sei elettronvolt diviso enne al quadrato. Un salto tra livelli emette un fotone: nascono così le righe spettrali, come la serie di Balmer nel visibile.",
      quiz: {
        q: "Come varia l'energia dei livelli dell'atomo di idrogeno nel modello di Bohr?",
        opts: ["Eₙ = −13,6 eV / n² (livelli discreti, sempre più vicini)", "Cresce linearmente con n", "È costante per tutti i livelli"],
        ans: 0
      }
    },
    {
      id: "math_sierpinski_frattale",
      category: "Matematica — Frattali & Dimensione Frazionaria",
      title: "Tetraedro di Sierpinski, Autosimilarità & Dimensione di Hausdorff",
      mode: "sierpinski",
      summary:
        "Il tetraedro di Sierpinski si costruisce per iterazione: da un tetraedro si tengono le quattro copie a metà scala agli angoli e si elimina il nucleo centrale, ripetendo all'infinito. È un frattale autosimile — ogni parte è una copia ridotta del tutto. La sua dimensione di Hausdorff è D = log4/log2 = 2 esatta, pur avendo volume nullo: un oggetto a metà strada tra superficie e solido, che mostra come la «dimensione» vada definita per scala e non per intuizione.",
      voice:
        "Il tetraedro di Sierpinski si costruisce ripetendo un'operazione: da un tetraedro si tengono le quattro copie a metà grandezza agli angoli e si toglie il centro, all'infinito. È autosimile: ogni parte riproduce il tutto. La sua dimensione frattale è logaritmo di quattro diviso logaritmo di due, cioè due esatta, pur avendo volume nullo.",
      quiz: {
        q: "Qual è la dimensione frattale (di Hausdorff) del tetraedro di Sierpinski?",
        opts: ["log4 / log2 = 2 esatta", "3, come un solido pieno", "1, come una curva"],
        ans: 0
      }
    },
    {
      id: "math_solidi_platonici",
      category: "Matematica — Geometria dei Solidi & Topologia",
      title: "I Cinque Solidi Platonici, Dualità & Formula di Eulero",
      mode: "platonic",
      summary:
        "Esistono esattamente cinque poliedri regolari convessi (solidi platonici): tetraedro, cubo, ottaedro, dodecaedro e icosaedro — gli unici in cui ogni faccia è un poligono regolare identico e ogni vertice è equivalente. Sono legati a coppie dalla dualità (cubo↔ottaedro, dodecaedro↔icosaedro; il tetraedro è autoduale): scambiando facce e vertici si ottiene l'altro solido. Tutti soddisfano la formula di Eulero V − S + F = 2, invariante topologico della sfera. La scena mostra il cubo con il suo duale ottaedro.",
      voice:
        "I solidi platonici sono esattamente cinque: tetraedro, cubo, ottaedro, dodecaedro e icosaedro. Sono gli unici poliedri regolari convessi, con facce tutte uguali e vertici equivalenti. Sono legati dalla dualità, scambiando facce con vertici, e tutti rispettano la formula di Eulero: vertici meno spigoli più facce uguale due.",
      quiz: {
        q: "Quanti sono i solidi platonici (poliedri regolari convessi)?",
        opts: ["Esattamente cinque", "Infiniti", "Nove"],
        ans: 0
      }
    },
    {
      id: "math_membrana_bessel",
      category: "Matematica — Equazioni alle Derivate Parziali & Autovalori",
      title: "Membrana Circolare, Funzioni di Bessel & Modi del Tamburo",
      mode: "drum",
      summary:
        "I modi di vibrazione di una membrana circolare (un tamburo) risolvono l'equazione delle onde con bordo fisso. Per separazione delle variabili la parte radiale soddisfa l'equazione di Bessel: i modi hanno forma Jₘ(kₘₙ·r)·cos(mθ), dove Jₘ sono le funzioni di Bessel e kₘₙ è fissato dai loro zeri (la membrana si annulla al bordo). A differenza della corda, le frequenze proprie NON sono multipli interi di una fondamentale: per questo il tamburo produce un suono inarmonico. È il problema agli autovalori del Laplaciano sul disco.",
      voice:
        "I modi di un tamburo risolvono l'equazione delle onde su un disco con il bordo fermo. La parte radiale obbedisce all'equazione di Bessel, e le frequenze sono fissate dagli zeri delle funzioni di Bessel. A differenza della corda, non sono multipli interi di una fondamentale: per questo il tamburo suona inarmonico. È un problema agli autovalori del laplaciano.",
      quiz: {
        q: "Perché il suono di un tamburo (membrana circolare) è inarmonico, a differenza di una corda?",
        opts: ["Le frequenze proprie dipendono dagli zeri delle funzioni di Bessel, non sono multipli interi", "Perché la membrana non vibra affatto", "Perché ha una sola frequenza possibile"],
        ans: 0
      }
    }
  ];

  // ============================================================================
  // CATALOGO ESTESO (lotti verso 1000) — ogni voce ha TEORIA + VOCE + QUIZ, e riusa
  // la libreria di modalità 3D scegliendo la visualizzazione più adatta all'argomento.
  // U(id, categoria, titolo, modalità, teoria, voce, domanda, risposta_giusta, distr1, distr2, posizione)
  // «posizione» (0/1/2) colloca la risposta giusta in quel punto fra le opzioni (quiz non banale).
  // ============================================================================
  function U(id, cat, title, mode, summary, voice, q, correct, d1, d2, pos) {
    pos = pos || 0;
    var opts = [d1, d2];
    opts.splice(pos, 0, correct);
    return { id: id, category: cat, title: title, mode: mode, summary: summary, voice: voice, quiz: { q: q, opts: opts, ans: pos } };
  }

  var CAT_LOTTI = [
    // ───────────────────────── CHIMICA (28) ─────────────────────────
    U("chem_gas_ideali_l1", "Chimica — Stato Gassoso", "Legge dei Gas Ideali PV=nRT", "gas",
      "La legge dei gas ideali PV = nRT lega pressione, volume, moli e temperatura assoluta tramite la costante R = 8,314 J/(mol·K). Descrive un gas di particelle puntiformi senza interazioni; ne discendono le leggi di Boyle (PV costante a T fissa), Charles e Gay-Lussac.",
      "La legge dei gas ideali afferma che pressione per volume è uguale a enne erre ti: pressione e volume sono legati alle moli e alla temperatura assoluta dalla costante dei gas. Vale per particelle puntiformi senza interazioni.",
      "Nella legge dei gas ideali, a temperatura costante, se il volume dimezza la pressione:", "raddoppia (legge di Boyle)", "si dimezza", "resta invariata", 0),
    U("chem_vanderwaals_l1", "Chimica — Stato Gassoso", "Gas Reali & Equazione di van der Waals", "gas",
      "I gas reali deviano dall'idealità: l'equazione di van der Waals (P + a·n²/V²)(V − nb) = nRT corregge con «a» (attrazioni intermolecolari, abbassano P) e «b» (volume proprio delle molecole). Le deviazioni crescono ad alta pressione e bassa temperatura, vicino alla liquefazione.",
      "L'equazione di van der Waals corregge la legge dei gas ideali con due termini: a per le attrazioni fra molecole e b per il loro volume proprio. Le deviazioni dall'idealità crescono ad alta pressione e bassa temperatura.",
      "Nel modello di van der Waals il termine «b» tiene conto:", "del volume proprio delle molecole", "delle sole attrazioni", "della temperatura critica", 1),
    U("chem_lechatelier_l1", "Chimica — Equilibrio Chimico", "Principio di Le Chatelier", "pes3d",
      "Il principio di Le Chatelier: un sistema all'equilibrio perturbato (concentrazione, pressione, temperatura) si sposta nel verso che attenua la perturbazione. Aumentare un reagente sposta a destra; comprimere favorisce il lato con meno moli gassose; scaldare favorisce il verso endotermico.",
      "Il principio di Le Chatelier dice che un equilibrio disturbato si sposta nel verso che riduce il disturbo. Aggiungere un reagente spinge verso i prodotti; comprimere favorisce il lato con meno moli di gas.",
      "Comprimendo un equilibrio gassoso, esso si sposta verso il lato con:", "un numero minore di moli di gas", "più moli di gas", "più energia termica", 2),
    U("chem_keq_l1", "Chimica — Equilibrio Chimico", "Costante di Equilibrio & Quoziente di Reazione", "pes3d",
      "La costante di equilibrio K è il rapporto fra prodotti e reagenti elevati ai coefficienti stechiometrici, all'equilibrio. Confrontando il quoziente Q con K si prevede il verso: Q<K procede verso i prodotti, Q>K verso i reagenti. K dipende solo dalla temperatura (ΔG° = −RT ln K).",
      "La costante di equilibrio è il rapporto fra prodotti e reagenti, ciascuno elevato al proprio coefficiente. Confrontando il quoziente di reazione con la costante si capisce in che verso evolve il sistema. Dipende solo dalla temperatura.",
      "Se il quoziente di reazione Q è minore della costante K, la reazione procede:", "verso i prodotti", "verso i reagenti", "è già all'equilibrio", 0),
    U("chem_ph_l1", "Chimica — Acidi e Basi", "Acidi, Basi di Brønsted-Lowry & pH", "hbond",
      "Secondo Brønsted-Lowry un acido cede protoni H⁺, una base li accetta. In acqua pH = −log[H⁺]; a 25 °C l'acqua pura ha pH 7 (neutro) perché Kw = [H⁺][OH⁻] = 10⁻¹⁴. pH < 7 è acido, > 7 basico. Ogni acido ha la sua base coniugata.",
      "Per Brønsted e Lowry un acido cede protoni e una base li accetta. Il pH è meno il logaritmo della concentrazione di ioni idrogeno: sotto sette la soluzione è acida, sopra sette è basica, sette è neutro.",
      "Una soluzione con pH = 3 è:", "acida", "basica", "neutra", 1),
    U("chem_tampone_l1", "Chimica — Acidi e Basi", "Soluzioni Tampone & Henderson-Hasselbalch", "hbond",
      "Una soluzione tampone (acido debole + sua base coniugata) resiste alle variazioni di pH. L'equazione di Henderson-Hasselbalch pH = pKa + log([A⁻]/[HA]) mostra che il pH dipende dal rapporto base/acido; il tampone è più efficace quando pH ≈ pKa.",
      "Un tampone è fatto di un acido debole e della sua base coniugata e resiste alle variazioni di pH. Secondo Henderson-Hasselbalch il pH è uguale al pKa più il logaritmo del rapporto fra base e acido, ed è più efficace quando il pH è vicino al pKa.",
      "Un tampone ha la massima capacità tamponante quando:", "pH = pKa", "pH = 7 sempre", "non ci sono ioni", 2),
    U("chem_nernst_l1", "Chimica — Elettrochimica", "Celle Galvaniche & Equazione di Nernst", "efield",
      "In una cella galvanica una reazione redox spontanea genera una differenza di potenziale. Il potenziale standard E° viene dai potenziali di riduzione; l'equazione di Nernst E = E° − (RT/nF)ln Q corregge per concentrazioni non standard. La cella è scarica quando E = 0 (equilibrio, Q = K).",
      "In una cella galvanica una reazione redox spontanea produce una tensione. L'equazione di Nernst corregge il potenziale standard in base alle concentrazioni effettive. Quando il potenziale si annulla, la pila è scarica ed è all'equilibrio.",
      "Secondo l'equazione di Nernst la pila è scarica (E=0) quando:", "il sistema raggiunge l'equilibrio (Q=K)", "le concentrazioni sono standard", "la temperatura è nulla", 0),
    U("chem_redox_l1", "Chimica — Elettrochimica", "Reazioni Redox & Numero di Ossidazione", "efield",
      "In una reazione redox un reagente si ossida (perde elettroni, aumenta il numero di ossidazione) e un altro si riduce (acquista elettroni). L'ossidante si riduce, il riducente si ossida. Il bilanciamento con le semireazioni conserva carica e massa (metodo ione-elettrone).",
      "In una reazione redox una specie si ossida perdendo elettroni e un'altra si riduce acquistandoli. L'ossidante è ciò che si riduce, il riducente ciò che si ossida. Si bilancia con le semireazioni conservando carica e massa.",
      "In una reazione redox la specie che acquista elettroni:", "si riduce (è l'ossidante)", "si ossida", "non cambia stato", 1),
    U("chem_config_l1", "Chimica — Struttura Atomica", "Configurazione Elettronica & Regole di Aufbau", "orbital",
      "Gli elettroni riempiono gli orbitali in ordine di energia crescente (Aufbau), con il principio di esclusione di Pauli (max 2 e⁻ per orbitale, spin opposti) e la regola di Hund (massima molteplicità di spin). Ne derivano le configurazioni e le proprietà periodiche.",
      "Gli elettroni occupano gli orbitali dall'energia più bassa in su. Il principio di Pauli permette al massimo due elettroni per orbitale con spin opposti, e la regola di Hund riempie prima singolarmente gli orbitali della stessa energia.",
      "La regola di Hund stabilisce che, in orbitali degeneri, gli elettroni:", "occupano prima singolarmente ciascun orbitale", "si appaiano subito", "restano fuori dagli orbitali", 2),
    U("chem_periodicita_l1", "Chimica — Periodicità", "Raggio Atomico, Ionizzazione & Elettronegatività", "orbital",
      "Lungo un periodo (→) il raggio atomico diminuisce mentre energia di ionizzazione ed elettronegatività aumentano (cresce la carica nucleare efficace); lungo un gruppo (↓) il raggio aumenta e quelle energie diminuiscono (nuovi gusci). Il fluoro è il più elettronegativo.",
      "Lungo un periodo da sinistra a destra il raggio atomico diminuisce mentre l'energia di ionizzazione e l'elettronegatività aumentano. Scendendo lungo un gruppo accade il contrario, perché si aggiungono gusci elettronici.",
      "Lungo un periodo, da sinistra a destra, l'energia di ionizzazione tende a:", "aumentare", "diminuire", "restare costante", 0),
    U("chem_numeri_quantici_l1", "Chimica — Struttura Atomica", "Numeri Quantici n, l, mₗ, mₛ", "dorbital",
      "Quattro numeri quantici descrivono un elettrone: n (livello, energia e dimensione), l (sottolivello/forma: s,p,d,f), mₗ (orientazione, da −l a +l) e mₛ (spin, ±½). Nessun elettrone condivide tutti e quattro (Pauli). Per l = 2 (orbitali d) ci sono cinque valori di mₗ.",
      "Un elettrone è descritto da quattro numeri quantici: enne per il livello, elle per la forma del sottolivello, emme-elle per l'orientazione e lo spin. Due elettroni non possono avere tutti e quattro i numeri uguali.",
      "Quanti orbitali ci sono in un sottolivello d (l = 2)?", "Cinque", "Tre", "Sette", 1),
    U("chem_legami_l1", "Chimica — Legame Chimico", "Legame Ionico, Covalente & Metallico", "lattice",
      "Il legame ionico nasce dal trasferimento di elettroni tra metallo e non-metallo (reticolo di ioni, es. NaCl); il covalente dalla condivisione di coppie elettroniche (molecole); il metallico da un «mare» di elettroni delocalizzati (conduzione, duttilità). L'elettronegatività discrimina i tipi.",
      "Il legame ionico trasferisce elettroni da un metallo a un non-metallo formando un reticolo di ioni. Il covalente condivide coppie di elettroni. Il metallico ha elettroni delocalizzati che spiegano conduzione e duttilità.",
      "Il legame in un cristallo di cloruro di sodio NaCl è prevalentemente:", "ionico", "covalente puro", "metallico", 2),
    U("chem_vsepr_geom_l1", "Chimica — Geometria Molecolare", "VSEPR: Lineare, Trigonale, Tetraedrica, Ottaedrica", "vsepr",
      "La teoria VSEPR prevede la geometria minimizzando la repulsione tra coppie elettroniche: 2 → lineare (180°), 3 → trigonale planare (120°), 4 → tetraedrica (109,5°), 5 → bipiramide trigonale, 6 → ottaedrica. Le coppie solitarie comprimono gli angoli (H₂O 104,5°).",
      "La teoria VSEPR dispone le coppie elettroniche il più lontano possibile. Due coppie danno geometria lineare, tre trigonale planare, quattro tetraedrica a centonove gradi e mezzo. Le coppie solitarie riducono un po' gli angoli.",
      "Una molecola con 4 coppie di legame attorno all'atomo centrale è:", "tetraedrica (≈109,5°)", "lineare (180°)", "planare quadrata", 0),
    U("chem_isomeria_l1", "Chimica — Stereochimica", "Isomeria Strutturale & Stereoisomeria", "vsepr",
      "Gli isomeri hanno la stessa formula ma struttura diversa: strutturali (catena, posizione, gruppo funzionale) e stereoisomeri (stessa connettività, diversa disposizione 3D): cis/trans (geometrici) ed enantiomeri (immagini speculari non sovrapponibili, otticamente attivi).",
      "Gli isomeri hanno la stessa formula ma disposizioni diverse. Gli isomeri strutturali differiscono per come sono connessi gli atomi, gli stereoisomeri per la disposizione nello spazio, come i cis-trans o gli enantiomeri speculari.",
      "Due enantiomeri sono:", "immagini speculari non sovrapponibili", "identici in tutto", "isomeri di catena", 1),
    U("chem_chiralita_l1", "Chimica — Stereochimica", "Chiralità, Carbonio Asimmetrico & Attività Ottica", "knot",
      "Una molecola è chirale se non è sovrapponibile alla sua immagine speculare, tipicamente per un carbonio legato a quattro gruppi diversi (stereocentro). Gli enantiomeri ruotano il piano della luce polarizzata in versi opposti (destro/levo) e possono avere attività biologica diversa.",
      "Una molecola è chirale quando non si può sovrapporre alla sua immagine allo specchio, spesso per un carbonio con quattro gruppi diversi. I due enantiomeri ruotano la luce polarizzata in versi opposti.",
      "Un carbonio stereocentro ha legati:", "quattro gruppi tutti diversi", "due gruppi uguali", "solo atomi di idrogeno", 2),
    U("chem_hess_l1", "Chimica — Termochimica", "Entalpia, Legge di Hess & ΔH", "pes3d",
      "L'entalpia H misura il calore scambiato a pressione costante. La legge di Hess afferma che il ΔH di una reazione è indipendente dal cammino: si sommano i ΔH di stadi intermedi. Reazioni esotermiche ΔH<0 (rilasciano calore), endotermiche ΔH>0. Si usano le entalpie standard di formazione.",
      "L'entalpia è il calore scambiato a pressione costante. La legge di Hess dice che la variazione di entalpia non dipende dal cammino seguito, ma solo dagli stati iniziale e finale, quindi si possono sommare gli stadi.",
      "Secondo la legge di Hess, il ΔH di una reazione:", "non dipende dal cammino, solo da inizio e fine", "dipende dalla velocità", "è sempre positivo", 0),
    U("chem_gibbs_l1", "Chimica — Termodinamica", "Entropia, Energia Libera di Gibbs & Spontaneità", "pes3d",
      "L'entropia S misura il disordine. La spontaneità è data dall'energia libera di Gibbs ΔG = ΔH − TΔS: ΔG<0 spontaneo, ΔG>0 non spontaneo, ΔG=0 equilibrio. La temperatura può invertire la spontaneità quando ΔH e ΔS hanno lo stesso segno.",
      "L'entropia misura il disordine. L'energia libera di Gibbs è delta acca meno ti per delta esse: se è negativa il processo è spontaneo, se positiva no, se nulla il sistema è all'equilibrio.",
      "Un processo (a T, P costanti) è spontaneo quando l'energia libera di Gibbs ΔG è:", "negativa", "positiva", "molto grande e positiva", 1),
    U("chem_cinetica_l1", "Chimica — Cinetica", "Velocità di Reazione, Ordine & Arrhenius", "pes3d",
      "La velocità di reazione dipende dalle concentrazioni (legge cinetica v = k[A]^m[B]^n, ordine m+n) e dalla temperatura via Arrhenius k = A·e^(−Ea/RT): scaldare o abbassare l'energia di attivazione Ea (catalizzatori) accelera la reazione senza spostare l'equilibrio.",
      "La velocità di reazione dipende dalle concentrazioni e dalla temperatura. La legge di Arrhenius lega la costante cinetica all'energia di attivazione: scaldare, o usare un catalizzatore che abbassa l'energia di attivazione, accelera la reazione.",
      "Un catalizzatore aumenta la velocità perché:", "abbassa l'energia di attivazione", "sposta l'equilibrio verso i prodotti", "aumenta il ΔH di reazione", 2),
    U("chem_catalisi_l1", "Chimica — Cinetica & Catalisi", "Catalisi Omogenea, Eterogenea & Enzimi", "packing",
      "Un catalizzatore offre un cammino a più bassa energia di attivazione e si rigenera. Omogenea: stessa fase dei reagenti; eterogenea: su una superficie solida (adsorbimento, es. marmitte catalitiche); enzimatica: proteine specifiche (chiave-serratura) con enorme efficienza e selettività.",
      "Un catalizzatore crea un percorso a energia di attivazione più bassa e si rigenera. Può essere omogeneo, eterogeneo su una superficie solida, oppure enzimatico, con le proteine che riconoscono il substrato come una chiave nella serratura.",
      "Nella catalisi eterogenea i reagenti reagiscono tipicamente:", "adsorbiti sulla superficie del catalizzatore solido", "solo in fase gassosa lontano dal solido", "senza contatto col catalizzatore", 0),
    U("chem_ksp_l1", "Chimica — Equilibri in Soluzione", "Solubilità, Kps & Effetto Ione Comune", "hbond",
      "Per un sale poco solubile l'equilibrio di dissoluzione è il prodotto di solubilità Kps = [catione]^a[anione]^b. Se il prodotto ionico supera Kps precipita; l'aggiunta di uno ione comune riduce la solubilità (spostamento dell'equilibrio), mentre T e pH possono aumentarla.",
      "Per un sale poco solubile il prodotto di solubilità è il prodotto delle concentrazioni degli ioni all'equilibrio. Aggiungere uno ione già presente riduce la solubilità, per l'effetto dello ione comune.",
      "Aggiungere uno ione comune a una soluzione satura di un sale poco solubile:", "ne riduce la solubilità", "ne aumenta la solubilità", "non ha alcun effetto", 1),
    U("chem_colligative_l1", "Chimica — Proprietà delle Soluzioni", "Proprietà Colligative & Osmosi", "packing",
      "Le proprietà colligative dipendono dal numero di particelle di soluto, non dalla loro natura: abbassamento della tensione di vapore, innalzamento ebullioscopico, abbassamento crioscopico e pressione osmotica (π = iMRT). Il fattore di van 't Hoff «i» conta gli ioni prodotti.",
      "Le proprietà colligative dipendono solo da quante particelle di soluto ci sono, non da cosa sono. Per questo il sale scioglie il ghiaccio abbassando il punto di congelamento, e per osmosi l'acqua passa verso la soluzione più concentrata.",
      "Le proprietà colligative dipendono principalmente:", "dal numero di particelle di soluto", "dalla natura chimica del soluto", "dal colore della soluzione", 2),
    U("chem_campo_cristallino_l1", "Chimica — Composti di Coordinazione", "Complessi, Campo Cristallino & Colore", "dorbital",
      "Nei complessi dei metalli di transizione i leganti separano in energia gli orbitali d (splitting Δ). Le transizioni d-d assorbono luce visibile: da qui il colore. La forza del legante (serie spettrochimica) e la geometria (ottaedrica, tetraedrica) determinano Δ e le proprietà magnetiche (alto/basso spin).",
      "Nei complessi dei metalli di transizione i leganti dividono in energia gli orbitali d. Le transizioni fra questi livelli assorbono luce visibile e danno il colore. La forza del legante decide la separazione e se il complesso è ad alto o basso spin.",
      "Il colore dei complessi dei metalli di transizione è dovuto a:", "transizioni elettroniche d-d", "emissione nucleare", "rotazione molecolare", 0),
    U("chem_polimeri_l1", "Chimica — Macromolecole", "Polimeri: Addizione, Condensazione & Proprietà", "helixprot",
      "I polimeri sono macromolecole di unità ripetute (monomeri). Si formano per addizione (apertura di doppi legami, es. polietilene) o condensazione (eliminazione di una piccola molecola, es. poliesteri, nylon). Grado di polimerizzazione, reticolazione e cristallinità ne fissano le proprietà meccaniche.",
      "I polimeri sono lunghe catene di unità ripetute. Si formano per addizione, aprendo doppi legami, o per condensazione, eliminando una piccola molecola come l'acqua. La lunghezza e la reticolazione delle catene ne determinano le proprietà.",
      "La polimerizzazione per condensazione rilascia tipicamente:", "una piccola molecola (es. acqua)", "solo calore", "un gas nobile", 1),
    U("chem_semiconduttori_l1", "Chimica — Stato Solido", "Semiconduttori, Teoria delle Bande & Drogaggio", "diamond",
      "Nei solidi gli orbitali formano bande: la banda di valenza (piena) e di conduzione (vuota) separate dal gap. Nei semiconduttori il gap è piccolo: il drogaggio di tipo n (donatori) o p (accettori) introduce portatori e permette diodi e transistor. La giunzione p-n è alla base dell'elettronica.",
      "Nei solidi i livelli elettronici formano bande. Nei semiconduttori la banda piena e quella vuota sono separate da un piccolo intervallo; drogando con atomi donatori o accettori si creano portatori di carica, alla base di diodi e transistor.",
      "Il drogaggio di tipo n di un semiconduttore aggiunge:", "elettroni liberi (atomi donatori)", "lacune positive", "protoni nel nucleo", 2),
    U("chem_nanotubi_l1", "Chimica — Nanomateriali", "Nanotubi di Carbonio & Nanostrutture", "fullerene",
      "I nanotubi di carbonio sono fogli di grafene arrotolati in cilindri: altissima resistenza meccanica e, a seconda della chiralità di arrotolamento, comportamento metallico o semiconduttore. Insieme a fullereni e grafene formano la famiglia delle nanostrutture di carbonio.",
      "I nanotubi di carbonio sono fogli di grafene arrotolati a cilindro. Hanno una resistenza meccanica altissima e, secondo come sono arrotolati, si comportano da metalli o da semiconduttori.",
      "La conducibilità di un nanotubo di carbonio dipende soprattutto:", "dalla chiralità di arrotolamento", "dal colore", "dalla temperatura di fusione del ferro", 0),
    U("chem_uvvis_l1", "Chimica — Spettroscopia", "UV-Visibile, Lambert-Beer & Cromofori", "spectrum3d",
      "La spettroscopia UV-Vis misura l'assorbimento dovuto a transizioni elettroniche (cromofori, sistemi coniugati). La legge di Lambert-Beer A = ε·b·c lega l'assorbanza a concentrazione, cammino ottico e coefficiente molare: è la base dell'analisi quantitativa in soluzione.",
      "La spettroscopia ultravioletto-visibile misura l'assorbimento legato alle transizioni elettroniche. La legge di Lambert-Beer dice che l'assorbanza è proporzionale alla concentrazione, al cammino ottico e al coefficiente di estinzione.",
      "Secondo la legge di Lambert-Beer l'assorbanza è proporzionale:", "alla concentrazione del soluto", "alla temperatura assoluta", "alla radice della pressione", 1),
    U("chem_stechiometria_l1", "Chimica — Fondamenti", "Mole, Numero di Avogadro & Stechiometria", "lattice",
      "La mole è la quantità che contiene il numero di Avogadro di entità (6,022×10²³). La massa molare (g/mol) converte massa in moli. I coefficienti di una reazione bilanciata danno i rapporti molari tra reagenti e prodotti: da qui reagente limitante e resa teorica.",
      "La mole contiene il numero di Avogadro di particelle, circa sei virgola zero due per dieci alla ventitré. La massa molare converte i grammi in moli, e i coefficienti della reazione bilanciata danno i rapporti con cui reagiscono le sostanze.",
      "Il numero di Avogadro (≈6,022×10²³) è il numero di entità contenute in:", "una mole", "un grammo", "un litro di gas a 0 °C", 2),
    U("chem_enzimi_l1", "Chimica — Biochimica", "Enzimi & Cinetica di Michaelis-Menten", "helixprot",
      "Gli enzimi sono catalizzatori proteici altamente specifici: legano il substrato nel sito attivo (adattamento indotto) abbassando l'energia di attivazione. La cinetica di Michaelis-Menten descrive v = Vmax[S]/(Km+[S]); Km misura l'affinità, Vmax la velocità di saturazione.",
      "Gli enzimi sono proteine che catalizzano reazioni con grande specificità, legando il substrato nel sito attivo. La cinetica di Michaelis-Menten lega la velocità alla concentrazione di substrato tramite i parametri Vmax e Km.",
      "Nella cinetica di Michaelis-Menten, Km indica:", "l'affinità dell'enzima per il substrato", "la massa dell'enzima", "il pH ottimale", 0),

    // ───────────────────────── FISICA (28) ─────────────────────────
    U("phys_newton2_l1", "Fisica — Meccanica", "Secondo Principio della Dinamica F = ma", "projectile",
      "Il secondo principio di Newton: la forza risultante su un corpo è uguale alla massa per l'accelerazione, F = m·a. È un'equazione vettoriale: l'accelerazione ha la direzione della forza risultante. Con forza nulla il corpo mantiene velocità costante (primo principio).",
      "Il secondo principio della dinamica dice che la forza risultante è uguale alla massa per l'accelerazione. È una relazione vettoriale: l'accelerazione punta nella direzione della forza. Se la forza è nulla la velocità resta costante.",
      "Secondo F = ma, a parità di forza, un corpo con massa doppia ha accelerazione:", "metà", "doppia", "uguale", 0),
    U("phys_energia_l1", "Fisica — Meccanica", "Conservazione dell'Energia Meccanica", "pendulum",
      "In assenza di attrito l'energia meccanica (cinetica + potenziale) si conserva: E = ½mv² + mgh = costante. In un pendolo l'energia oscilla tra potenziale (ai punti estremi) e cinetica (in basso). Con attrito l'energia meccanica si degrada in calore.",
      "Senza attrito l'energia meccanica totale si conserva: la somma di energia cinetica e potenziale resta costante. In un pendolo l'energia passa continuamente da potenziale in alto a cinetica in basso.",
      "In un pendolo ideale, nel punto più basso l'energia è:", "tutta cinetica", "tutta potenziale", "nulla", 0),
    U("phys_quantita_moto_l1", "Fisica — Meccanica", "Quantità di Moto & Urti", "gas",
      "La quantità di moto p = m·v si conserva in un sistema isolato. Negli urti elastici si conservano quantità di moto ed energia cinetica; negli anelastici solo la quantità di moto (parte dell'energia va in deformazione/calore). L'impulso è la variazione di quantità di moto.",
      "La quantità di moto è massa per velocità e si conserva in un sistema isolato. Negli urti elastici si conservano quantità di moto ed energia cinetica; in quelli anelastici solo la quantità di moto.",
      "In un urto perfettamente anelastico si conserva:", "la quantità di moto, ma non l'energia cinetica", "solo l'energia cinetica", "né l'una né l'altra", 0),
    U("phys_momento_angolare_l1", "Fisica — Meccanica", "Momento Angolare & la sua Conservazione", "kepler",
      "Il momento angolare L = r × p si conserva in assenza di momenti esterni. Spiega perché una pattinatrice accelera chiudendo le braccia (riduce il momento d'inerzia) e la seconda legge di Keplero (il raggio spazza aree uguali in tempi uguali).",
      "Il momento angolare si conserva quando non agiscono momenti esterni. Per questo una pattinatrice accelera chiudendo le braccia, e un pianeta spazza aree uguali in tempi uguali, come dice la seconda legge di Keplero.",
      "Una pattinatrice che chiude le braccia durante una rotazione:", "accelera (si conserva il momento angolare)", "rallenta", "si ferma di colpo", 1),
    U("phys_gravitazione_l1", "Fisica — Gravitazione", "Legge di Gravitazione Universale di Newton", "kepler",
      "Due masse si attraggono con una forza F = G·m₁m₂/r², diretta lungo la congiungente e proporzionale al prodotto delle masse e all'inverso del quadrato della distanza (G ≈ 6,67×10⁻¹¹). Spiega la caduta dei gravi, le orbite dei pianeti e le maree.",
      "Due masse si attraggono con una forza proporzionale al prodotto delle masse e inversamente al quadrato della distanza. È la legge di gravitazione universale di Newton, che spiega le orbite dei pianeti e le maree.",
      "Raddoppiando la distanza tra due masse, la forza gravitazionale diventa:", "un quarto", "la metà", "il doppio", 0),
    U("phys_armonico_l1", "Fisica — Oscillazioni", "Moto Armonico Semplice", "pendulum",
      "Nel moto armonico semplice la forza di richiamo è proporzionale allo spostamento (F = −kx): x(t) = A·cos(ωt + φ) con ω = √(k/m). Il periodo non dipende dall'ampiezza (isocronismo). Molla, pendolo (piccole oscillazioni) e circuiti LC ne sono esempi.",
      "Nel moto armonico semplice la forza di richiamo è proporzionale allo spostamento e opposta ad esso. Il moto è sinusoidale e il periodo non dipende dall'ampiezza. Molla e pendolo per piccole oscillazioni ne sono esempi.",
      "Nel moto armonico semplice il periodo di oscillazione:", "non dipende dall'ampiezza", "cresce con l'ampiezza", "è sempre un secondo", 0),
    U("phys_hooke_l1", "Fisica — Elasticità", "Legge di Hooke & Forza Elastica", "standing",
      "La legge di Hooke: entro il limite elastico la forza di una molla è proporzionale alla deformazione, F = −kx, con k costante elastica. L'energia potenziale elastica è ½kx². È alla base del moto armonico e della descrizione dei materiali elastici.",
      "La legge di Hooke dice che la forza elastica di una molla è proporzionale alla deformazione e tende a riportarla a riposo. L'energia immagazzinata è un mezzo kappa per ics al quadrato.",
      "Secondo la legge di Hooke, raddoppiando l'allungamento di una molla la forza:", "raddoppia", "si dimezza", "resta uguale", 0),
    U("phys_attrito_l1", "Fisica — Meccanica", "Attrito Statico & Dinamico", "projectile",
      "L'attrito si oppone al moto relativo. Quello statico (fino a fs ≤ μs·N) impedisce lo scivolamento finché non si supera la soglia; quello dinamico fd = μd·N agisce durante lo scorrimento (di solito μd < μs). Non dipende dall'area di contatto apparente.",
      "L'attrito si oppone al moto. Quello statico impedisce lo scivolamento fino a una soglia, quello dinamico agisce durante lo scorrimento ed è di solito minore. Entrambi sono proporzionali alla forza normale.",
      "L'attrito radente (statico o dinamico) è proporzionale:", "alla forza normale premente", "all'area di contatto", "alla velocità al quadrato", 0),
    U("phys_lavoro_l1", "Fisica — Meccanica", "Lavoro, Potenza & Teorema dell'Energia Cinetica", "projectile",
      "Il lavoro è W = F·s·cosθ; il teorema dell'energia cinetica afferma che il lavoro totale uguaglia la variazione di energia cinetica (W = ΔEc). La potenza è il lavoro nell'unità di tempo (P = W/t = F·v). Una forza perpendicolare allo spostamento non compie lavoro.",
      "Il lavoro è forza per spostamento per il coseno dell'angolo. Il lavoro totale è uguale alla variazione di energia cinetica. La potenza è il lavoro diviso il tempo. Una forza perpendicolare al moto non compie lavoro.",
      "Una forza perpendicolare allo spostamento compie un lavoro:", "nullo", "massimo", "negativo", 0),
    U("phys_stevino_l1", "Fisica — Fluidi", "Pressione, Legge di Stevino & Pascal", "gas",
      "In un fluido in quiete la pressione cresce con la profondità: p = p₀ + ρgh (Stevino). Il principio di Pascal: una pressione esterna si trasmette inalterata in tutto il fluido (torchio idraulico). La pressione non dipende dalla forma del recipiente (paradosso idrostatico).",
      "In un fluido fermo la pressione aumenta con la profondità secondo la legge di Stevino. Il principio di Pascal dice che una pressione applicata si trasmette uguale in tutto il fluido, come nel torchio idraulico.",
      "Nella legge di Stevino la pressione in un liquido dipende:", "dalla profondità", "dalla forma del recipiente", "dalla superficie libera totale", 0),
    U("phys_archimede_l1", "Fisica — Fluidi", "Principio di Archimede & Galleggiamento", "gas",
      "Un corpo immerso riceve una spinta verso l'alto pari al peso del fluido spostato (FA = ρ_fluido·V_immerso·g). Galleggia se la sua densità media è minore di quella del fluido. È il principio di navi, mongolfiere e sommergibili.",
      "Un corpo immerso in un fluido riceve una spinta verso l'alto uguale al peso del fluido spostato. Galleggia se la sua densità media è minore di quella del fluido, come fanno navi e mongolfiere.",
      "La spinta di Archimede è pari al peso:", "del fluido spostato dal corpo", "del corpo immerso", "dell'aria sopra il fluido", 0),
    U("phys_bernoulli_l1", "Fisica — Fluidodinamica", "Equazione di Bernoulli & Portata", "wave3d",
      "Per un fluido ideale in moto stazionario si conserva p + ½ρv² + ρgh = costante (Bernoulli): dove la velocità è maggiore la pressione è minore. Con la portata (A·v = costante) spiega la portanza dell'ala, il tubo di Venturi e l'effetto suzione.",
      "L'equazione di Bernoulli dice che in un fluido ideale la somma di pressione, energia cinetica e potenziale per unità di volume è costante: dove il fluido va più veloce la pressione è più bassa. Spiega la portanza dell'ala.",
      "Secondo Bernoulli, dove un fluido scorre più veloce la pressione è:", "minore", "maggiore", "invariata", 0),
    U("phys_termo1_l1", "Fisica — Termodinamica", "Primo Principio della Termodinamica", "gas",
      "Il primo principio è la conservazione dell'energia: ΔU = Q − L, la variazione di energia interna è il calore assorbito meno il lavoro compiuto dal sistema. Vale per ogni trasformazione; nei cicli ΔU = 0, quindi Q netto = L netto.",
      "Il primo principio della termodinamica è la conservazione dell'energia: la variazione di energia interna è uguale al calore assorbito meno il lavoro compiuto dal sistema. In un ciclo chiuso l'energia interna non cambia.",
      "Nel primo principio, ΔU = Q − L, l'energia interna di un gas aumenta se:", "assorbe calore senza compiere lavoro", "compie lavoro senza scambiare calore", "si espande liberamente", 0),
    U("phys_termo2_l1", "Fisica — Termodinamica", "Secondo Principio, Entropia & Ciclo di Carnot", "gas",
      "Il secondo principio: il calore non passa spontaneamente dal freddo al caldo; l'entropia di un sistema isolato non diminuisce. Nessuna macchina termica supera il rendimento di Carnot η = 1 − T_freddo/T_caldo (temperature assolute). Fissa il verso dei processi naturali.",
      "Il secondo principio dice che il calore non passa da solo dal freddo al caldo e che l'entropia di un sistema isolato non diminuisce. Nessuna macchina termica può superare il rendimento di Carnot, che dipende solo dalle due temperature.",
      "Il rendimento massimo di una macchina termica (Carnot) dipende:", "dalle temperature assolute della sorgente calda e fredda", "solo dal combustibile", "dalla massa del gas", 0),
    U("phys_calore_l1", "Fisica — Termologia", "Trasmissione del Calore: Conduzione, Convezione, Irraggiamento", "gas",
      "Il calore si trasmette per conduzione (contatto, nei solidi), convezione (moti di fluido) e irraggiamento (onde elettromagnetiche, anche nel vuoto). La potenza irradiata segue la legge di Stefan-Boltzmann (∝ T⁴). Il calore fluisce sempre dal corpo più caldo al più freddo.",
      "Il calore si trasmette per conduzione nei solidi, per convezione nei fluidi in movimento e per irraggiamento con onde elettromagnetiche, anche nel vuoto. La potenza irraggiata cresce con la quarta potenza della temperatura.",
      "Il calore del Sole raggiunge la Terra (nel vuoto) principalmente per:", "irraggiamento", "conduzione", "convezione", 0),
    U("phys_coulomb_l1", "Fisica — Elettrostatica", "Legge di Coulomb & Carica Elettrica", "efield",
      "Due cariche si attraggono o respingono con forza F = k·q₁q₂/r² (k ≈ 8,99×10⁹), analoga a quella gravitazionale ma con due segni. Cariche uguali si respingono, opposte si attraggono. La carica è quantizzata (multipli di e) e si conserva.",
      "Due cariche elettriche interagiscono con una forza proporzionale al prodotto delle cariche e inversa al quadrato della distanza. Cariche dello stesso segno si respingono, di segno opposto si attraggono.",
      "Secondo la legge di Coulomb, due cariche dello stesso segno:", "si respingono", "si attraggono", "non interagiscono", 0),
    U("phys_campo_e_l1", "Fisica — Elettrostatica", "Campo Elettrico & Potenziale", "efield",
      "Il campo elettrico E = F/q descrive la forza per unità di carica; le linee di campo escono dalle cariche positive ed entrano nelle negative. Il potenziale V è l'energia per unità di carica; E = −∇V. Il lavoro per spostare una carica dipende solo dalla differenza di potenziale.",
      "Il campo elettrico è la forza per unità di carica, e le sue linee escono dalle cariche positive ed entrano in quelle negative. Il potenziale è l'energia per unità di carica, e il campo è il gradiente del potenziale cambiato di segno.",
      "Le linee di campo elettrico escono:", "dalle cariche positive", "dalle cariche negative", "dal centro di massa", 0),
    U("phys_condensatore_l1", "Fisica — Elettrostatica", "Condensatori, Capacità & Energia", "efield",
      "Un condensatore immagazzina carica: Q = C·V, con capacità C = εA/d per il piano. L'energia accumulata è ½CV². In serie le capacità si combinano come resistenze in parallelo e viceversa. Il dielettrico aumenta C riducendo il campo interno.",
      "Un condensatore accumula carica proporzionale alla tensione tramite la capacità. L'energia immagazzinata è un mezzo ci per vi al quadrato. Inserire un dielettrico aumenta la capacità.",
      "L'energia immagazzinata in un condensatore carico vale:", "½·C·V²", "C·V", "C/V", 0),
    U("phys_ohm_l1", "Fisica — Elettrodinamica", "Legge di Ohm & Potenza Elettrica", "efield",
      "La legge di Ohm: V = R·I, la tensione è proporzionale alla corrente tramite la resistenza. La potenza dissipata è P = V·I = R·I² = V²/R (effetto Joule). In serie le resistenze si sommano; in parallelo si sommano le conduttanze.",
      "La legge di Ohm dice che la tensione è uguale alla resistenza per la corrente. La potenza dissipata per effetto Joule è tensione per corrente, ovvero resistenza per corrente al quadrato.",
      "Secondo la legge di Ohm, a parità di tensione, raddoppiando la resistenza la corrente:", "si dimezza", "raddoppia", "resta uguale", 0),
    U("phys_kirchhoff_l1", "Fisica — Circuiti", "Leggi di Kirchhoff (nodi e maglie)", "efield",
      "La legge dei nodi (corrente): la somma delle correnti entranti in un nodo è uguale alla somma di quelle uscenti (conservazione della carica). La legge delle maglie (tensione): la somma algebrica delle tensioni lungo una maglia chiusa è zero (conservazione dell'energia).",
      "Le leggi di Kirchhoff: ai nodi la corrente che entra è uguale a quella che esce, per la conservazione della carica; lungo una maglia chiusa la somma delle tensioni è zero, per la conservazione dell'energia.",
      "La legge dei nodi di Kirchhoff esprime la conservazione:", "della carica elettrica", "dell'energia", "della massa", 0),
    U("phys_lorentz_l1", "Fisica — Magnetismo", "Forza di Lorentz & Moto in Campo Magnetico", "dipole",
      "Una carica in moto in un campo magnetico subisce la forza di Lorentz F = q·v × B, perpendicolare a velocità e campo. Non compie lavoro (non varia l'energia cinetica) ma curva la traiettoria: in campo uniforme il moto è circolare o elicoidale. È il principio dei ciclotroni.",
      "Una carica in movimento in un campo magnetico subisce la forza di Lorentz, perpendicolare sia alla velocità sia al campo. Non compie lavoro ma curva il moto, che diventa circolare o elicoidale. È il principio dei ciclotroni.",
      "La forza di Lorentz su una carica in moto è diretta:", "perpendicolare a velocità e campo", "parallela alla velocità", "lungo il campo magnetico", 0),
    U("phys_faraday_l1", "Fisica — Elettromagnetismo", "Induzione di Faraday-Lenz", "solenoid",
      "La legge di Faraday: un flusso magnetico variabile induce una forza elettromotrice, fem = −dΦ/dt. La legge di Lenz (il segno −) dice che la corrente indotta si oppone alla variazione che l'ha generata (conservazione dell'energia). È il principio di dinamo, alternatori e trasformatori.",
      "La legge di Faraday dice che un flusso magnetico che varia nel tempo induce una forza elettromotrice. La legge di Lenz aggiunge che la corrente indotta si oppone sempre alla variazione che l'ha prodotta. È il principio di dinamo e trasformatori.",
      "La legge di Lenz afferma che la corrente indotta:", "si oppone alla variazione di flusso che la genera", "la asseconda", "è sempre nulla", 0),
    U("phys_ondeem_spettro_l1", "Fisica — Onde Elettromagnetiche", "Spettro Elettromagnetico & Velocità della Luce", "emwave",
      "Le onde elettromagnetiche sono campi E e B oscillanti e perpendicolari, che si propagano nel vuoto a c ≈ 3×10⁸ m/s. Lo spettro va (per λ decrescente) da radio, microonde, infrarosso, visibile, ultravioletto, raggi X a raggi gamma. Vale c = λ·f.",
      "Le onde elettromagnetiche sono campi elettrico e magnetico oscillanti e perpendicolari, che viaggiano nel vuoto alla velocità della luce. Lo spettro va dalle onde radio ai raggi gamma, e la velocità è lunghezza d'onda per frequenza.",
      "Nel vuoto, tutte le onde elettromagnetiche viaggiano:", "alla stessa velocità c ≈ 3×10⁸ m/s", "a velocità diverse secondo il colore", "più lente delle onde sonore", 0),
    U("phys_snell_l1", "Fisica — Ottica", "Riflessione, Rifrazione & Legge di Snell", "interf",
      "Alla separazione tra due mezzi la luce in parte si riflette (angolo di incidenza = di riflessione) e in parte si rifrange, deviando secondo la legge di Snell n₁ sinθ₁ = n₂ sinθ₂. Oltre l'angolo limite si ha riflessione totale interna (fibre ottiche).",
      "Quando la luce passa tra due mezzi in parte si riflette e in parte si rifrange, deviando secondo la legge di Snell: enne uno per seno di teta uno uguale enne due per seno di teta due. Oltre l'angolo limite c'è riflessione totale, come nelle fibre ottiche.",
      "La legge di Snell descrive:", "la rifrazione della luce fra due mezzi", "la sola riflessione", "la diffusione nel cielo", 0),
    U("phys_diffrazione_l1", "Fisica — Ottica Ondulatoria", "Diffrazione & Reticolo di Diffrazione", "interf",
      "La diffrazione è la capacità delle onde di aggirare ostacoli e aperture confrontabili con λ. In un reticolo i massimi si hanno dove d·sinθ = m·λ: la posizione dipende dalla lunghezza d'onda, perciò il reticolo scompone la luce nei colori ed è alla base della spettroscopia.",
      "La diffrazione è la capacità delle onde di aggirare ostacoli e fenditure delle dimensioni della lunghezza d'onda. In un reticolo i massimi si hanno dove la distanza fra fenditure per il seno dell'angolo è un multiplo della lunghezza d'onda.",
      "Un reticolo di diffrazione separa la luce nei colori perché la deviazione dipende:", "dalla lunghezza d'onda", "dall'intensità", "dalla temperatura della sorgente", 0),
    U("phys_fotoelettrico_l1", "Fisica — Fisica Quantistica", "Effetto Fotoelettrico & Fotoni", "bohr",
      "Nell'effetto fotoelettrico la luce estrae elettroni da un metallo solo se la frequenza supera una soglia, indipendentemente dall'intensità: la luce è fatta di fotoni di energia E = h·f (Einstein). L'energia cinetica degli elettroni è E = hf − W (lavoro di estrazione). Prova la quantizzazione della luce.",
      "Nell'effetto fotoelettrico la luce estrae elettroni da un metallo solo se la frequenza supera una soglia, non importa quanto sia intensa. La luce è fatta di fotoni di energia acca per effe, come spiegò Einstein.",
      "L'effetto fotoelettrico dimostra che la luce:", "è fatta di fotoni (energia quantizzata)", "è solo un'onda continua", "non trasporta energia", 0),
    U("phys_debroglie_l1", "Fisica — Fisica Quantistica", "Dualità Onda-Particella & de Broglie", "orbital",
      "Ogni particella ha una lunghezza d'onda associata λ = h/p (de Broglie): materia e radiazione mostrano sia aspetti ondulatori sia corpuscolari. La diffrazione degli elettroni ne è la prova. Il principio di indeterminazione di Heisenberg lega le incertezze di posizione e quantità di moto (Δx·Δp ≥ ħ/2).",
      "Secondo de Broglie ogni particella ha una lunghezza d'onda uguale alla costante di Planck divisa per la quantità di moto. Materia e luce mostrano sia natura ondulatoria sia corpuscolare, come conferma la diffrazione degli elettroni.",
      "La lunghezza d'onda di de Broglie di una particella è inversamente proporzionale:", "alla sua quantità di moto", "alla sua carica", "alla temperatura", 0),
    U("phys_relativita_l1", "Fisica — Relatività Ristretta", "Dilatazione dei Tempi & Contrazione delle Lunghezze", "wormhole3d",
      "Nella relatività ristretta la velocità della luce è la stessa in ogni riferimento inerziale. Ne seguono la dilatazione dei tempi (gli orologi in moto rallentano, Δt = γΔt₀) e la contrazione delle lunghezze, col fattore di Lorentz γ = 1/√(1−v²/c²). Massa ed energia sono legate da E = mc².",
      "Nella relatività ristretta la luce ha sempre la stessa velocità per tutti. Ne seguono la dilatazione dei tempi, per cui gli orologi in moto rallentano, e la contrazione delle lunghezze, col fattore di Lorentz. Massa ed energia sono legate da E uguale emme ci quadro.",
      "Secondo la relatività ristretta, un orologio in moto rispetto a noi:", "rallenta (dilatazione dei tempi)", "accelera", "resta sincrono", 0),

    // ───────────────────────── MATEMATICA (28) ─────────────────────────
    U("math_pitagora_l1", "Matematica — Geometria", "Teorema di Pitagora & Distanza", "platonic",
      "In un triangolo rettangolo il quadrato dell'ipotenusa è uguale alla somma dei quadrati dei cateti: a² + b² = c². Generalizza alla distanza euclidea tra punti e, in dimensione n, alla norma di un vettore. È il fondamento della geometria metrica.",
      "Il teorema di Pitagora dice che in un triangolo rettangolo il quadrato dell'ipotenusa è uguale alla somma dei quadrati dei cateti. Generalizza alla distanza fra due punti nel piano e nello spazio.",
      "In un triangolo rettangolo con cateti 3 e 4, l'ipotenusa vale:", "5", "6", "7", 0),
    U("math_trigonometria_l1", "Matematica — Trigonometria", "Funzioni Goniometriche & Identità Fondamentale", "rose",
      "Seno e coseno sono le coordinate di un punto sulla circonferenza unitaria; vale l'identità sin²θ + cos²θ = 1. Sono periodiche (2π) e descrivono oscillazioni e rotazioni. La tangente è sin/cos. Le formule di addizione generano le altre identità.",
      "Seno e coseno sono le coordinate di un punto sul cerchio unitario, e vale l'identità seno quadro più coseno quadro uguale uno. Sono funzioni periodiche che descrivono oscillazioni e rotazioni.",
      "L'identità goniometrica fondamentale afferma che sin²θ + cos²θ =", "1", "0", "2θ", 0),
    U("math_esp_log_l1", "Matematica — Analisi", "Funzione Esponenziale & Logaritmo", "mathsurf",
      "L'esponenziale eˣ è l'unica funzione uguale alla propria derivata; descrive crescite e decadimenti (interesse composto, radioattività). Il logaritmo è la sua inversa: log(ab)=log a+log b. La base e ≈ 2,718 rende naturale il calcolo differenziale.",
      "La funzione esponenziale e alla ics è uguale alla propria derivata e descrive crescite e decadimenti. Il logaritmo è la sua funzione inversa e trasforma i prodotti in somme.",
      "La funzione esponenziale eˣ ha la proprietà che la sua derivata è:", "uguale a sé stessa", "nulla", "costante", 0),
    U("math_limiti_l1", "Matematica — Analisi", "Limiti & Continuità", "mathsurf",
      "Il limite descrive il valore a cui tende una funzione avvicinandosi a un punto. Una funzione è continua se il limite coincide col valore della funzione. I limiti fondano derivata e integrale e permettono di trattare gli infiniti e le forme indeterminate (con de l'Hôpital).",
      "Il limite è il valore a cui tende una funzione quando la variabile si avvicina a un punto. Una funzione è continua se il limite coincide con il valore nel punto. I limiti sono la base di derivate e integrali.",
      "Una funzione è continua in un punto se:", "il limite coincide col valore della funzione", "la derivata è nulla", "è sempre crescente", 0),
    U("math_derivata_l1", "Matematica — Analisi", "Derivata, Pendenza & Ottimizzazione", "mathsurf",
      "La derivata è il limite del rapporto incrementale: misura la pendenza della tangente e la velocità di variazione. Dove si annulla ci sono punti stazionari (massimi, minimi, flessi). È lo strumento centrale dell'ottimizzazione e della cinematica (v = dx/dt).",
      "La derivata è la pendenza della retta tangente e misura quanto velocemente cambia una funzione. Dove la derivata si annulla ci sono massimi, minimi o flessi: è lo strumento dell'ottimizzazione.",
      "Nei punti di massimo o minimo di una funzione derivabile, la derivata prima:", "si annulla", "è massima", "non esiste mai", 0),
    U("math_integrale_l1", "Matematica — Analisi", "Integrale Definito & Area sotto la Curva", "mathsurf",
      "L'integrale definito è il limite delle somme di Riemann e misura l'area con segno sotto una curva. Serve a calcolare aree, volumi, lavoro e valori medi. L'integrale indefinito è l'operazione inversa della derivata (primitiva).",
      "L'integrale definito misura l'area con segno sotto una curva, come limite di somme di rettangoli sempre più fini. Serve per aree, volumi e lavoro, ed è l'operazione inversa della derivata.",
      "L'integrale definito di una funzione positiva su un intervallo rappresenta:", "l'area sotto la curva", "la pendenza", "il valore massimo", 0),
    U("math_tfc_l1", "Matematica — Analisi", "Teorema Fondamentale del Calcolo", "mathsurf",
      "Il teorema fondamentale del calcolo collega derivata e integrale: l'integrale definito di f da a a b è F(b) − F(a), dove F è una primitiva di f. Derivazione e integrazione sono operazioni inverse. Unifica i due rami dell'analisi.",
      "Il teorema fondamentale del calcolo collega derivata e integrale: l'integrale definito è la differenza dei valori di una primitiva agli estremi. Derivare e integrare sono operazioni inverse.",
      "Il teorema fondamentale del calcolo afferma che derivazione e integrazione sono:", "operazioni inverse", "operazioni indipendenti", "sempre nulle", 0),
    U("math_taylor_l1", "Matematica — Analisi", "Serie di Taylor & Approssimazione Polinomiale", "mathsurf",
      "La serie di Taylor approssima una funzione regolare con un polinomio costruito dalle sue derivate in un punto: f(x) ≈ Σ fⁿ(a)(x−a)ⁿ/n!. Permette di calcolare eˣ, sin x, ecc., e di linearizzare problemi complessi vicino a un punto.",
      "La serie di Taylor approssima una funzione con un polinomio costruito dalle sue derivate in un punto. Più termini si aggiungono, migliore è l'approssimazione: così si calcolano esponenziali e funzioni goniometriche.",
      "La serie di Taylor approssima una funzione tramite:", "le sue derivate in un punto", "i suoi soli zeri", "il suo valore massimo", 0),
    U("math_fourier_l1", "Matematica — Analisi Armonica", "Serie di Fourier & Decomposizione Spettrale", "standing",
      "La serie di Fourier scompone una funzione periodica nella somma di seni e coseni di frequenze multiple (armoniche). I coefficienti misurano quanto pesa ciascuna frequenza. È alla base dell'elaborazione dei segnali, dell'acustica e della risoluzione di equazioni differenziali.",
      "La serie di Fourier scompone un segnale periodico nella somma di seni e coseni di frequenze multiple della fondamentale. I coefficienti dicono quanto pesa ciascuna armonica. È la base dell'elaborazione dei segnali.",
      "La serie di Fourier rappresenta una funzione periodica come somma di:", "seni e coseni (armoniche)", "sole rette", "soli esponenziali reali", 0),
    U("math_complessi_l1", "Matematica — Numeri Complessi", "Numeri Complessi & Formula di Eulero", "rose",
      "I numeri complessi z = a + bi (con i² = −1) estendono i reali e rendono risolubile ogni equazione polinomiale (teorema fondamentale dell'algebra). In forma polare z = r·e^(iθ); la formula di Eulero e^(iπ) + 1 = 0 lega e, i, π, 1 e 0.",
      "I numeri complessi estendono i reali aggiungendo l'unità immaginaria, il cui quadrato è meno uno. In forma polare si scrivono come modulo per esponenziale immaginario, e la formula di Eulero lega e, i greco, pi greco, uno e zero.",
      "Nell'insieme dei numeri complessi, l'unità immaginaria i soddisfa:", "i² = −1", "i² = 1", "i = 0", 0),
    U("math_edo_l1", "Matematica — Equazioni Differenziali", "Equazioni Differenziali & Dinamica", "phase",
      "Un'equazione differenziale lega una funzione alle sue derivate e descrive l'evoluzione di un sistema (crescita, oscillazioni, circuiti). La soluzione è una famiglia di funzioni; le condizioni iniziali ne fissano una. Il ritratto di fase ne mostra il comportamento qualitativo.",
      "Un'equazione differenziale lega una funzione alle sue derivate e descrive come un sistema evolve nel tempo. Le condizioni iniziali scelgono una soluzione precisa; il ritratto di fase ne mostra il comportamento.",
      "Le condizioni iniziali di un'equazione differenziale servono a:", "selezionare una soluzione precisa", "renderla lineare", "eliminare le derivate", 0),
    U("math_matrici_l1", "Matematica — Algebra Lineare", "Matrici, Determinante & Trasformazioni", "tesseract",
      "Una matrice rappresenta una trasformazione lineare. Il determinante misura come l'area/volume viene scalato: se è zero la trasformazione è degenere (non invertibile). Il prodotto di matrici compone trasformazioni; l'inversa le annulla.",
      "Una matrice rappresenta una trasformazione lineare dello spazio. Il determinante dice di quanto vengono scalati aree e volumi: se è zero la matrice non è invertibile. Moltiplicare matrici significa comporre trasformazioni.",
      "Una matrice quadrata è invertibile se e solo se il suo determinante è:", "diverso da zero", "uguale a zero", "negativo", 0),
    U("math_autovalori_l1", "Matematica — Algebra Lineare", "Autovalori & Autovettori", "drum",
      "Un autovettore di una matrice è una direzione che la trasformazione lascia invariata, scalandola di un fattore (l'autovalore): A·v = λ·v. Autovalori e autovettori descrivono modi di vibrazione, stabilità dei sistemi e la diagonalizzazione delle matrici.",
      "Un autovettore è una direzione che una trasformazione lascia invariata, allungandola o accorciandola di un fattore chiamato autovalore. Autovalori e autovettori descrivono i modi di vibrazione e la stabilità dei sistemi.",
      "Per un autovettore v di matrice A vale A·v = λ·v, dove λ (autovalore) rappresenta:", "il fattore di scala lungo quella direzione", "una rotazione di 90°", "sempre zero", 0),
    U("math_probabilita_l1", "Matematica — Probabilità", "Probabilità, Eventi & Teorema di Bayes", "gas",
      "La probabilità misura quanto è atteso un evento (tra 0 e 1). Per eventi indipendenti P(A∩B)=P(A)P(B). Il teorema di Bayes aggiorna la probabilità alla luce di nuove informazioni: P(A|B)=P(B|A)P(A)/P(B). È il fondamento dell'inferenza statistica.",
      "La probabilità misura quanto è atteso un evento, fra zero e uno. Per eventi indipendenti si moltiplicano le probabilità. Il teorema di Bayes aggiorna la probabilità quando arriva una nuova informazione.",
      "Per due eventi indipendenti A e B, la probabilità che accadano entrambi è:", "P(A)·P(B)", "P(A)+P(B)", "P(A)−P(B)", 0),
    U("math_gaussiana_l1", "Matematica — Statistica", "Distribuzione Normale (Gaussiana)", "mathsurf",
      "La distribuzione normale è la «campana» simmetrica definita da media μ e deviazione standard σ. Regola 68-95-99,7: entro 1, 2, 3 σ dalla media cade circa il 68%, 95% e 99,7% dei dati. Descrive errori di misura e molti fenomeni naturali.",
      "La distribuzione normale è la curva a campana, simmetrica, definita da media e deviazione standard. Circa il sessantotto per cento dei dati cade entro una deviazione standard dalla media, il novantacinque entro due.",
      "In una distribuzione normale, entro ±1 deviazione standard dalla media cade circa:", "il 68% dei dati", "il 100% dei dati", "il 20% dei dati", 0),
    U("math_tlc_l1", "Matematica — Statistica", "Teorema del Limite Centrale", "gas",
      "Il teorema del limite centrale afferma che la somma (o media) di molte variabili indipendenti, con qualunque distribuzione di partenza (a varianza finita), tende a una distribuzione normale al crescere del numero. Spiega l'ubiquità della gaussiana e fonda l'inferenza sui campioni.",
      "Il teorema del limite centrale dice che la media di tante variabili indipendenti tende alla distribuzione normale, qualunque sia la distribuzione di partenza. È il motivo per cui la curva a campana compare ovunque.",
      "Il teorema del limite centrale spiega perché la media di molti campioni tende a una distribuzione:", "normale (gaussiana)", "uniforme", "esponenziale", 0),
    U("math_primi_l1", "Matematica — Teoria dei Numeri", "Numeri Primi & Teorema Fondamentale dell'Aritmetica", "fibonacci",
      "I numeri primi (divisibili solo per 1 e sé stessi) sono i «mattoni» dei numeri: ogni intero > 1 si scrive in modo unico come prodotto di primi (teorema fondamentale dell'aritmetica). Sono infiniti (Euclide) e stanno alla base della crittografia moderna (RSA).",
      "I numeri primi sono divisibili solo per uno e per sé stessi, e ogni intero maggiore di uno si scompone in modo unico come loro prodotto. Sono infiniti, come dimostrò Euclide, e sono alla base della crittografia.",
      "Il teorema fondamentale dell'aritmetica afferma che ogni intero > 1:", "si scompone in modo unico in fattori primi", "è un numero primo", "è divisibile per 2", 0),
    U("math_induzione_l1", "Matematica — Logica & Dimostrazioni", "Principio di Induzione Matematica", "sierpinski",
      "L'induzione dimostra una proprietà per tutti i naturali: si prova il caso base (n=1) e il passo induttivo (se vale per n allora vale per n+1). Come una fila di tessere del domino, la validità si propaga a tutti i numeri. È essenziale per formule e algoritmi ricorsivi.",
      "Il principio di induzione dimostra una proprietà per tutti i numeri naturali: si verifica il caso base e poi si mostra che, se vale per enne, vale anche per enne più uno. Come un domino, la verità si propaga a tutti.",
      "Nell'induzione matematica, dopo il caso base si dimostra che:", "se vale per n allora vale per n+1", "vale per un solo numero", "non vale mai", 0),
    U("math_insiemi_l1", "Matematica — Logica & Insiemi", "Insiemi, Cardinalità & Infiniti di Cantor", "tesseract",
      "La teoria degli insiemi è il linguaggio di base della matematica. Cantor mostrò che esistono infiniti di «grandezza» diversa: i numeri naturali sono numerabili, i reali no (argomento diagonale). La cardinalità misura la grandezza di un insieme anche quando è infinito.",
      "La teoria degli insiemi è il linguaggio di base della matematica. Cantor dimostrò che esistono infiniti di grandezza diversa: i numeri naturali sono numerabili, i reali no, con il celebre argomento diagonale.",
      "Secondo Cantor, l'insieme dei numeri reali rispetto ai naturali è:", "un infinito più grande (non numerabile)", "dello stesso tipo", "finito", 0),
    U("math_noneuclidea_l1", "Matematica — Geometria", "Geometrie Non Euclidee & Curvatura", "torus",
      "Negando il quinto postulato di Euclide nascono geometrie coerenti: sferica (curvatura positiva, i triangoli hanno somma degli angoli > 180°) e iperbolica (curvatura negativa, < 180°). La curvatura dello spazio è centrale nella relatività generale.",
      "Negando il quinto postulato di Euclide nascono le geometrie non euclidee: sulla sfera i triangoli hanno angoli che sommano più di centottanta gradi, nella geometria iperbolica meno. La curvatura dello spazio è centrale nella relatività generale.",
      "Su una superficie sferica, la somma degli angoli di un triangolo è:", "maggiore di 180°", "esattamente 180°", "sempre 90°", 0),
    U("math_curvatura_l1", "Matematica — Geometria Differenziale", "Curvatura Gaussiana & Theorema Egregium", "torus",
      "La curvatura gaussiana misura quanto una superficie si incurva in un punto (prodotto delle curvature principali). Il Theorema Egregium di Gauss dice che è intrinseca: non cambia piegando senza stirare. Per questo una mappa piana della Terra deforma sempre le distanze.",
      "La curvatura gaussiana misura quanto una superficie si incurva in un punto. Il teorema egregio di Gauss dice che è intrinseca: non cambia se si piega senza stirare. Per questo una mappa piana della Terra deforma sempre qualcosa.",
      "Il Theorema Egregium di Gauss afferma che la curvatura gaussiana è:", "intrinseca (invariante per flessione senza stiramento)", "sempre nulla", "una proprietà del colore", 0),
    U("math_eulero_topo_l1", "Matematica — Topologia", "Caratteristica di Eulero & Invarianti Topologici", "platonic",
      "La caratteristica di Eulero χ = V − S + F è un invariante topologico: per ogni poliedro convesso (e per la sfera) vale 2, per il toro 0. Non cambia per deformazioni continue (senza tagli): distingue le superfici in base al numero di «buchi» (genere).",
      "La caratteristica di Eulero è vertici meno spigoli più facce, e per i poliedri convessi e la sfera vale sempre due. È un invariante topologico: non cambia deformando con continuità, e distingue le superfici dal numero di buchi.",
      "La caratteristica di Eulero V−S+F per un poliedro convesso (sfera) vale:", "2", "0", "1", 0),
    U("math_grafi_l1", "Matematica — Teoria dei Grafi", "Grafi, Cammini & Ponti di Königsberg", "tesseract",
      "Un grafo è un insieme di nodi collegati da archi. Eulero risolse il problema dei ponti di Königsberg: un cammino che percorre ogni arco una sola volta esiste solo se al più due nodi hanno grado dispari. La teoria dei grafi modella reti, mappe e algoritmi.",
      "Un grafo è fatto di nodi collegati da archi. Eulero dimostrò, col problema dei ponti di Königsberg, che un percorso che usa ogni arco una sola volta esiste solo se al più due nodi hanno un numero dispari di collegamenti.",
      "Un cammino euleriano (ogni arco una sola volta) esiste se i nodi di grado dispari sono:", "al più due", "almeno quattro", "tutti", 0),
    U("math_frattali_l1", "Matematica — Frattali", "Insieme di Mandelbrot & Autosimilarità", "logistic",
      "L'insieme di Mandelbrot è il luogo dei c per cui la successione zₙ₊₁ = zₙ² + c (da z₀=0) resta limitata. Ha un bordo frattale infinitamente dettagliato e autosimile. I frattali descrivono coste, nuvole e strutture naturali con dimensione non intera.",
      "L'insieme di Mandelbrot raccoglie i valori per cui una semplice successione quadratica resta limitata. Il suo bordo è un frattale infinitamente dettagliato e autosimile. I frattali descrivono coste, nuvole e tante forme naturali.",
      "Il bordo dell'insieme di Mandelbrot è:", "un frattale autosimile infinitamente dettagliato", "un cerchio perfetto", "un segmento", 0),
    U("math_caos_l1", "Matematica — Sistemi Dinamici", "Caos Deterministico & Sensibilità alle Condizioni Iniziali", "lorenz",
      "Un sistema caotico è deterministico ma imprevedibile a lungo termine per l'estrema sensibilità alle condizioni iniziali («effetto farfalla»): differenze minime si amplificano esponenzialmente. L'attrattore di Lorenz e la mappa logistica ne sono esempi. Limita la previsione meteo.",
      "Un sistema caotico segue leggi precise ma è imprevedibile a lungo termine, perché piccolissime differenze iniziali crescono in fretta: è l'effetto farfalla. L'attrattore di Lorenz ne è l'esempio classico, e limita le previsioni del tempo.",
      "Nel caos deterministico, piccole differenze nelle condizioni iniziali:", "si amplificano esponenzialmente (effetto farfalla)", "spariscono subito", "non contano", 0),
    U("math_aurea_l1", "Matematica — Teoria dei Numeri", "Sezione Aurea & Successione di Fibonacci", "fibonacci",
      "La successione di Fibonacci (1,1,2,3,5,8,…), in cui ogni termine è la somma dei due precedenti, ha il rapporto tra termini consecutivi che tende alla sezione aurea φ = (1+√5)/2 ≈ 1,618. φ compare in fillotassi, arte e architettura ed è il numero «più irrazionale».",
      "Nella successione di Fibonacci ogni numero è la somma dei due precedenti, e il rapporto fra termini consecutivi tende alla sezione aurea, circa uno virgola sei uno otto. Compare nelle piante, nell'arte e nell'architettura.",
      "Il rapporto fra termini consecutivi di Fibonacci tende a:", "la sezione aurea φ ≈ 1,618", "il numero π", "il numero 2", 0),
    U("math_combinatoria_l1", "Matematica — Combinatoria", "Permutazioni, Combinazioni & Fattoriale", "sierpinski",
      "La combinatoria conta le disposizioni: le permutazioni di n oggetti sono n!, le combinazioni di k su n sono C(n,k)=n!/(k!(n−k)!) (coefficiente binomiale, triangolo di Tartaglia). Distingue se conta l'ordine (disposizioni) o no (combinazioni).",
      "La combinatoria conta i modi di disporre o scegliere oggetti. Le permutazioni di enne oggetti sono enne fattoriale; le combinazioni di kappa su enne usano il coefficiente binomiale. Conta se l'ordine è importante oppure no.",
      "Il numero di modi di ordinare n oggetti distinti (permutazioni) è:", "n! (n fattoriale)", "n²", "2n", 0),
    U("math_integrali_multipli_l1", "Matematica — Analisi", "Integrali Multipli, Volumi & Superfici di Rotazione", "catenoid",
      "Gli integrali doppi e tripli estendono l'integrazione a regioni del piano e dello spazio, calcolando aree, volumi e masse. I solidi di rotazione hanno volume dato dal metodo dei dischi/gusci (es. π∫y²dx). Le coordinate polari, cilindriche e sferiche semplificano il calcolo.",
      "Gli integrali doppi e tripli estendono l'integrazione a regioni del piano e dello spazio, per calcolare aree, volumi e masse. I solidi di rotazione si calcolano col metodo dei dischi, e le coordinate polari o sferiche semplificano i conti.",
      "Un integrale triplo su una regione dello spazio serve tipicamente a calcolare:", "un volume (o una massa)", "una sola lunghezza", "una pendenza", 0)
  ];

  BIOSPEC_TOPICS = BIOSPEC_TOPICS.concat(CAT_LOTTI);

  // ============================================================================
  // 2. STATO VOCE LOCALE + PONTE ALLA VOCE DELL'APP (nessun secondo motore)
  // ============================================================================
  var S3 = { speaking: false };

  function parla3d(testo) {
    S3.speaking = true;
    try {
      var L = globale.BSISpectraLive;
      if (L && typeof L.parla === "function") {
        L.parla(testo, function () { S3.speaking = false; });
      } else {
        // Nessun motore vocale disponibile: non parliamo (niente speechSynthesis «pirata»).
        // La tela resta in auto-orbita; segniamo solo un breve impulso di reattività.
        S3.speaking = false;
      }
    } catch (e) {
      S3.speaking = false;
    }
  }

  function fermaVoce() {
    try {
      var L = globale.BSISpectraLive;
      if (L && typeof L.taci === "function") L.taci();
    } catch (e) {}
    S3.speaking = false;
  }

  // ============================================================================
  // 3. MOTORE 3D INTERATTIVO (Camera Orbitale + Zoom + 5 Modalità) — tela 2D
  // ============================================================================
  function Spectra3DEngine(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mode = "orbital"; // orbital|wave3d|cosmic|pes3d|spectrum3d|wormhole3d|lattice|emwave|mathsurf|dorbital|vsepr|benzene|kepler|dipole|interf|lorenz|torus|mobius|fullerene|dna|diamond|pendulum|efield|gas|fibonacci|knot|helicoid|graphene|hbond|moorbital|standing|solenoid|bohr|sierpinski|platonic|drum|packing|micelle|helixprot|projectile|doppler|galaxy|phase|rose|catenoid|klein|tesseract|logistic
    this.time = 0;
    this.curvature = 1.15; // Spaziotempo/Wormhole: profondità del pozzo e raggio della gola (throat)

    // Camera orbitale 3D controllabile con drag (dito/mouse) e zoom (rotellina)
    this.yaw = 0.65;
    this.pitch = 0.42;
    this.zoom = 1.0;
    this.autoOrbit = true;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.yawVel = 0;   // inerzia della camera: dopo il trascinamento la vista continua e rallenta
    this.pitchVel = 0;

    // Cielo di sfondo: ~160 stelle su un guscio lontano, proiettate con la stessa camera.
    // Danno PARALLASSE e profondità reale: ruotano insieme alla scena ma più lontane.
    this.stars = [];
    var ss = 2654435761 >>> 0;
    var rnd = function () { ss = (ss * 1664525 + 1013904223) >>> 0; return ss / 4294967296; };
    for (var sI = 0; sI < 160; sI++) {
      var uu = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.sqrt(1 - uu * uu), rad = 3.7 + rnd() * 1.9;
      this.stars.push({ x: rad * rr * Math.cos(th), y: rad * rr * Math.sin(th), z: rad * uu, b: 0.25 + 0.75 * rnd() * rnd(), tw: rnd() * 6.283 });
    }

    // Griglia 2D->3D per equazione d'onda smorzata (30x30)
    this.n = 30;
    var mk = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(new Float32Array(n)); return a; };
    this.u = mk(this.n);
    this.uPrev = mk(this.n);
    this.uNext = mk(this.n);
    this.pulseWave(15, 15, 2.4);

    // Particelle 3D per flusso cosmico / risonanza a getti & scie
    this.particles = [];
    for (var k = 0; k < 190; k++) {
      this.particles.push({
        angle: (k / 190) * Math.PI * 2,
        radius: 0.15 + (k % 17) * 0.085,
        z: ((k % 29) / 29 - 0.5) * 2.2,
        speed: 0.012 + (k % 7) * 0.003,
        phase: (k / 190) * Math.PI * 2 // usato dalla modalità Spaziotempo/Wormhole per il transito lungo la gola
      });
    }

    this.bindCameraControls();
  }

  Spectra3DEngine.prototype.bindCameraControls = function () {
    var self = this, cv = this.canvas;
    // Tutto scoped alla tela (pointer capture): nessun ascoltatore su window/document.
    cv.addEventListener("pointerdown", function (e) {
      self.dragging = true;
      self.autoOrbit = false;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    });
    cv.addEventListener("pointermove", function (e) {
      if (!self.dragging) return;
      var dx = e.clientX - self.lastX, dy = e.clientY - self.lastY;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      self.yaw += dx * 0.01;
      self.pitch = Math.max(-1.35, Math.min(1.35, self.pitch + dy * 0.01));
      self.yawVel = dx * 0.01;
      self.pitchVel = dy * 0.01;
    });
    var su = function (e) {
      self.dragging = false;
      try { if (e && e.pointerId != null) cv.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    cv.addEventListener("pointerup", su);
    cv.addEventListener("pointercancel", su);
    cv.addEventListener("pointerleave", function () { /* con capture il drag continua comunque */ });
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      self.zoom = Math.max(0.55, Math.min(2.1, self.zoom - e.deltaY * 0.001));
    }, { passive: false });
  };

  Spectra3DEngine.prototype.pulseWave = function (cx, cy, amp) {
    cx = cx == null ? 15 : cx; cy = cy == null ? 15 : cy; amp = amp == null ? 2.2 : amp;
    for (var i = 1; i < this.n - 1; i++) {
      for (var j = 1; j < this.n - 1; j++) {
        var d2 = (i - cx) * (i - cx) + (j - cy) * (j - cy);
        this.u[i][j] += amp * Math.exp(-d2 / 6.0);
      }
    }
  };

  Spectra3DEngine.prototype.stepWave = function () {
    var n = this.n, c2 = 0.23, damping = 0.992, i, j;
    for (i = 1; i < n - 1; i++) {
      for (j = 1; j < n - 1; j++) {
        var lap = this.u[i + 1][j] + this.u[i - 1][j] + this.u[i][j + 1] + this.u[i][j - 1] - 4 * this.u[i][j];
        this.uNext[i][j] = (2 * this.u[i][j] - this.uPrev[i][j] + c2 * lap) * damping;
      }
    }
    for (i = 0; i < n; i++) {
      this.uPrev[i].set(this.u[i]);
      this.u[i].set(this.uNext[i]);
    }
  };

  Spectra3DEngine.prototype.project3D = function (x, y, z, w, h, baseScale) {
    var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    var cx = Math.cos(this.pitch), sx = Math.sin(this.pitch);
    var x1 = x * cy - z * sy;
    var z1 = x * sy + z * cy;
    var y2 = y * cx - z1 * sx;
    var z2 = y * sx + z1 * cx;
    var camDist = 4.4;
    var persp = camDist / Math.max(1.2, camDist + z2);
    var s = baseScale * this.zoom * persp;
    return { px: w * 0.5 + x1 * s, py: h * 0.52 + y2 * s, depth: z2, persp: persp };
  };

  Spectra3DEngine.prototype.setMode = function (mode) {
    this.mode = mode;
    this.autoOrbit = true;
    if (mode === "wave3d") {
      this.pulseWave(7 + Math.floor(Math.random() * 16), 7 + Math.floor(Math.random() * 16), 2.3);
    }
  };

  // Un passo di animazione: lo chiama il motore comune BSIFisica.anima(dt in secondi).
  Spectra3DEngine.prototype.passo = function (dt) {
    var dpr = (globale.BSIRisoluzione ? globale.BSIRisoluzione.dpr() : Math.min(2, globale.devicePixelRatio || 1));
    var rect = this.canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      var tw = Math.round(rect.width * dpr), th = Math.round(rect.height * dpr);
      if (this.canvas.width !== tw || this.canvas.height !== th) {
        this.canvas.width = tw;
        this.canvas.height = th;
      }
    }
    var w = this.canvas.width, h = this.canvas.height, ctx = this.ctx;
    if (!w || !h) return;

    // Fattore per rendere gli incrementi (nati a 60 fps) indipendenti dai fotogrammi.
    var k = dt > 0 ? Math.min(3, dt * 60) : 1;

    // Modulazione reattiva alla voce di Spectra (stato locale, nessun effetto globale)
    var lvl = S3.speaking ? 0.55 + 0.45 * Math.sin(this.time * 10.0) : 0.08;

    ctx.fillStyle = "rgba(4, 9, 20, 0.28)";
    ctx.fillRect(0, 0, w, h);

    this.time += (0.024 + lvl * 0.015) * k;
    if (this.autoOrbit) this.yaw += (0.007 + lvl * 0.008) * k;
    else if (!this.dragging && (Math.abs(this.yawVel) > 1e-4 || Math.abs(this.pitchVel) > 1e-4)) {
      // inerzia: la vista continua dopo il trascinamento e rallenta dolcemente
      this.yaw += this.yawVel * k;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch + this.pitchVel * k));
      var fren = Math.pow(0.92, k);
      this.yawVel *= fren; this.pitchVel *= fren;
    }
    if (S3.speaking && Math.random() < 0.07 * k) {
      this.pulseWave(8 + Math.floor(Math.random() * 14), 8 + Math.floor(Math.random() * 14), 0.75);
    }

    // Bagliore additivo (bloom): dove i punti/le linee luminose si sovrappongono la luce si
    // somma, come in una vera resa a lunga esposizione. Il fondo con scia resta normale.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    this.drawStarfield(ctx, w, h, lvl);   // cielo di fondo con parallasse: profondità reale dietro ogni modalità
    if (this.mode === "wormhole3d") this.drawWormholeSpacetime3D(ctx, w, h, lvl);
    else if (this.mode === "lattice") this.drawLattice3D(ctx, w, h, lvl);
    else if (this.mode === "emwave") this.drawEMWave3D(ctx, w, h, lvl);
    else if (this.mode === "mathsurf") this.drawMathSurf3D(ctx, w, h, lvl);
    else if (this.mode === "dorbital") this.drawDOrbital3D(ctx, w, h, lvl);
    else if (this.mode === "vsepr") this.drawVSEPR3D(ctx, w, h, lvl);
    else if (this.mode === "benzene") this.drawBenzene3D(ctx, w, h, lvl);
    else if (this.mode === "kepler") this.drawKepler3D(ctx, w, h, lvl);
    else if (this.mode === "dipole") this.drawDipole3D(ctx, w, h, lvl);
    else if (this.mode === "interf") this.drawInterference3D(ctx, w, h, lvl);
    else if (this.mode === "lorenz") this.drawLorenz3D(ctx, w, h, lvl);
    else if (this.mode === "torus") this.drawTorus3D(ctx, w, h, lvl);
    else if (this.mode === "mobius") this.drawMobius3D(ctx, w, h, lvl);
    else if (this.mode === "fullerene") this.drawFullerene3D(ctx, w, h, lvl);
    else if (this.mode === "dna") this.drawDNA3D(ctx, w, h, lvl);
    else if (this.mode === "diamond") this.drawDiamond3D(ctx, w, h, lvl);
    else if (this.mode === "pendulum") this.drawPendulumWave3D(ctx, w, h, lvl);
    else if (this.mode === "efield") this.drawEField3D(ctx, w, h, lvl);
    else if (this.mode === "gas") this.drawKineticGas3D(ctx, w, h, lvl);
    else if (this.mode === "fibonacci") this.drawFibonacci3D(ctx, w, h, lvl);
    else if (this.mode === "knot") this.drawKnot3D(ctx, w, h, lvl);
    else if (this.mode === "helicoid") this.drawHelicoid3D(ctx, w, h, lvl);
    else if (this.mode === "graphene") this.drawGraphene3D(ctx, w, h, lvl);
    else if (this.mode === "hbond") this.drawHBond3D(ctx, w, h, lvl);
    else if (this.mode === "moorbital") this.drawMOrbital3D(ctx, w, h, lvl);
    else if (this.mode === "standing") this.drawStanding3D(ctx, w, h, lvl);
    else if (this.mode === "solenoid") this.drawSolenoid3D(ctx, w, h, lvl);
    else if (this.mode === "bohr") this.drawBohr3D(ctx, w, h, lvl);
    else if (this.mode === "sierpinski") this.drawSierpinski3D(ctx, w, h, lvl);
    else if (this.mode === "platonic") this.drawPlatonic3D(ctx, w, h, lvl);
    else if (this.mode === "drum") this.drawDrum3D(ctx, w, h, lvl);
    else if (this.mode === "packing") this.drawPacking3D(ctx, w, h, lvl);
    else if (this.mode === "micelle") this.drawMicelle3D(ctx, w, h, lvl);
    else if (this.mode === "helixprot") this.drawHelixProt3D(ctx, w, h, lvl);
    else if (this.mode === "projectile") this.drawProjectile3D(ctx, w, h, lvl);
    else if (this.mode === "doppler") this.drawDoppler3D(ctx, w, h, lvl);
    else if (this.mode === "galaxy") this.drawGalaxy3D(ctx, w, h, lvl);
    else if (this.mode === "phase") this.drawPhase3D(ctx, w, h, lvl);
    else if (this.mode === "rose") this.drawRose3D(ctx, w, h, lvl);
    else if (this.mode === "catenoid") this.drawCatenoid3D(ctx, w, h, lvl);
    else if (this.mode === "klein") this.drawKlein3D(ctx, w, h, lvl);
    else if (this.mode === "tesseract") this.drawTesseract3D(ctx, w, h, lvl);
    else if (this.mode === "logistic") this.drawLogistic3D(ctx, w, h, lvl);
    else if (this.mode === "orbital") this.drawOrbital3D(ctx, w, h, lvl);
    else if (this.mode === "wave3d") { this.stepWave(); this.drawWave3D(ctx, w, h, lvl); }
    else if (this.mode === "cosmic") this.drawCosmicJets3D(ctx, w, h, lvl);
    else if (this.mode === "pes3d") this.drawPES3D(ctx, w, h, lvl);
    else this.drawSpectrum3D(ctx, w, h, lvl);
    ctx.restore();
  };

  // Cielo di fondo con parallasse: le stelle lontane, proiettate con la stessa camera,
  // ruotano insieme alla scena ma appaiono più piccole e più vicine al centro — l'occhio
  // legge la profondità come in un vero cielo notturno. Scintillio leggero per vivacità.
  Spectra3DEngine.prototype.drawStarfield = function (ctx, w, h, lvl) {
    var base = Math.min(w, h) * 0.16;
    for (var i = 0; i < this.stars.length; i++) {
      var st = this.stars[i], p = this.project3D(st.x, st.y, st.z, w, h, base);
      if (p.persp <= 0.05) continue;
      var tw = 0.65 + 0.35 * Math.sin(this.time * 1.8 + st.tw);
      var a = Math.min(0.6, st.b * p.persp * tw * (0.7 + lvl));
      var R = (0.45 + 0.85 * p.persp) * Math.max(1, w / 560);
      var gr = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, R * 3);
      gr.addColorStop(0, "rgba(205,222,255," + a.toFixed(3) + ")");
      gr.addColorStop(0.5, "rgba(120,150,230," + (a * 0.4).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(30,45,110,0)");
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(p.px, p.py, R * 3, 0, Math.PI * 2); ctx.fill();
    }
  };

  // Luce di un punto 3D: un piccolo alone radiale (glow) la cui brillantezza cresce con la
  // vicinanza (persp) e con la voce. Dà profondità e un aspetto più «reale» alle sfere di luce.
  Spectra3DEngine.prototype.lume = function (ctx, px, py, rad, col, persp, lvl) {
    var R = rad * (1.6 + 0.8 * persp);
    var gr = ctx.createRadialGradient(px, py, 0, px, py, R);
    gr.addColorStop(0, col.replace("ALPHA", (0.95 * (0.5 + 0.5 * persp)).toFixed(3)));
    gr.addColorStop(0.45, col.replace("ALPHA", (0.35 * (0.4 + 0.6 * persp)).toFixed(3)));
    gr.addColorStop(1, col.replace("ALPHA", "0"));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.fill();
  };

  // Modalità Spaziotempo / Wormhole 3D: metrica curva a imbuto con gola di strozzamento
  // (throat), geodetiche (anelli + meridiani) e particelle relativistiche che accelerano verso
  // la gola e cambiano colore. La curvatura è regolabile (cursore) e tutto reagisce al livello
  // vocale di Spectra; il bloom additivo del motore trasforma gli anelli in scie luminose,
  // come il lensing di una vera lente gravitazionale.
  Spectra3DEngine.prototype.drawWormholeSpacetime3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    var throat = (0.28 + 0.08 * Math.sin(this.time * 2.1)) * (1 + lvl * 0.22);
    var k = this.curvature * (1 + lvl * 0.25);
    var rings = 14, segs = 28, rIdx, sIdx;

    // Profilo del pozzo (imbuto di Flamm): y(u) decresce esponenzialmente con la curvatura k.
    var self = this;
    var depthAt = function (u) { return (0.85 * Math.exp(-u * 2.6 * k) - 0.15) * (1 + lvl * 0.12); };

    // Anelli (paralleli) della superficie curva: i primi tre, vicino alla gola, in arancio caldo.
    for (rIdx = 0; rIdx < rings; rIdx++) {
      var u = rIdx / (rings - 1);
      var rad = throat + u * 1.15;
      var y0 = depthAt(u);
      ctx.beginPath();
      for (sIdx = 0; sIdx <= segs; sIdx++) {
        var theta = (sIdx / segs) * Math.PI * 2;
        var ripple = 0.04 * Math.sin(4 * theta + self.time * 2.5) * u;
        var x = (rad + ripple) * Math.cos(theta);
        var z = (rad + ripple) * Math.sin(theta);
        var y = y0 + 0.04 * Math.cos(3 * theta - self.time);
        var p = this.project3D(x, y, z, w, h, scale);
        if (sIdx === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = rIdx < 3 ? "rgba(251, 146, 60, 0.88)" : "rgba(56, 189, 248, 0.6)";
      ctx.lineWidth = rIdx < 3 ? 1.5 : 1.0;
      ctx.stroke();
    }

    // Meridiani (geodetiche) che scendono nella gola, in viola, lentamente rotanti.
    for (var mI = 0; mI < 12; mI++) {
      var thetaM = (mI / 12) * Math.PI * 2 + this.time * 0.25;
      ctx.beginPath();
      for (rIdx = 0; rIdx < rings; rIdx++) {
        var uu = rIdx / (rings - 1);
        var radM = throat + uu * 1.15;
        var p2 = this.project3D(radM * Math.cos(thetaM), depthAt(uu), radM * Math.sin(thetaM), w, h, scale);
        if (rIdx === 0) ctx.moveTo(p2.px, p2.py); else ctx.lineTo(p2.px, p2.py);
      }
      ctx.strokeStyle = "rgba(167, 139, 250, 0.42)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Particelle relativistiche in transito: accelerano verso la gola (u→0) e virano al caldo.
    for (var i = 0; i < this.particles.length; i++) {
      var pt = this.particles[i];
      pt.phase = (pt.phase + 0.015 * (1 + lvl * 1.5)) % (Math.PI * 2);
      var up = Math.abs(Math.sin(pt.phase * 0.5));
      var radP = throat + up * 1.1;
      var yP = depthAt(up) - 0.05;
      var xP = radP * Math.cos(pt.phase * 2.0 + pt.angle);
      var zP = radP * Math.sin(pt.phase * 2.0 + pt.angle);
      var pp = this.project3D(xP, yP, zP, w, h, scale);
      var col = up < 0.25 ? "rgba(253, 186, 116, ALPHA)" : "rgba(125, 211, 252, ALPHA)";
      this.lume(ctx, pp.px, pp.py, Math.max(1.0, (1.6 + lvl) * pp.persp), col, pp.persp, lvl);
    }
  };

  // CHIMICA — Reticolo cristallino ionico (salgemma NaCl / FCC): 3×3×3 ioni alternati
  // (cloruro grande e caldo, sodio piccolo e freddo) che vibrano termicamente attorno
  // all'equilibrio, con legami ai primi vicini. L'ampiezza della vibrazione segue la voce.
  Spectra3DEngine.prototype.drawLattice3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3;
    var sp = 0.62, amp = 0.05 * (0.4 + lvl * 1.6), t = this.time, ions = [], ix, iy, iz;
    for (ix = -1; ix <= 1; ix++) {
      for (iy = -1; iy <= 1; iy++) {
        for (iz = -1; iz <= 1; iz++) {
          var ph = ix * 12.9 + iy * 7.3 + iz * 3.1;
          var x = ix * sp + amp * Math.sin(t * 3.0 + ph);
          var y = iy * sp + amp * Math.sin(t * 3.0 + ph + 2.1);
          var z = iz * sp + amp * Math.sin(t * 3.0 + ph + 4.2);
          ions.push({ ix: ix, iy: iy, iz: iz, p: this.project3D(x, y, z, w, h, scale), cl: (((ix + iy + iz) & 1) === 0) });
        }
      }
    }
    // Legami ai primi vicini (indici che differiscono di 1 su un solo asse)
    ctx.strokeStyle = "rgba(148,163,184,0.32)"; ctx.lineWidth = 1.0;
    for (var a = 0; a < ions.length; a++) {
      for (var b2 = a + 1; b2 < ions.length; b2++) {
        var A = ions[a], B = ions[b2];
        if (Math.abs(A.ix - B.ix) + Math.abs(A.iy - B.iy) + Math.abs(A.iz - B.iz) === 1) {
          ctx.beginPath(); ctx.moveTo(A.p.px, A.p.py); ctx.lineTo(B.p.px, B.p.py); ctx.stroke();
        }
      }
    }
    ions.sort(function (u, v) { return v.p.depth - u.p.depth; });
    for (var i = 0; i < ions.length; i++) {
      var io = ions[i];
      var col = io.cl ? "rgba(253, 186, 116, ALPHA)" : "rgba(96, 165, 250, ALPHA)";
      var rad = (io.cl ? 3.4 : 2.1) * io.p.persp * (1 + lvl * 0.2);
      this.lume(ctx, io.p.px, io.p.py, Math.max(1.2, rad), col, io.p.persp, lvl);
    }
  };

  // FISICA — Onda elettromagnetica trasversale: propagazione lungo x, campo elettrico E
  // (ciano) sull'asse verticale y, campo magnetico B (arancio) in profondità z, in fase e
  // ortogonali. Vettori campionati lungo il raggio; ampiezza reattiva alla voce.
  Spectra3DEngine.prototype.drawEMWave3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32;
    var amp = 0.55 * (1 + lvl * 0.5), kx = 3.2, wT = this.time * 2.4, i, p;
    // Asse di propagazione
    var a0 = this.project3D(-1.35, 0, 0, w, h, scale), a1 = this.project3D(1.35, 0, 0, w, h, scale);
    ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(a0.px, a0.py); ctx.lineTo(a1.px, a1.py); ctx.stroke();
    // Campo E (verticale) — ciano
    ctx.strokeStyle = "rgba(56,189,248,0.92)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i <= 80; i++) {
      var xe = -1.3 + (i / 80) * 2.6;
      p = this.project3D(xe, amp * Math.sin(kx * xe * Math.PI - wT), 0, w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    // Campo B (profondità) — arancio
    ctx.strokeStyle = "rgba(251,146,60,0.92)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i <= 80; i++) {
      var xb = -1.3 + (i / 80) * 2.6;
      p = this.project3D(xb, 0, amp * Math.sin(kx * xb * Math.PI - wT), w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    // Vettori (stem) campionati su E e B
    for (i = 0; i <= 16; i++) {
      var xs = -1.3 + (i / 16) * 2.6;
      var val = amp * Math.sin(kx * xs * Math.PI - wT);
      var p0 = this.project3D(xs, 0, 0, w, h, scale);
      var pe = this.project3D(xs, val, 0, w, h, scale);
      var pb = this.project3D(xs, 0, val, w, h, scale);
      ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(p0.px, p0.py); ctx.lineTo(pe.px, pe.py); ctx.stroke();
      ctx.strokeStyle = "rgba(251,146,60,0.45)";
      ctx.beginPath(); ctx.moveTo(p0.px, p0.py); ctx.lineTo(pb.px, pb.py); ctx.stroke();
      this.lume(ctx, pe.px, pe.py, 1.5 * pe.persp, "rgba(125,211,252,ALPHA)", pe.persp, lvl);
      this.lume(ctx, pb.px, pb.py, 1.5 * pb.persp, "rgba(253,186,116,ALPHA)", pb.persp, lvl);
    }
  };

  // MATEMATICA — Superficie z = f(x,y) con punto di sella: paraboloide iperbolico x²−y²
  // reso come maglia (linee lungo x e lungo y). Nell'origine il gradiente è nullo ma la
  // Hessiana è indefinita: punto di sella, evidenziato con un lume giallo.
  Spectra3DEngine.prototype.drawMathSurf3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, N = 16, i, j, p;
    var osc = 0.55 * (0.7 + 0.3 * Math.sin(this.time * 1.2)) * (1 + lvl * 0.3);
    var f = function (x, y) { return (x * x - y * y) * osc; };
    ctx.lineWidth = 1.1;
    for (j = 0; j <= N; j++) {
      var yv = (j / N) * 2 - 1;
      ctx.beginPath();
      for (i = 0; i <= N; i++) {
        var xv = (i / N) * 2 - 1;
        p = this.project3D(xv * 1.25, -f(xv, yv), yv * 1.25, w, h, scale);
        if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(96,165,250,0.5)"; ctx.stroke();
    }
    for (i = 0; i <= N; i++) {
      var xv2 = (i / N) * 2 - 1;
      ctx.beginPath();
      for (j = 0; j <= N; j++) {
        var yv2 = (j / N) * 2 - 1;
        p = this.project3D(xv2 * 1.25, -f(xv2, yv2), yv2 * 1.25, w, h, scale);
        if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(52,211,153,0.42)"; ctx.stroke();
    }
    var ps = this.project3D(0, 0, 0, w, h, scale);
    this.lume(ctx, ps.px, ps.py, 3.2 * ps.persp, "rgba(253,224,71,ALPHA)", ps.persp, 0.8 + lvl);
  };

  // CHIMICA — Orbitale atomico d_z²: due lobi lungo l'asse verticale e un anello (toro)
  // equatoriale di segno opposto della funzione d'onda, resi come nuvola di punti luminosi
  // (azzurro = lobo positivo, arancio = anello negativo). «Respira» con la voce.
  Spectra3DEngine.prototype.drawDOrbital3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, total = 300, pts = [], i;
    var breathe = 1 + lvl * 0.25 + 0.05 * Math.sin(this.time * 1.6);
    for (i = 0; i < total; i++) {
      var phi = (i * 0.61803398875) * Math.PI * 2, t = i / total, x, y, z, sign;
      if (i % 2 === 0) {
        var u = t * 2 - 1;                  // -1..1 lungo l'asse verticale
        var rr = 0.34 * (1 - u * u);        // raggio del lobo (fuso)
        x = rr * Math.cos(phi); z = rr * Math.sin(phi); y = u * 1.05; sign = 1;
      } else {
        var ringR = 0.62 + 0.12 * Math.cos(this.time + i);
        x = ringR * Math.cos(phi); z = ringR * Math.sin(phi);
        y = 0.13 * Math.sin(this.time + i); sign = -1;
      }
      pts.push({ p: this.project3D(x * breathe, y * breathe, z * breathe, w, h, scale), sign: sign });
    }
    pts.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < pts.length; i++) {
      var it = pts[i];
      var col = it.sign >= 0 ? "rgba(96, 165, 250, ALPHA)" : "rgba(251, 146, 60, ALPHA)";
      this.lume(ctx, it.p.px, it.p.py, Math.max(1.0, (1.9 + lvl * 1.4) * it.p.persp), col, it.p.persp, lvl);
    }
  };

  // CHIMICA — Geometria VSEPR del metano CH₄: carbonio centrale (grigio) e quattro idrogeni
  // (chiari) ai vertici di un tetraedro regolare, con i quattro legami σ. Angoli 109,5°.
  Spectra3DEngine.prototype.drawVSEPR3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i;
    var d = 0.95 * (1 + lvl * 0.1 + 0.03 * Math.sin(this.time * 2)), n = Math.sqrt(3);
    var V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], hs = [];
    var cen = this.project3D(0, 0, 0, w, h, scale);
    for (i = 0; i < 4; i++) {
      hs.push(this.project3D(V[i][0] / n * d, V[i][1] / n * d, V[i][2] / n * d, w, h, scale));
    }
    ctx.strokeStyle = "rgba(148,163,184,0.55)"; ctx.lineWidth = 1.4;
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cen.px, cen.py); ctx.lineTo(hs[i].px, hs[i].py); ctx.stroke(); }
    var nodes = [];
    for (i = 0; i < 4; i++) nodes.push({ p: hs[i], c: "rgba(226,232,240,ALPHA)", r: 2.1 });
    nodes.push({ p: cen, c: "rgba(100,116,139,ALPHA)", r: 3.4 }); // carbonio centrale
    nodes.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      this.lume(ctx, nd.p.px, nd.p.py, Math.max(1.2, nd.r * nd.p.persp * (1 + lvl * 0.2)), nd.c, nd.p.persp, lvl);
    }
  };

  // CHIMICA — Aromaticità del benzene C₆H₆: anello esagonale planare (sei C grigi + sei H
  // chiari) con la nuvola π delocalizzata (viola) in due dischi sopra e sotto il piano.
  Spectra3DEngine.prototype.drawBenzene3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i;
    var Rc = 0.6, Rh = 0.95, cPts = [], hPts = [];
    for (i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2 + this.time * 0.3;
      cPts.push(this.project3D(Rc * Math.cos(a), 0, Rc * Math.sin(a), w, h, scale));
      hPts.push(this.project3D(Rh * Math.cos(a), 0, Rh * Math.sin(a), w, h, scale));
    }
    ctx.strokeStyle = "rgba(148,163,184,0.6)"; ctx.lineWidth = 1.4;
    for (i = 0; i < 6; i++) {
      var j = (i + 1) % 6;
      ctx.beginPath(); ctx.moveTo(cPts[i].px, cPts[i].py); ctx.lineTo(cPts[j].px, cPts[j].py); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cPts[i].px, cPts[i].py); ctx.lineTo(hPts[i].px, hPts[i].py); ctx.stroke();
    }
    var cloud = [];
    for (i = 0; i < 64; i++) {
      var a2 = (i / 64) * Math.PI * 2 + this.time * 0.8;
      var rr = 0.5 + 0.12 * Math.sin(this.time * 2 + i);
      var yy = (0.26 + 0.06 * Math.sin(this.time * 3 + i)) * (i % 2 === 0 ? 1 : -1) * (1 + lvl * 0.3);
      cloud.push({ p: this.project3D(rr * Math.cos(a2), yy, rr * Math.sin(a2), w, h, scale) });
    }
    cloud.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < cloud.length; i++) {
      var cp = cloud[i].p;
      this.lume(ctx, cp.px, cp.py, Math.max(1.0, (1.7 + lvl * 1.3) * cp.persp), "rgba(167,139,250,ALPHA)", cp.persp, lvl);
    }
    var nodes = [];
    for (i = 0; i < 6; i++) { nodes.push({ p: cPts[i], c: "rgba(100,116,139,ALPHA)", r: 2.6 }); nodes.push({ p: hPts[i], c: "rgba(226,232,240,ALPHA)", r: 1.6 }); }
    nodes.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      this.lume(ctx, nd.p.px, nd.p.py, Math.max(1.1, nd.r * nd.p.persp), nd.c, nd.p.persp, lvl);
    }
  };

  // FISICA — Orbita di Keplero: ellisse con il Sole (giallo) in un fuoco; il pianeta (azzurro)
  // risolve l'equazione di Keplero (M → E con Newton), così accelera al perielio e rallenta
  // all'afelio (II legge, delle aree). Scia e raggio vettore Sole→pianeta.
  Spectra3DEngine.prototype.drawKepler3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i;
    var aA = 1.15, ecc = 0.6, bB = aA * Math.sqrt(1 - ecc * ecc), cC = aA * ecc;
    ctx.strokeStyle = "rgba(148,163,184,0.45)"; ctx.lineWidth = 1.1; ctx.beginPath();
    for (i = 0; i <= 72; i++) {
      var th = (i / 72) * Math.PI * 2;
      var p = this.project3D(aA * Math.cos(th), 0, bB * Math.sin(th), w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.closePath(); ctx.stroke();
    var sun = this.project3D(cC, 0, 0, w, h, scale);
    this.lume(ctx, sun.px, sun.py, Math.max(3, 6 * sun.persp * (1 + lvl * 0.4)), "rgba(253,224,71,ALPHA)", sun.persp, 0.9 + lvl);
    var anomalia = function (M) { var E = M; for (var q = 0; q < 6; q++) { E = E - (E - ecc * Math.sin(E) - M) / (1 - ecc * Math.cos(E)); } return E; };
    var M0 = this.time * 0.6;
    for (i = 0; i < 24; i++) {
      var Em = anomalia(M0 - i * 0.06);
      var pp = this.project3D(aA * Math.cos(Em), 0, bB * Math.sin(Em), w, h, scale);
      this.lume(ctx, pp.px, pp.py, Math.max(0.8, (2.3 - i * 0.07) * pp.persp), "rgba(125,211,252,ALPHA)", pp.persp, lvl);
    }
    var E0 = anomalia(M0);
    var pl = this.project3D(aA * Math.cos(E0), 0, bB * Math.sin(E0), w, h, scale);
    ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(sun.px, sun.py); ctx.lineTo(pl.px, pl.py); ctx.stroke();
    this.lume(ctx, pl.px, pl.py, Math.max(1.6, 3.6 * pl.persp * (1 + lvl * 0.3)), "rgba(96,165,250,ALPHA)", pl.persp, lvl);
  };

  // FISICA — Campo magnetico di dipolo: linee di campo chiuse (r = r₀·sin²θ) ripetute su più
  // meridiani attorno all'asse, dal polo nord (rosso, +y) al polo sud (azzurro, −y). ∇·B = 0.
  Spectra3DEngine.prototype.drawDipole3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, p;
    var lines = [0.45, 0.8, 1.15], meridians = 6, mm, k;
    for (mm = 0; mm < meridians; mm++) {
      var az = (mm / meridians) * Math.PI * 2 + this.time * 0.15;
      for (k = 0; k < lines.length; k++) {
        var r0 = lines[k] * (1 + lvl * 0.12);
        ctx.beginPath();
        for (i = 0; i <= 48; i++) {
          var th = (i / 48) * Math.PI;                 // dal polo N al polo S
          var r = r0 * Math.sin(th) * Math.sin(th);
          var rho = r * Math.sin(th), yy = r * Math.cos(th);
          p = this.project3D(rho * Math.cos(az), yy, rho * Math.sin(az), w, h, scale);
          if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
        }
        ctx.strokeStyle = k === 0 ? "rgba(56,189,248,0.7)" : "rgba(167,139,250,0.4)";
        ctx.lineWidth = 1.1; ctx.stroke();
      }
    }
    var np = this.project3D(0, 0.2, 0, w, h, scale), sp = this.project3D(0, -0.2, 0, w, h, scale);
    this.lume(ctx, np.px, np.py, Math.max(2, 4 * np.persp * (1 + lvl * 0.3)), "rgba(248,113,113,ALPHA)", np.persp, 0.8 + lvl);
    this.lume(ctx, sp.px, sp.py, Math.max(2, 4 * sp.persp * (1 + lvl * 0.3)), "rgba(96,165,250,ALPHA)", sp.persp, 0.8 + lvl);
  };

  // FISICA — Interferenza di due sorgenti coerenti: superficie d'altezza = somma di due onde
  // radiali (principio di sovrapposizione). Creste e valli = frange costruttive e distruttive.
  Spectra3DEngine.prototype.drawInterference3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, N = 22, i, j, p;
    var kk = 7.0, wt = this.time * 2.2, amp = 0.26 * (1 + lvl * 0.5);
    var s1x = -0.45, s2x = 0.45;
    var f = function (x, z) {
      var d1 = Math.sqrt((x - s1x) * (x - s1x) + z * z);
      var d2 = Math.sqrt((x - s2x) * (x - s2x) + z * z);
      return amp * (Math.sin(kk * d1 - wt) + Math.sin(kk * d2 - wt));
    };
    ctx.lineWidth = 1.0;
    for (j = 0; j <= N; j++) {
      var zv = (j / N) * 2 - 1;
      ctx.beginPath();
      for (i = 0; i <= N; i++) { var xv = (i / N) * 2 - 1; p = this.project3D(xv * 1.3, -f(xv, zv), zv * 1.3, w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.stroke();
    }
    for (i = 0; i <= N; i++) {
      var xv2 = (i / N) * 2 - 1;
      ctx.beginPath();
      for (j = 0; j <= N; j++) { var zv2 = (j / N) * 2 - 1; p = this.project3D(xv2 * 1.3, -f(xv2, zv2), zv2 * 1.3, w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(45,212,191,0.4)"; ctx.stroke();
    }
    var q1 = this.project3D(s1x * 1.3, 0, 0, w, h, scale), q2 = this.project3D(s2x * 1.3, 0, 0, w, h, scale);
    this.lume(ctx, q1.px, q1.py, Math.max(1.8, 3.4 * q1.persp), "rgba(253,224,71,ALPHA)", q1.persp, 0.8 + lvl);
    this.lume(ctx, q2.px, q2.py, Math.max(1.8, 3.4 * q2.persp), "rgba(253,224,71,ALPHA)", q2.persp, 0.8 + lvl);
  };

  // MATEMATICA — Attrattore di Lorenz: integrazione del sistema caotico ẋ=σ(y−x),
  // ẏ=x(ρ−z)−y, ż=xy−βz con una scia che disegna le due ali (effetto farfalla). La voce
  // accelera l'integrazione.
  Spectra3DEngine.prototype.drawLorenz3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.022, i;
    if (!this.lorenz) this.lorenz = { x: 0.1, y: 0, z: 0, trail: [] };
    var L = this.lorenz, sig = 10, rho = 28, bet = 8 / 3;
    var steps = Math.max(1, Math.round(6 * (1 + lvl * 1.4))), dtL = 0.006, s;
    for (s = 0; s < steps; s++) {
      var dx = sig * (L.y - L.x), dy = L.x * (rho - L.z) - L.y, dz = L.x * L.y - bet * L.z;
      L.x += dx * dtL; L.y += dy * dtL; L.z += dz * dtL;
      L.trail.push([L.x, L.y, L.z - 25]);
      if (L.trail.length > 600) L.trail.shift();
    }
    ctx.strokeStyle = "rgba(56,189,248,0.75)"; ctx.lineWidth = 1.2; ctx.beginPath();
    for (i = 0; i < L.trail.length; i++) {
      var tp = L.trail[i], p = this.project3D(tp[0], -tp[2], tp[1], w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    if (L.trail.length) {
      var hd = L.trail[L.trail.length - 1], ph = this.project3D(hd[0], -hd[2], hd[1], w, h, scale);
      this.lume(ctx, ph.px, ph.py, Math.max(1.5, 3 * ph.persp * (1 + lvl * 0.4)), "rgba(253,186,116,ALPHA)", ph.persp, lvl);
    }
  };

  // MATEMATICA — Toro parametrico: maglia a due parametri (u,v). Curvatura gaussiana positiva
  // sul bordo esterno, negativa su quello interno. Ruota lentamente.
  Spectra3DEngine.prototype.drawTorus3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.26, i, j, p;
    var R = 0.8, r = 0.33 * (1 + lvl * 0.15), Nu = 24, Nv = 12, spin = this.time * 0.4;
    var pos = function (u, v) {
      var cu = Math.cos(u + spin), su = Math.sin(u + spin), cv = Math.cos(v), sv = Math.sin(v);
      return [(R + r * cv) * cu, r * sv, (R + r * cv) * su];
    };
    ctx.lineWidth = 1.0;
    for (i = 0; i < Nu; i++) {
      var u = (i / Nu) * Math.PI * 2;
      ctx.beginPath();
      for (j = 0; j <= Nv; j++) { var v = (j / Nv) * Math.PI * 2; var q = pos(u, v); p = this.project3D(q[0], q[1], q[2], w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(96,165,250,0.45)"; ctx.stroke();
    }
    for (j = 0; j < Nv; j++) {
      var v2 = (j / Nv) * Math.PI * 2;
      ctx.beginPath();
      for (i = 0; i <= Nu; i++) { var u2 = (i / Nu) * Math.PI * 2; var q2 = pos(u2, v2); p = this.project3D(q2[0], q2[1], q2[2], w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(45,212,191,0.4)"; ctx.stroke();
    }
  };

  // MATEMATICA — Nastro di Möbius: superficie non orientabile (una sola faccia, un solo bordo).
  // Resa coi due bordi + i traversi; la mezza-torsione cos(u/2) ribalta il nastro ogni giro.
  Spectra3DEngine.prototype.drawMobius3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34, i, p;
    var spin = this.time * 0.35, wob = 1 + lvl * 0.1, N = 90, e;
    var pos = function (u, tv) {
      var c2 = Math.cos(u / 2), s2 = Math.sin(u / 2), cu = Math.cos(u + spin), su = Math.sin(u + spin);
      var rr = 0.75 + (tv / 2) * c2;
      return [rr * cu * wob, (tv / 2) * s2, rr * su * wob];
    };
    var edges = [-0.5, 0.5];
    for (e = 0; e < 2; e++) {
      ctx.beginPath();
      for (i = 0; i <= N; i++) { var u = (i / N) * Math.PI * 2; var q = pos(u, edges[e]); p = this.project3D(q[0], q[1], q[2], w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = e === 0 ? "rgba(167,139,250,0.7)" : "rgba(56,189,248,0.6)";
      ctx.lineWidth = 1.3; ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148,163,184,0.3)"; ctx.lineWidth = 0.8;
    for (i = 0; i <= N; i += 3) {
      var uu = (i / N) * Math.PI * 2, qa = pos(uu, -0.5), qb = pos(uu, 0.5);
      var pa = this.project3D(qa[0], qa[1], qa[2], w, h, scale), pb = this.project3D(qb[0], qb[1], qb[2], w, h, scale);
      ctx.beginPath(); ctx.moveTo(pa.px, pa.py); ctx.lineTo(pb.px, pb.py); ctx.stroke();
    }
  };

  // CHIMICA — Fullerene C₆₀ (buckminsterfullerene): gabbia quasi sferica di 60 atomi di carbonio
  // su una sfera (distribuzione di Fibonacci), con gli spigoli verso i vicini più prossimi.
  // La topologia (reticolo calcolato una volta) resta in cache.
  Spectra3DEngine.prototype.drawFullerene3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j;
    if (!this.fuller) {
      var N = 60, V = [], ga = Math.PI * (3 - Math.sqrt(5));
      for (i = 0; i < N; i++) { var yy = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), th = ga * i; V.push([rr * Math.cos(th), yy, rr * Math.sin(th)]); }
      var edges = [], seen = {};
      for (i = 0; i < N; i++) {
        var ds = [];
        for (j = 0; j < N; j++) if (j !== i) { var dx = V[i][0] - V[j][0], dy = V[i][1] - V[j][1], dz = V[i][2] - V[j][2]; ds.push([dx * dx + dy * dy + dz * dz, j]); }
        ds.sort(function (a, b) { return a[0] - b[0]; });
        for (var kk = 0; kk < 3; kk++) { var jj = ds[kk][1], key = i < jj ? i + "-" + jj : jj + "-" + i; if (!seen[key]) { seen[key] = 1; edges.push([i, jj]); } }
      }
      this.fuller = { V: V, edges: edges };
    }
    var F = this.fuller, R = 1.05 * (1 + lvl * 0.12), pr = [];
    for (i = 0; i < F.V.length; i++) pr.push(this.project3D(F.V[i][0] * R, F.V[i][1] * R, F.V[i][2] * R, w, h, scale));
    ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 1.0;
    for (i = 0; i < F.edges.length; i++) { var a = pr[F.edges[i][0]], b = pr[F.edges[i][1]]; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
    var order = pr.map(function (p) { return p; }); order.sort(function (a, b) { return b.depth - a.depth; });
    for (i = 0; i < order.length; i++) { var p = order[i]; this.lume(ctx, p.px, p.py, Math.max(1.0, 2.0 * p.persp * (1 + lvl * 0.2)), "rgba(45,212,191,ALPHA)", p.persp, lvl); }
  };

  // CHIMICA — DNA: doppia elica antiparallela (due filamenti zucchero-fosfato avvolti) con le
  // coppie di basi come traversi al centro. I filamenti ruotano; le basi brillano in giallo.
  Spectra3DEngine.prototype.drawDNA3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, self = this;
    var turns = 2.3, N = 80, Rh = 0.5, H = 1.5, spin = this.time * 0.5;
    var strand = function (ph) { var pts = []; for (var q = 0; q <= N; q++) { var t = q / N, ang = t * turns * Math.PI * 2 + spin + ph, y = (t - 0.5) * H * 2; pts.push([Rh * Math.cos(ang), y, Rh * Math.sin(ang)]); } return pts; };
    var s1 = strand(0), s2 = strand(Math.PI);
    ctx.strokeStyle = "rgba(148,163,184,0.4)"; ctx.lineWidth = 1.0;
    for (i = 0; i <= N; i += 5) {
      var a = this.project3D(s1[i][0], s1[i][1], s1[i][2], w, h, scale), b = this.project3D(s2[i][0], s2[i][1], s2[i][2], w, h, scale);
      ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke();
      var pm = this.project3D((s1[i][0] + s2[i][0]) / 2, (s1[i][1] + s2[i][1]) / 2, (s1[i][2] + s2[i][2]) / 2, w, h, scale);
      this.lume(ctx, pm.px, pm.py, Math.max(0.9, 1.6 * pm.persp), "rgba(253,224,71,ALPHA)", pm.persp, lvl);
    }
    var drawStrand = function (pts, col) { ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); for (var q = 0; q < pts.length; q++) { var p = self.project3D(pts[q][0], pts[q][1], pts[q][2], w, h, scale); if (q === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); } ctx.stroke(); };
    drawStrand(s1, "rgba(56,189,248,0.85)");
    drawStrand(s2, "rgba(251,146,60,0.8)");
    for (i = 0; i <= N; i += 4) {
      var p1 = this.project3D(s1[i][0], s1[i][1], s1[i][2], w, h, scale), p2 = this.project3D(s2[i][0], s2[i][1], s2[i][2], w, h, scale);
      this.lume(ctx, p1.px, p1.py, Math.max(1.0, 1.8 * p1.persp), "rgba(125,211,252,ALPHA)", p1.persp, lvl);
      this.lume(ctx, p2.px, p2.py, Math.max(1.0, 1.8 * p2.persp), "rgba(253,186,116,ALPHA)", p2.persp, lvl);
    }
  };

  // CHIMICA — Diamante: motivo del reticolo cubico (diamond cubic) con carbonio sp³ legato a
  // quattro vicini tetraedrici. Atomi e legami (a distanza √3·a/4) calcolati una volta; lieve
  // vibrazione termica reattiva alla voce.
  Spectra3DEngine.prototype.drawDiamond3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, j;
    if (!this.diamond) {
      var base = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0], [0.25, 0.25, 0.25], [0.25, 0.75, 0.75], [0.75, 0.25, 0.75], [0.75, 0.75, 0.25]];
      var extra = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
      var A = base.concat(extra).map(function (p) { return [p[0] - 0.5, p[1] - 0.5, p[2] - 0.5]; });
      var edges = [], bond = Math.sqrt(3) / 4;
      for (i = 0; i < A.length; i++) for (j = i + 1; j < A.length; j++) { var dx = A[i][0] - A[j][0], dy = A[i][1] - A[j][1], dz = A[i][2] - A[j][2], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (Math.abs(d - bond) < 0.03) edges.push([i, j]); }
      this.diamond = { A: A, edges: edges };
    }
    var D = this.diamond, R = 1.5 * (1 + lvl * 0.1), jit = 0.015 * (0.3 + lvl * 1.4), t = this.time, self = this;
    var pr = D.A.map(function (p, ix) { return self.project3D((p[0] + jit * Math.sin(t * 3 + ix)) * R, (p[1] + jit * Math.sin(t * 3 + ix + 2)) * R, (p[2] + jit * Math.sin(t * 3 + ix + 4)) * R, w, h, scale); });
    ctx.strokeStyle = "rgba(148,163,184,0.45)"; ctx.lineWidth = 1.3;
    for (i = 0; i < D.edges.length; i++) { var a = pr[D.edges[i][0]], b = pr[D.edges[i][1]]; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
    var order = pr.slice(); order.sort(function (a, b) { return b.depth - a.depth; });
    for (i = 0; i < order.length; i++) { var p = order[i]; this.lume(ctx, p.px, p.py, Math.max(1.1, 2.4 * p.persp * (1 + lvl * 0.2)), "rgba(226,232,240,ALPHA)", p.persp, lvl); }
  };

  // FISICA — Onde di pendoli: fila di pendoli di lunghezza crescente (T ∝ √L), sospesi a una
  // barra; partono in fase e, sfasandosi, creano onde viaggianti e ricompattamenti.
  Spectra3DEngine.prototype.drawPendulumWave3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i;
    var Np = 15, t = this.time * (1 + lvl * 0.3), barY = -0.9;
    var b0 = this.project3D(-1.1, barY, 0, w, h, scale), b1 = this.project3D(1.1, barY, 0, w, h, scale);
    ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(b0.px, b0.py); ctx.lineTo(b1.px, b1.py); ctx.stroke();
    var bobs = [];
    for (i = 0; i < Np; i++) {
      var x0 = -1.0 + (i / (Np - 1)) * 2.0, len = 0.75 + i * 0.035, freq = 1.1 * Math.sqrt(0.9 / len);
      var ang = 0.5 * Math.sin(t * freq), bz = len * Math.sin(ang), by = barY + len * Math.cos(ang);
      var pivot = this.project3D(x0, barY, 0, w, h, scale), bob = this.project3D(x0, by, bz, w, h, scale);
      ctx.strokeStyle = "rgba(100,116,139,0.5)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(pivot.px, pivot.py); ctx.lineTo(bob.px, bob.py); ctx.stroke();
      bobs.push({ p: bob, hue: i / Np });
    }
    bobs.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < bobs.length; i++) { var bb = bobs[i], col = bb.hue < 0.5 ? "rgba(56,189,248,ALPHA)" : "rgba(167,139,250,ALPHA)"; this.lume(ctx, bb.p.px, bb.p.py, Math.max(1.3, 2.6 * bb.p.persp * (1 + lvl * 0.2)), col, bb.p.persp, lvl); }
  };

  // FISICA — Campo elettrico di un dipolo: linee di campo tracciate numericamente (integrazione
  // lungo E) dalla carica + (rossa) alla carica − (blu). Linee aperte, non chiuse: ∇×E=0, E=−∇V.
  Spectra3DEngine.prototype.drawEField3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, k, m;
    var qp = [-0.55, 0, 0], qn = [0.55, 0, 0];
    var Efield = function (x, y, z) {
      var r1x = x - qp[0], r1y = y - qp[1], r1z = z - qp[2], d1 = Math.pow(r1x * r1x + r1y * r1y + r1z * r1z, 1.5) + 1e-4;
      var r2x = x - qn[0], r2y = y - qn[1], r2z = z - qn[2], d2 = Math.pow(r2x * r2x + r2y * r2y + r2z * r2z, 1.5) + 1e-4;
      return [r1x / d1 - r2x / d2, r1y / d1 - r2y / d2, r1z / d1 - r2z / d2];
    };
    var nLines = 5, nAz = 4;
    ctx.lineWidth = 1.0; ctx.strokeStyle = "rgba(96,165,250,0.5)";
    for (m = 0; m < nAz; m++) {
      var az = (m / nAz) * Math.PI * 2 + this.time * 0.1;
      for (k = 0; k < nLines; k++) {
        var cone = (k + 0.5) / nLines * Math.PI, rad = 0.14 * Math.sin(cone);
        var x = qp[0] + 0.14 * Math.cos(cone), y = rad * Math.cos(az), z = rad * Math.sin(az);
        ctx.beginPath(); var p0 = this.project3D(x, y, z, w, h, scale); ctx.moveTo(p0.px, p0.py);
        for (i = 0; i < 120; i++) {
          var E = Efield(x, y, z), mag = Math.sqrt(E[0] * E[0] + E[1] * E[1] + E[2] * E[2]) + 1e-6, st = 0.035;
          x += E[0] / mag * st; y += E[1] / mag * st; z += E[2] / mag * st;
          var p = this.project3D(x, y, z, w, h, scale); ctx.lineTo(p.px, p.py);
          var dn = (x - qn[0]) * (x - qn[0]) + (y - qn[1]) * (y - qn[1]) + (z - qn[2]) * (z - qn[2]);
          if (dn < 0.02 || (x * x + y * y + z * z) > 9) break;
        }
        ctx.stroke();
      }
    }
    var pp = this.project3D(qp[0], qp[1], qp[2], w, h, scale), pn = this.project3D(qn[0], qn[1], qn[2], w, h, scale);
    this.lume(ctx, pp.px, pp.py, Math.max(2, 4 * pp.persp * (1 + lvl * 0.3)), "rgba(248,113,113,ALPHA)", pp.persp, 0.9 + lvl);
    this.lume(ctx, pn.px, pn.py, Math.max(2, 4 * pn.persp * (1 + lvl * 0.3)), "rgba(56,189,248,ALPHA)", pn.persp, 0.9 + lvl);
  };

  // FISICA — Teoria cinetica dei gas: molecole in moto casuale che urtano elasticamente le
  // pareti di un cubo; la velocità (energia cinetica media ∝ T) cresce con il livello vocale.
  Spectra3DEngine.prototype.drawKineticGas3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34, i, self = this;
    if (!this.gas) {
      this.gas = []; var ss = 12345, rnd = function () { ss = (ss * 1664525 + 1013904223) >>> 0; return ss / 4294967296; };
      for (i = 0; i < 40; i++) this.gas.push({ x: rnd() * 1.6 - 0.8, y: rnd() * 1.6 - 0.8, z: rnd() * 1.6 - 0.8, vx: rnd() - 0.5, vy: rnd() - 0.5, vz: rnd() - 0.5 });
    }
    var G = this.gas, L = 0.85, spd = 0.01 + lvl * 0.03;
    var C = [[-L, -L, -L], [L, -L, -L], [L, L, -L], [-L, L, -L], [-L, -L, L], [L, -L, L], [L, L, L], [-L, L, L]];
    var Ed = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    var cp = C.map(function (p) { return self.project3D(p[0], p[1], p[2], w, h, scale); });
    ctx.strokeStyle = "rgba(148,163,184,0.4)"; ctx.lineWidth = 1.0;
    for (i = 0; i < Ed.length; i++) { var a = cp[Ed[i][0]], b = cp[Ed[i][1]]; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
    var drawn = [];
    for (i = 0; i < G.length; i++) {
      var g = G[i];
      g.x += g.vx * spd; g.y += g.vy * spd; g.z += g.vz * spd;
      if (g.x < -L || g.x > L) { g.vx *= -1; g.x = Math.max(-L, Math.min(L, g.x)); }
      if (g.y < -L || g.y > L) { g.vy *= -1; g.y = Math.max(-L, Math.min(L, g.y)); }
      if (g.z < -L || g.z > L) { g.vz *= -1; g.z = Math.max(-L, Math.min(L, g.z)); }
      drawn.push({ p: this.project3D(g.x, g.y, g.z, w, h, scale) });
    }
    drawn.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < drawn.length; i++) { var p = drawn[i].p; this.lume(ctx, p.px, p.py, Math.max(1.0, 2.0 * p.persp * (1 + lvl * 0.3)), "rgba(45,212,191,ALPHA)", p.persp, lvl); }
  };

  // MATEMATICA — Spirale aurea / fillotassi: punti disposti con l'angolo aureo (≈137,5°) su una
  // cupola, come i semi di un girasole — l'impacchettamento in cui compaiono i numeri di Fibonacci.
  Spectra3DEngine.prototype.drawFibonacci3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i;
    var N = 260, ga = Math.PI * (3 - Math.sqrt(5)), spin = this.time * 0.3, pts = [];
    for (i = 0; i < N; i++) {
      var t = i / (N - 1), r = Math.sqrt(t) * 1.15, ang = i * ga + spin;
      pts.push({ p: this.project3D(r * Math.cos(ang), -(0.5 - t) * 0.9, r * Math.sin(ang), w, h, scale), t: t, i: i });
    }
    pts.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < pts.length; i++) { var it = pts[i], col = (it.i % 2 === 0) ? "rgba(253,224,71,ALPHA)" : "rgba(251,146,60,ALPHA)"; this.lume(ctx, it.p.px, it.p.py, Math.max(1.0, (1.4 + it.t * 1.6) * it.p.persp * (1 + lvl * 0.2)), col, it.p.persp, lvl); }
  };

  // MATEMATICA — Nodo trifoglio (nodo toroidale p=2, q=3): la curva chiusa non banale più
  // semplice, resa come polilinea luminosa con punti campionati per il bloom.
  Spectra3DEngine.prototype.drawKnot3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.26, i;
    var N = 200, spin = this.time * 0.4, p = 2, q = 3;
    ctx.strokeStyle = "rgba(167,139,250,0.8)"; ctx.lineWidth = 2.0; ctx.beginPath();
    for (i = 0; i <= N; i++) {
      var t = (i / N) * Math.PI * 2, r = 0.6 + 0.28 * Math.cos(q * t);
      var P = this.project3D(r * Math.cos(p * t + spin), 0.28 * Math.sin(q * t), r * Math.sin(p * t + spin), w, h, scale);
      if (i === 0) ctx.moveTo(P.px, P.py); else ctx.lineTo(P.px, P.py);
    }
    ctx.stroke();
    for (i = 0; i <= N; i += 8) {
      var t2 = (i / N) * Math.PI * 2, r2 = 0.6 + 0.28 * Math.cos(q * t2);
      var P2 = this.project3D(r2 * Math.cos(p * t2 + spin), 0.28 * Math.sin(q * t2), r2 * Math.sin(p * t2 + spin), w, h, scale);
      this.lume(ctx, P2.px, P2.py, Math.max(1.0, 1.8 * P2.persp * (1 + lvl * 0.3)), "rgba(125,211,252,ALPHA)", P2.persp, lvl);
    }
  };

  // MATEMATICA — Elicoide (superficie minima, curvatura media H=0): maglia generata da una retta
  // che ruota e trasla lungo l'asse, come una scala a chiocciola.
  Spectra3DEngine.prototype.drawHelicoid3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j, p;
    var turns = 2.0, Nu = 40, Nv = 8, spin = this.time * 0.4, Hh = 1.3;
    var pos = function (u, v) { var ang = u * turns * Math.PI * 2 + spin, yy = (u - 0.5) * Hh * 2; return [v * Math.cos(ang), yy, v * Math.sin(ang)]; };
    ctx.lineWidth = 1.0;
    for (i = 0; i <= Nu; i += 2) {
      var u = i / Nu; ctx.beginPath();
      for (j = 0; j <= Nv; j++) { var vv = (j / Nv) - 0.5, q = pos(u, vv); p = this.project3D(q[0], q[1], q[2], w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.stroke();
    }
    for (j = 0; j <= Nv; j++) {
      var vv2 = (j / Nv) - 0.5; ctx.beginPath();
      for (i = 0; i <= Nu; i++) { var uu = i / Nu, q2 = pos(uu, vv2); p = this.project3D(q2[0], q2[1], q2[2], w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.strokeStyle = "rgba(45,212,191,0.4)"; ctx.stroke();
    }
  };

  // CHIMICA — Grafene: foglio di carbonio ibridato sp² a nido d'ape (reticolo esagonale). Legami σ
  // complanari a 120°; il foglio ondeggia leggermente (fononi/reattività) rivelando la struttura 2D.
  Spectra3DEngine.prototype.drawGraphene3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j, self = this;
    if (!this.graph) {
      var s = 0.3, A = [], r3 = Math.sqrt(3);
      for (var m = -2; m <= 2; m++) for (var n = -2; n <= 2; n++) for (var k = 0; k < 2; k++) {
        var x = m * s * r3 + n * s * r3 / 2 + (k ? s * r3 / 2 : 0);
        var z = n * s * 1.5 + (k ? s * 0.5 : 0);
        A.push([x, z]);
      }
      var mx = 0, mz = 0; for (i = 0; i < A.length; i++) { mx += A[i][0]; mz += A[i][1]; } mx /= A.length; mz /= A.length;
      for (i = 0; i < A.length; i++) { A[i][0] -= mx; A[i][1] -= mz; }
      var edges = [];
      for (i = 0; i < A.length; i++) for (j = i + 1; j < A.length; j++) {
        var dx = A[i][0] - A[j][0], dz = A[i][1] - A[j][1], d = Math.sqrt(dx * dx + dz * dz);
        if (d > s * 0.9 && d < s * 1.1) edges.push([i, j]);
      }
      this.graph = { A: A, edges: edges };
    }
    var G = this.graph, t = this.time * (1 + lvl * 0.4);
    var yy = function (x, z) { return 0.18 * Math.sin(x * 2.2 + z * 1.7 + t) + lvl * 0.12 * Math.cos(x * 3 + t); };
    var P = G.A.map(function (a) { return self.project3D(a[0], yy(a[0], a[1]), a[1], w, h, scale); });
    ctx.strokeStyle = "rgba(45,212,191,0.55)"; ctx.lineWidth = 1.2;
    for (i = 0; i < G.edges.length; i++) { var a = P[G.edges[i][0]], b = P[G.edges[i][1]]; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
    var order = P.map(function (p, idx) { return { p: p, idx: idx }; }).sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < order.length; i++) { var pp = order[i].p; this.lume(ctx, pp.px, pp.py, Math.max(1.1, 2.2 * pp.persp * (1 + lvl * 0.3)), "rgba(94,234,212,ALPHA)", pp.persp, lvl); }
  };

  // CHIMICA — Legame a idrogeno: una molecola d'acqua centrale e quattro vicine ai vertici di un
  // tetraedro, collegate da ponti a idrogeno tratteggiati; O rosso, H bianchi (geometria ≈104,5°).
  Spectra3DEngine.prototype.drawHBond3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, wi, hh, self = this, t = this.time * 0.3;
    var cy = Math.cos(t), sy = Math.sin(t), k = 1 / Math.sqrt(3);
    var rot = function (v) { return [v[0] * cy - v[2] * sy, v[1], v[0] * sy + v[2] * cy]; };
    var T = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    var dirs = T.map(function (d) { return rot([d[0] * k, d[1] * k, d[2] * k]); });
    var R = 0.9, o0 = this.project3D(0, 0, 0, w, h, scale);
    ctx.strokeStyle = "rgba(125,211,252,0.45)"; ctx.lineWidth = 1.0; ctx.setLineDash([4, 4]);
    for (i = 0; i < 4; i++) { var no = dirs[i], np = this.project3D(no[0] * R, no[1] * R, no[2] * R, w, h, scale); ctx.beginPath(); ctx.moveTo(o0.px, o0.py); ctx.lineTo(np.px, np.py); ctx.stroke(); }
    ctx.setLineDash([]);
    var waters = [{ c: [0, 0, 0], hs: [dirs[0], dirs[1]] }];
    for (i = 0; i < 4; i++) waters.push({ c: [dirs[i][0] * R, dirs[i][1] * R, dirs[i][2] * R], hs: [dirs[(i + 1) % 4], dirs[(i + 2) % 4]] });
    var items = [];
    for (wi = 0; wi < waters.length; wi++) {
      var c = waters[wi].c, bond = 0.33;
      items.push({ p: this.project3D(c[0], c[1], c[2], w, h, scale), r: 3.2, col: "rgba(248,113,113,ALPHA)" });
      for (hh = 0; hh < 2; hh++) {
        var hd = waters[wi].hs[hh], hx = c[0] + hd[0] * bond, hy = c[1] + hd[1] * bond, hz = c[2] + hd[2] * bond;
        var pb0 = this.project3D(c[0], c[1], c[2], w, h, scale), pb1 = this.project3D(hx, hy, hz, w, h, scale);
        ctx.strokeStyle = "rgba(226,232,240,0.6)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(pb0.px, pb0.py); ctx.lineTo(pb1.px, pb1.py); ctx.stroke();
        items.push({ p: pb1, r: 1.7, col: "rgba(241,245,249,ALPHA)" });
      }
    }
    items.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < items.length; i++) { var it = items[i]; this.lume(ctx, it.p.px, it.p.py, Math.max(1.0, it.r * it.p.persp * (1 + lvl * 0.3)), it.col, it.p.persp, 0.7 + lvl); }
  };

  // CHIMICA — Orbitale molecolare σ di legame (H₂, teoria LCAO): nube di densità elettronica
  // (φA+φB)² concentrata TRA i due nuclei (rossi). Il legame nasce dall'accumulo internucleare.
  Spectra3DEngine.prototype.drawMOrbital3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, self = this, d = 0.55, a = 0.42;
    if (!this.mo) {
      var ss = 99991, rnd = function () { ss = (ss * 1664525 + 1013904223) >>> 0; return ss / 4294967296; };
      var cloud = [], tries = 0;
      while (cloud.length < 240 && tries < 20000) {
        tries++;
        var x = rnd() * 2.4 - 1.2, y = rnd() * 1.4 - 0.7, z = rnd() * 1.4 - 0.7;
        var dA = Math.sqrt((x + d) * (x + d) + y * y + z * z), dB = Math.sqrt((x - d) * (x - d) + y * y + z * z);
        var phi = Math.exp(-dA / a) + Math.exp(-dB / a), rho = phi * phi;
        if (rho > 0.15 && rnd() < rho) cloud.push({ x: x, y: y, z: z, b: Math.min(1, rho) });
      }
      this.mo = cloud;
    }
    var M = this.mo, puff = 1 + lvl * 0.12;
    var items = M.map(function (c) { return { p: self.project3D(c.x * puff, c.y * puff, c.z * puff, w, h, scale), b: c.b }; });
    items.sort(function (a2, b2) { return b2.p.depth - a2.p.depth; });
    for (i = 0; i < items.length; i++) { var it = items[i]; this.lume(ctx, it.p.px, it.p.py, Math.max(0.9, (1.0 + it.b * 1.6) * it.p.persp * (1 + lvl * 0.3)), "rgba(56,189,248,ALPHA)", it.p.persp, 0.4 + it.b * 0.6 + lvl * 0.3); }
    var na = this.project3D(-d, 0, 0, w, h, scale), nb = this.project3D(d, 0, 0, w, h, scale);
    this.lume(ctx, na.px, na.py, Math.max(2, 3.4 * na.persp), "rgba(248,113,113,ALPHA)", na.persp, 0.9 + lvl);
    this.lume(ctx, nb.px, nb.py, Math.max(2, 3.4 * nb.persp), "rgba(248,113,113,ALPHA)", nb.persp, 0.9 + lvl);
  };

  // FISICA — Onde stazionarie su corda: le prime tre armoniche (n=1,2,3) oscillano fra i supporti
  // fissi. Le frequenze sono multipli interi della fondamentale; i nodi restano fermi.
  Spectra3DEngine.prototype.drawStanding3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, m, N = 60;
    var cols = ["rgba(56,189,248,", "rgba(167,139,250,", "rgba(74,222,128,"];
    var amp = 0.34 * (0.55 + lvl * 0.9);
    for (m = 1; m <= 3; m++) {
      var zoff = (m - 2) * 0.55, om = this.time * (1.1 + m * 0.5);
      ctx.strokeStyle = cols[m - 1] + "0.85)"; ctx.lineWidth = 1.8; ctx.beginPath();
      for (i = 0; i <= N; i++) {
        var x = -1 + 2 * i / N, env = Math.sin(m * Math.PI * (x + 1) / 2), y = -amp * env * Math.cos(om);
        var p = this.project3D(x, y, zoff, w, h, scale);
        if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.stroke();
      for (i = 0; i <= m; i++) { var xn = -1 + 2 * i / m, pn = this.project3D(xn, 0, zoff, w, h, scale); this.lume(ctx, pn.px, pn.py, Math.max(1.1, 2.0 * pn.persp), cols[m - 1] + "ALPHA)", pn.persp, 0.6 + lvl); }
    }
    ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 1.3;
    var wa0 = this.project3D(-1, 0, -0.9, w, h, scale), wa1 = this.project3D(-1, 0, 0.9, w, h, scale);
    ctx.beginPath(); ctx.moveTo(wa0.px, wa0.py); ctx.lineTo(wa1.px, wa1.py); ctx.stroke();
    var wb0 = this.project3D(1, 0, -0.9, w, h, scale), wb1 = this.project3D(1, 0, 0.9, w, h, scale);
    ctx.beginPath(); ctx.moveTo(wb0.px, wb0.py); ctx.lineTo(wb1.px, wb1.py); ctx.stroke();
  };

  // FISICA — Solenoide: bobina elicoidale (rame) con campo interno uniforme e assiale (B=μ₀nI,
  // linee cyan) e linee di ritorno esterne che si richiudono da un'estremità all'altra.
  Spectra3DEngine.prototype.drawSolenoid3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, al, pa;
    var len = 1.1, Rc = 0.4, turns = 9, spin = this.time * 0.25, NS = turns * 22;
    ctx.strokeStyle = "rgba(251,146,60,0.8)"; ctx.lineWidth = 1.8; ctx.beginPath();
    for (i = 0; i <= NS; i++) { var s = i / NS, ang = s * turns * Math.PI * 2 + spin, x = (s - 0.5) * len, p = this.project3D(x, Rc * Math.cos(ang), Rc * Math.sin(ang), w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
    ctx.stroke();
    var ins = [[0, 0], [0.2, 0.08], [-0.14, -0.1], [0.05, -0.18]];
    ctx.strokeStyle = "rgba(125,211,252,0.75)"; ctx.lineWidth = 1.3;
    for (i = 0; i < ins.length; i++) {
      var y0 = ins[i][0] * (1 + lvl * 0.3), z0 = ins[i][1] * (1 + lvl * 0.3);
      var q0 = this.project3D(-0.95, y0, z0, w, h, scale), q1 = this.project3D(0.95, y0, z0, w, h, scale);
      ctx.beginPath(); ctx.moveTo(q0.px, q0.py); ctx.lineTo(q1.px, q1.py); ctx.stroke();
      this.lume(ctx, q1.px, q1.py, Math.max(1.0, 1.8 * q1.persp), "rgba(125,211,252,ALPHA)", q1.persp, 0.5 + lvl);
    }
    var nAz = 5, amps = [0.62, 0.98, 1.34];
    ctx.strokeStyle = "rgba(96,165,250,0.4)"; ctx.lineWidth = 1.0;
    for (al = 0; al < nAz; al++) {
      var az = (al / nAz) * Math.PI * 2 + spin * 0.5;
      for (pa = 0; pa < amps.length; pa++) {
        var Pamp = amps[pa]; ctx.beginPath();
        for (i = 0; i <= 40; i++) { var th = (i / 40) * Math.PI, rho = Pamp * Math.sin(th), xx = 0.78 * Math.cos(th), yy = rho * Math.cos(az), zz = rho * Math.sin(az); var pp = this.project3D(xx, yy, zz, w, h, scale); if (i === 0) ctx.moveTo(pp.px, pp.py); else ctx.lineTo(pp.px, pp.py); }
        ctx.stroke();
      }
    }
  };

  // FISICA — Atomo di Bohr: nucleo (oro) e tre orbite circolari quantizzate con raggio rₙ ∝ n²
  // (piani inclinati). Gli elettroni interni orbitano più veloci (v ∝ 1/n).
  Spectra3DEngine.prototype.drawBohr3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, n;
    var nu = this.project3D(0, 0, 0, w, h, scale);
    this.lume(ctx, nu.px, nu.py, Math.max(2.4, 4.2 * nu.persp * (1 + lvl * 0.4)), "rgba(253,224,71,ALPHA)", nu.persp, 0.9 + lvl);
    var cols = ["rgba(56,189,248,", "rgba(94,234,212,", "rgba(167,139,250,"];
    for (n = 1; n <= 3; n++) {
      var r = 0.12 * n * n, tilt = n * 0.6, col = cols[n - 1];
      ctx.strokeStyle = col + "0.4)"; ctx.lineWidth = 1.1; ctx.beginPath();
      for (i = 0; i <= 48; i++) { var ph = (i / 48) * Math.PI * 2, x0 = r * Math.cos(ph), z0 = r * Math.sin(ph), y = -z0 * Math.sin(tilt), z = z0 * Math.cos(tilt); var p = this.project3D(x0, y, z, w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.stroke();
      var ea = this.time * (1.8 / n) + n, ex = r * Math.cos(ea), ez0 = r * Math.sin(ea), ey = -ez0 * Math.sin(tilt), ez = ez0 * Math.cos(tilt);
      var ep = this.project3D(ex, ey, ez, w, h, scale);
      this.lume(ctx, ep.px, ep.py, Math.max(1.3, 2.4 * ep.persp * (1 + lvl * 0.3)), col + "ALPHA)", ep.persp, 0.8 + lvl);
    }
  };

  // MATEMATICA — Tetraedro di Sierpinski (frattale): costruito per iterazione a profondità 3;
  // ogni tetraedro genera quattro copie a metà scala agli angoli. Dimensione log4/log2 = 2.
  Spectra3DEngine.prototype.drawSierpinski3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32 * (1 + lvl * 0.06), i, j, self = this;
    if (!this.sierp) {
      var C = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], k = 0.95 / Math.sqrt(3);
      C = C.map(function (c) { return [c[0] * k, c[1] * k, c[2] * k]; });
      var tet = [C], D = 3;
      for (var lv = 0; lv < D; lv++) {
        var nx = [];
        for (var ti = 0; ti < tet.length; ti++) {
          var Tt = tet[ti];
          for (var kk = 0; kk < 4; kk++) {
            (function (Tc, corner) { nx.push(Tc.map(function (v) { return [(v[0] + corner[0]) / 2, (v[1] + corner[1]) / 2, (v[2] + corner[2]) / 2]; })); })(Tt, Tt[kk]);
          }
        }
        tet = nx;
      }
      this.sierp = tet;
    }
    var E = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], Tset = this.sierp;
    ctx.lineWidth = 0.8;
    for (i = 0; i < Tset.length; i++) {
      var P = Tset[i].map(function (v) { return self.project3D(v[0], v[1], v[2], w, h, scale); });
      var hue = i / Tset.length;
      ctx.strokeStyle = hue < 0.33 ? "rgba(56,189,248,0.5)" : (hue < 0.66 ? "rgba(167,139,250,0.5)" : "rgba(45,212,191,0.5)");
      for (j = 0; j < 6; j++) { var a = P[E[j][0]], b = P[E[j][1]]; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
      for (j = 0; j < 4; j++) this.lume(ctx, P[j].px, P[j].py, Math.max(0.7, 1.1 * P[j].persp), "rgba(226,232,240,ALPHA)", P[j].persp, 0.4 + lvl * 0.4);
    }
  };

  // MATEMATICA — Solidi platonici & dualità: cubo (cyan) con il suo duale ottaedro (arancio); i
  // vertici dell'uno stanno al centro delle facce dell'altro. Tutti rispettano V−S+F=2.
  Spectra3DEngine.prototype.drawPlatonic3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32 * (1 + lvl * 0.05), i, j, self = this, s = 0.62;
    var cube = []; for (var c = 0; c < 8; c++) cube.push([((c & 1) ? 1 : -1) * s, ((c & 2) ? 1 : -1) * s, ((c & 4) ? 1 : -1) * s]);
    var cubeE = []; for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) { var dx = cube[i][0] - cube[j][0], dy = cube[i][1] - cube[j][1], dz = cube[i][2] - cube[j][2]; if (Math.abs(Math.sqrt(dx * dx + dy * dy + dz * dz) - 2 * s) < 0.01) cubeE.push([i, j]); }
    var oct = [[s, 0, 0], [-s, 0, 0], [0, s, 0], [0, -s, 0], [0, 0, s], [0, 0, -s]];
    var octE = []; for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) { var e0 = oct[i][0] - oct[j][0], e1 = oct[i][1] - oct[j][1], e2 = oct[i][2] - oct[j][2], d = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2); if (Math.abs(d - s * Math.SQRT2) < 0.01) octE.push([i, j]); }
    var Pc = cube.map(function (v) { return self.project3D(v[0], v[1], v[2], w, h, scale); });
    var Po = oct.map(function (v) { return self.project3D(v[0], v[1], v[2], w, h, scale); });
    ctx.strokeStyle = "rgba(56,189,248,0.7)"; ctx.lineWidth = 1.5;
    for (i = 0; i < cubeE.length; i++) { var A = Pc[cubeE[i][0]], B = Pc[cubeE[i][1]]; ctx.beginPath(); ctx.moveTo(A.px, A.py); ctx.lineTo(B.px, B.py); ctx.stroke(); }
    ctx.strokeStyle = "rgba(251,146,60,0.7)"; ctx.lineWidth = 1.4;
    for (i = 0; i < octE.length; i++) { var A2 = Po[octE[i][0]], B2 = Po[octE[i][1]]; ctx.beginPath(); ctx.moveTo(A2.px, A2.py); ctx.lineTo(B2.px, B2.py); ctx.stroke(); }
    for (i = 0; i < Pc.length; i++) this.lume(ctx, Pc[i].px, Pc[i].py, Math.max(1.0, 1.8 * Pc[i].persp), "rgba(125,211,252,ALPHA)", Pc[i].persp, 0.6 + lvl);
    for (i = 0; i < Po.length; i++) this.lume(ctx, Po[i].px, Po[i].py, Math.max(1.0, 2.0 * Po[i].persp), "rgba(253,186,116,ALPHA)", Po[i].persp, 0.7 + lvl);
  };

  // MATEMATICA — Membrana circolare (tamburo): modo fondamentale assisimmetrico z = J₀(2,4048·r/R)
  // oscillante nel tempo. Le frequenze dipendono dagli zeri di Bessel: suono inarmonico.
  Spectra3DEngine.prototype.drawDrum3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, j;
    var J0 = function (x) { if (x < 0) x = -x; if (x <= 3) { var t = x / 3; return 1 - 2.2499997 * Math.pow(t, 2) + 1.2656208 * Math.pow(t, 4) - 0.3163866 * Math.pow(t, 6) + 0.0444479 * Math.pow(t, 8) - 0.0039444 * Math.pow(t, 10) + 0.0002100 * Math.pow(t, 12); } var th = x - 0.78539816; return 0.79788456 / Math.sqrt(x) * Math.cos(th); };
    var z0 = 2.4048, R = 1.05, amp = 0.4 * (0.5 + lvl), om = this.time * 1.5, osc = Math.cos(om), Nr = 9, Na = 36;
    ctx.lineWidth = 1.0;
    for (i = 1; i <= Nr; i++) {
      var rr = R * i / Nr; ctx.strokeStyle = "rgba(56,189,248," + (0.25 + 0.3 * i / Nr) + ")"; ctx.beginPath();
      for (j = 0; j <= Na; j++) { var th = (j / Na) * Math.PI * 2, x = rr * Math.cos(th), zc = rr * Math.sin(th), y = -amp * J0(z0 * rr / R) * osc; var p = this.project3D(x, y, zc, w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(45,212,191,0.3)";
    for (j = 0; j < Na; j += 3) { var th2 = (j / Na) * Math.PI * 2; ctx.beginPath(); for (i = 0; i <= Nr; i++) { var rr2 = R * i / Nr, x2 = rr2 * Math.cos(th2), zc2 = rr2 * Math.sin(th2), y2 = -amp * J0(z0 * rr2 / R) * osc; var p2 = this.project3D(x2, y2, zc2, w, h, scale); if (i === 0) ctx.moveTo(p2.px, p2.py); else ctx.lineTo(p2.px, p2.py); } ctx.stroke(); }
    var cc = this.project3D(0, -amp * J0(0) * osc, 0, w, h, scale); this.lume(ctx, cc.px, cc.py, Math.max(1.4, 2.6 * cc.persp * (1 + lvl * 0.3)), "rgba(125,211,252,ALPHA)", cc.persp, 0.7 + lvl);
  };

  // CHIMICA — Impacchettamento compatto (FCC/CCP): atomo centrale e i 12 primi vicini a contatto
  // (numero di coordinazione 12): la disposizione più densa possibile di sfere uguali.
  Spectra3DEngine.prototype.drawPacking3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.26, i, self = this, d = 0.52;
    var dirs = [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]];
    var N = [[0, 0, 0]];
    for (i = 0; i < dirs.length; i++) N.push([dirs[i][0] * d, dirs[i][1] * d, dirs[i][2] * d]);
    var c0 = this.project3D(0, 0, 0, w, h, scale);
    ctx.strokeStyle = "rgba(148,163,184,0.3)"; ctx.lineWidth = 1;
    for (i = 1; i < N.length; i++) { var p = this.project3D(N[i][0], N[i][1], N[i][2], w, h, scale); ctx.beginPath(); ctx.moveTo(c0.px, c0.py); ctx.lineTo(p.px, p.py); ctx.stroke(); }
    var items = N.map(function (a, idx) { return { p: self.project3D(a[0], a[1], a[2], w, h, scale), c: idx === 0 }; });
    items.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < items.length; i++) { var it = items[i]; this.lume(ctx, it.p.px, it.p.py, Math.max(2, (it.c ? 5 : 4) * it.p.persp * (1 + lvl * 0.2)), it.c ? "rgba(253,224,71,ALPHA)" : "rgba(56,189,248,ALPHA)", it.p.persp, 0.7 + lvl); }
  };

  // CHIMICA — Micella: molecole anfifiliche autoassemblate in una sfera; teste idrofile (blu) verso
  // l'acqua esterna, code idrofobiche (arancio) verso l'interno — principio delle membrane.
  Spectra3DEngine.prototype.drawMicelle3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, Nn = 42, R = 1.0, ti = 0.45, spin = this.time * 0.2, heads = [];
    for (i = 0; i < Nn; i++) {
      var uu = 1 - 2 * (i + 0.5) / Nn, ph = i * 2.399963 + spin, rr = Math.sqrt(Math.max(0, 1 - uu * uu));
      var hx = R * rr * Math.cos(ph), hy = R * uu, hz = R * rr * Math.sin(ph);
      var tx = ti * rr * Math.cos(ph), tyy = ti * uu, tz = ti * rr * Math.sin(ph);
      var ph0 = this.project3D(hx, hy, hz, w, h, scale), pt0 = this.project3D(tx, tyy, tz, w, h, scale);
      ctx.strokeStyle = "rgba(251,146,60,0.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ph0.px, ph0.py); ctx.lineTo(pt0.px, pt0.py); ctx.stroke();
      heads.push(ph0);
    }
    heads.sort(function (a, b) { return b.depth - a.depth; });
    for (i = 0; i < heads.length; i++) { var p = heads[i]; this.lume(ctx, p.px, p.py, Math.max(1.3, 2.4 * p.persp * (1 + lvl * 0.3)), "rgba(56,189,248,ALPHA)", p.persp, 0.7 + lvl); }
  };

  // CHIMICA — α-elica proteica: scheletro elicoidale (3,6 residui per giro) con Cα e legami a
  // idrogeno i→i+4 che stabilizzano l'elica (struttura secondaria delle proteine).
  Spectra3DEngine.prototype.drawHelixProt3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, N = 28, R = 0.45, rise = 0.11, spin = this.time * 0.3;
    var pos = function (k) { var ang = k * (2 * Math.PI / 3.6) + spin, yy = (k - N / 2) * rise; return [R * Math.cos(ang), -yy, R * Math.sin(ang)]; };
    ctx.strokeStyle = "rgba(148,163,184,0.6)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i < N; i++) { var q = pos(i), p = this.project3D(q[0], q[1], q[2], w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
    ctx.stroke();
    ctx.strokeStyle = "rgba(125,211,252,0.4)"; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    for (i = 0; i + 4 < N; i += 2) { var a = pos(i), b = pos(i + 4), pa = this.project3D(a[0], a[1], a[2], w, h, scale), pb = this.project3D(b[0], b[1], b[2], w, h, scale); ctx.beginPath(); ctx.moveTo(pa.px, pa.py); ctx.lineTo(pb.px, pb.py); ctx.stroke(); }
    ctx.setLineDash([]);
    var items = []; for (i = 0; i < N; i++) { var q2 = pos(i); items.push(this.project3D(q2[0], q2[1], q2[2], w, h, scale)); }
    items.sort(function (a, b) { return b.depth - a.depth; });
    for (i = 0; i < items.length; i++) { var p2 = items[i]; this.lume(ctx, p2.px, p2.py, Math.max(1.1, 2.0 * p2.persp * (1 + lvl * 0.3)), "rgba(167,139,250,ALPHA)", p2.persp, 0.6 + lvl); }
  };

  // FISICA — Moto del proiettile: ventaglio di parabole a vari angoli con la stessa velocità
  // iniziale; a 45° la gittata è massima (in assenza d'attrito). Composizione di moti.
  Spectra3DEngine.prototype.drawProjectile3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.28, i, a, g = 1.0, v = 1.5;
    var angs = [20, 35, 45, 55, 70], cols = ["rgba(56,189,248,", "rgba(94,234,212,", "rgba(253,224,71,", "rgba(251,146,60,", "rgba(167,139,250,"];
    for (a = 0; a < angs.length; a++) {
      var th = angs[a] * Math.PI / 180, zoff = (a - 2) * 0.33, Tf = 2 * v * Math.sin(th) / g;
      ctx.strokeStyle = cols[a] + "0.8)"; ctx.lineWidth = 1.5; ctx.beginPath();
      for (i = 0; i <= 40; i++) { var t = Tf * i / 40, x = v * Math.cos(th) * t - 1.1, y = -(v * Math.sin(th) * t - 0.5 * g * t * t) + 0.7; var p = this.project3D(x, y, zoff, w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.stroke();
      var tt = (this.time * 0.5) % 1, tc = Tf * tt, xt = v * Math.cos(th) * tc - 1.1, yt = -(v * Math.sin(th) * tc - 0.5 * g * tc * tc) + 0.7;
      var pm = this.project3D(xt, yt, zoff, w, h, scale); this.lume(ctx, pm.px, pm.py, Math.max(1.2, 2.2 * pm.persp * (1 + lvl * 0.3)), cols[a] + "ALPHA)", pm.persp, 0.7 + lvl);
    }
  };

  // FISICA — Effetto Doppler: una sorgente in moto emette fronti d'onda sferici; davanti si
  // comprimono (frequenza più alta), dietro si dilatano (più bassa). Base di radar, sonar, redshift.
  Spectra3DEngine.prototype.drawDoppler3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j, vs = 0.28, c = 0.5, dt = 0.6, n = 7, frac = this.time % dt;
    ctx.lineWidth = 1.1;
    for (i = 0; i < n; i++) {
      var tau = frac + i * dt, cx = -vs * tau, rad = c * tau;
      ctx.strokeStyle = "rgba(125,211,252," + Math.max(0.1, 0.55 - 0.06 * i) + ")"; ctx.beginPath();
      for (j = 0; j <= 44; j++) { var ph = (j / 44) * Math.PI * 2, x = cx + rad * Math.cos(ph), z = rad * Math.sin(ph); var p = this.project3D(x, 0, z, w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
      ctx.stroke();
    }
    var ps = this.project3D(0, 0, 0, w, h, scale); this.lume(ctx, ps.px, ps.py, Math.max(1.5, 3 * ps.persp * (1 + lvl * 0.3)), "rgba(248,113,113,ALPHA)", ps.persp, 0.9 + lvl);
  };

  // FISICA — Galassia a spirale: bracci logaritmici di stelle attorno al bulge. La curva di
  // rotazione piatta alle grandi distanze è l'indizio osservativo della materia oscura.
  Spectra3DEngine.prototype.drawGalaxy3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, arm, self = this, spin = this.time * 0.15, pts = [], perArm = 120, b = 0.25;
    for (arm = 0; arm < 2; arm++) {
      var off = arm * Math.PI;
      for (i = 0; i < perArm; i++) {
        var th = (i / perArm) * Math.PI * 3, r = 0.12 * Math.exp(b * th);
        if (r > 1.15) break;
        var jitter = (((i * 73 + arm * 131) % 17) / 17 - 0.5) * 0.12, aa = th + off + spin;
        pts.push({ p: self.project3D(r * Math.cos(aa) + jitter, (((i * 37) % 11) / 11 - 0.5) * 0.08 * r, r * Math.sin(aa) + jitter, w, h, scale), r: r });
      }
    }
    for (i = 0; i < 40; i++) { var uu = 1 - 2 * (i + 0.5) / 40, ph = i * 2.4, rr = Math.sqrt(Math.max(0, 1 - uu * uu)) * 0.12; pts.push({ p: self.project3D(rr * Math.cos(ph), 0.12 * uu, rr * Math.sin(ph), w, h, scale), r: 0 }); }
    pts.sort(function (a, b2) { return b2.p.depth - a.p.depth; });
    for (i = 0; i < pts.length; i++) { var it = pts[i], col = it.r < 0.1 ? "rgba(253,224,71,ALPHA)" : (it.r < 0.6 ? "rgba(226,232,240,ALPHA)" : "rgba(125,211,252,ALPHA)"); this.lume(ctx, it.p.px, it.p.py, Math.max(0.7, 1.3 * it.p.persp * (1 + lvl * 0.3)), col, it.p.persp, 0.5 + lvl * 0.5); }
  };

  // FISICA — Ritratto di fase del pendolo: nel piano (θ, ω) le piccole oscillazioni sono orbite
  // chiuse, le rotazioni complete sono curve aperte ondulate; la separatrice divide i due regimi.
  Spectra3DEngine.prototype.drawPhase3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.26, i, k, Es = [-0.8, -0.4, 0.0, 0.4, 1.0, 1.6];
    ctx.lineWidth = 1.2;
    for (k = 0; k < Es.length; k++) {
      var E = Es[k], sep = Math.abs(E - 1.0) < 0.06, sgn;
      ctx.strokeStyle = sep ? "rgba(248,113,113,0.8)" : "rgba(125,211,252,0.5)";
      for (sgn = -1; sgn <= 1; sgn += 2) {
        ctx.beginPath(); var started = false;
        for (i = 0; i <= 120; i++) { var th = -Math.PI + 2 * Math.PI * i / 120, val = 2 * (E + Math.cos(th)); if (val < 0) { started = false; continue; } var om = sgn * Math.sqrt(val); var p = this.project3D(th / Math.PI, -om * 0.5, 0, w, h, scale); if (!started) { ctx.moveTo(p.px, p.py); started = true; } else ctx.lineTo(p.px, p.py); }
        ctx.stroke();
      }
    }
    var ph = this.time * 1.2, th0 = 1.4 * Math.sin(ph), om0 = 1.4 * Math.cos(ph) * 0.7;
    var pm = this.project3D(th0 / Math.PI, -om0 * 0.5, 0, w, h, scale); this.lume(ctx, pm.px, pm.py, Math.max(1.3, 2.4 * pm.persp * (1 + lvl * 0.3)), "rgba(253,224,71,ALPHA)", pm.persp, 0.7 + lvl);
  };

  // MATEMATICA — Rosa polare (rodonea) r = cos(k·θ): con k dispari ha k petali, con k pari 2k;
  // esempio di curva armonica in coordinate polari, qui sollevata leggermente in 3D.
  Spectra3DEngine.prototype.drawRose3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32, i, k = 5, N = 400, spin = this.time * 0.3;
    ctx.strokeStyle = "rgba(244,114,182,0.8)"; ctx.lineWidth = 1.6; ctx.beginPath();
    for (i = 0; i <= N; i++) { var th = (i / N) * Math.PI * 2, r = Math.cos(k * th), x = r * Math.cos(th + spin), z = r * Math.sin(th + spin), y = -0.18 * r * Math.sin(2 * th); var p = this.project3D(x, y, z, w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); }
    ctx.stroke();
    for (i = 0; i <= N; i += 12) { var th2 = (i / N) * Math.PI * 2, r2 = Math.cos(k * th2), p2 = this.project3D(r2 * Math.cos(th2 + spin), -0.18 * r2 * Math.sin(2 * th2), r2 * Math.sin(th2 + spin), w, h, scale); this.lume(ctx, p2.px, p2.py, Math.max(0.9, 1.6 * p2.persp), "rgba(251,207,232,ALPHA)", p2.persp, 0.5 + lvl); }
  };

  // MATEMATICA — Catenoide: superficie minima di rotazione della catenaria, duale dell'elicoide
  // (l'una si deforma nell'altra mantenendo H=0). Forma della pellicola di sapone tra due anelli.
  Spectra3DEngine.prototype.drawCatenoid3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j, p, Nu = 24, Nv = 16, spin = this.time * 0.3, c = 0.6, H = 0.8;
    var pos = function (u, v) { var yy = (v - 0.5) * H * 2, rr = c * Math.cosh(yy / c), ang = u * Math.PI * 2 + spin; return [rr * Math.cos(ang), yy, rr * Math.sin(ang)]; };
    ctx.lineWidth = 1;
    for (i = 0; i <= Nu; i += 2) { var u = i / Nu; ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.beginPath(); for (j = 0; j <= Nv; j++) { var q = pos(u, j / Nv); p = this.project3D(q[0], q[1], q[2], w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); } ctx.stroke(); }
    for (j = 0; j <= Nv; j += 2) { ctx.strokeStyle = "rgba(45,212,191,0.4)"; ctx.beginPath(); for (i = 0; i <= Nu; i++) { var q2 = pos(i / Nu, j / Nv); p = this.project3D(q2[0], q2[1], q2[2], w, h, scale); if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); } ctx.stroke(); }
  };

  // MATEMATICA — Bottiglia di Klein: superficie chiusa non orientabile (senza dentro né fuori),
  // nell'immersione classica in 3D che si autointerseca. Analogo bidimensionale del nastro di Möbius.
  Spectra3DEngine.prototype.drawKlein3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.26, i, j, p, Nu = 40, Nv = 14, R = 0.9, s = 0.5;
    var pos = function (u, v) { var cu = Math.cos(u / 2), su = Math.sin(u / 2), f = R + cu * Math.sin(v) - su * Math.sin(2 * v); return [s * f * Math.cos(u), s * 1.2 * (su * Math.sin(v) + cu * Math.sin(2 * v)), s * f * Math.sin(u)]; };
    ctx.lineWidth = 1;
    for (i = 0; i <= Nu; i += 1) { var u = (i / Nu) * Math.PI * 2; ctx.strokeStyle = "rgba(167,139,250,0.45)"; ctx.beginPath(); for (j = 0; j <= Nv; j++) { var q = pos(u, (j / Nv) * Math.PI * 2); p = this.project3D(q[0], q[1], q[2], w, h, scale); if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py); } ctx.stroke(); }
  };

  // MATEMATICA — Tesseratto (ipercubo 4D): i 16 vertici (±1)⁴ ruotano nel piano x-w e vengono
  // proiettati da 4D a 3D; il "cubo dentro il cubo" è l'ombra tridimensionale di un cubo 4D.
  Spectra3DEngine.prototype.drawTesseract3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, j, self = this, a = this.time * 0.4, ca = Math.cos(a), sa = Math.sin(a), V = [];
    for (i = 0; i < 16; i++) V.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1, (i & 8) ? 1 : -1]);
    var P2 = V.map(function (v) { var x = v[0] * ca - v[3] * sa, wc = v[0] * sa + v[3] * ca, kk = 2.2 / (2.2 + wc); return self.project3D(x * kk * 0.7, v[1] * kk * 0.7, v[2] * kk * 0.7, w, h, scale); });
    ctx.strokeStyle = "rgba(167,139,250,0.6)"; ctx.lineWidth = 1.1;
    for (i = 0; i < 16; i++) for (j = i + 1; j < 16; j++) { var d = i ^ j; if (d && !(d & (d - 1))) { var A = P2[i], B = P2[j]; ctx.beginPath(); ctx.moveTo(A.px, A.py); ctx.lineTo(B.px, B.py); ctx.stroke(); } }
    for (i = 0; i < 16; i++) this.lume(ctx, P2[i].px, P2[i].py, Math.max(0.9, 1.6 * P2[i].persp), "rgba(199,210,254,ALPHA)", P2[i].persp, 0.5 + lvl);
  };

  // MATEMATICA — Diagramma di biforcazione (mappa logistica xₙ₊₁ = r·xₙ(1−xₙ)): al crescere di r
  // il punto fisso si sdoppia (raddoppi di periodo) fino al caos — una via universale al caos.
  Spectra3DEngine.prototype.drawLogistic3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, i, ri, items = [];
    for (ri = 0; ri <= 160; ri++) {
      var r = 2.6 + (4.0 - 2.6) * ri / 160, x = 0.5;
      for (i = 0; i < 60; i++) x = r * x * (1 - x);
      for (i = 0; i < 22; i++) { x = r * x * (1 - x); items.push(this.project3D((r - 3.3) / 0.7, -(x - 0.5) * 1.6, 0, w, h, scale)); }
    }
    for (i = 0; i < items.length; i++) { var p = items[i]; this.lume(ctx, p.px, p.py, Math.max(0.5, 0.8 * p.persp), "rgba(45,212,191,ALPHA)", p.persp, 0.35 + lvl * 0.4); }
  };

  Spectra3DEngine.prototype.drawOrbital3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34, total = 280, pts = [], i;
    for (i = 0; i < total; i++) {
      var phi = (i / total) * Math.PI * 2;
      var theta = (i * 0.61803398875) * Math.PI;
      var lobe = Math.sin(2 * theta) * Math.cos(3 * phi + this.time * 1.4);
      var r = (0.72 + Math.abs(lobe) * 0.92) * (1 + lvl * 0.24);
      var x = r * Math.sin(theta) * Math.cos(phi);
      var y = r * Math.cos(theta);
      var z = r * Math.sin(theta) * Math.sin(phi);
      pts.push({ p: this.project3D(x, y, z, w, h, scale), lobe: lobe });
    }
    pts.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < pts.length; i++) {
      var it = pts[i];
      var col = it.lobe >= 0 ? "rgba(56, 189, 248, ALPHA)" : "rgba(251, 146, 60, ALPHA)";
      var rad = Math.max(1.1, (2.0 + lvl * 1.6) * it.p.persp);
      this.lume(ctx, it.p.px, it.p.py, rad, col, it.p.persp, lvl);
    }
  };

  Spectra3DEngine.prototype.drawWave3D = function (ctx, w, h, lvl) {
    var n = this.n, scale = Math.min(w, h) * 0.36;
    ctx.shadowBlur = 7 + lvl * 6; ctx.shadowColor = "rgba(56,189,248,0.8)";
    for (var i = 1; i < n - 1; i += 2) {
      ctx.beginPath();
      for (var j = 1; j < n - 1; j++) {
        var nx = (i / (n - 1)) * 2 - 1;
        var nz = (j / (n - 1)) * 2 - 1;
        var ny = -this.u[i][j] * (0.45 + lvl * 0.28);
        var p = this.project3D(nx * 1.25, ny, nz * 1.25, w, h, scale);
        if (j === 1) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = i % 4 === 1 ? "rgba(45, 212, 191, 0.9)" : "rgba(56, 189, 248, 0.58)";
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  Spectra3DEngine.prototype.drawCosmicJets3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    for (var i = 0; i < this.particles.length; i++) {
      var pt = this.particles[i];
      pt.angle += pt.speed * (1 + lvl * 1.4);
      var r = pt.radius * (0.65 + 0.35 * Math.sin(this.time * 2 + pt.z * 3)) * (1 + lvl * 0.25);
      var x = r * Math.cos(pt.angle);
      var y = pt.z * (0.85 + lvl * 0.35);
      var z = r * Math.sin(pt.angle);
      var p = this.project3D(x, y, z, w, h, scale);
      var col = y >= 0 ? "rgba(125, 211, 252, ALPHA)" : "rgba(253, 186, 116, ALPHA)";
      this.lume(ctx, p.px, p.py, Math.max(1.0, 1.9 * p.persp), col, p.persp, lvl);
    }
  };

  Spectra3DEngine.prototype.drawPES3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    ctx.shadowBlur = 8 + lvl * 6; ctx.shadowColor = "rgba(192,132,252,0.75)";
    for (var i = -12; i <= 12; i += 2) {
      ctx.beginPath();
      for (var j = -12; j <= 12; j++) {
        var x = i / 12, z = j / 12;
        var barrier = 0.72 * Math.exp(-(x * x * 3.8 + z * z * 1.4));
        var ripple = 0.28 * Math.cos(x * 3.2 - this.time) * Math.sin(z * 2.8 + this.time * 0.7);
        var y = -(barrier - ripple) * (1 + lvl * 0.25);
        var p = this.project3D(x * 1.25, y, z * 1.25, w, h, scale);
        if (j === -12) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(192, 132, 252, 0.82)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  Spectra3DEngine.prototype.drawSpectrum3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.35, lines = 12;
    ctx.shadowBlur = 7 + lvl * 6; ctx.shadowColor = "rgba(56,189,248,0.7)";
    for (var l = 0; l < lines; l++) {
      var zNorm = (l / (lines - 1)) * 2 - 1;
      var decay = Math.exp(-Math.pow((l - 2) / 5.5, 2));
      ctx.beginPath();
      for (var s = 0; s <= 40; s++) {
        var xNorm = (s / 40) * 2 - 1;
        var peaks =
          0.55 * Math.exp(-Math.pow((xNorm + 0.45) * 9, 2)) +
          0.85 * Math.exp(-Math.pow((xNorm - 0.1) * 11, 2)) +
          0.45 * Math.exp(-Math.pow((xNorm - 0.55) * 10, 2));
        var yNorm = -peaks * decay * (0.7 + lvl * 0.5) * Math.cos(this.time * 2.2 + l * 0.4);
        var p = this.project3D(xNorm * 1.2, yNorm, zNorm * 0.9, w, h, scale);
        if (s === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = l % 2 === 0 ? "rgba(56, 189, 248, 0.9)" : "rgba(52, 211, 153, 0.7)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  // ============================================================================
  // 4. MONTAGGIO NELLA SEZIONE NATIVA (nessun pannello flottante)
  // ============================================================================
  function montaUltra3D(div, registraRidisegno) {
    var F = globale.BSIFisica;
    var T = function (it, en) { return (F && F.t) ? F.t(it, en) : it; };

    var wrap = document.createElement("div");
    wrap.className = "bsi-ultra3d";
    wrap.innerHTML =
      '<div class="u3d-barra">' +
        '<button type="button" class="u3d-m on" data-m="orbital">' + T("Orbitale 3D", "Orbital 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="wave3d">' + T("Onda 3D", "Wave 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="cosmic">' + T("Flusso 3D", "Jets 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="pes3d">' + T("PES 3D", "PES 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="spectrum3d">' + T("Spettro 3D", "Spectrum 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="wormhole3d">' + T("🌌 Spaziotempo", "🌌 Spacetime") + '</button>' +
        '<button type="button" class="u3d-m" data-m="lattice">' + T("💎 Reticolo", "💎 Lattice") + '</button>' +
        '<button type="button" class="u3d-m" data-m="emwave">' + T("📡 Onda EM", "📡 EM Wave") + '</button>' +
        '<button type="button" class="u3d-m" data-m="mathsurf">' + T("📐 Sella 3D", "📐 Saddle 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="dorbital">' + T("💠 Orbitale d", "💠 d-Orbital") + '</button>' +
        '<button type="button" class="u3d-m" data-m="vsepr">' + T("🔺 VSEPR CH₄", "🔺 VSEPR CH₄") + '</button>' +
        '<button type="button" class="u3d-m" data-m="benzene">' + T("🔮 Benzene π", "🔮 Benzene π") + '</button>' +
        '<button type="button" class="u3d-m" data-m="kepler">' + T("🪐 Keplero", "🪐 Kepler") + '</button>' +
        '<button type="button" class="u3d-m" data-m="dipole">' + T("🧲 Dipolo B", "🧲 B Dipole") + '</button>' +
        '<button type="button" class="u3d-m" data-m="interf">' + T("🌊 Interferenza", "🌊 Interference") + '</button>' +
        '<button type="button" class="u3d-m" data-m="lorenz">' + T("🦋 Lorenz", "🦋 Lorenz") + '</button>' +
        '<button type="button" class="u3d-m" data-m="torus">' + T("🍩 Toro", "🍩 Torus") + '</button>' +
        '<button type="button" class="u3d-m" data-m="mobius">' + T("♾️ Möbius", "♾️ Möbius") + '</button>' +
        '<button type="button" class="u3d-m" data-m="fullerene">' + T("⚽ Fullerene C₆₀", "⚽ Fullerene C₆₀") + '</button>' +
        '<button type="button" class="u3d-m" data-m="dna">' + T("🧬 DNA", "🧬 DNA") + '</button>' +
        '<button type="button" class="u3d-m" data-m="diamond">' + T("🔷 Diamante", "🔷 Diamond") + '</button>' +
        '<button type="button" class="u3d-m" data-m="pendulum">' + T("🕰️ Pendoli", "🕰️ Pendulums") + '</button>' +
        '<button type="button" class="u3d-m" data-m="efield">' + T("⚡ Campo E", "⚡ E Field") + '</button>' +
        '<button type="button" class="u3d-m" data-m="gas">' + T("🌡️ Gas cinetico", "🌡️ Kinetic Gas") + '</button>' +
        '<button type="button" class="u3d-m" data-m="fibonacci">' + T("🌻 Fibonacci", "🌻 Fibonacci") + '</button>' +
        '<button type="button" class="u3d-m" data-m="knot">' + T("🪢 Nodo 3D", "🪢 Knot 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="helicoid">' + T("🌀 Elicoide", "🌀 Helicoid") + '</button>' +
        '<button type="button" class="u3d-m" data-m="graphene">' + T("⬡ Grafene", "⬡ Graphene") + '</button>' +
        '<button type="button" class="u3d-m" data-m="hbond">' + T("💧 Legame H", "💧 H-Bond") + '</button>' +
        '<button type="button" class="u3d-m" data-m="moorbital">' + T("🫧 Orbitale σ", "🫧 σ Orbital") + '</button>' +
        '<button type="button" class="u3d-m" data-m="standing">' + T("🧵 Onde stazionarie", "🧵 Standing Waves") + '</button>' +
        '<button type="button" class="u3d-m" data-m="solenoid">' + T("🧲 Solenoide", "🧲 Solenoid") + '</button>' +
        '<button type="button" class="u3d-m" data-m="bohr">' + T("⚛️ Atomo di Bohr", "⚛️ Bohr Atom") + '</button>' +
        '<button type="button" class="u3d-m" data-m="sierpinski">' + T("🔺 Sierpinski", "🔺 Sierpinski") + '</button>' +
        '<button type="button" class="u3d-m" data-m="platonic">' + T("🎲 Solidi platonici", "🎲 Platonic Solids") + '</button>' +
        '<button type="button" class="u3d-m" data-m="drum">' + T("🥁 Membrana (Bessel)", "🥁 Drum (Bessel)") + '</button>' +
        '<button type="button" class="u3d-m" data-m="packing">' + T("🔵 Impacchettamento", "🔵 Close Packing") + '</button>' +
        '<button type="button" class="u3d-m" data-m="micelle">' + T("🫧 Micella", "🫧 Micelle") + '</button>' +
        '<button type="button" class="u3d-m" data-m="helixprot">' + T("🧬 α-elica", "🧬 α-Helix") + '</button>' +
        '<button type="button" class="u3d-m" data-m="projectile">' + T("🎯 Proiettile", "🎯 Projectile") + '</button>' +
        '<button type="button" class="u3d-m" data-m="doppler">' + T("📻 Doppler", "📻 Doppler") + '</button>' +
        '<button type="button" class="u3d-m" data-m="galaxy">' + T("🌌 Galassia", "🌌 Galaxy") + '</button>' +
        '<button type="button" class="u3d-m" data-m="phase">' + T("🌀 Spazio delle fasi", "🌀 Phase Space") + '</button>' +
        '<button type="button" class="u3d-m" data-m="rose">' + T("🌹 Rosa polare", "🌹 Polar Rose") + '</button>' +
        '<button type="button" class="u3d-m" data-m="catenoid">' + T("⏳ Catenoide", "⏳ Catenoid") + '</button>' +
        '<button type="button" class="u3d-m" data-m="klein">' + T("🍶 Klein", "🍶 Klein") + '</button>' +
        '<button type="button" class="u3d-m" data-m="tesseract">' + T("🧊 Tesseratto 4D", "🧊 Tesseract 4D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="logistic">' + T("🦋 Biforcazione", "🦋 Bifurcation") + '</button>' +
        '<button type="button" class="u3d-pulse">' + T("Impulso", "Pulse") + '</button>' +
      '</div>' +
      '<div class="u3d-curve-row">' +
        '<span>' + T("Curvatura / Gola", "Curvature / Throat") + '</span>' +
        '<input type="range" class="u3d-curve" min="0.5" max="2.2" step="0.05" value="1.15" aria-label="' + T("Curvatura dello spaziotempo e raggio della gola del wormhole", "Spacetime curvature and wormhole throat radius") + '">' +
      '</div>' +
      '<canvas class="u3d-stage" aria-label="' + T("Grafico 3D interattivo di Spectra Ultra-3D", "Interactive 3D chart of Spectra Ultra-3D") + '"></canvas>' +
      '<div class="u3d-pannello">' +
        '<select class="u3d-topic" aria-label="' + T("Argomento di spettroscopia", "Spectroscopy topic") + '">' +
          (function () {
            var gruppi = [["Chimica", []], ["Fisica", []], ["Matematica", []], ["Spettroscopia & Relatività", []]];
            var grp = function (cat) { if (/^Chimica/.test(cat)) return 0; if (/^Fisica/.test(cat)) return 1; if (/^Matematica/.test(cat)) return 2; return 3; };
            BIOSPEC_TOPICS.forEach(function (t, i) { gruppi[grp(t.category)][1].push('<option value="' + i + '">' + t.title + '</option>'); });
            return gruppi.map(function (g) { return g[1].length ? '<optgroup label="' + g[0] + ' (' + g[1].length + ')">' + g[1].join("") + '</optgroup>' : ''; }).join("");
          })() +
        '</select>' +
        '<div class="u3d-summary"></div>' +
        '<div class="u3d-azioni">' +
          '<button type="button" class="u3d-speak">🔊 ' + T("Voce 3D", "3D Voice") + '</button>' +
          '<button type="button" class="u3d-quiz">🎯 ' + T("Quiz", "Quiz") + '</button>' +
        '</div>' +
        '<div class="u3d-quizbox" style="display:none"></div>' +
      '</div>';
    div.appendChild(wrap);

    iniettaStile();

    var canvas = wrap.querySelector(".u3d-stage");
    var engine = new Spectra3DEngine(canvas);
    var topicSelect = wrap.querySelector(".u3d-topic");
    var summaryEl = wrap.querySelector(".u3d-summary");
    var quizBox = wrap.querySelector(".u3d-quizbox");
    var botModo = wrap.querySelectorAll(".u3d-m");

    function evidenziaModo(mode) {
      for (var i = 0; i < botModo.length; i++) {
        botModo[i].classList.toggle("on", botModo[i].getAttribute("data-m") === mode);
      }
    }

    function caricaArgomento(idx) {
      var t = BIOSPEC_TOPICS[idx] || BIOSPEC_TOPICS[0];
      summaryEl.textContent = t.summary;
      quizBox.style.display = "none";
      quizBox.innerHTML = "";
      engine.setMode(t.mode);
      evidenziaModo(t.mode);
      return t;
    }

    var current = caricaArgomento(0);
    // riferimento per i banchi di prova (nessun effetto in uso reale)
    try { if (globale.BSISpectraUltra3D) globale.BSISpectraUltra3D._engine = engine; } catch (e) {}

    for (var b = 0; b < botModo.length; b++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var m = btn.getAttribute("data-m");
          engine.setMode(m);
          evidenziaModo(m);
        });
      })(botModo[b]);
    }

    wrap.querySelector(".u3d-pulse").addEventListener("click", function () {
      engine.setMode("wave3d");
      evidenziaModo("wave3d");
      engine.pulseWave(15, 15, 2.5);
    });

    var curveSlider = wrap.querySelector(".u3d-curve");
    if (curveSlider) {
      curveSlider.addEventListener("input", function () {
        var v = parseFloat(curveSlider.value);
        engine.curvature = (isFinite(v) && v > 0) ? v : 1.15;
      });
    }

    topicSelect.addEventListener("change", function () {
      current = caricaArgomento(Number(topicSelect.value));
    });

    wrap.querySelector(".u3d-speak").addEventListener("click", function () {
      parla3d(current.voice);
    });

    wrap.querySelector(".u3d-quiz").addEventListener("click", function () {
      quizBox.style.display = "block";
      var html = '<div class="u3d-q">' + current.quiz.q + '</div><div class="u3d-opts">';
      for (var i = 0; i < current.quiz.opts.length; i++) {
        html += '<button type="button" class="u3d-opt" data-i="' + i + '">' + current.quiz.opts[i] + '</button>';
      }
      html += '</div>';
      quizBox.innerHTML = html;
      parla3d(current.quiz.q);
      var opts = quizBox.querySelectorAll(".u3d-opt");
      for (var j = 0; j < opts.length; j++) {
        (function (ob) {
          ob.addEventListener("click", function () {
            var chosen = Number(ob.getAttribute("data-i"));
            var ok = chosen === current.quiz.ans;
            ob.classList.add(ok ? "giusta" : "sbagliata");
            if (!ok) {
              // evidenzia anche la risposta corretta
              var corr = quizBox.querySelector('.u3d-opt[data-i="' + current.quiz.ans + '"]');
              if (corr) corr.classList.add("giusta");
            }
            parla3d(ok ? T("Esatto!", "Correct!") : (T("Risposta corretta: ", "Correct answer: ") + current.quiz.opts[current.quiz.ans] + "."));
          });
        })(opts[j]);
      }
    });

    // L'animazione gira nel motore comune: rispetta «riduci movimento», si ferma
    // quando la scheda non è visibile, ha i controlli ⏸/▶ ed è indipendente dai fotogrammi.
    if (F && typeof F.anima === "function") {
      F.anima(canvas, function (dt) { engine.passo(dt); }, { rispettaMovimento: true });
    } else {
      // Riserva: un rAF semplice se, per qualche motivo, il motore comune manca.
      var prec = 0;
      var giro = function (ora) {
        var dt = prec ? Math.min(0.05, (ora - prec) / 1000) : 1 / 60;
        prec = ora;
        if (canvas.isConnected) { engine.passo(dt); globale.requestAnimationFrame(giro); }
      };
      globale.requestAnimationFrame(giro);
    }

    // Ridisegno al cambio di larghezza (il passo riadatta da solo la tela).
    if (typeof registraRidisegno === "function") {
      registraRidisegno(function () { try { engine.passo(0); } catch (e) {} });
    }
  }

  function iniettaStile() {
    if (document.getElementById("bsi-ultra3d-stile")) return;
    var css =
      ".bsi-ultra3d{display:flex;flex-direction:column;gap:10px}" +
      ".bsi-ultra3d .u3d-barra{display:flex;gap:6px;flex-wrap:wrap;align-items:center}" +
      ".bsi-ultra3d .u3d-m,.bsi-ultra3d .u3d-pulse{padding:6px 11px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:.82rem;font-weight:700;cursor:pointer;font-family:inherit;min-height:34px}" +
      ".bsi-ultra3d .u3d-m.on{border-color:#38bdf8;background:#0c2340;color:#e0f2fe}" +
      ".bsi-ultra3d .u3d-pulse{margin-left:auto;border-color:#2dd4bf;background:rgba(45,212,191,.14);color:#99f6e4}" +
      ".bsi-ultra3d .u3d-stage{width:100%;height:210px;border-radius:12px;background:#030712;border:1px solid rgba(56,189,248,.28);touch-action:none;display:block}" +
      ".bsi-ultra3d .u3d-curve-row{display:flex;align-items:center;gap:9px;font-size:.8rem;color:#cbd5e1}" +
      ".bsi-ultra3d .u3d-curve-row span{white-space:nowrap}" +
      ".bsi-ultra3d .u3d-curve{flex:1;accent-color:#a78bfa;min-height:28px}" +
      ".bsi-ultra3d .u3d-pannello{background:rgba(15,23,42,.86);padding:11px;border-radius:12px;border:1px solid rgba(148,163,184,.2)}" +
      ".bsi-ultra3d .u3d-topic{width:100%;margin-bottom:8px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:7px 9px;font-size:.86rem;font-family:inherit}" +
      ".bsi-ultra3d .u3d-summary{font-size:.86rem;line-height:1.5;color:#cbd5e1}" +
      ".bsi-ultra3d .u3d-azioni{display:flex;gap:8px;margin-top:9px}" +
      ".bsi-ultra3d .u3d-azioni button{flex:1;padding:8px;border-radius:9px;font-weight:700;font-size:.86rem;cursor:pointer;font-family:inherit;border:1px solid transparent}" +
      ".bsi-ultra3d .u3d-speak{background:#075985;color:#fff}" +
      ".bsi-ultra3d .u3d-quiz{background:rgba(245,158,11,.16);color:#fcd34d;border-color:#f59e0b}" +
      ".bsi-ultra3d .u3d-quizbox{margin-top:10px;font-size:.86rem}" +
      ".bsi-ultra3d .u3d-q{color:#fde68a;margin-bottom:7px;line-height:1.45}" +
      ".bsi-ultra3d .u3d-opts{display:flex;flex-direction:column;gap:5px}" +
      ".bsi-ultra3d .u3d-opt{text-align:left;padding:7px 9px;border-radius:7px;border:1px solid #334155;background:#0f172a;color:#f8fafc;cursor:pointer;font-family:inherit;font-size:.84rem}" +
      ".bsi-ultra3d .u3d-opt.giusta{border-color:#22c55e;background:rgba(34,197,94,.22)}" +
      ".bsi-ultra3d .u3d-opt.sbagliata{border-color:#ef4444;background:rgba(239,68,68,.22)}";
    var st = document.createElement("style");
    st.id = "bsi-ultra3d-stile";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ============================================================================
  // 5. REGISTRAZIONE DELLA SEZIONE (appena BSIFisica è pronto)
  // ============================================================================
  function registra() {
    var F = globale.BSIFisica;
    if (!F || typeof F.sezione !== "function") return false;
    F.sezione("sultra3d", {
      titolo: ["🧊 Spectra Ultra-3D", "🧊 Spectra Ultra-3D"],
      sotto: [
        "Quarantotto modalità 3D reattive alla voce di Spectra e un vasto catalogo di argomenti (verso 1000), ciascuno completo di teoria, voce e quiz, per chimica, fisica e matematica: dagli orbitali, onda, getti, superficie di energia potenziale, spettro e Spaziotempo/Wormhole, ai reticoli (NaCl, diamante, grafene, impacchettamento compatto), onda EM, campi elettrici e magnetici, solenoide, atomo di Bohr, VSEPR, benzene, orbitale molecolare σ, micella, α-elica e DNA; orbite di Keplero, moto del proiettile, pendoli, onde stazionarie, interferenza, effetto Doppler, gas cinetico e galassia a spirale; superfici (sella, toro, Möbius, elicoide, catenoide, Klein), frattali (Lorenz, Sierpinski, biforcazione), Fibonacci, rosa polare, nodo, tesseratto 4D, solidi platonici e membrana di Bessel — con teoria parlata e quiz. Il selettore raggruppa gli argomenti per materia. Si ruota col dito o il mouse, si ingrandisce con la rotellina, si regola la curvatura col cursore.",
        "Forty-eight voice-reactive 3D modes plus a vast catalogue of topics (toward 1000), each with full theory, voice and a quiz, across chemistry, physics and maths: orbitals, wave, jets, PES, spectrum and Spacetime/Wormhole; lattices (NaCl, diamond, graphene, close packing), EM wave, electric and magnetic fields, solenoid, Bohr atom, VSEPR, benzene, σ molecular orbital, micelle, α-helix and DNA; Kepler orbits, projectile motion, pendulums, standing waves, interference, Doppler, kinetic gas and spiral galaxy; surfaces (saddle, torus, Möbius, helicoid, catenoid, Klein), fractals (Lorenz, Sierpinski, bifurcation), Fibonacci, polar rose, knot, 4D tesseract, Platonic solids and Bessel drum — with spoken theory and a quiz. The selector groups topics by subject. Rotate with a finger or the mouse, zoom with the wheel, tune curvature with the slider."
      ],
      schede: [
        { nome: ["🧊 Ultra-3D", "🧊 Ultra-3D"], costruisci: montaUltra3D }
      ]
    });
    return true;
  }

  if (!registra()) {
    // BSIFisica non ancora pronto: riprova a DOMContentLoaded e con qualche ritentativo breve.
    var tentativi = 0;
    var riprova = function () {
      if (registra() || tentativi++ > 40) return;
      globale.setTimeout(riprova, 120);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", riprova);
    }
    globale.setTimeout(riprova, 120);
  }

  // ============================================================================
  // 6. API PUBBLICA (nessun effetto collaterale globale)
  // ============================================================================
  globale.BSISpectraUltra3D = {
    versione: VERSIONE,
    topics: BIOSPEC_TOPICS,
    Engine: Spectra3DEngine,
    parla3d: parla3d,
    taci: fermaVoce,
    monta: montaUltra3D,
    registra: registra
  };
})(typeof window !== "undefined" ? window : this);
