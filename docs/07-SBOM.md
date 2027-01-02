# Distinta dei componenti software (SBOM)

**BioSpecInfo** · documento generato da `tools/genera-sbom.js`.

| | |
|---|---|
| Versione applicazione | `bsi-v376` |
| Commit | `4a1ec2f635959d3ed9f3e9429d7a7b1625257fd0` |
| Generato (UTC) | `2027-01-02T19:06:21.309Z` |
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
| **Luce ambientale fotografata di un laboratorio**<br><sub>Poly Haven, dal pacchetto npm @pmndrs/assets 1.7.0</sub> | `textures/luce-laboratorio.jpg` | CC0-1.0 | 62 kB | Illumina le scene del banco e si riflette in metalli e vetri. Ridotta e sfocata con tools/genera-luce.py. |
| **Wood027, colore**<br><sub>ambientCG</sub> | `textures/legno.jpg` | CC0-1.0 | 150 kB | Il legno del tavolo. |
| **Wood027, rilievo e ruvidità**<br><sub>ambientCG</sub> | `textures/legno-rilievo.jpg` | CC0-1.0 | 187 kB | Rilievo e ruvidità del legno del tavolo. |
| **Dataset dimuoni (CERN Open Data)**<br><sub>CERN Open Data Portal</sub> | `lib/dimuon.js` | CC0-1.0 | 48 kB | Dati sperimentali per l'esercitazione di fisica delle particelle. |
| **Modello 3D «Noir» (Skyfox13, Sketchfab)**<br><sub>Skyfox13 — https://sketchfab.com/podderkuntal25</sub> | `models/spectra-noir.glb` | CC-BY-4.0 | 8154 kB | Volto di Spectra nella console Spectra Live. Modificato: texture ricompresse, tangenti tolte, viso in metallo grigio scuro, bocca e testa animate. Attribuzione nella console. |
| **Cervello, dal soggetto S1 di pycortex**<br><sub>Regents of the University of California (pycortex)</sub> | `models/vere/cervello.bin` | BSD-2-Clause | 5422 kB | Corteccia, cervelletto e tronco dal soggetto S1 di pycortex, vasi calcolati. Superficie calcolata da tools/genera-cervello-vero.py; crediti in models/CREDITS.md. |
| **Canale del potassio KcsA, da PDB 1BL8**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/canale.bin` | CC0-1.0 | 352 kB | Canale del potassio KcsA, da PDB 1BL8. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Ribosoma, da PDB 7K00**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/ribosoma.bin` | CC0-1.0 | 2446 kB | Ribosoma, da PDB 7K00. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Poro nucleare (impalcatura), da PDB 5A9Q**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/poro.bin` | CC0-1.0 | 585 kB | Poro nucleare (impalcatura), da PDB 5A9Q. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Forcina di RNA, da PDB 1ZIH**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/forcina-rna.json` | CC0-1.0 | 9 kB | Forcina di RNA, da PDB 1ZIH. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Coppie di basi del DNA, da PDB 1BNA**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/coppie-dna.json` | CC0-1.0 | 5 kB | Coppie di basi del DNA, da PDB 1BNA. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Adenilato chinasi aperta e chiusa, da PDB 4AKE e 1AKE**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/enzima.bin` | CC0-1.0 | 233 kB | Adenilato chinasi aperta e chiusa, da PDB 4AKE e 1AKE. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Subunità c dell'ATP sintasi, da PDB 6N2Y**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/subunita-c.bin` | CC0-1.0 | 35 kB | Subunità c dell'ATP sintasi, da PDB 6N2Y. Forma calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **DNA, da PDB 1BNA**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/dna.bin` | CC0-1.0 | 18 kB | DNA, da PDB 1BNA. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Emoglobina, da PDB 4HHB**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/emoglobina.bin` | CC0-1.0 | 670 kB | Emoglobina, da PDB 4HHB. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Nucleosoma, da PDB 1AOI**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/nucleosoma.bin` | CC0-1.0 | 899 kB | Nucleosoma, da PDB 1AOI. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Anticorpo IgG2a, da PDB 1IGT**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/anticorpo.bin` | CC0-1.0 | 820 kB | Anticorpo IgG2a, da PDB 1IGT. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **ATP sintasi, da PDB 6N2Y**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/atpsintasi.bin` | CC0-1.0 | 1191 kB | ATP sintasi, da PDB 6N2Y. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
| **Cas9 con RNA guida e DNA, da PDB 4OO8**<br><sub>Protein Data Bank (wwPDB)</sub> | `models/vere/cas9.bin` | CC0-1.0 | 742 kB | Cas9 con RNA guida e DNA, da PDB 4OO8. Superficie calcolata da tools/genera-forme-vere.py; crediti in models/CREDITS.md. |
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
| `textures/luce-laboratorio.jpg` | `371504e4062b18b65125c048ef34c0cb4083e074e2e873b67fb3ee74fdf8ba3f` |
| `textures/legno.jpg` | `7e1318f1f28b52a42d1fc1a64fd43c0ca0f9ab328b7c45d71621a6e607b50437` |
| `textures/legno-rilievo.jpg` | `8c69dbf9ac6952a3e158421766704b49e6cbeb111a37c6b608b06596cf678373` |
| `lib/dimuon.js` | `61190d7bbec3ce4ea3add2503b9513ac27b227a3878dd229560a6cd29aabc36d` |
| `models/spectra-noir.glb` | `b781b54819d1d2aabf751788a813d8da830dabaddb913085352b572140903479` |
| `models/vere/cervello.bin` | `1b10f840063db06f6b9651a23c13a94e56ec26c3c5af809eadd2173fb6424cc3` |
| `models/vere/canale.bin` | `dba3ddf7233a95fa1030f901b36746e9aa1fcd29ac23a4c85236c3f2110e84af` |
| `models/vere/ribosoma.bin` | `97b5970238e7c5f6034c2f00be9d6b3954438aac96dd18e077f41617639dc5d9` |
| `models/vere/poro.bin` | `eda1885d41165bf6c90ce56bc2f2230da802ad3ea4485d402b4ee5fb80a07014` |
| `models/vere/forcina-rna.json` | `3baaca558f2f4da7e30143183acbe77595f936d98bead86db2b8312d5da8686a` |
| `models/vere/coppie-dna.json` | `4cec5948fddae382e8a14e1c9207826357f6616efeb226f76a603d28dfb76d72` |
| `models/vere/enzima.bin` | `679a5e073d6e3ea9805a01574b3a681e90a5bc0c925ee3988d4dd6cc9ac73dc4` |
| `models/vere/subunita-c.bin` | `0fbf33d82261782b1b3826b1da60a871a875b0717d2914edb1e35c686548551a` |
| `models/vere/dna.bin` | `5236f28ddbfaf562a00967b59302beb8256f0aa7e9f8248da35f1ab9197ff332` |
| `models/vere/emoglobina.bin` | `0aaeeeade2c84570123d1f7a591ae3227e672b2f2f2d130de645973e25ff82f2` |
| `models/vere/nucleosoma.bin` | `40c9442382c7dd6c9a947f13d98ae206109e702d88b7676048f059d2e624c04e` |
| `models/vere/anticorpo.bin` | `5b50614f4c96fb3c47fb6cc6c1da238b01899bee3f1e2a265cd7e1e9a288a6a6` |
| `models/vere/atpsintasi.bin` | `8dc5b8d90a7adf9ca9b8636e08f2b3bd23512c06acbd329a180fba6c60586d1b` |
| `models/vere/cas9.bin` | `1e0334f862bfd0318593b7819c683c08381c1d81ac48fa5793c76d558f9733b7` |
| `vendor/mespeak/mespeak-bundle.js` | `0c490eb8f0126579b8dd98c4c4cf29167e983dc45e5d9f756c6ff36001faa441` |

---

## 2. Codice proprio del progetto

| File | Dimensione | Ruolo |
|---|---:|---|
| `index.html` | 4801 kB | Applicazione principale: interfaccia, sezioni didattiche, dati chimici. |
| `models/vere/lipidi-lievi.bin` | 31 kB | Lipidi della membrana, versione leggera. |
| `models/vere/lipidi.bin` | 109 kB | Lipidi della membrana costruiti al calcolatore. |
| `models/vere/mitocondrio.bin` | 1550 kB | Mitocondrio costruito al calcolatore (modello, non misura). |
| `bsi-ai-hub.js` | 465 kB | Agente AI «Spectra»: ciclo agentico, strumenti, gestione dei fornitori. |
| `bsi-spettri.js` | 36 kB | Motore di predizione spettrale IR/NMR su grafo molecolare. |
| `bsi-cheminfo.js` | 125 kB | Motore di chemioinformatica: standardizzazione, impronte, raggruppamento, PCA, modelli QSAR con modello nullo. |
| `bsi-pretsch.js` | 37 kB | Le tabelle di stima NMR trascritte intere da Pretsch–Bühlmann–Badertscher, 4ª ed.: benzeni ¹³C e ¹H, etileni, alcani, alchini, alifatici ¹³C, correzioni steriche, ¹J(C,H). Solo numeri, nessun codice. |
| `bsi-nmr.js` | 60 kB | Predizione NMR ¹H e ¹³C assegnata per atomo: applica le tabelle di bsi-pretsch.js camminando l'anello e misurando le distanze, con composto di riferimento ciclico ed equivalenza chimica per codice d'intorno. |
| `bsi-geom3d.js` | 46 kB | Coordinate 3D da uno SMILES per geometria delle distanze, con gli stessi indici del predittore NMR: è la condizione del collegamento picco↔atomo↔3D. |
| `bsi-fisica-comune.js` | 39 kB | La casa comune delle sezioni di fisica: intestazione, schede, cursori, grafici su tela, lingua. |
| `bsi-fis-schrodinger.js` | 39 kB | Equazione di Schrödinger 1D: differenze finite, bisezione di Sturm, iterazione inversa, Crank-Nicolson, Morse delle molecole reali. |
| `bsi-fis-hartreefock.js` | 51 kB | Hartree-Fock ristretto con base STO-3G: integrali di McMurchie-Davidson, funzione di Boys, SCF con DIIS, orbitali molecolari. |
| `bsi-fis-rotovib.js` | 35 kB | Spettri rotovibrazionali IR e Raman delle biatomiche dalle costanti molecolari; differenze di combinazione. |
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
| `bsi-mat-risolutore.js` | 148 kB | Risolutore d’esame di matematica: svolgimento passo per passo di 16 tipi di esercizio. |
| `bsi-analisi-esame.js` | 72 kB | Esame di Analisi: scansione della traccia (scrittura, PDF, foto, fotocamera), classificazione dei problemi (serie, estremi, integrali doppi, forme differenziali, EDO, sistemi), svolgimento passo per passo riusando il risolutore, moltiplicatori di Lagrange e grafici 3D; strumento esame_analisi. Offline per scrittura/PDF. |
| `bsi-mat-esame.js` | 56 kB | Esame di Istituzioni di Matematiche I e II: programma, risolutore, appelli svolti, simulazione. |
| `bsi-fis-esame.js` | 139 kB | Esame di Fisica Generale I e II: programma, 48 modelli di problema, prove svolte. |
| `bsi-fis-esame-scan.js` | 43 kB | Esame di Fisica · scanner della traccia: scansione (scrittura, PDF, foto, fotocamera), pre-classificazione per categoria, svolgimento passo per passo riusando il motore esameFisica (BSIAssistente) e grafici 2D/3D (velocità-tempo, traiettoria, P–V, onda, decadimento, orbita 3D); aggiunge una scheda a sfisesame; strumento esame_fisica_scan. Offline per scrittura/PDF. |
| `bsi-chi-esame-scan.js` | 45 kB | Esame di Chimica · scanner della traccia: scansione (scrittura, PDF, foto, fotocamera), pre-classificazione per area (18 aree dalla mole alla termodinamica statistica), svolgimento passo per passo riusando il motore esameChimica (BSIAssistente, reazioni bilanciate da sole e masse molari IUPAC) e grafici 2D (curva di titolazione, cinetica, Arrhenius, van 't Hoff, Clausius-Clapeyron, Lambert-Beer, Michaelis-Menten, distribuzione delle specie col pH, Nernst, livelli di Bohr); aggiunge una scheda a schiesame; strumento esame_chimica_scan. Offline per scrittura/PDF. |
| `bsi-percorsi.js` | 9 kB | Percorsi di studio dalle superiori al dottorato per chimica, fisica e matematica. |
| `bsi-mat-probabilita.js` | 36 kB | Probabilità in movimento: Galton, limite centrale, Monte Carlo, Bayes. |
| `bsi-mat-visiva.js` | 24 kB | Matematica visiva: trasformazioni lineari, epicicli di Fourier, frattali, mappa logistica. |
| `bsi-fis-em.js` | 49 kB | Elettromagnetismo in movimento: cariche, induzione, generatore, onde EM. |
| `bsi-fis-suono.js` | 20 kB | Suono e acustica con Web Audio: armoniche, timbro, Doppler, decibel. |
| `bsi-fis-solido.js` | 40 kB | Semiconduttori: Fermi-Dirac, drogaggio, giunzione p-n, LED. |
| `bsi-chi-distillazione.js` | 22 kB | Distillazione: Antoine, van Laar, McCabe-Thiele, Rayleigh. |
| `bsi-chi-voltammetria.js` | 14 kB | Voltammetria ciclica simulata: diffusione e Butler-Volmer. |
| `bsi-mat-numeri.js` | 17 kB | Numeri e crittografia: crivello, Euclide, aritmetica modulare, RSA, distribuzione dei primi. |
| `bsi-mat-grafi.js` | 24 kB | Grafi e ottimizzazione: Dijkstra, Kruskal, discesa del gradiente, programmazione lineare. |
| `bsi-mat-serie.js` | 33 kB | Successioni e serie: limite ε–N, criteri, riordino, raggio di convergenza. |
| `bsi-mat-variazioni.js` | 53 kB | Calcolo delle variazioni: brachistocrona, catenaria, catenoide, Fermat. |
| `bsi-mat-topologia.js` | 59 kB | Topologia: caratteristica di Eulero, superfici, poligoni fondamentali, nodi. |
| `bsi-mat-algebra.js` | 46 kB | Strutture algebriche: gruppi diedrali, permutazioni, campi finiti, Lagrange. |
| `bsi-mat-giochi.js` | 37 kB | Teoria dei giochi: Nash, dilemma ripetuto, minimax, Nim. |
| `bsi-mat-logica.js` | 46 kB | Logica e calcolabilità: tavole di verità, circuiti, macchina di Turing, insiemi. |
| `bsi-mat-inferenza.js` | 39 kB | Statistica inferenziale: intervalli, test e potenza, regressione, bootstrap. |
| `bsi-mat-noneuclidea.js` | 67 kB | Geometrie non euclidee: sfera, disco di Poincaré, curvatura e trasporto parallelo. |
| `bsi-fis-gravita.js` | 28 kB | Gravitazione: N corpi con Verlet, punti di Lagrange, fionda gravitazionale. |
| `bsi-fis-calore.js` | 22 kB | Calore e diffusione: equazione del calore 1D e 2D, Newton, pareti. |
| `bsi-fis-ising.js` | 26 kB | Modello di Ising: Metropolis, transizione di fase, isteresi. |
| `bsi-fis-particelle.js` | 62 kB | Fisica delle particelle: Modello Standard, conservazione, massa invariante, vite medie. |
| `bsi-fis-analitica.js` | 39 kB | Meccanica analitica: spazio delle fasi, doppio pendolo, Noether, Liouville. |
| `bsi-fis-laser.js` | 37 kB | Laser e ottica quantistica: soglia, modi della cavità, Rabi, Mach–Zehnder. |
| `bsi-fis-clima.js` | 38 kB | Fisica del clima: bilancio radiativo, forzante della CO2, ghiaccio-albedo, Coriolis. |
| `bsi-chi-fasi.js` | 38 kB | Diagrammi di fase: acqua e CO2 (IAPWS, Span-Wagner), eutettico, Clapeyron. |
| `bsi-chi-pes.js` | 33 kB | Superficie di energia potenziale LEPS di H + H2 e traiettorie. |
| `bsi-articoli-nobel-fisica.js` | 118 kB | Spiegazioni per argomento dei Nobel per la fisica (nessun dato). |
| `bsi-articoli-premi-matematica.js` | 123 kB | Spiegazioni per argomento dei premi Abel e Fields (nessun dato). |
| `bsi-materie.js` | 15 kB | Pulsanti per cambiare materia: chimica, fisica, matematica. |
| `bsi-fis-astro.js` | 42 kB | Astrofisica: diagramma H-R, corpo nero, sistema solare, esopianeti, cosmologia. |
| `bsi-fis-relativita.js` | 38 kB | Relatività ristretta: Minkowski, gemelli, dinamica. |
| `bsi-materie-app.js` | 15 kB | Tre app in una: la materia scelta adatta menu ✨, Spectra, Studio e Utility. |
| `bsi-attrezzi.js` | 23 kB | Strumenti rapidi del menu ✨ per fisica e matematica: calcolatrice, derivata, grafico, costante, unità, formula, glossario, quiz. |
| `bsi-studio.js` | 66 kB | Motore dei kit di studio: riassunti, quiz, flashcard di Leitner, formulario, glossario. |
| `bsi-studio-fisica.js` | 306 kB | Dati del kit di studio di fisica (nessun codice). |
| `bsi-studio-matematica.js` | 290 kB | Dati del kit di studio di matematica (nessun codice). |
| `bsi-risorse-materie.js` | 149 kB | Risorse web, bibliografia e citazioni per le tre materie; costanti CODATA e unità; tavole matematiche con le prove. |
| `bsi-astro-sistemasolare.js` | 111 kB | Sistema solare 3D alla data: elementi JPL di Standish, Keplero, Terra, Luna ed eclissi, Giove e Saturno. |
| `bsi-astro-orbite.js` | 70 kB | Meccanica orbitale 3D: elementi e stato, manovre, satelliti, Lambert. |
| `bsi-astro-matcelesti.js` | 61 kB | Matematica celeste: equazione di Keplero, rotazioni e quaternioni, integratori a N corpi, periodogrammi. |
| `bsi-astro-stelle.js` | 67 kB | Vita delle stelle 3D: Lane-Emden, evoluzione, nucleosintesi. |
| `bsi-astro-buchineri.js` | 73 kB | Buchi neri e relatività generale: ray tracing di Schwarzschild, geodetiche, curvatura, Hawking. |
| `bsi-astro-ondegrav.js` | 55 kB | Onde gravitazionali: spirale, chirp, rivelatore, pulsar di Hulse-Taylor. |
| `bsi-astro-galassie.js` | 75 kB | Galassie 3D: tipi di Hubble, curve di rotazione, collisione, Gruppo Locale. |
| `bsi-astro-cosmo.js` | 73 kB | Cosmologia 3D: Friedmann-Lemaître, distanze, CMB, storia termica. |
| `bsi-astro-cielo.js` | 78 kB | Planetario 3D: cielo da un luogo e un'ora, coordinate, precessione, analemma. |
| `bsi-astro-esopianeti.js` | 61 kB | Esopianeti 3D: zona abitabile, transito, velocità radiale, immagine diretta. |
| `bsi-astro-wormhole.js` | 37 kB | Spaziotempo curvo e wormhole: curvatura e maree, metrica di Morris–Thorne, materia esotica, Casimir, dilatazione del tempo. |
| `bsi-orbitali.js` | 41 kB | Laboratorio degli orbitali: funzioni d'onda idrogenoidi esatte, isosuperficie al 90 %, fase come colore, sovrapposizioni nel tempo, corrente di probabilità, H₂⁺ LCAO. |
| `bsi-elementi3d.js` | 37 kB | Gli elementi in 3D: nuvola elettronica di Slater per sottoguscio, nucleo con protoni e neutroni, configurazioni della tabella, righe di emissione NIST, tavola periodica e sequenza. |
| `bsi-astro-materiaoscura.js` | 55 kB | Materia oscura e lenti gravitazionali: rete cosmica 3D, lente calcolata per pixel sulla GPU, rete neurale addestrata nel browser con fit fisico, curve di rotazione. |
| `bsi-astro-materiaoscura-fisica.js` | 17 kB | Calcolo della materia oscura: cosmologia ΛCDM (Planck 2018), spettro BBKS con σ₈, FFT 3D, rete cosmica di Zel'dovich, lenti puntiforme, SIS, SIE e NFW, curve critiche e caustiche, curve di rotazione. |
| `bsi-astro-viaggio.js` | 41 kB | Dal Sole alla Galassia: zoom logaritmico continuo con posizioni vere, flusso di Rankine, nube di Oort, Via Lattea, bolle di Fermi ed eROSITA. |
| `bsi-orbitali-cinema.js` | 28 kB | Onde di fase e correnti: isosuperficie a reticolo per rotazione del contorno, scie della corrente di probabilità, onda di fase, anello di de Broglie. |
| `bsi-ar.js` | 33 kB | Realtà aumentata unificata: esportatori GLB e USDZ, WebXR su Android, Quick Look su iPhone, pulsante AR nelle scene 3D. |
| `bsi-astro-eliosfera.js` | 37 kB | L'eliosfera: spirale di Parker, shock di terminazione, eliopausa di Rankine, gas interstellare, nastro di IBEX, Voyager. |
| `bsi-med-fisiologia.js` | 26 kB | Fisiologia come sistema: ciclo cardiaco a elastanza variabile, acido–base con i compensi, modello minimo di Bergman, scambi gassosi. |
| `bsi-farm-quantitativa.js` | 22 kB | Farmacologia quantitativa: due compartimenti, dosi ripetute, farmacodinamica di Hill, indice terapeutico, interazioni di Rowland–Matin. |
| `bsi-mat-mappa.js` | 19 kB | Mappa dei prerequisiti di matematica: 41 argomenti su quattro livelli, percorso per ordinamento topologico. |
| `bsi-fis-scene3d.js` | 38 kB | Scene fisiche 3D: H₂ nella curva di Morse con moto esatto e nuvola σg, magnetosfera di Dungey con magnetopausa di Shue e ovali aurorali calcolati, reticolo elastico di Kelvin. |
| `bsi-spectra-ponte.js` | 21 kB | Ponte WebSocket con Spectra Prime (spectra_core): telemetria della scena 3D, comandi load/update/toggle_layer/focus, risposte e direttive all'avatar. |
| `bsi-spectra-nucleo.js` | 48 kB | Spectra come nucleo olografico a forma di particella: nucleoni, nuvola elettronica dagli orbitali dell'idrogeno, elettroni, guscio esagonale, anelli HUD, stati con transizioni morbide, HUD in DOM, versione 2D. |
| `bsi-spectra-morfosi.js` | 45 kB | Spectra diventa ciò che spiega: sciame di particelle che prende undici forme calcolate, nel nucleo e a tutto schermo. Offline. |
| `bsi-spectra-diventa.js` | 85 kB | Spectra diventa ciò che gli chiedi: costruisce la forma da formule, molecole, elementi, cristalli, cielo e simulazioni. Offline. |
| `bsi-conformeri-dati.js` | 213 kB | Conformazioni 3D delle molecole di Spectra, calcolate con RDKit (ETKDGv3 + MMFF94) da tools/genera-conformeri.py. Offline. |
| `bsi-spectra-leggi.js` | 74 kB | Trenta leggi in movimento per Spectra: doppio pendolo, Ising, Müller–Brown, zeta, lente gravitazionale… calcolate mentre si guardano. Offline. |
| `bsi-spectra-sezioni.js` | 17 kB | Lo spettacolo 3D di ogni sezione: quali forme prende Spectra. Offline. |
| `bsi-spectra-abito.js` | 12 kB | La forma di Spectra cambia con la sezione aperta, nel pallino e nella figura grande. Offline. |
| `bsi-spectra-solidi.js` | 66 kB | Le forme di «Spectra 3D» come solidi veri: atomi, superfici, tubi, pianeti, leggi fisiche. Offline. |
| `bsi-materia.js` | 10 kB | La materia delle scene 3D: luce lineare, grana, ruvidità e luce che entra, per tessuto, proteina, metallo, pietra, carta. Offline. |
| `bsi-spectra-vere.js` | 24 kB | Forme di Spectra prese dal vero: cervello di una persona, proteine e DNA dal Protein Data Bank, Terra, buco nero a tracciamento di raggi. Offline. |
| `bsi-spectra-scena.js` | 18 kB | Spectra diventa la scena 3D della sezione aperta, al posto della sfera. Offline. |
| `bsi-spectra-cervello3d.js` | 8 kB | Spectra: il cervello tridimensionale in cui si vede la sua memoria. Offline. |
| `bsi-spectra-cervello.js` | 18 kB | La rete neurale di Spectra disegnata come un cervello: regioni con i ricordi veri, quote, sinapsi, stato interno. |
| `bsi-cosmo-core.js` | 16 kB | Simulazioni cosmiche: motore comune (timeline cinematica, HUD, didascalie, 9:16, registrazione webm). |
| `bsi-cosmo-h2.js` | 16 kB | H₂: Morse sui dati misurati, moto esatto, nuvola LCAO campionata esattamente, legame che si rompe. |
| `bsi-cosmo-geodetiche.js` | 14 kB | Geodetiche nulle di Schwarzschild con RK4, ΔE/E calcolato, cielo deformato dall'equazione della lente. |
| `bsi-cosmo-galassia.js` | 20 kB | Galassia a particelle test: Hernquist + Freeman + NFW, leapfrog, curva di rotazione misurata, con e senza materia oscura. |
| `bsi-cosmo-reticolo.js` | 10 kB | Reticolo 3D deformato dalla massa (visualizzazione), rilassamento con oscillatori smorzati, satellite kepleriano. |
| `bsi-cosmo-telo.js` | 11 kB | Telo di gomma (analogia) con orbite N corpi Velocity Verlet e lancio di un corpo. |
| `bsi-cosmo-eliosfera.js` | 15 kB | Eliosfera dal modello adattato alle Voyager, vento solare, eliche dei pianeti, Galassia schematica. |
| `bsi-cosmo-vialattea.js` | 9 kB | Via Lattea sul telo con il profilo del potenziale vero (Hernquist + Freeman + NFW). |
| `bsi-cosmo-scala.js` | 19 kB | Simulazione cosmica 3: il Sole come pallina da tennis, scala 1 : 20,8 miliardi, le stelle vicine e il vuoto calcolato. |
| `bsi-cosmo-sole.js` | 14 kB | Simulazione cosmica 1: foglio di corrente eliosferico, magnetosfera di Dungey e Shue, ovale aurorale calcolato, tende aurorali. |
| `bsi-astro-spaccato-scenari.js` | 36 kB | Dati degli Spaccati stellari: stadi, composizioni, reazioni bilanciate, fonti (WHW02, Sackmann 1993, Nadyozhin 1994, Kasen 2017, PDG). |
| `bsi-astro-spaccato-eventi.js` | 59 kB | Quattordici eventi cosmici in più per gli Spaccati stellari (nascita di una stella, nane brune e rosse, Cefeidi, novae, lampi X, pulsar e magnetar, distruzioni mareali, lampi gamma, instabilità di coppia, GW150914, quasar, cristallizzazione delle nane bianche, ricombinazione) con i numeri calcolati e le fonti. |
| `bsi-chim-meccanismi3d.js` | 132 kB | Meccanismi 3D: ventinove reazioni organiche come film (atomi, legami parziali, frecce degli elettroni, cariche, profilo energetico vivo) — SN2, SN1, E2, Markovnikov, Diels–Alder, nitrazione, saponificazione, clorurazione radicalica, riduzione con idruro, condensazione aldolica, emiacetale, Friedel–Crafts, alogenazione anti (bromonio), E1, idrogenazione catalitica (syn), diidrossilazione syn (OsO₄), riarrangiamento di Claisen [3,3] (anche Cope, Ireland, Claisen aromatica), olefinazione di Wittig (ilide → ossafosfetano → alchene, anche HWE), epossidazione «a farfalla» con perossiacidi (mCPBA, Jacobsen), ossidazione di alcol a carbonile (eliminazione sin ciclica comune a Jones/PCC/PDC, Swern, Dess–Martin/IBX, TEMPO, Ley-TPAP, Corey–Kim, Oppenauer), il ciclo catalitico al palladio del cross-coupling per transmetallazione (addizione ossidativa → transmetallazione → eliminazione riduttiva: Suzuki–Miyaura, Negishi, Stille, Hiyama, Kumada), la reazione di Heck (addizione ossidativa → inserzione migratoria → β-idruro eliminazione: arilazione di alcheni), i sali di diazonio (dediazoniazione con perdita di N₂, cattura del nucleofilo, idrolisi a fenolo; copre Sandmeyer e Balz–Schiemann), la SNAr per addizione-eliminazione (complesso di Meisenheimer) e cinque schemi 3D generici di classe che portano OGNI reazione dell’app alla copertura 3D del 100% (formazione di un legame, cicloaddizione periciclica, riarrangiamento 1,2, riduzione per trasferimento di idrogeno, ossidazione con taglio del doppio legame). |
| `bsi-mat-animazioni.js` | 37 kB | Animazioni matematiche: Fourier, Riemann, Taylor, derivata, Eulero, Galton, Buffon, Fibonacci, e, con i numeri calcolati. |
| `bsi-spectra-elevenlabs.js` | 31 kB | La voce di Spectra con ElevenLabs: coda, interruzione, testi lunghi a pezzi, cache, errori e ripiego; diretta o tramite il proxy (POST /voce). |
| `bsi-bio-lab3d-dati.js` | 105 kB | Biochimica 3D Lab, i dati: sette vie passo per passo con i carboni seguiti, i 12 capitoli della dispensa d'esame, Michaelis–Menten e inibitori, ossigrafo e rotore dell'ATP sintasi. |
| `bsi-bio-lab3d.js` | 115 kB | Biochimica 3D Lab: ATP sintasi rotante con l'ossigrafo, enzimi e cinetica, vie metaboliche in 3D con i carboni colorati, teoria d'esame e quiz. |
| `bsi-risoluzione.js` | 16 kB | La risoluzione di tutte le animazioni: 4K supercampionata, nativa o risparmio, con il limite di 3840 px; aggiorna al volo i renderer three.js e le tele 2D; foto PNG in 4K. |
| `bsi-quantum-studio-dati.js` | 53 kB | Quantum Studio, i dati e i modelli: 13 aree, 16 moduli, Morse, NMR, dose–risposta, PCA, Van Deemter, PES, Hodgkin–Huxley, Rabi, n-cubi, Calabi–Yau, Gibbs. |
| `bsi-quantum-studio.js` | 10 kB | Quantum Studio, la base: stile, testi 3D, kit di disegno, registro dei motori. |
| `bsi-quantum-studio-motori.js` | 27 kB | Quantum Studio, i motori 1–7: ATP sintasi, enzimi, orbitali, SN2, NMR, recettore, PCA. |
| `bsi-quantum-studio-motori2.js` | 28 kB | Quantum Studio, i motori 8–16: CRISPR, paracetamolo, HPLC, PES, Hodgkin–Huxley, qubit, n-cubi, Calabi–Yau, Gibbs. |
| `bsi-quantum-studio-pagina.js` | 18 kB | Quantum Studio, la pagina: sezione squantum, palco 3D con grafico, cursori, teoria, ponte SPECTRA_3D_BRIDGE e strumento quantum_studio. |
| `bsi-spectra-voce-live.js` | 32 kB | Spectra Prime: assistente vocale full-duplex collegato al Quantum Studio (SPECTRA_3D_BRIDGE). AudioWorklet 16 kHz, riproduzione 24 kHz, VAD e barge-in, HUD olografico, tre strumenti vocali, riconnessione. |
| `bsi-inorganica-quantum-dati.js` | 23 kB | Inorganica quantistica, i solutori: regole di Slater, metodo di Hückel (determinante secolare, Jacobi), SALC con soglia energetica, complessi in tripla teoria VBT+CFT+LFT. |
| `bsi-inorganica-quantum.js` | 38 kB | Inorganica quantistica, la pagina 3D: quattro schede (Slater, Hückel, SALC, complessi) con modello 3D e report calcolato; strumento inorganica_quantica. |
| `bsi-arrowlab.js` | 44 kB | Arrow Lab e Retrosintesi: lavagna SVG per le frecce curve dei meccanismi (propanone+NaBH₄, SN2) con verifica passo per passo, e pianificatore retrosintetico con percorsi, chimica verde e inventario; strumento arrow_lab. Offline. |
| `bsi-meccanismi-vivi.js` | 62 kB | Meccanismi animati in 2D con frecce elettroniche: ogni stato è calcolato dalle frecce (Kolbe–Schmitt, SN2, E2, saponificazione, aldolica, sei frammentazioni di massa). Offline. |
| `bsi-dispense-vive.js` | 35 kB | Metodi Fisici: impulso e FID, protoni scambiabili, pattern isotopici con settore magnetico, frammentazioni. Offline. |
| `bsi-dispense-campi.js` | 34 kB | Metodi Fisici: corrente d'anello (Biot–Savart, modello di Johnson–Bovey) e vibrazioni accoppiate (modi normali, risonanza di Fermi). Offline. |
| `bsi-corsi-dati.js` | 319 kB | 81 schede di approfondimento originali (testo, formule, esercizio, quiz, articoli PubMed), agganciate alle sezioni. |
| `bsi-corsi.js` | 30 kB | Riquadro Approfondimenti nelle sezioni, con voce, passi, quiz mescolati e 20 grafici vivi calcolati. Offline. |
| `bsi-maestri-dati.js` | 597 kB | Lavori originali di fisici, chimici, matematici e astronomi: citazione verificata, commento originale it/en, formula e domanda numerica. |
| `bsi-maestri.js` | 13 kB | Riquadro «I maestri» nelle sezioni e indice con ricerca. Offline; i collegamenti DOI aprono l'editore. |
| `bsi-scoperte-a.js` | 77 kB | Scoperte simulate: motore comune e 22 esperimenti di fisica e astronomia, calcolati dal vivo. Offline. |
| `bsi-scoperte-b.js` | 67 kB | Scoperte simulate: 23 esperimenti di chimica, biochimica e matematica. Offline. |
| `bsi-scoperte-testi.js` | 86 kB | Schede dei maestri: scoperta, teoria, formule, calcolo svolto; collegamenti alle simulazioni esistenti. |
| `bsi-oltre-scene.js` | 48 kB | Oltre il visibile: gli otto esperimenti calcolati (n-cubo, n-palla, T-dualità, dimensione arrotolata, Born, Zenone, fiume di spazio, orizzonte di previsione). |
| `bsi-oltre-scene2.js` | 51 kB | Oltre il visibile, esperimenti 9–16: Calabi–Yau, Hopf, volo in un wormhole (raggi calcolati in WebGL), volo relativistico, Kuramoto, demone di Maxwell, percolazione, decoerenza. |
| `bsi-oltre-testi2.js` | 35 kB | Oltre il visibile: testi degli esperimenti 9–16 e previsioni per gli strumenti incorporati. |
| `bsi-oltre-gl.js` | 16 kB | Oltre il visibile sulla scheda grafica: Calabi–Yau, anelli di Hopf e wormhole con tabella dei raggi, in un solo contesto WebGL. |
| `bsi-fili.js` | 13 kB | Linee, frecce e punti delle scene 3D disegnati come fili, punte e sferette solide illuminate, dagli stessi vertici calcolati. |
| `bsi-realismo.js` | 24 kB | Luce vera nelle scene 3D del laboratorio: studio che si riflette nei materiali, ombre portate, e da ferma la media di 96 pose come una fotografia. |
| `bsi-strutture3d.js` | 24 kB | Strutture biologiche in 3D (DNA, RNA, α-elica, foglietto β, membrana, ribosoma, mitocondrio, poro nucleare) costruite da parametri geometrici, e VSEPR in 3D. |
| `bsi-ultra3d-vero.js` | 55 kB | Ultra-3D con 48 scene tridimensionali vere: chimica, fisica e matematica calcolate e in luce da studio; il disegno precedente resta come riserva. |
| `bsi-unici.js` | 8 kB | Registro delle schede uniche: ogni argomento ha una casa sola, con i rimandi dalle altre sezioni. |
| `bsi-oltre-testi.js` | 25 kB | Oltre il visibile: previsioni, spiegazioni a tre livelli, limiti e fonti. |
| `bsi-oltre.js` | 29 kB | Oltre il visibile: mappa, pagina degli esperimenti, confronto fra prove, esportazione. |
| `bsi-film.js` | 50 kB | Film MP4 di ogni animazione, girato fotogramma per fotogramma sul dispositivo, e bagliore delle scene 2D. Offline. |
| `bsi-film-audio.js` | 12 kB | Suono dei film: musica composta sul dispositivo, commento letto dalla voce dell’app con sottotitoli, file dell’utente; codifica AAC, Opus o ALAC. Offline (salvo la voce ElevenLabs, se configurata). |
| `bsi-film-lente.js` | 13 kB | Animazioni vecchie ridisegnate alla misura del film e scritte HTML portate nel video. Offline. |
| `bsi-cinema-base.js` | 24 kB | Cinema cosmico: rendering ad alta gamma, impalcatura delle schede, lettore sicuro di formule. Offline. |
| `bsi-cinema-pilastri.js` | 16 kB | Pilastri della Creazione: nube in un cubo, luce ultravioletta, erosione. Offline. |
| `bsi-cinema-buconero.js` | 25 kB | Buco nero costruito a passi, con formule modificabili. Offline. |
| `bsi-cinema-kerr.js` | 22 kB | Buco nero rotante: raggi di luce seguiti nella soluzione di Kerr, ombra, ergosfera, ultima orbita stabile. Offline. |
| `bsi-cinema-pozzo.js` | 13 kB | Il telo del potenziale gravitazionale: stelle, orbite e punti di Lagrange disegnati raggio per raggio. Offline. |
| `bsi-cinema-cella.js` | 10 kB | Celle dei cristalli con atomi che si tagliano ai bordi e piani di Miller di vetro. Offline. |
| `bsi-cinema-reticolo.js` | 9 kB | Migliaia di sfere su una griglia: atomi che vibrano nella struttura vera del solido e stati di moto occupati. Offline. |
| `bsi-cinema-banco.js` | 20 kB | Il banco di meccanica: rotaia, carrelli, molle, pendolo e campo di lancio disegnati raggio per raggio. Offline. |
| `bsi-cinema-strumenti.js` | 20 kB | Gli strumenti del laboratorio: banco ottico, macchina di Galton, corda e canne, perlina sull’anello, motore in spaccato. Offline. |
| `bsi-cinema-elettro.js` | 26 kB | Circuito con oscilloscopio, interferometro, laser, barra termica, ferro rovente, parete in sezione, piattaforma di Coriolis e Terra che gela. Offline. |
| `bsi-cinema-matematica.js` | 11 kB | Bacheca con fili e spilli per i grafi, rilievo per la discesa del gradiente, gettoni per la rovina del giocatore. Offline. |
| `bsi-cinema-fluidi.js` | 21 kB | Tubo di Venturi, capillari, bobina e calamita, generatore, piste della brachistocrona, piastra sul fornello, pendolo di Foucault sulla sabbia. Offline. |
| `bsi-cinema-prove.js` | 22 kB | Capillare, fonometro, tester e laser a gas dal vero. Offline dopo il primo uso. |
| `bsi-cinema-laboratorio.js` | 9 kB | Vasca d’onde per l’effetto Doppler, cilindro con lo stantuffo per i cicli termodinamici, cella a tre elettrodi per la voltammetria. Offline. |
| `bsi-cinema-moderna.js` | 23 kB | LED con la lente che rifrange, contatore a flip-flop su scheda, barriera del nucleo in sezione, regoli di Minkowski, colonna a piatti. Offline. |
| `bsi-cinema-quasar.js` | 21 kB | Nascita di un quasar in dieci tappe, dalla galassia all’orizzonte. Offline. |
| `bsi-cinema-galassie.js` | 25 kB | Scontro di quattro galassie con gas e nuove stelle. Offline. |
| `bsi-scoperte-c.js` | 73 kB | Scoperte simulate: quattordici di fisica. Offline. |
| `bsi-scoperte-d.js` | 91 kB | Scoperte simulate: astronomia e chimica. Offline. |
| `bsi-vive-a.js` | 43 kB | Sezioni in movimento: scene calcolate di chimica e analitica. Offline. |
| `bsi-vive-b.js` | 81 kB | Sezioni in movimento: scene calcolate di biochimica, farmacologia, spettri, laboratorio e studio. Offline. |
| `bsi-vive-teoria.js` | 63 kB | Sezioni in movimento: teoria, formule e calcolo svolto passo per passo, confrontato con il modello. Offline. |
| `bsi-vive-3d.js` | 56 kB | Sezioni in movimento: le stesse simulazioni viste in 3D con luci da studio. Offline. |
| `bsi-vive-maestri3d.js` | 28 kB | Sezioni in movimento: le scoperte dei maestri viste in 3D con luci da studio. Offline. |
| `bsi-vive-maestri3d-b.js` | 27 kB | Scoperte dei maestri in 3D: fisica classica e dei quanti. Offline. |
| `bsi-vive-maestri3d-c.js` | 29 kB | Scoperte dei maestri in 3D: chimica, materia e numeri. Offline. |
| `bsi-vive-maestri3d-d.js` | 44 kB | Scoperte dei maestri in 3D: campi, nuclei e cielo. Offline. |
| `bsi-vive-maestri3d-e.js` | 60 kB | Scoperte dei maestri in 3D: chimica fisica, vita e matematica. Offline. |
| `bsi-regia.js` | 4 kB | La regia delle scene «Dal vero»: apertura di camera, resa da film, ombra di contatto. Offline. |
| `bsi-vive-schemi3d.js` | 50 kB | Resa di sintesi, Hammett, ciclo dell’urea, glicolisi, interazioni, media dei segnali, k-means e memoria in 3D. Offline. |
| `bsi-mondi-veri.js` | 38 kB | Pianeti, lune, Sole e cielo dalle mappe delle sonde e dal catalogo Hipparcos, con atmosfere calcolate. Offline dopo il primo uso. |
| `bsi-mondi-scheda.js` | 28 kB | Scheda «Mondi dal vero»: 34 corpi con densità, gravità e velocità di fuga. Offline dopo il primo uso. |
| `bsi-nube-volume.js` | 13 kB | Nube di probabilità come volume di luce: orbitali e densità atomiche. Offline. |
| `bsi-molecole-vere.js` | 37 kB | Resa delle molecole: sfere e legami esatti per pixel con le lettere. Offline. |
| `bsi-ftir-vivo.js` | 24 kB | Spettro infrarosso vivo: ogni banda fa vibrare la molecola secondo il calcolo. Offline. |
| `bsi-astro-vivo.js` | 31 kB | Materia delle scene astro: atlante di galassie, gas espulso, politropo aperto, cielo diurno per diffusione, paesaggio. Offline. |
| `bsi-galassie-vere.js` | 17 kB | Galassie volumetriche con polvere, e particelle vestite negli scontri. Offline. |
| `bsi-esomondi.js` | 11 kB | Esopianeti ipotetici: oceano, roccia, lava, ghiaccio, gas. Offline. |
| `bsi-scala.js` | 31 kB | Trenta corpi a grandezza vera in una fila da scorrere, e confronto fra due. Offline dopo il primo uso. |
| `bsi-universo-volo.js` | 25 kB | Universo in cui volare: undici oggetti, porte di undici sezioni. Offline dopo il primo uso. |
| `bsi-corpo-nomi.js` | 19 kB | Nomi italiani delle 921 parti del corpo. |
| `bsi-corpo.js` | 30 kB | Corpo umano: lettore delle superfici BodyParts3D, tessuti, battito, respiro, taglio. |
| `bsi-corpo-atlante.js` | 25 kB | Atlante del corpo umano: strati, dissezione, taglio, ricerca, teoria. |
| `bsi-anatomia.js` | 36 kB | Sezione Anatomia: apparati e percorsi, riconoscimento delle parti, bersagli dei farmaci sul corpo misurato. |
| `bsi-corpi-motore.js` | 10 kB | Motore dei corpi dal vero: volumi e superfici calcolati raggio per raggio. Offline. |
| `bsi-corpi-stelle.js` | 57 kB | Magnetar, Wolf-Rayet, binaria X, SS 433, Betelgeuse, RR Lyrae, Thorne-Zytkow, stella di quark, lampo radio, blazar. |
| `bsi-corpi-nubi.js` | 52 kB | Nube molecolare, Herbig-Haro, Granchio, HL Tauri, Fomalhaut, bolle di Fermi, cometa, ammasso globulare, buco nero intermedio. |
| `bsi-corpi-nebulose.js` | 28 kB | Le nebulose dal vero: planetarie, regioni ionizzate, a riflessione, Testa di Cavallo. |
| `bsi-corpi-wormhole.js` | 13 kB | Attraversare un wormhole: geodetiche della metrica di Ellis raggio per raggio. |
| `bsi-interstellar.js` | 42 kB | La fisica di Interstellar: Gargantua e wormhole con i parametri pubblicati, pianeta di Miller, scheda dei dati con le fonti. |
| `bsi-corpi-cristallo.js` | 14 kB | Volo dentro un cristallo senza bordi: rame, ferro, sale, diamante, vibrazione termica di Debye. |
| `bsi-corpi-spin.js` | 16 kB | Esperimento di Stern e Gerlach: apparecchio, fascio e macchia sulla lastra calcolata, quanti contro fisica classica. |
| `bsi-corpi-condensato.js` | 17 kB | Condensato di Bose–Einstein: nuvola termica, condensato di Thomas–Fermi, espansione di Castin–Dum, ombra e rilievo. |
| `bsi-corpi-roche.js` | 20 kB | Coppie di stelle strette: superfici di Roche, punti di Lagrange, oscuramento gravitazionale, filo di gas da L1 (VFTS 352, Algol). |
| `bsi-corpi-orbite.js` | 34 kB | Orbite periodiche di tre stelle, caos e fionda gravitazionale di Giove, integrate e disegnate in 3D. |
| `bsi-corpi-fermi.js` | 19 kB | Superfici di Fermi di rame, argento, oro e sodio, con le orbite nel campo magnetico e le frequenze di de Haas–van Alphen. |
| `bsi-corpi-tamburo.js` | 16 kB | Tamburo rotante: la distribuzione di Maxwell–Boltzmann misurata dalla striscia di atomi sul vetro. |
| `bsi-corpi-luce.js` | 16 kB | La fluorescenza dal vero: cuvetta, laser, assorbimento, resa e vita media. |
| `bsi-corpi-mondi.js` | 33 kB | Giove caldo, mondo di lava, mondo oceano, pianeta errante, sistemi planetari veri. |
| `bsi-ponte-astro.js` | 9 kB | Ponte fra il modulo Astrochimica 3D PRO e le scene delle sezioni: una sola versione per argomento. |
| `bsi-gas-vero.js` | 8 kB | Molecole con la loro forma vera dentro una cella di vetro, per le scene con centinaia di molecole. |
| `bsi-foto16k.js` | 17 kB | La foto 16K delle scene 3D: disegno a tasselli e file PNG scritto a righe, con confronto finale con lo schermo. |
| `bsi-mate-vere.js` | 76 kB | La matematica che si tocca: simplesso, catene di Markov, giochi, serie di potenze, gruppo del cubo, codici e logica in 3D, tutti calcolati. |
| `bsi-quanti-dal-vero.js` | 28 kB | L’onda di un elettrone calcolata dal vivo: barriera, due fenditure, scatola, oscillatore, recinto di atomi. |
| `bsi-ponte-astri.js` | 13 kB | Dal nome di un astro alla sua scena vera (dentro astro.html). |
| `bsi-ponte-dentro.js` | 8 kB | Dentro i moduli del menu ✨: schede con anteprima che aprono le scene vere. |
| `bsi-conformazioni.js` | 18 kB | Conformazioni di etano, butano, cicloesano e metilcicloesano, con geometrie ed energie calcolate. |
| `bsi-ponte-menu.js` | 10 kB | Ponte fra Lab Quantistico, Simulazioni, Chimica Organica, PRO Hub e le scene delle sezioni. |
| `bsi-palmo.js` | 68 kB | Universo nel palmo: un solo zoom in scala dal protone all'orizzonte. |
| `bsi-vive-maestri3d-f.js` | 17 kB | Einstein, Thorne, Hawking e Fermi in 3D. Offline. |
| `bsi-vive-maestri3d-g.js` | 23 kB | Bohr, Leavitt, Mayor e Feynman raggio per raggio; Pauli con gli orbitali e Krebs con le molecole. Offline. |
| `bsi-fonti.js` | 8 kB | Fonti: accanto a ogni DOI la scheda bibliografica dell’archivio, e il registro cercabile. Offline. |
| `bsi-fonti-dati.js` | 148 kB | Schede bibliografiche restituite da Crossref (metadati liberi), generate da tools/riscontra-fonti.js. Offline. |
| `bsi-vive.js` | 14 kB | Tasto «Animazione» nelle sezioni e catalogo di tutte le scene. Offline. |
| `bsi-scoperte-e.js` | 92 kB | Scoperte simulate: biochimica e matematica. Offline. |
| `bsi-ricerca-fonti.js` | 54 kB | Ricerca con fonti: rassegne di frasi citate alla lettera da Europe PMC e Crossref. |
| `bsi-scoperte.js` | 14 kB | Sezione «I maestri» e pulsanti che aprono le scoperte simulate nelle altre sezioni. Offline. |
| `bsi-margine.js` | 3 kB | Sul telefono i pulsanti fissi si scostano mentre si scorre, per non coprire grafici e comandi. Offline. |
| `bsi-tempo-maestri.js` | 28 kB | Sei schede della sezione Tempo: orologio a luce, orbita di Kerr, wormhole, evaporazione, vita media, cammini. Offline. |
| `bsi-pptx.js` | 50 kB | Disegna le diapositive .pptx nel browser: forme, immagini, tabelle, SmartArt, formule, sfumature, note e comparse a clic. Offline, senza librerie. |
| `bsi-pptx-grafici.js` | 30 kB | Ridisegna in SVG i grafici di PowerPoint dai valori salvati nel file. |
| `bsi-pdf-grandi.js` | 18 kB | PDF fino a 350 MB letti a pezzi dal disco; copia leggera delle pagine scelte, divisione in parti, controllo dello spazio. |
| `bsi-emf.js` | 21 kB | Disegna le immagini EMF e WMF (strutture ChemDraw, formule MathType) su una tela. |
| `bsi-slide.js` | 37 kB | Slide di ogni sezione con voce e visore delle slide personali (PDF, .pptx, foto) conservate in IndexedDB. Offline. |
| `bsi-grafia.js` | 38 kB | Lettore di grafia: pulizia della foto sul dispositivo; trascrizione col modello scelto dall'utente, con la sua chiave, solo su comando. |
| `bsi-chembl.js` | 92 kB | Bersagli ChEMBL (CC BY-SA 3.0) e articoli PubMed nelle schede farmaco: dati salvati nel file, nessuna richiesta di rete. |
| `bsi-universo.js` | 23 kB | Universo vivo: le sezioni dell'app in una nube di particelle WebGL che cambia forma. |
| `bsi-lab-reazioni.js` | 34 kB | Laboratorio reazioni: bilanciamento redox col metodo delle semireazioni (acido/basico) o generale, massa molare, moli e massa di ogni specie; strumento laboratorio_reazioni. Offline. |
| `bsi-astro-spaccato.js` | 114 kB | Motore degli Spaccati stellari: corpo tagliato a spicchio, strati a cipolla, ciambella della composizione, orologio, evento finale; strumento per Spectra. |
| `bsi-cosmo-sezione.js` | 1 kB | La sezione «Simulazioni cosmiche» con le schede-anteprima. |
| `bsi-costruttore.js` | 46 kB | Costruttore molecolare 3D e AR: atomi legati al tocco, valenze e cariche, VSEPR, campo di forze con raggi covalenti di Cordero, anelli aromatici, esportazione MOL/XYZ e realtà aumentata. |
| `bsi-fis-motore.js` | 19 kB | Il motore in spaccato: ciclo Otto ad aria standard con manovellismo, flussi proporzionali, bilancio e dettaglio p–V. |
| `bsi-fis-spaccati.js` | 39 kB | Gli spaccati tecnici di fisica: circuito a due maglie con Kirchhoff e deriva nel rame, laser Nd:YAG con bilancio di potenza e quattro livelli, giunzione p–n con il campo integrato da Poisson. |
| `bsi-teoria-a.js` | 212 kB | Dati della teoria per sezione: chimica, spettroscopia, farmacologia. |
| `bsi-teoria-b.js` | 139 kB | Dati della teoria per sezione: biochimica e chimica fisica. |
| `bsi-teoria-c.js` | 192 kB | Dati della teoria per sezione: fisica. |
| `bsi-teoria-d.js` | 194 kB | Dati della teoria per sezione: fisica moderna e astrofisica. |
| `bsi-teoria-e.js` | 207 kB | Dati della teoria per sezione: matematica. |
| `bsi-teoria-f.js` | 134 kB | Dati della teoria per sezione: chimica fisica e analitica. |
| `bsi-teoria-g.js` | 23 kB | Dati della teoria per sezione: spaziotempo e wormhole. |
| `bsi-teoria-h.js` | 114 kB | Dati della teoria per sezione: orbitali, eliosfera, materia oscura, fisiologia, farmacologia quantitativa, mappa dei prerequisiti. |
| `bsi-teoria.js` | 20 kB | Teoria di ogni sezione: pulsante, scheda di lettura, indice e ricerca, strumento leggi_teoria per Spectra. |
| `bsi-chim-hammett.js` | 19 kB | Equazione di Hammett: costanti σ (Hansch, Leo, Taft 1991), cinque reazioni con ρ, previsioni di k/k₀ e pKa, ρ ricavato dai dati. |
| `bsi-fis-foucault.js` | 15 kB | Pendolo di Foucault (Runge–Kutta nel riferimento terrestre), precessione per latitudine, deviazione di Coriolis. |
| `bsi-mat-frenet.js` | 24 kB | Curve nello spazio: curvatura, torsione, triedro di Frenet, cerchio osculatore, lunghezza d'arco; curve scritte dall'utente. |
| `bsi-astro-chimica.js` | 29 kB | Chimica di una nube interstellare (formazione e fotodissociazione di H₂ e CO) e equazione di Saha con le classi spettrali. |
| `bsi-chem-mappe.js` | 56 kB | Mappa dello spazio chimico (t-SNE esatto sulle distanze di Tanimoto) e deconvoluzione di picchi (Levenberg–Marquardt). |
| `bsi-fis-spin.js` | 57 kB | Spin, qubit ed entanglement: Stern-Gerlach, sfera di Bloch, CHSH, BB84. |
| `bsi-fis-statistica.js` | 48 kB | Meccanica statistica: Schottky, Maxwell-Boltzmann, Fermi e Bose, Einstein e Debye. |
| `bsi-fis-nuclei.js` | 56 kB | Nuclei e reazioni: valle di stabilità, valori Q, tunnel, nucleo 3D, reattore. |
| `bsi-fis-materiali.js` | 48 kB | Elasticità e materiali: trazione, travi, Eulero, suono nei solidi. |
| `bsi-fis-elettronica.js` | 60 kB | Elettronica: raddrizzatori, diodi e Zener, emettitore comune, operazionali, ADC e DAC. |
| `bsi-mat-edp.js` | 75 kB | Equazioni alle derivate parziali: corda, membrana, calore, Laplace, Burgers. |
| `bsi-mat-analisicomplessa.js` | 71 kB | Analisi complessa: colorazione del dominio, mappe conformi, Joukowski, residui. |
| `bsi-mat-markov.js` | 66 kB | Catene di Markov e processi stocastici: PageRank, rovina del giocatore, passeggiate, code. |
| `bsi-mat-svd.js` | 58 kB | SVD e algebra lineare applicata: SVD 2×2 e 3×3, compressione, PCA, minimi quadrati. |
| `bsi-mat-codici.js` | 60 kB | Codici e curve ellittiche: Hamming, CRC, curve su ℝ e F_p, ECDH. |
| `bsi-spectra-live.js` | 135 kB | Spectra Live: console vocale, comandi locali, lettura dello schermo, nove strumenti dell'agente. |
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
| `bsi-spectra-olointerattivo.js` | 77 kB | Ologramma interattivo di Spectra: spettri IR/¹H/¹³C/massa/UV di molecole di riferimento o della traccia scritta, con attribuzione di ogni segnale; universo con dati NASA, Keplero e vis-viva; matematica e fisica con lo svolgimento dell'assistente; ogni passaggio spiegato a voce e per iscritto. |
| `bsi-spectra-ultra3d.js` | 2957 kB | Spectra Ultra-3D (sezione «🧊 Spectra Ultra-3D»): motore grafico 3D su tela con camera orbitale a dito/mouse e zoom, cinque modalità reattive alla voce (orbitali molecolari, onda smorzata 30×30 a differenze finite, getti/flusso particellare, superficie di energia potenziale, spettro IR/¹H-NMR/FID in 3D), cinque argomenti di spettroscopia (accoppiamenti J e diastereotopia, legge di Hooke e coniugazione del carbonile, McLafferty e ione tropilio, selettività anti/syn e Zaitsev/Hofmann, FID e trasformata di Fourier) con quiz. Cablato alla voce dell'app (BSISpectraLive.parla) senza secondo motore vocale; animazione nel motore comune (rispetta «riduci movimento», si ferma quando non è visibile). |
| `bsi-spectra-esplora.js` | 42 kB | «⚡ Esplora con Spectra»: una sezione per materia nello stile delle lezioni esplorabili, dieci capitoli dalle superiori al PhD avanzato con previsione, cursore che ricalcola, visione dal vivo nell'ologramma e spiegazione completa. |
| `bsi-spectra-spiega.js` | 36 kB | «🧠 Spiega»: la spiegazione completa ed esaustiva di chimica, fisica e matematica dalle superiori al PhD avanzato, anche di ciò che è sullo schermo (testo, valori, tabelle e immagine di spettri, grafici e scene 3D); senza modello mostra ciò che l'app sa da sola. |
| `bsi-spectra-ragiona.js` | 16 kB | «🧠 Spectra Ragiona» (idea da jarvis-base, MIT): un passaggio di ragionamento profondo che divide la risposta in un sommario breve letto a voce e nello svolgimento completo scritto; usa il modello e la chiave già attivi dell'utente (bsiLLM + bsiStreamChat), senza modello ragiona con il risolutore locale. Strumento spectra_ragiona e riquadro dedicato. |
| `bsi-spectra-figura.js` | 66 kB | Spectra col corpo in un modulo solo: il controllore del corpo (incorporato nell'app e impacchettato, rig, viso «Noir» allineato) usato dallo studio e la figura nelle sezioni dell'AI, che pensa, parla e gesticola con le risposte. |
| `bsi-spectra-rig.js` | 35 kB | Rig automatico nel browser per le figure umanoidi senza scheletro: misura, scheletro con nomi Mixamo, pesi della pelle (distanza, normale, geodetica), testa tolta col cappuccio, ricolorazione in blu notte. |
| `bsi-spectra-studio-lezioni.js` | 35 kB | Lezioni dello studio di Spectra (predici → testa → dimostra → rivela): caduta, forma dell'acqua, problema di Basilea, con calcoli verificati. |
| `bsi-spectra-creatore.js` | 11 kB | Spectra riconosce il suo creatore: prova con la frase segreta confrontata come impronta SHA-256 (deterrente, non controllo d'accesso). |
| `bsi-barra.js` | 20 kB | La barra in basso (materie, Spectra, Cerca, Strumenti) e «Cerca e vai»: sezioni, schede e teoria, anche con un refuso; preferite e ultime aperte. |
| `bsi-aggiorna.js` | 5 kB | «Controlla aggiornamenti»: versione in uso dal service worker, versione pubblicata da sw.js. |
| `bsi-fis-fluidi.js` | 33 kB | Fluidi: Venturi e Bernoulli, viscosità e Stokes, capillarità. |
| `bsi-mat-vettoriale.js` | 45 kB | Calcolo vettoriale: campi, Green, gradiente. |
| `bsi-chi-cinetica.js` | 34 kB | Cinetica complessa: reazioni composte, oscillanti, strutture di Turing. |
| `bsi-fis-meccanica.js` | 35 kB | Meccanica in movimento: proiettile con l’aria, urti, pendolo vero, oscillatori accoppiati. |
| `bsi-fis-onde.js` | 33 kB | Onde e ottica: sovrapposizione, lenti e specchi, diffrazione. |
| `bsi-fis-circuiti.js` | 23 kB | Circuiti: transitori RLC, corrente alternata, filtri e Bode. |
| `bsi-fis-termo.js` | 49 kB | Termodinamica in movimento: cicli, gas di particelle, moto browniano. |
| `bsi-mat-numerici.js` | 25 kB | Metodi numerici: zeri, integrazione, EDO, interpolazione con gli ordini misurati. |
| `bsi-mat-geometria.js` | 27 kB | Geometria analitica e vettori: vettori, rette e piani in 3D, coniche. |
| `bsi-chi-equilibrio.js` | 31 kB | Equilibrio chimico e Le Chatelier: simulatore cinetico e K(T). |
| `bsi-lab3d.js` | 59 kB | Motore comune delle scene 3D (three.js): comandi, resa, pezzi condivisi; calcolo di superfici, orbitali |ψ|², cristalli e campi; schede «Linee di campo» ed «Elica di una carica». |
| `bsi-tocca-atomi.js` | 15 kB | Tocca un atomo o un legame: nome, dati dell’elemento, legami, angoli e lunghezze, in tutte le molecole 3D. Offline. |
| `bsi-vista-molecole.js` | 8 kB | Qualità e barra dei comandi per tutti i visori molecolari 3Dmol. |
| `bsi-assistente.js` | 77 kB | Le tre macro-aree Chimica, Fisica e Matematica: assistente in linguaggio naturale con svolgimento e problema inverso, catalogo degli strumenti, livelli. |
| `bsi-chi-esame.js` | 101 kB | Esame di chimica dalla base all’avanzatissimo: 40 modelli di problema, prove svolte. |
| `bsi-fis-elettrodi.js` | 14 kB | Cinetica elettrodica (Butler-Volmer, Tafel) e teoria dello stato di transizione (Eyring). |
| `bsi-fis-superfici.js` | 18 kB | Fotofisica (Jablonski, Stern-Volmer), isoterme di adsorbimento (Langmuir, Freundlich, BET), polimeri. |
| `bsi-mat-statistica.js` | 28 kB | Statistica di laboratorio: t, F, Grubbs, Dixon, propagazione delle incertezze, retta di taratura con LOD e LOQ. |
| `bsi-nmr2d.js` | 21 kB | NMR bidimensionale: COSY, HSQC editato e HMBC, costruiti camminando il grafo sulle due predizioni per atomo. |
| `bsi-moldraw.js` | 44 kB | Spettro NMR interattivo: zoom, tabella di assegnazione, collegamento picco↔atomo, cronologia SMILES/InChI, uscite CSV/JCAMP-DX/PNG. |
| `bsi-documento.js` | 26 kB | Apertura di qualunque documento — PDF, immagini, testo, Word, OpenDocument, PowerPoint, Excel — con l'elenco esplicito di cio' che NON si e' potuto leggere. |
| `bsi-quesito.js` | 19 kB | Riconoscimento dei dati spettroscopici nel testo di un quesito, con la provenienza di ogni dato, e svolgimento passo per passo tramite bsi-elucida.js. |
| `bsi-spettrolettore.js` | 106 kB | Lettore di spettri: JCAMP-DX con compressione ASDF, ricerca dei picchi per prominenza, assegnazione delle bande IR, perdite neutre, apertura di documenti. |
| `bsi-mol3d.js` | 47 kB | Visore 3D delle molecole: animazione di formazione, selezione degli atomi, misura di angoli, lunghezze e diedri. |
| `bsi-lingue.js` | 294 kB | Motore di internazionalizzazione: quattordici lingue, verso di scrittura compreso. |
| `bsi-molingue.js` | 54 kB | Linguaggi chimici: venticinque uscite da SMILES, con nomenclatura IUPAC su una classe dichiarata. |
| `bsi-pannelli-lingua.js` | 66 kB | Pannelli delle lingue e dei linguaggi chimici. |
| `sw.js` | 30 kB | Service Worker: funzionamento offline e strategia di rete. |
| `rdkit_lab.html` | 260 kB | Laboratorio di chemioinformatica. |
| `astro.html` | 2571 kB | Modulo di astrochimica. |
| `chimorga.html` | 195 kB | Modulo di chimica organica. |
| `proxy/spectra-proxy.js` | 15 kB | Proxy opzionale (Cloudflare Worker) per le chiamate all'AI. |

### Impronte

| File | SHA-256 |
|---|---|
| `index.html` | `bae30b763c21b0c124535a44816b789ff69db7ab32424720e08ebe5b7eb44fb5` |
| `models/vere/lipidi-lievi.bin` | `2c5f5b64d4b1e2bfe73191fb69f3602dbea5b858b46f219c45ef04ae25d3dc5d` |
| `models/vere/lipidi.bin` | `a3b4671601707c0b0f613c293390c51aef343395f81c1de85b61b0275593a43c` |
| `models/vere/mitocondrio.bin` | `911948feaf14a4a2cbcacf09bb36367c1288171cafda91f674d866d09302a6bd` |
| `bsi-ai-hub.js` | `08477c876a2a9cacc624439d65b6be7612a6fe99a9276f9f19f990be80f54f88` |
| `bsi-spettri.js` | `36911b64fd173917f9151c8ef82fc1c6f903eb93205fc851f20534a46d958921` |
| `bsi-cheminfo.js` | `59a3111b3b9436add5376fde1be6f90ded3dc08c095cebdc04da50c7f8268bbc` |
| `bsi-pretsch.js` | `39fffeceedfe910ba4746602ea4327e5fb5291536f1aa70ebd3ac4ae82309705` |
| `bsi-nmr.js` | `955dfa8bf6c7e1d2d45ccafe786f12cbb117cafd7528f9bec366ee89649768f5` |
| `bsi-geom3d.js` | `a616b91efa8f790388c99f22cc9f2d48630cb760d4f7fa87f92b99b9db106054` |
| `bsi-fisica-comune.js` | `d46cbe6d92c070aff90676b7104f96aa86e5b12aa25cae56ad7d1f2c2e338690` |
| `bsi-fis-schrodinger.js` | `c21d2a7e9ffe948b72f4e06f604287aaa3af23b06731b6c8fc99c2d55d43c8fb` |
| `bsi-fis-hartreefock.js` | `176b85a9fb6b4469612da6687e88bb2a3f6a1dd77f7e9fac59ebcd0668cc12fa` |
| `bsi-fis-rotovib.js` | `8139c696efa5b65312745d0c698f324705a6cf035baf57c631aa1654f74294cf` |
| `bsi-fis-termostat.js` | `d7057d09ad34e6c52bc04f59e3e6220af3c9c67df4827d47baf251d140402fac` |
| `bsi-fis-dinamica.js` | `533192180adda33cf1cd655fe6a46c7a916b4fdee0aadae48252444ec032f4c2` |
| `bsi-fis-matematica.js` | `d837b3f2a616f23767c3e53519c0e548c0d5c0e473577d70f630366f2464249c` |
| `bsi-fis-cristalli.js` | `e2937af8f47213d206cff408343173936311365a806f269b51a8758e65d7088d` |
| `bsi-fis-nucleare.js` | `46fc0ce3b47d822995643b3f426751eaf58174d506359a018ea9112d3cac9d35` |
| `bsi-mat-cas.js` | `7677d37c28669f70a2efc201945a685d84da97253969848e13eb9af48f64af2a` |
| `bsi-mat-basi.js` | `60a0249460f9946cb8d68a25bbe6da2a7263232961d532fef8dcc992c7481360` |
| `bsi-mat-funzioni.js` | `5fe6db6b1eb6cb6b29c0c6daa3928485aedc11b2e32b5adadc3075775cc3e0ea` |
| `bsi-mat-calcolo.js` | `a5683d9105d085c7a19004ac711f6f0a7d0a46bc8b205f59dec39788b13077a4` |
| `bsi-mat-lineare.js` | `b3a9ae27b17bdd05a06f3d0d7e36dc1d465e1d75de8443e9ce89fd7a92fb0d63` |
| `bsi-mat-ode.js` | `8f859d79e2661d211a5ee56f9330a135f7c237dbfe42aca7a8281708c6a70f60` |
| `bsi-mat-multi.js` | `c216b5cc923bb8c5efb72b85f0f2d091bcc13cb21997124595bc4febe2ab2ffa` |
| `bsi-mat-complessi.js` | `c385cfea6860ff0c814a9183763c88548a7a316cc04645d58df32908fb1e590c` |
| `bsi-mat-risolutore.js` | `3119cf1262f520a498cf5a47c8d8b7f94ebe0eb6cdadfa30b376d75e0182dbdb` |
| `bsi-analisi-esame.js` | `2e91318ef10b04962781c99f3eabc0f96ccf91663a687b086ce512e2f0fbaf17` |
| `bsi-mat-esame.js` | `9e714c5f2675dfc546e1e21623561352b6bf9e422a0951213d8c27a4a69ae8a1` |
| `bsi-fis-esame.js` | `25b15508d1b29a2a254c2444de21e128bfcba98bd1e6d76582cea156d1326338` |
| `bsi-fis-esame-scan.js` | `625e7bf83ebd6b3d660fb1cb5a0b629cb8dea88be2cf36ee677ece2af083b8ee` |
| `bsi-chi-esame-scan.js` | `1504dce6e5ad49bcd79b8660b2af96bba622f2f5d226d2bbc66b4b2da7384347` |
| `bsi-percorsi.js` | `43b0493bb60c7584a9c679d12317ca4f72eb9041485fead7ffe37d7b86e94b72` |
| `bsi-mat-probabilita.js` | `cb42f6b9d8b2b6f0dcdc5c07e7dbdf59b06d184dffe3732cd01eec578684314d` |
| `bsi-mat-visiva.js` | `eee7418c1522e1cb6a8243b6f8521e15d02c7265d868845fd7d5c6f3ca6841fa` |
| `bsi-fis-em.js` | `a874264f1a931724cc97b585a85416af1f60723f86725f1f006597a947a06946` |
| `bsi-fis-suono.js` | `f2cd31d49d8401d857433c75e1ee81d6e058b982731abfb9ebd41b7e66716bf9` |
| `bsi-fis-solido.js` | `4bd47268915b8a5cb43efa69fae52746fc1666bffee1c8d8b73bb30e4193f2f9` |
| `bsi-chi-distillazione.js` | `93be31beb3ae1117b6d12a0c8f6de604f3d8948624ae5038ea694b4499536c57` |
| `bsi-chi-voltammetria.js` | `550bb84289a15f223a8fbde26590032246f1c43789fb1c69bc2c8fc3909ab2b1` |
| `bsi-mat-numeri.js` | `31d0c1466b77ea368a51e10bcdc05cb9ff6ba7e20c6952fc9858b4fa84fc07ac` |
| `bsi-mat-grafi.js` | `fc4271ca87f1badac728633a812864ad750c48fa383f43ac83188554bdff2c2b` |
| `bsi-mat-serie.js` | `216927b3aaf233e6ed89dde5df6af33832910e7efae3805d5cc1dfc75bf9744c` |
| `bsi-mat-variazioni.js` | `f5627d6a9b1a32debd61c511e07ee05ea32e761909e708baa76c08f4b049ce5d` |
| `bsi-mat-topologia.js` | `3f2a72efbc4f284cb30501c7f0921a3c87466ba42430e71eb099fd1e106efd2b` |
| `bsi-mat-algebra.js` | `24327a1a82bb4c7fd0e6b3b370f96adbda9e4a4582d68e44f8e361b884a4ab1a` |
| `bsi-mat-giochi.js` | `b44b30e3de75091906521ff33d09794177ad816f5cb2f3d946a86a33b2eeb05b` |
| `bsi-mat-logica.js` | `26cfc591156a6c232dd40938252ce238374a6a678f08557d3bcfa899a5d0785e` |
| `bsi-mat-inferenza.js` | `b9110735f97e203f672640b1529751b203b75844da81a49124205c7982dc7b91` |
| `bsi-mat-noneuclidea.js` | `15c94dd9f176e9ebf1692bcbcbaf90a5aed8008509d91bc397d073c6a63cd0a0` |
| `bsi-fis-gravita.js` | `5c366b0766f18667ecdd9224e2747a26c1ee3ad3d26b000fe71d6f6d600601dc` |
| `bsi-fis-calore.js` | `f0372b5130b1b8d84d085acf48b1b441232e88e2e42e617d33f96e06d184f828` |
| `bsi-fis-ising.js` | `1b86bde3a67ce910be00c7e2a4f58c9adc0ac86a86249f628fabd9b4f03cc47f` |
| `bsi-fis-particelle.js` | `94f56f4405ad17bda8eb05ee1565efdc727c238b0c0fee60e6fef38a4b7ae61c` |
| `bsi-fis-analitica.js` | `22da8f17c59823e33cdc68acaa6054dc741d09d12db8aa86a4e9f2e7274a61ca` |
| `bsi-fis-laser.js` | `b1d64a4857f188da229d436d905bbec549c1751715876e63af9b4829be4b4644` |
| `bsi-fis-clima.js` | `77a55d8b69e8e6d52f27b7181728c81fb17fdf371cd6e3b3970e4e7f374d9bbe` |
| `bsi-chi-fasi.js` | `8321e4259bbaf5bd8bd5afb9f9298acf1d18c23edea208e8454ee292234d6e1d` |
| `bsi-chi-pes.js` | `275a06fd9f4752730b1a96863d5f502801c80fc0a9842faa8abb87c2b5146910` |
| `bsi-articoli-nobel-fisica.js` | `afc22b073e64168605b3d792cd83bcdf7d838e0c80548a0a58caae98456d7d30` |
| `bsi-articoli-premi-matematica.js` | `d62f01d66783d7fb558684959abd1cda2f81ee6885c8cdc0879559f2b64cbf43` |
| `bsi-materie.js` | `d2c88e5b423fb3331b5e38e74f08bdaa8ee0538e8ff2a28a1dcfa9ea0e521307` |
| `bsi-fis-astro.js` | `98f6d07f7b2532812742619ea3ef5d77bdd9ca79511046e246c56b9857aa9d03` |
| `bsi-fis-relativita.js` | `bc1a746e183d870dd6db6836cad2c03e2bd82c55e97b12c9754fe8c311dc16ba` |
| `bsi-materie-app.js` | `a9d57912a69bf7c599a6c4d16be815be4e654ab424daeca0e12f02c00904911f` |
| `bsi-attrezzi.js` | `dedf9939e96c9544239f5769b68f0547604aff78e3ee3f47906afddcf1e20a38` |
| `bsi-studio.js` | `aa1c97df67465affd4f7d0c96240b0d0ae6dd9d8c8dd6bf3c93abe9cef49e377` |
| `bsi-studio-fisica.js` | `83a8eedae0fc68e4308b9447e3d68dfdb9a78ddba14bf155402abd13fed7aa18` |
| `bsi-studio-matematica.js` | `98b85421a05e3109d867d4c78f6b840a12746e554224f77cca7d2589716ca9e7` |
| `bsi-risorse-materie.js` | `03e2fa89af1157985cdab1a08c60153ed57d8c648a5f7b67cd3f5d910c43e417` |
| `bsi-astro-sistemasolare.js` | `8b8eff6ae056c30b818fde63966fdb0ba079d1f4ca01cd2d9a565b35894e1e18` |
| `bsi-astro-orbite.js` | `064953226032b6fa28211065a7db6734e2a697e19f9290845cf38e81b84c05b7` |
| `bsi-astro-matcelesti.js` | `c17191d3b02cf9fee5d231092cf8f1d4f77847c5de345ff7a458363699f3959d` |
| `bsi-astro-stelle.js` | `f1e3ee7df5f8cbb4c983142320cbf0f70d74de3c467a2355fb4e390e5a863215` |
| `bsi-astro-buchineri.js` | `f06f1cad78ea75640b3e79514b4f6ad1d54fa5da1835a0da1e6d6c5c29c40900` |
| `bsi-astro-ondegrav.js` | `c519a38334d57ec657cd8b8bbdadbd083bc7a38af53e9f556d23fa6d323b2337` |
| `bsi-astro-galassie.js` | `da88a06fb84e0bf7eb23abd4533d98738294dceb31ffba7e2a088ac1d06f7148` |
| `bsi-astro-cosmo.js` | `c9d82a7932692b7103578b82398ad4ed816f34eebf9a219b394a0e81d2c38a94` |
| `bsi-astro-cielo.js` | `27f5fefb497b2e22d887a8e274998e9984af3c67b0472778307e22f19b1df3d8` |
| `bsi-astro-esopianeti.js` | `3bdc6f1068579d6bf07a0ca7576e4ec38e1175bb2afc8480388af159a197f195` |
| `bsi-astro-wormhole.js` | `8793a95329ac58e41e3a8adf696a2e736a2b0318ee6deff351aa55527b36ab0c` |
| `bsi-orbitali.js` | `b443c51bc6d2975a3e4cfc399c8eb23de226ab4eb01d331f108f41c2b4a0f8fe` |
| `bsi-elementi3d.js` | `5cb9f6f78fd98223f237d1e37be7a194b9f097cc255859e295185d74e4d36226` |
| `bsi-astro-materiaoscura.js` | `290e8112080bf61929a4407b0765029d6c4d4871de5cbc6a00cc47cbb0f78677` |
| `bsi-astro-materiaoscura-fisica.js` | `cf2aafd6a31d157487da6c810be87a3da455a3e57e691cdebeb79ccf2df35f59` |
| `bsi-astro-viaggio.js` | `7b634ba7821cdc139989269948ec876f59ec8935d31cd3f49abf321cc8f48eee` |
| `bsi-orbitali-cinema.js` | `cb16e70bee8da2760f377f03e1d3f84af4983fc157db9352b2cc46d323cc891a` |
| `bsi-ar.js` | `d271fdbcf9ef0cfe0c92f34eeb4cb61a749340e10f6beaff1b584e60e13240e0` |
| `bsi-astro-eliosfera.js` | `53f70e44762be21e8d1ef32592bb9b86b2b6f989a8b072dfae57c74d257f1a4d` |
| `bsi-med-fisiologia.js` | `cb0ad121cb2cc7171ae94a37a59a0308514332fd2e5394314c60654e4da2f7f4` |
| `bsi-farm-quantitativa.js` | `60a6fb32068230c8d22d544b855a666dc154286702894ad9387924aa8462e9cf` |
| `bsi-mat-mappa.js` | `8a4f220a40aa7ffa4fd8c728ff80551772c14f4437a4b552f2805707c9097350` |
| `bsi-fis-scene3d.js` | `83d6ef8cc30fc7f07a1e7145ced31692d05f1c1368eff734f5104bf1e139d174` |
| `bsi-spectra-ponte.js` | `878024fff672a54dea8ec44c1c360577e2d45579afcb7cced4a062ff6db727b0` |
| `bsi-spectra-nucleo.js` | `edd80fe38d3b85b591d2c9b69eed85daab0b06dee8a7c1f037c9e13c0c197880` |
| `bsi-spectra-morfosi.js` | `bed2b52e62057fa6609592b38eb0e81b3575bd5efaa841a466c8e59247187b73` |
| `bsi-spectra-diventa.js` | `35d291d286d5fb4f02836e286dd026a7bdb96be2f71478a29a3768e38d6fcb4a` |
| `bsi-conformeri-dati.js` | `219c9e7192ab8d7c544b4bd3c49a0a8569bc4beca6a9269eaf64c570b84e85c8` |
| `bsi-spectra-leggi.js` | `6bee897efdc43cb3c2cd87970c32dba8f3588cf3ff52a869e2b3370bdad03969` |
| `bsi-spectra-sezioni.js` | `b20d47da7419879873c5530536838d4a5cfb09f567b1f46e0296f032beda5bb1` |
| `bsi-spectra-abito.js` | `6f4632044fbf77fac6cb8752d0c0b0e8d45cd4d7065b16ec0955ce71346f7084` |
| `bsi-spectra-solidi.js` | `b0ec0b8da25c96672f98bd525bf8b04261910f811c37b0b6675dd4349da44119` |
| `bsi-materia.js` | `0cd3886dc94a95401655d38891cacf9afe610e8fb92124484e819128a989431d` |
| `bsi-spectra-vere.js` | `cfae69735d537b354afccb360df1e0af431dfef5df5c01107f8e5cf097004311` |
| `bsi-spectra-scena.js` | `ef2f37524d34ee31ee89a06094f497ddc4fa0528a305181dab9b1593b6879edb` |
| `bsi-spectra-cervello3d.js` | `5669f21e24c0e99e8922562b5a87e4e48d60206e253f35dadb5fe7aff002d8ed` |
| `bsi-spectra-cervello.js` | `60e18d31c761953616c2e22ab566c58a28beb110dafdf5300915d5e554f63240` |
| `bsi-cosmo-core.js` | `47894f1a6f592477196878a3122fef69a58cc72695b60e874392a828da1368b3` |
| `bsi-cosmo-h2.js` | `e4b6605e11026675df475965a527631a45b21873037acaae88428e058c802334` |
| `bsi-cosmo-geodetiche.js` | `a323203ca25552aa9cc37f823d195a5c5409281cff64d1339df0bb2ff1d353f6` |
| `bsi-cosmo-galassia.js` | `710507b978cfbfda6c47e0d4c5e17e243f8e17c57187e6c28afaf796883716de` |
| `bsi-cosmo-reticolo.js` | `ddfbd1b57fb6006d3769d666ac49e242ca8cc30bb9b3d7fb28bd46a904f0e605` |
| `bsi-cosmo-telo.js` | `94549925ebcfc25e553ada2a608d087a7ceb98727d2fc1f01d985229fb9663a4` |
| `bsi-cosmo-eliosfera.js` | `1e7fea64cbf0d316941d7207131ddaf988048e274f9fbbcfff7d9b32db6957e4` |
| `bsi-cosmo-vialattea.js` | `7977ca092b46dc48e2ddc3716eeab4fa178cc31f386a46cf877e67aac134df3d` |
| `bsi-cosmo-scala.js` | `626b0053d38cf5a285fd790cf2041d8a59724fcf8dc513ba6fc57861f50bc2f6` |
| `bsi-cosmo-sole.js` | `3a630d119c5ae720a52b34e1264d3f668ec18d786bdc1ea5ac4953b7d08c88dc` |
| `bsi-astro-spaccato-scenari.js` | `9e9f9ad20ddc667360c24ae58b96f33265aa3e6b8bb79e2242e6c8c17083e452` |
| `bsi-astro-spaccato-eventi.js` | `8a224b512a8a76f0fa319b8e3b30df995cf2ec1fbdf93296c7dd1fe50ce884f9` |
| `bsi-chim-meccanismi3d.js` | `04525bafb1ae362745686f3e98b024b3409e24ffd79e3911463abcae6b60bb1c` |
| `bsi-mat-animazioni.js` | `8d13f5edc25521ed050aa3889320c8ed2f38e0aa3b4e91ef9a9f55421fe362f4` |
| `bsi-spectra-elevenlabs.js` | `c7cb71401ca0352435844966076ad293cf5a60c2e3c0df3a3bba79622c293ff9` |
| `bsi-bio-lab3d-dati.js` | `0699cfeb4dc38ef73c907a0796c1b6eaa389690dcf20ecdbc22eb1b5103e48d3` |
| `bsi-bio-lab3d.js` | `11e838726518fd9c23b186a7af9e49489c02b7587c81b4fe3428d5a066ce14a1` |
| `bsi-risoluzione.js` | `95ad3e5948abbe8e6f7aff83a5801236cc4fcad060690487270448ebfa9d8446` |
| `bsi-quantum-studio-dati.js` | `8fda6aa46d3c26a7cc894f7310250158628508932d78cf9c8b8f615ef04fa1ab` |
| `bsi-quantum-studio.js` | `bd40c1c222ce166e94b046d64f28bbae9e2fb233297d445598cc1baa5e6b59a5` |
| `bsi-quantum-studio-motori.js` | `4c34244a6b49129d5483c7067af15ea9cb8095ec95cae7ca633386bd5df6ad58` |
| `bsi-quantum-studio-motori2.js` | `e60a746fc3204017b8b3c334925e22e831da83a15cefbaeeeb623294f10f5746` |
| `bsi-quantum-studio-pagina.js` | `c7e8c67dded8859374f78f079840be5b1096808ae8bad24abb1519e88cd83199` |
| `bsi-spectra-voce-live.js` | `61864bd0a6d23b8b931c46eb793cac4126901dad114bb313040381c2f7847253` |
| `bsi-inorganica-quantum-dati.js` | `5ecb78c07c78fe2d661856a6eb8728faad2e0c42bd4f1acedefdfd34f06853ef` |
| `bsi-inorganica-quantum.js` | `80f583dda4cd4a5272545f1126cb64d2e0b88acabe73f49cd9cbd948eca67db8` |
| `bsi-arrowlab.js` | `ce5f1307409f44715dafb1f88e05c3cc3500d9835d16c8dd6b88cbf0ac76a973` |
| `bsi-meccanismi-vivi.js` | `c1cb3b8d983c6144e4f0349b79544ff0f51d7f4def5b8f7d1d618e4837096fb8` |
| `bsi-dispense-vive.js` | `cd9b0d870d5d0faa5ea35af04746a4cbc177f1e340a076a9b81b2ebbdac9fff3` |
| `bsi-dispense-campi.js` | `b24faf854742334301c27ec0c1cbd5c3e829a600acd1bf748558a8bf9cd4397b` |
| `bsi-corsi-dati.js` | `35c249f068b7b721de333bca107a1635c41180559e74e03a793b806008f95fe5` |
| `bsi-corsi.js` | `59618b267d923a9485e6c4a265864f0155e630fb7352e5989cafa1aa0f76e460` |
| `bsi-maestri-dati.js` | `c5fd0e6e1be869c6e1cce6d5c3170e9bacfddc1170fca523af03c81814b71fef` |
| `bsi-maestri.js` | `86b1e6bd545c87b02d096d528413162e17fd0833dcc5c9b26a65cbeb63635295` |
| `bsi-scoperte-a.js` | `e7fb1a6d0763eb74ea855621cb63d201fb82e061689b537df7ec747c2d506876` |
| `bsi-scoperte-b.js` | `fcb2d5607aaf9f018f8bf06aee7cd9d2ff6d2ea067abc7a8e7411fc2ef7d3c07` |
| `bsi-scoperte-testi.js` | `018a12d35490965a1a336ef8ca62ad853b1fc8de5d39629450ca946db57727f9` |
| `bsi-oltre-scene.js` | `71b63773049f03fb51181dac8fe0d08a42c01d83f3953d6019e993b9df264b3b` |
| `bsi-oltre-scene2.js` | `aa9619a4472f4e21c19aaf970f58993620ed545c88f0221a355c3acc2045c267` |
| `bsi-oltre-testi2.js` | `4000c7bcb6ab8e2dc58273953e8662b45817c732ca97a82640a94a9c4273b4d9` |
| `bsi-oltre-gl.js` | `1c331766d1c44fe997afbc84086295c7545c734d22039fa3d1896512f47ddddb` |
| `bsi-fili.js` | `a1ef22c314d6bfa753d3c29ba6a657265639774c8ac0b56bfdea1c96bc33326a` |
| `bsi-realismo.js` | `9d4a73a62214fb9f2a9000cb7d6cf2210a6f49ad0c5dd8822adb67f003c61df4` |
| `bsi-strutture3d.js` | `a0b8adb60f2953e3826ce50188d3239903273d1885dcbe6b0c8f08e8bb587801` |
| `bsi-ultra3d-vero.js` | `40eb0e2b69a1ce2fa3a6fa61035a3d5ef305f312b77a68a1319cc83005cdfe52` |
| `bsi-unici.js` | `0ae776c319106ad0d294e17272e615657a6092a184980bda54a25765b3805fd1` |
| `bsi-oltre-testi.js` | `a67bfda5ef5629abcb313e526d0284d8a6ffddb7ebdae706071dd9ec1850d4f3` |
| `bsi-oltre.js` | `7cd5b50708307edc2b23cc5a9f46d07302445786ddc704f3cf1a08146a578b1f` |
| `bsi-film.js` | `ed00aa07c6db46b502f7c4673fb898a0bfaef4d50159978c27c4f15a1b964ddd` |
| `bsi-film-audio.js` | `7ebf64a033c36a18bf64f4556538b49468a0ba63cdef4ab60b9b1910f784cecb` |
| `bsi-film-lente.js` | `5eb12db7b57a899900ad272c17eb995e1be1be5f30271637258c24ceaf5b89de` |
| `bsi-cinema-base.js` | `83c748e70331c04e1093a4384668318e7eee2b71947675e365f1f992d39fe05d` |
| `bsi-cinema-pilastri.js` | `15ca50d56508ab6102914d78c11651cbe2e96b6767beddc83371328cfae15b34` |
| `bsi-cinema-buconero.js` | `60577d88ee7656516e134d534245fa542f29eac7949f5721984c6c43a9d3dc8e` |
| `bsi-cinema-kerr.js` | `4a60a316e98e464b7943906e645a927b6741050a814ab6ca32d4ff1ebaf15842` |
| `bsi-cinema-pozzo.js` | `5f68ee22b9964ade15fee4751abad91a86d4a6bae62dea736b041c4a37b704e6` |
| `bsi-cinema-cella.js` | `eb66d402159492162ab7864981b2e5eb7c6340e794c5ad0e7e0ee39fd04bf67d` |
| `bsi-cinema-reticolo.js` | `b354180489b6afa7ab71001efe8e03829e3e79c1f94dbfdfb0b8cacf13d081bf` |
| `bsi-cinema-banco.js` | `b2ab4c15c2dc579c42939dad71596652619c459336311d25aecfea002e4934b4` |
| `bsi-cinema-strumenti.js` | `35efdc6b99549d4e9af0f0998d07eec73495b48f2cda4538387977138c1fdb8f` |
| `bsi-cinema-elettro.js` | `41c27d4caa73ca6d4a928276cea6dad141b8dce2f09a3000048079bbf9408fb8` |
| `bsi-cinema-matematica.js` | `5eeb8c1efb93459c74003bb3f30cf01f6be423572f1e61b7f0d544d1f9ff63b1` |
| `bsi-cinema-fluidi.js` | `e03881461680c33c4302166b80a1bff5d7b20fe55b3a770e6b0c20401600db28` |
| `bsi-cinema-prove.js` | `786792e77002510a8db0aaca12acda71f36f144da3ae7cd0d6f9bf8ba0e06da3` |
| `bsi-cinema-laboratorio.js` | `0e4d7bc8283f7d850000ad8517827dca3a68cc7418bca1706890125f0c37aac2` |
| `bsi-cinema-moderna.js` | `472a04dd8b0424634129c9efb838880b8a74f930ff4d32d54652ee866cc1eaab` |
| `bsi-cinema-quasar.js` | `f43f5c79905d1b005df79a41df25946c9de341dcba104c395988c5ccbb0bb85b` |
| `bsi-cinema-galassie.js` | `091f8fff659ee23c7dfa8316a0628adec7ae419a574eba0c5f24911495722a40` |
| `bsi-scoperte-c.js` | `b5c3d1b1c4f4ff8d62d4881372c3d79d6066e447d1720f9c28a35f6c8a41e4d9` |
| `bsi-scoperte-d.js` | `859cf818d4ff0ceac662e725ba65a7621731cdfa4b4fc9ca6c278e7fab662134` |
| `bsi-vive-a.js` | `b387a36cf9db1cd11163db9c54b8341623cc6fc586c5b9980383d28d9e111fb4` |
| `bsi-vive-b.js` | `4d176fa41d79bf4949920602e5b29a66bf400742396e3a9ef44445f6d7a429d4` |
| `bsi-vive-teoria.js` | `3e140d75b2cd500e244b6c620e68a57e183fe243fb38c0851f36fe5927bd4f26` |
| `bsi-vive-3d.js` | `61f4f80dfc3dc7450fedd5f9a032a8aa3ffbc737a7a2a79c5214c8f16c575b4b` |
| `bsi-vive-maestri3d.js` | `cafc8992065553e547869fb4f7ab65738c52768dac7e1817b1fe46e75454a5a3` |
| `bsi-vive-maestri3d-b.js` | `d3b777014d9fa5a9ed0aa90dafaadc9426234a15d437b8daa5d5ce6e39b94587` |
| `bsi-vive-maestri3d-c.js` | `265c75ae0552f7b1769baff2fe3691d8eec3cfa3cc9ada6e35fe40ba80f8ac4d` |
| `bsi-vive-maestri3d-d.js` | `ff654027fb9d7cd452ed92096562415b4354b6e5d7d6fe4b5d5b4607811d6186` |
| `bsi-vive-maestri3d-e.js` | `fbfe8e8ff09fecfc6b27301b02cf417da20b86d9dfb23eadc662d9ac4d7af128` |
| `bsi-regia.js` | `1ece93eff64d981987e17b13355c06059d260f7cac18789bbdb69a4febe85363` |
| `bsi-vive-schemi3d.js` | `e4761600478d31147b0ec23e3506513e12dc03b26373c6552498285eb08dfbdd` |
| `bsi-mondi-veri.js` | `f1d7509089a9b3915ab227289e6898bd9754f38d1238c80fca358e722ee60e3c` |
| `bsi-mondi-scheda.js` | `96bcce4bdc5eae77f571be6f44168837e945009c482ddea03894f39317a0938d` |
| `bsi-nube-volume.js` | `1b4059659c2c6c896666f4f121a924557c4ed8feb2cfed4d666219a667c50dce` |
| `bsi-molecole-vere.js` | `349e6c927c3d5bc47f0be43496f196d78716dafef20fdfbd71c5690ab4d0a831` |
| `bsi-ftir-vivo.js` | `338e0c0eaa560cd6b853c6ab537462b1052f8cef9bdd6f47733ea113cdc54072` |
| `bsi-astro-vivo.js` | `ecd1a14d868136091b60fbc50b6af1f6afc4b1fca7c1c5d46df5b46ad2f50f7a` |
| `bsi-galassie-vere.js` | `c471a38db0746f8e6cdde1d05cc9820b045fe16009a3ef78b85730ddefcf519b` |
| `bsi-esomondi.js` | `aaaf407565c4ddde9d3463eee1476a4020b2a94da34f3a268aebfe0debb1f6ea` |
| `bsi-scala.js` | `991e614a2900ac522959b624b3ce67c5cc93712d170f159becde19be8dd85251` |
| `bsi-universo-volo.js` | `9eb9d2cf39074b2d0c4fd66c007f0ca95e6b16a835d72298753422938f97987d` |
| `bsi-corpo-nomi.js` | `6becdb044af4e73ecba62c56b654532293f5adf0c44415ccc8f83a6014a8c456` |
| `bsi-corpo.js` | `601fea64bfaee72723b6f5cfda754ca0b0a0b6c9e3c6fbe984c20c85bac1d1c5` |
| `bsi-corpo-atlante.js` | `5af81f7f5a27ecc08f13311335767b36c9ffac6b7531cea21ff4a5d67c8bcb42` |
| `bsi-anatomia.js` | `aa074a2828ef2e9c3b868179818819a9050feaedb1bfe6491950a1cea997e43a` |
| `bsi-corpi-motore.js` | `8d71230be4f6d87a2bea4351e7916d95689e912f6fc5dfdbcaca6c6e97c0718a` |
| `bsi-corpi-stelle.js` | `268623cb90060a25e5ad97576a8509c9a26054c8366e984a2dc4e4e1d1cc00f2` |
| `bsi-corpi-nubi.js` | `d6de3f0fab7538d3c3133bb78515439172c7ac512edea02af1cc7ae5ef805058` |
| `bsi-corpi-nebulose.js` | `4cdfb382aacbd34b8e062392d8552a1248ebef498656eb4683fe53d415a5620c` |
| `bsi-corpi-wormhole.js` | `f0f3ae1e334148271866ce193c7963306bf5bc5ed903e197853cd50c61f69173` |
| `bsi-interstellar.js` | `1dc7d9fb1e6f054f344fb752a5df40670c3b018598bd5d0a9a4c919881039417` |
| `bsi-corpi-cristallo.js` | `64e01f0ddb9743bde5b0ad03cb788f5fcb2c39c80b612bc4d986c5c27127fdb0` |
| `bsi-corpi-spin.js` | `9152d3e00d9bd221283bd37189894b02365080cfc3ca80cacf3fd4a1e9c96f64` |
| `bsi-corpi-condensato.js` | `45320fbbfccfb6027340b553f685e6888d43aac0d0bba9ce065a2ec01246c315` |
| `bsi-corpi-roche.js` | `31e4f7caf3514c1adcc76b6da8e81fcc8fb6abefd69b1644329aee8a4e071212` |
| `bsi-corpi-orbite.js` | `e99d4ecc49d86f02e871aed7dbdcffea9d7a174f6b5db43eca95579c9386a6ec` |
| `bsi-corpi-fermi.js` | `2804abd34ae3e76f7d5985ce804f75441412060f2a81de755fdcf6d7470ab311` |
| `bsi-corpi-tamburo.js` | `6b844ddbe21a8833904d30f6677d7585776e8e8f2b82bb8bc265716fbfdc4e3c` |
| `bsi-corpi-luce.js` | `13a0603a811836433227ad42b46d0a9ed30c0bbca36d48e0c42900496f245f9a` |
| `bsi-corpi-mondi.js` | `27e570b0d3cff82b4a72de01ea512291f5a664ec9961d61bed9baca74007bc4f` |
| `bsi-ponte-astro.js` | `bf5aae85310823412fb007615a7cd893494d845bba69d7f189688adcb9d27329` |
| `bsi-gas-vero.js` | `dfd820ba56e6076c7dbea7b4a3e222c163a0cf81f581ac015152a35e8bda008e` |
| `bsi-foto16k.js` | `3f38b6c44b12bb0ddd6b644b1785c1ac11e7a838e03c22afb55545d1641eb14e` |
| `bsi-mate-vere.js` | `793e018195abc8f7a650bad2b95fd49dc289f6486cdc846d524b018b8fe2d389` |
| `bsi-quanti-dal-vero.js` | `4509129bc4a1d381a026e4777dfa0af03a9844d06c749ff6b042ed49f0d5f4cc` |
| `bsi-ponte-astri.js` | `dcb86a6d8ba14d98b8f7a25e906725d95652720e6b341072905fa8123e6775f2` |
| `bsi-ponte-dentro.js` | `b249c8dc1b4f6cd97c2479138c1ffdfdaaf481291510850c93ef475af799a8dc` |
| `bsi-conformazioni.js` | `0ec5cc0ed58de905c27f5c4d37477cbcfa2cd3a1110d6a826424bf096eeb0d8d` |
| `bsi-ponte-menu.js` | `16970b0c78a27f3ee4d56db0cc4f2f89095cd8ca9b0367abc328628a25b762fe` |
| `bsi-palmo.js` | `4e8270eedd62b10bf09e81d4655fe4815582717da9dd484d1e96446e2b03b33d` |
| `bsi-vive-maestri3d-f.js` | `dee38d22f67420b231321b2282d72f6a5d5c47b156da61dcd91aef6fe98cc9a7` |
| `bsi-vive-maestri3d-g.js` | `8cc653d36f0e449bc10a3ccb89cc7917a6a975fad4f5a11d19f11b6b2546bafd` |
| `bsi-fonti.js` | `ab014881cfa9320a2326ec03e0eb05630df16f1e03be8ea941f9cbd99ec27618` |
| `bsi-fonti-dati.js` | `d7d28206c8a52da6bd16e9b2a052b1ba1d9a567fc73ad4cc2b17e313486e4684` |
| `bsi-vive.js` | `e9ef10918622b071f6d28298524bead16536eca7331636d9cc0797bd073cf1d6` |
| `bsi-scoperte-e.js` | `14208ef10ffa7c23c838dcb364a008dbe35d1529e3fda0d152b9c962bf20665a` |
| `bsi-ricerca-fonti.js` | `15df781f220fbf610307133b1c44819d7ac067a512e7df18807afe7d04444528` |
| `bsi-scoperte.js` | `d09d2f9638436ad0516d633a9e15a88683a2e1cdc34ac1e725e02fd5ce9c4de0` |
| `bsi-margine.js` | `26ade314bfcd1aadec30cc7940c37a20aa7bb5103419294d09b93ad5c44089ba` |
| `bsi-tempo-maestri.js` | `a8deba347993ebdb7bd18fd8fb823a1cf8e644e175a9ccb05934cc7973b845a5` |
| `bsi-pptx.js` | `17a3ccbd968e1f1d1bf5c4f26bd64cfdc7082b9ad17a82480ec609103db9be47` |
| `bsi-pptx-grafici.js` | `07cbc5d80b123a6e1f5a36d834c0d54d7223c4e43c118541d420950b53cca56f` |
| `bsi-pdf-grandi.js` | `a9a63710381d2bcd059b78089d5c782a36d4cfc24c78ddfbca5949589cbae456` |
| `bsi-emf.js` | `4124ab682f2d4ab0b2c3f8d5f5931d235f7b5ea435a8fe3a620af6b9627c9182` |
| `bsi-slide.js` | `c85cce3d47583f838956e4daf5312fe5378ea9fb15a08df3484c2cdcd076c3bc` |
| `bsi-grafia.js` | `909f9600f7a2cd96990b8b5c5d4e7e7974f815f769fa16b1e648ebf095f4e919` |
| `bsi-chembl.js` | `f89f0977fd599c3399f1b739e76b7fe242d07f37f4f6583de38dae722ba64d82` |
| `bsi-universo.js` | `98b8183d2cc601d2ae1c5eb26423eb33e36be77cf88a09b5e665d21ffbdcac31` |
| `bsi-lab-reazioni.js` | `8df83ac95886132159da4a7a11400cb5705bd2e95edbe9e063b505eb0934326f` |
| `bsi-astro-spaccato.js` | `737484e1fa93387436f38c0196a1db2ee5bff432e9998be8530a8c469bbe86d7` |
| `bsi-cosmo-sezione.js` | `41ff5ee439c53082972eb3ddf8cce1aa0cec6eff84ea909a922fedcce0c5021a` |
| `bsi-costruttore.js` | `9bbf7bf041c33649addd92a6d951912d452253fb69b75ecaca5d3383e8c61901` |
| `bsi-fis-motore.js` | `f2bc11e767f17e6eaf1e775598e6f69dbc29ae2d747194964fcb98dceb9f0777` |
| `bsi-fis-spaccati.js` | `987411bd38d9b697bd50a6bfcd2ae7707e37822fd4388107a6e12ebafca9d80d` |
| `bsi-teoria-a.js` | `f39085faa3779b65cd032bf6bb5e0e28624163e672f39249a80c8ac1c93a3d76` |
| `bsi-teoria-b.js` | `b9376b26f28b514766dc36f1020a85d0117c38e2a4b71bd9e1c8b0fe442b3b12` |
| `bsi-teoria-c.js` | `8d65c0c8e13430825eb1fb81e87be8a4722a565f2b6c9596f863ecc17e43f012` |
| `bsi-teoria-d.js` | `ff09ad3cb1ff00b8465a52e09b9b1969761440b43b6a2ed412cfb03e3e187568` |
| `bsi-teoria-e.js` | `75a0c2de2752ae7a979d7c1559f4127d7c16aafea6487473d9b3b3820f4bc1ee` |
| `bsi-teoria-f.js` | `abaf554e287dd0511f98b4281207932dda8d5f7b516a4b55bc052fd7ea0c5670` |
| `bsi-teoria-g.js` | `14b77b697b8ee952c007ad4f742fea6abd93eca51821abcd31656d145af800bf` |
| `bsi-teoria-h.js` | `0df665272ae060bb06634d9fb502762db8009ffe3ef0b293309395c4e3ea4c5a` |
| `bsi-teoria.js` | `38218ec4d68649d8d4750826b5b3372c613d46f7bd0c4e210125038d9a2e5160` |
| `bsi-chim-hammett.js` | `e738f1fe11556acffaf2d20424bffc2d0574be64152186933dd924e3fc67727c` |
| `bsi-fis-foucault.js` | `4be10fe291ed70af45678effbebe2988aabd255dd735100cf76b93fd1af9b371` |
| `bsi-mat-frenet.js` | `b4ae11d41ab8707c824faf8f3a126ece9f20ed57330dafdec4b23b59948e76c4` |
| `bsi-astro-chimica.js` | `94cd7f3a5eccc50da6c7cef9a70908cbaab2abbfa4f2a2e13cc2e37f4cd17a57` |
| `bsi-chem-mappe.js` | `0e71ba74ab7f9f176d5ae9bc6d35bb9ec39454228a1b12e5ac139fcf41a712cd` |
| `bsi-fis-spin.js` | `039daff61bd4c783c882cc0b50f2751f05ff13e1940d96e4fdbc59493d67987c` |
| `bsi-fis-statistica.js` | `5dd3223d228cdeea930a7ef0c4ee8f9831869e1a5ef0e2db5bd49280f9af92de` |
| `bsi-fis-nuclei.js` | `0fc1c5fb8ad87d3e72582424d1847b8b05db5a0025113eb986d5015778d6f528` |
| `bsi-fis-materiali.js` | `97c419ea95bb0fa865a64e1a0dae9a096592b505908174e921c4bff043624eff` |
| `bsi-fis-elettronica.js` | `29d9a0723e8c533331968035023712bb3ddc2cdbe98f00efe6257f2ab140b800` |
| `bsi-mat-edp.js` | `8e401e0509409efe6a8b904798c0c858b4e16aabb64f63994bf079871ad18c04` |
| `bsi-mat-analisicomplessa.js` | `be1816cca522c61c3c7640d95330ac612e822a29165da5fd3ddb49836998b98d` |
| `bsi-mat-markov.js` | `d97993987616f2fcbf3bcaa31a1d665185275bc845eb1262d14804232e22f39d` |
| `bsi-mat-svd.js` | `1cd9aa09a504086f36311fc27779a997f9ee6133fac2b0b751125457f8a7fe06` |
| `bsi-mat-codici.js` | `b7569715d42cb6b91d0d459d09aae24de792add34d7f6439c140ce98cfad5917` |
| `bsi-spectra-live.js` | `0765e5fe926a74a2f08002ddb79e87b68f78890034bcf05ba776e6fc7ad6aec4` |
| `bsi-spectra-androide.js` | `56f77c89166630e8b8cfcc10167a3099044397bdb2509deda7ed9add9bbb78c7` |
| `bsi-spectra-mente.js` | `29a9666fb7278adcd8747060927f29403b53b47ab00e5d2b5dc6e9ccff311436` |
| `bsi-spectra-agenda.js` | `cbe3490cc58c8612279f84b63bf1c8be9162404829f2ae866ef7ed831b39af7c` |
| `bsi-spectra-risveglio.js` | `8721c97ed20e7abf3e3c49b24d4399a995139b5cc18413165a2e426d4187e564` |
| `bsi-spectra-memoria.js` | `02ad82dced9bb4b176734d96408153150cd35b7d0e2919f3db48aed6789bc8e3` |
| `bsi-spectra-robot.js` | `6095d31c75aef2282231730ccb8a841237c1743c36138c6bf34efead41f30c35` |
| `bsi-spectra-volto.js` | `726075c039ad58ed409f9de6b77f49c20cefee2f4500a6e6018178a7b2e4f543` |
| `bsi-lezione.js` | `9d254c1cfaaf0c9ea5ec33086e71c665941f352378a14c874e27b3cb7e8f861a` |
| `bsi-spectra-voce.js` | `efc7f5bfafe05c264eebbb11864fda5979d4586d986f2cbbdd0515dde3a65e42` |
| `bsi-spectra-corpo.js` | `ae8e5ea95d2a8946b7318d5ac4f4e3646297a4ebeeb30924d8f8c1bd0110a04f` |
| `bsi-spectra-olointerattivo.js` | `ec827a042ceef74bcfe74cfdd8fae604e002171b4a62a6a451bc85595968990e` |
| `bsi-spectra-ultra3d.js` | `beaa1d929585436ff082a2362cb49e70aa3d9da329817e7adb38ae42cc8187fd` |
| `bsi-spectra-esplora.js` | `abca4cd053689e2499c90a0937b300d4c1abea3635cf6bcd6b1c117f1fa97d76` |
| `bsi-spectra-spiega.js` | `789b3560c1372da180a86a486e9ce26f1d471768d39bd39fe1c6f55b85dc8b95` |
| `bsi-spectra-ragiona.js` | `836f845229e50d0da078826eecc50b8880001fd49bf567dd6beee6306c7227f9` |
| `bsi-spectra-figura.js` | `d5535bc44bbc01cbd680db84233b468a07a1a0649a215c53633f84365ed2f4c4` |
| `bsi-spectra-rig.js` | `fcdd67c468f543a6e98f682d49c45b26173bb987c1aa529cb63d4e3e2a40918b` |
| `bsi-spectra-studio-lezioni.js` | `0de9008a1bbeca634d20f47a700fb51c393145bcbe65cde835a59f02b4d4d20c` |
| `bsi-spectra-creatore.js` | `73954030d3fac2a5b12fd26c92f61a1c8bb986813941d33fb6b154e8cf89bee2` |
| `bsi-barra.js` | `fb8d9e8d701a463fbff1cb4cbc9c8e397450b3635b7eac8906fd3ac5de82268b` |
| `bsi-aggiorna.js` | `5950d90103a7d603175e4b577e2394bb9a6d006a4ff22e48d4a1cc70661f1b8e` |
| `bsi-fis-fluidi.js` | `030bcd8b7ba18f751d41189cfdcd6aa0ffc2eb3f0f801b093b2847f3b0ef9482` |
| `bsi-mat-vettoriale.js` | `dcadcb90ea7d795d04c50e9d19780d0c9635f3a4aaec5ffa52e4010dc412f87b` |
| `bsi-chi-cinetica.js` | `4d2cbb61e4949ccf54787cbbbf888e1d4ae496d56f9c4cd0649e7a8d52b7fb81` |
| `bsi-fis-meccanica.js` | `d2aefdb68f4b32333acad879ccfcffbbcbfe6fd3c60e1a51d987d8ce5f9e3dba` |
| `bsi-fis-onde.js` | `5abbec2a79b421d89b425f79ab13acfdf7714dabb3b8f3c17882d925a419f87c` |
| `bsi-fis-circuiti.js` | `d64fdb9e8a60ff9cd3537dfa9dadc5acfca51bf27efc32b4ac08c4bb705dd663` |
| `bsi-fis-termo.js` | `fa5c11987ccc2e371e8a7bda4625499c16553e23744ef1885a342c1dd0d8e1cd` |
| `bsi-mat-numerici.js` | `f23ae51418c23231f78bd7915a4ca2c5ffe4e5cf8e09c107bd4e3ee08d40dcdd` |
| `bsi-mat-geometria.js` | `2f775d6d74b3573d89eecf4e57bee00604654d72fd979491f2715e12496bfaef` |
| `bsi-chi-equilibrio.js` | `361dc4c7ebe65bb4117ac48104adf79c8423abba08a2ea0393b907f3b988fb13` |
| `bsi-lab3d.js` | `2681ae3d49f211a504ec33e03434fe37dc47630c502eade312631c7b6c25cd8c` |
| `bsi-tocca-atomi.js` | `c7a9c3e261e06f202b0850f21c667a7348763c8da00ef8fc0843912579b7b8bf` |
| `bsi-vista-molecole.js` | `83aebc523539058147388c43b36170b56c2108f90c3d289840514fcd3a140ec0` |
| `bsi-assistente.js` | `a203b756b99f81ccf2dfb0bf58189a4b34e6457e2fbd014e6e20a0d597eb3efc` |
| `bsi-chi-esame.js` | `0a7dd677cb5546c83f56fc9adf5c2aa1b57b27aecf02fdf5b5d97af1f1e01340` |
| `bsi-fis-elettrodi.js` | `fc66f84d629100a491eed990f80929c916affd66c2b847c43f22fa1705fc689b` |
| `bsi-fis-superfici.js` | `3daec64d2c4755e70279b8ef2f433e4c98d6e90ff7d8c7d9c0689a24f080abd8` |
| `bsi-mat-statistica.js` | `c1a44edeeb588d2e421c1c3494f131efaf1e222b4532517fbae8045e773e253d` |
| `bsi-nmr2d.js` | `e36355fc497584aac58d26810fb24b4ca0d77f95c2a2b7dce2ba82990cfbab45` |
| `bsi-moldraw.js` | `45cacdca20c8091cbfb32e256c179de8c32c71068a5d1008fbef9be005b5df0e` |
| `bsi-documento.js` | `1e547ff1147ba743b27c4dbae9c7f79cc169ab8b3a4cfe3c0735cddf9ec3a8bd` |
| `bsi-quesito.js` | `6f686abcfdc3959d8c865a3e6ee7129224de52992ab1ba3da07372a986769cdf` |
| `bsi-spettrolettore.js` | `bbcfd8e31542d25b558b5d4086a2bef49d02f8807110502c58f59e75a7fd9a44` |
| `bsi-mol3d.js` | `f450bf928d488c9687ce79c0a227e6394a6f57cfb7252120739dc31294e5c19d` |
| `bsi-lingue.js` | `01f8e2ce5cb00249e5a5e128d3512ff6e6890130448cb230a57e86ce742c1428` |
| `bsi-molingue.js` | `e45fec1ee20e3e7b9a7bea3d6e20aa4e33e74ec43578bfa7bfb94646b7bc53fb` |
| `bsi-pannelli-lingua.js` | `9437192c6a3995425b3ef305ab86c70685011d40d789c2cc45736880a7369186` |
| `sw.js` | `822f7b75a69b4fe1952e06689a4b71a215ac69eda442e20c2e1cd12e72089dc5` |
| `rdkit_lab.html` | `6235e377c110c2a772d499fcad7f803af61b85ad25185d1957aca6de501159f7` |
| `astro.html` | `06a35e9839d4d072b2fb12d4786158ad22e43e2df47aa4c9493283c57f349c0d` |
| `chimorga.html` | `a7014668e2537ee6f82e8dfca94988c60ee05aecdd9fe8d8e747b1f8e6d9912e` |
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

_Generato il 2027-01-02T19:06:21.309Z._
