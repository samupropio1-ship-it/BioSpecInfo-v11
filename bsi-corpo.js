/* ═══════════════════════════════════════════════════════════════════════════
   bsi-corpo.js — 🫀 il corpo umano intero, più di 900 parti misurate (v366)
   BioSpecInfo · © Samuele Pio Provenzano

   Le superfici sono quelle di BodyParts3D (Database Center for Life Science, Giappone,
   CC BY-SA 2.1 JP), alleggerite da tools/genera-corpo.py: forma, posto e grandezza di ogni
   osso, muscolo, organo e vaso vengono da lì, in millimetri. I volumi sono calcolati sulla
   superficie originale di quel corpo.
   Aggiunto dal programma, quindi NON misurato: i colori e la grana dei tessuti, il grasso
   attorno alle coronarie, il verso delle fibre (segue l'asse di ogni muscolo), il battito e
   il respiro. Il battito segue i tempi della sistole a riposo; la discesa del piano delle
   valvole (circa 13 mm) e quella del diaframma (circa 14 mm) sono valori tipici.

   API: BSICorpo.carica(strato) → Promise · .Corpo(T, opz) → oggetto con .gruppo, .strati,
        .mostra, .tocca, .stato, .passo · .IT nomi
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica; if (!F) return; var t = F.t, tt = F.tt, PI = Math.PI, K = 1 / 50, Z0 = 815;   /* 1 unità di scena = 50 mm; z = 815 mm (il bacino) è il centro */
  var STRATI = ['ossa', 'muscoli', 'organi', 'cervello', 'pelle'], presi = {};

  /* ═══ 1. IL FILE ═══════════════════════════════════════════════════════════ */
  function leggi(b) {
    var u = new Uint8Array(b), d = new DataView(b); if (String.fromCharCode(u[0], u[1], u[2], u[3]) !== 'BSR2') throw new Error('modello non riconosciuto');
    var l = d.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + l))), p = 8 + l; function pezzo(C, n) { var k = n * C.BYTES_PER_ELEMENT, a = new C(b.slice(p, p + k)); p += k; return a; }
    H.parti.forEach(function (q) { var n = q.nv; q.P = pezzo(Int16Array, 3 * n); q.A = pezzo(Uint8Array, n); q.Z = pezzo(Uint16Array, n); q.N = pezzo(Int8Array, 3 * n); if (q.fibre) { q.B = pezzo(Int16Array, 3 * n); q.E = pezzo(Uint8Array, n); } q.I = pezzo(Uint16Array, 3 * q.nf); }); return H;
  }
  function carica(s) { return presi[s] || (presi[s] = g.fetch('./models/vere/corpo-' + s + '.bin').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(leggi).catch(function (e) { delete presi[s]; throw e; })); }

  /* ═══ 2. I TESSUTI ══════════════════════════════════════════════════════════
     tipo: 0 osso · 1 cartilagine · 2 smalto · 3 muscolo · 4 arteria · 5 vena · 6 polmone · 7 organo pieno · 8 viscere cavo
           9 cuore · 10 corteccia · 11 sostanza bianca · 12 pelle · 13 ghiandola · 14 liquido · 15 gengiva
     moto: 1 cuore · 2 respiro */
  var REGOLE = [[/tooth/, 2, 0xe2d6bc], [/gingiva/, 15, 0xc9706e], [/cartilage|intervertebral disk/, 1, 0xa3b0b4],
    [/wall of heart|papillary/, 9, 0x8c2f27], [/valve/, 1, 0xe2cdb8], [/coronary (artery|sinus)|cardiac vein|veins of left/, 0, 0],
    [/lung/, 6, 0xb07672], [/liver/, 7, 0x5e1f16], [/spleen/, 7, 0x5a1f2c], [/kidney/, 7, 0x74291f], [/gallbladder/, 8, 0x5c6b32], [/stomach/, 8, 0xc88674], [/duodenum|jejunum|ileum/, 8, 0xcb8172], [/colon|appendix|rectum|taenia/, 8, 0xb97a66], [/esophagus|bladder|urethra|ureter|deferent|seminal/, 8, 0xc78f7c], [/trachea|bronchus/, 1, 0xd9c3b4],
    [/pancrea/, 13, 0xd6ab7c], [/adrenal/, 13, 0xd9a657], [/thymus/, 13, 0xd9b07c], [/prostate|testis/, 13, 0xd2a490], [/eyeball/, 16, 0xe6ddd2], [/ear$/, 12, 0xd9a287]];
  function tessuto(s, n) {
    if (s === 'ossa') { for (var i = 0; i < 3; i++) if (REGOLE[i][0].test(n)) return [REGOLE[i][1], REGOLE[i][2]]; return [0, 0xc4b28e]; }
    if (s === 'pelle' || s === 'mano') return [12, 0xd3a088];
    if (s === 'muscoli') return [3, /tendon|ligament|membrane|tract|linea alba|aponeurosis|retinaculum|arch/.test(n) ? 0xd9ccb4 : 0x80463c];
    if (s === 'cervello') return /ventricle|aqueduct|central canal/.test(n) ? [14, 0x7fb6d8] : /choroid/.test(n) ? [13, 0xb0483e] : /gyrus|gyri|lobule|lobe|insula|cerebellum/.test(n) ? [10, 0xc08a7c] : /thalamus|caudate|putamen|pallidus|amygdala|hippocampus|colliculus$|geniculate|habenula|hypothal|pineal|pituitary|mammillary|tuber/.test(n) ? [13, 0xc79384] : [11, 0xd8cab0];
    if (/vein|vena cava|sinus/.test(n)) return [5, 0x46476e]; if (/pulmonary artery/.test(n)) return [5, 0x4a5a8c]; if (/artery|aorta|branch/.test(n)) return [4, 0x98352c];
    for (i = 3; i < REGOLE.length; i++) if (REGOLE[i][1] && REGOLE[i][0].test(n)) return [REGOLE[i][1], REGOLE[i][2]]; return [8, 0xc08070];
  }
  var CUORE = /wall of heart|valve|papillary|coronary|cardiac vein|veins of left ventricle/;

  var V_TESTA = ['attribute float luce, tend; attribute vec3 tinta, info, fib; uniform float uR, uResp, uVen, uAtr, uCuL; uniform vec3 uC, uCb, uCd; varying vec3 vMm, vTinta, vFib; varying float vLuce, vTend, vTipo, vPz;',
    /* il diaframma scende e trascina gli organi sotto; il polmone segue, l'apice resta fermo */
    'vec3 respira(vec3 p){ float s = smoothstep(860., 1185., p.z)*(1. - smoothstep(1195., 1385., p.z)); return p + vec3(p.x*.018*s, -4.*s*smoothstep(-60., -170., p.y), -14.*s)*uResp; }',
    /* il cuore: s = 0 alle valvole, 1 all'apice. In sistole il piano valvolare scende verso l'apice, che quasi non si muove, e la parete si stringe e ruota */
    'vec3 batte(vec3 p){ vec3 q = p - uCb; float z = dot(q, uCd), s = z/uCuL; vec3 r = q - uCd*z; float giu = 13.*uVen*(s > 0. ? 1. - s : max(0., 1. + s*.75)), st = s > 0. ? .10*uVen*smoothstep(0., .25, s) : .07*uAtr*smoothstep(0., .3, -s); float a = -.12*uVen*(s - .3)*step(0., s); vec3 k = cross(uCd, r); return uCb + uCd*(z + giu) + (r*cos(a) + k*sin(a))*(1. - st); }'].join('\n');
  var V_CORPO = ['vec3 transformed = vec3(position);', 'vMm = transformed*uR + uC; vTinta = tinta; vLuce = luce; vTend = tend; vTipo = info.y; vPz = info.x; vFib = fib*.05;', '{ vec3 mm = vMm; if (info.z > .5 && info.z < 1.5) mm = batte(mm); if (info.z > .5) mm = respira(mm); transformed = (mm - uC)/uR; }'].join('\n');
  var RUM = ['float dd(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }', 'float nn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(dd(i), dd(i + vec3(1,0,0)), f.x), mix(dd(i + vec3(0,1,0)), dd(i + vec3(1,1,0)), f.x), f.y), mix(mix(dd(i + vec3(0,0,1)), dd(i + vec3(1,0,1)), f.x), mix(dd(i + vec3(0,1,1)), dd(i + vec3(1,1,1)), f.x), f.y), f.z); }', 'float ff(vec3 p){ return nn(p)*.5 + nn(p*2.13 + 7.1)*.27 + nn(p*4.4 + 3.3)*.15 + nn(p*9.1)*.08; }',
    /* celle: distanza dal bordo fra i due punti più vicini */
    'float ce(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 o = vec3(float(x), float(y), float(z)), h = i + o; vec3 q = o + vec3(dd(h), dd(h + 17.), dd(h + 41.)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }'].join('\n');
  var F_TESTA = ['varying vec3 vMm, vTinta, vFib; varying float vLuce, vTend, vTipo, vPz; uniform sampler2D uSt; uniform vec4 uPiano; uniform vec3 uCamMm; uniform float uOp, uK, uSez, uFine; float gAlt, gRuv, gVel, gLu; bool gTaglio;', RUM,
    'float vis(float per, float px){ return 1. - smoothstep(.28*per, .7*per, px); }',
    /* colore, rilievo (mm), ruvidità e velo umido di ogni tessuto */
    'uniform vec4 uOcchio; uniform float uPolso; float uPalmoN; float piega(vec2 p, vec2 a, vec2 b, vec2 c, float w){ vec2 u = a; float m = 1e3; for (int i = 1; i <= 7; i++) { float t = float(i)/7.; vec2 v = mix(mix(a, b, t), mix(b, c, t), t), e = v - u, q = p - u; q -= e*clamp(dot(q, e)/dot(e, e), 0., 1.); m = min(m, dot(q, q)); u = v; } return exp(-m/(w*w)); } vec3 pelle(vec3 c, vec3 p, vec3 fi, int k, float px){ gAlt = 0.; gRuv = .5; gVel = .3; float a = ff(p*.045), b = ff(p*.35);',
    ' if (k == 3) { vec3 f = fi; float w = vis(1.6, px), w2 = vis(.55, px), h = nn(vec3(f.x*.035, f.yz*.62)), h1 = nn(vec3(f.x*.06 + 5., f.yz*1.7)), h2 = nn(vec3(f.x*.12, f.yz*4.6)); float s = mix(.5, h1, w)*.6 + mix(.5, h2, w2)*.4, sc = smoothstep(.36, .20, h1)*w; float td = clamp(vTend + (vTinta.g > .6 ? 1. : 0.) + smoothstep(.72, .95, h)*.25*vTend, 0., 1.);',
    '  vec3 m = c*(.62 + .55*s + .35*(h - .5))*mix(vec3(1.), vec3(1.10, .92, .88), a); m = mix(m, vec3(.80, .66, .55), .18*sc + .10*smoothstep(.55, .8, a)); vec3 te = vec3(.86, .80, .69)*(.80 + .30*s); c = mix(m, te, td); gAlt = (h*.55 + h1*.30*w + h2*.08*w2)*(1. - .55*td); gRuv = mix(.46, .34, td) + .10*(b - .5); gVel = .42; return c; }',
    ' if (k == 0) { float po = smoothstep(.62, .80, nn(p*1.9))*vis(.55, px), g2 = nn(p*vec3(.9, .9, .16)); c *= .80 + .30*a + .12*g2; c = mix(c, vec3(.62, .45, .28), .30*smoothstep(.50, .78, b)); c = mix(c, vec3(.40, .25, .15), .35*po); gAlt = .22*b + .05*g2 - .10*po; gRuv = .60 + .12*(b - .5); gVel = .10; return c; }',
    ' if (k == 1) { c *= .90 + .20*a; gAlt = .06*b; gRuv = .32; gVel = .55; return c; } if (k == 2) { c *= .94 + .10*a; gAlt = .015*b; gRuv = .16; gVel = .8; return c; }',
    ' if (k == 4 || k == 5) { c *= .82 + .30*b; gAlt = .10*b; gRuv = .36; gVel = .5; return c; }',
    ' if (k == 6) { float e = ce(p*.085 + .5*a), e2 = ce(p*.42); c = mix(c, vec3(.52, .27, .27), .5*a*a*2.); c = mix(vec3(.23, .15, .17), c, .45 + .55*smoothstep(0., .10, e)); c *= .84 + .22*smoothstep(0., .22, e2)*vis(2.4, px) + .08*b; gAlt = .45*smoothstep(0., .22, e) + .10*smoothstep(0., .25, e2)*vis(2.4, px); gRuv = .42; gVel = .45; return c; }',
    ' if (k == 7) { float e = ce(p*.75); c *= .72 + .50*a + .16*(smoothstep(0., .4, e) - .5)*vis(1.3, px) + .12*b; gAlt = .05*b + .035*e*vis(1.3, px); gRuv = .24 + .08*b; gVel = .85; return c; }',
    ' if (k == 8) { float v1 = 1. - abs(2.*ff(p*.075 + 4.) - .94), v2 = 1. - abs(2.*ff(p*.21 + 9.) - .94); float r = smoothstep(.955, .995, v1) + .7*smoothstep(.96, .995, v2)*vis(3., px); c *= .82 + .32*a; c = mix(c, vec3(.52, .10, .10), .55*clamp(r, 0., 1.)); gAlt = .25*b + .18*clamp(r, 0., 1.); gRuv = .30; gVel = .7; return c; }',
    /* cuore: strie oblique e grasso giallo attorno ai vasi (vTend = vicinanza a una coronaria) */
    ' if (k == 9) { float s = nn(vec3(p.x*.9 + p.z*.8, p.y*.9 - p.z*.5, (p.z - p.x)*.16)*1.25), gr = smoothstep(.42, .72, vTend + .55*(b - .47) + .25*(a - .5)), lo = ce(p*.33); c *= .66 + .42*s + .22*a; c = mix(c, vec3(.86, .64, .30)*(.78 + .30*smoothstep(0., .35, lo)), gr*.92); gAlt = mix(.30*s, .6*smoothstep(0., .4, lo), gr); gRuv = .28; gVel = .85; return c; }',
    ' if (k == 10) { float v1 = 1. - abs(2.*ff(p*.10 + 2.) - .94), v2 = 1. - abs(2.*ff(p*.30 + 5.) - .94); float r = smoothstep(.965, .997, v1) + .6*smoothstep(.97, .997, v2)*vis(2., px); c *= .80 + .30*a + .08*b; c = mix(c, vec3(.55, .13, .13), .55*clamp(r, 0., 1.)); c = mix(c*vec3(.72, .48, .46), c, smoothstep(.05, .55, vLuce)); gAlt = .10*b + .14*clamp(r, 0., 1.); gRuv = .27; gVel = .85; return c; }',
    ' if (k == 12) { float e = ce(p*1.15), e2 = ce(p*vec3(2.6, 2.6, 1.9)); c *= vec3(.80, .74, .70)*(.90 + .20*a); c = mix(c, vec3(.60, .24, .17), .26*smoothstep(.40, .68, b)*(.6 + .8*a)); gAlt = (.10*smoothstep(0., .35, e) + .05*smoothstep(0., .4, e2)*vis(.4, px))*vis(.9, px) + .05*b; gRuv = .52; gVel = .10;',
    '  if (uPolso < 9e5) { vec2 q = p.xz + vec2(262., -764.); q += (vec2(nn(p*.21), nn(p*.21 + 9.)) - .5)*2.2; float pa = smoothstep(.15, -.35, uPalmoN), z = 0.; z = max(z, piega(q, vec2(-37., -3.), vec2(-14., 5.), vec2(1., 40.), 1.5)); z = max(z, piega(q, vec2(1., 40.), vec2(3., 48.), vec2(0., 56.), 1.0)*.7); z = max(z, piega(q, vec2(-37., -5.), vec2(6., -13.), vec2(33., 13.), 1.3)*.9); z = max(z, piega(q, vec2(41., -19.), vec2(2., -20.), vec2(-17., -35.), 1.4)); z = max(z, .6*piega(q, vec2(-5., -14.), vec2(4., 12.), vec2(9., 44.), .9)); for (int i = 0; i < 3; i++) { float s = .5 + .5*float(i); z = max(z, .5*piega(q, vec2(-22. + 14.*float(i), -36.*s), vec2(-10. + 12.*float(i), -20.), vec2(2. + 9.*float(i), -30. + 9.*float(i)), .5)); }',
    '   z *= pa; c = mix(c, c*vec3(.70, .42, .36), .75*z); gAlt -= 1.1*z; float cr = .5 + .5*cos(6.2832*(q.x*.82 + q.y*.57 + 1.6*nn(vec3(q*.16, 1.)))/.5); gAlt += .05*cr*vis(.5, px)*pa; c *= 1. - .10*(1. - cr)*vis(.5, px)*pa; float em = smoothstep(26., 8., length((q - vec2(-20., 26.))*vec2(1., .7))) + smoothstep(24., 8., length((q - vec2(24., 28.))*vec2(1.2, .6))) + smoothstep(-26., -34., q.y)*smoothstep(-52., -36., q.y); c = mix(c, c*vec3(1.12, .74, .68), .55*clamp(em, 0., 1.)*pa*(.55 + .9*b)); }',
    '  return c; }',
    ' if (k == 13) { float lo = ce(p*.42 + b*.4); c *= .74 + .34*smoothstep(0., .35, lo) + .12*a; gAlt = .55*smoothstep(0., .45, lo); gRuv = .36; gVel = .5; return c; }',
    ' if (k == 14) { gRuv = .10; gVel = 1.; return c; } if (k == 15) { c *= .85 + .25*b; gAlt = .08*b; gRuv = .22; gVel = .9; return c; }',
    /* occhio: sclera, iride di 12 mm con le sue fibre, pupilla di 4 mm */
    ' if (k == 16) { vec3 q = p - vec3(sign(p.x)*uOcchio.x, uOcchio.yz); float d = q.y < 0. ? length(q.xz) : 99., an = atan(q.z, q.x); float ir = 1. - smoothstep(5.7, 6.1, d), pu = 1. - smoothstep(1.9, 2.1, d), st = nn(vec3(cos(an)*9., sin(an)*9., d*.5)); vec3 io = mix(vec3(.20, .10, .035), vec3(.09, .16, .12), smoothstep(2.6, 5.2, d))*(.5 + 1.1*st)*(1. - .7*smoothstep(4.9, 5.9, d)); float ve = smoothstep(.94, .99, 1. - abs(2.*ff(p*.5) - .94)); c = mix(c, vec3(.62, .20, .17), .45*ve*smoothstep(6., 11., d)); c = mix(c, io, ir); c = mix(c, vec3(.004), pu); gRuv = .06; gVel = 1.; return c; }',
    ' float s = nn(p*vec3(1.1, 1.1, .2)); c *= .88 + .14*s + .08*a; gAlt = .08*s; gRuv = .34; gVel = .6; return c; }',
    /* la faccia tagliata: come si presenta il tessuto dentro */
    'float alt(vec3 c, vec3 p, vec3 fi, int k, float px){ pelle(c, p, fi, k, px); return gAlt; }',
    'vec3 dentro(vec3 c, vec3 p, int k, float px){ gRuv = .45; gVel = .35; gAlt = 0.; float a = ff(p*.06), b = ff(p*.5);',
    ' if (k == 0) { float e = ce(p*.62), w = vis(1.6, px); gRuv = .6; gVel = .15; return mix(vec3(.50, .16, .12)*(.7 + .5*b), vec3(.86, .76, .60), mix(.45, 1. - smoothstep(.05, .22, e), w)); }',
    ' if (k == 3) { float e = ce(p*vec3(.34, .34, .34)), e2 = ce(p*1.1); return mix(vec3(.80, .62, .50), vec3(.50, .12, .10)*(.75 + .4*a + .2*smoothstep(0., .3, e2)*vis(.9, px)), smoothstep(.015, .10, e)); }',
    ' if (k == 6) { float e = ce(p*.55); return vec3(.70, .36, .34)*(.62 + .5*smoothstep(0., .4, e)*vis(1.8, px) + .3*a); } if (k == 9) return vec3(.50, .13, .11)*(.7 + .5*nn(p*vec3(.5, .5, 1.6))); if (k == 10) return vec3(.70, .53, .48)*(.9 + .15*b); if (k == 11) return vec3(.93, .88, .80)*(.93 + .1*b);',
    ' if (k == 12) return mix(vec3(.90, .72, .42), vec3(.86, .60, .30), b); if (k == 14) return vec3(.30, .48, .62); return c*(.72 + .5*b); }',
    'bool viaPz(){ vec4 s = texture2D(uSt, vec2((mod(vPz + .5, 1024.))/1024., .5)); if (s.r < .5) return true; gLu = s.g; if (uPiano.w < 9e5 && uSez > .5 && dot(vMm, uPiano.xyz) > uPiano.w) return true; if (uPolso < 9e5) { float d = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if ((vMm.z - uPolso)/16. > d) return true; } if (uOp < .995) { float d = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (d > uOp) return true; } return false; }'].join('\n');
  /** il materiale di uno strato; U = uniformi comuni a tutti */
  function materiale(T, H, U, opz) {
    var m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.22, reflectivity: 0.4 }), u = m.userData.u = { uR: { value: H.raggio }, uC: { value: new T.Vector3().fromArray(H.centro) }, uOp: { value: 1 }, uSez: { value: 1 } }, k;
    for (k in U) u[k] = U[k]; for (k in opz || {}) m[k] = opz[k];
    m.onBeforeCompile = function (sh) {
      for (var k in u) sh.uniforms[k] = u[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + V_TESTA).replace('#include <begin_vertex>', V_CORPO);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + F_TESTA)
        .replace('#include <clipping_planes_fragment>', 'if (viaPz()) discard; int tk = int(vTipo + .5); vec3 dfx = dFdx(vMm), dfy = dFdy(vMm); float pxm = max(length(dfx), length(dfy)); gTaglio = false; uPalmoN = normalize(cross(dfx, dfy)).y;\n#ifdef DOUBLE_SIDED\n gTaglio = !gl_FrontFacing && uSez > .5 && uPiano.w < 9e5;\n#endif')
        .replace('#include <color_fragment>', 'vec3 pm = vMm; if (gTaglio) { vec3 rg = vMm - uCamMm; float dn = dot(rg, uPiano.xyz); pm = uCamMm + rg*clamp((uPiano.w - dot(uCamMm, uPiano.xyz))/(abs(dn) < 1e-4 ? 1e-4 : dn), 0., 1.); pxm = length(rg)*.0012; } vec3 tc = gTaglio ? pow(dentro(vTinta*vTinta, pm, tk, pxm), vec3(1.45)) : pelle(vTinta*vTinta, pm, vFib, tk, pxm); vec2 dA = vec2(dFdx(gAlt), dFdy(gAlt)); if (uFine > .5 && !gTaglio) { float h0 = gAlt, ru = gRuv, ve = gVel; vec3 q = vTinta*vTinta; dA = vec2(alt(q, pm + dfx, vFib + dFdx(vFib), tk, pxm), alt(q, pm + dfy, vFib + dFdy(vFib), tk, pxm)) - h0; gAlt = h0; gRuv = ru; gVel = ve; } float lu = gTaglio ? 1. : vLuce; tc = pow(max(tc, 0.), vec3(1. + .55*(1. - lu), 1. + .75*(1. - lu), 1. + .75*(1. - lu))); diffuseColor.rgb = tc;')
        .replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .42, .50), gLu*.6); float roughnessFactor = clamp(gRuv, .05, 1.);')
        .replace('#include <normal_fragment_maps>', '{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); if (gTaglio) normal = normalize((viewMatrix*vec4(uPiano.xyz, 0.)).xyz); else { vec3 qa = cross(sy, normal), qb = cross(normal, sx); float de = dot(sx, qa); vec3 gr = sign(de)*(dA.x*qa + dA.y*qb)*uK; normal = normalize(abs(de)*normal - gr); } }')
        .replace('#include <clearcoat_normal_fragment_begin>', '#ifdef CLEARCOAT\n vec3 clearcoatNormal = normalize(mix(geometryNormal, normal, gTaglio ? 1. : .55));\n#endif')
        .replace('#include <emissivemap_fragment>', '{ vec3 vv = normalize(vViewPosition); float bo = pow(1. - clamp(dot(normal, vv), 0., 1.), 2.5); float sv = tk == 0 || tk == 2 ? .15 : 1.; totalEmissiveRadiance += (gTaglio ? 0. : sv)*tc*vec3(.42, .10, .07)*bo*lu; totalEmissiveRadiance += gLu*vec3(.05, .50, .62)*(.42 + 1.2*bo); }')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat = gVel*(.35 + .65*lu);')
        .replace('#include <aomap_fragment>', '{ float ao = lu; reflectedLight.indirectDiffuse *= .25 + .75*ao; reflectedLight.indirectSpecular *= ao*ao; reflectedLight.directDiffuse *= .55 + .45*ao; reflectedLight.directSpecular *= .3 + .7*ao;}');
    };
    m.customProgramCacheKey = function () { return 'bsi-corpo'; }; m.extensions = { derivatives: true }; return m;
  }

  /* ═══ 3. IL CORPO ═══════════════════════════════════════════════════════════ */
  function Corpo(T) {
    this.T = T; this.gruppo = new T.Group(); this.gruppo.scale.setScalar(K); this.strati = {}; this.pezzi = []; this.sel = -1; this.dis = 0; this.fuori = {};
    var st = this.dati = new Uint8Array(4 * 1024); for (var i = 0; i < 1024; i++) st[4 * i] = 255; var tx = this.tex = new T.DataTexture(st, 1024, 1, T.RGBAFormat); tx.minFilter = tx.magFilter = T.NearestFilter; tx.needsUpdate = true;
    this.U = { uSt: { value: tx }, uPiano: { value: new T.Vector4(0, 0, 1, 1e6) }, uCamMm: { value: new T.Vector3() }, uK: { value: K }, uFine: { value: (g.innerWidth || 1000) < 700 ? 0 : 1 }, uOcchio: { value: new T.Vector4(32, -100, 1530, 12) }, uPolso: { value: 1e6 }, uResp: { value: 0 }, uVen: { value: 0 }, uAtr: { value: 0 }, uCb: { value: new T.Vector3(20, -116, 1224) }, uCd: { value: new T.Vector3(0.6, -0.5, -0.6).normalize() }, uCuL: { value: 80 } };
    this.vivo = { bpm: 68, atti: 14, cuore: true, respiro: true, t: 0, fase: 0 }; this.acceso = { ossa: true, muscoli: true, organi: true, cervello: true, pelle: false };
  }
  Corpo.prototype.carica = function (s) {
    var io = this; if (this.strati[s]) return this.strati[s].quando; var X = this.strati[s] = { maglie: [], pronto: false };
    X.quando = carica(s).then(function (H) { io.monta(s, H, X); X.pronto = true; io.aggiorna(); return X; }).catch(function (e) { delete io.strati[s]; throw e; }); return X.quando;
  };
  Corpo.prototype.monta = function (s, H, X) {
    var T = this.T, io = this, c = new T.Color(), mat = X.mat = materiale(T, H, this.U), co = []; X.H = H; X.gruppo = new T.Group(); X.gruppo.name = s; this.gruppo.add(X.gruppo);
    H.parti.forEach(function (q) {
      var n = q.nv, G = new T.BufferGeometry(), TI = new Uint8Array(3 * n), IN = new Uint16Array(3 * n), i, TE = q.E || new Uint8Array(n);
      q.pezzi.forEach(function (z) {
        var te = tessuto(s, z[1]), id = io.pezzi.length, mo = CUORE.test(z[1]) ? 1 : (s === 'organi' && !/eyeball|ear$|carotid|jugular|prostate|testis|urethra/.test(z[1])) || z[1] === 'diaphragm' ? 2 : 0, lo = [9, 9, 9], hi = [-9, -9, -9], me = 0, o;
        c.set(te[1]); var R = [c.r * 255, c.g * 255, c.b * 255];
        for (i = z[2]; i < z[2] + z[3]; i++) { o = 3 * i; TI[o] = R[0]; TI[o + 1] = R[1]; TI[o + 2] = R[2]; IN[o] = id; IN[o + 1] = te[0]; IN[o + 2] = mo; me += q.A[i]; for (var j = 0; j < 3; j++) { var v = q.P[o + j]; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; } }
        var mm = function (a) { return a.map(function (v, j) { return v / 32767 * H.raggio + H.centro[j]; }); }; lo = mm(lo); hi = mm(hi);
        io.pezzi.push({ id: id, strato: s, codice: z[0], en: z[1], it: (g.BSICorpoNomi && g.BSICorpoNomi.it(z[1])) || z[1], vol: z[6], tipo: te[0], moto: mo, lo: lo, hi: hi, centro: [0, 1, 2].map(function (j) { return (lo[j] + hi[j]) / 2; }), luce: me / z[3] / 255, q: q, H: H, z: z });
        if (/coronary artery|cardiac vein|coronary sinus/.test(z[1])) co.push([q, z]); });
      G.setAttribute('position', new T.BufferAttribute(q.P, 3, true)); G.setAttribute('normal', new T.BufferAttribute(q.N, 3, true)); G.setAttribute('luce', new T.BufferAttribute(q.A, 1, true)); G.setAttribute('tinta', new T.BufferAttribute(TI, 3, true)); G.setAttribute('info', new T.BufferAttribute(IN, 3)); G.setAttribute('tend', new T.BufferAttribute(TE, 1, true)); if (q.B) G.setAttribute('fib', new T.BufferAttribute(q.B, 3));
      G.setIndex(new T.BufferAttribute(q.I, 1)); G.boundingBox = new T.Box3(new T.Vector3(-1, -1, -1), new T.Vector3(1, 1, 1)); G.boundingSphere = new T.Sphere(new T.Vector3(), 1.74); q.TE = TE;
      var m = new T.Mesh(G, mat); m.scale.setScalar(H.raggio); m.position.set(H.centro[0], H.centro[1], H.centro[2] - Z0); m.userData.ombra = false; X.gruppo.add(m); X.maglie.push(m); });
    if (s === 'organi') { this.cuore(H, co); this.occhi(H); }
  };
  /** l'asse del cuore dalle sue valvole e dall'apice; il grasso attorno alle coronarie */
  Corpo.prototype.cuore = function (H, co) {
    var P = this.pezzi, val = P.filter(function (p) { return /mitral|tricuspid/.test(p.en); }), mu = P.filter(function (p) { return p.en === 'wall of heart'; })[0]; if (!mu || val.length < 2) return;
    var b = [0, 1, 2].map(function (j) { return (val[0].centro[j] + val[1].centro[j]) / 2; }), q = mu.q, z = mu.z, R = H.raggio, C = H.centro, best = -1e9, ap = b, i, j, o, v = [0, 0, 0], h = {}, cella = 7, ch = function (x, y, w) { return Math.floor(x / cella) + '|' + Math.floor(y / cella) + '|' + Math.floor(w / cella); };
    function dal(Q, i) { for (j = 0; j < 3; j++) v[j] = Q.P[3 * i + j] / 32767 * R + C[j]; }
    for (i = z[2]; i < z[2] + z[3]; i++) { dal(q, i); var d = 0.65 * v[0] - 0.45 * v[1] - 0.62 * v[2]; if (d > best) { best = d; ap = v.slice(); } }
    var a = ap.map(function (x, j) { return x - b[j]; }), L = Math.hypot(a[0], a[1], a[2]); this.U.uCb.value.fromArray(b); this.U.uCd.value.set(a[0] / L, a[1] / L, a[2] / L); this.U.uCuL.value = L; this.apice = ap; this.base = b;
    co.forEach(function (c) { for (i = c[1][2]; i < c[1][2] + c[1][3]; i++) { dal(c[0], i); (h[o = ch(v[0], v[1], v[2])] = h[o] || []).push(v[0], v[1], v[2]); } });
    for (i = z[2]; i < z[2] + z[3]; i++) { dal(q, i); var m = 49, x, y, w, l, k; for (x = -1; x < 2; x++) for (y = -1; y < 2; y++) for (w = -1; w < 2; w++) { l = h[ch(v[0] + x * cella, v[1] + y * cella, v[2] + w * cella)]; if (l) for (k = 0; k < l.length; k += 3) m = Math.min(m, (l[k] - v[0]) * (l[k] - v[0]) + (l[k + 1] - v[1]) * (l[k + 1] - v[1]) + (l[k + 2] - v[2]) * (l[k + 2] - v[2])); } q.TE[i] = 255 * Math.max(0, 1 - Math.sqrt(m) / 7); }
  };
  Corpo.prototype.occhi = function (H) { var p = this.pezzi.filter(function (x) { return x.en === 'eyeball'; })[0]; if (!p) return; var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], i, j, v, z = p.z; for (i = z[2]; i < z[2] + z[3]; i++) { for (j = 0; j < 3; j++) { v = p.q.P[3 * i + j] / 32767 * H.raggio + H.centro[j]; if (!j) v = Math.abs(v); if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; } } this.U.uOcchio.value.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, (hi[2] - lo[2]) / 2); };
  /** quali pezzi si vedono: strati accesi, dissezione (0–1: toglie prima ciò che sta più in superficie), pezzi tolti a mano, isolamento */
  Corpo.prototype.aggiorna = function () {
    var io = this, D = this.dati, mu = this.pezzi.filter(function (p) { return p.strato === 'muscoli'; }).sort(function (a, b) { return b.luce - a.luce; }), n = mu.length, via = {}, k = Math.min(1, this.dis / 0.75);
    mu.forEach(function (p, i) { if (i < k * n) via[p.id] = 1; }); if (this.dis > 0.75) { var x = (this.dis - 0.75) / 0.25; this.pezzi.forEach(function (p) { if (p.strato === 'ossa' && /rib$|costal|sternum|manubrium|xiphoid/.test(p.en) && p.centro[1] < -20 - 160 * (1 - x)) via[p.id] = 1; if (x > 0.6 && p.strato === 'ossa' && /frontal|parietal|temporal|occipital bone/.test(p.en)) via[p.id] = 1; }); }
    this.pezzi.forEach(function (p) { var v = io.solo ? io.solo[p.id] : !via[p.id] && !io.fuori[p.id]; p.vede = !!v && io.acceso[p.strato] !== false; D[4 * p.id] = v ? 255 : 0; D[4 * p.id + 1] = p.id === io.sel || io.scelti && io.scelti[p.id] ? 255 : 0; }); this.tex.needsUpdate = true;
    for (var s in this.strati) if (this.strati[s].gruppo) this.strati[s].gruppo.visible = !!this.acceso[s];
  };
  Corpo.prototype.scegli = function (id) { this.sel = id; this.aggiorna(); return this.pezzi[id] || null; };
  /** taglio: asse 'x' | 'y' | 'z' e quota in mm; null lo toglie. strati: quali tagliare */
  Corpo.prototype.taglia = function (asse, mm, verso, quali) {
    var u = this.U.uPiano.value, T = this.T, si = !!asse, v = verso || 1; if (!si) u.w = 1e6; else u.set(asse === 'x' ? v : 0, asse === 'y' ? v : 0, asse === 'z' ? v : 0, mm * v);
    for (var s in this.strati) { var m = this.strati[s].mat; if (!m) continue; m.userData.u.uSez.value = !quali || quali[s] !== false ? 1 : 0; var l = si ? T.DoubleSide : T.FrontSide; if (m.side !== l) { m.side = l; m.needsUpdate = true; } } this.sez = si ? { asse: asse, mm: mm, v: v } : null;
  };
  /** curva della contrazione ventricolare in un battito: sale in un terzo del ciclo, scende in fretta. φ = 0 all'inizio della sistole */
  function ventricolo(f) { return f < 0.33 ? Math.sin(PI / 2 * Math.pow(f / 0.33, 0.85)) : f < 0.52 ? 0.5 + 0.5 * Math.cos(PI * (f - 0.33) / 0.19) : 0; }
  function atrio(f) { return f > 0.84 ? Math.sin(PI * (f - 0.84) / 0.16) : 0; }
  Corpo.prototype.passo = function (dt, cam) {
    var v = this.vivo, U = this.U; v.t += dt; if (v.cuore) { v.fase = (v.fase + dt * v.bpm / 60) % 1; U.uVen.value = ventricolo(v.fase); U.uAtr.value = atrio(v.fase); } if (v.respiro) { var r = v.t * v.atti / 60 % 1; U.uResp.value = r < 0.4 ? 0.5 - 0.5 * Math.cos(PI * r / 0.4) : r < 0.9 ? 0.5 + 0.5 * Math.cos(PI * (r - 0.4) / 0.5) : 0; }
    if (cam) { var c = U.uCamMm.value; c.copy(cam.position); this.gruppo.worldToLocal(c); c.z += Z0; }
  };
  /** il pezzo sotto un raggio (origine e verso in coordinate di scena): prova prima le scatole, poi i triangoli */
  Corpo.prototype.tocca = function (o, d) {
    var T = this.T, a = this.gruppo.worldToLocal(o.clone()), b = this.gruppo.worldToLocal(o.clone().add(d)).sub(a).normalize(), best = 1e9, chi = null, u = this.U.uPiano.value, ox, oy, oz; a.z += Z0; var A = [a.x, a.y, a.z], B = [b.x, b.y, b.z], io = this;
    this.pezzi.forEach(function (p) {
      if (!p.vede) return; var t0 = 0, t1 = best, j; for (j = 0; j < 3; j++) { var k = 1 / (B[j] || 1e-9), x = (p.lo[j] - 6 - A[j]) * k, y = (p.hi[j] + 6 - A[j]) * k; if (x > y) { var w = x; x = y; y = w; } if (x > t0) t0 = x; if (y < t1) t1 = y; if (t0 > t1) return; }
      var q = p.q, P = q.P, I = q.I, H = p.H, s = 32767 / H.raggio; ox = (A[0] - H.centro[0]) * s; oy = (A[1] - H.centro[1]) * s; oz = (A[2] - H.centro[2]) * s; var dx = B[0], dy = B[1], dz = B[2];
      for (var i = p.z[4], n = p.z[4] + p.z[5]; i < n; i += 3) {
        var i0 = 3 * I[i], i1 = 3 * I[i + 1], i2 = 3 * I[i + 2], x0 = P[i0], y0 = P[i0 + 1], z0 = P[i0 + 2], e1 = P[i1] - x0, e2 = P[i1 + 1] - y0, e3 = P[i1 + 2] - z0, f1 = P[i2] - x0, f2 = P[i2 + 1] - y0, f3 = P[i2 + 2] - z0, h1 = dy * f3 - dz * f2, h2 = dz * f1 - dx * f3, h3 = dx * f2 - dy * f1, de = e1 * h1 + e2 * h2 + e3 * h3; if (!io.sez && de <= 0 || de === 0) continue;
        var iv = 1 / de, s1 = ox - x0, s2 = oy - y0, s3 = oz - z0, uu = iv * (s1 * h1 + s2 * h2 + s3 * h3); if (uu < 0 || uu > 1) continue; var q1 = s2 * e3 - s3 * e2, q2 = s3 * e1 - s1 * e3, q3 = s1 * e2 - s2 * e1, vv = iv * (dx * q1 + dy * q2 + dz * q3); if (vv < 0 || uu + vv > 1) continue;
        var r = iv * (f1 * q1 + f2 * q2 + f3 * q3) / s; if (r < 0 || r >= best) continue; if (u.w < 9e5 && u.x * (A[0] + dx * r) + u.y * (A[1] + dy * r) + u.z * (A[2] + dz * r) > u.w) continue; best = r; chi = p;
      }
    }); return chi && { pezzo: chi, mm: best };
  };
  /** da millimetri del corpo a coordinate di scena */
  Corpo.prototype.scena = function (mm) { var v = new this.T.Vector3(mm[0], mm[1], mm[2] - Z0); return this.gruppo.localToWorld(v); };
  Corpo.prototype.libera = function () { for (var s in this.strati) { var X = this.strati[s]; (X.maglie || []).forEach(function (m) { m.geometry.dispose(); }); if (X.mat) X.mat.dispose(); } this.tex.dispose(); if (this.gruppo.parent) this.gruppo.parent.remove(this.gruppo); };
  g.BSICorpo = { STRATI: STRATI, K: K, Z0: Z0, carica: carica, leggi: leggi, tessuto: tessuto, materiale: materiale, Corpo: Corpo, ventricolo: ventricolo, atrio: atrio };
})(typeof window !== 'undefined' ? window : globalThis);
