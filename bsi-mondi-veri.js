/* ═══════════════════════════════════════════════════════════════════════════
   bsi-mondi-veri.js — 🪐 i mondi come li hanno visti le sonde (v364)
   BioSpecInfo · © Samuele Pio Provenzano

   CHE COSA È MISURATO E CHE COSA NO
   · Misurate: le superfici (textures/mondi/: mosaici di Cassini, Galileo, Voyager,
     Magellan, MESSENGER, Viking, Dawn, New Horizons, LRO; fonti in CREDITS.md), il
     rilievo della Luna (altimetro LOLA), il profilo degli anelli di Saturno (Cassini).
   · Calcolate: la luce sulle rocce senz'aria (legge di Lommel–Seeliger mescolata a
     Lambert), l'oscuramento al bordo dei giganti gassosi, la luce diffusa dalle
     atmosfere (Rayleigh e polveri, sommata lungo ogni raggio), le ombre degli anelli.
   · Aggiunti, per far vivere ciò che nella mappa è fermo: lo scorrere delle bande
     (versi veri, velocità molto aumentata), la grana più fine del dettaglio delle
     mappe, lo spessore delle atmosfere (circa tre volte il vero), nubi di Venere.
   · Le zone mai fotografate restano lisce e di un solo colore: niente è inventato.
   API: BSIMondi.materiale(T, nome, colore, pittore) · atmosfera(T, nome, R) ·
        anello(T, R) · stella(T, r, {K}) · DATI · ha(nome)
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document, CART = './textures/mondi/', fermo = false; try { fermo = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  /* nome: [mappa, tipo, esposizione, rilievo dalla luminosità, grana] */
  var DATI = {
    mercurio: ['mercurio', 'roccia', 2.6, 0.5, 1], venere: [null, 'venere', 0.62, 0, 0], venere_radar: ['venere_radar', 'roccia', 1.15, 0.5, 0.5], terra: ['terra', 'terra', 0.86, 0, 0], luna: ['luna', 'roccia', 1.15, 0, 1], marte: ['marte', 'roccia', 1.15, 0.24, 0.5],
    giove: ['giove', 'gas', 1.12, 0, 0], saturno: ['saturno', 'gas', 0.88, 0, 0], urano: [null, 'gas', 0.72, 0, 0], nettuno: [null, 'gas', 0.74, 0, 0],
    plutone: ['plutone', 'roccia', 1.05, 0.12, 0.6], caronte: ['caronte', 'roccia', 1.4, 0.2, 0.8], cerere: ['cerere', 'roccia', 1.7, 0, 1], vesta: ['vesta', 'roccia', 1.5, 0, 1], eris: [null, 'roccia', 1, 0, 1], haumea: [null, 'roccia', 1, 0, 1], makemake: [null, 'roccia', 1, 0, 1],
    io: ['io', 'roccia', 1.25, 0.25, 0.6], europa: ['europa', 'roccia', 1.05, 0.35, 0.4], ganimede: ['ganimede', 'roccia', 2, 0.25, 0.8], callisto: ['callisto', 'roccia', 2.2, 0.2, 1],
    mimas: ['mimas', 'roccia', 1.4, 0, 0.8], encelado: ['encelado', 'roccia', 1.9, 0, 0.5], teti: ['teti', 'roccia', 1.5, 0, 0.8], dione: ['dione', 'roccia', 1.5, 0, 0.8], rea: ['rea', 'roccia', 1.5, 0, 0.8], titano: [null, 'titano', 1.1, 0, 0], titano_ir: ['titano_ir', 'roccia', 1.4, 0, 0.3], giapeto: ['giapeto', 'roccia', 1.4, 0, 0.8], febe: ['febe', 'roccia', 1.5, 0, 0.8],
    ariel: ['ariel', 'roccia', 1.6, 0.3, 0.8], umbriel: ['umbriel', 'roccia', 1.7, 0.3, 0.8], titania: ['titania', 'roccia', 1.4, 0.3, 0.8], oberon: ['oberon', 'roccia', 1.6, 0.3, 0.8], miranda: ['miranda', 'roccia', 1.7, 0.3, 0.8], tritone: ['tritone', 'roccia', 1.15, 0.3, 0.4], fobos: ['fobos', 'roccia', 1.4, 0, 1], deimos: ['deimos', 'roccia', 1.2, 0, 0.8]
  };
  /* venti zonali di Giove e Saturno (m/s, ogni 10° di latitudine da −90 a +90): valori indicativi, contano versi e proporzioni */
  var VENTI = { giove: [0, 5, 10, 10, 15, 25, 20, -20, 30, 80, 60, 140, -10, 15, 10, 20, 10, 5, 0], saturno: [0, 20, 40, 60, 40, 60, 40, 100, 250, 400, 250, 100, 20, 90, 30, 80, 60, 100, 0], urano: [0, 60, 130, 150, 120, 60, 0, -50, -80, -90, -80, -50, 0, 60, 120, 150, 130, 60, 0], nettuno: [0, 120, 200, 200, 90, -50, -180, -300, -380, -400, -380, -300, -180, -50, 90, 200, 200, 120, 0] };

  var RUM = [
    'float h31(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y)*p.z); }',
    'float n31(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*f*(f*(f*6. - 15.) + 10.); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }',
    'float fb(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a*n31(p); p = p*2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return s; }',
    'vec3 pell(vec3 x){ return pow(clamp((x*(2.51*x + .03))/(x*(2.43*x + .59) + .14), 0., 1.), vec3(1./2.2)); }',
    'vec3 lin(vec3 c){ return pow(max(c, vec3(0.)), vec3(2.2)); }'
  ].join('\n');
  var VS = 'varying vec3 vO, vP, vNv; varying vec2 vUv; varying mat3 vM; void main(){ vO = normal; vUv = uv; vNv = normalMatrix*normal; vec4 m = modelViewMatrix*vec4(position, 1.); vP = m.xyz; vM = mat3(modelViewMatrix); gl_Position = projectionMatrix*m; }';
  var FS = [
    'varying vec3 vO, vP, vNv; varying vec2 vUv; varying mat3 vM; uniform sampler2D map, map2, map3, map4; uniform vec3 uSole; uniform float uT, uEsp, uRil, uGra, uHa2, uSch, uAcceso; uniform vec2 uPx; uniform float uV[19]; uniform vec3 uMio;',
    '#include <common>', '#include <bsdfs>', '#include <lights_pars_begin>', RUM,
    'float vento(float la){ float x = clamp((la/PI + .5)*18., 0., 17.999); int k = int(floor(x)); float a = 0., b = 0.; for (int i = 0; i < 19; i++) { if (i == k) a = uV[i]; if (i == k + 1) b = uV[i]; } return mix(a, b, smoothstep(0., 1., fract(x))); }',
    /* la mappa portata dal vento: due copie sfasate che si danno il cambio, così le bande scorrono senza mai strapparsi */
    'vec3 corrente(vec2 u){ float la = (u.y - .5)*PI, t = uT*.02, a = fract(t), b = fract(t + .5), v = vento(la)*.00011/max(.2, cos(la)); vec3 q = vec3(cos(u.x*2.*PI)*cos(la), sin(u.x*2.*PI)*cos(la), sin(la));',
    '  float e = n31(q*26. + vec3(0., 0., t*2.)) - .5, f = n31(q*31. + vec3(5., t*2., 0.)) - .5; vec2 d = vec2(v + e*.0022, f*.0016);',
    '#ifdef MACCHIA\n vec2 w = vec2((u.x - .6111)*2.*PI*cos(la), la + .3857)/vec2(.21, .105); float r = length(w); d += vec2(w.y*.21/(2.*PI*cos(la)), -w.x*.105/PI)*.16*smoothstep(1.35, .55, r)*smoothstep(0., .35, r);\n#endif',
    '  return mix(lin(texture2D(map, u - d*(a - .5)).rgb), lin(texture2D(map, u - d*(b - .5)).rgb), abs(a - .5)*2.); }',
    'float lu(vec2 u){ return dot(texture2D(map, u).rgb, vec3(.33)); }',
    'void main(){ vec3 o = normalize(vO), V = normalize(-vP), Ng = normalize(vNv), N = Ng, E = normalize(vec3(-o.y, o.x, 1e-5)), A = cross(o, E); vec3 Ev = normalize(vM*E), Av = normalize(vM*A); vec3 al = uMio, col = vec3(0.); float mu = max(dot(Ng, V), 0.);',
    /* ── rocce e ghiacci ── */
    '#ifdef ROCCIA\n vec2 pd = 1./uPx; al = mix(uMio, lin(texture2D(map, vUv).rgb), uAcceso); vec2 s = vec2(0.);',
    '  if (uHa2 > .5) { vec3 n = texture2D(map2, vUv).xyz*2. - 1.; s = n.xy/max(.25, n.z)*vec2(1.8); } else if (uRil > 0.) s = -vec2(lu(vUv + vec2(pd.x, 0.)) - lu(vUv - vec2(pd.x, 0.)), lu(vUv + vec2(0., pd.y)) - lu(vUv - vec2(0., pd.y)))*uRil*2.4;',
    '  float px = length(fwidth(o)), gr = uGra*smoothstep(1.4*6.283/uPx.x, .25*6.283/uPx.x, px); vec3 q = o*uPx.x*.32; float e = .35, c0 = fb(q); s += vec2(c0 - fb(q + E*e), c0 - fb(q + A*e))*gr*1.1; al *= 1. + (c0 - .48)*gr*.5;',
    '  N = normalize(Ng + (Ev*s.x + Av*s.y)); \n#endif',
    /* ── giganti gassosi ── */
    '#ifdef GAS\n al = mix(uMio, corrente(vUv), uAcceso);\n#endif',
    /* ── Venere: alla vista è quasi liscia; le strisce a Y sono quelle delle immagini nell'ultravioletto, qui appena accennate ── */
    '#ifdef VENERE\n { float la = asin(o.z), lo = atan(o.y, o.x) + uT*.012 + 1.1*la*la; vec3 q = vec3(cos(lo)*cos(la), sin(lo)*cos(la), o.z*2.6); float w = fb(q*2.2 + fb(q*3.1)*1.4), z = fb(q*vec3(5., 5., 13.)); al = mix(vec3(.80, .60, .33), vec3(.96, .84, .58), smoothstep(.25, .75, w*.75 + z*.25)); }\n#endif',
    '#ifdef TITANO\n al = vec3(.74, .40, .10)*(1. + .05*sin(o.z*7.) + .05*(fb(o*vec3(2., 2., 9.)) - .5)); al = mix(al, al*vec3(.82, .86, 1.05), smoothstep(.75, .98, o.z)*.6);\n#endif',
    /* ── Terra ── */
    '#ifdef TERRA\n al = mix(uMio, lin(texture2D(map, vUv).rgb), uAcceso)*1.15; float mare = texture2D(map2, vUv).r*uAcceso; al = mix(al, al*.5 + vec3(.0, .004, .014), mare); vec2 un = vUv + vec2(uT*.00035, 0.); float nu = texture2D(map3, un).a, nf = nu*uAcceso; nf *= .72 + .55*fb(o*42.); nf = clamp(nf, 0., 1.); vec3 lucine = max(lin(texture2D(map4, vUv).rgb) - vec3(.012, .012, .03), 0.);\n#endif',
    '  vec3 L, I; float f; ',
    '#define LUCE_SU  { float n0 = dot(N, L), g0 = dot(Ng, L);',
    '#ifdef ROCCIA\n#define RESA { float m0 = max(n0, 0.)*smoothstep(-.02, .06, g0); col += I*al*mix(m0, 1.7*m0/(m0 + mu + .06), .55); }\n#endif',
    '#ifdef TERRA\n#define RESA { float gi = smoothstep(-.12, .2, g0); vec3 H = normalize(L + V); vec2 so = vec2(dot(L, Ev), dot(L, Av))*.0035; float om = texture2D(map3, un + so).a*uAcceso; float m0 = max(g0, 0.); vec3 sole = I*mix(vec3(1., .55, .3), vec3(1.), smoothstep(0., .3, g0)); vec3 su = al*m0*(1. - .55*om); float nh = max(dot(Ng, H), 0.); su += mare*(vec3(1., .93, .8)*(pow(nh, 260.)*1.6 + pow(nh, 36.)*.16) + vec3(.02, .05, .09)*pow(1. - mu, 4.))*smoothstep(0., .15, g0)*(1. - nf); su = mix(su, vec3(.93, .95, 1.)*(m0*.92 + .02*gi), nf); col += sole*su; if (dot(I, I) > .4) col += lucine*vec3(1.5, 1.05, .6)*(1. - smoothstep(-.16, .04, g0))*(1. - nf*.8)*1.4; }\n#endif',
    '#ifdef ARIA\n#define RESA { float m0 = max(g0*.93 + .07, 0.); col += I*al*pow(m0, 1.05)*pow(mu, .22); }\n#endif',
    '#ifdef GAS\n#define RESA { float m0 = max(g0, 0.), om = 1.; vec3 lo = transpose3(vM)*L; lo.z /= uSch*uSch; lo = normalize(lo); if (uHa2 > .5 && lo.z*o.z < 0.) { float k = -o.z/lo.z; float r = length(o.xy + lo.xy*k); float w = (r - 1.2844)/(2.3532 - 1.2844); if (w > 0. && w < 1.) om = 1. - .88*texture2D(map2, vec2(w, .5)).a; } col += I*al*om*pow(m0, .95)*pow(max(mu, .02), .28)*1.12; }\n#endif',
    '#ifdef SOLE_FISSO\n L = normalize(uSole - vP); I = vec3(1.75); LUCE_SU RESA } \n#else\n#if NUM_DIR_LIGHTS > 0\n for (int i = 0; i < NUM_DIR_LIGHTS; i++) { L = directionalLights[i].direction; I = directionalLights[i].color; LUCE_SU RESA } }\n#endif',
    '#if NUM_POINT_LIGHTS > 0\n for (int i = 0; i < NUM_POINT_LIGHTS; i++) { L = normalize(pointLights[i].position - vP); I = pointLights[i].color; LUCE_SU RESA } }\n#endif\n#endif',
    '  col += al*(ambientLightColor)*.012; gl_FragColor = vec4(pell(col*uEsp*.95), 1.); }'
  ].join('\n').replace('void main(){', 'mat3 transpose3(mat3 m){ return mat3(vec3(m[0].x, m[1].x, m[2].x), vec3(m[0].y, m[1].y, m[2].y), vec3(m[0].z, m[1].z, m[2].z)); }\nvoid main(){');

  var immagini = {};
  function immagine(f, fn) { var q = immagini[f]; if (!q) { q = immagini[f] = { im: null, coda: [], male: 0 }; var im = new g.Image(); im.decoding = 'async'; im.onload = function () { q.im = im; q.coda.forEach(function (h) { h(im); }); q.coda = []; }; im.onerror = function () { q.male = 1; q.coda.forEach(function (h) { h(null); }); q.coda = []; }; im.src = f; } if (q.im || q.male) g.setTimeout(function () { fn(q.im); }, 0); else q.coda.push(fn); }
  function tempo() { return { get value() { return fermo ? 0 : (g.performance.now() / 1000) % 7200; }, set value(v) { } }; }
  function vuota(T) { var c = D.createElement('canvas'); c.width = c.height = 2; return new T.CanvasTexture(c); }
  function metti(T, U, k, im, poi) { if (!im) return; var x = new T.Texture(im); x.wrapS = T.RepeatWrapping; x.anisotropy = 8; x.generateMipmaps = true; x.minFilter = T.LinearMipmapLinearFilter; x.needsUpdate = true; if (U[k].value) U[k].value.dispose(); U[k].value = x; if (poi) poi(x); (g.BSIMondi && g.BSIMondi.ascolta || []).forEach(function (f) { f(); }); }
  function urano(net) { var c = D.createElement('canvas'), q = c.getContext('2d'), i; c.width = 1024; c.height = 512; var G = q.createLinearGradient(0, 0, 0, 512); (net ? ['#9dc0d2', '#95bed4', '#8db8d2', '#96bfd6', '#8ab5d1', '#93bbd2', '#9cbfd0'] : ['#d6ecec', '#c9e7e8', '#b9dde0', '#b0d9dd', '#add6da', '#afd7da', '#b4dadb']).forEach(function (x, k, A) { G.addColorStop(k / (A.length - 1), x); }); q.fillStyle = G; q.fillRect(0, 0, 1024, 512);
    /* poche nubi bianche e un'ombra scura: Nettuno le cambia di anno in anno, qui sono di fantasia e lo si dice */
    if (net) { q.filter = 'blur(3px)'; q.fillStyle = 'rgba(70,105,150,.35)'; q.beginPath(); q.ellipse(420, 312, 34, 13, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 3; for (i = 0; i < 9; i++) { var x = (i * 397) % 1000, y = [330, 336, 190, 350, 180, 326, 344, 196, 332][i]; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 24, y - 5, x + 50 + i * 4, y + 2); q.stroke(); } } return c; }

  function ha(n) { return !!DATI[n]; }
  /** materiale di un mondo; la sfera ha i poli lungo z e la longitudine 0 su +x. pittore(nome, fn): disegno di riserva se la mappa manca */
  function materiale(T, nome, colore, pittore) {
    var d = DATI[nome], tipo = d[1], def = {}, c = new T.Color(colore == null ? 0xaaaaaa : colore), i; def[tipo === 'roccia' ? 'ROCCIA' : tipo === 'terra' ? 'TERRA' : tipo === 'gas' ? 'GAS' : tipo === 'venere' ? 'VENERE' : 'TITANO'] = 1; if (tipo === 'venere' || tipo === 'titano') def.ARIA = 1; if (nome === 'giove') def.MACCHIA = 1;
    var U = T.UniformsUtils.merge([T.UniformsLib.lights, { uEsp: { value: d[2] }, uRil: { value: d[3] }, uGra: { value: d[4] }, uHa2: { value: 0 }, uSch: { value: nome === 'saturno' ? 0.902 : nome === 'giove' ? 0.935 : 1 }, uAcceso: { value: 0 }, uPx: { value: new T.Vector2(1024, 512) }, uMio: { value: new T.Vector3(Math.pow(c.r, 2.2), Math.pow(c.g, 2.2), Math.pow(c.b, 2.2)) } }]);
    U.uV = { value: (VENTI[nome] || VENTI.giove).slice() }; U.uT = tempo(); ['map', 'map2', 'map3', 'map4'].forEach(function (k) { U[k] = { value: vuota(T) }; });
    var m = new T.ShaderMaterial({ uniforms: U, defines: def, vertexShader: VS, fragmentShader: FS, lights: true, extensions: { derivatives: true } }); m.userData.mondo = nome; m.userData.materia = 'no'; m.toneMapped = false;
    function pronta(x) { if (x) U.uPx.value.set(x.image.width || 1024, x.image.height || 512); U.uAcceso.value = 1; m.userData.pronto = 1; if (m.userData.quando) m.userData.quando(); }
    if (d[0]) immagine(CART + d[0] + '.webp', function (im) { if (im) metti(T, U, 'map', im, pronta); else if (pittore) pittore(nome, function (cv) { metti(T, U, 'map', cv, pronta); }); });
    else if (nome === 'urano' || nome === 'nettuno') metti(T, U, 'map', urano(nome === 'nettuno'), pronta); else if (tipo === 'roccia' && pittore) pittore(nome, function (cv) { metti(T, U, 'map', cv, pronta); }); else pronta();
    if (nome === 'luna') immagine(CART + 'luna_n.webp', function (im) { if (im) { metti(T, U, 'map2', im); U.uHa2.value = 1; } });
    if (nome === 'saturno') immagine(CART + 'anelli.webp', function (im) { if (im) { metti(T, U, 'map2', im); U.uHa2.value = 1; } });
    if (nome === 'terra') { immagine('./textures/earth_specular.jpg', function (im) { metti(T, U, 'map2', im); }); immagine('./textures/earth_clouds.png', function (im) { metti(T, U, 'map3', im); }); immagine('./textures/earth_lights.png', function (im) { metti(T, U, 'map4', im); }); }
    return m;
  }

  /* ═══ ATMOSFERE: luce diffusa sommata lungo il raggio (raggio del pianeta = 1) ═══ */
  /* [raggio esterno, altezza di scala, spessore ottico verticale Rayleigh rgb, altezza polveri, spessore polveri rgb, bianchezza polveri rgb, asimmetria, forza] — altezze circa 3 volte il vero */
  var ARIE = {
    terra: [1.03, 0.0042, [0.046, 0.108, 0.265], 0.0018, [0.03, 0.03, 0.03], [0.95, 0.95, 0.95], 0.76, 3.8],
    marte: [1.035, 0.009, [0.0008, 0.0016, 0.004], 0.008, [0.17, 0.19, 0.24], [0.97, 0.9, 0.72], 0.72, 3.2],
    venere: [1.03, 0.005, [0.05, 0.1, 0.2], 0.005, [0.5, 0.52, 0.6], [0.995, 0.97, 0.86], 0.7, 1.6],
    titano: [1.09, 0.02, [0.01, 0.03, 0.09], 0.015, [0.3, 0.42, 0.7], [0.98, 0.9, 0.62], 0.6, 2.6],
    plutone: [1.09, 0.025, [0.006, 0.013, 0.03], 0.02, [0.012, 0.014, 0.016], [0.95, 0.95, 0.98], 0.6, 7],
    urano: [1.02, 0.004, [0.05, 0.12, 0.2], 0.003, [0.05, 0.05, 0.05], [0.95, 0.98, 1], 0.6, 2.2], nettuno: [1.02, 0.004, [0.05, 0.12, 0.25], 0.003, [0.05, 0.05, 0.05], [0.93, 0.97, 1], 0.6, 2.2]
  };
  var FA = [
    'varying vec3 vP; varying vec3 vC; varying float vR; uniform float uRa, uHr, uHm, uG, uF; uniform vec3 uTr, uTm, uW;', '#include <common>', '#include <bsdfs>', '#include <lights_pars_begin>', RUM,
    'vec2 sf(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r*r, h = b*b - c; if (h < 0.) return vec2(1e5, -1e5); h = sqrt(h); return vec2(-b - h, -b + h); }',
    'vec2 den(vec3 p){ float h = max(0., length(p) - 1.); return vec2(exp(-h/uHr)/uHr, exp(-h/uHm)/uHm); }',
    'void main(){ vec3 o = -vC/vR, d = normalize(vP), L = vec3(0., 0., 1.), I = vec3(0.); float m = 0.;',
    '#if NUM_DIR_LIGHTS > 0\n for (int i = 0; i < NUM_DIR_LIGHTS; i++) { float l = dot(directionalLights[i].color, vec3(1.)); if (l > m) { m = l; L = directionalLights[i].direction; I = directionalLights[i].color; } }\n#endif',
    '#if NUM_POINT_LIGHTS > 0\n for (int i = 0; i < NUM_POINT_LIGHTS; i++) { float l = dot(pointLights[i].color, vec3(1.)); if (l > m) { m = l; L = normalize(pointLights[i].position - vC); I = pointLights[i].color; } }\n#endif',
    '  vec2 a = sf(o, d, uRa), t = sf(o, d, 1.); if (a.y <= 0.) discard; float t0 = max(a.x, 0.), t1 = t.x > 0. && t.x < 1e4 ? t.x : a.y, ds = (t1 - t0)/14., gi = .5 + (h31(vec3(gl_FragCoord.xy, 1.)) - .5)*.35; vec2 od = vec2(0.); vec3 sr = vec3(0.), sm = vec3(0.);',
    '  for (int i = 0; i < 14; i++) { vec3 p = o + d*(t0 + ds*(float(i) + gi)); vec2 q = den(p)*ds; od += q*.5; vec2 e = sf(p, L, uRa), s = sf(p, L, 1.); float buio = s.x > 0. && s.x < 1e4 ? 1. : 0.; float dl = e.y/5.; vec2 ol = vec2(0.); for (int j = 0; j < 5; j++) ol += den(p + L*dl*(float(j) + .5))*dl; vec3 tt = exp(-uTr*(od.x + ol.x) - uTm*(od.y + ol.y)); float vv = 1. - buio; sr += tt*q.x*vv; sm += tt*q.y*vv; od += q*.5; }',
    '  float mu = dot(d, L), g2 = uG*uG; vec3 c = I*uF*.0796*(sr*uTr*.75*(1. + mu*mu) + sm*uTm*uW*(1. - g2)/pow(max(1e-3, 1. + g2 - 2.*uG*mu), 1.5)); vec3 tr = exp(-uTr*od.x - uTm*od.y); float al = 1. - pow(dot(tr, vec3(.333)), .4545); vec3 k = pell(c); al = max(al*.9, dot(k, vec3(.2126, .7152, .0722))); gl_FragColor = vec4(k, clamp(al, 0., 1.)); }'
  ].join('\n');
  function atmosfera(T, nome, R) {
    var a = ARIE[nome]; if (!a) return null; function v(x) { return { value: new T.Vector3(x[0], x[1], x[2]) }; }
    var U = T.UniformsUtils.merge([T.UniformsLib.lights, { uRa: { value: a[0] }, uHr: { value: a[1] }, uTr: v(a[2]), uHm: { value: a[3] }, uTm: v(a[4]), uW: v(a[5]), uG: { value: a[6] }, uF: { value: a[7] } }]);
    var m = new T.ShaderMaterial({ uniforms: U, lights: true, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, vertexShader: 'varying vec3 vP, vC; varying float vR; uniform float uRa; void main(){ vec4 m = modelViewMatrix*vec4(position, 1.); vP = m.xyz; vC = (modelViewMatrix*vec4(0., 0., 0., 1.)).xyz; vR = length(modelViewMatrix[0].xyz)/uRa; gl_Position = projectionMatrix*m; }', fragmentShader: FA }); m.toneMapped = false;
    var s = new T.Mesh(new T.SphereGeometry(1, 96, 64), m); s.scale.setScalar(R * a[0]); s.renderOrder = 4; s.userData.ombra = false; s.userData.aria = nome; return s;
  }

  /* ═══ GLI ANELLI DI SATURNO: colori e opacità misurati da Cassini, con l'ombra del pianeta ═══ */
  function anello(T, R) {
    var r0 = R * 1.2844, r1 = R * 2.3532, geo = new T.RingGeometry(r0, r1, 256, 1), U = T.UniformsUtils.merge([T.UniformsLib.lights, { uR: { value: R }, uAcceso: { value: 0 } }]); U.map = { value: vuota(T) }; U.uT = tempo();
    var m = new T.ShaderMaterial({ uniforms: U, lights: true, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec3 vO, vP; varying mat3 vM; void main(){ vO = position; vM = mat3(modelViewMatrix); vec4 m = modelViewMatrix*vec4(position, 1.); vP = m.xyz; gl_Position = projectionMatrix*m; }',
      fragmentShader: ['varying vec3 vO, vP; varying mat3 vM; uniform sampler2D map; uniform float uR, uAcceso, uT;', '#include <common>', '#include <bsdfs>', '#include <lights_pars_begin>', RUM,
        'void main(){ float r = length(vO.xy)/uR, w = (r - 1.2844)/(2.3532 - 1.2844); vec4 t = texture2D(map, vec2(w, .5)); float a = t.a*uAcceso, px = fwidth(r); vec3 c = lin(t.rgb);',
        /* da vicino gli anelli sono pezzi di ghiaccio: una grana che gira con la velocità di Keplero */
        '  float f = smoothstep(.004, .0004, px); if (f > 0.) { float an = atan(vO.y, vO.x) + uT*.05/pow(r, 1.5); float k = n31(vec3(an*420., r*900., 1.)); c *= 1. + (k - .5)*.9*f; a *= 1. - .35*f*smoothstep(.6, .3, k); }',
        '  vec3 V = normalize(-vP), nz = normalize(vM[2]), col = vec3(0.), L, I; float sc = length(vM[0]); float vn = dot(nz, V);',
        '#define RA { vec3 lo = vec3(dot(vM[0], L), dot(vM[1], L), dot(vM[2], L))/sc; vec3 p = vec3(vO.xy/uR, 0.), q = vec3(lo.xy, lo.z/.902); float b = dot(p, q), aa = dot(q, q), cc = dot(p, p) - 1., h = b*b - aa*cc; float s = 1.; if (b < 0.) s = smoothstep(.0, -.02, h); float ln = dot(nz, L), lato = ln*vn > 0. ? 1. : .0; float dir = .55 + .45*abs(ln); col += I*c*s*dir*mix(.95*(1. - a)*a*2.2 + .04, 1., lato); }',
        '#if NUM_DIR_LIGHTS > 0\n for (int i = 0; i < NUM_DIR_LIGHTS; i++) { L = directionalLights[i].direction; I = directionalLights[i].color; RA }\n#endif', '#if NUM_POINT_LIGHTS > 0\n for (int i = 0; i < NUM_POINT_LIGHTS; i++) { L = normalize(pointLights[i].position - vP); I = pointLights[i].color; RA }\n#endif',
        '  gl_FragColor = vec4(pell(col*1.15), clamp(a*1.05, 0., 1.)); }'].join('\n') }); m.toneMapped = false;
    immagine(CART + 'anelli.webp', function (im) { if (im) metti(T, U, 'map', im, function () { U.uAcceso.value = 1; }); }); var s = new T.Mesh(geo, m); s.userData.ombra = false; s.renderOrder = 3; return s;
  }

  /* ═══ UNA STELLA VIVA ═══ granuli, macchie, facole, protuberanze, corona. Colore dal corpo nero (Tanner Helland, approssimazione), saturato per leggerlo */
  function neroK(K) { var x = K / 100, r = x <= 66 ? 255 : 329.7 * Math.pow(x - 60, -0.1332), v = x <= 66 ? 99.47 * Math.log(x) - 161.12 : 288.12 * Math.pow(x - 60, -0.0755), b = x >= 66 ? 255 : x <= 19 ? 0 : 138.52 * Math.log(x - 10) - 305.04; return [r, v, b].map(function (q) { return Math.pow(Math.max(0, Math.min(255, q)) / 255, 2.2); }); }
  function tinta(K) { var c = neroK(K); return [c[0], c[1] * (K < 7000 ? 0.74 : 1), c[2] * (K < 7000 ? 0.36 : 1)]; }
  /* la pelle di una stella: punto p della sfera (polo z), coseno mu verso chi guarda, larghezza px di un pixel, gK celle per raggio; uC colore, uM macchie, uT tempo */
  var PELLE = [
    'vec2 celle(vec3 p, float uT){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 k = vec3(float(x), float(y), float(z)), h = vec3(h31(i + k), h31(i + k + 17.3), h31(i + k + 41.7)); h = .5 + .42*sin(uT*.22 + 6.283*h); vec3 q = k + h - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(vec2(a, b)); }',
    'vec3 pelle(vec3 p, float mu, float px, float gK, vec3 uC, float uM, float uT){',
    '  vec3 w = p*3. + .5*vec3(fb(p*4. + uT*.02), fb(p*4. + 7. - uT*.017), fb(p*4. + 13.)); float gz = fb(w*2.6), rete = 1. - abs(2.*fb(w*3.7 + 3.) - 1.);',
        '  vec2 g1 = celle(p*gK + fb(p*9.)*3., uT); float gran = smoothstep(.02, .34, g1.y - g1.x); gran = mix(gran, .62, smoothstep(.0014, .0045, px*gK/62.)); float fine = mix(fb(p*150. + uT*.1), .5, smoothstep(.002, .008, px));',
        /* macchie: solo fra 5° e 40° di latitudine, a coppie */
        '  float la = abs(p.z), fa = smoothstep(.08, .2, la)*smoothstep(.66, .5, la), reg = smoothstep(.52, .64, fb(p*vec3(3.1, 3.1, 4.5) + 57.)), m = fb(p*vec3(13., 13., 19.) + 31. + .4*fb(p*34.)); float omb = smoothstep(.665, .69, m)*fa*uM*reg, pen = smoothstep(.625, .655, m)*fa*uM*reg, fac = smoothstep(.56, .64, m)*fa*uM*reg*(1. - mu);',
        '  float e = .60 + .50*gz + .30*(gran - .6) + .22*(fine - .5) + .32*(fb(p*24. - uT*.03) - .48) + .22*(fb(p*70.) - .48) + .13*pow(rete, 5.); e *= 1. - .45*pen - .42*omb; e += fac*.7; float bordo = 1. - .62*(1. - mu) - .1*(1. - mu)*(1. - mu);',
        '  vec3 t = pow(uC, vec3(1.25 + 1.3*(1. - clamp(e, 0., 1.15)) + .55*(1. - mu))); return pell(t*e*e*bordo*1.75); }'
  ].join('\n');
  function stella(T, r, opz) {
    opz = opz || {}; var K = opz.K || 5772, gr = new T.Group(), col = new T.Vector3().fromArray(tinta(K)), U = { uT: tempo(), uC: { value: col }, uM: { value: opz.macchie == null ? (K < 7000 ? 1 : 0) : opz.macchie }, uL: { value: opz.protuberanze == null ? 1 : opz.protuberanze }, uG: { value: opz.gigante ? 1 : opz.liscia ? -1 : 0 } };   /* gigante: poche celle enormi al posto dei granuli; liscia: superficie uniforme, come si crede sia quella di nane bianche e stelle di neutroni; protuberanze 0: nessuna cromosfera né corona */
    var su = new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vO, vN, vV; void main(){ vO = normal; vN = normalMatrix*normal; vec4 m = modelViewMatrix*vec4(position, 1.); vV = -m.xyz; gl_Position = projectionMatrix*m; }', extensions: { derivatives: true },
      fragmentShader: 'varying vec3 vO, vN, vV; uniform float uT, uM, uG; uniform vec3 uC;\n' + RUM + '\n' + [
        PELLE,
        'void main(){ vec3 o = normalize(vO); float ro = uT*.02*(1. - .18*o.z*o.z), co = cos(ro), si = sin(ro); vec3 p = vec3(o.x*co + o.y*si, o.y*co - o.x*si, o.z); float mu = clamp(dot(normalize(vN), normalize(vV)), 0., 1.); vec3 c = pelle(p, mu, length(fwidth(o)), uG > .5 ? 9. : 62., uC, uM, uT); if (uG > .5) { vec3 w = p + .28*vec3(fb(p*2.6 + uT*.01), fb(p*2.6 + 7.), fb(p*2.6 + 13.)) + .09*(fb(p*9. + uT*.02) - .5); float q = smoothstep(.30, .66, fb(w*1.9 + 3.)*.62 + .38*fb(w*4.3 + 9. - uT*.012)), f = fb(w*16. + uT*.03); vec3 b = pell(pow(uC, vec3(1.15 + .7*(1. - q) + .5*(1. - mu)))*(.40 + .95*q)*(.84 + .34*f)*(1. - .72*(1. - mu))*1.5); c = mix(c, b, .88); } if (uG < -.5) c = mix(c, pell(uC*(.97 + .06*fb(p*3.))*(1. - .42*(1. - mu))*.95), .94); gl_FragColor = vec4(c, 1.); }'].join('\n') }); su.toneMapped = false;
    var s = new T.Mesh(new T.SphereGeometry(1, 128, 84).rotateX(Math.PI / 2), su); s.scale.setScalar(r); s.userData.ombra = false; gr.add(s);
    var co = new T.ShaderMaterial({ uniforms: { uT: U.uT, uC: U.uC, uM: U.uM, uL: U.uL, uR: { value: r } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v; uniform float uR; void main(){ v = position.xy*7.; vec4 c = modelViewMatrix*vec4(0., 0., 0., 1.); float s = length(modelViewMatrix[0].xyz); c.xy += position.xy*7.*uR*s; gl_Position = projectionMatrix*c; }',
      fragmentShader: 'varying vec2 v; uniform float uT, uM, uL; uniform vec3 uC;\n' + RUM + '\n' + ['void main(){ float r = length(v); if (r > 3.48) discard; vec2 d = v/r; float h = r - 1.; ',
        '  float ra = fb(vec3(d*3.2, uT*.02)) , rb = fb(vec3(d*11. , r*.9 - uT*.05)); float cor = exp(-h*2.3)*.42*(.45 + 1.2*ra*ra*2.) + exp(-h*.95)*.13*rb*(.3 + ra); cor += exp(-abs(h)*22.)*.55; cor *= smoothstep(3.48, 2., r);',
        /* protuberanze: lingue di plasma solo sul bordo */
        '  vec2 q = d*5.; float dove = smoothstep(.58, .72, fb(vec3(q*.62, uT*.012 + 4.))); float al = .05 + .2*fb(vec3(q, 9. + uT*.03)); float fi = 1. - abs(2.*fb(vec3(d*17. + h*vec2(9., -7.), h*14. - uT*.16)) - 1.); float pr = dove*smoothstep(al, al*.2, h)*smoothstep(-.02, .01, h)*pow(fi, 2.5)*2.4*max(uM, .25)*uL; cor = mix(exp(-h*5.)*.5, cor, uL);',
        '  cor *= smoothstep(-.03, .02, h); vec3 c = uC*mix(vec3(1.), vec3(1.4, 1.5, 1.9), smoothstep(0., 1.5, h)*.6)*cor + vec3(1., .22, .09)*pr; gl_FragColor = vec4(pell(c*1.05), 1.); }'].join('\n') }); co.toneMapped = false;
    var pl = new T.Mesh(new T.PlaneGeometry(1, 1), co); pl.renderOrder = 5; pl.frustumCulled = false; pl.userData.ombra = false; gr.add(pl); gr.userData.mat = { uniforms: { uT: { value: 0 } } }; gr.userData.corona = pl; gr.userData.sfera = s; return gr;
  }
  /* ═══ VESTIRE UNA PALLINA ═══ la sfera di prima resta dov'è (con i suoi figli e i suoi moti) ma non si disegna più: al suo posto un mondo vero.
     opz.sole: punto da cui arriva la luce, nelle coordinate del padre, oppure 'camera'; opz.poloY: la sfera ha il polo su y; opz.aria: false per toglierla */
  function vesti(T, m, nome, r, opz) {
    opz = opz || {}; if (!ha(nome)) return null; var fine = r > 0.3 || opz.fine, ma = materiale(T, nome, opz.colore), s = new T.Mesh(new T.SphereGeometry(r, fine ? 128 : 48, fine ? 84 : 32).rotateX(Math.PI / 2), ma), p = new T.Vector3(), so = opz.sole || [0, 0, 0]; m.material.visible = false; if (opz.poloY) s.rotation.x = -Math.PI / 2; s.userData.ombra = false; m.add(s);
    ma.defines.SOLE_FISSO = 1; ma.uniforms.uSole = { value: p }; s.onBeforeRender = function (ren, sc, cam) { if (so === 'camera') { p.set(-600, 520, 700); return; } p.set(so[0], so[1], so[2]); if (m.parent) p.applyMatrix4(m.parent.matrixWorld); p.applyMatrix4(cam.matrixWorldInverse); };
    if (nome === 'saturno') s.add(anello(T, r)); return s;
  }
  function vestiSole(T, m, r, opz) { m.material.visible = false; var s = stella(T, r, opz || {}); if (opz && opz.corona === false) s.userData.corona.visible = false;   /* dove la scena ha già il suo bagliore */ m.add(s); return s; }
  g.BSIMondi = { PELLE: PELLE, tinta: tinta, vesti: vesti, vestiSole: vestiSole, DATI: DATI, ARIE: ARIE, VENTI: VENTI, ha: ha, materiale: materiale, atmosfera: atmosfera, anello: anello, stella: stella, neroK: neroK, tempo: tempo, RUM: RUM, ascolta: [] /* chi vuole sapere che è arrivata un'immagine */ };
})(typeof window !== 'undefined' ? window : globalThis);

