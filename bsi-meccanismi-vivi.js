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
    { id: 'sn1', gruppo: 'org', titolo: ['SN1: il bromuro terziario passa per il carbocatione', 'SN1: the tertiary bromide goes through the carbocation'], eq: '(CH₃)₃CBr + 2 H₂O → (CH₃)₃COH + H₃O⁺ + Br⁻', cond: ['solvente polare protico (acqua/etanolo o acqua/acetone)', 'polar protic solvent (water/ethanol or water/acetone)'],
    nota: ['Il primo stadio è lento e non coinvolge il nucleofilo: v = k[RBr]. Il carbocatione è piano, quindi l\'acqua può entrare da entrambe le facce; con un carbonio stereogenico si osserva racemizzazione, spesso non completa. L\'E1 compete e dà un po\' di 2-metilpropene.', 'The first step is slow and does not involve the nucleophile: rate = k[RBr]. The carbocation is planar, so water can enter from both faces; with a stereogenic carbon racemisation is seen, often incomplete. E1 competes and gives some 2-methylpropene.'],
    atomi: { C: ['C', 0, 0, 0, 0, 0], M1: ['C', 3, 0, 0, -0.35, -1], M2: ['C', 3, 0, 0, -1, 0.1, 's'], M3: ['C', 3, 0, 0, -0.2, 1], Br: ['Br', 0, 3, 0, 1.3, -0.1], O1: ['O', 1, 2, 0, 2.5, 1.4, '', 1], H1: ['H', 0, 0, 0, 1.8, 2, '', 1], O2: ['O', 2, 2, 0, 3.6, 2.1, '', 2] },
    legami: [['C', 'M1', 1], ['C', 'M2', 1], ['C', 'M3', 1], ['C', 'Br', 1], ['O1', 'H1', 1]],
    passi: [
      { t: ['1 · Stadio lento: il legame C–Br si rompe e nasce il carbocatione', '1 · Slow step: the C–Br bond breaks and the carbocation forms'], ts: 1, frecce: [{ da: ['C', 'Br'], a: 'Br' }], pos: { Br: [2.9, -1], M1: [0.5, -0.9], M3: [0.45, 0.95] } },
      { t: ['2 · L\'acqua attacca il carbocatione: ione ossonio', '2 · Water attacks the carbocation: oxonium ion'], ts: 1, frecce: [{ da: 'O1', a: ['O1', 'C'] }], pos: { O1: [1.35, 0.15], H1: [1.65, 1.05], M1: [-0.3, -1], M3: [-0.25, 1] } },
      { t: ['3 · Un\'altra acqua prende il protone: alcol terz-butilico', '3 · Another water takes the proton: tert-butyl alcohol'], ts: 1, frecce: [{ da: 'O2', a: ['O2', 'H1'] }, { da: ['O1', 'H1'], a: 'O1' }], pos: { H1: [2.75, 1.85], O2: [3.65, 2.1] } }],
    fr: { 3: [{ ids: ['C', 'M1', 'M2', 'M3', 'O1'], et: ['2-metilpropan-2-olo, M = ', '2-methylpropan-2-ol, M = '], m: 74 }] } },

  { id: 'fischer', gruppo: 'org', titolo: ['Esterificazione di Fischer', 'Fischer esterification'], eq: 'CH₃COOH + CH₃OH ⇌ CH₃COOCH₃ + H₂O', cond: ['acido forte catalitico, riflusso', 'catalytic strong acid, reflux'],
    nota: ['Ogni stadio è reversibile: è l\'idrolisi acida dell\'estere letta al contrario. Si spinge verso l\'estere con un eccesso di alcol o togliendo l\'acqua. L\'acido è un catalizzatore: H₃O⁺ torna alla fine. Il trasferimento del protone nel passo 3 avviene in realtà attraverso il solvente.', 'Every step is reversible: it is acid ester hydrolysis read backwards. It is pushed towards the ester with excess alcohol or by removing water. The acid is a catalyst: H₃O⁺ comes back at the end. The proton transfer in step 3 really goes through the solvent.'],
    atomi: { Me: ['C', 3, 0, 0, -r3, 0.5, 's'], C1: ['C', 0, 0, 0, 0, 0], O1: ['O', 0, 2, 0, 0, -1.05], O2: ['O', 1, 2, 0, r3, 0.5], A: ['O', 2, 1, 0, -2.2, -1.9, 's'], Hp: ['H', 0, 0, 0, -1.25, -1.8], Om: ['O', 0, 2, 0, 2.7, -1, '', 1], Mm: ['C', 3, 0, 0, 3.55, -1.5, '', 1], Hm: ['H', 0, 0, 0, 2.8, -0.1, '', 1] },
    legami: [['Me', 'C1', 1], ['C1', 'O1', 2], ['C1', 'O2', 1], ['A', 'Hp', 1], ['Om', 'Mm', 1], ['Om', 'Hm', 1]],
    passi: [
      { t: ['1 · L\'acido protona il carbonile e lo rende più elettrofilo', '1 · The acid protonates the carbonyl and makes it more electrophilic'], ts: 1, frecce: [{ da: 'O1', a: ['O1', 'Hp'] }, { da: ['A', 'Hp'], a: 'A', c: -1 }], pos: { Hp: [-0.75, -1.6], A: [-2.6, -2.1] } },
      { t: ['2 · Il metanolo attacca il carbonio: intermedio tetraedrico', '2 · Methanol attacks the carbon: tetrahedral intermediate'], ts: 1, frecce: [{ da: 'Om', a: ['Om', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { Om: [1.1, -0.2], Mm: [1.95, -0.7], Hm: [1.45, 0.65], O2: [0.1, 1.1], Me: [-1, 0.2] } },
      { t: ['3 · Il protone passa a un OH: diventa un buon gruppo uscente', '3 · The proton moves to an OH: it becomes a good leaving group'], frecce: [{ da: 'O2', a: ['O2', 'Hm'] }, { da: ['Om', 'Hm'], a: 'Om' }], pos: { Hm: [0.2, 2] } },
      { t: ['4 · Esce l\'acqua e si riforma il C=O', '4 · Water leaves and C=O re-forms'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'] }, { da: ['C1', 'O2'], a: 'O2' }], pos: { O2: [1.7, 1.9], Hm: [0.95, 2.35], Om: [r3, 0.5], Mm: [1.75, 0], Me: [-r3, 0.5] } },
      { t: ['5 · L\'acqua riprende il protone: estere, e il catalizzatore è rigenerato', '5 · Water takes the proton back: ester, and the catalyst is regenerated'], frecce: [{ da: 'A', a: ['A', 'Hp'] }, { da: ['O1', 'Hp'], a: 'O1', c: -1 }], pos: { Hp: [-1.7, -1.9] } }],
    fr: { 5: [{ ids: ['Me', 'C1', 'O1', 'Om', 'Mm'], et: ['acetato di metile, M = ', 'methyl acetate, M = '], m: 74 }] } },

  { id: 'fcacil', gruppo: 'org', titolo: ['Acilazione di Friedel–Crafts: acetofenone', 'Friedel–Crafts acylation: acetophenone'], eq: 'C₆H₆ + CH₃COCl → C₆H₅COCH₃ + HCl', cond: ['AlCl₃, almeno 1 equivalente, anidro; poi acqua', 'AlCl₃, at least 1 equivalent, anhydrous; then water'],
    nota: ['AlCl₃ non è disegnato: prende il cloruro e lo porta come AlCl₄⁻, che poi strappa il protone. Lo ione acilio è stabilizzato per risonanza e non si traspone. Il chetone è meno reattivo del benzene e la reazione si ferma alla monosostituzione; lega però l\'AlCl₃, che per questo serve in quantità stechiometrica.', 'AlCl₃ is not drawn: it takes the chloride and carries it as AlCl₄⁻, which later removes the proton. The acylium ion is resonance-stabilised and does not rearrange. The ketone is less reactive than benzene, so the reaction stops at monosubstitution; it binds AlCl₃, however, which is why a stoichiometric amount is needed.'],
    atomi: { C1: ['C', 0, 0, 0, 0, -1], C2: ['C', 1, 0, 0, r3, -0.5], C3: ['C', 1, 0, 0, r3, 0.5], C4: ['C', 1, 0, 0, 0, 1], C5: ['C', 1, 0, 0, -r3, 0.5], C6: ['C', 1, 0, 0, -r3, -0.5], H1: ['H', 0, 0, 0, 0, -1.95], Ca: ['C', 0, 0, 0, 3, -2, 'v'], Oa: ['O', 0, 2, 0, 2.1, -1.5], Me: ['C', 3, 0, 0, 3.9, -1.5], Cl: ['Cl', 0, 3, 0, 3, -3.05] },
    legami: [['C1', 'C2', 2], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C4', 'C5', 1], ['C5', 'C6', 2], ['C6', 'C1', 1], ['C1', 'H1', 1], ['Ca', 'Oa', 2], ['Ca', 'Me', 1], ['Ca', 'Cl', 1]],
    passi: [
      { t: ['1 · Con AlCl₃ il cloruro esce: nasce lo ione acilio', '1 · With AlCl₃ the chloride leaves: the acylium ion forms'], ts: 1, frecce: [{ da: 'Oa', a: ['Ca', 'Oa'] }, { da: ['Ca', 'Cl'], a: 'Cl' }], pos: { Cl: [2.1, -3.7], Me: [3.95, -2.3], Oa: [2, -1.7] } },
      { t: ['2 · L\'anello attacca l\'acilio: complesso σ, aromaticità persa', '2 · The ring attacks the acylium: σ complex, aromaticity lost'], ts: 1, frecce: [{ da: ['C1', 'C2'], a: ['C1', 'Ca'] }, { da: ['Ca', 'Oa'], a: 'Oa' }], pos: { Ca: [0.75, -1.85], Me: [1.75, -1.6], Oa: [0.75, -2.9], H1: [-0.75, -1.75], Cl: [-1.7, -3.1] } },
      { t: ['3 · Il cloruro di AlCl₄⁻ toglie H⁺: l\'anello torna aromatico', '3 · Chloride from AlCl₄⁻ removes H⁺: the ring is aromatic again'], ts: 1, frecce: [{ da: 'Cl', a: ['Cl', 'H1'] }, { da: ['C1', 'H1'], a: ['C1', 'C2'] }], pos: { H1: [-1.9, -2.3], Cl: [-2.75, -2.75], Ca: [0, -2.05], Oa: [-0.6, -2.95], Me: [1, -2.35] } }],
    fr: { 3: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Ca', 'Oa', 'Me'], et: ['acetofenone, M = ', 'acetophenone, M = '], m: 120 }] } },

  { id: 'claisen', gruppo: 'org', titolo: ['Condensazione di Claisen', 'Claisen condensation'], eq: '2 CH₃COOCH₃ + CH₃O⁻ → [CH₃COCHCOOCH₃]⁻ + 2 CH₃OH', cond: ['CH₃ONa, 1 equivalente, anidro; poi H⁺', 'CH₃ONa, 1 equivalent, anhydrous; then H⁺'],
    nota: ['L\'alcossido deve essere lo stesso dell\'estere, altrimenti si transesterifica. I primi tre stadi sono reversibili e poco favorevoli: la reazione va avanti perché l\'ultimo toglie il protone più acido, quello fra i due carbonili. Per questo serve un equivalente di base e l\'estere deve avere almeno due H in α. L\'acido, alla fine, dà il β-chetoestere neutro.', 'The alkoxide must match the ester, otherwise transesterification occurs. The first three steps are reversible and unfavourable: the reaction proceeds because the last one removes the most acidic proton, the one between the two carbonyls. Hence one equivalent of base is needed and the ester must have at least two α-H. Acid, at the end, gives the neutral β-keto ester.'],
    atomi: { B: ['O', 0, 3, 0, -2.1, 2.7], Bm: ['C', 3, 0, 0, -3, 2.4, 's'], H: ['H', 0, 0, 0, -1.35, 1.4], H2: ['H', 0, 0, 0, -0.35, 1.35], Ca: ['C', 1, 0, 0, -r3, 0.5], C1: ['C', 0, 0, 0, -1.73, 0], O1: ['O', 0, 2, 0, -1.73, -1.05], Oe: ['O', 0, 2, 0, -2.6, 0.5], Me: ['C', 3, 0, 0, -3.45, 0, 's'],
      C2: ['C', 0, 0, 0, 2.1, 0, '', 1], O2: ['O', 0, 2, 0, 1.6, -0.95, '', 1], M2: ['C', 3, 0, 0, 3.1, -0.1, '', 1], Of: ['O', 0, 2, 0, 1.75, 1, '', 1], Mf: ['C', 3, 0, 0, 2.6, 1.55, '', 1] },
    legami: [['B', 'Bm', 1], ['Ca', 'H', 1], ['Ca', 'H2', 1], ['Ca', 'C1', 1], ['C1', 'O1', 2], ['C1', 'Oe', 1], ['Oe', 'Me', 1], ['C2', 'O2', 2], ['C2', 'M2', 1], ['C2', 'Of', 1], ['Of', 'Mf', 1]],
    passi: [
      { t: ['1 · Il metossido toglie un H in α: enolato dell\'estere', '1 · Methoxide removes an α-H: ester enolate'], ts: 1, frecce: [{ da: 'B', a: ['B', 'H'] }, { da: ['Ca', 'H'], a: ['Ca', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { H: [-1.75, 2.05], B: [-2.4, 2.75], Bm: [-3.3, 2.4] } },
      { t: ['2 · L\'enolato attacca il carbonile di un secondo estere', '2 · The enolate attacks the carbonyl of a second ester'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'] }, { da: ['Ca', 'C1'], a: ['Ca', 'C2'], c: -1 }, { da: ['C2', 'O2'], a: 'O2' }], pos: { C2: [0.2, 0], O2: [0.2, -1.05], M2: [1.2, -0.3], Of: [0.65, 0.95], Mf: [1.55, 1.35] } },
      { t: ['3 · Il C=O si riforma ed espelle il metossido', '3 · C=O re-forms and expels methoxide'], ts: 1, frecce: [{ da: 'O2', a: ['C2', 'O2'] }, { da: ['C2', 'Of'], a: 'Of' }], pos: { C2: [0, 0], O2: [0, -1.05], M2: [r3, 0.5], Of: [1.4, 2], Mf: [2.3, 2.3] } },
      { t: ['4 · Il metossido toglie l\'H fra i due C=O: è lo stadio che trascina tutto', '4 · Methoxide removes the H between the two C=O: the step that drives it all'], frecce: [{ da: 'Of', a: ['Of', 'H2'] }, { da: ['Ca', 'H2'], a: ['Ca', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { H2: [0.55, 1.75] } }],
    fr: { 4: [{ ids: ['Ca', 'C1', 'O1', 'Oe', 'Me', 'C2', 'O2', 'M2'], et: ['enolato del β-chetoestere, massa ', 'β-keto ester enolate, mass '], m: 115 }] } },

  { id: 'dielsalder', gruppo: 'org', titolo: ['Diels–Alder: butadiene e propenale', 'Diels–Alder: butadiene and propenal'], eq: 'CH₂=CH–CH=CH₂ + CH₂=CH–CHO → cicloes-3-en-1-carbaldeide', cond: ['calore, oppure un acido di Lewis a temperatura più bassa', 'heat, or a Lewis acid at lower temperature'],
    nota: ['Un solo stadio, sei elettroni in cerchio: spariscono tre legami π, nascono due σ e un π. Il diene deve essere s-cis; il gruppo CHO, che attira elettroni, abbassa il LUMO del dienofilo e accelera la reazione. La geometria del dienofilo si conserva nel prodotto. Il verso delle frecce è una convenzione: disegnarle nell\'altro senso è equivalente.', 'A single step, six electrons in a circle: three π bonds disappear, two σ and one π appear. The diene must be s-cis; the electron-withdrawing CHO lowers the dienophile LUMO and speeds up the reaction. The dienophile geometry is retained in the product. The direction of the arrows is a convention: drawing them the other way round is equivalent.'],
    atomi: { C1: ['C', 2, 0, 0, -1.3, -0.1], C2: ['C', 1, 0, 0, -0.7, -1.1], C3: ['C', 1, 0, 0, 0.7, -1.1], C4: ['C', 2, 0, 0, 1.3, -0.1], C5: ['C', 1, 0, 0, 0.6, 2.1], C6: ['C', 2, 0, 0, -0.6, 2.1], Cx: ['C', 1, 0, 0, 1.45, 2.65], Ox: ['O', 0, 2, 0, 2.4, 2.2] },
    legami: [['C1', 'C2', 2], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C5', 'C6', 2], ['C5', 'Cx', 1], ['Cx', 'Ox', 2]],
    passi: [{ t: ['Cicloaddizione [4+2]: tutto insieme, senza intermedi', '[4+2] cycloaddition: all at once, no intermediates'], ts: 1, frecce: [{ da: ['C1', 'C2'], a: ['C2', 'C3'] }, { da: ['C3', 'C4'], a: ['C4', 'C5'] }, { da: ['C5', 'C6'], a: ['C6', 'C1'] }], pos: { C1: [-1, 0], C2: [-0.5, -r3], C3: [0.5, -r3], C4: [1, 0], C5: [0.5, r3], C6: [-0.5, r3], Cx: [1.2, 1.65], Ox: [2.2, 1.45] } }],
    fr: { 1: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Cx', 'Ox'], et: ['cicloes-3-en-1-carbaldeide, M = ', 'cyclohex-3-ene-1-carbaldehyde, M = '], m: 110 }] } },

  { id: 'snar', gruppo: 'org', titolo: ['SNAr: il complesso di Meisenheimer', 'SNAr: the Meisenheimer complex'], eq: 'p-FC₆H₄NO₂ + CH₃O⁻ → p-CH₃OC₆H₄NO₂ + F⁻', cond: ['CH₃ONa in metanolo o in solvente polare aprotico, calore', 'CH₃ONa in methanol or a polar aprotic solvent, heat'],
    nota: ['Il nitro in para (o in orto) accoglie la carica negativa dell\'intermedio; in meta non può farlo. Il fluoruro è il miglior gruppo uscente perché lo stadio lento è l\'attacco, non l\'uscita. Con anelli poco attivati la sostituzione può essere concertata, senza un vero intermedio.', 'The para (or ortho) nitro group accepts the negative charge of the intermediate; in meta it cannot. Fluoride is the best leaving group because the slow step is the attack, not the departure. With weakly activated rings the substitution can be concerted, without a true intermediate.'],
    atomi: { C1: ['C', 0, 0, 0, 0, -1], C2: ['C', 1, 0, 0, r3, -0.5], C3: ['C', 1, 0, 0, r3, 0.5], C4: ['C', 0, 0, 0, 0, 1], C5: ['C', 1, 0, 0, -r3, 0.5], C6: ['C', 1, 0, 0, -r3, -0.5], F: ['F', 0, 3, 0, 0, -2.05], Nu: ['O', 0, 3, 0, -2.2, -2.3], Nm: ['C', 3, 0, 0, -3.1, -1.9, 's'], N: ['N', 0, 0, 0, 0, 2.05], Oa: ['O', 0, 2, 0, 0.9, 2.55], Ob: ['O', 0, 3, 0, -0.9, 2.55] },
    legami: [['C1', 'C2', 2], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C4', 'C5', 1], ['C5', 'C6', 2], ['C6', 'C1', 1], ['C1', 'F', 1], ['Nu', 'Nm', 1], ['C4', 'N', 1], ['N', 'Oa', 2], ['N', 'Ob', 1]],
    passi: [
      { t: ['1 · Attacco sul carbonio del fluoro: la carica arriva fino al nitro', '1 · Attack at the carbon bearing fluorine: the charge reaches the nitro group'], ts: 1, frecce: [{ da: 'Nu', a: ['Nu', 'C1'] }, { da: ['C1', 'C2'], a: ['C2', 'C3'], c: -1 }, { da: ['C3', 'C4'], a: ['C4', 'N'], c: -1 }, { da: ['N', 'Oa'], a: 'Oa', c: -1 }], pos: { Nu: [-0.75, -1.85], Nm: [-1.7, -2.15], F: [0.75, -1.85] } },
      { t: ['2 · Esce il fluoruro e l\'anello torna aromatico', '2 · Fluoride leaves and the ring is aromatic again'], ts: 1, frecce: [{ da: 'Oa', a: ['N', 'Oa'] }, { da: ['C4', 'N'], a: ['C3', 'C4'] }, { da: ['C2', 'C3'], a: ['C1', 'C2'] }, { da: ['C1', 'F'], a: 'F', c: -1 }], pos: { F: [2.3, -2.4], Nu: [0, -2.05], Nm: [-0.9, -2.55] } }],
    fr: { 2: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Nu', 'Nm', 'N', 'Oa', 'Ob'], et: ['4-nitroanisolo, M = ', '4-nitroanisole, M = '], m: 153 }] } },

  { id: 'cannizzaro', gruppo: 'org', titolo: ['Reazione di Cannizzaro: la formaldeide', 'Cannizzaro reaction: formaldehyde'], eq: '2 HCHO + HO⁻ → HCOO⁻ + CH₃OH', cond: ['NaOH concentrata; aldeide senza H in α', 'concentrated NaOH; aldehyde without α-H'],
    nota: ['Un\'aldeide si ossida e l\'altra si riduce: l\'idruro passa direttamente da un carbonio all\'altro. Serve che manchi l\'H in α, altrimenti vince l\'aldolica. La benzaldeide fa lo stesso e dà benzoato e alcol benzilico. In base molto concentrata può cedere l\'idruro anche il dianione, e la velocità dipende allora da [HO⁻]².', 'One aldehyde is oxidised and the other reduced: hydride passes directly from one carbon to the other. There must be no α-H, otherwise the aldol wins. Benzaldehyde does the same and gives benzoate and benzyl alcohol. In very concentrated base the dianion can also deliver the hydride, and the rate then depends on [HO⁻]².'],
    atomi: { C1: ['C', 1, 0, 0, 0, 0, 's'], O1: ['O', 0, 2, 0, 0, -1.05], Hd: ['H', 0, 0, 0, 0.8, 0.5], N: ['O', 0, 3, 0, -1.7, 1.7], H: ['H', 0, 0, 0, -1.1, 2.4], C2: ['C', 2, 0, 0, 3, 0.4, '', 1], O2: ['O', 0, 2, 0, 2.25, 1.15, '', 1] },
    legami: [['C1', 'O1', 2], ['C1', 'Hd', 1], ['N', 'H', 1], ['C2', 'O2', 2]],
    passi: [
      { t: ['1 · HO⁻ si somma a una prima aldeide', '1 · HO⁻ adds to a first aldehyde'], ts: 1, frecce: [{ da: 'N', a: ['N', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { N: [-0.15, 1.05], H: [0.55, 1.65], Hd: [0.95, 0.1] } },
      { t: ['2 · L\'idruro passa alla seconda aldeide', '2 · Hydride passes to the second aldehyde'], ts: 1, frecce: [{ da: 'O1', a: ['C1', 'O1'] }, { da: ['C1', 'Hd'], a: ['Hd', 'C2'] }, { da: ['C2', 'O2'], a: 'O2' }], pos: { C2: [2.9, 0.4], Hd: [2, 0.05], O2: [2.35, 1.35] } },
      { t: ['3 · Il protone va all\'alcossido: formiato e metanolo', '3 · The proton goes to the alkoxide: formate and methanol'], frecce: [{ da: 'O2', a: ['O2', 'H'] }, { da: ['N', 'H'], a: 'N' }], pos: { H: [1.5, 1.75] } }],
    fr: { 3: [{ ids: ['C1', 'O1', 'N'], et: ['formiato, massa ', 'formate, mass '], m: 45 }, { ids: ['C2', 'O2', 'Hd', 'H'], et: ['metanolo, M = ', 'methanol, M = '], m: 32 }] } },

  { id: 'aspirina', gruppo: 'org', titolo: ['Sintesi dell\'aspirina', 'Aspirin synthesis'], eq: 'HOC₆H₄COOH + (CH₃CO)₂O → CH₃COOC₆H₄COOH + CH₃COOH', cond: ['anidride acetica in eccesso, H₂SO₄ o H₃PO₄ in tracce, scaldando', 'excess acetic anhydride, traces of H₂SO₄ or H₃PO₄, heating'],
    nota: ['Si parte dall\'anidride già protonata dal catalizzatore. Reagisce l\'OH fenolico, non il carbossile. Non è un\'esterificazione di Fischer: il gruppo uscente è l\'acido acetico e non si forma acqua, quindi l\'equilibrio è molto favorevole. Il protone torna in circolo sull\'acido acetico. Nel passo 2 lo scambio passa in realtà dal solvente.', 'We start from the anhydride already protonated by the catalyst. The phenolic OH reacts, not the carboxyl. It is not a Fischer esterification: the leaving group is acetic acid and no water forms, so the equilibrium is very favourable. The proton goes back into circulation on acetic acid. In step 2 the exchange really goes through the solvent.'],
    atomi: { C1: ['C', 0, 0, 0, 0, -1], C2: ['C', 0, 0, 0, r3, -0.5], C3: ['C', 1, 0, 0, r3, 0.5], C4: ['C', 1, 0, 0, 0, 1], C5: ['C', 1, 0, 0, -r3, 0.5], C6: ['C', 1, 0, 0, -r3, -0.5], Op: ['O', 0, 2, 0, 0, -2.05], Hf: ['H', 0, 0, 0, 0.5, -2.95], K: ['C', 0, 0, 0, 1.75, -1], Ka: ['O', 0, 2, 0, 1.8, -2.05], Kb: ['O', 1, 2, 0, 2.65, -0.5],
      C7: ['C', 0, 0, 0, -2.5, -2.6], O7: ['O', 0, 1, 0, -3.5, -2.3], Hp: ['H', 0, 0, 0, -3.95, -1.5], M7: ['C', 3, 0, 0, -1.95, -1.65], Ol: ['O', 0, 2, 0, -2.6, -3.65], C8: ['C', 0, 0, 0, -3.6, -4.05], O8: ['O', 0, 2, 0, -4.4, -3.4], M8: ['C', 3, 0, 0, -3.85, -5] },
    legami: [['C1', 'C2', 2], ['C2', 'C3', 1], ['C3', 'C4', 2], ['C4', 'C5', 1], ['C5', 'C6', 2], ['C6', 'C1', 1], ['C1', 'Op', 1], ['Op', 'Hf', 1], ['C2', 'K', 1], ['K', 'Ka', 2], ['K', 'Kb', 1], ['C7', 'O7', 2], ['O7', 'Hp', 1], ['C7', 'M7', 1], ['C7', 'Ol', 1], ['Ol', 'C8', 1], ['C8', 'O8', 2], ['C8', 'M8', 1]],
    passi: [
      { t: ['1 · L\'OH fenolico attacca il carbonile attivato dell\'anidride', '1 · The phenolic OH attacks the activated anhydride carbonyl'], ts: 1, frecce: [{ da: 'Op', a: ['Op', 'C7'] }, { da: ['C7', 'O7'], a: 'O7' }], pos: { C7: [-1.15, -2.55], O7: [-2.2, -2.35], Hp: [-2.7, -1.6], M7: [-1.55, -1.6], Ol: [-1.3, -3.6], Hf: [0.1, -3.05], C8: [-2.3, -4], O8: [-3.1, -3.4], M8: [-2.55, -4.95] } },
      { t: ['2 · Il protone passa sull\'ossigeno che deve uscire', '2 · The proton moves to the oxygen that has to leave'], frecce: [{ da: 'Ol', a: ['Ol', 'Hf'] }, { da: ['Op', 'Hf'], a: 'Op' }], pos: { Hf: [-0.45, -4.05] } },
      { t: ['3 · Si riforma il C=O ed esce acido acetico', '3 · C=O re-forms and acetic acid leaves'], ts: 1, frecce: [{ da: 'O7', a: ['C7', 'O7'] }, { da: ['C7', 'Ol'], a: 'Ol' }], pos: { C7: [-0.95, -2.5], O7: [-1.95, -2.75], Hp: [-2.65, -2.1], M7: [-1.4, -1.65], Ol: [-1.9, -4.2], Hf: [-1.05, -4.5], C8: [-2.85, -4.5], O8: [-3.6, -3.8], M8: [-3.15, -5.4] } },
      { t: ['4 · Il protone torna in circolo: acido acetilsalicilico', '4 · The proton goes back into circulation: acetylsalicylic acid'], frecce: [{ da: 'O8', a: ['O8', 'Hp'] }, { da: ['O7', 'Hp'], a: 'O7' }], pos: { Hp: [-3.5, -2.9] } }],
    fr: { 4: [{ ids: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'Op', 'K', 'Ka', 'Kb', 'C7', 'O7', 'M7'], et: ['acido acetilsalicilico, M = ', 'acetylsalicylic acid, M = '], m: 180 }] } },

  { id: 'enammina', gruppo: 'org', titolo: ['Formazione di un\'enammina', 'Formation of an enamine'], eq: '(CH₃)₂C=O + (CH₃)₂NH → CH₂=C(CH₃)N(CH₃)₂ + H₂O', cond: ['ammina secondaria, acido in tracce; si toglie l\'acqua (Dean–Stark o setacci)', 'secondary amine, trace of acid; water is removed (Dean–Stark or sieves)'],
    nota: ['Con un\'ammina primaria ci si ferma all\'immina; con una secondaria l\'azoto dello ione imminio non ha più H da perdere e il protone parte dal carbonio in α. Ogni stadio è reversibile. In laboratorio si usano di solito ammine cicliche, come pirrolidina o morfolina; qui la dimetilammina rende il disegno più leggibile.', 'With a primary amine the reaction stops at the imine; with a secondary one the iminium nitrogen has no H left to lose, so the proton leaves from the α carbon. Every step is reversible. In the laboratory cyclic amines such as pyrrolidine or morpholine are usually used; dimethylamine keeps the drawing readable here.'],
    atomi: { C1: ['C', 0, 0, 0, 0, 0], O1: ['O', 0, 2, 0, 0, -1.05], Cm: ['C', 3, 0, 0, -r3, 0.5, 's'], Ca: ['C', 2, 0, 0, r3, 0.5], Hx: ['H', 0, 0, 0, 1.6, 1.1], N: ['N', 0, 1, 0, 2.5, -1.7], Hn: ['H', 0, 0, 0, 2, -2.45], Ma: ['C', 3, 0, 0, 3.4, -2.1], Mb: ['C', 3, 0, 0, 3.05, -0.8],
      A: ['O', 2, 1, 0, -3.2, -2, 's', 2], Ha: ['H', 0, 0, 0, -2.3, -1.75, '', 2], B: ['O', 2, 2, 0, 3.4, 1.7, '', 4] },
    legami: [['C1', 'O1', 2], ['C1', 'Cm', 1], ['C1', 'Ca', 1], ['Ca', 'Hx', 1], ['N', 'Hn', 1], ['N', 'Ma', 1], ['N', 'Mb', 1], ['A', 'Ha', 1]],
    passi: [
      { t: ['1 · L\'ammina attacca il carbonile', '1 · The amine attacks the carbonyl'], ts: 1, frecce: [{ da: 'N', a: ['N', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { O1: [-0.55, -0.95], N: [0.65, -0.95], Hn: [0.35, -1.85], Ma: [1.5, -1.55], Mb: [1.6, -0.5], Ca: [0.75, 0.75], Hx: [1.5, 1.3], Cm: [-0.8, 0.65] } },
      { t: ['2 · Il protone passa da N a O: carbinolammina', '2 · The proton moves from N to O: carbinolamine'], frecce: [{ da: 'O1', a: ['O1', 'Hn'] }, { da: ['N', 'Hn'], a: 'N' }], pos: { Hn: [-0.4, -1.85] } },
      { t: ['3 · L\'acido protona l\'OH, che diventa un buon gruppo uscente', '3 · The acid protonates the OH, which becomes a good leaving group'], ts: 1, frecce: [{ da: 'O1', a: ['O1', 'Ha'] }, { da: ['A', 'Ha'], a: 'A', c: -1 }], pos: { Ha: [-1.4, -1.25], A: [-3.4, -2.1], Ma: [0.8, -2], Mb: [1.6, -0.85] } },
      { t: ['4 · Il doppietto di N spinge fuori l\'acqua: ione imminio', '4 · The N lone pair pushes water out: iminium ion'], ts: 1, frecce: [{ da: 'N', a: ['N', 'C1'] }, { da: ['C1', 'O1'], a: 'O1' }], pos: { O1: [-1.6, -2.35], Hn: [-1, -2.95], Ha: [-2.3, -2.9], N: [0, -1.2], Ma: [-r3, -1.65], Mb: [r3, -1.7], Ca: [r3, 0.5], Hx: [1.6, 1.1], Cm: [-r3, 0.5] } },
      { t: ['5 · L\'acqua toglie l\'H in α: enammina, e l\'acido è rigenerato', '5 · Water removes the α-H: enamine, and the acid is regenerated'], ts: 1, frecce: [{ da: 'B', a: ['B', 'Hx'] }, { da: ['Ca', 'Hx'], a: ['Ca', 'C1'] }, { da: ['C1', 'N'], a: 'N' }], pos: { Hx: [2.55, 1.45] } }],
    fr: { 5: [{ ids: ['C1', 'Cm', 'Ca', 'N', 'Ma', 'Mb'], et: ['enammina, M = ', 'enamine, M = '], m: 85 }] } },

  { id: 'stork', gruppo: 'org', titolo: ['Alchilazione dell\'enammina (Stork) e idrolisi', 'Enamine alkylation (Stork) and hydrolysis'], eq: 'CH₂=C(CH₃)N(CH₃)₂ + CH₃Br + H₂O → CH₃COCH₂CH₃ + (CH₃)₂NH₂⁺ + Br⁻', cond: ['1) alogenuro alchilico reattivo; 2) acqua, acido diluito', '1) reactive alkyl halide; 2) water, dilute acid'],
    nota: ['Il doppietto dell\'azoto rende nucleofilo il carbonio β dell\'enammina, cioè il carbonio α del chetone di partenza. Dopo l\'attacco si ha uno ione imminio, che non è nucleofilo: per questo l\'alchilazione multipla è limitata. L\'idrolisi libera il chetone. Funziona bene con alogenuri metilici, allilici e benzilici; con gli altri l\'attacco sull\'azoto compete.', 'The nitrogen lone pair makes the β carbon of the enamine nucleophilic, that is the α carbon of the starting ketone. After the attack an iminium ion is present, which is not nucleophilic: this limits multiple alkylation. Hydrolysis frees the ketone. It works well with methyl, allylic and benzylic halides; with others attack at nitrogen competes.'],
    atomi: { C1: ['C', 0, 0, 0, 0, 0], N: ['N', 0, 1, 0, 0, -1.2], Ma: ['C', 3, 0, 0, -r3, -1.7], Mb: ['C', 3, 0, 0, r3, -1.7], Cm: ['C', 3, 0, 0, -r3, 0.5, 's'], Ca: ['C', 2, 0, 0, r3, 0.5], R: ['C', 3, 0, 0, 2.9, 1], Br: ['Br', 0, 3, 0, 4.2, 1.2], Ow: ['O', 0, 2, 0, -2.7, -0.7, '', 1], Hw: ['H', 0, 0, 0, -2.5, -1.6, '', 1], Hz: ['H', 0, 0, 0, -3.5, -0.3, '', 1] },
    legami: [['C1', 'N', 1], ['N', 'Ma', 1], ['N', 'Mb', 1], ['C1', 'Cm', 1], ['C1', 'Ca', 2], ['R', 'Br', 1], ['Ow', 'Hw', 1], ['Ow', 'Hz', 1]],
    passi: [
      { t: ['1 · Il carbonio β attacca l\'alogenuro (SN2): ione imminio', '1 · The β carbon attacks the halide (SN2): iminium ion'], ts: 1, frecce: [{ da: 'N', a: ['N', 'C1'] }, { da: ['C1', 'Ca'], a: ['Ca', 'R'] }, { da: ['R', 'Br'], a: 'Br' }], pos: { R: [1.8, 0.95], Br: [3.7, 1.4] } },
      { t: ['2 · L\'acqua attacca lo ione imminio', '2 · Water attacks the iminium ion'], ts: 1, frecce: [{ da: 'Ow', a: ['Ow', 'C1'] }, { da: ['C1', 'N'], a: 'N' }], pos: { Ow: [-0.6, -0.9], Hw: [-0.35, -1.8], Hz: [-1.5, -0.95], N: [0.65, -0.95], Ma: [1.5, -1.55], Mb: [1.65, -0.45], Ca: [0.75, 0.75], Cm: [-0.8, 0.65] } },
      { t: ['3 · Il protone passa sull\'azoto', '3 · The proton moves to nitrogen'], frecce: [{ da: 'N', a: ['N', 'Hw'] }, { da: ['Ow', 'Hw'], a: 'Ow' }], pos: { Hw: [0.45, -1.85], Hz: [-0.8, -1.8] } },
      { t: ['4 · Si riforma il C=O ed esce l\'ammina', '4 · C=O re-forms and the amine leaves'], ts: 1, frecce: [{ da: 'Ow', a: ['Ow', 'C1'] }, { da: ['C1', 'N'], a: 'N' }], pos: { Ow: [0, -1.05], Hz: [0.75, -1.6], N: [2.6, -1.9], Hw: [2, -2.6], Ma: [3.5, -2.3], Mb: [3.1, -1], Ca: [r3, 0.5], R: [1.75, 0], Cm: [-r3, 0.5] } },
      { t: ['5 · L\'ammina prende il protone: butan-2-one', '5 · The amine takes the proton: butan-2-one'], frecce: [{ da: 'N', a: ['N', 'Hz'] }, { da: ['Ow', 'Hz'], a: 'Ow', c: -1 }], pos: { Hz: [1.7, -1.75] } }],
    fr: { 5: [{ ids: ['C1', 'Ow', 'Cm', 'Ca', 'R'], et: ['butan-2-one, M = ', 'butan-2-one, M = '], m: 72 }] } },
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
