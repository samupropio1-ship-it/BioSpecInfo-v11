// BioSpecInfo Service Worker v134 — prima la memoria, versione per versione; precarico di pagine e librerie
'use strict';

var CACHE = 'bsi-v376';

// Precarico solo file che esistono davvero nel deploy (una voce inesistente
// costa una richiesta fallita ad ogni install). NON precarico models/*.glb:
// da soli pesano ~106 MB e verrebbero scaricati all'installazione; restano
// comunque messi in cache su richiesta, nella cache «bsi-media».
var PRECACHE = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  // pagine (overlay iframe): senza queste l'app offline mostrava iframe vuoti
  './astro.html',
  './pro.html',
  './accademia.html',
  './rdkit_lab.html',
  './chimorga.html',
  './guidaret.html',
  './sr_completo.html',
  './sr_essenziale.html',
  './simulazioni.html',
  './file_manager.html',
  './changelog_tesi.html',
  './Biochimica_Guida_Definitiva.html',
  './download.html',
  // librerie locali pesanti
  './bsi-ai-hub.js',
  './bsi-spectra-volto.js',
  './bsi-spectra-robot.js',
  './bsi-spectra-tts-integrata.js',
  './bsi-barra.js',
  './bsi-spettri.js',
  './bsi-cheminfo.js',
  './bsi-lingue.js',
  './bsi-molingue.js',
  './bsi-pannelli-lingua.js',
  './bsi-mol3d.js',
  './bsi-spettrolettore.js',
  './bsi-pretsch.js',
  './bsi-nmr.js',
  './bsi-geom3d.js',
  './bsi-nmr2d.js',
  './bsi-digitalizza.js',
  './bsi-centrospettri.js',
  './bsi-sellingua.js',
  './bsi-fisica-comune.js',
  './bsi-film.js',
  './bsi-film-audio.js',
  './bsi-film-lente.js',
  './bsi-fis-schrodinger.js',
  './bsi-fis-hartreefock.js',
  './bsi-fis-rotovib.js',
  './bsi-fis-termostat.js',
  './bsi-fis-dinamica.js',
  './bsi-fis-matematica.js',
  './bsi-fis-cristalli.js',
  './bsi-fis-nucleare.js',
  './bsi-mat-cas.js',
  './bsi-mat-basi.js',
  './bsi-mat-funzioni.js',
  './bsi-mat-calcolo.js',
  './bsi-mat-lineare.js',
  './bsi-mat-ode.js',
  './bsi-mat-multi.js',
  './bsi-mat-complessi.js',
  './bsi-mat-statistica.js',
  './bsi-fis-elettrodi.js',
  './bsi-fis-superfici.js',
  './bsi-fis-esame.js',
  './bsi-mat-risolutore.js',
  './bsi-mat-esame.js',
  './bsi-chi-esame.js',
  './bsi-percorsi.js',
  './bsi-assistente.js',
  './bsi-tocca-atomi.js',
  './bsi-vista-molecole.js',
  './bsi-materia.js',
  './bsi-fili.js',
  './bsi-realismo.js',
  './bsi-lab3d.js',
  './bsi-fis-meccanica.js',
  './bsi-fis-lagrange.js',
  './bsi-fis-caos.js',
  './bsi-tempo-calcoli.js',
  './bsi-tempo-maestri.js',
  './bsi-tempo.js',
  './bsi-fis-onde.js',
  './bsi-fis-circuiti.js',
  './bsi-fis-termo.js',
  './bsi-mat-numerici.js',
  './bsi-mat-geometria.js',
  './bsi-chi-equilibrio.js',
  './bsi-fis-astro.js',
  './bsi-fis-relativita.js',
  './bsi-fis-fluidi.js',
  './bsi-mat-vettoriale.js',
  './bsi-chi-cinetica.js',
  './bsi-mat-probabilita.js',
  './bsi-mat-visiva.js',
  './bsi-fis-em.js',
  './bsi-fis-suono.js',
  './bsi-fis-solido.js',
  './bsi-chi-distillazione.js',
  './bsi-chi-voltammetria.js',
  './bsi-mat-numeri.js',
  './bsi-mat-grafi.js',
  './bsi-fis-gravita.js',
  './bsi-fis-calore.js',
  './bsi-fis-ising.js',
  './bsi-chi-fasi.js',
  './bsi-chi-pes.js',
  './bsi-mat-serie.js',
  './bsi-mat-variazioni.js',
  './bsi-mat-topologia.js',
  './bsi-mat-algebra.js',
  './bsi-mat-giochi.js',
  './bsi-mat-logica.js',
  './bsi-mat-inferenza.js',
  './bsi-mat-noneuclidea.js',
  './bsi-fis-particelle.js',
  './bsi-fis-analitica.js',
  './bsi-fis-laser.js',
  './bsi-fis-clima.js',
  './bsi-mondi-veri.js',
  './bsi-astro-sistemasolare.js',
  './bsi-astro-orbite.js',
  './bsi-astro-matcelesti.js',
  './bsi-astro-stelle.js',
  './bsi-astro-buchineri.js',
  './bsi-astro-ondegrav.js',
  './bsi-astro-galassie.js',
  './bsi-astro-cosmo.js',
  './bsi-astro-cielo.js',
  './bsi-astro-nasa.js',
  './bsi-risolutori-hub.js',
  './bsi-astro-esopianeti.js',
  './bsi-astro-chimica.js',
  './bsi-chim-hammett.js',
  './bsi-fis-foucault.js',
  './bsi-mat-frenet.js',
  './bsi-astro-wormhole.js',
  './bsi-fis-olografia.js',
  './bsi-articoli-vivi.js',
  './bsi-ricerca-fonti.js',
  './bsi-chembl.js',
  './bsi-corsi-dati.js',
  './bsi-corsi.js',
  './bsi-maestri-dati.js',
  './bsi-maestri.js',
  './bsi-scoperte-a.js',
  './bsi-scoperte-b.js',
  './bsi-scoperte-testi.js',
  './bsi-scoperte-c.js',
  './bsi-scoperte-d.js',
  './bsi-scoperte-e.js',
  './bsi-vive-a.js',
  './bsi-vive-b.js',
  './bsi-vive-teoria.js',
  './bsi-vive-3d.js',
  './bsi-vive-maestri3d.js',
  './bsi-vive-maestri3d-b.js',
  './bsi-vive-maestri3d-c.js',
  './bsi-vive-maestri3d-d.js',
  './bsi-vive-maestri3d-e.js',
  './bsi-vive-maestri3d-f.js',
  './bsi-vive-maestri3d-g.js',
  './bsi-regia.js',
  './bsi-vive-schemi3d.js',
  './bsi-fonti.js',
  './bsi-fonti-dati.js',
  './bsi-vive.js',
  './bsi-scoperte.js',
  './bsi-strutture3d.js',
  './bsi-ultra3d-vero.js',
  './bsi-unici.js',
  './bsi-cinema-base.js',
  './bsi-esomondi.js',
  './bsi-mondi-scheda.js',
  './bsi-molecole-vere.js',
  './bsi-nube-volume.js',
  './bsi-ftir-vivo.js',
  './bsi-galassie-vere.js',
  './bsi-astro-vivo.js',
  './bsi-universo-volo.js',
  './bsi-scala.js',
  './bsi-corpo-nomi.js',
  './bsi-corpo.js',
  './bsi-corpo-atlante.js',
  './bsi-anatomia.js',
  './bsi-palmo.js',
  './bsi-corpi-motore.js',
  './bsi-corpi-stelle.js',
  './bsi-corpi-nubi.js',
  './bsi-corpi-nebulose.js',
  './bsi-corpi-luce.js',
  './bsi-corpi-wormhole.js',
  './bsi-interstellar.js',
  './bsi-corpi-cristallo.js',
  './bsi-corpi-spin.js',
  './bsi-corpi-condensato.js',
  './bsi-corpi-roche.js',
  './bsi-corpi-orbite.js',
  './bsi-corpi-fermi.js',
  './bsi-corpi-tamburo.js',
  './bsi-corpi-mondi.js',
  './bsi-ponte-astro.js',
  './bsi-quanti-dal-vero.js',
  './bsi-mate-vere.js',
  './bsi-foto16k.js',
  './bsi-gas-vero.js',
  './bsi-conformazioni.js',
  './bsi-ponte-menu.js',
  './bsi-ponte-dentro.js',
  './bsi-ponte-astri.js',
  './bsi-cinema-pilastri.js',
  './bsi-cinema-buconero.js',
  './bsi-cinema-quasar.js',
  './bsi-cinema-kerr.js',
  './bsi-cinema-pozzo.js',
  './bsi-cinema-cella.js',
  './bsi-cinema-reticolo.js',
  './bsi-cinema-banco.js',
  './bsi-cinema-strumenti.js',
  './bsi-cinema-elettro.js',
  './bsi-cinema-matematica.js',
  './bsi-cinema-fluidi.js',
  './bsi-cinema-laboratorio.js',
  './bsi-cinema-moderna.js',
  './bsi-cinema-prove.js',
  './bsi-cinema-galassie.js',
  './bsi-oltre-scene.js',
  './bsi-oltre-scene2.js',
  './bsi-oltre-gl.js',
  './bsi-oltre-testi.js',
  './bsi-oltre-testi2.js',
  './bsi-oltre.js',
  './bsi-margine.js',
  './bsi-pdf-grandi.js',
  './bsi-emf.js',
  './bsi-pptx.js',
  './bsi-pptx-grafici.js',
  './bsi-slide.js',
  './bsi-grafia.js',
  './bsi-universo.js',
  './bsi-orbitali.js',
  './bsi-elementi3d.js',
  './bsi-astro-materiaoscura.js',
  './bsi-astro-materiaoscura-fisica.js',
  './bsi-astro-viaggio.js',
  './bsi-orbitali-cinema.js',
  './bsi-fis-motore.js',
  './bsi-fis-spaccati.js',
  './bsi-mat-mappa.js',
  './bsi-costruttore.js',
  './bsi-fis-scene3d.js',
  './bsi-spectra-ponte.js',
  './bsi-spectra-cervello3d.js',
  './bsi-spectra-morfosi.js',
  './bsi-spectra-diventa.js',
  './bsi-conformeri-dati.js',
  './bsi-spectra-leggi.js',
  './bsi-spectra-sezioni.js',
  './bsi-spectra-abito.js',
  './bsi-spectra-solidi.js',
  './bsi-spectra-vere.js',
  './bsi-strutture-vere.js',
  './bsi-spectra-scena.js',
  './bsi-spectra-cervello.js',
  './bsi-cosmo-core.js',
  './bsi-cosmo-h2.js',
  './bsi-cosmo-geodetiche.js',
  './bsi-cosmo-galassia.js',
  './bsi-cosmo-reticolo.js',
  './bsi-cosmo-telo.js',
  './bsi-cosmo-eliosfera.js',
  './bsi-cosmo-vialattea.js',
  './bsi-cosmo-scala.js',
  './bsi-cosmo-sole.js',
  './bsi-astro-spaccato-scenari.js',
  './bsi-astro-spaccato-eventi.js',
  './bsi-astro-spaccato.js',
  './bsi-chim-meccanismi3d.js',
  './bsi-reazioni3d.js',
  './bsi-lab-reazioni.js',
  './bsi-analisi-esame.js',
  './bsi-fis-esame-scan.js',
  './bsi-chi-esame-scan.js',
  './bsi-mat-animazioni.js',
  './bsi-bio-lab3d-dati.js',
  './bsi-bio-lab3d.js',
  './bsi-quantum-studio-dati.js',
  './bsi-quantum-studio.js',
  './bsi-quantum-studio-motori.js',
  './bsi-quantum-studio-motori2.js',
  './bsi-quantum-studio-pagina.js',
  './bsi-spectra-voce-live.js',
  './bsi-inorganica-quantum-dati.js',
  './bsi-inorganica-quantum.js',
  './bsi-meccanismi-vivi.js',
  './bsi-arrowlab.js',
  './bsi-nmr-palestra.js',
  './bsi-dispense-vive.js',
  './bsi-dispense-campi.js',
  './bsi-metodi-fisici.js',
  './bsi-hub.js',
  './bsi-centro-organica.js',
  './bsi-centri-chimica.js',
  './bsi-centri-chimica-fisica.js',
  './bsi-risoluzione.js',
  './bsi-cosmo-sezione.js',
  './bsi-farm-quantitativa.js',
  './bsi-med-fisiologia.js',
  './bsi-astro-eliosfera.js',
  './bsi-ar.js',
  './bsi-teoria-a.js',
  './bsi-teoria-b.js',
  './bsi-teoria-c.js',
  './bsi-teoria-d.js',
  './bsi-teoria-e.js',
  './bsi-teoria-f.js',
  './bsi-teoria-g.js',
  './bsi-teoria-h.js',
  './bsi-teoria.js',
  './bsi-chem-mappe.js',
  './bsi-fis-spin.js',
  './bsi-fis-statistica.js',
  './bsi-fis-nuclei.js',
  './bsi-fis-materiali.js',
  './bsi-fis-elettronica.js',
  './bsi-mat-edp.js',
  './bsi-mat-analisicomplessa.js',
  './bsi-mat-markov.js',
  './bsi-mat-svd.js',
  './bsi-mat-codici.js',
  './bsi-studio.js',
  './bsi-studio-fisica.js',
  './bsi-studio-matematica.js',
  './bsi-risorse-materie.js',
  './bsi-articoli-nobel.js',
  './bsi-articoli-nobel-fisica.js',
  './bsi-articoli-premi-matematica.js',
  './bsi-articoli.js',
  './bsi-materie.js',
  './bsi-attrezzi.js',
  './bsi-materie-app.js',
  './bsi-spectra-androide.js',
  './bsi-spectra-mente.js',
  './bsi-spectra-agenda.js',
  './bsi-spectra-risveglio.js',
  './bsi-spectra-memoria.js',
  './bsi-spectra-appunti.js',
  './bsi-spectra-elevenlabs.js',
  './bsi-spectra-voce.js',
  './bsi-spectra-corpo.js',
  './bsi-spectra-rig.js',
  './bsi-spectra-nucleo.js',
  './bsi-spectra-figura.js',
  './bsi-spectra-spiega.js',
  './bsi-spectra-ragiona.js',
  './bsi-spectra-esplora.js',
  './bsi-spectra-olointerattivo.js',
  './bsi-spectra-ultra3d.js',
  './bsi-spectra-studio-lezioni.js',
  './spectra-studio.html',
  './bsi-spectra-creatore.js',
  './bsi-lezione.js',
  './bsi-spectra-live.js',
  './bsi-aggiorna.js',
  './models/spectra-ritratto.jpg',
  './bsi-documento.js',
  './bsi-quesito.js',
  './bsi-moldraw.js',
  './bsi-menu.js',
  './bsi-elucida.js',
  './3Dmol-min.js',
  './three.min.js',
  './three_bloom.js',
  './gltf_loader.js',
  './smiles-drawer.min.js',
  './lib/sql-wasm.js',
  './lib/dimuon.js',
  // binari WASM: senza questi RDKit e il lab SQL non funzionano offline
  './RDKit_minimal.wasm',
  './lib/sql-wasm.wasm',
  // texture dei corpi celesti (Terra fotorealistica + Luna)
  './textures/luce-laboratorio.jpg',
  './textures/legno.jpg',
  './textures/legno-rilievo.jpg',
  './textures/earth_day.jpg',
  './textures/earth_clouds.png',
  './textures/earth_lights.png',
  './textures/earth_normal.jpg',
  './textures/earth_specular.jpg',
  './textures/moon.jpg'
];

