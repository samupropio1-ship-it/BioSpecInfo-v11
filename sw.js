// BioSpecInfo Service Worker v134 — network-first + precache di pagine e librerie
'use strict';

var CACHE = 'bsi-v375';

// Precarico solo file che esistono davvero nel deploy (una voce inesistente
// costa una richiesta fallita ad ogni install). NON precarico models/*.glb:
// da soli pesano ~106 MB e verrebbero scaricati all'installazione; restano
// comunque messi in cache su richiesta dal gestore fetch network-first.
var PRECACHE = [
  './',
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

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(PRECACHE.map(function(u){
        return c.add(u).catch(function(){ /* se manca, non blocco l'installazione */ });
      }));
    })
  );
});

/* la versione in uso, per «Controlla aggiornamenti» (bsi-aggiorna.js) */
self.addEventListener('message', function(e){
  if(e.data && e.data.type === 'BSI_VERSIONE' && e.ports && e.ports[0]) e.ports[0].postMessage({ cache: CACHE });
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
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

  /* NETWORK-FIRST CON PAZIENZA LIMITATA.
     "Offline" e "rete pessima" non sono la stessa cosa, e la seconda e' molto
     piu' frequente: in treno, in ascensore, con una tacca di segnale, il
     fetch non fallisce — resta appeso finche' il browser non si arrende, e
     possono passare anche trenta secondi. In quei trenta secondi l'app e'
     bianca, pur avendo in cache tutto il necessario. Quindi: si aspetta la
     rete SOLO per qualche secondo; se non risponde e una copia c'e', si
     serve quella e non si fa aspettare nessuno. La copia in cache viene
     comunque aggiornata quando la rete arriva, con calma, dopo. */
  var ATTESA_RETE_MS = 3500;

  var dallaRete = fetch(e.request).then(function(resp){
    if(resp && resp.status === 200 && resp.type === 'basic'){
      var copy = resp.clone();
      caches.open(CACHE).then(function(c){ try{ c.put(e.request, copy); }catch(_){} });
    }
    return resp;
  });

  // Se rispondo dalla cache, il service worker potrebbe essere spento prima
  // che la rete arrivi: waitUntil lo tiene sveglio finche' la copia nuova
  // e' stata riposta, altrimenti l'aggiornamento non avverrebbe mai.
  e.waitUntil(dallaRete.catch(function(){}));

  e.respondWith(
    caches.match(e.request).then(function(inCache){
      // Senza una copia non c'e' scelta: si aspetta la rete fino in fondo.
      if(!inCache){
        return dallaRete.catch(function(){
          // fallback solo per le navigazioni: per un asset mancante devo restituire
          // un 404 vero, altrimenti il chiamante riceve HTML al posto di JS/immagini
          // e il fallback applicativo (es. texture o CDN) non scatta mai.
          if(e.request.mode === 'navigate') return caches.match('./index.html');
          return new Response('', {status:504, statusText:'offline'});
        });
      }
      // Con una copia in mano: vince chi arriva prima fra rete e cronometro.
      var cronometro = new Promise(function(res){
        setTimeout(function(){ res(inCache); }, ATTESA_RETE_MS);
      });
      return Promise.race([
        dallaRete.catch(function(){ return inCache; }),
        cronometro
      ]);
    })
  );
});
