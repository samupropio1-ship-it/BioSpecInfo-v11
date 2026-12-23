# Distinta dei componenti software (SBOM)

**BioSpecInfo** · documento generato da `tools/genera-sbom.js`.

| | |
|---|---|
| Versione applicazione | `bsi-v332` |
| Commit | `8e4e880d3a9c28928a64f6163447ad1ec7220f4a` |
| Generato (UTC) | `2026-12-23T09:13:33.942Z` |
| Formato macchina | [`evidence/sbom.cdx.json`](evidence/sbom.cdx.json) — CycloneDX 1.5 |

> Le impronte SHA-256 si riferiscono ai file effettivamente distribuiti in
> questo commit. Un revisore può ricalcolarle con `sha256sum <file>` e
> confrontarle, verificando di avere sotto mano lo stesso artefatto descritto.

---

## 1. Componenti di terze parti distribuiti con l'applicazione

Tutti i componenti sono **inclusi nel repository** e serviti dallo stesso
dominio: l'applicazione non carica codice da CDN esterne in fase di
esecuzione. È la condizione che le rende utilizzabile offline e che elimina
la dipendenza dalla disponibilità di terzi.

| Componente | Versione/File | Licenza | Dimensione | Ruolo |
|---|---|---|---:|---|
| **RDKit MinimalLib (JS glue)**<br><sub>RDKit / Greg Landrum</sub> | `RDKit_minimal.js` | BSD-3-Clause | 125 kB | Chemioinformatica: interpretazione SMILES, SMARTS, descrittori, disegno 2D. |
| **RDKit MinimalLib (WebAssembly)**<br><sub>RDKit / Greg Landrum</sub> | `RDKit_minimal.wasm` | BSD-3-Clause | 6753 kB | Binario WebAssembly del motore chemioinformatico. |
| **three.js**<br><sub>mrdoob e collaboratori</sub> | `three.min.js` | MIT | 589 kB | Motore di rendering WebGL per le scene 3D. |
| **three.js — UnrealBloomPass**<br><sub>mrdoob e collaboratori</sub> | `three_bloom.js` | MIT | 25 kB | Effetto di post-produzione per le visualizzazioni astronomiche. |
| **three.js — GLTFLoader**<br><sub>mrdoob e collaboratori</sub> | `gltf_loader.js` | MIT | 94 kB | Caricamento dei modelli anatomici e molecolari in formato glTF. |
| **3Dmol.js**<br><sub>University of Pittsburgh / David Koes</sub> | `3Dmol-min.js` | BSD-3-Clause | 502 kB | Visualizzazione molecolare 3D (PDB, SDF, superfici). |
| **SmilesDrawer**<br><sub>Daniel Probst</sub> | `smiles-drawer.min.js` | MIT | 246 kB | Disegno 2D delle strutture a partire da SMILES. |
| **PDF.js (build legacy)**<br><sub>Mozilla Foundation</sub> | `vendor/pdfjs/pdf.min.mjs` | Apache-2.0 | 511 kB | Apertura dei documenti PDF nel lettore di spettri: ogni pagina disegnata e il suo strato di testo. E' la build legacy, perche' quella predefinita usa funzioni di linguaggio recentissime e si rompe sui browser che non le hanno ancora. |
| **PDF.js — worker**<br><sub>Mozilla Foundation</sub> | `vendor/pdfjs/pdf.worker.min.mjs` | Apache-2.0 | 1290 kB | Il lavoro di decodifica di un PDF, fuori dal filo principale: una pagina complessa non blocca l'interfaccia. |
| **sql.js (JS glue)**<br><sub>sql.js / SQLite</sub> | `lib/sql-wasm.js` | MIT | 45 kB | Database SQLite in-browser per le esercitazioni sui dati. |
| **SQLite (WebAssembly)**<br><sub>SQLite Consortium</sub> | `lib/sql-wasm.wasm` | Public Domain | 644 kB | Motore SQLite compilato in WebAssembly. |
| **Dataset dimuoni (CERN Open Data)**<br><sub>CERN Open Data Portal</sub> | `lib/dimuon.js` | CC0-1.0 | 48 kB | Dati sperimentali per l'esercitazione di fisica delle particelle. |
| **Modello 3D «Noir» (Skyfox13, Sketchfab)**<br><sub>Skyfox13 — https://sketchfab.com/podderkuntal25</sub> | `models/spectra-noir.glb` | CC-BY-4.0 | 8154 kB | Volto di Spectra nella console Spectra Live. Modificato: texture ricompresse, tangenti tolte, viso in metallo grigio scuro, bocca e testa animate. Attribuzione nella console. |
| **meSpeak.js + eSpeak (voce integrata offline)**<br><sub>Norbert Landsteiner (meSpeak, masswerk.at) / eSpeak</sub> | `vendor/mespeak/mespeak-bundle.js` | GPL-3.0 | 4858 kB | Voce integrata di Spectra: motore TTS a formanti (eSpeak) compilato in JavaScript, usato come ripiego quando il dispositivo non ha voci di sistema. Genera un WAV riprodotto via Web Audio. Nota di licenza in vendor/mespeak/NOTICE.md, testo GPL in vendor/mespeak/COPYING-GPL-3.0.txt. |

### Impronte

| File | SHA-256 |
|---|---|
| `RDKit_minimal.js` | `58d3c996ade7e0b0137d4f9363ff6c204b545689428fa0898eeaed579ef788d9` |
| `RDKit_minimal.wasm` | `e0967d44fed59e44a2d07bfc08f3a86821c54a14c95bb7e6e392fe867333b8c8` |
| `three.min.js` | `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2` |
| `three_bloom.js` | `42e0ff40b00ea1ba4fe53baeb3726834a3ac3db46e9cfb80856baebf01611090` |
| `gltf_loader.js` | `5c15967ba830918a9caea6338712c994c354bccd4edc4569bde411c3ec06a3e6` |
| `3Dmol-min.js` | `06b6d2fc7d418e8bef62a32cca44373ff21b2b787bd377613dd4039394a4e9ff` |
| `smiles-drawer.min.js` | `955285fac52a7017b3c3658e2cb84bef7f1f76732f3f7cd565d1bb0903232dc2` |
| `vendor/pdfjs/pdf.min.mjs` | `bccc24ea711db8e44503629519904a5292d73b9daaa214bbe7cdcc282b0f4259` |
| `vendor/pdfjs/pdf.worker.min.mjs` | `145d2dd3ab0c86151011dba95acfa2d5336e2accd59388ea43dbee0efddaaec6` |
| `lib/sql-wasm.js` | `77d6435bac506af0e3c59636dce9d22b1b14156348bc327f41a1577f3212360f` |
| `lib/sql-wasm.wasm` | `438c88f666dc054ce4e9395f80fe9db4218b1a3c379960454880f048a7898aed` |
| `lib/dimuon.js` | `61190d7bbec3ce4ea3add2503b9513ac27b227a3878dd229560a6cd29aabc36d` |
| `models/spectra-noir.glb` | `b781b54819d1d2aabf751788a813d8da830dabaddb913085352b572140903479` |
| `vendor/mespeak/mespeak-bundle.js` | `0c490eb8f0126579b8dd98c4c4cf29167e983dc45e5d9f756c6ff36001faa441` |

---

## 2. Codice proprio del progetto