/* (v376) AGGIORNAMENTI LEGGERI. Accanto a ogni file precaricato c'e' la sua impronta (sha-256, prime 10 cifre), scritta da
   tools/genera-impronte.js. All'installazione di una versione nuova i file con la stessa impronta si copiano dalla versione
   vecchia, gia' sul dispositivo: dalla rete arrivano solo quelli cambiati. */
/*IMPRONTE*/var IMPRONTE = {"./index.html":"bae30b763c","./manifest.json":"89615ab01e","./icon-192.png":"3b7cf0c79b","./icon-512.png":"26b393ccc8","./astro.html":"06a35e9839","./pro.html":"76605c80d6","./accademia.html":"73a336b94d","./rdkit_lab.html":"6235e377c1","./chimorga.html":"a7014668e2","./guidaret.html":"5e49f622ca","./sr_completo.html":"9970005b17","./sr_essenziale.html":"a6af32baa5","./simulazioni.html":"57a788d5a0","./file_manager.html":"f23113e950","./changelog_tesi.html":"647efa308b","./Biochimica_Guida_Definitiva.html":"4693ab74d5","./download.html":"f345a722d0","./bsi-ai-hub.js":"08477c876a","./bsi-spectra-volto.js":"726075c039","./bsi-spectra-robot.js":"6095d31c75","./bsi-spectra-tts-integrata.js":"aeeabcddd7","./bsi-barra.js":"fb8d9e8d70","./bsi-spettri.js":"36911b64fd","./bsi-cheminfo.js":"59a3111b3b","./bsi-lingue.js":"01f8e2ce5c","./bsi-molingue.js":"e45fec1ee2","./bsi-pannelli-lingua.js":"9437192c6a","./bsi-mol3d.js":"f450bf928d","./bsi-spettrolettore.js":"bbcfd8e315","./bsi-pretsch.js":"39fffeceed","./bsi-nmr.js":"955dfa8bf6","./bsi-geom3d.js":"a616b91efa","./bsi-nmr2d.js":"e36355fc49","./bsi-digitalizza.js":"51bbbd0dfe","./bsi-centrospettri.js":"7ea99affef","./bsi-sellingua.js":"33dc10ac09","./bsi-fisica-comune.js":"d46cbe6d92","./bsi-film.js":"ed00aa07c6","./bsi-film-audio.js":"7ebf64a033","./bsi-film-lente.js":"5eb12db7b5","./bsi-fis-schrodinger.js":"c21d2a7e9f","./bsi-fis-hartreefock.js":"176b85a9fb","./bsi-fis-rotovib.js":"8139c696ef","./bsi-fis-termostat.js":"d7057d09ad","./bsi-fis-dinamica.js":"533192180a","./bsi-fis-matematica.js":"d837b3f2a6","./bsi-fis-cristalli.js":"e2937af8f4","./bsi-fis-nucleare.js":"46fc0ce3b4","./bsi-mat-cas.js":"7677d37c28","./bsi-mat-basi.js":"60a0249460","./bsi-mat-funzioni.js":"5fe6db6b1e","./bsi-mat-calcolo.js":"a5683d9105","./bsi-mat-lineare.js":"b3a9ae27b1","./bsi-mat-ode.js":"8f859d79e2","./bsi-mat-multi.js":"c216b5cc92","./bsi-mat-complessi.js":"c385cfea68","./bsi-mat-statistica.js":"c1a44edeeb","./bsi-fis-elettrodi.js":"fc66f84d62","./bsi-fis-superfici.js":"3daec64d2c","./bsi-fis-esame.js":"25b15508d1","./bsi-mat-risolutore.js":"3119cf1262","./bsi-mat-esame.js":"9e714c5f26","./bsi-chi-esame.js":"0a7dd677cb","./bsi-percorsi.js":"43b0493bb6","./bsi-assistente.js":"a203b756b9","./bsi-tocca-atomi.js":"c7a9c3e261","./bsi-vista-molecole.js":"83aebc5235","./bsi-materia.js":"0cd3886dc9","./bsi-fili.js":"a1ef22c314","./bsi-realismo.js":"9d4a73a622","./bsi-lab3d.js":"2681ae3d49","./bsi-fis-meccanica.js":"d2aefdb68f","./bsi-fis-lagrange.js":"975463a01e","./bsi-fis-caos.js":"6d076ed618","./bsi-tempo-calcoli.js":"bc8915720a","./bsi-tempo-maestri.js":"a8deba3479","./bsi-tempo.js":"c6865f90f1","./bsi-fis-onde.js":"5abbec2a79","./bsi-fis-circuiti.js":"d64fdb9e8a","./bsi-fis-termo.js":"fa5c11987c","./bsi-mat-numerici.js":"f23ae51418","./bsi-mat-geometria.js":"2f775d6d74","./bsi-chi-equilibrio.js":"361dc4c7eb","./bsi-fis-astro.js":"98f6d07f7b","./bsi-fis-relativita.js":"bc1a746e18","./bsi-fis-fluidi.js":"030bcd8b7b","./bsi-mat-vettoriale.js":"dcadcb90ea","./bsi-chi-cinetica.js":"4d2cbb61e4","./bsi-mat-probabilita.js":"cb42f6b9d8","./bsi-mat-visiva.js":"eee7418c15","./bsi-fis-em.js":"a874264f1a","./bsi-fis-suono.js":"f2cd31d49d","./bsi-fis-solido.js":"4bd4726891","./bsi-chi-distillazione.js":"93be31beb3","./bsi-chi-voltammetria.js":"550bb84289","./bsi-mat-numeri.js":"31d0c1466b","./bsi-mat-grafi.js":"fc4271ca87","./bsi-fis-gravita.js":"5c366b0766","./bsi-fis-calore.js":"f0372b5130","./bsi-fis-ising.js":"1b86bde3a6","./bsi-chi-fasi.js":"8321e4259b","./bsi-chi-pes.js":"275a06fd9f","./bsi-mat-serie.js":"216927b3aa","./bsi-mat-variazioni.js":"f5627d6a9b","./bsi-mat-topologia.js":"3f2a72efbc","./bsi-mat-algebra.js":"24327a1a82","./bsi-mat-giochi.js":"b44b30e3de","./bsi-mat-logica.js":"26cfc59115","./bsi-mat-inferenza.js":"b9110735f9","./bsi-mat-noneuclidea.js":"15c94dd9f1","./bsi-fis-particelle.js":"94f56f4405","./bsi-fis-analitica.js":"22da8f17c5","./bsi-fis-laser.js":"b1d64a4857","./bsi-fis-clima.js":"77a55d8b69","./bsi-mondi-veri.js":"f1d7509089","./bsi-astro-sistemasolare.js":"8b8eff6ae0","./bsi-astro-orbite.js":"0649532260","./bsi-astro-matcelesti.js":"c17191d3b0","./bsi-astro-stelle.js":"f1e3ee7df5","./bsi-astro-buchineri.js":"f06f1cad78","./bsi-astro-ondegrav.js":"c519a38334","./bsi-astro-galassie.js":"da88a06fb8","./bsi-astro-cosmo.js":"c9d82a7932","./bsi-astro-cielo.js":"27f5fefb49","./bsi-astro-nasa.js":"8c24721076","./bsi-risolutori-hub.js":"1cfcc45ada","./bsi-astro-esopianeti.js":"3bdc6f1068","./bsi-astro-chimica.js":"94cd7f3a5e","./bsi-chim-hammett.js":"e738f1fe11","./bsi-fis-foucault.js":"4be10fe291","./bsi-mat-frenet.js":"b4ae11d41a","./bsi-astro-wormhole.js":"8793a95329","./bsi-fis-olografia.js":"acbf2d3457","./bsi-articoli-vivi.js":"f58a169933","./bsi-ricerca-fonti.js":"15df781f22","./bsi-chembl.js":"f89f0977fd","./bsi-corsi-dati.js":"35c249f068","./bsi-corsi.js":"59618b267d","./bsi-maestri-dati.js":"c5fd0e6e1b","./bsi-maestri.js":"86b1e6bd54","./bsi-scoperte-a.js":"e7fb1a6d07","./bsi-scoperte-b.js":"fcb2d5607a","./bsi-scoperte-testi.js":"018a12d354","./bsi-scoperte-c.js":"b5c3d1b1c4","./bsi-scoperte-d.js":"859cf818d4","./bsi-scoperte-e.js":"14208ef10f","./bsi-vive-a.js":"b387a36cf9","./bsi-vive-b.js":"4d176fa41d","./bsi-vive-teoria.js":"3e140d75b2","./bsi-vive-3d.js":"61f4f80dfc","./bsi-vive-maestri3d.js":"cafc899206","./bsi-vive-maestri3d-b.js":"d3b777014d","./bsi-vive-maestri3d-c.js":"265c75ae05","./bsi-vive-maestri3d-d.js":"ff654027fb","./bsi-vive-maestri3d-e.js":"fbfe8e8ff0","./bsi-vive-maestri3d-f.js":"dee38d22f6","./bsi-vive-maestri3d-g.js":"8cc653d36f","./bsi-regia.js":"1ece93eff6","./bsi-vive-schemi3d.js":"e476160047","./bsi-fonti.js":"ab014881cf","./bsi-fonti-dati.js":"d7d28206c8","./bsi-vive.js":"e9ef109186","./bsi-scoperte.js":"d09d2f9638","./bsi-strutture3d.js":"a0b8adb60f","./bsi-ultra3d-vero.js":"40eb0e2b69","./bsi-unici.js":"0ae776c319","./bsi-cinema-base.js":"83c748e703","./bsi-esomondi.js":"aaaf407565","./bsi-mondi-scheda.js":"96bcce4bdc","./bsi-molecole-vere.js":"349e6c927c","./bsi-nube-volume.js":"1b4059659c","./bsi-ftir-vivo.js":"338e0c0eaa","./bsi-galassie-vere.js":"c471a38db0","./bsi-astro-vivo.js":"ecd1a14d86","./bsi-universo-volo.js":"9eb9d2cf39","./bsi-scala.js":"991e614a29","./bsi-corpo-nomi.js":"6becdb044a","./bsi-corpo.js":"601fea64bf","./bsi-corpo-atlante.js":"5af81f7f5a","./bsi-anatomia.js":"aa074a2828","./bsi-palmo.js":"4e8270eedd","./bsi-corpi-motore.js":"8d71230be4","./bsi-corpi-stelle.js":"268623cb90","./bsi-corpi-nubi.js":"d6de3f0fab","./bsi-corpi-nebulose.js":"4cdfb382aa","./bsi-corpi-luce.js":"13a0603a81","./bsi-corpi-wormhole.js":"f0f3ae1e33","./bsi-interstellar.js":"1dc7d9fb1e","./bsi-corpi-cristallo.js":"64e01f0ddb","./bsi-corpi-spin.js":"9152d3e00d","./bsi-corpi-condensato.js":"45320fbbfc","./bsi-corpi-roche.js":"31e4f7caf3","./bsi-corpi-orbite.js":"e99d4ecc49","./bsi-corpi-fermi.js":"2804abd34a","./bsi-corpi-tamburo.js":"6b844ddbe2","./bsi-corpi-mondi.js":"27e570b0d3","./bsi-ponte-astro.js":"bf5aae8531","./bsi-quanti-dal-vero.js":"4509129bc4","./bsi-mate-vere.js":"793e018195","./bsi-foto16k.js":"3f38b6c44b","./bsi-gas-vero.js":"dfd820ba56","./bsi-conformazioni.js":"0ec5cc0ed5","./bsi-ponte-menu.js":"16970b0c78","./bsi-ponte-dentro.js":"b249c8dc1b","./bsi-ponte-astri.js":"dcb86a6d8b","./bsi-cinema-pilastri.js":"15ca50d565","./bsi-cinema-buconero.js":"60577d88ee","./bsi-cinema-quasar.js":"f43f5c7990","./bsi-cinema-kerr.js":"4a60a316e9","./bsi-cinema-pozzo.js":"5f68ee22b9","./bsi-cinema-cella.js":"eb66d40215","./bsi-cinema-reticolo.js":"b354180489","./bsi-cinema-banco.js":"b2ab4c15c2","./bsi-cinema-strumenti.js":"35efdc6b99","./bsi-cinema-elettro.js":"41c27d4caa","./bsi-cinema-matematica.js":"5eeb8c1efb","./bsi-cinema-fluidi.js":"e038814616","./bsi-cinema-laboratorio.js":"0e4d7bc828","./bsi-cinema-moderna.js":"472a04dd8b","./bsi-cinema-prove.js":"786792e770","./bsi-cinema-galassie.js":"091f8fff65","./bsi-oltre-scene.js":"71b6377304","./bsi-oltre-scene2.js":"aa9619a447","./bsi-oltre-gl.js":"1c331766d1","./bsi-oltre-testi.js":"a67bfda5ef","./bsi-oltre-testi2.js":"4000c7bcb6","./bsi-oltre.js":"7cd5b50708","./bsi-margine.js":"26ade314bf","./bsi-pdf-grandi.js":"a9a6371038","./bsi-emf.js":"4124ab682f","./bsi-pptx.js":"17a3ccbd96","./bsi-pptx-grafici.js":"07cbc5d80b","./bsi-slide.js":"c85cce3d47","./bsi-grafia.js":"909f9600f7","./bsi-universo.js":"98b8183d2c","./bsi-orbitali.js":"b443c51bc6","./bsi-elementi3d.js":"5cb9f6f78f","./bsi-astro-materiaoscura.js":"290e811208","./bsi-astro-materiaoscura-fisica.js":"cf2aafd6a3","./bsi-astro-viaggio.js":"7b634ba782","./bsi-orbitali-cinema.js":"cb16e70bee","./bsi-fis-motore.js":"f2bc11e767","./bsi-fis-spaccati.js":"987411bd38","./bsi-mat-mappa.js":"8a4f220a40","./bsi-costruttore.js":"9bbf7bf041","./bsi-fis-scene3d.js":"83d6ef8cc3","./bsi-spectra-ponte.js":"878024fff6","./bsi-spectra-cervello3d.js":"5669f21e24","./bsi-spectra-morfosi.js":"bed2b52e62","./bsi-spectra-diventa.js":"35d291d286","./bsi-conformeri-dati.js":"219c9e7192","./bsi-spectra-leggi.js":"6bee897efd","./bsi-spectra-sezioni.js":"b20d47da74","./bsi-spectra-abito.js":"6f4632044f","./bsi-spectra-solidi.js":"b0ec0b8da2","./bsi-spectra-vere.js":"cfae69735d","./bsi-strutture-vere.js":"2adbb43d78","./bsi-spectra-scena.js":"ef2f37524d","./bsi-spectra-cervello.js":"60e18d31c7","./bsi-cosmo-core.js":"47894f1a6f","./bsi-cosmo-h2.js":"e4b6605e11","./bsi-cosmo-geodetiche.js":"a323203ca2","./bsi-cosmo-galassia.js":"710507b978","./bsi-cosmo-reticolo.js":"ddfbd1b57f","./bsi-cosmo-telo.js":"94549925eb","./bsi-cosmo-eliosfera.js":"1e7fea64cb","./bsi-cosmo-vialattea.js":"7977ca092b","./bsi-cosmo-scala.js":"626b0053d3","./bsi-cosmo-sole.js":"3a630d119c","./bsi-astro-spaccato-scenari.js":"9e9f9ad20d","./bsi-astro-spaccato-eventi.js":"8a224b512a","./bsi-astro-spaccato.js":"737484e1fa","./bsi-chim-meccanismi3d.js":"04525bafb1","./bsi-reazioni3d.js":"06fb65bbdc","./bsi-lab-reazioni.js":"8df83ac958","./bsi-analisi-esame.js":"2e91318ef1","./bsi-fis-esame-scan.js":"625e7bf83e","./bsi-chi-esame-scan.js":"1504dce6e5","./bsi-mat-animazioni.js":"8d13f5edc2","./bsi-bio-lab3d-dati.js":"0699cfeb4d","./bsi-bio-lab3d.js":"11e8387265","./bsi-quantum-studio-dati.js":"8fda6aa46d","./bsi-quantum-studio.js":"bd40c1c222","./bsi-quantum-studio-motori.js":"4c34244a6b","./bsi-quantum-studio-motori2.js":"e60a746fc3","./bsi-quantum-studio-pagina.js":"c7e8c67dde","./bsi-spectra-voce-live.js":"61864bd0a6","./bsi-inorganica-quantum-dati.js":"5ecb78c07c","./bsi-inorganica-quantum.js":"80f583dda4","./bsi-meccanismi-vivi.js":"c1cb3b8d98","./bsi-arrowlab.js":"ce5f130740","./bsi-nmr-palestra.js":"49aafc1f59","./bsi-dispense-vive.js":"cd9b0d870d","./bsi-dispense-campi.js":"b24faf8547","./bsi-metodi-fisici.js":"ef95887a75","./bsi-hub.js":"5ef7c745fb","./bsi-centro-organica.js":"92bb1c3fe8","./bsi-centri-chimica.js":"6086404799","./bsi-centri-chimica-fisica.js":"6934443be4","./bsi-risoluzione.js":"95ad3e5948","./bsi-cosmo-sezione.js":"41ff5ee439","./bsi-farm-quantitativa.js":"60a6fb3206","./bsi-med-fisiologia.js":"cb0ad121cb","./bsi-astro-eliosfera.js":"53f70e4476","./bsi-ar.js":"d271fdbcf9","./bsi-teoria-a.js":"f39085faa3","./bsi-teoria-b.js":"b9376b26f2","./bsi-teoria-c.js":"8d65c0c8e1","./bsi-teoria-d.js":"ff09ad3cb1","./bsi-teoria-e.js":"75a0c2de27","./bsi-teoria-f.js":"abaf554e28","./bsi-teoria-g.js":"14b77b697b","./bsi-teoria-h.js":"0df665272a","./bsi-teoria.js":"38218ec4d6","./bsi-chem-mappe.js":"0e71ba74ab","./bsi-fis-spin.js":"039daff61b","./bsi-fis-statistica.js":"5dd3223d22","./bsi-fis-nuclei.js":"0fc1c5fb8a","./bsi-fis-materiali.js":"97c419ea95","./bsi-fis-elettronica.js":"29d9a0723e","./bsi-mat-edp.js":"8e401e0509","./bsi-mat-analisicomplessa.js":"be1816cca5","./bsi-mat-markov.js":"d979939876","./bsi-mat-svd.js":"1cd9aa09a5","./bsi-mat-codici.js":"b7569715d4","./bsi-studio.js":"aa1c97df67","./bsi-studio-fisica.js":"83a8eedae0","./bsi-studio-matematica.js":"98b85421a0","./bsi-risorse-materie.js":"03e2fa89af","./bsi-articoli-nobel.js":"71b1c342ad","./bsi-articoli-nobel-fisica.js":"afc22b073e","./bsi-articoli-premi-matematica.js":"d62f01d667","./bsi-articoli.js":"6e502ee27a","./bsi-materie.js":"d2c88e5b42","./bsi-attrezzi.js":"dedf9939e9","./bsi-materie-app.js":"a9d57912a6","./bsi-spectra-androide.js":"56f77c8916","./bsi-spectra-mente.js":"29a9666fb7","./bsi-spectra-agenda.js":"cbe3490cc5","./bsi-spectra-risveglio.js":"8721c97ed2","./bsi-spectra-memoria.js":"02ad82dced","./bsi-spectra-appunti.js":"353c41ffb4","./bsi-spectra-elevenlabs.js":"c7cb71401c","./bsi-spectra-voce.js":"efc7f5bfaf","./bsi-spectra-corpo.js":"ae8e5ea95d","./bsi-spectra-rig.js":"fcdd67c468","./bsi-spectra-nucleo.js":"edd80fe38d","./bsi-spectra-figura.js":"d5535bc44b","./bsi-spectra-spiega.js":"789b3560c1","./bsi-spectra-ragiona.js":"836f845229","./bsi-spectra-esplora.js":"abca4cd053","./bsi-spectra-olointerattivo.js":"ec827a042c","./bsi-spectra-ultra3d.js":"beaa1d9295","./bsi-spectra-studio-lezioni.js":"0de9008a1b","./spectra-studio.html":"826bccb997","./bsi-spectra-creatore.js":"73954030d3","./bsi-lezione.js":"9d254c1cfa","./bsi-spectra-live.js":"0765e5fe92","./bsi-aggiorna.js":"5950d90103","./models/spectra-ritratto.jpg":"a5982f4758","./bsi-documento.js":"1e547ff114","./bsi-quesito.js":"6f686abcfd","./bsi-moldraw.js":"45cacdca20","./bsi-menu.js":"8ff6557edd","./bsi-elucida.js":"f1523ae9e7","./3Dmol-min.js":"06b6d2fc7d","./three.min.js":"9274bbcec8","./three_bloom.js":"42e0ff40b0","./gltf_loader.js":"5c15967ba8","./smiles-drawer.min.js":"955285fac5","./lib/sql-wasm.js":"77d6435bac","./lib/dimuon.js":"61190d7bbe","./RDKit_minimal.wasm":"e0967d44fe","./lib/sql-wasm.wasm":"438c88f666","./textures/luce-laboratorio.jpg":"371504e406","./textures/legno.jpg":"7e1318f1f2","./textures/legno-rilievo.jpg":"8c69dbf9ac","./textures/earth_day.jpg":"2faa400d1e","./textures/earth_clouds.png":"5f9612e4f4","./textures/earth_lights.png":"0564fa57f5","./textures/earth_normal.jpg":"3fc43e9639","./textures/earth_specular.jpg":"2df4890673","./textures/moon.jpg":"fcb0f1f554"};/*FINE*/
var MEDIA = 'bsi-media', NOTE = './__impronte';   // MEDIA: modelli, texture e file aperti su richiesta; sopravvive agli aggiornamenti

