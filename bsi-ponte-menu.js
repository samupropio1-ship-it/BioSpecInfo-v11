/* ═══════════════════════════════════════════════════════════════════════════
   bsi-ponte-menu.js — 🌉 I moduli del menu ✨ usano le scene vere delle sezioni (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Lab Quantistico, Simulazioni, Chimica Organica e PRO Hub sono pagine a sé, con vecchie copie
   piatte di argomenti che le sezioni mostrano molto meglio. Qui c'è l'elenco: a ogni argomento
   la sua scena vera, costruita dallo stesso codice della sezione. La pagina del modulo
   (bsi-ponte-dentro.js) mette l'invito al posto del vecchio disegno e chiama `apri`.

   Una voce è   ['s', sezione, inizio del nome della scheda]      una scheda di una sezione
                ['v', scena, sezione della teoria]                 una scena animata o una scoperta
                ['m', meccanismo]                                  un meccanismo 3D
                ['c', corpo]                                       un corpo celeste dal vero
                ['p', scena di Astrochimica]                       una scena del ponte astronomico
                ['q', scenario]                                    un'onda quantistica calcolata dal vivo
                ['f', molecola]                                    le conformazioni di una molecola
                ['w', mondo]                                       un mondo del Sistema solare
   API  BSIPonteMenu.VERE · .ha(id) · .nome(id) · .apri(id) · .chiudi()
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, P = g.BSIPonteAstro, D = g.document; if (!F || !P) return;
  var t = F.t, tt = F.tt, el = F.el;
  var VERE = {
    /* quanti */
    orbitali: ['s', 'sorbitali', 'L\'orbitale in 3D'], correnti: ['s', 'sorbitali', 'Onde di fase'], h2p: ['s', 'sorbitali', 'Orbitale molecolare'], nuvola: ['s', 'sschrod', 'Nuvola 3D'], molecolari: ['s', 'shf', 'Orbitali in 3D'],
    'onda-tunnel': ['q', 'tunnel'], 'onda-fenditure': ['q', 'fenditure'], 'onda-scatola': ['q', 'scatola'], 'onda-oscillatore': ['q', 'oscillatore'], 'onda-recinto': ['q', 'recinto'],
    stati: ['s', 'sschrod', 'Stati stazionari'], tunnel: ['s', 'sschrod', 'Effetto tunnel'], morse: ['s', 'sschrod', 'Molecole reali'], valli: ['s', 'srotovib', 'Ogni valle'], rotovib: ['s', 'srotovib', 'Rotazione e vibrazione'],
    jablonski: ['s', 'sfotosup', 'Jablonski'], fermibose: ['s', 'sfisstat', 'Fermi e Bose'], einstein: ['s', 'sfisstat', 'Solidi'], livelli: ['s', 'sfisstat', 'Livelli'], maxwell: ['s', 'sfisstat', 'Maxwell'], atomo: ['s', 'spt', 'L\'atomo in 3D'],
    bohr: ['v', 'bohr', 'spt'], planck: ['v', 'planck', 'sqm'], foto: ['v', 'fotoelettrico', 'sqm'], fenditure: ['v', 'young', 'sfisonde'], debroglie: ['v', 'debroglie', 'sqm'], boltzmann: ['v', 'boltzmann', 'sfisstat'],
    /* chimica delle soluzioni, dei gas e cinetica */
    titola: ['v', 'titola', 'stitr'], tampone: ['v', 'tampone', 'sbuffer'], specie: ['v', 'specie', 'sdistr'], taratura: ['v', 'taratura', 'staratura'], arrhenius: ['v', 'arrhenius', 'skin'], michaelis: ['v', 'michaelis', 'smm'], urti: ['s', 'schicinet', 'Urti molecolari'], composte: ['s', 'schicinet', 'Reazioni composte'],
    nernst: ['v', 'nernst', 'snernst'], pvt: ['s', 'sfistermo', 'Superficie p-V-T'], clausius: ['v', 'clausius', 'sfistermo'], coppie: ['v', 'coppie', 'svsepr'], vibra: ['v', 'vibrazioni', 'sirvis'], spazio: ['s', 'sspaziochim', 'La mappa'], lauterbur: ['v', 'lauterbur', 'snmrpred'],
    /* chimica organica */
    'conf-etano': ['f', 'etano'], 'conf-butano': ['f', 'butano'], 'conf-cicloesano': ['f', 'cicloesano'], 'conf-metilcicloesano': ['f', 'metilcicloesano'],
    pasteur: ['v', 'pasteur', 'sform'], kekule: ['v', 'kekule', 'smo'], hammett: ['v', 'hammett', 'shammett'], pentosi: ['v', 'pentosi', 'sppp'], isoprene: ['v', 'isoprene', 'sbiosyn'], pauling: ['v', 'pauling', 'smacro3d'], franklin: ['v', 'franklin', 'smacro3d'], anfinsen: ['v', 'anfinsen', 'smacro3d'], betaox: ['v', 'betaox', 'sbeta'], colorante: ['v', 'colorante', 'suvvis'], rese: ['v', 'rese', 'ssyn']
  };
  (g.BSIMeccanismi3D ? g.BSIMeccanismi3D.M : []).forEach(function (m) { VERE['mecc-' + m.id] = ['m', m.id]; });
  Object.keys(P.SCENE).forEach(function (k) { VERE[(P.SCENE[k][0] === 'sfotosup' ? '' : 'astro-') + k] = ['p', k]; });
  if (g.BSIMondi) Object.keys(g.BSIMondi.DATI).forEach(function (k) { VERE['mondo-' + k] = ['w', k]; });
  var V = g.BSIVive, M3 = g.BSIMeccanismi3D;
  function scheda(v) { var q = P.nudo(v[2]); return F.schede(v[1]).filter(function (x) { return P.nudo(x.nome[0]).indexOf(q) >= 0; })[0] || null; }
  function mecc(id) { return M3 ? M3.M.filter(function (x) { return x.id === id; })[0] : null; }
  function nome(id) {
    var v = VERE[id], x; if (!v) return '';
    if (v[0] === 's') { x = scheda(v); return x ? tt(x.nome) : ''; }
    if (v[0] === 'v') return V && V.TRE[v[1]] && V.nomeScena ? V.nomeScena(v[1]) : '';
    if (v[0] === 'q') { x = g.BSIQuantiVeri && g.BSIQuantiVeri.SCENARI[v[1]]; return x ? tt(x.nome) : ''; }
    if (v[0] === 'f') { x = g.BSIConformazioni && g.BSIConformazioni.MOL[v[1]]; return x ? '🔄 ' + tt(x.nome) + ': ' + t('le conformazioni', 'conformations') : ''; }
    if (v[0] === 'm') { x = mecc(v[1]); return x ? tt(x.titolo) : ''; }
    if (v[0] === 'w') { x = g.BSIMondi.DATI[v[1]]; return x && P.ha('dwarfplanet') ? (x.nome ? tt(x.nome) : v[1].charAt(0).toUpperCase() + v[1].slice(1)) : ''; }
    return P.nome(v[1]);
  }
  function ha(id) { return !!nome(id); }
  /** val: valori iniziali dei cursori, per i corpi del motore «dal vero» */
  function apri(id, val) {
    if (!ha(id)) return null; var v = VERE[id], s = v[0]; if (s === 'p') return P.apri(v[1], val);
    if (s === 'w') { var m = F.schede('sastrosole').filter(function (x) { return P.nudo(x.nome[0]).indexOf('mondi dal vero') >= 0; })[0]; return P.mostra({ nome: nome(id), teoria: function () { F.vai('sastrosole', 'Mondi dal vero'); }, costruisci: function (c) { m.costruisci(c, function (f) { F.alRidimensiona(f); }); P.mondo(c, v[1]); } }); }
    return P.mostra({ nome: nome(id), teoria: function () { if (s === 's') F.vai(v[1], v[2]); else if (s === 'm') M3.apri(v[1]); else if (s === 'f') F.vai('smecc3d', 'Conformazioni dal vero'); else if (s === 'q') F.vai('sschrod', 'L’onda dal vero'); else F.vai(v[2]); }, costruisci: function (c) {
      if (s === 's') { scheda(v).costruisci(c, function (f) { F.alRidimensiona(f); }); return null; }
      if (s === 'q') { g.BSIQuantiVeri.scheda(v[1])(c); return null; }
      if (s === 'f') { g.BSIConformazioni.scheda(v[1])(c); return null; }
      if (s === 'v') return V.mostraIn(c, v[1]);
      var d = el('div'); c.appendChild(d); d._m3 = M3.crea(d, v[1]); return null;
    } });
  }
  /* un universo in tasca: le scene ordinate dal più piccolo al più grande */
  var PREF = function (p, l) { return l.split(' ').map(function (x) { return p + x; }); };
  var SCALA = [
    [['⚛️ Dentro l’atomo', '⚛️ Inside the atom'], ['Dal nucleo alla nube degli elettroni: milionesimi di miliardesimo di metro, poi decimi di miliardesimo.', 'From the nucleus to the electron cloud: millionths of a billionth of a metre, then tenths of a billionth.'], ['atomo', 'orbitali', 'correnti', 'nuvola', 'bohr', 'h2p', 'molecolari']],
    [['🌊 L’onda di un elettrone', '🌊 The wave of an electron'], ['Calcolata mentre la guardi, su pochi miliardesimi di metro.', 'Computed as you watch, over a few billionths of a metre.'], ['onda-tunnel', 'onda-fenditure', 'onda-scatola', 'onda-oscillatore', 'onda-recinto', 'fenditure', 'foto', 'planck']],
    [['🧪 Molecole che cambiano', '🧪 Molecules that change'], ['Conformazioni, vibrazioni e reazioni, passo per passo.', 'Conformations, vibrations and reactions, step by step.'], ['conf-etano', 'conf-butano', 'conf-cicloesano', 'conf-metilcicloesano', 'valli', 'vibra', 'coppie'].concat(PREF('mecc-', 'sn2 sn1 e2 markovnikov dielsalder nitrazione acilica aldolica wittig crosscoupling'))],
    [['⚗️ In laboratorio', '⚗️ In the laboratory'], ['Quello che si vede nel vetro: qualche centimetro.', 'What you see in the glass: a few centimetres.'], ['titola', 'tampone', 'cuvetta', 'taratura', 'boltzmann', 'arrhenius', 'urti', 'michaelis', 'pasteur', 'nernst']],
    [['🪐 Mondi', '🪐 Worlds'], ['Da pochi chilometri a centoquarantamila.', 'From a few kilometres to a hundred and forty thousand.'], PREF('mondo-', 'fobos encelado cerere plutone luna europa io titano mercurio marte venere terra nettuno urano saturno giove').concat(PREF('astro-', 'comet3d oceanworld lavaplanet hotjupiter rogueplanet'))],
    [['⭐ Stelle, vive e morte', '⭐ Stars, alive and dead'], ['Da venti chilometri a un miliardo.', 'From twenty kilometres to a billion.'], PREF('astro-', 'magnetar pulsar quarkstar whitedwarf browndwarf starlab wolfrayet rrlyrae cepheid hypergiant tzo xraybinary microquasar kilonova supernova frb')],
    [['🕳️ Buchi neri', '🕳️ Black holes'], ['Dove lo spazio si piega fino a chiudersi.', 'Where space bends until it closes.'], PREF('astro-', 'blackhole gargantua miller wormfilm wormhole tde quasar blazar imbh')],
    [['☁️ Nubi e sistemi', '☁️ Clouds and systems'], ['Dalla luce di poche ore a quella di molti anni.', 'From a few light-hours to many light-years.'], PREF('astro-', 'solar systems exo protodisk debrisdisk herbigharo snr planetaria regionehii riflessione testadicavallo molecularcloud nebula globular')],
    [['🌌 Galassie e oltre', '🌌 Galaxies and beyond'], ['Da centomila anni luce fino a tutto quello che si vede.', 'From a hundred thousand light-years to all that can be seen.'], PREF('astro-', 'galaxy galaxies3d collision fermibubbles einsteinring cosmicweb map journey')]
  ];
  g.BSIPonteMenu = { VERE: VERE, ha: ha, nome: nome, apri: apri, chiudi: P.chiudi, SCALA: SCALA, t: t };
})(typeof window !== 'undefined' ? window : globalThis);
