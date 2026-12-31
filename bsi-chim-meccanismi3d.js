/* ═══════════════════════════════════════════════════════════════════════
   bsi-chim-meccanismi3d.js — 🧪 Meccanismi di reazione in 3D (v262)
   BioSpecInfo · © Samuele Pio Provenzano

   Otto meccanismi della chimica organica come film 3D che si possono
   fermare, scorrere e ruotare: gli atomi si muovono lungo la coordinata di
   reazione, i legami si formano e si rompono (tratteggiati quando sono a
   metà), le frecce curve mostrano dove vanno gli elettroni, le cariche
   compaiono e scompaiono, e dentro il palco il profilo energetico ha un
   punto che segue la reazione: reagenti, stato di transizione (‡),
   intermedi, prodotti.

   Ogni meccanismo è una funzione geom(x) della coordinata x (0…N) che
   restituisce le posizioni (Å), gli ordini di legame e le cariche: il banco
   test_meccanismi3d verifica che la carica totale resti costante, che le
   lunghezze di legame agli estremi siano quelle tipiche e che nessuna
   freccia punti a un atomo che non c'è.

   ONESTA': le geometrie sono SEMPLIFICATE (lunghezze e angoli tipici, i
   gruppi metile come un'unica sfera «CH₃»); le energie sono INDICATIVE
   (ordini di grandezza da letteratura), tranne dove c'è la fonte: la
   Diels–Alder butadiene + etene (Rowley e Steiner 1951) e le entalpie di
   legame della clorurazione radicalica.
   ═══════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document;
  if (!F) return;
  var t = F.t, PI = Math.PI, DEG = PI / 180;
  var MENO_MOTO = false; try { MENO_MOTO = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }

  /* ═══ geometria: piccoli strumenti ═══════════════════════════════════════ */
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ss(u) { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }
  /** valore interpolato fra i nodi [[x0, v0], [x1, v1], …] (dolce, con pendenza nulla ai nodi) */
  function N(x, nodi) {
    if (x <= nodi[0][0]) return nodi[0][1];
    for (var i = 1; i < nodi.length; i++) if (x <= nodi[i][0]) { var a = nodi[i - 1], b = nodi[i], u = ss((x - a[0]) / (b[0] - a[0])); return Array.isArray(a[1]) ? a[1].map(function (v, k) { return v + (b[1][k] - v) * u; }) : a[1] + (b[1] - a[1]) * u; }
    return nodi[nodi.length - 1][1];
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function nrm(a) { var l = len(a) || 1; return mul(a, 1 / l); }
  function lerp(a, b, u) { return add(a, mul(sub(b, a), u)); }
  /** base ortonormale perpendicolare a un asse */
  function base(asse) { var a = nrm(asse), r = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = nrm(crs(a, r)), e2 = crs(a, e1); return [a, e1, e2]; }
  /** n direzioni a angolo polare th dall'asse, distanziate di 360°/n, sfasate di fase */
  function ombrello(asse, th, n, fase) { var B = base(asse), out = []; for (var k = 0; k < n; k++) { var f = (fase || 0) + k * 2 * PI / n; out.push(add(mul(B[0], Math.cos(th)), add(mul(B[1], Math.sin(th) * Math.cos(f)), mul(B[2], Math.sin(th) * Math.sin(f))))); } return out; }
  /** ruota v attorno all'asse k (Rodrigues) */
  function ruota(v, k, a) { k = nrm(k); var c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(crs(k, v), s)), mul(k, dot(k, v) * (1 - c))); }

  /* ═══ gli otto meccanismi ════════════════════════════════════════════════ */
  var M = [];
  function reg(m) { M.push(m); }

  /* 1 · SN2: OH⁻ + CH₃Br → CH₃OH + Br⁻ (inversione di Walden) */
  reg({
    id: 'sn2', titolo: ['SN2: sostituzione in un passo solo', 'SN2: substitution in a single step'], eq: 'HO⁻ + CH₃–Br → HO–CH₃ + Br⁻', N: 2,
    atomi: { C: 'C', Br: 'Br', O: 'O', Ho: 'H', H1: 'H', H2: 'H', H3: 'H' },
    legami: [['C', 'O'], ['C', 'Br'], ['O', 'Ho'], ['C', 'H1'], ['C', 'H2'], ['C', 'H3']],
    geom: function (x) {
      var dO = N(x, [[0, 3.3], [1, 1.95], [2, 1.43]]), dB = N(x, [[0, 1.94], [1, 2.3], [2, 3.7]]), ph = N(x, [[0, 109.5], [1, 90], [2, 70.5]]) * DEG;
      var H = ombrello([1, 0, 0], ph, 3, 0.3), O = [-dO, 0, 0];
      return { pos: { C: [0, 0, 0], Br: [dB, 0, 0], O: O, Ho: add(O, mul(nrm([-0.33, 0.94, 0]), 0.96)), H1: mul(H[0], 1.09), H2: mul(H[1], 1.09), H3: mul(H[2], 1.09) },
        ord: { 'C-O': N(x, [[0, 0], [1, 0.5], [2, 1]]), 'C-Br': N(x, [[0, 1], [1, 0.5], [2, 0]]), 'O-Ho': 1, 'C-H1': 1, 'C-H2': 1, 'C-H3': 1 },
        car: { O: N(x, [[0, -1], [1, -0.5], [2, 0]]), Br: N(x, [[0, 0], [1, -0.5], [2, -1]]) } };
    },
    frecce: [{ da: 'O', a: ['C', 'O'], x: [0.15, 1.05] }, { da: ['C', 'Br'], a: 'Br', x: [0.25, 1.15] }],
    energia: [[0, 0, 'reagenti'], [1, 96, 'ET‡'], [2, -75, 'prodotti']],
    stadi: [[0, 1, ['Lo ione idrossido attacca il carbonio dal lato opposto al bromo («attacco da dietro»): è l\'unica direzione in cui c\'è posto per l\'orbitale vuoto σ* del legame C–Br.', 'The hydroxide ion attacks carbon from the side opposite bromine («backside attack»): the only direction where the empty σ* orbital of the C–Br bond is accessible.']],
      [1, 1.15, ['Stato di transizione: carbonio pentacoordinato, i tre idrogeni in un piano, O e Br a metà legame. Non è un intermedio: dura quanto una vibrazione (~10⁻¹³ s).', 'Transition state: pentacoordinate carbon, the three hydrogens in a plane, O and Br half-bonded. It is not an intermediate: it lasts one vibration (~10⁻¹³ s).']],
      [1.15, 2, ['I tre idrogeni si rovesciano come un ombrello nel vento: inversione di Walden. Un unico passo, velocità = k[CH₃Br][OH⁻] (secondo ordine).', 'The three hydrogens flip like an umbrella in the wind: Walden inversion. A single step, rate = k[CH₃Br][OH⁻] (second order).']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 2 · SN1: (CH₃)₃C–Br → carbocatione → + H₂O → ione ossonio → alcol (i metili come CH₃) */
  reg({
    id: 'sn1', titolo: ['SN1: prima se ne va il gruppo uscente', 'SN1: the leaving group goes first'], eq: '(CH₃)₃C–Br + H₂O → (CH₃)₃C–OH + HBr', N: 3,
    atomi: { C: 'C', Br: 'Br', Me1: 'Me', Me2: 'Me', Me3: 'Me', O: 'O', Ha: 'H', Hb: 'H' },
    legami: [['C', 'Br'], ['C', 'Me1'], ['C', 'Me2'], ['C', 'Me3'], ['C', 'O'], ['O', 'Ha'], ['O', 'Hb']],
    geom: function (x) {
      var dB = N(x, [[0, 1.97], [1, 3.9], [3, 4.4]]), ph = N(x, [[0, 109.5], [1, 90], [1.25, 90], [2, 70.5]]) * DEG, dO = N(x, [[0, 4.6], [1, 4.2], [2, 1.5], [3, 1.43]]);
      var Me = ombrello([1, 0, 0], ph, 3, 0.4), O = [-dO, 0, 0], dHb = N(x, [[0, 0.97], [2, 0.97], [3, 3.2]]);
      return { pos: { C: [0, 0, 0], Br: [dB, 0, 0], Me1: mul(Me[0], 1.53), Me2: mul(Me[1], 1.53), Me3: mul(Me[2], 1.53), O: O, Ha: add(O, mul(nrm([-0.4, 0.9, 0.2]), 0.97)), Hb: add(O, mul(nrm([-0.4, -0.7, -0.6]), dHb)) },
        ord: { 'C-Br': N(x, [[0, 1], [0.8, 0.25], [1, 0]]), 'C-O': N(x, [[0, 0], [1.2, 0], [1.6, 0.5], [2, 1]]), 'O-Ha': 1, 'O-Hb': N(x, [[0, 1], [2.1, 1], [2.6, 0.4], [3, 0]]), 'C-Me1': 1, 'C-Me2': 1, 'C-Me3': 1 },
        car: { C: N(x, [[0, 0], [1, 1], [1.2, 1], [2, 0]]), Br: N(x, [[0, 0], [1, -1]]), O: N(x, [[0, 0], [1.2, 0], [2, 1], [2.1, 1], [3, 0]]), Hb: N(x, [[0, 0], [2.1, 0], [3, 1]]) } };
    },
    frecce: [{ da: ['C', 'Br'], a: 'Br', x: [0.1, 0.9] }, { da: 'O', a: ['C', 'O'], x: [1.25, 1.95] }, { da: ['O', 'Hb'], a: 'O', x: [2.15, 2.9] }],
    energia: [[0, 0, 'reagenti'], [0.85, 95, 'ET₁‡'], [1, 80, 'carbocatione'], [1.55, 88, 'ET₂‡'], [2, 15, 'ione ossonio'], [2.5, 28, 'ET₃‡'], [3, -10, 'prodotti']],
    stadi: [[0, 1, ['Il legame C–Br si rompe da solo, senza aiuto: il bromo se ne va con entrambi gli elettroni. È lo stadio lento: velocità = k[(CH₃)₃CBr], primo ordine.', 'The C–Br bond breaks on its own: bromine leaves with both electrons. This is the slow step: rate = k[(CH₃)₃CBr], first order.']],
      [1, 1.25, ['Il carbocatione terziario è piatto (sp²) e stabilizzato dai tre metili che gli cedono elettroni (iperconiugazione).', 'The tertiary carbocation is flat (sp²) and stabilised by the three methyls donating electrons (hyperconjugation).']],
      [1.25, 2, ['L\'acqua può attaccare da sopra o da sotto il piano: un carbonio chirale darebbe una miscela di enantiomeri (racemizzazione).', 'Water can attack from above or below the plane: a chiral carbon would give a mixture of enantiomers (racemisation).']],
      [2, 3, ['Un\'altra molecola d\'acqua toglie il protone allo ione ossonio: rimane l\'alcol.', 'Another water molecule removes the proton from the oxonium ion: the alcohol remains.']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 3 · E2: HO⁻ + CH₃CH₂Br → CH₂=CH₂ + H₂O + Br⁻ (antiperiplanare) */
  reg({
    id: 'e2', titolo: ['E2: eliminazione antiperiplanare', 'E2: antiperiplanar elimination'], eq: 'HO⁻ + CH₃–CH₂–Br → CH₂=CH₂ + H₂O + Br⁻', N: 2,
    atomi: { Ca: 'C', Cb: 'C', Br: 'Br', Hx: 'H', H1: 'H', H2: 'H', H3: 'H', H4: 'H', O: 'O', Ho: 'H' },
    legami: [['Ca', 'Cb'], ['Ca', 'Br'], ['Cb', 'Hx'], ['Ca', 'H1'], ['Ca', 'H2'], ['Cb', 'H3'], ['Cb', 'H4'], ['O', 'Hx'], ['O', 'Ho']],
    geom: function (x) {
      var dCC = N(x, [[0, 1.54], [2, 1.34]]), Cb = [dCC, 0, 0], u = N(x, [[0, 0], [1, 0.55], [2, 1]]);
      var dA = function (s) { return nrm(lerp(nrm([-0.33, 0.47, s * 0.82]), [-0.5, 0, s * 0.866], u)); }, dB2 = function (s) { return nrm(lerp(nrm([0.33, -0.47, s * 0.82]), [0.5, 0, s * 0.866], u)); };
      var Hx0 = add(Cb, mul(nrm([0.33, 0.94, 0]), 1.09)), O0 = add(Hx0, [0.15, 2.5, 0]), O1 = add(Cb, [0.6, 3.0, 0]);
      var O = N(x, [[0, O0], [1, add(Cb, [0.5, 2.6, 0])], [2, O1]]), Hx = N(x, [[0, Hx0], [1, add(Cb, [0.42, 1.6, 0])], [2, add(O1, mul(nrm([-0.3, -0.95, 0]), 0.96))]]);
      return { pos: { Ca: [0, 0, 0], Cb: Cb, Br: [0, -N(x, [[0, 1.97], [1, 2.4], [2, 3.8]]), 0], Hx: Hx, H1: mul(dA(1), 1.09), H2: mul(dA(-1), 1.09), H3: add(Cb, mul(dB2(1), 1.09)), H4: add(Cb, mul(dB2(-1), 1.09)), O: O, Ho: add(O, mul(nrm([0.6, 0.8, 0]), 0.96)) },
        ord: { 'Ca-Cb': N(x, [[0, 1], [1, 1.5], [2, 2]]), 'Ca-Br': N(x, [[0, 1], [1, 0.5], [2, 0]]), 'Cb-Hx': N(x, [[0, 1], [1, 0.5], [2, 0]]), 'O-Hx': N(x, [[0, 0], [1, 0.5], [2, 1]]), 'O-Ho': 1, 'Ca-H1': 1, 'Ca-H2': 1, 'Cb-H3': 1, 'Cb-H4': 1 },
        car: { O: N(x, [[0, -1], [1, -0.5], [2, 0]]), Br: N(x, [[0, 0], [1, -0.5], [2, -1]]) } };
    },
    frecce: [{ da: 'O', a: ['O', 'Hx'], x: [0.1, 1.05] }, { da: ['Cb', 'Hx'], a: ['Ca', 'Cb'], x: [0.2, 1.1] }, { da: ['Ca', 'Br'], a: 'Br', x: [0.3, 1.15] }],
    energia: [[0, 0, 'reagenti'], [1, 90, 'ET‡'], [2, -40, 'prodotti']],
    stadi: [[0, 1, ['La base strappa un idrogeno sul carbonio vicino a quello del bromo. Il legame C–H che si rompe e il C–Br devono essere antiperiplanari (180°): così gli orbitali si allineano per formare il doppio legame.', 'The base pulls off a hydrogen on the carbon next to the bromine one. The breaking C–H and C–Br bonds must be antiperiplanar (180°): this lines up the orbitals to form the double bond.']],
      [1, 2, ['Tutto avviene insieme: H⁺ alla base, doppio legame C=C, Br⁻ via. Un passo solo, velocità = k[base][alogenuro].', 'Everything happens together: H⁺ to the base, C=C double bond, Br⁻ away. A single step, rate = k[base][halide].']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 4 · Addizione elettrofila di HBr al propene (Markovnikov) */
  reg({
    id: 'markovnikov', titolo: ['Addizione di HBr: regola di Markovnikov', 'HBr addition: Markovnikov\'s rule'], eq: 'CH₂=CH–CH₃ + HBr → CH₃–CHBr–CH₃', N: 2,
    atomi: { C1: 'C', C2: 'C', Me: 'Me', H1a: 'H', H1b: 'H', H2: 'H', Hn: 'H', Br: 'Br' },
    legami: [['C1', 'C2'], ['C2', 'Me'], ['C1', 'H1a'], ['C1', 'H1b'], ['C2', 'H2'], ['C1', 'Hn'], ['Hn', 'Br'], ['C2', 'Br']],
    geom: function (x) {
      var dCC = N(x, [[0, 1.34], [1, 1.48], [2, 1.53]]), C2 = [dCC, 0, 0];
      var p1 = N(x, [[0, 0], [1, 1]]), p2 = N(x, [[1, 0], [2, 1]]);
      var d1 = function (s) { return nrm(lerp([-0.5, 0, s * 0.866], [-0.45, -0.38, s * 0.8], p1)); };
      var d2 = function (v) { return nrm(lerp(v, add(v, [0, -0.38, 0]), p2)); };
      var Hn = N(x, [[0, [0.15, 2.3, 0]], [0.6, [0.05, 1.45, 0]], [1, [0, 1.09, 0]]]), Br = N(x, [[0, [0.25, 3.7, 0]], [1, [dCC + 0.6, 3.4, 0.2]], [2, add(C2, [0.05, 1.95, 0])]]);
      return { pos: { C1: [0, 0, 0], C2: C2, Me: add(C2, mul(d2(nrm([0.5, 0, 0.866])), 1.5)), H2: add(C2, mul(d2(nrm([0.5, 0, -0.866])), 1.09)), H1a: mul(d1(1), 1.09), H1b: mul(d1(-1), 1.09), Hn: Hn, Br: Br },
        ord: { 'C1-C2': N(x, [[0, 2], [1, 1]]), 'C2-Me': 1, 'C1-H1a': 1, 'C1-H1b': 1, 'C2-H2': 1, 'C1-Hn': N(x, [[0, 0], [0.6, 0.5], [1, 1]]), 'Hn-Br': N(x, [[0, 1], [0.6, 0.5], [1, 0]]), 'C2-Br': N(x, [[1, 0], [1.4, 0.5], [2, 1]]) },
        car: { C2: N(x, [[0, 0], [1, 1], [1.1, 1], [2, 0]]), Br: N(x, [[0, 0], [1, -1], [1.1, -1], [2, 0]]) } };
    },
    frecce: [{ da: ['C1', 'C2'], a: ['C1', 'Hn'], x: [0.1, 0.95] }, { da: ['Hn', 'Br'], a: 'Br', x: [0.2, 1.0] }, { da: 'Br', a: ['C2', 'Br'], x: [1.15, 1.9] }],
    energia: [[0, 0, 'reagenti'], [0.6, 85, 'ET₁‡'], [1, 60, 'carbocatione 2°'], [1.4, 66, 'ET₂‡'], [2, -65, 'prodotto']],
    stadi: [[0, 1, ['Gli elettroni del doppio legame (π) prendono il protone di HBr. Il protone va sul carbonio con PIÙ idrogeni: così il carbocatione si forma sul carbonio più sostituito (secondario), più stabile di un primario.', 'The double bond\'s π electrons take the proton of HBr. The proton goes to the carbon with MORE hydrogens: so the carbocation forms on the more substituted (secondary) carbon, more stable than a primary one.']],
      [1, 2, ['Lo ione bromuro chiude il carbocatione: 2-bromopropano, il prodotto di Markovnikov. Con i perossidi (meccanismo radicalico) il bromo andrebbe sull\'altro carbonio.', 'The bromide ion closes the carbocation: 2-bromopropane, the Markovnikov product. With peroxides (radical mechanism) bromine would go to the other carbon.']]],
    fonti: ['Clayden', 'Markovnikov1870']
  });

  /* 5 · Diels–Alder: buta-1,3-diene + etene → cicloesene (energie misurate)
     Inizio: diene s-cis piano (C=C 1,34 Å, C–C 1,46 Å) e etene 2,4 Å sotto, paralleli; fine: anello di 1,45 Å di raggio
     con un leggero mezza-sedia. Gli idrogeni seguono: nel piano della molecola all'inizio, fuori dall'anello alla fine. */
  (function () {
    var CEN = [0, 0, 1.255], R = 1.45, ang = { C1: 180, C2: 240, C3: 300, C4: 0, C5: 60, C6: 120 };
    var Yf = { C1: -0.12, C2: 0.12, C3: 0.12, C4: -0.12, C5: -0.42, C6: -0.42 };
    var INI = { C1: [-1.40, 0, 1.16], C2: [-0.725, 0, 0], C3: [0.725, 0, 0], C4: [1.40, 0, 1.16], C5: [0.67, -2.4, 2.51], C6: [-0.67, -2.4, 2.51] };
    var VIC0 = { C1: ['C2'], C2: ['C1', 'C3'], C3: ['C2', 'C4'], C4: ['C3'], C5: ['C6'], C6: ['C5'] };
    function fine(c) { var a = ang[c] * DEG; return add(CEN, [R * Math.cos(a), Yf[c], R * Math.sin(a)]); }
    var atomi = { C1: 'C', C2: 'C', C3: 'C', C4: 'C', C5: 'C', C6: 'C' }, Hdi = { C1: 2, C2: 1, C3: 1, C4: 2, C5: 2, C6: 2 }, legami = [['C1', 'C2'], ['C2', 'C3'], ['C3', 'C4'], ['C5', 'C6'], ['C1', 'C6'], ['C4', 'C5']];
    Object.keys(Hdi).forEach(function (c) { for (var k = 0; k < Hdi[c]; k++) { var h = 'H' + c.slice(1) + (k ? 'b' : 'a'); atomi[h] = 'H'; legami.push([c, h]); } });
    function dirIniziali(c) {
      var v = VIC0[c].map(function (n) { return nrm(sub(INI[n], INI[c])); });
      if (v.length === 2) return [nrm(mul(add(v[0], v[1]), -1))];
      return [ruota(v[0], [0, 1, 0], 120 * DEG), ruota(v[0], [0, 1, 0], -120 * DEG)];
    }
    var ANELLO = { C1: ['C2', 'C6'], C2: ['C1', 'C3'], C3: ['C2', 'C4'], C4: ['C3', 'C5'], C5: ['C4', 'C6'], C6: ['C5', 'C1'] };
    function dirFinali(c) {
      var p = fine(c), b = nrm(mul(add(nrm(sub(fine(ANELLO[c][0]), p)), nrm(sub(fine(ANELLO[c][1]), p))), -1));
      if (Hdi[c] === 1) return [b];
      return [nrm(add(mul(b, 0.55), [0, 0.83, 0])), nrm(add(mul(b, 0.55), [0, -0.83, 0]))];
    }
    reg({
      id: 'dielsalder', titolo: ['Diels–Alder: sei elettroni in cerchio', 'Diels–Alder: six electrons in a circle'], eq: 'CH₂=CH–CH=CH₂ + CH₂=CH₂ → cicloesene', N: 1,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var u = N(x, [[0, 0], [1, 1]]), pos = {};
        Object.keys(INI).forEach(function (c) { pos[c] = lerp(INI[c], fine(c), u); });
        Object.keys(Hdi).forEach(function (c) {
          var d0 = dirIniziali(c), d1 = dirFinali(c);
          if (c === 'C1' || c === 'C4') { /* l'H che punta verso l'esterno dell'anello resta sopra, l'altro va sotto */ if (d0[0][2] < d0[1][2]) d0 = [d0[1], d0[0]]; }
          for (var k = 0; k < Hdi[c]; k++) pos['H' + c.slice(1) + (k ? 'b' : 'a')] = add(pos[c], mul(nrm(lerp(d0[k], d1[k], u)), 1.09));
        });
        var o = { 'C1-C2': N(x, [[0, 2], [1, 1]]), 'C2-C3': N(x, [[0, 1], [1, 2]]), 'C3-C4': N(x, [[0, 2], [1, 1]]), 'C5-C6': N(x, [[0, 2], [1, 1]]), 'C1-C6': N(x, [[0, 0], [0.5, 0.45], [1, 1]]), 'C4-C5': N(x, [[0, 0], [0.5, 0.45], [1, 1]]) };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [{ da: ['C1', 'C2'], a: ['C1', 'C6'], x: [0.05, 0.75] }, { da: ['C3', 'C4'], a: ['C2', 'C3'], x: [0.05, 0.75] }, { da: ['C5', 'C6'], a: ['C4', 'C5'], x: [0.05, 0.75] }],
      energia: [[0, 0, 'reagenti'], [0.5, 115, 'ET‡ aromatico'], [1, -166, 'cicloesene']], energiaMisurata: true,
      stadi: [[0, 0.5, ['Il diene (in conformazione s-cis) e il dienofilo si avvicinano faccia a faccia. Sei elettroni π si muovono insieme in un anello: lo stato di transizione è «aromatico» (4n + 2 = 6), per questo la reazione è permessa termicamente.', 'The diene (s-cis) and the dienophile approach face to face. Six π electrons move together around a ring: the transition state is «aromatic» (4n + 2 = 6), which is why the reaction is thermally allowed.']],
        [0.5, 1, ['Due nuovi legami σ al posto di due π: si forma il cicloesene. Ea ≈ 115 kJ/mol, ΔH ≈ −166 kJ/mol (misurate per butadiene + etene). La geometria dell\'anello è semplificata.', 'Two new σ bonds replace two π bonds: cyclohexene forms. Ea ≈ 115 kJ/mol, ΔH ≈ −166 kJ/mol (measured for butadiene + ethene). The ring geometry is simplified.']]],
      fonti: ['RowleySteiner51', 'WoodwardHoffmann', 'Clayden']
    });
  })();

  /* 6 · Sostituzione elettrofila aromatica: nitrazione del benzene */
  (function () {
    var atomi = { N: 'N', Oa: 'O', Ob: 'O' }, legami = [['N', 'Oa'], ['N', 'Ob'], ['C1', 'N']];
    for (var k = 1; k <= 6; k++) { atomi['C' + k] = 'C'; atomi['H' + k] = 'H'; legami.push(['C' + k, 'C' + (k % 6 + 1)]); legami.push(['C' + k, 'H' + k]); }
    function cc(k) { var a = (k - 1) * 60 * DEG; return [1.39 * Math.cos(a), 0, 1.39 * Math.sin(a)]; }
    reg({
      id: 'nitrazione', titolo: ['Nitrazione del benzene: l\'anello aromatico resiste', 'Nitration of benzene: the aromatic ring holds on'], eq: 'C₆H₆ + NO₂⁺ → C₆H₅NO₂ + H⁺', N: 2,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var pos = {}, C1 = cc(1);
        for (var k = 1; k <= 6; k++) { pos['C' + k] = cc(k); if (k > 1) pos['H' + k] = mul(nrm(cc(k)), 1.39 + 1.08); }
        var aH = N(x, [[0, 0], [1, 52], [2, 52]]) * DEG, uscita = N(x, [[1, 0], [2, 2.6]]);
        pos.H1 = add(C1, mul(nrm(add(mul([1, 0, 0], Math.cos(aH)), [0, -Math.sin(aH), 0])), 1.08 + uscita));
        var aN = N(x, [[0, 90], [1, 52], [1.2, 52], [2, 0]]) * DEG, dN = N(x, [[0, 3.4], [1, 1.5], [2, 1.47]]), dirN = nrm(add(mul([1, 0, 0], Math.cos(aN)), [0, Math.sin(aN), 0]));
        var Np = add(C1, mul(dirN, dN)), ang = N(x, [[0, 180], [1, 125], [2, 124]]) * DEG / 2, perp = nrm(crs(dirN, [0, 0, 1]));
        pos.N = Np; pos.Oa = add(Np, mul(nrm(add(mul(dirN, Math.cos(ang)), mul([0, 0, 1], Math.sin(ang)))), 1.22)); pos.Ob = add(Np, mul(nrm(add(mul(dirN, Math.cos(ang)), mul([0, 0, -1], Math.sin(ang)))), 1.22));
        var arom = N(x, [[0, 1.5], [1, 1.33], [2, 1.5]]), o = {};
        for (k = 1; k <= 6; k++) { var a = 'C' + k, b = 'C' + (k % 6 + 1); o[a + '-' + b] = (k === 1 || k === 6) ? N(x, [[0, 1.5], [1, 1], [2, 1.5]]) : arom; o[a + '-H' + k] = 1; }
        o['C1-H1'] = N(x, [[0, 1], [1, 1], [1.5, 0.5], [2, 0]]); o['C1-N'] = N(x, [[0, 0], [0.7, 0.5], [1, 1]]); o['N-Oa'] = N(x, [[0, 2], [1, 1.5]]); o['N-Ob'] = N(x, [[0, 2], [1, 1.5]]);
        var sigma = N(x, [[0, 0], [1, 1], [1.2, 1], [2, 0]]);
        return { pos: pos, ord: o, car: { N: N(x, [[0, 1], [1, 1], [2, 1]]), Oa: N(x, [[0, 0], [1, -0.5]]), Ob: N(x, [[0, 0], [1, -0.5]]), C2: sigma / 3, C4: sigma / 3, C6: sigma / 3, H1: N(x, [[0, 0], [1.2, 0], [2, 1]]) } };
      },
      frecce: [{ da: ['C1', 'C2'], a: ['C1', 'N'], x: [0.1, 0.95] }, { da: ['N', 'Oa'], a: 'Oa', x: [0.2, 1.0] }, { da: ['C1', 'H1'], a: ['C1', 'C2'], x: [1.15, 1.9] }],
      energia: [[0, 0, 'reagenti'], [0.75, 75, 'ET₁‡'], [1, 55, 'complesso σ'], [1.3, 62, 'ET₂‡'], [2, -110, 'prodotti']],
      stadi: [[0, 1, ['Lo ione nitronio NO₂⁺ (da HNO₃ + H₂SO₄) è un elettrofilo fortissimo: due elettroni π dell\'anello lo attaccano. L\'aromaticità si perde: è lo stadio lento.', 'The nitronium ion NO₂⁺ (from HNO₃ + H₂SO₄) is a very strong electrophile: two π electrons of the ring attack it. Aromaticity is lost: this is the slow step.']],
        [1, 1.2, ['Complesso σ (ione arenio): la carica positiva è distribuita su tre carboni, in orto e in para rispetto al nuovo legame.', 'σ complex (arenium ion): the positive charge is spread over three carbons, ortho and para to the new bond.']],
        [1.2, 2, ['Il carbonio sp³ perde il suo H⁺ e l\'anello torna aromatico: per questo il benzene sostituisce invece di addizionare.', 'The sp³ carbon loses its H⁺ and the ring becomes aromatic again: this is why benzene substitutes instead of adding.']]],
      fonti: ['Clayden', 'Olah']
    });
  })();

  /* 7 · Sostituzione nucleofila acilica: idrolisi basica dell'acetato di metile */
  reg({
    id: 'acilica', titolo: ['Saponificazione di un estere: l\'intermedio tetraedrico', 'Ester saponification: the tetrahedral intermediate'], eq: 'CH₃COOCH₃ + HO⁻ → CH₃COO⁻ + CH₃OH', N: 3,
    atomi: { C: 'C', Oc: 'O', MeA: 'Me', Oe: 'O', MeE: 'Me', On: 'O', Hn: 'H' },
    legami: [['C', 'Oc'], ['C', 'MeA'], ['C', 'Oe'], ['Oe', 'MeE'], ['C', 'On'], ['On', 'Hn'], ['Oe', 'Hn']],
    geom: function (x) {
      var p1 = N(x, [[0, 0], [1, 1]]), w = nrm([0.656, 0, 0.755]);
      var dOc0 = [0, 1, 0], dMe0 = nrm([-0.87, -0.5, 0]), dOe0 = nrm([0.87, -0.5, 0]), dOn = nrm([0.15, 0.1, 1]);
      var tilt = function (d, k) { return nrm(add(d, mul([0, 0, -1], 0.33 * k))); };
      var dOc = tilt(dOc0, p1), dMe = tilt(dMe0, p1), dOe = tilt(dOe0, p1);
      var p2 = N(x, [[1, 0], [2, 1]]);
      var fOc = [0, 1, 0], fOn = nrm(add([0, -0.5, 0], mul(w, 0.866))), fMe = nrm(add([0, -0.5, 0], mul(w, -0.866)));
      dOc = nrm(lerp(dOc, fOc, p2)); dMe = nrm(lerp(dMe, fMe, p2)); dOn = nrm(lerp(dOn, fOn, p2));
      var dCO = N(x, [[0, 1.23], [1, 1.36], [2, 1.26]]), dCOn = N(x, [[0, 3.2], [1, 1.43], [2, 1.30]]), dCOe = N(x, [[0, 1.34], [1, 1.43], [2, 3.1]]);
      var Oe = mul(dOe, dCOe), On = mul(dOn, dCOn), MeE = add(Oe, mul(nrm([0.8, -0.2, -0.4]), 1.43));
      var hdir = nrm(lerp(nrm([0.2, 0.6, 0.8]), nrm(sub(Oe, On)), N(x, [[0, 0], [2, 1]]))), HnO = add(On, mul(hdir, 0.97)), HnE = add(Oe, mul(nrm(sub(On, Oe)), 0.96));
      var Hn = x <= 2 ? HnO : lerp(HnO, HnE, ss(x - 2));
      return { pos: { C: [0, 0, 0], Oc: mul(dOc, dCO), MeA: mul(dMe, 1.5), Oe: Oe, MeE: MeE, On: On, Hn: Hn },
        ord: { 'C-Oc': N(x, [[0, 2], [1, 1], [2, 1.5], [3, 1.5]]), 'C-MeA': 1, 'C-Oe': N(x, [[0, 1], [1, 1], [1.6, 0.4], [2, 0]]), 'Oe-MeE': 1, 'C-On': N(x, [[0, 0], [0.6, 0.5], [1, 1], [2, 1], [3, 1.5]]), 'On-Hn': N(x, [[0, 1], [2.1, 1], [2.5, 0.5], [3, 0]]), 'Oe-Hn': N(x, [[0, 0], [2.1, 0], [2.5, 0.5], [3, 1]]) },
        car: { On: N(x, [[0, -1], [1, 0], [2, 0], [3, -0.5]]), Oc: N(x, [[0, 0], [1, -1], [2, 0], [3, -0.5]]), Oe: N(x, [[1, 0], [2, -1], [3, 0]]) } };
    },
    frecce: [{ da: 'On', a: ['C', 'On'], x: [0.1, 0.95] }, { da: ['C', 'Oc'], a: 'Oc', x: [0.2, 1.0] }, { da: 'Oc', a: ['C', 'Oc'], x: [1.15, 1.95] }, { da: ['C', 'Oe'], a: 'Oe', x: [1.25, 2.0] }, { da: 'Oe', a: ['Oe', 'Hn'], x: [2.1, 2.9] }],
    energia: [[0, 0, 'reagenti'], [0.6, 60, 'ET₁‡'], [1, 25, 'intermedio tetraedrico'], [1.45, 48, 'ET₂‡'], [2, 8, 'acido + CH₃O⁻'], [2.4, 14, 'ET₃‡'], [3, -60, 'prodotti']],
    stadi: [[0, 1, ['L\'idrossido attacca il carbonio del carbonile (C=O polarizzato, δ+ sul carbonio) arrivando con un angolo di circa 107° (Bürgi–Dunitz). Il carbonio diventa tetraedrico, la carica negativa va sull\'ossigeno.', 'Hydroxide attacks the carbonyl carbon (polarised C=O, δ+ on carbon) at an angle of about 107° (Bürgi–Dunitz). The carbon becomes tetrahedral, the negative charge goes onto oxygen.']],
      [1, 2, ['Il doppio legame C=O si riforma e caccia il gruppo uscente, lo ione metossido CH₃O⁻.', 'The C=O double bond reforms and kicks out the leaving group, the methoxide ion CH₃O⁻.']],
      [2, 3, ['Il metossido, base forte, prende il protone dell\'acido carbossilico: si forma il carbossilato, stabilizzato per risonanza. È questo passo, quasi irreversibile, a spingere la saponificazione fino in fondo.', 'Methoxide, a strong base, takes the carboxylic acid\'s proton: the carboxylate forms, stabilised by resonance. This almost irreversible step drives saponification to completion.']]],
    fonti: ['Clayden', 'BurgiDunitz']
  });

  /* 8 · Clorurazione radicalica del metano (entalpie di legame vere) */
  reg({
    id: 'radicalica', titolo: ['Clorurazione radicalica: la reazione a catena', 'Radical chlorination: the chain reaction'], eq: 'CH₄ + Cl₂ —hν→ CH₃Cl + HCl', N: 3,
    atomi: { C: 'C', H1: 'H', H2: 'H', H3: 'H', H4: 'H', ClA: 'Cl', ClB: 'Cl', ClC: 'Cl', ClD: 'Cl' },
    legami: [['ClA', 'ClB'], ['C', 'H1'], ['C', 'H2'], ['C', 'H3'], ['C', 'H4'], ['H1', 'ClA'], ['ClC', 'ClD'], ['C', 'ClC']],
    geom: function (x) {
      var ph = N(x, [[0, 109.5], [1, 109.5], [2, 90], [2.2, 90], [3, 70.5]]) * DEG, H = ombrello([1, 0, 0], ph, 3, 0.5);
      var dCH1 = N(x, [[0, 1.09], [1, 1.09], [1.5, 1.42], [2, 3.0]]), H1 = [dCH1, 0, 0];
      var ClA = N(x, [[0, [2.6, 2.6, 0]], [1, [3.0, 1.2, 0]], [1.5, [2.85, 0, 0]], [2, [3.0 + 1.27, 0, 0]]]);
      var ClB = N(x, [[0, add([2.6, 2.6, 0], [0, 1.99, 0])], [1, [2.8, 5.2, 0]], [3, [2.6, 6.0, 0]]]);
      var ClC = N(x, [[0, [-4.2, 1.5, 0]], [2, [-3.0, 0.6, 0]], [2.5, [-2.05, 0, 0]], [3, [-1.78, 0, 0]]]);
      var ClD = add(ClC, mul([-1, 0, 0], N(x, [[0, 1.99], [2, 1.99], [2.5, 2.3], [3, 4.2]])));
      return { pos: { C: [0, 0, 0], H1: add(H1, [0, 0, 0]), H2: mul(H[0], 1.09), H3: mul(H[1], 1.09), H4: mul(H[2], 1.09), ClA: ClA, ClB: ClB, ClC: ClC, ClD: ClD },
        ord: { 'ClA-ClB': N(x, [[0, 1], [0.8, 0]]), 'C-H1': N(x, [[0, 1], [1, 1], [1.5, 0.5], [2, 0]]), 'H1-ClA': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1]]), 'C-H2': 1, 'C-H3': 1, 'C-H4': 1, 'ClC-ClD': N(x, [[0, 1], [2, 1], [2.5, 0.5], [3, 0]]), 'C-ClC': N(x, [[0, 0], [2, 0], [2.5, 0.5], [3, 1]]) },
        car: {}, rad: { ClA: N(x, [[0, 0], [0.8, 1], [1, 1], [2, 0]]), ClB: N(x, [[0, 0], [0.8, 1]]), C: N(x, [[1, 0], [2, 1], [2.1, 1], [3, 0]]), ClD: N(x, [[2, 0], [3, 1]]) } };
    },
    frecce: [{ da: ['ClA', 'ClB'], a: 'ClA', x: [0.05, 0.85], mezza: true }, { da: ['ClA', 'ClB'], a: 'ClB', x: [0.05, 0.85], mezza: true }, { da: 'ClA', a: ['H1', 'ClA'], x: [1.05, 1.9], mezza: true }, { da: ['C', 'H1'], a: ['H1', 'ClA'], x: [1.05, 1.9], mezza: true }, { da: ['C', 'H1'], a: 'C', x: [1.05, 1.9], mezza: true },
      { da: 'C', a: ['C', 'ClC'], x: [2.05, 2.9], mezza: true }, { da: ['ClC', 'ClD'], a: ['C', 'ClC'], x: [2.05, 2.9], mezza: true }, { da: ['ClC', 'ClD'], a: 'ClD', x: [2.05, 2.9], mezza: true }],
    energia: [[0, 0, 'CH₄ + Cl₂'], [1, 243, '2 Cl·'], [1.5, 259, 'ET₁‡'], [2, 250, 'CH₃· + HCl'], [2.5, 254, 'ET₂‡'], [3, 141, 'CH₃Cl + Cl·']], energiaMisurata: true,
    stadi: [[0, 1, ['Inizio: la luce (hν) spezza Cl₂ in due atomi con un elettrone spaiato, i radicali Cl· (243 kJ/mol, l\'energia del legame Cl–Cl). Le frecce a mezza punta muovono UN elettrone.', 'Initiation: light (hν) splits Cl₂ into two atoms with an unpaired electron, Cl· radicals (243 kJ/mol, the Cl–Cl bond energy). Half-headed arrows move ONE electron.']],
      [1, 2, ['Propagazione 1: Cl· strappa un idrogeno al metano. ΔH ≈ +7 kJ/mol (439 per C–H rotto, 432 per H–Cl formato). Il radicale metile CH₃· è quasi piatto.', 'Propagation 1: Cl· pulls a hydrogen off methane. ΔH ≈ +7 kJ/mol (439 for the broken C–H, 432 for the H–Cl formed). The methyl radical CH₃· is almost flat.']],
      [2, 3, ['Propagazione 2: CH₃· prende un cloro da un\'altra molecola di Cl₂ e libera un nuovo Cl·, che ricomincia il ciclo: una reazione a catena. ΔH ≈ −109 kJ/mol (243 rotto, 352 formato per C–Cl).', 'Propagation 2: CH₃· takes a chlorine from another Cl₂ molecule and frees a new Cl·, which starts the cycle again: a chain reaction. ΔH ≈ −109 kJ/mol (243 broken, 352 formed for C–Cl).']]],
    fonti: ['Luo07', 'Clayden']
  });

  /* 9 · Riduzione del carbonile con idruro (NaBH₄/LiAlH₄): H⁻ + H₂C=O → H₃C–O⁻ */
  reg({
    id: 'idruro', titolo: ['Riduzione del carbonile: l\'idruro attacca', 'Carbonyl reduction: hydride attacks'], eq: 'H⁻ + H₂C=O → H₃C–O⁻', N: 1,
    atomi: { C: 'C', O: 'O', H1: 'H', H2: 'H', Hn: 'H' },
    legami: [['C', 'O'], ['C', 'H1'], ['C', 'H2'], ['C', 'Hn']],
    geom: function (x) {
      var u = N(x, [[0, 0], [1, 1]]), dCO = N(x, [[0, 1.22], [1, 1.43]]), O = [dCO, 0, 0];
      var k1 = [Math.cos(120 * DEG), Math.sin(120 * DEG), 0], k2 = [Math.cos(120 * DEG), -Math.sin(120 * DEG), 0];
      var sp = ombrello([1, 0, 0], 109.5 * DEG, 3, 0);   /* sp[0] verso +z (l'idruro), sp[1]/sp[2] gli H */
      var H1 = mul(nrm(lerp(k1, sp[1], u)), 1.09), H2 = mul(nrm(lerp(k2, sp[2], u)), 1.09);
      var dN = N(x, [[0, 3.0], [1, 1.10]]), Hn = mul(sp[0], dN);
      return { pos: { C: [0, 0, 0], O: O, H1: H1, H2: H2, Hn: Hn },
        ord: { 'C-O': N(x, [[0, 2], [1, 1]]), 'C-H1': 1, 'C-H2': 1, 'C-Hn': N(x, [[0, 0], [1, 1]]) },
        car: { Hn: N(x, [[0, -1], [1, 0]]), O: N(x, [[0, 0], [1, -1]]) } };
    },
    frecce: [{ da: 'Hn', a: ['C', 'Hn'], x: [0.1, 0.9] }, { da: ['C', 'O'], a: 'O', x: [0.2, 1.0] }],
    energia: [[0, 0, 'reagenti'], [0.55, 28, 'ET‡'], [1, -58, 'alcossido']],
    stadi: [[0, 1, ['L\'idruro H⁻ (da NaBH₄ o LiAlH₄) porta i suoi due elettroni al carbonio del carbonile, attaccando lungo l\'angolo di Bürgi–Dunitz (~107° rispetto al C=O). Il doppio legame C=O diventa semplice e l\'ossigeno prende la carica negativa: lo ione alcossido. Una protonazione successiva (acqua o un acido) dà l\'alcol.',
      'The hydride H⁻ (from NaBH₄ or LiAlH₄) brings its two electrons to the carbonyl carbon, attacking along the Bürgi–Dunitz angle (~107° to the C=O). The C=O double bond becomes single and oxygen takes the negative charge: the alkoxide ion. A later protonation (water or an acid) gives the alcohol.']]],
    fonti: ['Clayden', 'BurgiDunitz']
  });

  /* 12 · Condensazione aldolica: enolato + carbonile → β-idrossi-carbonile (base) */
  reg({
    id: 'aldolica', titolo: ['Condensazione aldolica: l\'enolato attacca', 'Aldol reaction: the enolate attacks'], eq: '2 CH₃CHO + OH⁻ → CH₃CH(O⁻)CH₂CHO + H₂O', N: 3,
    atomi: { Ca: 'C', Cc: 'C', Oa: 'O', Hc: 'H', Ha1: 'H', Ha2: 'H', Hx: 'H', Ob: 'O', Hb: 'H', Cd: 'C', Od: 'O', Hd: 'H', Me: 'Me' },
    legami: [['Ca', 'Cc'], ['Cc', 'Oa'], ['Cc', 'Hc'], ['Ca', 'Ha1'], ['Ca', 'Ha2'], ['Ca', 'Hx'], ['Ob', 'Hb'], ['Ob', 'Hx'], ['Ca', 'Cd'], ['Cd', 'Od'], ['Cd', 'Hd'], ['Cd', 'Me'], ['Od', 'Hx']],
    geom: function (x) {
      var dCaCc = N(x, [[0, 1.50], [1, 1.40], [2, 1.50], [3, 1.50]]), Cc = [dCaCc, 0, 0];
      var dCcOa = N(x, [[0, 1.22], [1, 1.31], [2, 1.22], [3, 1.22]]), Oa = add(Cc, mul(nrm([0.5, 1.0, 0]), dCcOa));
      var Hc = add(Cc, mul(nrm([0.6, -1.0, 0]), 1.09));
      var thA = N(x, [[0, 109.5], [1, 90], [2, 109.5], [3, 109.5]]) * DEG, D = ombrello([1, 0, 0], thA, 3, 0);
      var Ha1 = mul(D[1], 1.09), Ha2 = mul(D[2], 1.09);
      /* la base (acqua) sta in alto (+y,+z); in fase 3 si allontana portando via OH⁻ */
      var Ob = N(x, [[0, [-0.3, 1.2, 3.5]], [2, [-0.3, 1.2, 3.5]], [3, [-1.1, 2.7, 4.9]]]), Hb = add(Ob, mul(nrm([0.7, 0.5, 0.5]), 0.97));
      /* l'elettrofilo attacca l'altra faccia dell'enolato: arriva da +z spostato in −y */
      var appB = nrm([-0.2, -0.7, 0.9]);
      var dCaCd = N(x, [[0, 3.5], [1, 3.3], [2, 1.54], [3, 1.54]]), Cd = mul(appB, dCaCd);
      var dCdOd = N(x, [[0, 1.22], [1, 1.22], [2, 1.33], [3, 1.43]]);
      /* l'aldeide B è sp² (Od, Hd, Me a ~120°); Od guarda verso la base (+y), per la protonazione finale */
      var Od = add(Cd, mul(nrm([0.1, 0.95, 0.3]), dCdOd));
      var Hd = add(Cd, mul(nrm([1.0, -0.4, 0.2]), 1.09)), Me = add(Cd, mul(nrm([-0.95, -0.4, -0.3]), 1.50));
      var HxOnCa = mul(D[0], 1.09), HxOnOb = add(Ob, mul(nrm(sub([0, 0, 0], Ob)), 0.98)), HxOnOd = add(Od, mul(nrm([0.1, 0.9, 0.3]), 0.97));
      var Hx = x <= 1 ? lerp(HxOnCa, HxOnOb, ss(x)) : x <= 2 ? HxOnOb : lerp(HxOnOb, HxOnOd, ss(x - 2));
      return { pos: { Ca: [0, 0, 0], Cc: Cc, Oa: Oa, Hc: Hc, Ha1: Ha1, Ha2: Ha2, Hx: Hx, Ob: Ob, Hb: Hb, Cd: Cd, Od: Od, Hd: Hd, Me: Me },
        ord: { 'Ca-Cc': N(x, [[0, 1], [1, 2], [2, 1], [3, 1]]), 'Cc-Oa': N(x, [[0, 2], [1, 1], [2, 2], [3, 2]]), 'Cc-Hc': 1, 'Ca-Ha1': 1, 'Ca-Ha2': 1,
          'Ca-Hx': N(x, [[0, 1], [1, 0], [3, 0]]), 'Ob-Hx': N(x, [[0, 0], [0.5, 0.5], [1, 1], [2, 1], [2.5, 0.5], [3, 0]]), 'Ob-Hb': 1,
          'Ca-Cd': N(x, [[0, 0], [1, 0], [2, 1], [3, 1]]), 'Cd-Od': N(x, [[0, 2], [1, 2], [2, 1], [3, 1]]), 'Cd-Hd': 1, 'Cd-Me': 1,
          'Od-Hx': N(x, [[0, 0], [2, 0], [2.5, 0.5], [3, 1]]) },
        car: { Oa: N(x, [[0, 0], [1, -1], [2, 0], [3, 0]]), Od: N(x, [[0, 0], [1, 0], [2, -1], [3, 0]]), Ob: N(x, [[0, -1], [1, 0], [2, 0], [3, -1]]) } };
    },
    frecce: [{ da: 'Ob', a: ['Ca', 'Hx'], x: [0.1, 0.9] }, { da: ['Ca', 'Hx'], a: ['Ca', 'Cc'], x: [0.1, 0.9] }, { da: ['Cc', 'Oa'], a: 'Oa', x: [0.15, 0.95] },
      { da: ['Ca', 'Cc'], a: ['Ca', 'Cd'], x: [1.1, 1.9] }, { da: ['Cd', 'Od'], a: 'Od', x: [1.2, 2.0] },
      { da: 'Od', a: ['Od', 'Hx'], x: [2.1, 2.9] }],
    energia: [[0, 0, 'reagenti'], [0.7, 52, 'ET₁‡'], [1, 18, 'enolato'], [1.7, 45, 'ET₂‡'], [2, -8, 'alcossido'], [2.5, 4, 'ET₃‡'], [3, -42, 'prodotto']],
    stadi: [[0, 1, ['La base (OH⁻) strappa un idrogeno in α al carbonile (quello acido, pKa ~17–20): nasce lo ione enolato, in cui la carica negativa è condivisa per risonanza fra il carbonio in α e l\'ossigeno. È il carbonio nucleofilo che conta per il passo dopo.',
      'The base (OH⁻) removes an α-hydrogen next to the carbonyl (the acidic one, pKa ~17–20): the enolate ion forms, with the negative charge shared by resonance between the α-carbon and the oxygen. The nucleophilic carbon is what matters for the next step.']],
      [1, 2, ['Il carbonio nucleofilo dell\'enolato attacca il carbonio del carbonile di una seconda molecola (l\'elettrofilo): si forma un nuovo legame C–C e la carica negativa passa all\'ossigeno appena diventato alcossido. È il passo che costruisce lo scheletro di carbonio.',
      'The enolate\'s nucleophilic carbon attacks the carbonyl carbon of a second molecule (the electrophile): a new C–C bond forms and the negative charge moves to the oxygen that has just become an alkoxide. This is the step that builds the carbon skeleton.']],
      [2, 3, ['L\'alcossido prende un protone dall\'acqua: si ottiene la β-idrossialdeide (l\'aldolo) e si rigenera l\'OH⁻. Scaldando, una disidratazione (E1cb) darebbe l\'enone α,β-insaturo: è la condensazione aldolica vera e propria.',
      'The alkoxide takes a proton from water: the β-hydroxyaldehyde (the aldol) forms and OH⁻ is regenerated. On heating, a dehydration (E1cb) would give the α,β-unsaturated enone: the aldol condensation proper.']]],
    fonti: ['Clayden']
  });

  /* 11 · Addizione nucleofila al carbonile: formazione di un emiacetale (metossido + formaldeide) */
  reg({
    id: 'emiacetale', titolo: ['Emiacetale: un alcol attacca il carbonile', 'Hemiacetal: an alcohol attacks the carbonyl'], eq: 'CH₃O⁻ + H₂C=O → CH₃O–CH₂–O⁻', N: 1,
    atomi: { C: 'C', O: 'O', H1: 'H', H2: 'H', On: 'O', Men: 'Me' },
    legami: [['C', 'O'], ['C', 'H1'], ['C', 'H2'], ['C', 'On'], ['On', 'Men']],
    geom: function (x) {
      var u = N(x, [[0, 0], [1, 1]]), dCO = N(x, [[0, 1.22], [1, 1.43]]), O = [dCO, 0, 0];
      var k1 = [Math.cos(120 * DEG), Math.sin(120 * DEG), 0], k2 = [Math.cos(120 * DEG), -Math.sin(120 * DEG), 0];
      var sp = ombrello([1, 0, 0], 109.5 * DEG, 3, 0);
      var H1 = mul(nrm(lerp(k1, sp[1], u)), 1.09), H2 = mul(nrm(lerp(k2, sp[2], u)), 1.09);
      var dOn = N(x, [[0, 3.0], [1, 1.43]]), On = mul(sp[0], dOn);
      var Men = add(On, mul(nrm([-0.5, 0.2, 1.2]), 1.43));
      return { pos: { C: [0, 0, 0], O: O, H1: H1, H2: H2, On: On, Men: Men },
        ord: { 'C-O': N(x, [[0, 2], [1, 1]]), 'C-H1': 1, 'C-H2': 1, 'C-On': N(x, [[0, 0], [1, 1]]), 'On-Men': 1 },
        car: { On: N(x, [[0, -1], [1, 0]]), O: N(x, [[0, 0], [1, -1]]) } };
    },
    frecce: [{ da: 'On', a: ['C', 'On'], x: [0.1, 0.9] }, { da: ['C', 'O'], a: 'O', x: [0.2, 1.0] }],
    energia: [[0, 0, 'reagenti'], [0.55, 26, 'ET‡'], [1, -40, 'alcossido tetraedrico']],
    stadi: [[0, 1, ['Il doppietto dell\'ossigeno del metossido (o dell\'alcol, con una base) attacca il carbonio del carbonile seguendo l\'angolo di Bürgi–Dunitz (~107°). Il C=O si apre, il carbonio diventa tetraedrico e la carica negativa va sull\'ossigeno del carbonile: si forma lo ione alcossido, che protonato dà l\'emiacetale. È il primo passo della formazione di acetali e della chiusura ciclica degli zuccheri.',
      'The methoxide (or alcohol, with a base) oxygen lone pair attacks the carbonyl carbon along the Bürgi–Dunitz angle (~107°). The C=O opens, carbon becomes tetrahedral and the negative charge moves to the carbonyl oxygen: the alkoxide ion forms, which on protonation gives the hemiacetal. It is the first step of acetal formation and of the ring closure of sugars.']]],
    fonti: ['Clayden', 'BurgiDunitz']
  });

  /* 10 · Friedel–Crafts: acilazione del benzene (ione acilio CH₃CO⁺ da AlCl₃) */
  (function () {
    var atomi = { Cac: 'C', Oac: 'O', Me: 'Me' }, legami = [['Cac', 'Oac'], ['Cac', 'Me'], ['C1', 'Cac']];
    for (var k = 1; k <= 6; k++) { atomi['C' + k] = 'C'; atomi['H' + k] = 'H'; legami.push(['C' + k, 'C' + (k % 6 + 1)]); legami.push(['C' + k, 'H' + k]); }
    function cc(k) { var a = (k - 1) * 60 * DEG; return [1.39 * Math.cos(a), 0, 1.39 * Math.sin(a)]; }
    reg({
      id: 'friedelcrafts', titolo: ['Friedel–Crafts: l\'anello mette un acile', 'Friedel–Crafts: the ring takes an acyl group'], eq: 'C₆H₆ + CH₃CO⁺ → C₆H₅COCH₃ + H⁺', N: 2,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var pos = {}, C1 = cc(1);
        for (var k = 1; k <= 6; k++) { pos['C' + k] = cc(k); if (k > 1) pos['H' + k] = mul(nrm(cc(k)), 1.39 + 1.08); }
        var aH = N(x, [[0, 0], [1, 52], [2, 52]]) * DEG, uscita = N(x, [[1, 0], [2, 2.6]]);
        pos.H1 = add(C1, mul(nrm(add(mul([1, 0, 0], Math.cos(aH)), [0, -Math.sin(aH), 0])), 1.08 + uscita));
        var aN = N(x, [[0, 90], [1, 52], [1.2, 52], [2, 0]]) * DEG, dN = N(x, [[0, 3.4], [1, 1.54], [2, 1.50]]), dirN = nrm(add(mul([1, 0, 0], Math.cos(aN)), [0, Math.sin(aN), 0]));
        var Np = add(C1, mul(dirN, dN)), ang = N(x, [[0, 180], [1, 122], [2, 120]]) * DEG / 2;
        pos.Cac = Np; pos.Oac = add(Np, mul(nrm(add(mul(dirN, Math.cos(ang)), mul([0, 0, 1], Math.sin(ang)))), 1.22)); pos.Me = add(Np, mul(nrm(add(mul(dirN, Math.cos(ang)), mul([0, 0, -1], Math.sin(ang)))), 1.5));
        var arom = N(x, [[0, 1.5], [1, 1.33], [2, 1.5]]), o = {};
        for (k = 1; k <= 6; k++) { var a = 'C' + k, b = 'C' + (k % 6 + 1); o[a + '-' + b] = (k === 1 || k === 6) ? N(x, [[0, 1.5], [1, 1], [2, 1.5]]) : arom; o[a + '-H' + k] = 1; }
        o['C1-H1'] = N(x, [[0, 1], [1, 1], [1.5, 0.5], [2, 0]]); o['C1-Cac'] = N(x, [[0, 0], [0.7, 0.5], [1, 1]]); o['Cac-Oac'] = N(x, [[0, 3], [1, 2], [2, 2]]); o['Cac-Me'] = 1;
        var sg = N(x, [[0, 0], [1, 1], [1.2, 1], [2, 0]]), h1 = N(x, [[0, 0], [1.2, 0], [2, 1]]);
        return { pos: pos, ord: o, car: { Cac: 1 - sg - h1, C2: sg / 3, C4: sg / 3, C6: sg / 3, H1: h1 } };
      },
      frecce: [{ da: ['C1', 'C2'], a: ['C1', 'Cac'], x: [0.1, 0.95] }, { da: ['Cac', 'Oac'], a: 'Cac', x: [0.2, 1.0] }, { da: ['C1', 'H1'], a: ['C1', 'C2'], x: [1.15, 1.9] }],
      energia: [[0, 0, 'reagenti'], [0.8, 70, 'ET₁‡'], [1, 50, 'complesso σ'], [1.3, 58, 'ET₂‡'], [2, -95, 'prodotti']],
      stadi: [[0, 1, ['Lo ione acilio CH₃CO⁺ (formato dal cloruro acilico con AlCl₃) è un elettrofilo stabilizzato per risonanza: due elettroni π dell\'anello lo attaccano sul carbonio acilico. L\'aromaticità si perde: è lo stadio lento.',
        'The acylium ion CH₃CO⁺ (formed from the acyl chloride with AlCl₃) is a resonance-stabilised electrophile: two π electrons of the ring attack it at the acyl carbon. Aromaticity is lost: this is the slow step.']],
        [1, 1.2, ['Complesso σ (ione arenio): la carica positiva è distribuita su tre carboni dell\'anello, in orto e in para rispetto al nuovo legame.', 'σ complex (arenium ion): the positive charge is spread over three ring carbons, ortho and para to the new bond.']],
        [1.2, 2, ['Il carbonio sp³ perde il suo H⁺ e l\'anello torna aromatico: si ottiene un chetone aromatico (acetofenone). A differenza dell\'alchilazione, l\'acile disattiva l\'anello e non dà poli-sostituzione.', 'The sp³ carbon loses its H⁺ and the ring becomes aromatic again: an aromatic ketone (acetophenone). Unlike alkylation, the acyl group deactivates the ring and avoids poly-substitution.']]],
      fonti: ['Clayden', 'Olah']
    });
  })();

  /* 13 · Alogenazione dell'alchene: addizione ANTI via ione bromonio (Br₂ + etene) */
  reg({
    id: 'bromolo', titolo: ['Alogenazione anti: lo ione bromonio', 'Anti halogenation: the bromonium ion'], eq: 'CH₂=CH₂ + Br₂ → BrCH₂–CH₂Br', N: 2,
    atomi: { Ca: 'C', Cb: 'C', Ha1: 'H', Ha2: 'H', Hb1: 'H', Hb2: 'H', BrA: 'Br', BrB: 'Br' },
    legami: [['Ca', 'Cb'], ['Ca', 'Ha1'], ['Ca', 'Ha2'], ['Cb', 'Hb1'], ['Cb', 'Hb2'], ['BrA', 'BrB'], ['Ca', 'BrA'], ['Cb', 'BrA'], ['Cb', 'BrB']],
    geom: function (x) {
      var dCC = N(x, [[0, 1.34], [1, 1.47], [2, 1.52]]), Ca = [-dCC / 2, 0, 0], Cb = [dCC / 2, 0, 0];
      var pyr = N(x, [[0, 0], [1, 0.25], [2, 0.6]]);
      var Ha1 = add(Ca, mul(nrm([-0.55, 0.83, -pyr]), 1.09)), Ha2 = add(Ca, mul(nrm([-0.55, -0.83, -pyr]), 1.09));
      var Hb1 = add(Cb, mul(nrm([0.55, 0.83, pyr]), 1.09)), Hb2 = add(Cb, mul(nrm([0.55, -0.83, pyr]), 1.09));
      var BrA = N(x, [[0, [0, 0, 3.3]], [1, [0, 0, 1.95]], [2, [-0.76, 0, 1.94]]]);
      var BrB = N(x, [[0, [0.3, 0, 5.6]], [0.5, [3.3, 0, 2.2]], [1, [3.3, 0, -2.4]], [1.5, [1.7, 0, -2.6]], [2, [0.76, 0, -1.94]]]);
      return { pos: { Ca: Ca, Cb: Cb, Ha1: Ha1, Ha2: Ha2, Hb1: Hb1, Hb2: Hb2, BrA: BrA, BrB: BrB },
        ord: { 'Ca-Cb': N(x, [[0, 2], [1, 1], [2, 1]]), 'Ca-Ha1': 1, 'Ca-Ha2': 1, 'Cb-Hb1': 1, 'Cb-Hb2': 1,
          'BrA-BrB': N(x, [[0, 1], [0.8, 0]]), 'Ca-BrA': N(x, [[0, 0], [1, 0.5], [2, 1]]), 'Cb-BrA': N(x, [[0, 0], [1, 0.5], [2, 0]]), 'Cb-BrB': N(x, [[0, 0], [1, 0], [1.2, 0.3], [2, 1]]) },
        car: { BrA: N(x, [[0, 0], [1, 1], [1.1, 1], [2, 0]]), BrB: N(x, [[0, 0], [1, -1], [1.1, -1], [2, 0]]) } };
    },
    frecce: [{ da: ['Ca', 'Cb'], a: 'BrA', x: [0.1, 0.9] }, { da: ['BrA', 'BrB'], a: 'BrB', x: [0.15, 0.95] }, { da: 'BrB', a: ['Cb', 'BrB'], x: [1.15, 1.9] }],
    energia: [[0, 0, 'reagenti'], [0.8, 60, 'ET₁‡'], [1, 35, 'ione bromonio'], [1.6, 50, 'ET₂‡'], [2, -105, 'trans-dibromuro']],
    stadi: [[0, 1, ['Gli elettroni π del doppio legame attaccano una molecola di Br₂ e la rompono: si forma lo ione bromonio ciclico (un ponte a tre atomi, carico +), mentre l\'altro bromo se ne va come ione bromuro Br⁻. Il ponte blocca una faccia dell\'alchene.',
      'The double bond\'s π electrons attack a Br₂ molecule and break it: the cyclic bromonium ion forms (a three-membered bridge, positively charged), while the other bromine leaves as bromide Br⁻. The bridge blocks one face of the alkene.']],
      [1, 2, ['Lo ione bromuro attacca il carbonio dal lato OPPOSTO al ponte (apertura anti): si ottiene il trans-1,2-dibromuro. L\'addizione è stereospecifica anti proprio perché passa dal ponte bromonio, non da un carbocatione libero.',
      'The bromide ion attacks the carbon from the side OPPOSITE the bridge (anti opening): the trans-1,2-dibromide forms. The addition is anti-stereospecific precisely because it goes through the bromonium bridge, not a free carbocation.']]],
    fonti: ['Clayden']
  });

  /* 14 · Eliminazione E1: carbocatione poi perdita di un β-idrogeno (alchene) */
  reg({
    id: 'e1', titolo: ['E1: prima il carbocatione, poi l\'alchene', 'E1: first the carbocation, then the alkene'], eq: '(CH₃)₃C–Br + base → (CH₃)₂C=CH₂ + HBr', N: 2,
    atomi: { Ca: 'C', Cb: 'C', Br: 'Br', Me1: 'Me', Me2: 'Me', Hb1: 'H', Hb2: 'H', Hx: 'H', O: 'O', Ho: 'H' },
    legami: [['Ca', 'Cb'], ['Ca', 'Br'], ['Ca', 'Me1'], ['Ca', 'Me2'], ['Cb', 'Hb1'], ['Cb', 'Hb2'], ['Cb', 'Hx'], ['O', 'Hx'], ['O', 'Ho']],
    geom: function (x) {
      var dCC = N(x, [[0, 1.53], [1, 1.50], [2, 1.34]]), Ca = [0, 0, 0], Cb = [dCC, 0, 0];
      var mz = N(x, [[0, 0.33], [1, 0.1], [2, 0]]);   /* Ca: sp3 → sp2 (i sostituenti si appiattiscono) */
      var Br = add(Ca, mul(nrm([-0.35, 0, -1]), N(x, [[0, 1.97], [1, 3.8], [2, 4.3]])));
      var Me1 = add(Ca, mul(nrm([-0.6, 0.85, mz]), 1.50)), Me2 = add(Ca, mul(nrm([-0.6, -0.85, mz]), 1.50));
      var bz = N(x, [[0, 0.33], [2, 0]]);
      var Hb1 = add(Cb, mul(nrm([0.55, 0.85, bz]), 1.09)), Hb2 = add(Cb, mul(nrm([0.55, -0.85, bz]), 1.09));
      var O = N(x, [[0, [dCC + 0.2, 0, 3.6]], [1, [dCC + 0.1, 0, 2.6]], [2, [dCC - 0.1, 0, 1.9]]]), Ho = add(O, mul(nrm([0.8, 0.5, 0.4]), 0.97));
      var HxOnCb = add(Cb, mul(nrm([0.35, 0, 1]), 1.09)), HxOnO = add(O, mul(nrm(sub(Cb, O)), 0.98));
      var Hx = x <= 1 ? HxOnCb : lerp(HxOnCb, HxOnO, ss(x - 1));
      return { pos: { Ca: Ca, Cb: Cb, Br: Br, Me1: Me1, Me2: Me2, Hb1: Hb1, Hb2: Hb2, Hx: Hx, O: O, Ho: Ho },
        ord: { 'Ca-Cb': N(x, [[0, 1], [1, 1], [2, 2]]), 'Ca-Br': N(x, [[0, 1], [0.8, 0.25], [1, 0]]), 'Ca-Me1': 1, 'Ca-Me2': 1, 'Cb-Hb1': 1, 'Cb-Hb2': 1,
          'Cb-Hx': N(x, [[0, 1], [1, 1], [1.5, 0.5], [2, 0]]), 'O-Hx': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1]]), 'O-Ho': 1 },
        car: { Br: N(x, [[0, 0], [1, -1], [2, -1]]), Ca: N(x, [[0, 0], [1, 1], [1.3, 1], [2, 0]]), O: N(x, [[0, -1], [1.3, -1], [2, 0]]) } };
    },
    frecce: [{ da: ['Ca', 'Br'], a: 'Br', x: [0.1, 0.85] }, { da: 'O', a: ['Cb', 'Hx'], x: [1.1, 1.9] }, { da: ['Cb', 'Hx'], a: ['Ca', 'Cb'], x: [1.1, 1.9] }],
    energia: [[0, 0, 'reagenti'], [0.85, 92, 'ET₁‡'], [1, 78, 'carbocatione 3°'], [1.5, 84, 'ET₂‡'], [2, -18, 'alchene + HBr']],
    stadi: [[0, 1, ['Primo passo (lento): il legame C–Br si rompe da solo e il bromo se ne va con i due elettroni, lasciando un carbocatione terziario, piatto e stabilizzato dai metili. La velocità dipende solo dall\'alogenuro: cinetica del primo ordine, come l\'SN1.',
      'First step (slow): the C–Br bond breaks on its own and bromine leaves with both electrons, leaving a flat tertiary carbocation stabilised by the methyls. The rate depends only on the halide: first-order kinetics, like SN1.']],
      [1, 2, ['Secondo passo: una base strappa un idrogeno in β al carbocatione e si forma il doppio legame C=C. Con più β-idrogeni diversi, una base piccola dà l\'alchene più sostituito (Zaitsev), una base ingombrata quello meno sostituito (Hofmann).',
      'Second step: a base removes a β-hydrogen from the carbocation and the C=C double bond forms. With different β-hydrogens, a small base gives the more substituted alkene (Zaitsev), a bulky base the less substituted one (Hofmann).']]],
    fonti: ['Clayden']
  });

  /* 15 · Idrogenazione catalitica: addizione syn di H₂ all'alchene (Pd, Lindlar) */
  (function () {
    var atomi = { C1: 'C', C2: 'C', H1a: 'H', H1b: 'H', H2a: 'H', H2b: 'H', Ha: 'H', Hb: 'H' };
    var legami = [['C1', 'C2'], ['C1', 'H1a'], ['C1', 'H1b'], ['C2', 'H2a'], ['C2', 'H2b'], ['Ha', 'Hb'], ['C1', 'Ha'], ['C2', 'Hb']];
    var INI = {
      C1: [-0.665, 0, 0], C2: [0.665, 0, 0],
      H1a: [-1.205, 0.935, 0], H1b: [-1.205, -0.935, 0], H2a: [1.205, 0.935, 0], H2b: [1.205, -0.935, 0],
      Ha: [-0.37, 0, -2.0], Hb: [0.37, 0, -2.0]
    };
    var FIN = {
      C1: [-0.765, 0, 0], C2: [0.765, 0, 0],
      H1a: [-1.2, 0.85, 0.5], H1b: [-1.2, -0.85, 0.5], H2a: [1.2, 0.85, 0.5], H2b: [1.2, -0.85, 0.5],
      Ha: [-1.096, 0, -1.049], Hb: [1.096, 0, -1.049]
    };
    reg({
      id: 'idrogenazione', titolo: ['Idrogenazione catalitica: H₂ si addiziona syn', 'Catalytic hydrogenation: H₂ adds syn'], eq: 'CH₂=CH₂ + H₂ →(Pd) CH₃–CH₃', N: 1,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var u = N(x, [[0, 0], [1, 1]]), pos = {};
        Object.keys(INI).forEach(function (c) { pos[c] = lerp(INI[c], FIN[c], u); });
        var o = { 'C1-C2': N(x, [[0, 2], [1, 1]]), 'Ha-Hb': N(x, [[0, 1], [0.6, 0], [1, 0]]), 'C1-Ha': N(x, [[0, 0], [0.4, 0], [1, 1]]), 'C2-Hb': N(x, [[0, 0], [0.4, 0], [1, 1]]) };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [{ da: ['Ha', 'Hb'], a: ['C1', 'Ha'], x: [0.1, 0.8] }, { da: ['C1', 'C2'], a: ['C2', 'Hb'], x: [0.1, 0.8] }],
      energia: [[0, 0, 'reagenti'], [0.5, 45, 'ET‡ sulla superficie'], [1, -137, 'alcano']],
      stadi: [[0, 0.5, ['Sulla superficie del metallo (Pd, Pt o Ni) la molecola di H₂ si spezza e i due idrogeni si legano al catalizzatore. L\'alchene si appoggia con una sola faccia: per questo i due H finiranno dallo stesso lato.', 'On the metal surface (Pd, Pt or Ni) the H₂ molecule splits and the two hydrogens bind to the catalyst. The alkene lies down on one face only: that is why the two H end up on the same side.']],
        [0.5, 1, ['I due idrogeni passano insieme sulla stessa faccia del doppio legame (addizione syn): il C=C diventa un legame semplice C–C e i carboni passano da sp² a sp³. Con il catalizzatore di Lindlar un alchino dà l\'alchene (Z).', 'The two hydrogens move together onto the same face of the double bond (syn addition): the C=C becomes a single C–C bond and the carbons go from sp² to sp³. With Lindlar\'s catalyst an alkyne gives the (Z)-alkene.']]],
      fonti: ['Clayden']
    });
  })();

  /* 16 · Diidrossilazione syn: OsO₄ + alchene → cis-diolo (cicloaddizione [3+2]) */
  (function () {
    var atomi = { Os: 'Os', O1: 'O', O2: 'O', O3: 'O', O4: 'O', C1: 'C', C2: 'C', H1a: 'H', H1b: 'H', H2a: 'H', H2b: 'H' };
    var legami = [['Os', 'O1'], ['Os', 'O2'], ['Os', 'O3'], ['Os', 'O4'], ['C1', 'C2'], ['C1', 'H1a'], ['C1', 'H1b'], ['C2', 'H2a'], ['C2', 'H2b'], ['C1', 'O1'], ['C2', 'O2']];
    var INI = {
      Os: [0, 0, 3.3], O1: [-1.209, 0, 2.091], O2: [1.209, 0, 2.091], O3: [0.987, 0.987, 4.287], O4: [-0.987, -0.987, 4.287],
      C1: [-0.665, 0, 0], C2: [0.665, 0, 0], H1a: [-1.205, 0.935, 0], H1b: [-1.205, -0.935, 0], H2a: [1.205, 0.935, 0], H2b: [1.205, -0.935, 0]
    };
    var FIN = {
      Os: [0, 0, 2.58], O1: [-1.429, 0, 1.25], O2: [1.429, 0, 1.25], O3: [0.747, 1.344, 3.327], O4: [-0.747, -1.344, 3.327],
      C1: [-0.755, 0, 0], C2: [0.755, 0, 0], H1a: [-1.3, 0.85, -0.4], H1b: [-1.3, -0.85, -0.4], H2a: [1.3, 0.85, -0.4], H2b: [1.3, -0.85, -0.4]
    };
    reg({
      id: 'diidrossilazione', titolo: ['Diidrossilazione syn: OsO₄ e il cis-diolo', 'syn Dihydroxylation: OsO₄ and the cis-diol'], eq: 'CH₂=CH₂ + OsO₄ → estere osmato → cis-HOCH₂–CH₂OH', N: 1,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var u = N(x, [[0, 0], [1, 1]]), pos = {};
        Object.keys(INI).forEach(function (c) { pos[c] = lerp(INI[c], FIN[c], u); });
        var o = { 'C1-C2': N(x, [[0, 2], [1, 1]]), 'Os-O1': N(x, [[0, 2], [1, 1]]), 'Os-O2': N(x, [[0, 2], [1, 1]]), 'Os-O3': 2, 'Os-O4': 2, 'C1-O1': N(x, [[0, 0], [0.35, 0], [1, 1]]), 'C2-O2': N(x, [[0, 0], [0.35, 0], [1, 1]]) };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [{ da: ['C1', 'C2'], a: ['C1', 'O1'], x: [0.1, 0.85] }, { da: ['Os', 'O1'], a: 'O1', x: [0.1, 0.85] }, { da: ['Os', 'O2'], a: ['C2', 'O2'], x: [0.1, 0.85] }],
      energia: [[0, 0, 'reagenti'], [0.5, 30, 'ET‡ [3+2]'], [1, -95, 'estere osmato']],
      stadi: [[0, 0.5, ['Il tetrossido di osmio OsO₄ avvicina all\'alchene due dei suoi ossigeni. Sei elettroni si muovono insieme in un anello (cicloaddizione [3+2]): nessuna carica, nessun intermedio, i due ossigeni arrivano dalla stessa faccia.', 'Osmium tetroxide OsO₄ brings two of its oxygens up to the alkene. Six electrons move together in a ring ([3+2] cycloaddition): no charge, no intermediate, the two oxygens arrive from the same face.']],
        [0.5, 1, ['Si forma l\'estere osmato ciclico a cinque termini: il C=C è ora un C–C semplice e ogni carbonio porta un ossigeno dallo stesso lato. L\'idrolisi (non mostrata) libera il cis-diolo. Con NMO l\'osmio si rigenera e ne basta una quantità catalitica (Upjohn).', 'The five-membered cyclic osmate ester forms: the C=C is now a single C–C and each carbon carries an oxygen on the same side. Hydrolysis (not shown) releases the cis-diol. With NMO the osmium is regenerated and only a catalytic amount is needed (Upjohn).']]],
      fonti: ['Clayden']
    });
  })();

  /* 17 · Riarrangiamento di Claisen [3,3]: l'anello a sedia sposta i legami */
  (function () {
    var atomi = { Ca: 'C', Cb: 'C', O: 'O', Cc: 'C', Cd: 'C', Ce: 'C', Ha1: 'H', Ha2: 'H', Hb: 'H', Hc1: 'H', Hc2: 'H', Hd: 'H', He1: 'H', He2: 'H' };
    var legami = [['Ca', 'Cb'], ['Cb', 'O'], ['O', 'Cc'], ['Cc', 'Cd'], ['Cd', 'Ce'], ['Ca', 'Ce'], ['Ca', 'Ha1'], ['Ca', 'Ha2'], ['Cb', 'Hb'], ['Cc', 'Hc1'], ['Cc', 'Hc2'], ['Cd', 'Hd'], ['Ce', 'He1'], ['Ce', 'He2']];
    var INI = {
      Ca: [1.394, 0.221, -0.511],
      Cb: [0.633, 1.096, 0.364],
      O: [-0.633, 1.096, -0.364],
      Cc: [-1.266, 0, 0.364],
      Cd: [-0.633, -1.096, -0.364],
      Ce: [0.505, -1.318, 0.511],
      Ha1: [2.48, 0.298, -0.557],
      Ha2: [1.289, 0.298, -1.593],
      Hb: [0.92, 1.601, 1.286],
      Hc1: [-2.355, 0, 0.413],
      Hc2: [-1.163, 0, 1.449],
      Hd: [-0.926, -1.597, -1.286],
      He1: [0.982, -2.297, 0.557],
      He2: [0.387, -1.265, 1.593]
    };
    var FIN = {
      Ca: [1.266, 0, -0.364],
      Cb: [0.633, 1.096, 0.364],
      O: [-0.505, 1.318, -0.511],
      Cc: [-1.394, -0.221, 0.511],
      Cd: [-0.633, -1.096, -0.364],
      Ce: [0.633, -1.096, 0.364],
      Ha1: [2.355, 0, -0.413],
      Ha2: [1.163, 0, -1.449],
      Hb: [0.926, 1.597, 1.286],
      Hc1: [-2.48, -0.298, 0.557],
      Hc2: [-1.289, -0.298, 1.593],
      Hd: [-0.92, -1.601, -1.286],
      He1: [1.177, -2.039, 0.413],
      He2: [0.582, -1.008, 1.449]
    };
    reg({
      id: 'claisen', titolo: ['Riarrangiamento di Claisen [3,3]: l\'anello a sedia', 'Claisen [3,3] rearrangement: the chair ring'], eq: 'CH₂=CH–O–CH₂–CH=CH₂ → CH₂=CH–CH₂–CH₂–CHO', N: 1,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var u = N(x, [[0, 0], [1, 1]]), pos = {};
        Object.keys(INI).forEach(function (c) { pos[c] = lerp(INI[c], FIN[c], u); });
        var o = {
          'Ca-Cb': N(x, [[0, 2], [1, 1]]), 'Cb-O': N(x, [[0, 1], [1, 2]]),
          'O-Cc': N(x, [[0, 1], [0.6, 0], [1, 0]]), 'Cc-Cd': N(x, [[0, 1], [1, 2]]),
          'Cd-Ce': N(x, [[0, 2], [1, 1]]), 'Ca-Ce': N(x, [[0, 0], [0.4, 0], [1, 1]])
        };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [
        { da: ['Ca', 'Cb'], a: ['Ca', 'Ce'], x: [0.1, 0.85] },
        { da: ['Cd', 'Ce'], a: ['Cc', 'Cd'], x: [0.1, 0.85] },
        { da: ['O', 'Cc'], a: ['Cb', 'O'], x: [0.1, 0.85] }
      ],
      energia: [[0, 0, 'etere allil-vinilico'], [0.5, 128, 'ET‡ a sedia'], [1, -83, 'composto γ,δ-insaturo']],
      stadi: [[0, 0.5, ['I sei atomi (due carboni, l\'ossigeno e tre carboni) si dispongono in un anello a sei termini a forma di sedia. Sei elettroni cominciano a muoversi tutti insieme, in cerchio: nessuna carica, nessun intermedio. È una reazione concertata, come la Diels–Alder ma «sigmatropica».', 'The six atoms (two carbons, the oxygen and three carbons) arrange in a six-membered chair ring. Six electrons start moving all together, in a circle: no charge, no intermediate. It is a concerted reaction, like Diels–Alder but "sigmatropic".']],
        [0.5, 1, ['Il legame σ C–O si rompe mentre si forma il nuovo legame σ C–C dall\'altra parte dell\'anello: i doppi legami si spostano di un posto (shift [3,3]) e nasce un carbonile. L\'etere allil-vinilico diventa un\'aldeide γ,δ-insatura. La versione con esteri è la Claisen–Ireland; con enoli, la Claisen aromatica sposta l\'allile sull\'anello.', 'The C–O σ bond breaks while the new C–C σ bond forms on the other side of the ring: the double bonds shift by one place ([3,3] shift) and a carbonyl is born. The allyl vinyl ether becomes a γ,δ-unsaturated aldehyde. The ester version is the Ireland–Claisen; with phenol enols, the aromatic Claisen moves the allyl onto the ring.']]],
      fonti: ['Clayden', 'WoodwardHoffmann']
    });
  })();

  /* 18 · Olefinazione di Wittig: dall'ilide all'ossafosfetano, poi all'alchene */
  (function () {
    var atomi = { P: 'P', C1: 'C', C2: 'C', O: 'O', Hp1: 'H', Hp2: 'H', Hp3: 'H', H1a: 'H', H1b: 'H', H2a: 'H', H2b: 'H' };
    var legami = [['P', 'C1'], ['C1', 'C2'], ['C2', 'O'], ['O', 'P'], ['P', 'Hp1'], ['P', 'Hp2'], ['P', 'Hp3'], ['C1', 'H1a'], ['C1', 'H1b'], ['C2', 'H2a'], ['C2', 'H2b']];
    var R = {
      P: [0, 0, 0], C1: [1.662, 0, 0.166], C2: [1.982, 3.219, -0.192], O: [0.783, 3.28, -0.34],
      Hp1: [-0.687, 1.117, -0.544], Hp2: [-0.661, -0.968, -0.801], Hp3: [-0.854, -0.15, 1.125],
      H1a: [2.199, -0.931, 0.059], H1b: [2.199, 0.931, 0.059], H2a: [2.47, 2.265, -0.324], H2b: [2.564, 4.119, -0.324]
    };
    var MID = {
      P: [0, 0, 0], C1: [1.8, 0, 0.18], C2: [1.8, 1.54, 0], O: [0.342, 1.614, -0.18],
      Hp1: [-1.274, 0.412, -0.472], Hp2: [0.029, -1.217, -0.732], Hp3: [-0.483, -0.578, 1.204],
      H1a: [2.331, -0.545, -0.601], H1b: [2.156, -0.34, 1.153], H2a: [2.362, 1.874, -0.872], H2b: [2.156, 2.079, 0.878]
    };
    var PR = {
      P: [0, 0, 0], C1: [3.39, -0.036, 0.356], C2: [3.39, 1.285, 0.201], O: [0.305, 1.439, -0.161],
      Hp1: [-1.256, -0.536, -0.39], Hp2: [0.778, -0.996, -0.647], Hp3: [0.021, -0.621, 1.277],
      H1a: [2.461, -0.572, 0.23], H1b: [4.319, -0.572, 0.23], H2a: [4.319, 1.821, 0.327], H2b: [2.461, 1.821, 0.327]
    };
    reg({
      id: 'wittig', titolo: ['Olefinazione di Wittig: l\'ossafosfetano a quattro', 'Wittig olefination: the four-membered oxaphosphetane'], eq: 'R₃P=CH₂ + O=CH₂ → [ossafosfetano] → CH₂=CH₂ + R₃P=O', N: 2,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var A = x <= 1 ? R : MID, B = x <= 1 ? MID : PR;
        var u = x <= 1 ? N(x, [[0, 0], [1, 1]]) : N(x, [[1, 0], [2, 1]]);
        var pos = {};
        Object.keys(A).forEach(function (c) { pos[c] = lerp(A[c], B[c], u); });
        var o = {
          'P-C1': N(x, [[0, 2], [1, 1], [1.6, 0], [2, 0]]),
          'C2-O': N(x, [[0, 2], [1, 1], [1.6, 0], [2, 0]]),
          'C1-C2': N(x, [[0, 0], [0.4, 0], [1, 1], [2, 2]]),
          'O-P': N(x, [[0, 0], [0.4, 0], [1, 1], [2, 2]])
        };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [
        { da: ['P', 'C1'], a: ['C1', 'C2'], x: [0.1, 0.9] },
        { da: ['C2', 'O'], a: ['O', 'P'], x: [0.1, 0.9] },
        { da: ['P', 'C1'], a: ['C1', 'C2'], x: [1.1, 1.9] },
        { da: ['C2', 'O'], a: ['O', 'P'], x: [1.1, 1.9] }
      ],
      energia: [[0, 0, 'ilide + aldeide'], [0.5, 20, 'ET₁‡ [2+2]'], [1, -30, 'ossafosfetano'], [1.5, 45, 'ET₂‡ retro-[2+2]'], [2, -250, 'alchene + ossido di fosfina']],
      stadi: [[0, 1, ['Il carbanio dell\'ilide (R₃P=CH₂) attacca il carbonio del carbonile mentre l\'ossigeno si lega al fosforo: in un unico passaggio concertato, a forma di [2+2], nasce l\'ossafosfetano, un anello a quattro termini fosforo–carbonio–carbonio–ossigeno. È il passaggio che decide la stereochimica (ilidi non stabilizzate → cis/Z).', 'The ylide carbanion (R₃P=CH₂) attacks the carbonyl carbon while the oxygen bonds to phosphorus: in a single concerted, [2+2]-like step the oxaphosphetane is born, a four-membered phosphorus–carbon–carbon–oxygen ring. This step sets the stereochemistry (non-stabilised ylides → cis/Z).']],
      [1, 2, ['L\'ossafosfetano collassa in una retro-[2+2]: i legami P–C e C–O si rompono insieme mentre si formano il doppio legame C=C dell\'alchene e il fortissimo doppio legame P=O. È proprio la forza del legame P=O (~545 kJ/mol) a trascinare l\'intera reazione. L\'ossido di fosfina (R₃P=O) è il sottoprodotto.', 'The oxaphosphetane collapses in a retro-[2+2]: the P–C and C–O bonds break together while the alkene C=C double bond and the very strong P=O double bond form. It is the strength of the P=O bond (~545 kJ/mol) that drives the whole reaction. The phosphine oxide (R₃P=O) is the by-product.']]],
      fonti: ['Clayden', 'Wittig53']
    });
  })();

  /* 19 · Epossidazione (mCPBA): il trasferimento «a farfalla» dell'ossigeno */
  (function () {
    var atomi = { C1: 'C', C2: 'C', Ot: 'O', Ob: 'O', Cp: 'C', Oc: 'O', Hp: 'H', Hf: 'H', H1a: 'H', H1b: 'H', H2a: 'H', H2b: 'H' };
    var legami = [['C1', 'C2'], ['C1', 'Ot'], ['C2', 'Ot'], ['Ot', 'Ob'], ['Ot', 'Hp'], ['Oc', 'Hp'], ['Cp', 'Oc'], ['Cp', 'Ob'], ['Cp', 'Hf'], ['C1', 'H1a'], ['C1', 'H1b'], ['C2', 'H2a'], ['C2', 'H2b']];
    var INI = {
      C1: [-0.665, 0, 0], C2: [0.665, 0, 0], Ot: [0, -0.25, 1.95], Ob: [0, 0.84, 2.93],
      Cp: [0, 2.1, 2.5], Oc: [0, 1.75, 1.35], Hp: [0, 0.679, 1.671], Hf: [0, 3.07, 2.997],
      H1a: [-1.205, 0.935, 0], H1b: [-1.205, -0.935, 0], H2a: [1.205, -0.935, 0], H2b: [1.205, 0.935, 0]
    };
    var FIN = {
      C1: [-0.735, 0, 0], C2: [0.735, 0, 0], Ot: [0, 0, 1.227], Ob: [0, 0.955, 2.891],
      Cp: [0, 2.1, 2.5], Oc: [0, 1.71, 1.218], Hp: [0, 1.427, 0.29], Hf: [0, 3.07, 2.997],
      H1a: [-1.286, 0.887, -0.312], H1b: [-1.286, -0.887, -0.312], H2a: [1.286, -0.887, -0.312], H2b: [1.286, 0.887, -0.312]
    };
    reg({
      id: 'epossidazione', titolo: ['Epossidazione (mCPBA): il trasferimento «a farfalla»', 'Epoxidation (mCPBA): the "butterfly" oxygen transfer'], eq: 'C=C + RCO₃H → epossido + RCO₂H', N: 1,
      atomi: atomi, legami: legami,
      geom: function (x) {
        var u = N(x, [[0, 0], [1, 1]]), pos = {};
        Object.keys(INI).forEach(function (c) { pos[c] = lerp(INI[c], FIN[c], u); });
        var o = {
          'C1-C2': N(x, [[0, 2], [1, 1]]), 'C1-Ot': N(x, [[0, 0], [1, 1]]), 'C2-Ot': N(x, [[0, 0], [1, 1]]),
          'Ot-Ob': N(x, [[0, 1], [1, 0]]), 'Ot-Hp': N(x, [[0, 1], [0.5, 0], [1, 0]]), 'Oc-Hp': N(x, [[0, 0], [0.5, 1], [1, 1]]),
          'Cp-Oc': N(x, [[0, 2], [1, 1]]), 'Cp-Ob': N(x, [[0, 1], [1, 2]])
        };
        legami.forEach(function (l) { if (o[l[0] + '-' + l[1]] == null) o[l[0] + '-' + l[1]] = 1; });
        return { pos: pos, ord: o, car: {} };
      },
      frecce: [
        { da: ['C1', 'C2'], a: ['C1', 'Ot'], x: [0.1, 0.9] },
        { da: ['Ot', 'Ob'], a: ['C2', 'Ot'], x: [0.1, 0.9] },
        { da: ['Ot', 'Hp'], a: ['Oc', 'Hp'], x: [0.1, 0.9] },
        { da: ['Cp', 'Oc'], a: ['Cp', 'Ob'], x: [0.1, 0.9] }
      ],
      energia: [[0, 0, 'alchene + perossiacido'], [0.5, 62, 'ET‡ «a farfalla»'], [1, -146, 'epossido + acido carbossilico']],
      stadi: [[0, 1, ['In un unico passaggio concertato — lo stato di transizione «a farfalla» (Bartlett) — l\'ossigeno terminale del perossiacido si trasferisce ai due carboni del doppio legame dalla stessa faccia (addizione syn): nasce l\'anello a tre termini dell\'epossido. Nello stesso istante il legame O–O si rompe, il protone acido migra sull\'ossigeno carbonilico e il perossiacido diventa acido carbossilico. Nessuna carica, nessun intermedio: la stereochimica dell\'alchene è conservata nell\'epossido.', 'In a single concerted step — the "butterfly" transition state (Bartlett) — the terminal oxygen of the peroxyacid is delivered to both carbons of the double bond from the same face (syn addition): the three-membered epoxide ring is born. At the same moment the O–O bond breaks, the acidic proton migrates to the carbonyl oxygen and the peroxyacid becomes a carboxylic acid. No charge, no intermediate: the alkene stereochemistry is retained in the epoxide.']]],
      fonti: ['Clayden', 'Bartlett50']
    });
  })();

  /* 20 · Ossidazione di un alcol secondario a chetone: eliminazione sin ciclica
     dall'estere attivato (il cuore comune a Jones/PCC/PDC via estere cromato, a
     Swern via alcossisolfonio, a Dess–Martin/IBX via estere di iodio(V), a
     TEMPO e Oppenauer: in tutti, un β-idrogeno parte verso un ossigeno del
     reagente in uno stato di transizione ciclico mentre si forma il C=O). */
  reg({
    id: 'ossidazionealcol',
    titolo: ['Ossidazione di alcol: l’eliminazione sin ciclica', 'Alcohol oxidation: the cyclic syn-elimination'],
    eq: 'R₂CH–O–[Cr] → R₂C=O + [Cr–H ridotto]', N: 1,
    atomi: { Cc: 'C', Me1: 'Me', Me2: 'Me', Hc: 'H', Oo: 'O', Cr: 'Cr', Ob: 'O', Oc: 'O' },
    legami: [['Cc', 'Me1'], ['Cc', 'Me2'], ['Cc', 'Hc'], ['Cc', 'Oo'], ['Oo', 'Cr'], ['Cr', 'Ob'], ['Ob', 'Hc'], ['Cr', 'Oc']],
    geom: function (x) {
      var Cc = [0, 0, 0];
      var Me1 = mul(nrm([-0.95, 1.05, 0.35]), 1.52);
      var Me2 = mul(nrm([-0.95, -1.05, -0.35]), 1.52);
      var dirOo = nrm([0.55, 0.83, 0]), dCO = N(x, [[0, 1.40], [1, 1.21]]);
      var Oo = mul(dirOo, dCO);
      var Cr0 = add(Oo, mul(nrm([0.95, -0.1, 0.0]), 1.75));
      var Oc0 = add(Cr0, mul(nrm([0.9, 0.5, 0.6]), 1.60));
      var Ob0 = add(Cr0, mul(nrm([-0.2, -0.95, 0.1]), 1.60));
      var Hc0 = add(Cc, mul(nrm([0.75, -0.55, 0.30]), 1.10));
      var shift = [1.7, -1.5, 0.9];
      var Cr1 = add(Cr0, shift), Oc1 = add(Oc0, shift);
      var Ob1 = add(Cr1, mul(nrm([-0.3, -0.9, 0.2]), 1.70));
      var Hc1 = add(Ob1, mul(nrm(sub(Cc, Ob1)), 0.98));
      var Cr = N(x, [[0, Cr0], [1, Cr1]]), Oc = N(x, [[0, Oc0], [1, Oc1]]);
      var Ob = N(x, [[0, Ob0], [1, Ob1]]), Hc = N(x, [[0, Hc0], [1, Hc1]]);
      return { pos: { Cc: Cc, Me1: Me1, Me2: Me2, Hc: Hc, Oo: Oo, Cr: Cr, Ob: Ob, Oc: Oc },
        ord: { 'Cc-Me1': 1, 'Cc-Me2': 1, 'Cc-Hc': N(x, [[0, 1], [1, 0]]), 'Cc-Oo': N(x, [[0, 1], [1, 2]]),
          'Oo-Cr': N(x, [[0, 1], [1, 0]]), 'Cr-Ob': N(x, [[0, 2], [1, 1]]), 'Ob-Hc': N(x, [[0, 0], [1, 1]]), 'Cr-Oc': 2 },
        car: {} };
    },
    frecce: [
      { da: 'Ob', a: ['Ob', 'Hc'], x: [0.1, 0.9] },
      { da: ['Cc', 'Hc'], a: ['Cc', 'Oo'], x: [0.15, 0.95] },
      { da: ['Oo', 'Cr'], a: 'Cr', x: [0.2, 1.0] }
    ],
    energia: [[0, 0, 'estere attivato'], [0.5, 42, 'ET‡ ciclico'], [1, -58, 'chetone + metallo ridotto']],
    stadi: [[0, 1, ['L’alcol è già legato al reagente ossidante come estere attivato (estere cromato con Jones/PCC/PDC, alcossisolfonio con Swern, estere di iodio(V) con Dess–Martin/IBX). In un unico passo concertato un ossigeno dell’ossidante strappa l’idrogeno sul carbonio del carbinolo attraverso uno stato di transizione ciclico (a cinque/sei termini): nello stesso istante gli elettroni di quel legame C–H formano il doppio legame C=O e il legame O–metallo si rompe, riducendo il metallo (Cr(VI)→Cr(IV)). Nasce il chetone (o l’aldeide, da un alcol primario). È il cuore comune a tutte le ossidazioni di alcol: cambia solo l’atomo che porta via l’idrogeno.',
      'The alcohol is already bound to the oxidant as an activated ester (chromate ester with Jones/PCC/PDC, alkoxysulfonium with Swern, iodine(V) ester with Dess–Martin/IBX). In a single concerted step an oxygen of the oxidant removes the hydrogen on the carbinol carbon through a cyclic (five/six-membered) transition state: at the same moment the electrons of that C–H bond form the C=O double bond and the O–metal bond breaks, reducing the metal (Cr(VI)→Cr(IV)). The ketone forms (or the aldehyde, from a primary alcohol). This is the core shared by every alcohol oxidation: only the atom that carries off the hydrogen changes.']]],
    fonti: ['Clayden', 'Westheimer49']
  });

  /* 21 · Ciclo catalitico al palladio (cross-coupling): Pd(0) → addizione ossidativa → transmetallazione → eliminazione riduttiva → Pd(0) */
  reg({
    id: 'crosscoupling',
    titolo: ['Cross-coupling al palladio: il ciclo catalitico', 'Palladium cross-coupling: the catalytic cycle'],
    eq: 'Ar–Br + Ar′–[B] →(Pd) Ar–Ar′ (+ [B]–Br)', N: 3,
    atomi: { Pd: 'Pd', P1: 'P', P2: 'P', C1: 'C', Br: 'Br', C2: 'C', B: 'B' },
    legami: [['Pd', 'P1'], ['Pd', 'P2'], ['Pd', 'C1'], ['Pd', 'Br'], ['Pd', 'C2'], ['C1', 'Br'], ['C2', 'B'], ['B', 'Br'], ['C1', 'C2']],
    geom: function (x) {
      var Pd = [0, 0, 0], P1 = [-2.32, 0, 0], P2 = [0, 0, -2.32];
      var C2wait = [-1.6, 0, 4.8];
      var Bwait = add(C2wait, mul(nrm(sub(Pd, C2wait)), 1.56));
      var Br2 = [2.6, 0, 4.6], B2 = add(Br2, mul(nrm([0.6, 0, 0.8]), 1.90));
      var C1 = N(x, [[0, [3.6, 0, 2.4]], [1, [2.02, 0, 0]], [2, [2.02, 0, 0]], [3, [2.32, 0, 1.30]]]);
      var Br = N(x, [[0, [3.02, 0, 4.24]], [1, [0, 0, 2.50]], [2, Br2], [3, Br2]]);
      var B = N(x, [[0, Bwait], [1, Bwait], [2, B2], [3, B2]]);
      var C2 = N(x, [[0, C2wait], [1, C2wait], [2, [0, 0, 2.02]], [3, [1.30, 0, 2.32]]]);
      return { pos: { Pd: Pd, P1: P1, P2: P2, C1: C1, Br: Br, C2: C2, B: B },
        ord: { 'Pd-P1': 1, 'Pd-P2': 1,
          'Pd-C1': N(x, [[0, 0], [0.5, 0.5], [1, 1], [2, 1], [2.5, 0.5], [3, 0]]),
          'Pd-Br': N(x, [[0, 0], [0.5, 0.5], [1, 1], [1.5, 0.5], [2, 0], [3, 0]]),
          'Pd-C2': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1], [2.5, 0.5], [3, 0]]),
          'C1-Br': N(x, [[0, 1], [0.5, 0.5], [1, 0], [3, 0]]),
          'C2-B': N(x, [[0, 1], [1, 1], [1.5, 0.5], [2, 0], [3, 0]]),
          'B-Br': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1], [3, 1]]),
          'C1-C2': N(x, [[0, 0], [2, 0], [2.5, 0.5], [3, 1]]) },
        car: {} };
    },
    frecce: [
      { da: ['C1', 'Br'], a: 'Pd', x: [0.12, 0.92] },
      { da: 'Pd', a: ['Pd', 'C1'], x: [0.12, 0.92] },
      { da: ['C2', 'B'], a: ['Pd', 'C2'], x: [1.12, 1.92] },
      { da: ['Pd', 'Br'], a: ['B', 'Br'], x: [1.12, 1.92] },
      { da: ['Pd', 'C1'], a: ['C1', 'C2'], x: [2.12, 2.92] },
      { da: ['Pd', 'C2'], a: ['C1', 'C2'], x: [2.12, 2.92] }
    ],
    energia: [[0, 0, 'reagenti: Pd(0) + Ar–Br + Ar′–[B]'], [0.5, 60, 'ET‡ addizione ossidativa'], [1, -30, 'Ar–Pd(II)–Br'], [1.5, 20, 'ET‡ transmetallazione'], [2, -52, 'Ar–Pd(II)–Ar′'], [2.5, -8, 'ET‡ eliminazione riduttiva'], [3, -140, 'Ar–Ar′ + Pd(0) rigenerato']],
    stadi: [
      [0, 1, ['Addizione ossidativa. Il palladio(0) ricco di elettroni si inserisce nel legame Ar–Br del reagente arilico: il doppietto σ del legame C–Br entra sul metallo e una coppia del metallo va sul carbonio. In un solo atto concertato nasce il complesso aril–palladio(II)–bromuro: il palladio passa da Pd(0) a Pd(II) (si «ossida», da cui il nome) e i due nuovi legami Pd–C e Pd–Br stanno cis fra loro. Con gli alogenuri meno reattivi (Ar–Cl) è spesso lo stadio che decide la velocità.',
        'Oxidative addition. Electron-rich palladium(0) inserts into the Ar–Br bond of the aryl halide: the σ electron pair of the C–Br bond moves onto the metal and a metal lone pair moves onto carbon. In one concerted act the aryl–palladium(II)–bromide complex forms: palladium goes from Pd(0) to Pd(II) (it is «oxidised», hence the name) and the two new Pd–C and Pd–Br bonds are cis to each other. With the less reactive halides (Ar–Cl) it is often the rate-determining step.']],
      [1, 2, ['Transmetallazione. Il secondo partner aromatico arriva legato a un metallo/metalloide (il boro nella reazione di Suzuki–Miyaura, lo zinco in Negishi, lo stagno in Stille, il silicio in Hiyama): con l’aiuto della base il gruppo arilico passa dal boro al palladio, mentre il bromuro lascia il palladio e va sul boro. Nasce il complesso diaril–palladio(II), con i due arili cis; il palladio resta Pd(II). È il passaggio che cambia da una variante di cross-coupling all’altra.',
        'Transmetalation. The second aromatic partner arrives bound to a metal/metalloid (boron in Suzuki–Miyaura, zinc in Negishi, tin in Stille, silicon in Hiyama): with the help of the base the aryl group moves from boron to palladium, while bromide leaves palladium and goes onto boron. The diaryl–palladium(II) complex forms, with the two aryls cis; palladium stays Pd(II). This is the step that changes from one cross-coupling variant to the next.']],
      [2, 3, ['Eliminazione riduttiva. I due gruppi arilici cis sul palladio si uniscono: gli elettroni dei legami Pd–C formano il nuovo legame C–C del biarile e il metallo torna Pd(0) (si «riduce»). Esce il prodotto Ar–Ar′ e il catalizzatore rigenerato riparte: un’unica molecola di palladio percorre il ciclo migliaia di volte. Perché funzioni i due arili devono stare cis; leganti ingombranti e ricchi di elettroni (fosfine) accelerano proprio questo passo.',
        'Reductive elimination. The two cis aryl groups on palladium join: the electrons of the Pd–C bonds form the new C–C bond of the biaryl and the metal returns to Pd(0) (it is «reduced»). The Ar–Ar′ product leaves and the regenerated catalyst starts again: a single palladium molecule runs the cycle thousands of times. For it to work the two aryls must be cis; bulky, electron-rich ligands (phosphines) speed up exactly this step.']]
    ],
    fonti: ['Clayden', 'Hartwig10', 'MiyauraSuzuki95']
  });

  /* 22 · Reazione di Heck (Mizoroki–Heck): ciclo catalitico al palladio con inserzione migratoria */
  reg({
    id: 'heck',
    titolo: ['Reazione di Heck: il ciclo catalitico al palladio', 'Heck reaction: the palladium catalytic cycle'],
    eq: 'Ar–Br + CH₂=CHR →(Pd) Ar–CH=CHR (+ HBr)', N: 4,
    atomi: { Pd: 'Pd', P1: 'P', P2: 'P', C1: 'C', Br: 'Br', Ca: 'C', Cb: 'C', Ha: 'H' },
    legami: [['Pd', 'P1'], ['Pd', 'P2'], ['Pd', 'C1'], ['Pd', 'Br'], ['Pd', 'Cb'], ['Pd', 'Ha'],
             ['C1', 'Br'], ['C1', 'Ca'], ['Ca', 'Cb'], ['Ca', 'Ha'], ['Br', 'Ha']],
    geom: function (x) {
      var Pd = [0, 0, 0], P1 = [-2.32, 0, 0], P2 = [0, 0, -2.32];
      var C1 = N(x, [[0, [3.40, 0, 2.80]], [1, [2.02, 0, 0]], [2, [2.65, 0, 2.25]], [3, [2.80, 0, 2.90]], [4, [3.00, 0, 4.17]]]);
      var Br = N(x, [[0, [3.97, 0, 4.61]], [1, [0, 0, 2.45]], [2, [2.45, 0, 0]], [3, [2.45, 0, 0]], [4, [-1.80, 0, 2.50]]]);
      var Ca = N(x, [[0, [-1.50, 0, 3.80]], [1, [-1.20, 0, 3.40]], [2, [1.30, 0, 2.90]], [3, [1.50, 0, 3.00]], [4, [1.90, 0, 3.20]]]);
      var Cb = N(x, [[0, [-0.57, 0, 4.75]], [1, [-0.30, 0, 4.30]], [2, [0, 0, 2.05]], [3, [0.70, 0, 3.90]], [4, [0.97, 0, 4.15]]]);
      var Ha = N(x, [[0, [-1.20, 1.00, 3.80]], [1, [-0.90, 1.00, 3.40]], [1.5, [0.35, 1.55, 3.15]], [2, [1.60, 1.10, 2.90]], [2.5, [1.45, 0.90, 2.60]], [3, [0.90, 0, 1.00]], [4, [-2.22, 1.34, 2.50]]]);
      return { pos: { Pd: Pd, P1: P1, P2: P2, C1: C1, Br: Br, Ca: Ca, Cb: Cb, Ha: Ha },
        ord: {
          'Pd-P1': 1, 'Pd-P2': 1,
          'Pd-C1': N(x, [[0, 0], [0.5, 0.5], [1, 1], [1.5, 0.5], [2, 0], [4, 0]]),
          'Pd-Br': N(x, [[0, 0], [0.5, 0.5], [1, 1], [3, 1], [3.5, 0.5], [4, 0]]),
          'Pd-Cb': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1], [2.5, 0.5], [3, 0], [4, 0]]),
          'Pd-Ha': N(x, [[0, 0], [2, 0], [2.5, 0.5], [3, 1], [3.5, 0.5], [4, 0]]),
          'C1-Br': N(x, [[0, 1], [0.5, 0.5], [1, 0], [4, 0]]),
          'C1-Ca': N(x, [[0, 0], [1, 0], [1.5, 0.5], [2, 1], [4, 1]]),
          'Ca-Cb': N(x, [[0, 2], [1, 2], [1.5, 1.5], [2, 1], [2.5, 1.5], [3, 2], [4, 2]]),
          'Ca-Ha': N(x, [[0, 1], [2, 1], [2.5, 0.5], [3, 0], [4, 0]]),
          'Br-Ha': N(x, [[0, 0], [3, 0], [3.5, 0.5], [4, 1]]) },
        car: {} };
    },
    frecce: [
      { da: ['C1', 'Br'], a: 'Pd', x: [0.12, 0.92] },
      { da: 'Pd', a: ['Pd', 'C1'], x: [0.12, 0.92] },
      { da: ['Pd', 'C1'], a: ['C1', 'Ca'], x: [1.12, 1.92] },
      { da: ['Ca', 'Cb'], a: ['Pd', 'Cb'], x: [1.12, 1.92] },
      { da: ['Ca', 'Ha'], a: ['Pd', 'Ha'], x: [2.12, 2.92] },
      { da: ['Pd', 'Cb'], a: ['Ca', 'Cb'], x: [2.12, 2.92] },
      { da: ['Pd', 'Ha'], a: ['Br', 'Ha'], x: [3.12, 3.92] },
      { da: ['Pd', 'Br'], a: 'Pd', x: [3.12, 3.92] }
    ],
    energia: [[0, 0, 'reagenti: Pd(0) + Ar–Br + alchene'], [0.5, 58, 'ET‡ addizione ossidativa'], [1, -28, 'Ar–Pd(II)–Br · alchene'], [1.5, 16, 'ET‡ inserzione migratoria'], [2, -44, 'σ-alchil–Pd(II)'], [2.5, 10, 'ET‡ β-idruro eliminazione'], [3, -30, 'alchene + H–Pd(II)–Br'], [3.5, 14, 'ET‡ eliminazione riduttiva'], [4, -125, 'Ar–CH=CHR + Pd(0) + HBr']],
    stadi: [
      [0, 1, ['Addizione ossidativa. Come nei cross-coupling, il palladio(0) ricco di elettroni si inserisce nel legame Ar–Br: nasce il complesso aril–palladio(II)–bromuro, con i legami Pd–C e Pd–Br cis. Il palladio passa da Pd(0) a Pd(II).',
        'Oxidative addition. As in cross-couplings, electron-rich palladium(0) inserts into the Ar–Br bond: the aryl–palladium(II)–bromide complex forms, with the Pd–C and Pd–Br bonds cis. Palladium goes from Pd(0) to Pd(II).']],
      [1, 2, ['Inserzione migratoria (1,2-inserzione). L’alchene si coordina al palladio e si inserisce nel legame Pd–aril: il gruppo arilico e il palladio si aggiungono sulla STESSA faccia del doppio legame (addizione syn). Si forma un nuovo legame C–C fra l’arile e un carbonio dell’alchene, mentre l’altro carbonio resta legato al palladio: nasce un complesso σ-alchil–palladio(II). È lo stadio che costruisce il legame e fissa la regiochimica.',
        'Migratory insertion (1,2-insertion). The alkene coordinates to palladium and inserts into the Pd–aryl bond: the aryl group and palladium add to the SAME face of the double bond (syn addition). A new C–C bond forms between the aryl group and one alkene carbon, while the other carbon stays bound to palladium: a σ-alkyl–palladium(II) complex forms. This is the step that builds the bond and sets the regiochemistry.']],
      [2, 3, ['β-idruro eliminazione. Il palladio e un idrogeno sul carbonio β devono diventare syn-coplanari: il legame C–H β si allinea al metallo, i suoi elettroni formano il nuovo doppio legame C=C e l’idrogeno passa al palladio. Si libera l’alchene sostituito (il prodotto di Heck, spesso il trans/E) e resta un idruro–palladio(II)–bromuro H–Pd–Br.',
        'β-hydride elimination. Palladium and a hydrogen on the β carbon must become syn-coplanar: the β C–H bond aligns with the metal, its electrons form the new C=C double bond and the hydrogen moves to palladium. The substituted alkene is released (the Heck product, often the trans/E isomer) and a hydride–palladium(II)–bromide H–Pd–Br remains.']],
      [3, 4, ['Eliminazione riduttiva (con la base). Una base neutralizza il complesso: l’idruro e il bromuro lasciano il palladio come acido bromidrico (HBr) e il metallo torna Pd(0), pronto per un nuovo ciclo. Il palladio è un catalizzatore: una sola molecola percorre il ciclo molte volte.',
        'Reductive elimination (with base). A base neutralises the complex: the hydride and the bromide leave palladium as hydrobromic acid (HBr) and the metal returns to Pd(0), ready for another cycle. Palladium is a catalyst: a single molecule runs the cycle many times.']]
    ],
    fonti: ['Clayden', 'Hartwig10', 'Heck72']
  });

  /* 23 · Sali di diazonio: dediazoniazione (perdita di N₂) e idrolisi ad arenolo (fenolo) */
  reg({
    id: 'diazonio',
    titolo: ['Sali di diazonio: perdita di azoto e idrolisi a fenolo', 'Diazonium salts: loss of nitrogen and hydrolysis to phenol'],
    eq: 'Ar–N₂⁺ + H₂O →(Δ) Ar–OH + N₂ + H⁺', N: 3,
    atomi: { C1: 'C', N1: 'N', N2: 'N', O: 'O', Hw: 'H', Hw2: 'H' },
    legami: [['C1', 'N1'], ['N1', 'N2'], ['C1', 'O'], ['O', 'Hw'], ['O', 'Hw2']],
    geom: function (x) {
      var C1 = [0, 0, 0];
      var N1 = N(x, [[0, [1.42, 0, 0]], [1, [2.70, 0, 0]], [2, [4.10, 0, 0]], [3, [5.30, 0, 0]]]);
      var N2 = add(N1, [1.10, 0, 0]);
      var O = N(x, [[0, [-2.80, 0.30, 0]], [1, [-2.30, 0.20, 0]], [2, [-1.36, 0, 0]], [3, [-1.36, 0, 0]]]);
      var Hw = N(x, [[0, [-2.99, 1.24, 0]], [1, [-2.55, 1.10, 0]], [2, [-1.70, 0.90, 0]], [2.5, [-1.90, 1.40, 0]], [3, [-2.60, 2.60, 0]]]);
      var Hw2 = N(x, [[0, [-2.99, -0.64, 0]], [1, [-2.55, -0.72, 0]], [2, [-1.55, -0.90, 0]], [3, [-1.55, -0.90, 0]]]);
      return { pos: { C1: C1, N1: N1, N2: N2, O: O, Hw: Hw, Hw2: Hw2 },
        ord: {
          'C1-N1': N(x, [[0, 1], [0.4, 0.5], [0.9, 0], [3, 0]]),
          'N1-N2': 3,
          'C1-O': N(x, [[0, 0], [1, 0], [1.4, 0.5], [1.9, 1], [3, 1]]),
          'O-Hw': N(x, [[0, 1], [2.3, 1], [2.6, 0.5], [2.9, 0], [3, 0]]),
          'O-Hw2': 1 },
        car: {
          N1: N(x, [[0, 1], [0.5, 1], [0.8, 0], [3, 0]]),
          C1: N(x, [[0, 0], [0.5, 0], [0.8, 1], [1.5, 1], [1.8, 0], [3, 0]]),
          O: N(x, [[0, 0], [1.5, 0], [1.8, 1], [2.5, 1], [2.8, 0], [3, 0]]),
          Hw: N(x, [[0, 0], [2.5, 0], [2.8, 1], [3, 1]]) } };
    },
    frecce: [
      { da: ['C1', 'N1'], a: 'N1', x: [0.12, 0.92] },
      { da: 'O', a: ['C1', 'O'], x: [1.12, 1.92] },
      { da: ['O', 'Hw'], a: 'O', x: [2.12, 2.92] }
    ],
    energia: [[0, 0, 'Ar–N₂⁺ + H₂O'], [0.5, 105, 'ET‡ perdita di N₂'], [1, 70, 'catione arilico + N₂'], [1.5, 78, 'ET‡ attacco dell’acqua'], [2, -10, 'Ar–OH₂⁺'], [2.5, 5, 'ET‡ deprotonazione'], [3, -60, 'fenolo + N₂ + H⁺']],
    stadi: [
      [0, 1, ['Dediazoniazione. Lo ione diazonio Ar–N₂⁺ perde azoto molecolare: il legame C–N si rompe in modo eterolitico e i due elettroni se ne vanno con l’azoto, che esce come N₂ (il miglior gruppo uscente che esista, una molecola stabilissima). Resta un catione arilico, molto instabile e reattivo: per questo la reazione richiede calore. È lo stadio lento.',
        'Dediazoniation. The diazonium ion Ar–N₂⁺ loses molecular nitrogen: the C–N bond breaks heterolytically and the two electrons leave with the nitrogen, which departs as N₂ (the best leaving group there is, an extremely stable molecule). An aryl cation remains, very unstable and reactive: this is why the reaction needs heat. It is the slow step.']],
      [1, 2, ['Cattura del nucleofilo. Il catione arilico, avido di elettroni, viene subito intrappolato da un nucleofilo presente in soluzione: qui una molecola d’acqua dona un doppietto al carbonio e si forma il legame C–O. Nasce uno ione ossonio Ar–OH₂⁺. Con nucleofili diversi (ioni alogenuro, cianuro, acqua) si ottengono prodotti diversi: è questa versatilità a rendere i sali di diazonio così utili in sintesi.',
        'Nucleophile capture. The electron-hungry aryl cation is immediately trapped by a nucleophile in solution: here a water molecule donates a lone pair to carbon and the C–O bond forms. An oxonium ion Ar–OH₂⁺ is born. With different nucleophiles (halide ions, cyanide, water) different products form: this versatility is what makes diazonium salts so useful in synthesis.']],
      [2, 3, ['Deprotonazione. Lo ione ossonio cede un protone a una base (un’altra molecola d’acqua, o il solvente): il legame O–H si rompe, gli elettroni restano sull’ossigeno e si ottiene il fenolo neutro. Il bilancio complessivo trasforma un gruppo amminico (via il sale di diazonio) in un ossidrile aromatico, con sviluppo di azoto gassoso.',
        'Deprotonation. The oxonium ion gives a proton to a base (another water molecule, or the solvent): the O–H bond breaks, the electrons stay on oxygen and the neutral phenol is obtained. The overall balance turns an amino group (via the diazonium salt) into an aromatic hydroxyl, with evolution of nitrogen gas.']]
    ],
    fonti: ['Clayden', 'Griess58', 'Zollinger94']
  });

  /* 24 · SNAr: sostituzione nucleofila aromatica per addizione-eliminazione (complesso di Meisenheimer) */
  reg({
    id: 'snar',
    titolo: ['SNAr: addizione-eliminazione e complesso di Meisenheimer', 'SNAr: addition-elimination and the Meisenheimer complex'],
    eq: 'Nu⁻ + Ar–X (–NO₂) → Ar–Nu + X⁻', N: 2,
    atomi: { C1: 'C', Ca: 'C', Cb: 'C', O: 'O', Cl: 'Cl', Nn: 'N', O1: 'O', O2: 'O' },
    legami: [['C1', 'Ca'], ['Ca', 'Cb'], ['Cb', 'Nn'], ['Nn', 'O1'], ['Nn', 'O2'], ['C1', 'O'], ['C1', 'Cl']],
    geom: function (x) {
      var C1 = [0, 0, 0];
      var Ca = [1.40, 0.20, 0];
      var Cb = [2.10, 1.42, 0];
      var Nn = add(Cb, mul(nrm([0.75, 1.15, 0]), 1.46));
      var O1 = add(Nn, mul(nrm([-0.3, 1.0, 0.55]), 1.22));
      var O2 = add(Nn, mul(nrm([1.05, 0.35, -0.55]), 1.22));
      var O = N(x, [[0, [0, 0, -2.90]], [0.4, [0, 0, -2.10]], [0.9, [0, 0, -1.36]], [2, [0, 0, -1.36]]]);
      var Cl = N(x, [[0, [0, 0, 1.77]], [1, [0, 0, 1.90]], [1.4, [0, 0, 2.05]], [2, [-1.55, 0, 2.70]]]);
      return { pos: { C1: C1, Ca: Ca, Cb: Cb, O: O, Cl: Cl, Nn: Nn, O1: O1, O2: O2 },
        ord: { 'C1-Ca': 1.5, 'Ca-Cb': 1.5, 'Cb-Nn': 1, 'Nn-O1': 1.5, 'Nn-O2': 1.5,
          'C1-O': N(x, [[0, 0], [0.4, 0.3], [0.9, 1], [2, 1]]),
          'C1-Cl': N(x, [[0, 1], [1.4, 1], [1.9, 0], [2, 0]]) },
        car: {
          O: N(x, [[0, -1], [0.4, -1], [0.9, 0], [2, 0]]),
          Ca: N(x, [[0, 0], [0.4, 0], [0.9, -1], [1.4, -1], [1.9, 0], [2, 0]]),
          Cl: N(x, [[0, 0], [1.4, 0], [1.9, -1], [2, -1]]) } };
    },
    frecce: [{ da: 'O', a: ['C1', 'O'], x: [0.12, 0.88] }, { da: ['C1', 'Cl'], a: 'Cl', x: [1.12, 1.88] }],
    energia: [[0, 0, 'Nu⁻ + Ar–Cl (attivato in para da –NO₂)'], [0.5, 55, 'ET‡ addizione del nucleofilo'], [1, -18, 'complesso di Meisenheimer (anione)'], [1.5, 8, 'ET‡ espulsione del cloruro'], [2, -72, 'Ar–Nu + Cl⁻']],
    stadi: [
      [0, 1, ['Addizione. Il nucleofilo (qui un alcossido/arilossido o un’ammina) attacca il carbonio dell’anello che porta il gruppo uscente: il carbonio diventa sp³ e la carica negativa si distribuisce sull’anello aromatico. Nasce il complesso di Meisenheimer, un intermedio anionico stabilizzato dai gruppi elettron-attrattori in orto/para (il nitro, nel caso tipico). È lo stadio lento: senza gruppi che stabilizzano la carica, la SNAr non procede.',
        'Addition. The nucleophile (here an alkoxide/aryloxide or an amine) attacks the ring carbon bearing the leaving group: that carbon becomes sp³ and the negative charge spreads over the aromatic ring. The Meisenheimer complex forms, an anionic intermediate stabilised by electron-withdrawing groups in ortho/para (the nitro group, in the typical case). This is the slow step: without groups that stabilise the charge, SNAr does not proceed.']],
      [1, 2, ['Eliminazione. Dal complesso di Meisenheimer il gruppo uscente (qui il cloruro) se ne va riportando gli elettroni: l’anello riacquista l’aromaticità e il carbonio torna sp², ora legato al nucleofilo. Il bilancio è una sostituzione sul carbonio aromatico per addizione-eliminazione, l’opposto della SN2 alifatica: qui prima si aggiunge e poi si elimina, e la carica resta sempre −1.',
        'Elimination. From the Meisenheimer complex the leaving group (here chloride) departs taking the electrons back: the ring regains aromaticity and the carbon returns to sp², now bound to the nucleophile. The overall balance is a substitution on the aromatic carbon by addition-elimination, the opposite of aliphatic SN2: here addition comes first and elimination second, and the charge stays −1 throughout.']]],
    fonti: ['Clayden', 'Meisenheimer02', 'Bunnett51']
  });

  /* 25 · Schema generico — FORMAZIONE di un legame (metatesi a quattro centri): accoppiamenti, reazioni multicomponente, condensazioni, protezioni. È anche l'archetipo di ripiego per ogni reazione senza un film dedicato. */
  reg({
    id: 'genformazione',
    titolo: ['Formazione di un legame (schema generico)', 'Bond formation (generic scheme)'],
    eq: 'A–X + B–Y → A–B + X–Y', N: 1,
    atomi: { Ca: 'C', Cb: 'C', X: 'Cl', Y: 'H', Ma: 'Me', Mb: 'Me' },
    legami: [['Ca', 'Cb'], ['Ca', 'X'], ['Cb', 'Y'], ['X', 'Y'], ['Ca', 'Ma'], ['Cb', 'Mb']],
    geom: function (x) {
      var Ca = [0, 0, 0];
      var Ma = add(Ca, mul(nrm([-0.9, -0.6, 1.0]), 1.52));
      var Cb = N(x, [[0, [3.00, 0, 0]], [1, [1.54, 0, 0]]]);
      var Mb = add(Cb, mul(nrm([0.9, -0.6, 1.0]), 1.52));
      var X = N(x, [[0, [0, 1.77, 0]], [0.5, [0.1, 1.95, 0]], [1, [0.52, 2.35, 0]]]);
      var Y = N(x, [[0, [3.00, 1.0, 0]], [0.5, [1.6, 2.0, 0]], [1, [1.77, 2.35, 0]]]);
      return { pos: { Ca: Ca, Cb: Cb, X: X, Y: Y, Ma: Ma, Mb: Mb },
        ord: { 'Ca-Cb': N(x, [[0, 0], [1, 1]]), 'Ca-X': N(x, [[0, 1], [0.6, 0.5], [1, 0]]),
          'Cb-Y': N(x, [[0, 1], [0.6, 0.5], [1, 0]]), 'X-Y': N(x, [[0, 0], [0.6, 0.5], [1, 1]]),
          'Ca-Ma': 1, 'Cb-Mb': 1 },
        car: {} };
    },
    frecce: [{ da: ['Ca', 'X'], a: ['Ca', 'Cb'], x: [0.12, 0.9] }, { da: ['Cb', 'Y'], a: ['X', 'Y'], x: [0.12, 0.9] }],
    energia: [[0, 0, 'due frammenti (A–X e B–Y)'], [0.5, 48, 'ET‡ a quattro centri: nasce il legame A–B'], [1, -78, 'prodotto accoppiato A–B + X–Y']],
    stadi: [
      [0, 1, ['Schema generico della FORMAZIONE di un legame. Due frammenti si avvicinano e, attraverso uno stato di transizione ciclico, costruiscono il nuovo legame A–B mentre un piccolo sottoprodotto (X–Y) si libera. È il cuore comune a moltissime reazioni di accoppiamento e di costruzione dello scheletro: accoppiamenti al metallo (Sonogashira, Buchwald–Hartwig, Ullmann, Glaser, NHK, Kharasch), reazioni multicomponente (Ugi, Passerini, Strecker), condensazioni che chiudono anelli eterociclici (Hantzsch, Paal–Knorr, Biginelli), protezioni e allilazioni. I dettagli (chi dona, chi accetta, quale catalizzatore) cambiano da reazione a reazione, ma il risultato è sempre un nuovo legame fra due parti che prima erano separate.',
        'Generic scheme of BOND FORMATION. Two fragments approach and, through a cyclic transition state, build the new A–B bond while a small by-product (X–Y) is released. This is the core shared by very many coupling and skeleton-building reactions: metal-catalysed couplings (Sonogashira, Buchwald–Hartwig, Ullmann, Glaser, NHK, Kharasch), multicomponent reactions (Ugi, Passerini, Strecker), condensations that close heterocyclic rings (Hantzsch, Paal–Knorr, Biginelli), protections and allylations. The details (who donates, who accepts, which catalyst) change from one reaction to the next, but the outcome is always a new bond between two parts that were previously separate.']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 26 · Schema generico — reazione PERICICLICA (cicloaddizione concertata [2+2]-tipo) */
  reg({
    id: 'genpericiclica',
    titolo: ['Reazione periciclica (schema generico)', 'Pericyclic reaction (generic scheme)'],
    eq: 'C=C + C=C → anello (due nuovi legami σ)', N: 1,
    atomi: { Ca: 'C', Cb: 'C', Cc: 'C', Cd: 'C', Ha: 'H', Hb: 'H', Hc: 'H', Hd: 'H' },
    legami: [['Ca', 'Cb'], ['Cc', 'Cd'], ['Ca', 'Cc'], ['Cb', 'Cd'], ['Ca', 'Ha'], ['Cb', 'Hb'], ['Cc', 'Hc'], ['Cd', 'Hd']],
    geom: function (x) {
      var Ca = [0, 0, 0], Cb = [1.45, 0, 0];
      var h = N(x, [[0, 3.10], [1, 1.54]]);
      var Cc = [0, h, 0], Cd = [1.45, h, 0];
      var Ha = add(Ca, mul(nrm([-0.95, -0.55, 0]), 1.08));
      var Hb = add(Cb, mul(nrm([0.95, -0.55, 0]), 1.08));
      var Hc = add(Cc, mul(nrm([-0.95, 0.55, 0]), 1.08));
      var Hd = add(Cd, mul(nrm([0.95, 0.55, 0]), 1.08));
      return { pos: { Ca: Ca, Cb: Cb, Cc: Cc, Cd: Cd, Ha: Ha, Hb: Hb, Hc: Hc, Hd: Hd },
        ord: { 'Ca-Cb': N(x, [[0, 2], [1, 1]]), 'Cc-Cd': N(x, [[0, 2], [1, 1]]),
          'Ca-Cc': N(x, [[0, 0], [1, 1]]), 'Cb-Cd': N(x, [[0, 0], [1, 1]]),
          'Ca-Ha': 1, 'Cb-Hb': 1, 'Cc-Hc': 1, 'Cd-Hd': 1 },
        car: {} };
    },
    frecce: [{ da: ['Ca', 'Cb'], a: ['Ca', 'Cc'], x: [0.12, 0.9] }, { da: ['Cc', 'Cd'], a: ['Cb', 'Cd'], x: [0.12, 0.9] }],
    energia: [[0, 0, 'due sistemi π (due doppi legami)'], [0.5, 62, 'ET‡ ciclico concertato (tutti i legami insieme)'], [1, -70, 'anello (due nuovi legami σ)']],
    stadi: [
      [0, 1, ['Schema generico di una reazione PERICICLICA (cicloaddizione concertata). Due sistemi di elettroni π si avvicinano con le facce parallele e, in un unico stato di transizione ciclico, i legami si riorganizzano tutti nello stesso istante: i due doppi legami diventano semplici e nascono due nuovi legami σ che chiudono l’anello. Non ci sono intermedi né cariche: è un processo concertato governato dalla simmetria degli orbitali (regole di Woodward–Hoffmann). La forma qui disegnata ([2+2]) rappresenta l’intera famiglia: cicloaddizioni 1,3-dipolari e di Huisgen/click, reazioni ene, elettrocicliche, chetene [2+2]. La Diels–Alder e il riarrangiamento di Claisen hanno un film dedicato.',
        'Generic scheme of a PERICYCLIC reaction (concerted cycloaddition). Two π-electron systems approach face-to-face and, in a single cyclic transition state, the bonds reorganise all at the same instant: the two double bonds become single and two new σ bonds form, closing the ring. There are no intermediates and no charges: it is a concerted process governed by orbital symmetry (Woodward–Hoffmann rules). The shape drawn here ([2+2]) stands for the whole family: 1,3-dipolar and Huisgen/click cycloadditions, ene reactions, electrocyclic reactions, ketene [2+2]. The Diels–Alder and the Claisen rearrangement have a dedicated film.']]],
    fonti: ['Clayden', 'WoodwardHoffmann']
  });

  /* 27 · Schema generico — RIARRANGIAMENTO (migrazione 1,2 su centro elettron-povero, carica +1) */
  reg({
    id: 'genriarrangiamento',
    titolo: ['Riarrangiamento 1,2 (schema generico)', '1,2-Rearrangement (generic scheme)'],
    eq: 'migrazione di un gruppo su un centro elettron-povero', N: 1,
    atomi: { C1: 'C', C2: 'C', Mr: 'Me', Ma: 'Me', Mb: 'Me' },
    legami: [['C1', 'C2'], ['C1', 'Mr'], ['C2', 'Mr'], ['C1', 'Ma'], ['C2', 'Mb']],
    geom: function (x) {
      var C1 = [0, 0, 0], C2 = [1.52, 0, 0];
      var Ma = add(C1, mul(nrm([-0.95, -0.7, -0.4]), 1.52));
      var Mb = add(C2, mul(nrm([0.95, -0.7, 0.4]), 1.52));
      var dir0 = nrm([0, 1.0, 1.0]);
      var Mr0 = add(C1, mul(dir0, 1.52));
      var Mr1 = add(C2, mul(dir0, 1.52));
      var MrTS = [0.76, 1.55, 1.15];
      var Mr = N(x, [[0, Mr0], [0.5, MrTS], [1, Mr1]]);
      return { pos: { C1: C1, C2: C2, Mr: Mr, Ma: Ma, Mb: Mb },
        ord: { 'C1-C2': 1, 'C1-Mr': N(x, [[0, 1], [0.5, 0.5], [1, 0]]),
          'C2-Mr': N(x, [[0, 0], [0.5, 0.5], [1, 1]]), 'C1-Ma': 1, 'C2-Mb': 1 },
        car: { C2: N(x, [[0, 1], [0.35, 1], [0.65, 0], [1, 0]]), C1: N(x, [[0, 0], [0.35, 0], [0.65, 1], [1, 1]]) } };
    },
    frecce: [{ da: ['C1', 'Mr'], a: ['C2', 'Mr'], x: [0.12, 0.9] }],
    energia: [[0, 0, 'carbocatione (dopo la partenza del gruppo uscente)'], [0.45, 28, 'ET‡ ponte: catione non classico'], [1, -42, 'carbocatione riarrangiato (più stabile)']],
    stadi: [
      [0, 1, ['Schema generico di un RIARRANGIAMENTO (migrazione 1,2). Un gruppo (qui un metile; in generale idrogeno, alchile, arile) migra con i suoi elettroni da un atomo all’atomo adiacente, che è povero di elettroni (un carbocatione, oppure un azoto o un ossigeno elettron-deficiente). Lo stato di transizione è un ponte a tre centri (catione non classico) e la carica positiva passa dal centro di partenza a quello di arrivo: il bilancio totale di carica non cambia mai. È il motore comune a molti riarrangiamenti: Wagner–Meerwein, pinacolico, Beckmann, Curtius, Schmidt, Hofmann, Wolff, Favorskii e gli spostamenti sigmatropici. La forza trainante è arrivare a un intermedio più stabile.',
        'Generic scheme of a REARRANGEMENT (1,2-migration). A group (here a methyl; in general hydrogen, alkyl, aryl) migrates with its electrons from one atom to the adjacent atom, which is electron-poor (a carbocation, or an electron-deficient nitrogen or oxygen). The transition state is a three-centre bridge (non-classical cation) and the positive charge moves from the origin centre to the destination centre: the total charge never changes. This is the common engine of many rearrangements: Wagner–Meerwein, pinacol, Beckmann, Curtius, Schmidt, Hofmann, Wolff, Favorskii and the sigmatropic shifts. The driving force is reaching a more stable intermediate.']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 28 · Schema generico — RIDUZIONE (trasferimento concertato di due idrogeni su un'insaturazione) */
  reg({
    id: 'genriduzione',
    titolo: ['Riduzione: trasferimento di idrogeno (schema generico)', 'Reduction: hydrogen transfer (generic scheme)'],
    eq: 'C=C + H–H → H–C–C–H (diminuisce lo stato di ossidazione)', N: 1,
    atomi: { Ca: 'C', Cb: 'C', H1: 'H', H2: 'H', Ma: 'Me', Mb: 'Me' },
    legami: [['Ca', 'Cb'], ['H1', 'H2'], ['Ca', 'H1'], ['Cb', 'H2'], ['Ca', 'Ma'], ['Cb', 'Mb']],
    geom: function (x) {
      var Ca = [0, 0, 0];
      var Cb = N(x, [[0, [1.34, 0, 0]], [1, [1.54, 0, 0]]]);
      var Ma = add(Ca, mul(nrm([-1.0, -0.5, 0]), 1.52));
      var Mb = add(Cb, mul(nrm([1.0, -0.5, 0]), 1.52));
      var H1 = N(x, [[0, [0.42, 2.80, 0]], [0.5, [0.05, 1.60, 0]], [1, [-0.33, 1.04, 0]]]);
      var H2 = N(x, [[0, [1.12, 2.80, 0]], [0.5, [1.49, 1.60, 0]], [1, [1.87, 1.04, 0]]]);
      return { pos: { Ca: Ca, Cb: Cb, H1: H1, H2: H2, Ma: Ma, Mb: Mb },
        ord: { 'Ca-Cb': N(x, [[0, 2], [1, 1]]), 'H1-H2': N(x, [[0, 1], [0.55, 0.5], [1, 0]]),
          'Ca-H1': N(x, [[0, 0], [0.55, 0.5], [1, 1]]), 'Cb-H2': N(x, [[0, 0], [0.55, 0.5], [1, 1]]),
          'Ca-Ma': 1, 'Cb-Mb': 1 },
        car: {} };
    },
    frecce: [{ da: ['Ca', 'Cb'], a: ['Ca', 'H1'], x: [0.12, 0.9] }, { da: ['H1', 'H2'], a: ['Cb', 'H2'], x: [0.12, 0.9] }],
    energia: [[0, 0, 'insaturazione + sorgente di idrogeno (H–H)'], [0.5, 52, 'ET‡ trasferimento concertato dei due idrogeni'], [1, -66, 'legame saturato (riduzione)']],
    stadi: [
      [0, 1, ['Schema generico di una RIDUZIONE (trasferimento di idrogeno). Due atomi di idrogeno si addizionano a un’insaturazione: il doppio legame diventa semplice e lo stato di ossidazione del substrato diminuisce. Qui è disegnato il trasferimento concertato di una coppia H–H, ma lo stesso bilancio vale per la riduzione dissolvente-metallo di Birch, per Clemmensen e Wolff–Kishner (che tolgono l’ossigeno di un carbonile riducendolo a CH₂), per lo Shapiro e per l’idroborazione-ossidazione. L’ossidazione è il cammino inverso: toglie idrogeno o aggiunge ossigeno, aumentando lo stato di ossidazione.',
        'Generic scheme of a REDUCTION (hydrogen transfer). Two hydrogen atoms add to an unsaturation: the double bond becomes single and the oxidation state of the substrate decreases. Drawn here is the concerted transfer of an H–H pair, but the same balance holds for Birch dissolving-metal reduction, for Clemmensen and Wolff–Kishner (which remove a carbonyl oxygen, reducing it to CH₂), for Shapiro and for hydroboration-oxidation. Oxidation is the reverse path: it removes hydrogen or adds oxygen, raising the oxidation state.']]],
    fonti: ['Clayden', 'Anslyn']
  });

  /* 29 · Schema generico — OSSIDAZIONE (taglio ossidativo di un C=C in due composti carbonilici) */
  reg({
    id: 'genossidazione',
    titolo: ['Ossidazione: taglio di un doppio legame (schema generico)', 'Oxidation: double-bond cleavage (generic scheme)'],
    eq: 'C=C + [O] → 2 C=O (aumenta lo stato di ossidazione)', N: 2,
    atomi: { Ca: 'C', Cb: 'C', Oa: 'O', Ob: 'O', Ma: 'Me', Mb: 'Me' },
    legami: [['Ca', 'Cb'], ['Ca', 'Oa'], ['Cb', 'Ob'], ['Ca', 'Ma'], ['Cb', 'Mb']],
    geom: function (x) {
      var Ca = N(x, [[0, [0, 0, 0]], [1, [-0.35, 0, 0]], [2, [-0.95, 0, 0]]]);
      var Cb = N(x, [[0, [1.34, 0, 0]], [1, [1.69, 0, 0]], [2, [2.29, 0, 0]]]);
      var Ma = add(Ca, mul(nrm([-1.0, -0.6, 0.2]), 1.52));
      var Mb = add(Cb, mul(nrm([1.0, -0.6, -0.2]), 1.52));
      var Oa = N(x, [[0, [-0.2, 2.70, 0]], [1, [-0.2, 1.55, 0]], [2, [-0.95, 1.21, 0]]]);
      var Ob = N(x, [[0, [1.54, 2.70, 0]], [1, [1.54, 1.55, 0]], [2, [2.29, 1.21, 0]]]);
      return { pos: { Ca: Ca, Cb: Cb, Oa: Oa, Ob: Ob, Ma: Ma, Mb: Mb },
        ord: { 'Ca-Cb': N(x, [[0, 2], [0.6, 1], [1.4, 1], [2, 0]]),
          'Ca-Oa': N(x, [[0, 0], [0.6, 1], [1.4, 1], [2, 2]]),
          'Cb-Ob': N(x, [[0, 0], [0.6, 1], [1.4, 1], [2, 2]]),
          'Ca-Ma': 1, 'Cb-Mb': 1 },
        car: {} };
    },
    frecce: [{ da: 'Oa', a: ['Ca', 'Oa'], x: [0.12, 0.9] }, { da: 'Ob', a: ['Cb', 'Ob'], x: [0.12, 0.9] }, { da: ['Ca', 'Cb'], a: 'Ca', x: [1.12, 1.9] }],
    energia: [[0, 0, 'alchene + ossidante'], [0.5, 56, 'ET‡ cicloaddizione dell’ossidante'], [1, -28, 'intermedio ciclico (es. ozonuro, estere osmato)'], [1.5, 24, 'ET‡ frammentazione'], [2, -92, 'due composti carbonilici']],
    stadi: [
      [0, 1, ['Addizione dell’ossidante. Lo schema generico di un’OSSIDAZIONE che taglia un doppio legame carbonio-carbonio. Prima l’ossidante (ozono, tetrossido di osmio seguito da taglio, permanganato, periodato) si lega all’alchene formando un intermedio ciclico a cinque termini: i due ossigeni si legano ai due carboni e il doppio legame C=C si indebolisce. È il primo atto comune a ozonolisi, taglio con KMnO₄, diidrossilazione-taglio e reazioni affini.',
        'Addition of the oxidant. Generic scheme of an OXIDATION that cleaves a carbon-carbon double bond. First the oxidant (ozone, osmium tetroxide followed by cleavage, permanganate, periodate) binds to the alkene forming a five-membered cyclic intermediate: the two oxygens bond to the two carbons and the C=C double bond weakens. This is the first act shared by ozonolysis, KMnO₄ cleavage, dihydroxylation-cleavage and related reactions.']],
      [1, 2, ['Frammentazione. L’intermedio ciclico si rompe: il legame C–C che univa i due carboni si spezza del tutto e ogni carbonio resta con un doppio legame al proprio ossigeno. Nascono due composti carbonilici distinti (aldeidi e/o chetoni, a seconda dei sostituenti; con ossidanti più energici si arriva agli acidi carbossilici). Lo stato di ossidazione dei due carboni è aumentato: è un’ossidazione, l’opposto della riduzione.',
        'Fragmentation. The cyclic intermediate breaks: the C–C bond that joined the two carbons is cleaved entirely and each carbon keeps a double bond to its own oxygen. Two separate carbonyl compounds form (aldehydes and/or ketones, depending on the substituents; with harsher oxidants carboxylic acids are reached). The oxidation state of the two carbons has increased: it is an oxidation, the opposite of reduction.']]],
    fonti: ['Clayden', 'Criegee75']
  });

  var FONTI = {
    Westheimer49: 'Westheimer F. H. (1949), Chem. Rev. 45, 419 — il meccanismo dell’ossidazione cromica degli alcoli (estere cromato e stadio di eliminazione)',
    Bartlett50: 'Bartlett P. D. (1950), Record of Chemical Progress 11, 47 — lo stato di transizione «a farfalla» dell\u0027epossidazione con perossiacidi',
    Wittig53: 'Wittig G., Geissler G. (1953), Justus Liebigs Ann. Chem. 580, 44 — la reazione olefinante ilide + carbonile',
    Clayden: 'Clayden J., Greeves N., Warren S., Organic Chemistry, 2ª ed., Oxford University Press 2012',
    Anslyn: 'Anslyn E. V., Dougherty D. A., Modern Physical Organic Chemistry, University Science Books 2006',
    Markovnikov1870: 'Markovnikov V. V. (1870), Annalen der Chemie und Pharmacie 153, 228',
    RowleySteiner51: 'Rowley D., Steiner H. (1951), Discuss. Faraday Soc. 10, 198 — butadiene + etene: Ea ≈ 27,5 kcal/mol (115 kJ/mol)',
    WoodwardHoffmann: 'Woodward R. B., Hoffmann R. (1965), J. Am. Chem. Soc. 87, 395 — conservazione della simmetria orbitale',
    Olah: 'Olah G. A. (1971), Acc. Chem. Res. 4, 240 — gli ioni arenio',
    BurgiDunitz: 'Bürgi H. B., Dunitz J. D., Lehn J. M., Wipff G. (1974), Tetrahedron 30, 1563 — la traiettoria di attacco al carbonile',
    Luo07: 'Luo Y.-R., Comprehensive Handbook of Chemical Bond Energies, CRC Press 2007 — Cl–Cl 243, CH₃–H 439, H–Cl 432, CH₃–Cl 352 kJ/mol',
    Hartwig10: 'Hartwig J. F., Organotransition Metal Chemistry, University Science Books 2010 — i tre stadi del ciclo catalitico (addizione ossidativa, transmetallazione, eliminazione riduttiva)',
    MiyauraSuzuki95: 'Miyaura N., Suzuki A. (1995), Chem. Rev. 95, 2457 — il cross-coupling catalizzato da palladio di composti organoboronici',
    Heck72: 'Heck R. F., Nolley J. P. (1972), J. Org. Chem. 37, 2320 — l’arilazione degli alcheni catalizzata da palladio (inserzione migratoria e β-idruro eliminazione)',
    Griess58: 'Griess P. (1858), Annalen der Chemie und Pharmacie 106, 123 — la scoperta dei composti di diazonio aromatici',
    Zollinger94: 'Zollinger H., Diazo Chemistry I (Aromatic and Heteroaromatic Compounds), VCH 1994 — dediazoniazione, catione arilico e reazioni dei sali di diazonio',
    Meisenheimer02: 'Meisenheimer J. (1902), Justus Liebigs Ann. Chem. 323, 205 — gli addotti anionici (complessi di Meisenheimer) della sostituzione nucleofila aromatica',
    Bunnett51: 'Bunnett J. F., Zahler R. E. (1951), Chem. Rev. 49, 273 — meccanismo di addizione-eliminazione della sostituzione nucleofila aromatica',
    Criegee75: 'Criegee R. (1975), Angew. Chem. Int. Ed. 14, 745 — il meccanismo dell’ozonolisi (molozonuro, ozonuro e frammentazione)'
  };

  /* ═══ calcoli per il banco e per la pagina ═══════════════════════════════ */
  function idLegame(l) { return l[0] + '-' + l[1]; }
  function caricaTotale(m, x) { var G = m.geom(x), s = 0; Object.keys(G.car || {}).forEach(function (k) { s += G.car[k]; }); return s; }
  function distanza(m, x, a, b) { var G = m.geom(x); return len(sub(G.pos[a], G.pos[b])); }
  /** energia alla coordinata x: interpolazione a coseno fra i punti stazionari (massimi e minimi esatti ai nodi) */
  function energia(m, x) { var E = m.energia; if (x <= E[0][0]) return E[0][1]; for (var i = 1; i < E.length; i++) if (x <= E[i][0]) { var a = E[i - 1], b = E[i], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(PI * u)) / 2; } return E[E.length - 1][1]; }
  function stadio(m, x) { for (var i = 0; i < m.stadi.length; i++) if (x <= m.stadi[i][1] + 1e-9) return i; return m.stadi.length - 1; }

  /** il volume occupato durante TUTTA la reazione: centro della scatola e raggio della sfera che la contiene (per inquadrare) */
  function ingombro(m) {
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], P = [];
    for (var x = 0; x <= m.N + 1e-9; x += 0.1) { var G = m.geom(x); Object.keys(G.pos).forEach(function (k) { var p = G.pos[k]; P.push(p); for (var i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }); }
    var c = mul(add(lo, hi), 0.5), r = 0; P.forEach(function (p) { r = Math.max(r, len(sub(p, c))); });
    return { centro: c, raggio: r + 0.6 };
  }

  /* ═══ il disegno ═════════════════════════════════════════════════════════ */
  var CPK = { H: ['#f2f6fa', 0.26], C: ['#4a5466', 0.38], O: ['#ff4d4d', 0.36], N: ['#4d7bff', 0.36], Br: ['#b04030', 0.5], Cl: ['#3fd06b', 0.45], Me: ['#7d8ea8', 0.46], Cr: ['#8a99c7', 0.52], S: ['#f0c23a', 0.47], P: ['#e8963c', 0.48], Pd: ['#8fa0ad', 0.58], B: ['#f2a39a', 0.42] };
  var ETICH = { O: 'O', N: 'N', Br: 'Br', Cl: 'Cl', Me: 'CH₃', Cr: 'Cr', S: 'S', P: 'P', Pd: 'Pd', B: 'B' };
  function testoTex(T, s, col, px) {
    var c = D.createElement('canvas'), q = c.getContext('2d'); px = px || 44; q.font = '700 ' + px + 'px system-ui,sans-serif'; var w = Math.ceil(q.measureText(s).width) + 14, H0 = px + 14, K = 2.5; c.width = Math.ceil(w * K); c.height = Math.ceil(H0 * K); q.setTransform(K, 0, 0, K, 0, 0);   /* v264: nitido in 4K */
    q.font = '700 ' + px + 'px system-ui,sans-serif'; q.textBaseline = 'middle'; q.lineWidth = 6; q.strokeStyle = 'rgba(3,6,14,.85)'; q.strokeText(s, 7, H0 / 2); q.fillStyle = col || '#fff'; q.fillText(s, 7, H0 / 2);
    var tx = new T.CanvasTexture(c); tx.minFilter = T.LinearFilter; return { tx: tx, r: w / H0 };
  }
  function sprite(T, s, col, h) { var o = testoTex(T, s, col), sp = new T.Sprite(new T.SpriteMaterial({ map: o.tx, transparent: true, depthTest: false, depthWrite: false })); sp.scale.set(h * o.r, h, 1); sp.renderOrder = 20; return sp; }

  function motore(S, T, m, opz) {
    opz = opz || {};
    var radice = new T.Group(), G0 = m.geom(0); S.aggiungi(radice);
    /* v305: sfere più lisce e materiale «fisico» con vernice lucida (clearcoat): gli atomi
       prendono un riflesso speculare netto, come i modelli ball-and-stick reali. */
    var atomi = {}, geoS = new T.SphereGeometry(1, 48, 36);
    var MatAtomo = T.MeshPhysicalMaterial || T.MeshStandardMaterial;
    Object.keys(m.atomi).forEach(function (id) {
      var el = m.atomi[id], c = CPK[el] || CPK.C;
      var ma = new MatAtomo({ color: c[0], roughness: 0.26, metalness: 0.0, emissive: c[0], emissiveIntensity: 0.10, transparent: true });
      if (T.MeshPhysicalMaterial) { ma.clearcoat = 0.75; ma.clearcoatRoughness = 0.26; try { ma.reflectivity = 0.42; } catch (e) { } }
      var mesh = new T.Mesh(geoS, ma);
      mesh.scale.setScalar(c[1]); radice.add(mesh);
      var et = ETICH[el] ? sprite(T, ETICH[el], '#ffffff', 0.34) : null; if (et) radice.add(et);
      var car = sprite(T, '+', '#ffd24a', 0.42); car.visible = false; radice.add(car);
      atomi[id] = { el: el, mesh: mesh, et: et, car: car, segno: 0 };
    });
    /* v365: atomi, legami e nube di elettroni veri (bsi-molecole-vere.js). La nube si calcola a ogni istante: si vede fondersi e strapparsi */
    var V = D.defaultView && D.defaultView.BSIMolVere, ids = Object.keys(m.atomi), vera = null;
    if (V && ids.length <= V.NMAX) {
      var dop = []; m.legami.forEach(function (l) { var a = ids.indexOf(l[0]), b = ids.indexOf(l[1]); dop.push([a, b, 1], [a, b, 1]); });
      vera = V.gruppo(T, { el: ids.map(function (k) { return m.atomi[k]; }), x: ids.map(function (k) { return G0.pos[k].slice(); }), leg: dop }, { manuale: true }); radice.add(vera);
      ids.forEach(function (k) { atomi[k].mesh.material.visible = false; }); if (!S._fondoVero) { S._fondoVero = V.sfondo(T); S.sc.add(S._fondoVero); }
    }
    var geoC = new T.CylinderGeometry(1, 1, 1, 24, 1), legami = [], Y = new T.Vector3(0, 1, 0);
    m.legami.forEach(function (l) {
      var mat = function (op) { return new T.MeshStandardMaterial({ color: '#cfdae8', roughness: 0.33, metalness: 0.18, transparent: true, opacity: op }); };
      var a = new T.Mesh(geoC, mat(1)), b = new T.Mesh(geoC, mat(1)), tr = [];
      for (var k = 0; k < 4; k++) { var s0 = new T.Mesh(geoC, new T.MeshBasicMaterial({ color: '#9fe7ff', transparent: true, opacity: 0.9 })); radice.add(s0); tr.push(s0); }
      radice.add(a); radice.add(b); legami.push({ id: idLegame(l), a: l[0], b: l[1], m1: a, m2: b, tr: tr });
    });
    /* le frecce curve degli elettroni */
    var frecce = m.frecce.map(function (f) { var g0 = new T.Group(); radice.add(g0); var punta = new T.Mesh(new T.ConeGeometry(0.11, 0.3, 14), new T.MeshBasicMaterial({ color: '#ff5f7a', transparent: true })); g0.add(punta); return { f: f, g: g0, punta: punta, tubo: null, chiave: '' }; });
    var su = new T.Vector3(), destra = new T.Vector3(), asseCam = new T.Vector3(), tmp = new T.Vector3(), tmp2 = new T.Vector3();
    function punto(G, rif) { if (Array.isArray(rif)) return lerp(G.pos[rif[0]], G.pos[rif[1]], 0.5); return G.pos[rif]; }
    function aggiornaFreccia(F0, G, x) {
      var f = F0.f, a0 = f.x[0], a1 = f.x[1], p = cl((x - a0) / ((a1 - a0) * 0.45), 0, 1), fine = cl((a1 - x) / ((a1 - a0) * 0.2), 0, 1), vis = x >= a0 && x <= a1 && opz.frecce !== false;
      F0.g.visible = vis; if (!vis) return;
      var P0 = punto(G, f.da), P2 = punto(G, f.a), d = sub(P2, P0), L = len(d) || 1;
      S.cam.getWorldDirection(asseCam); var vc = [asseCam.x, asseCam.y, asseCam.z], lato = nrm(crs(d, vc)); if (!isFinite(lato[0]) || len(crs(d, vc)) < 1e-4) lato = [0, 1, 0];
      if (f.da === f.a || (!Array.isArray(f.da) && !Array.isArray(f.a) && f.da === f.a)) lato = [0, 1, 0];
      var C1 = add(lerp(P0, P2, 0.5), mul(lato, Math.max(0.55, L * 0.45) * (f.lato || 1))), Q0 = add(P0, mul(nrm(sub(C1, P0)), 0.32)), Q2 = add(P2, mul(nrm(sub(C1, P2)), 0.36));
      var curva = new T.QuadraticBezierCurve3(new T.Vector3(Q0[0], Q0[1], Q0[2]), new T.Vector3(C1[0], C1[1], C1[2]), new T.Vector3(Q2[0], Q2[1], Q2[2]));
      if (F0.tubo) { F0.g.remove(F0.tubo); F0.tubo.geometry.dispose(); }
      var tubo = new T.Mesh(new T.TubeGeometry(curva, 28, 0.035, 8, false), new T.MeshBasicMaterial({ color: f.mezza ? '#ffb547' : '#ff5f7a', transparent: true, opacity: 0.95 * fine })); F0.g.add(tubo); F0.tubo = tubo;
      var nIdx = tubo.geometry.index.count; tubo.geometry.setDrawRange(0, Math.floor(nIdx * p / 6) * 6);
      var cp = curva.getPoint(Math.max(0.02, p)), tg = curva.getTangent(Math.max(0.02, p)); F0.punta.position.copy(cp); F0.punta.quaternion.setFromUnitVectors(Y, tg.normalize()); F0.punta.material.color.set(f.mezza ? '#ffb547' : '#ff5f7a'); F0.punta.material.opacity = 0.95 * fine; F0.punta.visible = p > 0.05;
      if (f.mezza) F0.punta.scale.set(0.8, 1, 0.35); else F0.punta.scale.set(1, 1, 1);
    }
    var risultato = { G: null };
    function imposta(x) {
      var G = m.geom(x); risultato.G = G; risultato.x = x;
      Object.keys(atomi).forEach(function (id) {
        var A = atomi[id], p = G.pos[id]; A.mesh.position.set(p[0], p[1], p[2]);
        if (A.et) { if (vera) { su.setFromMatrixColumn(S.cam.matrixWorld, 1).multiplyScalar((CPK[A.el] || CPK.C)[1] + 0.12); A.et.position.set(p[0] + su.x, p[1] + su.y, p[2] + su.z); } else A.et.position.set(p[0], p[1], p[2]); if (vera) { A.et.material.opacity = 0.8; } A.et.visible = opz.etichette !== false; }
        var q = (G.car && G.car[id]) || 0, r = (G.rad && G.rad[id]) || 0, segno = r > 0.15 ? 'r' : q > 0.12 ? '+' : q < -0.12 ? '−' : '';
        if (segno !== A.segno) { A.segno = segno; if (segno) { var nuovo = sprite(T, segno === 'r' ? '•' : (Math.abs(q) < 0.9 && segno !== 'r' ? 'δ' : '') + segno, segno === '+' ? '#ffd24a' : segno === 'r' ? '#ffb547' : '#6bcfff', 0.44); radice.remove(A.car); A.car.material.map.dispose(); A.car.material.dispose(); A.car = nuovo; radice.add(nuovo); } }
        A.car.visible = !!segno; if (segno) { var k = Math.min(1, Math.abs(segno === 'r' ? r : q)); A.car.material.opacity = 0.35 + 0.65 * k; A.car.position.set(p[0] + 0.32, p[1] + 0.42, p[2]); if (vera) { su.setFromMatrixColumn(S.cam.matrixWorld, 1).multiplyScalar((CPK[A.el] || CPK.C)[1] + 0.12); destra.setFromMatrixColumn(S.cam.matrixWorld, 0).multiplyScalar((CPK[A.el] || CPK.C)[1] + 0.2); A.car.position.set(p[0] + su.x * 0.6 + destra.x, p[1] + su.y * 0.6 + destra.y, p[2] + su.z * 0.6 + destra.z); } }
      });
      S.cam.getWorldDirection(asseCam);
      if (vera) vera.posiziona(ids.map(function (k) { return G.pos[k]; }));
      legami.forEach(function (Lg, nL) {
        var o = (G.ord && G.ord[Lg.id]) != null ? G.ord[Lg.id] : 1, pa = G.pos[Lg.a], pb = G.pos[Lg.b], d = sub(pb, pa), L = len(d) || 1e-6, dir = mul(d, 1 / L);
        tmp.set(dir[0], dir[1], dir[2]);
        function cil(mesh, p0, p1, r, op) { var dd = sub(p1, p0), l = len(dd); mesh.visible = op > 0.02 && l > 1e-4; if (!mesh.visible) return; mesh.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2); mesh.scale.set(r, l, r); tmp2.set(dd[0] / l, dd[1] / l, dd[2] / l); mesh.quaternion.setFromUnitVectors(Y, tmp2); mesh.material.opacity = op; }
        function pieno(k, mesh, p0, p1, r, op) { if (vera) { mesh.visible = false; vera.tubo(2 * nL + k, p0, p1, r, op); } else cil(mesh, p0, p1, r, op); }
        var solido = cl((o - 0.75) / 0.25, 0, 1), parz = o > 0.04 && o < 0.98 ? 1 : 0;
        var lat = nrm(crs(dir, [asseCam.x, asseCam.y, asseCam.z])); if (!isFinite(lat[0])) lat = [0, 1, 0];
        var off = o > 1.04 ? 0.11 : 0;
        pieno(0, Lg.m1, add(pa, mul(lat, off)), add(pb, mul(lat, off)), 0.085, solido);
        pieno(1, Lg.m2, add(pa, mul(lat, -off)), add(pb, mul(lat, -off)), 0.065, o > 1.04 ? cl(o - 1, 0, 1) : 0);
        for (var k = 0; k < Lg.tr.length; k++) { var u0 = (k + 0.25) / Lg.tr.length, u1 = (k + 0.7) / Lg.tr.length; cil(Lg.tr[k], lerp(pa, pb, u0), lerp(pa, pb, u1), 0.05, parz ? 0.35 + 0.6 * Math.min(1, o * 1.6) * (1 - solido) : 0); }
      });
      frecce.forEach(function (F0) { aggiornaFreccia(F0, G, x); });
      return G;
    }
    var ing = ingombro(m), cc = ing.centro; radice.position.set(-cc[0], -cc[1], -cc[2]);
    return { imposta: imposta, risultato: risultato, raggio: ing.raggio, distruggi: function () { if (vera) { radice.remove(vera); vera.libera(); } radice.traverse(function (o) { if (o.geometry && o.geometry !== geoS && o.geometry !== geoC) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); geoS.dispose(); geoC.dispose(); S.radice.remove(radice); } };
  }

  /* ═══ la pagina ═════════════════════════════════════════════════════════ */
  function stile() {
    if (D.getElementById('bsiM3-stile')) return; var s = D.createElement('style'); s.id = 'bsiM3-stile';
    s.textContent = '.bsiM3-palco{position:relative;margin:0 auto;border-radius:12px;overflow:hidden;background:#04070f}.bsiM3-palco .bsi3d-box{margin:0;border-radius:12px;background:#04070f}' +
      '.bsiM3-tit{position:absolute;left:10px;right:10px;top:10px;pointer-events:none;color:#fff;font:800 clamp(15px,4.2vw,20px)/1.2 system-ui,sans-serif;text-shadow:0 1px 4px #000}.bsiM3-tit small{display:block;margin-top:3px;font:600 12px ui-monospace,Menlo,monospace;color:#9fe7ff}' +
      '.bsiM3-vivo{position:absolute;left:8px;right:8px;bottom:8px;pointer-events:none}' +
      '.bsiM3-passo{min-height:84px;margin:8px 0;padding:10px 12px;border-radius:10px;background:#0a1628;border:1px solid #1a3050;color:#dfe8f2;font:500 .92rem/1.5 system-ui,sans-serif}.bsiM3-passo b{color:#5fe3d6}' +
      '.bsiM3-com{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.bsiM3-com button{min-height:40px;min-width:40px;border-radius:9px;border:1px solid #2a4a6e;background:#0a1b2e;color:#e6f2ff;font:600 .85rem system-ui,sans-serif;padding:4px 12px;cursor:pointer}.bsiM3-com button[aria-pressed="true"]{border-color:#00c9b7;color:#00c9b7}.bsiM3-com label{display:flex;align-items:center;gap:6px;font:500 .82rem system-ui,sans-serif;color:#cfe3f7}' +
      '.bsiM3-tempo{width:100%;accent-color:#ff5f7a}.bsiM3-scelte{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.bsiM3-scelte button{min-height:36px;border-radius:18px;border:1px solid #2a4a6e;background:#0a1b2e;color:#cfe3f7;font:600 .8rem system-ui,sans-serif;padding:4px 12px;cursor:pointer}.bsiM3-scelte button[aria-pressed="true"]{border-color:#ff5f7a;color:#ff8fa3}' +
      '.bsiM3-leg{display:flex;flex-wrap:wrap;gap:10px;font:500 .78rem system-ui,sans-serif;color:#9fb3c8;margin:4px 0}.bsiM3-leg i{display:inline-block;width:18px;height:4px;border-radius:2px;vertical-align:middle;margin-right:4px}';
    D.head.appendChild(s);
  }
  function crea(cont, id, opz) {
    opz = opz || {}; stile();
    var m = M.filter(function (x) { return x.id === id; })[0] || M[0];
    if (cont._m3) cont._m3.distruggi(); cont.textContent = '';
    var palco = F.el('div', { 'class': 'bsiM3-palco' }), barra = F.el('input', { type: 'range', 'class': 'bsiM3-tempo', min: '0', max: String(m.N), step: '0.001', value: '0', 'aria-label': t('Coordinata di reazione', 'Reaction coordinate') });
    var com = F.el('div', { 'class': 'bsiM3-com', role: 'toolbar', 'aria-label': t('Comandi del meccanismo', 'Mechanism controls') }), passo = F.el('div', { 'class': 'bsiM3-passo', 'aria-live': 'polite' });
    var leg = F.el('div', { 'class': 'bsiM3-leg', html: '<span><i style="background:#ff5f7a"></i>' + t('freccia: si sposta una coppia di elettroni', 'arrow: an electron pair moves') + '</span><span><i style="background:#ffb547"></i>' + t('mezza freccia: un elettrone solo', 'half arrow: a single electron') + '</span><span><i style="background:repeating-linear-gradient(90deg,#9fe7ff 0 5px,transparent 5px 8px)"></i>' + t('legame che si forma o si rompe', 'bond forming or breaking') + '</span>' });
    cont.appendChild(palco); cont.appendChild(barra); cont.appendChild(com); cont.appendChild(passo); cont.appendChild(leg);
    var fo = F.el('div', { 'class': 'bsiFX-nota', html: '<b>' + t('Fonti', 'Sources') + '</b> · ' + m.fonti.map(function (k) { return FONTI[k]; }).join(' · ') + '<br>' + (m.energiaMisurata ? t('Energie dalle fonti citate.', 'Energies from the cited sources.') : t('Energie INDICATIVE (ordini di grandezza, in soluzione).', 'Energies INDICATIVE (orders of magnitude, in solution).')) + ' ' + t('Geometrie SEMPLIFICATE: lunghezze e angoli tipici, i metili come una sfera «CH₃».', 'Geometries SIMPLIFIED: typical lengths and angles, methyls as one «CH₃» sphere.') });
    cont.appendChild(fo);
    var api = { id: m.id, pronto: false, meccanismo: m }, vivo = true, M3 = null; api.distruggi = function () { vivo = false; if (M3) M3.distruggi(); }; cont._m3 = api;
    var L3 = g.BSILab3D; if (!L3) { palco.textContent = t('Il motore 3D non è disponibile.', 'The 3D engine is not available.'); return api; }
    L3.stile();
    L3.caricaThree().then(function () {
      if (!vivo) return; var T = g.THREE, largo = (g.innerWidth || 400) > 900;
      var S = new L3.Scena(palco, largo ? 0.6 : 1.25); palco.insertBefore(S.box, palco.firstChild); S.adatta(); S.ren.setClearColor(0x04070f, 1);
      S.studio = true; if (S.cinema) try { S.cinema({ forza: 0.52, soglia: 0.66, vignetta: 0.32, esposizione: 1.06 }); } catch (e) { }
      var tit = F.el('div', { 'class': 'bsiM3-tit' }); tit.innerHTML = F.tt(m.titolo) + '<small>' + m.eq + '</small>'; S.box.appendChild(tit);
      var cv = D.createElement('canvas'); cv.className = 'bsiM3-vivo'; cv.setAttribute('role', 'img'); S.box.appendChild(cv); var q = cv.getContext('2d'), Wc = 0, Hc = 0;
      M3 = motore(S, T, m, opz);
      /* la distanza della camera dal raggio dell'ingombro e dal campo visivo più stretto (su un telefono è l'orizzontale) */
      var asp = S.cam.aspect || 0.8, fv = S.cam.fov * DEG, fmin = Math.min(fv, 2 * Math.atan(Math.tan(fv / 2) * asp)), dist = M3.raggio / Math.sin(fmin / 2) * 0.88;
      S.inquadra(dist, 1.2, 1.15); S.vista.bersaglio.set(0, 0, -M3.raggio * 0.32);
      var x = Math.max(0, Math.min(m.N, opz.x || 0)), gioca = !MENO_MOTO && opz.gioca !== false, vel = 1, ultimoS = -1, ultimoUI = -1;
      function bott(tx, f, aria) { var b = F.el('button', { type: 'button', testo: tx, 'aria-label': aria || tx, onclick: function () { f(b); } }); com.appendChild(b); return b; }
      var bP = bott('⏸', function () { if (x >= m.N - 1e-3) x = 0; gioca = !gioca; segna(); S.avvia(); }, t('Riproduci o metti in pausa', 'Play or pause'));
      bott('↺', function () { x = 0; gioca = !MENO_MOTO; segna(); S.avvia(); }, t('Ricomincia', 'Restart'));
      bott('⏮', function () { var i = stadio(m, x); x = i ? m.stadi[i - 1][0] : 0; gioca = false; segna(); S.avvia(); }, t('Passo precedente', 'Previous step'));
      bott('⏭', function () { var i = stadio(m, x); x = Math.min(m.N, m.stadi[i][1] + (x >= m.stadi[i][1] - 0.01 && i + 1 < m.stadi.length ? m.stadi[i + 1][1] - m.stadi[i][1] : 0)); gioca = false; segna(); S.avvia(); }, t('Passo successivo', 'Next step'));
      var selV = F.el('select', { 'aria-label': t('Velocità', 'Speed') }); [0.5, 1, 2].forEach(function (v) { var o = F.el('option', { value: String(v), testo: v + '×' }); if (v === 1) o.selected = true; selV.appendChild(o); }); selV.addEventListener('change', function () { vel = +selV.value; }); com.appendChild(F.el('label', {}, [F.el('span', { testo: t('Velocità', 'Speed') }), selV]));
      var cF = F.el('input', { type: 'checkbox' }); cF.checked = opz.frecce !== false; cF.addEventListener('change', function () { opz.frecce = cF.checked; S.avvia(); }); com.appendChild(F.el('label', {}, [cF, F.el('span', { testo: t('Frecce degli elettroni', 'Electron arrows') })]));
      function segna() { bP.textContent = gioca ? '⏸' : '▶'; bP.setAttribute('aria-pressed', String(gioca)); }
      segna();
      barra.addEventListener('input', function () { x = +barra.value; gioca = false; segna(); S.avvia(); });
      function misura() { var dpr = (g.BSIRisoluzione ? g.BSIRisoluzione.dpr() : Math.min(2, g.devicePixelRatio || 1)), w = S.box.clientWidth - 16, h = Math.round(Math.min(150, S.ren.domElement.clientHeight * 0.26)); if (w === Wc && h === Hc) return; Wc = w; Hc = h; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; q.setTransform(dpr, 0, 0, dpr, 0, 0); }
      function profilo() {
        misura(); var W = Wc, H = Hc; q.clearRect(0, 0, W, H);
        q.fillStyle = 'rgba(4,8,18,.66)'; q.strokeStyle = 'rgba(120,150,200,.22)'; q.beginPath(); if (q.roundRect) q.roundRect(0.5, 0.5, W - 1, H - 1, 10); else q.rect(0.5, 0.5, W - 1, H - 1); q.fill(); q.stroke();
        var Es = m.energia.map(function (p) { return p[1]; }), lo = Math.min.apply(null, Es), hi = Math.max.apply(null, Es), pad = (hi - lo) * 0.18 + 5, x0 = 34, x1 = W - 10, y0 = 20, y1 = H - 14;
        var X = function (v) { return x0 + v / m.N * (x1 - x0); }, Yv = function (e) { return y1 - (e - (lo - pad)) / (hi - lo + 2 * pad) * (y1 - y0); };
        q.font = '500 8.5px ui-monospace,Menlo,monospace'; q.fillStyle = 'rgba(200,214,232,.9)'; q.fillText(t('energia (kJ/mol)', 'energy (kJ/mol)'), 6, 12); q.textAlign = 'right'; q.fillText(t('coordinata di reazione →', 'reaction coordinate →'), x1, H - 3); q.textAlign = 'left';
        q.strokeStyle = 'rgba(140,160,190,.3)'; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x0, y1); q.lineTo(x1, y1); q.stroke();
        q.setLineDash([2, 4]); q.beginPath(); q.moveTo(x0, Yv(0)); q.lineTo(x1, Yv(0)); q.stroke(); q.setLineDash([]);
        var gr = q.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#6bcfff'); gr.addColorStop(0.5, '#ff8fa3'); gr.addColorStop(1, '#5fe3d6');
        q.strokeStyle = gr; q.lineWidth = 2.4; q.shadowColor = '#ff8fa3'; q.shadowBlur = 8; q.beginPath(); for (var k = 0; k <= 200; k++) { var xx = k / 200 * m.N, px = X(xx), py = Yv(energia(m, xx)); if (k) q.lineTo(px, py); else q.moveTo(px, py); } q.stroke(); q.shadowBlur = 0; q.lineWidth = 1;
        m.energia.forEach(function (p, i) { var px = X(p[0]), py = Yv(p[1]), max = (i > 0 && i < m.energia.length - 1 && p[1] > m.energia[i - 1][1] && p[1] > m.energia[i + 1][1]); q.fillStyle = max ? '#ff8fa3' : '#9fe7ff'; q.font = '600 8.5px system-ui,sans-serif'; q.textAlign = 'center'; var et = p[2] + ' ' + (p[1] > 0 ? '+' : '') + Math.round(p[1]); q.fillText(et, Math.max(x0 + 20, Math.min(x1 - 20, px)), max ? py - 5 : py + 11); });
        q.textAlign = 'left';
        var mx = X(x), my = Yv(energia(m, x)), rg = q.createRadialGradient(mx, my, 0, mx, my, 13); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(0.3, 'rgba(255,200,210,.7)'); rg.addColorStop(1, 'rgba(255,140,160,0)'); q.fillStyle = rg; q.beginPath(); q.arc(mx, my, 13, 0, 2 * PI); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(mx, my, 2.6, 0, 2 * PI); q.fill();
        cv.setAttribute('aria-label', t('Profilo energetico: ', 'Energy profile: ') + Math.round(energia(m, x)) + ' kJ/mol');
      }
      S.ogniFotogramma(function (dt) {
        if (!vivo) return false; if (D.hidden) return true;
        if (gioca) { x += dt * vel / 4; if (x >= m.N) { x = m.N; gioca = false; segna(); } }
        M3.imposta(x);
        var k = Math.round(x * 60); if (k !== ultimoUI) { ultimoUI = k; barra.value = String(x); profilo(); var i = stadio(m, x); if (i !== ultimoS) { ultimoS = i; passo.innerHTML = '<b>' + t('Passo ', 'Step ') + (i + 1) + '/' + m.stadi.length + '</b> · ' + F.tt(m.stadi[i][2]); } api.ultimo = { x: x, stadio: i, energia: energia(m, x) }; }
        if (!MENO_MOTO && gioca) { S.vista.th += dt * 0.08; }
        return true;
      });
      F.alRidimensiona(function () { S.adatta(); Wc = 0; });
      api.pronto = true; api.S = S; api.vai = function (v) { x = v; S.avvia(); }; api.gioca = function (v) { gioca = v; segna(); S.avvia(); }; api.motore = function () { return M3; };
      M3.imposta(x); profilo(); S.avvia();
    }).catch(function (e) { palco.textContent = '⚠ ' + e.message; });
    return api;
  }
  function schedaSezione(div) {
    stile();
    var scelte = F.el('div', { 'class': 'bsiM3-scelte', role: 'group', 'aria-label': t('Meccanismi', 'Mechanisms') }), palco = F.el('div'), tasti = {};
    div.appendChild(F.el('div', { 'class': 'bsiFX-nota', testo: t('Ogni meccanismo è un film 3D: ▶ lo fa scorrere, la barra lo ferma dove vuoi, ⏮ ⏭ saltano da un passo all\'altro, il dito ruota la scena. Sotto, il profilo energetico: il punto bianco è la reazione, adesso.', 'Every mechanism is a 3D film: ▶ plays it, the bar stops it where you like, ⏮ ⏭ jump between steps, your finger rotates the scene. Below, the energy profile: the white dot is the reaction, right now.') }));
    div.appendChild(scelte); div.appendChild(palco);
    function apri(id) { Object.keys(tasti).forEach(function (k) { tasti[k].setAttribute('aria-pressed', String(k === id)); }); div._m3 = crea(palco, id); return div._m3; }
    M.forEach(function (m) { var b = F.el('button', { type: 'button', 'aria-pressed': 'false', testo: F.tt(m.titolo).split(':')[0] }); b.addEventListener('click', function () { apri(m.id); }); tasti[m.id] = b; scelte.appendChild(b); });
    div._apri = apri; apri('sn2');
  }
  F.sezione('smecc3d', {
    titolo: ['🧪 Meccanismi 3D', '🧪 3D mechanisms'],
    sotto: ['Le reazioni della chimica organica come film tridimensionali: atomi che si muovono, legami che si formano e si rompono, frecce degli elettroni, cariche, e il profilo energetico che segue la reazione. Ventinove meccanismi: SN2, SN1, E2, E1, Markovnikov, alogenazione anti (bromonio), Diels–Alder, nitrazione del benzene, saponificazione, clorurazione radicalica, riduzione con idruro, condensazione aldolica, emiacetale, acilazione di Friedel–Crafts, idrogenazione catalitica (syn), diidrossilazione syn con OsO₄, riarrangiamento di Claisen [3,3] (anche Cope, Ireland e Claisen aromatica), olefinazione di Wittig (ilide → ossafosfetano → alchene), epossidazione «a farfalla» con perossiacidi (mCPBA), ossidazione di alcol a carbonile (l’eliminazione sin ciclica comune a Jones/PCC/PDC, Swern, Dess–Martin/IBX, TEMPO) e il ciclo catalitico al palladio del cross-coupling per transmetallazione (addizione ossidativa → transmetallazione → eliminazione riduttiva: Suzuki–Miyaura, Negishi, Stille, Hiyama, Kumada).', 'Organic chemistry reactions as three-dimensional films: moving atoms, bonds forming and breaking, electron arrows, charges, and the energy profile following the reaction. Twenty-nine mechanisms: SN2, SN1, E2, E1, Markovnikov, anti halogenation (bromonium), Diels–Alder, benzene nitration, saponification, radical chlorination, hydride reduction, aldol condensation, hemiacetal, Friedel–Crafts acylation, catalytic (syn) hydrogenation, syn dihydroxylation with OsO₄, the Claisen [3,3] rearrangement (also Cope, Ireland and aromatic Claisen), the Wittig olefination (ylide → oxaphosphetane → alkene), the "butterfly" epoxidation with peroxyacids (mCPBA), alcohol-to-carbonyl oxidation (the cyclic syn-elimination shared by Jones/PCC/PDC, Swern, Dess–Martin/IBX, TEMPO) and the palladium catalytic cycle of transmetalation cross-coupling (oxidative addition → transmetalation → reductive elimination: Suzuki–Miyaura, Negishi, Stille, Hiyama, Kumada).'],
    schede: [{ nome: ['🧪 I meccanismi', '🧪 The mechanisms'], costruisci: schedaSezione }]
  });
  g.BSIMeccanismi3D = { M: M, FONTI: FONTI, crea: crea, energia: energia, caricaTotale: caricaTotale, distanza: distanza, stadio: stadio, idLegame: idLegame, N: N, apri: function (id) { if (typeof g.goSection === 'function') g.goSection('smecc3d'); setTimeout(function () { var d = D.querySelector('#smecc3d .bsiM3-scelte'); d = d && d.parentNode; if (d && d._apri) d._apri(id); }, 400); } };
})(typeof window !== 'undefined' ? window : globalThis);