function vecchia(){
  return caches.keys().then(function(k){
    k = k.filter(function(n){ return /^bsi-v\d+$/.test(n) && n !== CACHE; }).sort(function(a, b){ return b.slice(5) - a.slice(5); });
    if(!k.length) return null;
    return caches.open(k[0]).then(function(c){ return c.match(NOTE).then(function(r){ return r ? r.json() : {}; }).then(function(m){ return { c: c, m: m }; }); });
  }).catch(function(){ return null; });
}

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(Promise.all([caches.open(CACHE), vecchia()]).then(function(x){
    var c = x[0], v = x[1], coda = PRECACHE.slice(), prese = {};
    function rete(u){
      /* no-cache: il browser chiede al sito se la sua copia e' ancora buona; mai un file vecchio dentro una versione nuova */
      return fetch(new Request(u, { cache: 'no-cache' })).then(function(r){ if(!r || r.status !== 200) return; return c.put(u, r).then(function(){ prese[u] = IMPRONTE[u]; }); });
    }
    function uno(){
      var u = coda.shift(); if(!u) return Promise.resolve();
      var pari = v && IMPRONTE[u] && v.m[u] === IMPRONTE[u];
      return (pari ? v.c.match(u).then(function(r){ return r ? c.put(u, r).then(function(){ prese[u] = IMPRONTE[u]; }) : rete(u); }) : rete(u))
        .catch(function(){ /* se manca, non blocco l'installazione */ }).then(uno);
    }
    /* otto alla volta: la pagina aperta deve poter usare la rete anche lei */
    return Promise.all([1,2,3,4,5,6,7,8].map(uno)).then(function(){ return c.put(NOTE, new Response(JSON.stringify(prese))); });
  }));
});

