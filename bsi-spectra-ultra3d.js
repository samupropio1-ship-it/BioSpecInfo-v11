/**
 * bsi-spectra-ultra3d.js — Spectra Ultra-3D (sezione nativa «🧊 Spectra Ultra-3D»)
 *
 * Motore grafico 3D reale su tela (camera orbitale con dito/mouse + zoom), con nove
 * modalità reattive alla voce di Spectra — chimica, fisica, matematica — più argomenti e un quiz:
 *   · orbital    — orbitali molecolari / armoniche quantistiche (lobi + / −, campo di punti)
 *   · wave3d     — equazione d'onda smorzata 30×30 (differenze finite, impulsi radiali)
 *   · cosmic     — flusso / risonanza a getti e scie (campo particellare 3D)
 *   · pes3d      — superficie di energia potenziale (stati di transizione, selettività)
 *   · spectrum3d — spettro IR / ¹H-NMR / FID in 3D
 *   · wormhole3d — spaziotempo curvo / ponte di Einstein-Rosen (imbuto di Flamm, gola «throat»,
 *                  geodetiche e particelle relativistiche in transito; curvatura regolabile)
 *   · lattice    — CHIMICA: reticolo cristallino ionico NaCl/FCC (ioni alternati, vibrazioni
 *                  termiche, legami ai primi vicini, coordinazione 6)
 *   · emwave     — FISICA: onda elettromagnetica trasversale (campi E ⊥ B in fase, vettori,
 *                  propagazione)
 *   · mathsurf   — MATEMATICA: superficie z = f(x,y) con punto di sella (paraboloide iperbolico
 *                  x²−y², Hessiana indefinita)
 *
 * INTEGRAZIONE NATIVA (niente doppioni, niente conflitti):
 *   · si monta come SEZIONE dell'app con window.BSIFisica.sezione('sultra3d', …);
 *   · NON porta un secondo motore vocale: ogni voce passa da window.BSISpectraLive.parla
 *     (la voce v301 — ElevenLabs/sistema/integrata — con la lingua e la qualità già decise
 *     dall'app); la reattività della tela segue la callback di fine di parla();
 *   · NON installa ascoltatori su tutto il documento, niente «dirottamento della campana»,
 *     niente pulsanti o pannelli flottanti fissi: tutto vive dentro la sua scheda;
 *   · l'animazione gira nel motore comune window.BSIFisica.anima — quindi rispetta
 *     «riduci movimento», si ferma quando la scheda non è visibile e ha i controlli ⏸/▶.
 *
 * Il contenuto scientifico (i cinque argomenti, i testi parlati e i quiz) è quello del
 * modulo caricato dall'utente, portato qui integro.
 */
