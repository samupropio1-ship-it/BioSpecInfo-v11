/* ═══════════════════════════════════════════════════════════════════════════
   bsi-astro-viaggio.js — 🌌 Dal Sole alla Galassia (scheda dell'eliosfera, v255)
   BioSpecInfo · © Samuele Pio Provenzano

   PERCHE' ESISTE
   Richiesta dell'autore, con un fotogramma di riferimento: il sistema solare,
   l'eliosfera con il muro di idrogeno e l'onda di prua, il disco della Via
   Lattea e le bolle di Fermi e di eROSITA in una sola animazione. Lo standard
   del progetto (§5.4) chiede una regia: transizioni di scala continue invece
   di salti fra immagini. Qui uno zoom logaritmico continuo da 2 UA a 9×10⁹ UA
   (44 kpc), con ogni oggetto alla sua posizione vera:

   · Il riferimento è l'eclittica (UA). La Galassia si mette con la matrice
     galattico → equatoriale (J2000) e la rotazione dell'eclittica (ε =
     23,4393°): il piano galattico risulta inclinato di circa 60° sull'eclittica,
     come in cielo. Il centro galattico sta a 8,18 kpc (GRAVITY 2019) in
     direzione (l, b) = (0°, 0°).
   · Eliosfera: shock ed eliopausa nella forma asimmetrica vincolata alle due
     Voyager (vedi bsi-astro-eliosfera.js, modelloAsimmetrico), muro di
     idrogeno (MODELLO, guscio a 1,35 R₀) e onda di prua (DIBATTUTA, 1,9 R₀).
     Le particelle seguono le linee di flusso dello stesso modello: corrente
     uniforme di gas interstellare più la sorgente del vento solare,
       v = −U n̂ + U R₀² r̂ / r²,
     la cui superficie di separazione è proprio l'eliopausa disegnata.
   · Nube di Oort: 2 000–100 000 UA, IPOTESI (dedotta dalle comete di lungo
     periodo, mai osservata). Alfa Centauri A+B a 4,37 anni luce nella sua
     direzione vera (AR 14h 39,6m, Dec −60,8°).
   · Via Lattea: disco schematico a quattro bracci logaritmici (passo 12°),
     raggio 15 kpc, barra centrale. Bolle di Fermi (raggi gamma, Su, Slatyer e
     Finkbeiner 2010): circa 8 kpc sopra e sotto il centro. Bolle di eROSITA
     (raggi X, Predehl et al. 2020): circa 14 kpc. Che nascano dal centro è
     l'interpretazione più seguita, non l'unica.

   ONESTA'
   · Le particelle del flusso sono rallentate o accelerate per vederle; le
     stelle della Galassia sono un disegno statistico, non un catalogo.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t, PI = Math.PI, RAD = PI / 180, EPS = 23.4393 * RAD;
  var KPC = 2.0626481e8, AL = 63241.077, LMIN = 2, LMAX = 9e9;
  /* equatoriale → galattico (J2000); la trasposta va al contrario */
  var A = [[-0.0548755604, -0.8734370902, -0.4838350155], [0.4941094279, -0.4448296300, 0.7469822445], [-0.8676661490, -0.1980763734, 0.4559837762]];
  function galEq(g) { return [A[0][0] * g[0] + A[1][0] * g[1] + A[2][0] * g[2], A[0][1] * g[0] + A[1][1] * g[1] + A[2][1] * g[2], A[0][2] * g[0] + A[1][2] * g[1] + A[2][2] * g[2]]; }
  function eqEcl(e) { return [e[0], e[1] * Math.cos(EPS) + e[2] * Math.sin(EPS), -e[1] * Math.sin(EPS) + e[2] * Math.cos(EPS)]; }
  function galEcl(g) { return eqEcl(galEq(g)); }
  function radec(ra, dec) { return eqEcl([Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)]); }
  var RGC = 8.178 * KPC, GC = galEcl([RGC, 0, 0]), NGP = galEcl([0, 0, 1]);
  /** Inclinazione del piano galattico sull'eclittica (gradi). */
  function inclinazione() { return Math.acos(Math.abs(NGP[2])) / RAD; }
  function campoFlusso(p, n, R0, U) { var r2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2], r = Math.sqrt(r2), k = U * R0 * R0 / (r2 * r); return [-U * n[0] + k * p[0], -U * n[1] + k * p[1], -U * n[2] + k * p[2]]; }
  /* Elementi orbitali medi J2000 e loro variazioni per secolo (Standish, JPL, «Keplerian elements for approximate positions»,
     valido 1800–2050): a (UA), e, L (gradi), ϖ (gradi). Inclinazioni trascurate: errore di posizione sotto 1° per i pianeti esterni. */
  var PIANETI = [['Mercurio', 'Mercury', 0.38709927, 0.20563593, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 0xb8b0a8],
    ['Venere', 'Venus', 0.72333566, 0.00677672, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 0xf0d8a0],
    ['Terra', 'Earth', 1.00000261, 0.01671123, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0x6fa8ff],
    ['Marte', 'Mars', 1.52371034, 0.09339410, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 0xe07050],
    ['Giove', 'Jupiter', 5.20288700, 0.04838624, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 0xe0b080],
    ['Saturno', 'Saturn', 9.53667594, 0.05386179, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 0xe8d090],
    ['Urano', 'Uranus', 19.18916464, 0.04725744, 313.23810451, 428.48202785, 170.95427630, 0.40805281, 0x9fe0e8],
    ['Nettuno', 'Neptune', 30.06992276, 0.00859048, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 0x6f8fff]];
  /** Posizione eliocentrica eclittica (UA) del pianeta i alla data (ms): equazione di Keplero risolta con Newton. */
  function pianeta(i, data) {
    var P = PIANETI[i], T = (data / 864e5 + 2440587.5 - 2451545.0) / 36525, L = P[4] + P[5] * T, w = P[6] + P[7] * T, e = P[3], M = ((L - w) % 360 + 540) % 360 - 180, Mr = M * RAD, E = Mr + e * Math.sin(Mr);
    for (var k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - Mr) / (1 - e * Math.cos(E));
    var xv = P[2] * (Math.cos(E) - e), yv = P[2] * Math.sqrt(1 - e * e) * Math.sin(E), nu = Math.atan2(yv, xv), r = Math.hypot(xv, yv), lon = nu + w * RAD;
    return { x: r * Math.cos(lon), y: r * Math.sin(lon), r: r, lon: ((lon / RAD) % 360 + 360) % 360 };
  }
  function annoDecimale(data) { var d = new Date(data); return d.getUTCFullYear() + (data - Date.UTC(d.getUTCFullYear(), 0, 1)) / (365.25 * 864e5); }
  F.calcolo.viaggio = { qualitaAuto: qualitaAuto, pianeta: pianeta, PIANETI: PIANETI, galEcl: galEcl, radec: radec, GC: GC, NGP: NGP, inclinazione: inclinazione, campoFlusso: campoFlusso, KPC: KPC, AL: AL };

  /** Qualità automatica: massima su un computer con almeno 8 core, normale altrove; leggera se il dispositivo dice di avere poca memoria. */
  function qualitaAuto() { var n = globale.navigator || {}, piccolo = (globale.innerWidth || 1000) < 700; if (n.deviceMemory && n.deviceMemory <= 2) return 0; return !piccolo && (n.hardwareConcurrency || 4) >= 8 ? 2 : 1; }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var r = Math.imul(a ^ a >>> 15, 1 | a); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function distanzaTesto(L) { return L < 2e4 ? Math.round(L).toLocaleString('it-IT') + ' UA' : L < 3e7 ? (L / AL).toFixed(L < 2e5 ? 2 : 1).replace('.', ',') + t(' anni luce', ' light years') : (L / KPC).toFixed(1).replace('.', ',') + ' kpc'; }
  var TAPPE = [
    [40, ['I pianeti: Nettuno a 30 UA. Le orbite sono nel piano dell\'eclittica.', 'The planets: Neptune at 30 AU. The orbits lie in the ecliptic plane.']],
    [180, ['Lo shock di terminazione (Voyager 1 a 94 UA) e l\'eliopausa (121,6 UA): la bolla del vento solare.', 'The termination shock (Voyager 1 at 94 AU) and the heliopause (121.6 AU): the bubble of the solar wind.']],
    [900, ['Muro di idrogeno (modello) e onda di prua (dibattuta): il gas interstellare arriva a 26 km/s e gira attorno all\'eliopausa.', 'Hydrogen wall (model) and bow wave (debated): the interstellar gas arrives at 26 km/s and flows around the heliopause.']],
    [1.5e5, ['La nube di Oort, 2 000–100 000 UA: un\'ipotesi, dedotta dalle orbite delle comete di lungo periodo.', 'The Oort cloud, 2,000–100,000 AU: a hypothesis, inferred from the orbits of long-period comets.']],
    [3e6, ['Alfa Centauri, il sistema stellare più vicino al Sole: A e B a 4,37 anni luce, la compagna Proxima a 4,25.', 'Alpha Centauri, the nearest star system to the Sun: A and B at 4.37 light years, their companion Proxima at 4.25.']],
    [4e8, ['Il disco della Via Lattea: il Sole a 8,2 kpc (26 700 anni luce) dal centro, nel braccio di Orione. Il disco è inclinato di 60° sull\'eclittica.', 'The Milky Way disc: the Sun 8.2 kpc (26,700 light years) from the centre, in the Orion arm. The disc is tilted 60° to the ecliptic.']],
    [Infinity, ['Sopra e sotto il centro: le bolle di Fermi (raggi gamma, ~8 kpc) e le bolle di eROSITA (raggi X, ~14 kpc).', 'Above and below the centre: the Fermi bubbles (gamma rays, ~8 kpc) and the eROSITA bubbles (X-rays, ~14 kpc).']]
  ];

  function scheda(div) {
    var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div', { style: 'min-width:0' }); G.appendChild(pan); G.appendChild(dx); div.appendChild(G);
    var ultimoCap = '', livello = qualitaAuto(), vistaBase = null, inScala = false, ferma = globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches, L = 60, viaggio = null, S = null, T = null, L3 = globale.BSILab3D, oggetti = [], radice = null, flusso = null;
    var cur = F.cursore(pan, ['Scala: lato inquadrato (log₁₀ UA)', 'Scale: framed size (log₁₀ AU)'], Math.log10(LMIN), Math.log10(LMAX), 0.01, Math.log10(L), function (v) { L = Math.pow(10, v); viaggio = null; aggiorna(); }, function (v) { return distanzaTesto(Math.pow(10, v)); });
    var bv = F.el('button', { type: 'button', 'class': 'bsiFX-bott', testo: '▶ ' + t('Viaggio dal Sole alla Galassia', 'Journey from the Sun to the Galaxy') });
    bv.addEventListener('click', function () { if (ferma) { L = L > 1e7 ? 60 : 3e9; aggiorna(); return; } viaggio = { t0: null, da: Math.log10(L < 1e8 ? LMIN * 2 : L), a: Math.log10(L < 1e8 ? 6e9 : LMIN * 2) }; if (S) { S.sporca = true; S.avvia(); } });
    pan.appendChild(bv);
    F.scelta(pan, ['Qualità', 'Quality'], [['2', ['massima (più stelle e particelle)', 'maximum (more stars and particles)']], ['1', ['normale', 'normal']], ['0', ['leggera (telefoni lenti)', 'light (slow phones)']]], String(livello), function (v) { livello = +v; if (S) costruisci(); });
    var info = F.el('div', { 'class': 'bsiFX-nota' }); pan.appendChild(info);
    info.innerHTML = '<b>' + t('Ogni oggetto alla sua posizione vera', 'Every object at its true position') + '</b>: ' + t('eclittica come riferimento; Galassia messa con la matrice galattico → equatoriale (J2000): il suo piano risulta inclinato di ', 'ecliptic as reference; Galaxy placed with the galactic → equatorial matrix (J2000): its plane comes out tilted by ') + '<b class="bsiFX-num">' + inclinazione().toFixed(1).replace('.', ',') + '°</b>. ' +
      t('Le particelle seguono il flusso del modello di Rankine: gialle dal Sole, viola dal mezzo interstellare. Nube di Oort: ipotesi. Bracci della Galassia: schema. Bolle di Fermi ed eROSITA: misurate; l\'origine dal centro è l\'interpretazione più seguita.', 'Particles follow the Rankine model flow: yellow from the Sun, violet from the interstellar medium. Oort cloud: hypothesis. Galactic arms: schematic. Fermi and eROSITA bubbles: measured; the origin at the centre is the most followed interpretation.');
    var cap = F.el('div', { 'class': 'bsiVG-cap', 'aria-live': 'polite' });
    function stile() { if (globale.document.getElementById('bsiVG-stile')) return; var st = globale.document.createElement('style'); st.id = 'bsiVG-stile'; st.textContent = '.bsiVG-cap{position:absolute;left:10px;right:44px;top:8px;pointer-events:none;font:13px/1.5 system-ui,sans-serif;color:#e8eef6;text-shadow:0 1px 3px #000;z-index:2}.bsiVG-cap b{color:#ffd24a}@media(max-width:600px){.bsiVG-cap{font-size:11.5px;right:8px;top:40px}}'; globale.document.head.appendChild(st); }
    function aggiungi(o, taglia, fadeDentro, su) { o.userData.taglia = taglia; o.userData.dentro = fadeDentro || 0.004; o.userData.su = su == null ? 1.7 : su; oggetti.push(o); radice.add(o); return o; }
    function etichetta(testo, col, pos, taglia, alto) { var e = L3.testo3d(T, testo, col, taglia * (alto || 0.07)); e.position.set(pos[0], pos[1], pos[2]); return aggiungi(e, taglia, 0.02, 0.45); }
    function anello(R, col, n) { var p = []; for (var i = 0; i <= (n || 128); i++) { var f = 2 * PI * i / (n || 128); p.push(new T.Vector3(R * Math.cos(f), R * Math.sin(f), 0)); } return new T.Line(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.6 })); }
    function guscio(fr, amax, n, col, op) {
      var e1 = n, tmp = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e2 = norm(vx(tmp, e1)), e3 = vx(e1, e2), NA = 40, NB = 40, pos = [], idx = [];
      for (var i = 0; i <= NA; i++) { var al = amax * i / NA, ca = Math.cos(al * RAD), sa = Math.sin(al * RAD); for (var j = 0; j <= NB; j++) { var b = 2 * PI * j / NB, d = [e1[0] * ca + (e2[0] * Math.cos(b) + e3[0] * Math.sin(b)) * sa, e1[1] * ca + (e2[1] * Math.cos(b) + e3[1] * Math.sin(b)) * sa, e1[2] * ca + (e2[2] * Math.cos(b) + e3[2] * Math.sin(b)) * sa], r = fr(al, d); pos.push(r * d[0], r * d[1], r * d[2]); } }
      for (var a2 = 0; a2 < NA; a2++) for (var b2 = 0; b2 < NB; b2++) { var p0 = a2 * (NB + 1) + b2, p1 = p0 + NB + 1; idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return new T.Mesh(g, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    }
    function vetro(col, op) {
      return new T.ShaderMaterial({ uniforms: { colore: { value: new T.Color(col) }, opacita: { value: op } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform vec3 colore; uniform float opacita; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(colore * (0.25 + 1.8 * f), opacita * (0.2 + 1.4 * f)); }' });
    }
    function lobo(centro, asse, alto, largo, col, op) {
      var g = new T.SphereGeometry(1, 64, 48), m = new T.Mesh(g, vetro(col, op * 1.6));
      m.scale.set(largo, largo, alto / 2); var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(asse[0], asse[1], asse[2])); m.quaternion.copy(q);
      m.position.set(centro[0] + asse[0] * alto / 2, centro[1] + asse[1] * alto / 2, centro[2] + asse[2] * alto / 2); return m;
    }
    var LUCE = null;
    function luce() { if (LUCE) return LUCE; var c = globale.document.createElement('canvas'); c.width = c.height = 64; var q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); LUCE = new T.CanvasTexture(c); return LUCE; }
    function punti(arr, col, size) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr.pos, 3)); if (arr.col) g.setAttribute('color', new T.Float32BufferAttribute(arr.col, 3)); return new T.Points(g, new T.PointsMaterial({ size: size * 2.2, map: luce(), color: arr.col ? 0xffffff : col, vertexColors: !!arr.col, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: false })); }
    function costruisci() {
      var E = F.calcolo.eliosfera, rnd = mulberry(42), n = E.versore(E.NASO.lon, E.NASO.lat), R0 = E.modelloAsimmetrico().R0;
      S.pulisci(); oggetti = []; radice = new T.Group(); S.aggiungi(radice);
      /* il Sole */
      var sole = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: 0xffd27a })); radice.add(sole); if (globale.BSIMondi) globale.BSIMondi.vestiSole(T, sole, 1); radice.userData.sole = sole;
      /* pianeti e fascia di Kuiper */
      var oggi = Date.now();
      PIANETI.forEach(function (P, ip) {
        var orb = [], e = P[3], a = P[2], w = P[6] * RAD; for (var k = 0; k <= 160; k++) { var E2 = 2 * PI * k / 160, xv = a * (Math.cos(E2) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E2); orb.push(new T.Vector3(xv * Math.cos(w) - yv * Math.sin(w), xv * Math.sin(w) + yv * Math.cos(w), 0)); }
        aggiungi(new T.Line(new T.BufferGeometry().setFromPoints(orb), new T.LineBasicMaterial({ color: 0x7fa6c9, transparent: true, opacity: 0.55 })), a * 2.4, 0.012);
        var q = pianeta(ip, oggi), m = new T.Mesh(new T.SphereGeometry(a * 0.035 + 0.02, 16, 10), new T.MeshBasicMaterial({ color: P[8] })); m.position.set(q.x, q.y, 0); aggiungi(m, a * 2.4, 0.012); if (globale.BSIMondi) globale.BSIMondi.vesti(T, m, P[0].toLowerCase(), a * 0.035 + 0.02, { fine: true });
        etichetta(t(P[0], P[1]), '#cfe3f7', [q.x, q.y, a * 0.09], a * 2.4, 0.06);
      });
      var kb = { pos: [] }; for (var i = 0; i < 2500; i++) { var r = 30 + 20 * rnd(), f = 2 * PI * rnd(); kb.pos.push(r * Math.cos(f), r * Math.sin(f), (rnd() - 0.5) * 6); } aggiungi(punti(kb, 0x9fb3c8, 1.5), 100, 0.01);
      /* eliosfera */
      aggiungi(guscio(function (al, d) { return E.shockDir(d); }, 180, n, 0xff9a3c, 0.16), 300, 0.02, 0.9);
      aggiungi(guscio(function (al, d) { return E.eliopausaDir(d); }, 150, n, 0x4aa8ff, 0.16), 400, 0.02, 0.9);
      aggiungi(guscio(function (al, d) { return E.eliopausaDir(d) * 1.35; }, 140, n, 0xd46cff, 0.06), 500, 0.02, 0.9);
      aggiungi(guscio(function (al, d) { return E.eliopausaDir(d) * 1.9; }, 120, n, 0x7affc8, 0.045), 700, 0.02, 0.9);
      etichetta(t('shock di terminazione', 'termination shock'), '#ffb070', [0, 0, E.formaShock(90, 85) * 0.98], 400, 0.055);
      etichetta(t('eliopausa', 'heliopause'), '#8cc8ff', [-n[0] * 90, -n[1] * 90, -n[2] * 90 - E.eliopausa(90, R0) * 1.05], 400, 0.055);
      etichetta(t('eliosheath', 'heliosheath'), '#e6c7ff', [-n[0] * 150, -n[1] * 150, -n[2] * 150 + 25], 400, 0.045);
      etichetta(t('muro di idrogeno (modello)', 'hydrogen wall (model)'), '#e2a8ff', [n[0] * R0 * 1.35, n[1] * R0 * 1.35, n[2] * R0 * 1.35 + 45], 600, 0.045);
      etichetta(t('onda di prua (dibattuta)', 'bow wave (debated)'), '#9fffd8', [n[0] * R0 * 1.9, n[1] * R0 * 1.9, n[2] * R0 * 1.9 - 50], 800, 0.045);
      ['v1', 'v2'].forEach(function (k) { var sd = E.SONDE[k], d = E.versore(sd.lon, sd.lat), Rr = E.distanza(k, annoDecimale(Date.now())); aggiungi(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(d[0] * Rr, d[1] * Rr, d[2] * Rr)]), new T.LineBasicMaterial({ color: parseInt(sd.col.slice(1), 16) })), 400, 0.02); etichetta(sd.nome, sd.col, [d[0] * Rr, d[1] * Rr, d[2] * Rr + 8], 400, 0.045); });
      /* il flusso */
      var NF = [800, 1800, 4500][livello], fp = new Float32Array(NF * 3), fc = new Float32Array(NF * 3), st = [];
      function nasce(i, sole) {
        if (sole) { var u = 2 * rnd() - 1, ph = 2 * PI * rnd(), s = Math.sqrt(1 - u * u), r = 3 + rnd() * 4; st[i] = { p: [r * s * Math.cos(ph), r * s * Math.sin(ph), r * u], sole: true }; }
        else { var e2 = norm(vx(Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], n)), e3 = vx(n, e2), rr = 520 * Math.sqrt(rnd()), b = 2 * PI * rnd(), d0 = 650; st[i] = { p: [n[0] * d0 + (e2[0] * Math.cos(b) + e3[0] * Math.sin(b)) * rr, n[1] * d0 + (e2[1] * Math.cos(b) + e3[1] * Math.sin(b)) * rr, n[2] * d0 + (e2[2] * Math.cos(b) + e3[2] * Math.sin(b)) * rr], sole: false }; }
        var c = st[i].sole ? [1.0, 0.78, 0.35] : [0.7, 0.5, 1.0]; fc[i * 3] = c[0]; fc[i * 3 + 1] = c[1]; fc[i * 3 + 2] = c[2];
      }
      for (var q = 0; q < NF; q++) { nasce(q, q < NF * 0.4); var pas = Math.floor(rnd() * 300); for (var z = 0; z < pas; z++) muovi(q, 2); }
      function muovi(i, dt) { var s = st[i], v = E ? campoFlusso(s.p, n, R0, 26) : [0, 0, 0], vv = Math.hypot(v[0], v[1], v[2]), h = Math.min(dt, 6 / Math.max(vv, 1e-6)) * 1; s.p[0] += v[0] * h; s.p[1] += v[1] * h; s.p[2] += v[2] * h; var r = Math.hypot(s.p[0], s.p[1], s.p[2]); if (r > 900 || (s.p[0] * n[0] + s.p[1] * n[1] + s.p[2] * n[2]) < -800) nasce(i, s.sole); }
      flusso = { muovi: function (dt) { for (var i = 0; i < NF; i++) { muovi(i, dt * 8); fp[i * 3] = st[i].p[0]; fp[i * 3 + 1] = st[i].p[1]; fp[i * 3 + 2] = st[i].p[2]; } gF.attributes.position.needsUpdate = true; } };
      var gF = new T.BufferGeometry(); gF.setAttribute('position', new T.BufferAttribute(fp, 3)); gF.setAttribute('color', new T.BufferAttribute(fc, 3));
      aggiungi(new T.Points(gF, new T.PointsMaterial({ size: 1.6, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: false })), 800, 0.02);
      flusso.muovi(0);
      /* nube di Oort */
      var oo = { pos: [] }; for (var k2 = 0, NO = [3000, 5000, 12000][livello]; k2 < NO; k2++) { var rO = 2000 * Math.pow(50, rnd()), u2 = 2 * rnd() - 1, f2 = 2 * PI * rnd(), sq = Math.sqrt(1 - u2 * u2), piatto = rO < 2e4 ? 0.35 : 1; oo.pos.push(rO * sq * Math.cos(f2), rO * sq * Math.sin(f2), rO * u2 * piatto); }
      aggiungi(punti(oo, 0x8fb8d8, 1.4), 2e5, 0.02); etichetta(t('nube di Oort (ipotesi)', 'Oort cloud (hypothesis)'), '#a8cbe6', [0, -6e4, 3e4], 2e5, 0.05);
      /* Alfa Centauri */
      var ac = radec(219.90, -60.83), Dac = 4.37 * AL; var sa = new T.Mesh(new T.SphereGeometry(Dac * 0.006, 12, 8), new T.MeshBasicMaterial({ color: 0xfff1c0 })); sa.position.set(ac[0] * Dac, ac[1] * Dac, ac[2] * Dac); aggiungi(sa, Dac * 2.4, 0.02);
      etichetta(t('Alfa Centauri · 4,37 anni luce', 'Alpha Centauri · 4.37 light years'), '#fff1c0', [ac[0] * Dac, ac[1] * Dac, ac[2] * Dac + Dac * 0.08], Dac * 2.4, 0.045);
      /* Via Lattea */
      var gx = { pos: [], col: [] }, NG = [10000, 26000, 70000][livello], kpitch = Math.tan(12 * RAD);
      for (var g = 0; g < NG; g++) {
        var tipo = rnd(), rg, th, zg, xg, yg, colr;
        if (tipo < 0.10) { rg = Math.abs(gauss(rnd) * 0.9); th = 2 * PI * rnd(); zg = gauss(rnd) * 0.45; colr = [1, 0.82, 0.55]; xg = RGC - rg * KPC * Math.cos(th); yg = -rg * KPC * Math.sin(th); }   /* rigonfiamento: stelle vecchie, giallastre */
        else if (tipo < 0.22) { var lb = (rnd() * 2 - 1) * 5, wb = gauss(rnd) * 0.6, ab = 27 * RAD; xg = RGC - (lb * Math.cos(ab) - wb * Math.sin(ab)) * KPC; yg = (lb * Math.sin(ab) + wb * Math.cos(ab)) * KPC; zg = gauss(rnd) * 0.25; colr = [1, 0.8, 0.55]; rg = Math.hypot(lb, wb); }   /* la barra: 5 kpc, 27° dalla linea Sole–centro */
        else if (tipo < 0.80) { var braccio = Math.floor(rnd() * 4), s0 = rnd(); rg = 3.5 + 11.5 * Math.pow(s0, 0.9); th = braccio * PI / 2 + Math.log(rg / 3.5) / kpitch + gauss(rnd) * 0.16; zg = gauss(rnd) * 0.1; xg = RGC - rg * KPC * Math.cos(th); yg = -rg * KPC * Math.sin(th); colr = rnd() < 0.05 ? [1, 0.45, 0.65] : [0.68, 0.82, 1]; }   /* bracci: stelle giovani azzurre, regioni HII rosa */
        else { rg = 15 * Math.sqrt(rnd()); th = 2 * PI * rnd(); zg = gauss(rnd) * 0.3; xg = RGC - rg * KPC * Math.cos(th); yg = -rg * KPC * Math.sin(th); colr = [0.85, 0.85, 0.9]; }   /* disco diffuso */
        var p3 = galEcl([xg, yg, zg * KPC]);
        gx.pos.push(p3[0], p3[1], p3[2]); gx.col.push(colr[0] * 0.8, colr[1] * 0.8, colr[2] * 0.8);
      }
      aggiungi(punti(gx, 0xffffff, 1.3), 4e9, 0.05);
      etichetta(t('centro galattico · Sgr A*', 'galactic centre · Sgr A*'), '#ffd27a', [GC[0], GC[1], GC[2] + 0.6 * KPC], 4e9, 0.035);
      etichetta(t('il Sole · braccio di Orione', 'the Sun · Orion arm'), '#9fe0ff', [0, 0, 0.5 * KPC], 4e9, 0.03);
      /* bolle */
      var up = NGP, dn = [-up[0], -up[1], -up[2]];
      [up, dn].forEach(function (a) { aggiungi(lobo(GC, a, 8 * KPC, 3.2 * KPC, 0xd94a4a, 0.16), 6e9, 0.05); aggiungi(lobo(GC, a, 14 * KPC, 6.2 * KPC, 0x2fae7a, 0.11), 9e9, 0.05); });
      etichetta(t('bolla di Fermi (γ, ~8 kpc)', 'Fermi bubble (γ, ~8 kpc)'), '#ff9a9a', [GC[0] + up[0] * 8.5 * KPC, GC[1] + up[1] * 8.5 * KPC, GC[2] + up[2] * 8.5 * KPC], 6e9, 0.04);
      etichetta(t('bolla di eROSITA (raggi X, ~14 kpc)', 'eROSITA bubble (X-rays, ~14 kpc)'), '#8fffc8', [GC[0] + up[0] * 14.6 * KPC, GC[1] + up[1] * 14.6 * KPC, GC[2] + up[2] * 14.6 * KPC], 9e9, 0.04);
      S.inquadra(3.2, -1.0, 1.05); aggiorna();
    }
    function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); }
    function vx(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    /* la regia: tutto si scala con 1/L; il bersaglio scivola dal Sole al centro galattico */
    function aggiorna() {
      var lg = Math.log10(L), w = Math.max(0, Math.min(1, (lg - 7.8) / 1.4)); w = w * w * (3 - 2 * w);
      var tap = TAPPE.filter(function (x) { return L < x[0]; })[0];
      var testoCap = '<b>' + distanzaTesto(L) + '</b> · ' + t(tap[1][0], tap[1][1]); if (testoCap !== ultimoCap) { cap.innerHTML = testoCap; ultimoCap = testoCap; }   /* il DOM solo quando cambia */
      if (globale.document.activeElement !== cur) cur.value = lg.toFixed(2);
      if (!radice) return;
      radice.scale.setScalar(1 / L);
      radice.userData.sole.scale.setScalar(L * 0.012);
      /* alla scala galattica la scena ruota (fino a w = 1) finché il nord galattico va in alto: il disco orizzontale, visto di sbieco */
      if (!vistaBase) vistaBase = { th: S.vista.th, ph: S.vista.ph };
      var qg = new T.Quaternion().setFromUnitVectors(new T.Vector3(NGP[0], NGP[1], NGP[2]), new T.Vector3(0, 0, 1)), q = new T.Quaternion().slerp(qg, w);
      radice.quaternion.copy(q);
      var gcv = new T.Vector3(GC[0], GC[1], GC[2]).applyQuaternion(q);
      radice.position.set(-gcv.x * w / L, -gcv.y * w / L, -gcv.z * w / L);
      if (w > 0) S.vista.ph = vistaBase.ph + (1.18 - vistaBase.ph) * w; else if (inScala) S.vista.ph = vistaBase.ph;
      inScala = w > 0;
      oggetti.forEach(function (o) { var q = Math.log10(o.userData.taglia / L), a = Math.max(0, Math.min(1, (q - Math.log10(o.userData.dentro)) / 0.5)) * Math.max(0, Math.min(1, (o.userData.su - q) / 0.4)); o.visible = a > 0.01; a = Math.round(a * 50) / 50; if (o.userData.aPrec === a) return; o.userData.aPrec = a; o.traverse(function (x) { if (!x.material) return; var u = x.material.uniforms && x.material.uniforms.opacita; if (x.userData.op == null) x.userData.op = u ? u.value : (x.material.opacity == null ? 1 : x.material.opacity); if (u) u.value = x.userData.op * a; else { x.material.opacity = x.userData.op * a; x.material.transparent = true; } }); });
      S.didascalia.textContent = t('Dal Sole alla Galassia', 'From the Sun to the Galaxy') + ' · ' + t('lato ', 'side ') + distanzaTesto(L) + ' · ' + t('scala logaritmica continua, posizioni vere', 'continuous logarithmic scale, true positions');
      S.sporca = true; S.avvia();
    }
    stile();
    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); dx.appendChild(attesa);
    if (!L3) { attesa.textContent = t('Il motore 3D non è disponibile in questa pagina.', 'The 3D engine is not available on this page.'); return; }
    L3.stile(); L3.caricaThree().then(function () {
      attesa.remove(); S = new L3.Scena(dx, 0.85); dx.insertBefore(S.box, dx.firstChild); T = globale.THREE; S.ren.setClearColor(0x02050a, 1); S.cinema({ forza: 1.0, soglia: 0.45 });
      if (getComputedStyle(S.box).position === 'static') S.box.style.position = 'relative'; S.box.appendChild(cap);
      setTimeout(function () {
        costruisci();
        S.ogniFotogramma(function (dt) {
          var vivo = false;
          if (viaggio) { if (viaggio.t0 == null) viaggio.t0 = 0; viaggio.t0 += dt; var u = Math.min(1, viaggio.t0 / 26), e = u * u * (3 - 2 * u); L = Math.pow(10, viaggio.da + (viaggio.a - viaggio.da) * e); aggiorna(); if (u >= 1) viaggio = null; vivo = true; }
          if (!ferma && flusso && L < 3000) { flusso.muovi(dt); vivo = true; }
          return vivo;
        });
      }, 0);
    }).catch(function (e) { attesa.textContent = '⚠ ' + e.message; });
  }
  F.schedeExtra = F.schedeExtra || {};
  F.schedeExtra.viaggioGalassia = scheda;
  /* ═══ TUTTO INSIEME (composizione non in scala, v255) ═════════════════════════════════════════════════════════════
     Come nel fotogramma di riferimento dell'autore: pianeti, eliosfera, bolle di Fermi ed eROSITA e disco della Galassia
     visibili insieme. Non è possibile in scala (dal Sole a Nettuno ci sono 30 UA, alle bolle 10⁹): ogni distanza dal Sole
     è ridotta con d = 2,2·log₁₀(1 + r/0,3 UA), e le bolle galattiche, che stanno al centro della Galassia, sono messe
     attorno al Sole. Lo dice la figura. Restano veri: le posizioni dei pianeti di oggi (Keplero), la forma asimmetrica
     dell'eliosfera, l'inclinazione di 60,2° fra il piano dell'eclittica e quello della Galassia, il verso della rotazione. */
  function schedaInsieme(div) {
    var G = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), dx = F.el('div', { style: 'min-width:0' }); G.appendChild(pan); G.appendChild(dx); div.appendChild(G);
    var ferma = globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches, S = null, T = null, L3 = globale.BSILab3D, st = null, livello = qualitaAuto();
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: '<span style="display:inline-block;font:800 10px/1 system-ui;letter-spacing:.06em;color:#04121c;background:#ffd24a;border-radius:5px;padding:3px 6px;margin-right:6px">NON IN SCALA</span>' +
      t('Una composizione per vedere tutto insieme: le distanze dal Sole sono compresse con una scala logaritmica (d = 2,2·log₁₀(1 + r/0,3 UA)) e le bolle di Fermi ed eROSITA, che in realtà stanno al centro della Galassia a 26 000 anni luce, sono disegnate attorno al Sole. Veri: i pianeti dove sono oggi, la forma asimmetrica dell\'eliosfera, l\'eclittica inclinata di 60,2° sul piano della Galassia. Per le distanze vere: la scheda «Dal Sole alla Galassia».',
        'A composition to see everything together: distances from the Sun are compressed with a logarithmic scale (d = 2.2·log₁₀(1 + r/0.3 AU)) and the Fermi and eROSITA bubbles, which really sit at the Galactic centre 26,000 light years away, are drawn around the Sun. True: the planets where they are today, the asymmetric heliosphere, the ecliptic tilted 60.2° to the Galactic plane. For true distances: the «From the Sun to the Galaxy» tab.') }));
    F.scelta(pan, ['Qualità', 'Quality'], [['2', t('massima', 'maximum')], ['1', t('normale', 'normal')], ['0', t('leggera', 'light')]], String(livello), function (v) { livello = +v; if (S) costruisci(); });
    function d(r) { return 2.2 * Math.log10(1 + r / 0.3); }
    function vetro(col, op) { return new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(col) }, o: { value: op } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }', fragmentShader: 'uniform vec3 c; uniform float o; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(c*(0.22 + 1.6*f), o*(0.25 + 1.3*f)); }' }); }
    function costruisci() {
      var E = F.calcolo.eliosfera, rnd = mulberry(77), Q = livello;
      S.pulisci(); var gr = new T.Group(); S.aggiungi(gr);
      /* il riferimento della scena è il piano della Galassia (orizzontale); l'eclittica si inclina come in cielo */
      var qEcl = new T.Quaternion().setFromUnitVectors(new T.Vector3(NGP[0], NGP[1], NGP[2]), new T.Vector3(0, 0, 1)), ecl = new T.Group(); ecl.quaternion.copy(qEcl); gr.add(ecl);
      function lab(txt, col, x, y, z, h, gruppo) { var e = L3.testo3d(T, txt, col, h || 0.32); e.position.set(x, y, z); (gruppo || gr).add(e); return e; }
      /* il Sole e i pianeti (nell'eclittica) */
      var sole = new T.Mesh(new T.SphereGeometry(0.22, 32, 24), new T.MeshBasicMaterial({ color: 0xffd27a })); ecl.add(sole); if (globale.BSIMondi) globale.BSIMondi.vestiSole(T, sole, 0.22);
      var oggi = Date.now(), pianeti = [];
      PIANETI.forEach(function (P, ip) {
        var orb = []; for (var k = 0; k <= 160; k++) { var f = 2 * PI * k / 160, E2 = f, xv = P[2] * (Math.cos(E2) - P[3]), yv = P[2] * Math.sqrt(1 - P[3] * P[3]) * Math.sin(E2), w = P[6] * RAD, x = xv * Math.cos(w) - yv * Math.sin(w), y = xv * Math.sin(w) + yv * Math.cos(w), r = Math.hypot(x, y), sc = d(r) / r; orb.push(new T.Vector3(x * sc, y * sc, 0)); }
        ecl.add(new T.Line(new T.BufferGeometry().setFromPoints(orb), new T.LineBasicMaterial({ color: 0x9fb3c8, transparent: true, opacity: 0.45 })));
        var m = new T.Mesh(new T.SphereGeometry(0.05 + 0.025 * Math.min(4, P[2] / 2), 16, 12), new T.MeshStandardMaterial({ color: P[8], roughness: 0.6, emissive: P[8], emissiveIntensity: 0.25 })); ecl.add(m); if (globale.BSIMondi) globale.BSIMondi.vesti(T, m, P[0].toLowerCase(), 0.05 + 0.025 * Math.min(4, P[2] / 2));
        var et = lab(t(P[0], P[1]), '#dfe9f5', 0, 0, 0, 0.3, ecl); pianeti.push({ i: ip, m: m, et: et });
      });
      function posPianeti(data) { pianeti.forEach(function (q) { var p = pianeta(q.i, data), r = Math.hypot(p.x, p.y), sc = d(r) / r; q.m.position.set(p.x * sc, p.y * sc, 0); q.et.position.set(p.x * sc, p.y * sc, 0.2); }); }
      posPianeti(oggi);
      /* l'eliosfera asimmetrica, mappata direzione per direzione */
      var n = E.versore(E.NASO.lon, E.NASO.lat), NA = 46, NB = 46;
      function guscio(fr, col, op, nome) {
        var e1 = n, e2 = norm(vx(Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1)), e3 = vx(e1, e2), pos = [], idx = [];
        for (var i = 0; i <= NA; i++) { var al = 160 * i / NA, ca = Math.cos(al * RAD), sa = Math.sin(al * RAD); for (var j = 0; j <= NB; j++) { var b = 2 * PI * j / NB, dd = [e1[0] * ca + (e2[0] * Math.cos(b) + e3[0] * Math.sin(b)) * sa, e1[1] * ca + (e2[1] * Math.cos(b) + e3[1] * Math.sin(b)) * sa, e1[2] * ca + (e2[2] * Math.cos(b) + e3[2] * Math.sin(b)) * sa], r = d(Math.min(fr(dd), 2000)); pos.push(dd[0] * r, dd[1] * r, dd[2] * r); } }
        for (var a2 = 0; a2 < NA; a2++) for (var b2 = 0; b2 < NB; b2++) { var p0 = a2 * (NB + 1) + b2, p1 = p0 + NB + 1; idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); var m = new T.Mesh(g, vetro(col, op)); m.name = nome; ecl.add(m); return m;
      }
      guscio(function (dd) { return E.shockDir(dd); }, 0xffa64a, 0.12, 'shock');
      guscio(function (dd) { return E.eliopausaDir(dd); }, 0x4a9dff, 0.22, 'eliopausa');
      guscio(function (dd) { return E.eliopausaDir(dd) * 1.35; }, 0xd46cff, 0.08, 'idrogeno');
      guscio(function (dd) { return E.eliopausaDir(dd) * 1.9; }, 0x7affc8, 0.06, 'prua');
      var rT = d(E.shockDir([0, 0, 1])), rH = d(E.eliopausaDir([0, 0, -1]));
      lab(t('shock di terminazione', 'termination shock'), '#ffc08a', 0, 0, rT * 0.98, 0.34, ecl); lab(t('eliopausa', 'heliopause'), '#9cc8ff', 0, 0, -rH * 1.02, 0.34, ecl);
      lab(t('muro di idrogeno', 'hydrogen wall'), '#e2a8ff', n[0] * d(E.eliopausaDir(n) * 1.35), n[1] * d(E.eliopausaDir(n) * 1.35), n[2] * d(E.eliopausaDir(n) * 1.35) + 0.4, 0.3, ecl);
      lab(t('onda di prua', 'bow wave'), '#9fffd8', n[0] * d(E.eliopausaDir(n) * 1.9), n[1] * d(E.eliopausaDir(n) * 1.9), n[2] * d(E.eliopausaDir(n) * 1.9) - 0.4, 0.3, ecl);
      /* il vento solare: particelle gialle che escono e, dopo lo shock, piegano verso la coda (flusso di Rankine, mappato) */
      var NV = [500, 1100, 2200][Q], vp = new Float32Array(NV * 3), vstato = [], R0 = E.modelloAsimmetrico().R0;
      function nasce(i) { var u = 2 * rnd() - 1, ph = 2 * PI * rnd(), sq = Math.sqrt(1 - u * u), r = 2 + rnd() * 20; vstato[i] = [r * sq * Math.cos(ph), r * sq * Math.sin(ph), r * u]; }
      for (var iv = 0; iv < NV; iv++) { nasce(iv); for (var z = 0; z < Math.floor(rnd() * 120); z++) muovi(iv, 3); }
      function muovi(i, dt) { var p = vstato[i], v = campoFlusso(p, n, R0, 26), vv = Math.hypot(v[0], v[1], v[2]) || 1, h = Math.min(dt, 4 / vv); p[0] += v[0] * h; p[1] += v[1] * h; p[2] += v[2] * h; if (Math.hypot(p[0], p[1], p[2]) > 700) nasce(i); }
      function mappaV() { for (var i = 0; i < NV; i++) { var p = vstato[i], r = Math.hypot(p[0], p[1], p[2]) || 1, sc = d(r) / r; vp[i * 3] = p[0] * sc; vp[i * 3 + 1] = p[1] * sc; vp[i * 3 + 2] = p[2] * sc; } gV.attributes.position.needsUpdate = true; }
      var gV = new T.BufferGeometry(); gV.setAttribute('position', new T.BufferAttribute(vp, 3)); ecl.add(new T.Points(gV, new T.PointsMaterial({ size: 0.05, map: luce(), color: 0xffd36a, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending }))); mappaV();
      /* le bolle (attorno al Sole in questa composizione), verticali rispetto al disco della Galassia */
      function lobo(h, w, col, op, su) { var m = new T.Mesh(new T.SphereGeometry(1, 64, 48), vetro(col, op)); m.scale.set(w, w, h / 2); m.position.set(0, 0, su * h / 2); gr.add(m); return m; }
      [1, -1].forEach(function (su) { lobo(11.5, 3.6, 0xe0484a, 0.16, su); lobo(16, 5.0, 0x2fb07a, 0.10, su); });
      var NR = [900, 2000, 4000][Q], rp = []; for (var i3 = 0; i3 < NR; i3++) { var su2 = rnd() < 0.5 ? 1 : -1, u3 = rnd(), th = 2 * PI * rnd(), zz = su2 * (0.3 + 10.8 * Math.sqrt(rnd())), largo = 3.6 * Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(zz) - 5.75) / 5.75, 2))) * Math.sqrt(u3); rp.push(largo * Math.cos(th), largo * Math.sin(th), zz); }
      var gR = new T.BufferGeometry(); gR.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); gr.add(new T.Points(gR, new T.PointsMaterial({ size: 0.06, map: luce(), color: 0xff4d4d, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending })));
      lab(t('bolla di Fermi (raggi γ)', 'Fermi bubble (γ rays)'), '#ff9a9a', 3.4, 0, 9.5, 0.6); lab(t('bolla di eROSITA (raggi X)', 'eROSITA bubble (X rays)'), '#8fffc8', -4.8, 0, 13.2, 0.6);
      /* il disco della Galassia: bracci a spirale di particelle attorno */
      var NG = [6000, 14000, 30000][Q], gp = [], gc = [], kp = Math.tan(12 * RAD);
      for (var i4 = 0; i4 < NG; i4++) { var br = Math.floor(rnd() * 4), rr = 7 + 13 * Math.pow(rnd(), 0.8), an = br * PI / 2 + Math.log(rr / 7) / kp + gauss() * 0.18, zz2 = gauss() * 0.18; gp.push(rr * Math.cos(an), rr * Math.sin(an), zz2); var f2 = 0.55 + 0.45 * rnd(); gc.push(0.8 * f2, 0.86 * f2, 1 * f2); }
      function gauss() { var u = Math.max(1e-9, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); }
      var gG = new T.BufferGeometry(); gG.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gG.setAttribute('color', new T.Float32BufferAttribute(gc, 3)); var disco = new T.Points(gG, new T.PointsMaterial({ size: 0.16, map: luce(), vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: T.AdditiveBlending })); gr.add(disco);
      lab(t('disco della Via Lattea', 'Milky Way disc'), '#cfe3f7', 18, 3, 1.2, 0.7);
      /* le orbite delle Voyager, sottili */
      ['v1', 'v2'].forEach(function (k) { var sd = E.SONDE[k], dd = E.versore(sd.lon, sd.lat), R = E.distanza(k, annoDecimale(oggi)), pts = []; for (var i5 = 0; i5 <= 60; i5++) { var r5 = R * i5 / 60, q5 = d(r5); pts.push(new T.Vector3(dd[0] * q5, dd[1] * q5, dd[2] * q5)); } ecl.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: parseInt(sd.col.slice(1), 16), transparent: true, opacity: 0.9 }))); var ql = d(R); lab(sd.nome, sd.col, dd[0] * ql, dd[1] * ql, dd[2] * ql + 0.25, 0.3, ecl); });
      st = { posPianeti: posPianeti, muovi: function (dt) { for (var i = 0; i < NV; i++) muovi(i, dt * 25); mappaV(); disco.rotation.z -= dt * 0.01; }, giorni: 0 };
      S.inquadra(42, -0.9, 1.42); S.gira = !ferma;
      S.didascalia.textContent = t('Tutto insieme · NON IN SCALA: distanze compresse in logaritmo, bolle galattiche attorno al Sole', 'All together · NOT TO SCALE: distances log-compressed, galactic bubbles around the Sun');
    }
    var LUCE = null;
    function luce() { if (LUCE) return LUCE; var c = globale.document.createElement('canvas'); c.width = c.height = 64; var q = c.getContext('2d'), g2 = q.createRadialGradient(32, 32, 0, 32, 32, 32); g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.3, 'rgba(255,255,255,.45)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g2; q.fillRect(0, 0, 64, 64); LUCE = new T.CanvasTexture(c); return LUCE; }
    function vx(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); dx.appendChild(attesa);
    if (!L3) { attesa.textContent = t('Il motore 3D non è disponibile in questa pagina.', 'The 3D engine is not available on this page.'); return; }
    L3.stile(); L3.caricaThree().then(function () {
      attesa.remove(); S = new L3.Scena(dx, 1.0); dx.insertBefore(S.box, dx.firstChild); T = globale.THREE; S.ren.setClearColor(0x020309, 1); S.cinema({ forza: 0.9, soglia: 0.45 });
      setTimeout(function () { costruisci(); S.ogniFotogramma(function (dt) { if (ferma || !st) return false; st.giorni += dt * 20; st.posPianeti(Date.now() + st.giorni * 864e5); st.muovi(dt); return true; }); }, 0);
    }).catch(function (e) { attesa.textContent = '⚠ ' + e.message; });
  }
  F.schedeExtra.insiemeGalassia = schedaInsieme;

})(typeof window !== 'undefined' ? window : globalThis);
