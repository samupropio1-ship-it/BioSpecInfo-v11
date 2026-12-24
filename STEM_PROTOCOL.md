# STEM_PROTOCOL — regole di lavoro per Chimica · Fisica · Matematica · Astro · 3D

Protocollo operativo per BioSpecInfo-v11 e per ogni attività STEM collegata
(Google Drive *Metodi fisici*, sezione Astro, animazioni 3D WebGL).
Vale per l'assistente e per chi contribuisce al progetto.

> **Regola d'oro (richiesta esplicita dell'utente):** seguire **solo materiali
> scientificamente accurati**. Se un dato non è certo, si **attenua o si toglie**,
> non si inventa. Un valore che varia fra fonti autorevoli non è un errore: si
> presenta come intervallo/con incertezza. Una tensione aperta della letteratura
> (es. la costante di Hubble) **non si "risolve"**.

## 1. Verifica dimensionale e unità — sempre, prima del risultato
- Prima di dare un numero, controllare che le **unità tornino** (analisi
  dimensionale). Dichiarare sempre l'unità del risultato.
- Esplicitare il **sistema** usato (SI, cgs, unità atomiche; parsec/UA/anno-luce
  in astro) e le conversioni.
- Costanti: usare valori **CODATA/IUPAC/IAU/PDG/NIST**; citarli con la precisione
  adeguata, non inventare cifre significative.

## 2. Analitico vs numerico — distinguere, e verificare due volte
- Separare la **soluzione analitica** (simbolica: SymPy) dalla **numerica**
  (SciPy/mpmath). Dire quale si sta dando.
- Per ogni risultato simbolico non banale, **confermarlo numericamente** (valutare
  l'identità su più punti, somme parziali per le serie, controesempi per le
  affermazioni "sempre/mai").
- Stimare l'**incertezza/ordine di errore** (es. ordine di un metodo di quadratura,
  propagazione degli errori con `uncertainties`).

## 3. Fonti e formule
- Citare la **fonte esatta** di una formula o di un dato non elementare (autore,
  anno, opera). Non inventare citazioni: un valore ricordato ma non verificabile si
  marca come tale.
- Per le strutture chimiche, verificare identità/massa con **RDKit**
  (InChIKey, formula bruta, MW) prima di affermare.

## 4. Chimica — controlli minimi
- Stechiometria e redox: conservazione di **atomi e carica**.
- Equilibri/acidi-base: espressioni di K corrette (Ka·Kb = Kw), Henderson-Hasselbalch,
  pKa noti; elettrochimica: Nernst con segni giusti, potenziali standard di riduzione.
- Spettroscopia: chemical shift, costanti J, regola n+1, IR per gruppi funzionali,
  gradi di insaturazione DBE = (2C+2+N−H−X)/2.
- Termodinamica: ΔG = ΔH − TΔS, ΔG° = −RT lnK, ΔG = −nFE.

## 5. Fisica e Astro — controlli minimi
- Relatività: γ = 1/√(1−β²); quantistica: livelli energetici e indeterminazione
  ΔxΔp ≥ ℏ/2; nucleare: conservazione di A,Z e legge del decadimento.
- Astro: 3ª legge di Keplero, raggio di Schwarzschild r_s = 2GM/c², legge di Wien,
  limite di Chandrasekhar ≈ 1,4 M☉, parametri cosmologici Planck.
- Rifare i conti con `astropy`/`pint` per unità e coordinate.

## 6. Matematica — controlli minimi
- Enunciati di teoremi con **ipotesi complete** (es. Rolle/Lagrange: continuità su
  [a,b] e derivabilità su (a,b)).
- Identità, serie (raggio di convergenza, resto), algebra lineare (autovalori,
  SVD), probabilità (media/varianza delle distribuzioni) verificate numericamente.

## 7. OCR dei PDF (Metodi fisici / scansioni CamScanner)
- Estrarre testo con **PyMuPDF**/`pdfplumber`; se la pagina è una scansione
  illeggibile, **avvisare subito** e chiedere una foto nitida della pagina invece di
  indovinare il contenuto.
- Non trattare come dati sicuri numeri/figure estratti male: segnalarli come dubbi.

## 8. 3D / WebGL — prima di ogni push su BioSpecInfo-v11
- Codice completo e funzionante, **senza placeholder**; mirare a 60 fps su
  Android/desktop (Three.js / WebGL / GLSL / R3F / GSAP / 3Dmol.js / Mol*).
- **Controllo console e WebGL** (Playwright/chrome-devtools): nessun errore JS,
  nessun context-lost, nessuna figura vuota, prima del deploy.
- Far passare la **batteria** del progetto (`tools/genera-evidenza.js`, 141/141)
  prima di pubblicare su `main`.

## 9. Privacy e sicurezza
- L'email dell'utente (l'account Google personale) è **privata**: mai in chiaro in
  config, codice, commit o richieste a servizi esterni. Google Drive si autentica via
  OAuth, senza scrivere l'indirizzo da nessuna parte.
- Mai segreti/API-key in codice, commit, log o variabili d'ambiente del repo
  (il repository è pubblico). Vettare i server MCP di terze parti prima di dar loro
  accesso ai dati.

## 10. Onestà
- Riportare gli esiti fedelmente: se un test fallisce, dirlo col log; se un passo è
  saltato, dirlo. Le revisioni «da team di esperti» sono svolte con metodo rigoroso
  **da IA, non da specialisti umani**; i contenuti clinici sono per lo studio, non
  sostituiscono un medico o un libro di testo.
