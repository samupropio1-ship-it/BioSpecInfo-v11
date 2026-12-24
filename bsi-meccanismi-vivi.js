/* ═══════════════════════════════════════════════════════════════════════════
   bsi-meccanismi-vivi.js — ▶ meccanismi che si muovono, con le frecce elettroniche
   BioSpecInfo · © Samuele Pio Provenzano

   L'IDEA
   Si vede quello che un docente fa alla lavagna: le frecce partono da un
   doppietto o da un legame, gli atomi si spostano, lo stato di transizione
   compare fra parentesi quadre con ‡, e si arriva alla specie successiva.

   PERCHE' NON PUO' DISEGNARE UNA STRUTTURA IMPOSSIBILE
   Si scrive a mano solo lo stato di partenza. Ogni stato successivo è CALCOLATO
   applicando le frecce: una freccia intera sposta due elettroni, una freccia a
   un barbiglio uno solo. Le cariche formali non sono scritte da nessuna parte,
   si ricavano da valenza, idrogeni, doppietti, elettroni spaiati e legami. Il
   banco test_vivi controlla ottetto, carica totale e m/z di ogni stato.

   Posizioni: schematiche, non geometrie ottimizzate. I tempi sono scelti per
   essere leggibili, non sono quelli veri della reazione.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, tt = F.tt, PI = Math.PI;
  var VAL = { H: 1, C: 4, N: 5, O: 6, F: 7, Cl: 7, Br: 7, S: 6, Na: 1 };
  var MASSA = { H: 1, C: 12, N: 14, O: 16, F: 19, S: 32, Cl: 35, Br: 79 };
  var COL = { C: '#e8eef6', H: '#c3cfdd', O: '#ff7b72', N: '#79b8ff', Br: '#f0a35e', Cl: '#7ee787', S: '#ffd866' };

  /* ═══ 1. ELETTRONI ════════════════════════════════════════════════════════ */
  function chiave(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  function copia(s) { var o = { at: {}, leg: {} }; Object.keys(s.at).forEach(function (k) { var a = s.at[k]; o.at[k] = { el: a.el, h: a.h, lp: a.lp, rad: a.rad, x: a.x, y: a.y, l: a.l, da: a.da }; }); Object.keys(s.leg).forEach(function (k) { o.leg[k] = s.leg[k]; }); return o; }
  function iniziale(M) {
    var s = { at: {}, leg: {} };
    Object.keys(M.atomi).forEach(function (k) { var a = M.atomi[k]; s.at[k] = { el: a[0], h: a[1], lp: a[2], rad: a[3], x: a[4], y: a[5], l: a[6] || '', da: a[7] || 0 }; });
    M.legami.forEach(function (l) { s.leg[chiave(l[0], l[1])] = l[2] || 1; });
    return s;
  }
  /** applica le frecce di un passo: {da: atomo|[a,b], a: atomo|[a,b], m: 1 se a un elettrone} */
  function applica(s, P) {
    var n = copia(s);
    (P.frecce || []).forEach(function (f) {
      var e = f.m ? 1 : 2;
      if (Array.isArray(f.da)) { var k = chiave(f.da[0], f.da[1]); n.leg[k] = (n.leg[k] || 0) - e / 2; } else if (f.m) n.at[f.da].rad--; else n.at[f.da].lp--;
      if (Array.isArray(f.a)) { var j = chiave(f.a[0], f.a[1]); n.leg[j] = (n.leg[j] || 0) + e / 2; } else if (f.m) n.at[f.a].rad++; else n.at[f.a].lp++;
    });
    if (P.riarr) { (P.riarr.legami || []).forEach(function (l) { n.leg[chiave(l[0], l[1])] = l[2]; }); Object.keys(P.riarr.h || {}).forEach(function (k) { n.at[k].h = P.riarr.h[k]; }); }
    Object.keys(n.leg).forEach(function (k) { if (Math.abs(n.leg[k]) < 1e-9) delete n.leg[k]; });
    Object.keys(P.pos || {}).forEach(function (k) { n.at[k].x = P.pos[k][0]; n.at[k].y = P.pos[k][1]; });
    return n;
  }
  function ordini(s, k) { var t0 = 0; Object.keys(s.leg).forEach(function (j) { var p = j.split('|'); if (p[0] === k || p[1] === k) t0 += s.leg[j]; }); return t0; }
  function carica(s, k) { var a = s.at[k]; return VAL[a.el] - a.h - 2 * a.lp - a.rad - ordini(s, k); }
  function elettroni(s, k) { var a = s.at[k]; return 2 * a.lp + a.rad + 2 * a.h + 2 * ordini(s, k); }
  function massa(s, ids) { return ids.reduce(function (m, k) { return m + MASSA[s.at[k].el] + s.at[k].h; }, 0); }
  function stati(M) { if (M._stati) return M._stati; var s = [iniziale(M)]; M.passi.forEach(function (P) { s.push(applica(s[s.length - 1], P)); }); return (M._stati = s); }

  /* ═══ 2. I MECCANISMI ═════════════════════════════════════════════════════
     atomi: id: [elemento, H impliciti, doppietti, elettroni spaiati, x, y, lato della scritta, visibile dallo stato n] */
  var r3 = 0.866;
  var MECC = [
    { id: 'kolbe', gruppo: 'org', titolo: ['Kolbe–Schmitt: dal fenolo all\'acido salicilico', 'Kolbe–Schmitt: from phenol to salicylic acid'],
      eq: 'C₆H₅OH + CO₂ → o-HOC₆H₄COOH', cond: ['NaOH, CO₂ sotto pressione (≈ 100 atm), ≈ 125 °C; poi H⁺', 'NaOH, CO₂ under pressure (≈ 100 atm), ≈ 125 °C; then H⁺'],
      nota: ['Con il sodio prevale il prodotto orto: Na⁺ coordina insieme l\'ossigeno del fenossido e la CO₂. Con il potassio e a temperatura più alta prevale il para. L\'acido salicilico è il precursore dell\'aspirina.', 'With sodium the ortho product dominates: Na⁺ coordinates both the phenoxide oxygen and CO₂. With potassium and at higher temperature para dominates. Salicylic acid is the precursor of aspirin.'],
      atomi: { C1: ['C', 0, 0, 0, 0, -1], C2: ['C', 0, 0, 0, r3, -0.5], C3: ['C', 1, 0, 0, r3, 0.5], C4: ['C', 1, 0, 0, 0, 1], C5: ['C', 1, 0, 0, -r3, 0.5], C6: ['C', 1, 0, 0, -r3, -0.5], O1: ['O', 0, 2, 0, 0, -2], H1: ['H', 0, 0, 0, -0.85, -2.5],
        H2: ['H', 0, 0, 0, 1.6, -0.95, '', 2], B1: ['O', 1, 3, 0, -3, -2.1, 's'], K: ['C', 0, 0, 0, 3.5, -1.5], Ka: ['O', 0, 2, 0, 3.5, -2.6], Kb: ['O', 0, 2, 0, 3.5, -0.4], B2: ['O', 1, 3, 0, 3.5, 1.5, '', 2], P1: ['H', 0, 0, 0, -1.7, -2.9, '', 3], P2: ['H', 0, 0, 0, 3.3, -2.9, '', 3] },
      legami: [['C1', 'C2', 2], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C4', 'C5', 1], ['C5', 'C6', 2], ['C6', 'C1', 1], ['C1', 'O1', 1], ['O1', 'H1', 1], ['C2', 'H2', 1], ['K', 'Ka', 2], ['K', 'Kb', 2]],
      passi: [
        { t: ['1 · La base strappa il protone: nasce il fenossido', '1 · The base takes the proton: phenoxide forms'], ts: 1, frecce: [{ da: 'B1', a: ['B1', 'H1'] }, { da: ['O1', 'H1'], a: 'O1', c: -1 }], pos: { H1: [-2.0, -2.35] } },
        { t: ['2 · Il carbonio orto attacca la CO₂ (il fenossido è un nucleofilo ambidentato)', '2 · The ortho carbon attacks CO₂ (phenoxide is an ambident nucleophile)'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'], c: -1 }, { da: ['C1', 'C2'], a: ['C2', 'K'] }, { da: ['K', 'Ka'], a: 'Ka' }], pos: { K: [1.75, -1.05], Ka: [1.85, -2.1], Kb: [2.7, -0.6], H2: [1.5, 0.15] } },
        { t: ['3 · Una base toglie l\'H dal carbonio sp³: l\'anello torna aromatico', '3 · A base removes H from the sp³ carbon: the ring is aromatic again'], ts: 1, frecce: [{ da: 'B2', a: ['B2', 'H2'] }, { da: ['C2', 'H2'], a: ['C1', 'C2'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { H2: [2.65, 1.15] } },
        { t: ['4 · L\'acido protona il dianione: acido salicilico', '4 · Acid protonates the dianion: salicylic acid'], frecce: [{ da: 'O1', a: ['O1', 'P1'] }, { da: 'Ka', a: ['Ka', 'P2'], c: -1 }], pos: { P1: [-0.85, -2.5], P2: [2.7, -2.5] } }],
      fr: { 4: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'O1', 'P1', 'K', 'Ka', 'Kb', 'P2'], et: ['acido salicilico, M = ', 'salicylic acid, M = '], m: 138 }] } },
    { id: 'sn2', gruppo: 'org', titolo: ['SN2: inversione di Walden', 'SN2: Walden inversion'], eq: 'HO⁻ + CH₃Br → CH₃OH + Br⁻', cond: ['solvente polare aprotico', 'polar aprotic solvent'],
      nota: ['Un solo stadio: il nucleofilo entra dalla parte opposta al gruppo uscente e i tre idrogeni si ribaltano come un ombrello. v = k[HO⁻][CH₃Br].', 'A single step: the nucleophile enters opposite to the leaving group and the three hydrogens flip like an umbrella. rate = k[HO⁻][CH₃Br].'],
      atomi: { O: ['O', 1, 3, 0, -3, 0, 's'], C: ['C', 0, 0, 0, 0, 0], a: ['H', 0, 0, 0, -0.35, -0.95], b: ['H', 0, 0, 0, -0.85, 0.45], c: ['H', 0, 0, 0, -0.25, 1], Br: ['Br', 0, 3, 0, 1.35, 0] },
      legami: [['C', 'a', 1], ['C', 'b', 1], ['C', 'c', 1], ['C', 'Br', 1]],
      passi: [{ t: ['Attacco e uscita avvengono insieme', 'Attack and departure happen together'], ts: 1, frecce: [{ da: 'O', a: ['O', 'C'] }, { da: ['C', 'Br'], a: 'Br' }], pos: { O: [-1.4, 0], a: [0.35, -0.95], b: [0.25, 1], c: [0.85, 0.45], Br: [3, 0] } }] },
    { id: 'e2', gruppo: 'org', titolo: ['E2: eliminazione anti', 'E2: anti elimination'], eq: 'HO⁻ + CH₃CH₂Br → CH₂=CH₂ + H₂O + Br⁻', cond: ['base forte, calore', 'strong base, heat'],
      nota: ['H e Br sono antiperiplanari: i due legami che si rompono sono paralleli e i loro orbitali diventano insieme il legame π. Con HO⁻ e un bromuro primario la SN2 compete, e di solito vince.', 'H and Br are antiperiplanar: the two breaking bonds are parallel and their orbitals become the π bond together. With HO⁻ and a primary bromide SN2 competes, and usually wins.'],
      atomi: { O: ['O', 1, 3, 0, -2.6, -1.9, 's'], H: ['H', 0, 0, 0, -0.55, -1.1], Cb: ['C', 2, 0, 0, -0.5, 0, 's'], Ca: ['C', 2, 0, 0, 0.5, 0], Br: ['Br', 0, 3, 0, 0.6, 1.35] },
      legami: [['Cb', 'H', 1], ['Cb', 'Ca', 1], ['Ca', 'Br', 1]],
      passi: [{ t: ['Tre coppie di elettroni si muovono insieme', 'Three electron pairs move together'], ts: 1, frecce: [{ da: 'O', a: ['O', 'H'] }, { da: ['Cb', 'H'], a: ['Ca', 'Cb'] }, { da: ['Ca', 'Br'], a: 'Br' }], pos: { H: [-1.75, -1.55], Br: [1.7, 1.9] } }] },
    { id: 'sapo', gruppo: 'org', titolo: ['Saponificazione di un estere', 'Ester saponification'], eq: 'CH₃COOCH₃ + HO⁻ → CH₃COO⁻ + CH₃OH', cond: ['NaOH acquosa', 'aqueous NaOH'],
      nota: ['Addizione–eliminazione: l\'intermedio è tetraedrico. L\'ultimo passaggio acido-base (acido carbossilico + alcossido) è molto favorito e trascina tutta la reazione.', 'Addition–elimination: the intermediate is tetrahedral. The last acid–base step (carboxylic acid + alkoxide) is very favourable and pulls the whole reaction.'],
      atomi: { Me: ['C', 3, 0, 0, -r3, 0.5, 's'], C1: ['C', 0, 0, 0, 0, 0], O1: ['O', 0, 2, 0, 0, -1.05], Om: ['O', 0, 2, 0, r3, 0.5], Cm: ['C', 3, 0, 0, 1.75, 0], N: ['O', 0, 3, 0, -1.9, -2.2], H: ['H', 0, 0, 0, -2.8, -2.4] },
      legami: [['Me', 'C1', 1], ['C1', 'O1', 2], ['C1', 'Om', 1], ['Om', 'Cm', 1], ['N', 'H', 1]],
      passi: [
        { t: ['1 · HO⁻ si somma al carbonile', '1 · HO⁻ adds to the carbonyl'], ts: 1, frecce: [{ da: 'N', a: ['N', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { N: [-0.75, 1.0], H: [-0.45, 1.9], Me: [-1, -0.15], O1: [0.05, -1.05] } },
        { t: ['2 · Il C=O si riforma ed espelle l\'alcossido', '2 · C=O re-forms and expels the alkoxide'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'] }, { da: ['C1', 'Om'], a: 'Om' }], pos: { Om: [1.9, 0.95], Cm: [2.8, 0.5], N: [0.5, 0.85], H: [0.95, 1.65], Me: [-0.95, 0.35] } },
        { t: ['3 · L\'alcossido strappa il protone: carbossilato e metanolo', '3 · The alkoxide takes the proton: carboxylate and methanol'], frecce: [{ da: 'Om', a: ['Om', 'H'] }, { da: ['N', 'H'], a: 'N', c: -1 }], pos: { H: [2.0, 1.85], Om: [2.4, 1.0], Cm: [3.3, 0.6] } }] },
    { id: 'aldol', gruppo: 'org', titolo: ['Addizione aldolica', 'Aldol addition'], eq: '2 CH₃CHO → CH₃CH(OH)CH₂CHO', cond: ['HO⁻ catalitico, 5 °C', 'catalytic HO⁻, 5 °C'],
      nota: ['La base è rigenerata nell\'ultimo passaggio: è un catalizzatore. Scaldando, il β-idrossialdeide perde acqua e dà l\'enale coniugato (crotonaldeide).', 'The base is regenerated in the last step: it is a catalyst. On heating, the β-hydroxyaldehyde loses water to give the conjugated enal (crotonaldehyde).'],
      atomi: { B: ['O', 1, 3, 0, -3.1, 1.2, 's'], H: ['H', 0, 0, 0, -1.75, 0.95], Ca: ['C', 2, 0, 0, -r3, 0.5], C1: ['C', 1, 0, 0, -1.73, -0.3], O1: ['O', 0, 2, 0, -1.73, -1.4], C2: ['C', 1, 0, 0, 1.7, 0.2], O2: ['O', 0, 2, 0, 1.7, -0.9], M: ['C', 3, 0, 0, 2.6, 0.7] },
      legami: [['Ca', 'H', 1], ['Ca', 'C1', 1], ['C1', 'O1', 2], ['C2', 'O2', 2], ['C2', 'M', 1]],
      passi: [
        { t: ['1 · La base toglie un H in α: si forma l\'enolato', '1 · The base removes an α-H: the enolate forms'], ts: 1, frecce: [{ da: 'B', a: ['B', 'H'] }, { da: ['Ca', 'H'], a: ['Ca', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { H: [-2.55, 1.9], B: [-3.3, 1.5] } },
        { t: ['2 · Il carbonio α dell\'enolato attacca l\'altra aldeide', '2 · The α carbon of the enolate attacks the other aldehyde'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'] }, { da: ['Ca', 'C1'], a: ['Ca', 'C2'], c: -1 }, { da: ['C2', 'O2'], a: 'O2' }], pos: { C2: [0.1, 0], O2: [0.1, -1.05], M: [1.05, 0.5] } },
        { t: ['3 · L\'acqua protona l\'alcossido e ridà la base', '3 · Water protonates the alkoxide and returns the base'], frecce: [{ da: 'O2', a: ['O2', 'H'] }, { da: ['B', 'H'], a: 'B', c: -1 }], pos: { H: [0.95, -1.55], B: [-3.3, 1.5] } }] },
    { id: 'alfa', gruppo: 'ms', titolo: ['Scissione α: butan-2-olo', 'α-Cleavage: butan-2-ol'], eq: 'M⁺• 74 → 45 + •C₂H₅', cond: ['EI, 70 eV', 'EI, 70 eV'],
      nota: ['L\'elettrone spaiato sull\'ossigeno e uno del legame C–C formano il nuovo legame π. Dei tre gruppi che si possono perdere (H•, CH₃•, C₂H₅•) se ne va soprattutto il radicale più grande: 45 è il picco base.', 'The unpaired electron on oxygen and one from the C–C bond make the new π bond. Of the three groups that can leave (H•, CH₃•, C₂H₅•) the largest radical goes preferentially: 45 is the base peak.'],
      atomi: { O: ['O', 1, 1, 1, 0, -1.05], C2: ['C', 1, 0, 0, 0, 0], C1: ['C', 3, 0, 0, -r3, 0.5, 's'], C3: ['C', 2, 0, 0, r3, 0.5], C4: ['C', 3, 0, 0, 1.73, 0] },
      legami: [['O', 'C2', 1], ['C2', 'C1', 1], ['C2', 'C3', 1], ['C3', 'C4', 1]],
      passi: [{ t: ['Tre frecce a un solo barbiglio: si muovono elettroni singoli', 'Three fishhook arrows: single electrons move'], frecce: [{ da: 'O', a: ['O', 'C2'], m: 1, c: -1 }, { da: ['C2', 'C3'], a: ['O', 'C2'], m: 1, c: -1 }, { da: ['C2', 'C3'], a: 'C3', m: 1 }], pos: { C3: [1.9, 1.0], C4: [2.75, 0.5] } }],
      fr: { 0: [{ ids: ['O', 'C2', 'C1', 'C3', 'C4'], m: 74 }], 1: [{ ids: ['O', 'C2', 'C1'], m: 45 }, { ids: ['C3', 'C4'], m: 29, neutro: 1 }] } },
    { id: 'mclaff', gruppo: 'ms', titolo: ['McLafferty: butanoato di metile', 'McLafferty: methyl butanoate'], eq: 'M⁺• 102 → 74 + C₂H₄', cond: ['EI, 70 eV; serve un H in γ', 'EI, 70 eV; a γ-H is required'],
      nota: ['L\'H in γ passa all\'ossigeno attraverso un ciclo a sei termini; poi si rompe il legame α–β. Si perde una molecola neutra, quindi il frammento ha massa pari come M⁺•: 102 → 74.', 'The γ-H moves to oxygen through a six-membered ring; then the α–β bond breaks. A neutral molecule is lost, so the fragment has even mass like M⁺•: 102 → 74.'],
      atomi: { O1: ['O', 0, 1, 1, 0, -1.05], C1: ['C', 0, 0, 0, -r3, -0.5], Ca: ['C', 2, 0, 0, -r3, 0.55], Cb: ['C', 2, 0, 0, 0.05, 1.05], Cg: ['C', 2, 0, 0, 1.0, 0.55], H: ['H', 0, 0, 0, 1.1, -0.4], O2: ['O', 0, 2, 0, -1.75, -1.0], Me: ['C', 3, 0, 0, -2.65, -0.5] },
      legami: [['O1', 'C1', 2], ['C1', 'Ca', 1], ['Ca', 'Cb', 1], ['Cb', 'Cg', 1], ['Cg', 'H', 1], ['C1', 'O2', 1], ['O2', 'Me', 1]],
      passi: [
        { t: ['1 · Trasferimento dell\'H in γ all\'ossigeno', '1 · Transfer of the γ-H to oxygen'], ts: 1, frecce: [{ da: 'O1', a: ['O1', 'H'], m: 1 }, { da: ['Cg', 'H'], a: ['O1', 'H'], m: 1, c: -1 }, { da: ['Cg', 'H'], a: 'Cg', m: 1 }], pos: { H: [0.8, -1.4] } },
        { t: ['2 · Rottura α–β: enolo ionizzato + etilene', '2 · α–β cleavage: ionised enol + ethylene'], frecce: [{ da: 'Cg', a: ['Cb', 'Cg'], m: 1 }, { da: ['Ca', 'Cb'], a: ['Cb', 'Cg'], m: 1, c: -1 }, { da: ['Ca', 'Cb'], a: 'Ca', m: 1 }], pos: { Cb: [1.5, 1.5], Cg: [2.45, 1.0] } }],
      fr: { 0: [{ ids: ['O1', 'C1', 'Ca', 'Cb', 'Cg', 'H', 'O2', 'Me'], m: 102 }], 2: [{ ids: ['O1', 'C1', 'Ca', 'H', 'O2', 'Me'], m: 74 }, { ids: ['Cb', 'Cg'], m: 28, neutro: 1 }] } },
    { id: 'tropilio', gruppo: 'ms', titolo: ['Scissione benzilica e ione tropilio', 'Benzylic cleavage and the tropylium ion'], eq: 'M⁺• 106 → 91 + •CH₃', cond: ['EI, 70 eV · etilbenzene', 'EI, 70 eV · ethylbenzene'],
      nota: ['m/z 91 è il segno del gruppo benzilico. Il catione si allarga ad anello a sette termini: il tropilio ha 6 elettroni π ed è aromatico (la carica è su tutti e sette i C). Perdendo acetilene dà poi m/z 65.', 'm/z 91 is the hallmark of a benzyl group. The cation expands to a seven-membered ring: tropylium has 6 π electrons and is aromatic (the charge is shared by all seven C). Losing acetylene it then gives m/z 65.'],
      atomi: { C1: ['C', 0, 0, 1, 0, -1], C2: ['C', 1, 0, 0, r3, -0.5], C3: ['C', 1, 0, 0, r3, 0.5], C4: ['C', 1, 0, 0, 0, 1], C5: ['C', 1, 0, 0, -r3, 0.5], C6: ['C', 1, 0, 0, -r3, -0.5], Ch: ['C', 2, 0, 0, 0, -2], Me: ['C', 3, 0, 0, r3, -2.5] },
      legami: [['C1', 'C2', 1], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C4', 'C5', 1], ['C5', 'C6', 2], ['C6', 'C1', 1], ['C1', 'Ch', 1], ['Ch', 'Me', 1]],
      passi: [
        { t: ['1 · Si rompe il legame benzilico: esce •CH₃', '1 · The benzylic bond breaks: •CH₃ leaves'], frecce: [{ da: 'C1', a: ['C1', 'Ch'], m: 1, c: -1 }, { da: ['Ch', 'Me'], a: ['C1', 'Ch'], m: 1, c: -1 }, { da: ['Ch', 'Me'], a: 'Me', m: 1 }], pos: { Me: [2.3, -2.6] } },
        { t: ['2 · Risonanza: la carica arriva sul carbonio benzilico', '2 · Resonance: the charge reaches the benzylic carbon'], frecce: [{ da: ['C1', 'Ch'], a: ['C1', 'C2'] }] },
        { t: ['3 · Trasposizione (più stadi, con migrazione di H): ione tropilio', '3 · Rearrangement (several steps, with H migration): tropylium ion'], riarr: { legami: [['C6', 'C1', 0], ['C6', 'Ch', 1], ['C1', 'Ch', 1]], h: { Ch: 1, C1: 1 } }, pos: { Ch: [0, -1.15], C1: [0.9, -0.72], C2: [1.12, 0.26], C3: [0.5, 1.04], C4: [-0.5, 1.04], C5: [-1.12, 0.26], C6: [-0.9, -0.72] } }],
      fr: { 0: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Ch', 'Me'], m: 106 }], 1: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Ch'], m: 91 }, { ids: ['Me'], m: 15, neutro: 1 }], 3: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Ch'], m: 91 }] } },
    { id: 'rda', gruppo: 'ms', titolo: ['Retro-Diels–Alder: cicloesene', 'Retro-Diels–Alder: cyclohexene'], eq: 'M⁺• 82 → 54 + C₂H₄', cond: ['EI, 70 eV; anello a sei con un C=C', 'EI, 70 eV; six-membered ring with a C=C'],
      nota: ['È la Diels–Alder al contrario: escono un diene e un alchene. La carica resta di solito sul diene, che la delocalizza. Qui è mostrata la via a stadi, con frecce a un elettrone.', 'It is the Diels–Alder in reverse: a diene and an alkene come out. The charge usually stays on the diene, which delocalises it. The stepwise path with one-electron arrows is shown.'],
      atomi: { C1: ['C', 1, 0, 1, -0.5, -r3], C2: ['C', 1, 0, 0, 0.5, -r3], C3: ['C', 2, 0, 0, 1, 0], C4: ['C', 2, 0, 0, 0.5, r3], C5: ['C', 2, 0, 0, -0.5, r3], C6: ['C', 2, 0, 0, -1, 0] },
      legami: [['C1', 'C2', 1], ['C2', 'C3', 1], ['C3', 'C4', 1], ['C4', 'C5', 1], ['C5', 'C6', 1], ['C6', 'C1', 1]],
      passi: [
        { t: ['1 · Prima rottura allilica', '1 · First allylic cleavage'], frecce: [{ da: 'C1', a: ['C1', 'C6'], m: 1, c: -1 }, { da: ['C5', 'C6'], a: ['C1', 'C6'], m: 1 }, { da: ['C5', 'C6'], a: 'C5', m: 1, c: -1 }], pos: { C5: [-0.4, 1.15], C4: [0.55, 1.0], C6: [-1.25, -0.2] } },
        { t: ['2 · Seconda rottura: esce l\'etilene', '2 · Second cleavage: ethylene leaves'], frecce: [{ da: 'C5', a: ['C4', 'C5'], m: 1, c: -1 }, { da: ['C3', 'C4'], a: ['C4', 'C5'], m: 1 }, { da: ['C3', 'C4'], a: 'C3', m: 1, c: -1 }], pos: { C5: [-0.5, 2.0], C4: [0.5, 2.0], C3: [1.25, -0.2] } }],
      fr: { 0: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], m: 82 }], 2: [{ ids: ['C1', 'C2', 'C3', 'C6'], m: 54 }, { ids: ['C4', 'C5'], m: 28, neutro: 1 }] } },
    { id: 'onio', gruppo: 'ms', titolo: ['Reazione onio: dallo ione ossonio 59 al 31', 'Onium reaction: from the oxonium ion 59 to 31'], eq: 'CH₂=O⁺–C₂H₅ 59 → CH₂=OH⁺ 31 + C₂H₄', cond: ['EI · frammento dell\'etere etilico (M 74, perde •CH₃)', 'EI · fragment of diethyl ether (M 74, loses •CH₃)'],
      nota: ['Un gruppo alchilico legato a O⁺ o N⁺ esce come alchene e lascia un H sull\'eteroatomo. A differenza della McLafferty, l\'H può venire da posizioni diverse della catena.', 'An alkyl group on O⁺ or N⁺ leaves as an alkene, leaving an H on the heteroatom. Unlike McLafferty, the H can come from different positions of the chain.'],
      atomi: { C1: ['C', 2, 0, 0, -1.0, 0.45, 's'], O: ['O', 0, 1, 0, 0, 0], Ca: ['C', 2, 0, 0, 0.95, 0.5], Cb: ['C', 2, 0, 0, 1.85, 0], H: ['H', 0, 0, 0, 1.35, -0.9] },
      legami: [['C1', 'O', 2], ['O', 'Ca', 1], ['Ca', 'Cb', 1], ['Cb', 'H', 1]],
      passi: [{ t: ['L\'H passa all\'ossigeno mentre il legame O–C si rompe', 'H moves to oxygen while the O–C bond breaks'], ts: 1, frecce: [{ da: ['Cb', 'H'], a: ['Ca', 'Cb'] }, { da: ['O', 'Ca'], a: ['O', 'H'], c: -1 }], pos: { H: [0.75, -0.65], Ca: [1.75, 1.0], Cb: [2.7, 0.6] } }],
      fr: { 0: [{ ids: ['C1', 'O', 'Ca', 'Cb', 'H'], m: 59 }], 1: [{ ids: ['C1', 'O', 'H'], m: 31 }, { ids: ['Ca', 'Cb'], m: 28, neutro: 1 }] } },
    { id: 'co', gruppo: 'ms', titolo: ['Perdita di CO da uno ione acilio', 'Loss of CO from an acylium ion'], eq: 'C₃H₇–C≡O⁺ 71 → C₃H₇⁺ 43 + CO', cond: ['EI · dal butanoato di metile dopo la perdita di •OCH₃', 'EI · from methyl butanoate after loss of •OCH₃'],
      nota: ['Lo ione acilio si forma per scissione α accanto al C=O e poi perde 28 (CO). Il propilcatione primario si traspone subito a isopropilcatione, più stabile.', 'The acylium ion forms by α-cleavage next to C=O and then loses 28 (CO). The primary propyl cation rearranges at once to the more stable isopropyl cation.'],
      atomi: { Cq: ['C', 3, 0, 0, -2.4, 0.3, 's'], Cp: ['C', 2, 0, 0, -1.5, -0.2], Ca: ['C', 2, 0, 0, -0.6, 0.3], C1: ['C', 0, 0, 0, 0.4, 0, 'v'], O: ['O', 0, 1, 0, 1.5, 0] },
      legami: [['Cq', 'Cp', 1], ['Cp', 'Ca', 1], ['Ca', 'C1', 1], ['C1', 'O', 3]],
      passi: [{ t: ['La coppia del legame C–C resta sul carbonio: esce monossido di carbonio', 'The C–C bond pair stays on carbon: carbon monoxide leaves'], frecce: [{ da: ['Ca', 'C1'], a: 'C1' }], pos: { C1: [1.5, 0], O: [2.6, 0] } }],
      fr: { 0: [{ ids: ['Cq', 'Cp', 'Ca', 'C1', 'O'], m: 71 }], 1: [{ ids: ['Cq', 'Cp', 'Ca'], m: 43 }, { ids: ['C1', 'O'], m: 28, neutro: 1 }] } }
  ];

  /* ═══ 3. DISEGNO ══════════════════════════════════════════════════════════ */
  function liscio(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function mischia(a, b, f) { return a + (b - a) * f; }
  function riquadro(M) { if (M._riq) return M._riq; var r = [1e9, 1e9, -1e9, -1e9]; stati(M).forEach(function (s, i) { Object.keys(s.at).forEach(function (k) { var a = s.at[k]; if (a.da > i + 1) return; r[0] = Math.min(r[0], a.x); r[1] = Math.min(r[1], a.y); r[2] = Math.max(r[2], a.x); r[3] = Math.max(r[3], a.y); }); }); return (M._riq = r); }

  /** disegna il meccanismo alla posizione p (0 = inizio, 1 = fine del primo passo, …) */
  function disegna(cv, M, p) {
    var P = F.pennello(cv), q = P.q, W = P.W, H = P.H, S = stati(M), n = M.passi.length; p = Math.max(0, Math.min(n, p));
    var i = Math.min(n - 1, Math.floor(p)), f = p - i; if (p >= n) { i = n - 1; f = 1; }
    var passo = M.passi[i], A = S[i], B = S[i + 1];
    var cresce = liscio(f / 0.36), g = passo.ts ? (f < 0.62 ? 0.5 * liscio((f - 0.38) / 0.2) : 0.5 + 0.5 * liscio((f - 0.68) / 0.2)) : liscio((f - 0.42) / 0.42);
    var R = riquadro(M), mX = 0.95, mY = 0.8, sc = Math.min((W - 8) / (R[2] - R[0] + 2 * mX), (H - 66) / (R[3] - R[1] + 2 * mY), 78), ox = W / 2 - (R[0] + R[2]) / 2 * sc, oy = 44 + (H - 66) / 2 - (R[1] + R[3]) / 2 * sc;
    var pos = {}, vis = {}; Object.keys(A.at).forEach(function (k) { var a = A.at[k], b = B.at[k]; pos[k] = [ox + mischia(a.x, b.x, g) * sc, oy + mischia(a.y, b.y, g) * sc]; vis[k] = a.da <= i ? 1 : a.da === i + 1 ? liscio((f - 0.8) / 0.2) : 0; });
    var cor = Math.max(11, Math.min(19, sc * 0.33));
    function scritta(k) { var a = A.at[k], s = g < 0.5 ? A : B; if (a.el !== 'C') return true; if (a.l) return a.l === 'v' || ordini(s, k) < 0.6; return ordini(s, k) < 0.6; }
    /* legami */
    var tutti = {}; Object.keys(A.leg).concat(Object.keys(B.leg)).forEach(function (k) { tutti[k] = 1; });
    Object.keys(tutti).forEach(function (k) {
      var pp = k.split('|'), a = pos[pp[0]], b = pos[pp[1]], v = Math.min(vis[pp[0]], vis[pp[1]]); if (v <= 0) return;
      var o1 = A.leg[k] || 0, o2 = B.leg[k] || 0, o = mischia(o1, o2, g), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      var ta = scritta(pp[0]) ? cor * 0.72 : 0, tb = scritta(pp[1]) ? cor * 0.72 : 0; if (L < ta + tb + 2) return;
      var x1 = a[0] + ux * ta, y1 = a[1] + uy * ta, x2 = b[0] - ux * tb, y2 = b[1] - uy * tb, cambia = Math.abs(o1 - o2) > 0.01 && g > 0.02 && g < 0.98;
      function linea(s, al, tr, c) { q.globalAlpha = al * v; q.setLineDash(tr ? [4, 4] : []); q.strokeStyle = c || '#dbe6f2'; q.lineWidth = Math.max(1.6, sc * 0.045); q.beginPath(); var m = s ? sc * 0.09 : 0; q.moveTo(x1 - uy * s + ux * m, y1 + ux * s + uy * m); q.lineTo(x2 - uy * s - ux * m, y2 + ux * s - uy * m); q.stroke(); q.setLineDash([]); q.globalAlpha = 1; }
      var sigma = Math.min(1, o), pi1 = Math.max(0, Math.min(1, o - 1)), pi2 = Math.max(0, Math.min(1, o - 2)), d = sc * 0.13;
      if (sigma > 0.02) linea(0, Math.max(0.25, sigma), sigma < 0.98, cambia ? '#ffd24a' : null);
      if (pi1 > 0.02) { /* il secondo tratto va verso l'interno dell'anello, se c'è */
        var cx = 0, cy = 0, nn = 0; Object.keys(tutti).forEach(function (j) { var w = j.split('|'); if (j !== k && (w.indexOf(pp[0]) >= 0 || w.indexOf(pp[1]) >= 0)) w.forEach(function (z) { if (z !== pp[0] && z !== pp[1]) { cx += pos[z][0]; cy += pos[z][1]; nn++; } }); });
        var lato = nn ? ((cx / nn - (a[0] + b[0]) / 2) * -uy + (cy / nn - (a[1] + b[1]) / 2) * ux >= 0 ? 1 : -1) : 1; linea(lato * d, Math.max(0.25, pi1), pi1 < 0.98, cambia ? '#ffd24a' : null); if (pi2 > 0.02) linea(-lato * d, Math.max(0.25, pi2), pi2 < 0.98);
      }
    });
    /* atomi, doppietti, elettroni spaiati, cariche */
    var stato = g < 0.5 ? A : B, libere = {};
    q.textBaseline = 'middle';
    Object.keys(A.at).forEach(function (k) {
      if (vis[k] <= 0) return; var a = stato.at[k], c = pos[k], occ = []; q.globalAlpha = vis[k];
      Object.keys(stato.leg).forEach(function (j) { var w = j.split('|'); if (w[0] === k || w[1] === k) { var z = pos[w[0] === k ? w[1] : w[0]]; occ.push(Math.atan2(z[1] - c[1], z[0] - c[0])); } });
      if (scritta(k)) {
        q.font = '700 ' + cor + 'px system-ui,sans-serif'; q.fillStyle = COL[a.el] || '#fff'; q.textAlign = 'center'; q.fillText(a.el, c[0], c[1] + 1); var wE = q.measureText(a.el).width / 2;
        if (a.h) { var sx = a.l === 's'; q.fillStyle = COL.H; q.textAlign = sx ? 'right' : 'left'; var tx = 'H' + (a.h > 1 ? '₂₃₄'.charAt(a.h - 2) : ''); q.fillText(tx, c[0] + (sx ? -wE - 1 : wE + 1), c[1] + 1); occ.push(sx ? PI : 0); }
      }
      function posto() { var best = 0, bv = -1; for (var z = 0; z < 16; z++) { var an = -PI / 2 + z * PI / 8, m = 9; occ.forEach(function (o) { var d = Math.abs(Math.atan2(Math.sin(an - o), Math.cos(an - o))); m = Math.min(m, d); }); if (m > bv + 1e-6) { bv = m; best = an; } } occ.push(best); return best; }
      var rr = scritta(k) ? cor * 0.78 : sc * 0.2, e, an2; libere[k] = -PI / 2;
      for (e = 0; e < a.lp; e++) { an2 = posto(); if (!e) libere[k] = an2; q.fillStyle = '#9fe7ff'; [-1, 1].forEach(function (s) { q.beginPath(); q.arc(c[0] + Math.cos(an2) * rr - Math.sin(an2) * s * 2.9, c[1] + Math.sin(an2) * rr + Math.cos(an2) * s * 2.9, 1.7, 0, 7); q.fill(); }); }
      for (e = 0; e < a.rad; e++) { an2 = posto(); libere[k] = an2; q.fillStyle = '#ffd24a'; q.beginPath(); q.arc(c[0] + Math.cos(an2) * rr, c[1] + Math.sin(an2) * rr, 2.9, 0, 7); q.fill(); }
      var cA = Math.round(carica(A, k)), cB = Math.round(carica(B, k)), ch = g < 0.5 ? cA : cB;
      if (passo.ts && cA !== cB && g > 0.02 && g < 0.98) { an2 = posto(); q.fillStyle = cA + cB > 0 ? '#ff9ecb' : '#a5f3c0'; q.font = '800 ' + Math.max(12, cor * 0.8) + 'px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText(cA + cB > 0 ? 'δ+' : 'δ−', c[0] + Math.cos(an2) * (rr + 11), c[1] + Math.sin(an2) * (rr + 11)); }
      else if (ch) { an2 = posto(); var X = c[0] + Math.cos(an2) * (rr + 8), Y = c[1] + Math.sin(an2) * (rr + 8); q.strokeStyle = q.fillStyle = ch > 0 ? '#ff9ecb' : '#a5f3c0'; q.lineWidth = 1.3; q.beginPath(); q.arc(X, Y, 6.2, 0, 7); q.stroke(); q.font = '800 11px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText((Math.abs(ch) > 1 ? Math.abs(ch) : '') + (ch > 0 ? '+' : '−'), X, Y + 0.5); }
      q.globalAlpha = 1;
    });
    /* le frecce */
    var trasp = f < 0.42 ? 1 : 1 - liscio((f - 0.42) / 0.14);
    if (f > 0.01 && trasp > 0) (passo.frecce || []).forEach(function (fr) {
      var da, a, c1; if (Array.isArray(fr.da)) da = [(pos[fr.da[0]][0] + pos[fr.da[1]][0]) / 2, (pos[fr.da[0]][1] + pos[fr.da[1]][1]) / 2]; else { var an = libere[fr.da]; da = [pos[fr.da][0] + Math.cos(an) * cor, pos[fr.da][1] + Math.sin(an) * cor]; }
      if (Array.isArray(fr.a)) { if (A.leg[chiave(fr.a[0], fr.a[1])]) a = [(pos[fr.a[0]][0] + pos[fr.a[1]][0]) / 2, (pos[fr.a[0]][1] + pos[fr.a[1]][1]) / 2]; else { var z = pos[fr.a[1]], w = pos[fr.a[0]], l = Math.hypot(z[0] - w[0], z[1] - w[1]) || 1; a = [z[0] - (z[0] - w[0]) / l * cor * 0.9, z[1] - (z[1] - w[1]) / l * cor * 0.9]; } } else a = [pos[fr.a][0], pos[fr.a][1]];
      if (!Array.isArray(fr.a)) { var l2 = Math.hypot(a[0] - da[0], a[1] - da[1]) || 1; a = [a[0] - (a[0] - da[0]) / l2 * cor * 0.75, a[1] - (a[1] - da[1]) / l2 * cor * 0.75]; }
      var dx = a[0] - da[0], dy = a[1] - da[1], d = Math.hypot(dx, dy) || 1, b = (fr.c || 1) * (d * 0.3 + sc * 0.28); c1 = [(da[0] + a[0]) / 2 + dy / d * b, (da[1] + a[1]) / 2 - dx / d * b];
      q.globalAlpha = trasp; q.strokeStyle = q.fillStyle = '#ffd24a'; q.lineWidth = 2.1; q.beginPath(); q.moveTo(da[0], da[1]); var X, Y, Xp, Yp; for (var u = 0; u <= 24; u++) { var s = u / 24 * cresce; Xp = X; Yp = Y; X = (1 - s) * (1 - s) * da[0] + 2 * (1 - s) * s * c1[0] + s * s * a[0]; Y = (1 - s) * (1 - s) * da[1] + 2 * (1 - s) * s * c1[1] + s * s * a[1]; q.lineTo(X, Y); } q.stroke();
      if (cresce > 0.15) { var an3 = Math.atan2(Y - Yp, X - Xp), L2 = 9; q.beginPath(); q.moveTo(X, Y); q.lineTo(X - L2 * Math.cos(an3 - 0.5), Y - L2 * Math.sin(an3 - 0.5)); if (fr.m) q.lineTo(X - L2 * 0.55 * Math.cos(an3), Y - L2 * 0.55 * Math.sin(an3)); else q.lineTo(X - L2 * Math.cos(an3 + 0.5), Y - L2 * Math.sin(an3 + 0.5)); q.closePath(); q.fill(); }
      q.globalAlpha = 1;
    });
    /* stato di transizione */
    if (passo.ts) { var v2 = Math.min(liscio((f - 0.46) / 0.1), 1 - liscio((f - 0.7) / 0.1)); if (v2 > 0) { var xs = [], ys = []; Object.keys(passo.pos || {}).concat([].concat.apply([], passo.frecce.map(function (z) { return [].concat(z.da, z.a); }))).forEach(function (k) { xs.push(pos[k][0]); ys.push(pos[k][1]); }); var l0 = Math.max(6, Math.min.apply(null, xs) - 26), l1 = Math.min(W - 16, Math.max.apply(null, xs) + 26), y0 = Math.max(34, Math.min.apply(null, ys) - 24), y1 = Math.min(H - 30, Math.max.apply(null, ys) + 24); q.globalAlpha = v2; q.strokeStyle = '#f5c451'; q.lineWidth = 2; q.beginPath(); q.moveTo(l0 + 9, y0); q.lineTo(l0, y0); q.lineTo(l0, y1); q.lineTo(l0 + 9, y1); q.moveTo(l1 - 9, y0); q.lineTo(l1, y0); q.lineTo(l1, y1); q.lineTo(l1 - 9, y1); q.stroke(); q.fillStyle = '#f5c451'; q.font = '800 17px system-ui,sans-serif'; q.textAlign = 'left'; q.fillText('‡', l1 + 3, y0 + 6); q.globalAlpha = 1; } }
    /* etichette dei frammenti */
    var qs = f > 0.9 ? i + 1 : f < 0.05 ? i : -1; if (qs >= 0 && M.fr && M.fr[qs]) M.fr[qs].forEach(function (fr) { var x = 0, y = -1e9; fr.ids.forEach(function (k) { x += pos[k][0]; y = Math.max(y, pos[k][1]); }); q.font = '700 12px system-ui,sans-serif'; q.textAlign = 'center'; q.fillStyle = fr.neutro ? '#8fa3b8' : '#7ee787'; q.fillText(fr.et ? tt(fr.et) + fr.m : (fr.neutro ? t('neutro, ', 'neutral, ') + fr.m : 'm/z ' + fr.m), Math.max(46, Math.min(W - 46, x / fr.ids.length)), Math.min(H - 12, y + cor * 1.7)); });
    /* titolo del passo */
    q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.fillStyle = '#eaf2fb'; q.font = '700 14px system-ui,sans-serif'; var righe = [''], par = tt(passo.t).split(' '); par.forEach(function (w) { var u = righe[righe.length - 1], z = u ? u + ' ' + w : w; if (u && q.measureText(z).width > W - 20) righe.push(w); else righe[righe.length - 1] = z; }); righe.forEach(function (z, j) { q.fillText(z, W / 2, 20 + j * 17); });
  }

  /* ═══ 4. SCHEDA ═══════════════════════════════════════════════════════════ */
  function scheda(gruppo) {
    return function (div) {
      var L = MECC.filter(function (m) { return !gruppo || m.gruppo === gruppo; }), M = L[0], p = 0, va = true, cv, cP, info, A;
      var nt = F.el('div', { 'class': 'bsiFX-nota' }); nt.innerHTML = t('Le frecce mostrano dove vanno gli <b>elettroni</b>: intera = due elettroni, a un barbiglio = uno. Gli stati successivi sono <b>calcolati</b> dalle frecce, cariche comprese. Posizioni e tempi sono schematici.', 'Arrows show where the <b>electrons</b> go: full = two electrons, fishhook = one. Later states are <b>computed</b> from the arrows, charges included. Positions and timing are schematic.'); div.appendChild(nt);
      F.scelta(div, ['Meccanismo', 'Mechanism'], L.map(function (m) { return [m.id, m.titolo]; }), M.id, function (v) { M = L.filter(function (m) { return m.id === v; })[0]; p = 0; va = true; prep(); if (A) A.riprendi(); });
      cv = F.tela(div, (globale.innerWidth || 400) < 700 ? 0.92 : 0.56); cv.style.cursor = 'pointer'; cv.setAttribute('aria-label', t('Meccanismo animato con frecce elettroniche', 'Animated mechanism with electron arrows'));
      var box = F.el('div'), barra = F.el('div'); div.appendChild(box); div.appendChild(barra);
      F.bottone(barra, ['⏮ Passo indietro', '⏮ Previous step'], function () { va = false; p = Math.max(0, Math.ceil(p - 1.001)); segna(); });
      F.bottone(barra, ['Passo avanti ⏭', 'Next step ⏭'], function () { va = false; p = Math.min(M.passi.length, Math.floor(p + 1.001)); segna(); });
      F.bottone(barra, ['▶ Dall\'inizio', '▶ From the start'], function () { p = 0; va = true; if (A) A.riprendi(); });
      info = F.el('div', { 'class': 'bsiFX-nota' }); div.appendChild(info);
      function segna() { if (cP) { cP.value = p; var b = cP.parentNode.querySelector('b'); if (b) b.textContent = p.toFixed(1) + ' / ' + M.passi.length; } disegna(cv, M, p); }
      function prep() { box.innerHTML = ''; cP = F.cursore(box, ['Avanzamento', 'Progress'], 0, M.passi.length, 0.01, p, function (v) { va = false; p = v; disegna(cv, M, p); }, function (v) { return v.toFixed(1) + ' / ' + M.passi.length; }); info.innerHTML = '<b>' + M.eq + '</b><br>' + tt(M.cond) + '<br>' + tt(M.nota); segna(); }
      A = F.anima(cv, function (dt) { if (va) { p += dt * 0.27; if (p >= M.passi.length + 0.35) p = 0; segna(); } return true; }, { ricomincia: function () { p = 0; va = true; } });
      F.alRidimensiona(function () { disegna(cv, M, p); }); prep();
      div._vivi = { vai: function (id, x) { M = L.filter(function (m) { return m.id === id; })[0] || M; p = x || 0; va = false; prep(); } };
    };
  }

  globale.BSIMeccanismiVivi = { MECC: MECC, stati: stati, carica: carica, elettroni: elettroni, massa: massa, ordini: ordini, disegna: disegna, scheda: scheda };
})(typeof window !== 'undefined' ? window : globalThis);