/* la versione in uso, per «Controlla aggiornamenti» (bsi-aggiorna.js) */
self.addEventListener('message', function(e){
  if(e.data && e.data.type === 'BSI_VERSIONE' && e.ports && e.ports[0]) e.ports[0].postMessage({ cache: CACHE });
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k !== CACHE && k !== MEDIA) return caches.delete(k); }));
    })
    .then(function(){ return self.clients.claim(); })
    .then(function(){ return self.clients.matchAll({type:'window'}); })
    .then(function(clients){
      /* AVVISO, non ricarica forzata.
         Prima qui c'era c.navigate(c.url): ad ogni nuova versione le schede
         aperte venivano ricaricate di colpo. Se in quel momento Spectra stava
         rispondendo, o c'era una nota lunga scritta a meta', quel lavoro
         spariva senza una parola. Ora si avvisa e basta: e' la pagina a
         decidere se ricaricarsi subito (nessun lavoro in corso) o mostrare
         "Aggiorna" e lasciar scegliere. */
      clients.forEach(function(c){
        try{ c.postMessage({type:'BSI_SW_UPDATED', cache: CACHE}); }catch(_e){}
      });
    })
  );
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = e.request.url;

  // Non intercetto MAI le risorse esterne (NASA Eyes, immagini ESA/Hubble, CDN):
  // altrimenti l'iframe della NASA e le foto dei telescopi non caricano.
  if(url.indexOf(self.location.origin) !== 0) return;
  var via = new URL(url);
  if(/\/sw\.js$/.test(via.pathname)) return;   // e' il file che annuncia le versioni nuove: sempre dal sito

  /* (v376) PRIMA LA MEMORIA.
     Fino alla v375 ogni avvio richiedeva alla rete tutti gli oltre trecento file e aspettava la
     risposta, anche avendoli gia' in cache: l'app si apriva alla velocita' della rete. Ma la cache
     porta il nome della versione e contiene una versione intera e coerente: si serve subito quella.
     Le versioni nuove arrivano con un sw.js diverso, che la pagina controlla a ogni avvio: si
     scaricano dietro le quinte e compare «Aggiorna ora». */
  var radice = new URL('./', self.location.href).pathname, chiave = e.request.mode === 'navigate' && via.pathname === radice ? './index.html' : e.request;

  e.respondWith(
    caches.open(CACHE).then(function(c){ return c.match(chiave, { ignoreSearch: true }); }).then(function(r){
      if(r) return r;
      /* il resto (modelli, texture, pagine aperte di rado): subito la copia, se c'e', e intanto si rinfresca */
      return caches.open(MEDIA).then(function(m){
        return m.match(e.request).then(function(copia){
          var rete = fetch(e.request).then(function(resp){
            if(resp && resp.status === 200 && resp.type === 'basic') m.put(e.request, resp.clone()).catch(function(){});
            return resp;
          });
          if(copia){ rete.catch(function(){}); return copia; }
          return rete.catch(function(){
            // fallback solo per le navigazioni: per un asset mancante devo restituire
            // un errore vero, altrimenti il chiamante riceve HTML al posto di JS/immagini
            // e il fallback applicativo (es. texture o CDN) non scatta mai.
            if(e.request.mode === 'navigate') return caches.match('./index.html');
            return new Response('', {status:504, statusText:'offline'});
          });
        });
      });
    })
  );
});
