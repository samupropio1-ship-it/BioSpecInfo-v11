/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-pilastri.js — 🏛️ i Pilastri della Creazione come volume di gas (v354)
   BioSpecInfo · © Samuele Pio Provenzano

   Non è un'immagine: è una nube di densità dentro un cubo. Ogni raggio la attraversa
   a passi, somma la luce emessa da zolfo, idrogeno e ossigeno e toglie quella assorbita
   dalla polvere. La forma dei pilastri è disegnata a mano sul modello di quella vera;
   l'illuminazione, gli strati ionizzati e l'ombra sono calcolati.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, C = g.BSICinema; if (!F || !C || !F.schede) return;
  var t = F.t, nu = C.nu, sc = C.sc, K = C.K, PC = 3.0857e18, AL = 9.4607e17, UL = 2.7; /* un'unità della scena in anni luce */

  /** raggio di Strömgren in parsec: Q fotoni ionizzanti al secondo, n protoni per cm³ (α_B = 2,6·10⁻¹³ cm³/s a 10⁴ K) */
  K.stromgren = function (Q, n) { return Math.cbrt(3 * Q / (4 * Math.PI * 2.6e-13 * n * n)) / PC; };
  /** massa dei pilastri (Soli) dopo t milioni di anni, con la perdita misurata da McLeod e altri 2015 */
  K.pilastriMassa = function (tm) { return Math.max(0, 200 - 70 * tm); };
  /** angolo in cielo (secondi d'arco) di una lunghezza in anni luce alla distanza d in parsec */
  K.angolo = function (al, d) { return al / 3.2616 / d * 206265; };

  var FR = [
    'uniform vec3 uLu; uniform float uF, uPo, uPal, uVel, uOi, uTaglio; uniform vec3 uYs[6];',
    'float tronco(vec3 p, vec3 a, vec3 b, float r0, float r1){ vec3 e = b - a; float h = clamp(dot(p - a, e)/dot(e, e), 0., 1.); return length(p - a - e*h) - mix(r0, r1, h); }',
    'float su(float a, float b, float k){ float h = clamp(.5 + .5*(b - a)/k, 0., 1.); return mix(b, a, h) - k*h*(1. - h); }',
    'float forma(vec3 p){ float fr = pow(uF, .4), fh = pow(uF, .2); vec3 q = p; q.x += .05*sin(p.z*4.1 + 1.); q.y += .05*sin(p.z*3.3);',
    '  float d = tronco(q, vec3(-.36, .06, -1.35), vec3(-.42, .0, -1.35 + 2.12*fh), .27*fr, .125*fr);',
    '  d = su(d, tronco(q, vec3(-.3, .02, -1.35 + 1.75*fh), vec3(-.18, -.06, -1.35 + 1.92*fh), .11*fr, .05*fr), .1);',
    '  d = su(d, tronco(q, vec3(.02, -.2, -1.35), vec3(.1, -.12, -1.35 + 1.62*fh), .23*fr, .085*fr), .13);',
    '  d = su(d, tronco(q, vec3(.42, .16, -1.4), vec3(.5, .22, -1.35 + 1.08*fh), .22*fr, .06*fr), .12);',
    '  return su(d, p.z + 1.2 + .3*(1. - uF), .28); }',
    /* x: distanza con le increspature; y: densità della polvere */
    'vec2 nube(vec3 p, float fine){ float d = forma(p); if (d > .5) return vec2(d, 0.); float n = fbm3(p*3.1 + vec3(0., 0., 1.7)); d += (n - .47)*.44; if (fine > .5 && d < .2) { float a = no3(vec3(p.xy*15., p.z*7.) + 3.*n), b = no3(vec3(p.xy*33., p.z*15.) + 2.*a); d += (abs(a*2. - 1.) - .5)*.060 + (b - .5)*.034 + (no3(p*71.) - .5)*.014; n += (a - .5)*.55 + (b - .5)*.3; } return vec2(d, smoothstep(.012, -.055, d)*(.45 + 1.3*max(n, .1))); }',
    'float ombra(vec3 p){ vec3 l = normalize(uLu - p); float s = 0., h = .045; for (int i = 0; i < 6; i++) { s += nube(p + l*h, 0.).y*h; h *= 1.72; } return s; }',
    'vec3 righe(float s, float h, float o){',
    /* tavolozza di Hubble: S→rosso, H→verde, O→blu; poi i colori veri delle tre righe (672, 656+486, 501 nm); poi l'infrarosso */
    '  if (uPal < .5) return vec3(1.35*s + .42*h, .72*h + .62*o + .12*s, .1*h + 1.05*o); if (uPal < 1.5) return s*vec3(1., .02, .0) + h*vec3(1., .10, .20) + o*vec3(.05, .95, .62); return (s*.8 + h*.9 + o*.25)*vec3(1., .74, .52); }',
    'void main(){ vec3 d = raggio(), lo = (vec3(-1.02, -1.02, -1.22) - uPos)/d, hi = (vec3(1.02, 1.02, 1.22) - uPos)/d, a = min(lo, hi), b = max(lo, hi); float t0 = max(max(a.x, a.y), max(a.z, 0.)), t1 = min(min(b.x, b.y), b.z);',
    '  vec3 col = vec3(0.), fondo = stelle(d, 46., .86) + stelle(d, 21., .93)*1.6 + vec3(.004, .006, .010); if (t1 <= t0) { gl_FragColor = vec4(fondo, 1.); return; }',
    '  float ds = (t1 - t0)/float(PASSI), s = t0 + ds*fract(dado(vUv*913.7) + uSeme), tr = 1.; vec3 trc = vec3(1.); float ts[6]; float lu[6];',
    '  for (int i = 0; i < 6; i++) { vec3 w = uYs[i] - uPos; float q = dot(w, d); vec3 e = w - q*d; float r = dot(e, e); vec2 pr = vec2(dot(e, uDe), dot(e, uSu)); ts[i] = q; lu[i] = exp(-r*9000.)*5. + exp(-r*900.)*.5 + .55*exp(-abs(pr.x*pr.y)*90000. - r*160.); }',
    '  vec3 ass = uPo*mix(vec3(17., 21., 26.), vec3(1.9, 2.3, 2.9), step(1.5, uPal));',
    '  for (int i = 0; i < PASSI; i++) { vec3 p = uPos + d*s; vec3 em = vec3(0.); vec2 n = vec2(1., 0.); float vivo = step(p.y, uTaglio*2.04 - 1.02);',
    '    if (vivo > .5) { n = nube(p, 1.); vec3 bo = 1.02 - abs(p/vec3(1., 1., 1.196)); float bordo = smoothstep(0., .22, min(bo.x, min(bo.y, bo.z)));',
    /* quanta luce ionizzante arriva qui: la polvere e il gas fra il punto e l'ammasso la fermano */
    '      vec3 vl = uLu - p; float J = exp(-ombra(p)*30.)*uOi*min(2.2, 3.1/dot(vl, vl)); float ra = max(n.x, 0.); float velo = fbm2(p*1.7 + vec3(3., 1., 0.));',
    '      float ga = exp(-ra/.11)*(1. - n.y*.75) + .33*uVel*smoothstep(.28, .8, velo)*bordo;',
    '      float so = exp(-ra/.022), hh = exp(-ra/.075) + .20*velo, ox = 1. - exp(-ra/.10); em = righe(so*1.25, hh*.62, ox*1.5*(.25 + velo*1.2))*ga*ga*J*1.25*(1. + 1.1*so*step(uPal, 1.5));',
    /* la polvere illuminata rimanda un po' di luce calda; quella in ombra resta scura */
    '      em += n.y*(vec3(.80, .40, .22)*J*.95 + vec3(.040, .019, .012))*(uPal > 1.5 ? .5 : 1.); n.y *= mix(1., bordo, .9); }',
    '    for (int k = 0; k < 6; k++) { if (ts[k] >= s - ds*.5 && ts[k] < s + ds*.5) col += trc*lu[k]*nero(4200. + 1800.*float(k)); }',
    '    col += trc*em*ds*2.; trc *= exp(-ass*n.y*ds); s += ds; if (trc.x < .012) break; }',
    '  gl_FragColor = vec4(col + trc*fondo, 1.); }'
  ].join('\n');
  /* stelle: tre avvolte nei pilastri, tre davanti o di lato */
  var ST = [[-0.42, -0.02, 0.62], [0.08, -0.13, 0.13], [0.49, 0.22, -0.36], [0.66, -0.5, 0.75], [-0.8, 0.42, 0.2], [0.3, 0.6, 0.98]];

  function costruisci(pan, dx, div) {
    var s = { eta: 0, polv: 1, oi: 1, pal: '0', taglio: 1, gira: true, Q: 49.7, n: 300 }, info, conti;
    C.nota(pan, t('Gira la nube con un dito, avvicinati con due. Il cubo ha lo spigolo di circa ' + nu(2.04 * UL, 1) + ' anni luce; le stelle giovani e caldissime dell’ammasso stanno in alto, fuori dal cubo.', 'Turn the cloud with one finger, zoom with two. The cube edge is about ' + nu(2.04 * UL, 1) + ' light years; the young, very hot stars of the cluster are above, outside the cube.'));
    var ctl = F.el('div'); pan.appendChild(ctl); info = C.nota(pan); info.setAttribute('aria-live', 'off'); conti = C.nota(pan);
    C.nota(pan, '<i>' + t('La forma è modellata a mano sulle immagini di Hubble e non è una ricostruzione dei dati; la profondità vera dei singoli pilastri è nota in parte. La perdita di massa è quella misurata, l’erosione nel tempo è un’estrapolazione a ritmo costante.', 'The shape is modelled by hand on the Hubble images and is not a reconstruction of the data; the true depth of the single pillars is only partly known. The mass loss is the measured one, the erosion over time is an extrapolation at constant rate.') + '</i>');
    return { tre: function (S, T) {
      var U = { uLu: { value: new T.Vector3(0.55, 0.95, 1.75) }, uF: { value: 1 }, uPo: { value: 1 }, uPal: { value: 0 }, uVel: { value: 1 }, uOi: { value: 1 }, uTaglio: { value: 1 }, uYs: { value: ST.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }) } };
      var Q = new C.Quadro(S, T, { frag: FR, uni: U, defines: { PASSI: 104 }, glow: 0.35, lim: [1.2, 9], passo: function (dt) { if (!s.gira) return false; S.vista.th += dt * 0.13; return true; } }); if (Q.lento) { s.gira = false; Q.mat.defines.PASSI = 34; } else if (Q.tel) Q.mat.defines.PASSI = 54;
      /* gli spigoli del cubo con le tacche ogni anno luce */
      var P = [], e = [1.02, 1.02, 1.22]; [0, 1, 2].forEach(function (a) { for (var i = 0; i < 4; i++) { var u = (a + 1) % 3, w = (a + 2) % 3, A = [], B = []; A[a] = -e[a]; B[a] = e[a]; A[u] = B[u] = (i & 1 ? 1 : -1) * e[u]; A[w] = B[w] = (i & 2 ? 1 : -1) * e[w]; var L = 0.16; [[A, 1], [B, -1]].forEach(function (z) { var q = z[0].slice(); q[a] += L * z[1]; P.push.apply(P, z[0]); P.push.apply(P, q); }); for (var x = -Math.floor(e[a] * UL); x <= e[a] * UL; x++) { var c = A.slice(), d = A.slice(); c[a] = d[a] = x / UL; d[u] *= 1.03; P.push.apply(P, c); P.push.apply(P, d); } } });
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); var cubo = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xbcd3ea, transparent: true, opacity: 0.4 })); S.aggiungi(cubo);
      S.didascalia.textContent = t('Pilastri della Creazione (M16): volume di gas e polvere calcolato raggio per raggio', 'Pillars of Creation (M16): volume of gas and dust computed ray by ray'); S.inquadra(4.6, -1.35, 1.47); div._q = Q; div._stato = s;
      function agg() {
        var m = K.pilastriMassa(s.eta); U.uF.value = Math.max(0.02, m / 200); U.uPo.value = s.polv; U.uPal.value = +s.pal; U.uOi.value = s.oi; U.uTaglio.value = s.taglio; Q.cambia();
        info.innerHTML = t('Fra ', 'In ') + '<b>' + nu(s.eta, 1) + '</b> ' + t('milioni di anni', 'million years') + ': ' + (m > 0 ? '<b>' + Math.round(m) + ' M☉</b> ' + t('di gas nei pilastri', 'of gas in the pillars') : t('i pilastri sono evaporati', 'the pillars have evaporated')) + '<br>' + t('Il pilastro più alto (circa 4 anni luce) in cielo misura ', 'The tallest pillar (about 4 light years) spans ') + '<b>' + nu(K.angolo(4, 1706) / 60, 1) + '′</b> ' + t('a 1706 parsec', 'on the sky at 1706 parsecs');
        var R = K.stromgren(Math.pow(10, s.Q), s.n); conti.innerHTML = '<b>' + t('La bolla ionizzata', 'The ionised bubble') + '</b>: R = ' + nu(R, 1) + ' pc = ' + nu(R * 3.2616, 1) + ' ' + t('anni luce', 'light years');
      }
      F.scelta(ctl, ['Colori', 'Colours'], [['0', t('Hubble: zolfo, idrogeno, ossigeno', 'Hubble: sulphur, hydrogen, oxygen')], ['1', t('come li vedrebbe l’occhio', 'as the eye would see them')], ['2', t('infrarosso: la polvere diventa trasparente', 'infrared: dust turns transparent')]], s.pal, function (v) { s.pal = v; agg(); });
      F.cursore(ctl, ['Il futuro (milioni di anni)', 'The future (million years)'], 0, 3, 0.1, 0, function (v) { s.eta = v; agg(); });
      F.cursore(ctl, ['Luce ultravioletta dell’ammasso', 'Ultraviolet light from the cluster'], 0, 2.5, 0.1, 1, function (v) { s.oi = v; agg(); });
      F.cursore(ctl, ['Polvere', 'Dust'], 0.05, 2, 0.05, 1, function (v) { s.polv = v; agg(); });
      F.cursore(ctl, ['Taglia il cubo', 'Slice the cube'], 0.15, 1, 0.01, 1, function (v) { s.taglio = v; agg(); });
      F.cursore(ctl, ['Fotoni ionizzanti al secondo (log₁₀)', 'Ionising photons per second (log₁₀)'], 47, 51, 0.1, s.Q, function (v) { s.Q = v; agg(); });
      F.cursore(ctl, ['Densità del gas attorno (per cm³)', 'Density of the gas around (per cm³)'], 10, 3000, 10, s.n, function (v) { s.n = v; agg(); });
      C.casella(ctl, ['La nube gira', 'The cloud turns'], s.gira, function (v) { s.gira = v; S.avvia(); }); C.casella(ctl, ['Cubo con le tacche (un anno luce)', 'Cube with ticks (one light year)'], true, function (v) { cubo.visible = v; Q.cambia(); }); agg();
    }, s: s };
  }
  function tutto(pan, dx, div) {
    var r = costruisci(pan, dx, div); setTimeout(function () { C.studio(div, {
      testo: [['I pilastri sono dita di gas freddo e polvere nella nebulosa Aquila (M16), a circa 1700 parsec da noi. Poco lontano, l’ammasso NGC 6611 emette ultravioletto capace di strappare gli elettroni agli atomi. La luce consuma la nube dove il gas è rado; dove c’è un grumo più denso, il grumo fa ombra e dietro di sé protegge una colonna. Per questo le punte sono tutte rivolte verso le stelle.', 'The pillars are fingers of cold gas and dust in the Eagle Nebula (M16), about 1700 parsecs from us. Nearby, the cluster NGC 6611 emits ultraviolet light that can strip electrons from atoms. The light wears the cloud away where gas is thin; a denser clump casts a shadow and shelters a column behind it. That is why the tips all point at the stars.'],
        ['Sulla pelle dei pilastri il gas si scalda, diventa ionizzato e soffia via: è la fotoevaporazione. Le righe si formano a strati: lo zolfo [S II] proprio sul bordo, l’idrogeno Hα poco più fuori, l’ossigeno [O III] dove la luce è più dura. I colori famosi sono una scelta: a ogni riga è assegnato un colore. A occhio domina il rosso dell’idrogeno.', 'On the skin of the pillars gas heats up, becomes ionised and blows away: this is photoevaporation. The lines form in layers: sulphur [S II] right at the edge, hydrogen Hα slightly farther out, oxygen [O III] where the light is harder. The famous colours are a choice: each line is assigned a colour. To the eye, hydrogen red dominates.'],
        ['Con lo strumento MUSE si è misurata una perdita di circa 70 masse solari per milione di anni; con circa 200 masse solari di gas restano circa 3 milioni di anni di vita. Nell’infrarosso la polvere assorbe circa nove volte meno (a 2,2 micron) che nel visibile: le stelle nascoste compaiono.', 'With the MUSE instrument a loss of about 70 solar masses per million years was measured; with about 200 solar masses of gas, about 3 million years of life remain. In the infrared dust absorbs about nine times less (at 2.2 microns) than in visible light: hidden stars appear.']],
      formule: [['I = ∫ j(s)·e^{−τ(s)} ds,   τ = ∫ κρ ds', 'La somma che ogni raggio fa: luce emessa lungo la strada, meno quella assorbita.', 'The sum each ray performs: light emitted along the way, minus what is absorbed.'], ['R_S = (3Q / 4πα_B n²)^{1/3}', 'Raggio di Strömgren: Q fotoni ionizzanti al secondo, n densità, α_B = 2,6·10⁻¹³ cm³/s.', 'Strömgren radius: Q ionising photons per second, n density, α_B = 2.6·10⁻¹³ cm³/s.'], ['t = M/Ṁ = 200/70 ≈ 2,9 Myr', 'Quanto resta, se il ritmo non cambia.', 'What remains, if the rate does not change.']],
      quiz: [[['Perché le punte dei pilastri sono rivolte verso l’ammasso?', 'Why do the pillar tips point at the cluster?'], [['Il vento le piega', 'Wind bends them'], ['Un grumo denso fa ombra e protegge il gas dietro', 'A dense clump casts a shadow and shelters gas behind it'], ['Le stelle le attirano con la gravità', 'The stars attract them by gravity']], 1, ['L’ultravioletto consuma ciò che non è in ombra: resta la colonna dietro il grumo.', 'Ultraviolet wears away what is not in shadow: the column behind the clump remains.']], [['Se il gas attorno è 8 volte più denso, il raggio di Strömgren…', 'If the surrounding gas is 8 times denser, the Strömgren radius…'], [['si dimezza', 'halves'], ['diventa un quarto', 'becomes one quarter'], ['non cambia', 'does not change']], 1, ['R ∝ n^(−2/3): 8^(−2/3) = 1/4.', 'R ∝ n^(−2/3): 8^(−2/3) = 1/4.']], [['Che cosa mostra di nuovo l’infrarosso?', 'What does infrared newly reveal?'], [['Le stelle dentro la polvere', 'Stars inside the dust'], ['L’ossigeno', 'Oxygen'], ['I pianeti', 'Planets']], 0, ['La polvere assorbe molto meno a lunghezze d’onda più grandi.', 'Dust absorbs far less at longer wavelengths.']]],
      fonti: [['A. F. McLeod et al. (2015), MNRAS 450, 1057–1076.', '10.1093/mnras/stv680'], ['M. Stoop et al. (2023), A&A 670, A108.', '10.1051/0004-6361/202244511']] }); }, 0); return r;
  }
  F.schede('snubeism').push({ nome: ['🏛️ Pilastri della Creazione', '🏛️ Pillars of Creation'], costruisci: C.scheda(tutto, 0.95) });
})(typeof window !== 'undefined' ? window : globalThis);
