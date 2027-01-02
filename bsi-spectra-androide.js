/* ═══════════════════════════════════════════════════════════════════════════
   bsi-spectra-androide.js — il volto di Spectra: l'androide «Noir»
   BioSpecInfo · © Samuele Pio Provenzano

   IL MODELLO
   «Noir» di Skyfox13 (https://sketchfab.com/podderkuntal25), da Sketchfab,
   licenza CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/): il
   modello e' stato modificato — texture ricompresse, tangenti tolte, viso
   reso in metallo grigio, bocca e testa animate — e l'attribuzione compare
   nella console di Spectra e nei documenti. File: models/spectra-noir.glb.

   COME SI ANIMA UN MODELLO CHE NON HA OSSA
   Il busto arriva fermo: niente scheletro, niente forme per la bocca. Quindi:
   · la TESTA si stacca dal collo (le parti del casco e del viso passano in un
     gruppo con il perno alla base del collo) e puo' ruotare: segue lo
     sguardo, respira, si inclina quando ascolta;
   · la BOCCA nasce dal profilo del viso. Lungo la linea mediana si cerca,
     sotto la punta del naso, l'incavo fra labbro superiore e inferiore: e'
     la linea della bocca. A ogni vertice sotto quella linea, nella zona
     centrale del viso, si calcola una volta sola lo spostamento che avrebbe
     se la mandibola ruotasse del suo angolo massimo attorno a un perno
     all'altezza delle orecchie; il labbro superiore si alza di poco. Lo
     shader somma quello spostamento moltiplicato per l'apertura del momento
     (un uniforme): la bocca si apre e si chiude sul testo pronunciato;
   · gli OCCHI diventano luci con PALPEBRE VERE (v3.0): i loro vertici si
     schiacciano e si allargano attorno al centro di ciascun occhio (battito,
     sorriso, sorpresa, concentrazione, sonno) e si spostano verso dove guarda;
     la tinta segue l'emozione nella famiglia del blu del tema (#1a3050);
   · il VISO bianco diventa METALLO GRIGIO, conservando i rilievi del modello
     (normal map e occlusione); la calotta trasparente diventa un vetro
     sottile, cosi' il viso si vede.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var URL_MODELLO = './models/spectra-noir.glb';
  /* gli occhi hanno il blu scuro del tema dell'app (#1a3050), con variazioni minime per stato */
  var COLORI = { attesa: 0x1a3050, ascolta: 0x1d3760, pensa: 0x192c55, parla: 0x1f3c68 };
  var MENO_MOTO = function () { return globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  /* la linea della bocca e la mandibola, in coordinate del modello (metri) */
  var BOCCA = { y: 0.1845, sopra: 0.198, sotto: 0.179, perno: [0, 0.205, 0.035], angolo: 0.24, larga: 0.034, laterale: 0.062 };

  function carica(src, controlla) {
    return new Promise(function (ok, ko) {
      if (controlla()) return ok();
      var s = document.createElement('script'); s.src = src; s.onload = function () { ok(); }; s.onerror = function () { ko(new Error(src)); }; document.head.appendChild(s);
    });
  }
  function caricaTutto() {
    var three = globale.THREE ? Promise.resolve() : (globale.BSILab3D && globale.BSILab3D.caricaThree ? globale.BSILab3D.caricaThree() : carica('./three.min.js', function () { return !!globale.THREE; }));
    return three.then(function () { return carica('./gltf_loader.js', function () { return !!(globale.THREE && globale.THREE.GLTFLoader); }); });
  }
  var modelloInCache = null;
  function scaricaModello() {
    if (modelloInCache) return modelloInCache;
    modelloInCache = new Promise(function (ok, ko) { new globale.THREE.GLTFLoader().load(URL_MODELLO, ok, undefined, function (e) { modelloInCache = null; ko(e); }); });
    return modelloInCache;
  }
  function ambiente(T, ren) {
    var sc = new T.Scene(); sc.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x0a1220, side: T.BackSide })));
    [[0, 5.5, 0, 12, 0.3, 6, 0xffffff, 3], [-9.5, 1, 2, 0.3, 6, 4, 0xb0b8c8, 2.0], [9.5, 2, -1, 0.3, 5, 6, 0x4a6ab0, 2.2], [0, 0, 9.5, 8, 4, 0.3, 0xddeeff, 1.4], [3, -5.5, 3, 6, 0.3, 4, 0x223344, 1]].forEach(function (p) {
      var m = new T.Mesh(new T.BoxGeometry(p[3], p[4], p[5]), new T.MeshBasicMaterial({ color: new T.Color(p[6]).multiplyScalar(p[7]) })); m.position.set(p[0], p[1], p[2]); sc.add(m);
    });
    var pm = new T.PMREMGenerator(ren), env = pm.fromScene(sc, 0.04).texture; pm.dispose(); return env;
  }
  /* i punti del viso misurati sul modello (metri): angoli della bocca, sopracciglia, guance */
  var VISO = { angoloX: 0.043, sopraY0: 0.284, sopraY1: 0.318, guanciaY: 0.226, guanciaX: 0.05 };
  function gauss(dx, dy, r) { return Math.exp(-(dx * dx + dy * dy) / (2 * r * r)); }
  /* le espressioni: per ogni vertice lo spostamento (in metri, nel mondo del modello) a intensita' 1 */
  function campi(v) {
    var ax = Math.abs(v.x), sg = v.x < 0 ? -1 : 1, by = v.y - BOCCA.y, out = {};
    var davanti = smooth(0.06, 0.085, v.z);
    /* SORRISO: gli angoli salgono, si allargano e arretrano; le guance si sollevano */
    var ang = gauss(ax - VISO.angoloX, by, 0.014) * davanti, gu = gauss(ax - VISO.guanciaX, v.y - VISO.guanciaY, 0.018) * davanti;
    out.sorriso = [sg * 0.0035 * ang, 0.0055 * ang + 0.0022 * gu, -0.0018 * ang + 0.0008 * gu];
    /* LABBRA ARROTONDATE (o, u): gli angoli verso il centro, le labbra in avanti */
    var lab = (1 - smooth(0.012, 0.02, Math.abs(by))) * (1 - smooth(0.04, 0.055, ax)) * davanti;
    out.rotondo = [-v.x * 0.32 * lab, 0, 0.0045 * lab * (1 - ax / 0.055)];
    /* BOCCA LARGA (i, e): gli angoli verso l'esterno */
    out.largo = [sg * 0.0032 * ang, 0.0008 * ang, -0.001 * ang];
    /* SOPRACCIGLIA ALZATE: l'arcata sopra gli occhi sale, la fronte con lei */
    var arc = smooth(VISO.sopraY0 - 0.004, VISO.sopraY0 + 0.006, v.y) * (1 - smooth(VISO.sopraY1, VISO.sopraY1 + 0.03, v.y)) * (1 - smooth(0.066, 0.08, ax)) * davanti;
    out.sopra = [0, 0.0075 * arc, 0.001 * arc];
    /* SOPRACCIGLIA AGGROTTATE: la parte interna scende e si avvicina */
    var interna = arc * (1 - smooth(0.012, 0.04, ax));
    out.accigliato = [-sg * 0.003 * interna, -0.0055 * interna, 0.0016 * interna];
    /* TRISTEZZA: gli angoli della bocca scendono, l'interno delle sopracciglia sale, l'esterno cala */
    var esterna = arc * smooth(0.03, 0.06, ax);
    out.triste = [-sg * 0.0008 * ang, -0.0045 * ang + 0.0042 * interna - 0.0022 * esterna, 0.0006 * interna];
    /* UN SOPRACCIGLIO SOLO (dubbio, curiosita'): l'arcata del lato sinistro dello schermo */
    var lato = v.x > 0 ? 1 : 0.12;
    out.sopraUno = [0, 0.0085 * arc * lato, 0.0012 * arc * lato];
    /* MEZZO SORRISO (ironia, complicita'): un angolo solo */
    out.mezzo = v.x > 0 ? [0.004 * ang, 0.0058 * ang + 0.002 * gu, -0.002 * ang] : [0, 0, 0];
    /* LABBRA STRETTE (concentrazione, determinazione): si premono e si assottigliano */
    var dentroLabbra = (1 - smooth(0.006, 0.016, Math.abs(by))) * (1 - smooth(0.035, 0.05, ax)) * davanti;
    out.stretto = [-v.x * 0.1 * dentroLabbra, -(by > 0 ? 1 : -1) * 0.0018 * dentroLabbra, -0.0014 * dentroLabbra];
    /* NASO ARRICCIATO (scetticismo): le ali del naso e il labbro superiore salgono */
    var ali = gauss(ax - 0.017, v.y - 0.207, 0.011) * davanti, labbroSu = by > 0 ? gauss(ax - 0.012, by - 0.008, 0.01) * davanti : 0;
    out.naso = [sg * 0.0008 * ali, 0.0032 * ali + 0.0022 * labbroSu, 0.0006 * ali];
    /* GUANCE ALTE (il sorriso vero, gli occhi che si stringono): la palpebra inferiore sale */
    var palpebraGiu = gauss(ax - 0.036, v.y - 0.262, 0.011) * davanti;
    out.guance = [0, 0.0042 * gu + 0.0026 * palpebraGiu, 0.0012 * gu];
    return out;
  }

  var CAMPI = ['sorriso', 'rotondo', 'largo', 'sopra', 'accigliato', 'triste', 'sopraUno', 'mezzo', 'stretto', 'naso', 'guance'];

  /* LE EMOZIONI: ognuna e' una miscela dei campi del viso, piu' la luce degli occhi,
     la posa della testa e un'apertura di bocca a riposo. Sono diciassette, e si fondono
     l'una nell'altra: il viso non salta mai da una all'altra. */
  var EMOZIONI = {
    neutro:        {},
    serena:        { sorriso: 0.3, guance: 0.12 },
    gioia:         { sorriso: 0.95, guance: 0.75, sopra: 0.25, occhi: 1.18, inclina: 0.03 },
    sorrisoCaldo:  { sorriso: 0.6, guance: 0.4, sopra: 0.12, inclina: 0.05, occhi: 1.05 },
    divertita:     { mezzo: 0.85, sorriso: 0.3, sopraUno: 0.35, guance: 0.35, inclina: -0.04 },
    sorpresa:      { sopra: 1, bocca: 0.38, rotondo: 0.35, occhi: 1.3, alza: -0.04 },
    stupore:       { sopra: 1, bocca: 0.62, rotondo: 0.15, occhi: 1.4, alza: -0.06 },
    curiosa:       { sopraUno: 0.7, sopra: 0.3, sorriso: 0.15, inclina: 0.09, occhi: 1.1 },
    dubbio:        { sopraUno: 0.9, accigliato: 0.25, stretto: 0.45, mezzo: 0.15, inclina: -0.06 },
    scettica:      { naso: 0.75, accigliato: 0.45, stretto: 0.3, sopraUno: 0.4, alza: -0.02 },
    riflessione:   { accigliato: 0.5, stretto: 0.35, sopraUno: 0.2, inclina: -0.04, occhi: 0.92 },
    concentrata:   { accigliato: 0.85, stretto: 0.6, guance: 0.25, occhi: 0.9, alza: 0.02 },
    preoccupata:   { triste: 0.6, sopra: 0.3, accigliato: 0.2, stretto: 0.3, occhi: 0.9 },
    empatica:      { triste: 0.75, sorriso: 0.12, inclina: 0.07, alza: 0.04, occhi: 0.85 },
    determinata:   { accigliato: 0.55, stretto: 0.75, sorriso: 0.1, alza: -0.03, occhi: 1.2 },
    fiera:         { sorriso: 0.4, guance: 0.2, alza: -0.06, occhi: 1.15 },
    attenta:       { sopra: 0.45, sorriso: 0.12, inclina: 0.075, occhi: 1.1 }
  };
  /* GLI OCCHI DI OGNI EMOZIONE: [apertura, asimmetria fra i due occhi, tinta].
     Apertura 1 = a riposo; sotto 1 le palpebre si stringono (il sorriso vero stringe
     gli occhi, la concentrazione li socchiude), sopra 1 si spalancano (sorpresa).
     La tinta resta nella famiglia del blu del tema: piu' viva nella gioia e nella
     concentrazione, piu' spenta nella preoccupazione, verso l'indaco nell'empatia. */
  var OCCHI_EMO = {
    neutro: [1, 0, 0x1a3050], serena: [1, 0, 0x1a3050], gioia: [0.66, 0, 0x2f6fd0], sorrisoCaldo: [0.8, 0, 0x2a5ab8],
    divertita: [0.72, 0.14, 0x2f64c4], sorpresa: [1.38, 0, 0x3f86f0], stupore: [1.52, 0, 0x4a92ff], curiosa: [1.12, -0.16, 0x2a5cc0],
    dubbio: [0.8, 0.24, 0x22407a], scettica: [0.6, 0.12, 0x1c3566], riflessione: [0.86, 0, 0x233f88], concentrata: [0.7, 0, 0x2f6be8],
    preoccupata: [1.12, 0, 0x1a2c58], empatica: [0.84, 0, 0x3a4ca8], determinata: [0.74, 0, 0x2c62e0], fiera: [0.88, 0, 0x2a58c0], attenta: [1.1, 0, 0x2654b0]
  };
  /* che emozione porta una frase: parole chiave in italiano e in inglese */
  var SEGNALI = [
    ['divertita',    /\b(ahah|haha|scherz|divertent|buffo|funny|lol)|😄|😂|😉/i],
    ['empatica',     /\b(mi dispiace|purtroppo|scusa|scusami|capisco che|non preoccupar|coraggio|sorry|unfortunately|don't worry)/i],
    ['preoccupata',  /\b(errore|sbagliat|attenzione|pericol|tossic|rischi|non funziona|impossibile|fallit|warning|danger|careful)/i],
    ['stupore',      /\b(incredibil|straordinari|stupefacent|meraviglios|immens|gigantesc|miliardi di|amazing|incredible|astonishing)/i],
    ['sorpresa',     /\b(sorprendent|pensa che|addirittura|wow|davvero\?|curiosamente|surprising)/i],
    ['gioia',        /\b(ottim|perfett|eccellent|fantastic|splendid|bravo|brava|complimenti|esatt|giustissim|ben fatto|great|excellent|perfect|well done|congrat)/i],
    ['determinata',  /\b(important|fondamental|ricorda|bisogna|occorre|essenzial|cruciale|chiave|devi|must|essential|remember)/i],
    ['dubbio',       /\b(forse|non sono sicur|dipende|potrebbe|tuttavia|in realt|non e' detto|ipotes|maybe|perhaps|however|it depends)/i],
    ['scettica',     /\b(mito|falso|leggenda|non e' vero|bufala|pseudoscien|myth|false|hoax)/i],
    ['fiera',        /\b(ce l'abbiamo fatta|risolto|ecco fatto|fatto!|done|solved)/i],
    ['curiosa',      /\?\s*$/],
    ['sorpresa',     /!\s*$/],
    ['sorrisoCaldo', /\b(ciao|buongiorno|buonasera|benvenut|piacere|grazie|hello|hi|welcome|thanks)/i]
  ];
  function emozioneDi(frase) { for (var i = 0; i < SEGNALI.length; i++) if (SEGNALI[i][1].test(frase)) return SEGNALI[i][0]; return 'serena'; }
  /* il testo diviso in frasi, ognuna con la sua emozione e la posizione in cui comincia */
  function copione(testo) {
    var out = [], re = /[^.!?\n]+[.!?]*\s*/g, m;
    while ((m = re.exec(testo))) out.push({ da: m.index, emo: emozioneDi(m[0]) });
    return out.length ? out : [{ da: 0, emo: 'serena' }];
  }

  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* lo spostamento della mandibola aperta, per ogni vertice del viso, in coordinate locali della mesh */
  function preparaBocca(T, mesh) {
    var g = mesh.geometry, pos = g.attributes.position, n = pos.count, sp = new Float32Array(n * 3), banda = new Float32Array(n);
    var M = mesh.matrixWorld, inv = new T.Matrix4().copy(M).invert ? new T.Matrix4().copy(M).invert() : new T.Matrix4().getInverse(M);
    var v = new T.Vector3(), w = new T.Vector3(), l = new T.Vector3(), P = BOCCA.perno, ca = Math.cos(BOCCA.angolo), sa = Math.sin(BOCCA.angolo), toccati = 0;
    for (var i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(M);
      var lat = 1 - smooth(BOCCA.larga, BOCCA.laterale, Math.abs(v.x));
      if (lat <= 0 || v.z < 0.07) continue;
      var giu = 1 - smooth(BOCCA.sotto, BOCCA.y, v.y), su = v.y > BOCCA.y ? (1 - smooth(BOCCA.y, BOCCA.sopra, v.y)) * smooth(BOCCA.y - 0.001, BOCCA.y + 0.003, v.y) : 0;
      var peso = giu * lat;
      /* la fascia fra le labbra: si scurisce quando la bocca si apre, ed e' l'interno della bocca */
      banda[i] = lat * smooth(BOCCA.sotto - 0.002, BOCCA.y - 0.0005, v.y) * (1 - smooth(BOCCA.y + 0.0005, BOCCA.y + 0.004, v.y));
      if (peso > 0) {
        /* rotazione attorno all'asse x passante per il perno (il mento scende e arretra) */
        var dy = v.y - P[1], dz = v.z - P[2];
        w.set(v.x, P[1] + dy * ca - dz * sa, P[2] + dy * sa + dz * ca);
        w.sub(v).multiplyScalar(peso).add(v);
      } else if (su > 0) {
        w.set(v.x, v.y + 0.006 * su * lat, v.z + 0.0012 * su * lat);
      } else continue;
      l.copy(w).applyMatrix4(inv); v.fromBufferAttribute(pos, i);
      sp[3 * i] = l.x - v.x; sp[3 * i + 1] = l.y - v.y; sp[3 * i + 2] = l.z - v.z; toccati++;
    }
    g.setAttribute('aBocca', new T.BufferAttribute(sp, 3));
    /* gli altri campi espressivi, con la stessa conversione mondo → locale */
    var NOMI = CAMPI, buf = {};
    NOMI.forEach(function (k) { buf[k] = new Float32Array(n * 3); });
    for (var j = 0; j < n; j++) {
      v.fromBufferAttribute(pos, j).applyMatrix4(M);
      var c = campi(v), loc = new T.Vector3().fromBufferAttribute(pos, j);
      NOMI.forEach(function (k) {
        var d = c[k]; if (!d[0] && !d[1] && !d[2]) return;
        l.set(v.x + d[0], v.y + d[1], v.z + d[2]).applyMatrix4(inv);
        buf[k][3 * j] = l.x - loc.x; buf[k][3 * j + 1] = l.y - loc.y; buf[k][3 * j + 2] = l.z - loc.z;
      });
    }
    /* WebGL concede 16 attributi per vertice: undici campi non ci stanno. Si tengono in
       memoria e si fondono qui, in un attributo solo, ogni volta che l'espressione cambia;
       si ricalcolano solo i vertici che qualche campo muove davvero */
    var mossi = [];
    for (var q = 0; q < n; q++) { for (var h = 0; h < NOMI.length; h++) { var bb = buf[NOMI[h]]; if (bb[3 * q] || bb[3 * q + 1] || bb[3 * q + 2]) { mossi.push(q); break; } } }
    var unito = new T.BufferAttribute(new Float32Array(n * 3), 3); if (unito.setUsage) unito.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aEspr', unito);
    g.setAttribute('aBanda', new T.BufferAttribute(banda, 1));
    mesh.userData.campi = buf; mesh.userData.mossi = new Uint32Array(mossi);
    return toccati;
  }

  /* GLI OCCHI DEFORMABILI. Nel modello sono due luci piatte: si preparano qui per
     avere palpebre vere. Per ogni vertice dell'occhio (sotto y = 0,302: piu' in alto ci
     sono le due strisce luminose della fronte, che restano ferme) si conserva la
     posizione a riposo nel mondo del modello e il lato; a ogni fotogramma si schiaccia
     o si allarga ogni occhio attorno al suo centro (palpebre), lo si sposta di poco
     verso dove guarda (lo sguardo) e si riporta il risultato nelle coordinate della mesh. */
  function preparaOcchi(T, mesh) {
    var g = mesh.geometry, pos = g.attributes.position, n = pos.count, M = mesh.matrixWorld;
    var inv = new T.Matrix4().copy(M).invert ? new T.Matrix4().copy(M).invert() : new T.Matrix4().getInverse(M);
    var v = new T.Vector3(), idx = [], W = [], lato = [], som = [[0, 0, 0, 0, 1e9, -1e9], [0, 0, 0, 0, 1e9, -1e9]];
    for (var i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(M);
      if (v.y > 0.302) continue;
      var k = v.x < 0 ? 0 : 1; idx.push(i); W.push(v.x, v.y, v.z); lato.push(k);
      var S = som[k]; S[0] += v.x; S[1] += v.y; S[2] += v.z; S[3]++; S[4] = Math.min(S[4], v.y); S[5] = Math.max(S[5], v.y);
    }
    var centri = som.map(function (S) { return S[3] ? { x: S[0] / S[3], y: (S[4] + S[5]) / 2, z: S[2] / S[3], h: (S[5] - S[4]) / 2 } : { x: 0, y: 0.28, z: 0.1, h: 0.01 }; });
    pos.setUsage && pos.setUsage(T.DynamicDrawUsage);
    return { idx: new Uint32Array(idx), W: new Float32Array(W), lato: new Uint8Array(lato), centri: centri, inv: inv.elements.slice(), ultimo: '' };
  }
  function muoviOcchi(mesh, O, ap0, ap1, gx, gy) {
    var chiave = ap0.toFixed(3) + ap1.toFixed(3) + gx.toFixed(3) + gy.toFixed(3); if (chiave === O.ultimo) return; O.ultimo = chiave;
    var a = mesh.geometry.attributes.position, out = a.array, e = O.inv, W = O.W, C = O.centri, ap = [ap0, ap1];
    for (var j = 0; j < O.idx.length; j++) {
      var k = O.lato[j], c = C[k], x = W[3 * j], y = W[3 * j + 1], z = W[3 * j + 2], A = ap[k];
      /* la palpebra superiore scende piu' di quanto salga quella inferiore: il centro si abbassa un poco quando l'occhio si chiude */
      var cy = c.y - (A < 1 ? (1 - A) * c.h * 0.35 : 0);
      y = cy + (y - c.y) * A; x += gx * 0.0045; y += gy * 0.0035;
      var i3 = O.idx[j] * 3;
      out[i3] = e[0] * x + e[4] * y + e[8] * z + e[12]; out[i3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; out[i3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    a.needsUpdate = true;
  }

  /* opz.scena (v239, lo studio): il volto vive in una scena altrui, senza renderer, luci e telecamera
     propri; chi lo ospita chiama passo(dt) a ogni fotogramma e lo appende al corpo */
  function Androide(padre, gltf, opz) {
    var T = globale.THREE, self = this; opz = opz || {};
    this.T = T; this.padre = padre; this.esterno = !!opz.scena;
    var ren = this.esterno ? opz.renderer : new T.WebGLRenderer({ antialias: true, alpha: true });
    if (!this.esterno) {
    /* la definizione (v238): la densita' vera dello schermo, fino a 3 (i telefoni moderni sono a 2,6-3,5) */
    ren.setPixelRatio((globale.BSIRisoluzione ? globale.BSIRisoluzione.dpr() : Math.min(3, globale.devicePixelRatio || 1))); ren.setClearColor(0, 0);
    ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.9;
    ren.domElement.style.cssText = 'width:100%;height:100%;display:block'; ren.domElement.setAttribute('aria-hidden', 'true');
    padre.appendChild(ren.domElement); }
    this.ren = ren;
    var sc = this.esterno ? opz.scena : new T.Scene(); this.sc = sc; if (!this.esterno) { sc.environment = ambiente(T, ren); if (globale.BSIRisoluzione && globale.BSIRisoluzione.rinasce) globale.BSIRisoluzione.rinasce(ren, function () { sc.environment = ambiente(T, ren); }); }
    if (!this.esterno) {
    /* luci da ritratto, neutre (v238): prima i controluce erano blu saturi e tingevano il
       metallo di azzurro («colori strani»). Ora una luce principale calda, un riempimento
       freddo tenue e un controluce appena bluastro che stacca la testa dal fondo */
    sc.add(new T.HemisphereLight(0xc8d0dc, 0x07090d, 0.26));
    var key = new T.DirectionalLight(0xfff1e2, 1.05); key.position.set(-0.6, 0.8, 1.2); sc.add(key);
    var fill = new T.DirectionalLight(0xb8c4d6, 0.35); fill.position.set(0.8, 0.1, 0.9); sc.add(fill);
    var rim = new T.DirectionalLight(0x6f86c8, 1.0); rim.position.set(0.9, 0.5, -0.8); sc.add(rim);
    var rim2 = new T.DirectionalLight(0x8a96b0, 0.4); rim2.position.set(-0.9, -0.2, -0.6); sc.add(rim2);
    }

    /* il modello: una copia per questa scena (il file si scarica una volta sola) */
    var m = gltf.scene.clone(true); m.updateMatrixWorld(true);
    var parti = {}; m.traverse(function (o) { if (o.isMesh) { parti[o.name] = o; o.material = o.material.clone(); o.geometry = o.geometry.clone(); } });
    this.radice = new T.Group(); sc.add(this.radice); this.radice.add(m); m.updateMatrixWorld(true);
    /* il viso: metallo grigio scuro (canna di fucile) con i rilievi originali (v237: più scuro su richiesta) */
    var faccia = parti.Object_2;
    if (faccia) {
      var o = faccia.material;
      faccia.material = new T.MeshStandardMaterial({ color: 0x393d43, metalness: 0.86, roughness: 0.38, normalMap: o.normalMap || null, normalScale: new T.Vector2(1.2, 1.2), aoMap: o.aoMap || null, aoMapIntensity: 1, envMapIntensity: 0.7 });
      /* filtraggio anisotropo: i rilievi del metallo restano nitidi anche di scorcio */
      var aniso = ren && ren.capabilities && ren.capabilities.getMaxAnisotropy ? ren.capabilities.getMaxAnisotropy() : 1;
      [faccia.material.normalMap, faccia.material.aoMap].forEach(function (tx) { if (tx) { tx.anisotropy = aniso; tx.needsUpdate = true; } });
      this.toccati = preparaBocca(T, faccia);
      this.uBocca = { value: 0 };
      this.uE = {}; var uE0 = this.uE; CAMPI.forEach(function (k) { uE0[k] = { value: 0 }; }); this.faccia = faccia; this._pesi = {};
      var uB = this.uBocca, uE = this.uE;
      faccia.material.onBeforeCompile = function (s) {
        s.uniforms.uBocca = uB;
        s.vertexShader = 'attribute vec3 aEspr;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += aEspr;');
        s.vertexShader = 'attribute vec3 aBocca;\nattribute float aBanda;\nuniform float uBocca;\nvarying float vBanda;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += aBocca * uBocca;\n  vBanda = aBanda;');
        s.fragmentShader = 'uniform float uBocca;\nvarying float vBanda;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - 0.94 * clamp(vBanda * uBocca * 1.6, 0.0, 1.0);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 1.0, clamp(vBanda * uBocca * 1.6, 0.0, 1.0));');
      };
    }
    ['Object_4'].forEach(function (k) { var x = parti[k]; if (x) { x.material.color = new T.Color(0x30353b); if (x.material.emissive) x.material.emissive.setHex(0x0a1e5c).multiplyScalar(0.4); x.material.metalness = 0.9; x.material.roughness = 0.35; } });
    /* casco, collo e rifiniture: le tinte originali scurite allo stesso tono del viso */
    Object.keys(parti).forEach(function (k) { if (/^Object_[2345]$/.test(k)) return; var x = parti[k].material; if (x && x.color) x.color.multiplyScalar(0.42); if (x && 'envMapIntensity' in x) x.envMapIntensity = 0.7; if (x && x.emissive) x.emissive.setHex(0x0b2a8a).multiplyScalar(0.3); });
    /* la calotta trasparente: un vetro sottile */
    var vis = parti.Object_5;
    if (vis) vis.material = new T.MeshPhysicalMaterial({ color: 0x1a2f66, metalness: 0.1, roughness: 0.08, clearcoat: 0.6, transparent: true, opacity: 0.05, depthWrite: false, side: T.DoubleSide, envMapIntensity: 0.18 });
    /* gli occhi: luci */
    this.matOcchi = new T.MeshBasicMaterial({ color: COLORI.attesa, toneMapped: false });
    var occhi = parti.Object_3; if (occhi) { occhi.material = this.matOcchi; this.occhi = occhi; this.datiOcchi = preparaOcchi(T, occhi); }
    /* la testa si stacca dal collo: tutto tranne collo e spalle, con il perno alla base del collo */
    var perno = new T.Group(); perno.position.set(0, 0.165, -0.02); this.radice.add(perno); this.radice.updateMatrixWorld(true);
    Object.keys(parti).forEach(function (k) { if (k !== 'Object_6') perno.attach(parti[k]); });
    this.perno = perno; this.parti = parti;
    /* incarnato su un corpo: niente busto del modello (collo e spalle li ha il corpo) */
    if (opz.senzaBusto && parti.Object_6) parti.Object_6.visible = false;
    /* il busto e' modellato con la testa china: la si raddrizza */
    this.riposo = -0.42; perno.rotation.x = this.riposo;
    /* luce che esce dagli occhi, e bagliori */
    this.luceOcchi = new T.PointLight(COLORI.attesa, 0.35, 0.4); this.luceOcchi.position.set(0, 0.29, 0.12); perno.add(this.luceOcchi);
    /* inquadratura: la testa al centro del medaglione */
    var cam = new T.PerspectiveCamera(26, 1, 0.01, 10); this.cam = cam;
    this.radice.updateMatrixWorld(true);
    var box = new T.Box3().setFromObject(perno), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3());
    this.centro = c; cam.position.set(c.x, c.y + s.y * 0.06, c.z + Math.max(s.x, s.y) * 1.55); cam.lookAt(c.x, c.y + s.y * 0.04, c.z);
    this.st = 'attesa'; this.t = 0; this.palp = 0; this.prossimo = 1.6; this.mira = { x: 0, y: 0, tx: 0, ty: 0 };
    this.testo = ''; this.pos = 0; this.boc = 0; this.vel = 13;
    this.colore = new T.Color(COLORI.attesa); this.coloreT = new T.Color(COLORI.attesa); this.tinta = new T.Color(COLORI.attesa); this._tmp = new T.Color();
    /* le molle: ogni campo del viso ha posizione e velocita' (vedi passo) */
    this.molle = {}; var mo = this.molle; CAMPI.concat(['ap0', 'ap1', 'inclina', 'alza', 'bocca']).forEach(function (k) { mo[k] = { x: k.indexOf('ap') === 0 ? 1 : 0, v: 0 }; });
    this.conc = 0; this.concT = 0; this.micro = { k: null, fino: 0, prossima: 3 };
    this._muovi = function (e) { var r = padre.getBoundingClientRect(); if (!r.width) return; self.mira.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5))); self.mira.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.5))); };
    /* lo sguardo segue anche il dito: sul telefono pointermove arriva solo trascinando, quindi si guarda dove si tocca */
    this.contatto = Date.now();
    var muovi0 = this._muovi; this._muovi = function (e) { self.contatto = Date.now(); muovi0(e); };
    document.addEventListener('pointermove', this._muovi, { passive: true });
    document.addEventListener('pointerdown', this._muovi, { passive: true });
    if (!this.esterno) { this.adatta(); this.avvia(); }
  }
  Androide.prototype.adatta = function () { if (this.esterno) return; var w = this.padre.clientWidth || 300, h = this.padre.clientHeight || w; if (this._w === w && this._h === h) return; this._w = w; this._h = h; this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); };
  Androide.prototype.stato = function (s) { this.contatto = Date.now(); this.st = s || 'attesa'; if (s !== 'parla') this.testo = ''; this.coloreT.setHex(COLORI[this.st] || COLORI.attesa); this.avvia(); };
  Androide.prototype.dici = function (f) { this.contatto = Date.now(); this.testo = String(f || ''); this.pos = 0; this.copione = copione(this.testo); this.st = 'parla'; this.coloreT.setHex(COLORI.parla); this.avvia(); };
  /* un'emozione imposta da fuori (la console, la mente): dura «secondi», poi torna il comportamento spontaneo */
  Androide.prototype.espressione = function (nome, secondi, intensita) { if (!EMOZIONI[nome]) return false; this.imposta = { emo: nome, fino: this.t + (secondi || 3), k: intensita == null ? 1 : intensita }; this.avvia(); return true; };
  Androide.prototype.emozione = function () { return this.emoCorrente || 'neutro'; };
  /* LA CONCENTRAZIONE (0..1): la console la imposta dalla difficolta' della domanda e dal
     livello della sezione (scuola, triennale, magistrale, dottorato). Piu' e' alta, piu' gli
     occhi si socchiudono e si accendono, le sopracciglia si avvicinano, le labbra si
     stringono, lo sguardo si ferma e le palpebre battono meno */
  Androide.prototype.concentra = function (c) { this.concT = Math.max(0, Math.min(1, +c || 0)); this.avvia(); };
  Androide.prototype.concentrazione = function () { return this.conc; };
  Androide.prototype.addormentato = function () { return this.sonno || 0; };
  Androide.prototype.aperture = function () { return this.apVis || [this.molle.ap0.x, this.molle.ap1.x]; };
  /* quello che dice l'utente cambia il viso mentre ascolta (un complimento, un problema, una domanda) */
  Androide.prototype.sente = function (frase) { var e = emozioneDi(String(frase || '')); var mappa = { gioia: 'sorrisoCaldo', preoccupata: 'empatica', curiosa: 'attenta', serena: 'attenta', fiera: 'gioia' }; this.espressione(mappa[e] || e, 2.6, 0.85); if (globale.BSISpectraMente && globale.BSISpectraMente.sente) globale.BSISpectraMente.sente(e, 'u'); };
  Androide.prototype.allinea = function (i) { if (this.testo) this.pos = Math.max(this.pos, i); };
  Androide.prototype.taci = function () { this.testo = ''; if (this.st === 'parla') this.stato('attesa'); };
  Androide.prototype.avvia = function () {
    if (this.raf || this.esterno) return; var self = this, prec = 0;
    (function giro(ora) {
      if (!self.ren.domElement.isConnected) { self.raf = 0; self.libera(); return; }
      var dt = prec ? Math.min(0.05, Math.max(0, ora - prec) / 1000) : 0.016; prec = ora;
      if (self.padre.offsetParent !== null) { self.adatta(); self.passo(dt); self.ren.render(self.sc, self.cam); }
      self.raf = globale.requestAnimationFrame(giro);
    })(0);
  };
  /* somma i campi pesati nell'attributo unico, se i pesi sono cambiati abbastanza da vedersi */
  Androide.prototype.fondi = function () {
    var f = this.faccia; if (!f || !f.userData.campi) return;
    var E = this.uE, pesi = this._pesi, attivi = [], cambiato = false;
    CAMPI.forEach(function (k) { var w = E[k].value; if (Math.abs(w - (pesi[k] || 0)) > 0.004) cambiato = true; if (Math.abs(w) > 0.002) attivi.push(k); });
    if (!cambiato) return;
    CAMPI.forEach(function (k) { pesi[k] = E[k].value; });
    var buf = f.userData.campi, idx = f.userData.mossi, a = f.geometry.attributes.aEspr, out = a.array, na = attivi.length;
    var B = attivi.map(function (k) { return buf[k]; }), W = attivi.map(function (k) { return E[k].value * (k === 'rotondo' || k === 'largo' ? 1 : 1.8); });
    for (var j = 0; j < idx.length; j++) {
      var i3 = idx[j] * 3, x = 0, y = 0, z = 0;
      for (var h = 0; h < na; h++) { var b = B[h], w = W[h]; x += b[i3] * w; y += b[i3 + 1] * w; z += b[i3 + 2] * w; }
      out[i3] = x; out[i3 + 1] = y; out[i3 + 2] = z;
    }
    a.needsUpdate = true;
  };
  Androide.prototype.ferma = function () { if (this.raf) globale.cancelAnimationFrame(this.raf); this.raf = 0; };
  Androide.prototype.libera = function () {
    document.removeEventListener('pointermove', this._muovi); document.removeEventListener('pointerdown', this._muovi);
    this.sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.dispose(); }); });
    if (!this.esterno) try { this.ren.dispose(); } catch (e) {}
  };
  /* IL COMPORTAMENTO. Ogni fotogramma si decide dove guarda, che espressione ha, come
     muove la bocca. Niente e' registrato in anticipo: tutto nasce dallo stato (ascolta,
     pensa, parla, attesa), dal testo che sta dicendo, dalla voce dell'utente e dallo
     stato interno della mente di Spectra. */
  var VISEMI = { a: [1, 0, 0.1], à: [1, 0, 0.1], e: [0.6, 0, 0.55], è: [0.7, 0, 0.45], é: [0.55, 0, 0.6], i: [0.32, 0, 0.9], ì: [0.32, 0, 0.9], o: [0.7, 0.85, 0], ò: [0.8, 0.8, 0], u: [0.4, 1, 0], ù: [0.4, 1, 0],
    m: [0, 0.1, 0], b: [0, 0.1, 0], p: [0, 0.1, 0], f: [0.12, 0, 0.3], v: [0.12, 0, 0.3], s: [0.18, 0, 0.6], z: [0.2, 0, 0.5], c: [0.25, 0, 0.4], g: [0.3, 0, 0.2], l: [0.35, 0, 0.3], r: [0.3, 0.1, 0.2], t: [0.22, 0, 0.35], d: [0.25, 0, 0.3], n: [0.22, 0, 0.3], q: [0.35, 0.6, 0], ' ': [0.05, 0, 0] };
  function visema(c) { c = (c || '').toLowerCase(); return VISEMI[c] || (/[a-z]/.test(c) ? [0.28, 0, 0.2] : [0.04, 0, 0]); }
  function avvicina(x, y, k) { return x + (y - x) * Math.min(1, k); }
  Androide.prototype.ascolto = function (energia) { this.energiaUtente = Math.max(this.energiaUtente || 0, energia || 0); };
  Androide.prototype.parola = function () { this.cenno = 1; };
  /* LE MOLLE. Ogni muscolo del viso e' una molla smorzata (rigidita' K, smorzamento
     z < 1): arriva all'espressione con un piccolo sorpasso e si assesta, come la pelle
     vera; un'interpolazione lineare dava movimenti da burattino. Le sopracciglia e le
     palpebre sono rapide, guance e bocca piu' lente, la testa lentissima. */
  var RIGIDO = { sopra: 140, sopraUno: 140, accigliato: 110, triste: 60, sorriso: 55, mezzo: 60, guance: 45, stretto: 80, naso: 70, ap0: 260, ap1: 260, inclina: 18, alza: 18, bocca: 70 };
  function molla(m, bersaglio, K, dt) {
    var z = 0.62, w = Math.sqrt(K), n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    for (var i = 0; i < n; i++) { m.v += ((bersaglio - m.x) * K - 2 * z * w * m.v) * h; m.x += m.v * h; }
    return m.x;
  }
  Androide.prototype.passo = function (dt) {
    var lento = MENO_MOTO(), st = this.st, self = this, T = this.t += dt, M = this.molle;
    var mente = globale.BSISpectraMente ? globale.BSISpectraMente.stato() : { curiosita: 0.5, attenzione: 0.5, premura: 0.2, umore: 0.6 };
    /* la concentrazione sale in fretta e scende piano (si resta assorti un momento dopo aver capito) */
    var concT = this.concT * (st === 'pensa' ? 1 : st === 'parla' ? 0.55 : st === 'ascolta' ? 0.45 : 0.15);
    this.conc += (concT - this.conc) * Math.min(1, dt * (concT > this.conc ? 3 : 0.6));
    var C = this.conc;
    /* IL SONNO: dopo due minuti senza nessuno (niente tocchi, niente voce, niente risposte) le palpebre
       si appesantiscono, la testa si abbassa, il respiro rallenta, la luce degli occhi si abbassa. Al primo
       tocco si sveglia di soprassalto e saluta con un sorriso. */
    var inattivo = (Date.now() - (this.contatto || Date.now())) / 1000;
    var sonnoT = st === 'attesa' && inattivo > 120 && !lento ? Math.min(1, (inattivo - 120) / 20) : 0;
    var primaSonno = this.sonno || 0;
    this.sonno = primaSonno + (sonnoT - primaSonno) * Math.min(1, dt * (sonnoT > primaSonno ? 0.4 : 4));
    if (primaSonno > 0.5 && sonnoT === 0 && !this._sveglia) {
      this._sveglia = true; this.espressione('sorpresa', 0.7, 0.9);
      setTimeout(function () { self.espressione('sorrisoCaldo', 2.2); self._sveglia = false; }, 700);
    }
    var Z = this.sonno;
    /* ── l'emozione del momento ──
       1) se qualcuno l'ha imposta (la console, quello che ha detto l'utente), quella;
       2) parlando, l'emozione della frase che sta pronunciando;
       3) pensando, riflessione e concentrazione, tanto piu' concentrata quanto piu' e' difficile;
       4) ascoltando, attenzione (o curiosita' se la mente e' curiosa);
       5) a riposo, il fondo che sceglie la mente, con espressioni spontanee ogni tanto. */
    var emo = 'serena', forza = 1, domanda = false;
    if (st === 'parla' && this.testo) domanda = /\?/.test(this.testo);
    if (this.imposta && T < this.imposta.fino) { emo = this.imposta.emo; forza = this.imposta.k; }
    else if (st === 'parla' && this.copione) { var cp = this.copione, pz = this.pos; for (var q = 0; q < cp.length; q++) if (cp[q].da <= pz) emo = cp[q].emo; }
    else if (st === 'pensa') emo = (Math.sin(T * 0.45) > 0.35 - C) ? 'concentrata' : 'riflessione';
    else if (st === 'ascolta') emo = mente.curiosita > 0.65 ? 'curiosa' : 'attenta';
    else {
      this.spontanea = this.spontanea || { emo: 'serena', fino: 0, prossima: 5 };
      var sp = this.spontanea; sp.prossima -= dt;
      if (sp.prossima <= 0 && !lento) {
        var scelta = [['sorrisoCaldo', 0.5 + mente.premura + 0.4 * (mente.umore || 0.6)], ['curiosa', 0.3 + mente.curiosita], ['riflessione', 0.4], ['divertita', 0.2 + 0.3 * (mente.umore || 0.6)], ['fiera', 0.15], ['dubbio', 0.15]];
        var tot = scelta.reduce(function (a, x) { return a + x[1]; }, 0), r = Math.random() * tot;
        for (var w = 0; w < scelta.length; w++) { r -= scelta[w][1]; if (r <= 0) { sp.emo = scelta[w][0]; break; } }
        sp.fino = T + 1.6 + Math.random() * 2.2; sp.prossima = 6 + Math.random() * 9;
      }
      emo = T < sp.fino ? sp.emo : (globale.BSISpectraMente && globale.BSISpectraMente.fondo ? globale.BSISpectraMente.fondo() : 'serena');
      forza = T < sp.fino ? 0.8 : 1;
    }
    if (domanda && st === 'parla' && emo === 'serena') emo = 'curiosa';
    /* chi dorme non fa espressioni spontanee */
    if ((this.sonno || 0) > 0.4 && st === 'attesa' && !(this.imposta && T < this.imposta.fino)) { emo = 'serena'; forza = 1; }
    this.emoCorrente = emo;
    var P = EMOZIONI[emo] || {}, O = OCCHI_EMO[emo] || OCCHI_EMO.serena;
    /* ── le micro-espressioni: lampi di un quarto di secondo (un sopracciglio che scatta,
       le labbra che si premono, un'ombra di sorriso) che nessuno decide e tutti notano ── */
    var mi = this.micro; mi.prossima -= dt;
    if (mi.prossima <= 0 && !lento && Z < 0.3) {
      var possibili = st === 'ascolta' ? ['sopra', 'sopraUno', 'stretto', 'mezzo'] : st === 'pensa' ? ['stretto', 'accigliato', 'sopraUno', 'naso'] : ['mezzo', 'sopra', 'sorriso', 'stretto'];
      mi.k = possibili[Math.floor(Math.random() * possibili.length)]; mi.fino = T + 0.18 + Math.random() * 0.22; mi.prossima = (st === 'attesa' ? 4 : 2.2) + Math.random() * 3;
    }
    /* ── la bocca: il visema della lettera che la voce sta dicendo ── */
    var vis = [0, 0, 0];
    if (st === 'parla' && this.testo) {
      this.pos += dt * this.vel;
      var ii = Math.floor(this.pos), c = this.testo.charAt(ii) || ' ';
      vis = ii >= this.testo.length ? [0, 0, 0] : visema(c);
      /* coarticolazione: la lettera dopo comincia a formarsi prima che finisca questa */
      var dopo = visema(this.testo.charAt(ii + 1) || ' '), fr = this.pos - ii;
      vis = [vis[0] * (1 - 0.35 * fr) + dopo[0] * 0.35 * fr, vis[1] * (1 - 0.35 * fr) + dopo[1] * 0.35 * fr, vis[2] * (1 - 0.35 * fr) + dopo[2] * 0.35 * fr];
      if (c === ' ' && this._ultimoSpazio !== ii) { this._ultimoSpazio = ii; if (Math.random() < 0.45) this.cenno = 0.6 + Math.random() * 0.5; }
    }
    this.boc = avvicina(this.boc, vis[0], dt * 18);
    this.rot = avvicina(this.rot || 0, vis[1], dt * 14);
    this.lar = avvicina(this.lar || 0, vis[2], dt * 14);
    /* l'ascolto attivo: annuisce quando l'utente parla */
    this.energiaUtente = (this.energiaUtente || 0) * Math.pow(0.05, dt);
    if (st === 'ascolta' && this.energiaUtente > 0.35 && !this._annuendo) { this._annuendo = true; this.cenno = 1; setTimeout(function () { self._annuendo = false; }, 900 + Math.random() * 900); }
    /* ── i muscoli: emozione + concentrazione + micro-espressione + prosodia, sulle molle ── */
    var E = this.uE, parlaK = st === 'parla' ? 0.7 : 1;
    if (E) {
      CAMPI.forEach(function (k) {
        if (k === 'rotondo' || k === 'largo') return;
        var b = (P[k] || 0) * forza * (k === 'sorriso' || k === 'mezzo' ? parlaK : 1);
        if (k === 'accigliato') b = Math.max(b, 0.75 * C);
        if (k === 'stretto') b = Math.max(b, 0.55 * C * (st === 'parla' ? 0.3 : 1));
        if (k === 'sopra') b = Math.max(0, b - 0.4 * C) + 0.45 * (self.cenno || 0) * (st === 'parla' ? 1 : 0);
        if (k === 'sorriso' || k === 'mezzo') b *= 1 - 0.6 * C;
        if (mi.k === k && T < mi.fino) b = Math.min(1.2, b + 0.55);
        E[k].value = lento ? b : molla(M[k], Math.min(1.25, b), RIGIDO[k] || 60, dt);
      });
      E.rotondo.value = Math.max(this.rot, (P.rotondo || 0) * forza); E.largo.value = this.lar;
      this.fondi();
    }
    var bocca = molla(M.bocca, (P.bocca || 0) * forza * (st === 'parla' ? 0 : 1), RIGIDO.bocca, dt);
    if (this.uBocca) this.uBocca.value = Math.max(this.boc, bocca);
    /* ── gli occhi: palpebre, sguardo, colore, luce ──
       apertura = quella dell'emozione, stretta dalla concentrazione, chiusa dal battito.
       Il battito: piu' raro quando e' concentrata o ascolta (come nelle persone), a volte doppio. */
    this.prossimo -= dt;
    if (this.prossimo <= 0 && !lento) { this.palp = 1; this.prossimo = Math.random() < 0.15 ? 0.3 : (2 + 3 * C + (st === 'ascolta' ? 1.5 : 0)) + Math.random() * 4; }
    var chiuso = this.palp > 0 ? Math.sin(this.palp * Math.PI) : 0; this.palp = Math.max(0, this.palp - dt / 0.13);
    var apBase = (O[0] * (1 - 0.32 * C) + (1 - forza) * (1 - O[0])) * (1 - 0.72 * Z), asi = O[1] * forza * (1 - Z);
    var ap0 = lento ? apBase : molla(M.ap0, apBase * (1 + asi), RIGIDO.ap0, dt), ap1 = lento ? apBase : molla(M.ap1, apBase * (1 - asi), RIGIDO.ap1, dt);
    ap0 = Math.max(0.04, ap0 * (1 - 0.96 * chiuso)); ap1 = Math.max(0.04, ap1 * (1 - 0.96 * chiuso)); this.apVis = [ap0, ap1];
    /* lo sguardo: il puntatore, piu' micro-saccadi (meno quando e' concentrata), qualche occhiata altrove */
    this.saccade = this.saccade || { x: 0, y: 0, t: 0.8, altrove: 9 };
    this.saccade.t -= dt; this.saccade.altrove -= dt;
    if (this.saccade.t <= 0) { var am = 1 - 0.7 * C; this.saccade.x = (Math.random() - 0.5) * 0.14 * am; this.saccade.y = (Math.random() - 0.5) * 0.09 * am; this.saccade.t = 0.5 + Math.random() * 1.6 + 1.5 * C; }
    if (this.saccade.altrove <= 0 && st === 'attesa') { this.saccade.x = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.3); this.saccade.y = (Math.random() - 0.4) * 0.3; this.saccade.t = 1.2 + Math.random(); this.saccade.altrove = 8 + Math.random() * 10; }
    var tx = this.mira.tx + this.saccade.x, ty = this.mira.ty + this.saccade.y;
    /* pensando guarda in alto di lato (si richiama qualcosa); molto concentrata guarda giu', davanti a se' */
    if (st === 'pensa') { tx = (0.45 - 0.35 * C) + 0.12 * Math.sin(T * 0.6) * (1 - C); ty = -0.5 + 0.75 * C + 0.05 * Math.sin(T * 1.7); }
    if (st === 'parla') { tx = this.mira.tx * 0.6 + this.saccade.x * 0.5; ty = this.mira.ty * 0.5; }
    this.mira.x += (tx - this.mira.x) * Math.min(1, dt * (Math.abs(tx - this.mira.x) > 0.2 ? 7 : 3)); this.mira.y += (ty - this.mira.y) * Math.min(1, dt * 4);
    if (this.occhi && this.datiOcchi) muoviOcchi(this.occhi, this.datiOcchi, ap0, ap1, lento ? 0 : this.mira.x, lento ? 0 : -this.mira.y);
    /* il colore: lo stato, poi la tinta dell'emozione, poi la concentrazione che lo accende */
    this.colore.lerp(this.coloreT, Math.min(1, dt * 5));
    this.tinta.lerp(this._tmp.setHex(O[2]), Math.min(1, dt * 3));
    var pulsa = st === 'pensa' ? (0.16 + 0.2 * C) * Math.sin(T * (6 + 6 * C)) : st === 'ascolta' ? 0.12 * Math.sin(T * 4.5) : 0.04 * Math.sin(T * 1.3);
    var col = this._tmp.copy(this.colore).lerp(this.tinta, emo === 'serena' || emo === 'neutro' ? 0 : 0.75).lerp(this._tmp2 || (this._tmp2 = this.colore.clone().setHex(0x2f6be8)), 0.55 * C);
    this.coloreOcchi = '#' + col.getHexString();
    this.matOcchi.color.copy(col).convertSRGBToLinear().multiplyScalar((0.95 + 0.3 * pulsa + 0.1 * mente.attenzione + 0.7 * C) * (1 - 0.5 * chiuso) * (1 - 0.55 * Z));
    this.luceOcchi.color.copy(col); this.luceOcchi.intensity = (0.32 + 0.2 * pulsa + 0.4 * C) * (1 - chiuso);
    /* ── la testa: sguardo, cenni, respiro, inclinazioni; concentrata si sporge appena ── */
    this.cenno = Math.max(0, (this.cenno || 0) - dt * 2.4);
    var cennoAng = Math.sin((1 - this.cenno) * Math.PI) * this.cenno * 0.09;
    this.fase = (this.fase || 0) + dt * (1.05 + 0.25 * C - 0.45 * Z); var resp = lento ? 0 : Math.sin(this.fase) * (1 + 0.6 * Z);
    var inclina = molla(M.inclina, (P.inclina || 0) * forza, RIGIDO.inclina, dt), alza = molla(M.alza, (P.alza || 0) * forza + 0.05 * C + 0.1 * Z, RIGIDO.alza, dt);
    this.perno.rotation.y = lento ? 0 : this.mira.x * 0.42;
    this.perno.rotation.x = this.riposo + (lento ? 0 : this.mira.y * 0.24 + 0.012 * resp + cennoAng + 0.015 * this.boc + alza);
    this.perno.rotation.z = lento ? 0 : inclina + 0.012 * Math.sin(T * 0.6) * (1 - C) + this.mira.x * 0.04;
    /* (v239) volto «solidale» con un corpo che ha gia' la testa (e un cappuccio rigido attorno): i movimenti della testa
       li fa il corpo; il viso resta fermo nel suo foro e muove solo le espressioni, gli occhi e la bocca */
    if (this.solidale) this.perno.rotation.set(this.riposo, 0, 0);
    /* il respiro del volto: solo se e' una testa a se'; dentro il cappuccio il viso non deve muoversi di un millimetro */
    this.radice.position.y = lento || this.solidale ? 0 : 0.0016 * resp;
    this.radice.scale.y = lento || this.solidale ? 1 : 1 + 0.0035 * resp;
  };

  globale.BSISpectraAndroide = {
    URL: URL_MODELLO, BOCCA: BOCCA, COLORI: COLORI, EMOZIONI: EMOZIONI, OCCHI_EMO: OCCHI_EMO, CAMPI: CAMPI, emozioneDi: emozioneDi,
    disponibile: function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } },
    crea: function (padre, opz) { return caricaTutto().then(scaricaModello).then(function (g) { return new Androide(padre, g, opz); }); },
    /* una foto del volto per le icone: si disegna una volta e si legge come PNG */
    foto: function (px) {
      return caricaTutto().then(scaricaModello).then(function (g) {
        var box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + px + 'px;height:' + px + 'px';
        document.body.appendChild(box);
        var a = new Androide(box, g); a.ferma(); a.adatta(); a.passo(0.016);
        /* per l'icona si inquadra solo il viso */
        a.cam.fov = 17; a.cam.position.y += 0.012; a.cam.updateProjectionMatrix(); a.ren.render(a.sc, a.cam);
        var url = a.ren.domElement.toDataURL('image/png'); a.libera(); box.remove(); return url;
      });
    },
    versione: '3.0'
  };
})(typeof window !== 'undefined' ? window : globalThis);
