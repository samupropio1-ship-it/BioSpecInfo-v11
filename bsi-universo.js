/* ═══════════════════════════════════════════════════════════════════════════
   bsi-universo.js — 🌌 Universo vivo: tutta l'app in una nube che cambia forma
   BioSpecInfo · © Samuele Pio Provenzano

   CHE COSA E' VERO E CHE COSA E' DISEGNO
   · Vero: ogni gruppo di particelle è UNA sezione dell'app, letta dalla barra
     di navigazione; il colore è la sua categoria; un tocco sull'etichetta apre
     quella sezione. I conteggi sono contati, non scritti.
   · Vero: il DNA ha le proporzioni della forma B (raggio 1 nm, passo 3,57 nm,
     10,5 coppie per giro, solchi diseguali); l'orbitale 3d_z² è campionato da
     |ψ|² dell'idrogeno; il fullerene ha i 60 vertici e i 90 spigoli del C₆₀;
     il disco del buco nero comincia all'ultima orbita stabile (3 r_s) e l'anello
     sottile è la sfera dei fotoni (1,5 r_s).
   · Disegno: il cervello e la galassia sono forme stilizzate, e la posizione di
     una sezione nella forma non significa niente (è solo una ripartizione dello
     spazio in zone vicine per categoria).
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica, D = globale.document;
  if (!F) return;
  var t = F.t, tt = F.tt, PI = Math.PI, ID = 'suniverso';

  /* ═══ 1. LE FORME (z in alto, raggio circa 1,6) ═══════════════════════════ */
  function seme(s) { var a = s >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * PI * r()); }
  function verso(r) { var z = 2 * r() - 1, a = 2 * PI * r(), s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z]; }
  var PHI = (1 + Math.sqrt(5)) / 2;
  /** i 60 vertici dell'icosaedro troncato, spigolo 2 */
  function fullerene() {
    var v = [], base = [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, PHI * PHI * PHI]];
    base.forEach(function (b) { for (var s = 0; s < 8; s++) { var p = [b[0] * (s & 1 ? -1 : 1), b[1] * (s & 2 ? -1 : 1), b[2] * (s & 4 ? -1 : 1)]; for (var k = 0; k < 3; k++) { var q = [p[k], p[(k + 1) % 3], p[(k + 2) % 3]]; if (!v.some(function (w) { return Math.abs(w[0] - q[0]) + Math.abs(w[1] - q[1]) + Math.abs(w[2] - q[2]) < 1e-6; })) v.push(q); } } });
    var e = []; for (var i = 0; i < v.length; i++) for (var j = i + 1; j < v.length; j++) if (Math.abs(Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]) - 2) < 1e-6) e.push([i, j]);
    return { v: v, e: e };
  }
  var C60 = null;
  var FORME = [
    { id: 'cervello', nome: ['🧠 Cervello', '🧠 Brain'], nota: ['Forma stilizzata: due emisferi con le circonvoluzioni, cervelletto e tronco.', 'Stylised shape: two folded hemispheres, cerebellum and brainstem.'], p: function (r) {
      var u = r(); if (u < 0.1) { var c = verso(r), st = 1 + 0.05 * Math.sin(c[2] * 26); return [-0.98 + 0.42 * c[0] * st, 0.62 * c[1] * st, -0.62 + 0.3 * c[2] * st]; }
      if (u < 0.13) { var a = 2 * PI * r(), h = r(); return [-0.5 - 0.22 * h + 0.13 * Math.cos(a), 0.13 * Math.sin(a), -0.55 - 0.75 * h]; }
      for (var g = 0; g < 30; g++) { var d = verso(r), x = d[0], y = d[1], z = d[2], pieghe = Math.abs(Math.sin(7 * x + 3 * Math.sin(5 * z + 2 * y)) * Math.cos(6 * z + 2.5 * Math.sin(6 * x)) ); if (r() > 0.18 + 0.95 * pieghe) continue; var R = (1 + 0.1 * pieghe) * (1 - 0.2 * Math.exp(-y * y / 0.012)); if (z < -0.25) R *= 1 - 0.28 * (-z - 0.25); return [1.5 * x * R, 1.12 * y * R + (y > 0 ? 0.05 : -0.05), 1.05 * z * R + 0.08]; } return [0, 0, 1]; } },
    { id: 'dna', nome: ['🧬 DNA', '🧬 DNA'], nota: ['Forma B: raggio 1 nm, passo 3,57 nm, 10,5 coppie di basi per giro, solco maggiore e minore diseguali.', 'B-form: radius 1 nm, pitch 3.57 nm, 10.5 base pairs per turn, unequal major and minor grooves.'], p: function (r) {
      var sc = 0.42, giri = 2.4, L = 3.57 * giri, u = r(), s = (r() - 0.5) * L, off = 2.4, a, k; if (u < 0.62) { a = 2 * PI * s / 3.57 + (r() < 0.5 ? 0 : off); return [s * sc, (Math.cos(a) + 0.05 * gauss(r)) * sc, (Math.sin(a) + 0.05 * gauss(r)) * sc]; }
      var bp = Math.round(s / 0.34) * 0.34; a = 2 * PI * bp / 3.57; k = r(); return [bp * sc + 0.012 * gauss(r), (Math.cos(a) * (1 - k) + Math.cos(a + off) * k) * sc, (Math.sin(a) * (1 - k) + Math.sin(a + off) * k) * sc]; } },
    { id: 'galassia', nome: ['🌀 Galassia', '🌀 Galaxy'], nota: ['Spirale logaritmica a due bracci (inclinazione 14°), disco esponenziale e rigonfiamento centrale.', 'Two-armed logarithmic spiral (14° pitch), exponential disc and central bulge.'], p: function (r) {
      if (r() < 0.2) { var b = 0.17 * Math.abs(gauss(r)), d = verso(r); return [b * d[0] * 1.3, b * d[1] * 1.3, b * d[2]]; } var R; do { R = -0.55 * Math.log(1 - r()); } while (R > 1.75 || R < 0.12); var a = Math.log(R / 0.12) / Math.tan(14 * PI / 180) + (r() < 0.5 ? 0 : PI) + (r() < 0.75 ? 0.22 : 1.1) * gauss(r); return [R * Math.cos(a), R * Math.sin(a), 0.035 * gauss(r)]; } },
    { id: 'buco', nome: ['🕳️ Buco nero', '🕳️ Black hole'], nota: ['Disco dall\'ultima orbita circolare stabile (3 r_s) in fuori; il guscio sottile è la sfera dei fotoni (1,5 r_s). La deflessione della luce non è calcolata qui: è nella sezione Buchi neri.', 'Disc from the innermost stable circular orbit (3 r_s) outwards; the thin shell is the photon sphere (1.5 r_s). Light bending is not computed here: see the Black holes section.'], p: function (r) {
      var rs = 0.17; if (r() < 0.1) { var d = verso(r); return [d[0] * 1.5 * rs, d[1] * 1.5 * rs, d[2] * 1.5 * rs]; } var x = 3 * rs * Math.pow(1 - r() * 0.72, -1.0), a = 2 * PI * r(); x = Math.min(x, 1.75); return [x * Math.cos(a), x * Math.sin(a), 0.02 * x * gauss(r)]; } },
    { id: 'c60', nome: ['⚽ Fullerene C₆₀', '⚽ C₆₀ fullerene'], nota: ['60 atomi di carbonio e 90 legami: 12 pentagoni e 20 esagoni.', '60 carbon atoms and 90 bonds: 12 pentagons and 20 hexagons.'], p: function (r) {
      C60 = C60 || fullerene(); var s = 1.4 / Math.hypot(1, 3 * PHI), d = verso(r), a; if (r() < 0.45) { a = C60.v[Math.floor(r() * 60)]; var q = 0.085; return [a[0] * s + q * d[0], a[1] * s + q * d[1], a[2] * s + q * d[2]]; } var e = C60.e[Math.floor(r() * C60.e.length)], k = r(), b = C60.v[e[1]]; a = C60.v[e[0]]; q = 0.018; return [(a[0] * (1 - k) + b[0] * k) * s + q * d[0], (a[1] * (1 - k) + b[1] * k) * s + q * d[1], (a[2] * (1 - k) + b[2] * k) * s + q * d[2]]; } },
    { id: 'orbitale', nome: ['⚛️ Orbitale 3d', '⚛️ 3d orbital'], nota: ['Punti estratti da |ψ|² dell\'orbitale 3d_z² dell\'idrogeno: due lobi e un anello, con i coni nodali a 54,7°.', 'Points drawn from |ψ|² of the hydrogen 3d_z² orbital: two lobes and a ring, with nodal cones at 54.7°.'], p: function (r) {
      /* r²R² ∝ r⁶e^(−2r/3): gamma(7) con scala 1,5 a₀; parte angolare (3cos²θ−1)² per rigetto */
      var s = 0, z; for (var i = 0; i < 7; i++) s -= Math.log(1 - r()); s *= 1.5; do { z = 2 * r() - 1; } while (r() * 4 > Math.pow(3 * z * z - 1, 2)); var a = 2 * PI * r(), k = s * 0.095, q = Math.sqrt(1 - z * z); return [k * q * Math.cos(a), k * q * Math.sin(a), k * z]; } },
    { id: 'sfera', nome: ['🌐 Mondo', '🌐 World'], nota: ['Una sfera: ogni sezione è una regione, come un paese su un mappamondo.', 'A sphere: every section is a region, like a country on a globe.'], p: function (r) { var d = verso(r), R = 1.32 + 0.012 * gauss(r); return [d[0] * R, d[1] * R, d[2] * R]; } }
  ];

  /** divide i punti in `pesi.length` gruppi compatti (bisezione lungo l'asse più lungo). Ritorna i punti riordinati e i limiti dei gruppi. */
  function ripartisci(pt, pesi) {
    var tot = pesi.reduce(function (a, b) { return a + b; }, 0), lim = [0], ac = 0, n = pt.length; pesi.forEach(function (p) { ac += p; lim.push(Math.round(n * ac / tot)); });
    (function taglia(a, b) {
      if (b - a < 2) return; var i0 = lim[a], i1 = lim[b], mn = [9, 9, 9], mx = [-9, -9, -9], k, i; for (i = i0; i < i1; i++) for (k = 0; k < 3; k++) { if (pt[i][k] < mn[k]) mn[k] = pt[i][k]; if (pt[i][k] > mx[k]) mx[k] = pt[i][k]; }
      var as = 0; for (k = 1; k < 3; k++) if (mx[k] - mn[k] > mx[as] - mn[as]) as = k; var f = pt.slice(i0, i1).sort(function (x, y) { return x[as] - y[as]; }); for (i = 0; i < f.length; i++) pt[i0 + i] = f[i]; var m = (a + b) >> 1; taglia(a, m); taglia(m, b);
    })(0, pesi.length);
    return lim;
  }
  function genera(forma, n, pesi) { var r = seme(20240 + forma.id.length * 97), pt = [], i; for (i = 0; i < n; i++) pt.push(forma.p(r)); var lim = ripartisci(pt, pesi), a = new Float32Array(n * 3), c = []; for (i = 0; i < n; i++) { a[3 * i] = pt[i][0]; a[3 * i + 1] = pt[i][1]; a[3 * i + 2] = pt[i][2]; } for (i = 0; i < pesi.length; i++) { /* l'ancora dell'etichetta è un punto vero del gruppo, il più vicino al suo centro */ var s = [0, 0, 0], k, m = lim[i + 1] - lim[i] || 1, b = 1e9, q = pt[lim[i]] || [0, 0, 0]; for (k = lim[i]; k < lim[i + 1]; k++) { s[0] += pt[k][0]; s[1] += pt[k][1]; s[2] += pt[k][2]; } for (k = lim[i]; k < lim[i + 1]; k += 3) { var d = Math.hypot(pt[k][0] - s[0] / m, pt[k][1] - s[1] / m, pt[k][2] - s[2] / m); if (d < b) { b = d; q = pt[k]; } } c.push(q); } return { pos: a, centri: c, lim: lim }; }

  /* ═══ 2. LE SEZIONI VERE ══════════════════════════════════════════════════ */
  var COLORI = ['#5eead4', '#38bdf8', '#a78bfa', '#fbbf24', '#fb7185', '#34d399', '#f472b6', '#60a5fa', '#c084fc', '#facc15', '#fb923c', '#22d3ee'];
  function sezioni() {
    var tab = D.getElementById('navGroupTabs'), nomi = tab ? [].map.call(tab.children, function (b) { return b.textContent.trim(); }) : [], visti = {}, out = [], gruppi = [];
    [].forEach.call(D.querySelectorAll('.nav-group-panel'), function (p) { var k = +String(p.id).replace('navGroup', ''), g = { i: k, nome: nomi[k] || ('#' + k), n: 0, col: COLORI[k % COLORI.length] }; [].forEach.call(p.querySelectorAll('.nav-btn[data-s]'), function (b) { var id = b.getAttribute('data-s'); if (visti[id] || id === ID || !D.getElementById(id)) return; visti[id] = 1; g.n++; out.push({ id: id, nome: b.textContent.trim(), g: k, col: g.col }); }); if (g.n) gruppi.push(g); });
    return { voci: out, gruppi: gruppi };
  }
  function apri(id) { if (globale.BSISpectraLive && globale.BSISpectraLive.calcolo && globale.BSISpectraLive.calcolo.apriSezione) globale.BSISpectraLive.calcolo.apriSezione(id); else if (typeof globale.goSection === 'function') globale.goSection(id); }

  function stile() {
    if (D.getElementById('bsiUV-stile')) return; var s = D.createElement('style'); s.id = 'bsiUV-stile';
    s.textContent = '.bsiUV-palco{position:relative;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 45%,#0a1c3a,#02040a 70%);min-height:260px}.bsiUV-palco .bsi3d-box{margin:0}.bsiUV-et{position:absolute;left:0;top:0;transform:translate(-50%,-50%);z-index:4;max-width:44%;min-height:28px;border-radius:14px;border:1px solid rgba(255,255,255,.35);background:rgba(4,12,26,.78);color:#fff;font:600 11.5px/1.2 system-ui,sans-serif;padding:4px 9px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .35s}' +
      '.bsiUV-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.bsiUV-chips button{min-height:38px;border-radius:19px;border:1px solid #2a4a6e;background:#0a1b2e;color:#dce9f7;font:600 .8rem system-ui,sans-serif;padding:4px 12px;cursor:pointer}.bsiUV-chips button[aria-pressed="true"]{background:#14406b;border-color:#5eead4;color:#fff}.bsiUV-chips i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}' +
      '.bsiUV-cerca{width:100%;min-height:44px;border-radius:10px;border:1px solid #34506f;background:#0f172a;color:#f8fafc;padding:6px 12px;font:500 1rem system-ui,sans-serif;box-sizing:border-box}.bsiUV-num{color:#bcd3ea;font:500 .86rem/1.5 system-ui,sans-serif;margin:6px 0}.bsiUV-num b{color:#fff}';
    D.head.appendChild(s);
  }

  /* ═══ 3. LA SCENA ═════════════════════════════════════════════════════════ */
  var VERT = 'attribute vec3 b;attribute vec3 tinta;attribute vec2 dati;uniform float m,tempo,px,sel,gr,luce;varying vec3 vC;varying float vA;' +
    'void main(){float s=dati.y;float e=smoothstep(0.,1.,clamp(m*1.5-s*.5,0.,1.));vec3 p=mix(position,b,e);float v=sin(3.14159265*e);' +
    'vec3 q=p*2.1+vec3(s*6.28,tempo*.25,s*17.);p+=v*.55*vec3(sin(q.y+q.z),sin(q.z+q.x*1.3),sin(q.x+q.y*1.7));p+=.006*vec3(sin(tempo*1.3+s*40.),cos(tempo*1.1+s*60.),sin(tempo*.9+s*90.));' +
    'float id=dati.x;float acceso=1.;if(sel>=0.)acceso=abs(id-sel)<.5?2.6:.22;else if(gr>=0.)acceso=abs(floor(id/1000.)-gr)<.5?1.7:.16;' +
    'vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(px*(1.1+1.5*fract(s*7.3))*(acceso>2.?1.7:1.)/-mv.z,1.,9.);vC=tinta;vA=(.35+.4*fract(s*13.7))*(.8+.2*sin(tempo*2.+s*50.))*min(acceso,1.9)*luce;}';
  var FRAG = 'varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;float a=smoothstep(.5,.0,r);gl_FragColor=vec4(mix(vC,vec3(1.),a*a*.45),a*vA);}';
  /* quanta luce per punto (le forme fitte si sommano e diventano bianche) e da dove si guarda [θ o null = gira, φ] */
  var LUCE = { cervello: 0.8, dna: 0.5, galassia: 0.42, buco: 0.42, c60: 0.62, orbitale: 0.75, sfera: 0.75 };
  var VISTE = { cervello: [null, 1.2], dna: [-PI / 2, 1.35], galassia: [null, 0.95], buco: [null, 1.3], c60: [null, 1.25], orbitale: [null, 1.4], sfera: [null, 1.25] };
  function scheda(div) {
    stile();
    var S0 = sezioni(), voci = S0.voci.slice().sort(function (a, b) { return a.g - b.g; }), gruppi = S0.gruppi, fermo = false; try { fermo = !!(globale.matchMedia && globale.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    var st = { forma: 0, auto: !fermo, g: -1, sel: -1, cerca: '' }, piccolo = (globale.innerWidth || 400) < 700, N = piccolo ? 26000 : 60000, NE = piccolo ? 6 : 12;
    var palco = F.el('div', { 'class': 'bsiUV-palco' }), num = F.el('div', { 'class': 'bsiUV-num' }), forme = F.el('div', { 'class': 'bsiUV-chips', role: 'group', 'aria-label': t('Forma', 'Shape') }), cat = F.el('div', { 'class': 'bsiUV-chips', role: 'group', 'aria-label': t('Categoria', 'Category') }), nota = F.el('div', { 'class': 'bsiFX-nota', 'aria-live': 'polite' });
    var cerca = F.el('input', { 'class': 'bsiUV-cerca', type: 'search', placeholder: t('🔎 Cerca una sezione e falla brillare…', '🔎 Search a section and make it glow…'), 'aria-label': t('Cerca una sezione', 'Search a section') });
    div.appendChild(cerca); div.appendChild(palco); div.appendChild(forme); div.appendChild(nota); div.appendChild(cat); div.appendChild(num);
    var fd = globale.FARM_DATA; num.innerHTML = '<b>' + voci.length + '</b> ' + t('sezioni in', 'sections in') + ' <b>' + gruppi.length + '</b> ' + t('categorie', 'categories') + (fd && fd.length ? ' · <b>' + fd.length + '</b> ' + t('farmaci', 'drugs') : '') + '. ' + t('Ogni gruppo di particelle è una sezione: tocca un\'etichetta per aprirla, trascina per girare.', 'Each group of particles is a section: tap a label to open it, drag to rotate.');
    function premi(c, k) { [].forEach.call(c.children, function (b, i) { b.setAttribute('aria-pressed', String(i === k)); }); }
    FORME.forEach(function (f, i) { forme.appendChild(F.el('button', { type: 'button', testo: tt(f.nome), 'aria-pressed': String(i === 0), onclick: function () { st.auto = false; bA.setAttribute('aria-pressed', 'false'); vai(i); } })); });
    var bA = F.el('button', { type: 'button', testo: t('🔁 Trasformazione continua', '🔁 Continuous morphing'), 'aria-pressed': String(st.auto), onclick: function () { st.auto = !st.auto; prossimo = 0; bA.setAttribute('aria-pressed', String(st.auto)); if (S) S.avvia(); } }); forme.appendChild(bA);
    function catBott(nome, k, col) { var b = F.el('button', { type: 'button', 'aria-pressed': String(k === -1) }); if (col) b.appendChild(F.el('i', { style: 'background:' + col })); b.appendChild(D.createTextNode(nome)); b.onclick = function () { st.g = k; st.sel = -1; cerca.value = ''; premi(cat, [].indexOf.call(cat.children, b)); scegliEt(); if (S) S.avvia(); }; cat.appendChild(b); }
    catBott(t('Tutte', 'All'), -1); gruppi.forEach(function (g) { catBott(g.nome + ' (' + g.n + ')', g.i, g.col); });
    cerca.addEventListener('input', function () { var q = cerca.value.trim().toLowerCase(); st.sel = -1; if (q.length > 1) voci.some(function (v, i) { if (v.nome.toLowerCase().indexOf(q) >= 0) { st.sel = i; return true; } }); scegliEt(); if (S) S.avvia(); });
    var S = null, mat = null, geo = null, dati = {}, da = 0, a = 0, m = 1, prossimo = 0, et = [], girEt = 0, tEt = 0, v3 = null, pronta = false, guida = true;
    function forma(i) { return dati[i] || (dati[i] = genera(FORME[i], N, voci.map(function () { return 1; }))); }
    function vai(i) { premi(forme, i); bA.setAttribute('aria-pressed', String(st.auto)); nota.textContent = tt(FORME[i].nota); st.forma = i; guida = true; if (!pronta) return; /* si parte da dove si è: la forma di arrivo precedente diventa quella di partenza */ geo.attributes.position.array.set(forma(a).pos); geo.attributes.position.needsUpdate = true; geo.attributes.b.array.set(forma(i).pos); geo.attributes.b.needsUpdate = true; da = a; a = i; m = fermo ? 1 : 0; S.avvia(); }
    function scegliEt() {
      var L; if (st.sel >= 0) L = [st.sel]; else { L = []; voci.forEach(function (v, i) { if (st.g < 0 || v.g === st.g) L.push(i); }); if (L.length > NE) { var p = L.length / NE; var o = girEt % Math.ceil(p); L = L.filter(function (_, k) { return Math.floor(k / p) !== Math.floor((k - 1) / p) || k === 0; }).map(function (x) { var k = L.indexOf(x) + o; return L[Math.min(L.length - 1, k)]; }); } }
      et.forEach(function (e, k) { var i = L[k]; e.i = i == null ? -1 : i; if (i == null) { e.b.style.display = 'none'; return; } e.b.style.display = ''; e.b.textContent = voci[i].nome; e.b.style.borderColor = voci[i].col; e.b.setAttribute('aria-label', t('Apri: ', 'Open: ') + voci[i].nome); });
    }
    for (var k = 0; k < NE; k++) (function () { var e = { i: -1, b: F.el('button', { type: 'button', 'class': 'bsiUV-et' }) }; e.b.onclick = function () { if (e.i >= 0) apri(voci[e.i].id); }; palco.appendChild(e.b); et.push(e); })();
    nota.textContent = tt(FORME[0].nota); scegliEt();
    div._uv = { vai: vai, stato: st, voci: voci, pronta: function () { return pronta; }, etichette: function () { return et.filter(function (e) { return e.i >= 0; }).length; } };
    var L3 = globale.BSILab3D; if (!L3 || !L3.caricaThree) { palco.insertBefore(D.createTextNode(t('Il motore 3D non è disponibile: usa la ricerca e le etichette.', 'The 3D engine is not available: use search and labels.')), palco.firstChild); return; }
    if (L3.stile) L3.stile();
    L3.caricaThree().then(function () {
      var T = globale.THREE; S = new L3.Scena(palco, piccolo ? 1.05 : 0.58); palco.insertBefore(S.box, palco.firstChild); S.box.addEventListener('pointerdown', function () { guida = false; }); S.adatta(); div._scena = S;
      if (S.ren.setClearColor) S.ren.setClearColor(0x02040a, 1);
      var f0 = forma(0), tinta = new Float32Array(N * 3), dd = new Float32Array(N * 2), r = seme(7), c = new T.Color(), i, j; v3 = new T.Vector3();
      for (i = 0; i < voci.length; i++) { c.set(voci[i].col); for (j = f0.lim[i]; j < f0.lim[i + 1]; j++) { var l = 0.75 + 0.35 * r(); tinta[3 * j] = c.r * l; tinta[3 * j + 1] = c.g * l; tinta[3 * j + 2] = c.b * l; dd[2 * j] = i + 1000 * voci[i].g; dd[2 * j + 1] = r(); } }
      geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(f0.pos), 3)); geo.setAttribute('b', new T.BufferAttribute(new Float32Array(f0.pos), 3)); geo.setAttribute('tinta', new T.BufferAttribute(tinta, 3)); geo.setAttribute('dati', new T.BufferAttribute(dd, 2)); geo.boundingSphere = new T.Sphere(new T.Vector3(), 4);
      mat = new T.ShaderMaterial({ uniforms: { m: { value: 1 }, tempo: { value: 0 }, px: { value: 9 }, luce: { value: 1 }, sel: { value: -1 }, gr: { value: -1 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      S.aggiungi(new T.Points(geo, mat)); S.inquadra(piccolo ? 6.4 : 4.6, -0.9, 1.25); pronta = true; vai(0); m = 1;
      S.ogniFotogramma(function (dt) {
        if (!div.isConnected) return false; if (D.hidden) return true; dt = Math.min(dt || 0.016, 0.05);
        var u = mat.uniforms; u.tempo.value += fermo ? 0 : dt; if (m < 1) m = Math.min(1, m + dt / 2.6); u.m.value = m; u.px.value = (S.ren.domElement.height || 600) / 72; u.luce.value += ((LUCE[FORME[a].id] || 0.8) - u.luce.value) * Math.min(1, dt * 2); u.sel.value = st.sel < 0 ? -1 : st.sel + 1000 * voci[st.sel].g; u.gr.value = st.g;
        /* l'inquadratura accompagna la forma finché non la prende in mano chi guarda */
        if (guida && !fermo) { var o = VISTE[FORME[a].id] || VISTE.sfera, kk = Math.min(1, dt * 1.4); S.vista.ph += (o[1] - S.vista.ph) * kk; if (o[0] != null) { var df = o[0] + 0.45 * Math.sin(u.tempo.value * 0.35) - S.vista.th; df = Math.atan2(Math.sin(df), Math.cos(df)); S.vista.th += df * kk; } else S.vista.th += dt * 0.14; } else if (!fermo) S.vista.th += dt * 0.05;
        if (st.auto && m >= 1) { prossimo += dt; if (prossimo > 6.5) { prossimo = 0; vai((a + 1) % FORME.length); } }
        tEt += dt; if (tEt > 5.5 && st.sel < 0) { tEt = 0; girEt++; scegliEt(); }
        var W = S.box.clientWidth, H = S.ren.domElement.clientHeight, A = forma(da).centri, B = forma(a).centri, e = m * m * (3 - 2 * m), occ = [];
        et.forEach(function (x) { if (x.i < 0) return; var p = A[x.i], q = B[x.i]; v3.set(p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, p[2] + (q[2] - p[2]) * e).multiplyScalar(1.14).project(S.cam); var X = (v3.x + 1) / 2 * W, Y = (1 - v3.y) / 2 * H, w = Math.min(x.b.offsetWidth || 90, W * 0.44) / 2; X = Math.max(w + 4, Math.min(W - w - 4, X)); Y = Math.max(62, Math.min(H - 20, Y)); /* due etichette non si coprono */ function preso(y) { return y < 58 || y > H - 18 || occ.some(function (o) { return Math.abs(o[0] - X) < o[2] + w + 4 && Math.abs(o[1] - y) < 32; }); } var alt = [0, 33, -33, 50, -50].filter(function (d) { return !preso(Y + d); }), c1 = alt.length > 0; if (c1) { Y += alt[0]; occ.push([X, Y, w]); } x.b.style.pointerEvents = c1 ? '' : 'none'; x.b.tabIndex = c1 ? 0 : -1; x.b.style.transform = 'translate(-50%,-50%) translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px)'; x.b.style.opacity = !c1 ? 0 : m < 1 ? 0.35 : 1; });
        return !fermo || m < 1;
      });
      S.avvia();
    }).catch(function (e) { palco.insertBefore(D.createTextNode('⚠ ' + e.message), palco.firstChild); });
  }

  F.sezione(ID, {
    titolo: ['🌌 Universo vivo', '🌌 Living universe'],
    sotto: ['Tutte le sezioni dell\'app in una nube di particelle che diventa cervello, DNA, galassia, buco nero, fullerene e orbitale. Cerca, tocca, entra.', 'Every section of the app in a particle cloud that turns into a brain, DNA, a galaxy, a black hole, a fullerene and an orbital. Search, tap, enter.'],
    schede: [{ nome: ['🌌 La nube', '🌌 The cloud'], costruisci: scheda }]
  });
  globale.BSIUniverso = { FORME: FORME, genera: genera, ripartisci: ripartisci, fullerene: fullerene, sezioni: sezioni, seme: seme };
})(typeof window !== 'undefined' ? window : globalThis);
