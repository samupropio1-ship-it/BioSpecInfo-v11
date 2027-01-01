/* ═══════════════════════════════════════════════════════════════════════════
   bsi-unici.js — ogni argomento ha una casa sola (v351)
   BioSpecInfo · © Samuele Pio Provenzano

   Alcune schede, nate in momenti diversi, facevano la stessa cosa in due
   sezioni. Qui sta l'elenco di quali restano. Ogni voce dice:
     via  — la scheda tolta [sezione, inizio del nome]
     casa — dove si trova l'argomento
     modo — 'togli'  : la scheda di casa fa già tutto (ciò che mancava le è
                       stato aggiunto nel suo file);
            'unisci' : ciò che aveva di suo continua sotto la scheda di casa,
                       con il titolo indicato;
            'sposta' : era la versione migliore, e prende il posto di quella di casa.
   Nella sezione di partenza resta un rimando che apre la scheda giusta, e chi
   cerca la vecchia posizione (F.dove) viene mandato a quella nuova.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica; if (!F || !F.schede) return; var t = F.t, tt = F.tt, el = F.el;
  var UNICI = [
    { via: ['smatvis', 'Trasformazioni lineari'], casa: ['smatlin', 'Trasformazioni del piano'], modo: 'togli' },
    { via: ['smatvis', 'Caos'], casa: ['sfiscaos', 'Biforcazioni'], modo: 'unisci', titolo: ['La mappa logistica, passo per passo', 'The logistic map, step by step'] },
    { via: ['sfisastro', 'Sistema solare'], casa: ['sastroorbite', 'Manovre'], modo: 'unisci', titolo: ['Dalla Terra a Marte, e la terza legge di Keplero', 'From Earth to Mars, and Kepler’s third law'] },
    { via: ['sfisastro', 'Esopianeti'], casa: ['sastroeso', 'Transito'], modo: 'togli' },
    { via: ['sfisastro', 'Cosmologia'], casa: ['sastrocosmo', 'Espansione'], modo: 'togli' },
    { via: ['sastrooscura', 'Curve di rotazione'], casa: ['sastrogal', 'Curve di rotazione'], modo: 'togli' },
    { via: ['sfisrel', 'Gemelli'], casa: ['stempo', 'I gemelli'], modo: 'unisci', titolo: ['I segnali che i gemelli si mandano', 'The signals the twins exchange'] },
    { via: ['sfisanalitica', 'Doppio pendolo'], casa: ['sfislagrange', 'Doppio pendolo'], modo: 'togli' },
    { via: ['smatode', 'Caos nello spazio'], casa: ['sfiscaos', 'Attrattore di Lorenz'], modo: 'sposta', nome: ['🦋 Attrattori in 3D: Lorenz e Rössler', '🦋 3D attractors: Lorenz and Rössler'] },
    { via: ['smatode', 'Metodi numerici'], casa: ['smatnum', 'EDO'], modo: 'togli' },
    { via: ['smatchim', 'Cinetiche'], casa: ['schicinet', 'Reazioni composte'], modo: 'togli' },
    { via: ['smatchim', 'Hückel'], casa: ['sinorganica', 'Hückel'], modo: 'unisci', titolo: ['Altri dodici sistemi π, con i livelli', 'Twelve more π systems, with their levels'] },
    { via: ['sfoucault', 'La forza di Coriolis'], casa: ['sfisclima', 'Coriolis'], modo: 'unisci', titolo: ['Sulla Terra: quanto devia una caduta e un corpo che corre', 'On Earth: how much a falling and a moving body are deflected'] },
    { via: ['sfistermo', 'Gas di particelle'], casa: ['sfisstat', 'Maxwell–Boltzmann'], modo: 'unisci', titolo: ['In due dimensioni: la pressione contata dagli urti sulle pareti', 'In two dimensions: pressure counted from wall collisions'] },
    { via: ['stermostat', 'Popolazioni'], casa: ['sfisstat', 'Livelli e Schottky'], modo: 'unisci', titolo: ['Nelle molecole vere: rotazioni e vibrazioni', 'In real molecules: rotations and vibrations'] },
    { via: ['sfisgrav', 'Fionda gravitazionale'], casa: ['sfisgrav', 'Dal vero: tre soli'], modo: 'togli' },
    { via: ['sfisgrav', 'Punti di Lagrange'], casa: ['sfisgrav', 'Pozzo di potenziale 3D'], modo: 'unisci', nome: ['⚖️ Pozzo di potenziale e punti di Lagrange', '⚖️ Potential well and Lagrange points'], titolo: ['La mappa vista dall’alto, con le distanze vere', 'The map from above, with the true distances'] }
  ];
  var SOTTO = {
    smatvis: ['Gli epicicli di Fourier che ridisegnano qualunque figura e i frattali di Mandelbrot e Julia.', 'Fourier epicycles that redraw any figure, and the Mandelbrot and Julia fractals.'],
    sfisastro: ['Il diagramma H-R con stelle vere, il corpo nero e il colore delle stelle.', 'The H-R diagram with real stars, the black body and the colour of stars.'],
    sfisanalitica: ['Lo spazio delle fasi del pendolo con il periodo esatto dall’integrale ellittico, la perlina sull’anello rotante, il teorema di Noether e quello di Liouville con una nube di condizioni iniziali.', 'The pendulum phase space with the exact period from the elliptic integral, the bead on a rotating hoop, Noether’s theorem and Liouville’s with a cloud of initial conditions.'],
    smatchim: ['La trasformata di Fourier dal FID allo spettro e i minimi quadrati di Arrhenius con gli errori.', 'The Fourier transform from FID to spectrum and Arrhenius least squares with their errors.']
  };
  function nudo(s) { return String(s).replace(/[^\wÀ-ÿ|∞'’ ]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function indice(sez, ini) { var S = F.schede(sez), n = nudo(ini); for (var i = 0; i < S.length; i++) if (nudo(S[i].nome[0]).indexOf(n) === 0) return i; for (i = 0; i < S.length; i++) if (nudo(S[i].nome[0]).indexOf(n) >= 0) return i; return -1; }
  /** dove si trova oggi una scheda: [sezione, nome]. Se non si è mossa torna la stessa. */
  /* sezioni sciolte: ogni scheda vive con il suo argomento */
  var CHIUSE = { slab3d: { '': ['sfisem', 'Linee di campo'], superfici: ['smatmulti', 'Piano tangente'], orbitali: ['sorbitali', "L'orbitale in 3D"], cristalli: ['scristalli', 'Celle in 3D'], moti: ['sfisem', 'elica di una carica'] } };
  function dove(sez, ini) { var ch = CHIUSE[sez]; if (ch) { var q = nudo(ini || ''), k = Object.keys(ch).filter(function (c) { return c && q.indexOf(c) >= 0; })[0] || ''; return ch[k]; } if (!ini) return [sez, ini]; var n = nudo(ini), v = UNICI.filter(function (u) { return u.fatto && u.via[0] === sez && (nudo(u.via[1]).indexOf(n) === 0 || n.indexOf(nudo(u.via[1])) >= 0); })[0]; return v ? [v.casa[0], v.nomeCasa[0]] : [sez, ini]; }
  var problemi = [];
  UNICI.forEach(function (u) {
    var a = indice(u.via[0], u.via[1]), b = indice(u.casa[0], u.casa[1]); if (a < 0 || b < 0) { problemi.push(u.via.join(' · ') + ' → ' + u.casa.join(' · ')); return; }
    var Sv = F.schede(u.via[0]), Sc = F.schede(u.casa[0]), vecchia = Sv[a], casa = Sc[b]; Sv.splice(a, 1);
    if (u.modo === 'sposta') { casa.costruisci = vecchia.costruisci; casa.nome = u.nome || casa.nome; }
    if (u.modo === 'unisci') { var prima = casa.costruisci; casa.costruisci = function (div, rid) { prima(div, rid); div.appendChild(el('h3', { 'class': 'bsiFX-unita', testo: tt(u.titolo) })); var q = el('div'); div.appendChild(q); vecchia.costruisci(q, rid); }; }
    if (u.nome) casa.nome = u.nome; u.fatto = true; u.nomeCasa = casa.nome; if (u.via[0] === u.casa[0]) return; /* stessa sezione: niente rimando */ var d = F.dati(u.via[0]); (d.rimandi = d.rimandi || []).push({ nome: vecchia.nome, sez: u.casa[0], scheda: casa.nome });
  });
  Object.keys(SOTTO).forEach(function (s) { var d = F.dati(s); if (d) d.sotto = SOTTO[s]; });
  if (problemi.length && g.console) console.warn('schede uniche non trovate:', problemi.join('; '));
  /** apre una scheda dovunque stia */
  F.vai = function (sez, nome) {
    var p = dove(sez, nome), L = g.BSISpectraLive, n = 0; if (L && L.calcolo && L.calcolo.apriSezione) L.calcolo.apriSezione(p[0]); else { var b = g.document.querySelector('.nav-btn[data-s="' + p[0] + '"]'); if (b) b.click(); } if (!p[1]) return;
    (function cerca() { var i = indice(p[0], p[1]), B = g.document.querySelectorAll('#' + p[0] + ' .bsiFX-schede button'); if (i >= 0 && B[i]) { B[i].click(); return; } if (++n < 25) setTimeout(cerca, 120); })();
  };
  F.dove = dove; F.chiuse = CHIUSE; F.unici = { ELENCO: UNICI, problemi: problemi, indice: indice };
})(typeof window !== 'undefined' ? window : globalThis);
