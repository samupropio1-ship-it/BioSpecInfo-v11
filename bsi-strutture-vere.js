/* ════════════════════════════════════════════════════════════════════════════
   bsi-strutture-vere.js — 🔬 LE STRUTTURE BIOLOGICHE ATOMO PER ATOMO (v365)

   Fino alla v364 il DNA era fatto di tubi e bastoni colorati, il ribosoma di due masse inventate, il poro nucleare di
   anelli. Ora ogni forma viene da una struttura misurata e depositata nel Protein Data Bank:
     · DNA        le coppie di basi del dodecamero di Drew e Dickerson (1BNA, raggi X, 1,9 Å), ripetute lungo un'elica
                  B regolare: gli atomi sono misurati, la sequenza lunga e l'elica diritta no
     · RNA        forcina con ansa GCAA (1ZIH, risonanza magnetica nucleare)
     · ribosoma   70S di Escherichia coli con mRNA e due tRNA (7K00, criomicroscopia, 2,0 Å)
     · membrana   il canale del potassio KcsA (1BL8, raggi X, 3,2 Å) in un doppio strato di POPC calcolato: conformazioni
                  RDKit/MMFF94 disposte a 64 Å² per lipide; i lipidi quindi sono un modello, il canale no
     · mitocondrio  un volume costruito al calcolatore: è un modello, e lo si dice
     · poro       l'impalcatura del poro nucleare umano (5A9Q, tomografia elettronica e modelli, circa 23 Å)
   I colori sono scelti per distinguere le parti. I file li fa tools/genera-forme-vere.py.
   API: BSIStruttureVere.dna(U, S, T, st) · .rna · .membrana · .ribosoma · .mito · .poro → riempiono la scena e st.testo
   ════════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, V = g.BSISpectraVere; if (!F || !V) return; var t = F.t, PI = Math.PI, presi = {}, API = {};
  var RV = { C: 1.70, N: 1.55, O: 1.52, P: 1.80 }, BASE = { A: 0x6fbf8b, T: 0xe08a7d, U: 0xa98fc9, G: 0xe6c36a, C: 0x7da7d9 }, STECCA = [0xbfcad6, 0xd9cdb8];
  function dati(n) { if (presi[n]) return presi[n]; return (presi[n] = g.fetch('./models/vere/' + n + '.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(function (e) { delete presi[n]; throw e; })); }
  /** aspetta un file e costruisce solo se nel frattempo non si è passati ad altro */
  function quando(S, st, P, fa) { var giro = st.giro = (st.giro || 0) + 1, vivo = S.radice, attesa = S.attesa = {}; st.pronta = false; return P.then(function (d) { if (S.attesa !== attesa || st.giro !== giro || S.radice !== vivo) return; fa(d); st.pronta = true; S.sporca = true; if (S._real) S._real.eta = -1e9; S.avvia(); }).catch(function (e) { if (S.attesa !== attesa) return; st.manca = e.message; if (g.console) console.warn('struttura:', e.message); if (S.didascalia) S.didascalia.textContent = t('Il modello non è arrivato: controlla la connessione e riprova.', 'The model did not arrive: check the connection and try again.'); }); }
  function pelle(T, o) { return V.materia({ T: T }, 'proteina', o); }
  function citazione(testo, doi) { return '<br><small>' + testo + ' <a href="https://doi.org/' + doi + '" target="_blank" rel="noopener">doi:' + doi + '</a></small>'; }

  /* ═══ acidi nucleici: atomi pieni oppure bastoncini, con l'ombra di contatto calcolata sul posto ═══ */
  /** A: [{e, p:[x,y,z] in Å, c: colore, r: residuo}], L: legami [i, j], H: legami a idrogeno [i, j] */
  function atomi(U, S, T, A, L, H, k, pieni) {
    var n = A.length, G = {}, i, col = new T.Color(), M = new T.Matrix4(), ch = function (p) { return p.map(function (x) { return Math.floor(x / 7.5); }); };
    A.forEach(function (a, j) { var c = ch(a.p).join(); (G[c] = G[c] || []).push(j); });
    var viz = A.map(function (a) { var c = ch(a.p), m = 0; for (var x = -1; x < 2; x++) for (var y = -1; y < 2; y++) for (var z = -1; z < 2; z++) (G[[c[0] + x, c[1] + y, c[2] + z].join()] || []).forEach(function (j) { var b = A[j].p; if (Math.pow(b[0] - a.p[0], 2) + Math.pow(b[1] - a.p[1], 2) + Math.pow(b[2] - a.p[2], 2) < 56) m++; }); return m; }), mx = viz.slice().sort(function (a, b) { return a - b; })[Math.floor(n * 0.99)] || 1;
    var m = new T.InstancedMesh(new T.SphereGeometry(1, pieni ? 22 : 18, pieni ? 15 : 12), new T.MeshPhysicalMaterial({ roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4 }), n); m.userData.materia = 'proteina';
    A.forEach(function (a, j) { var r = pieni ? RV[a.e] : 0.42, o = pieni ? Math.max(0.24, Math.min(1, 1.25 - 0.95 * viz[j] / mx)) : 0.9; M.makeScale(r * k, r * k, r * k); M.setPosition(a.p[0] * k, a.p[1] * k, a.p[2] * k); m.setMatrixAt(j, M); m.setColorAt(j, col.set(a.c).multiplyScalar(o)); }); S.radice.add(m);
    if (!pieni) { var mm = L.map(function (l) { return [A[l[0]].p, A[l[1]].p, A[l[0]].c, A[l[1]].c]; }), c2 = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 12), new T.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.3 }), 2 * mm.length), q = new T.Quaternion(), su = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), h = new T.Vector3(), w = 0; c2.userData.materia = 'proteina';
      mm.forEach(function (x) { a.fromArray(x[0]).multiplyScalar(k); b.fromArray(x[1]).multiplyScalar(k); h.copy(a).add(b).multiplyScalar(0.5); [[a, x[2]], [b, x[3]]].forEach(function (y) { d.copy(h).sub(y[0]); var l = d.length(); q.setFromUnitVectors(su, d.normalize()); M.compose(new T.Vector3().copy(y[0]).add(h).multiplyScalar(0.5), q, new T.Vector3(0.2 * k, l, 0.2 * k)); c2.setMatrixAt(w, M); c2.setColorAt(w++, col.set(y[1]).multiplyScalar(0.9)); }); }); S.radice.add(c2);
      var tr = []; H.forEach(function (x) { var p = A[x[0]].p, r = A[x[1]].p; for (i = 0; i < 5; i++) tr.push([0.2, 0.7].map(function (f) { f = (i + f) / 5; return p.map(function (v, c) { return (v + (r[c] - v) * f) * k; }); })); }); if (tr.length) U.aste(tr, 0.075 * k, 0xffe9b0, null, { emissive: 0xffc860, emissiveIntensity: 0.55 }); }
    return m;
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function legami(A, dal, al, L) { for (var i = dal; i < al; i++) for (var j = i + 1; j < al; j++) if (dist(A[i].p, A[j].p) < (A[i].e === 'P' || A[j].e === 'P' ? 1.95 : 1.72)) L.push([i, j]); }
  function tinta(e, base, filo, ossatura) { if (e === 'P') return 0xf0933a; if (ossatura) return e === 'O' ? 0xc4554d : STECCA[filo]; return e === 'C' ? BASE[base] : e === 'N' ? mescola(BASE[base], 0x3f62c8, 0.35) : mescola(BASE[base], 0xc4554d, 0.35); }
  function mescola(a, b, f) { var o = 0; [16, 8, 0].forEach(function (s) { var x = a >> s & 255, y = b >> s & 255; o |= Math.round(x + (y - x) * f) << s; }); return o; }
  var HBOND = { AT: [['N6', 'O4'], ['N1', 'N3']], TA: [['O4', 'N6'], ['N3', 'N1']], GC: [['O6', 'N4'], ['N1', 'N3'], ['N2', 'O2']], CG: [['N4', 'O6'], ['N3', 'N1'], ['O2', 'N2']] };
  /** un DNA B lungo quanto la sequenza; apri: coppie staccate dalla cima. → {A, L, H, chiuse, lunghezze} in Å */
  API.duplex = function (D, seq, apri) {
    var co = { A: 'T', T: 'A', G: 'C', C: 'G' }, NU = F.calcolo.strutture.NUC.B, A = [], L = [], H = [], n = seq.length, fin = [[], []], lun = [], chiuse = 0;
    seq.forEach(function (b, i) {
      var C = D.coppie[b + co[b]], a = 2 * PI * i / NU.giro, c = Math.cos(a), s = Math.sin(a), z = (i - (n - 1) / 2) * NU.alza, ap = Math.max(0, i - (n - 1 - apri)), sp = ap ? 2.2 + ap * ap * 0.55 : 0, forca = 2 * PI * (n - 1 - apri) / NU.giro, da = A.length, nomi = [{}, {}], inizio = [0, 0]; 
      [0, 1].forEach(function (f) { inizio[f] = A.length; C.forEach(function (x) { if (x[2] !== f) return; var v = f ? -sp : sp, p = [x[3] * c - x[4] * s + Math.cos(forca) * v, x[3] * s + x[4] * c + Math.sin(forca) * v, x[5] + z]; nomi[f][x[0]] = A.length; A.push({ e: x[1], p: p, c: tinta(x[1], f ? co[b] : b, f, /'|P/.test(x[0])), n: x[0], f: f, i: i }); }); });
      legami(A, da, inizio[1], L); legami(A, inizio[1], A.length, L); fin[0].push(nomi[0]); fin[1].push(nomi[1]);
      if (!ap) { chiuse++; HBOND[b + co[b]].forEach(function (h) { var x = nomi[0][h[0]], y = nomi[1][h[1]]; H.push([x, y]); lun.push(dist(A[x].p, A[y].p)); }); }
    });
    for (var i = 1; i < n; i++) { L.push([fin[0][i - 1]["O3'"], fin[0][i].P]); L.push([fin[1][i]["O3'"], fin[1][i - 1].P]); }
    return { A: A, L: L, H: H, chiuse: chiuse, lun: lun };
  };
  function f1(x, d) { return x.toFixed(d == null ? 1 : d).replace('.', t(',', '.')); }
  var LEG = function (x) { return t('Colori delle basi: A verde, T rosa, G giallo, C azzurro' + x[0] + '; fosforo arancione, ossigeno rosso.', 'Base colours: A green, T pink, G yellow, C blue' + x[1] + '; phosphorus orange, oxygen red.'); };
  API.dna = function (U, S, T, st) {
    var seq = 'ATGCGTACCTGAAGCTTAGCGATC'.split('');
    st.testo = t('Ogni pallina è un atomo, con il suo ingombro vero. Forma B: <b>10,5 coppie per giro</b>, 3,3 Å fra una coppia e la successiva, circa 35 Å per giro, diametro 20 Å. I due filamenti (grigio e avorio) sono antiparalleli; il solco maggiore è largo, il minore stretto. Coppie chiuse: ', 'Every ball is an atom at its real size. B form: <b>10.5 pairs per turn</b>, 3.3 Å between neighbouring pairs, about 35 Å per turn, 20 Å in diameter. The two strands (grey and ivory) are antiparallel; the major groove is wide, the minor one narrow. Closed pairs: ') + (seq.length - st.ap) + ' / ' + seq.length + '. ' + t('Con i bastoncini si vedono i legami a idrogeno: due in A–T, tre in G–C. ', 'With sticks the hydrogen bonds show: two in A–T, three in G–C. ') + LEG(['', '']) + t(' Gli atomi di ogni coppia sono misurati (cristallo 1BNA); la sequenza e l’asse diritto sono scelti da noi.', ' The atoms of each pair are measured (crystal 1BNA); the sequence and the straight axis are our choice.') + citazione('H. R. Drew et al., PNAS 78, 2179 (1981)', '10.1073/pnas.78.4.2179');
    return quando(S, st, dati('coppie-dna'), function (D) { var d = API.duplex(D, seq, st.ap); st.misura = d; atomi(U, S, T, d.A, d.L, d.H, 0.1, st.pi); });
  };
  API.rna = function (U, S, T, st) {
    st.testo = t('Un filamento solo che si ripiega su sé stesso, misurato in soluzione con la risonanza magnetica nucleare: 5′-GGGCGCAAGCCU-3′. Il <b>gambo</b> è una doppia elica in <b>forma A</b> (circa 11 coppie per giro, 2,8 Å fra le coppie, basi inclinate); in cima l’<b>ansa GCAA</b>, della famiglia GNRA, tenuta ferma da una coppia G·A e dalle basi impilate. Al posto della timina c’è l’uracile (viola): qui forma con G una coppia «vacillante». Forcine così sono comuni nell’RNA ribosomiale. ', 'A single strand folding back on itself, measured in solution by nuclear magnetic resonance: 5′-GGGCGCAAGCCU-3′. The <b>stem</b> is a double helix in the <b>A form</b> (about 11 pairs per turn, 2.8 Å between pairs, tilted bases); on top the <b>GCAA loop</b>, of the GNRA family, held by a G·A pair and by stacked bases. Uracil (violet) replaces thymine: here it forms a “wobble” pair with G. Hairpins like this are common in ribosomal RNA. ') + LEG([', U viola', ', U violet']) + citazione('F. M. Jucker et al., J. Mol. Biol. 264, 968 (1996)', '10.1006/jmbi.1996.0690');
    return quando(S, st, dati('forcina-rna'), function (D) {
      var A = [], L = [], H = [], N = [], k = 0.17, i; D.atomi.forEach(function (x) { var b = D.seq[x[4]], j = A.length; (N[x[4]] = N[x[4]] || {})[x[5]] = j; A.push({ e: x[0], p: [x[1], x[2], x[3]], c: tinta(x[0], b, 0, /'|P/.test(x[5])), n: x[5], i: x[4] }); });
      N.forEach(function (o) { var v = Object.keys(o).map(function (q) { return o[q]; }); legami(A, Math.min.apply(null, v), Math.max.apply(null, v) + 1, L); }); for (i = 1; i < N.length; i++) L.push([N[i - 1]["O3'"], N[i].P]);
      var W = { GC: HBOND.GC, CG: HBOND.CG, GU: [['O6', 'N3'], ['N1', 'O2']] }; st.lun = []; for (i = 0; i < 4; i++) { var j = N.length - 1 - i; (W[D.seq[i] + D.seq[j]] || []).forEach(function (h) { var a = N[i][h[0]], b = N[j][h[1]]; H.push([a, b]); st.lun.push(dist(A[a].p, A[b].p)); }); } atomi(U, S, T, A, L, H, k, st.pi); st.misura = { A: A, L: L, H: H };
    });
  };

  /* ═══ il ribosoma: le due subunità si aprono e lasciano vedere i tRNA ═══ */
  API.ribosoma = function (U, S, T, st) {
    st.testo = t('Il <b>ribosoma 70S</b> di <i>Escherichia coli</i>, dalla criomicroscopia a 2,0 Å: circa 140 000 atomi, un diametro di 20–25 nm. In basso la subunità piccola <b>30S</b> (RNA 16S avorio, 21 proteine color cuoio) legge l’mRNA (rosso); in alto la grande <b>50S</b> (RNA 23S e 5S azzurro, proteine blu) lega gli amminoacidi. Con il cursore le subunità si allontanano: nel mezzo i due <b>tRNA</b>, nel sito A (verde acqua) e nel sito P (verde). La catena nascente passa nel tunnel della 50S. Il cuore che forma il legame peptidico è RNA: il ribosoma è un <b>ribozima</b>. ', 'The <b>70S ribosome</b> of <i>Escherichia coli</i>, from cryo-electron microscopy at 2.0 Å: about 140,000 atoms, 20–25 nm across. Below, the small <b>30S</b> subunit (16S RNA ivory, 21 proteins tan) reads the mRNA (red); above, the large <b>50S</b> (23S and 5S RNA light blue, proteins blue) joins the amino acids. The slider moves the subunits apart: between them the two <b>tRNAs</b>, in the A site (teal) and the P site (green). The nascent chain leaves through the 50S tunnel. The core that makes the peptide bond is RNA: the ribosome is a <b>ribozyme</b>. ') + t('L’apertura è un artificio per guardare dentro.', 'Opening it is a device to look inside.') + citazione('Z. L. Watson et al., eLife 9, e60482 (2020)', '10.7554/eLife.60482');
    return quando(S, st, V.carica('ribosoma'), function (H) {
      var R = H.raggio, k = 3.3 / R, Q = {}, m = pelle(T), tin = [0xe2cfa6, 0xb98a5c, 0x9fb6d6, 0x4c6ea8, 0xd8463c, 0x49b7a6, 0x86c25a, 0xb7a0d8], ce = function (q) { var c = [0, 0, 0]; for (var i = 0; i < q.nv; i++) for (var j = 0; j < 3; j++) c[j] += q.P[3 * i + j] / 32767 / q.nv; return new T.Vector3().fromArray(c); }; H.parti.forEach(function (q) { Q[q.nome] = q; });
      var z = ce(Q.rna23S).sub(ce(Q.rna16S)).normalize(), x = ce(Q.tRNA_P).sub(ce(Q.tRNA_A)); x.addScaledVector(z, -x.dot(z)).normalize(); var y = new T.Vector3().crossVectors(z, x), M = new T.Matrix4().makeBasis(x, y, z).transpose(), v = new T.Vector3(), gira = function (a, b, c) { v.set(a, b, c).applyMatrix4(M); return [v.x, v.y, v.z]; };
      var G = { su: new T.Group(), giu: new T.Group(), mezzo: new T.Group() }; H.parti.forEach(function (q) { var o = V.maglia({ T: T }, H, q, gira, tin, m); (/16S|30S/.test(q.nome) ? G.giu : /23S|50S/.test(q.nome) ? G.su : G.mezzo).add(o); }); Object.keys(G).forEach(function (n) { G[n].scale.setScalar(k * R / 1); S.radice.add(G[n]); }); [G.su, G.giu, G.mezzo].forEach(function (o) { o.scale.setScalar(3.3); });
      st.regola = function () { var a = st.sep || 0; G.su.position.set(0, 0, 2.3 * a); G.giu.position.set(0, 0, -2.3 * a); G.mezzo.position.set(0, 0, 0); }; st.regola();
    });
  };

  /* ═══ la membrana: lipidi veri nella forma, calcolati nella disposizione, e un canale misurato ═══ */
  API.membrana = function (U, S, T, st) {
    st.testo = t('Il <b>doppio strato fosfolipidico</b>, molecola per molecola: ogni lipide è un POPC con le due code (paglia), gli esteri (rosso cupo), il fosfato (arancione) e la colina (blu). Le teste stanno verso l’acqua, le code all’interno; da fosfato a fosfato ci sono poco meno di <b>4 nm</b>. I lipidi tremano e scivolano nel piano: è un fluido. Al centro il canale del potassio <b>KcsA</b>, quattro catene uguali; aprendolo si vede il <b>filtro di selettività</b>, dove gli ioni K⁺ (viola) passano in fila, spogliati dell’acqua. ', 'The <b>phospholipid bilayer</b>, molecule by molecule: each lipid is a POPC with its two tails (straw), esters (dark red), phosphate (orange) and choline (blue). Heads face the water, tails stay inside; phosphate to phosphate is a little less than <b>4 nm</b>. Lipids jiggle and slide in the plane: it is a fluid. In the centre the potassium channel <b>KcsA</b>, four identical chains; opening it shows the <b>selectivity filter</b>, where K⁺ ions (violet) pass in single file, stripped of water. ') + t('Il canale è misurato (raggi X, 3,2 Å); lipidi, moto e passaggio degli ioni sono un modello, molto rallentato. Mancano l’acqua, il colesterolo e gli zuccheri.', 'The channel is measured (X-rays, 3.2 Å); lipids, motion and ion passage are a model, greatly slowed down. Water, cholesterol and sugars are missing.') + citazione('D. A. Doyle et al., Science 280, 69 (1998)', '10.1126/science.280.5360.69');
    return quando(S, st, Promise.all([V.carica('lipidi'), V.carica('canale')]), function (Z) {
      var Li = Z[0], Ca = Z[1], k = 0.085, m = pelle(T), LT = [0xd9c9a0, 0xa65a4c, 0xd9954f, 0x7f95c4], aperto = !!st.ap, quali = Li.posti.filter(function (p) { return !aperto || !(p[4] < 2 && Math.abs(p[3]) < -p[4] * 0.9 + 14); }), I = Li.parti.map(function () { return []; });
      quali.forEach(function (p, i) { I[p[0]].push({ p: p, f: i * 2.399 }); });
      var gr = Li.parti.map(function (q, n) { var R = Li.raggio, c = Li.centro, o = V.maglia({ T: T }, Li, q, function (x, y, z) { return [x * R + c[0], y * R + c[1], z * R + c[2]]; }, LT, m), im = new T.InstancedMesh(o.geometry, m, Math.max(1, I[n].length)); im.count = I[n].length; im.frustumCulled = false; S.radice.add(im); return im; });
      var Rc = Ca.raggio, cc = Ca.centro, CT = [0x5f9f9a, 0x7fb7a4, 0x5f9f9a, 0x7fb7a4], dav = null; Ca.parti.forEach(function (q) { var y = 0; for (var i = 0; i < q.nv; i++) y += q.P[3 * i + 1] / q.nv; q._y = y; if (!dav || y < dav._y) dav = q; });
      Ca.parti.forEach(function (q) { if (aperto && q === dav) return; S.radice.add(V.maglia({ T: T }, Ca, q, function (x, y, z) { return [(x * Rc + cc[0]) * k, (y * Rc + cc[1]) * k, (z * Rc + cc[2]) * k]; }, CT, m)); });
      var MI = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P = new T.Vector3(), un = new T.Vector3(k, k, k), QF = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), PI), QZ = new T.Quaternion(), asse = new T.Vector3(0, 0, 1);
      var ioni = new T.InstancedMesh(new T.SphereGeometry(1.38 * k, 28, 20), new T.MeshPhysicalMaterial({ color: 0x9a6bd6, roughness: 0.25, clearcoat: 1 }), 6), oi = Ca.ioni.reduce(function (s, p) { return [s[0] + p[0] / Ca.ioni.length, s[1] + p[1] / Ca.ioni.length]; }, [0, 0]); ioni.frustumCulled = false; S.radice.add(ioni);
      function posa(tt) {
        I.forEach(function (L, n) { L.forEach(function (w, i) { var p = w.p, f = w.f, s = p[1]; E.set(0.05 * Math.sin(tt * 1.3 + f), 0.05 * Math.cos(tt * 1.1 + 1.7 * f), 0); QZ.setFromAxisAngle(asse, p[2] + 0.12 * Math.sin(tt * 0.7 + f)); Q.setFromEuler(E); if (s < 0) Q.multiply(QF); Q.multiply(QZ); P.set(p[3] + 0.45 * Math.sin(tt * 0.9 + 2.1 * f), s * p[4] * 1, 0); P.y = p[4] + 0.45 * Math.cos(tt * 0.8 + 1.3 * f); P.z = s * (p[5] + 0.35 * Math.sin(tt * 1.5 + f)); P.multiplyScalar(k); MI.compose(P, Q, un); gr[n].setMatrixAt(i, MI); }); gr[n].instanceMatrix.needsUpdate = true; });
        /* sei ioni in fila, a 7 Å l'uno dall'altro nel filtro: uno scatto alla volta, spinti da quello che segue */
        var u = tt * 0.5, h = Math.floor(u), fr = u - h; fr = fr < 0.55 ? 0 : (fr - 0.55) / 0.45; fr = fr * fr * (3 - 2 * fr); for (var i = 0; i < 6; i++) { var a = (i + fr), z = -28 + a * 11; if (z > -2) z = -2 + (z + 2) * 0.9; var se = i === 5 ? 1 - fr : i === 0 ? fr : 1; MI.makeScale(se || 1e-4, se || 1e-4, se || 1e-4); MI.setPosition(oi[0] * k, oi[1] * k, z * k); ioni.setMatrixAt(i, MI); } ioni.instanceMatrix.needsUpdate = true;
      }
      posa(0); st.passo = posa; if (st.muovi) st.muovi();
    });
  };

  /** un disco di doppio strato (con meta: solo y > 0) attorno a una proteina; r in Å; mat: il materiale, se serve tagliarlo */
  API.strato = function (T, k, corpo, r, meta, mat) {
    return V.carica('lipidi-lievi').then(function (Li) {
      var occ = {}, v = new T.Vector3(), R = Li.raggio, c = Li.centro, m = mat || pelle(T), LT = [0xd9c9a0, 0xa65a4c, 0xd9954f, 0x7f95c4], I = Li.parti.map(function () { return []; }), ps = Math.sqrt(128 / Math.sqrt(3)), G = new T.Group(), n = 0, M = new T.Matrix4(), QF = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), PI), QZ = new T.Quaternion(), asse = new T.Vector3(0, 0, 1), s, i, j;
      corpo.traverse(function (o) { if (!o.isMesh) return; var P = o.geometry.attributes.position; for (var q = 0; q < P.count; q += 2) { v.fromBufferAttribute(P, q); if (Math.abs(v.z) < 20 * k) occ[Math.round(v.x / k / 4) + ',' + Math.round(v.y / k / 4)] = 1; } });
      function libero(x, y) { if (Math.hypot(x, y) < 26) return false; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (occ[(Math.round(x / 4) + a) + ',' + (Math.round(y / 4) + b)]) return false; return true; }
      for (s = -1; s <= 1; s += 2) for (j = -12; j <= 12; j++) for (i = -12; i <= 12; i++) { var x = (i + (j & 1) / 2) * ps, y = j * ps * Math.sqrt(3) / 2; if (meta && y < -2 || Math.hypot(x, y) > r || !libero(x, y)) continue; n++; I[(n * 5) % 7].push([x, y, s, n * 2.399]); }
      Li.parti.forEach(function (q, w) { if (!I[w].length) return; var o = V.maglia({ T: T }, Li, q, function (a, b, d) { return [a * R + c[0], b * R + c[1], d * R + c[2]]; }, LT, m), im = new T.InstancedMesh(o.geometry, m, I[w].length); I[w].forEach(function (p, e) { QZ.setFromAxisAngle(asse, p[3]); var Q = p[2] < 0 ? QF.clone().multiply(QZ) : QZ; M.compose(new T.Vector3(p[0] * k, p[1] * k, 0), Q, new T.Vector3(k, k, k)); im.setMatrixAt(e, M); }); im.frustumCulled = false; G.add(im); }); G.userData.lipidi = n; return G;
    });
  };

  /** l'enzima che si chiude: { geo (con la forma aperta come bersaglio), substrato, prodotto, centri }; k: unità per Å */
  API.enzima = function (T, k) {
    return V.carica('enzima').then(function (H) {
      var R = H.raggio, c = H.centro, Q = {}, m0 = new T.MeshBasicMaterial(), fa = function (q, o) { return V.maglia({ T: T }, H, q, function (x, y, z) { return [(x * R + c[0] - o[0]) * k, (y * R + c[1] - o[1]) * k, (z * R + c[2] - o[2]) * k]; }, [0xffffff], m0).geometry; }; H.parti.forEach(function (q) { Q[q.nome] = q; });
      var g0 = fa(Q.chiusa, [0, 0, 0]), g1 = fa(Q.aperta, [0, 0, 0]); g0.morphAttributes.position = [g1.attributes.position]; g0.morphAttributes.normal = [g1.attributes.normal]; g0.computeBoundingSphere(); g0.boundingSphere.radius *= 1.4; return { geo: g0, substrato: fa(Q.substrato, H.centri[0]), prodotto: fa(Q.prodotto, H.centri[1]), centri: H.centri.map(function (p) { return p.map(function (x) { return x * k; }); }) };
    });
  };

  /* ═══ il mitocondrio: un volume, non una barchetta ═══ */
  API.mito = function (U, S, T, st) {
    st.testo = t('Mitocondrio <b>tagliato a metà</b> (qui lungo 1,3 µm; di solito 1–2). Fuori la membrana esterna (mattone), permeabile alle piccole molecole; dentro quella interna (ocra), che si ripiega nelle <b>creste</b>: lamine irregolari, unite al bordo da giunzioni strette. Più superficie vuol dire più catene respiratorie. I puntini azzurri sono le <b>ATP sintasi</b>, sui bordi curvi delle creste e rivolte verso la matrice; i grani chiari sono i ribosomi. Nella matrice sta anche il DNA circolare, di 16 569 coppie di basi nell’uomo. Le chiare superfici piatte sono il taglio. È un <b>modello costruito al calcolatore</b>, non una misura: forma e distanze sono plausibili, le membrane ingrossate di circa metà.', 'A mitochondrion <b>cut in half</b> (1.3 µm long here; usually 1–2). Outside, the outer membrane (brick), permeable to small molecules; inside, the inner one (ochre), folded into <b>cristae</b>: irregular sheets joined to the rim by narrow junctions. More surface means more respiratory chains. The blue dots are <b>ATP synthases</b>, on the curved edges of the cristae and facing the matrix; the pale grains are ribosomes. The matrix also holds the circular DNA, 16,569 base pairs in humans. The pale flat surfaces are the cut. This is a <b>computer-built model</b>, not a measurement: shape and distances are plausible, membranes are about half as thick again.');
    return quando(S, st, V.carica('mitocondrio'), function (H) {
      var R = H.raggio, c = H.centro, k = 3.9 / R, m = pelle(T), P = function (p) { return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; }; H.parti.forEach(function (q) { S.radice.add(V.maglia({ T: T }, H, q, function (x, y, z) { return [x * R * k, y * R * k, z * R * k]; }, [0x9c4a3c, 0xe0a58c, 0xc98f4e, 0xf0d9ac], m)); });
      var pal = function (L, r, col, x) { var im = new T.InstancedMesh(new T.IcosahedronGeometry(r * k, 2), new T.MeshPhysicalMaterial({ color: col, roughness: 0.45 }), L.length), M = new T.Matrix4(); im.userData.materia = 'proteina'; L.forEach(function (p, i) { p = P(p); im.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])); }); S.radice.add(im); }; pal(H.sintasi, 5.5, 0x5f9fc0); pal(H.ribosomi, 10, 0xd8cdb8);
    });
  };

  /* ═══ il poro nucleare: uno spicchio misurato, otto volte ═══ */
  API.poro = function (U, S, T, st) {
    st.testo = t('L’<b>impalcatura del poro nucleare umano</b>, vista dentro cellule congelate: otto spicchi uguali attorno all’asse, 32 copie del complesso a Y in due anelli, uno verso il citoplasma e uno verso il nucleo. Qui l’anello misura circa <b>120 nm</b> di diametro. Il poro intero, circa 110–125 MDa nei vertebrati, conta quasi mille proteine di una trentina di tipi. Al centro mancano i filamenti ricchi di fenilalanina e glicina (<b>FG</b>): sono disordinati e non danno un’immagine; fanno da filtro, sotto i 40 kDa circa si diffonde, i carichi più grandi passano con le importine. ', 'The <b>scaffold of the human nuclear pore</b>, seen inside frozen cells: eight equal spokes around the axis, 32 copies of the Y complex in two rings, one towards the cytoplasm and one towards the nucleus. Here the ring is about <b>120 nm</b> across. The whole pore, some 110–125 MDa in vertebrates, has almost a thousand proteins of about thirty kinds. The filaments rich in phenylalanine and glycine (<b>FG</b>) are missing from the centre: they are disordered and give no image; they act as a filter, below about 40 kDa things diffuse, larger cargoes pass with importins. ') + t('La membrana dell’involucro (trasparente) è disegnata.', 'The envelope membrane (transparent) is drawn.') + citazione('A. von Appen et al., Nature 526, 140 (2015)', '10.1038/nature15381');
    return quando(S, st, V.carica('poro'), function (H) {
      var R = H.raggio, c = H.centro, k = 3.5 / 610, q = H.parti[0], m = pelle(T), tin = [0xe2b96a, 0x5b86c4, 0x8fc3a0, 0xc97b6b, 0x7f9fd0, 0x9d8fcb, 0xe3cf9a, 0xd7a25c, 0x6fb0b8, 0xb9c1cf], o = V.maglia({ T: T }, H, q, function (x, y, z) { return [(x * R + c[0]) * k, (y * R + c[1]) * k, (z * R + c[2]) * k]; }, tin, m), im = new T.InstancedMesh(o.geometry, m, 8), M = new T.Matrix4(); for (var i = 0; i < 8; i++) im.setMatrixAt(i, M.makeRotationZ(i * PI / 4)); im.frustumCulled = false; S.radice.add(im);
      if (st.mem !== 0) { var P = [], r0 = API.poro.membrana * k, d = 150 * k; for (i = 0; i <= 12; i++) P.push(new T.Vector2(r0 + d + (12 - i) * 0.17, d)); for (i = 1; i < 24; i++) { var a = PI / 2 + PI * i / 24; P.push(new T.Vector2(r0 + d + d * Math.cos(a), d * Math.sin(a))); } for (i = 0; i <= 12; i++) P.push(new T.Vector2(r0 + d + i * 0.17, -d)); var inv = new T.Mesh(new T.LatheGeometry(P, 128), new T.MeshPhysicalMaterial({ color: 0xd9b48a, roughness: 0.35, clearcoat: 0.5, transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false })); inv.rotation.x = PI / 2; inv.userData.ombra = false; S.radice.add(inv); }
    });
  };
  API.poro.membrana = 440;   /* raggio interno della membrana, Å */

  /* ═══ una vetrina per i riquadri a comparsa: la stessa scena passa da un riquadro all'altro, così i contesti grafici non si accumulano ═══ */
  var VETRINE = {};
  API.vetrina = function (cv, chiave, fa) {
    var L3 = g.BSILab3D, casa = cv.parentNode; if (!L3 || !casa) return Promise.resolve(null); cv.style.display = 'none'; L3.stile();
    return L3.caricaThree().then(function () {
      if (!casa.isConnected) return null; var T = g.THREE, S = VETRINE[chiave]; if (!S) { S = VETRINE[chiave] = new L3.Scena(casa, 0.72); S.U = F.calcolo.strutture.attrezzi(S, T); } casa.insertBefore(S.box, cv.nextSibling); S.pulisci(); S.adatta(); casa._scena = S; fa(S.U, S, T); S.sporca = true; S.avvia(); return S;
    }).catch(function (e) { cv.style.display = 'block'; if (g.console) console.warn('vetrina 3D:', e.message); return null; });
  };
  /** atomi di un file PDB: [{e, x, y, z, c: catena, h: eteroatomo}] senza acqua né idrogeni; solo il primo modello */
  API.leggiPDB = function (testo) {
    var A = [], R = testo.split('\n'), i, l; for (i = 0; i < R.length; i++) { l = R[i]; if (l.slice(0, 6) === 'ENDMDL') break; var at = l.slice(0, 4) === 'ATOM', he = l.slice(0, 6) === 'HETATM'; if (!at && !he) continue; var res = l.slice(17, 20).trim(), e = l.slice(76, 78).trim().toUpperCase() || l.slice(12, 14).replace(/[0-9]/g, '').trim().toUpperCase(); if (res === 'HOH' || res === 'DOD' || e === 'H' || e === 'D' || !/[ A1]/.test(l[16] || ' ')) continue; var x = +l.slice(30, 38), y = +l.slice(38, 46), z = +l.slice(46, 54); if (isFinite(x + y + z)) A.push({ e: e, x: x, y: y, z: z, c: l[21], h: he, r: l.slice(21, 27) }); } return A;
  };
  var CATENE = [0xc9645a, 0x6f97cf, 0x7dbb8e, 0xe0c069, 0xa98fc9, 0xd9905e, 0x6fb0b8, 0xb9c1cf], ELE = { N: 0x4a63b8, O: 0xc4554d, S: 0xd9b24a, P: 0xf0933a, FE: 0xd9853b, ZN: 0x8f93b8, MG: 0x7fae6a, CA: 0x9fc07a, CL: 0x7fb56a, NA: 0x9a6bd6 };
  /** una proteina qualsiasi con tutti i suoi atomi, a pieno ingombro e con le ombre di contatto; oltre 14 000 atomi una pallina per residuo */
  API.proteina = function (T, S, testo) {
    var A = API.leggiPDB(testo), n = A.length, tutti = n; if (!n) return null; var cat = []; A.forEach(function (a) { if (cat.indexOf(a.c) < 0) cat.push(a.c); });
    if (n > 14000) { var Q = {}, N = []; A.forEach(function (a) { var q = Q[a.r]; if (!q) { q = Q[a.r] = { e: 'C', x: 0, y: 0, z: 0, c: a.c, h: false, n: 0 }; N.push(q); } q.x += a.x; q.y += a.y; q.z += a.z; q.n++; }); N.forEach(function (q) { q.x /= q.n; q.y /= q.n; q.z /= q.n; }); A = N; n = A.length; }
    var c = [0, 0, 0], R = 0, G = {}, i, L = 9; A.forEach(function (a) { c[0] += a.x / n; c[1] += a.y / n; c[2] += a.z / n; }); A.forEach(function (a, j) { R = Math.max(R, Math.hypot(a.x - c[0], a.y - c[1], a.z - c[2])); var k = Math.floor(a.x / L) + ',' + Math.floor(a.y / L) + ',' + Math.floor(a.z / L); (G[k] = G[k] || []).push(j); });
    var viz = new Float32Array(n), mx; for (i = 0; i < n; i++) { var a = A[i], X = Math.floor(a.x / L), Y = Math.floor(a.y / L), Z = Math.floor(a.z / L), m = 0; for (var x = -1; x < 2; x++) for (var y = -1; y < 2; y++) for (var z = -1; z < 2; z++) { var g0 = G[(X + x) + ',' + (Y + y) + ',' + (Z + z)]; if (g0) for (var j = 0; j < g0.length; j++) { var b = A[g0[j]], d = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z); if (d < 81) m++; } } viz[i] = m; } mx = Array.from(viz).sort(function (p, q) { return p - q; })[Math.floor(n * 0.98)] || 1;
    var k = 3 / R, me = new T.InstancedMesh(n < 3000 ? new T.SphereGeometry(1, 18, 12) : new T.IcosahedronGeometry(1, n < 7000 ? 2 : 1), new T.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 }), n), M = new T.Matrix4(), col = new T.Color(); me.userData.materia = 'proteina'; if (me.geometry.type !== 'SphereGeometry') { var nm = me.geometry.attributes.position.clone(); me.geometry.setAttribute('normal', nm); }
    A.forEach(function (a, i) { var r = (tutti > n ? 3.3 : RV[a.e] || 1.75) * k; M.makeScale(r, r, r); M.setPosition((a.x - c[0]) * k, (a.y - c[1]) * k, (a.z - c[2]) * k); me.setMatrixAt(i, M); var t0 = CATENE[cat.indexOf(a.c) % CATENE.length]; col.set(a.h ? ELE[a.e] || 0x6b7078 : a.e === 'C' ? t0 : ELE[a.e] ? mescola(t0, ELE[a.e], 0.3) : t0).multiplyScalar(Math.max(0.26, Math.min(1, 1.2 - 0.9 * viz[i] / mx))); me.setColorAt(i, col); }); S.radice.add(me); S.inquadra(9.4, 0.5, 1.3);
    if (S.didascalia) S.didascalia.textContent = tutti.toLocaleString(t('it-IT', 'en-GB')) + ' ' + t('atomi', 'atoms') + ' · ' + cat.length + ' ' + (cat.length === 1 ? t('catena', 'chain') : t('catene', 'chains')) + (tutti > n ? ' · ' + t('una pallina per residuo', 'one ball per residue') : ''); return { atomi: tutti, palline: n, catene: cat };
  };
  API.dati = dati;
  g.BSIStruttureVere = API;
})(typeof window !== 'undefined' ? window : globalThis);
