/* bsi-teoria-g.js — teoria delle sezioni (lotto G: spaziotempo curvo e wormhole). BioSpecInfo · © Samuele Pio Provenzano */
(function (g) {
  'use strict';
  var T = g.BSITeoriaDati = g.BSITeoriaDati || {};
  T['sastrowh'] = {
    titolo: 'Spaziotempo curvo, equazioni di Einstein e wormhole',
    sintesi: 'Nella relatività generale la gravità non è una forza ma la curvatura dello spaziotempo, e la curvatura la decidono energia e pressione attraverso le equazioni di Einstein. Le stesse equazioni ammettono soluzioni con una «gola» che unisce due regioni lontane, i wormhole: attraversarli richiederebbe però materia con energia negativa in quantità che nessun processo noto produce.',
    paragrafi: [
      { titolo: 'Dalla forza alla geometria', testo: 'Il principio di equivalenza dice che in una regione abbastanza piccola un osservatore in caduta libera non avverte la gravità: un ascensore che cade è, localmente, un laboratorio inerziale. Einstein ne trasse che la gravità non va descritta come una forza, ma come la geometria dello spaziotempo. Le distanze e i tempi si misurano con la metrica g_μν, e i corpi liberi seguono geodetiche, le curve che rendono stazionario il tempo proprio. Ciò che resta della gravità, e che nessun ascensore può cancellare, è la differenza fra le accelerazioni di punti vicini: la forza di marea, che è la manifestazione fisica della curvatura, descritta dal tensore di Riemann.' },
      { titolo: 'Le equazioni di campo', testo: 'La materia dice allo spaziotempo come curvarsi attraverso G_μν + Λg_μν = (8πG/c⁴)T_μν. A sinistra c\'è il tensore di Einstein, costruito con la curvatura di Ricci e lo scalare di curvatura, e il termine con la costante cosmologica Λ; a destra il tensore energia-impulso, che contiene densità di energia, flussi di quantità di moto e pressioni. Il coefficiente 8πG/c⁴ vale circa 2,1×10⁻⁴³ s²/(kg·m): serve un\'enorme concentrazione di energia per curvare apprezzabilmente lo spaziotempo. Nel limite di campo debole e velocità piccole le equazioni si riducono alla legge di Newton, con il potenziale gravitazionale legato alla componente temporale della metrica.' },
      { titolo: 'Quanto è curvo lo spaziotempo vicino a corpi veri', testo: 'Fuori da una massa sferica la soluzione esatta è quella di Schwarzschild, con raggio caratteristico r_s = 2GM/c²: 8,9 mm per la Terra, 2,95 km per il Sole. Una misura invariante della curvatura è lo scalare di Kretschmann, K = 12 r_s²/r⁶, e la sua radice quarta inversa dà la lunghezza su cui la curvatura si fa sentire: alla superficie della Terra è circa 10¹¹ m, molto più grande del pianeta, mentre per una stella di neutroni di 1,4 masse solari e 12 km di raggio scende a una decina di chilometri, e lì la relatività generale non è più una piccola correzione. All\'orizzonte di un buco nero di dieci masse solari l\'accelerazione di marea su un corpo di 2 m supera 10⁸ m/s², mentre all\'orizzonte di Sgr A* è di un millesimo di m/s²: la marea all\'orizzonte scala come 1/M², quindi i buchi neri più grandi hanno orizzonti più dolci.' },
      { titolo: 'Il tempo e le verifiche sperimentali', testo: 'Un orologio fermo a distanza r da una massa scorre più lento di uno lontanissimo secondo dτ/dt = √(1 − r_s/r). L\'effetto è stato misurato con i raggi gamma nella torre di Harvard da Pound e Rebka nel 1959, con orologi atomici in aereo da Hafele e Keating nel 1971 e con orologi ottici sollevati di 33 cm nel 2010. I satelliti GPS lo devono correggere ogni giorno. Le altre prove classiche sono l\'avanzamento anomalo del perielio di Mercurio di 43″ al secolo, la deflessione della luce di 1,75″ al bordo del Sole, il ritardo di Shapiro; quelle moderne sono le onde gravitazionali osservate da LIGO dal 2015 e le immagini dell\'ombra di M87* e di Sgr A* prodotte dall\'Event Horizon Telescope.' },
      { titolo: 'I wormhole come soluzioni', testo: 'La soluzione di Schwarzschild estesa contiene già un ponte fra due regioni asintoticamente piatte, trovato da Einstein e Rosen nel 1935. Non è attraversabile: la gola si apre e si richiude più in fretta di quanto la luce possa passare, come mostrarono Fuller e Wheeler nel 1962, ed è nascosta dietro un orizzonte. Nel 1988 Morris e Thorne rovesciarono la domanda e cercarono una geometria statica, senza orizzonte e con maree sopportabili: ds² = −e^(2Φ)c²dt² + dr²/(1 − b(r)/r) + r²dΩ². La funzione di forma b(r) fissa la gola nel punto in cui b(r₀) = r₀, e la condizione che la gola si allarghi da entrambe le parti richiede b′(r₀) < 1. Il diagramma di immersione, z(r) = ∫ dr/√(r/b(r) − 1), mostra la fetta equatoriale dello spazio come una superficie con due bocche: per il wormhole di Ellis, con b = b₀²/r, vale z = b₀ arccosh(r/b₀).' },
      { titolo: 'La materia esotica', testo: 'Inserendo la metrica nelle equazioni di Einstein si ricava che materia serve. Con Φ = 0 la densità di energia è ρc² = c⁴b′/(8πG r²) e la pressione radiale è p_r = −c⁴b/(8πG r³), una tensione. Alla gola la somma ρc² + p_r risulta negativa per qualunque forma ammissibile: è violata la condizione di energia nulla, che ogni materia classica nota rispetta. La tensione alla gola vale c⁴/(8πG b₀²), cioè 4,8×10⁴² Pa per una gola di un metro e ancora 5×10¹⁰ Pa per una gola larga un anno luce. L\'energia negativa esiste davvero in fisica quantistica, per esempio fra le lastre dell\'effetto Casimir, ma in quantità minuscole e, per le disuguaglianze quantistiche di Ford e Roman, confinata in strati sottilissimi o per tempi brevissimi. Visser, Kar e Dadhich hanno mostrato che la quantità totale di materia esotica può essere resa piccola con forme opportune, ma non nulla.' },
      { titolo: 'Che cosa è dimostrato e che cosa no', testo: 'Sono misurate le previsioni della relatività generale in campo debole e forte: dilatazione del tempo, deflessione della luce, onde gravitazionali, ombre dei buchi neri. È teoria consolidata che un wormhole attraversabile richiederebbe la violazione della condizione di energia nulla. È un\'ipotesi seria, studiata in gravità quantistica, che entanglement e geometria siano legati, l\'idea ER = EPR di Maldacena e Susskind, e alcuni modelli teorici con effetti quantistici ammettono wormhole attraversabili. È speculazione che un wormhole possa essere costruito o trovato in natura: nessuno è mai stato osservato. Morris, Thorne e Yurtsever mostrarono che un wormhole attraversabile potrebbe diventare una macchina del tempo; Hawking propose la congettura di protezione della cronologia, secondo cui le fluttuazioni quantistiche lo impedirebbero. Resta una congettura.' }
    ],
    formule: [
      ['G_μν + Λg_μν = (8πG/c⁴)·T_μν', 'equazioni di campo di Einstein: G_μν tensore di Einstein (curvatura), Λ costante cosmologica, g_μν metrica, T_μν tensore energia-impulso; 8πG/c⁴ ≈ 2,08×10⁻⁴³ s²/(kg·m)'],
      ['r_s = 2GM/c²', 'raggio di Schwarzschild di una massa M; per il Sole 2,95 km, per la Terra 8,9 mm'],
      ['dτ/dt = √(1 − r_s/r)', 'rapporto fra il tempo proprio di un orologio fermo a distanza r e il tempo di un osservatore all\'infinito, fuori da una massa sferica'],
      ['K = R_αβγδ R^αβγδ = 12·r_s²/r⁶', 'scalare di Kretschmann di Schwarzschild, misura invariante della curvatura; K^(−1/4) è la lunghezza di curvatura'],
      ['Δa = 2GM·L/r³', 'accelerazione di marea radiale fra gli estremi di un corpo lungo L a distanza r: è la parte della gravità che nessun sistema in caduta libera elimina'],
      ['ds² = −e^(2Φ)c²dt² + dr²/(1 − b(r)/r) + r²dΩ²', 'metrica del wormhole di Morris e Thorne: Φ(r) funzione di spostamento verso il rosso, b(r) funzione di forma, gola in b(r₀) = r₀'],
      ['ρc² + p_r = c⁴(b′r − b)/(8πG r³) < 0 alla gola', 'violazione della condizione di energia nulla (con Φ = 0): densità di energia più pressione radiale negativa, cioè materia esotica'],
      ['ρ_Casimir = −π²ħc/(720 a⁴)', 'densità di energia del vuoto fra due lastre conduttrici ideali a distanza a, rispetto al vuoto libero: negativa e piccolissima; ciò che si misura è la forza fra le lastre']
    ],
    ipotesi: [
      'La relatività generale è una teoria classica: vicino alla singolarità o su scale della lunghezza di Planck, 1,6×10⁻³⁵ m, servirebbe una teoria quantistica della gravità che ancora non c\'è.',
      'La metrica di Schwarzschild vale nel vuoto fuori da una massa sferica, statica e senza carica; per corpi che ruotano serve la soluzione di Kerr.',
      'La forza di marea Δa = 2GM·L/r³ è l\'approssimazione per un corpo piccolo rispetto alla lunghezza di curvatura.',
      'Il wormhole di Morris e Thorne è una soluzione costruita a partire dalla geometria: si sceglie la forma e si ricava la materia necessaria, che poi va giudicata fisicamente.',
      'Le stime della massa esotica fatte integrando ρ sul volume coordinato danno solo l\'ordine di grandezza; misure più fini, come quella di Visser, Kar e Dadhich, mostrano che la quantità dipende molto dalla forma scelta.'
    ],
    errori: [
      'Dire che il buco nero «risucchia» tutto: a grande distanza la sua gravità è quella di qualunque corpo di uguale massa; la Terra continuerebbe a orbitare se il Sole diventasse un buco nero di una massa solare.',
      'Pensare che all\'orizzonte accada qualcosa di locale e violento: per un buco nero supermassiccio la marea all\'orizzonte è minima; l\'orizzonte è una superficie causale, non un muro.',
      'Confondere il diagramma di immersione con lo spazio reale: la terza dimensione del disegno non esiste, serve solo a rappresentare le distanze dentro la fetta di spazio.',
      'Credere che l\'esperimento sul processore quantistico Sycamore del 2022 abbia creato un wormhole: ha simulato la dinamica di un modello olografico con pochi qubit.',
      'Usare la dilatazione del tempo gravitazionale come se dipendesse dalla forza di gravità locale: dipende dal potenziale, cioè da r_s/r, non da GM/r².'
    ],
    esempio: { testo: 'Un astronauta lungo 2 m cade verso un buco nero di 10 masse solari, con M☉ = 1,989×10³⁰ kg. Quanto vale l\'accelerazione di marea all\'orizzonte? Si calcola r_s = 2GM/c² = 2·6,674×10⁻¹¹·1,989×10³¹/(2,998×10⁸)² ≈ 2,95×10⁴ m, poi Δa = 2GM·L/r_s³ = 2·1,327×10²¹·2/(2,95×10⁴)³ ≈ 2,1×10⁸ m/s². Rifai il conto per Sgr A*, 4,3 milioni di masse solari: r_s ≈ 1,27×10¹⁰ m e Δa ≈ 1,1×10⁻³ m/s².', risultato: 'circa 2×10⁸ m/s², venti milioni di g, per il buco nero stellare; circa 10⁻³ m/s² per Sgr A*, impercettibile' },
    fonti: [
      'S. M. Carroll, Spacetime and Geometry: An Introduction to General Relativity, Addison-Wesley 2004, capitoli 3–5 (curvatura, equazioni di Einstein, Schwarzschild)',
      'J. B. Hartle, Gravity: An Introduction to Einstein\'s General Relativity, Addison-Wesley 2003, capitoli sui test sperimentali e sui buchi neri',
      'M. S. Morris, K. S. Thorne, «Wormholes in spacetime and their use for interstellar travel», American Journal of Physics 56 (1988) 395',
      'M. Visser, Lorentzian Wormholes: From Einstein to Hawking, AIP Press 1995',
      'M. S. Morris, K. S. Thorne, U. Yurtsever, «Wormholes, time machines, and the weak energy condition», Physical Review Letters 61 (1988) 1446',
      'C. M. Will, «The Confrontation between General Relativity and Experiment», Living Reviews in Relativity 17 (2014) 4',
      'L. H. Ford, T. A. Roman, «Quantum field theory constrains traversable wormhole geometries», Physical Review D 53 (1996) 5496'
    ],
    collegamenti: ['sastrobh', 'sfisrel', 'sfisgrav', 'sastrogw', 'sastrocosmo', 'smatfrenet', 'smatnoneucl']
  };

  T['solografia'] = {
    titolo: 'Wormhole attraversabile su un processore quantistico: olografia, modello SYK e teletrasporto',
    sintesi: 'Nel 2022 un gruppo di ricerca ha eseguito su un processore di Google, con nove qubit, un protocollo di teletrasporto che, secondo la dualità olografica, si può leggere come il passaggio di un qubit attraverso un wormhole. Non è stato creato alcun wormhole nello spazio: si è simulata la dinamica di un sistema di fermioni di Majorana. La sezione ricalcola il protocollo con la stessa Hamiltoniana, lo confronta con i valori pubblicati e racconta il dibattito che ne è seguito.',
    paragrafi: [
      { titolo: 'Olografia ed entanglement', testo: 'Il principio olografico dice che la fisica di un volume, gravità compresa, può essere descritta da una teoria senza gravità che vive sul suo bordo. L\'esempio meglio studiato è la corrispondenza AdS/CFT di Maldacena: uno spazio anti-de Sitter da una parte, una teoria quantistica di campo dall\'altra. In questo dizionario due sistemi entangled nello stato termofield double corrispondono a due buchi neri uniti da un ponte di Einstein-Rosen: è l\'idea riassunta nella formula ER = EPR, entanglement uguale geometria. La corrispondenza è sostenuta da moltissime verifiche ma non ha una dimostrazione generale, e il nostro universo non ha la geometria anti-de Sitter.' },
      { titolo: 'Perché il ponte si può attraversare', testo: 'Nella relatività classica il ponte si chiude prima che qualcosa possa percorrerlo, perché la materia ordinaria rispetta la condizione di energia nulla. Nel 2017 Gao, Jafferis e Wall mostrarono che un accoppiamento quantistico fra i due lati, acceso per un istante, può generare energia negativa: un messaggero che cade da un lato viene spostato quel tanto che basta per uscire dall\'altro. Il segno dell\'accoppiamento μ è decisivo: negativo apre la strada, positivo spinge verso la singolarità. Nel linguaggio del bordo questo è un teletrasporto: prima dell\'accoppiamento nessuna informazione può essere passata, perché i due sistemi evolvono separati, e infatti il calcolo dà esattamente zero.' },
      { titolo: 'Il modello SYK e la sua riduzione', testo: 'Il modello di Sachdev, Ye e Kitaev descrive N fermioni di Majorana che interagiscono a gruppi di quattro con intensità casuali. Per N grande e bassa temperatura si comporta come un buco nero in due dimensioni. Con N = 10 le interazioni sono 210, troppe per un processore rumoroso. Gli autori hanno cercato con tecniche di apprendimento automatico un\'Hamiltoniana con pochi termini che riproducesse la curva di informazione mutua, arrivando a 5 termini e 7 fermioni per lato: un circuito di 9 qubit con 164 porte a due qubit.' },
      { titolo: 'Le firme cercate', testo: 'Il segnale è l\'informazione mutua fra un qubit di riferimento e quello letto a destra. Tre indizi sono compatibili con la lettura gravitazionale: il segnale dipende dal segno di μ e l\'asimmetria si attenua scaldando il sistema; l\'operatore inserito mostra l\'avvolgimento delle taglie, cioè una fase che cresce in linea retta con il numero di fermioni coinvolti; con un accoppiamento prolungato i segnali tendono a uscire nell\'ordine in cui sono entrati. Sul processore il picco misurato è di pochi millesimi di bit, decine di volte più basso del valore ideale, a causa del rumore.' },
      { titolo: 'Che cosa dimostra e che cosa no', testo: 'L\'esperimento mostra che un protocollo ispirato alla gravità quantistica si può eseguire e controllare su un processore reale. Non crea un wormhole nello spazio e non fa nulla che un computer normale non possa calcolare: questa sezione lo rifà in una frazione di secondo. Nel 2023 Kobrin, Schuster e Yao hanno osservato che i cinque termini commutano fra loro, quindi il sistema non è caotico e le sue correlazioni rinascono invece di spegnersi; gli autori hanno replicato che l\'obiezione riguarda situazioni diverse dal protocollo eseguito. Se un sistema così piccolo meriti il nome di wormhole resta una questione aperta.' }
    ],
    formule: [
      ['H = Σ J_{jklm} ψ^j ψ^k ψ^l ψ^m', 'modello SYK con q = 4: ψ fermioni di Majorana, {ψ^j, ψ^k} = δ_jk; J casuali con media zero e varianza 3!J²/N³'],
      ['|TFD⟩ = Z^(−1/2) Σ_n e^(−βE_n/2) |n⟩_L|n⟩_R', 'stato termofield double: ogni lato da solo è termico a temperatura 1/β, insieme sono uno stato puro'],
      ['V = (1/qN) Σ_j ψ_L^j ψ_R^j', 'operatore di accoppiamento fra i due lati (con un fattore i che lo rende hermitiano); si applica exp(iμV) a t = 0'],
      ['I(P:T) = S_P + S_T − S_PT', 'informazione mutua fra riferimento P e lettura T; S è l\'entropia di von Neumann, qui in bit']
    ],
    ipotesi: [
      'La lettura in termini di wormhole presuppone la dualità olografica, che è una congettura, e vale nel limite di molti fermioni: con 7 per lato è solo un\'analogia controllata.',
      'Il simulatore usa i coefficienti dell\'articolo, arrotondati a due cifre, e un modello di rumore molto semplice (depolarizzante globale) per il confronto con le misure.'
    ],
    errori: [
      'Dire che è stato aperto un passaggio nello spazio: nessun oggetto ha attraversato nulla, si è manipolato lo stato di nove qubit superconduttori.',
      'Pensare che l\'informazione viaggi più veloce della luce: senza l\'accoppiamento fra i due lati, che è un\'operazione ordinaria, a destra non arriva nulla.',
      'Credere che l\'esperimento provi la gravità quantistica: mostra una dinamica compatibile con una descrizione gravitazionale, e proprio su questa interpretazione c\'è dibattito.'
    ],
    esempio: { testo: 'Quanti gruppi di quattro fermioni diversi si possono formare con N = 10? Si contano le combinazioni: 10·9·8·7/(4·3·2·1) = 210. Con N = 7 sarebbero 35, e l\'Hamiltoniana appresa ne usa solo 5. Due termini commutano se hanno in comune un numero pari di fermioni: ψ¹ψ²ψ⁴ψ⁵ e ψ¹ψ³ψ⁴ψ⁷ condividono ψ¹ e ψ⁴, quindi commutano; controllando le 10 coppie si trova che succede sempre.', risultato: '210 termini nel modello completo, 5 in quello appreso, e tutti commutano fra loro' },
    fonti: [
      'D. Jafferis, A. Zlokapa, J. D. Lykken, D. K. Kolchmeyer, S. I. Davis, N. Lauk, H. Neven, M. Spiropulu, «Traversable wormhole dynamics on a quantum processor», Nature 612 (2022) 51, DOI 10.1038/s41586-022-05424-3',
      'P. Gao, D. L. Jafferis, A. C. Wall, «Traversable wormholes via a double trace deformation», Journal of High Energy Physics 2017, 151',
      'B. Kobrin, T. Schuster, N. Y. Yao, «Comment on Traversable wormhole dynamics on a quantum processor», arXiv:2302.07897',
      'D. Jafferis e colleghi, replica al commento, arXiv:2303.15423',
      'J. Maldacena, L. Susskind, «Cool horizons for entangled black holes», Fortschritte der Physik 61 (2013) 781'
    ],
    collegamenti: ['sastrowh', 'sastrobh', 'sfisspin', 'sfisstat', 'squantum']
  };

  T['sartvivi'] = {
    titolo: 'Leggere un articolo scientifico: struttura, prove e come questa sezione lo anima',
    sintesi: 'Un articolo scientifico è il modo in cui un gruppo di ricerca racconta che cosa ha fatto, come e con quale incertezza, dopo il giudizio di altri esperti. Questa sezione ne prende il testo e lo trasforma in film, mappa, numeri, leggi e quiz. Riconosce parole, non significati: per questo mostra sempre la frase da cui nasce ogni collegamento, e lascia a chi legge il compito di giudicare.',
    paragrafi: [
      { titolo: 'Come è fatto un articolo', testo: 'La struttura più comune si ricorda con la sigla IMRaD: introduzione, metodi, risultati e discussione. Il riassunto anticipa tutto in poche righe; l\'introduzione dice qual è la domanda; i metodi permettono a un altro laboratorio di ripetere il lavoro; i risultati riportano le misure; la discussione le interpreta e ne dichiara i limiti. Alcune riviste mettono i metodi in fondo. Le figure con le loro didascalie sono spesso la via più rapida per capire.' },
      { titolo: 'La revisione fra pari e i suoi limiti', testo: 'Prima della pubblicazione altri esperti leggono il manoscritto e chiedono chiarimenti o nuove prove. La revisione migliora un lavoro ma non ne garantisce la verità: un risultato diventa solido quando altri gruppi lo ripetono. Un preprint è un manoscritto reso pubblico prima di questo passaggio. Un articolo può essere corretto o ritirato, e può ricevere un commento critico con la replica degli autori: conviene sempre controllare la pagina del DOI.' },
      { titolo: 'Che cosa fa la sezione', testo: 'Dal PDF ricostruisce le colonne e separa le frasi. Cerca le parole dei concetti che l\'app conosce e collega a ciascuno la sua spiegazione e, quando ce n\'è una adatta, una scena 3D. Conta quali termini compaiono nella stessa frase e ne fa una mappa. Estrae le misure con la loro unità e le mette su una scala logaritmica con riferimenti noti. Per le figure, segue i pixel della curva che tocchi e li trasforma in coordinate a partire dagli estremi degli assi.' },
      { titolo: 'Che cosa non fa', testo: 'Non capisce il ragionamento dell\'articolo e non ne giudica la qualità. Le frasi chiave sono scelte contando le parole ricorrenti e i modi di dire con cui si annuncia un risultato: possono sfuggirne di importanti. Le scene 3D mostrano il concetto generale, non l\'esperimento. Le scansioni senza testo non si possono leggere, ma dalle loro figure si possono ancora ricavare i dati.' }
    ],
    formule: [
      ['x = x₀ + (x₁ − x₀)·p/(L − 1)', 'lettura di una curva: p è la colonna del pixel, L la larghezza del riquadro in pixel, x₀ e x₁ i valori ai bordi dell\'asse (lineare)'],
      ['posizione ∝ log₁₀(valore)', 'scala logaritmica: distanze uguali corrispondono a rapporti uguali, così un atomo e la Terra stanno sulla stessa riga']
    ],
    ipotesi: [
      'Un concetto è collegato all\'articolo se una sua parola compare nel testo: è un indizio, non una prova che l\'articolo parli proprio di quello.',
      'La lettura delle curve presuppone assi lineari e un riquadro toccato con precisione; per assi logaritmici bisogna scrivere gli esponenti.'
    ],
    errori: [
      'Leggere solo il riassunto e citarlo come se fosse il risultato: i limiti stanno di solito nella discussione e nei metodi.',
      'Scambiare correlazione e causa: due grandezze che variano insieme possono dipendere entrambe da una terza.',
      'Credere che «statisticamente significativo» voglia dire «grande» o «importante»: conta anche la dimensione dell\'effetto con la sua incertezza.'
    ],
    esempio: { testo: 'In una figura il riquadro degli assi è largo 501 pixel, con 0 a sinistra e 10 a destra. La curva ha il massimo nella colonna 125, contando da zero. Quanto vale x? Si applica la proporzione: x = 0 + (10 − 0)·125/(501 − 1) = 2,5.', risultato: 'x = 2,5; un errore di 2 pixel nel tocco sposterebbe il valore di 0,04' },
    fonti: [
      'International Committee of Medical Journal Editors, «Recommendations for the Conduct, Reporting, Editing, and Publication of Scholarly Work in Medical Journals» (struttura IMRaD)',
      'Crossref, documentazione dell\'interfaccia REST (schede bibliografiche a partire dal DOI)',
      'Europe PMC, documentazione dei servizi RESTful (riassunti e testi ad accesso aperto)'
    ],
    collegamenti: ['solografia', 'smatstat', 'smatprob', 'sultra3d']
  };
})(typeof window !== 'undefined' ? window : globalThis);