(function (globale) {
  "use strict";

  if (globale.BSISpectraUltra3D) return;

  var VERSIONE = "ultra3d-1.0";

  // ============================================================================
  // 1. DATABASE SCIENTIFICO BIOSPECINFO (NMR, IR, MS, Chimica Organica, Spettroscopia)
  // ============================================================================
  var BIOSPEC_TOPICS = [
    {
      id: "nmr_karplus_spin",
      category: "1H-NMR & Karplus",
      title: "Accoppiamenti Spin-Spin, Costanti J e Diastereotopia",
      mode: "orbital",
      summary:
        "³J trans/E (14-18 Hz) vs cis/Z (6-12 Hz), orto aromatico (7-9 Hz), meta (1-3 Hz), para (<1 Hz) e protoni diastereotopici in centri chirali.",
      voice:
        "Nel modulo R M N protonico analizziamo costanti di accoppiamento e simmetria magnetica. Una costante vicinale tra quattordici e diciotto hertz indica configurazione trans, mentre tra sei e dodici hertz indica configurazione cis.",
      quiz: {
        q: "Quale valore di costante di accoppiamento vicinale ³J è tipico di due protoni vinilici in configurazione trans?",
        opts: ["14 – 18 Hz", "1 – 3 Hz", "0.2 – 0.8 Hz"],
        ans: 0
      }
    },
    {
      id: "ir_hooke_conjugation",
      category: "FT-IR & Hooke",
      title: "Frequenze Vibrazionali C=O, Coniugazione & Effetti Elettronici",
      mode: "wave3d",
      summary:
        "Legge di Hooke: ν proporzionale a radice di (k/μ). Coniugazione abbassa C=O (~1680-1690 cm⁻¹); sistemi ciclici tesi e esteri/anidridi spostano a frequenze maggiori.",
      voice:
        "Nell'infrarosso la frequenza di stiramento dipende dalla costante di forza del legame e dalla massa ridotta. La coniugazione delocalizza la carica e riduce la costante di forza del carbonile, abbassando il numero d'onda.",
      quiz: {
        q: "Quale effetto sposta tipicamente la banda C=O verso numeri d'onda più bassi rispetto a un chetone alifatico saturo?",
        opts: ["Coniugazione con doppio legame o anello aromatico", "Tensione d'anello a quattro termini", "Effetto induttivo attrattore molto forte sull'ossigeno"],
        ans: 0
      }
    },
    {
      id: "ms_mclafferty_ions",
      category: "EI-MS & Frammentazioni",
      title: "McLafferty, Ione Tropilio (m/z 91) & Regola dell'Azoto",
      mode: "cosmic",
      summary:
        "Riarrangiamento concertato a 6 atomi con trasferimento di H-γ; ione tropilio C7H7+ a m/z 91; massa dispari per un numero dispari di atomi di azoto.",
      voice:
        "In spettrometria di massa a impatto elettronico, il riarrangiamento di McLafferty avviene tramite uno stato di transizione ciclico a sei termini. I composti alchilbenzenici generano spesso il picco a rapporto massa su carica novantuno associato allo ione tropilio.",
      quiz: {
        q: "Quale ione è caratteristico di molti composti alchilbenzenici in spettrometria di massa EI-MS?",
        opts: ["m/z 91 (ione tropilio)", "m/z 18 (ione acqua)", "m/z 44 (solo CO2)"],
        ans: 0
      }
    },
    {
      id: "orgo_selectivity_pes",
      category: "Chimica Organica",
      title: "Selettività Stereochimica & Regiochimica (anti/syn, Zaitsev/Hofmann)",
      mode: "pes3d",
      summary:
        "Addizione anti di Br2 via ione bromonio; HBr/ROOR anti-Markovnikov radicalico; idrogenazione syn con Lindlar; eliminazione E2 Hofmann con basi stericamente ingombrate.",
      voice:
        "In chimica organica la superficie di energia potenziale guida selettività e velocità. Il bromo su un alchene forma uno ione bromonio ciclico e procede con attacco anti; basi ingombrate favoriscono l'eliminazione di Hofmann.",
      quiz: {
        q: "L'idrogenazione catalitica di un alchino interno con catalizzatore di Lindlar produce prevalentemente:",
        opts: ["Un alchene cis per addizione syn", "Un alchene trans per addizione anti", "Un alcano completamente saturo"],
        ans: 0
      }
    },
    {
      id: "spectro_fid_3d",
      category: "Spettroscopia 3D",
      title: "Segnale FID, Trasformata di Fourier & Risonanza Magnetica",
      mode: "spectrum3d",
      summary:
        "Decadimento libero dell'induzione (FID) nel dominio del tempo trasformato in spettro di frequenza (chemical shift δ in ppm e multipletti).",
      voice:
        "Il segnale F I D registra la precessione dei nuclei dopo l'impulso a radiofrequenza e si smorza con i tempi di rilassamento T uno e T due. La trasformata di Fourier converte l'oscillazione temporale nello spettro in parti per milione.",
      quiz: {
        q: "Quale operazione matematica converte il segnale FID dal dominio del tempo al dominio della frequenza NMR?",
        opts: ["Trasformata di Fourier", "Legge di Lambert-Beer", "Equazione di Nernst"],
        ans: 0
      }
    },
    {
      id: "spacetime_wormhole_3d",
      category: "Spaziotempo & Relatività 3D",
      title: "Curvatura Gravitazionale, Pozzo di Potenziale & Ponte Wormhole",
      mode: "wormhole3d",
      summary:
        "Imbuto relativistico tridimensionale con gola di strozzamento (throat), geodetiche orbitali e particelle in transito sincronizzate con il livello vocale di Spectra. Il cursore «Curvatura» regola la profondità del pozzo e il raggio della gola.",
      voice:
        "Nella simulazione spaziotempo in tre dimensioni puoi osservare la curvatura della metrica e il passaggio attraverso la gola del wormhole. Quando parlo, l'energia del campo modula la traiettoria delle particelle lungo la superficie curva.",
      quiz: {
        q: "Quale caratteristica geometrica distingue un wormhole attraversabile (ponte di Einstein-Rosen regolarizzato) da un semplice pozzo gravitazionale?",
        opts: ["Una gola di raggio minimo (throat) che collega due regioni", "L'assenza totale di curvatura", "Un campo esclusivamente magnetico uniforme"],
        ans: 0
      }
    },
    {
      id: "chem_reticolo_fcc",
      category: "Chimica — Stato Solido",
      title: "Reticolo Cristallino, Cella Elementare & Impacchettamento (NaCl / FCC)",
      mode: "lattice",
      summary:
        "Cristallo ionico tipo salgemma (NaCl): ioni sodio e cloruro alternati su due reticoli cubici a facce centrate (FCC) interpenetranti, con vibrazioni termiche attorno all'equilibrio e legami ai primi vicini. Numero di coordinazione 6.",
      voice:
        "Nel cloruro di sodio gli ioni sodio e cloruro si dispongono in un reticolo cubico a facce centrate interpenetrante. Ogni ione ha numero di coordinazione sei, e l'agitazione termica fa vibrare gli ioni attorno alle loro posizioni di equilibrio.",
      quiz: {
        q: "Qual è il numero di coordinazione di ciascun ione nel reticolo del cloruro di sodio (NaCl)?",
        opts: ["6", "4", "12"],
        ans: 0
      }
    },
    {
      id: "phys_onda_em",
      category: "Fisica — Elettromagnetismo",
      title: "Onda Elettromagnetica: Campi E ⊥ B, Propagazione & Polarizzazione",
      mode: "emwave",
      summary:
        "Onda trasversale con campo elettrico E e campo magnetico B oscillanti in fase, perpendicolari fra loro e alla direzione di propagazione. Nel vuoto viaggia alla velocità della luce c = 1/√(ε₀μ₀).",
      voice:
        "In un'onda elettromagnetica il campo elettrico e il campo magnetico oscillano in fase, perpendicolari fra loro e alla direzione di propagazione. Nel vuoto viaggiano alla velocità della luce, pari a uno diviso la radice del prodotto tra permittività e permeabilità del vuoto.",
      quiz: {
        q: "In un'onda elettromagnetica nel vuoto, come sono orientati i campi E e B rispetto alla direzione di propagazione?",
        opts: ["Entrambi perpendicolari alla propagazione e fra loro (onda trasversale)", "Entrambi paralleli alla propagazione (onda longitudinale)", "E parallelo e B perpendicolare alla propagazione"],
        ans: 0
      }
    },
    {
      id: "math_sella_hessiana",
      category: "Matematica — Analisi 2",
      title: "Superfici z = f(x,y), Punti di Sella & Matrice Hessiana",
      mode: "mathsurf",
      summary:
        "Paraboloide iperbolico z = x² − y²: nell'origine il gradiente si annulla ma la Hessiana è indefinita (autovalori di segno opposto), quindi è un punto di sella — né massimo né minimo. Lungo un asse la funzione cresce, lungo l'altro decresce.",
      voice:
        "La superficie z uguale a x quadro meno y quadro è un paraboloide iperbolico. Nell'origine il gradiente è nullo, ma la matrice hessiana è indefinita: lungo un asse la funzione cresce e lungo l'altro decresce. Si tratta di un punto di sella, né massimo né minimo.",
      quiz: {
        q: "Per la superficie z = x² − y², che tipo di punto critico si trova nell'origine?",
        opts: ["Un punto di sella (Hessiana indefinita)", "Un minimo assoluto", "Un massimo locale"],
        ans: 0
      }
    }
  ];

  // ============================================================================
  // 2. STATO VOCE LOCALE + PONTE ALLA VOCE DELL'APP (nessun secondo motore)
  // ============================================================================
  var S3 = { speaking: false };

  function parla3d(testo) {
    S3.speaking = true;
    try {
      var L = globale.BSISpectraLive;
      if (L && typeof L.parla === "function") {
        L.parla(testo, function () { S3.speaking = false; });
      } else {
        // Nessun motore vocale disponibile: non parliamo (niente speechSynthesis «pirata»).
        // La tela resta in auto-orbita; segniamo solo un breve impulso di reattività.
        S3.speaking = false;
      }
    } catch (e) {
      S3.speaking = false;
    }
  }

  function fermaVoce() {
    try {
      var L = globale.BSISpectraLive;
      if (L && typeof L.taci === "function") L.taci();
    } catch (e) {}
    S3.speaking = false;
  }

  // ============================================================================
  // 3. MOTORE 3D INTERATTIVO (Camera Orbitale + Zoom + 5 Modalità) — tela 2D
  // ============================================================================
  function Spectra3DEngine(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mode = "orbital"; // 'orbital' | 'wave3d' | 'cosmic' | 'pes3d' | 'spectrum3d' | 'wormhole3d'
    this.time = 0;
    this.curvature = 1.15; // Spaziotempo/Wormhole: profondità del pozzo e raggio della gola (throat)

    // Camera orbitale 3D controllabile con drag (dito/mouse) e zoom (rotellina)
    this.yaw = 0.65;
    this.pitch = 0.42;
    this.zoom = 1.0;
    this.autoOrbit = true;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.yawVel = 0;   // inerzia della camera: dopo il trascinamento la vista continua e rallenta
    this.pitchVel = 0;

    // Cielo di sfondo: ~160 stelle su un guscio lontano, proiettate con la stessa camera.
    // Danno PARALLASSE e profondità reale: ruotano insieme alla scena ma più lontane.
    this.stars = [];
    var ss = 2654435761 >>> 0;
    var rnd = function () { ss = (ss * 1664525 + 1013904223) >>> 0; return ss / 4294967296; };
    for (var sI = 0; sI < 160; sI++) {
      var uu = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.sqrt(1 - uu * uu), rad = 3.7 + rnd() * 1.9;
      this.stars.push({ x: rad * rr * Math.cos(th), y: rad * rr * Math.sin(th), z: rad * uu, b: 0.25 + 0.75 * rnd() * rnd(), tw: rnd() * 6.283 });
    }

    // Griglia 2D->3D per equazione d'onda smorzata (30x30)
    this.n = 30;
    var mk = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(new Float32Array(n)); return a; };
    this.u = mk(this.n);
    this.uPrev = mk(this.n);
    this.uNext = mk(this.n);
    this.pulseWave(15, 15, 2.4);

    // Particelle 3D per flusso cosmico / risonanza a getti & scie
    this.particles = [];
    for (var k = 0; k < 190; k++) {
      this.particles.push({
        angle: (k / 190) * Math.PI * 2,
        radius: 0.15 + (k % 17) * 0.085,
        z: ((k % 29) / 29 - 0.5) * 2.2,
        speed: 0.012 + (k % 7) * 0.003,
        phase: (k / 190) * Math.PI * 2 // usato dalla modalità Spaziotempo/Wormhole per il transito lungo la gola
      });
    }

    this.bindCameraControls();
  }

  Spectra3DEngine.prototype.bindCameraControls = function () {
    var self = this, cv = this.canvas;
    // Tutto scoped alla tela (pointer capture): nessun ascoltatore su window/document.
    cv.addEventListener("pointerdown", function (e) {
      self.dragging = true;
      self.autoOrbit = false;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    });
    cv.addEventListener("pointermove", function (e) {
      if (!self.dragging) return;
      var dx = e.clientX - self.lastX, dy = e.clientY - self.lastY;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      self.yaw += dx * 0.01;
      self.pitch = Math.max(-1.35, Math.min(1.35, self.pitch + dy * 0.01));
      self.yawVel = dx * 0.01;
      self.pitchVel = dy * 0.01;
    });
    var su = function (e) {
      self.dragging = false;
      try { if (e && e.pointerId != null) cv.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    cv.addEventListener("pointerup", su);
    cv.addEventListener("pointercancel", su);
    cv.addEventListener("pointerleave", function () { /* con capture il drag continua comunque */ });
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      self.zoom = Math.max(0.55, Math.min(2.1, self.zoom - e.deltaY * 0.001));
    }, { passive: false });
  };

  Spectra3DEngine.prototype.pulseWave = function (cx, cy, amp) {
    cx = cx == null ? 15 : cx; cy = cy == null ? 15 : cy; amp = amp == null ? 2.2 : amp;
    for (var i = 1; i < this.n - 1; i++) {
      for (var j = 1; j < this.n - 1; j++) {
        var d2 = (i - cx) * (i - cx) + (j - cy) * (j - cy);
        this.u[i][j] += amp * Math.exp(-d2 / 6.0);
      }
    }
  };

  Spectra3DEngine.prototype.stepWave = function () {
    var n = this.n, c2 = 0.23, damping = 0.992, i, j;
    for (i = 1; i < n - 1; i++) {
      for (j = 1; j < n - 1; j++) {
        var lap = this.u[i + 1][j] + this.u[i - 1][j] + this.u[i][j + 1] + this.u[i][j - 1] - 4 * this.u[i][j];
        this.uNext[i][j] = (2 * this.u[i][j] - this.uPrev[i][j] + c2 * lap) * damping;
      }
    }
    for (i = 0; i < n; i++) {
      this.uPrev[i].set(this.u[i]);
      this.u[i].set(this.uNext[i]);
    }
  };

  Spectra3DEngine.prototype.project3D = function (x, y, z, w, h, baseScale) {
    var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    var cx = Math.cos(this.pitch), sx = Math.sin(this.pitch);
    var x1 = x * cy - z * sy;
    var z1 = x * sy + z * cy;
    var y2 = y * cx - z1 * sx;
    var z2 = y * sx + z1 * cx;
    var camDist = 4.4;
    var persp = camDist / Math.max(1.2, camDist + z2);
    var s = baseScale * this.zoom * persp;
    return { px: w * 0.5 + x1 * s, py: h * 0.52 + y2 * s, depth: z2, persp: persp };
  };

  Spectra3DEngine.prototype.setMode = function (mode) {
    this.mode = mode;
    this.autoOrbit = true;
    if (mode === "wave3d") {
      this.pulseWave(7 + Math.floor(Math.random() * 16), 7 + Math.floor(Math.random() * 16), 2.3);
    }
  };

  // Un passo di animazione: lo chiama il motore comune BSIFisica.anima(dt in secondi).
  Spectra3DEngine.prototype.passo = function (dt) {
    var dpr = (globale.BSIRisoluzione ? globale.BSIRisoluzione.dpr() : Math.min(2, globale.devicePixelRatio || 1));
    var rect = this.canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      var tw = Math.round(rect.width * dpr), th = Math.round(rect.height * dpr);
      if (this.canvas.width !== tw || this.canvas.height !== th) {
        this.canvas.width = tw;
        this.canvas.height = th;
      }
    }
    var w = this.canvas.width, h = this.canvas.height, ctx = this.ctx;
    if (!w || !h) return;

    // Fattore per rendere gli incrementi (nati a 60 fps) indipendenti dai fotogrammi.
    var k = dt > 0 ? Math.min(3, dt * 60) : 1;

    // Modulazione reattiva alla voce di Spectra (stato locale, nessun effetto globale)
    var lvl = S3.speaking ? 0.55 + 0.45 * Math.sin(this.time * 10.0) : 0.08;

    ctx.fillStyle = "rgba(4, 9, 20, 0.28)";
    ctx.fillRect(0, 0, w, h);

    this.time += (0.024 + lvl * 0.015) * k;
    if (this.autoOrbit) this.yaw += (0.007 + lvl * 0.008) * k;
    else if (!this.dragging && (Math.abs(this.yawVel) > 1e-4 || Math.abs(this.pitchVel) > 1e-4)) {
      // inerzia: la vista continua dopo il trascinamento e rallenta dolcemente
      this.yaw += this.yawVel * k;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch + this.pitchVel * k));
      var fren = Math.pow(0.92, k);
      this.yawVel *= fren; this.pitchVel *= fren;
    }
    if (S3.speaking && Math.random() < 0.07 * k) {
      this.pulseWave(8 + Math.floor(Math.random() * 14), 8 + Math.floor(Math.random() * 14), 0.75);
    }

    // Bagliore additivo (bloom): dove i punti/le linee luminose si sovrappongono la luce si
    // somma, come in una vera resa a lunga esposizione. Il fondo con scia resta normale.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    this.drawStarfield(ctx, w, h, lvl);   // cielo di fondo con parallasse: profondità reale dietro ogni modalità
    if (this.mode === "wormhole3d") this.drawWormholeSpacetime3D(ctx, w, h, lvl);
    else if (this.mode === "lattice") this.drawLattice3D(ctx, w, h, lvl);
    else if (this.mode === "emwave") this.drawEMWave3D(ctx, w, h, lvl);
    else if (this.mode === "mathsurf") this.drawMathSurf3D(ctx, w, h, lvl);
    else if (this.mode === "orbital") this.drawOrbital3D(ctx, w, h, lvl);
    else if (this.mode === "wave3d") { this.stepWave(); this.drawWave3D(ctx, w, h, lvl); }
    else if (this.mode === "cosmic") this.drawCosmicJets3D(ctx, w, h, lvl);
    else if (this.mode === "pes3d") this.drawPES3D(ctx, w, h, lvl);
    else this.drawSpectrum3D(ctx, w, h, lvl);
    ctx.restore();
  };

  // Cielo di fondo con parallasse: le stelle lontane, proiettate con la stessa camera,
  // ruotano insieme alla scena ma appaiono più piccole e più vicine al centro — l'occhio
  // legge la profondità come in un vero cielo notturno. Scintillio leggero per vivacità.
  Spectra3DEngine.prototype.drawStarfield = function (ctx, w, h, lvl) {
    var base = Math.min(w, h) * 0.16;
    for (var i = 0; i < this.stars.length; i++) {
      var st = this.stars[i], p = this.project3D(st.x, st.y, st.z, w, h, base);
      if (p.persp <= 0.05) continue;
      var tw = 0.65 + 0.35 * Math.sin(this.time * 1.8 + st.tw);
      var a = Math.min(0.6, st.b * p.persp * tw * (0.7 + lvl));
      var R = (0.45 + 0.85 * p.persp) * Math.max(1, w / 560);
      var gr = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, R * 3);
      gr.addColorStop(0, "rgba(205,222,255," + a.toFixed(3) + ")");
      gr.addColorStop(0.5, "rgba(120,150,230," + (a * 0.4).toFixed(3) + ")");
      gr.addColorStop(1, "rgba(30,45,110,0)");
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(p.px, p.py, R * 3, 0, Math.PI * 2); ctx.fill();
    }
  };

  // Luce di un punto 3D: un piccolo alone radiale (glow) la cui brillantezza cresce con la
  // vicinanza (persp) e con la voce. Dà profondità e un aspetto più «reale» alle sfere di luce.
  Spectra3DEngine.prototype.lume = function (ctx, px, py, rad, col, persp, lvl) {
    var R = rad * (1.6 + 0.8 * persp);
    var gr = ctx.createRadialGradient(px, py, 0, px, py, R);
    gr.addColorStop(0, col.replace("ALPHA", (0.95 * (0.5 + 0.5 * persp)).toFixed(3)));
    gr.addColorStop(0.45, col.replace("ALPHA", (0.35 * (0.4 + 0.6 * persp)).toFixed(3)));
    gr.addColorStop(1, col.replace("ALPHA", "0"));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.fill();
  };

  // Modalità Spaziotempo / Wormhole 3D: metrica curva a imbuto con gola di strozzamento
  // (throat), geodetiche (anelli + meridiani) e particelle relativistiche che accelerano verso
  // la gola e cambiano colore. La curvatura è regolabile (cursore) e tutto reagisce al livello
  // vocale di Spectra; il bloom additivo del motore trasforma gli anelli in scie luminose,
  // come il lensing di una vera lente gravitazionale.
  Spectra3DEngine.prototype.drawWormholeSpacetime3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    var throat = (0.28 + 0.08 * Math.sin(this.time * 2.1)) * (1 + lvl * 0.22);
    var k = this.curvature * (1 + lvl * 0.25);
    var rings = 14, segs = 28, rIdx, sIdx;

    // Profilo del pozzo (imbuto di Flamm): y(u) decresce esponenzialmente con la curvatura k.
    var self = this;
    var depthAt = function (u) { return (0.85 * Math.exp(-u * 2.6 * k) - 0.15) * (1 + lvl * 0.12); };

    // Anelli (paralleli) della superficie curva: i primi tre, vicino alla gola, in arancio caldo.
    for (rIdx = 0; rIdx < rings; rIdx++) {
      var u = rIdx / (rings - 1);
      var rad = throat + u * 1.15;
      var y0 = depthAt(u);
      ctx.beginPath();
      for (sIdx = 0; sIdx <= segs; sIdx++) {
        var theta = (sIdx / segs) * Math.PI * 2;
        var ripple = 0.04 * Math.sin(4 * theta + self.time * 2.5) * u;
        var x = (rad + ripple) * Math.cos(theta);
        var z = (rad + ripple) * Math.sin(theta);
        var y = y0 + 0.04 * Math.cos(3 * theta - self.time);
        var p = this.project3D(x, y, z, w, h, scale);
        if (sIdx === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = rIdx < 3 ? "rgba(251, 146, 60, 0.88)" : "rgba(56, 189, 248, 0.6)";
      ctx.lineWidth = rIdx < 3 ? 1.5 : 1.0;
      ctx.stroke();
    }

    // Meridiani (geodetiche) che scendono nella gola, in viola, lentamente rotanti.
    for (var mI = 0; mI < 12; mI++) {
      var thetaM = (mI / 12) * Math.PI * 2 + this.time * 0.25;
      ctx.beginPath();
      for (rIdx = 0; rIdx < rings; rIdx++) {
        var uu = rIdx / (rings - 1);
        var radM = throat + uu * 1.15;
        var p2 = this.project3D(radM * Math.cos(thetaM), depthAt(uu), radM * Math.sin(thetaM), w, h, scale);
        if (rIdx === 0) ctx.moveTo(p2.px, p2.py); else ctx.lineTo(p2.px, p2.py);
      }
      ctx.strokeStyle = "rgba(167, 139, 250, 0.42)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Particelle relativistiche in transito: accelerano verso la gola (u→0) e virano al caldo.
    for (var i = 0; i < this.particles.length; i++) {
      var pt = this.particles[i];
      pt.phase = (pt.phase + 0.015 * (1 + lvl * 1.5)) % (Math.PI * 2);
      var up = Math.abs(Math.sin(pt.phase * 0.5));
      var radP = throat + up * 1.1;
      var yP = depthAt(up) - 0.05;
      var xP = radP * Math.cos(pt.phase * 2.0 + pt.angle);
      var zP = radP * Math.sin(pt.phase * 2.0 + pt.angle);
      var pp = this.project3D(xP, yP, zP, w, h, scale);
      var col = up < 0.25 ? "rgba(253, 186, 116, ALPHA)" : "rgba(125, 211, 252, ALPHA)";
      this.lume(ctx, pp.px, pp.py, Math.max(1.0, (1.6 + lvl) * pp.persp), col, pp.persp, lvl);
    }
  };

  // CHIMICA — Reticolo cristallino ionico (salgemma NaCl / FCC): 3×3×3 ioni alternati
  // (cloruro grande e caldo, sodio piccolo e freddo) che vibrano termicamente attorno
  // all'equilibrio, con legami ai primi vicini. L'ampiezza della vibrazione segue la voce.
  Spectra3DEngine.prototype.drawLattice3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3;
    var sp = 0.62, amp = 0.05 * (0.4 + lvl * 1.6), t = this.time, ions = [], ix, iy, iz;
    for (ix = -1; ix <= 1; ix++) {
      for (iy = -1; iy <= 1; iy++) {
        for (iz = -1; iz <= 1; iz++) {
          var ph = ix * 12.9 + iy * 7.3 + iz * 3.1;
          var x = ix * sp + amp * Math.sin(t * 3.0 + ph);
          var y = iy * sp + amp * Math.sin(t * 3.0 + ph + 2.1);
          var z = iz * sp + amp * Math.sin(t * 3.0 + ph + 4.2);
          ions.push({ ix: ix, iy: iy, iz: iz, p: this.project3D(x, y, z, w, h, scale), cl: (((ix + iy + iz) & 1) === 0) });
        }
      }
    }
    // Legami ai primi vicini (indici che differiscono di 1 su un solo asse)
    ctx.strokeStyle = "rgba(148,163,184,0.32)"; ctx.lineWidth = 1.0;
    for (var a = 0; a < ions.length; a++) {
      for (var b2 = a + 1; b2 < ions.length; b2++) {
        var A = ions[a], B = ions[b2];
        if (Math.abs(A.ix - B.ix) + Math.abs(A.iy - B.iy) + Math.abs(A.iz - B.iz) === 1) {
          ctx.beginPath(); ctx.moveTo(A.p.px, A.p.py); ctx.lineTo(B.p.px, B.p.py); ctx.stroke();
        }
      }
    }
    ions.sort(function (u, v) { return v.p.depth - u.p.depth; });
    for (var i = 0; i < ions.length; i++) {
      var io = ions[i];
      var col = io.cl ? "rgba(253, 186, 116, ALPHA)" : "rgba(96, 165, 250, ALPHA)";
      var rad = (io.cl ? 3.4 : 2.1) * io.p.persp * (1 + lvl * 0.2);
      this.lume(ctx, io.p.px, io.p.py, Math.max(1.2, rad), col, io.p.persp, lvl);
    }
  };

  // FISICA — Onda elettromagnetica trasversale: propagazione lungo x, campo elettrico E
  // (ciano) sull'asse verticale y, campo magnetico B (arancio) in profondità z, in fase e
  // ortogonali. Vettori campionati lungo il raggio; ampiezza reattiva alla voce.
  Spectra3DEngine.prototype.drawEMWave3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.32;
    var amp = 0.55 * (1 + lvl * 0.5), kx = 3.2, wT = this.time * 2.4, i, p;
    // Asse di propagazione
    var a0 = this.project3D(-1.35, 0, 0, w, h, scale), a1 = this.project3D(1.35, 0, 0, w, h, scale);
    ctx.strokeStyle = "rgba(148,163,184,0.5)"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(a0.px, a0.py); ctx.lineTo(a1.px, a1.py); ctx.stroke();
    // Campo E (verticale) — ciano
    ctx.strokeStyle = "rgba(56,189,248,0.92)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i <= 80; i++) {
      var xe = -1.3 + (i / 80) * 2.6;
      p = this.project3D(xe, amp * Math.sin(kx * xe * Math.PI - wT), 0, w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    // Campo B (profondità) — arancio
    ctx.strokeStyle = "rgba(251,146,60,0.92)"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (i = 0; i <= 80; i++) {
      var xb = -1.3 + (i / 80) * 2.6;
      p = this.project3D(xb, 0, amp * Math.sin(kx * xb * Math.PI - wT), w, h, scale);
      if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
    }
    ctx.stroke();
    // Vettori (stem) campionati su E e B
    for (i = 0; i <= 16; i++) {
      var xs = -1.3 + (i / 16) * 2.6;
      var val = amp * Math.sin(kx * xs * Math.PI - wT);
      var p0 = this.project3D(xs, 0, 0, w, h, scale);
      var pe = this.project3D(xs, val, 0, w, h, scale);
      var pb = this.project3D(xs, 0, val, w, h, scale);
      ctx.strokeStyle = "rgba(56,189,248,0.5)"; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(p0.px, p0.py); ctx.lineTo(pe.px, pe.py); ctx.stroke();
      ctx.strokeStyle = "rgba(251,146,60,0.45)";
      ctx.beginPath(); ctx.moveTo(p0.px, p0.py); ctx.lineTo(pb.px, pb.py); ctx.stroke();
      this.lume(ctx, pe.px, pe.py, 1.5 * pe.persp, "rgba(125,211,252,ALPHA)", pe.persp, lvl);
      this.lume(ctx, pb.px, pb.py, 1.5 * pb.persp, "rgba(253,186,116,ALPHA)", pb.persp, lvl);
    }
  };

  // MATEMATICA — Superficie z = f(x,y) con punto di sella: paraboloide iperbolico x²−y²
  // reso come maglia (linee lungo x e lungo y). Nell'origine il gradiente è nullo ma la
  // Hessiana è indefinita: punto di sella, evidenziato con un lume giallo.
  Spectra3DEngine.prototype.drawMathSurf3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.3, N = 16, i, j, p;
    var osc = 0.55 * (0.7 + 0.3 * Math.sin(this.time * 1.2)) * (1 + lvl * 0.3);
    var f = function (x, y) { return (x * x - y * y) * osc; };
    ctx.lineWidth = 1.1;
    for (j = 0; j <= N; j++) {
      var yv = (j / N) * 2 - 1;
      ctx.beginPath();
      for (i = 0; i <= N; i++) {
        var xv = (i / N) * 2 - 1;
        p = this.project3D(xv * 1.25, -f(xv, yv), yv * 1.25, w, h, scale);
        if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(96,165,250,0.5)"; ctx.stroke();
    }
    for (i = 0; i <= N; i++) {
      var xv2 = (i / N) * 2 - 1;
      ctx.beginPath();
      for (j = 0; j <= N; j++) {
        var yv2 = (j / N) * 2 - 1;
        p = this.project3D(xv2 * 1.25, -f(xv2, yv2), yv2 * 1.25, w, h, scale);
        if (j === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(52,211,153,0.42)"; ctx.stroke();
    }
    var ps = this.project3D(0, 0, 0, w, h, scale);
    this.lume(ctx, ps.px, ps.py, 3.2 * ps.persp, "rgba(253,224,71,ALPHA)", ps.persp, 0.8 + lvl);
  };

  Spectra3DEngine.prototype.drawOrbital3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34, total = 280, pts = [], i;
    for (i = 0; i < total; i++) {
      var phi = (i / total) * Math.PI * 2;
      var theta = (i * 0.61803398875) * Math.PI;
      var lobe = Math.sin(2 * theta) * Math.cos(3 * phi + this.time * 1.4);
      var r = (0.72 + Math.abs(lobe) * 0.92) * (1 + lvl * 0.24);
      var x = r * Math.sin(theta) * Math.cos(phi);
      var y = r * Math.cos(theta);
      var z = r * Math.sin(theta) * Math.sin(phi);
      pts.push({ p: this.project3D(x, y, z, w, h, scale), lobe: lobe });
    }
    pts.sort(function (a, b) { return b.p.depth - a.p.depth; });
    for (i = 0; i < pts.length; i++) {
      var it = pts[i];
      var col = it.lobe >= 0 ? "rgba(56, 189, 248, ALPHA)" : "rgba(251, 146, 60, ALPHA)";
      var rad = Math.max(1.1, (2.0 + lvl * 1.6) * it.p.persp);
      this.lume(ctx, it.p.px, it.p.py, rad, col, it.p.persp, lvl);
    }
  };

  Spectra3DEngine.prototype.drawWave3D = function (ctx, w, h, lvl) {
    var n = this.n, scale = Math.min(w, h) * 0.36;
    ctx.shadowBlur = 7 + lvl * 6; ctx.shadowColor = "rgba(56,189,248,0.8)";
    for (var i = 1; i < n - 1; i += 2) {
      ctx.beginPath();
      for (var j = 1; j < n - 1; j++) {
        var nx = (i / (n - 1)) * 2 - 1;
        var nz = (j / (n - 1)) * 2 - 1;
        var ny = -this.u[i][j] * (0.45 + lvl * 0.28);
        var p = this.project3D(nx * 1.25, ny, nz * 1.25, w, h, scale);
        if (j === 1) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = i % 4 === 1 ? "rgba(45, 212, 191, 0.9)" : "rgba(56, 189, 248, 0.58)";
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  Spectra3DEngine.prototype.drawCosmicJets3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    for (var i = 0; i < this.particles.length; i++) {
      var pt = this.particles[i];
      pt.angle += pt.speed * (1 + lvl * 1.4);
      var r = pt.radius * (0.65 + 0.35 * Math.sin(this.time * 2 + pt.z * 3)) * (1 + lvl * 0.25);
      var x = r * Math.cos(pt.angle);
      var y = pt.z * (0.85 + lvl * 0.35);
      var z = r * Math.sin(pt.angle);
      var p = this.project3D(x, y, z, w, h, scale);
      var col = y >= 0 ? "rgba(125, 211, 252, ALPHA)" : "rgba(253, 186, 116, ALPHA)";
      this.lume(ctx, p.px, p.py, Math.max(1.0, 1.9 * p.persp), col, p.persp, lvl);
    }
  };

  Spectra3DEngine.prototype.drawPES3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.34;
    ctx.shadowBlur = 8 + lvl * 6; ctx.shadowColor = "rgba(192,132,252,0.75)";
    for (var i = -12; i <= 12; i += 2) {
      ctx.beginPath();
      for (var j = -12; j <= 12; j++) {
        var x = i / 12, z = j / 12;
        var barrier = 0.72 * Math.exp(-(x * x * 3.8 + z * z * 1.4));
        var ripple = 0.28 * Math.cos(x * 3.2 - this.time) * Math.sin(z * 2.8 + this.time * 0.7);
        var y = -(barrier - ripple) * (1 + lvl * 0.25);
        var p = this.project3D(x * 1.25, y, z * 1.25, w, h, scale);
        if (j === -12) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = "rgba(192, 132, 252, 0.82)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  Spectra3DEngine.prototype.drawSpectrum3D = function (ctx, w, h, lvl) {
    var scale = Math.min(w, h) * 0.35, lines = 12;
    ctx.shadowBlur = 7 + lvl * 6; ctx.shadowColor = "rgba(56,189,248,0.7)";
    for (var l = 0; l < lines; l++) {
      var zNorm = (l / (lines - 1)) * 2 - 1;
      var decay = Math.exp(-Math.pow((l - 2) / 5.5, 2));
      ctx.beginPath();
      for (var s = 0; s <= 40; s++) {
        var xNorm = (s / 40) * 2 - 1;
        var peaks =
          0.55 * Math.exp(-Math.pow((xNorm + 0.45) * 9, 2)) +
          0.85 * Math.exp(-Math.pow((xNorm - 0.1) * 11, 2)) +
          0.45 * Math.exp(-Math.pow((xNorm - 0.55) * 10, 2));
        var yNorm = -peaks * decay * (0.7 + lvl * 0.5) * Math.cos(this.time * 2.2 + l * 0.4);
        var p = this.project3D(xNorm * 1.2, yNorm, zNorm * 0.9, w, h, scale);
        if (s === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = l % 2 === 0 ? "rgba(56, 189, 248, 0.9)" : "rgba(52, 211, 153, 0.7)";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  };

  // ============================================================================
  // 4. MONTAGGIO NELLA SEZIONE NATIVA (nessun pannello flottante)
  // ============================================================================
  function montaUltra3D(div, registraRidisegno) {
    var F = globale.BSIFisica;
    var T = function (it, en) { return (F && F.t) ? F.t(it, en) : it; };

    var wrap = document.createElement("div");
    wrap.className = "bsi-ultra3d";
    wrap.innerHTML =
      '<div class="u3d-barra">' +
        '<button type="button" class="u3d-m on" data-m="orbital">' + T("Orbitale 3D", "Orbital 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="wave3d">' + T("Onda 3D", "Wave 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="cosmic">' + T("Flusso 3D", "Jets 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="pes3d">' + T("PES 3D", "PES 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="spectrum3d">' + T("Spettro 3D", "Spectrum 3D") + '</button>' +
        '<button type="button" class="u3d-m" data-m="wormhole3d">' + T("🌌 Spaziotempo", "🌌 Spacetime") + '</button>' +
        '<button type="button" class="u3d-m" data-m="lattice">' + T("💎 Reticolo", "💎 Lattice") + '</button>' +
        '<button type="button" class="u3d-m" data-m="emwave">' + T("📡 Onda EM", "📡 EM Wave") + '</button>' +
        '<button type="button" class="u3d-m" data-m="mathsurf">' + T("📐 Sella 3D", "📐 Saddle 3D") + '</button>' +
        '<button type="button" class="u3d-pulse">' + T("Impulso", "Pulse") + '</button>' +
      '</div>' +
      '<div class="u3d-curve-row">' +
        '<span>' + T("Curvatura / Gola", "Curvature / Throat") + '</span>' +
        '<input type="range" class="u3d-curve" min="0.5" max="2.2" step="0.05" value="1.15" aria-label="' + T("Curvatura dello spaziotempo e raggio della gola del wormhole", "Spacetime curvature and wormhole throat radius") + '">' +
      '</div>' +
      '<canvas class="u3d-stage" aria-label="' + T("Grafico 3D interattivo di Spectra Ultra-3D", "Interactive 3D chart of Spectra Ultra-3D") + '"></canvas>' +
      '<div class="u3d-pannello">' +
        '<select class="u3d-topic" aria-label="' + T("Argomento di spettroscopia", "Spectroscopy topic") + '">' +
          BIOSPEC_TOPICS.map(function (t, i) { return '<option value="' + i + '">[' + t.category + '] ' + t.title + '</option>'; }).join("") +
        '</select>' +
        '<div class="u3d-summary"></div>' +
        '<div class="u3d-azioni">' +
          '<button type="button" class="u3d-speak">🔊 ' + T("Voce 3D", "3D Voice") + '</button>' +
          '<button type="button" class="u3d-quiz">🎯 ' + T("Quiz", "Quiz") + '</button>' +
        '</div>' +
        '<div class="u3d-quizbox" style="display:none"></div>' +
      '</div>';
    div.appendChild(wrap);

    iniettaStile();

    var canvas = wrap.querySelector(".u3d-stage");
    var engine = new Spectra3DEngine(canvas);
    var topicSelect = wrap.querySelector(".u3d-topic");
    var summaryEl = wrap.querySelector(".u3d-summary");
    var quizBox = wrap.querySelector(".u3d-quizbox");
    var botModo = wrap.querySelectorAll(".u3d-m");

    function evidenziaModo(mode) {
      for (var i = 0; i < botModo.length; i++) {
        botModo[i].classList.toggle("on", botModo[i].getAttribute("data-m") === mode);
      }
    }

    function caricaArgomento(idx) {
      var t = BIOSPEC_TOPICS[idx] || BIOSPEC_TOPICS[0];
      summaryEl.textContent = t.summary;
      quizBox.style.display = "none";
      quizBox.innerHTML = "";
      engine.setMode(t.mode);
      evidenziaModo(t.mode);
      return t;
    }

    var current = caricaArgomento(0);
    // riferimento per i banchi di prova (nessun effetto in uso reale)
    try { if (globale.BSISpectraUltra3D) globale.BSISpectraUltra3D._engine = engine; } catch (e) {}

    for (var b = 0; b < botModo.length; b++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var m = btn.getAttribute("data-m");
          engine.setMode(m);
          evidenziaModo(m);
        });
      })(botModo[b]);
    }

    wrap.querySelector(".u3d-pulse").addEventListener("click", function () {
      engine.setMode("wave3d");
      evidenziaModo("wave3d");
      engine.pulseWave(15, 15, 2.5);
    });

    var curveSlider = wrap.querySelector(".u3d-curve");
    if (curveSlider) {
      curveSlider.addEventListener("input", function () {
        var v = parseFloat(curveSlider.value);
        engine.curvature = (isFinite(v) && v > 0) ? v : 1.15;
      });
    }

    topicSelect.addEventListener("change", function () {
      current = caricaArgomento(Number(topicSelect.value));
    });

    wrap.querySelector(".u3d-speak").addEventListener("click", function () {
      parla3d(current.voice);
    });

    wrap.querySelector(".u3d-quiz").addEventListener("click", function () {
      quizBox.style.display = "block";
      var html = '<div class="u3d-q">' + current.quiz.q + '</div><div class="u3d-opts">';
      for (var i = 0; i < current.quiz.opts.length; i++) {
        html += '<button type="button" class="u3d-opt" data-i="' + i + '">' + current.quiz.opts[i] + '</button>';
      }
      html += '</div>';
      quizBox.innerHTML = html;
      parla3d(current.quiz.q);
      var opts = quizBox.querySelectorAll(".u3d-opt");
      for (var j = 0; j < opts.length; j++) {
        (function (ob) {
          ob.addEventListener("click", function () {
            var chosen = Number(ob.getAttribute("data-i"));
            var ok = chosen === current.quiz.ans;
            ob.classList.add(ok ? "giusta" : "sbagliata");
            if (!ok) {
              // evidenzia anche la risposta corretta
              var corr = quizBox.querySelector('.u3d-opt[data-i="' + current.quiz.ans + '"]');
              if (corr) corr.classList.add("giusta");
            }
            parla3d(ok ? T("Esatto!", "Correct!") : (T("Risposta corretta: ", "Correct answer: ") + current.quiz.opts[current.quiz.ans] + "."));
          });
        })(opts[j]);
      }
    });

    // L'animazione gira nel motore comune: rispetta «riduci movimento», si ferma
    // quando la scheda non è visibile, ha i controlli ⏸/▶ ed è indipendente dai fotogrammi.
    if (F && typeof F.anima === "function") {
      F.anima(canvas, function (dt) { engine.passo(dt); }, { rispettaMovimento: true });
    } else {
      // Riserva: un rAF semplice se, per qualche motivo, il motore comune manca.
      var prec = 0;
      var giro = function (ora) {
        var dt = prec ? Math.min(0.05, (ora - prec) / 1000) : 1 / 60;
        prec = ora;
        if (canvas.isConnected) { engine.passo(dt); globale.requestAnimationFrame(giro); }
      };
      globale.requestAnimationFrame(giro);
    }

    // Ridisegno al cambio di larghezza (il passo riadatta da solo la tela).
    if (typeof registraRidisegno === "function") {
      registraRidisegno(function () { try { engine.passo(0); } catch (e) {} });
    }
  }

  function iniettaStile() {
    if (document.getElementById("bsi-ultra3d-stile")) return;
    var css =
      ".bsi-ultra3d{display:flex;flex-direction:column;gap:10px}" +
      ".bsi-ultra3d .u3d-barra{display:flex;gap:6px;flex-wrap:wrap;align-items:center}" +
      ".bsi-ultra3d .u3d-m,.bsi-ultra3d .u3d-pulse{padding:6px 11px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:.82rem;font-weight:700;cursor:pointer;font-family:inherit;min-height:34px}" +
      ".bsi-ultra3d .u3d-m.on{border-color:#38bdf8;background:#0c2340;color:#e0f2fe}" +
      ".bsi-ultra3d .u3d-pulse{margin-left:auto;border-color:#2dd4bf;background:rgba(45,212,191,.14);color:#99f6e4}" +
      ".bsi-ultra3d .u3d-stage{width:100%;height:210px;border-radius:12px;background:#030712;border:1px solid rgba(56,189,248,.28);touch-action:none;display:block}" +
      ".bsi-ultra3d .u3d-curve-row{display:flex;align-items:center;gap:9px;font-size:.8rem;color:#cbd5e1}" +
      ".bsi-ultra3d .u3d-curve-row span{white-space:nowrap}" +
      ".bsi-ultra3d .u3d-curve{flex:1;accent-color:#a78bfa;min-height:28px}" +
      ".bsi-ultra3d .u3d-pannello{background:rgba(15,23,42,.86);padding:11px;border-radius:12px;border:1px solid rgba(148,163,184,.2)}" +
      ".bsi-ultra3d .u3d-topic{width:100%;margin-bottom:8px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:7px 9px;font-size:.86rem;font-family:inherit}" +
      ".bsi-ultra3d .u3d-summary{font-size:.86rem;line-height:1.5;color:#cbd5e1}" +
      ".bsi-ultra3d .u3d-azioni{display:flex;gap:8px;margin-top:9px}" +
      ".bsi-ultra3d .u3d-azioni button{flex:1;padding:8px;border-radius:9px;font-weight:700;font-size:.86rem;cursor:pointer;font-family:inherit;border:1px solid transparent}" +
      ".bsi-ultra3d .u3d-speak{background:#075985;color:#fff}" +
      ".bsi-ultra3d .u3d-quiz{background:rgba(245,158,11,.16);color:#fcd34d;border-color:#f59e0b}" +
      ".bsi-ultra3d .u3d-quizbox{margin-top:10px;font-size:.86rem}" +
      ".bsi-ultra3d .u3d-q{color:#fde68a;margin-bottom:7px;line-height:1.45}" +
      ".bsi-ultra3d .u3d-opts{display:flex;flex-direction:column;gap:5px}" +
      ".bsi-ultra3d .u3d-opt{text-align:left;padding:7px 9px;border-radius:7px;border:1px solid #334155;background:#0f172a;color:#f8fafc;cursor:pointer;font-family:inherit;font-size:.84rem}" +
      ".bsi-ultra3d .u3d-opt.giusta{border-color:#22c55e;background:rgba(34,197,94,.22)}" +
      ".bsi-ultra3d .u3d-opt.sbagliata{border-color:#ef4444;background:rgba(239,68,68,.22)}";
    var st = document.createElement("style");
    st.id = "bsi-ultra3d-stile";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ============================================================================
  // 5. REGISTRAZIONE DELLA SEZIONE (appena BSIFisica è pronto)
  // ============================================================================
  function registra() {
    var F = globale.BSIFisica;
    if (!F || typeof F.sezione !== "function") return false;
    F.sezione("sultra3d", {
      titolo: ["🧊 Spectra Ultra-3D", "🧊 Spectra Ultra-3D"],
      sotto: [
        "Nove modalità 3D reattive alla voce di Spectra, per chimica, fisica e matematica: orbitali, onda, getti, superficie di energia potenziale, spettro, Spaziotempo/Wormhole (curvatura e gola del ponte di Einstein-Rosen), reticolo cristallino NaCl/FCC, onda elettromagnetica E⊥B e superficie z=f(x,y) col punto di sella — con argomenti parlati e quiz. Si ruota con il dito o il mouse, si ingrandisce con la rotellina, si regola la curvatura col cursore.",
        "Nine 3D modes reacting to Spectra’s voice, across chemistry, physics and maths: orbitals, wave, jets, potential-energy surface, spectrum, Spacetime/Wormhole (curvature and Einstein-Rosen bridge throat), NaCl/FCC crystal lattice, E⊥B electromagnetic wave and z=f(x,y) surface with a saddle point — with spoken topics and a quiz. Rotate with a finger or the mouse, zoom with the wheel, tune curvature with the slider."
      ],
      schede: [
        { nome: ["🧊 Ultra-3D", "🧊 Ultra-3D"], costruisci: montaUltra3D }
      ]
    });
    return true;
  }

  if (!registra()) {
    // BSIFisica non ancora pronto: riprova a DOMContentLoaded e con qualche ritentativo breve.
    var tentativi = 0;
    var riprova = function () {
      if (registra() || tentativi++ > 40) return;
      globale.setTimeout(riprova, 120);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", riprova);
    }
    globale.setTimeout(riprova, 120);
  }

  // ============================================================================
  // 6. API PUBBLICA (nessun effetto collaterale globale)
  // ============================================================================
  globale.BSISpectraUltra3D = {
    versione: VERSIONE,
    topics: BIOSPEC_TOPICS,
    Engine: Spectra3DEngine,
    parla3d: parla3d,
    taci: fermaVoce,
    monta: montaUltra3D,
    registra: registra
  };
})(typeof window !== "undefined" ? window : this);
