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

  // ══════════════════════════════════════════════════════════════════════
  // CATALOGO ESTESO — LOTTO 2 (verso 300): +182 argomenti con teoria + voce + quiz.
  // ══════════════════════════════════════════════════════════════════════
  var CAT_LOTTI2 = [
U("chem_sn2_l2", "Chimica — Reazioni Organiche", "Sostituzione Nucleofila SN2", "pes3d",
      "La SN2 è una reazione concertata in un solo stadio: il nucleofilo attacca il carbonio dal lato opposto al gruppo uscente (attacco dorsale), con inversione di configurazione (inversione di Walden). La cinetica è del secondo ordine (v = k[substrato][Nu]); è favorita da substrati primari e nucleofili forti.",
      "La esse-enne-due avviene in un solo stadio: il nucleofilo attacca dal lato opposto al gruppo uscente e ribalta la configurazione, come un ombrello al vento. La velocità dipende sia dal substrato sia dal nucleofilo, ed è favorita dai substrati primari.",
      "Nella reazione SN2 la stereochimica al carbonio porta a:", "inversione di configurazione (Walden)", "ritenzione totale", "racemizzazione completa", 0),
    U("chem_sn1_l2", "Chimica — Reazioni Organiche", "Sostituzione Nucleofila SN1", "pes3d",
      "La SN1 procede in due stadi: formazione lenta di un carbocatione (stadio determinante) e rapido attacco del nucleofilo. La cinetica è del primo ordine (v = k[substrato]); è favorita da substrati terziari (carbocatione stabile) e dà racemizzazione perché il nucleofilo attacca da entrambi i lati.",
      "La esse-enne-uno avviene in due stadi: prima si forma lentamente un carbocatione, poi il nucleofilo lo attacca rapidamente. La velocità dipende solo dal substrato, è favorita dai terziari e porta a racemizzazione.",
      "La velocità della reazione SN1 dipende:", "solo dalla concentrazione del substrato", "dal substrato e dal nucleofilo", "solo dal nucleofilo", 0),
    U("chem_e2_l2", "Chimica — Reazioni Organiche", "Eliminazione E2 & Regola di Zaitsev", "pes3d",
      "L'E2 è concertata: una base strappa un protone mentre il gruppo uscente parte, formando un doppio legame; richiede geometria anti-periplanare. Segue di norma la regola di Zaitsev (alchene più sostituito, più stabile); basi ingombrate favoriscono invece il prodotto Hofmann.",
      "Nell'eliminazione e-due una base toglie un protone mentre il gruppo uscente parte, in un solo stadio, formando un doppio legame. Di solito si ottiene l'alchene più sostituito, secondo la regola di Zaitsev.",
      "L'eliminazione E2 richiede che H e gruppo uscente siano in disposizione:", "anti-periplanare", "sin-periplanare", "perpendicolare", 0),
    U("chem_e1_l2", "Chimica — Reazioni Organiche", "Eliminazione E1 & Carbocationi", "pes3d",
      "L'E1 procede in due stadi come la SN1: formazione del carbocatione, poi perdita di un protone che forma il doppio legame. È del primo ordine, favorita da substrati terziari e solventi polari protici; compete sempre con la SN1 sullo stesso intermedio.",
      "L'eliminazione e-uno avviene in due stadi, come la esse-enne-uno: prima si forma un carbocatione, poi si perde un protone creando il doppio legame. È del primo ordine e compete con la sostituzione.",
      "L'eliminazione E1 condivide con la SN1:", "la formazione di un carbocatione intermedio", "l'inversione di Walden", "la cinetica del secondo ordine", 0),
    U("chem_markovnikov_l2", "Chimica — Reazioni Organiche", "Addizione Elettrofila & Regola di Markovnikov", "pes3d",
      "Nell'addizione elettrofila a un alchene (es. HX) il protone si lega al carbonio con più idrogeni, così il carbocatione si forma sul carbonio più sostituito (più stabile): regola di Markovnikov. L'orientamento riflette la stabilità del carbocatione intermedio.",
      "Nell'addizione di un acido a un alchene, secondo Markovnikov l'idrogeno va sul carbonio che ne ha già di più, perché così il carbocatione si forma sul carbonio più sostituito, che è più stabile.",
      "La regola di Markovnikov è governata dalla stabilità:", "del carbocatione intermedio", "del gruppo uscente", "del nucleofilo", 0),
    U("chem_antimarkovnikov_l2", "Chimica — Reazioni Organiche", "Addizione Radicalica Anti-Markovnikov", "pes3d",
      "In presenza di perossidi, l'addizione di HBr a un alchene procede per via radicalica e dà il prodotto anti-Markovnikov: il bromo si lega al carbonio meno sostituito. L'orientamento deriva dalla stabilità del radicale intermedio, non del carbocatione.",
      "Con i perossidi l'addizione di acido bromidrico a un alchene avviene per via radicalica e dà il prodotto anti-Markovnikov, con il bromo sul carbonio meno sostituito, perché conta la stabilità del radicale.",
      "L'addizione radicalica di HBr (con perossidi) dà orientamento:", "anti-Markovnikov", "Markovnikov", "casuale", 0),
    U("chem_sea_l2", "Chimica — Reazioni Organiche", "Sostituzione Elettrofila Aromatica", "benzene",
      "Nella sostituzione elettrofila aromatica un elettrofilo rimpiazza un idrogeno dell'anello: si forma un intermedio arenio (complesso di Wheland) e si ripristina l'aromaticità per perdita di H⁺. I sostituenti già presenti orientano (orto/para attivanti, meta disattivanti).",
      "Nella sostituzione elettrofila aromatica un elettrofilo prende il posto di un idrogeno dell'anello, passando per un intermedio che poi riacquista l'aromaticità. I gruppi già presenti decidono dove entra il nuovo, in orto-para o in meta.",
      "Nella sostituzione elettrofila aromatica l'aromaticità viene:", "ripristinata nel secondo stadio (perdita di H⁺)", "persa definitivamente", "mai coinvolta", 0),
    U("chem_friedelcrafts_l2", "Chimica — Reazioni Organiche", "Acilazione e Alchilazione di Friedel-Crafts", "benzene",
      "Le reazioni di Friedel-Crafts introducono gruppi alchilici o acilici sull'anello aromatico usando un acido di Lewis (AlCl₃) che genera il carbocatione/acilio elettrofilo. L'acilazione evita i riarrangiamenti tipici dell'alchilazione e non dà polisostituzione.",
      "Le reazioni di Friedel-Crafts aggiungono gruppi alchilici o acilici all'anello aromatico con l'aiuto di un acido di Lewis come il cloruro di alluminio. L'acilazione è più pulita dell'alchilazione, che può dare riarrangiamenti.",
      "Nelle reazioni di Friedel-Crafts il catalizzatore AlCl₃ agisce come:", "acido di Lewis che genera l'elettrofilo", "base forte", "nucleofilo", 0),
    U("chem_grignard_l2", "Chimica — Reazioni Organiche", "Reattivi di Grignard & Sintesi di Alcoli", "pes3d",
      "I reattivi di Grignard (R-MgX) hanno un carbonio nucleofilo (carbanione) che attacca i carbonili: con aldeidi/chetoni formano alcoli, con la CO₂ acidi carbossilici. Vanno usati in ambiente anidro perché reagiscono violentemente con l'acqua.",
      "I reattivi di Grignard hanno un carbonio con carattere di carbanione, nucleofilo, che attacca i gruppi carbonilici formando alcoli. Sono sensibilissimi all'acqua, quindi si usano in ambiente anidro.",
      "Un reattivo di Grignard che attacca un chetone forma, dopo idrolisi:", "un alcol terziario", "un acido carbossilico", "un alcano", 0),
    U("chem_aldolica_l2", "Chimica — Reazioni Organiche", "Condensazione Aldolica", "pes3d",
      "Nella condensazione aldolica l'enolato di un composto carbonilico (formato da una base sul carbonio α) attacca il carbonile di un'altra molecola, dando un β-idrossicarbonile (aldolo); la disidratazione forma un'enone α,β-insaturo. È un modo per creare legami C–C.",
      "Nella condensazione aldolica un enolato, cioè un carbonile reso nucleofilo sul carbonio alfa da una base, attacca un altro carbonile formando un beta-idrossicarbonile, che poi può disidratarsi. Serve a creare legami carbonio-carbonio.",
      "La condensazione aldolica serve soprattutto a:", "formare nuovi legami carbonio-carbonio", "rompere anelli aromatici", "ridurre i metalli", 0),
    U("chem_dielsalder_l2", "Chimica — Reazioni Organiche", "Reazione di Diels-Alder (cicloaddizione [4+2])", "benzene",
      "La Diels-Alder è una cicloaddizione [4+2] concertata tra un diene (in conformazione s-cis) e un dienofilo, che forma un cicloesene con controllo stereospecifico (addizione syn). È favorita da dienofili poveri di elettroni ed è termicamente permessa (regole di Woodward-Hoffmann).",
      "La reazione di Diels-Alder unisce un diene e un dienofilo in un solo passo formando un anello a sei termini. È stereospecifica e favorita quando il dienofilo è povero di elettroni; è una cicloaddizione quattro più due.",
      "La reazione di Diels-Alder è una cicloaddizione di tipo:", "[4+2]", "[2+2]", "[3+3]", 0),
    U("chem_esterificazione_l2", "Chimica — Reazioni Organiche", "Esterificazione di Fischer", "pes3d",
      "L'esterificazione di Fischer combina un acido carbossilico e un alcol, catalizzata da acido, per dare un estere e acqua. È un equilibrio: si sposta verso l'estere con eccesso di reagente o rimuovendo l'acqua. È il meccanismo inverso dell'idrolisi acida degli esteri.",
      "L'esterificazione di Fischer fa reagire un acido carbossilico con un alcol, con un catalizzatore acido, formando un estere e acqua. È un equilibrio che si sposta eliminando l'acqua o usando un reagente in eccesso.",
      "L'esterificazione di Fischer produce, oltre all'estere:", "acqua", "idrogeno gassoso", "anidride carbonica", 0),
    U("chem_saponificazione_l2", "Chimica — Reazioni Organiche", "Saponificazione & Tensioattivi", "micelle",
      "La saponificazione è l'idrolisi basica di un estere (in particolare dei trigliceridi) che dà alcol (glicerolo) e sale dell'acido grasso (sapone). Le molecole di sapone, anfifiliche, formano micelle che inglobano lo sporco grasso, rendendolo disperdibile in acqua.",
      "La saponificazione è l'idrolisi basica dei grassi: produce glicerolo e i sali degli acidi grassi, cioè il sapone. Queste molecole anfifiliche formano micelle che catturano lo sporco grasso e lo disperdono in acqua.",
      "La saponificazione di un grasso con una base forte produce:", "sapone (sale dell'acido grasso) e glicerolo", "solo anidride carbonica", "un idrocarburo", 0),
    U("chem_ossidazione_alcoli_l2", "Chimica — Reazioni Organiche", "Ossidazione di Alcoli", "pes3d",
      "Gli alcoli primari si ossidano ad aldeidi e poi ad acidi carbossilici; i secondari a chetoni; i terziari non si ossidano facilmente (manca l'H sul carbonio). Ossidanti blandi (PCC) si fermano all'aldeide, quelli forti (KMnO₄, K₂Cr₂O₇) arrivano all'acido.",
      "Gli alcoli primari si ossidano ad aldeidi e poi ad acidi, i secondari a chetoni, i terziari quasi non si ossidano perché manca l'idrogeno sul carbonio. Ossidanti blandi si fermano all'aldeide.",
      "Un alcol secondario, per ossidazione, dà:", "un chetone", "un acido carbossilico", "un alcano", 0),
    U("chem_idrogenazione_l2", "Chimica — Reazioni Organiche", "Idrogenazione Catalitica", "packing",
      "L'idrogenazione aggiunge H₂ a doppi/tripli legami su un catalizzatore metallico (Pt, Pd, Ni): gli alcheni diventano alcani. L'addizione è syn (dalla stessa faccia); il catalizzatore di Lindlar ferma gli alchini all'alchene cis. Processo chiave per grassi e carburanti.",
      "L'idrogenazione catalitica aggiunge idrogeno ai doppi e tripli legami su un metallo come platino o palladio, trasformando gli alcheni in alcani. L'aggiunta è syn, dalla stessa faccia, e il catalizzatore di Lindlar si ferma all'alchene cis.",
      "L'idrogenazione catalitica di un alchene su Pt/Pd produce:", "un alcano (addizione syn di H₂)", "un alchino", "un alcol", 0),
    U("chem_radicalica_l2", "Chimica — Reazioni Organiche", "Alogenazione Radicalica (meccanismo a catena)", "pes3d",
      "L'alogenazione radicalica degli alcani avviene in tre fasi: inizio (omolisi di X₂ per luce/calore), propagazione (il radicale strappa un H e si rigenera) e terminazione (due radicali si combinano). La selettività segue la stabilità dei radicali (terziario > secondario > primario).",
      "L'alogenazione radicalica di un alcano procede a catena in tre fasi: inizio, con la rottura della molecola di alogeno, propagazione, che si autoalimenta, e terminazione. La selettività segue la stabilità dei radicali.",
      "Nel meccanismo radicalico a catena, la fase che si autoalimenta è:", "la propagazione", "la terminazione", "l'inizio", 0),
    U("chem_wittig_l2", "Chimica — Reazioni Organiche", "Reazione di Wittig", "pes3d",
      "La reazione di Wittig trasforma un'aldeide o un chetone in un alchene usando un'ilide di fosforo: si forma un ossafosfetano a quattro termini che collassa espellendo l'ossido di trifenilfosfina. Permette di posizionare in modo preciso il doppio legame.",
      "La reazione di Wittig trasforma un carbonile in un alchene usando un'ilide di fosforo. Si forma un anello a quattro termini, l'ossafosfetano, che poi si rompe liberando l'ossido di fosfina e creando il doppio legame nella posizione voluta.",
      "La reazione di Wittig converte un carbonile in:", "un alchene", "un alcol", "un acido", 0),
    U("chem_michael_l2", "Chimica — Reazioni Organiche", "Addizione di Michael (addizione coniugata 1,4)", "pes3d",
      "Nell'addizione di Michael un nucleofilo (donatore, spesso un enolato) si addiziona in posizione β a un sistema carbonilico α,β-insaturo (accettore): è un'addizione coniugata 1,4. È uno strumento potente per costruire scheletri carboniosi complessi.",
      "Nell'addizione di Michael un nucleofilo si lega al carbonio beta di un carbonile insaturo, in un'addizione coniugata uno-quattro. È un metodo molto usato per costruire molecole organiche complesse.",
      "L'addizione di Michael è un'addizione coniugata di tipo:", "1,4", "1,2", "1,1", 0),
    U("chem_alcani_l2", "Chimica — Gruppi Funzionali", "Alcani, Ibridazione sp³ & Conformazioni", "diamond",
      "Gli alcani (CₙH₂ₙ₊₂) hanno solo legami singoli C–C e C–H con carbonio sp³ (angoli 109,5°). Sono poco reattivi; attorno ai legami C–C si hanno conformazioni (sfalsata più stabile dell'eclissata, analisi di Newman). Sono la base dei combustibili.",
      "Gli alcani hanno solo legami singoli e carbonio ibridato esse-pi-tre, con angoli di centonove gradi e mezzo. Sono poco reattivi e possono ruotare attorno ai legami, preferendo la conformazione sfalsata, più stabile.",
      "Nel confronto conformazionale dell'etano, la forma più stabile è:", "la sfalsata (staggered)", "l'eclissata", "sono uguali", 0),
    U("chem_alcheni_l2", "Chimica — Gruppi Funzionali", "Alcheni, Doppio Legame & Isomeria cis/trans", "benzene",
      "Gli alcheni contengono un doppio legame C=C (un σ + un π) con carbonio sp² planare (120°). La rotazione attorno al doppio legame è impedita, da cui l'isomeria geometrica cis/trans (o E/Z). Il legame π è più reattivo ed è sede delle addizioni.",
      "Gli alcheni hanno un doppio legame fatto da un legame sigma e uno pi greco, con carbonio esse-pi-due planare. Il doppio legame non ruota, e questo genera gli isomeri cis e trans. Il legame pi greco è il punto reattivo.",
      "L'isomeria cis/trans negli alcheni è dovuta:", "alla rotazione impedita attorno al doppio legame", "alla libera rotazione", "alla presenza di un terzo legame", 0),
    U("chem_alchini_l2", "Chimica — Gruppi Funzionali", "Alchini, Triplo Legame & Acidità Terminale", "moorbital",
      "Gli alchini hanno un triplo legame C≡C (un σ + due π) con carbonio sp lineare (180°). Gli alchini terminali (≡C–H) sono debolmente acidi (il carbanione sp è stabilizzato dall'alto carattere s) e formano acetiluri, nucleofili utili in sintesi.",
      "Gli alchini hanno un triplo legame, un sigma e due pi greco, con carbonio ibridato esse-pi lineare. L'idrogeno terminale è debolmente acido, perché il carbanione esse-pi è stabilizzato, e forma acetiluri utili in sintesi.",
      "La geometria del carbonio in un triplo legame (sp) è:", "lineare (180°)", "tetraedrica (109,5°)", "planare (120°)", 0),
    U("chem_alcoli_l2", "Chimica — Gruppi Funzionali", "Alcoli, Legame a Idrogeno & Acidità", "hbond",
      "Gli alcoli (R–OH) formano legami a idrogeno, da cui punti di ebollizione alti e solubilità in acqua (per catene corte). Sono debolmente acidi (pKa ≈ 16-18); l'acidità cresce con gruppi attrattori. Si classificano in primari, secondari e terziari.",
      "Gli alcoli hanno il gruppo ossidrile e formano legami a idrogeno, perciò bollono ad alta temperatura e i più piccoli si sciolgono in acqua. Sono debolmente acidi e si dividono in primari, secondari e terziari.",
      "L'alto punto di ebollizione degli alcoli è dovuto principalmente:", "ai legami a idrogeno", "alla massa molecolare bassa", "alla loro acidità", 0),
    U("chem_acidi_carbossilici_l2", "Chimica — Gruppi Funzionali", "Acidi Carbossilici & Risonanza del Carbossilato", "hbond",
      "Gli acidi carbossilici (R–COOH) sono acidi deboli ma più forti di alcoli e fenoli, perché la base coniugata (carbossilato) è stabilizzata per risonanza su due ossigeni equivalenti. Formano dimeri via legami a idrogeno e sono precursori di esteri e ammidi.",
      "Gli acidi carbossilici sono più acidi di alcoli e fenoli, perché il carbossilato che si forma è stabilizzato per risonanza fra due ossigeni uguali. Formano dimeri con legami a idrogeno e danno esteri e ammidi.",
      "L'acidità degli acidi carbossilici è spiegata dalla:", "stabilizzazione per risonanza del carbossilato", "assenza di ossigeno", "presenza di azoto", 0),
    U("chem_ammine_l2", "Chimica — Gruppi Funzionali", "Ammine, Basicità & Doppietto dell'Azoto", "vsepr",
      "Le ammine (R–NH₂) hanno un azoto con un doppietto solitario che le rende basiche e nucleofile; la geometria è piramidale (sp³). La basicità dipende dai sostituenti (alchili la aumentano, gruppi attrattori/aromatici la riducono). Sono importanti in biologia e nei farmaci.",
      "Le ammine hanno un azoto con un doppietto solitario, che le rende basiche e nucleofile, con geometria piramidale. La basicità cresce con i gruppi alchilici e cala con gruppi attrattori o aromatici.",
      "La basicità delle ammine è dovuta:", "al doppietto elettronico solitario dell'azoto", "alla carica positiva permanente", "all'assenza di idrogeni", 0),
    U("chem_aromatici_nomencl_l2", "Chimica — Gruppi Funzionali", "Composti Aromatici & Nomenclatura orto/meta/para", "benzene",
      "Nei derivati del benzene disostituiti le posizioni relative si indicano con orto (1,2), meta (1,3) e para (1,4). I sostituenti influenzano reattività e orientamento nella sostituzione elettrofila. Molti nomi comuni (toluene, fenolo, anilina) sono accettati dalla IUPAC.",
      "Nei derivati del benzene con due sostituenti le posizioni si chiamano orto, meta e para, cioè uno-due, uno-tre e uno-quattro. I sostituenti già presenti decidono dove entra il nuovo gruppo.",
      "In un benzene disostituito, le posizioni 1,4 si indicano con:", "para", "orto", "meta", 0),
    U("chem_carbonile_l2", "Chimica — Gruppi Funzionali", "Aldeidi e Chetoni & il Gruppo Carbonile", "vsepr",
      "Il gruppo carbonile C=O è polarizzato (carbonio δ⁺ elettrofilo, ossigeno δ⁻): è il sito dell'addizione nucleofila. Le aldeidi (carbonile terminale) sono più reattive e ossidabili ad acidi; i chetoni (carbonile interno) sono più stabili. Geometria sp² planare.",
      "Il gruppo carbonile è polarizzato, con il carbonio positivo che attira i nucleofili. Le aldeidi, con il carbonile all'estremità, sono più reattive e si ossidano ad acidi; i chetoni, con il carbonile interno, sono più stabili.",
      "Nel gruppo carbonile l'addizione nucleofila avviene sul:", "carbonio (δ⁺)", "ossigeno (δ⁻)", "idrogeno", 0),
    U("chem_metalli_alcalini_l2", "Chimica — Chimica Inorganica", "Metalli Alcalini (Gruppo 1)", "orbital",
      "I metalli alcalini (Li, Na, K…) hanno un elettrone di valenza ns¹: lo perdono facilmente (bassa energia di ionizzazione) formando cationi +1. Sono molto reattivi, specie con l'acqua (danno idrossido + H₂), e la reattività cresce scendendo nel gruppo.",
      "I metalli alcalini hanno un solo elettrone di valenza che perdono facilmente, formando ioni con carica più uno. Sono molto reattivi, soprattutto con l'acqua, e la reattività aumenta scendendo nel gruppo.",
      "I metalli alcalini formano tipicamente ioni con carica:", "+1", "+2", "−1", 0),
    U("chem_alogeni_l2", "Chimica — Chimica Inorganica", "Alogeni (Gruppo 17)", "orbital",
      "Gli alogeni (F, Cl, Br, I) hanno configurazione ns²np⁵: acquistano facilmente un elettrone formando anioni −1, e sono fortemente ossidanti (il fluoro il più reattivo). Esistono come molecole biatomiche X₂ e la reattività diminuisce scendendo nel gruppo.",
      "Gli alogeni hanno sette elettroni di valenza e acquistano facilmente un elettrone formando ioni con carica meno uno. Sono forti ossidanti, con il fluoro il più reattivo, ed esistono come molecole biatomiche.",
      "Gli alogeni tendono a formare ioni con carica:", "−1", "+1", "+7 sempre", 0),
    U("chem_gas_nobili_l2", "Chimica — Chimica Inorganica", "Gas Nobili (Gruppo 18) & Regola dell'Ottetto", "orbital",
      "I gas nobili hanno il guscio di valenza completo (ns²np⁶, tranne He 1s²): sono quasi inerti e monoatomici. La loro stabilità ispira la regola dell'ottetto, verso cui gli altri atomi tendono formando legami. Solo i più pesanti (Xe) formano pochi composti.",
      "I gas nobili hanno il guscio esterno completo, sono quasi inerti e monoatomici. La loro stabilità è alla base della regola dell'ottetto, che spiega perché gli altri atomi formano legami.",
      "La scarsa reattività dei gas nobili è dovuta:", "al guscio di valenza completo (ottetto)", "alla loro grande massa", "alla carica nucleare nulla", 0),
    U("chem_metalli_transizione_l2", "Chimica — Chimica Inorganica", "Metalli di Transizione & Stati di Ossidazione Variabili", "dorbital",
      "I metalli di transizione hanno orbitali d parzialmente riempiti: mostrano stati di ossidazione multipli, formano complessi colorati, sono spesso paramagnetici e ottimi catalizzatori. La vicinanza energetica degli orbitali 4s e 3d spiega queste proprietà.",
      "I metalli di transizione hanno gli orbitali d parzialmente riempiti: per questo hanno più stati di ossidazione, formano complessi colorati e sono buoni catalizzatori. Gli orbitali esse e d hanno energie vicine.",
      "I metalli di transizione sono noti per:", "stati di ossidazione multipli e complessi colorati", "un solo stato di ossidazione", "la totale inerzia chimica", 0),
    U("chem_ossoacidi_l2", "Chimica — Chimica Inorganica", "Ossoacidi & Forza Acida", "vsepr",
      "Gli ossoacidi (H–O–E con ossigeni sull'elemento centrale E) sono tanto più forti quanti più ossigeni non protonati hanno (es. HClO < HClO₂ < HClO₃ < HClO₄) e quanto più è elettronegativo E: la carica negativa della base coniugata è meglio delocalizzata.",
      "Gli ossoacidi sono più forti quanti più ossigeni non protonati hanno attorno all'elemento centrale, e quanto più questo è elettronegativo, perché la base coniugata risulta più stabile. Per questo l'acido perclorico è fortissimo.",
      "Tra gli ossoacidi del cloro, il più forte è:", "HClO₄ (acido perclorico)", "HClO (acido ipocloroso)", "sono tutti uguali", 0),
    U("chem_hsab_l2", "Chimica — Chimica Inorganica", "Acidi e Basi di Lewis & Principio HSAB", "hbond",
      "Un acido di Lewis accetta una coppia di elettroni, una base di Lewis la dona (formano un legame dativo). Il principio HSAB (hard-soft acid-base) dice che acidi «duri» preferiscono basi «dure» e acidi «molli» basi «molli», guidando stabilità e reattività.",
      "Un acido di Lewis accetta una coppia di elettroni e una base la dona, formando un legame dativo. Il principio di Pearson dice che acidi duri si legano meglio a basi dure, e acidi molli a basi molli.",
      "Secondo Lewis, una base è una specie che:", "dona una coppia di elettroni", "cede protoni", "acquista elettroni", 0),
    U("chem_bcc_l2", "Chimica — Stato Solido", "Reticolo Cubico a Corpo Centrato (BCC)", "lattice",
      "Nel reticolo cubico a corpo centrato (BCC) ogni cella ha atomi ai vertici più uno al centro (2 atomi/cella), numero di coordinazione 8 e fattore di impacchettamento 0,68. È tipico di ferro-α, cromo e tungsteno. Meno denso dell'impacchettamento compatto.",
      "Nel reticolo cubico a corpo centrato ci sono atomi ai vertici del cubo e uno al centro, con numero di coordinazione otto. È tipico del ferro alfa e del tungsteno, ed è meno denso dell'impacchettamento compatto.",
      "Nel reticolo BCC il numero di coordinazione è:", "8", "12", "6", 0),
    U("chem_hcp_l2", "Chimica — Stato Solido", "Impacchettamento Esagonale Compatto (HCP)", "packing",
      "L'impacchettamento esagonale compatto (HCP, sequenza ABAB) e quello cubico a facce centrate (FCC, ABCABC) sono le due disposizioni più dense delle sfere: coordinazione 12 e fattore di impacchettamento 0,74. Differiscono solo nell'ordine di sovrapposizione degli strati.",
      "L'impacchettamento esagonale compatto segue la sequenza a-bi-a-bi, mentre quello cubico a facce centrate segue a-bi-ci. Sono i due modi più densi di impilare sfere, con coordinazione dodici e settantaquattro per cento di spazio occupato.",
      "Il fattore di impacchettamento massimo delle sfere (HCP/FCC) è circa:", "0,74 (74%)", "0,52 (52%)", "1,00 (100%)", 0),
    U("chem_leghe_l2", "Chimica — Stato Solido", "Leghe Metalliche (sostituzionali e interstiziali)", "lattice",
      "Le leghe sono soluzioni solide di metalli: sostituzionali (atomi simili si sostituiscono nel reticolo, es. ottone Cu-Zn) o interstiziali (atomi piccoli negli spazi, es. acciaio Fe-C). Alterano durezza, resistenza e punto di fusione rispetto ai metalli puri.",
      "Le leghe sono miscele solide di metalli: in quelle sostituzionali atomi simili si scambiano nel reticolo, in quelle interstiziali atomi piccoli come il carbonio entrano negli spazi. Così cambiano durezza e resistenza, come nell'acciaio.",
      "L'acciaio (ferro con poco carbonio) è un esempio di lega:", "interstiziale", "sostituzionale", "ionica", 0),
    U("chem_difetti_l2", "Chimica — Stato Solido", "Difetti Cristallini & Proprietà", "diamond",
      "I cristalli reali hanno difetti: puntuali (vacanze, interstiziali, sostituzionali), lineari (dislocazioni, che permettono la deformazione plastica) e di superficie (bordi di grano). I difetti controllano proprietà meccaniche, conducibilità e colore (centri di colore).",
      "I cristalli reali contengono difetti: vacanze, atomi fuori posto, dislocazioni lineari che permettono la deformazione, e bordi di grano. Questi difetti determinano durezza, conducibilità e perfino il colore.",
      "La deformazione plastica dei metalli è resa possibile soprattutto da:", "le dislocazioni (difetti lineari)", "l'assenza di difetti", "la fusione del reticolo", 0),
    U("chem_titolazione_l2", "Chimica — Analitica", "Titolazione Acido-Base & Punto di Equivalenza", "hbond",
      "Nella titolazione si aggiunge un titolante a concentrazione nota fino al punto di equivalenza (moli di acido = moli di base), individuato da un indicatore o dal salto di pH. La curva di titolazione mostra il punto di flesso; per acidi deboli il punto di semiequivalenza dà pH = pKa.",
      "Nella titolazione si aggiunge un reagente a concentrazione nota fino al punto di equivalenza, quando le moli di acido e base si pareggiano. Un indicatore o il salto di pH segnala il punto; a metà titolazione il pH è uguale al pKa.",
      "Al punto di equivalenza di una titolazione acido-base:", "le moli di acido e base si equivalgono", "il pH è sempre 7", "l'indicatore non cambia mai", 0),
    U("chem_cromatografia_l2", "Chimica — Analitica", "Cromatografia (HPLC, GC) & Separazione", "wave3d",
      "La cromatografia separa i componenti di una miscela per diversa affinità tra una fase stazionaria e una mobile: chi interagisce di più con la stazionaria eluisce più lentamente (tempo di ritenzione maggiore). HPLC (liquida) e GC (gassosa) sono tecniche quantitative potenti.",
      "La cromatografia separa le sostanze in base a quanto interagiscono con una fase stazionaria rispetto a una mobile: chi si lega di più esce più tardi. La cromatografia liquida e quella gassosa sono tecniche analitiche molto usate.",
      "In cromatografia, un composto con maggiore affinità per la fase stazionaria:", "ha un tempo di ritenzione maggiore", "esce per primo", "non viene mai separato", 0),
    U("chem_tlc_l2", "Chimica — Analitica", "Cromatografia su Strato Sottile (TLC) & Rf", "spectrum3d",
      "La TLC usa una lastra con fase stazionaria (gel di silice) e un solvente che risale per capillarità. Ogni composto è caratterizzato dal fattore di ritardo Rf = distanza del composto / distanza del solvente. È rapida, qualitativa e serve a monitorare le reazioni.",
      "Nella cromatografia su strato sottile un solvente risale una lastra di silice trascinando i composti. Ognuno è descritto dal fattore di ritardo erre-effe, il rapporto fra la distanza percorsa dal composto e quella del solvente.",
      "Nella TLC il fattore Rf è il rapporto tra:", "distanza del composto e distanza del solvente", "massa e volume", "due tempi di reazione", 0),
    U("chem_ms_ionizzazione_l2", "Chimica — Analitica", "Spettrometria di Massa & Rapporto m/z", "cosmic",
      "La spettrometria di massa ionizza le molecole (es. impatto elettronico, ESI), le separa in base al rapporto massa/carica (m/z) in un analizzatore e le rivela. Dà la massa molecolare (ione molecolare) e, dalla frammentazione, informazioni strutturali.",
      "La spettrometria di massa ionizza le molecole, le separa in base al rapporto fra massa e carica e le rivela. Fornisce la massa molecolare e, dalla frammentazione, indizi sulla struttura.",
      "La spettrometria di massa separa gli ioni in base:", "al rapporto massa/carica (m/z)", "al colore", "al punto di ebollizione", 0),
    U("chem_assorbimento_atomico_l2", "Chimica — Analitica", "Spettroscopia di Assorbimento Atomico", "spectrum3d",
      "Nell'assorbimento atomico il campione è atomizzato (fiamma/fornetto) e gli atomi liberi assorbono radiazione a lunghezze d'onda caratteristiche dell'elemento. L'assorbanza, via Lambert-Beer, misura la concentrazione: è una tecnica selettiva per i metalli in traccia.",
      "Nell'assorbimento atomico il campione viene atomizzato e gli atomi liberi assorbono luce a lunghezze d'onda proprie di ciascun elemento. L'assorbanza misura la concentrazione, ed è una tecnica molto usata per i metalli in traccia.",
      "La spettroscopia di assorbimento atomico misura soprattutto:", "concentrazioni di elementi metallici", "la massa molecolare", "il pH", 0),
    U("chem_gravimetria_l2", "Chimica — Analitica", "Analisi Gravimetrica", "lattice",
      "L'analisi gravimetrica determina la quantità di un analita trasformandolo in un precipitato puro, insolubile e di composizione nota, che viene filtrato, essiccato e pesato. È molto accurata ma lenta; richiede un precipitato stechiometrico e ben filtrabile.",
      "L'analisi gravimetrica misura una sostanza trasformandola in un precipitato puro e di composizione nota, che si filtra, si essicca e si pesa. È molto accurata, anche se lenta.",
      "Nell'analisi gravimetrica la misura finale è:", "la massa di un precipitato", "un volume di gas", "un tempo di reazione", 0),
    U("chem_elettroforesi_l2", "Chimica — Analitica", "Elettroforesi & Separazione di Biomolecole", "efield",
      "L'elettroforesi separa molecole cariche (proteine, DNA) in un campo elettrico attraverso un gel: la velocità dipende da carica, dimensione e forma. Il DNA, carico negativamente, migra verso l'anodo e i frammenti piccoli corrono più veloci (setaccio molecolare).",
      "L'elettroforesi separa molecole cariche in un campo elettrico attraverso un gel: la velocità dipende dalla carica e dalla dimensione. Il DNA, carico negativamente, migra verso il polo positivo e i frammenti piccoli vanno più veloci.",
      "Nell'elettroforesi su gel, i frammenti di DNA più piccoli:", "migrano più velocemente", "restano fermi", "migrano verso il catodo", 0),
    U("chem_potenziometria_l2", "Chimica — Analitica", "Potenziometria & Elettrodo a Vetro (pH-metro)", "efield",
      "La potenziometria misura la differenza di potenziale di una cella a corrente nulla per risalire alla concentrazione di uno ione (equazione di Nernst). L'elettrodo a vetro del pH-metro sviluppa un potenziale proporzionale al pH, grazie a una membrana selettiva per H⁺.",
      "La potenziometria misura la tensione di una cella senza far passare corrente, per risalire alla concentrazione di uno ione tramite l'equazione di Nernst. L'elettrodo a vetro del pH-metro dà un potenziale proporzionale al pH.",
      "Il pH-metro a elettrodo di vetro misura un potenziale proporzionale:", "al pH della soluzione", "alla temperatura soltanto", "alla pressione", 0),
    U("chem_diagramma_fasi_l2", "Chimica — Chimica Fisica", "Diagrammi di Fase & Punto Triplo", "gas",
      "Un diagramma di fase (P vs T) mostra le regioni solido, liquido e gas e le curve di equilibrio; il punto triplo è dove coesistono le tre fasi, il punto critico oltre il quale liquido e gas diventano indistinguibili (fluido supercritico). L'acqua ha una curva solido-liquido con pendenza negativa.",
      "Un diagramma di fase mostra, in funzione di pressione e temperatura, dove la sostanza è solida, liquida o gassosa. Il punto triplo è dove coesistono le tre fasi, e oltre il punto critico liquido e gas non si distinguono più.",
      "Nel punto triplo di una sostanza coesistono:", "le tre fasi (solido, liquido, gas)", "solo liquido e gas", "solo solido e liquido", 0),
    U("chem_clausius_l2", "Chimica — Chimica Fisica", "Equazione di Clausius-Clapeyron", "gas",
      "L'equazione di Clausius-Clapeyron lega la tensione di vapore alla temperatura e all'entalpia di vaporizzazione: ln(P₂/P₁) = −(ΔHvap/R)(1/T₂ − 1/T₁). Spiega perché la tensione di vapore cresce esponenzialmente con T e permette di stimare ΔHvap da misure di ebollizione.",
      "L'equazione di Clausius-Clapeyron lega la tensione di vapore alla temperatura e all'entalpia di vaporizzazione. Mostra che la tensione di vapore cresce in modo esponenziale con la temperatura.",
      "Secondo Clausius-Clapeyron, al crescere della temperatura la tensione di vapore:", "aumenta esponenzialmente", "diminuisce", "resta costante", 0),
    U("chem_raoult_l2", "Chimica — Chimica Fisica", "Legge di Raoult & Soluzioni Ideali", "gas",
      "La legge di Raoult: in una soluzione ideale la tensione di vapore di ogni componente è proporzionale alla sua frazione molare (Pᵢ = xᵢ·Pᵢ°). Un soluto non volatile abbassa la tensione di vapore del solvente. Le deviazioni rivelano interazioni non ideali.",
      "La legge di Raoult dice che in una soluzione ideale la tensione di vapore di ogni componente è proporzionale alla sua frazione molare. Un soluto non volatile abbassa la tensione di vapore del solvente.",
      "Secondo Raoult, un soluto non volatile fa sì che la tensione di vapore del solvente:", "diminuisca", "aumenti", "non cambi", 0),
    U("chem_henry_l2", "Chimica — Chimica Fisica", "Legge di Henry & Solubilità dei Gas", "gas",
      "La legge di Henry: la quantità di gas disciolto in un liquido è proporzionale alla pressione parziale del gas sopra la soluzione (C = kH·P). Spiega l'effervescenza quando si apre una bibita (la pressione cala) e il rischio di embolia nei sub (decompressione).",
      "La legge di Henry dice che la quantità di gas disciolta in un liquido è proporzionale alla pressione del gas sopra la soluzione. Per questo una bibita sfrigola quando la apri e cala la pressione.",
      "Secondo la legge di Henry, abbassando la pressione di un gas sopra un liquido, la sua solubilità:", "diminuisce", "aumenta", "resta costante", 0),
    U("chem_collisioni_l2", "Chimica — Chimica Fisica", "Teoria delle Collisioni & Energia di Attivazione", "gas",
      "Secondo la teoria delle collisioni una reazione avviene quando le molecole urtano con energia sufficiente (≥ Ea) e orientamento corretto. Solo una frazione degli urti è efficace; aumentare temperatura o concentrazione aumenta il numero di urti efficaci.",
      "Secondo la teoria delle collisioni una reazione avviene solo quando le molecole urtano con energia sufficiente e con il giusto orientamento. Scaldare o concentrare aumenta il numero di urti efficaci.",
      "Perché un urto tra molecole porti a reazione servono:", "energia sufficiente e orientamento corretto", "solo che si tocchino", "temperatura vicina allo zero assoluto", 0),
    U("chem_langmuir_l2", "Chimica — Chimica Fisica", "Adsorbimento & Isoterma di Langmuir", "packing",
      "L'adsorbimento è l'adesione di molecole su una superficie. L'isoterma di Langmuir descrive l'adsorbimento su un monostrato con siti equivalenti: la copertura cresce con la pressione fino a saturazione. È alla base della catalisi eterogenea e dei sensori di gas.",
      "L'adsorbimento è l'adesione di molecole su una superficie. L'isoterma di Langmuir descrive un monostrato con siti uguali, la cui copertura cresce con la pressione fino a saturarsi. È la base della catalisi su superfici.",
      "L'isoterma di Langmuir descrive un adsorbimento:", "a monostrato con saturazione", "a infiniti strati illimitati", "senza alcun limite", 0),
    U("chem_elettrolisi_l2", "Chimica — Elettrochimica", "Elettrolisi & Leggi di Faraday", "efield",
      "L'elettrolisi usa corrente elettrica per forzare una reazione non spontanea (ΔG>0): all'anodo ossidazione, al catodo riduzione. Le leggi di Faraday legano la massa depositata alla carica: m = (Q/F)·(M/n). È alla base della galvanica e della produzione di alluminio e cloro.",
      "L'elettrolisi usa la corrente per forzare una reazione non spontanea: al catodo avviene la riduzione, all'anodo l'ossidazione. Le leggi di Faraday dicono che la massa depositata è proporzionale alla carica che passa.",
      "Nell'elettrolisi, la massa di sostanza depositata è proporzionale:", "alla carica elettrica che passa (leggi di Faraday)", "alla sola tensione", "al tempo al quadrato", 0),
    U("chem_corrosione_l2", "Chimica — Elettrochimica", "Corrosione & Protezione Catodica", "efield",
      "La corrosione del ferro è un processo elettrochimico: il ferro si ossida (anodo) mentre l'ossigeno si riduce (catodo), formando ruggine. Si combatte con rivestimenti, metalli meno nobili sacrificali (zinco, protezione catodica) o rendendo il metallo catodo con corrente imposta.",
      "La corrosione del ferro è un processo elettrochimico in cui il metallo si ossida formando ruggine. Si combatte con rivestimenti o con metalli sacrificali come lo zinco, che si ossida al posto del ferro: è la protezione catodica.",
      "Nella protezione catodica con anodo sacrificale si usa un metallo:", "meno nobile (si ossida al posto del ferro)", "più nobile e inerte", "non metallico", 0),
    U("chem_amminoacidi_l2", "Chimica — Biochimica", "Amminoacidi, Legame Peptidico & Punto Isoelettrico", "helixprot",
      "Gli amminoacidi hanno un gruppo amminico e uno carbossilico sullo stesso carbonio α; in soluzione esistono come zwitterioni. Il punto isoelettrico (pI) è il pH a carica netta nulla. Il legame peptidico (ammidico) unisce gli amminoacidi nelle proteine, con parziale doppio legame planare.",
      "Gli amminoacidi hanno un gruppo amminico e uno acido sullo stesso carbonio, e in soluzione sono zwitterioni. Il punto isoelettrico è il pH a carica netta zero. Il legame peptidico, ammidico e planare, li unisce nelle proteine.",
      "A pH uguale al punto isoelettrico, un amminoacido ha carica netta:", "nulla (zwitterione)", "fortemente positiva", "fortemente negativa", 0),
    U("chem_struttura_proteine_l2", "Chimica — Biochimica", "Strutture delle Proteine (I-IV)", "helixprot",
      "Le proteine hanno quattro livelli strutturali: primaria (sequenza di amminoacidi), secondaria (α-elica e foglietto β, da legami a idrogeno), terziaria (ripiegamento 3D della catena) e quaternaria (assemblaggio di più subunità). La funzione dipende dalla forma; la denaturazione la distrugge.",
      "Le proteine hanno quattro livelli: la struttura primaria è la sequenza, la secondaria sono le alfa-eliche e i foglietti beta, la terziaria è il ripiegamento tridimensionale, la quaternaria è l'unione di più catene. La funzione dipende dalla forma.",
      "La struttura secondaria delle proteine (α-elica, foglietto β) è stabilizzata da:", "legami a idrogeno", "legami ionici forti", "legami covalenti doppi", 0),
    U("chem_carboidrati_l2", "Chimica — Biochimica", "Carboidrati, Legame Glicosidico & Polisaccaridi", "hbond",
      "I carboidrati sono poliidrossi-aldeidi/chetoni; i monosaccaridi (glucosio) ciclizzano formando anomeri α/β. Il legame glicosidico li unisce in di- e polisaccaridi: amido e glicogeno (riserva, α-1,4), cellulosa (struttura, β-1,4, non digeribile dall'uomo).",
      "I carboidrati sono zuccheri con molti ossidrili; i monosaccaridi come il glucosio si chiudono ad anello. Il legame glicosidico li unisce: con legami alfa si ha l'amido, con legami beta la cellulosa, che noi non digeriamo.",
      "La cellulosa e l'amido differiscono soprattutto per:", "il tipo di legame glicosidico (β vs α)", "il numero di atomi di carbonio", "la presenza di azoto", 0),
    U("chem_lipidi_l2", "Chimica — Biochimica", "Lipidi, Membrane & Doppio Strato Fosfolipidico", "micelle",
      "I lipidi sono molecole idrofobiche: trigliceridi (riserva), fosfolipidi (anfifilici) e steroli. I fosfolipidi, con testa polare e code apolari, in acqua formano un doppio strato: la membrana cellulare, selettivamente permeabile e fluida (modello a mosaico fluido).",
      "I lipidi sono molecole idrofobiche. I fosfolipidi, con una testa polare e due code apolari, in acqua formano un doppio strato che costituisce la membrana cellulare, fluida e selettivamente permeabile.",
      "I fosfolipidi in acqua si organizzano spontaneamente in:", "un doppio strato (membrana)", "un reticolo cristallino", "singole molecole isolate", 0),
    U("chem_atp_l2", "Chimica — Biochimica", "ATP & Bioenergetica", "dna",
      "L'ATP è la «moneta energetica» della cellula: l'idrolisi del legame fosfoanidridico terminale (ATP → ADP + Pi) libera energia (≈ −30 kJ/mol) usata per reazioni endoergoniche, trasporto e movimento. Viene rigenerato dalla respirazione e dalla fotosintesi.",
      "L'ATP è la moneta energetica della cellula: quando perde il fosfato terminale diventando ADP libera energia, che la cellula usa per i suoi processi. Viene poi rigenerato dalla respirazione e dalla fotosintesi.",
      "L'energia nell'ATP è rilasciata soprattutto dall'idrolisi:", "del legame fosfoanidridico terminale", "di un legame carbonio-carbonio", "del legame peptidico", 0),
    U("chem_dogma_l2", "Chimica — Biochimica", "Dogma Centrale: DNA → RNA → Proteine", "dna",
      "Il dogma centrale della biologia molecolare: l'informazione passa dal DNA all'RNA (trascrizione) e dall'RNA alle proteine (traduzione, al ribosoma, con il codice genetico a triplette). Il DNA si duplica semiconservativamente; alcuni virus usano la trascrittasi inversa (RNA→DNA).",
      "Il dogma centrale dice che l'informazione va dal DNA all'RNA con la trascrizione, e dall'RNA alle proteine con la traduzione al ribosoma, secondo il codice genetico a triplette. Il DNA si duplica in modo semiconservativo.",
      "Nel dogma centrale, la sintesi dell'RNA a partire dal DNA si chiama:", "trascrizione", "traduzione", "replicazione", 0),
    U("chem_radioattivita_l2", "Chimica — Chimica Nucleare", "Radioattività (α, β, γ) & Tempo di Dimezzamento", "cosmic",
      "I nuclei instabili decadono emettendo radiazione α (nuclei di elio, poco penetranti), β (elettroni/positroni) o γ (fotoni, molto penetranti). Il decadimento è esponenziale: dopo ogni tempo di dimezzamento t½ resta metà dei nuclei. Alla base della datazione e della medicina nucleare.",
      "I nuclei instabili decadono emettendo radiazione alfa, beta o gamma. Il decadimento è esponenziale: dopo ogni tempo di dimezzamento rimane la metà dei nuclei. È la base della datazione radiometrica e della medicina nucleare.",
      "Dopo due tempi di dimezzamento, la frazione di nuclei radioattivi rimasti è:", "1/4", "1/2", "zero", 0),
    U("chem_fissione_fusione_l2", "Chimica — Chimica Nucleare", "Fissione, Fusione & Energia di Legame", "wormhole3d",
      "L'energia nucleare deriva dal difetto di massa (E = mc²) e dall'andamento dell'energia di legame per nucleone, massima attorno al ferro. La fissione spezza nuclei pesanti (uranio) liberando energia; la fusione unisce nuclei leggeri (idrogeno nelle stelle), ancora più efficiente.",
      "L'energia nucleare viene dal difetto di massa, secondo e uguale emme ci quadro. La fissione spezza nuclei pesanti come l'uranio, la fusione unisce nuclei leggeri come l'idrogeno nelle stelle, ed è ancora più efficiente.",
      "L'energia di legame per nucleone è massima attorno al:", "ferro", "uranio", "idrogeno", 0),

    // ═══════════════════ FISICA — Lotto 2 (60) ═══════════════════
    U("phys_mru_l2", "Fisica — Cinematica", "Moto Rettilineo Uniforme", "projectile",
      "Nel moto rettilineo uniforme la velocità è costante e l'accelerazione nulla: lo spazio cresce linearmente col tempo, x = x₀ + v·t. Il grafico spazio-tempo è una retta la cui pendenza è la velocità; quello velocità-tempo è una retta orizzontale.",
      "Nel moto rettilineo uniforme la velocità è costante e non c'è accelerazione: lo spazio aumenta in modo proporzionale al tempo. Il grafico spazio-tempo è una retta, la cui pendenza è proprio la velocità.",
      "Nel moto rettilineo uniforme il grafico spazio-tempo è:", "una retta (pendenza = velocità)", "una parabola", "una sinusoide", 0),
    U("phys_muav_l2", "Fisica — Cinematica", "Moto Uniformemente Accelerato", "projectile",
      "Nel moto uniformemente accelerato l'accelerazione è costante: v = v₀ + a·t e x = x₀ + v₀t + ½at². Il grafico velocità-tempo è una retta e lo spazio è l'area sottesa. La caduta libera (a = g) ne è l'esempio classico.",
      "Nel moto uniformemente accelerato l'accelerazione è costante: la velocità cresce linearmente e lo spazio con una legge quadratica nel tempo. La caduta libera, con l'accelerazione di gravità, ne è l'esempio tipico.",
      "Nel moto uniformemente accelerato, lo spazio percorso cresce nel tempo in modo:", "quadratico (∝ t²)", "lineare", "costante", 0),
    U("phys_circolare_l2", "Fisica — Cinematica", "Moto Circolare Uniforme", "kepler",
      "Nel moto circolare uniforme il modulo della velocità è costante ma la direzione cambia: c'è un'accelerazione centripeta ac = v²/r = ω²r diretta verso il centro. Periodo T, frequenza f e velocità angolare ω = 2π/T descrivono il moto.",
      "Nel moto circolare uniforme la velocità ha modulo costante ma direzione che cambia, quindi c'è un'accelerazione centripeta diretta verso il centro, pari a velocità al quadrato diviso raggio.",
      "Nel moto circolare uniforme l'accelerazione centripeta è diretta:", "verso il centro della traiettoria", "lungo la velocità", "verso l'esterno", 0),
    U("phys_centripeta_l2", "Fisica — Dinamica", "Forza Centripeta", "kepler",
      "Per percorrere una traiettoria curva serve una forza centripeta Fc = m·v²/r diretta verso il centro, fornita da tensione, gravità, attrito o vincolo. Non è una forza «nuova»: è la risultante che curva il moto. La «forza centrifuga» è apparente, percepita nel sistema rotante.",
      "Per curvare, un corpo ha bisogno di una forza centripeta diretta verso il centro, pari a massa per velocità al quadrato diviso raggio. La forza centrifuga, invece, è solo apparente, percepita da chi ruota.",
      "La forza centrifuga è:", "una forza apparente (nei sistemi rotanti)", "una forza fondamentale", "uguale e opposta alla gravità", 0),
    U("phys_relativo_l2", "Fisica — Cinematica", "Moto Relativo & Sistemi di Riferimento", "projectile",
      "La velocità di un corpo dipende dal sistema di riferimento: vale la composizione galileiana delle velocità (v_assoluta = v_relativa + v_trascinamento). Tutti i riferimenti inerziali sono equivalenti per le leggi della meccanica (principio di relatività galileiano).",
      "La velocità di un corpo dipende dal riferimento da cui lo osservi: le velocità si compongono sommandole, secondo Galileo. Tutti i riferimenti inerziali sono equivalenti per le leggi della meccanica.",
      "Secondo la relatività galileiana, le velocità si compongono per:", "somma vettoriale", "prodotto", "differenza di quadrati", 0),
    U("phys_caduta_l2", "Fisica — Cinematica", "Caduta Libera & Accelerazione di Gravità", "projectile",
      "Nel vuoto tutti i corpi cadono con la stessa accelerazione g ≈ 9,81 m/s², indipendentemente dalla massa (Galileo). La velocità cresce come v = g·t e lo spazio come h = ½g·t². In aria la resistenza introduce una velocità limite.",
      "Nel vuoto tutti i corpi cadono con la stessa accelerazione di gravità, indipendentemente dalla massa, come intuì Galileo. La velocità cresce proporzionalmente al tempo e lo spazio con il quadrato del tempo.",
      "Nel vuoto, una piuma e una sfera di piombo cadono:", "con la stessa accelerazione", "la sfera molto più in fretta", "la piuma più in fretta", 0),
    U("phys_inerzia_l2", "Fisica — Dinamica", "Primo Principio della Dinamica (Inerzia)", "projectile",
      "Il primo principio di Newton: un corpo non soggetto a forze (o a risultante nulla) mantiene il suo stato di quiete o di moto rettilineo uniforme. L'inerzia è la tendenza a opporsi ai cambiamenti di moto, misurata dalla massa. Definisce i sistemi di riferimento inerziali.",
      "Il primo principio della dinamica dice che un corpo senza forze risultanti resta fermo o si muove di moto rettilineo uniforme. L'inerzia è la resistenza al cambiamento di moto, e si misura con la massa.",
      "Secondo il principio d'inerzia, un corpo senza forza risultante:", "mantiene velocità costante (anche nulla)", "rallenta sempre", "accelera", 0),
    U("phys_azione_reazione_l2", "Fisica — Dinamica", "Terzo Principio (Azione e Reazione)", "projectile",
      "Il terzo principio di Newton: a ogni azione corrisponde una reazione uguale e contraria, applicata a corpi diversi. Le due forze non si annullano perché agiscono su oggetti distinti. Spiega la propulsione (razzo, nuoto) e la conservazione della quantità di moto.",
      "Il terzo principio dice che a ogni azione corrisponde una reazione uguale e contraria, ma applicata a un corpo diverso. Per questo non si annullano, e spiega la propulsione dei razzi.",
      "Le forze di azione e reazione:", "agiscono su corpi diversi (non si annullano)", "agiscono sullo stesso corpo", "sono sempre nulle", 0),
    U("phys_piano_inclinato_l2", "Fisica — Dinamica", "Piano Inclinato & Scomposizione delle Forze", "projectile",
      "Su un piano inclinato il peso si scompone in una componente parallela (mg·senθ, che fa scivolare) e una perpendicolare (mg·cosθ, premente). Senza attrito l'accelerazione è g·senθ. È un modo per «diluire» la gravità e studiare il moto accelerato.",
      "Su un piano inclinato il peso si scompone in una parte parallela al piano, che fa scivolare, uguale a emme gi per seno dell'angolo, e una perpendicolare. Senza attrito l'accelerazione è gi per seno dell'angolo.",
      "Su un piano inclinato liscio di angolo θ, l'accelerazione del corpo è:", "g·senθ", "g·cosθ", "g", 0),
    U("phys_torque_l2", "Fisica — Meccanica Rotazionale", "Momento Torcente (Momento di una Forza)", "kepler",
      "Il momento torcente τ = r × F (τ = r·F·senθ) misura l'efficacia di una forza nel far ruotare un corpo attorno a un asse: dipende dall'intensità, dal braccio e dall'angolo. È l'analogo rotazionale della forza; a torque nullo il corpo è in equilibrio rotazionale.",
      "Il momento torcente misura quanto una forza fa ruotare un corpo attorno a un asse: dipende dalla forza e dal braccio, cioè dalla distanza dall'asse. È l'analogo rotazionale della forza.",
      "Il momento torcente di una forza aumenta se:", "aumenta il braccio (distanza dall'asse)", "la forza passa per l'asse", "l'angolo è nullo", 0),
    U("phys_inerzia_rot_l2", "Fisica — Meccanica Rotazionale", "Momento d'Inerzia", "torus",
      "Il momento d'inerzia I misura la resistenza di un corpo alla rotazione: dipende dalla massa e da come è distribuita rispetto all'asse (I = Σmr²). Più la massa è lontana dall'asse, maggiore è I. È l'analogo rotazionale della massa (τ = I·α).",
      "Il momento d'inerzia misura quanto un corpo resiste a cambiare rotazione: dipende dalla massa e da quanto è lontana dall'asse. Più la massa è distante, più è difficile farlo ruotare.",
      "Il momento d'inerzia di un corpo è maggiore se la massa è distribuita:", "lontano dall'asse di rotazione", "tutta sull'asse", "indifferentemente", 0),
    U("phys_rotolamento_l2", "Fisica — Meccanica Rotazionale", "Rotolamento Puro & Energia", "torus",
      "Nel rotolamento puro (senza strisciamento) il punto di contatto è istantaneamente fermo e vale v = ω·R. L'energia cinetica è somma di traslazione (½mv²) e rotazione (½Iω²): per questo oggetti con I diverso (sfera, cilindro, anello) scendono da un piano con accelerazioni diverse.",
      "Nel rotolamento puro il punto di contatto è fermo un istante e la velocità è omega per raggio. L'energia è somma di traslazione e rotazione, perciò una sfera e un anello scendono da un piano a velocità diverse.",
      "Nel rotolamento puro, al punto di contatto la velocità è:", "nulla (istantaneamente)", "massima", "uguale a quella del centro", 0),
    U("phys_corpo_rigido_l2", "Fisica — Meccanica Rotazionale", "Equilibrio del Corpo Rigido", "kepler",
      "Un corpo rigido è in equilibrio se sono nulle sia la risultante delle forze (equilibrio traslazionale) sia la somma dei momenti (equilibrio rotazionale). È il principio di leve, bilance e strutture: una leva è in equilibrio quando i momenti opposti si bilanciano (legge della leva).",
      "Un corpo rigido è in equilibrio quando è nulla sia la somma delle forze sia la somma dei momenti. È il principio della leva: forza per braccio da una parte uguale forza per braccio dall'altra.",
      "Per l'equilibrio di un corpo rigido devono annullarsi:", "forze risultanti e momenti risultanti", "solo le forze", "solo i momenti", 0),
    U("phys_giroscopio_l2", "Fisica — Meccanica Rotazionale", "Momento Angolare & Precessione Giroscopica", "kepler",
      "Un giroscopio in rotazione resiste ai cambi di orientamento (stabilità giroscopica) grazie al momento angolare. Una coppia esterna non lo fa cadere ma lo fa precedere: l'asse ruota lentamente attorno alla verticale. Principio di bussole, stabilizzatori e trottole.",
      "Un giroscopio che gira resiste a cambiare orientamento grazie al momento angolare. Una coppia esterna, invece di farlo cadere, lo fa precedere: l'asse ruota lentamente. È il principio di bussole e trottole.",
      "Una coppia applicata a un giroscopio in rotazione produce:", "la precessione (rotazione lenta dell'asse)", "la caduta immediata", "l'arresto istantaneo", 0),
    U("phys_energia_rot_l2", "Fisica — Meccanica Rotazionale", "Energia Cinetica Rotazionale", "torus",
      "Un corpo che ruota possiede energia cinetica rotazionale ½Iω², analoga a ½mv² della traslazione. I volani la immagazzinano per restituirla; una pattinatrice che chiude le braccia aumenta ω (conservazione di L) e con essa l'energia cinetica (fornita dai muscoli).",
      "Un corpo che ruota ha energia cinetica rotazionale, un mezzo momento d'inerzia per omega al quadrato, analoga a quella di traslazione. I volani la immagazzinano per restituirla quando serve.",
      "L'energia cinetica di rotazione di un corpo vale:", "½·I·ω²", "½·m·v·r", "I·ω", 0),
    U("phys_keplero1_l2", "Fisica — Gravitazione", "Prima Legge di Keplero (orbite ellittiche)", "kepler",
      "La prima legge di Keplero: i pianeti descrivono orbite ellittiche con il Sole in uno dei due fuochi. L'eccentricità misura quanto l'ellisse si discosta dal cerchio. Il punto più vicino è il perielio, il più lontano l'afelio. Deriva dalla gravità ∝ 1/r².",
      "La prima legge di Keplero dice che i pianeti percorrono orbite ellittiche con il Sole in uno dei due fuochi. Il punto più vicino si chiama perielio, il più lontano afelio.",
      "Secondo la prima legge di Keplero, il Sole occupa:", "uno dei due fuochi dell'ellisse", "il centro dell'ellisse", "un vertice dell'ellisse", 0),
    U("phys_keplero3_l2", "Fisica — Gravitazione", "Terza Legge di Keplero (periodi e raggi)", "kepler",
      "La terza legge di Keplero: il quadrato del periodo orbitale è proporzionale al cubo del semiasse maggiore (T² ∝ a³). Pianeti più lontani impiegano molto più tempo a compiere un'orbita. Deriva dalla legge di gravitazione e permette di «pesare» le stelle.",
      "La terza legge di Keplero dice che il quadrato del periodo di un'orbita è proporzionale al cubo del semiasse maggiore. Per questo i pianeti più lontani impiegano molto più tempo a girare attorno al Sole.",
      "Secondo la terza legge di Keplero, T² è proporzionale a:", "a³ (cubo del semiasse maggiore)", "a (semiasse)", "1/a²", 0),
    U("phys_fuga_l2", "Fisica — Gravitazione", "Velocità di Fuga", "wormhole3d",
      "La velocità di fuga è la velocità minima per allontanarsi definitivamente da un corpo celeste senza altra propulsione: v = √(2GM/R). Per la Terra è ≈ 11,2 km/s. Dipende da massa e raggio: se R è così piccolo che v = c, si ha un buco nero (raggio di Schwarzschild).",
      "La velocità di fuga è la velocità minima per allontanarsi per sempre da un pianeta: radice di due gi emme diviso erre. Per la Terra è circa undici chilometri al secondo. Se diventasse uguale alla luce, avremmo un buco nero.",
      "La velocità di fuga da un pianeta dipende:", "dalla massa e dal raggio del pianeta", "solo dalla massa dell'oggetto che fugge", "dal colore del pianeta", 0),
    U("phys_energia_orbitale_l2", "Fisica — Gravitazione", "Energia Orbitale & Orbite Legate", "kepler",
      "In un'orbita legata l'energia totale (cinetica + potenziale gravitazionale) è negativa: E = −GMm/2a. Più l'orbita è stretta (a piccolo), più l'energia è negativa e la velocità alta. Per sfuggire serve portare E a zero o positiva (raggiungere la velocità di fuga).",
      "In un'orbita legata l'energia totale è negativa, somma di cinetica e potenziale gravitazionale. Più l'orbita è stretta, più l'energia è negativa e più il corpo va veloce.",
      "L'energia totale di un corpo in un'orbita legata è:", "negativa", "positiva", "sempre nulla", 0),
    U("phys_maree_l2", "Fisica — Gravitazione", "Maree & Forze Differenziali", "kepler",
      "Le maree nascono dalla differenza di attrazione gravitazionale della Luna (e del Sole) tra il lato vicino e quello lontano della Terra: si formano due rigonfiamenti opposti. Con la rotazione terrestre si hanno due alte e due basse maree al giorno; Sole e Luna allineati danno le sizigie.",
      "Le maree nascono dalla differenza di attrazione della Luna fra il lato vicino e quello lontano della Terra, che crea due rigonfiamenti opposti. Ruotando, la Terra attraversa due alte e due basse maree al giorno.",
      "Le maree sono causate principalmente:", "dalla forza gravitazionale differenziale della Luna", "dal vento", "dalla rotazione del nucleo terrestre", 0),
    U("phys_campo_grav_l2", "Fisica — Gravitazione", "Campo e Potenziale Gravitazionale", "wormhole3d",
      "Il campo gravitazionale g = F/m è la forza per unità di massa; attorno a una massa vale g = GM/r². Il potenziale gravitazionale V = −GM/r è l'energia per unità di massa, sempre negativo e nullo all'infinito. L'energia potenziale cresce allontanandosi dalla massa.",
      "Il campo gravitazionale è la forza per unità di massa e attorno a un corpo vale gi emme diviso erre al quadrato. Il potenziale gravitazionale è l'energia per unità di massa, negativo e nullo all'infinito.",
      "Il potenziale gravitazionale attorno a una massa è:", "negativo e tende a zero all'infinito", "sempre positivo", "costante ovunque", 0),
    U("phys_continuita_l2", "Fisica — Fluidi", "Equazione di Continuità (portata costante)", "wave3d",
      "Per un fluido incomprimibile la portata si conserva: A·v = costante. Dove la sezione si restringe la velocità aumenta (e per Bernoulli la pressione cala). Spiega perché l'acqua esce più veloce da un ugello stretto.",
      "Per un fluido incomprimibile la portata si conserva: area per velocità è costante. Dove il tubo si stringe il fluido accelera, ecco perché l'acqua schizza più forte da un ugello stretto.",
      "In un tubo che si restringe, la velocità del fluido incomprimibile:", "aumenta (continuità A·v costante)", "diminuisce", "resta uguale", 0),
    U("phys_viscosita_l2", "Fisica — Fluidi", "Viscosità & Attrito Interno", "gas",
      "La viscosità è l'attrito interno di un fluido, la resistenza allo scorrimento tra strati. Nei fluidi newtoniani lo sforzo è proporzionale al gradiente di velocità. Aumenta nei liquidi al calare della temperatura e diminuisce nei gas. Determina la resistenza nei condotti.",
      "La viscosità è l'attrito interno di un fluido, cioè la resistenza allo scorrimento tra i suoi strati. Nei liquidi diminuisce scaldando, nei gas aumenta. Determina quanto un fluido fatica a scorrere in un tubo.",
      "La viscosità di un liquido, aumentando la temperatura, in genere:", "diminuisce", "aumenta", "resta costante", 0),
    U("phys_tensione_superficiale_l2", "Fisica — Fluidi", "Tensione Superficiale", "micelle",
      "La tensione superficiale nasce dalle forze di coesione tra molecole del liquido: la superficie si comporta come una membrana elastica che tende a minimizzare l'area (da cui le gocce sferiche). Spiega la capillarità, il galleggiamento di piccoli insetti e l'azione dei tensioattivi, che la riducono.",
      "La tensione superficiale nasce dalla coesione tra le molecole del liquido: la superficie si comporta come una membrana elastica che minimizza l'area, perciò le gocce sono sferiche. I tensioattivi, come i saponi, la riducono.",
      "La tensione superficiale tende a far assumere a una goccia libera la forma:", "sferica (area minima)", "cubica", "piatta", 0),
    U("phys_capillarita_l2", "Fisica — Fluidi", "Capillarità & Legge di Jurin", "micelle",
      "Nei tubi sottili il liquido sale o scende per l'equilibrio tra adesione (liquido-parete) e coesione (liquido-liquido): se bagna la parete sale (menisco concavo), altrimenti scende. La legge di Jurin: l'altezza è inversamente proporzionale al raggio del capillare. Fondamentale nelle piante.",
      "Nei tubi sottili il liquido sale o scende a seconda che aderisca o no alla parete. L'altezza è inversamente proporzionale al raggio del capillare: più stretto è il tubo, più il liquido sale. È così che la linfa sale nelle piante.",
      "Nella capillarità, più stretto è il tubo, più il liquido bagnante:", "sale in alto", "scende", "resta fermo", 0),
    U("phys_torricelli_l2", "Fisica — Fluidi", "Teorema di Torricelli", "wave3d",
      "Il teorema di Torricelli: un liquido che esce da un foro a profondità h ha velocità v = √(2gh), la stessa di un corpo caduto da quell'altezza. È un caso particolare di Bernoulli: l'energia potenziale del liquido si converte in cinetica del getto.",
      "Il teorema di Torricelli dice che un liquido che esce da un foro a profondità acca ha velocità radice di due gi acca, la stessa di un corpo caduto da quell'altezza. È un caso particolare dell'equazione di Bernoulli.",
      "Secondo Torricelli, la velocità di efflusso da un foro dipende:", "dalla profondità del foro (√(2gh))", "dalla forma del recipiente", "dal colore del liquido", 0),
    U("phys_reynolds_l2", "Fisica — Fluidi", "Numero di Reynolds: Moto Laminare e Turbolento", "lorenz",
      "Il numero di Reynolds (Re = ρvL/μ) confronta forze inerziali e viscose e predice il regime di moto: basso Re → moto laminare (ordinato), alto Re → turbolento (caotico, vortici). La transizione spiega il passaggio da flusso regolare a caotico in condotti e attorno agli oggetti.",
      "Il numero di Reynolds confronta le forze inerziali con quelle viscose: se è piccolo il moto è laminare e ordinato, se è grande diventa turbolento, pieno di vortici caotici. Determina il regime di un fluido.",
      "Un numero di Reynolds alto indica un moto:", "turbolento", "laminare", "sempre fermo", 0),
    U("phys_isoterma_l2", "Fisica — Termodinamica", "Trasformazione Isoterma", "gas",
      "In una trasformazione isoterma (T costante) di un gas ideale l'energia interna non cambia (ΔU = 0), quindi tutto il calore assorbito diventa lavoro (Q = L). Vale la legge di Boyle PV = costante: la curva nel piano PV è un'iperbole.",
      "In una trasformazione isoterma la temperatura resta costante, quindi l'energia interna del gas ideale non cambia e tutto il calore assorbito si trasforma in lavoro. Vale la legge di Boyle, pressione per volume costante.",
      "In una trasformazione isoterma di un gas ideale, l'energia interna:", "non cambia (ΔU = 0)", "aumenta", "diminuisce molto", 0),
    U("phys_adiabatica_l2", "Fisica — Termodinamica", "Trasformazione Adiabatica", "gas",
      "In una trasformazione adiabatica non c'è scambio di calore (Q = 0): il lavoro è fatto a spese dell'energia interna (ΔU = −L). Comprimendo un gas adiabaticamente la temperatura sale (riscaldamento), espandendolo scende. Vale PVᵞ = costante (γ = Cp/Cv).",
      "In una trasformazione adiabatica non c'è scambio di calore: il lavoro avviene a spese dell'energia interna. Comprimendo rapidamente un gas la temperatura sale, espandendolo scende, come nel raffreddamento delle nuvole.",
      "In una compressione adiabatica di un gas, la temperatura:", "aumenta", "diminuisce", "resta costante", 0),
    U("phys_isobara_l2", "Fisica — Termodinamica", "Trasformazioni Isobara e Isocora", "gas",
      "Nell'isobara (P costante) il gas compie lavoro L = P·ΔV e vale la legge di Charles (V/T costante). Nell'isocora (V costante) non c'è lavoro (ΔV = 0), e tutto il calore varia l'energia interna (legge di Gay-Lussac, P/T costante).",
      "Nella trasformazione isobara la pressione è costante e il gas compie lavoro pari a pressione per variazione di volume. Nell'isocora il volume è costante, non c'è lavoro, e il calore cambia solo l'energia interna.",
      "In una trasformazione isocora (volume costante) il lavoro compiuto è:", "nullo", "massimo", "negativo", 0),
    U("phys_calore_specifico_l2", "Fisica — Termologia", "Capacità Termica & Calore Specifico", "gas",
      "Il calore specifico c è il calore per unità di massa necessario a innalzare di 1 K la temperatura (Q = mcΔT). L'acqua ha un calore specifico molto alto, perciò modera i climi. Per i gas si distinguono cp (a P costante) e cv (a V costante), con cp > cv.",
      "Il calore specifico è il calore necessario a scaldare di un grado un chilogrammo di sostanza. L'acqua ha un calore specifico molto alto, perciò accumula molta energia e modera i climi.",
      "L'alto calore specifico dell'acqua fa sì che essa:", "assorba molto calore con piccole variazioni di temperatura", "si scaldi istantaneamente", "non assorba calore", 0),
    U("phys_calore_latente_l2", "Fisica — Termologia", "Calore Latente & Transizioni di Fase", "gas",
      "Durante una transizione di fase (fusione, ebollizione) la temperatura resta costante mentre il calore latente rompe o forma i legami tra le molecole (Q = m·L). Per questo il ghiaccio che fonde a 0 °C assorbe calore senza scaldarsi, e il sudore raffredda evaporando.",
      "Durante un cambiamento di stato la temperatura resta costante mentre il calore latente serve a rompere i legami tra le molecole. Per questo il ghiaccio che fonde assorbe calore restando a zero gradi.",
      "Durante la fusione del ghiaccio a 0 °C, il calore fornito:", "cambia lo stato senza alzare la temperatura", "aumenta subito la temperatura", "viene disperso senza effetto", 0),
    U("phys_maxwell_boltzmann_l2", "Fisica — Teoria Cinetica", "Distribuzione di Maxwell-Boltzmann", "gas",
      "In un gas le molecole hanno velocità distribuite secondo Maxwell-Boltzmann: una curva asimmetrica con un picco (velocità più probabile) che si sposta e si allarga all'aumentare della temperatura. La velocità quadratica media cresce con √T. Spiega evaporazione e cinetica.",
      "In un gas le molecole non hanno tutte la stessa velocità, ma una distribuzione a campana asimmetrica di Maxwell-Boltzmann. Scaldando, il picco si sposta verso velocità maggiori e la curva si allarga.",
      "Aumentando la temperatura di un gas, la distribuzione delle velocità:", "si sposta verso velocità maggiori e si allarga", "si restringe sullo zero", "non cambia", 0),
    U("phys_entropia_stat_l2", "Fisica — Termodinamica Statistica", "Entropia Statistica (S = k·lnW)", "gas",
      "L'entropia, dal punto di vista statistico, misura il numero di microstati W compatibili con un macrostato: S = k·lnW (Boltzmann). Gli stati più probabili sono quelli con più microstati (più disordinati): l'evoluzione verso l'equilibrio è il passaggio agli stati più probabili.",
      "Dal punto di vista statistico l'entropia è il logaritmo del numero di microstati possibili, per la costante di Boltzmann. Gli stati più disordinati hanno più microstati, quindi sono più probabili: per questo l'entropia tende a crescere.",
      "Secondo Boltzmann, l'entropia è legata al numero di:", "microstati compatibili col macrostato (S = k·lnW)", "atomi di un solo tipo", "gradi di temperatura", 0),
    U("phys_frigo_l2", "Fisica — Termodinamica", "Macchine Frigorifere & Pompe di Calore", "gas",
      "Una macchina frigorifera sottrae calore da una sorgente fredda e lo cede a una calda, usando lavoro esterno (verso opposto alla macchina termica). L'efficienza è il COP = Q_freddo/L. Una pompa di calore sfrutta lo stesso ciclo per riscaldare, con COP > 1.",
      "Una macchina frigorifera sposta calore dal freddo al caldo usando lavoro, al contrario di una macchina termica. La sua efficienza si chiama coefficiente di prestazione. Una pompa di calore usa lo stesso principio per riscaldare.",
      "Una macchina frigorifera sposta calore:", "dal corpo freddo a quello caldo, usando lavoro", "dal caldo al freddo spontaneamente", "senza alcun lavoro", 0),
    U("phys_onde_eq_l2", "Fisica — Onde", "Equazione delle Onde & Velocità di Propagazione", "standing",
      "Un'onda trasporta energia senza trasporto di materia; la relazione fondamentale è v = λ·f. La velocità dipende dal mezzo (tensione e densità per una corda, elasticità per il suono). L'onda è descritta da ampiezza, lunghezza d'onda, frequenza e fase.",
      "Un'onda trasporta energia senza spostare materia, e la sua velocità è lunghezza d'onda per frequenza. La velocità dipende dal mezzo: per una corda dalla tensione e dalla densità.",
      "La relazione fondamentale delle onde lega velocità, frequenza e:", "lunghezza d'onda (v = λ·f)", "ampiezza", "fase iniziale", 0),
    U("phys_battimenti_l2", "Fisica — Onde", "Battimenti", "standing",
      "Due onde di frequenze vicine f₁ e f₂ si sovrappongono dando un suono la cui ampiezza oscilla con frequenza di battimento |f₁ − f₂|. Si sente un'alternanza di rinforzo e attenuazione; gli accordatori di strumenti li usano per azzerare la differenza di frequenza.",
      "Due onde di frequenze vicine, sovrapponendosi, danno i battimenti: l'ampiezza pulsa a una frequenza pari alla differenza delle due. Gli accordatori li usano per mettere a punto gli strumenti.",
      "La frequenza dei battimenti tra due onde è pari:", "alla differenza delle due frequenze", "alla loro somma", "alla loro media", 0),
    U("phys_risonanza_l2", "Fisica — Onde", "Risonanza", "pendulum",
      "La risonanza avviene quando un sistema è sollecitato alla sua frequenza propria: l'ampiezza di oscillazione cresce enormemente perché l'energia si accumula a ogni ciclo. Spiega l'altalena spinta al momento giusto, la cassa armonica, ma anche il crollo di ponti sollecitati in risonanza.",
      "La risonanza avviene quando si sollecita un sistema alla sua frequenza propria: l'ampiezza cresce moltissimo perché l'energia si somma a ogni ciclo. È il motivo per cui un'altalena spinta al momento giusto va sempre più in alto.",
      "La risonanza si verifica quando la frequenza della sollecitazione:", "coincide con la frequenza propria del sistema", "è molto più bassa", "è nulla", 0),
    U("phys_decibel_l2", "Fisica — Acustica", "Intensità Sonora & Scala dei Decibel", "doppler",
      "L'intensità di un'onda sonora è la potenza per unità di area e decade come 1/r² dalla sorgente. Il livello in decibel è logaritmico: L = 10·log(I/I₀); +10 dB significa intensità 10 volte maggiore. L'orecchio percepisce un enorme intervallo di intensità grazie a questa scala.",
      "L'intensità del suono è la potenza per unità di area e diminuisce col quadrato della distanza. Il livello in decibel è logaritmico: dieci decibel in più significano dieci volte l'intensità.",
      "La scala dei decibel per il suono è:", "logaritmica (+10 dB = ×10 in intensità)", "lineare", "inversa al quadrato", 0),
    U("phys_corde_tubi_l2", "Fisica — Acustica", "Corde e Tubi Sonori & Armoniche", "standing",
      "Corde e tubi producono onde stazionarie con frequenze proprie quantizzate. Un tubo aperto-aperto e una corda fissa-fissa hanno tutte le armoniche (fₙ = n·v/2L); un tubo chiuso a un'estremità ha solo le armoniche dispari. La fondamentale dà l'altezza, le armoniche il timbro.",
      "Corde e tubi producono onde stazionarie con frequenze proprie. Un tubo aperto e una corda fissa hanno tutte le armoniche, mentre un tubo chiuso a un'estremità ha solo quelle dispari. La fondamentale dà l'altezza del suono.",
      "Un tubo chiuso a un'estremità produce:", "solo le armoniche dispari", "tutte le armoniche", "nessuna armonica", 0),
    U("phys_onde_long_l2", "Fisica — Onde", "Onde Longitudinali e Trasversali", "emwave",
      "Nelle onde trasversali l'oscillazione è perpendicolare alla propagazione (onde su corda, elettromagnetiche); in quelle longitudinali è parallela (il suono, con compressioni e rarefazioni). Solo le trasversali possono essere polarizzate. Nei solidi si propagano entrambe.",
      "Nelle onde trasversali l'oscillazione è perpendicolare alla direzione di propagazione, come nella corda e nella luce; in quelle longitudinali è parallela, come nel suono. Solo le trasversali si possono polarizzare.",
      "Il suono nell'aria è un'onda:", "longitudinale (compressioni e rarefazioni)", "trasversale", "elettromagnetica", 0),
    U("phys_specchi_l2", "Fisica — Ottica Geometrica", "Specchi Sferici & Equazione dei Punti Coniugati", "interf",
      "Gli specchi concavi (convergenti) e convessi (divergenti) formano immagini secondo 1/p + 1/q = 1/f, con f = R/2. Un concavo dà immagini reali e capovolte (oggetto oltre il fuoco) o virtuali e ingrandite (entro il fuoco); un convesso sempre virtuali, dritte e rimpicciolite.",
      "Gli specchi sferici formano immagini secondo la relazione uno su pi più uno su qu uguale uno su effe, con la focale pari a metà del raggio. Il concavo può dare immagini reali e capovolte, il convesso sempre virtuali e rimpicciolite.",
      "Uno specchio convesso forma sempre immagini:", "virtuali, dritte e rimpicciolite", "reali e capovolte", "ingrandite e reali", 0),
    U("phys_lenti_l2", "Fisica — Ottica Geometrica", "Lenti Sottili & Potere Diottrico", "interf",
      "Le lenti convergenti (convesse) e divergenti (concave) seguono 1/p + 1/q = 1/f; il potere diottrico è 1/f in diottrie. Una convergente forma immagini reali o virtuali secondo la posizione; una divergente sempre virtuali e rimpicciolite. È la base di occhiali, macchine fotografiche e microscopi.",
      "Le lenti seguono la stessa relazione degli specchi, e il loro potere si misura in diottrie, l'inverso della focale. Le convergenti possono dare immagini reali, le divergenti sempre virtuali e più piccole.",
      "Il potere diottrico di una lente è definito come:", "l'inverso della distanza focale (1/f)", "la focale stessa", "il diametro della lente", 0),
    U("phys_prisma_l2", "Fisica — Ottica", "Dispersione della Luce & Prisma", "emwave",
      "In un mezzo l'indice di rifrazione dipende dalla lunghezza d'onda (dispersione): la luce violetta rallenta e devia più della rossa. Un prisma scompone così la luce bianca nei colori dello spettro. Lo stesso fenomeno, nelle gocce di pioggia, crea l'arcobaleno.",
      "In un mezzo l'indice di rifrazione dipende dal colore: il violetto devia più del rosso. Per questo un prisma scompone la luce bianca nei colori dello spettro, lo stesso fenomeno che crea l'arcobaleno nelle gocce di pioggia.",
      "In un prisma, la luce che devia di più è quella:", "violetta (lunghezza d'onda minore)", "rossa", "verde", 0),
    U("phys_polarizzazione_l2", "Fisica — Ottica", "Polarizzazione della Luce", "emwave",
      "La luce è un'onda trasversale: la polarizzazione fissa la direzione di oscillazione del campo elettrico. Un polarizzatore trasmette solo una componente (legge di Malus: I = I₀cos²θ). Riflessioni e diffusioni polarizzano la luce: principio di occhiali polarizzati e schermi LCD.",
      "La luce è un'onda trasversale, e la polarizzazione fissa la direzione in cui oscilla il campo elettrico. Un polarizzatore lascia passare solo una componente, secondo la legge di Malus. È il principio degli occhiali polarizzati.",
      "Si può polarizzare solo un'onda:", "trasversale (come la luce)", "longitudinale (come il suono)", "stazionaria", 0),
    U("phys_lamine_l2", "Fisica — Ottica Ondulatoria", "Interferenza su Lamine Sottili", "interf",
      "In una lamina sottile (bolla di sapone, olio su acqua) la luce riflessa dalle due superfici interferisce: secondo lo spessore e la lunghezza d'onda si ha rinforzo o cancellazione di certi colori (iridescenza). È interferenza a divisione d'ampiezza; usata nei rivestimenti antiriflesso.",
      "In una lamina sottile, come una bolla di sapone, la luce riflessa dalle due superfici interferisce: a seconda dello spessore certi colori si rinforzano e altri si cancellano, creando l'iridescenza. È il principio dei rivestimenti antiriflesso.",
      "I colori iridescenti di una bolla di sapone sono dovuti a:", "interferenza su lamina sottile", "diffusione Rayleigh", "assorbimento selettivo", 0),
    U("phys_young_l2", "Fisica — Ottica Ondulatoria", "Esperimento della Doppia Fenditura di Young", "interf",
      "La doppia fenditura di Young produce frange chiare e scure: le onde dalle due fenditure interferiscono (costruttiva se la differenza di cammino è un multiplo di λ). È la prova storica della natura ondulatoria della luce; con singole particelle rivela la dualità onda-particella.",
      "Nell'esperimento di Young la luce che passa per due fenditure forma frange chiare e scure di interferenza. È la prova storica che la luce è un'onda, e con singole particelle mostra la dualità onda-particella.",
      "Le frange di Young nascono dall'interferenza quando la differenza di cammino è:", "un multiplo intero di λ (frangia chiara)", "sempre nulla", "irrilevante", 0),
    U("phys_gauss_l2", "Fisica — Elettromagnetismo", "Teorema di Gauss & Flusso Elettrico", "efield",
      "Il teorema di Gauss: il flusso del campo elettrico attraverso una superficie chiusa è pari alla carica interna diviso ε₀ (Φ = Q/ε₀). Con simmetrie (sferica, cilindrica, piana) permette di calcolare facilmente il campo. È la prima equazione di Maxwell.",
      "Il teorema di Gauss dice che il flusso del campo elettrico attraverso una superficie chiusa è pari alla carica contenuta diviso epsilon zero. Con le simmetrie permette di calcolare facilmente il campo, ed è la prima equazione di Maxwell.",
      "Secondo il teorema di Gauss, il flusso del campo elettrico su una superficie chiusa dipende:", "dalla carica contenuta all'interno", "dalla forma della superficie", "dalle cariche esterne", 0),
    U("phys_flusso_l2", "Fisica — Elettromagnetismo", "Flusso di Campo & Linee di Forza", "efield",
      "Il flusso misura quante linee di campo attraversano una superficie (Φ = E·A·cosθ). Le linee di campo rappresentano direzione (tangente) e intensità (densità) del campo. Per il campo magnetico il flusso attraverso una superficie chiusa è sempre nullo (∇·B = 0): non esistono monopoli.",
      "Il flusso misura quante linee di campo attraversano una superficie. Le linee rappresentano direzione e intensità del campo. Per il campo magnetico il flusso attraverso una superficie chiusa è sempre zero, perché non esistono monopoli magnetici.",
      "Il flusso del campo magnetico attraverso una superficie chiusa è:", "sempre nullo (niente monopoli magnetici)", "pari alla carica magnetica interna", "sempre positivo", 0),
    U("phys_dielettrici_l2", "Fisica — Elettromagnetismo", "Dielettrici & Polarizzazione", "efield",
      "Un dielettrico (isolante) inserito in un condensatore si polarizza, riducendo il campo interno e aumentando la capacità di un fattore εr (costante dielettrica relativa). Permette di accumulare più carica a parità di tensione e aumenta la rigidità dielettrica.",
      "Un dielettrico inserito in un condensatore si polarizza e riduce il campo interno, aumentando la capacità di un fattore pari alla costante dielettrica. Così si accumula più carica a parità di tensione.",
      "Inserendo un dielettrico tra le armature di un condensatore, la capacità:", "aumenta", "diminuisce", "si annulla", 0),
    U("phys_biotsavart_l2", "Fisica — Magnetostatica", "Legge di Biot-Savart & Campo di un Filo", "dipole",
      "La legge di Biot-Savart dà il campo magnetico generato da una corrente. Per un filo rettilineo infinito B = μ₀I/(2πr): le linee sono circonferenze concentriche attorno al filo (regola della mano destra). È il fondamento del magnetismo prodotto dalle correnti.",
      "La legge di Biot-Savart dà il campo magnetico creato da una corrente. Attorno a un filo rettilineo il campo forma circonferenze concentriche, con intensità mu zero i diviso due pi greco erre.",
      "Il campo magnetico attorno a un filo rettilineo percorso da corrente:", "forma circonferenze concentriche attorno al filo", "punta sempre verso il filo", "è nullo ovunque", 0),
    U("phys_induttanza_l2", "Fisica — Elettromagnetismo", "Induttanza & Autoinduzione", "solenoid",
      "Una bobina percorsa da corrente variabile si oppone alla variazione generando una fem di autoinduzione (−L·dI/dt): l'induttanza L misura questo effetto. Immagazzina energia nel campo magnetico (½LI²). È l'analogo magnetico della capacità ed è la base di filtri e trasformatori.",
      "Una bobina con corrente variabile si oppone al cambiamento generando una forza elettromotrice di autoinduzione. L'induttanza misura questo effetto e immagazzina energia nel campo magnetico, un mezzo elle i al quadrato.",
      "L'induttanza di una bobina si oppone:", "alle variazioni di corrente", "alla corrente costante", "alla tensione continua", 0),
    U("phys_rlc_l2", "Fisica — Circuiti", "Oscillazioni LC & Circuito RLC", "standing",
      "In un circuito LC l'energia oscilla tra il condensatore (campo elettrico) e l'induttore (campo magnetico), con frequenza propria f = 1/(2π√(LC)): è l'analogo elettrico del moto armonico. La resistenza R smorza le oscillazioni; alla risonanza l'ampiezza è massima (radio, sintonizzazione).",
      "In un circuito elle-ci l'energia oscilla fra il condensatore e l'induttore, con una frequenza propria che dipende da induttanza e capacità. È l'analogo elettrico del pendolo, e la resistenza smorza le oscillazioni.",
      "Un circuito LC oscilla scambiando energia tra:", "condensatore e induttore", "due resistenze", "batteria e interruttore", 0),
    U("phys_ac_l2", "Fisica — Circuiti", "Corrente Alternata & Impedenza", "standing",
      "Nella corrente alternata tensione e corrente variano sinusoidalmente. L'impedenza Z generalizza la resistenza includendo le reattanze di induttori (XL = ωL) e condensatori (XC = 1/ωC), che sfasano corrente e tensione. Si usano valori efficaci (RMS) e la potenza dipende dal fattore di potenza cosφ.",
      "Nella corrente alternata tensione e corrente variano in modo sinusoidale. L'impedenza generalizza la resistenza includendo le reattanze di bobine e condensatori, che sfasano corrente e tensione. La potenza dipende dal fattore di potenza.",
      "L'impedenza in corrente alternata generalizza la resistenza includendo:", "le reattanze di induttori e condensatori", "solo la resistenza", "la sola tensione continua", 0),
    U("phys_maxwell_eq_l2", "Fisica — Elettromagnetismo", "Equazioni di Maxwell & Onde EM", "emwave",
      "Le quattro equazioni di Maxwell riassumono l'elettromagnetismo: Gauss elettrico e magnetico, Faraday (campo magnetico variabile genera campo elettrico) e Ampère-Maxwell (corrente e campo elettrico variabile generano campo magnetico). La loro combinazione prevede le onde elettromagnetiche che viaggiano a c.",
      "Le quattro equazioni di Maxwell riassumono tutto l'elettromagnetismo: legano cariche, correnti e campi elettrico e magnetico. La loro combinazione prevede le onde elettromagnetiche, che viaggiano alla velocità della luce.",
      "Le equazioni di Maxwell predicono l'esistenza di:", "onde elettromagnetiche che viaggiano a c", "soli campi statici", "monopoli magnetici", 0),
    U("phys_heisenberg_l2", "Fisica — Fisica Quantistica", "Principio di Indeterminazione di Heisenberg", "orbital",
      "Il principio di Heisenberg: non si possono conoscere con precisione arbitraria sia la posizione sia la quantità di moto di una particella (Δx·Δp ≥ ħ/2). Non è un limite strumentale ma una proprietà intrinseca della natura quantistica. Vale anche per energia e tempo.",
      "Il principio di indeterminazione di Heisenberg dice che non si possono conoscere insieme, con precisione qualsiasi, la posizione e la quantità di moto di una particella. Non è un limite degli strumenti, ma una proprietà della natura.",
      "Il principio di Heisenberg riguarda l'impossibilità di conoscere insieme con precisione:", "posizione e quantità di moto", "massa e carica", "colore e forma", 0),
    U("phys_schrodinger_l2", "Fisica — Fisica Quantistica", "Funzione d'Onda & Equazione di Schrödinger", "orbital",
      "In meccanica quantistica lo stato di una particella è descritto dalla funzione d'onda ψ, che evolve secondo l'equazione di Schrödinger. |ψ|² dà la densità di probabilità di trovare la particella (interpretazione di Born). Gli orbitali atomici sono le soluzioni per l'elettrone nell'atomo.",
      "In meccanica quantistica lo stato di una particella è descritto dalla funzione d'onda, che evolve secondo l'equazione di Schrödinger. Il suo modulo al quadrato dà la probabilità di trovare la particella: gli orbitali sono proprio queste soluzioni.",
      "Il modulo al quadrato della funzione d'onda |ψ|² rappresenta:", "la densità di probabilità di posizione", "l'energia esatta", "la carica elettrica", 0),
    U("phys_tunnel_l2", "Fisica — Fisica Quantistica", "Effetto Tunnel Quantistico", "wormhole3d",
      "Per la natura ondulatoria, una particella ha probabilità non nulla di attraversare una barriera di potenziale più alta della sua energia (effetto tunnel), cosa impossibile in fisica classica. Spiega il decadimento α, la fusione nelle stelle e funziona nei microscopi a scansione (STM) e nei diodi tunnel.",
      "Per la sua natura ondulatoria, una particella può attraversare una barriera di energia più alta della propria, cosa impossibile in fisica classica: è l'effetto tunnel. Spiega il decadimento alfa e la fusione nelle stelle.",
      "L'effetto tunnel quantistico permette a una particella di:", "attraversare una barriera più alta della sua energia", "superare la velocità della luce", "avere massa negativa", 0),
    U("phys_spin_l2", "Fisica — Fisica Quantistica", "Spin & Principio di Esclusione di Pauli", "dorbital",
      "Lo spin è un momento angolare intrinseco quantizzato delle particelle (l'elettrone ha spin ½). Il principio di esclusione di Pauli vieta a due fermioni (elettroni) di avere tutti i numeri quantici uguali: spiega la struttura a gusci degli atomi e la rigidità della materia.",
      "Lo spin è un momento angolare intrinseco delle particelle, quantizzato. Il principio di esclusione di Pauli vieta a due elettroni di avere tutti i numeri quantici uguali: è il motivo per cui gli atomi hanno i gusci elettronici.",
      "Il principio di esclusione di Pauli vieta a due elettroni di:", "avere tutti i numeri quantici uguali", "stare nello stesso atomo", "ruotare", 0),
    U("phys_laser_l2", "Fisica — Ottica Quantistica", "Laser & Emissione Stimolata", "emwave",
      "Il laser sfrutta l'emissione stimolata: un fotone induce un atomo eccitato a emettere un secondo fotone identico (stessa fase, direzione, frequenza). Con l'inversione di popolazione e una cavità ottica si ottiene luce coerente, monocromatica e collimata. Base di molte tecnologie.",
      "Il laser sfrutta l'emissione stimolata: un fotone induce un atomo eccitato a emetterne un altro identico, in fase. Con l'inversione di popolazione si ottiene luce coerente, monocromatica e ben collimata.",
      "Il principio fisico alla base del laser è:", "l'emissione stimolata", "l'effetto fotoelettrico", "la fissione nucleare", 0),
    U("phys_corpo_nero_l2", "Fisica — Fisica Quantistica", "Corpo Nero, Legge di Planck & Catastrofe UV", "spectrum3d",
      "Lo spettro di un corpo nero non poteva essere spiegato dalla fisica classica (catastrofe ultravioletta). Planck lo risolse ipotizzando che l'energia sia emessa in quanti (E = hf): nasce la fisica quantistica. La legge di Wien dà il picco (∝1/T) e Stefan-Boltzmann la potenza totale (∝T⁴).",
      "Lo spettro di un corpo nero non si poteva spiegare con la fisica classica. Planck lo risolse ipotizzando che l'energia sia emessa a pacchetti, i quanti: così nacque la fisica quantistica. La legge di Wien dà il colore del picco.",
      "Planck spiegò lo spettro del corpo nero ipotizzando che l'energia fosse:", "emessa in quanti discreti (E = hf)", "continua senza limiti", "sempre nulla", 0),
    U("phys_compton_l2", "Fisica — Fisica Quantistica", "Effetto Compton", "cosmic",
      "Nell'effetto Compton un fotone X urta un elettrone e ne esce con lunghezza d'onda maggiore (energia minore), cedendo quantità di moto all'elettrone. La variazione dipende dall'angolo di diffusione. Conferma che il fotone ha quantità di moto (p = h/λ) e si comporta da particella.",
      "Nell'effetto Compton un fotone a raggi X urta un elettrone e ne esce con lunghezza d'onda maggiore, avendo ceduto quantità di moto. Dimostra che il fotone ha quantità di moto e si comporta come una particella.",
      "L'effetto Compton dimostra che il fotone possiede:", "quantità di moto (p = h/λ)", "massa a riposo grande", "carica elettrica", 0),
    U("phys_relativita_generale_l2", "Fisica — Relatività Generale", "Principio di Equivalenza & Curvatura dello Spaziotempo", "wormhole3d",
      "La relatività generale di Einstein descrive la gravità come curvatura dello spaziotempo prodotta da massa ed energia: «la materia dice allo spazio come curvarsi, lo spazio dice alla materia come muoversi». Il principio di equivalenza identifica gravità e accelerazione. Prevede lenti gravitazionali, dilatazione gravitazionale del tempo e onde gravitazionali.",
      "La relatività generale descrive la gravità come curvatura dello spaziotempo prodotta dalla massa e dall'energia. Il principio di equivalenza dice che gravità e accelerazione sono indistinguibili. Prevede le lenti gravitazionali e le onde gravitazionali.",
      "Nella relatività generale la gravità è interpretata come:", "curvatura dello spaziotempo", "una forza a distanza istantanea", "un campo magnetico", 0),
    U("phys_modello_standard_l2", "Fisica — Fisica delle Particelle", "Modello Standard: Quark, Leptoni & Bosoni", "cosmic",
      "Il Modello Standard classifica le particelle elementari: i fermioni di materia (6 quark, 6 leptoni tra cui l'elettrone) e i bosoni mediatori delle forze (fotone per l'elettromagnetica, gluoni per la forte, W e Z per la debole) più il bosone di Higgs, che conferisce massa. Non include la gravità.",
      "Il Modello Standard classifica le particelle elementari: i quark e i leptoni che formano la materia, e i bosoni che trasmettono le forze, come il fotone e i gluoni, più il bosone di Higgs che dà la massa. Non comprende la gravità.",
      "Nel Modello Standard, la particella che conferisce massa alle altre è:", "il bosone di Higgs", "il fotone", "il neutrino", 0),
    U("phys_binding_l2", "Fisica — Fisica Nucleare", "Energia di Legame Nucleare & Difetto di Massa", "bohr",
      "La massa di un nucleo è minore della somma delle masse dei suoi nucleoni: la differenza (difetto di massa) corrisponde all'energia di legame via E = mc². L'energia di legame per nucleone è massima attorno al ferro, perciò fissione (nuclei pesanti) e fusione (nuclei leggeri) liberano energia.",
      "La massa di un nucleo è minore della somma delle masse dei nucleoni che lo compongono: questo difetto di massa corrisponde all'energia di legame, secondo e uguale emme ci quadro. È massima attorno al ferro.",
      "Il difetto di massa di un nucleo corrisponde:", "all'energia di legame (E = mc²)", "a una carica mancante", "a un errore di misura", 0),

    // ═══════════════════ MATEMATICA — Lotto 2 (60) ═══════════════════
    U("math_polinomi_l2", "Matematica — Algebra", "Polinomi, Radici & Teorema Fondamentale dell'Algebra", "mathsurf",
      "Un polinomio di grado n ha esattamente n radici nel campo complesso (teorema fondamentale dell'algebra), contate con molteplicità. Le radici razionali si cercano tra i divisori; il teorema di Ruffini scompone in fattori. Il grafico interseca l'asse x nelle radici reali.",
      "Un polinomio di grado enne ha esattamente enne radici nei numeri complessi, contate con la loro molteplicità. Il teorema di Ruffini aiuta a scomporlo in fattori, e le radici reali sono dove il grafico taglia l'asse delle ics.",
      "Un polinomio di grado n ha, nel campo complesso, esattamente:", "n radici (contate con molteplicità)", "una sola radice", "sempre 2 radici", 0),
    U("math_quadratica_l2", "Matematica — Algebra", "Equazione di Secondo Grado & Discriminante", "mathsurf",
      "L'equazione ax²+bx+c=0 si risolve con la formula x = (−b ± √Δ)/2a, dove il discriminante Δ = b²−4ac decide la natura delle soluzioni: Δ>0 due reali distinte, Δ=0 una doppia, Δ<0 due complesse coniugate. Somma e prodotto delle radici danno −b/a e c/a.",
      "L'equazione di secondo grado si risolve con la formula che usa il discriminante, bi quadro meno quattro a ci. Se è positivo ci sono due soluzioni reali, se è zero una doppia, se è negativo due complesse coniugate.",
      "Se il discriminante di un'equazione di 2° grado è negativo, le soluzioni sono:", "due complesse coniugate", "due reali distinte", "una reale doppia", 0),
    U("math_binomio_l2", "Matematica — Algebra", "Teorema del Binomio & Triangolo di Tartaglia", "sierpinski",
      "Il teorema del binomio sviluppa (a+b)ⁿ come somma di termini con coefficienti binomiali C(n,k): (a+b)ⁿ = Σ C(n,k)·aⁿ⁻ᵏbᵏ. I coefficienti sono le righe del triangolo di Tartaglia (Pascal), dove ciascuno è la somma dei due sopra. Lega algebra e combinatoria.",
      "Il teorema del binomio sviluppa a più bi elevato a enne usando i coefficienti binomiali. Questi coefficienti sono le righe del triangolo di Tartaglia, dove ogni numero è la somma dei due sopra di esso.",
      "I coefficienti dello sviluppo di (a+b)ⁿ si leggono:", "nel triangolo di Tartaglia (Pascal)", "nella tavola pitagorica", "nella successione di Fibonacci", 0),
    U("math_progressioni_l2", "Matematica — Algebra", "Progressioni Aritmetiche e Geometriche", "fibonacci",
      "In una progressione aritmetica ogni termine aggiunge una costante d (aₙ = a₁+(n−1)d; somma = n(a₁+aₙ)/2). In una geometrica ogni termine moltiplica per una ragione q (aₙ = a₁·qⁿ⁻¹); la serie geometrica converge se |q|<1 a a₁/(1−q). Descrivono crescite lineari ed esponenziali.",
      "In una progressione aritmetica ogni termine aggiunge una costante, in una geometrica moltiplica per una ragione fissa. La serie geometrica, se la ragione è in modulo minore di uno, converge a un valore finito.",
      "Una serie geometrica di ragione q converge (a somma finita) se:", "|q| < 1", "|q| > 1", "q = 1", 0),
    U("math_log_leggi_l2", "Matematica — Algebra", "Logaritmi & loro Proprietà", "mathsurf",
      "Il logaritmo logₐb è l'esponente a cui elevare a per ottenere b. Proprietà: log(xy)=log x+log y, log(x/y)=log x−log y, log(xⁿ)=n·log x, cambio di base. Trasformano prodotti in somme (regoli calcolatori, scala Richter, pH, decibel).",
      "Il logaritmo è l'esponente a cui elevare la base per ottenere un numero. Le sue proprietà trasformano i prodotti in somme e le potenze in prodotti: per questo si usano in scale come il pH, i decibel e la scala Richter.",
      "Il logaritmo di un prodotto log(x·y) è uguale a:", "log x + log y", "log x · log y", "log x − log y", 0),
    U("math_disequazioni_l2", "Matematica — Algebra", "Disequazioni & Studio del Segno", "mathsurf",
      "Risolvere una disequazione significa trovare gli intervalli in cui è verificata, studiando il segno. Attenzione: moltiplicando/dividendo per un numero negativo il verso si inverte. Per quelle di grado superiore o fratte si studia il segno dei fattori (regola dei segni).",
      "Risolvere una disequazione significa trovare gli intervalli in cui è vera, studiando il segno. Attenzione: se si moltiplica o divide per un numero negativo, il verso della disuguaglianza si inverte.",
      "Moltiplicando entrambi i membri di una disequazione per un numero negativo:", "il verso della disuguaglianza si inverte", "resta invariato", "diventa un'uguaglianza", 0),
    U("math_catena_l2", "Matematica — Analisi", "Regole di Derivazione (prodotto, quoziente, catena)", "mathsurf",
      "Le regole di derivazione: la derivata di una somma è la somma delle derivate; prodotto (f·g)' = f'g+fg'; quoziente; e la regola della catena per funzioni composte: (f(g(x)))' = f'(g(x))·g'(x). Permettono di derivare qualsiasi funzione elementare combinata.",
      "Le regole di derivazione permettono di derivare funzioni composte: la regola del prodotto, quella del quoziente e soprattutto la regola della catena, per cui la derivata di una funzione composta è il prodotto delle derivate.",
      "La regola della catena serve a derivare:", "funzioni composte f(g(x))", "solo le costanti", "solo i polinomi", 0),
    U("math_implicita_l2", "Matematica — Analisi", "Derivazione Implicita & Tassi Correlati", "mathsurf",
      "Quando y è definita implicitamente da un'equazione F(x,y)=0 (es. una circonferenza), si deriva rispetto a x trattando y come funzione di x (regola della catena) e si ricava y'. I problemi di tassi correlati legano le velocità di grandezze connesse derivando rispetto al tempo.",
      "Nella derivazione implicita si deriva un'equazione in cui ipsilon non è esplicitata, trattandola come funzione di ics. Si usa nei problemi di tassi correlati, dove si legano le velocità di grandezze connesse derivando rispetto al tempo.",
      "La derivazione implicita si usa quando y:", "è definita implicitamente da un'equazione in x e y", "è una costante", "non dipende da x", 0),
    U("math_mvt_l2", "Matematica — Analisi", "Teorema del Valor Medio (Lagrange)", "mathsurf",
      "Il teorema di Lagrange: se f è continua su [a,b] e derivabile in (a,b), esiste un punto c dove la derivata uguaglia la pendenza media: f'(c) = (f(b)−f(a))/(b−a). Geometricamente la tangente è parallela alla corda. Il teorema di Rolle ne è il caso con f(a)=f(b).",
      "Il teorema del valor medio di Lagrange dice che, per una funzione regolare su un intervallo, esiste un punto in cui la pendenza della tangente è uguale alla pendenza media, cioè la tangente è parallela alla corda.",
      "Il teorema di Lagrange garantisce un punto in cui la tangente è:", "parallela alla corda estremi", "orizzontale sempre", "verticale", 0),
    U("math_lhopital_l2", "Matematica — Analisi", "Regola di de l'Hôpital", "mathsurf",
      "La regola di de l'Hôpital risolve le forme indeterminate 0/0 e ∞/∞: il limite del rapporto f/g è uguale al limite di f'/g' (se esiste). Altre forme (0·∞, ∞−∞, 1^∞) si riconducono a queste. Va applicata con cautela, verificando le ipotesi.",
      "La regola di de l'Hôpital risolve le forme indeterminate zero su zero e infinito su infinito, calcolando il limite del rapporto delle derivate al posto del rapporto delle funzioni.",
      "La regola di de l'Hôpital si applica alle forme indeterminate:", "0/0 e ∞/∞", "a qualsiasi limite", "solo ai polinomi", 0),
    U("math_parti_l2", "Matematica — Analisi", "Integrazione per Parti e per Sostituzione", "catenoid",
      "L'integrazione per parti (∫u dv = uv − ∫v du) inverte la regola del prodotto ed è utile per prodotti di funzioni di tipo diverso. La sostituzione inverte la regola della catena, cambiando variabile per semplificare l'integrando. Sono le due tecniche base del calcolo integrale.",
      "L'integrazione per parti inverte la regola del prodotto, ed è utile per prodotti di funzioni diverse. La sostituzione inverte la regola della catena, cambiando variabile per semplificare l'integrale.",
      "L'integrazione per parti è l'inverso della regola:", "del prodotto", "del quoziente", "della catena", 0),
    U("math_fratte_l2", "Matematica — Analisi", "Integrazione di Funzioni Razionali (fratti semplici)", "mathsurf",
      "Una funzione razionale si integra decomponendola in fratti semplici: si fattorizza il denominatore e si scrive la frazione come somma di termini più semplici, integrabili con logaritmi e arcotangenti. È la tecnica standard per gli integrali di rapporti di polinomi.",
      "Per integrare una funzione razionale, cioè un rapporto di polinomi, la si decompone in fratti semplici, scomponendo il denominatore. Ogni pezzo si integra poi con logaritmi o arcotangenti.",
      "Il metodo dei fratti semplici serve a integrare:", "funzioni razionali (rapporti di polinomi)", "solo esponenziali", "solo funzioni trigonometriche", 0),
    U("math_impropri_l2", "Matematica — Analisi", "Integrali Impropri & Convergenza", "mathsurf",
      "Un integrale improprio ha intervallo illimitato o integrando non limitato; si definisce come limite degli integrali propri. Converge se il limite è finito, altrimenti diverge. I criteri di confronto (es. con 1/xᵖ) decidono la convergenza. Base di trasformate e probabilità continue.",
      "Un integrale improprio ha un intervallo illimitato o una funzione che va all'infinito, e si calcola come limite. Converge se il limite è finito, altrimenti diverge, e si usano criteri di confronto per deciderlo.",
      "Un integrale improprio converge se:", "il limite che lo definisce è finito", "l'intervallo è illimitato", "la funzione è sempre positiva", 0),
    U("math_arclength_l2", "Matematica — Analisi", "Lunghezza d'Arco & Superfici di Rotazione", "catenoid",
      "La lunghezza di un arco di curva y=f(x) è ∫√(1+(f')²)dx; ruotando la curva attorno a un asse, l'area della superficie è ∫2πy√(1+(f')²)dx. Sono applicazioni dell'integrale alla geometria, usate per calcolare curve, superfici e volumi di solidi di rotazione.",
      "La lunghezza di un arco di curva si calcola con un integrale che contiene la radice di uno più la derivata al quadrato. Ruotando la curva attorno a un asse si ottiene la superficie di rotazione.",
      "La lunghezza d'arco di una curva si calcola integrando:", "√(1 + (f')²)", "la sola derivata f'", "la funzione f stessa", 0),
    U("math_serie_conv_l2", "Matematica — Analisi", "Serie Numeriche & Criteri di Convergenza", "fibonacci",
      "Una serie è la somma infinita dei termini di una successione; converge se le somme parziali tendono a un limite finito. Condizione necessaria: il termine generale tende a zero. Criteri: confronto, rapporto, radice. La serie armonica Σ1/n diverge, mentre Σ1/n² converge.",
      "Una serie è la somma infinita dei termini di una successione. Converge se le somme parziali tendono a un valore finito. La serie armonica, somma di uno su enne, diverge, mentre la somma di uno su enne al quadrato converge.",
      "La serie armonica Σ(1/n):", "diverge", "converge a 1", "converge a 2", 0),
    U("math_potenze_l2", "Matematica — Analisi", "Serie di Potenze & Raggio di Convergenza", "mathsurf",
      "Una serie di potenze Σ aₙ(x−x₀)ⁿ converge all'interno di un intervallo centrato in x₀, il cui semiampiezza è il raggio di convergenza R (dal criterio del rapporto/radice). Rappresenta funzioni analitiche e include le serie di Taylor. Entro R si può derivare e integrare termine a termine.",
      "Una serie di potenze converge dentro un intervallo centrato in un punto, la cui metà è il raggio di convergenza. Rappresenta funzioni analitiche, e dentro il raggio si può derivare e integrare termine a termine.",
      "Una serie di potenze converge tipicamente:", "entro un raggio di convergenza attorno al centro", "ovunque sempre", "solo in un punto", 0),
    U("math_gradiente_l2", "Matematica — Analisi (più variabili)", "Derivate Parziali & Gradiente", "mathsurf",
      "Per funzioni di più variabili, le derivate parziali misurano la variazione lungo ciascun asse. Il gradiente ∇f è il vettore delle derivate parziali: punta nella direzione di massima crescita e la sua norma ne dà il tasso. È perpendicolare alle curve di livello ed è centrale nell'ottimizzazione.",
      "Per una funzione di più variabili, le derivate parziali misurano la variazione lungo ciascun asse. Il gradiente è il vettore di queste derivate: punta nella direzione di massima crescita ed è perpendicolare alle curve di livello.",
      "Il gradiente di una funzione punta nella direzione di:", "massima crescita della funzione", "minima crescita", "pendenza nulla", 0),
    U("math_div_curl_l2", "Matematica — Analisi Vettoriale", "Divergenza & Rotore di un Campo", "helicoid",
      "In analisi vettoriale la divergenza (∇·F) misura quanto un campo «esce» da un punto (sorgente/pozzo), mentre il rotore (∇×F) misura la tendenza a ruotare (vorticità). Un campo con divergenza nulla è solenoidale; con rotore nullo è conservativo (deriva da un potenziale).",
      "La divergenza di un campo misura quanto esso esce da un punto, come una sorgente, mentre il rotore misura quanto tende a ruotare, la vorticità. Un campo con rotore nullo è conservativo e deriva da un potenziale.",
      "La divergenza di un campo vettoriale misura:", "quanto il campo diverge da un punto (sorgente)", "la sua rotazione", "la sua lunghezza", 0),
    U("math_green_stokes_l2", "Matematica — Analisi Vettoriale", "Teoremi di Green, Stokes & della Divergenza", "helicoid",
      "Questi teoremi legano un integrale su una regione al suo bordo: Green nel piano (circuitazione = integrale del rotore sull'area), Stokes nello spazio (su superfici), e il teorema della divergenza (flusso attraverso una superficie chiusa = integrale della divergenza nel volume). Generalizzano il teorema fondamentale del calcolo.",
      "I teoremi di Green, Stokes e della divergenza legano un integrale su una regione a uno sul suo bordo. Sono la generalizzazione del teorema fondamentale del calcolo a più dimensioni, e stanno alla base della fisica dei campi.",
      "I teoremi di Green, Stokes e della divergenza collegano:", "un integrale su una regione a uno sul suo bordo", "due numeri primi", "solo funzioni di una variabile", 0),
    U("math_lagrange_mult_l2", "Matematica — Ottimizzazione", "Moltiplicatori di Lagrange", "mathsurf",
      "I moltiplicatori di Lagrange trovano massimi e minimi di una funzione soggetta a vincoli: nel punto ottimo il gradiente della funzione è parallelo al gradiente del vincolo (∇f = λ∇g). Trasformano un'ottimizzazione vincolata in un sistema di equazioni. Usati in economia e fisica.",
      "I moltiplicatori di Lagrange servono a trovare massimi e minimi con un vincolo: nel punto ottimo il gradiente della funzione è parallelo a quello del vincolo. Trasformano un problema vincolato in un sistema di equazioni.",
      "Nei moltiplicatori di Lagrange, all'ottimo vincolato i gradienti di f e del vincolo g sono:", "paralleli (∇f = λ∇g)", "perpendicolari", "nulli entrambi", 0),
    U("math_vettori_l2", "Matematica — Algebra Lineare", "Vettori, Prodotto Scalare & Vettoriale", "tesseract",
      "Il prodotto scalare a·b = |a||b|cosθ dà un numero e misura l'allineamento (nullo se perpendicolari); il prodotto vettoriale a×b dà un vettore perpendicolare a entrambi, di modulo |a||b|senθ (area del parallelogramma). Il primo proietta, il secondo misura rotazione e area.",
      "Il prodotto scalare di due vettori dà un numero e misura quanto sono allineati, zero se perpendicolari. Il prodotto vettoriale dà un vettore perpendicolare a entrambi, il cui modulo è l'area del parallelogramma.",
      "Il prodotto scalare di due vettori perpendicolari vale:", "zero", "il prodotto dei moduli", "uno", 0),
    U("math_base_rango_l2", "Matematica — Algebra Lineare", "Indipendenza Lineare, Base & Rango", "tesseract",
      "Vettori sono linearmente indipendenti se nessuno è combinazione degli altri. Una base è un insieme massimo di vettori indipendenti che genera lo spazio; il numero di vettori è la dimensione. Il rango di una matrice è la dimensione dello spazio generato dalle sue colonne (o righe).",
      "Dei vettori sono linearmente indipendenti se nessuno si ottiene dagli altri. Una base è un insieme di vettori indipendenti che genera tutto lo spazio, e il loro numero è la dimensione. Il rango di una matrice è la dimensione dello spazio generato.",
      "Una base di uno spazio vettoriale è un insieme di vettori:", "indipendenti che generano lo spazio", "tutti paralleli", "sempre perpendicolari", 0),
    U("math_ortogonalita_l2", "Matematica — Algebra Lineare", "Ortogonalità & Procedimento di Gram-Schmidt", "tesseract",
      "Vettori ortogonali hanno prodotto scalare nullo; una base ortonormale (ortogonale e di norma 1) semplifica i calcoli (le coordinate sono proiezioni). Il procedimento di Gram-Schmidt costruisce una base ortonormale a partire da una qualsiasi, sottraendo le proiezioni. Base di Fourier e minimi quadrati.",
      "Due vettori sono ortogonali se il loro prodotto scalare è nullo. Una base ortonormale semplifica i calcoli, perché le coordinate diventano proiezioni. Il procedimento di Gram-Schmidt la costruisce sottraendo le proiezioni.",
      "Il procedimento di Gram-Schmidt serve a costruire:", "una base ortonormale", "il determinante", "gli autovalori", 0),
    U("math_diagonalizzazione_l2", "Matematica — Algebra Lineare", "Diagonalizzazione & Potenze di Matrici", "drum",
      "Una matrice è diagonalizzabile se ha una base di autovettori: A = PDP⁻¹, con D diagonale degli autovalori. In quella base la trasformazione è un semplice riscalamento lungo gli assi. Diagonalizzare rende immediato calcolare potenze Aⁿ e risolvere sistemi dinamici lineari.",
      "Una matrice è diagonalizzabile se ha abbastanza autovettori da formare una base: in quella base diventa diagonale, un semplice riscalamento lungo gli assi. Così è facile calcolare le sue potenze.",
      "Una matrice diagonalizzabile, nella base dei suoi autovettori, agisce come:", "un riscalamento lungo gli assi (matrice diagonale)", "una rotazione pura", "la matrice identità", 0),
    U("math_svd_l2", "Matematica — Algebra Lineare", "Decomposizione ai Valori Singolari (SVD)", "drum",
      "La SVD scompone qualsiasi matrice come A = UΣVᵀ: due rotazioni/riflessioni (U, V ortogonali) e uno stiramento (Σ diagonale dei valori singolari). Rivela rango, direzioni principali e permette approssimazioni di rango ridotto. È alla base di PCA, compressione e sistemi di raccomandazione.",
      "La decomposizione ai valori singolari scompone qualsiasi matrice in due rotazioni e uno stiramento. Rivela le direzioni principali dei dati ed è alla base dell'analisi delle componenti principali, della compressione e dei sistemi di raccomandazione.",
      "La SVD scompone una matrice in:", "due trasformazioni ortogonali e uno stiramento diagonale", "soli numeri primi", "una sola rotazione", 0),
    U("math_similitudine_l2", "Matematica — Geometria", "Similitudine & Teoremi di Euclide", "platonic",
      "Due figure sono simili se hanno stessa forma ma dimensioni in scala: angoli uguali e lati proporzionali (rapporto di similitudine k). Le aree scalano con k², i volumi con k³. I teoremi di Euclide sul triangolo rettangolo e il teorema di Talete derivano dalla similitudine.",
      "Due figure simili hanno la stessa forma ma dimensioni in scala: angoli uguali e lati proporzionali. Le aree crescono col quadrato del rapporto, i volumi col cubo. È il principio dei teoremi di Euclide e di Talete.",
      "Se due figure simili hanno rapporto di similitudine k, le loro aree stanno nel rapporto:", "k²", "k", "k³", 0),
    U("math_cerchio_l2", "Matematica — Geometria", "Circonferenza, Angoli al Centro & alla Circonferenza", "rose",
      "In una circonferenza l'angolo al centro è il doppio dell'angolo alla circonferenza che insiste sullo stesso arco. Un angolo alla circonferenza che vede un diametro è retto (teorema di Talete). La lunghezza è 2πr e l'area πr². Base della trigonometria e dei moti rotatori.",
      "In una circonferenza l'angolo al centro è il doppio di quello alla circonferenza che insiste sullo stesso arco. Un angolo che vede un diametro è retto. La lunghezza è due pi erre, l'area pi erre al quadrato.",
      "L'angolo al centro rispetto all'angolo alla circonferenza (stesso arco) è:", "il doppio", "la metà", "uguale", 0),
    U("math_coniche_l2", "Matematica — Geometria Analitica", "Sezioni Coniche (ellisse, parabola, iperbole)", "torus",
      "Le coniche sono le curve ottenute sezionando un cono: ellisse (sezione chiusa), parabola (parallela a una generatrice) e iperbole (due falde). Si definiscono anche per fuochi/direttrice e per eccentricità e (e=0 cerchio, e<1 ellisse, e=1 parabola, e>1 iperbole). Descrivono orbite e traiettorie.",
      "Le coniche sono le curve che si ottengono tagliando un cono con un piano: ellisse, parabola e iperbole. Si distinguono per l'eccentricità, e descrivono le orbite dei corpi celesti e le traiettorie dei proiettili.",
      "Una conica con eccentricità e = 1 è:", "una parabola", "un cerchio", "un'iperbole", 0),
    U("math_sincos_teoremi_l2", "Matematica — Trigonometria", "Teoremi dei Seni e del Coseno", "rose",
      "In un triangolo qualsiasi: il teorema dei seni (a/senA = b/senB = c/senC = 2R) lega lati e angoli opposti; il teorema del coseno (c² = a²+b²−2ab·cosC) generalizza Pitagora ai triangoli non rettangoli. Permettono di risolvere completamente un triangolo da dati parziali.",
      "In un triangolo qualsiasi, il teorema dei seni lega ogni lato al seno dell'angolo opposto, e il teorema del coseno generalizza Pitagora ai triangoli non rettangoli. Insieme permettono di risolvere ogni triangolo.",
      "Il teorema del coseno (c² = a²+b²−2ab·cosC) generalizza:", "il teorema di Pitagora ai triangoli qualsiasi", "la legge dei seni", "il teorema di Talete", 0),
    U("math_var_aleatoria_l2", "Matematica — Probabilità", "Variabili Aleatorie, Media & Varianza", "gas",
      "Una variabile aleatoria associa un numero a ogni esito. Il valore atteso (media) E[X] è la media pesata dei valori per le probabilità; la varianza misura la dispersione attorno alla media (deviazione standard = √varianza). Linearità dell'attesa e indipendenza semplificano i calcoli.",
      "Una variabile aleatoria associa un numero a ogni esito casuale. Il valore atteso è la media pesata dei valori per le loro probabilità, e la varianza misura quanto i valori si disperdono attorno alla media.",
      "Il valore atteso di una variabile aleatoria è:", "la media dei valori pesata per le probabilità", "il valore più grande", "sempre zero", 0),
    U("math_binomiale_l2", "Matematica — Probabilità", "Distribuzione Binomiale", "logistic",
      "La distribuzione binomiale descrive il numero di successi in n prove indipendenti con probabilità p: P(k) = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ, media np e varianza np(1−p). Per n grande approssima la normale. Modella lanci di moneta, controlli di qualità, sondaggi.",
      "La distribuzione binomiale descrive quanti successi si ottengono in enne prove indipendenti, ciascuna con probabilità pi. La media è enne per pi, e per enne grande si avvicina alla distribuzione normale.",
      "La distribuzione binomiale modella:", "il numero di successi in n prove indipendenti", "una variabile continua qualsiasi", "la posizione di un pianeta", 0),
    U("math_poisson_l2", "Matematica — Probabilità", "Distribuzione di Poisson", "logistic",
      "La distribuzione di Poisson descrive il numero di eventi rari in un intervallo fisso di tempo o spazio, con tasso medio λ: P(k)=λᵏe^(−λ)/k!, media e varianza uguali a λ. È il limite della binomiale per n grande e p piccolo. Modella chiamate, decadimenti, arrivi.",
      "La distribuzione di Poisson descrive il numero di eventi rari in un intervallo fisso, con un tasso medio. Media e varianza coincidono, ed è il limite della binomiale quando le prove sono tante e rare.",
      "Nella distribuzione di Poisson, media e varianza sono:", "uguali (entrambe λ)", "sempre opposte", "una doppia dell'altra", 0),
    U("math_correlazione_l2", "Matematica — Statistica", "Covarianza, Correlazione & Regressione", "mathsurf",
      "La covarianza misura come due variabili variano insieme; il coefficiente di correlazione r (tra −1 e 1) la normalizza e indica la forza del legame lineare. La regressione lineare trova la retta che minimizza gli scarti quadratici (minimi quadrati). Correlazione non implica causalità.",
      "La covarianza misura come due variabili variano insieme, e il coefficiente di correlazione, fra meno uno e uno, ne dà la forza. La regressione lineare trova la retta migliore coi minimi quadrati. Ma correlazione non significa causalità.",
      "Un coefficiente di correlazione r vicino a 0 indica:", "assenza di legame lineare", "legame lineare fortissimo", "una causa certa", 0),
    U("math_test_ipotesi_l2", "Matematica — Statistica Inferenziale", "Test di Ipotesi & p-value", "gas",
      "Un test d'ipotesi confronta un'ipotesi nulla H₀ con i dati: si calcola la probabilità (p-value) di osservare dati così estremi se H₀ è vera. Un p-value piccolo (es. < 0,05) porta a rifiutare H₀. Attenzione agli errori di I tipo (falso positivo) e II tipo (falso negativo).",
      "Un test d'ipotesi confronta un'ipotesi nulla con i dati, calcolando il pi-value, cioè la probabilità di osservare dati così estremi se l'ipotesi fosse vera. Un pi-value piccolo porta a rifiutarla.",
      "Nel test di ipotesi, un p-value piccolo porta a:", "rifiutare l'ipotesi nulla", "accettarla con certezza", "ignorare i dati", 0),
    U("math_intervalli_l2", "Matematica — Statistica Inferenziale", "Intervalli di Confidenza", "gas",
      "Un intervallo di confidenza stima un parametro della popolazione (es. la media) con un range e un livello di fiducia (es. 95%): se ripetessimo il campionamento, il 95% degli intervalli conterrebbe il vero valore. L'ampiezza dipende dalla variabilità e dalla dimensione del campione (∝ 1/√n).",
      "Un intervallo di confidenza stima un parametro con un intervallo e un livello di fiducia: al novantacinque per cento significa che ripetendo i campionamenti, quasi tutti gli intervalli conterrebbero il valore vero. Si restringe con campioni più grandi.",
      "L'ampiezza di un intervallo di confidenza, al crescere del campione, tende a:", "ridursi (∝ 1/√n)", "aumentare", "restare fissa", 0),
    U("math_markov_l2", "Matematica — Processi Stocastici", "Catene di Markov", "logistic",
      "Una catena di Markov è un processo in cui lo stato futuro dipende solo dal presente, non dal passato (assenza di memoria). È descritta da una matrice di transizione di probabilità; sotto condizioni ha una distribuzione stazionaria. Modella meteo, PageRank, code e genetica.",
      "Una catena di Markov è un processo senza memoria: lo stato futuro dipende solo da quello presente, non dalla storia. È descritta da una matrice di probabilità di transizione, e sta alla base, per esempio, dell'algoritmo PageRank.",
      "In una catena di Markov, lo stato futuro dipende:", "solo dallo stato presente", "da tutta la storia passata", "dal futuro", 0),
    U("math_lgn_l2", "Matematica — Probabilità", "Legge dei Grandi Numeri", "gas",
      "La legge dei grandi numeri afferma che la media di un gran numero di prove indipendenti tende al valore atteso: all'aumentare delle prove, la frequenza relativa di un evento si avvicina alla sua probabilità. È il ponte tra probabilità teorica e frequenza osservata (non il «recupero» del caso).",
      "La legge dei grandi numeri dice che la media di tante prove indipendenti tende al valore atteso, e la frequenza di un evento si avvicina alla sua probabilità. Ma non esiste nessun recupero del caso nel breve termine.",
      "La legge dei grandi numeri afferma che, con molte prove, la frequenza osservata:", "si avvicina alla probabilità teorica", "si allontana dalla media", "diventa casuale", 0),
    U("math_modulare_l2", "Matematica — Teoria dei Numeri", "Aritmetica Modulare & Congruenze", "fibonacci",
      "Nell'aritmetica modulare i numeri si contano «a orologio» con modulo m: a ≡ b (mod m) se m divide a−b. Somma e prodotto si comportano bene. È alla base dei calcoli ciclici (orologi, giorni della settimana), dei codici di controllo e della crittografia.",
      "Nell'aritmetica modulare i numeri si contano come su un orologio, con un modulo: due numeri sono congruenti se differiscono per un multiplo del modulo. È alla base dei calcoli ciclici e della crittografia.",
      "Nell'aritmetica modulo 12, 15 è congruo a:", "3", "5", "12", 0),
    U("math_euclide_mcd_l2", "Matematica — Teoria dei Numeri", "Algoritmo di Euclide & MCD", "sierpinski",
      "L'algoritmo di Euclide calcola il massimo comun divisore di due numeri con divisioni successive: MCD(a,b) = MCD(b, a mod b), finché il resto è zero. È uno degli algoritmi più antichi ed efficienti; la versione estesa trova anche i coefficienti dell'identità di Bézout.",
      "L'algoritmo di Euclide calcola il massimo comun divisore di due numeri con divisioni successive, sostituendo la coppia col divisore e il resto, fino a resto zero. È uno degli algoritmi più antichi ed efficienti.",
      "L'algoritmo di Euclide serve a calcolare:", "il massimo comun divisore (MCD)", "il minimo comune multiplo direttamente", "i numeri primi", 0),
    U("math_fermat_l2", "Matematica — Teoria dei Numeri", "Piccolo Teorema di Fermat & Funzione di Eulero", "fibonacci",
      "Il piccolo teorema di Fermat: se p è primo e non divide a, allora a^(p−1) ≡ 1 (mod p). Si generalizza con il teorema di Eulero usando la funzione totiente φ(n) (quanti interi < n sono coprimi con n). Sono il fondamento matematico della crittografia RSA.",
      "Il piccolo teorema di Fermat dice che, se pi è primo e non divide a, allora a elevato a pi meno uno è congruo a uno modulo pi. Con la funzione di Eulero si generalizza, ed è il fondamento della crittografia RSA.",
      "Il piccolo teorema di Fermat e la funzione di Eulero sono il fondamento di:", "la crittografia RSA", "la geometria euclidea", "il calcolo integrale", 0),
    U("math_rsa_l2", "Matematica — Crittografia", "Crittografia a Chiave Pubblica (RSA)", "tesseract",
      "RSA è un sistema a chiave pubblica: si cifra con una chiave nota a tutti e si decifra con una chiave privata segreta. La sicurezza poggia sulla difficoltà di fattorizzare numeri molto grandi (prodotto di due primi). Permette comunicazioni sicure e firme digitali senza scambio preventivo di segreti.",
      "La crittografia RSA usa una chiave pubblica per cifrare e una privata segreta per decifrare. La sua sicurezza si basa sulla difficoltà di fattorizzare numeri enormi, prodotto di due grandi primi.",
      "La sicurezza di RSA si basa sulla difficoltà di:", "fattorizzare numeri grandi (prodotto di primi)", "sommare numeri grandi", "disegnare grafici", 0),
    U("math_proposizionale_l2", "Matematica — Logica", "Logica Proposizionale & Tavole di Verità", "tesseract",
      "La logica proposizionale combina proposizioni con connettivi (¬, ∧, ∨, →, ↔). Le tavole di verità ne definiscono il valore in tutti i casi. Una tautologia è sempre vera; l'implicazione p→q è falsa solo se p è vera e q falsa. È il linguaggio dei circuiti digitali e delle dimostrazioni.",
      "La logica proposizionale combina affermazioni con connettivi come non, e, o, implica. Le tavole di verità ne danno il valore in ogni caso. L'implicazione è falsa solo quando la premessa è vera e la conseguenza falsa.",
      "L'implicazione p → q è falsa soltanto quando:", "p è vera e q è falsa", "entrambe vere", "entrambe false", 0),
    U("math_predicati_l2", "Matematica — Logica", "Logica dei Predicati & Quantificatori", "tesseract",
      "La logica dei predicati estende quella proposizionale con variabili e quantificatori: universale ∀ («per ogni») ed esistenziale ∃ («esiste»). L'ordine e la negazione dei quantificatori contano: la negazione di «∀x P(x)» è «∃x ¬P(x)». È il linguaggio rigoroso della matematica.",
      "La logica dei predicati aggiunge i quantificatori: per ogni ed esiste. L'ordine conta, e negare per ogni ics vale pi diventa esiste un ics per cui non vale pi. È il linguaggio rigoroso della matematica.",
      "La negazione di «per ogni x vale P(x)» è:", "«esiste x per cui non vale P(x)»", "«per ogni x non vale P(x)»", "«P(x) è sempre vera»", 0),
    U("math_contraddizione_l2", "Matematica — Logica & Dimostrazioni", "Dimostrazione per Assurdo & Contronominale", "sierpinski",
      "Nella dimostrazione per assurdo si assume il contrario della tesi e si deriva una contraddizione, concludendo che la tesi è vera (così Euclide provò che i primi sono infiniti e che √2 è irrazionale). La contronominale dimostra «p→q» provando l'equivalente «¬q→¬p».",
      "Nella dimostrazione per assurdo si assume il contrario di ciò che si vuole provare e si arriva a una contraddizione. Così Euclide dimostrò che i numeri primi sono infiniti e che radice di due è irrazionale.",
      "Nella dimostrazione per assurdo si assume:", "il contrario della tesi, fino a una contraddizione", "direttamente la tesi", "un esempio numerico", 0),
    U("math_pigeonhole_l2", "Matematica — Combinatoria", "Principio dei Cassetti (Pigeonhole)", "sierpinski",
      "Il principio dei cassetti: se si distribuiscono n+1 oggetti in n cassetti, almeno un cassetto contiene due oggetti. Semplice ma potente, dimostra l'esistenza senza costruire: ad esempio che in una città ci sono due persone con lo stesso numero di capelli, o collisioni inevitabili.",
      "Il principio dei cassetti dice che se metti enne più uno oggetti in enne cassetti, almeno un cassetto ne contiene due. Semplice ma potente, dimostra che certe coincidenze sono inevitabili.",
      "Il principio dei cassetti garantisce che con n+1 oggetti in n cassetti:", "almeno un cassetto ne contiene due", "ogni cassetto resta vuoto", "gli oggetti spariscono", 0),
    U("math_ricorrenze_l2", "Matematica — Matematica Discreta", "Relazioni di Ricorrenza", "fibonacci",
      "Una relazione di ricorrenza definisce ogni termine in funzione dei precedenti (es. Fibonacci: Fₙ = Fₙ₋₁ + Fₙ₋₂). Si risolve trovando una formula chiusa (equazione caratteristica per quelle lineari). Descrive algoritmi ricorsivi, crescita di popolazioni e strutture combinatorie.",
      "Una relazione di ricorrenza definisce ogni termine in base ai precedenti, come la successione di Fibonacci. Si può risolvere trovando una formula chiusa, ed è il linguaggio degli algoritmi ricorsivi.",
      "La successione di Fibonacci è definita dalla ricorrenza:", "Fₙ = Fₙ₋₁ + Fₙ₋₂", "Fₙ = 2·Fₙ₋₁", "Fₙ = n²", 0),
    U("math_alberi_l2", "Matematica — Teoria dei Grafi", "Alberi & Grafi Connessi", "sierpinski",
      "Un albero è un grafo connesso senza cicli; con n nodi ha esattamente n−1 archi. Ogni coppia di nodi è collegata da un unico cammino. Gli alberi di copertura minimi (Kruskal, Prim) collegano tutti i nodi col costo minimo. Strutture chiave in informatica (gerarchie, ricerca).",
      "Un albero è un grafo connesso senza cicli: con enne nodi ha esattamente enne meno uno archi, e tra due nodi c'è un solo cammino. Gli alberi di copertura minimi collegano tutto al costo minimo.",
      "Un albero con n nodi ha esattamente:", "n − 1 archi", "n archi", "2n archi", 0),
    U("math_colorazione_l2", "Matematica — Teoria dei Grafi", "Colorazione di Grafi & Teorema dei Quattro Colori", "platonic",
      "Colorare un grafo significa assegnare colori ai nodi (o regioni) in modo che adiacenti abbiano colori diversi; il numero cromatico è il minimo di colori necessari. Il teorema dei quattro colori afferma che ogni mappa planare è colorabile con 4 colori. Applicato a orari, frequenze e scheduling.",
      "Colorare un grafo significa dare colori ai nodi in modo che quelli vicini siano diversi. Il teorema dei quattro colori dice che ogni mappa piana si può colorare con soli quattro colori. Si usa per orari e assegnazione di frequenze.",
      "Secondo il teorema dei quattro colori, ogni mappa planare è colorabile con:", "4 colori", "2 colori", "10 colori", 0),
    U("math_metrici_l2", "Matematica — Topologia", "Spazi Metrici & Aperti/Chiusi", "klein",
      "Uno spazio metrico ha una distanza (metrica) che soddisfa positività, simmetria e disuguaglianza triangolare. Da essa si definiscono insiemi aperti (ogni punto ha un intorno interno) e chiusi (complementari degli aperti, contengono i loro punti limite). È il fondamento dell'analisi e della topologia.",
      "Uno spazio metrico ha una distanza che rispetta la disuguaglianza triangolare. Da questa si definiscono gli insiemi aperti e chiusi, che sono il fondamento dell'analisi e della topologia.",
      "In uno spazio metrico, la disuguaglianza triangolare afferma che:", "d(a,c) ≤ d(a,b) + d(b,c)", "la distanza è sempre nulla", "d(a,b) = −d(b,a)", 0),
    U("math_compattezza_l2", "Matematica — Topologia", "Compattezza & Teorema di Heine-Borel", "klein",
      "Un insieme è compatto se da ogni ricoprimento aperto se ne estrae uno finito. In Rⁿ (Heine-Borel) compatto equivale a chiuso e limitato. Sulla compattezza si fondano i teoremi di Weierstrass (una funzione continua su un compatto ha massimo e minimo) e molti risultati di esistenza.",
      "Un insieme è compatto se da ogni ricoprimento aperto se ne può estrarre uno finito. Nello spazio euclideo questo equivale a essere chiuso e limitato. Sui compatti una funzione continua ha sempre massimo e minimo.",
      "In Rⁿ, per il teorema di Heine-Borel, un insieme è compatto se e solo se è:", "chiuso e limitato", "solo aperto", "infinito", 0),
    U("math_omeomorfismo_l2", "Matematica — Topologia", "Omeomorfismi & Invarianti Topologici", "klein",
      "Due spazi sono omeomorfi se esiste una deformazione continua e invertibile dell'uno nell'altro (senza tagli né incollature): per la topologia sono «uguali». Una tazza con manico e una ciambella sono omeomorfe (un buco). Gli invarianti topologici (genere, caratteristica di Eulero) distinguono le classi.",
      "Due spazi sono omeomorfi se si deformano con continuità l'uno nell'altro senza tagli: per la topologia sono lo stesso oggetto. È famoso l'esempio della tazza con manico e della ciambella, entrambe con un solo buco.",
      "In topologia, una tazza con manico e una ciambella sono:", "omeomorfe (un solo buco)", "completamente diverse", "entrambe sfere", 0),
    U("math_gruppo_fond_l2", "Matematica — Topologia Algebrica", "Gruppo Fondamentale & Cammini", "knot",
      "Il gruppo fondamentale cattura i «buchi» di uno spazio contando le classi di cammini chiusi che non si possono deformare l'uno nell'altro. È banale per la sfera (semplicemente connessa), non banale per il toro o il piano bucato. Distingue spazi che la sola caratteristica di Eulero non separa.",
      "Il gruppo fondamentale conta i cammini chiusi di uno spazio che non si possono deformare l'uno nell'altro, catturandone i buchi. È banale per la sfera, non banale per la ciambella o per il piano con un buco.",
      "Il gruppo fondamentale di uno spazio misura:", "i cammini chiusi non deformabili tra loro (i buchi)", "la sua area", "il numero di vertici", 0),
    U("math_varieta_l2", "Matematica — Geometria", "Varietà & Spazi Localmente Euclidei", "torus",
      "Una varietà è uno spazio che, localmente, assomiglia allo spazio euclideo Rⁿ (ha carte coordinate), pur avendo una struttura globale diversa: la superficie terrestre è localmente piana ma globalmente sferica. Sono il linguaggio della geometria moderna e della relatività generale (spaziotempo 4D).",
      "Una varietà è uno spazio che da vicino assomiglia allo spazio euclideo, pur essendo globalmente diverso: la Terra, localmente piatta, è globalmente una sfera. Le varietà sono il linguaggio della geometria moderna e della relatività.",
      "Una varietà è uno spazio che, localmente, assomiglia:", "allo spazio euclideo Rⁿ", "sempre a una sfera", "a un punto", 0),
    U("math_dim_frattale_l2", "Matematica — Frattali", "Dimensione Frattale (box-counting)", "logistic",
      "La dimensione frattale generalizza il concetto di dimensione a valori non interi, misurando come il «dettaglio» cambia con la scala (box-counting: D = log N / log(1/ε)). Una costa ha dimensione tra 1 e 2. Quantifica la rugosità e l'autosimilarità di curve e superfici irregolari.",
      "La dimensione frattale generalizza la dimensione a valori non interi, misurando come cresce il dettaglio quando si rimpicciolisce la scala. Una costa frastagliata, per esempio, ha dimensione fra uno e due.",
      "La dimensione frattale di una costa frastagliata è tipicamente:", "un valore non intero tra 1 e 2", "esattamente 1", "esattamente 3", 0),
    U("math_nodi_l2", "Matematica — Teoria dei Nodi", "Nodi, Invarianti & Polinomio di Jones", "knot",
      "La teoria dei nodi studia le curve chiuse annodate nello spazio a meno di deformazioni (senza tagliare). Due nodi sono equivalenti se si deformano l'uno nell'altro; gli invarianti (numero di incroci, polinomio di Jones) li distinguono. Ha applicazioni al DNA, ai polimeri e alla fisica quantistica.",
      "La teoria dei nodi studia le curve chiuse annodate, considerandole uguali se si deformano senza tagliare. Invarianti come il polinomio di Jones distinguono i nodi, e la teoria si applica al DNA e ai polimeri.",
      "Due nodi sono equivalenti in teoria dei nodi se:", "si deformano l'uno nell'altro senza tagliare", "hanno lo stesso colore", "hanno la stessa lunghezza", 0),
    U("math_numeri_reali_l2", "Matematica — Fondamenti", "Numeri Razionali, Irrazionali & Completezza", "fibonacci",
      "I numeri reali comprendono razionali (frazioni) e irrazionali (√2, π, e, non esprimibili come frazioni). I reali sono completi: ogni insieme limitato ha estremo superiore, e la retta reale non ha «buchi». Questa completezza è ciò che rende possibile l'analisi (limiti, continuità).",
      "I numeri reali comprendono i razionali, cioè le frazioni, e gli irrazionali come radice di due, pi greco ed e. I reali sono completi: la retta non ha buchi, ed è questo che rende possibile l'analisi.",
      "Un numero come √2 o π è:", "irrazionale (non esprimibile come frazione)", "razionale", "intero", 0),
    U("math_gaussiana_integrale_l2", "Matematica — Analisi", "Integrale di Gauss & Funzioni Speciali", "catenoid",
      "L'integrale di Gauss ∫e^(−x²)dx su tutta la retta vale √π, un risultato sorprendente (la primitiva non è elementare). È alla base della distribuzione normale e della funzione degli errori erf. Si calcola con un elegante passaggio a coordinate polari su un integrale doppio.",
      "L'integrale di Gauss, della funzione e alla meno ics quadro su tutta la retta, vale radice di pi greco. È alla base della distribuzione normale, e si calcola con un elegante passaggio a coordinate polari.",
      "L'integrale di Gauss della funzione e^(−x²) su tutta la retta vale:", "√π", "zero", "infinito", 0)
  ];
  // Ruota la posizione della risposta corretta cosicché non sia sempre la prima.
  CAT_LOTTI2.forEach(function (t, i) {
    var p = i % 3; if (p >= t.quiz.opts.length) p = 0;
    var corr = t.quiz.opts[t.quiz.ans];
    t.quiz.opts.splice(t.quiz.ans, 1);
    t.quiz.opts.splice(p, 0, corr);
    t.quiz.ans = p;
  });
  BIOSPEC_TOPICS = BIOSPEC_TOPICS.concat(CAT_LOTTI2);

  // ══════════════════════════════════════════════════════════════════════
  // CATALOGO ESTESO — LOTTO 3 (verso 600): +298 argomenti con teoria + voce + quiz.
  // ══════════════════════════════════════════════════════════════════════
  var CAT_LOTTI3 = [
    // ---- lotto3-chimica.js ----
// Chimica Lotto 3 — 100 topic rows
U("chem_zaitsev_l3", "Chimica — Reazioni Organiche", "Regola di Zaitsev (E2)", "pes3d",
  "Nelle eliminazioni E2 la regola di Zaitsev prevede che l'alchene più sostituito, e quindi più stabile, sia il prodotto maggioritario, perché lo stato di transizione che vi conduce ha energia più bassa. Basi ingombrate spostano la selettività verso l'alchene meno sostituito.",
  "La regola di Zaitsev dice che nella eliminazione si forma soprattutto l'alchene più sostituito, perché più stabile; con basi ingombrate vince invece quello meno sostituito.",
  "Secondo Zaitsev, quale alchene prevale in una E2 normale?", "il più sostituito e stabile", "il meno sostituito", "sempre quello cis", 0),
U("chem_hofmann_elim_l3", "Chimica — Reazioni Organiche", "Eliminazione di Hofmann", "pes3d",
  "Con basi voluminose come il terz-butossido, o con gruppi uscenti ingombranti come i sali di ammonio quaternario, l'eliminazione segue l'orientamento di Hofmann e dà l'alchene meno sostituito, perché la base raggiunge più facilmente gli idrogeni meno impediti stericamente.",
  "L'eliminazione di Hofmann dà l'alchene meno sostituito: con basi ingombrate o gruppi uscenti voluminosi la base strappa gli idrogeni più accessibili.",
  "Cosa favorisce l'orientamento di Hofmann?", "basi ingombrate e l'alchene meno sostituito", "basi piccole e alchene più sostituito", "acidi forti", 1),
U("chem_carbocation_rearr_l3", "Chimica — Meccanismi", "Riarrangiamento di carbocationi", "pes3d",
  "Un carbocatione meno stabile può riorganizzarsi tramite shift 1,2 di idruro o di alchile verso un centro adiacente, generando un catione più stabile, ad esempio da secondario a terziario. Questo spiega prodotti inattesi in reazioni SN1 ed E1.",
  "Un carbocatione poco stabile si trasforma in uno più stabile con uno spostamento 1,2 di idruro o di gruppo alchilico, passando ad esempio da secondario a terziario.",
  "Perché avviene un riarrangiamento di carbocatione?", "per ottenere un catione più stabile", "per diventare meno stabile", "per rompere il legame carbonio-carbonio", 2),
U("chem_idroborazione_l3", "Chimica — Reazioni Organiche", "Idroborazione-ossidazione", "pes3d",
  "L'idroborazione-ossidazione addiziona acqua a un alchene con regiochimica anti-Markovnikov e stereochimica syn: il borano si lega al carbonio meno sostituito, poi l'ossidazione con acqua ossigenata basica sostituisce il boro con un ossidrile senza riarrangiamenti.",
  "L'idroborazione-ossidazione aggiunge acqua in modo anti-Markovnikov e syn: l'ossidrile finisce sul carbonio meno sostituito, senza riarrangiamenti.",
  "Che regiochimica dà l'idroborazione-ossidazione?", "anti-Markovnikov", "Markovnikov", "casuale", 0),
U("chem_ossimercuriazione_l3", "Chimica — Reazioni Organiche", "Ossimercuriazione-demercuriazione", "pes3d",
  "L'ossimercuriazione-demercuriazione idrata un alchene con regiochimica Markovnikov e senza riarrangiamenti, grazie allo ione mercurinio ciclico che impedisce la formazione di un carbocatione libero; la demercuriazione finale rimuove il mercurio.",
  "L'ossimercuriazione idrata l'alchene seguendo Markovnikov senza riarrangiamenti, perché lo ione mercurinio ciclico evita il carbocatione libero.",
  "Perché l'ossimercuriazione non dà riarrangiamenti?", "lo ione mercurinio evita il carbocatione libero", "forma un radicale stabile", "usa una base forte", 1),
U("chem_alogenidrine_l3", "Chimica — Reazioni Organiche", "Formazione di alogenidrine", "pes3d",
  "Trattando un alchene con alogeno in presenza di acqua si forma uno ione alonio ciclico, aperto dall'acqua sul carbonio più sostituito, dando una alogenidrina con alogeno e ossidrile su carboni adiacenti in posizione anti e orientamento Markovnikov.",
  "Un alchene con alogeno e acqua forma uno ione alonio che l'acqua apre sul carbonio più sostituito, dando alogeno e ossidrile anti, adiacenti.",
  "Cosa apre lo ione alonio nella formazione di una alogenidrina?", "l'acqua sul carbonio più sostituito", "un idruro", "un radicale", 2),
U("chem_diidrossilazione_oso4_l3", "Chimica — Reazioni Organiche", "Diidrossilazione syn con OsO₄", "pes3d",
  "Il tetrossido di osmio addiziona in modo concertato a un alchene formando un estere osmato ciclico che, idrolizzato, libera un diolo vicinale con stereochimica syn: i due ossidrili si aggiungono sulla stessa faccia del doppio legame, dando il diolo cis.",
  "Il tetrossido di osmio aggiunge due ossidrili sulla stessa faccia dell'alchene, dando un diolo vicinale syn attraverso un estere osmato ciclico.",
  "Che stereochimica dà la diidrossilazione con tetrossido di osmio?", "syn, diolo cis", "anti, diolo trans", "nessuna preferenza", 0),
U("chem_ozonolisi_l3", "Chimica — Reazioni Organiche", "Ozonolisi", "pes3d",
  "L'ozono addiziona al doppio legame formando un ozonuro instabile che, dopo lavorazione riduttiva con zinco o dimetilsolfuro, scinde l'alchene in due composti carbonilici (aldeidi o chetoni); con lavorazione ossidativa si ottengono acidi carbossilici.",
  "L'ozonolisi taglia il doppio legame in due composti carbonilici: con lavorazione riduttiva si ottengono aldeidi e chetoni, con quella ossidativa acidi.",
  "Cosa produce l'ozonolisi con lavorazione riduttiva?", "aldeidi e chetoni", "solo acidi carbossilici", "alcoli", 1),
U("chem_birch_l3", "Chimica — Reazioni Organiche", "Riduzione di Birch", "benzene",
  "La riduzione di Birch usa sodio o litio in ammoniaca liquida con un alcol per ridurre il benzene a 1,4-cicloesadiene non coniugato. Sostituenti elettrondonatori lasciano non ridotto il carbonio che li porta, quelli elettronattrattori lo fanno ridurre.",
  "La riduzione di Birch trasforma il benzene in un cicloesadiene uno-quattro usando sodio in ammoniaca liquida e un alcol come donatore di protoni.",
  "Quale prodotto dà la riduzione di Birch sul benzene?", "un 1,4-cicloesadiene", "il cicloesano", "il fenolo", 2),
U("chem_baeyer_villiger_l3", "Chimica — Reazioni Organiche", "Ossidazione di Baeyer-Villiger", "pes3d",
  "Un perossiacido ossida un chetone a estere inserendo un ossigeno tra il carbonile e il carbonio che migra. La migrazione segue l'attitudine: terziario maggiore di secondario e aromatico, maggiore di primario, conservando la configurazione del gruppo migrante.",
  "La Baeyer-Villiger inserisce un ossigeno tra carbonile e carbonio di un chetone, dando un estere; migra prima il gruppo più sostituito.",
  "Cosa produce l'ossidazione di Baeyer-Villiger di un chetone?", "un estere", "un'aldeide", "un alcol", 0),
U("chem_cannizzaro_l3", "Chimica — Reazioni Organiche", "Reazione di Cannizzaro", "pes3d",
  "Aldeidi prive di idrogeni in alfa, trattate con base concentrata, subiscono una disproporzione: una molecola si ossida ad acido carbossilico e l'altra si riduce ad alcol primario, tramite trasferimento di idruro tra i due centri carbonilici.",
  "Nella reazione di Cannizzaro un'aldeide senza idrogeni in alfa disproporziona: metà diventa acido e metà alcol, per trasferimento di idruro.",
  "Cosa produce la reazione di Cannizzaro?", "un acido e un alcol", "due alcoli uguali", "un estere", 1),
U("chem_wolff_kishner_l3", "Chimica — Reazioni Organiche", "Riduzione di Wolff-Kishner", "pes3d",
  "La riduzione di Wolff-Kishner converte un chetone o un'aldeide a idrocarburo riducendo il carbonile a metilene. Il carbonile forma prima un idrazone, che una base forte a caldo decompone liberando azoto gassoso. È ideale in condizioni basiche.",
  "La Wolff-Kishner riduce un carbonile a metilene via idrazone, usando una base forte a caldo che libera azoto; è il metodo in ambiente basico.",
  "In quali condizioni opera la riduzione di Wolff-Kishner?", "basiche, via idrazone", "fortemente acide", "neutre a freddo", 2),
U("chem_clemmensen_l3", "Chimica — Reazioni Organiche", "Riduzione di Clemmensen", "pes3d",
  "La riduzione di Clemmensen riduce un chetone o un'aldeide a idrocarburo usando amalgama di zinco e acido cloridrico concentrato. È complementare alla Wolff-Kishner: si sceglie quando il substrato tollera l'ambiente acido ma non quello basico.",
  "La Clemmensen riduce un carbonile a metilene in ambiente fortemente acido, con amalgama di zinco e acido cloridrico; è l'alternativa acida alla Wolff-Kishner.",
  "Quali reagenti usa la riduzione di Clemmensen?", "zinco amalgamato e acido cloridrico", "idrazina e base", "sodio in ammoniaca", 0),
U("chem_gabriel_l3", "Chimica — Reazioni Organiche", "Sintesi amminica di Gabriel", "pes3d",
  "La sintesi di Gabriel produce ammine primarie pure evitando polialchilazioni: lo ftalimmide di potassio fa una SN2 con un alogenuro alchilico primario, poi l'idrolisi o l'idrazinolisi libera l'ammina primaria senza contaminazioni da ammine secondarie.",
  "La sintesi di Gabriel dà ammine primarie pure: lo ftalimmide alchilato viene liberato per idrolisi, senza le polialchilazioni della sintesi diretta.",
  "A cosa serve la sintesi di Gabriel?", "ottenere ammine primarie pure", "ottenere ammine terziarie", "fare un'aldeide", 1),
U("chem_hofmann_rearr_l3", "Chimica — Meccanismi", "Riarrangiamento di Hofmann", "pes3d",
  "Un'ammide primaria trattata con alogeno e base perde un carbonio e si trasforma in un'ammina primaria. Il meccanismo passa per una nitrene acilica che migra come isocianato, poi idrolizzato; la reazione accorcia la catena di un atomo.",
  "Il riarrangiamento di Hofmann trasforma un'ammide in ammina con un carbonio in meno, passando per un isocianato intermedio che viene idrolizzato.",
  "Cosa produce il riarrangiamento di Hofmann da un'ammide?", "un'ammina con un carbonio in meno", "un acido con un carbonio in più", "un chetone", 2),
U("chem_beckmann_l3", "Chimica — Meccanismi", "Riarrangiamento di Beckmann", "pes3d",
  "Il riarrangiamento di Beckmann converte un'ossima in ammide in ambiente acido: il gruppo anti all'ossidrile migra verso l'azoto mentre l'acqua lascia, formando un'ammide; è la base industriale della sintesi del caprolattame per il nylon.",
  "Il riarrangiamento di Beckmann trasforma un'ossima in un'ammide: migra il gruppo in posizione anti all'ossidrile; è alla base del nylon.",
  "Cosa produce il riarrangiamento di Beckmann da un'ossima?", "un'ammide", "un nitrile", "un'ammina", 0),
U("chem_pinacolico_l3", "Chimica — Meccanismi", "Riarrangiamento pinacolico", "pes3d",
  "Un 1,2-diolo in ambiente acido perde acqua formando un carbocatione; uno shift 1,2 di gruppo porta al catione più stabile stabilizzato dall'ossigeno, che diventa chetone. Un diolo simmetrico diventa così un chetone con migrazione di gruppo.",
  "Nel riarrangiamento pinacolico un diolo perde acqua, si forma un carbocatione e uno spostamento uno-due di gruppo porta a un chetone stabile.",
  "Cosa produce il riarrangiamento pinacolico?", "un chetone", "un alchene", "un diolo nuovo", 1),
U("chem_claisen_l3", "Chimica — Reazioni Organiche", "Condensazione di Claisen", "pes3d",
  "Nella condensazione di Claisen un enolato di estere attacca il carbonile di un secondo estere; dopo espulsione dell'alcossido si ottiene un beta-chetoestere. Richiede un idrogeno in alfa e una base come l'etossido di sodio.",
  "La condensazione di Claisen unisce due esteri tramite un enolato, dando un beta-chetoestere; serve una base come l'etossido di sodio.",
  "Qual è il prodotto della condensazione di Claisen?", "un beta-chetoestere", "un diolo", "un'ammina", 2),
U("chem_knoevenagel_l3", "Chimica — Reazioni Organiche", "Condensazione di Knoevenagel", "pes3d",
  "La condensazione di Knoevenagel unisce un'aldeide o un chetone a un composto con metilene attivo, come il malonato, usando una base ammina debole; dopo perdita d'acqua si forma un alchene coniugato, un prodotto alfa-beta insaturo.",
  "La condensazione di Knoevenagel lega un carbonile a un metilene attivo tipo malonato, con una base amminica, dando un alchene coniugato dopo perdita d'acqua.",
  "Cosa si ottiene dalla condensazione di Knoevenagel?", "un alchene coniugato", "un alcano saturo", "un acido forte", 0),
U("chem_mannich_l3", "Chimica — Reazioni Organiche", "Reazione di Mannich", "pes3d",
  "La reazione di Mannich combina un composto carbonilico enolizzabile, formaldeide e un'ammina secondaria. Si forma uno ione imminio elettrofilo che l'enolo attacca, dando una beta-amminochetone, nota come base di Mannich.",
  "La reazione di Mannich unisce un chetone enolizzabile, formaldeide e un'ammina, formando un amminochetone tramite uno ione imminio.",
  "Quali tre componenti servono nella reazione di Mannich?", "carbonile enolizzabile, formaldeide e ammina", "due esteri e una base", "un alcol e un alogeno", 1),
U("chem_robinson_l3", "Chimica — Reazioni Organiche", "Anellazione di Robinson", "pes3d",
  "L'anellazione di Robinson costruisce un anello a sei termini combinando un'addizione di Michael tra un enolato e un enone, seguita da una condensazione aldolica intramolecolare con disidratazione, che forma un cicloesenone.",
  "L'anellazione di Robinson crea un anello a sei: prima una addizione di Michael, poi un'aldolica interna con perdita d'acqua dà un cicloesenone.",
  "Da quali passaggi è composta l'anellazione di Robinson?", "Michael più aldolica intramolecolare", "solo una SN2", "ozonolisi e riduzione", 2),
U("chem_reformatsky_l3", "Chimica — Reazioni Organiche", "Reazione di Reformatsky", "pes3d",
  "La reazione di Reformatsky forma un enolato di zinco da un alfa-aloestere e zinco metallico; questo nucleofilo poco basico attacca un'aldeide o un chetone dando, dopo idrolisi, un beta-idrossiestere senza toccare altri gruppi sensibili.",
  "La Reformatsky crea un enolato di zinco da un alfa-aloestere, che somma a un carbonile dando un beta-idrossiestere; è un nucleofilo poco basico.",
  "Che prodotto dà la reazione di Reformatsky?", "un beta-idrossiestere", "un acido forte", "un alchene", 0),
U("chem_stork_enammine_l3", "Chimica — Reazioni Organiche", "Enammine di Stork", "pes3d",
  "Le enammine di Stork nascono dalla reazione tra un chetone e un'ammina secondaria; l'enammina agisce da nucleofilo al carbonio alfa in alchilazioni e acilazioni, offrendo un'alternativa agli enolati con minore polialchilazione. L'idrolisi ridà il carbonile.",
  "Le enammine di Stork, fatte da un chetone e un'ammina secondaria, alchilano il carbonio alfa evitando polialchilazioni; l'idrolisi finale rigenera il chetone.",
  "A cosa serve una enammina di Stork?", "alchilare il carbonio alfa in modo controllato", "ridurre un estere", "ossidare un alcol", 1),
U("chem_williamson_l3", "Chimica — Reazioni Organiche", "Sintesi di eteri di Williamson", "pes3d",
  "La sintesi di Williamson forma eteri tramite SN2 tra un alcossido e un alogenuro alchilico. Funziona meglio con alogenuri primari per limitare l'eliminazione; con substrati terziari prevale l'alchene. L'alcossido si ottiene deprotonando l'alcol.",
  "La sintesi di Williamson fa eteri con una esse-enne-due tra un alcossido e un alogenuro; meglio alogenuri primari, perché i terziari danno eliminazione.",
  "Quale alogenuro è migliore nella sintesi di Williamson?", "primario", "terziario", "aromatico", 2),
U("chem_transesterificazione_l3", "Chimica — Reazioni Organiche", "Transesterificazione", "pes3d",
  "La transesterificazione scambia il gruppo alcossidico di un estere con un altro alcol, catalizzata da acido o base, ed è un equilibrio spostato con eccesso di alcol. È alla base della produzione del biodiesel dai trigliceridi con metanolo.",
  "La transesterificazione scambia l'alcol di un estere con un altro alcol, in equilibrio catalizzato da acido o base; è il cuore della produzione del biodiesel.",
  "Cosa scambia la transesterificazione in un estere?", "il gruppo alcossidico con un altro alcol", "il carbonile con un azoto", "due esteri in un etere", 0),
U("chem_suzuki_l3", "Chimica — Reazioni Organiche", "Accoppiamento di Suzuki-Miyaura", "pes3d",
  "L'accoppiamento di Suzuki-Miyaura forma un legame carbonio-carbonio tra un alogenuro o triflato organico e un acido o estere boronico, catalizzato da palladio e assistito da una base. Il ciclo passa per addizione ossidativa, transmetallazione e eliminazione riduttiva.",
  "L'accoppiamento di Suzuki lega due carboni usando un acido boronico e un alogenuro, con catalizzatore al palladio e una base; crea legami carbonio-carbonio.",
  "Quali partner lega l'accoppiamento di Suzuki-Miyaura?", "un acido boronico e un alogenuro organico", "due alcoli", "un chetone e un'ammina", 1),
U("chem_heck_l3", "Chimica — Reazioni Organiche", "Reazione di Heck", "pes3d",
  "La reazione di Heck accoppia un alogenuro o triflato arilico o vinilico con un alchene usando palladio e una base, formando un nuovo alchene sostituito. Il meccanismo prevede addizione ossidativa, inserzione migratoria e beta-idruro eliminazione.",
  "La reazione di Heck unisce un alogenuro arilico a un alchene con catalisi al palladio, dando un nuovo alchene sostituito; rilascia l'alchene per beta-idruro eliminazione.",
  "Cosa produce la reazione di Heck?", "un alchene sostituito", "un alcano saturo", "un etere", 2),
U("chem_sonogashira_l3", "Chimica — Reazioni Organiche", "Accoppiamento di Sonogashira", "pes3d",
  "L'accoppiamento di Sonogashira lega un alchino terminale a un alogenuro arilico o vinilico usando palladio e un co-catalizzatore di rame in presenza di ammina. Forma un legame carbonio-carbonio tra il carbonio sp dell'alchino e l'elettrofilo.",
  "L'accoppiamento di Sonogashira lega un alchino terminale a un alogenuro, con palladio e rame e un'ammina come base; unisce un carbonio esse-pi a uno sp due.",
  "Quale co-catalizzatore accompagna il palladio nel Sonogashira?", "il rame", "il ferro", "il nichel", 0),
U("chem_grubbs_metatesi_l3", "Chimica — Reazioni Organiche", "Metatesi delle olefine (Grubbs)", "pes3d",
  "La metatesi delle olefine scambia i frammenti di due doppi legami tramite un carbene metallico al rutenio. I catalizzatori di Grubbs permettono reazioni versatili come la metatesi di chiusura d'anello, liberando etilene e spostando l'equilibrio.",
  "La metatesi delle olefine ridistribuisce i doppi legami tramite un carbene al rutenio; i catalizzatori di Grubbs permettono di chiudere anelli liberando etilene.",
  "Cosa scambia la metatesi delle olefine?", "i frammenti dei doppi legami", "atomi di idrogeno", "gruppi ossidrilici", 1),
U("chem_click_cuaac_l3", "Chimica — Reazioni Organiche", "Chimica click (CuAAC)", "pes3d",
  "La cicloaddizione azide-alchino catalizzata da rame unisce un'azide e un alchino terminale formando selettivamente un triazolo 1,4-disostituito. È rapida, regioselettiva e tollerante di molti gruppi, prototipo della chimica click in bioconiugazione.",
  "La chimica click al rame unisce un'azide e un alchino dando un triazolo uno-quattro in modo rapido e regioselettivo; molto usata in bioconiugazione.",
  "Che prodotto dà la cicloaddizione azide-alchino al rame?", "un triazolo 1,4-disostituito", "un epossido", "un'ammide", 2),
U("chem_snar_l3", "Chimica — Meccanismi", "Sostituzione nucleofila aromatica (SNAr)", "benzene",
  "La SNAr avviene su anelli aromatici con gruppi elettronattrattori in orto o para rispetto al gruppo uscente. Il nucleofilo addiziona formando un complesso di Meisenheimer anionico stabilizzato, da cui parte il gruppo uscente nel secondo stadio.",
  "La sostituzione nucleofila aromatica serve anelli poveri di elettroni: il nucleofilo forma il complesso di Meisenheimer, poi parte il gruppo uscente.",
  "Cosa stabilizza l'intermedio nella SNAr?", "gruppi elettronattrattori in orto o para", "gruppi donatori", "l'assenza di sostituenti", 0),
U("chem_benzino_l3", "Chimica — Meccanismi", "Meccanismo del benzino", "benzene",
  "Il benzino è un intermedio reattivo con un triplo legame formale nell'anello aromatico, generato eliminando un gruppo uscente e un idrogeno orto con base fortissima. Il nucleofilo può poi aggiungersi su due posizioni, spiegando la miscela di prodotti.",
  "Il benzino è un aril-ino molto reattivo con un triplo legame nell'anello, formato da una base fortissima; il nucleofilo si aggiunge dando due prodotti.",
  "Cosa caratterizza il meccanismo del benzino?", "un triplo legame formale nell'anello", "un complesso di Meisenheimer stabile", "un carbocatione terziario", 1),
U("chem_sandmeyer_l3", "Chimica — Reazioni Organiche", "Reazione di Sandmeyer", "benzene",
  "La reazione di Sandmeyer converte un sale di diazonio arilico in alogenuro o nitrile arilico usando sali rameosi come cloruro o cianuro di rame. Procede per via radicalica e permette di introdurre gruppi difficili da inserire con la normale sostituzione elettrofila.",
  "La reazione di Sandmeyer trasforma un sale di diazonio in alogenuro o nitrile arilico con sali di rame, per via radicalica.",
  "Quali reagenti servono nella reazione di Sandmeyer?", "sali rameosi su un sale di diazonio", "una base forte e un alchene", "zinco e acido", 2),
U("chem_tautomeria_cheto_enolica_l3", "Chimica — Meccanismi", "Tautomeria cheto-enolica", "pes3d",
  "La tautomeria cheto-enolica è un equilibrio in cui un chetone o un'aldeide si interconverte con l'enolo per migrazione di un protone in alfa e spostamento del doppio legame. All'equilibrio prevale di norma la forma cheto, più stabile; è catalizzata da acidi o basi.",
  "La tautomeria cheto-enolica scambia la forma chetonica con quella enolica spostando un protone in alfa; in genere prevale la forma cheto, più stabile.",
  "Quale forma prevale di solito nella tautomeria cheto-enolica?", "la forma cheto", "la forma enolica", "sono sempre uguali", 0),
U("chem_conformazione_cicloesano_l3", "Chimica — Struttura e Legame", "Analisi conformazionale del cicloesano", "vsepr",
  "Il cicloesano adotta la conformazione a sedia, priva di tensioni, dove i sostituenti occupano posizioni assiali o equatoriali. I gruppi voluminosi preferiscono la posizione equatoriale per minimizzare le interazioni 1,3-diassiali, abbassando l'energia.",
  "Il cicloesano sta soprattutto a sedia, senza tensioni; i gruppi grossi preferiscono la posizione equatoriale per evitare le interazioni uno-tre diassiali.",
  "Perché i gruppi voluminosi stanno in equatoriale nel cicloesano?", "per evitare le interazioni 1,3-diassiali", "per aumentare la tensione", "per restare sempre assiali", 1),
U("chem_tensione_anello_l3", "Chimica — Struttura e Legame", "Tensione d'anello", "vsepr",
  "La tensione d'anello somma la tensione angolare, dovuta ad angoli di legame lontani dal valore ideale, e quella torsionale da eclissamenti. È massima nel ciclopropano e nel ciclobutano, minima negli anelli a sei; influenza stabilità e reattività.",
  "La tensione d'anello unisce tensione angolare e torsionale: massima nei piccoli anelli come il ciclopropano, quasi nulla nel cicloesano.",
  "Quale anello ha la maggiore tensione?", "il ciclopropano", "il cicloesano", "il cicloeptano", 2),
U("chem_effetto_anomerico_l3", "Chimica — Struttura e Legame", "Effetto anomerico", "vsepr",
  "L'effetto anomerico è la preferenza di un sostituente elettronegativo al carbonio anomerico degli zuccheri per la posizione assiale, contro le attese steriche. Si spiega con la donazione di un doppietto dell'ossigeno dell'anello nell'orbitale antilegante del legame carbonio-sostituente.",
  "L'effetto anomerico fa preferire la posizione assiale a un sostituente elettronegativo al carbonio anomerico, per una donazione del doppietto dell'ossigeno.",
  "Cosa favorisce l'effetto anomerico?", "il sostituente elettronegativo in assiale", "sempre la posizione equatoriale", "un doppio legame nell'anello", 0),
U("chem_haworth_l3", "Chimica — Biochimica", "Proiezioni di Haworth", "vsepr",
  "Le proiezioni di Haworth rappresentano gli zuccheri ciclici come anelli planari visti di taglio, con i sostituenti sopra o sotto il piano. Permettono di distinguere gli anomeri alfa e beta e la configurazione D o L in modo immediato rispetto alle proiezioni di Fischer.",
  "Le proiezioni di Haworth disegnano lo zucchero ciclico come un anello piatto con i gruppi sopra o sotto, mostrando subito gli anomeri alfa e beta.",
  "Cosa mostrano bene le proiezioni di Haworth?", "gli anomeri alfa e beta degli zuccheri ciclici", "gli spettri di massa", "le energie di legame", 1),
U("chem_mutarotazione_l3", "Chimica — Biochimica", "Mutarotazione", "pes3d",
  "La mutarotazione è il cambiamento del potere rotatorio di una soluzione di zucchero fino a un valore di equilibrio, dovuto all'interconversione tra gli anomeri alfa e beta attraverso la forma aperta a catena. L'equilibrio riflette la stabilità relativa dei due anomeri.",
  "La mutarotazione è la variazione del potere rotatorio di uno zucchero mentre gli anomeri alfa e beta si convertono passando per la forma aperta.",
  "Cosa causa la mutarotazione?", "l'interconversione tra anomeri alfa e beta", "la rottura del legame glicosidico", "l'ossidazione dello zucchero", 2),
U("chem_legame_glicosidico_l3", "Chimica — Biochimica", "Legame glicosidico", "hbond",
  "Il legame glicosidico unisce il carbonio anomerico di uno zucchero a un gruppo ossidrilico o amminico di un'altra molecola, con eliminazione d'acqua. Può essere alfa o beta a seconda dell'anomero; è il legame che costruisce disaccaridi e polisaccaridi.",
  "Il legame glicosidico collega il carbonio anomerico di uno zucchero a un altro gruppo con perdita d'acqua; può essere alfa o beta e forma i polisaccaridi.",
  "Cosa forma il legame glicosidico?", "unisce zuccheri in di e polisaccaridi", "lega due carboni in un alcano", "forma un doppio legame", 0),
U("chem_arrhenius_l3", "Chimica — Cinetica", "Equazione di Arrhenius", "gas",
  "L'equazione di Arrhenius lega la costante di velocità alla temperatura: k uguale A per e elevato a meno energia di attivazione diviso erre ti. Il fattore pre-esponenziale include la frequenza degli urti e l'orientamento; un grafico di ln k contro uno su ti dà una retta.",
  "L'equazione di Arrhenius dice che la costante di velocità cresce con la temperatura come esponenziale di meno energia di attivazione su erre ti.",
  "Cosa descrive l'equazione di Arrhenius?", "la dipendenza di k dalla temperatura", "la pressione di un gas", "il pH di una soluzione", 1),
U("chem_eyring_l3", "Chimica — Cinetica", "Teoria dello stato di transizione (Eyring)", "pes3d",
  "La teoria dello stato di transizione di Eyring assume un equilibrio tra reagenti e complesso attivato al colmo della barriera. La costante dipende dall'energia libera di attivazione, legando la velocità a entalpia ed entropia di attivazione attraverso delta G di attivazione.",
  "La teoria di Eyring tratta il complesso attivato in equilibrio con i reagenti e lega la velocità all'energia libera di attivazione, cioè a entalpia ed entropia.",
  "Da cosa dipende la velocità nella teoria di Eyring?", "dall'energia libera di attivazione", "solo dalla pressione", "dalla massa molare", 2),
U("chem_collisioni_l3", "Chimica — Cinetica", "Teoria delle collisioni", "gas",
  "La teoria delle collisioni afferma che una reazione avviene solo quando le molecole urtano con energia sufficiente a superare l'energia di attivazione e con l'orientamento corretto. La velocità dipende da frequenza degli urti, fattore sterico e frazione di urti efficaci.",
  "La teoria delle collisioni dice che reagiscono solo gli urti con energia sopra la soglia e con l'orientamento giusto; conta frequenza e fattore sterico.",
  "Quando un urto porta a reazione secondo la teoria delle collisioni?", "con energia sufficiente e orientamento corretto", "a qualsiasi energia", "solo a bassa temperatura", 0),
U("chem_coordinata_reazione_l3", "Chimica — Cinetica", "Coordinata di reazione", "pes3d",
  "Il diagramma di coordinata di reazione traccia l'energia potenziale lungo il cammino da reagenti a prodotti. Il massimo è lo stato di transizione, la differenza con i reagenti è l'energia di attivazione, e quella tra prodotti e reagenti indica se la reazione è eso o endotermica.",
  "La coordinata di reazione mostra l'energia lungo il cammino: il picco è lo stato di transizione e la salita fino ad esso è l'energia di attivazione.",
  "Cosa rappresenta il picco del diagramma di coordinata di reazione?", "lo stato di transizione", "un intermedio stabile", "il prodotto finale", 1),
U("chem_stato_stazionario_l3", "Chimica — Cinetica", "Approssimazione dello stato stazionario", "pes3d",
  "L'approssimazione dello stato stazionario pone a zero la variazione netta della concentrazione di un intermedio reattivo molto reattivo, perché si forma e si consuma alla stessa velocità. Permette di ricavare la legge di velocità complessiva di meccanismi a più stadi.",
  "L'approssimazione dello stato stazionario pone costante la concentrazione di un intermedio reattivo, perché nasce e scompare alla stessa velocità.",
  "Cosa assume l'approssimazione dello stato stazionario?", "la concentrazione dell'intermedio resta costante", "la temperatura cambia sempre", "non ci sono intermedi", 2),
U("chem_catena_radicalica_l3", "Chimica — Meccanismi", "Reazioni a catena radicalica", "pes3d",
  "Una reazione a catena radicalica si articola in inizio, con formazione di radicali per rottura omolitica, propagazione, in cui un radicale ne genera un altro mantenendo la catena, e terminazione, quando due radicali si combinano. L'alogenazione radicalica degli alcani ne è esempio.",
  "Una reazione a catena radicalica ha inizio, propagazione e terminazione: nella propagazione un radicale ne crea un altro e la catena prosegue.",
  "Quali sono le tre fasi di una catena radicalica?", "inizio, propagazione, terminazione", "solo ossidazione e riduzione", "acido, base e sale", 0),
U("chem_tempo_dimezzamento_l3", "Chimica — Cinetica", "Tempo di dimezzamento in cinetica", "logistic",
  "Il tempo di dimezzamento è il tempo per ridurre a metà la concentrazione di un reagente. Nel primo ordine è costante e vale ln 2 diviso k, indipendente dalla concentrazione iniziale; nel secondo ordine dipende invece dalla concentrazione di partenza.",
  "Il tempo di dimezzamento è quanto serve a dimezzare un reagente; nel primo ordine è costante e vale logaritmo di due diviso kappa.",
  "Com'è il tempo di dimezzamento in una cinetica del primo ordine?", "costante, non dipende dalla concentrazione", "cresce con la concentrazione", "sempre nullo", 1),
U("chem_leggi_integrate_l3", "Chimica — Cinetica", "Leggi di velocità integrate", "logistic",
  "Le leggi integrate esprimono la concentrazione nel tempo: nel primo ordine ln della concentrazione è lineare nel tempo, nel secondo ordine è lineare l'inverso della concentrazione, nel ordine zero è lineare la concentrazione stessa. Dalla retta che si ottiene si deduce l'ordine.",
  "Le leggi di velocità integrate danno la concentrazione nel tempo: la linearità del logaritmo o dell'inverso rivela l'ordine della reazione.",
  "Cosa è lineare nel tempo per una cinetica del primo ordine?", "il logaritmo della concentrazione", "l'inverso della concentrazione", "il quadrato della concentrazione", 2),
U("chem_michaelis_menten_l3", "Chimica — Biochimica", "Cinetica enzimatica di Michaelis-Menten", "pes3d",
  "La cinetica di Michaelis-Menten descrive la velocità enzimatica in funzione del substrato: cresce quasi linearmente a basse concentrazioni e satura a velocità massima ad alte. La costante Km è la concentrazione a metà della velocità massima e misura l'affinità.",
  "La cinetica di Michaelis-Menten lega la velocità enzimatica al substrato: satura alla velocità massima, e la Km è la concentrazione a metà di quella velocità.",
  "Cosa rappresenta la costante Km di Michaelis-Menten?", "la concentrazione a metà della velocità massima", "la velocità massima stessa", "il numero di enzimi", 0),
U("chem_lineweaver_burk_l3", "Chimica — Biochimica", "Grafico di Lineweaver-Burk", "pes3d",
  "Il grafico di Lineweaver-Burk è la forma a doppio reciproco della cinetica di Michaelis-Menten: uno su velocità contro uno su substrato dà una retta. L'intercetta sulle ordinate è uno su velocità massima e quella sulle ascisse è meno uno su Km, utili per trovare i parametri.",
  "Il grafico di Lineweaver-Burk linearizza Michaelis-Menten col doppio reciproco: l'intercetta verticale dà uno su velocità massima.",
  "Cosa linearizza il grafico di Lineweaver-Burk?", "la cinetica di Michaelis-Menten", "la legge di Beer-Lambert", "l'equazione di Arrhenius", 1),
U("chem_inibizione_competitiva_l3", "Chimica — Biochimica", "Inibizione enzimatica competitiva", "pes3d",
  "Nell'inibizione competitiva l'inibitore si lega al sito attivo competendo con il substrato. Aumenta la Km apparente ma lascia invariata la velocità massima, perché un eccesso di substrato può spiazzare l'inibitore e saturare comunque l'enzima.",
  "Nell'inibizione competitiva l'inibitore occupa il sito attivo: la Km apparente sale ma la velocità massima resta uguale, perché il substrato in eccesso vince.",
  "Cosa cambia l'inibizione competitiva?", "aumenta la Km, velocità massima invariata", "diminuisce la velocità massima", "non cambia nulla", 2),
U("chem_inibizione_non_competitiva_l3", "Chimica — Biochimica", "Inibizione enzimatica non competitiva", "pes3d",
  "Nell'inibizione non competitiva l'inibitore si lega a un sito diverso dal sito attivo, sia all'enzima libero sia al complesso enzima-substrato. Abbassa la velocità massima perché toglie enzima attivo, ma lascia invariata la Km, dato che l'affinità per il substrato non cambia.",
  "Nell'inibizione non competitiva l'inibitore si lega lontano dal sito attivo: la velocità massima scende ma la Km resta uguale.",
  "Cosa cambia l'inibizione non competitiva?", "abbassa la velocità massima, Km invariata", "aumenta la Km soltanto", "aumenta la velocità massima", 0),
U("chem_jablonski_l3", "Chimica — Spettroscopia", "Diagramma di Jablonski (fotochimica)", "spectrum3d",
  "Il diagramma di Jablonski illustra i livelli elettronici e i processi dopo l'assorbimento di luce: rilassamento vibrazionale, conversione interna, fluorescenza da stato di singoletto, incrocio intersistema verso il tripletto e fosforescenza da quest'ultimo.",
  "Il diagramma di Jablonski mostra cosa fa una molecola eccitata dalla luce: fluorescenza dal singoletto, incrocio intersistema e fosforescenza dal tripletto.",
  "Cosa illustra il diagramma di Jablonski?", "i processi dopo l'assorbimento di luce", "la struttura cristallina dei metalli", "le costanti di velocità di Arrhenius", 1),
U("chem_fluorescenza_fosforescenza_l3", "Chimica — Spettroscopia", "Fluorescenza e fosforescenza", "spectrum3d",
  "La fluorescenza è l'emissione rapida di luce dal ritorno di uno stato di singoletto eccitato al fondamentale, con transizione permessa. La fosforescenza parte da uno stato di tripletto dopo incrocio intersistema, è proibita per lo spin e quindi molto più lenta e persistente.",
  "La fluorescenza è rapida e parte dal singoletto; la fosforescenza nasce dal tripletto, è proibita per lo spin e per questo molto più lenta e duratura.",
  "Perché la fosforescenza è più lenta della fluorescenza?", "parte dal tripletto, transizione proibita", "ha energia maggiore", "non emette luce", 2),
U("chem_beer_lambert_l3", "Chimica — Spettroscopia", "Legge di Beer-Lambert", "spectrum3d",
  "La legge di Beer-Lambert afferma che l'assorbanza è proporzionale al coefficiente di estinzione molare, al cammino ottico e alla concentrazione: A uguale epsilon per elle per ci. Vale per soluzioni diluite e permette di determinare la concentrazione dall'assorbanza misurata.",
  "La legge di Beer-Lambert dice che l'assorbanza è il prodotto del coefficiente molare, del cammino ottico e della concentrazione; vale per soluzioni diluite.",
  "Da cosa dipende l'assorbanza secondo Beer-Lambert?", "da estinzione molare, cammino e concentrazione", "solo dalla temperatura", "dalla massa molare", 0),
U("chem_ir_l3", "Chimica — Spettroscopia", "Spettroscopia infrarossa (IR)", "spectrum3d",
  "La spettroscopia infrarossa misura le vibrazioni dei legami: una vibrazione assorbe nell'infrarosso solo se varia il momento di dipolo. I gruppi funzionali hanno bande caratteristiche, come il carbonile attorno a millesettecento numeri d'onda, utili per il riconoscimento.",
  "La spettroscopia infrarossa rivela le vibrazioni dei legami che variano il momento di dipolo; ogni gruppo ha bande tipiche, come il carbonile.",
  "Quando un legame assorbe nell'infrarosso?", "se la vibrazione varia il momento di dipolo", "solo se è apolare", "sempre, a qualsiasi dipolo", 1),
U("chem_nmr_shift_l3", "Chimica — Spettroscopia", "Spostamento chimico in NMR", "spectrum3d",
  "Lo spostamento chimico in NMR misura in parti per milione quanto la frequenza di un nucleo differisce da un riferimento, a causa della schermatura degli elettroni. Nuclei vicini a gruppi elettronattrattori sono deschermati e risuonano a campi più bassi, cioè a ppm maggiori.",
  "Lo spostamento chimico in NMR, in parti per milione, dipende dalla schermatura elettronica: i nuclei deschermati vanno a valori più alti di ppm.",
  "Cosa influenza lo spostamento chimico in NMR?", "la schermatura elettronica del nucleo", "la massa del campione", "la temperatura del locale", 2),
U("chem_nmr_coupling_l3", "Chimica — Spettroscopia", "Accoppiamento spin-spin in NMR", "spectrum3d",
  "L'accoppiamento spin-spin in NMR nasce dall'interazione tra nuclei vicini attraverso i legami e scinde i segnali in multipletti. La regola enne più uno dice che enne nuclei equivalenti adiacenti danno enne più uno righe; la distanza tra righe è la costante di accoppiamento.",
  "L'accoppiamento spin-spin scinde i segnali NMR secondo la regola enne più uno: enne vicini equivalenti danno enne più uno righe.",
  "Quante righe dà la regola enne più uno con tre vicini equivalenti?", "quattro righe", "tre righe", "due righe", 0),
U("chem_ms_frammentazione_l3", "Chimica — Spettroscopia", "Frammentazione in spettrometria di massa", "spectrum3d",
  "Nella spettrometria di massa la molecola ionizzata, lo ione molecolare, può frammentarsi in ioni più piccoli secondo vie che favoriscono cationi stabili. Il pattern di frammentazione e le perdite caratteristiche permettono di ricostruire la struttura del composto.",
  "In spettrometria di massa lo ione molecolare si rompe in frammenti che riflettono i cationi stabili; il loro schema aiuta a ricostruire la struttura.",
  "Cosa guida la frammentazione in spettrometria di massa?", "la formazione di cationi stabili", "la variazione di dipolo", "la schermatura elettronica", 1),
U("chem_born_haber_l3", "Chimica — Chimica Inorganica", "Ciclo di Born-Haber", "lattice",
  "Il ciclo di Born-Haber applica la legge di Hess per calcolare l'energia reticolare di un solido ionico, sommando sublimazione, dissociazione, ionizzazione, affinità elettronica ed energia di formazione. Permette di stimare l'energia reticolare, difficile da misurare direttamente.",
  "Il ciclo di Born-Haber usa la legge di Hess per ricavare l'energia reticolare di un sale, sommando sublimazione, ionizzazione, affinità e formazione.",
  "A cosa serve il ciclo di Born-Haber?", "a calcolare l'energia reticolare di un solido ionico", "a misurare un pH", "a trovare la velocità di reazione", 2),
U("chem_madelung_l3", "Chimica — Chimica Inorganica", "Costante di Madelung", "lattice",
  "La costante di Madelung è un numero adimensionale che riassume la somma delle interazioni elettrostatiche di uno ione con tutti gli altri in un reticolo cristallino. Dipende solo dalla geometria del reticolo e compare nel calcolo dell'energia reticolare.",
  "La costante di Madelung somma tutte le attrazioni e repulsioni elettrostatiche di uno ione nel reticolo e dipende solo dalla geometria del cristallo.",
  "Da cosa dipende la costante di Madelung?", "dalla geometria del reticolo", "dalla temperatura", "dalla massa degli ioni", 0),
U("chem_pauling_en_l3", "Chimica — Struttura e Legame", "Elettronegatività di Pauling", "dipole",
  "L'elettronegatività di Pauling misura la tendenza di un atomo in un legame ad attrarre gli elettroni condivisi. Pauling la ricavò dalle energie di legame: maggiore è la differenza tra due atomi, più polare, fino a ionico, è il legame che li unisce.",
  "L'elettronegatività di Pauling misura quanto un atomo attira gli elettroni del legame; più grande è la differenza, più il legame è polare o ionico.",
  "Cosa misura l'elettronegatività di Pauling?", "la tendenza ad attrarre gli elettroni di legame", "il raggio atomico", "la massa dell'atomo", 1),
U("chem_fajans_l3", "Chimica — Struttura e Legame", "Regole di Fajans", "dipole",
  "Le regole di Fajans prevedono quanto carattere covalente ha un legame ionico: catione piccolo e molto carico, anione grande e polarizzabile aumentano la polarizzazione e quindi la covalenza. Spiegano perché certi sali attesi come ionici mostrano proprietà covalenti.",
  "Le regole di Fajans dicono che un catione piccolo e carico e un anione grande e polarizzabile rendono un legame ionico più covalente.",
  "Cosa aumenta il carattere covalente secondo Fajans?", "catione piccolo e carico, anione grande e polarizzabile", "catione grande e poco carico", "anione piccolo e rigido", 2),
U("chem_mo_theory_l3", "Chimica — Struttura e Legame", "Teoria degli orbitali molecolari", "moorbital",
  "La teoria degli orbitali molecolari combina gli orbitali atomici in orbitali molecolari delocalizzati: il legante, a energia più bassa, e l'antilegante, a energia più alta. Gli elettroni riempiono questi orbitali e spiegano legame, magnetismo e spettri meglio della sola teoria di Lewis.",
  "La teoria degli orbitali molecolari combina gli orbitali atomici in orbitali leganti e antileganti delocalizzati, spiegando legame, magnetismo e spettri.",
  "Cosa produce la combinazione di orbitali atomici nella teoria MO?", "orbitali leganti e antileganti", "solo orbitali leganti", "orbitali atomici invariati", 0),
U("chem_ordine_legame_l3", "Chimica — Struttura e Legame", "Ordine di legame", "moorbital",
  "L'ordine di legame nella teoria MO è metà della differenza tra elettroni in orbitali leganti e in orbitali antileganti. Un valore maggiore indica legame più forte e corto; se è zero la molecola non si forma, come nel caso ipotetico di due atomi di elio.",
  "L'ordine di legame è metà della differenza tra elettroni leganti e antileganti: più è alto, più il legame è forte e corto.",
  "Come si calcola l'ordine di legame nella teoria MO?", "metà di leganti meno antileganti", "somma di tutti gli elettroni", "numero di protoni", 1),
U("chem_o2_paramagnetico_l3", "Chimica — Struttura e Legame", "Paramagnetismo di O₂ secondo la MO", "moorbital",
  "La teoria MO spiega il paramagnetismo dell'ossigeno molecolare: nei due orbitali pi greco antileganti degeneri gli ultimi due elettroni si dispongono spaiati, secondo la regola di Hund. Questi due elettroni spaiati rendono l'O₂ attratto dai campi magnetici.",
  "La teoria degli orbitali molecolari mostra che l'ossigeno ha due elettroni spaiati nei pi greco antileganti, e per questo è paramagnetico.",
  "Perché l'ossigeno molecolare è paramagnetico?", "ha due elettroni spaiati negli orbitali pi antileganti", "ha tutti gli elettroni appaiati", "non ha elettroni di valenza", 2),
U("chem_ibridazione_l3", "Chimica — Struttura e Legame", "Ibridazione sp, sp² e sp³", "vsepr",
  "L'ibridazione combina orbitali atomici s e p in orbitali ibridi equivalenti: sp dà geometria lineare a centottanta gradi, sp due trigonale planare a centoventi, sp tre tetraedrica a centonove gradi. Spiega gli angoli di legame e il numero di legami sigma.",
  "L'ibridazione mescola orbitali esse e pi: esse-pi è lineare, esse-pi due trigonale, esse-pi tre tetraedrica, con angoli caratteristici.",
  "Che geometria dà l'ibridazione sp³?", "tetraedrica a circa 109 gradi", "lineare a 180 gradi", "trigonale planare a 120 gradi", 0),
U("chem_nacl_struttura_l3", "Chimica — Chimica Inorganica", "Struttura cristallina del cloruro di sodio", "lattice",
  "Nel cloruro di sodio gli ioni cloruro formano un impacchettamento cubico a facce centrate e i cationi sodio occupano tutti i buchi ottaedrici. Ogni ione è circondato da sei ioni di segno opposto: la coordinazione è sei a sei, tipica del reticolo del salgemma.",
  "Nel cloruro di sodio ogni ione è circondato da sei ioni opposti, con coordinazione sei a sei: è il classico reticolo cubico del salgemma.",
  "Qual è la coordinazione nel cloruro di sodio?", "sei a sei", "otto a otto", "quattro a quattro", 1),
U("chem_cscl_struttura_l3", "Chimica — Chimica Inorganica", "Struttura cristallina del cloruro di cesio", "lattice",
  "Nel cloruro di cesio ogni catione è al centro di un cubo con otto anioni ai vertici, e viceversa: la coordinazione è otto a otto. La struttura, più compatta del salgemma, è favorita quando il catione è grande rispetto all'anione, con rapporto di raggi adeguato.",
  "Nel cloruro di cesio ogni ione sta al centro di un cubo con otto vicini: la coordinazione è otto a otto, favorita da un catione grande.",
  "Qual è la coordinazione nel cloruro di cesio?", "otto a otto", "sei a sei", "due a due", 2),
U("chem_blenda_zinco_l3", "Chimica — Chimica Inorganica", "Struttura blenda di zinco", "diamond",
  "Nella blenda di zinco gli anioni solfuro formano un impacchettamento cubico a facce centrate e i cationi zinco occupano metà dei buchi tetraedrici. La coordinazione è quattro a quattro, con geometria tetraedrica che riflette un forte carattere covalente del legame.",
  "Nella blenda di zinco i cationi riempiono metà dei buchi tetraedrici di un reticolo cubico a facce centrate: la coordinazione è quattro a quattro.",
  "Qual è la coordinazione nella struttura blenda di zinco?", "quattro a quattro, tetraedrica", "sei a sei, ottaedrica", "otto a otto, cubica", 0),
U("chem_serie_spettrochimica_l3", "Chimica — Chimica Inorganica", "Serie spettrochimica", "dorbital",
  "La serie spettrochimica ordina i leganti secondo la forza con cui separano i livelli d di uno ione metallico. Leganti a campo forte come cianuro e monossido di carbonio danno grande separazione e complessi a basso spin, quelli a campo debole come ioduro e acqua danno alto spin.",
  "La serie spettrochimica ordina i leganti per quanto separano gli orbitali d: quelli a campo forte come il cianuro danno complessi a basso spin.",
  "Cosa ordina la serie spettrochimica?", "i leganti per la separazione dei livelli d", "i metalli per massa atomica", "gli acidi per forza", 1),
U("chem_effetto_chelato_l3", "Chimica — Chimica Inorganica", "Effetto chelato", "dorbital",
  "L'effetto chelato è la maggiore stabilità dei complessi con leganti polidentati, che formano anelli con il metallo, rispetto a leganti monodentati equivalenti. È dovuto soprattutto all'aumento di entropia, perché un legante chelante libera più molecole in soluzione.",
  "L'effetto chelato rende più stabili i complessi con leganti polidentati, soprattutto per l'aumento di entropia quando liberano molte molecole.",
  "Cosa stabilizza i complessi nell'effetto chelato?", "l'aumento di entropia con leganti polidentati", "la diminuzione di entropia", "la massa del metallo", 2),
U("chem_isomeria_complessi_l3", "Chimica — Chimica Inorganica", "Isomeria nei complessi di coordinazione", "dorbital",
  "I complessi di coordinazione mostrano vari tipi di isomeria: strutturale, come di legame, di ionizzazione e di coordinazione, e stereoisomeria, come cis-trans e isomeria ottica. Gli isomeri hanno la stessa formula ma proprietà diverse per la diversa disposizione dei leganti.",
  "Nei complessi di coordinazione ci sono isomeri strutturali e stereoisomeri come il cis-trans e gli enantiomeri, con stessa formula ma proprietà diverse.",
  "Quali isomeri mostrano i complessi di coordinazione?", "strutturali e stereoisomeri come cis-trans", "solo isomeri di catena", "nessun isomero", 0),
U("chem_regola_18_elettroni_l3", "Chimica — Chimica Inorganica", "Regola dei 18 elettroni", "dorbital",
  "La regola dei diciotto elettroni dice che i complessi dei metalli di transizione sono particolarmente stabili quando il conteggio totale degli elettroni di valenza raggiunge diciotto, riempiendo gli orbitali di valenza ennesse, enne-pi e enne meno uno di. È utile per i composti organometallici.",
  "La regola dei diciotto elettroni dice che un complesso di transizione è stabile quando gli elettroni di valenza attorno al metallo sono diciotto.",
  "Quanti elettroni di valenza indica la regola per i complessi stabili?", "diciotto", "otto", "trentadue", 1),
U("chem_ziegler_natta_l3", "Chimica — Chimica Inorganica", "Catalizzatori di Ziegler-Natta", "dorbital",
  "I catalizzatori di Ziegler-Natta, a base di titanio e alluminio, polimerizzano le olefine con controllo stereochimico, producendo poliolefine come il polipropilene isotattico. Il monomero si coordina al metallo e si inserisce nella catena in crescita in modo regolare.",
  "I catalizzatori di Ziegler-Natta, a base di titanio e alluminio, polimerizzano le olefine con stereocontrollo, dando ad esempio polipropilene isotattico.",
  "Cosa permettono i catalizzatori di Ziegler-Natta?", "polimerizzare olefine con controllo stereochimico", "ridurre un chetone", "ossidare un alcol", 2),
U("chem_haber_bosch_l3", "Chimica — Chimica Inorganica", "Processo Haber-Bosch", "gas",
  "Il processo Haber-Bosch sintetizza ammoniaca da azoto e idrogeno su catalizzatore di ferro, ad alta pressione e temperatura moderata. La reazione è esotermica e in equilibrio: alta pressione favorisce la resa, mentre il catalizzatore e il riciclo compensano l'equilibrio sfavorevole a caldo.",
  "Il processo Haber-Bosch produce ammoniaca da azoto e idrogeno su ferro, ad alta pressione; la pressione alta aumenta la resa dell'equilibrio esotermico.",
  "Cosa produce il processo Haber-Bosch?", "ammoniaca da azoto e idrogeno", "acido solforico", "metanolo", 0),
U("chem_processo_contatto_l3", "Chimica — Chimica Inorganica", "Processo di contatto (acido solforico)", "gas",
  "Il processo di contatto produce acido solforico: lo zolfo bruciato dà anidride solforosa, poi ossidata ad anidride solforica su catalizzatore di pentossido di vanadio. L'anidride solforica si assorbe in acido concentrato formando oleum, infine diluito ad acido solforico.",
  "Il processo di contatto fa acido solforico ossidando l'anidride solforosa a solforica su pentossido di vanadio, poi assorbendola in acido concentrato.",
  "Quale catalizzatore usa il processo di contatto?", "pentossido di vanadio", "ferro metallico", "platino puro", 1),
U("chem_jahn_teller_l3", "Chimica — Chimica Inorganica", "Distorsione di Jahn-Teller", "dorbital",
  "La distorsione di Jahn-Teller afferma che un complesso con uno stato elettronico fondamentale degenere si distorce per rimuovere la degenerazione e abbassare l'energia. È tipica dei complessi ottaedrici di rame due, dove l'allungamento degli assi stabilizza il sistema.",
  "La distorsione di Jahn-Teller deforma un complesso con stato degenere per abbassare l'energia; è tipica dei complessi ottaedrici di rame due.",
  "Cosa provoca la distorsione di Jahn-Teller?", "la rimozione di una degenerazione elettronica", "un aumento di degenerazione", "la rottura del complesso", 2),
U("chem_cella_galvanica_l3", "Chimica — Elettrochimica", "Celle galvaniche", "efield",
  "Una cella galvanica converte energia chimica in elettrica tramite una reazione redox spontanea: l'ossidazione avviene all'anodo, negativo, la riduzione al catodo, positivo, e un ponte salino chiude il circuito. La forza elettromotrice è la differenza dei potenziali di riduzione.",
  "Una cella galvanica genera corrente da una reazione redox spontanea: ossidazione all'anodo, riduzione al catodo, con un ponte salino che chiude il circuito.",
  "Dove avviene la riduzione in una cella galvanica?", "al catodo", "all'anodo", "nel ponte salino", 0),
U("chem_cella_elettrolitica_l3", "Chimica — Elettrochimica", "Celle elettrolitiche", "efield",
  "Una cella elettrolitica usa energia elettrica esterna per far avvenire una reazione redox non spontanea. Qui l'anodo è positivo e il catodo negativo, l'opposto della galvanica. Si applica una tensione superiore alla forza elettromotrice inversa per guidare la reazione.",
  "Una cella elettrolitica forza una reazione non spontanea con energia esterna: qui l'anodo è positivo e il catodo negativo, al contrario della galvanica.",
  "Cosa serve per far funzionare una cella elettrolitica?", "energia elettrica esterna", "una reazione spontanea", "solo un ponte salino", 1),
U("chem_faraday_elettrolisi_l3", "Chimica — Elettrochimica", "Leggi di Faraday dell'elettrolisi", "efield",
  "Le leggi di Faraday legano la massa depositata in elettrolisi alla carica passata: la massa è proporzionale alla carica e, a parità di carica, alle masse equivalenti delle sostanze. Una mole di elettroni corrisponde a una costante di Faraday, circa novantaseimilacinquecento coulomb.",
  "Le leggi di Faraday dicono che la massa prodotta in elettrolisi è proporzionale alla carica passata; una mole di elettroni è una costante di Faraday.",
  "A cosa è proporzionale la massa depositata secondo Faraday?", "alla carica elettrica passata", "al volume della cella", "alla temperatura", 2),
U("chem_sovratensione_l3", "Chimica — Elettrochimica", "Sovratensione elettrochimica", "efield",
  "La sovratensione è la tensione aggiuntiva, oltre il valore termodinamico, necessaria perché una reazione elettrodica avvenga a velocità apprezzabile. Dipende da cinetica dell'elettrodo, densità di corrente e materiale; è particolarmente alta per lo sviluppo di gas come l'idrogeno.",
  "La sovratensione è la tensione in più rispetto al valore teorico che serve per far procedere la reazione all'elettrodo, alta per i gas come l'idrogeno.",
  "Cos'è la sovratensione elettrochimica?", "la tensione extra oltre il valore termodinamico", "la carica totale passata", "la resistenza del ponte salino", 0),
U("chem_cella_concentrazione_l3", "Chimica — Elettrochimica", "Celle a concentrazione", "efield",
  "Una cella a concentrazione genera forza elettromotrice da due semicelle con lo stesso materiale ma diversa concentrazione di ioni. La corrente fluisce per eguagliare le concentrazioni, e la tensione si calcola con l'equazione di Nernst; all'equilibrio, a concentrazioni uguali, è nulla.",
  "Una cella a concentrazione ha due semicelle uguali ma a concentrazioni diverse: la tensione, data dall'equazione di Nernst, tende a pareggiarle e si annulla all'equilibrio.",
  "Cosa genera la forza elettromotrice in una cella a concentrazione?", "la differenza di concentrazione tra le semicelle", "due metalli diversi", "una fonte esterna", 1),
U("chem_corrosione_l3", "Chimica — Elettrochimica", "Corrosione elettrochimica", "efield",
  "La corrosione elettrochimica è un processo redox in cui un metallo si ossida in presenza di acqua e ossigeno, formando aree anodiche e catodiche. Nel ferro porta alla ruggine; si previene con protezione catodica, anodi sacrificali o rivestimenti che isolano la superficie.",
  "La corrosione elettrochimica ossida un metallo con acqua e ossigeno formando zone anodiche e catodiche; si previene con anodi sacrificali o rivestimenti.",
  "Come si può prevenire la corrosione elettrochimica?", "con protezione catodica o anodi sacrificali", "aumentando l'ossigeno", "immergendo in acido", 2),
U("chem_pile_combustibile_l3", "Chimica — Elettrochimica", "Pile a combustibile", "efield",
  "Una pila a combustibile converte in continuo energia chimica in elettrica facendo reagire un combustibile, spesso idrogeno, con ossigeno. All'anodo l'idrogeno si ossida, al catodo l'ossigeno si riduce, e il prodotto è acqua; l'efficienza è alta perché non passa da un ciclo termico.",
  "Una pila a combustibile fa reagire idrogeno e ossigeno producendo corrente e acqua; è efficiente perché non passa da un ciclo termico.",
  "Qual è il prodotto di una pila a combustibile a idrogeno?", "acqua", "anidride carbonica", "ammoniaca", 0),
U("chem_batteria_litio_l3", "Chimica — Elettrochimica", "Batteria agli ioni di litio", "lattice",
  "Nella batteria agli ioni di litio gli ioni litio migrano tra un catodo di ossido metallico litiato e un anodo di grafite attraverso un elettrolita, inserendosi nei materiali per intercalazione. È ricaricabile, con alta densità energetica e nessuna formazione di litio metallico in condizioni normali.",
  "Nella batteria agli ioni di litio gli ioni litio si spostano per intercalazione tra catodo di ossido e anodo di grafite; è ricaricabile e molto densa in energia.",
  "Come si muovono gli ioni litio nella batteria?", "per intercalazione tra catodo e anodo", "formando litio metallico", "restando fermi nell'elettrolita", 1),
U("chem_debye_huckel_l3", "Chimica — Chimica Fisica", "Equazione di Debye-Hückel", "efield",
  "L'equazione di Debye-Hückel descrive come le interazioni elettrostatiche tra ioni in soluzione diluita abbassino il coefficiente di attività. Nella forma limite il logaritmo del coefficiente è proporzionale alla carica al quadrato e alla radice della forza ionica.",
  "L'equazione di Debye-Hückel lega il coefficiente di attività di uno ione alla radice della forza ionica e alla sua carica al quadrato, in soluzioni diluite.",
  "Cosa descrive l'equazione di Debye-Hückel?", "il coefficiente di attività in funzione della forza ionica", "la velocità di reazione", "la pressione di vapore", 2),
U("chem_forza_ionica_l3", "Chimica — Chimica Fisica", "Forza ionica", "efield",
  "La forza ionica misura la concentrazione totale di carica in una soluzione: è metà della somma, per ogni ione, del prodotto della concentrazione per il quadrato della carica. Determina quanto le interazioni elettrostatiche influenzano i coefficienti di attività.",
  "La forza ionica è metà della somma delle concentrazioni per la carica al quadrato di ogni ione; misura la carica totale in soluzione.",
  "Come si calcola la forza ionica?", "metà della somma di concentrazione per carica al quadrato", "somma delle sole concentrazioni", "prodotto delle masse molari", 0),
U("chem_coefficiente_attivita_l3", "Chimica — Chimica Fisica", "Coefficiente di attività", "efield",
  "Il coefficiente di attività corregge la concentrazione per ottenere l'attività, cioè la concentrazione efficace in soluzioni non ideali. Nelle soluzioni diluite tende a uno, ma diminuisce all'aumentare della forza ionica per le interazioni tra gli ioni.",
  "Il coefficiente di attività trasforma la concentrazione in attività, cioè concentrazione efficace; vale circa uno in soluzioni molto diluite.",
  "A cosa tende il coefficiente di attività in soluzione molto diluita?", "a uno", "a zero", "all'infinito", 1),
U("chem_ione_comune_l3", "Chimica — Chimica Fisica", "Effetto dello ione comune", "pes3d",
  "L'effetto dello ione comune è la diminuzione della solubilità o della ionizzazione quando si aggiunge alla soluzione un ione già presente nell'equilibrio. Secondo il principio di Le Chatelier l'equilibrio si sposta per contrastare l'aumento di quello ione.",
  "L'effetto dello ione comune riduce la solubilità o la ionizzazione se si aggiunge uno ione già presente; l'equilibrio si sposta per contrastarlo.",
  "Cosa provoca l'aggiunta di uno ione comune a un equilibrio di solubilità?", "diminuisce la solubilità", "aumenta la solubilità", "non ha effetto", 2),
U("chem_kps_l3", "Chimica — Chimica Fisica", "Equilibri di solubilità e Kps", "lattice",
  "Il prodotto di solubilità Kps è la costante di equilibrio per la dissoluzione di un sale poco solubile, pari al prodotto delle concentrazioni ioniche elevate ai coefficienti stechiometrici. Confrontando il prodotto ionico con Kps si prevede se precipita o si scioglie altro sale.",
  "Il prodotto di solubilità Kps è la costante dell'equilibrio di dissoluzione di un sale poco solubile; confrontandolo col prodotto ionico si prevede la precipitazione.",
  "Cosa rappresenta il Kps?", "la costante di equilibrio di dissoluzione di un sale poco solubile", "la velocità di dissoluzione", "il pH della soluzione", 0),
U("chem_colloidi_l3", "Chimica — Chimica Fisica", "Colloidi", "micelle",
  "Un colloide è un sistema disperso con particelle tra circa un nanometro e un micrometro, intermedie tra soluzione e sospensione. Diffondono la luce dando l'effetto Tyndall e restano disperse grazie al moto browniano e a cariche superficiali che le tengono separate.",
  "Un colloide ha particelle intermedie tra soluzione e sospensione: diffondono la luce con l'effetto Tyndall e restano disperse per il moto browniano.",
  "Quale fenomeno ottico è tipico dei colloidi?", "l'effetto Tyndall", "la rifrazione totale", "la fosforescenza", 1),
U("chem_tensione_superficiale_l3", "Chimica — Chimica Fisica", "Tensione superficiale", "micelle",
  "La tensione superficiale è l'energia per unità di area necessaria ad aumentare la superficie di un liquido, dovuta alle forze coesive sbilanciate sugli strati superficiali. Spiega le gocce sferiche e la capillarità; i tensioattivi la abbassano accumulandosi all'interfaccia.",
  "La tensione superficiale è l'energia per aumentare la superficie di un liquido, dovuta alla coesione sbilanciata in superficie; i tensioattivi la abbassano.",
  "Cosa fanno i tensioattivi alla tensione superficiale?", "la abbassano", "la aumentano molto", "non la cambiano", 2),
U("chem_freundlich_l3", "Chimica — Chimica Fisica", "Isoterma di adsorbimento di Freundlich", "phase",
  "L'isoterma di Freundlich è una relazione empirica che lega la quantità adsorbita alla pressione o concentrazione elevata a un esponente minore di uno. Descrive bene l'adsorbimento su superfici eterogenee, ma non prevede una saturazione come fa l'isoterma di Langmuir.",
  "L'isoterma di Freundlich lega la quantità adsorbita alla concentrazione elevata a un esponente minore di uno; vale per superfici eterogenee senza saturazione netta.",
  "Cosa descrive l'isoterma di Freundlich?", "l'adsorbimento su superfici eterogenee", "la velocità di reazione", "la tensione superficiale", 0),
U("chem_potenziale_chimico_l3", "Chimica — Chimica Fisica", "Potenziale chimico", "phase",
  "Il potenziale chimico è l'energia libera molare parziale di una sostanza: indica come varia l'energia libera del sistema aggiungendo una mole di quel componente a temperatura, pressione e composizione fissate. Le sostanze fluiscono spontaneamente verso il potenziale chimico più basso.",
  "Il potenziale chimico è l'energia libera molare parziale di una sostanza; i componenti si spostano spontaneamente verso potenziale chimico più basso.",
  "Verso dove si spostano spontaneamente le sostanze?", "verso il potenziale chimico più basso", "verso quello più alto", "restano sempre ferme", 1),
U("chem_fugacita_l3", "Chimica — Chimica Fisica", "Fugacità", "gas",
  "La fugacità è una pressione efficace che sostituisce la pressione nelle equazioni dei gas reali per conservare le relazioni termodinamiche del gas ideale. Il rapporto tra fugacità e pressione è il coefficiente di fugacità, che tende a uno quando il gas si comporta idealmente.",
  "La fugacità è una pressione efficace per i gas reali; il suo rapporto con la pressione, il coefficiente di fugacità, vale uno nel gas ideale.",
  "Cos'è la fugacità?", "una pressione efficace per i gas reali", "il volume molare", "una costante di equilibrio", 2),
U("chem_pourbaix_l3", "Chimica — Elettrochimica", "Diagramma di Pourbaix", "phase",
  "Il diagramma di Pourbaix traccia il potenziale elettrochimico in funzione del pH e mostra le regioni di stabilità delle specie di un elemento in acqua: zone di immunità, corrosione e passivazione. È uno strumento chiave per prevedere il comportamento alla corrosione dei metalli.",
  "Il diagramma di Pourbaix mette il potenziale contro il pH e mostra dove un metallo è immune, si corrode o si passiva; serve per prevedere la corrosione.",
  "Quali assi ha un diagramma di Pourbaix?", "potenziale contro pH", "pressione contro volume", "tempo contro concentrazione", 0),
U("chem_hess_legame_l3", "Chimica — Chimica Fisica", "Entalpie di legame e legge di Hess", "pes3d",
  "La legge di Hess afferma che l'entalpia di una reazione dipende solo dagli stati iniziale e finale, non dal cammino. Permette di stimare l'entalpia di reazione dalle entalpie di legame, sottraendo l'energia spesa a rompere i legami da quella liberata nel formarli.",
  "La legge di Hess dice che l'entalpia di reazione dipende solo da stato iniziale e finale; dalle entalpie di legame si stima come rotti meno formati.",
  "Cosa afferma la legge di Hess?", "l'entalpia dipende solo dallo stato iniziale e finale", "dipende dal cammino seguito", "è sempre nulla", 1),
U("chem_entropia_reazione_l3", "Chimica — Chimica Fisica", "Entropia di reazione", "pes3d",
  "L'entropia di reazione è la differenza tra l'entropia dei prodotti e quella dei reagenti e misura la variazione di disordine. Aumenta quando crescono il numero di molecole gassose o i gradi di libertà; è positiva, ad esempio, quando un solido genera un gas.",
  "L'entropia di reazione è prodotti meno reagenti e misura la variazione di disordine; cresce quando aumentano le molecole di gas.",
  "Quando l'entropia di reazione tende ad aumentare?", "quando cresce il numero di molecole gassose", "quando un gas diventa solido", "quando nulla cambia", 2),
U("chem_deltag_lnk_l3", "Chimica — Chimica Fisica", "Relazione ΔG = −RT ln K", "pes3d",
  "La relazione delta G standard uguale a meno erre ti per logaritmo naturale di kappa lega l'energia libera standard di reazione alla costante di equilibrio. Un delta G standard negativo dà kappa maggiore di uno, cioè equilibrio spostato verso i prodotti; positivo lo sposta verso i reagenti.",
  "La relazione delta G standard uguale meno erre ti logaritmo di kappa lega l'energia libera all'equilibrio: delta G negativo dà kappa maggiore di uno, verso i prodotti.",
  "Cosa implica un delta G standard negativo?", "una costante K maggiore di uno, prodotti favoriti", "una K minore di uno", "nessun equilibrio possibile", 0),

    // ---- lotto3-fisica.js ----
// Meccanica
    U("fis_proiettile_resistenza_l3", "Fisica — Meccanica", "Moto del proiettile con resistenza dell'aria", "projectile",
      "Con l'attrito dell'aria la traiettoria non è più una parabola simmetrica: la resistenza, spesso proporzionale alla velocità o al suo quadrato, accorcia la gittata e rende la discesa più ripida della salita, finché si raggiunge una velocità limite.",
      "Con la resistenza dell'aria la traiettoria non è più una parabola: la gittata si accorcia e il corpo tende a una velocità limite.",
      "Come cambia la traiettoria di un proiettile con la resistenza dell'aria?", "non è più una parabola simmetrica", "resta una parabola perfetta", "diventa una retta", 0),
    U("fis_forza_centripeta_l3", "Fisica — Meccanica", "Forza centripeta", "kepler",
      "La forza centripeta è la forza netta diretta verso il centro che mantiene un corpo su una traiettoria circolare: vale F = m v² / r, cioè massa per velocità al quadrato diviso il raggio. Non è una forza nuova, ma il risultante di forze reali.",
      "La forza centripeta punta verso il centro e vale emme v al quadrato diviso erre: tiene il corpo sulla traiettoria circolare.",
      "Quanto vale la forza centripeta?", "m v² / r", "m g h", "½ m v²", 1),
    U("fis_curva_sopraelevata_l3", "Fisica — Meccanica", "Curva sopraelevata", "projectile",
      "In una curva sopraelevata l'inclinazione della strada fa sì che la componente della reazione normale fornisca la forza centripeta. Esiste una velocità di progetto per cui non serve attrito: tangente di teta uguale v² diviso g per r.",
      "Nella curva sopraelevata l'inclinazione dà la forza centripeta: alla velocità di progetto tangente di teta uguale v al quadrato su gi erre.",
      "Cosa fornisce la forza centripeta in una curva sopraelevata ideale?", "la componente della reazione normale", "solo l'attrito dei pneumatici", "la forza peso", 2),
    U("fis_coriolis_l3", "Fisica — Meccanica", "Forza di Coriolis", "galaxy",
      "In un sistema di riferimento rotante compare la forza apparente di Coriolis, F = −2m ω × v, perpendicolare alla velocità. Devia verso destra nell'emisfero nord e spiega la rotazione dei cicloni e la deviazione dei venti e delle correnti.",
      "Nei sistemi rotanti appare la forza di Coriolis, pari a meno due emme omega vettor v: devia i corpi in moto e fa ruotare i cicloni.",
      "La forza di Coriolis agisce in che direzione rispetto alla velocità?", "perpendicolare alla velocità", "parallela alla velocità", "opposta alla gravità", 0),
    U("fis_riferimenti_rotanti_l3", "Fisica — Meccanica", "Sistemi di riferimento rotanti", "torus",
      "In un riferimento rotante, non inerziale, compaiono forze apparenti: la forza centrifuga diretta verso l'esterno e la forza di Coriolis dipendente dalla velocità. Permettono di usare le leggi di Newton anche in sistemi che ruotano.",
      "Nei riferimenti rotanti nascono forze apparenti: la centrifuga verso l'esterno e la forza di Coriolis che dipende dalla velocità.",
      "Quali forze apparenti compaiono in un riferimento rotante?", "centrifuga e di Coriolis", "solo la gravità", "nessuna forza", 1),
    U("fis_tensore_inerzia_l3", "Fisica — Meccanica", "Tensore d'inerzia", "platonic",
      "Il tensore d'inerzia è una matrice tre per tre che lega il momento angolare alla velocità angolare in un corpo rigido. I suoi autovalori sono i momenti principali d'inerzia e gli autovettori gli assi principali attorno a cui la rotazione è stabile.",
      "Il tensore d'inerzia è una matrice che collega momento angolare e velocità angolare: i suoi assi principali danno le rotazioni stabili.",
      "Che cosa descrive il tensore d'inerzia?", "il legame tra momento angolare e velocità angolare", "il legame tra forza e accelerazione", "l'energia cinetica traslazionale", 2),
    U("fis_huygens_steiner_l3", "Fisica — Meccanica", "Teorema di Huygens-Steiner", "pendulum",
      "Il teorema degli assi paralleli, o di Huygens-Steiner, dà il momento d'inerzia rispetto a un asse parallelo a quello baricentrico: I = I_cm + m d², dove d è la distanza tra i due assi. Il momento è minimo rispetto al baricentro.",
      "Il teorema di Huygens-Steiner dice che I uguale I del centro di massa più emme di al quadrato, con di la distanza tra gli assi.",
      "Come si esprime il teorema degli assi paralleli?", "I = I_cm + m d²", "I = m v²", "I = I_cm − m d²", 0),
    U("fis_precessione_giroscopio_l3", "Fisica — Meccanica", "Precessione del giroscopio", "torus",
      "Un giroscopio in rotazione soggetto a un momento torcente non cade ma precede: l'asse descrive un cono. La velocità di precessione vale Ω = τ / (I ω), cioè momento torcente diviso il momento angolare di spin.",
      "Il giroscopio non cade ma precede: la velocità di precessione è omega grande uguale tau diviso I omega.",
      "Cosa fa l'asse di un giroscopio soggetto a un momento torcente?", "precede descrivendo un cono", "cade subito verticalmente", "resta immobile", 1),
    U("fis_rotolamento_puro_l3", "Fisica — Meccanica", "Rotolamento puro", "torus",
      "Nel rotolamento puro il punto di contatto è istantaneamente fermo: non c'è strisciamento e vale v = ω r, cioè velocità del centro uguale velocità angolare per raggio. L'energia cinetica è somma di traslazione e rotazione.",
      "Nel rotolamento puro non c'è strisciamento: la velocità del centro è omega per erre e l'energia è traslazione più rotazione.",
      "Quale relazione vale nel rotolamento puro?", "v = ω r", "v = ω / r", "v = ω r²", 2),
    U("fis_urti_elastici_2d_l3", "Fisica — Meccanica", "Urti elastici in due dimensioni", "packing",
      "Negli urti elastici in due dimensioni si conservano sia la quantità di moto, vettoriale su entrambi gli assi, sia l'energia cinetica. Per masse uguali con un bersaglio fermo i due corpi si allontanano a novanta gradi l'uno dall'altro.",
      "Negli urti elastici in due dimensioni si conservano quantità di moto ed energia cinetica: con masse uguali gli angoli finali sommano novanta gradi.",
      "Cosa si conserva in un urto elastico bidimensionale?", "quantità di moto ed energia cinetica", "solo l'energia cinetica", "solo la massa", 0),
    U("fis_centro_di_massa_l3", "Fisica — Meccanica", "Centro di massa", "platonic",
      "Il centro di massa è il punto medio pesato sulle masse di un sistema: la sua posizione è la somma di m_i r_i divisa per la massa totale. Si muove come se tutte le forze esterne agissero su di esso, seguendo la seconda legge di Newton.",
      "Il centro di massa è la media delle posizioni pesata sulle masse e si muove come se tutta la massa fosse concentrata lì.",
      "Come si muove il centro di massa di un sistema?", "come se tutte le forze esterne agissero su di esso", "sempre a velocità costante zero", "in direzione opposta alle forze", 1),
    U("fis_massa_ridotta_l3", "Fisica — Meccanica", "Massa ridotta", "kepler",
      "Nel problema a due corpi legati da una forza interna il moto relativo equivale a quello di un'unica particella di massa ridotta μ = m1 m2 / (m1 + m2). Semplifica orbite e vibrazioni molecolari a un problema a un corpo.",
      "La massa ridotta è emme uno per emme due diviso la loro somma: riduce il problema a due corpi a uno solo.",
      "Quanto vale la massa ridotta di due corpi?", "m1 m2 / (m1 + m2)", "m1 + m2", "(m1 + m2) / 2", 2),
    U("fis_meccanica_lagrangiana_l3", "Fisica — Meccanica", "Meccanica lagrangiana", "pendulum",
      "La meccanica lagrangiana descrive il moto tramite la lagrangiana L = T − V, differenza tra energia cinetica e potenziale. Le equazioni di Eulero-Lagrange danno le equazioni del moto usando coordinate generalizzate, anche con vincoli.",
      "Nella meccanica lagrangiana la lagrangiana è elle uguale ti meno vu, cioè cinetica meno potenziale, e le equazioni di Eulero-Lagrange danno il moto.",
      "Come è definita la lagrangiana?", "L = T − V", "L = T + V", "L = V − T", 0),
    U("fis_meccanica_hamiltoniana_l3", "Fisica — Meccanica", "Meccanica hamiltoniana", "phase",
      "La meccanica hamiltoniana usa coordinate e momenti coniugati: l'hamiltoniana H, spesso l'energia totale T + V, genera il moto tramite le equazioni di Hamilton, due equazioni del primo ordine per posizione e momento.",
      "Nella meccanica hamiltoniana l'hamiltoniana acca è di solito l'energia totale e genera il moto con le equazioni di Hamilton.",
      "Cosa rappresenta di solito l'hamiltoniana H?", "l'energia totale del sistema", "solo l'energia potenziale", "la differenza T − V", 1),
    U("fis_minima_azione_l3", "Fisica — Meccanica", "Principio di minima azione", "catenoid",
      "Il principio di minima azione afferma che il moto reale rende stazionaria l'azione S, l'integrale nel tempo della lagrangiana. Tra tutte le traiettorie possibili la natura sceglie quella per cui S non varia al primo ordine.",
      "Il principio di minima azione dice che la natura rende stazionaria l'azione esse, integrale nel tempo della lagrangiana.",
      "Cosa rende stazionaria il moto reale secondo il principio di minima azione?", "l'azione S", "solo l'energia cinetica", "la quantità di moto", 2),
    U("fis_teorema_noether_l3", "Fisica — Meccanica", "Teorema di Noether", "rose",
      "Il teorema di Noether collega ogni simmetria continua a una legge di conservazione: l'invarianza per traslazioni temporali dà l'energia, quella per traslazioni spaziali la quantità di moto, quella per rotazioni il momento angolare.",
      "Il teorema di Noether lega ogni simmetria continua a una quantità conservata: tempo dà energia, spazio quantità di moto, rotazione momento angolare.",
      "Cosa associa il teorema di Noether a ogni simmetria continua?", "una legge di conservazione", "una forza apparente", "una rottura di simmetria", 0),
    U("fis_modi_normali_l3", "Fisica — Meccanica", "Modi normali di vibrazione", "standing",
      "I modi normali sono le vibrazioni in cui tutte le parti del sistema oscillano con la stessa frequenza e fase fissa. Un moto qualsiasi è combinazione lineare dei modi normali, ciascuno con la propria frequenza propria.",
      "I modi normali sono oscillazioni in cui tutto il sistema vibra alla stessa frequenza: ogni moto è una somma di modi normali.",
      "Cosa caratterizza un modo normale di vibrazione?", "tutte le parti oscillano alla stessa frequenza", "ogni parte ha una frequenza diversa", "non c'è oscillazione", 1),
    U("fis_oscillatori_accoppiati_l3", "Fisica — Meccanica", "Oscillatori accoppiati", "pendulum",
      "Due oscillatori collegati da una molla si scambiano energia: il sistema ha modi normali, uno simmetrico e uno antisimmetrico, con frequenze diverse. La sovrapposizione dei modi produce battimenti nello scambio di energia.",
      "Due oscillatori accoppiati si scambiano energia e hanno due modi normali, simmetrico e antisimmetrico, con frequenze diverse.",
      "Cosa accade a due oscillatori accoppiati?", "si scambiano energia tramite i modi normali", "restano sempre indipendenti", "si fermano subito", 2),
    U("fis_oscillazioni_smorzate_l3", "Fisica — Meccanica", "Oscillazioni smorzate", "pendulum",
      "In un oscillatore smorzato l'attrito dissipa energia e l'ampiezza decade esponenzialmente. Secondo lo smorzamento il moto è sottosmorzato con oscillazioni che si attenuano, critico o sovrasmorzato senza oscillare.",
      "Nelle oscillazioni smorzate l'attrito fa decadere l'ampiezza nel tempo: il moto può essere sottosmorzato, critico o sovrasmorzato.",
      "Come decade l'ampiezza in un'oscillazione smorzata?", "esponenzialmente nel tempo", "linearmente nel tempo", "resta costante", 0),
    U("fis_risonanza_fattore_q_l3", "Fisica — Meccanica", "Risonanza e fattore Q", "pendulum",
      "La risonanza si ha quando la frequenza forzante è vicina a quella propria: l'ampiezza raggiunge il massimo. Il fattore di qualità Q misura quanto è stretto il picco e quanto lentamente l'energia si dissipa; Q alto significa risonanza acuta.",
      "La risonanza avviene quando la forzante è vicina alla frequenza propria: il fattore Q alto indica un picco stretto e poca dissipazione.",
      "Cosa misura il fattore di qualità Q?", "quanto è acuta la risonanza", "la massa dell'oscillatore", "la lunghezza della molla", 1),
    U("fis_pendolo_non_lineare_l3", "Fisica — Meccanica", "Pendolo non lineare", "pendulum",
      "Per ampiezze grandi il pendolo non è più armonico: la forza di richiamo dipende dal seno dell'angolo, non dall'angolo. Il periodo aumenta con l'ampiezza e la soluzione esatta richiede integrali ellittici.",
      "Il pendolo non lineare, a grandi ampiezze, ha una forza che dipende dal seno dell'angolo: il periodo cresce con l'ampiezza.",
      "Cosa accade al periodo di un pendolo a grande ampiezza?", "aumenta con l'ampiezza", "resta sempre costante", "diventa nullo", 2),
    U("fis_spazio_delle_fasi_l3", "Fisica — Meccanica", "Spazio delle fasi", "phase",
      "Lo spazio delle fasi rappresenta lo stato di un sistema con posizione e quantità di moto come coordinate. Ogni stato è un punto e l'evoluzione è una traiettoria; per un oscillatore è un'ellisse chiusa, per sistemi caotici si intreccia.",
      "Lo spazio delle fasi ha come assi posizione e quantità di moto: l'oscillatore armonico vi disegna un'ellisse chiusa.",
      "Quali sono gli assi tipici dello spazio delle fasi?", "posizione e quantità di moto", "tempo e temperatura", "massa ed energia", 0),
    // Onde
    U("fis_onde_stazionarie_corda_l3", "Fisica — Onde", "Onde stazionarie su una corda", "standing",
      "Un'onda stazionaria nasce dalla sovrapposizione di due onde uguali in versi opposti: si formano nodi fermi e ventri di massima ampiezza. Su una corda fissa agli estremi sono permesse solo lunghezze d'onda lambda uguale due elle su enne.",
      "L'onda stazionaria ha nodi fermi e ventri: su una corda vincolata sono permesse solo le lunghezze lambda uguale due elle su enne.",
      "Cosa sono i nodi di un'onda stazionaria?", "i punti sempre fermi", "i punti di massima oscillazione", "i punti più veloci", 1),
    U("fis_battimenti_l3", "Fisica — Onde", "Battimenti", "wave3d",
      "Due onde di frequenze vicine si sommano producendo battimenti: l'ampiezza risultante pulsa lentamente. La frequenza dei battimenti è la differenza delle due frequenze, modulo di f1 meno f2, e si sente come un volume che va e viene.",
      "I battimenti nascono da due frequenze vicine: l'ampiezza pulsa con frequenza pari alla differenza, effe uno meno effe due.",
      "Quanto vale la frequenza dei battimenti?", "la differenza delle due frequenze", "la somma delle due frequenze", "la media delle due frequenze", 2),
    U("fis_cono_di_mach_l3", "Fisica — Onde", "Onde d'urto e cono di Mach", "doppler",
      "Quando una sorgente supera la velocità del suono i fronti d'onda si sovrappongono in un cono di Mach. Il semiangolo soddisfa seno di teta uguale uno su M, dove M è il numero di Mach; il fronte è l'onda d'urto che produce il bang sonico.",
      "Oltre la velocità del suono si forma il cono di Mach: il seno del semiangolo è uno su emme, il numero di Mach.",
      "Da cosa dipende il semiangolo del cono di Mach?", "dal numero di Mach", "dalla temperatura del suolo", "dalla massa della sorgente", 0),
    U("fis_velocita_gruppo_fase_l3", "Fisica — Onde", "Velocità di gruppo e di fase", "wave3d",
      "La velocità di fase è quella delle singole creste, omega su k; la velocità di gruppo, d omega su d k, è quella dell'inviluppo del pacchetto e trasporta energia e informazione. In un mezzo dispersivo le due velocità differiscono.",
      "La velocità di fase è omega su kappa, quella di gruppo è di omega su di kappa: la seconda trasporta l'energia del pacchetto.",
      "Quale velocità trasporta l'energia di un pacchetto d'onda?", "la velocità di gruppo", "la velocità di fase", "la velocità della luce sempre", 1),
    // Ottica
    U("fis_dispersione_luce_l3", "Fisica — Ottica", "Dispersione della luce", "spectrum3d",
      "La dispersione è la dipendenza dell'indice di rifrazione dalla frequenza: la luce blu rallenta più della rossa e devia di più. Per questo un prisma scompone la luce bianca nei colori dello spettro.",
      "La dispersione fa dipendere l'indice di rifrazione dalla frequenza: nel prisma il blu devia più del rosso e nasce lo spettro.",
      "Perché un prisma scompone la luce bianca?", "l'indice di rifrazione dipende dalla frequenza", "il vetro assorbe solo il rosso", "la luce accelera nel vetro", 2),
    U("fis_lamine_sottili_l3", "Fisica — Ottica", "Interferenza su lamine sottili", "interf",
      "In una lamina sottile la luce riflessa dalle due superfici interferisce: la differenza di cammino e lo sfasamento di pi alla riflessione su un mezzo più denso determinano colori vivaci, come nelle bolle di sapone e nelle macchie d'olio.",
      "Nelle lamine sottili la luce riflessa dalle due facce interferisce: nascono i colori delle bolle di sapone e delle macchie d'olio.",
      "Cosa causa i colori di una bolla di sapone?", "l'interferenza nella lamina sottile", "l'assorbimento del sapone", "la diffrazione del vetro", 0),
    U("fis_anelli_di_newton_l3", "Fisica — Ottica", "Anelli di Newton", "interf",
      "Gli anelli di Newton sono frange circolari di interferenza prodotte dal sottile strato d'aria tra una lente convessa e una lastra piana. Il raggio dell'anello scuro di ordine n cresce come la radice di n.",
      "Gli anelli di Newton sono frange circolari dovute all'aria tra lente e lastra: il raggio cresce come la radice dell'ordine.",
      "Cosa produce gli anelli di Newton?", "l'interferenza nello strato d'aria tra lente e lastra", "la riflessione totale nella lente", "la dispersione del vetro", 1),
    U("fis_michelson_l3", "Fisica — Ottica", "Interferometro di Michelson", "interf",
      "L'interferometro di Michelson divide un fascio in due bracci perpendicolari e li ricombina: lo spostamento di uno specchio di mezza lunghezza d'onda sposta le frange di un ordine. Misura distanze con precisione frazionaria di lambda.",
      "L'interferometro di Michelson divide la luce in due bracci e la ricombina: muovendo uno specchio di mezza lambda le frange scorrono di un ordine.",
      "Cosa misura con grande precisione l'interferometro di Michelson?", "spostamenti pari a frazioni di lunghezza d'onda", "la temperatura della luce", "la massa dello specchio", 2),
    U("fis_potere_risolutivo_reticolo_l3", "Fisica — Ottica", "Potere risolutivo di un reticolo", "interf",
      "Il potere risolutivo di un reticolo misura la capacità di separare due righe spettrali vicine e vale R = lambda su delta lambda = N m, prodotto del numero di fenditure illuminate N per l'ordine di diffrazione m. Più righe, maggiore risoluzione.",
      "Il potere risolutivo di un reticolo è lambda su delta lambda, uguale a enne per emme: numero di fenditure per ordine.",
      "Da cosa dipende il potere risolutivo di un reticolo?", "dal numero di fenditure e dall'ordine", "solo dalla larghezza del reticolo", "dalla potenza della sorgente", 0),
    U("fis_criterio_rayleigh_l3", "Fisica — Ottica", "Criterio di Rayleigh", "interf",
      "Il criterio di Rayleigh stabilisce il limite di risoluzione: due sorgenti sono appena distinguibili quando il massimo centrale di diffrazione dell'una cade sul primo minimo dell'altra. L'angolo minimo vale circa uno virgola ventidue lambda su D.",
      "Per il criterio di Rayleigh l'angolo minimo risolvibile è circa uno virgola ventidue lambda su di, con di il diametro dell'apertura.",
      "Cosa stabilisce il criterio di Rayleigh?", "il limite di risoluzione per diffrazione", "l'angolo di riflessione totale", "la polarizzazione della luce", 1),
    U("fis_angolo_brewster_l3", "Fisica — Ottica", "Angolo di Brewster", "dipole",
      "All'angolo di Brewster la luce riflessa è completamente polarizzata nel piano perpendicolare al piano di incidenza, perché raggio riflesso e rifratto sono a novanta gradi. Vale tangente di teta uguale n2 su n1, rapporto degli indici.",
      "All'angolo di Brewster la luce riflessa è totalmente polarizzata: la tangente dell'angolo è il rapporto degli indici, enne due su enne uno.",
      "Cosa accade alla luce riflessa all'angolo di Brewster?", "è completamente polarizzata", "è completamente assorbita", "subisce riflessione totale", 2),
    U("fis_legge_di_malus_l3", "Fisica — Ottica", "Legge di Malus", "dipole",
      "La legge di Malus dà l'intensità trasmessa da un polarizzatore: I = I0 cos² teta, dove teta è l'angolo tra la polarizzazione della luce e l'asse del filtro. Con assi incrociati a novanta gradi la trasmissione è nulla.",
      "La legge di Malus dice che l'intensità trasmessa è i zero per coseno quadrato di teta, l'angolo tra luce e asse del polarizzatore.",
      "Come varia l'intensità secondo la legge di Malus?", "come il coseno al quadrato dell'angolo", "come il seno dell'angolo", "linearmente con l'angolo", 0),
    U("fis_birifrangenza_l3", "Fisica — Ottica", "Birifrangenza", "wave3d",
      "In un cristallo birifrangente l'indice di rifrazione dipende dalla polarizzazione e dalla direzione: un raggio si divide in raggio ordinario e straordinario con velocità diverse. È alla base di lamine di ritardo e filtri polarizzatori.",
      "Nella birifrangenza il cristallo ha due indici: un raggio si sdoppia in ordinario e straordinario con velocità diverse.",
      "Cosa accade a un raggio in un cristallo birifrangente?", "si divide in raggio ordinario e straordinario", "viene completamente assorbito", "non cambia direzione", 1),
    U("fis_fibre_ottiche_l3", "Fisica — Ottica", "Fibre ottiche e riflessione totale", "helicoid",
      "Le fibre ottiche guidano la luce per riflessione interna totale: quando l'angolo supera quello critico, seno di teta critico uguale n2 su n1, tutta la luce resta nel nucleo più denso. Così il segnale viaggia su lunghe distanze con poche perdite.",
      "Le fibre ottiche sfruttano la riflessione totale: oltre l'angolo critico la luce resta intrappolata nel nucleo e viaggia lontano.",
      "Su quale fenomeno si basano le fibre ottiche?", "la riflessione interna totale", "la diffrazione della luce", "l'effetto fotoelettrico", 2),
    U("fis_principio_di_fermat_l3", "Fisica — Ottica", "Principio di Fermat", "wave3d",
      "Il principio di Fermat afferma che la luce segue il cammino per cui il tempo di percorrenza è stazionario, di solito minimo. Da esso si ricavano la legge della riflessione e la legge di Snell della rifrazione.",
      "Il principio di Fermat dice che la luce segue il cammino di tempo stazionario: da qui nascono riflessione e legge di Snell.",
      "Cosa rende stazionario il cammino della luce secondo Fermat?", "il tempo di percorrenza", "la distanza percorsa sempre", "l'energia trasportata", 0),
    // Termodinamica
    U("fis_ciclo_carnot_l3", "Fisica — Termodinamica", "Ciclo di Carnot", "gas",
      "Il ciclo di Carnot è il ciclo ideale reversibile tra due sorgenti: due trasformazioni isoterme e due adiabatiche. Ha il rendimento massimo possibile, eta uguale uno meno T fredda su T calda, che dipende solo dalle temperature assolute.",
      "Il ciclo di Carnot ha rendimento massimo uno meno ti fredda su ti calda, con le temperature in kelvin: due isoterme e due adiabatiche.",
      "Da cosa dipende il rendimento del ciclo di Carnot?", "solo dalle due temperature assolute", "dal tipo di gas usato", "dalla velocità del ciclo", 1),
    U("fis_ciclo_otto_l3", "Fisica — Termodinamica", "Ciclo Otto", "gas",
      "Il ciclo Otto modella il motore a benzina: due adiabatiche e due trasformazioni a volume costante. Il rendimento dipende dal rapporto di compressione r: eta uguale uno meno r elevato a uno meno gamma, con gamma rapporto dei calori specifici.",
      "Il ciclo Otto descrive il motore a benzina: il rendimento cresce col rapporto di compressione erre, uno meno erre alla uno meno gamma.",
      "Da cosa dipende il rendimento del ciclo Otto?", "dal rapporto di compressione", "dalla cilindrata totale", "dalla temperatura esterna", 2),
    U("fis_ciclo_diesel_l3", "Fisica — Termodinamica", "Ciclo Diesel", "gas",
      "Il ciclo Diesel modella il motore ad accensione per compressione: la combustione avviene a pressione costante anziché a volume costante. Ha compressioni più alte dell'Otto e il rendimento dipende dai rapporti di compressione e di taglio.",
      "Il ciclo Diesel brucia a pressione costante e usa alti rapporti di compressione: per questo il motore diesel è efficiente.",
      "Come avviene la combustione nel ciclo Diesel ideale?", "a pressione costante", "a volume costante", "a temperatura costante", 0),
    U("fis_frigorifero_cop_l3", "Fisica — Termodinamica", "Frigorifero e coefficiente di prestazione", "gas",
      "Un frigorifero trasferisce calore dal freddo al caldo usando lavoro. L'efficienza è il coefficiente di prestazione COP uguale Q freddo su L, cioè calore estratto diviso lavoro speso; è tanto maggiore quanto più vicine sono le temperature.",
      "Il frigorifero sposta calore dal freddo al caldo con lavoro: il coefficiente di prestazione è calore estratto diviso lavoro.",
      "Cosa esprime il coefficiente di prestazione di un frigorifero?", "calore estratto diviso lavoro speso", "lavoro diviso calore ceduto", "temperatura diviso pressione", 1),
    U("fis_relazioni_maxwell_termo_l3", "Fisica — Termodinamica", "Relazioni di Maxwell in termodinamica", "mathsurf",
      "Le relazioni di Maxwell collegano le derivate parziali di pressione, volume, temperatura ed entropia. Derivano dall'uguaglianza delle derivate seconde miste dei potenziali termodinamici e permettono di calcolare grandezze difficili da misurare.",
      "Le relazioni di Maxwell legano le derivate di pressione, volume, temperatura ed entropia, dall'uguaglianza delle derivate seconde dei potenziali.",
      "Da cosa derivano le relazioni di Maxwell in termodinamica?", "dall'uguaglianza delle derivate seconde miste", "dalla legge di Ohm", "dal primo principio soltanto", 2),
    U("fis_disuguaglianza_clausius_l3", "Fisica — Termodinamica", "Disuguaglianza di Clausius", "gas",
      "La disuguaglianza di Clausius afferma che per un ciclo l'integrale di dQ su T è minore o uguale a zero: vale zero per cicli reversibili e negativo per quelli irreversibili. È la base della definizione di entropia e del secondo principio.",
      "La disuguaglianza di Clausius dice che l'integrale ciclico di di qu su ti è minore o uguale a zero, nullo solo se reversibile.",
      "Quando l'integrale ciclico di dQ su T vale zero?", "quando il ciclo è reversibile", "quando il ciclo è irreversibile", "mai, è sempre positivo", 0),
    U("fis_terzo_principio_l3", "Fisica — Termodinamica", "Terzo principio della termodinamica", "gas",
      "Il terzo principio afferma che l'entropia di un sistema tende a un valore minimo, nullo per un cristallo perfetto, quando la temperatura tende allo zero assoluto. Lo zero assoluto non è raggiungibile in un numero finito di passi.",
      "Il terzo principio dice che avvicinandosi allo zero assoluto l'entropia tende al minimo e lo zero assoluto non è raggiungibile.",
      "Cosa afferma il terzo principio della termodinamica?", "l'entropia tende a un minimo allo zero assoluto", "l'energia si annulla a zero kelvin", "il calore è sempre conservato", 1),
    U("fis_van_der_waals_l3", "Fisica — Termodinamica", "Gas reale di Van der Waals", "gas",
      "L'equazione di Van der Waals corregge quella dei gas perfetti con due termini: a tiene conto dell'attrazione tra molecole, b del volume proprio. Vale (P + a su V²)(V − b) = RT e descrive anche la transizione liquido-gas.",
      "Van der Waals corregge il gas perfetto: il termine a per l'attrazione, il termine bi per il volume delle molecole.",
      "Cosa correggono i termini a e b di Van der Waals?", "l'attrazione tra molecole e il loro volume", "la temperatura e la pressione esterne", "la massa e la carica", 2),
    U("fis_punto_critico_l3", "Fisica — Termodinamica", "Punto critico", "phase",
      "Il punto critico è il punto del diagramma di fase oltre il quale liquido e gas diventano indistinguibili: scompare il confine di fase. Al di sopra della temperatura critica non si può liquefare il gas per sola compressione.",
      "Al punto critico liquido e gas diventano indistinguibili: oltre la temperatura critica il gas non si liquefa comprimendolo.",
      "Cosa succede oltre il punto critico?", "liquido e gas diventano indistinguibili", "il liquido solidifica sempre", "il gas sparisce del tutto", 0),
    // Meccanica Statistica
    U("fis_equipartizione_l3", "Fisica — Meccanica Statistica", "Teorema di equipartizione dell'energia", "gas",
      "Il teorema di equipartizione assegna in media mezzo k_B T di energia a ciascun grado di libertà quadratico del sistema. Spiega i calori specifici dei gas: per un gas monoatomico l'energia interna è tre mezzi k_B T per molecola.",
      "Per l'equipartizione ogni grado di libertà quadratico ha in media mezzo kappa bi ti di energia: da qui i calori specifici dei gas.",
      "Quanta energia media assegna l'equipartizione a un grado di libertà quadratico?", "½ k_B T", "k_B T", "3 k_B T", 1),
    U("fis_modello_di_debye_l3", "Fisica — Meccanica Statistica", "Modello di Debye dei solidi", "lattice",
      "Il modello di Debye tratta le vibrazioni di un solido come onde elastiche quantizzate, i fononi, fino a una frequenza massima di Debye. Prevede che il calore specifico a basse temperature vada come T³, in accordo con gli esperimenti.",
      "Il modello di Debye descrive i fononi di un solido: a basse temperature il calore specifico va come ti al cubo.",
      "Come varia il calore specifico di Debye a basse temperature?", "come T³", "come T", "è costante", 2),
    U("fis_stefan_boltzmann_l3", "Fisica — Termodinamica", "Legge di Stefan-Boltzmann", "spectrum3d",
      "La legge di Stefan-Boltzmann dà la potenza irradiata da un corpo nero per unità di superficie: M = sigma T⁴, proporzionale alla quarta potenza della temperatura assoluta, con sigma costante di Stefan-Boltzmann. Spiega la luminosità delle stelle.",
      "La legge di Stefan-Boltzmann dice che la potenza irradiata va come sigma ti alla quarta: la quarta potenza della temperatura assoluta.",
      "Come dipende dalla temperatura la potenza irradiata da un corpo nero?", "dalla quarta potenza di T", "linearmente da T", "dal quadrato di T", 0),
    U("fis_legge_di_wien_l3", "Fisica — Termodinamica", "Legge dello spostamento di Wien", "spectrum3d",
      "La legge dello spostamento di Wien dice che la lunghezza d'onda di massima emissione di un corpo nero è inversamente proporzionale alla temperatura: lambda max per T è costante. Più un corpo è caldo, più il picco si sposta verso il blu.",
      "La legge di Wien dice che lambda del picco per ti è costante: più caldo è il corpo, più il picco si sposta verso il blu.",
      "Come varia la lunghezza d'onda di picco con la temperatura?", "diminuisce all'aumentare di T", "aumenta all'aumentare di T", "non dipende da T", 1),
    U("fis_bose_einstein_l3", "Fisica — Meccanica Statistica", "Statistica di Bose-Einstein", "gas",
      "La statistica di Bose-Einstein descrive particelle identiche a spin intero, i bosoni, che possono occupare lo stesso stato quantico in numero illimitato. A bassa temperatura porta alla condensazione di Bose-Einstein in un unico stato fondamentale.",
      "La statistica di Bose-Einstein vale per i bosoni, a spin intero: possono stare tutti nello stesso stato e a freddo condensano.",
      "Quale proprietà hanno i bosoni secondo Bose-Einstein?", "possono occupare lo stesso stato in molti", "uno solo per stato", "non hanno spin", 2),
    U("fis_fermi_dirac_l3", "Fisica — Meccanica Statistica", "Statistica di Fermi-Dirac", "gas",
      "La statistica di Fermi-Dirac descrive i fermioni, particelle a spin semintero come gli elettroni, soggetti al principio di esclusione di Pauli: al massimo uno per stato. A zero kelvin riempiono i livelli fino all'energia di Fermi.",
      "La statistica di Fermi-Dirac vale per i fermioni: uno solo per stato, e a zero kelvin riempiono i livelli fino all'energia di Fermi.",
      "Quanti fermioni possono occupare lo stesso stato quantico?", "al massimo uno", "un numero illimitato", "esattamente due sempre", 0),
    U("fis_funzione_di_partizione_l3", "Fisica — Meccanica Statistica", "Funzione di partizione", "gas",
      "La funzione di partizione Z è la somma su tutti gli stati di e elevato a meno energia su k_B T. Contiene tutta la termodinamica del sistema: da essa si ricavano energia media, entropia e pressione per derivazione.",
      "La funzione di partizione zeta somma e alla meno energia su kappa bi ti su tutti gli stati e da essa si ricava tutta la termodinamica.",
      "Cosa si può ricavare dalla funzione di partizione?", "tutte le grandezze termodinamiche", "solo la massa del sistema", "solo la carica elettrica", 1),
    U("fis_cammino_libero_medio_l3", "Fisica — Meccanica Statistica", "Cammino libero medio", "gas",
      "Il cammino libero medio è la distanza media che una molecola percorre tra due urti successivi. Vale lambda uguale uno su radice di due per n sigma, inverso del prodotto tra densità di molecole e sezione d'urto: aumenta se il gas è rarefatto.",
      "Il cammino libero medio è la distanza media tra due urti: è inversamente proporzionale a densità e sezione d'urto delle molecole.",
      "Cos'è il cammino libero medio?", "la distanza media tra due urti", "la velocità media delle molecole", "il volume del gas", 2),
    U("fis_conduzione_del_calore_l3", "Fisica — Termodinamica", "Conduzione del calore", "lattice",
      "La conduzione termica trasferisce calore senza spostamento di materia, dalle zone calde a quelle fredde. La legge di Fourier dice che il flusso è proporzionale al gradiente di temperatura: q uguale meno k per il gradiente di T, con k conducibilità.",
      "Nella conduzione il calore fluisce dal caldo al freddo: la legge di Fourier dice che il flusso è meno kappa per il gradiente di temperatura.",
      "A cosa è proporzionale il flusso di calore per conduzione?", "al gradiente di temperatura", "al quadrato della temperatura", "alla velocità del fluido", 0),
    // Elettromagnetismo
    U("fis_gauss_magnetismo_l3", "Fisica — Elettromagnetismo", "Legge di Gauss per il magnetismo", "dipole",
      "La legge di Gauss per il magnetismo afferma che il flusso del campo magnetico attraverso una superficie chiusa è sempre nullo: la divergenza di B è zero. Significa che non esistono monopoli magnetici e le linee di B sono sempre chiuse.",
      "La legge di Gauss per il magnetismo dice che la divergenza di bi è zero: non esistono monopoli e le linee di campo sono chiuse.",
      "Cosa implica che il flusso magnetico su una superficie chiusa sia nullo?", "non esistono monopoli magnetici", "il campo magnetico è nullo", "esiste una sola carica magnetica", 1),
    U("fis_ampere_maxwell_l3", "Fisica — Elettromagnetismo", "Legge di Ampère-Maxwell", "solenoid",
      "La legge di Ampère-Maxwell lega il campo magnetico alla corrente e alla variazione del campo elettrico: la circuitazione di B è mu zero volte la somma della corrente di conduzione e della corrente di spostamento. Completa le equazioni di Maxwell.",
      "La legge di Ampère-Maxwell dice che la circuitazione di bi dipende dalla corrente e dalla variazione del campo elettrico, la corrente di spostamento.",
      "Cosa aggiunse Maxwell alla legge di Ampère?", "la corrente di spostamento", "la forza di Lorentz", "il monopolo magnetico", 2),
    U("fis_corrente_di_spostamento_l3", "Fisica — Elettromagnetismo", "Corrente di spostamento", "efield",
      "La corrente di spostamento è il termine epsilon zero per la variazione del flusso elettrico introdotto da Maxwell: un campo elettrico variabile genera un campo magnetico come farebbe una corrente reale. Rende coerenti le equazioni e prevede le onde EM.",
      "La corrente di spostamento è epsilon zero per la variazione del flusso elettrico: un campo elettrico che cambia crea un campo magnetico.",
      "Cosa genera la corrente di spostamento?", "un campo elettrico variabile nel tempo", "una carica ferma", "un campo magnetico costante", 0),
    U("fis_vettore_di_poynting_l3", "Fisica — Elettromagnetismo", "Vettore di Poynting", "emwave",
      "Il vettore di Poynting S = E × B su mu zero descrive il flusso di energia trasportata da un campo elettromagnetico: ne dà direzione e verso di propagazione dell'energia e intensità pari alla potenza per unità di superficie.",
      "Il vettore di Poynting è e vettor bi diviso mu zero: indica direzione e intensità del flusso di energia dell'onda elettromagnetica.",
      "Cosa rappresenta il vettore di Poynting?", "il flusso di energia del campo elettromagnetico", "la carica totale", "il potenziale elettrico", 1),
    U("fis_pressione_di_radiazione_l3", "Fisica — Elettromagnetismo", "Pressione di radiazione", "emwave",
      "La luce trasporta quantità di moto e quindi esercita una pressione sulle superfici: la pressione di radiazione vale I su c se la luce è assorbita, il doppio se riflessa. Spiega le code delle comete e le vele solari.",
      "La pressione di radiazione è l'intensità su cci se la luce è assorbita, il doppio se riflessa: spinge le code delle comete.",
      "Quanto vale la pressione di radiazione su una superficie assorbente?", "I / c", "2 I / c", "I c²", 2),
    U("fis_radiazione_di_dipolo_l3", "Fisica — Elettromagnetismo", "Radiazione di dipolo", "dipole",
      "Una carica accelerata, come in un dipolo oscillante, irradia onde elettromagnetiche. La potenza cresce col quadrato dell'accelerazione e la radiazione è massima perpendicolarmente al dipolo e nulla lungo il suo asse.",
      "Un dipolo oscillante irradia onde: la potenza cresce col quadrato dell'accelerazione ed è massima perpendicolarmente all'asse.",
      "In quale direzione un dipolo oscillante irradia di più?", "perpendicolarmente al proprio asse", "lungo il proprio asse", "in modo uniforme ovunque", 0),
    U("fis_circuito_lc_l3", "Fisica — Elettromagnetismo", "Oscillazioni in un circuito LC", "solenoid",
      "In un circuito LC l'energia oscilla tra il condensatore, che immagazzina energia elettrica, e l'induttore, che immagazzina energia magnetica. Le oscillazioni hanno pulsazione omega uguale uno su radice di LC, senza smorzamento se non c'è resistenza.",
      "Nel circuito elle ci l'energia oscilla tra condensatore e induttore con pulsazione uno su radice di elle ci.",
      "Quanto vale la pulsazione di un circuito LC?", "1 / √(LC)", "√(LC)", "LC", 1),
    U("fis_impedenza_ac_l3", "Fisica — Elettromagnetismo", "Impedenza nei circuiti in corrente alternata", "phase",
      "In corrente alternata l'impedenza Z generalizza la resistenza: comprende resistenza e reattanze di induttori e condensatori. Il suo modulo lega tensione e corrente, mentre la fase indica lo sfasamento tra loro.",
      "L'impedenza zeta estende la resistenza alla corrente alternata: unisce resistenza e reattanze e introduce uno sfasamento tra tensione e corrente.",
      "Cosa generalizza l'impedenza in corrente alternata?", "la resistenza, includendo le reattanze", "solo la potenza media", "solo la frequenza", 2),
    U("fis_trasformatore_l3", "Fisica — Elettromagnetismo", "Il trasformatore", "solenoid",
      "Il trasformatore sfrutta l'induzione mutua tra due avvolgimenti su un nucleo di ferro per cambiare la tensione alternata. Il rapporto tra tensioni è pari al rapporto tra i numeri di spire: V2 su V1 uguale N2 su N1, mentre la potenza si conserva.",
      "Il trasformatore cambia la tensione alternata: il rapporto delle tensioni è il rapporto delle spire, enne due su enne uno, e la potenza si conserva.",
      "Da cosa dipende il rapporto di tensione in un trasformatore?", "dal rapporto tra il numero di spire", "dalla sezione del filo", "dalla frequenza della rete", 0),
    U("fis_effetto_pelle_l3", "Fisica — Elettromagnetismo", "Effetto pelle", "solenoid",
      "L'effetto pelle fa sì che in corrente alternata la corrente si concentri vicino alla superficie del conduttore. La profondità di penetrazione diminuisce all'aumentare della frequenza, aumentando la resistenza effettiva alle alte frequenze.",
      "L'effetto pelle concentra la corrente alternata sulla superficie del conduttore: più alta è la frequenza, minore è la profondità di penetrazione.",
      "Dove si concentra la corrente per l'effetto pelle?", "vicino alla superficie del conduttore", "al centro del conduttore", "in modo uniforme ovunque", 1),
    U("fis_materiali_magnetici_l3", "Fisica — Elettromagnetismo", "Materiali diamagnetici, paramagnetici e ferromagnetici", "dipole",
      "I materiali rispondono al campo magnetico in modi diversi: i diamagnetici lo respingono debolmente, i paramagnetici si allineano debolmente, i ferromagnetici si magnetizzano fortemente grazie ai domini e mantengono la magnetizzazione.",
      "I diamagnetici respingono il campo, i paramagnetici si allineano debolmente, i ferromagnetici si magnetizzano fortemente e restano magnetizzati.",
      "Quali materiali mantengono una forte magnetizzazione?", "i ferromagnetici", "i diamagnetici", "i paramagnetici", 2),
    U("fis_isteresi_magnetica_l3", "Fisica — Elettromagnetismo", "Isteresi magnetica", "dipole",
      "Nei ferromagnetici la magnetizzazione dipende dalla storia del campo applicato: il ciclo di isteresi mostra una magnetizzazione residua a campo nullo e un campo coercitivo per annullarla. L'area del ciclo misura l'energia dissipata per ciclo.",
      "L'isteresi magnetica è il ritardo della magnetizzazione rispetto al campo: resta una magnetizzazione residua e l'area del ciclo misura l'energia dissipata.",
      "Cosa misura l'area del ciclo di isteresi?", "l'energia dissipata per ciclo", "la velocità del campo", "la temperatura di Curie", 0),
    U("fis_effetto_hall_l3", "Fisica — Elettromagnetismo", "Effetto Hall", "efield",
      "L'effetto Hall nasce quando una corrente in un campo magnetico trasversale genera una tensione perpendicolare, perché la forza di Lorentz devia i portatori. Il segno della tensione rivela il tipo di carica dei portatori e misura il campo magnetico.",
      "L'effetto Hall produce una tensione trasversale quando corrente e campo magnetico sono incrociati: ne rivela il segno dei portatori di carica.",
      "Cosa rivela il segno della tensione di Hall?", "il tipo di carica dei portatori", "la temperatura del conduttore", "la frequenza della corrente", 1),
    U("fis_ciclotrone_l3", "Fisica — Elettromagnetismo", "Il ciclotrone", "solenoid",
      "Il ciclotrone accelera particelle cariche facendole spiralare in un campo magnetico tra due dee, con un campo elettrico alternato alla frequenza di ciclotrone q B su m, indipendente dalla velocità finché gli effetti relativistici sono trascurabili.",
      "Il ciclotrone accelera le particelle in spirale: la frequenza di ciclotrone è qu bi su emme e non dipende dalla velocità, se non è relativistica.",
      "Da cosa dipende la frequenza di ciclotrone non relativistica?", "da carica, campo e massa, non dalla velocità", "solo dalla velocità", "dal raggio dell'orbita", 2),
    U("fis_precessione_di_larmor_l3", "Fisica — Elettromagnetismo", "Precessione di Larmor", "dipole",
      "In un campo magnetico il momento magnetico di una particella precede attorno alla direzione del campo con la frequenza di Larmor omega uguale gamma B, proporzionale al campo tramite il rapporto giromagnetico. È il principio della risonanza magnetica.",
      "Nella precessione di Larmor il momento magnetico ruota attorno al campo con pulsazione gamma per bi: è alla base della risonanza magnetica.",
      "A cosa è proporzionale la frequenza di precessione di Larmor?", "al campo magnetico applicato", "alla massa della particella", "alla temperatura", 0),
    U("fis_radiazione_sincrotrone_l3", "Fisica — Elettromagnetismo", "Radiazione di sincrotrone", "emwave",
      "La radiazione di sincrotrone è emessa da cariche relativistiche che curvano in un campo magnetico. È intensa, collimata in avanti in un cono stretto e polarizzata, con uno spettro ampio: si usa nelle sorgenti di luce e si osserva nei getti cosmici.",
      "La radiazione di sincrotrone è emessa da cariche relativistiche che curvano in un campo magnetico: è collimata in avanti, intensa e polarizzata.",
      "Chi emette radiazione di sincrotrone?", "cariche relativistiche che curvano in un campo magnetico", "cariche ferme", "particelle neutre", 1),
    // Fisica Moderna e Quantistica
    U("fis_bohr_rydberg_l3", "Fisica — Fisica Moderna", "Modello di Bohr e formula di Rydberg", "bohr",
      "Nel modello di Bohr l'elettrone dell'idrogeno occupa orbite quantizzate con momento angolare multiplo di acca tagliato. I salti tra livelli emettono o assorbono fotoni; la formula di Rydberg dà le lunghezze d'onda delle righe spettrali.",
      "Nel modello di Bohr le orbite sono quantizzate e i salti emettono fotoni: la formula di Rydberg dà uno su lambda in funzione dei livelli.",
      "Cosa descrive la formula di Rydberg?", "le lunghezze d'onda delle righe dell'idrogeno", "la massa dell'elettrone", "il raggio del nucleo", 2),
    U("fis_franck_hertz_l3", "Fisica — Fisica Moderna", "Esperimento di Franck-Hertz", "bohr",
      "L'esperimento di Franck-Hertz dimostra la quantizzazione dei livelli energetici atomici: elettroni accelerati in un vapore perdono energia a scatti fissi, eccitando gli atomi solo quando hanno l'energia esatta. Conferma il modello di Bohr.",
      "L'esperimento di Franck-Hertz mostra che gli elettroni cedono energia a scatti fissi agli atomi: prova diretta dei livelli energetici quantizzati.",
      "Cosa dimostra l'esperimento di Franck-Hertz?", "la quantizzazione dei livelli energetici atomici", "l'esistenza del neutrone", "la dualità onda-corpuscolo", 0),
    U("fis_stern_gerlach_l3", "Fisica — Fisica Moderna", "Esperimento di Stern-Gerlach", "dipole",
      "L'esperimento di Stern-Gerlach invia atomi attraverso un campo magnetico disuniforme: il fascio si divide in due componenti discrete invece di spalmarsi. Dimostra la quantizzazione dello spin, che può assumere solo valori ben definiti.",
      "Nell'esperimento di Stern-Gerlach un fascio di atomi si divide in due in un campo disuniforme: prova la quantizzazione dello spin.",
      "Cosa dimostra l'esperimento di Stern-Gerlach?", "la quantizzazione dello spin", "la carica dell'elettrone", "la massa dell'atomo", 1),
    U("fis_effetto_zeeman_l3", "Fisica — Fisica Moderna", "Effetto Zeeman", "spectrum3d",
      "L'effetto Zeeman è la separazione delle righe spettrali in più componenti quando l'atomo è immerso in un campo magnetico. Il campo rimuove la degenerazione dei livelli con diverso numero quantico magnetico, con spaziatura proporzionale al campo.",
      "L'effetto Zeeman separa le righe spettrali in un campo magnetico: il campo rompe la degenerazione dei livelli e la separazione cresce col campo.",
      "Cosa provoca l'effetto Zeeman sulle righe spettrali?", "le separa in più componenti", "le fa sparire del tutto", "ne cambia solo il colore di fondo", 2),
    U("fis_principio_di_pauli_l3", "Fisica — Fisica Quantistica", "Principio di esclusione di Pauli", "orbital",
      "Il principio di esclusione di Pauli vieta a due fermioni identici di occupare lo stesso stato quantico. Spiega la struttura a gusci degli atomi, la tavola periodica e la pressione di degenerazione che sostiene nane bianche e stelle di neutroni.",
      "Il principio di Pauli vieta a due fermioni lo stesso stato quantico: spiega i gusci atomici, la tavola periodica e le nane bianche.",
      "Cosa vieta il principio di esclusione di Pauli?", "due fermioni nello stesso stato quantico", "due bosoni nello stesso stato", "lo spin semintero", 0),
    U("fis_oscillatore_quantistico_l3", "Fisica — Fisica Quantistica", "Oscillatore armonico quantistico", "wave3d",
      "L'oscillatore armonico quantistico ha livelli energetici equispaziati E_n = (n + ½) acca tagliato omega. Anche lo stato fondamentale ha energia non nulla, mezzo acca tagliato omega, l'energia di punto zero, conseguenza dell'indeterminazione.",
      "L'oscillatore armonico quantistico ha livelli equispaziati enne più mezzo per acca tagliato omega, con energia di punto zero mezzo acca tagliato omega.",
      "Quanto vale l'energia dello stato fondamentale dell'oscillatore quantistico?", "½ ℏω", "zero", "ℏω", 1),
    U("fis_particella_nella_scatola_l3", "Fisica — Fisica Quantistica", "Particella nella scatola", "standing",
      "Una particella confinata in una buca di potenziale infinita ha livelli energetici quantizzati proporzionali a n² e funzioni d'onda stazionarie con nodi fissi. L'energia minima non è nulla e gli spazi tra livelli crescono col quadrato di n.",
      "La particella nella scatola ha energie quantizzate proporzionali a enne al quadrato e onde stazionarie: l'energia minima non è mai zero.",
      "Come variano i livelli energetici di una particella nella scatola?", "come n²", "linearmente con n", "sono tutti uguali", 2),
    U("fis_microscopio_tunnel_l3", "Fisica — Fisica Quantistica", "Microscopio a effetto tunnel", "wave3d",
      "Il microscopio a effetto tunnel sfrutta l'effetto tunnel quantistico: una punta conduttrice avvicinata alla superficie raccoglie una corrente di elettroni che attraversano la barriera di vuoto. La corrente dipende esponenzialmente dalla distanza.",
      "Il microscopio a effetto tunnel misura la corrente di elettroni che attraversano il vuoto: essendo esponenziale nella distanza, mostra i singoli atomi.",
      "Su quale fenomeno si basa il microscopio a effetto tunnel?", "l'effetto tunnel quantistico", "la riflessione della luce", "l'effetto fotoelettrico", 0),
    U("fis_numeri_quantici_idrogeno_l3", "Fisica — Fisica Quantistica", "Numeri quantici dell'atomo di idrogeno", "orbital",
      "Lo stato dell'elettrone nell'idrogeno è descritto da quattro numeri quantici: n principale fissa l'energia, l orbitale la forma, m_l l'orientamento e m_s lo spin. Determinano gli orbitali e le regole di riempimento degli atomi.",
      "L'elettrone dell'idrogeno ha quattro numeri quantici: enne per l'energia, elle per la forma, emme elle per l'orientamento e emme esse per lo spin.",
      "Quale numero quantico fissa l'energia nell'atomo di idrogeno?", "il numero quantico principale n", "il numero di spin m_s", "il numero magnetico m_l", 1),
    U("fis_emissione_stimolata_l3", "Fisica — Fisica Moderna", "Emissione spontanea e stimolata", "spectrum3d",
      "Un atomo eccitato può decadere spontaneamente emettendo un fotone casuale, oppure, colpito da un fotone della giusta energia, emettere per stimolazione un fotone identico in fase e direzione. L'emissione stimolata è il principio del laser.",
      "L'emissione spontanea produce un fotone casuale, quella stimolata un fotone identico in fase e direzione: è il principio del laser.",
      "Su quale processo si basa il laser?", "l'emissione stimolata", "l'emissione spontanea", "l'assorbimento puro", 2),
    U("fis_teoria_delle_bande_l3", "Fisica — Fisica Moderna", "Teoria delle bande nei solidi", "lattice",
      "Nei solidi i livelli atomici si allargano in bande di energia permesse separate da gap proibiti. Il riempimento delle bande distingue conduttori, con banda parzialmente piena, isolanti e semiconduttori, con gap piccolo superabile per eccitazione.",
      "Nei solidi i livelli formano bande separate da gap: il loro riempimento distingue conduttori, isolanti e semiconduttori.",
      "Cosa distingue conduttori e isolanti nella teoria delle bande?", "il riempimento delle bande e l'ampiezza del gap", "la massa degli atomi", "la temperatura di fusione", 0),
    U("fis_giunzione_pn_l3", "Fisica — Fisica Moderna", "Giunzione p-n", "lattice",
      "La giunzione p-n unisce un semiconduttore drogato p e uno n: alla giunzione si forma una zona di svuotamento con un campo interno. Conduce in un solo verso, in polarizzazione diretta, ed è la base del diodo che raddrizza la corrente.",
      "La giunzione pi enne unisce due semiconduttori drogati: conduce in un solo verso ed è la base del diodo raddrizzatore.",
      "Quale proprietà fondamentale ha una giunzione p-n?", "conduce la corrente in un solo verso", "conduce ugualmente nei due versi", "non conduce mai", 1),
    U("fis_transistor_l3", "Fisica — Fisica Moderna", "Il transistor", "lattice",
      "Il transistor è un dispositivo a semiconduttore a tre terminali in cui una piccola corrente o tensione di controllo regola una corrente molto maggiore. Funziona da amplificatore e da interruttore ed è l'elemento base dell'elettronica digitale.",
      "Il transistor usa un piccolo segnale per controllarne uno grande: funziona da amplificatore e da interruttore, base dell'elettronica digitale.",
      "Quali funzioni svolge un transistor?", "amplificatore e interruttore", "solo generatore di tensione", "solo resistenza fissa", 2),
    U("fis_superconduttivita_meissner_l3", "Fisica — Fisica Moderna", "Superconduttività ed effetto Meissner", "solenoid",
      "Sotto una temperatura critica certi materiali diventano superconduttori, con resistenza elettrica nulla. L'effetto Meissner espelle completamente il campo magnetico dall'interno, facendo levitare un magnete; è spiegato dalle coppie di Cooper.",
      "Un superconduttore ha resistenza nulla sotto la temperatura critica: l'effetto Meissner espelle il campo magnetico e fa levitare il magnete.",
      "Cosa fa un superconduttore col campo magnetico per l'effetto Meissner?", "lo espelle dal proprio interno", "lo concentra all'interno", "non lo modifica", 0),
    U("fis_effetto_josephson_l3", "Fisica — Fisica Moderna", "Effetto Josephson", "wave3d",
      "L'effetto Josephson è il passaggio di una supercorrente per effetto tunnel tra due superconduttori separati da un sottile isolante. La corrente dipende dalla differenza di fase delle funzioni d'onda ed è usata negli SQUID e come standard di tensione.",
      "L'effetto Josephson è una supercorrente che attraversa per tunnel due superconduttori separati da un isolante: dipende dalla differenza di fase.",
      "Da cosa dipende la corrente nell'effetto Josephson?", "dalla differenza di fase delle funzioni d'onda", "dalla temperatura esterna", "dallo spessore del metallo", 1),
    U("fis_hall_quantistico_l3", "Fisica — Fisica Moderna", "Effetto Hall quantistico", "efield",
      "Nell'effetto Hall quantistico, a bassa temperatura e forte campo, la resistenza di Hall assume valori quantizzati esatti, multipli di h su e². La precisione straordinaria lega la misura alle costanti fondamentali e definisce lo standard di resistenza.",
      "Nell'effetto Hall quantistico la resistenza di Hall è quantizzata in multipli di acca su e al quadrato, con precisione altissima.",
      "Cosa è quantizzato nell'effetto Hall quantistico?", "la resistenza di Hall", "la temperatura", "la massa dell'elettrone", 2),
    U("fis_entanglement_bell_l3", "Fisica — Fisica Quantistica", "Entanglement e disuguaglianza di Bell", "wave3d",
      "Due particelle entangled hanno stati correlati anche a grande distanza: misurare una determina l'altra. Le disuguaglianze di Bell, violate dagli esperimenti, mostrano che nessuna teoria a variabili nascoste locali può spiegare queste correlazioni.",
      "Due particelle entangled restano correlate a distanza: la violazione delle disuguaglianze di Bell esclude le variabili nascoste locali.",
      "Cosa mostra la violazione delle disuguaglianze di Bell?", "l'assenza di variabili nascoste locali", "che l'entanglement non esiste", "che la luce è più veloce del limite", 0),
    U("fis_dirac_antimateria_l3", "Fisica — Fisica Moderna", "Equazione di Dirac e antimateria", "wave3d",
      "L'equazione di Dirac unisce meccanica quantistica e relatività per l'elettrone: le sue soluzioni a energia negativa predicono l'antimateria, cioè il positrone, poi osservato. Spiega inoltre lo spin e il momento magnetico dell'elettrone.",
      "L'equazione di Dirac unisce quantistica e relatività: predice l'antimateria, il positrone, e spiega lo spin dell'elettrone.",
      "Cosa predisse l'equazione di Dirac?", "l'esistenza dell'antimateria", "l'esistenza del neutrone", "l'assenza dello spin", 1),
    U("fis_feynman_qed_l3", "Fisica — Fisica Moderna", "Diagrammi di Feynman e QED", "knot",
      "L'elettrodinamica quantistica descrive l'interazione tra luce e materia: i diagrammi di Feynman rappresentano graficamente i termini del calcolo, con scambi di fotoni virtuali. La QED prevede con precisione altissima il momento magnetico dell'elettrone.",
      "La QED descrive luce e materia con lo scambio di fotoni virtuali: i diagrammi di Feynman rappresentano i termini del calcolo con precisione altissima.",
      "Cosa rappresentano i diagrammi di Feynman?", "i termini dell'interazione tra particelle", "le orbite degli elettroni", "la forma del nucleo", 2),
    U("fis_quark_gluoni_qcd_l3", "Fisica — Fisica Nucleare", "Quark, gluoni e QCD", "knot",
      "La cromodinamica quantistica descrive l'interazione forte tra quark mediata dai gluoni, legati alla carica di colore. A causa del confinamento i quark non si osservano liberi, mentre a piccole distanze diventano quasi liberi, la libertà asintotica.",
      "La QCD descrive la forza forte tra quark mediata dai gluoni: il confinamento impedisce ai quark di essere liberi e li tiene legati.",
      "Cosa media l'interazione forte tra quark?", "i gluoni", "i fotoni", "i bosoni W", 0),
    U("fis_bosone_di_higgs_l3", "Fisica — Fisica Moderna", "Il bosone di Higgs", "pes3d",
      "Il bosone di Higgs è la particella associata al campo di Higgs, che permea lo spazio e conferisce massa alle particelle elementari tramite la loro interazione con esso. Scoperto al CERN nel 2012, ha completato il Modello Standard.",
      "Il bosone di Higgs è legato al campo che dà massa alle particelle: scoperto al CERN nel duemila dodici, ha completato il Modello Standard.",
      "Cosa conferisce alle particelle il campo di Higgs?", "la massa", "la carica elettrica", "lo spin", 1),
    U("fis_oscillazioni_neutrini_l3", "Fisica — Fisica Moderna", "Oscillazioni dei neutrini", "wave3d",
      "I neutrini cambiano tipo durante il volo, oscillando tra elettronico, muonico e tau. Il fenomeno richiede che i neutrini abbiano massa, seppure piccolissima, e ha risolto il problema dei neutrini solari mancanti.",
      "I neutrini oscillano cambiando tipo durante il volo: questo prova che hanno una massa piccolissima e spiega i neutrini solari mancanti.",
      "Cosa dimostrano le oscillazioni dei neutrini?", "che i neutrini hanno massa", "che i neutrini sono privi di massa", "che i neutrini hanno carica", 2),
    // Fisica Nucleare e Astrofisica
    U("fis_fissione_nucleare_l3", "Fisica — Fisica Nucleare", "Fissione nucleare", "packing",
      "Nella fissione nucleare un nucleo pesante come l'uranio-235 si spezza in frammenti più leggeri assorbendo un neutrone, liberando energia e altri neutroni che possono innescare una reazione a catena. È la base dei reattori e delle bombe a fissione.",
      "Nella fissione un nucleo pesante si spezza liberando energia e neutroni, che possono innescare una reazione a catena nei reattori.",
      "Cosa accade in una reazione di fissione nucleare?", "un nucleo pesante si spezza liberando energia", "due nuclei leggeri si fondono", "un elettrone viene emesso", 0),
    U("fis_fusione_nucleare_l3", "Fisica — Fisica Nucleare", "Fusione nucleare", "packing",
      "Nella fusione nucleare nuclei leggeri come gli isotopi dell'idrogeno si uniscono in nuclei più pesanti, liberando enormi quantità di energia. Alimenta le stelle e richiede temperature altissime per vincere la repulsione elettrostatica.",
      "Nella fusione nuclei leggeri si uniscono liberando molta energia: alimenta le stelle e richiede temperature altissime.",
      "Cosa avviene nella fusione nucleare?", "nuclei leggeri si uniscono liberando energia", "un nucleo pesante si spezza", "un neutrone decade", 1),
    U("fis_decadimento_radioattivo_l3", "Fisica — Fisica Nucleare", "Legge del decadimento radioattivo", "logistic",
      "Il decadimento radioattivo è un processo casuale in cui il numero di nuclei instabili diminuisce esponenzialmente: N = N0 per e elevato a meno lambda t, con lambda costante di decadimento. Il tempo di dimezzamento è il tempo in cui metà dei nuclei decade.",
      "Il decadimento radioattivo è esponenziale: enne uguale enne zero per e alla meno lambda ti, e il tempo di dimezzamento dimezza i nuclei.",
      "Come diminuisce nel tempo il numero di nuclei radioattivi?", "esponenzialmente", "linearmente", "resta costante", 2),
    U("fis_modello_a_goccia_l3", "Fisica — Fisica Nucleare", "Modello a goccia del nucleo", "micelle",
      "Il modello a goccia tratta il nucleo come una goccia di liquido incomprimibile: la formula semiempirica di massa somma termini di volume, superficie, repulsione coulombiana, asimmetria e accoppiamento. Spiega energie di legame e fissione.",
      "Il modello a goccia vede il nucleo come un liquido: la formula di massa somma volume, superficie, coulomb, asimmetria e accoppiamento.",
      "Come tratta il nucleo il modello a goccia?", "come una goccia di liquido incomprimibile", "come un gas rarefatto", "come un cristallo rigido", 0),
    U("fis_hubble_lemaitre_l3", "Fisica — Astrofisica", "Legge di Hubble-Lemaître", "cosmic",
      "La legge di Hubble-Lemaître afferma che le galassie si allontanano con velocità proporzionale alla distanza: v = H0 d, dove H0 è la costante di Hubble. È la prova dell'espansione dell'universo e permette di stimarne l'età.",
      "La legge di Hubble-Lemaître dice che la velocità di recessione è acca zero per di: le galassie più lontane fuggono più in fretta, l'universo si espande.",
      "Cosa afferma la legge di Hubble-Lemaître?", "la velocità di recessione è proporzionale alla distanza", "tutte le galassie sono ferme", "le galassie vicine fuggono più in fretta", 1),
    U("fis_radiazione_cosmica_fondo_l3", "Fisica — Astrofisica", "Radiazione cosmica di fondo", "cosmic",
      "La radiazione cosmica di fondo è la luce residua del Big Bang, emessa quando l'universo divenne trasparente circa 380 mila anni dopo. Oggi è un corpo nero quasi uniforme a due virgola sette kelvin; le sue minime fluttuazioni sono i semi delle galassie.",
      "La radiazione cosmica di fondo è la luce residua del Big Bang: un corpo nero a due virgola sette kelvin, con fluttuazioni che sono i semi delle galassie.",
      "Cos'è la radiazione cosmica di fondo?", "la luce residua del Big Bang", "la luce delle stelle vicine", "la radiazione del Sole", 2),
    U("fis_schwarzschild_hawking_l3", "Fisica — Astrofisica", "Buco nero di Schwarzschild e radiazione di Hawking", "wormhole3d",
      "Un buco nero di Schwarzschild è descritto dal solo raggio dell'orizzonte degli eventi, R = due G M su c², oltre cui nulla sfugge. Hawking mostrò che per effetti quantistici irradia debolmente e può evaporare, con temperatura inversa alla massa.",
      "Il buco nero di Schwarzschild ha orizzonte di raggio due gi emme su cci quadro: Hawking mostrò che irradia e può evaporare lentamente.",
      "Cosa dimostrò Hawking sui buchi neri?", "che irradiano e possono evaporare", "che sono eterni e immutabili", "che assorbono solo luce rossa", 0),

    // ---- lotto3-matematica.js ----
// Analisi — fondamenti
    U("mat_continuita_epsilon_delta_l3", "Matematica — Analisi", "Continuità con epsilon-delta", "mathsurf",
      "La continuità con epsilon-delta richiede che per ogni epsilon positivo esista un delta positivo tale che se la distanza tra x e x0 è minore di delta allora la distanza tra f(x) e f(x0) è minore di epsilon. Formalizza l'idea di funzione senza salti.",
      "Una funzione è continua in un punto se per ogni epsilon positivo esiste un delta positivo tale che valori vicini al punto danno immagini vicine al valore della funzione.",
      "Cosa garantisce la definizione epsilon-delta di continuità?", "immagini vicine per ingressi vicini", "la derivata esiste ovunque", "la funzione è limitata", 0),
    U("mat_continuita_uniforme_l3", "Matematica — Analisi", "Continuità uniforme", "mathsurf",
      "La continuità uniforme richiede un unico delta valido per tutti i punti del dominio, dipendente solo da epsilon e non dal punto scelto. Il teorema di Heine-Cantor garantisce che una funzione continua su un compatto è uniformemente continua.",
      "Nella continuità uniforme il delta dipende solo da epsilon e non dal punto; su un insieme chiuso e limitato ogni funzione continua è anche uniformemente continua.",
      "Cosa distingue la continuità uniforme da quella puntuale?", "il delta non dipende dal punto", "epsilon può essere negativo", "la funzione deve essere derivabile", 1),
    U("mat_successioni_cauchy_l3", "Matematica — Analisi", "Successioni di Cauchy", "fibonacci",
      "Una successione è di Cauchy se i suoi termini diventano arbitrariamente vicini tra loro: per ogni epsilon esiste N tale che per n e m maggiori di N la distanza tra i termini è minore di epsilon. In uno spazio completo essa converge.",
      "Una successione è di Cauchy se da un certo indice in poi i suoi termini distano meno di epsilon tra loro; negli spazi completi questo basta a garantire la convergenza.",
      "Quando una successione di Cauchy converge sicuramente?", "in uno spazio completo", "sempre, in ogni spazio", "solo se è monotona", 2),
    U("mat_criterio_rapporto_l3", "Matematica — Analisi", "Criterio del rapporto", "fibonacci",
      "Il criterio del rapporto studia il limite del valore assoluto del rapporto tra termini consecutivi di una serie: se è minore di 1 la serie converge assolutamente, se è maggiore di 1 diverge, se è uguale a 1 è inconcludente.",
      "Il criterio del rapporto guarda il limite del rapporto tra un termine e il precedente: se è minore di uno la serie converge, se è maggiore di uno diverge, se vale uno non decide.",
      "Cosa conclude il criterio del rapporto se il limite è minore di 1?", "la serie converge assolutamente", "la serie diverge", "il criterio è inconcludente", 0),
    U("mat_criterio_radice_l3", "Matematica — Analisi", "Criterio della radice", "fibonacci",
      "Il criterio della radice valuta il limite della radice n-esima del valore assoluto del termine generale: se è minore di 1 la serie converge assolutamente, se è maggiore di 1 diverge, se vale 1 non decide. È utile con potenze n-esime.",
      "Il criterio della radice calcola il limite della radice enne-esima del valore assoluto del termine: minore di uno converge, maggiore di uno diverge, uguale a uno non decide.",
      "Su quali serie è particolarmente efficace il criterio della radice?", "serie con potenze n-esime", "serie a segni alterni", "serie geometriche solo", 1),
    U("mat_criterio_confronto_l3", "Matematica — Analisi", "Criterio del confronto", "fibonacci",
      "Il criterio del confronto paragona una serie a termini positivi con un'altra di comportamento noto: se è maggiorata da una convergente allora converge, se è minorata da una divergente allora diverge. Esiste anche la versione asintotica.",
      "Il criterio del confronto paragona una serie a termini positivi a una nota: se sta sotto una convergente converge, se sta sopra una divergente diverge.",
      "Cosa serve per applicare il criterio del confronto diretto?", "una serie nota che la maggiora o minora", "che i termini siano alterni", "che la serie sia geometrica", 2),
    U("mat_serie_leibniz_l3", "Matematica — Analisi", "Serie a segni alterni (Leibniz)", "fibonacci",
      "Il criterio di Leibniz afferma che una serie a segni alterni converge se il valore assoluto dei termini è decrescente e tende a zero. L'errore di troncamento è maggiorato dal primo termine trascurato.",
      "Il criterio di Leibniz dice che una serie a segni alterni converge se i termini in valore assoluto decrescono e tendono a zero; l'errore è minore del primo termine trascurato.",
      "Quali condizioni richiede il criterio di Leibniz?", "termini decrescenti che tendono a zero", "termini crescenti e positivi", "rapporto minore di uno", 0),
    U("mat_raggio_convergenza_l3", "Matematica — Analisi", "Raggio di convergenza di una serie di potenze", "fibonacci",
      "Il raggio di convergenza R di una serie di potenze indica l'intervallo in cui essa converge: converge per valori a distanza minore di R dal centro e diverge oltre. Si calcola con la formula di Cauchy-Hadamard tramite il limite superiore.",
      "Il raggio di convergenza di una serie di potenze dice fin dove essa converge: dentro al raggio converge, fuori diverge. Si trova con la formula di Cauchy-Hadamard.",
      "Cosa indica il raggio di convergenza di una serie di potenze?", "la distanza entro cui converge", "la somma della serie", "il numero dei termini", 1),
    // Analisi Complessa
    U("mat_serie_laurent_l3", "Matematica — Analisi Complessa", "Serie di Laurent", "spectrum3d",
      "La serie di Laurent sviluppa una funzione olomorfa in una corona circolare includendo potenze negative della variabile. I coefficienti delle potenze negative, in particolare il residuo, descrivono il comportamento vicino alle singolarità.",
      "La serie di Laurent sviluppa una funzione in una corona attorno a una singolarità usando anche potenze negative; il coefficiente di uno su zeta meno z zero è il residuo.",
      "Cosa aggiunge la serie di Laurent rispetto a quella di Taylor?", "le potenze negative della variabile", "solo termini costanti", "le derivate di ordine pari", 2),
    U("mat_residui_l3", "Matematica — Analisi Complessa", "Teorema dei residui", "spectrum3d",
      "Il teorema dei residui calcola l'integrale di una funzione olomorfa lungo una curva chiusa come 2πi per la somma dei residui dei poli racchiusi. Trasforma integrali difficili in semplici somme ed è lo strumento centrale dell'analisi complessa.",
      "Il teorema dei residui dice che l'integrale su una curva chiusa vale due pi greco i per la somma dei residui dei poli interni, trasformando integrali difficili in somme.",
      "A cosa è uguale l'integrale su una curva chiusa secondo il teorema dei residui?", "2πi per la somma dei residui", "zero sempre", "alla derivata nel centro", 0),
    U("mat_formula_cauchy_l3", "Matematica — Analisi Complessa", "Formula integrale di Cauchy", "mathsurf",
      "La formula integrale di Cauchy esprime il valore di una funzione olomorfa in un punto interno come un integrale della funzione lungo una curva chiusa che lo circonda. Implica che una funzione olomorfa è infinitamente derivabile.",
      "La formula integrale di Cauchy ricostruisce il valore di una funzione olomorfa in un punto interno a partire dai suoi valori sul bordo, usando un integrale di contorno.",
      "Cosa permette di calcolare la formula integrale di Cauchy?", "il valore interno dai valori sul bordo", "solo gli zeri della funzione", "il raggio di convergenza", 1),
    U("mat_funzioni_olomorfe_l3", "Matematica — Analisi Complessa", "Funzioni olomorfe/analitiche", "mathsurf",
      "Una funzione olomorfa è derivabile in senso complesso in un aperto e soddisfa le equazioni di Cauchy-Riemann. In analisi complessa olomorfa equivale ad analitica: la funzione è sviluppabile localmente in serie di potenze.",
      "Una funzione olomorfa è derivabile nel senso complesso e soddisfa le equazioni di Cauchy-Riemann; nel campo complesso essere olomorfa equivale a essere analitica.",
      "Quali equazioni soddisfa una funzione olomorfa?", "le equazioni di Cauchy-Riemann", "le equazioni di Maxwell", "l'equazione del calore", 2),
    U("mat_mappe_conformi_l3", "Matematica — Analisi Complessa", "Mappe conformi", "mobius",
      "Una mappa conforme preserva gli angoli e il loro verso tra curve che si intersecano. Le funzioni olomorfe con derivata non nulla sono conformi; le trasformazioni di Möbius mappano rette e cerchi in rette e cerchi.",
      "Una mappa conforme conserva gli angoli; le funzioni olomorfe con derivata non nulla lo sono, e le trasformazioni di Moebius ne sono l'esempio classico.",
      "Cosa preserva una mappa conforme?", "gli angoli tra le curve", "le aree delle regioni", "le lunghezze dei segmenti", 0),
    U("mat_funzioni_armoniche_l3", "Matematica — Analisi Complessa", "Funzioni armoniche", "mathsurf",
      "Una funzione armonica soddisfa l'equazione di Laplace, cioè la somma delle sue derivate seconde pure è nulla. Le parti reale e immaginaria di una funzione olomorfa sono armoniche e legate dalle equazioni di Cauchy-Riemann.",
      "Una funzione armonica ha laplaciano nullo, cioè soddisfa l'equazione di Laplace; parte reale e immaginaria di una funzione olomorfa sono entrambe armoniche.",
      "Quale equazione soddisfa una funzione armonica?", "l'equazione di Laplace", "l'equazione delle onde", "l'equazione di Bessel", 1),
    // Analisi funzionale e applicata
    U("mat_trasformata_laplace_l3", "Matematica — Analisi", "Trasformata di Laplace", "spectrum3d",
      "La trasformata di Laplace trasforma una funzione del tempo in una funzione di una variabile complessa s tramite un integrale con nucleo esponenziale e elevato a meno s t. Converte equazioni differenziali in equazioni algebriche.",
      "La trasformata di Laplace manda una funzione del tempo in una funzione della variabile s, integrando il prodotto per e elevato a meno s t; trasforma le derivate in moltiplicazioni.",
      "A cosa serve principalmente la trasformata di Laplace?", "risolvere equazioni differenziali", "calcolare aree di superfici", "fattorizzare polinomi", 2),
    U("mat_convoluzione_l3", "Matematica — Analisi", "Convoluzione", "wave3d",
      "La convoluzione di due funzioni è un integrale che misura la sovrapposizione di una funzione con l'altra ribaltata e traslata. La trasformata di Fourier o di Laplace della convoluzione è il prodotto delle trasformate.",
      "La convoluzione combina due funzioni integrando il prodotto di una per l'altra ribaltata e traslata; sotto trasformata diventa un semplice prodotto.",
      "Cosa diventa la convoluzione sotto trasformata di Fourier?", "il prodotto delle trasformate", "la somma delle trasformate", "la derivata del prodotto", 0),
    U("mat_delta_dirac_l3", "Matematica — Analisi", "Delta di Dirac", "wave3d",
      "La delta di Dirac è una distribuzione, non una funzione ordinaria, nulla ovunque tranne nell'origine e con integrale pari a uno. La sua proprietà fondamentale è estrarre il valore di una funzione nel punto in cui è centrata.",
      "La delta di Dirac è una distribuzione concentrata in un punto, con integrale uno; integrata contro una funzione ne estrae il valore in quel punto.",
      "Qual è la proprietà fondamentale della delta di Dirac?", "estrae il valore di f nel punto", "deriva ogni funzione", "annulla ogni integrale", 1),
    U("mat_spazi_hilbert_l3", "Matematica — Analisi", "Spazi di Hilbert", "spectrum3d",
      "Uno spazio di Hilbert è uno spazio vettoriale con prodotto interno completo rispetto alla norma indotta. Permette nozioni di ortogonalità, proiezione e basi ortonormali, ed è il contesto naturale della meccanica quantistica e di Fourier.",
      "Uno spazio di Hilbert ha un prodotto interno ed è completo; vi si parla di ortogonalità, proiezioni e basi ortonormali, come negli sviluppi di Fourier.",
      "Cosa caratterizza uno spazio di Hilbert?", "prodotto interno e completezza", "solo una norma, senza angoli", "dimensione sempre finita", 2),
    U("mat_spazi_banach_l3", "Matematica — Analisi", "Spazi di Banach", "mathsurf",
      "Uno spazio di Banach è uno spazio vettoriale normato completo, in cui ogni successione di Cauchy converge. Generalizza gli spazi euclidei a dimensione infinita senza richiedere un prodotto interno, a differenza degli spazi di Hilbert.",
      "Uno spazio di Banach è uno spazio normato completo: ogni successione di Cauchy converge. A differenza di Hilbert non serve un prodotto interno.",
      "Cosa rende uno spazio normato uno spazio di Banach?", "la completezza", "la dimensione finita", "un prodotto interno", 0),
    U("mat_spazi_lp_l3", "Matematica — Analisi", "Spazi L^p", "mathsurf",
      "Gli spazi L^p contengono le funzioni il cui valore assoluto elevato alla p ha integrale finito. Dotati della norma p sono spazi di Banach; il caso p uguale a 2 è uno spazio di Hilbert con prodotto interno.",
      "Gli spazi elle pi raccolgono le funzioni con integrale finito del valore assoluto elevato alla pi; sono spazi di Banach, e per pi uguale a due sono di Hilbert.",
      "Per quale valore di p lo spazio L^p è di Hilbert?", "p uguale a 2", "p uguale a 1", "p infinito", 1),
    U("mat_integrale_lebesgue_l3", "Matematica — Analisi", "Integrale di Lebesgue", "mathsurf",
      "L'integrale di Lebesgue misura l'area suddividendo il codominio invece del dominio, basandosi sulla teoria della misura. Integra più funzioni dell'integrale di Riemann e si comporta meglio rispetto ai limiti e alle funzioni discontinue.",
      "L'integrale di Lebesgue suddivide il codominio anziché il dominio e usa la teoria della misura; integra più funzioni di Riemann e passa meglio al limite.",
      "Come costruisce l'area l'integrale di Lebesgue?", "suddividendo il codominio", "suddividendo il dominio", "derivando la funzione", 2),
    U("mat_convergenza_dominata_l3", "Matematica — Analisi", "Teorema della convergenza dominata", "mathsurf",
      "Il teorema della convergenza dominata permette di scambiare limite e integrale quando una successione di funzioni converge puntualmente ed è dominata in valore assoluto da una funzione integrabile fissa. È centrale nella teoria di Lebesgue.",
      "Il teorema della convergenza dominata consente di portare il limite dentro l'integrale se le funzioni convergono puntualmente e restano sotto una funzione integrabile fissa.",
      "Cosa permette il teorema della convergenza dominata?", "scambiare limite e integrale", "derivare sotto il segno di serie", "invertire due integrali sempre", 0),
    U("mat_teorema_spettrale_l3", "Matematica — Analisi", "Teorema spettrale", "spectrum3d",
      "Il teorema spettrale afferma che ogni operatore autoaggiunto, come una matrice simmetrica o hermitiana, è diagonalizzabile in una base ortonormale di autovettori con autovalori reali. È fondamentale in meccanica quantistica e geometria.",
      "Il teorema spettrale dice che ogni operatore autoaggiunto si diagonalizza in una base ortonormale di autovettori, con autovalori tutti reali.",
      "Cosa garantisce il teorema spettrale per un operatore autoaggiunto?", "base ortonormale di autovettori", "autovalori sempre complessi", "determinante nullo", 1),
    U("mat_eulero_lagrange_l3", "Matematica — Analisi", "Calcolo delle variazioni (Eulero-Lagrange)", "catenoid",
      "Il calcolo delle variazioni cerca le funzioni che rendono stazionario un funzionale integrale. L'equazione di Eulero-Lagrange è la condizione necessaria: la derivata rispetto a y meno la derivata in x della derivata rispetto a y primo è nulla.",
      "Il calcolo delle variazioni trova le funzioni che rendono stazionario un funzionale; la condizione è l'equazione di Eulero-Lagrange, che generalizza l'annullarsi della derivata.",
      "Quale equazione dà i punti stazionari di un funzionale?", "l'equazione di Eulero-Lagrange", "l'equazione di Laplace", "la regola di Cramer", 2),
    U("mat_funzione_implicita_l3", "Matematica — Analisi", "Teorema della funzione implicita", "mathsurf",
      "Il teorema della funzione implicita garantisce che, se la derivata parziale rispetto a y non è nulla, un'equazione F(x,y) uguale a zero definisce localmente y come funzione derivabile di x. Fornisce anche la formula della derivata.",
      "Il teorema della funzione implicita dice che se la derivata parziale rispetto a y non è nulla, l'equazione effe di x e y uguale a zero definisce y come funzione di x localmente.",
      "Cosa assicura il teorema della funzione implicita?", "y è funzione locale di x", "l'equazione ha una sola soluzione globale", "la funzione è lineare", 0),
    U("mat_funzione_inversa_l3", "Matematica — Analisi", "Teorema della funzione inversa", "mathsurf",
      "Il teorema della funzione inversa afferma che se il determinante della matrice jacobiana in un punto è non nullo, allora la funzione è localmente invertibile con inversa derivabile. La jacobiana dell'inversa è l'inversa della jacobiana.",
      "Il teorema della funzione inversa dice che se lo jacobiano è diverso da zero in un punto, la funzione è invertibile localmente con inversa derivabile.",
      "Quale condizione garantisce l'invertibilità locale di una funzione?", "jacobiano non nullo", "funzione limitata", "dominio compatto", 1),
    U("mat_matrice_hessiana_l3", "Matematica — Analisi", "Matrice hessiana e punti critici", "pes3d",
      "La matrice hessiana raccoglie le derivate seconde di una funzione di più variabili. Nei punti critici il suo segno classifica il punto: definita positiva indica un minimo, definita negativa un massimo, indefinita un punto di sella.",
      "La matrice hessiana contiene le derivate seconde; nei punti critici il suo segno dice se c'è un minimo, un massimo o una sella.",
      "Cosa indica una hessiana definita positiva in un punto critico?", "un minimo locale", "un massimo locale", "un punto di sella", 2),
    U("mat_teorema_divergenza_l3", "Matematica — Analisi", "Teorema della divergenza", "efield",
      "Il teorema della divergenza afferma che il flusso di un campo vettoriale attraverso una superficie chiusa è uguale all'integrale della divergenza del campo sul volume racchiuso. Collega integrali di superficie e di volume.",
      "Il teorema della divergenza dice che il flusso di un campo attraverso una superficie chiusa eguaglia l'integrale della divergenza sul volume racchiuso.",
      "Cosa eguaglia il flusso attraverso una superficie chiusa?", "l'integrale della divergenza sul volume", "la lunghezza del bordo", "il rotore sul contorno", 0),
    U("mat_forme_differenziali_l3", "Matematica — Analisi", "Forme differenziali", "mathsurf",
      "Le forme differenziali generalizzano funzioni e campi per integrare su varietà. Il teorema di Stokes generalizzato afferma che l'integrale della derivata esterna di una forma su una regione eguaglia l'integrale della forma sul bordo.",
      "Le forme differenziali permettono di integrare su varietà; il teorema di Stokes generalizzato lega l'integrale della derivata esterna sul dominio a quello della forma sul bordo.",
      "Cosa unifica il teorema di Stokes per le forme differenziali?", "integrale sul dominio e sul bordo", "derivata e primitiva solo in R", "somme e prodotti di matrici", 1),
    // Algebra Lineare
    U("mat_determinante_l3", "Matematica — Algebra Lineare", "Proprietà del determinante", "lattice",
      "Il determinante di una matrice quadrata è un numero che misura il fattore di scala dei volumi della trasformazione lineare associata. È nullo se e solo se la matrice è singolare ed è moltiplicativo rispetto al prodotto di matrici.",
      "Il determinante misura come una trasformazione lineare scala i volumi; è zero esattamente quando la matrice non è invertibile ed è moltiplicativo sui prodotti.",
      "Quando il determinante di una matrice è nullo?", "quando la matrice è singolare", "quando è simmetrica", "quando ha traccia nulla", 2),
    U("mat_regola_cramer_l3", "Matematica — Algebra Lineare", "Regola di Cramer", "mathsurf",
      "La regola di Cramer risolve un sistema lineare quadrato con determinante non nullo: ogni incognita è il rapporto tra il determinante della matrice con la colonna sostituita dai termini noti e il determinante della matrice dei coefficienti.",
      "La regola di Cramer dà ogni incognita come rapporto di due determinanti: al numeratore si sostituisce la colonna con i termini noti, al denominatore il determinante dei coefficienti.",
      "Cosa richiede la regola di Cramer per essere applicabile?", "determinante dei coefficienti non nullo", "matrice simmetrica", "sistema omogeneo", 0),
    U("mat_rango_nullita_l3", "Matematica — Algebra Lineare", "Teorema del rango-nullità", "mathsurf",
      "Il teorema del rango-nullità afferma che per un'applicazione lineare la dimensione del dominio è uguale alla somma del rango, dimensione dell'immagine, e della nullità, dimensione del nucleo. Collega immagine e nucleo.",
      "Il teorema del rango-nullità dice che la dimensione del dominio è la somma del rango e della nullità, cioè delle dimensioni di immagine e nucleo.",
      "A cosa è uguale la dimensione del dominio secondo il rango-nullità?", "rango più nullità", "rango per nullità", "rango meno nullità", 1),
    U("mat_forma_jordan_l3", "Matematica — Algebra Lineare", "Forma canonica di Jordan", "spectrum3d",
      "La forma canonica di Jordan rappresenta ogni matrice complessa come blocchi di Jordan, con autovalori sulla diagonale ed eventuali uni sopra. Esiste quando la matrice non è diagonalizzabile e rivela la struttura degli autospazi generalizzati.",
      "La forma canonica di Jordan scrive una matrice come blocchi con autovalori sulla diagonale e uni sopra; serve quando la matrice non è diagonalizzabile.",
      "Quando si usa la forma di Jordan invece della diagonalizzazione?", "quando la matrice non è diagonalizzabile", "quando è ortogonale", "quando ha determinante uno", 2),
    U("mat_cayley_hamilton_l3", "Matematica — Algebra Lineare", "Teorema di Cayley-Hamilton", "spectrum3d",
      "Il teorema di Cayley-Hamilton afferma che ogni matrice quadrata soddisfa il proprio polinomio caratteristico: sostituendo la matrice nel polinomio si ottiene la matrice nulla. Permette di esprimere potenze alte e l'inversa.",
      "Il teorema di Cayley-Hamilton dice che ogni matrice annulla il proprio polinomio caratteristico; questo consente di ridurre le potenze elevate della matrice.",
      "Cosa afferma il teorema di Cayley-Hamilton?", "ogni matrice annulla il suo polinomio caratteristico", "ogni matrice è diagonalizzabile", "il determinante è la traccia", 0),
    U("mat_polinomio_minimo_l3", "Matematica — Algebra Lineare", "Polinomio minimo", "spectrum3d",
      "Il polinomio minimo di una matrice è il polinomio monico di grado minimo che la annulla. Divide il polinomio caratteristico e ha le sue stesse radici; la matrice è diagonalizzabile se e solo se il polinomio minimo ha radici semplici.",
      "Il polinomio minimo è il polinomio monico di grado più basso che annulla la matrice; divide il caratteristico e con radici semplici garantisce la diagonalizzabilità.",
      "Quando una matrice è diagonalizzabile secondo il polinomio minimo?", "se le sue radici sono semplici", "se ha grado uno", "se è uguale al caratteristico", 1),
    U("mat_matrici_ortogonali_l3", "Matematica — Algebra Lineare", "Matrici ortogonali", "platonic",
      "Una matrice ortogonale ha colonne ortonormali e soddisfa la trasposta uguale all'inversa. Rappresenta isometrie come rotazioni e riflessioni, preserva lunghezze e angoli e ha determinante uguale a più uno o meno uno.",
      "Una matrice ortogonale ha colonne ortonormali e trasposta uguale all'inversa; conserva lunghezze e angoli e il suo determinante vale più o meno uno.",
      "Quale relazione caratterizza una matrice ortogonale?", "trasposta uguale all'inversa", "determinante nullo", "traccia uguale a uno", 2),
    U("mat_decomposizione_qr_l3", "Matematica — Algebra Lineare", "Decomposizione QR", "lattice",
      "La decomposizione QR scrive una matrice come prodotto di una matrice ortogonale Q e di una triangolare superiore R. Si ottiene con Gram-Schmidt ed è alla base di algoritmi per i minimi quadrati e il calcolo degli autovalori.",
      "La decomposizione QR scompone una matrice nel prodotto di una ortogonale Q per una triangolare superiore R; nasce da Gram-Schmidt e serve per i minimi quadrati.",
      "In quali fattori scompone QR una matrice?", "ortogonale per triangolare superiore", "due matrici diagonali", "simmetrica per antisimmetrica", 0),
    U("mat_decomposizione_lu_l3", "Matematica — Algebra Lineare", "Decomposizione LU", "mathsurf",
      "La decomposizione LU fattorizza una matrice come prodotto di una triangolare inferiore L e una superiore U. Deriva dall'eliminazione di Gauss e rende efficiente la risoluzione di sistemi lineari e il calcolo del determinante.",
      "La decomposizione elle u scrive una matrice come prodotto di una triangolare inferiore per una superiore; nasce dall'eliminazione di Gauss e velocizza i sistemi lineari.",
      "Da quale procedimento deriva la decomposizione LU?", "dall'eliminazione di Gauss", "da Gram-Schmidt", "dal teorema spettrale", 1),
    U("mat_decomposizione_cholesky_l3", "Matematica — Algebra Lineare", "Decomposizione di Cholesky", "mathsurf",
      "La decomposizione di Cholesky fattorizza una matrice simmetrica definita positiva come prodotto di una triangolare inferiore per la sua trasposta. È circa due volte più efficiente della LU ed è usata in ottimizzazione e statistica.",
      "La decomposizione di Cholesky scrive una matrice simmetrica definita positiva come una triangolare inferiore per la sua trasposta; è più veloce della elle u.",
      "A quali matrici si applica la decomposizione di Cholesky?", "simmetriche definite positive", "a tutte le matrici quadrate", "solo alle ortogonali", 2),
    U("mat_minimi_quadrati_l3", "Matematica — Algebra Lineare", "Metodo dei minimi quadrati", "mathsurf",
      "Il metodo dei minimi quadrati trova la soluzione approssimata di un sistema sovradeterminato minimizzando la somma dei quadrati dei residui. La soluzione risolve le equazioni normali, che proiettano i dati sullo spazio delle colonne.",
      "Il metodo dei minimi quadrati minimizza la somma dei quadrati dei residui; la soluzione viene dalle equazioni normali e corrisponde a una proiezione ortogonale.",
      "Cosa minimizza il metodo dei minimi quadrati?", "la somma dei quadrati dei residui", "il numero delle equazioni", "il determinante del sistema", 0),
    U("mat_moore_penrose_l3", "Matematica — Algebra Lineare", "Pseudoinversa di Moore-Penrose", "mathsurf",
      "La pseudoinversa di Moore-Penrose generalizza l'inversa a matrici non quadrate o singolari. Fornisce la soluzione ai minimi quadrati di norma minima ed è definita da quattro proprietà, calcolabile tramite la decomposizione ai valori singolari.",
      "La pseudoinversa di Moore-Penrose estende l'inversa a matrici qualsiasi; dà la soluzione ai minimi quadrati di norma minima e si calcola con la decomposizione ai valori singolari.",
      "Cosa fornisce la pseudoinversa di Moore-Penrose?", "la soluzione ai minimi quadrati di norma minima", "sempre l'inversa esatta", "il determinante generalizzato", 1),
    U("mat_definite_positive_l3", "Matematica — Algebra Lineare", "Matrici definite positive", "spectrum3d",
      "Una matrice simmetrica è definita positiva se la forma quadratica associata è positiva per ogni vettore non nullo. Questo equivale ad avere tutti gli autovalori positivi o tutti i minori principali di testa positivi.",
      "Una matrice simmetrica è definita positiva se la sua forma quadratica è sempre positiva; equivale ad avere tutti gli autovalori positivi.",
      "Cosa caratterizza una matrice definita positiva?", "tutti gli autovalori positivi", "determinante negativo", "traccia nulla", 2),
    U("mat_forme_quadratiche_l3", "Matematica — Algebra Lineare", "Forme quadratiche", "mathsurf",
      "Una forma quadratica è un polinomio omogeneo di secondo grado nelle variabili, rappresentabile come x trasposto per A per x con A simmetrica. La sua segnatura, cioè i segni degli autovalori, ne classifica il comportamento geometrico.",
      "Una forma quadratica è un polinomio omogeneo di secondo grado, scritto come x trasposto per A per x; i segni degli autovalori ne danno la segnatura.",
      "Come si rappresenta una forma quadratica con una matrice?", "x trasposto per A per x", "A per x più b", "determinante di A", 0),
    U("mat_prodotto_tensoriale_l3", "Matematica — Algebra Lineare", "Prodotto tensoriale", "lattice",
      "Il prodotto tensoriale combina due spazi vettoriali in uno spazio più grande le cui dimensioni si moltiplicano. Formalizza le applicazioni bilineari ed è fondamentale in algebra multilineare, meccanica quantistica e teoria delle rappresentazioni.",
      "Il prodotto tensoriale unisce due spazi vettoriali in uno la cui dimensione è il prodotto delle dimensioni; rappresenta in modo universale le applicazioni bilineari.",
      "Come si combinano le dimensioni nel prodotto tensoriale?", "si moltiplicano", "si sommano", "restano invariate", 1),
    U("mat_traccia_matrice_l3", "Matematica — Algebra Lineare", "Traccia di una matrice", "spectrum3d",
      "La traccia di una matrice quadrata è la somma degli elementi diagonali ed è uguale alla somma degli autovalori. È invariante per similitudine e soddisfa la proprietà ciclica: la traccia di AB è uguale alla traccia di BA.",
      "La traccia è la somma degli elementi sulla diagonale, pari alla somma degli autovalori; è invariante per similitudine e la traccia di A B eguaglia quella di B A.",
      "A cosa è uguale la traccia di una matrice?", "alla somma degli autovalori", "al prodotto degli autovalori", "al determinante", 2),
    // Algebra Astratta
    U("mat_lagrange_gruppi_l3", "Matematica — Algebra Astratta", "Teorema di Lagrange sui gruppi", "platonic",
      "Il teorema di Lagrange afferma che in un gruppo finito l'ordine di ogni sottogruppo divide l'ordine del gruppo. Ne segue che l'ordine di ogni elemento divide l'ordine del gruppo e vincola fortemente la struttura dei sottogruppi.",
      "Il teorema di Lagrange dice che in un gruppo finito l'ordine di ogni sottogruppo divide l'ordine del gruppo; così anche l'ordine di ogni elemento lo divide.",
      "Cosa afferma il teorema di Lagrange sui gruppi?", "l'ordine del sottogruppo divide quello del gruppo", "ogni gruppo è ciclico", "ogni sottogruppo è normale", 0),
    U("mat_sottogruppi_normali_l3", "Matematica — Algebra Astratta", "Sottogruppi normali e gruppi quoziente", "torus",
      "Un sottogruppo è normale se è invariante per coniugio, cioè le sue classi laterali sinistre e destre coincidono. Solo con un sottogruppo normale si può costruire il gruppo quoziente, le cui classi laterali formano un nuovo gruppo.",
      "Un sottogruppo è normale se coincide con i suoi coniugati; solo allora le classi laterali formano un gruppo quoziente ben definito.",
      "Cosa serve per costruire un gruppo quoziente?", "un sottogruppo normale", "un sottogruppo ciclico", "un gruppo abeliano", 1),
    U("mat_teoremi_isomorfismo_l3", "Matematica — Algebra Astratta", "Teoremi di isomorfismo", "platonic",
      "I teoremi di isomorfismo legano omomorfismi e quozienti. Il primo afferma che l'immagine di un omomorfismo è isomorfa al quoziente del dominio per il nucleo. Descrivono come i quozienti riproducono strutture note.",
      "Il primo teorema di isomorfismo dice che l'immagine di un omomorfismo è isomorfa al dominio quozientato per il nucleo; gli altri legano quozienti e sottogruppi.",
      "A cosa è isomorfa l'immagine di un omomorfismo?", "al quoziente per il nucleo", "al nucleo stesso", "al prodotto diretto", 2),
    U("mat_gruppi_ciclici_l3", "Matematica — Algebra Astratta", "Gruppi ciclici", "rose",
      "Un gruppo ciclico è generato da un singolo elemento, le cui potenze producono tutti gli altri. I gruppi ciclici sono abeliani e, a meno di isomorfismo, sono gli interi per quelli infiniti o le classi di resti modulo n per quelli finiti.",
      "Un gruppo ciclico è generato da un solo elemento; è sempre abeliano ed è isomorfo agli interi oppure alle classi di resti modulo enne.",
      "Cosa caratterizza un gruppo ciclico?", "è generato da un solo elemento", "non è mai abeliano", "ha infiniti generatori", 0),
    U("mat_gruppo_simmetrico_l3", "Matematica — Algebra Astratta", "Gruppo simmetrico e permutazioni", "platonic",
      "Il gruppo simmetrico su n elementi è il gruppo di tutte le permutazioni di n oggetti e ha ordine n fattoriale. Ogni permutazione si scompone in cicli e in trasposizioni, e il segno distingue le permutazioni pari da quelle dispari.",
      "Il gruppo simmetrico su enne elementi contiene tutte le permutazioni ed ha ordine enne fattoriale; ogni permutazione si scompone in cicli e ha un segno.",
      "Qual è l'ordine del gruppo simmetrico su n elementi?", "n fattoriale", "n al quadrato", "due alla n", 1),
    U("mat_teorema_cayley_l3", "Matematica — Algebra Astratta", "Teorema di Cayley", "platonic",
      "Il teorema di Cayley afferma che ogni gruppo è isomorfo a un sottogruppo di un gruppo di permutazioni. Ogni elemento agisce sul gruppo per moltiplicazione, fornendo una rappresentazione concreta di qualunque gruppo astratto.",
      "Il teorema di Cayley dice che ogni gruppo è isomorfo a un sottogruppo di permutazioni; ogni elemento agisce traslando gli altri.",
      "A cosa è isomorfo ogni gruppo secondo Cayley?", "a un sottogruppo di permutazioni", "a un gruppo ciclico", "al gruppo banale", 2),
    U("mat_anelli_ideali_l3", "Matematica — Algebra Astratta", "Anelli e ideali", "lattice",
      "Un anello è un insieme con una somma e un prodotto che soddisfano opportune proprietà. Un ideale è un sottoinsieme assorbente rispetto al prodotto con gli elementi dell'anello e permette di costruire anelli quoziente, come per i gruppi.",
      "Un anello ha somma e prodotto; un ideale è chiuso per somma e assorbe i prodotti con l'anello, e serve a costruire l'anello quoziente.",
      "Cosa permette di costruire un ideale in un anello?", "l'anello quoziente", "un campo sempre", "un gruppo ciclico", 0),
    U("mat_campi_estensioni_l3", "Matematica — Algebra Astratta", "Campi ed estensioni di campo", "lattice",
      "Un campo è un anello commutativo in cui ogni elemento non nullo è invertibile. Un'estensione di campo amplia un campo per includere nuove radici; il suo grado è la dimensione come spazio vettoriale sul campo base.",
      "Un campo ha inversi per tutti gli elementi non nulli; un'estensione lo amplia aggiungendo radici, e il suo grado è la dimensione come spazio vettoriale.",
      "Cos'è il grado di un'estensione di campo?", "la dimensione come spazio vettoriale", "il numero degli elementi", "il determinante del campo", 1),
    U("mat_teoria_galois_l3", "Matematica — Algebra Astratta", "Teoria di Galois", "platonic",
      "La teoria di Galois associa a un'estensione di campo il suo gruppo di automorfismi e stabilisce una corrispondenza tra sottocampi e sottogruppi. Spiega perché le equazioni di grado cinque non sono risolubili per radicali.",
      "La teoria di Galois lega i sottocampi di un'estensione ai sottogruppi del suo gruppo di automorfismi; da qui l'irresolubilità per radicali del grado cinque.",
      "Cosa associa la teoria di Galois a un'estensione?", "un gruppo di automorfismi", "un singolo numero reale", "una matrice ortogonale", 2),
    U("mat_campi_finiti_l3", "Matematica — Algebra Astratta", "Campi finiti", "lattice",
      "Un campo finito ha un numero di elementi pari a una potenza di un primo, e per ogni tale potenza ne esiste uno unico a meno di isomorfismo. Il suo gruppo moltiplicativo è ciclico; sono usati in crittografia e nei codici correttori.",
      "Un campo finito ha un numero di elementi pari a una potenza di un primo ed è unico a meno di isomorfismo; il suo gruppo moltiplicativo è ciclico.",
      "Quanti elementi può avere un campo finito?", "una potenza di un primo", "qualsiasi numero pari", "solo un numero primo", 0),
    U("mat_domini_ideali_principali_l3", "Matematica — Algebra Astratta", "Domini a ideali principali", "lattice",
      "Un dominio a ideali principali è un dominio di integrità in cui ogni ideale è generato da un solo elemento. In esso vale la fattorizzazione unica; gli interi e i polinomi su un campo ne sono esempi classici.",
      "Un dominio a ideali principali ha ogni ideale generato da un solo elemento; vi vale la fattorizzazione unica, come negli interi e nei polinomi su un campo.",
      "Cosa caratterizza un dominio a ideali principali?", "ogni ideale ha un solo generatore", "non ha divisori dello zero mai", "è sempre un campo", 1),
    // Teoria dei Numeri
    U("mat_toziente_eulero_l3", "Matematica — Teoria dei Numeri", "Funzione toziente di Eulero", "fibonacci",
      "La funzione toziente di Eulero conta gli interi positivi fino a n coprimi con n. È moltiplicativa e compare nel teorema di Eulero, secondo cui a elevato al toziente di n è congruo a uno modulo n quando a è coprimo con n.",
      "La funzione toziente di Eulero conta gli interi fino a enne coprimi con enne; nel teorema di Eulero a elevato al toziente è congruo a uno modulo enne.",
      "Cosa conta la funzione toziente di Eulero?", "gli interi fino a n coprimi con n", "i divisori di n", "i primi minori di n", 2),
    U("mat_teorema_cinese_resto_l3", "Matematica — Teoria dei Numeri", "Teorema cinese del resto", "lattice",
      "Il teorema cinese del resto afferma che un sistema di congruenze con moduli a due a due coprimi ha un'unica soluzione modulo il prodotto dei moduli. Permette di ricostruire un numero dai suoi resti e scompone gli anelli di classi.",
      "Il teorema cinese del resto dice che un sistema di congruenze con moduli coprimi ha una sola soluzione modulo il prodotto dei moduli.",
      "Quale condizione chiede il teorema cinese del resto sui moduli?", "che siano a due a due coprimi", "che siano tutti primi", "che siano uguali", 0),
    U("mat_reciprocita_quadratica_l3", "Matematica — Teoria dei Numeri", "Reciprocità quadratica", "fibonacci",
      "La legge di reciprocità quadratica lega la risolubilità di x al quadrato congruo a p modulo q con quella di x al quadrato congruo a q modulo p, per primi dispari distinti. È un risultato centrale dimostrato da Gauss.",
      "La reciprocità quadratica collega il fatto che pi sia un residuo quadratico modulo q con il fatto che q lo sia modulo pi, per primi dispari distinti.",
      "Cosa collega la legge di reciprocità quadratica?", "i residui quadratici di due primi", "i divisori di un numero", "le radici di un polinomio", 1),
    U("mat_frazioni_continue_l3", "Matematica — Teoria dei Numeri", "Frazioni continue", "fibonacci",
      "Una frazione continua esprime un numero come somma di un intero e dell'inverso di un'altra frazione continua. I suoi convergenti sono le migliori approssimazioni razionali; la sezione aurea ha la frazione continua più lenta a convergere.",
      "Una frazione continua scrive un numero annidando inversi di interi; i suoi convergenti sono le migliori approssimazioni razionali, e la più lenta è la sezione aurea.",
      "Cosa forniscono i convergenti di una frazione continua?", "le migliori approssimazioni razionali", "i divisori del numero", "le cifre decimali esatte", 2),
    U("mat_equazione_pell_l3", "Matematica — Teoria dei Numeri", "Equazione di Pell", "fibonacci",
      "L'equazione di Pell è x al quadrato meno D per y al quadrato uguale a uno, con D intero positivo non quadrato. Ha infinite soluzioni intere, generate dalla soluzione fondamentale trovata tramite la frazione continua della radice di D.",
      "L'equazione di Pell è x quadro meno D per y quadro uguale a uno; ha infinite soluzioni intere, costruite dalla soluzione fondamentale via frazione continua.",
      "Quante soluzioni intere ha l'equazione di Pell?", "infinite", "al più una", "nessuna", 0),
    U("mat_interi_gauss_l3", "Matematica — Teoria dei Numeri", "Interi di Gauss", "lattice",
      "Gli interi di Gauss sono i numeri complessi con parte reale e immaginaria intere. Formano un dominio euclideo con fattorizzazione unica; la norma è la somma dei quadrati e serve a studiare quali primi sono somma di due quadrati.",
      "Gli interi di Gauss hanno parte reale e immaginaria intere; formano un dominio a fattorizzazione unica, con norma pari alla somma dei due quadrati.",
      "Cosa sono gli interi di Gauss?", "complessi con parti reale e immaginaria intere", "numeri primi dispari", "radici dell'unità", 1),
    U("mat_zeta_riemann_l3", "Matematica — Teoria dei Numeri", "Funzione zeta di Riemann", "spectrum3d",
      "La funzione zeta di Riemann è la somma degli inversi degli interi elevati a s, estesa analiticamente al piano complesso. L'ipotesi di Riemann congettura che tutti gli zeri non banali abbiano parte reale un mezzo e governa i primi.",
      "La funzione zeta di Riemann somma gli inversi degli interi elevati a s; l'ipotesi di Riemann dice che i suoi zeri non banali hanno parte reale un mezzo.",
      "Cosa congettura l'ipotesi di Riemann sugli zeri non banali?", "hanno parte reale un mezzo", "sono tutti reali", "sono finiti", 2),
    U("mat_teorema_numeri_primi_l3", "Matematica — Teoria dei Numeri", "Teorema dei numeri primi", "fibonacci",
      "Il teorema dei numeri primi descrive la distribuzione asintotica dei primi: il numero di primi fino a n è circa n diviso il logaritmo naturale di n. La densità dei primi diminuisce lentamente al crescere di n.",
      "Il teorema dei numeri primi dice che i primi fino a enne sono circa enne diviso il logaritmo di enne; la loro densità cala lentamente.",
      "Quanti primi ci sono approssimativamente fino a n?", "circa n diviso il logaritmo di n", "circa la radice di n", "circa n al quadrato", 0),
    // Geometria
    U("mat_geometria_proiettiva_l3", "Matematica — Geometria", "Geometria proiettiva", "mathsurf",
      "La geometria proiettiva aggiunge punti all'infinito allo spazio ordinario, così che due rette qualsiasi si incontrano sempre. Vale il principio di dualità tra punti e rette, e le proprietà si conservano per proiezioni.",
      "La geometria proiettiva aggiunge punti all'infinito, così che due rette si incontrano sempre; vale la dualità tra punti e rette.",
      "Cosa aggiunge la geometria proiettiva allo spazio ordinario?", "i punti all'infinito", "una metrica euclidea", "un prodotto scalare", 1),
    U("mat_quaternioni_l3", "Matematica — Geometria", "Quaternioni", "tesseract",
      "I quaternioni estendono i numeri complessi con tre unità immaginarie i, j, k che soddisfano i al quadrato uguale a j al quadrato uguale a k al quadrato uguale a i j k uguale a meno uno. La moltiplicazione non è commutativa e descrivono le rotazioni nello spazio.",
      "I quaternioni estendono i complessi con tre unità immaginarie i, j, k; il prodotto non è commutativo e servono a rappresentare le rotazioni nello spazio.",
      "Quale proprietà manca alla moltiplicazione dei quaternioni?", "la commutatività", "l'associatività", "l'esistenza dell'inverso", 2),
    U("mat_frenet_serret_l3", "Matematica — Geometria", "Formule di Frenet-Serret", "helicoid",
      "Le formule di Frenet-Serret descrivono il moto di una curva nello spazio tramite il triedro di tangente, normale e binormale. Legano le loro derivate alla curvatura, che misura la piegatura, e alla torsione, che misura l'uscita dal piano.",
      "Le formule di Frenet-Serret usano tangente, normale e binormale per descrivere una curva; curvatura e torsione ne regolano la piegatura e l'uscita dal piano.",
      "Quali grandezze compaiono nelle formule di Frenet-Serret?", "curvatura e torsione", "massa e velocità", "area e volume", 0),
    U("mat_curvatura_gaussiana_l3", "Matematica — Geometria", "Curvatura gaussiana delle superfici", "mathsurf",
      "La curvatura gaussiana di una superficie è il prodotto delle due curvature principali. Il teorema egregio di Gauss afferma che è intrinseca: dipende solo dalle misure sulla superficie e non da come essa è immersa nello spazio.",
      "La curvatura gaussiana è il prodotto delle due curvature principali; per il teorema egregio di Gauss è intrinseca e non cambia piegando la superficie senza stirarla.",
      "Cosa afferma il teorema egregio di Gauss?", "la curvatura gaussiana è intrinseca", "ogni superficie è piatta", "la curvatura è sempre nulla", 1),
    U("mat_geodetiche_l3", "Matematica — Geometria", "Geodetiche", "mathsurf",
      "Una geodetica è la curva localmente più breve tra due punti su una superficie e generalizza la retta. Ha accelerazione tangente nulla rispetto alla superficie; su una sfera le geodetiche sono gli archi di cerchio massimo.",
      "Una geodetica è il cammino più breve localmente su una superficie e generalizza la retta; sulla sfera sono gli archi di cerchio massimo.",
      "Cosa sono le geodetiche su una sfera?", "archi di cerchio massimo", "i paralleli", "le rette tangenti", 2),
    U("mat_prima_forma_fondamentale_l3", "Matematica — Geometria", "Prima forma fondamentale", "mathsurf",
      "La prima forma fondamentale di una superficie è il prodotto scalare indotto sui vettori tangenti e permette di misurare lunghezze, angoli e aree sulla superficie. Codifica la geometria intrinseca indipendente dall'immersione.",
      "La prima forma fondamentale dà il prodotto scalare sui vettori tangenti e consente di misurare lunghezze, angoli e aree sulla superficie.",
      "Cosa permette di misurare la prima forma fondamentale?", "lunghezze, angoli e aree", "solo la curvatura", "la torsione delle curve", 0),
    // Topologia
    U("mat_varieta_differenziabili_l3", "Matematica — Topologia", "Varietà differenziabili", "mathsurf",
      "Una varietà differenziabile è uno spazio che localmente assomiglia allo spazio euclideo tramite carte compatibili in modo liscio. Permette di fare calcolo differenziale su oggetti curvi ed è il contesto della geometria e della fisica moderna.",
      "Una varietà differenziabile è localmente simile allo spazio euclideo tramite carte lisce; su di essa si fa calcolo differenziale anche su oggetti curvi.",
      "A cosa assomiglia localmente una varietà differenziabile?", "allo spazio euclideo", "a una sfera sempre", "a un insieme finito", 1),
    U("mat_omotopia_l3", "Matematica — Topologia", "Omotopia", "torus",
      "L'omotopia è una deformazione continua di una funzione o di un cammino in un'altra. Due cammini sono omotopi se uno si deforma nell'altro; il gruppo fondamentale raccoglie le classi di cammini chiusi e misura i buchi dello spazio.",
      "L'omotopia deforma con continuità un cammino in un altro; il gruppo fondamentale raccoglie le classi dei cammini chiusi e rivela i buchi dello spazio.",
      "Cosa misura il gruppo fondamentale?", "i cammini chiusi non contraibili", "la curvatura dello spazio", "il volume dello spazio", 2),
    U("mat_omologia_l3", "Matematica — Topologia", "Omologia", "torus",
      "L'omologia associa a uno spazio dei gruppi che contano i buchi di diversa dimensione: componenti connesse, anelli, cavità. Si costruisce da cicli modulo bordi ed è un invariante topologico calcolabile e robusto.",
      "L'omologia assegna a uno spazio gruppi che contano i buchi di varie dimensioni, costruiti come cicli modulo bordi; è un invariante topologico.",
      "Cosa contano i gruppi di omologia?", "i buchi di varie dimensioni", "i punti dello spazio", "gli angoli delle facce", 0),
    U("mat_numeri_betti_l3", "Matematica — Topologia", "Numeri di Betti", "torus",
      "I numeri di Betti sono i ranghi dei gruppi di omologia e contano i buchi indipendenti in ogni dimensione: il primo le componenti connesse, il secondo gli anelli, il terzo le cavità. La loro somma alternata è la caratteristica di Eulero.",
      "I numeri di Betti contano i buchi indipendenti di ogni dimensione: componenti, anelli, cavità; la loro somma a segni alterni è la caratteristica di Eulero.",
      "Cosa contano i numeri di Betti?", "i buchi indipendenti per dimensione", "i vertici del poliedro", "le simmetrie dello spazio", 1),
    U("mat_spazi_rivestimento_l3", "Matematica — Topologia", "Spazi di rivestimento", "helicoid",
      "Uno spazio di rivestimento proietta su uno spazio base in modo che ogni punto abbia un intorno le cui controimmagini sono copie disgiunte. La retta reale riveste il cerchio avvolgendosi; i rivestimenti corrispondono ai sottogruppi del gruppo fondamentale.",
      "Uno spazio di rivestimento copre lo spazio base con fogli localmente disgiunti; la retta avvolge il cerchio, e i rivestimenti corrispondono ai sottogruppi del gruppo fondamentale.",
      "Cosa riveste la retta reale avvolgendosi?", "il cerchio", "la sfera", "il toro pieno", 2),
    U("mat_geometria_iperbolica_l3", "Matematica — Geometria", "Geometria iperbolica", "mathsurf",
      "La geometria iperbolica nega il postulato delle parallele: per un punto esterno a una retta passano infinite parallele. Ha curvatura costante negativa, la somma degli angoli di un triangolo è minore di pi greco e l'area cresce con il difetto angolare.",
      "Nella geometria iperbolica per un punto passano infinite parallele a una retta; la curvatura è negativa e la somma degli angoli di un triangolo è minore di pi greco.",
      "Quante parallele a una retta passano per un punto esterno nel piano iperbolico?", "infinite", "esattamente una", "nessuna", 0),
    // Probabilità e Statistica
    U("mat_funzione_generatrice_momenti_l3", "Matematica — Probabilità", "Funzione generatrice dei momenti", "mathsurf",
      "La funzione generatrice dei momenti di una variabile aleatoria è il valore atteso di e elevato a t per X. Le sue derivate nell'origine danno i momenti, e quando esiste determina univocamente la distribuzione.",
      "La funzione generatrice dei momenti è il valore atteso di e elevato a t per X; le sue derivate in zero danno i momenti e identificano la distribuzione.",
      "Cosa si ottiene derivando la funzione generatrice dei momenti nell'origine?", "i momenti della variabile", "la mediana", "la funzione di ripartizione", 1),
    U("mat_legge_grandi_numeri_l3", "Matematica — Probabilità", "Legge dei grandi numeri", "fibonacci",
      "La legge dei grandi numeri afferma che la media di molte osservazioni indipendenti con la stessa distribuzione tende al valore atteso al crescere del numero di prove. Giustifica la frequenza relativa come stima della probabilità.",
      "La legge dei grandi numeri dice che la media di tante prove indipendenti tende al valore atteso; così la frequenza osservata approssima la probabilità.",
      "A cosa tende la media campionaria secondo la legge dei grandi numeri?", "al valore atteso", "a zero sempre", "alla varianza", 2),
    U("mat_martingale_l3", "Matematica — Probabilità", "Martingale", "phase",
      "Una martingala è un processo stocastico in cui il valore atteso futuro, data tutta l'informazione presente, è uguale al valore attuale. Modella un gioco equo e sta alla base della teoria dell'integrazione stocastica e della finanza.",
      "Una martingala è un processo in cui la previsione del valore futuro, nota la storia, coincide con il valore attuale: è il modello del gioco equo.",
      "Cosa caratterizza una martingala?", "l'attesa futura uguale al valore attuale", "la crescita esponenziale", "l'indipendenza totale dal passato", 0),
    U("mat_moto_browniano_l3", "Matematica — Probabilità", "Moto browniano", "lorenz",
      "Il moto browniano è un processo stocastico continuo con incrementi indipendenti e gaussiani, di media nulla e varianza proporzionale al tempo. Le sue traiettorie sono continue ma non derivabili in alcun punto e modella la diffusione.",
      "Il moto browniano ha incrementi indipendenti e gaussiani, con varianza proporzionale al tempo; le sue traiettorie sono continue ma mai derivabili.",
      "Come sono le traiettorie del moto browniano?", "continue ma non derivabili", "lisce e derivabili", "costanti a tratti", 1),
    U("mat_processo_poisson_l3", "Matematica — Probabilità", "Processo di Poisson", "phase",
      "Il processo di Poisson conta eventi che accadono in modo indipendente a tasso costante lambda. Il numero di eventi in un intervallo segue una distribuzione di Poisson e i tempi di attesa tra eventi sono esponenziali e senza memoria.",
      "Il processo di Poisson conta eventi indipendenti a tasso lambda; gli eventi in un intervallo seguono la Poisson e i tempi di attesa sono esponenziali.",
      "Quale distribuzione hanno i tempi di attesa in un processo di Poisson?", "esponenziale", "uniforme", "normale", 2),
    U("mat_entropia_shannon_l3", "Matematica — Statistica", "Entropia di Shannon", "gas",
      "L'entropia di Shannon misura l'incertezza media di una sorgente di informazione come meno la somma delle probabilità per il loro logaritmo. È massima per distribuzioni uniformi e fissa il limite teorico alla compressione dei dati.",
      "L'entropia di Shannon misura l'incertezza media come meno la sommatoria delle probabilità per il loro logaritmo; è massima quando tutti gli esiti sono equiprobabili.",
      "Quando l'entropia di Shannon è massima?", "per una distribuzione uniforme", "quando un esito è certo", "quando ci sono due soli esiti", 0),
    U("mat_massima_verosimiglianza_l3", "Matematica — Statistica", "Stima di massima verosimiglianza", "mathsurf",
      "La stima di massima verosimiglianza sceglie i parametri che rendono massima la probabilità dei dati osservati. Si trova massimizzando la funzione di verosimiglianza, spesso tramite il suo logaritmo, ed è efficiente per grandi campioni.",
      "La massima verosimiglianza sceglie i parametri che rendono più probabili i dati osservati, massimizzando la verosimiglianza o il suo logaritmo.",
      "Cosa massimizza la stima di massima verosimiglianza?", "la probabilità dei dati osservati", "la varianza dei dati", "il numero dei parametri", 1),
    U("mat_regressione_lineare_l3", "Matematica — Statistica", "Regressione lineare ai minimi quadrati", "mathsurf",
      "La regressione lineare ai minimi quadrati modella una variabile come combinazione lineare di predittori, stimando i coefficienti che minimizzano la somma dei quadrati dei residui. La retta di regressione passa per il baricentro dei dati.",
      "La regressione lineare ai minimi quadrati adatta una retta o un piano ai dati minimizzando la somma dei quadrati dei residui; passa per il baricentro dei punti.",
      "Cosa minimizza la regressione ai minimi quadrati?", "la somma dei quadrati dei residui", "la somma dei valori assoluti", "il numero dei dati", 2),
    U("mat_test_chi_quadro_l3", "Matematica — Statistica", "Test del chi quadro", "mathsurf",
      "Il test del chi quadro confronta frequenze osservate e attese per valutare l'adattamento o l'indipendenza tra variabili categoriali. La statistica somma gli scarti quadratici relativi alle attese e si confronta con la distribuzione chi quadro.",
      "Il test del chi quadro confronta frequenze osservate e attese sommando gli scarti quadratici divisi per le attese, per valutare adattamento o indipendenza.",
      "Cosa confronta il test del chi quadro?", "frequenze osservate e attese", "medie e varianze", "mediane di due gruppi", 0),
    U("mat_monte_carlo_l3", "Matematica — Statistica", "Metodo Monte Carlo", "logistic",
      "Il metodo Monte Carlo stima quantità deterministiche, come integrali o probabilità, tramite campionamento casuale ripetuto. L'errore decresce come uno su radice del numero di campioni, indipendentemente dalla dimensione del problema.",
      "Il metodo Monte Carlo stima integrali e probabilità con campioni casuali ripetuti; l'errore cala come uno su radice del numero di campioni.",
      "Come decresce l'errore nel metodo Monte Carlo?", "come uno su radice di N", "come uno su N al quadrato", "resta costante", 1),
    U("mat_markov_pagerank_l3", "Matematica — Probabilità", "Catene di Markov e PageRank", "spectrum3d",
      "Una catena di Markov evolve tra stati con probabilità che dipendono solo dallo stato attuale. PageRank modella la navigazione web come catena di Markov e classifica le pagine con la distribuzione stazionaria, autovettore della matrice di transizione.",
      "Una catena di Markov passa tra stati dipendendo solo dal presente; PageRank usa la sua distribuzione stazionaria, autovettore della matrice di transizione, per ordinare le pagine.",
      "Cosa usa PageRank per classificare le pagine?", "la distribuzione stazionaria", "il numero di parole", "la data di creazione", 2),
    // Matematica Discreta
    U("mat_relazioni_ricorrenza_l3", "Matematica — Matematica Discreta", "Relazioni di ricorrenza", "fibonacci",
      "Una relazione di ricorrenza definisce ogni termine di una successione in funzione dei precedenti. Quelle lineari a coefficienti costanti si risolvono con l'equazione caratteristica; la successione di Fibonacci ne è l'esempio classico.",
      "Una relazione di ricorrenza definisce ogni termine dai precedenti; quelle lineari si risolvono con l'equazione caratteristica, come per la successione di Fibonacci.",
      "Come si risolvono le ricorrenze lineari a coefficienti costanti?", "con l'equazione caratteristica", "con la regola di Cramer", "solo con la trasformata di Laplace", 0),
    U("mat_funzioni_generatrici_l3", "Matematica — Matematica Discreta", "Funzioni generatrici", "fibonacci",
      "Una funzione generatrice codifica una successione come coefficienti di una serie di potenze formale. Trasforma relazioni ricorsive e problemi di conteggio in manipolazioni algebriche, permettendo di ricavare formule chiuse.",
      "Una funzione generatrice mette i termini di una successione come coefficienti di una serie di potenze; così il conteggio e le ricorrenze diventano algebra.",
      "Come codifica una successione una funzione generatrice?", "come coefficienti di una serie di potenze", "come radici di un polinomio", "come autovalori di una matrice", 1),
    U("mat_numeri_catalan_l3", "Matematica — Matematica Discreta", "Numeri di Catalan", "fibonacci",
      "I numeri di Catalan contano molte strutture combinatorie, come le parentesizzazioni, gli alberi binari e i cammini che non scendono sotto la diagonale. L'ennesimo è il coefficiente binomiale due n su n diviso n più uno.",
      "I numeri di Catalan contano parentesizzazioni, alberi binari e cammini sotto la diagonale; l'ennesimo è il binomiale due enne su enne diviso enne più uno.",
      "Cosa contano i numeri di Catalan?", "alberi binari e parentesizzazioni", "i numeri primi", "le permutazioni pari", 2),
    U("mat_inclusione_esclusione_l3", "Matematica — Matematica Discreta", "Principio di inclusione-esclusione", "lattice",
      "Il principio di inclusione-esclusione conta gli elementi di un'unione di insiemi sommando le cardinalità, sottraendo le intersezioni a coppie, riaggiungendo quelle a terne e così via con segni alterni. Corregge i conteggi doppi.",
      "Il principio di inclusione-esclusione conta un'unione sommando gli insiemi, togliendo le intersezioni a coppie, riaggiungendo quelle a terne, con segni alterni.",
      "Cosa corregge il principio di inclusione-esclusione?", "i conteggi ripetuti delle intersezioni", "gli errori di arrotondamento", "le probabilità negative", 0),
    U("mat_teoria_ramsey_l3", "Matematica — Matematica Discreta", "Teoria di Ramsey", "lattice",
      "La teoria di Ramsey studia l'emergere inevitabile di ordine in strutture grandi. Il teorema di Ramsey afferma che colorando gli spigoli di un grafo completo abbastanza grande compare sempre un sottografo monocromatico di dimensione fissata.",
      "La teoria di Ramsey dice che in strutture abbastanza grandi l'ordine è inevitabile: colorando un grafo completo grande compare sempre un sottografo monocromatico.",
      "Cosa garantisce il teorema di Ramsey in un grafo completo grande?", "un sottografo monocromatico", "un ciclo hamiltoniano", "un albero ricoprente minimo", 1),
    U("mat_flusso_massimo_taglio_minimo_l3", "Matematica — Matematica Discreta", "Flusso massimo e taglio minimo", "lattice",
      "Il teorema del flusso massimo e taglio minimo afferma che in una rete il massimo flusso dalla sorgente al pozzo è uguale alla capacità minima di un taglio che li separa. È alla base di algoritmi di ottimizzazione su grafi.",
      "Il teorema flusso massimo taglio minimo dice che il massimo flusso da sorgente a pozzo eguaglia la capacità del taglio minimo che li separa.",
      "A cosa è uguale il flusso massimo in una rete?", "alla capacità del taglio minimo", "al numero di nodi", "alla somma di tutte le capacità", 2),
    // Logica e Analisi Numerica
    U("mat_p_contro_np_l3", "Matematica — Logica", "Problema P contro NP", "mathsurf",
      "Il problema P contro NP chiede se ogni problema la cui soluzione è verificabile rapidamente sia anche risolubile rapidamente. È il più celebre problema aperto dell'informatica teorica; i problemi NP-completi sono i più difficili in NP.",
      "Il problema P contro NP chiede se tutto ciò che si verifica in fretta si possa anche risolvere in fretta; è il grande problema aperto dell'informatica teorica.",
      "Cosa chiede il problema P contro NP?", "se verificare veloce implichi risolvere veloce", "se esistano infiniti primi", "se ogni grafo sia planare", 0),
    U("mat_macchine_turing_l3", "Matematica — Logica", "Macchine di Turing", "mathsurf",
      "Una macchina di Turing è un modello astratto di calcolo con un nastro infinito e una testina che legge, scrive e si sposta secondo regole. Definisce formalmente la calcolabilità; il problema della fermata è indecidibile.",
      "Una macchina di Turing usa un nastro infinito e una testina guidata da regole; definisce cosa è calcolabile, e il problema della fermata è indecidibile.",
      "Cosa definisce formalmente la macchina di Turing?", "la calcolabilità", "la continuità", "la convergenza di serie", 1),
    U("mat_godel_incompletezza_l3", "Matematica — Logica", "Teoremi di incompletezza di Gödel", "mobius",
      "I teoremi di incompletezza di Gödel affermano che ogni sistema formale coerente e abbastanza potente contiene enunciati veri ma non dimostrabili al suo interno, e non può dimostrare la propria coerenza. Limitano i sistemi assiomatici.",
      "I teoremi di incompletezza di Gödel dicono che ogni sistema coerente abbastanza potente ha verità indimostrabili al suo interno e non può provare la propria coerenza.",
      "Cosa affermano i teoremi di incompletezza di Gödel?", "esistono verità indimostrabili nel sistema", "ogni enunciato è dimostrabile", "la matematica è completa", 2),
    U("mat_metodo_newton_l3", "Matematica — Analisi Numerica", "Metodo di Newton (numerico)", "logistic",
      "Il metodo di Newton approssima gli zeri di una funzione iterando la formula x nuovo uguale x meno f di x diviso la derivata di f in x. Converge quadraticamente vicino a una radice semplice, raddoppiando le cifre esatte a ogni passo.",
      "Il metodo di Newton cerca gli zeri iterando x meno effe di x diviso la derivata di effe in x; vicino a una radice semplice converge quadraticamente.",
      "Quanto è veloce la convergenza del metodo di Newton vicino a una radice semplice?", "quadratica", "lineare", "logaritmica", 0),
    U("mat_quadratura_gauss_l3", "Matematica — Analisi Numerica", "Quadratura di Gauss", "mathsurf",
      "La quadratura di Gauss approssima un integrale con una somma pesata di valori della funzione in nodi scelti ottimamente. Con n nodi integra esattamente i polinomi fino al grado due n meno uno, legati ai polinomi ortogonali.",
      "La quadratura di Gauss stima un integrale come somma pesata di valori in nodi ottimali; con enne nodi è esatta per i polinomi fino al grado due enne meno uno.",
      "Fino a quale grado integra esattamente la quadratura di Gauss con n nodi?", "fino al grado 2n meno 1", "fino al grado n", "fino al grado n meno 1", 1),
  ];
  BIOSPEC_TOPICS = BIOSPEC_TOPICS.concat(CAT_LOTTI3);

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