| File | Dimensione | Ruolo |
|---|---:|---|
| `index.html` | 4788 kB | Applicazione principale: interfaccia, sezioni didattiche, dati chimici. |
| `bsi-ai-hub.js` | 464 kB | Agente AI «Spectra»: ciclo agentico, strumenti, gestione dei fornitori. |
| `bsi-spettri.js` | 36 kB | Motore di predizione spettrale IR/NMR su grafo molecolare. |
| `bsi-cheminfo.js` | 125 kB | Motore di chemioinformatica: standardizzazione, impronte, raggruppamento, PCA, modelli QSAR con modello nullo. |
| `bsi-pretsch.js` | 37 kB | Le tabelle di stima NMR trascritte intere da Pretsch–Bühlmann–Badertscher, 4ª ed.: benzeni ¹³C e ¹H, etileni, alcani, alchini, alifatici ¹³C, correzioni steriche, ¹J(C,H). Solo numeri, nessun codice. |
| `bsi-nmr.js` | 60 kB | Predizione NMR ¹H e ¹³C assegnata per atomo: applica le tabelle di bsi-pretsch.js camminando l'anello e misurando le distanze, con composto di riferimento ciclico ed equivalenza chimica per codice d'intorno. |
| `bsi-geom3d.js` | 46 kB | Coordinate 3D da uno SMILES per geometria delle distanze, con gli stessi indici del predittore NMR: è la condizione del collegamento picco↔atomo↔3D. |
| `bsi-fisica-comune.js` | 33 kB | La casa comune delle sezioni di fisica: intestazione, schede, cursori, grafici su tela, lingua. |
| `bsi-fis-schrodinger.js` | 38 kB | Equazione di Schrödinger 1D: differenze finite, bisezione di Sturm, iterazione inversa, Crank-Nicolson, Morse delle molecole reali. |
| `bsi-fis-hartreefock.js` | 48 kB | Hartree-Fock ristretto con base STO-3G: integrali di McMurchie-Davidson, funzione di Boys, SCF con DIIS, orbitali molecolari. |
| `bsi-fis-rotovib.js` | 34 kB | Spettri rotovibrazionali IR e Raman delle biatomiche dalle costanti molecolari; differenze di combinazione. |
| `bsi-fis-termostat.js` | 11 kB | Termodinamica statistica: funzioni di partizione, entropia, capacità termica, popolazioni di Boltzmann. |
| `bsi-fis-dinamica.js` | 26 kB | Dinamica molecolare di Lennard-Jones 2D: velocity Verlet, termostato, viriale, distribuzione radiale. |
| `bsi-fis-matematica.js` | 25 kB | Matematica per la chimica: FFT del FID, Hückel, Runge-Kutta per le cinetiche, minimi quadrati con gli errori. |
| `bsi-fis-cristalli.js` | 44 kB | Cristallografia: reticoli di Bravais, indici di Miller, diffrattogramma di polvere con fattore di struttura ed estinzioni. |
| `bsi-fis-nucleare.js` | 14 kB | Radiochimica: equazioni di Bateman, datazione radiometrica, formula semiempirica di Weizsäcker. |
| `bsi-mat-cas.js` | 73 kB | Motore di calcolo simbolico: analizzatore, frazioni esatte, forma canonica, derivate, primitive verificate, serie troncate, limiti. |
| `bsi-mat-basi.js` | 34 kB | Basi di matematica: cifre significative, logaritmi e pH, equazioni con i passaggi, allenamento. |
| `bsi-mat-funzioni.js` | 22 kB | Studio di funzione: dominio, zeri, estremi, flessi, asintoti; famiglie e trasformazioni. |
| `bsi-mat-calcolo.js` | 35 kB | Derivate con le regole, integrali e somme di Riemann, polinomi di Taylor, limiti. |
| `bsi-mat-lineare.js` | 54 kB | Algebra lineare in frazioni esatte: Gauss-Jordan con i passi, determinante, inversa, autovalori, bilanciamento come nucleo. |
| `bsi-mat-ode.js` | 38 kB | Equazioni differenziali: campo di direzioni, Eulero/Heun/RK4, piano delle fasi ed equilibri dallo jacobiano. |
| `bsi-mat-multi.js` | 40 kB | Funzioni di più variabili: superfici, punti critici con l'hessiano, relazioni di Maxwell, differenziali esatti. |
| `bsi-mat-complessi.js` | 37 kB | Numeri complessi (piano di Argand, radici, Eulero) e serie di Fourier. |
| `bsi-mat-risolutore.js` | 134 kB | Risolutore d’esame di matematica: svolgimento passo per passo di 16 tipi di esercizio. |
| `bsi-analisi-esame.js` | 72 kB | Esame di Analisi: scansione della traccia (scrittura, PDF, foto, fotocamera), classificazione dei problemi (serie, estremi, integrali doppi, forme differenziali, EDO, sistemi), svolgimento passo per passo riusando il risolutore, moltiplicatori di Lagrange e grafici 3D; strumento esame_analisi. Offline per scrittura/PDF. |
| `bsi-mat-esame.js` | 56 kB | Esame di Istituzioni di Matematiche I e II: programma, risolutore, appelli svolti, simulazione. |
| `bsi-fis-esame.js` | 137 kB | Esame di Fisica Generale I e II: programma, 48 modelli di problema, prove svolte. |
| `bsi-fis-esame-scan.js` | 43 kB | Esame di Fisica · scanner della traccia: scansione (scrittura, PDF, foto, fotocamera), pre-classificazione per categoria, svolgimento passo per passo riusando il motore esameFisica (BSIAssistente) e grafici 2D/3D (velocità-tempo, traiettoria, P–V, onda, decadimento, orbita 3D); aggiunge una scheda a sfisesame; strumento esame_fisica_scan. Offline per scrittura/PDF. |
| `bsi-chi-esame-scan.js` | 45 kB | Esame di Chimica · scanner della traccia: scansione (scrittura, PDF, foto, fotocamera), pre-classificazione per area (18 aree dalla mole alla termodinamica statistica), svolgimento passo per passo riusando il motore esameChimica (BSIAssistente, reazioni bilanciate da sole e masse molari IUPAC) e grafici 2D (curva di titolazione, cinetica, Arrhenius, van 't Hoff, Clausius-Clapeyron, Lambert-Beer, Michaelis-Menten, distribuzione delle specie col pH, Nernst, livelli di Bohr); aggiunge una scheda a schiesame; strumento esame_chimica_scan. Offline per scrittura/PDF. |
| `bsi-percorsi.js` | 9 kB | Percorsi di studio dalle superiori al dottorato per chimica, fisica e matematica. |
| `bsi-mat-probabilita.js` | 34 kB | Probabilità in movimento: Galton, limite centrale, Monte Carlo, Bayes. |
| `bsi-mat-visiva.js` | 24 kB | Matematica visiva: trasformazioni lineari, epicicli di Fourier, frattali, mappa logistica. |
| `bsi-fis-em.js` | 44 kB | Elettromagnetismo in movimento: cariche, induzione, generatore, onde EM. |
| `bsi-fis-suono.js` | 18 kB | Suono e acustica con Web Audio: armoniche, timbro, Doppler, decibel. |
| `bsi-fis-solido.js` | 33 kB | Semiconduttori: Fermi-Dirac, drogaggio, giunzione p-n, LED. |
| `bsi-chi-distillazione.js` | 17 kB | Distillazione: Antoine, van Laar, McCabe-Thiele, Rayleigh. |
| `bsi-chi-voltammetria.js` | 13 kB | Voltammetria ciclica simulata: diffusione e Butler-Volmer. |
| `bsi-mat-numeri.js` | 17 kB | Numeri e crittografia: crivello, Euclide, aritmetica modulare, RSA, distribuzione dei primi. |
| `bsi-mat-grafi.js` | 22 kB | Grafi e ottimizzazione: Dijkstra, Kruskal, discesa del gradiente, programmazione lineare. |
| `bsi-mat-serie.js` | 33 kB | Successioni e serie: limite ε–N, criteri, riordino, raggio di convergenza. |
| `bsi-mat-variazioni.js` | 51 kB | Calcolo delle variazioni: brachistocrona, catenaria, catenoide, Fermat. |
| `bsi-mat-topologia.js` | 57 kB | Topologia: caratteristica di Eulero, superfici, poligoni fondamentali, nodi. |
| `bsi-mat-algebra.js` | 46 kB | Strutture algebriche: gruppi diedrali, permutazioni, campi finiti, Lagrange. |
| `bsi-mat-giochi.js` | 37 kB | Teoria dei giochi: Nash, dilemma ripetuto, minimax, Nim. |
| `bsi-mat-logica.js` | 46 kB | Logica e calcolabilità: tavole di verità, circuiti, macchina di Turing, insiemi. |
| `bsi-mat-inferenza.js` | 39 kB | Statistica inferenziale: intervalli, test e potenza, regressione, bootstrap. |
| `bsi-mat-noneuclidea.js` | 67 kB | Geometrie non euclidee: sfera, disco di Poincaré, curvatura e trasporto parallelo. |
| `bsi-fis-gravita.js` | 35 kB | Gravitazione: N corpi con Verlet, punti di Lagrange, fionda gravitazionale. |
| `bsi-fis-calore.js` | 17 kB | Calore e diffusione: equazione del calore 1D e 2D, Newton, pareti. |
| `bsi-fis-ising.js` | 26 kB | Modello di Ising: Metropolis, transizione di fase, isteresi. |
| `bsi-fis-particelle.js` | 59 kB | Fisica delle particelle: Modello Standard, conservazione, massa invariante, vite medie. |
| `bsi-fis-analitica.js` | 40 kB | Meccanica analitica: spazio delle fasi, doppio pendolo, Noether, Liouville. |
| `bsi-fis-laser.js` | 35 kB | Laser e ottica quantistica: soglia, modi della cavità, Rabi, Mach–Zehnder. |
| `bsi-fis-clima.js` | 34 kB | Fisica del clima: bilancio radiativo, forzante della CO2, ghiaccio-albedo, Coriolis. |
| `bsi-chi-fasi.js` | 38 kB | Diagrammi di fase: acqua e CO2 (IAPWS, Span-Wagner), eutettico, Clapeyron. |
| `bsi-chi-pes.js` | 33 kB | Superficie di energia potenziale LEPS di H + H2 e traiettorie. |
| `bsi-articoli-nobel-fisica.js` | 118 kB | Spiegazioni per argomento dei Nobel per la fisica (nessun dato). |
| `bsi-articoli-premi-matematica.js` | 123 kB | Spiegazioni per argomento dei premi Abel e Fields (nessun dato). |
| `bsi-materie.js` | 15 kB | Pulsanti per cambiare materia: chimica, fisica, matematica. |
| `bsi-fis-astro.js` | 42 kB | Astrofisica: diagramma H-R, corpo nero, sistema solare, esopianeti, cosmologia. |
| `bsi-fis-relativita.js` | 30 kB | Relatività ristretta: Minkowski, gemelli, dinamica. |
| `bsi-materie-app.js` | 15 kB | Tre app in una: la materia scelta adatta menu ✨, Spectra, Studio e Utility. |
| `bsi-attrezzi.js` | 23 kB | Strumenti rapidi del menu ✨ per fisica e matematica: calcolatrice, derivata, grafico, costante, unità, formula, glossario, quiz. |
| `bsi-studio.js` | 66 kB | Motore dei kit di studio: riassunti, quiz, flashcard di Leitner, formulario, glossario. |
| `bsi-studio-fisica.js` | 306 kB | Dati del kit di studio di fisica (nessun codice). |
| `bsi-studio-matematica.js` | 290 kB | Dati del kit di studio di matematica (nessun codice). |
| `bsi-risorse-materie.js` | 149 kB | Risorse web, bibliografia e citazioni per le tre materie; costanti CODATA e unità; tavole matematiche con le prove. |
| `bsi-astro-sistemasolare.js` | 110 kB | Sistema solare 3D alla data: elementi JPL di Standish, Keplero, Terra, Luna ed eclissi, Giove e Saturno. |
| `bsi-astro-orbite.js` | 69 kB | Meccanica orbitale 3D: elementi e stato, manovre, satelliti, Lambert. |
| `bsi-astro-matcelesti.js` | 60 kB | Matematica celeste: equazione di Keplero, rotazioni e quaternioni, integratori a N corpi, periodogrammi. |
| `bsi-astro-stelle.js` | 63 kB | Vita delle stelle 3D: Lane-Emden, evoluzione, nucleosintesi. |
| `bsi-astro-buchineri.js` | 72 kB | Buchi neri e relatività generale: ray tracing di Schwarzschild, geodetiche, curvatura, Hawking. |
| `bsi-astro-ondegrav.js` | 55 kB | Onde gravitazionali: spirale, chirp, rivelatore, pulsar di Hulse-Taylor. |
| `bsi-astro-galassie.js` | 70 kB | Galassie 3D: tipi di Hubble, curve di rotazione, collisione, Gruppo Locale. |
| `bsi-astro-cosmo.js` | 70 kB | Cosmologia 3D: Friedmann-Lemaître, distanze, CMB, storia termica. |
| `bsi-astro-cielo.js` | 75 kB | Planetario 3D: cielo da un luogo e un'ora, coordinate, precessione, analemma. |
| `bsi-astro-esopianeti.js` | 57 kB | Esopianeti 3D: zona abitabile, transito, velocità radiale, immagine diretta. |
| `bsi-astro-wormhole.js` | 33 kB | Spaziotempo curvo e wormhole: curvatura e maree, metrica di Morris–Thorne, materia esotica, Casimir, dilatazione del tempo. |
| `bsi-orbitali.js` | 39 kB | Laboratorio degli orbitali: funzioni d'onda idrogenoidi esatte, isosuperficie al 90 %, fase come colore, sovrapposizioni nel tempo, corrente di probabilità, H₂⁺ LCAO. |
| `bsi-elementi3d.js` | 36 kB | Gli elementi in 3D: nuvola elettronica di Slater per sottoguscio, nucleo con protoni e neutroni, configurazioni della tabella, righe di emissione NIST, tavola periodica e sequenza. |
| `bsi-astro-materiaoscura.js` | 53 kB | Materia oscura e lenti gravitazionali: rete cosmica 3D, lente calcolata per pixel sulla GPU, rete neurale addestrata nel browser con fit fisico, curve di rotazione. |
| `bsi-astro-materiaoscura-fisica.js` | 17 kB | Calcolo della materia oscura: cosmologia ΛCDM (Planck 2018), spettro BBKS con σ₈, FFT 3D, rete cosmica di Zel'dovich, lenti puntiforme, SIS, SIE e NFW, curve critiche e caustiche, curve di rotazione. |
| `bsi-astro-viaggio.js` | 41 kB | Dal Sole alla Galassia: zoom logaritmico continuo con posizioni vere, flusso di Rankine, nube di Oort, Via Lattea, bolle di Fermi ed eROSITA. |
| `bsi-orbitali-cinema.js` | 28 kB | Onde di fase e correnti: isosuperficie a reticolo per rotazione del contorno, scie della corrente di probabilità, onda di fase, anello di de Broglie. |
| `bsi-ar.js` | 33 kB | Realtà aumentata unificata: esportatori GLB e USDZ, WebXR su Android, Quick Look su iPhone, pulsante AR nelle scene 3D. |
| `bsi-astro-eliosfera.js` | 37 kB | L'eliosfera: spirale di Parker, shock di terminazione, eliopausa di Rankine, gas interstellare, nastro di IBEX, Voyager. |
| `bsi-med-fisiologia.js` | 26 kB | Fisiologia come sistema: ciclo cardiaco a elastanza variabile, acido–base con i compensi, modello minimo di Bergman, scambi gassosi. |
| `bsi-farm-quantitativa.js` | 22 kB | Farmacologia quantitativa: due compartimenti, dosi ripetute, farmacodinamica di Hill, indice terapeutico, interazioni di Rowland–Matin. |
| `bsi-mat-mappa.js` | 19 kB | Mappa dei prerequisiti di matematica: 41 argomenti su quattro livelli, percorso per ordinamento topologico. |
| `bsi-fis-scene3d.js` | 35 kB | Scene fisiche 3D: H₂ nella curva di Morse con moto esatto e nuvola σg, magnetosfera di Dungey con magnetopausa di Shue e ovali aurorali calcolati, reticolo elastico di Kelvin. |
| `bsi-spectra-ponte.js` | 21 kB | Ponte WebSocket con Spectra Prime (spectra_core): telemetria della scena 3D, comandi load/update/toggle_layer/focus, risposte e direttive all'avatar. |
| `bsi-spectra-nucleo.js` | 44 kB | Spectra come nucleo olografico a forma di particella: nucleoni, nuvola elettronica dagli orbitali dell'idrogeno, elettroni, guscio esagonale, anelli HUD, stati con transizioni morbide, HUD in DOM, versione 2D. |
| `bsi-spectra-cervello.js` | 16 kB | La rete neurale di Spectra disegnata come un cervello: regioni con i ricordi veri, quote, sinapsi, stato interno. |
| `bsi-cosmo-core.js` | 16 kB | Simulazioni cosmiche: motore comune (timeline cinematica, HUD, didascalie, 9:16, registrazione webm). |
| `bsi-cosmo-h2.js` | 16 kB | H₂: Morse sui dati misurati, moto esatto, nuvola LCAO campionata esattamente, legame che si rompe. |
| `bsi-cosmo-geodetiche.js` | 14 kB | Geodetiche nulle di Schwarzschild con RK4, ΔE/E calcolato, cielo deformato dall'equazione della lente. |
| `bsi-cosmo-galassia.js` | 20 kB | Galassia a particelle test: Hernquist + Freeman + NFW, leapfrog, curva di rotazione misurata, con e senza materia oscura. |
| `bsi-cosmo-reticolo.js` | 10 kB | Reticolo 3D deformato dalla massa (visualizzazione), rilassamento con oscillatori smorzati, satellite kepleriano. |
| `bsi-cosmo-telo.js` | 11 kB | Telo di gomma (analogia) con orbite N corpi Velocity Verlet e lancio di un corpo. |
| `bsi-cosmo-eliosfera.js` | 15 kB | Eliosfera dal modello adattato alle Voyager, vento solare, eliche dei pianeti, Galassia schematica. |
| `bsi-cosmo-vialattea.js` | 9 kB | Via Lattea sul telo con il profilo del potenziale vero (Hernquist + Freeman + NFW). |
| `bsi-cosmo-scala.js` | 18 kB | Simulazione cosmica 3: il Sole come pallina da tennis, scala 1 : 20,8 miliardi, le stelle vicine e il vuoto calcolato. |
| `bsi-cosmo-sole.js` | 14 kB | Simulazione cosmica 1: foglio di corrente eliosferico, magnetosfera di Dungey e Shue, ovale aurorale calcolato, tende aurorali. |
| `bsi-astro-spaccato-scenari.js` | 36 kB | Dati degli Spaccati stellari: stadi, composizioni, reazioni bilanciate, fonti (WHW02, Sackmann 1993, Nadyozhin 1994, Kasen 2017, PDG). |
| `bsi-astro-spaccato-eventi.js` | 59 kB | Quattordici eventi cosmici in più per gli Spaccati stellari (nascita di una stella, nane brune e rosse, Cefeidi, novae, lampi X, pulsar e magnetar, distruzioni mareali, lampi gamma, instabilità di coppia, GW150914, quasar, cristallizzazione delle nane bianche, ricombinazione) con i numeri calcolati e le fonti. |
| `bsi-chim-meccanismi3d.js` | 130 kB | Meccanismi 3D: ventinove reazioni organiche come film (atomi, legami parziali, frecce degli elettroni, cariche, profilo energetico vivo) — SN2, SN1, E2, Markovnikov, Diels–Alder, nitrazione, saponificazione, clorurazione radicalica, riduzione con idruro, condensazione aldolica, emiacetale, Friedel–Crafts, alogenazione anti (bromonio), E1, idrogenazione catalitica (syn), diidrossilazione syn (OsO₄), riarrangiamento di Claisen [3,3] (anche Cope, Ireland, Claisen aromatica), olefinazione di Wittig (ilide → ossafosfetano → alchene, anche HWE), epossidazione «a farfalla» con perossiacidi (mCPBA, Jacobsen), ossidazione di alcol a carbonile (eliminazione sin ciclica comune a Jones/PCC/PDC, Swern, Dess–Martin/IBX, TEMPO, Ley-TPAP, Corey–Kim, Oppenauer), il ciclo catalitico al palladio del cross-coupling per transmetallazione (addizione ossidativa → transmetallazione → eliminazione riduttiva: Suzuki–Miyaura, Negishi, Stille, Hiyama, Kumada), la reazione di Heck (addizione ossidativa → inserzione migratoria → β-idruro eliminazione: arilazione di alcheni), i sali di diazonio (dediazoniazione con perdita di N₂, cattura del nucleofilo, idrolisi a fenolo; copre Sandmeyer e Balz–Schiemann), la SNAr per addizione-eliminazione (complesso di Meisenheimer) e cinque schemi 3D generici di classe che portano OGNI reazione dell’app alla copertura 3D del 100% (formazione di un legame, cicloaddizione periciclica, riarrangiamento 1,2, riduzione per trasferimento di idrogeno, ossidazione con taglio del doppio legame). |
| `bsi-mat-animazioni.js` | 37 kB | Animazioni matematiche: Fourier, Riemann, Taylor, derivata, Eulero, Galton, Buffon, Fibonacci, e, con i numeri calcolati. |
| `bsi-spectra-elevenlabs.js` | 31 kB | La voce di Spectra con ElevenLabs: coda, interruzione, testi lunghi a pezzi, cache, errori e ripiego; diretta o tramite il proxy (POST /voce). |
| `bsi-bio-lab3d-dati.js` | 105 kB | Biochimica 3D Lab, i dati: sette vie passo per passo con i carboni seguiti, i 12 capitoli della dispensa d'esame, Michaelis–Menten e inibitori, ossigrafo e rotore dell'ATP sintasi. |
| `bsi-bio-lab3d.js` | 98 kB | Biochimica 3D Lab: ATP sintasi rotante con l'ossigrafo, enzimi e cinetica, vie metaboliche in 3D con i carboni colorati, teoria d'esame e quiz. |
| `bsi-risoluzione.js` | 6 kB | La risoluzione di tutte le animazioni: 4K supercampionata, nativa o risparmio, con il limite di 3840 px; aggiorna al volo i renderer three.js e le tele 2D; foto PNG in 4K. |
| `bsi-quantum-studio-dati.js` | 53 kB | Quantum Studio, i dati e i modelli: 13 aree, 16 moduli, Morse, NMR, dose–risposta, PCA, Van Deemter, PES, Hodgkin–Huxley, Rabi, n-cubi, Calabi–Yau, Gibbs. |
| `bsi-quantum-studio.js` | 10 kB | Quantum Studio, la base: stile, testi 3D, kit di disegno, registro dei motori. |
| `bsi-quantum-studio-motori.js` | 26 kB | Quantum Studio, i motori 1–7: ATP sintasi, enzimi, orbitali, SN2, NMR, recettore, PCA. |
| `bsi-quantum-studio-motori2.js` | 28 kB | Quantum Studio, i motori 8–16: CRISPR, paracetamolo, HPLC, PES, Hodgkin–Huxley, qubit, n-cubi, Calabi–Yau, Gibbs. |
| `bsi-quantum-studio-pagina.js` | 18 kB | Quantum Studio, la pagina: sezione squantum, palco 3D con grafico, cursori, teoria, ponte SPECTRA_3D_BRIDGE e strumento quantum_studio. |
| `bsi-spectra-voce-live.js` | 32 kB | Spectra Prime: assistente vocale full-duplex collegato al Quantum Studio (SPECTRA_3D_BRIDGE). AudioWorklet 16 kHz, riproduzione 24 kHz, VAD e barge-in, HUD olografico, tre strumenti vocali, riconnessione. |
| `bsi-inorganica-quantum-dati.js` | 23 kB | Inorganica quantistica, i solutori: regole di Slater, metodo di Hückel (determinante secolare, Jacobi), SALC con soglia energetica, complessi in tripla teoria VBT+CFT+LFT. |
| `bsi-inorganica-quantum.js` | 32 kB | Inorganica quantistica, la pagina 3D: quattro schede (Slater, Hückel, SALC, complessi) con modello 3D e report calcolato; strumento inorganica_quantica. |
| `bsi-arrowlab.js` | 44 kB | Arrow Lab e Retrosintesi: lavagna SVG per le frecce curve dei meccanismi (propanone+NaBH₄, SN2) con verifica passo per passo, e pianificatore retrosintetico con percorsi, chimica verde e inventario; strumento arrow_lab. Offline. |
| `bsi-lab-reazioni.js` | 34 kB | Laboratorio reazioni: bilanciamento redox col metodo delle semireazioni (acido/basico) o generale, massa molare, moli e massa di ogni specie; strumento laboratorio_reazioni. Offline. |
| `bsi-astro-spaccato.js` | 113 kB | Motore degli Spaccati stellari: corpo tagliato a spicchio, strati a cipolla, ciambella della composizione, orologio, evento finale; strumento per Spectra. |
| `bsi-cosmo-sezione.js` | 1 kB | La sezione «Simulazioni cosmiche» con le schede-anteprima. |
| `bsi-costruttore.js` | 45 kB | Costruttore molecolare 3D e AR: atomi legati al tocco, valenze e cariche, VSEPR, campo di forze con raggi covalenti di Cordero, anelli aromatici, esportazione MOL/XYZ e realtà aumentata. |
| `bsi-fis-motore.js` | 17 kB | Il motore in spaccato: ciclo Otto ad aria standard con manovellismo, flussi proporzionali, bilancio e dettaglio p–V. |
| `bsi-fis-spaccati.js` | 39 kB | Gli spaccati tecnici di fisica: circuito a due maglie con Kirchhoff e deriva nel rame, laser Nd:YAG con bilancio di potenza e quattro livelli, giunzione p–n con il campo integrato da Poisson. |
| `bsi-teoria-a.js` | 211 kB | Dati della teoria per sezione: chimica, spettroscopia, farmacologia. |
| `bsi-teoria-b.js` | 138 kB | Dati della teoria per sezione: biochimica e chimica fisica. |
| `bsi-teoria-c.js` | 191 kB | Dati della teoria per sezione: fisica. |
| `bsi-teoria-d.js` | 194 kB | Dati della teoria per sezione: fisica moderna e astrofisica. |
| `bsi-teoria-e.js` | 206 kB | Dati della teoria per sezione: matematica. |
| `bsi-teoria-f.js` | 134 kB | Dati della teoria per sezione: chimica fisica e analitica. |
| `bsi-teoria-g.js` | 12 kB | Dati della teoria per sezione: spaziotempo e wormhole. |
| `bsi-teoria-h.js` | 102 kB | Dati della teoria per sezione: orbitali, eliosfera, materia oscura, fisiologia, farmacologia quantitativa, mappa dei prerequisiti. |
| `bsi-teoria.js` | 19 kB | Teoria di ogni sezione: pulsante, scheda di lettura, indice e ricerca, strumento leggi_teoria per Spectra. |
| `bsi-chim-hammett.js` | 19 kB | Equazione di Hammett: costanti σ (Hansch, Leo, Taft 1991), cinque reazioni con ρ, previsioni di k/k₀ e pKa, ρ ricavato dai dati. |
| `bsi-fis-foucault.js` | 15 kB | Pendolo di Foucault (Runge–Kutta nel riferimento terrestre), precessione per latitudine, deviazione di Coriolis. |
| `bsi-mat-frenet.js` | 24 kB | Curve nello spazio: curvatura, torsione, triedro di Frenet, cerchio osculatore, lunghezza d'arco; curve scritte dall'utente. |
| `bsi-astro-chimica.js` | 29 kB | Chimica di una nube interstellare (formazione e fotodissociazione di H₂ e CO) e equazione di Saha con le classi spettrali. |
| `bsi-chem-mappe.js` | 55 kB | Mappa dello spazio chimico (t-SNE esatto sulle distanze di Tanimoto) e deconvoluzione di picchi (Levenberg–Marquardt). |
| `bsi-fis-spin.js` | 55 kB | Spin, qubit ed entanglement: Stern-Gerlach, sfera di Bloch, CHSH, BB84. |
| `bsi-fis-statistica.js` | 47 kB | Meccanica statistica: Schottky, Maxwell-Boltzmann, Fermi e Bose, Einstein e Debye. |
| `bsi-fis-nuclei.js` | 49 kB | Nuclei e reazioni: valle di stabilità, valori Q, tunnel, nucleo 3D, reattore. |
| `bsi-fis-materiali.js` | 48 kB | Elasticità e materiali: trazione, travi, Eulero, suono nei solidi. |
| `bsi-fis-elettronica.js` | 48 kB | Elettronica: raddrizzatori, diodi e Zener, emettitore comune, operazionali, ADC e DAC. |
| `bsi-mat-edp.js` | 75 kB | Equazioni alle derivate parziali: corda, membrana, calore, Laplace, Burgers. |
| `bsi-mat-analisicomplessa.js` | 71 kB | Analisi complessa: colorazione del dominio, mappe conformi, Joukowski, residui. |
| `bsi-mat-markov.js` | 65 kB | Catene di Markov e processi stocastici: PageRank, rovina del giocatore, passeggiate, code. |
| `bsi-mat-svd.js` | 58 kB | SVD e algebra lineare applicata: SVD 2×2 e 3×3, compressione, PCA, minimi quadrati. |
| `bsi-mat-codici.js` | 60 kB | Codici e curve ellittiche: Hamming, CRC, curve su ℝ e F_p, ECDH. |
| `bsi-spectra-live.js` | 134 kB | Spectra Live: console vocale, comandi locali, lettura dello schermo, nove strumenti dell'agente. |
| `bsi-spectra-androide.js` | 45 kB | Volto di Spectra sul modello «Noir»: testa e bocca animate, 17 emozioni da 11 campi espressivi. |
| `bsi-spectra-mente.js` | 17 kB | Mente di Spectra: memoria locale, stato interno, pensieri (simulazione di comportamento). |
| `bsi-spectra-agenda.js` | 36 kB | Agenda di Spectra: promemoria, compiti, eventi, date dette a parole, continuità per il modello, memoria esportabile. |
| `bsi-spectra-risveglio.js` | 64 kB | Risveglio di Spectra: sequenza di avvio, meteo (Open-Meteo), punto alle 8 e alle 20, batteria, rete neurale della memoria. |
| `bsi-spectra-memoria.js` | 27 kB | Memoria di Spectra a cinque livelli (IndexedDB): recupero a sei segnali, consolidamento giornaliero, procedure, diario, strumento cerca_nella_memoria. |
| `bsi-spectra-robot.js` | 20 kB | Volto di ripiego: testa di androide costruita in three.js. |
| `bsi-spectra-volto.js` | 16 kB | Volto di ultimo ripiego: ritratto vettoriale SVG. |
| `bsi-lezione.js` | 33 kB | Lezione guidata con Spectra per ogni sezione: capitoli dalle schede, comandi mostrati al lavoro, riflettore, verifica dal kit di studio. |
| `bsi-spectra-voce.js` | 31 kB | Voce di Spectra: audio TTS (con chiave OpenAI) in una catena Web Audio (bassi, metallo, stanza) e labiale dall'audio; ripiego sulla sintesi del browser. |
| `bsi-spectra-corpo.js` | 49 kB | Driver del corpo di Spectra per qualunque avatar umanoide (ossa, blendshape ARKit, capelli neri, sguardo, gesti, passo, seduta) e manichino riggato di prova. |
| `bsi-spectra-olointerattivo.js` | 76 kB | Ologramma interattivo di Spectra: spettri IR/¹H/¹³C/massa/UV di molecole di riferimento o della traccia scritta, con attribuzione di ogni segnale; universo con dati NASA, Keplero e vis-viva; matematica e fisica con lo svolgimento dell'assistente; ogni passaggio spiegato a voce e per iscritto. |
| `bsi-spectra-ultra3d.js` | 2937 kB | Spectra Ultra-3D (sezione «🧊 Spectra Ultra-3D»): motore grafico 3D su tela con camera orbitale a dito/mouse e zoom, cinque modalità reattive alla voce (orbitali molecolari, onda smorzata 30×30 a differenze finite, getti/flusso particellare, superficie di energia potenziale, spettro IR/¹H-NMR/FID in 3D), cinque argomenti di spettroscopia (accoppiamenti J e diastereotopia, legge di Hooke e coniugazione del carbonile, McLafferty e ione tropilio, selettività anti/syn e Zaitsev/Hofmann, FID e trasformata di Fourier) con quiz. Cablato alla voce dell'app (BSISpectraLive.parla) senza secondo motore vocale; animazione nel motore comune (rispetta «riduci movimento», si ferma quando non è visibile). |
| `bsi-spectra-esplora.js` | 42 kB | «⚡ Esplora con Spectra»: una sezione per materia nello stile delle lezioni esplorabili, dieci capitoli dalle superiori al PhD avanzato con previsione, cursore che ricalcola, visione dal vivo nell'ologramma e spiegazione completa. |
| `bsi-spectra-spiega.js` | 36 kB | «🧠 Spiega»: la spiegazione completa ed esaustiva di chimica, fisica e matematica dalle superiori al PhD avanzato, anche di ciò che è sullo schermo (testo, valori, tabelle e immagine di spettri, grafici e scene 3D); senza modello mostra ciò che l'app sa da sola. |
| `bsi-spectra-ragiona.js` | 16 kB | «🧠 Spectra Ragiona» (idea da jarvis-base, MIT): un passaggio di ragionamento profondo che divide la risposta in un sommario breve letto a voce e nello svolgimento completo scritto; usa il modello e la chiave già attivi dell'utente (bsiLLM + bsiStreamChat), senza modello ragiona con il risolutore locale. Strumento spectra_ragiona e riquadro dedicato. |
| `bsi-spectra-figura.js` | 63 kB | Spectra col corpo in un modulo solo: il controllore del corpo (incorporato nell'app e impacchettato, rig, viso «Noir» allineato) usato dallo studio e la figura nelle sezioni dell'AI, che pensa, parla e gesticola con le risposte. |
| `bsi-spectra-rig.js` | 35 kB | Rig automatico nel browser per le figure umanoidi senza scheletro: misura, scheletro con nomi Mixamo, pesi della pelle (distanza, normale, geodetica), testa tolta col cappuccio, ricolorazione in blu notte. |
| `bsi-spectra-studio-lezioni.js` | 34 kB | Lezioni dello studio di Spectra (predici → testa → dimostra → rivela): caduta, forma dell'acqua, problema di Basilea, con calcoli verificati. |
| `bsi-spectra-creatore.js` | 11 kB | Spectra riconosce il suo creatore: prova con la frase segreta confrontata come impronta SHA-256 (deterrente, non controllo d'accesso). |
| `bsi-aggiorna.js` | 5 kB | «Controlla aggiornamenti»: versione in uso dal service worker, versione pubblicata da sw.js. |
| `bsi-fis-fluidi.js` | 31 kB | Fluidi: Venturi e Bernoulli, viscosità e Stokes, capillarità. |
| `bsi-mat-vettoriale.js` | 45 kB | Calcolo vettoriale: campi, Green, gradiente. |
| `bsi-chi-cinetica.js` | 32 kB | Cinetica complessa: reazioni composte, oscillanti, strutture di Turing. |
| `bsi-fis-meccanica.js` | 37 kB | Meccanica in movimento: proiettile con l’aria, urti, pendolo vero, oscillatori accoppiati. |
| `bsi-fis-onde.js` | 33 kB | Onde e ottica: sovrapposizione, lenti e specchi, diffrazione. |
| `bsi-fis-circuiti.js` | 17 kB | Circuiti: transitori RLC, corrente alternata, filtri e Bode. |
| `bsi-fis-termo.js` | 44 kB | Termodinamica in movimento: cicli, gas di particelle, moto browniano. |
| `bsi-mat-numerici.js` | 25 kB | Metodi numerici: zeri, integrazione, EDO, interpolazione con gli ordini misurati. |
| `bsi-mat-geometria.js` | 27 kB | Geometria analitica e vettori: vettori, rette e piani in 3D, coniche. |
| `bsi-chi-equilibrio.js` | 28 kB | Equilibrio chimico e Le Chatelier: simulatore cinetico e K(T). |
| `bsi-lab3d.js` | 70 kB | Laboratorio 3D: superfici, orbitali |ψ|², moti nello spazio, strutture cristalline e piani di Miller, linee di campo (three.js). |
| `bsi-vista-molecole.js` | 8 kB | Qualità e barra dei comandi per tutti i visori molecolari 3Dmol. |
| `bsi-assistente.js` | 77 kB | Le tre macro-aree Chimica, Fisica e Matematica: assistente in linguaggio naturale con svolgimento e problema inverso, catalogo degli strumenti, livelli. |
| `bsi-chi-esame.js` | 101 kB | Esame di chimica dalla base all’avanzatissimo: 40 modelli di problema, prove svolte. |
| `bsi-fis-elettrodi.js` | 14 kB | Cinetica elettrodica (Butler-Volmer, Tafel) e teoria dello stato di transizione (Eyring). |
| `bsi-fis-superfici.js` | 18 kB | Fotofisica (Jablonski, Stern-Volmer), isoterme di adsorbimento (Langmuir, Freundlich, BET), polimeri. |
| `bsi-mat-statistica.js` | 28 kB | Statistica di laboratorio: t, F, Grubbs, Dixon, propagazione delle incertezze, retta di taratura con LOD e LOQ. |
| `bsi-nmr2d.js` | 21 kB | NMR bidimensionale: COSY, HSQC editato e HMBC, costruiti camminando il grafo sulle due predizioni per atomo. |
| `bsi-moldraw.js` | 44 kB | Spettro NMR interattivo: zoom, tabella di assegnazione, collegamento picco↔atomo, cronologia SMILES/InChI, uscite CSV/JCAMP-DX/PNG. |
| `bsi-documento.js` | 23 kB | Apertura di qualunque documento — PDF, immagini, testo, Word, OpenDocument, PowerPoint, Excel — con l'elenco esplicito di cio' che NON si e' potuto leggere. |
| `bsi-quesito.js` | 19 kB | Riconoscimento dei dati spettroscopici nel testo di un quesito, con la provenienza di ogni dato, e svolgimento passo per passo tramite bsi-elucida.js. |
| `bsi-spettrolettore.js` | 106 kB | Lettore di spettri: JCAMP-DX con compressione ASDF, ricerca dei picchi per prominenza, assegnazione delle bande IR, perdite neutre, apertura di documenti. |
| `bsi-mol3d.js` | 42 kB | Visore 3D delle molecole: animazione di formazione, selezione degli atomi, misura di angoli, lunghezze e diedri. |
| `bsi-lingue.js` | 289 kB | Motore di internazionalizzazione: quattordici lingue, verso di scrittura compreso. |
| `bsi-molingue.js` | 54 kB | Linguaggi chimici: venticinque uscite da SMILES, con nomenclatura IUPAC su una classe dichiarata. |
| `bsi-pannelli-lingua.js` | 66 kB | Pannelli delle lingue e dei linguaggi chimici. |
| `sw.js` | 11 kB | Service Worker: funzionamento offline e strategia di rete. |
| `rdkit_lab.html` | 260 kB | Laboratorio di chemioinformatica. |
| `astro.html` | 2661 kB | Modulo di astrochimica. |
| `chimorga.html` | 195 kB | Modulo di chimica organica. |
| `proxy/spectra-proxy.js` | 15 kB | Proxy opzionale (Cloudflare Worker) per le chiamate all'AI. |

### Impronte

| File | SHA-256 |
|---|---|
| `index.html` | `12344fce7d41c702611582616cd9a3ef304e3dc535f4bdb534520e1263eea710` |
| `bsi-ai-hub.js` | `203c05e7b0075f45b1b5fea69914610755b2da48cc2e88bc938f6b245868f460` |
| `bsi-spettri.js` | `36911b64fd173917f9151c8ef82fc1c6f903eb93205fc851f20534a46d958921` |
| `bsi-cheminfo.js` | `59a3111b3b9436add5376fde1be6f90ded3dc08c095cebdc04da50c7f8268bbc` |
| `bsi-pretsch.js` | `39fffeceedfe910ba4746602ea4327e5fb5291536f1aa70ebd3ac4ae82309705` |
| `bsi-nmr.js` | `955dfa8bf6c7e1d2d45ccafe786f12cbb117cafd7528f9bec366ee89649768f5` |
| `bsi-geom3d.js` | `a616b91efa8f790388c99f22cc9f2d48630cb760d4f7fa87f92b99b9db106054` |
| `bsi-fisica-comune.js` | `0a61b4740141912dfb74d02268a61c1910ff3c41ae045550424a4ea88a00d44e` |
| `bsi-fis-schrodinger.js` | `979415b5bd5bd84127382909f19eef090a7ee688c48efbc8106e4b044fd892a1` |
| `bsi-fis-hartreefock.js` | `db9201bb3ab2f2ef95211e67d9efe57fd25e3d1ac100444e8bc1e02314338828` |
| `bsi-fis-rotovib.js` | `7ab16ca611f906469e8d562a7ccaf11e3a089f842680f88fbe9ad519eadc9289` |
| `bsi-fis-termostat.js` | `d7057d09ad34e6c52bc04f59e3e6220af3c9c67df4827d47baf251d140402fac` |
| `bsi-fis-dinamica.js` | `b1484f2489b9d864a4ff0a8db26fac0cd19e2d02a40e54105de87588fc762368` |
| `bsi-fis-matematica.js` | `f68881754c74d4eb8536a22a3a5875768f146ebd3d4662b83d0b617a6a26fe80` |
| `bsi-fis-cristalli.js` | `c7fe00c97c9b8660a70c12fb5a6bd7d5f0b887bc1d71de6ed7a26706dfff312c` |
| `bsi-fis-nucleare.js` | `46fc0ce3b47d822995643b3f426751eaf58174d506359a018ea9112d3cac9d35` |
| `bsi-mat-cas.js` | `7677d37c28669f70a2efc201945a685d84da97253969848e13eb9af48f64af2a` |
| `bsi-mat-basi.js` | `60a0249460f9946cb8d68a25bbe6da2a7263232961d532fef8dcc992c7481360` |
| `bsi-mat-funzioni.js` | `5fe6db6b1eb6cb6b29c0c6daa3928485aedc11b2e32b5adadc3075775cc3e0ea` |
| `bsi-mat-calcolo.js` | `a5683d9105d085c7a19004ac711f6f0a7d0a46bc8b205f59dec39788b13077a4` |
| `bsi-mat-lineare.js` | `d68cb99627f5ff93e7796f67a8f20c3bbc90f912d90ebbef6aefe205d98429d4` |
| `bsi-mat-ode.js` | `8f859d79e2661d211a5ee56f9330a135f7c237dbfe42aca7a8281708c6a70f60` |
| `bsi-mat-multi.js` | `c216b5cc923bb8c5efb72b85f0f2d091bcc13cb21997124595bc4febe2ab2ffa` |
| `bsi-mat-complessi.js` | `75bdb222b8adfb5c0dbd9c414473c44e8c90447f81b73f6ac25acfaf3c4ede75` |
| `bsi-mat-risolutore.js` | `34a4f13a0ef00ecc5e6c35e5455bcd19d7c9ff1f1359212bd36ec58f0940ad8b` |
| `bsi-analisi-esame.js` | `2e91318ef10b04962781c99f3eabc0f96ccf91663a687b086ce512e2f0fbaf17` |
| `bsi-mat-esame.js` | `9e714c5f2675dfc546e1e21623561352b6bf9e422a0951213d8c27a4a69ae8a1` |
| `bsi-fis-esame.js` | `5c491a4ac4e885cebf187a89e716c2956d1a40806c28d72fe95158ef1a85ae70` |
| `bsi-fis-esame-scan.js` | `999de9f73326ffd707138a1982a157f2effab8a2517caf92baf60c0c892c7f68` |
| `bsi-chi-esame-scan.js` | `8c78aee1aa9564a7a7c56310133c3ddc705e00318b6174ca90dfed2bf9142bb6` |
| `bsi-percorsi.js` | `950c686202f2934009827bc300c787063b325528b7d5ab5385a8ab3b6706345c` |
| `bsi-mat-probabilita.js` | `4ede2fc0438a835710f05a243d9003b707112265a4cdf5a0f514bb24c5c85663` |
| `bsi-mat-visiva.js` | `eee7418c1522e1cb6a8243b6f8521e15d02c7265d868845fd7d5c6f3ca6841fa` |
| `bsi-fis-em.js` | `ee540e14226b5d761e67c3e78a99bd25bff655044adf354293e3bd9013d60206` |
| `bsi-fis-suono.js` | `fead9e5dde961fc56c3a649cce6e8eed23046f327c8392dbfd8de5024cf0a1bf` |
| `bsi-fis-solido.js` | `7605c7cd5bef88005493d72a072cc14e32b48b64df7c68281765252e83b100dd` |
| `bsi-chi-distillazione.js` | `167d77f2b98d729bd0d7b84559eced962560ca5bbfde2d82ff1492160d27a74f` |
| `bsi-chi-voltammetria.js` | `deebf2677d9e4b903b697082bdd836380acc46f04fd396768dd8cc837da515e9` |
| `bsi-mat-numeri.js` | `31d0c1466b77ea368a51e10bcdc05cb9ff6ba7e20c6952fc9858b4fa84fc07ac` |
| `bsi-mat-grafi.js` | `2c3119e1f49472656325b79692af6e09bdf0fa26c5a1a4b842df2e271d10a0bb` |
| `bsi-mat-serie.js` | `dc6dd54056af68781617eb09d95e5fa079f334b51761f94ee6421fb30bd0db41` |
| `bsi-mat-variazioni.js` | `a60f42adcc1e81145b38e5d55f783ed3012d97af36c56ee9c076005ef1ad78ed` |
| `bsi-mat-topologia.js` | `87a8df768b8fa968608b52462df4340484ccaeb7ed3e6a987987a62603ceb8fa` |
| `bsi-mat-algebra.js` | `24327a1a82bb4c7fd0e6b3b370f96adbda9e4a4582d68e44f8e361b884a4ab1a` |
| `bsi-mat-giochi.js` | `b44b30e3de75091906521ff33d09794177ad816f5cb2f3d946a86a33b2eeb05b` |
| `bsi-mat-logica.js` | `26cfc591156a6c232dd40938252ce238374a6a678f08557d3bcfa899a5d0785e` |
| `bsi-mat-inferenza.js` | `b9110735f97e203f672640b1529751b203b75844da81a49124205c7982dc7b91` |
| `bsi-mat-noneuclidea.js` | `14e2ea941b703f821913c7301f8ed87430e51836c99e45a4a023647c6ee1e7e3` |
| `bsi-fis-gravita.js` | `74f1e139e850a0b50b1ef85630b3bca47e6ba57ff01f86eacde584564adb6046` |
| `bsi-fis-calore.js` | `0c2e954a2dc20607ee2c75f945932c58b429e7c34fdda61caad96a151feb9b2a` |
| `bsi-fis-ising.js` | `5aaf487db2c5f2e0540252d66a2b5110b067b8211d341d1f964737ed09669c0a` |
| `bsi-fis-particelle.js` | `12f8d4b5c3a1fbf2ac8de1b5be5fe7a84af9c49bfcce8168741a878f45966031` |
| `bsi-fis-analitica.js` | `b131586e12be663e72835001163303ce7e67f79ef4a6f3778cbea6e41c511b5a` |
| `bsi-fis-laser.js` | `e0e7cfcb027cf84e751c0837315769ce1033ae4fe1b99dbeca7a939275cc059b` |
| `bsi-fis-clima.js` | `171bddadfe28a0617f643f333f92cc4e1ca6a02124f5b5ca695923e1a60f2a24` |
| `bsi-chi-fasi.js` | `0d1845d3946d63623cf28ee66cff3b7bc272b06f9f6802dac9853a548eecebed` |
| `bsi-chi-pes.js` | `c4e74b909e7987275930b05c0c25cdc0968bcf338ea78a144bc7ff949a821e36` |
| `bsi-articoli-nobel-fisica.js` | `afc22b073e64168605b3d792cd83bcdf7d838e0c80548a0a58caae98456d7d30` |
| `bsi-articoli-premi-matematica.js` | `d62f01d66783d7fb558684959abd1cda2f81ee6885c8cdc0879559f2b64cbf43` |
| `bsi-materie.js` | `077f0f39435df36bcf9180d689ab8b23059ef0d684d51881692adee881778967` |
| `bsi-fis-astro.js` | `98f6d07f7b2532812742619ea3ef5d77bdd9ca79511046e246c56b9857aa9d03` |
| `bsi-fis-relativita.js` | `3dda32bcc6096ff63c5d9a4683c87d57f6e4924ecdea4046d8749569886fb3c7` |
| `bsi-materie-app.js` | `a9d57912a69bf7c599a6c4d16be815be4e654ab424daeca0e12f02c00904911f` |
| `bsi-attrezzi.js` | `dedf9939e96c9544239f5769b68f0547604aff78e3ee3f47906afddcf1e20a38` |
| `bsi-studio.js` | `aa1c97df67465affd4f7d0c96240b0d0ae6dd9d8c8dd6bf3c93abe9cef49e377` |
| `bsi-studio-fisica.js` | `83a8eedae0fc68e4308b9447e3d68dfdb9a78ddba14bf155402abd13fed7aa18` |
| `bsi-studio-matematica.js` | `98b85421a05e3109d867d4c78f6b840a12746e554224f77cca7d2589716ca9e7` |
| `bsi-risorse-materie.js` | `03e2fa89af1157985cdab1a08c60153ed57d8c648a5f7b67cd3f5d910c43e417` |
| `bsi-astro-sistemasolare.js` | `d59c52b7135d020d67a8163e9bc4d0cecea2446df93aa66389f0477a2a908ef7` |
| `bsi-astro-orbite.js` | `32c8123ac5a7b39a9a4a816713d0305a9d90ddb8fb714614fcbba3eb3e834c4b` |
| `bsi-astro-matcelesti.js` | `b2ee40c8a53fb25baf42020693539d91dc5278a14436115c69643470d57cda56` |
| `bsi-astro-stelle.js` | `84064a5bdf8fdc1111011201cf97a11a47396acbd3c7442d52e2c5ba74a388a3` |
| `bsi-astro-buchineri.js` | `25180d5dad3142dc823c67781930a061749e6f6d8777b3619e24713b1bce6e38` |
| `bsi-astro-ondegrav.js` | `dcbc8ea2e45f55a463ea344c26e0de8e0aa6a14f6adc73d6b2a2e43aee9736db` |
| `bsi-astro-galassie.js` | `893eee603ec4af64ceaf440f3a22da3dab77a55333911e80e06212459e5f7125` |
| `bsi-astro-cosmo.js` | `356152c5251593c68e8dd66b1182f5ee3f7c5f4f1cb26c722bdd384f8fe66d47` |
| `bsi-astro-cielo.js` | `26b3e33cefe7d1606d0abf8d47be6d7d9b412891ab193d386835d4e40f9fdcf6` |
| `bsi-astro-esopianeti.js` | `5a540d026927fc13f0081f3ba4cbfcb6de4c44056530571c77574e71f9003a49` |
| `bsi-astro-wormhole.js` | `8a3501b1cda54586eb626d760dbf6f095c302851f0cd8d045b51a2287114bfb9` |
| `bsi-orbitali.js` | `52cdd6a8ed949ea7b5d9849e0606bdbaa67700b856bbf5655c3f5219e34d42be` |
| `bsi-elementi3d.js` | `e8cc052e17f6dde9026341704ebc98542a3fb7770f0589f0a5c848def2af2775` |
| `bsi-astro-materiaoscura.js` | `c2afb8668ef5f9a219c975285ce3530432fb06fbadd1ed5d90282fe88d09d24e` |
| `bsi-astro-materiaoscura-fisica.js` | `cf2aafd6a31d157487da6c810be87a3da455a3e57e691cdebeb79ccf2df35f59` |
| `bsi-astro-viaggio.js` | `ffe4571f8ddc703748d04bba1d72f8453964c2ffeb89b92c4716204947287a1a` |
| `bsi-orbitali-cinema.js` | `cb16e70bee8da2760f377f03e1d3f84af4983fc157db9352b2cc46d323cc891a` |
| `bsi-ar.js` | `d271fdbcf9ef0cfe0c92f34eeb4cb61a749340e10f6beaff1b584e60e13240e0` |
| `bsi-astro-eliosfera.js` | `9f1eef05b2f55b5305bf1e8f0e387e73a3345af08a392ec07d5b9ab0c73edb1e` |
| `bsi-med-fisiologia.js` | `cb0ad121cb2cc7171ae94a37a59a0308514332fd2e5394314c60654e4da2f7f4` |
| `bsi-farm-quantitativa.js` | `60a6fb32068230c8d22d544b855a666dc154286702894ad9387924aa8462e9cf` |
| `bsi-mat-mappa.js` | `8a4f220a40aa7ffa4fd8c728ff80551772c14f4437a4b552f2805707c9097350` |
| `bsi-fis-scene3d.js` | `80c94966971b487609012a9c329194cb46316af5f80fbdd12c21a07dd082e69d` |
| `bsi-spectra-ponte.js` | `9d5d10e17383625b199eeb0c4b22748cf96b19ca87b470a0e00eea4287ebd206` |
| `bsi-spectra-nucleo.js` | `edf6e8b86124d23b3eb857795dbe72f238a864d87cbf34422a58df5b6213d942` |
| `bsi-spectra-cervello.js` | `63256150f3f8d592b3e807dfbd49f204ede84946cad1d768c0ad895503df0ba7` |
| `bsi-cosmo-core.js` | `47894f1a6f592477196878a3122fef69a58cc72695b60e874392a828da1368b3` |
| `bsi-cosmo-h2.js` | `e4b6605e11026675df475965a527631a45b21873037acaae88428e058c802334` |
| `bsi-cosmo-geodetiche.js` | `7f4d7c28d7b885bfbc4f975204a8e1fde25725831fe6e49e1ab00dc4736dcaee` |
| `bsi-cosmo-galassia.js` | `710507b978cfbfda6c47e0d4c5e17e243f8e17c57187e6c28afaf796883716de` |
| `bsi-cosmo-reticolo.js` | `ddfbd1b57fb6006d3769d666ac49e242ca8cc30bb9b3d7fb28bd46a904f0e605` |
| `bsi-cosmo-telo.js` | `de06734502cfdb87690a42e50703a83a7cc27937809b9941871d3949d4e30829` |
| `bsi-cosmo-eliosfera.js` | `e465be9eb3f90e104cde6d61df459a2b3f64e5341de6889f6fdf7c4fe4cd975d` |
| `bsi-cosmo-vialattea.js` | `8779043478333f22f11cc6f7dd3b221a8c25ac965abd1743a78ac60e3895e1ca` |
| `bsi-cosmo-scala.js` | `dafa8333109408c5c3c27602e2c072188d1c96bfbc9a2e160ee112d94abb5438` |
| `bsi-cosmo-sole.js` | `914cd12a6b11a5fa65a1f77ba1e3e2de0f788d04d9bc3f7198940b1db186fce9` |
| `bsi-astro-spaccato-scenari.js` | `a4022dcc6b6ea9aaec48c0438757ea918399acf2e6c7bb833567342d0471e18b` |
| `bsi-astro-spaccato-eventi.js` | `17874d4997fe2d2f29dac8e7d0d3d0f8daa20656f0eb94a51a32225e0e141b50` |
| `bsi-chim-meccanismi3d.js` | `7c7bab2f374640ab6b5d5b2a81745cb5fb7d87b197cd80cd3a6170522fd3f8d6` |
| `bsi-mat-animazioni.js` | `b11f4d33b57055dfd00a58b55d6773dd16f8189c62c8ec6f7ed23de9a396aa1c` |
| `bsi-spectra-elevenlabs.js` | `c7cb71401ca0352435844966076ad293cf5a60c2e3c0df3a3bba79622c293ff9` |
| `bsi-bio-lab3d-dati.js` | `672a11a6d5f19ce174f78cb870023b238050026325a6ea3aab758ce8a5e296f2` |
| `bsi-bio-lab3d.js` | `f2017a270a7504150bb9ed866ebee8de7f6bd6edcac86e51d19e04f7900c6503` |
| `bsi-risoluzione.js` | `7b7595c2e794fe0c438c987de54f50311976a6e341a7346e03854bcd77770b58` |
| `bsi-quantum-studio-dati.js` | `8fda6aa46d3c26a7cc894f7310250158628508932d78cf9c8b8f615ef04fa1ab` |
| `bsi-quantum-studio.js` | `bd40c1c222ce166e94b046d64f28bbae9e2fb233297d445598cc1baa5e6b59a5` |
| `bsi-quantum-studio-motori.js` | `fbe9f6fcd029cb21c0adbaf9a6f5049f61164466541b51148b623cd165daab85` |
| `bsi-quantum-studio-motori2.js` | `9084b0c94888fb399dac75cbf5009b95c70dfc929a39104f17b74fbcd3661834` |
| `bsi-quantum-studio-pagina.js` | `40071440e4de5725186f1adc721341f527225f43aa44f545eddc0213d9e55414` |
| `bsi-spectra-voce-live.js` | `61864bd0a6d23b8b931c46eb793cac4126901dad114bb313040381c2f7847253` |
| `bsi-inorganica-quantum-dati.js` | `7bb72197adc3db902ec5b0adc349238da44ba1c920fa3c211470185d516709cf` |
| `bsi-inorganica-quantum.js` | `6f07873d96b449986f458c054bd71a304c873238cee1bcb973655d2847de6873` |
| `bsi-arrowlab.js` | `a0bd203a9c827db5e22ef379530744f6835184c91d60d74595cbf65ae43f0bee` |
| `bsi-lab-reazioni.js` | `8df83ac95886132159da4a7a11400cb5705bd2e95edbe9e063b505eb0934326f` |
| `bsi-astro-spaccato.js` | `84996d27c77c0aaf2cf2774914d62787b318467a1ce543f0be877046ffdff88e` |
| `bsi-cosmo-sezione.js` | `41ff5ee439c53082972eb3ddf8cce1aa0cec6eff84ea909a922fedcce0c5021a` |
| `bsi-costruttore.js` | `69425b32b8041e94e4d031bde46b648a163b2258894083892fcbd9d6dad251e3` |
| `bsi-fis-motore.js` | `ea1fc78972b6bb1fe95c784b3876cdc45bce32d43f5765bb6de6114fa7342ac3` |
| `bsi-fis-spaccati.js` | `bb4373011f8c5e9f4970b596b38e6ed6df26d0c479c1d8fdae3902586ab33378` |
| `bsi-teoria-a.js` | `0ea21919547b9ae489088c3eda370e5a8882e4ae9305a44c0bb733081a27b9ae` |
| `bsi-teoria-b.js` | `90d286234ee20a7196d12716bab1b33d636af950051dfbf93ee859285124396e` |
| `bsi-teoria-c.js` | `fc5859ce7e6f7e702caadd3b3439979d533df6bc99b06bdd0e5c1d73cbc45520` |
| `bsi-teoria-d.js` | `378af7c3081d48414114b45c3ae5ba6d5983faf1c17cdbbb321cb0623e383097` |
| `bsi-teoria-e.js` | `cbdd56af03008bb1b14d25693e924dcc5fd3d4d8b2d866ce80ca9ce02bf89735` |
| `bsi-teoria-f.js` | `82de383a52f65b6f897139e36c26e4df0aac9ef7e73180e9192cafdb63fc0678` |
| `bsi-teoria-g.js` | `e1a573f57fdaac6fdfedb8b1ee4d5059a11f0178a75317b4d50c6b220231d2cd` |
| `bsi-teoria-h.js` | `1b4795c0f8fc2f090c8abc93dd885797133b1b9206d1105e23bdd352525be817` |
| `bsi-teoria.js` | `cf049a56873408a35f0ca1854dc841454477cb8fe8f12ba59719c7085437ec61` |
| `bsi-chim-hammett.js` | `e738f1fe11556acffaf2d20424bffc2d0574be64152186933dd924e3fc67727c` |
| `bsi-fis-foucault.js` | `c4ddd93939cf0756de4506b898ce6d4f9142c3d41b5e263580f5f010db3e3f85` |
| `bsi-mat-frenet.js` | `ae0163931eef33999b0b25534024a72646d49baa1ed5d42a56170fdfe41f9413` |
| `bsi-astro-chimica.js` | `28d88175973c82e3736e24e231efa1a2b67db0c6bd4b52e358f189b3d4b4c464` |
| `bsi-chem-mappe.js` | `3a3d676069611d882e42f3b4c17488d88e4017e5b6cb77ee183bebb9228f0224` |
| `bsi-fis-spin.js` | `96d1b04280ea7054548be009ed7da9ac6d87b2f8bf6a7e188579006738b4dc5c` |
| `bsi-fis-statistica.js` | `b4fd532901c0ed72d0d104c85d686d534cc90b59eacd8eaaed98255cfea553b2` |
| `bsi-fis-nuclei.js` | `7f903d5c69b7c4b28572fe9ab57830524d089c41a401dfd95ef05c9f586f5604` |
| `bsi-fis-materiali.js` | `97c419ea95bb0fa865a64e1a0dae9a096592b505908174e921c4bff043624eff` |
| `bsi-fis-elettronica.js` | `d62365c1175c81e41360c37ba3b70011a56fa602d7f1e34747d7c69291b923ec` |
| `bsi-mat-edp.js` | `69925b1e140c6f4bec9eb3a14d81d70fb181af4101975dab24dbe2385792ef3a` |
| `bsi-mat-analisicomplessa.js` | `be1816cca522c61c3c7640d95330ac612e822a29165da5fd3ddb49836998b98d` |
| `bsi-mat-markov.js` | `e88e848389d3d21688e67205220e470cdf3210d93f8fb8b0ca97e443f7a00d90` |
| `bsi-mat-svd.js` | `1cd9aa09a504086f36311fc27779a997f9ee6133fac2b0b751125457f8a7fe06` |
| `bsi-mat-codici.js` | `b7569715d42cb6b91d0d459d09aae24de792add34d7f6439c140ce98cfad5917` |
| `bsi-spectra-live.js` | `41a2b50f1a084eae95d0e7fa384ce450c7e157df2b33db8b1c882691080368fe` |
| `bsi-spectra-androide.js` | `cb20786c198a6f172b396edd0b5b6d4ac0ec80bc3cb2cc916d2b2dad8392cfec` |
| `bsi-spectra-mente.js` | `29a9666fb7278adcd8747060927f29403b53b47ab00e5d2b5dc6e9ccff311436` |
| `bsi-spectra-agenda.js` | `cbe3490cc58c8612279f84b63bf1c8be9162404829f2ae866ef7ed831b39af7c` |
| `bsi-spectra-risveglio.js` | `a31c753d468eb92d7c639b0b7600d08c3dbce57b2a9c821d5951928e8b361b5b` |
| `bsi-spectra-memoria.js` | `02ad82dced9bb4b176734d96408153150cd35b7d0e2919f3db48aed6789bc8e3` |
| `bsi-spectra-robot.js` | `aad16296bfe21f1298ba8eb6bcc6fc59dd67afa859519f06bb75c64c48c370e3` |
| `bsi-spectra-volto.js` | `7061605f2d7e124d2a80ec2f19531b7fa32fed843b60ca3d07843f4926105bf6` |
| `bsi-lezione.js` | `9d254c1cfaaf0c9ea5ec33086e71c665941f352378a14c874e27b3cb7e8f861a` |
| `bsi-spectra-voce.js` | `efc7f5bfafe05c264eebbb11864fda5979d4586d986f2cbbdd0515dde3a65e42` |
| `bsi-spectra-corpo.js` | `ae8e5ea95d2a8946b7318d5ac4f4e3646297a4ebeeb30924d8f8c1bd0110a04f` |
| `bsi-spectra-olointerattivo.js` | `ba6124d18d5899c81d43aab328e6373b60cf944666fb73fee83d0e4b20fd92b7` |
| `bsi-spectra-ultra3d.js` | `f5b900e821ca551874885aa552ce08fa737a36772e0ab9fbdb34f2e18d4c70c6` |
| `bsi-spectra-esplora.js` | `abca4cd053689e2499c90a0937b300d4c1abea3635cf6bcd6b1c117f1fa97d76` |
| `bsi-spectra-spiega.js` | `789b3560c1372da180a86a486e9ce26f1d471768d39bd39fe1c6f55b85dc8b95` |
| `bsi-spectra-ragiona.js` | `836f845229e50d0da078826eecc50b8880001fd49bf567dd6beee6306c7227f9` |
| `bsi-spectra-figura.js` | `a5b6a07017272f03242211486cacb144f04a74b41870ef698b06b599046126b7` |
| `bsi-spectra-rig.js` | `fcdd67c468f543a6e98f682d49c45b26173bb987c1aa529cb63d4e3e2a40918b` |
| `bsi-spectra-studio-lezioni.js` | `a7344a2b7a62986827dff100a44676d10daa841d76af97b056b796657a991a9c` |
| `bsi-spectra-creatore.js` | `73954030d3fac2a5b12fd26c92f61a1c8bb986813941d33fb6b154e8cf89bee2` |
| `bsi-aggiorna.js` | `5950d90103a7d603175e4b577e2394bb9a6d006a4ff22e48d4a1cc70661f1b8e` |
| `bsi-fis-fluidi.js` | `ab95131baeb85548024c7c739cf4d15f74f75fac48725e07f759b8a31ce59308` |
| `bsi-mat-vettoriale.js` | `dcadcb90ea7d795d04c50e9d19780d0c9635f3a4aaec5ffa52e4010dc412f87b` |
| `bsi-chi-cinetica.js` | `b5b6a9885563f0f5831877790365e9c2913b56208b3dda516a5c8b117272cc6f` |
| `bsi-fis-meccanica.js` | `a73522108a4fdcd7b99719157b87111af8520f219c3a086d6d73eee6fefed569` |
| `bsi-fis-onde.js` | `0dc3a517d904e7b81279525c4c149be88ecc26c78cf8e289af0dd5468198b5c1` |
| `bsi-fis-circuiti.js` | `7ea3d4b7e8c9a43abc29c1261d560bf70f86ad5ae92de313b2903b37bc623dd6` |
| `bsi-fis-termo.js` | `afc1f253cf76258a23f7d6902418f2728719c572d0166cf2d0890fb29b276558` |
| `bsi-mat-numerici.js` | `ad37186c91b19bbd7d780fd22b614996153796a4fbbad06d544632bddbc578b5` |
| `bsi-mat-geometria.js` | `2f775d6d74b3573d89eecf4e57bee00604654d72fd979491f2715e12496bfaef` |
| `bsi-chi-equilibrio.js` | `8d47182d2734f142bd43d54757c4252ddb4f8003f027a20535f4b0b4a94ba263` |
| `bsi-lab3d.js` | `28dd9e987c2b2982a4888ba6f90fd95aef8af461ac1fa81f24f63dc0e78bb4f7` |
| `bsi-vista-molecole.js` | `4a7eb7cd7d8a0033ad0381d936d8e36b2b2e6b75af04988ecc5e9f4e8022cbc4` |
| `bsi-assistente.js` | `ecaee0aa6c69df244657c2266a11fed24964bbb1055076bd42924e5b4e08f5a1` |
| `bsi-chi-esame.js` | `0a7dd677cb5546c83f56fc9adf5c2aa1b57b27aecf02fdf5b5d97af1f1e01340` |
| `bsi-fis-elettrodi.js` | `fc66f84d629100a491eed990f80929c916affd66c2b847c43f22fa1705fc689b` |
| `bsi-fis-superfici.js` | `3daec64d2c4755e70279b8ef2f433e4c98d6e90ff7d8c7d9c0689a24f080abd8` |
| `bsi-mat-statistica.js` | `c1a44edeeb588d2e421c1c3494f131efaf1e222b4532517fbae8045e773e253d` |
| `bsi-nmr2d.js` | `e36355fc497584aac58d26810fb24b4ca0d77f95c2a2b7dce2ba82990cfbab45` |
| `bsi-moldraw.js` | `45cacdca20c8091cbfb32e256c179de8c32c71068a5d1008fbef9be005b5df0e` |
| `bsi-documento.js` | `0e9ad6043a396652549b30879764cc401f8b7bd25689b5bb5f37cf26f7d7d8d9` |
| `bsi-quesito.js` | `6f686abcfdc3959d8c865a3e6ee7129224de52992ab1ba3da07372a986769cdf` |
| `bsi-spettrolettore.js` | `bbcfd8e31542d25b558b5d4086a2bef49d02f8807110502c58f59e75a7fd9a44` |
| `bsi-mol3d.js` | `93fea4a6811ba4263de450db4e7ae1801d4fde196cf7683d0100846c51751893` |
| `bsi-lingue.js` | `99779559beb618c43169c39d5891dcade89139ce207c6c87c88d13a7623e17ab` |
| `bsi-molingue.js` | `e45fec1ee20e3e7b9a7bea3d6e20aa4e33e74ec43578bfa7bfb94646b7bc53fb` |
| `bsi-pannelli-lingua.js` | `9437192c6a3995425b3ef305ab86c70685011d40d789c2cc45736880a7369186` |
| `sw.js` | `005e4ebf7cf10c457648eb35b9381fa7dd4fd3d434dae69263ccfc074b468717` |
| `rdkit_lab.html` | `6235e377c110c2a772d499fcad7f803af61b85ad25185d1957aca6de501159f7` |
| `astro.html` | `c5e7cd6a133c6e1dc4e3014086980c99bbb24dff5149a2881f8d6f26aa513b43` |
| `chimorga.html` | `1b9044805736ea03a8b2f80afe2a002b2b652e9861a06bfdce788c39789371b0` |
| `proxy/spectra-proxy.js` | `d8d65875a19da8357180c4ac079ce36835b95c2c993c8aec9d97b3f88690b499` |

---

## 3. Dipendenze di sviluppo

Usate **solo** per l'esecuzione dei banchi di prova. Non vengono distribuite
con l'applicazione e non sono presenti in produzione.

| Pacchetto | Versione | Licenza |
|---|---|---|
| `playwright-core` | 1.62.1 | Apache-2.0 |

---

## 4. Dipendenze di esecuzione

**Nessuna.** L'applicazione non ha backend, non installa pacchetti a runtime e
non carica script da domini esterni. Le uniche chiamate di rete sono opzionali
e dirette a servizi pubblici documentati:

| Servizio | Scopo | Se non raggiungibile |
|---|---|---|
| PubChem PUG-REST | nome IUPAC, CAS, pittogrammi GHS, conformeri 3D | l'app usa i dati locali e lo dichiara |
| NASA / ESA | immagini e dati astronomici | il modulo mostra i dati tabulati |
| Open-Meteo (dalla v251) | il meteo di Spectra: riceve solo il nome della città chiesta e le sue coordinate, senza chiave | Spectra dice che il servizio non risponde e non inventa |
| Fornitori AI (a scelta dell'utente) | risposte dell'assistente | l'assistente lo segnala e propone alternative |

Nessun dato personale viene trasmesso: le chiavi API, se inserite, restano nel
`localStorage` del dispositivo, oppure sul proxy dell'utente (vedi `proxy/`).

---

## 5. Compatibilità delle licenze

Quasi tutti i componenti distribuiti (MIT, BSD-3-Clause, Apache-2.0, CC0, CC BY 4.0,
Public Domain) hanno licenza **permissiva**. Fa eccezione la **voce integrata**
(`vendor/mespeak/` — meSpeak/eSpeak), che è sotto **GPL-3.0**, una licenza copyleft
forte.

La GPL si applica **soltanto a quel componente**, usato come libreria separata
attraverso la sua interfaccia pubblica (`meSpeak.loadConfig/loadVoice/speak`): resta
sotto GPL, il suo codice sorgente è incluso (lo stesso file JavaScript distribuito) e
chi ridistribuisce deve mantenerlo sotto GPL. Il testo della licenza è in
`vendor/mespeak/COPYING-GPL-3.0.txt` e la nota in `vendor/mespeak/NOTICE.md`.

Gli obblighi dei componenti permissivi sono di **attribuzione**: le note di licenza
dei progetti a monte sono riportate in `THIRD_PARTY_NOTICES.md`.

> **La licenza dell'applicazione è distinta da quelle dei componenti.**
> Il codice proprio di BioSpecInfo è **proprietario** — *All rights reserved*
> (vedi [`LICENSE`](../LICENSE)): visibile e valutabile, ma copia, riuso e uso
> commerciale richiedono autorizzazione scritta dell'Autore. Le licenze
> permissive elencate sopra riguardano **soltanto** le librerie di terze parti
> incluse, e non si estendono all'applicazione.

_Generato il 2026-12-23T09:13:33.942Z._
