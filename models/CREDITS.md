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

Superfici calcolate da `tools/genera-forme-vere.py` e, per il cervello, da `tools/genera-cervello-vero.py`, a partire da dati pubblici. I colori sono convenzionali.

| File | Contenuto | Origine | Articolo | Licenza |
|---|---|---|---|---|
| `cervello.bin` | corteccia, cervelletto e tronco di una persona; vasi calcolati | soggetto S1 distribuito con [pycortex 1.4.0](https://pypi.org/project/pycortex/) | Gao et al. 2015, [10.3389/fninf.2015.00023](https://doi.org/10.3389/fninf.2015.00023) | BSD, testo qui sotto |
| `dna.bin` | dodecamero di DNA | [PDB 1BNA](https://www.ebi.ac.uk/pdbe/entry/pdb/1bna) | [10.1073/pnas.78.4.2179](https://doi.org/10.1073/pnas.78.4.2179) | CC0 1.0 |
| `emoglobina.bin` | emoglobina umana | [PDB 4HHB](https://www.ebi.ac.uk/pdbe/entry/pdb/4hhb) | [10.1016/0022-2836(84)90472-8](https://doi.org/10.1016/0022-2836(84)90472-8) | CC0 1.0 |
| `nucleosoma.bin` | nucleosoma | [PDB 1AOI](https://www.ebi.ac.uk/pdbe/entry/pdb/1aoi) | [10.1038/38444](https://doi.org/10.1038/38444) | CC0 1.0 |
| `anticorpo.bin` | IgG2a intera | [PDB 1IGT](https://www.ebi.ac.uk/pdbe/entry/pdb/1igt) | [10.1021/bi962514+](https://doi.org/10.1021/bi962514+) | CC0 1.0 |
| `atpsintasi.bin` | ATP sintasi di *Bacillus* PS3 | [PDB 6N2Y](https://www.ebi.ac.uk/pdbe/entry/pdb/6n2y) | [10.7554/eLife.43128](https://doi.org/10.7554/eLife.43128) | CC0 1.0 |
| `cas9.bin` | Cas9 con RNA guida e DNA | [PDB 4OO8](https://www.ebi.ac.uk/pdbe/entry/pdb/4oo8) | [10.1016/j.cell.2014.02.001](https://doi.org/10.1016/j.cell.2014.02.001) | CC0 1.0 |
| `coppie-dna.json` | coppie di basi del DNA, ripetute per il DNA lungo | [PDB 1BNA](https://www.ebi.ac.uk/pdbe/entry/pdb/1bna) | [10.1073/pnas.78.4.2179](https://doi.org/10.1073/pnas.78.4.2179) | CC0 1.0 |
| `canale.bin` | canale del potassio KcsA | [PDB 1BL8](https://www.ebi.ac.uk/pdbe/entry/pdb/1bl8) | [10.1126/science.280.5360.69](https://doi.org/10.1126/science.280.5360.69) | CC0 1.0 |
| `forcina-rna.json` | forcina di RNA (NMR) | [PDB 1ZIH](https://www.ebi.ac.uk/pdbe/entry/pdb/1zih) | [10.1006/jmbi.1996.0690](https://doi.org/10.1006/jmbi.1996.0690) | CC0 1.0 |
| `ribosoma.bin` | ribosoma | [PDB 7K00](https://www.ebi.ac.uk/pdbe/entry/pdb/7k00) | [10.7554/eLife.60482](https://doi.org/10.7554/eLife.60482) | CC0 1.0 |
| `poro.bin` | poro nucleare, solo impalcatura | [PDB 5A9Q](https://www.ebi.ac.uk/pdbe/entry/pdb/5a9q) | [10.1038/nature15381](https://doi.org/10.1038/nature15381) | CC0 1.0 |
| `enzima.bin` | adenilato chinasi: forma aperta | [PDB 4AKE](https://www.ebi.ac.uk/pdbe/entry/pdb/4ake) | [10.1016/s0969-2126(96)00018-4](https://doi.org/10.1016/s0969-2126(96)00018-4) | CC0 1.0 |
| `subunita-c.bin` | subunità c dell’ATP sintasi, ripetuta in cerchio | [PDB 6N2Y](https://www.ebi.ac.uk/pdbe/entry/pdb/6n2y) | [10.7554/eLife.43128](https://doi.org/10.7554/eLife.43128) | CC0 1.0 |

**Che cosa è misurato e che cosa no.** Misurati: la superficie della corteccia, il cervelletto e il tronco. Modifiche: la
corteccia è spostata verso l'interno di un quinto del suo spessore, perché i solchi si vedano; superfici lisciate e
semplificate. Calcolati: arterie e vene, percorsi più brevi sulla superficie a partire dalle zone delle arterie cerebrali e
del seno sagittale, con calibri secondo la legge di Murray. Aggiunti: le lamelle più fini del cervelletto e i colori.
Della risonanza si usa solo il cervello: il volto non è mai stato ricostruito né distribuito. Per sapere dove cercare il
cervelletto si usa il modello MNI ICBM152 2009a (Fonov et al. 2011,
[10.1016/j.neuroimage.2010.07.033](https://doi.org/10.1016/j.neuroimage.2010.07.033)), che non è distribuito con l'app.

Licenza di pycortex:

> Copyright (c) 2013, Regents of the University of California
> All rights reserved.
>
> Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
>
> 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
>
> 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
>
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

La forma chiusa dell’enzima viene da [PDB 1AKE](https://www.ebi.ac.uk/pdbe/entry/pdb/1ake); il suo articolo non è stato ritrovato nell’archivio Crossref, quindi qui non si cita un DOI.
`lipidi.bin`, `lipidi-lievi.bin` e `mitocondrio.bin` sono modelli costruiti al calcolatore da `tools/genera-forme-vere.py`: non sono misure.


## Corpo umano (sezione **Universo ▸ Corpo umano** e **L'universo nel palmo**)

I file `models/vere/corpo-*.bin` derivano da **BodyParts3D, © The Database Center for Life Science (DBCLS)**,
licenza **CC BY-SA 2.1 JP** (https://creativecommons.org/licenses/by-sa/2.1/jp/).
Fonte: Mitsuhashi N. et al., *Nucleic Acids Research* 37 (2009) D782–D785, doi 10.1093/nar/gkn613; superfici STL
dalla raccolta pubblica `Kevin-Mattheus-Moerman/BodyParts3D` (commit 2c83c698).

**Modifiche fatte da noi** (`tools/genera-corpo.py`): superfici alleggerite e lisciate, riunite per strato, con ombra
propria, direzione delle fibre e quota di tendine calcolate; tolte alcune parti. Questi file derivati restano
sotto la **stessa licenza CC BY-SA 2.1 JP**; il resto del progetto non ne è toccato.
Colori e grana dei tessuti sono scelte di disegno, non misure.