/* ═══ IL CIELO VERO ═══ stelle del catalogo Hipparcos fino alla magnitudine 7,5 (posizione, luminosità e colore misurati)
   e la Via Lattea calcolata da un modello del disco (v375); la trama fine della polvere è aggiunta. Coordinate: equatoriali J2000, +z = polo nord celeste.
   BSIMondi.cielo(T, R, {forza, eclittica}) → gruppo */
(function (g) {
  'use strict'; var M = g.BSIMondi, dati = null; if (!M) return;
  function stelle() { return dati || (dati = g.fetch('./textures/mondi/stelle.bin').then(function (r) { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(function (e) { dati = null; throw e; })); }
  /* temperatura dal colore B−V (Ballesteros 2012) */
  function daBV(b) { return 4600 * (1 / (0.92 * b + 1.7) + 1 / (0.92 * b + 0.62)); }
  M.daBV = daBV;
  /* la Via Lattea com'è vista da qui (v375): luce del disco esponenziale (scala 2,6 kpc, spessore 0,3) e del rigonfiamento barrato sommata lungo ogni direzione, con il Sole a 8,2 kpc,
     attenuata dallo strato sottile di polvere; sopra, le nubi chiare e scure più note messe alla loro longitudine e latitudine galattica, con forme semplificate. Mappa in coordinate galattiche:
     r = radice della luce, g = quanto è calda, b = polvere vicina. Prende il posto della mappa a contorni, che perdeva il cielo australe */
  var vlT = null, CHIARE = [[1, -3.5, 6, 3, 0.5], [13, -1.5, 2.5, 1.4, 0.35], [27, -2.5, 5, 2.5, 0.45], [75, 1.5, 9, 3.5, 0.45], [287, -1, 6, 2, 0.5], [305, -3, 9, 3, 0.25], [330, -2, 8, 3, 0.35], [280.5, -32.9, 3.6, 2.9, 0.62], [302.8, -44.3, 1.7, 1.2, 0.40], [121.2, -21.6, 1.1, 0.5, 0.35]],
    SCURE = [[30, 3.5, 13, 3.6, 0.9], [52, 1.5, 12, 2.2, 0.8], [78, 0.3, 9, 1.6, 0.7], [8, 4, 9, 2.6, 0.8], [353, 15, 6, 4, 0.55], [0, 5.5, 5, 1.6, 0.7], [303, -0.8, 3.2, 2.6, 0.95], [340, 1.5, 12, 2, 0.6], [318, 0.5, 9, 1.5, 0.55], [115, 1, 14, 2, 0.45], [170, -13, 11, 5, 0.4], [265, 1, 10, 2, 0.35]];
  function vialattea(T) {
    if (!vlT) { var W = 512, H = 256, L = new Float32Array(W * H), D = new Uint8Array(4 * W * H), x, y, k, mx = 0, q = Math.PI / 180;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        var l = ((x + 0.5) / W - 0.5) * 2 * Math.PI, b = ((y + 0.5) / H - 0.5) * Math.PI, cb = Math.cos(b), sb = Math.sin(b), dx = cb * Math.cos(l), dy = cb * Math.sin(l), I = 0, Ib = 0, tau = 0, r = 0.02;
        for (k = 0; k < 44; k++) { var ds = r * 0.14, X = 8.2 - r * dx, Y = -r * dy, Z = r * sb + 0.02, Rg = Math.hypot(X, Y), u = X * 0.89 + Y * 0.45, v = -X * 0.45 + Y * 0.89, di = Math.exp(-(Rg - 8.2) / 2.6 - Math.abs(Z) / 0.3), ba = 26 * Math.exp(-Math.pow(Math.pow(u / 1.7, 2) + Math.pow(v / 0.75, 2) + Math.pow(Z / 0.55, 2), 0.75)); tau += 0.62 * Math.exp(-(Rg - 8.2) / 4 - Math.abs(Z) / 0.09) * (Rg < 3 ? 0.35 : 1) * ds; var e = Math.exp(-tau) * ds; I += (di + ba) * e; Ib += (ba + di * Math.max(0, 1 - Rg / 5)) * e; r += ds; }
        var p = y * W + x, po = 0, gl = ((l / q) + 360) % 360, gb = b / q;
        function macchia(c) { var dl = ((gl - c[0] + 540) % 360) - 180; return c[4] * Math.exp(-Math.pow(dl * cb / c[2], 2) - Math.pow((gb - c[1]) / c[3], 2)); }
        CHIARE.forEach(function (c) { I += macchia(c) * 3.2; }); SCURE.forEach(function (c) { po += macchia(c); }); po += 0.35 * Math.exp(-Math.pow(gb / 2.2, 2));
        L[p] = I; mx = Math.max(mx, I); D[4 * p + 1] = Math.round(255 * Math.min(1, 1.3 * Ib / I)); D[4 * p + 2] = Math.round(255 * Math.min(1, po)); D[4 * p + 3] = 255;
      }
      for (k = 0; k < W * H; k++) D[4 * k] = Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, (L[k] - 0.42) / (mx * 0.8))))); vlT = { D: D, W: W, H: H }; }
    var t = new T.DataTexture(vlT.D, vlT.W, vlT.H, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  M.vialattea = vialattea;
  M.cielo = function (T, R, o) {
    o = o || {}; var G = new T.Group(), U = { uF: { value: o.forza == null ? 1 : o.forza }, uPx: { value: (g.BSIRisoluzione ? g.BSIRisoluzione.dpr() : 1) } }; G.userData.cieloVero = 1; if (o.eclittica) G.rotation.x = -23.4393 * Math.PI / 180;
    stelle().then(function (b) {
      var D = new DataView(b), n = Math.floor(b.byteLength / 6), P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n), i;
      for (i = 0; i < n; i++) { var a = D.getUint16(6 * i, true) / 65535 * 2 * Math.PI, d = D.getInt16(6 * i + 2, true) / 32767 * Math.PI / 2, m = D.getUint8(6 * i + 4) / 25 - 1.6, c = M.neroK(daBV(D.getInt8(6 * i + 5) / 50)), f = Math.pow(10, -0.4 * m), s = Math.max(c[0], c[1], c[2]);
        P[3 * i] = R * Math.cos(d) * Math.cos(a); P[3 * i + 1] = R * Math.cos(d) * Math.sin(a); P[3 * i + 2] = R * Math.sin(d); S[i] = Math.pow(f, 0.36); for (var k = 0; k < 3; k++) C[3 * i + k] = 0.35 + 0.65 * c[k] / s; }
      var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('color', new T.BufferAttribute(C, 3)); ge.setAttribute('lu', new T.BufferAttribute(S, 1));
      var p = new T.Points(ge, new T.ShaderMaterial({ uniforms: U, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float lu; varying vec3 c; varying float k; uniform float uF, uPx; void main(){ float d = 1.7 + 6.5*lu; gl_PointSize = d*uPx; k = clamp(.16 + 3.2*lu, 0., 1.)*uF; c = color; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec3 c; varying float k; void main(){ vec2 q = gl_PointCoord*2. - 1.; float r = length(q); float a = exp(-r*r*7.) + .16*max(0., 1. - r); gl_FragColor = vec4((c + vec3(.5)*exp(-r*r*16.))*a*k, 1.); }' })); p.renderOrder = -8; p.frustumCulled = false; p.userData.ombra = false; G.add(p); G.userData.stelle = n; if (o.poi) o.poi(G);
    }).catch(function () { });
    U.map = { value: vialattea(T) };
    var s = new T.Mesh(new T.SphereGeometry(R * 1.02, 64, 40).rotateX(Math.PI / 2), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, transparent: true, blending: T.AdditiveBlending, vertexShader: 'varying vec3 o; void main(){ o = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: 'varying vec3 o; uniform sampler2D map; uniform float uF;\n' + M.RUM + '\nvoid main(){ vec3 p = normalize(o); vec3 cg = vec3(-.0549, -.8734, -.4838), pg = vec3(-.8677, -.1981, .4560), dg = vec3(.4941, -.4448, .7470); float sb = dot(p, pg); vec4 t = texture2D(map, vec2(atan(dot(p, dg), dot(p, cg))/6.28319 + .5, asin(clamp(sb, -1., 1.))/3.14159 + .5)); float f1 = fb(p*9. + 3.), f2 = fb(p*23. + f1*2.), f3 = fb(p*58. + f2*2.), fi = 1. - abs(2.*fb(p*15. + f1*3.) - 1.); float pol = t.b*smoothstep(.30, .66, f1*.45 + f2*.35 + f3*.2 + .16*t.b)*(.55 + .5*fi*fi)*.95; float l = t.r*t.r*(.50 + .75*f2 + .45*f3); vec3 c = mix(vec3(.56, .64, .84), vec3(1., .78, .54), t.g)*l*mix(vec3(1.), vec3(.24, .16, .11), clamp(pol, 0., 1.)); c += vec3(.62, .10, .16)*smoothstep(.70, .84, f2)*t.r*t.r*exp(-sb*sb*260.)*.4; gl_FragColor = vec4(c*uF*1.05, 1.); }' })); s.renderOrder = -9; s.frustumCulled = false; s.userData.ombra = false; G.add(s);
    return G;
  };
  /* le scene di astronomia che avevano un fondo di tinta unita ricevono il cielo vero, la prima volta che si disegnano */
  var DOVE = '#sastroelio,#sastrogw,#sastrobh,#sastrostelle,#sastrospaccato,#sastroorbite', L3 = g.BSILab3D, Pr = L3 && L3.Scena && L3.Scena.prototype;
  if (Pr && !Pr._cieloVero) { Pr._cieloVero = 1; var prima = Pr.disegna; Pr.disegna = function () {
    if (!this._cieloFatto && this.box.isConnected) { this._cieloFatto = 1; if (this.box.closest(DOVE) && !this._quadro) { var c = 0, S = this; this.sc.traverse(function (o) { if (o.userData.cieloVero) c = 1; }); if (!c) { var T = g.THREE, G = M.cielo(T, 1, { forza: 0.5, poi: function () { S.sporca = true; S.avvia(); } }); G.name = 'cielo-vero'; this.sc.add(G); this._cielo = G; this.ren.setClearColor(0x01030a, 1); } } }
    /* un riquadro a tutto schermo che segue i raggi di luce si disegna da solo il suo cielo, già deviato: lì il nostro si spegne */
    if (this._cielo) this._cielo.visible = !this.radice.children.some(function (o) { return o.visible && o.frustumCulled === false && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 2; });
    if (this._cielo) { var k = this.cam; this.punta(); this._cielo.position.copy(k.position); this._cielo.scale.setScalar(k.far * 0.6); }   /* sempre all'infinito: segue chi guarda */
    return prima.apply(this, arguments); }; }
})(typeof window !== 'undefined' ? window : globalThis);
