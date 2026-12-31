# Modelli 3D — crediti e licenze

## Atlante 3D (sezione **Farmaci ▸ Atlante 3D**)

I modelli 3D realistici nella sezione **Farmaci ▸ Atlante 3D** sono file `.glb`
forniti dall'utente e provenienti da **Sketchfab**:

| File            | Contenuto                     |
|-----------------|-------------------------------|
| `ecorche.glb`   | Écorché — corpo intero (muscoli) |
| `anatomy.glb`   | Anatomia umana                |
| `skeleton.glb`  | Scheletro completo            |
| `skull.glb`     | Cranio (dettaglio)            |

**Attribuzione**: ogni modello resta soggetto alla licenza del rispettivo
autore su Sketchfab (tipicamente Creative Commons, es. CC-BY). Prima della
pubblicazione/consegna della tesi, verificare sulla pagina Sketchfab di
ciascun modello la licenza e inserire qui il **nome dell'autore** e il
**link** al modello, come richiesto dalla licenza.

## Volto di Spectra (console **Spectra Live**)

| File | Contenuto | Autore | Licenza |
|---|---|---|---|
| `spectra-noir.glb` | «Noir», busto di androide — [pagina del modello](https://sketchfab.com/3d-models/noir-8edf174437494f0080b4cd5aa0f0509c) | [Skyfox13](https://sketchfab.com/podderkuntal25) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

**Modifiche**: texture ricompresse, tangenti tolte, viso reso in metallo
grigio scuro, testa staccata dal collo e bocca animate dal codice
(`bsi-spectra-androide.js`). L'attribuzione compare anche nella console di
Spectra Live.

## Corpo di Spectra (studio e sezioni dell'AI)

| File | Contenuto | Origine | Licenza |
|---|---|---|---|
| `spectra-corpo.bsi` | corpo «Bounty Hunter», incorporato come blocco impacchettato; mesh senza scheletro riggata nel browser da `bsi-spectra-rig.js` | CGTrader (download gratuito) | Royalty Free di CGTrader |

**Dalla v241 il corpo è sempre presente, per tutti**: è incorporato nell'app
come blocco impacchettato `spectra-corpo.bsi` (4,40 MB), prodotto da
`tools/impacchetta-corpo.js` a partire dal `.glb` (formato «BSIC»: firma,
versione, lunghezza, poi i byte del `.glb` mescolati con un flusso
pseudocasuale da un seme fisso). Solo il codice dell'app
(`bsi-spectra-figura.js`, funzione `apri`) lo riapre. La licenza Royalty Free
di CGTrader permette di usare il modello dentro un prodotto, non di offrirlo
come file a sé: per questo **il file pubblicato non è un `.glb`
riutilizzabile**. Non è una protezione assoluta (nessun modello mostrato su
uno schermo lo è): è il modo in cui giochi e app incorporano i modelli
acquistati. Il `.glb` originale (`spectra-corpo.glb`) resta fuori dal
repository (escluso in `.gitignore`); in sviluppo lo studio lo usa se il
blocco manca.

Il nome dell'autore del modello su CGTrader non è presente nel file.
Il volto «Noir» che va nel cappuccio è quello della tabella qui sopra
(CC BY 4.0).

**Rigenerare il blocco**: `node tools/impacchetta-corpo.js <corpo.glb>
models/spectra-corpo.bsi` (il programma verifica che il blocco si riapra
identico al `.glb`).

## Forme dal vero di Spectra (`models/vere/`, v363)

Superfici calcolate da `tools/genera-forme-vere.py` a partire da dati pubblici. I colori sono convenzionali.

| File | Contenuto | Origine | Articolo | Licenza |
|---|---|---|---|---|
| `cervello.bin` | corteccia, cervelletto e tronco | MNI ICBM152 2009a non lineare **simmetrico**, 1 mm, media di 152 persone (copia distribuita con nilearn 0.14.1) | Fonov et al. 2011, [10.1016/j.neuroimage.2010.07.033](https://doi.org/10.1016/j.neuroimage.2010.07.033) | avviso qui sotto |
| `dna.bin` | dodecamero di DNA | [PDB 1BNA](https://www.ebi.ac.uk/pdbe/entry/pdb/1bna) | [10.1073/pnas.78.4.2179](https://doi.org/10.1073/pnas.78.4.2179) | CC0 1.0 |
| `emoglobina.bin` | emoglobina umana | [PDB 4HHB](https://www.ebi.ac.uk/pdbe/entry/pdb/4hhb) | [10.1016/0022-2836(84)90472-8](https://doi.org/10.1016/0022-2836(84)90472-8) | CC0 1.0 |
| `nucleosoma.bin` | nucleosoma | [PDB 1AOI](https://www.ebi.ac.uk/pdbe/entry/pdb/1aoi) | [10.1038/38444](https://doi.org/10.1038/38444) | CC0 1.0 |
| `anticorpo.bin` | IgG2a intera | [PDB 1IGT](https://www.ebi.ac.uk/pdbe/entry/pdb/1igt) | [10.1021/bi962514+](https://doi.org/10.1021/bi962514+) | CC0 1.0 |
| `atpsintasi.bin` | ATP sintasi di *Bacillus* PS3 | [PDB 6N2Y](https://www.ebi.ac.uk/pdbe/entry/pdb/6n2y) | [10.7554/eLife.43128](https://doi.org/10.7554/eLife.43128) | CC0 1.0 |
| `cas9.bin` | Cas9 con RNA guida e DNA | [PDB 4OO8](https://www.ebi.ac.uk/pdbe/entry/pdb/4oo8) | [10.1016/j.cell.2014.02.001](https://doi.org/10.1016/j.cell.2014.02.001) | CC0 1.0 |

**Modifiche al modello del cervello**: somma delle probabilità di sostanza grigia e bianca, maschera di contrasto,
soglia 0,5, lisciatura e semplificazione. Il modello è reso simmetrico dagli autori: i due emisferi sono uno lo specchio
dell'altro, come in nessuna persona vera.

Avviso richiesto dalla licenza del modello ICBM152 (testo riportato dalle pagine della McGill come compare nei risultati di
ricerca: le pagine non erano raggiungibili direttamente, e alcune riportano gli anni 1993–2004):

> Copyright (C) 1993–2009 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University.
> Permission to use, copy, modify, and distribute this software and its documentation for any purpose and without fee is
> hereby granted, provided that the above copyright notice appear in all copies. The authors and McGill University make no
> representations about the suitability of this software for any purpose. It is provided "as is" without express or implied
> warranty.
