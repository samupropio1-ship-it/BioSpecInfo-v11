/* ════════════════════════════════════════════════════════════════════════════
   bsi-nube-volume.js — la nube di probabilità come volume di luce (v365)

   Una funzione d'onda (o una densità sferica) riempie un volume; ogni pixel lo
   attraversa con un raggio, somma la luce emessa da |ψ|², la fa assorbire da ciò
   che sta davanti e aggiunge l'ombra che la nube fa a sé stessa. Dove |ψ|²
   scende al valore che racchiude il 90 % della probabilità si vede un velo di
   vetro. I nodi restano bui perché lì ψ vale davvero zero.

   · nube(T, {L, N, psi(x,y,z) → numero o {re, im}, soglia, reale, velo, taglio})
   · nube con due: true → griglia(x, y, z) = {re, im} sono due densità (per esempio protoni e neutroni), ognuna col suo colore
   · nube con stati: true → psi = {re: a, im: b} sono due stati reali sovrapposti: si vede (a² + b² + 2ab·cos ΔE·t/ħ)/2, e .userData.uni.uCos.value è quel coseno (v376)
   · atomo(T, {R, profilo(r) → [densità, r, g, b], nucleo, taglio})
   Restituiscono una Mesh con .userData.uni (uniformi) e .userData.libera().

   Dichiarato: colori, assorbimento e ombre sono scelte di disegno; la forma e i
   rapporti di densità vengono dal calcolo (mostrati con la radice quadrata, o
   le code non si vedrebbero).
   ════════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var VERT = 'out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  var FRAG = [
    'precision highp float; precision highp sampler3D;',
    'in vec3 vP; out vec4 esce;',
    'uniform vec3 uO, uLu, uPos, uNeg; uniform float uL, uFase, uTaglio, uNuc, uForza, uVelo, uSu; uniform int uN;',
    '#ifdef ATOMO', 'uniform sampler2D uT;', '#else', 'uniform sampler3D uT; uniform float uRif, uCos;', '#endif',
    'float ha(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }',
    'vec3 tinta(float h){ vec3 k = clamp(abs(mod(h*6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); return mix(vec3(.62), k, .82); }',
    /* q = densità rispetto alla soglia del 90 % */
    'float dens(vec3 p, out vec3 c){',
    '#ifdef ATOMO',
    '  vec4 t = texture(uT, vec2(length(p)/uL, .5)); c = t.rgb; return length(p) > uL ? 0. : t.a*t.a*9.*smoothstep(1., .93, length(p)/uL);',
    '#else',
    '  vec3 u = p/uL*.5 + .5; if (any(lessThan(u, vec3(0.))) || any(greaterThan(u, vec3(1.)))) { c = vec3(0.); return 0.; }',
    '  vec2 s = texture(uT, u).rg; if (uFase < -250.) { float m2 = dot(s, s); c = mix(uNeg, uPos, smoothstep(-.02, .02, s.x + s.y*uCos)); return max(0., m2*(m2 + 2.*s.x*s.y*uCos))*uRif; } if (uFase < -150.) { float a = s.x + s.y; c = mix(uNeg, uPos, smoothstep(.25, .75, s.x/max(a, 1e-4))); return a*a*uRif; } float m = dot(s, s); c = uFase < -90. ? mix(uNeg, uPos, smoothstep(-.02, .02, s.x)) : tinta(atan(s.y, s.x)/6.28318 + uFase); return m*m*uRif;',
    '#endif',
    '}',
    'bool via(vec3 p){ return uTaglio > 2.5 ? p.y > 0. : uTaglio > .5 && p.x > 0. && (uTaglio > 1.5 ? p.y < 0. : p.y > 0.); }',
    'float opaco(float q){ return uForza*pow(min(q, 90.), .62)*.62*mix(.42, 1., smoothstep(0., 1., q)); }',
    'void main(){',
    '  vec3 d = normalize(vP - uO); vec3 a = (-uL - uO)/d, b = (uL - uO)/d, mi = min(a, b), ma = max(a, b); float t0 = max(max(mi.x, mi.y), max(mi.z, 0.)), t1 = min(ma.x, min(ma.y, ma.z));',
    '  float bb = dot(uO, d), cc = dot(uO, uO) - uL*uL*UNO, di = bb*bb - cc; if (di <= 0.) discard; di = sqrt(di); t0 = max(t0, -bb - di); t1 = min(t1, -bb + di);',
    '  bool nuc = false; if (uNuc > 0.) { float e = bb*bb - dot(uO, uO) + uNuc*uNuc; if (e > 0. && -bb - sqrt(e) > 0.) { t1 = min(t1, -bb - sqrt(e)); nuc = true; } }',
    '  if (t1 <= t0) discard; float h = (t1 - t0)/float(uN), t = t0 + h*ha(gl_FragCoord.xy), pq = 0.; vec3 C = vec3(0.), c, c2; float A = 0.; bool prima = false;',
    '  for (int i = 0; i < 220; i++) { if (i >= uN || A > .985) break; vec3 p = uO + d*t; t += h; if (via(p)) { pq = 0.; prima = true; continue; }',
    '    float q = dens(p, c); if (q < .004) { pq = q; prima = false; continue; }',
    /* ombra propria: quattro passi verso la luce */
    '    float om = 0., pl = uL*.055, q1 = q; for (int j = 1; j <= 4; j++) { vec3 z = p + uLu*pl*(float(j) - .4); if (!via(z)) { float qz = dens(z, c2); if (j == 1) q1 = qz; om += opaco(qz)*pl; } pl *= 1.45; }',
    '    float verso = clamp((q - q1)/(q + q1 + .02)*2.2, -1., 1.), luce = .16 + exp(-om*3.4/uL)*(1.0 + .75*verso), k = opaco(q)*h/uL*DENSO, al = 1. - exp(-k);',
    '    float f = smoothstep(0., CIMA, q); vec3 fondo = mix(c*c, c, .45)*vec3(.78, .80, .92), e = mix(fondo, c, smoothstep(.05, .55, f)); e = mix(e, mix(c, vec3(1., .96, .9), .72), smoothstep(.45, 1., f)); e = e*luce + e*e*.55*f;',
    '    C += (1. - A)*al*e; A += (1. - A)*al;',
    /* il velo al 90 %: riflesso e bordo */
    '#ifndef ATOMO',
    '    if (uVelo > 0. && !prima && (pq - 1.)*(q - 1.) < 0.) { float s = uL*.03; vec3 pv = p - d*h*clamp((q - 1.)/(q - pq), 0., 1.); vec3 n = vec3(dens(pv + vec3(s, 0., 0.), c2) - dens(pv - vec3(s, 0., 0.), c2), dens(pv + vec3(0., s, 0.), c2) - dens(pv - vec3(0., s, 0.), c2), dens(pv + vec3(0., 0., s), c2) - dens(pv - vec3(0., 0., s), c2)); n = -normalize(n + 1e-6);',
    '      if (dot(n, d) > 0.) n = -n; float nv = abs(dot(n, d)), fr = .04 + .96*pow(1. - nv, 4.); vec3 r = reflect(d, n); float sp = pow(max(dot(r, uLu), 0.), 90.)*2.2 + .20*smoothstep(.88, .97, dot(r, normalize(uLu + vec3(.55, -.2, .1)))); float av = uVelo*(.05 + .55*fr);',
    '      C += (1. - A)*(av*mix(c, vec3(.82, .92, 1.), .45)*(.55 + .6*fr) + uVelo*vec3(1., .97, .92)*sp*.8); A += (1. - A)*av; }',
    '#endif',
    '    pq = q; prima = false; }',
    '  C *= uSu; C = C/(1. + .22*max(C.r, max(C.g, C.b))); C += (ha(gl_FragCoord.yx) - .5)/255.; esce = vec4(max(C, 0.), A);',
    '}'].join('\n');

  function maglia(T, L, uni, atomo) {
    var m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: (atomo ? '#define ATOMO\n#define DENSO 3.0\n#define CIMA 11.\n' : '#define DENSO 3.0\n#define CIMA 9.\n') + '#define UNO 1.0\n' + FRAG, uniforms: uni, side: T.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, premultipliedAlpha: true });
    var o = new T.Mesh(new T.BoxGeometry(2 * L, 2 * L, 2 * L), m), inv = new T.Matrix4(), v = new T.Vector3(), z = new T.Vector3(), lente = 0, prec = 0, salvo = 0, tetto = telefono() ? 80 : 120;
    o.renderOrder = 3; o.userData.uni = uni; o.userData.ombra = false; o.castShadow = o.receiveShadow = false;
    o.onBeforeRender = function (ren, sc, cam) {
      inv.copy(o.matrixWorld).invert(); uni.uO.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);
      v.set(-0.55, 0.75, 0.55).applyMatrix4(cam.matrixWorld).applyMatrix4(inv); z.copy(uni.uO.value); uni.uLu.value.copy(v.sub(z).normalize());
      /* si parte con 36 o 48 passi per raggio: si sale fino a 120 se il dispositivo regge, si scende fino a 24 se arranca */
      if (ren.__pieno) { if (!salvo) salvo = uni.uN.value; uni.uN.value = 120; return; } if (salvo) { uni.uN.value = salvo; salvo = 0; }   /* foto 16K: tutti i tasselli con gli stessi passi */
      var ora = g.performance.now(), dt = ora - prec, n = uni.uN.value; prec = ora; if (g.BSINubeVolume.piena) { uni.uN.value = 120; return; } if (dt < 26) lente = Math.max(-12, lente - 1); else if (dt > 55 && dt < 4000) lente += dt > 250 ? 3 : 1;
      if (lente <= -12 && n < tetto) { lente = 0; uni.uN.value = Math.min(tetto, n + 8); } else if (lente > 8 && n > 24) { lente = 0; tetto = Math.max(24, Math.round(n * 0.75)); uni.uN.value = tetto; }
    };
    o.userData.libera = function () { uni.uT.value.dispose(); m.dispose(); o.geometry.dispose(); }; o.userData.passi = tetto;
    m.addEventListener('dispose', function () { uni.uT.value.dispose(); });   /* le scene che liberano solo i materiali liberano anche la texture */
    return o;
  }
  function telefono() { return Math.min(g.innerWidth || 1000, g.screen ? g.screen.width : 1000) < 700; }
  function comuni(T, L, opz) { return { uO: { value: new T.Vector3() }, uLu: { value: new T.Vector3(0, 0, 1) }, uL: { value: L }, uFase: { value: -100 }, uTaglio: { value: +(opz.taglio || 0) }, uNuc: { value: opz.nucleo || 0 }, uForza: { value: opz.forza || 1 }, uVelo: { value: opz.velo == null ? 1 : +opz.velo }, uSu: { value: opz.luce || 1.15 }, uN: { value: telefono() ? 36 : 48 }, uPos: { value: new T.Color(0.27, 0.50, 0.74) }, uNeg: { value: new T.Color(0.80, 0.40, 0.20) }, uT: { value: null } }; }
  function si(T) { try { var c = g.document.createElement('canvas').getContext('webgl2'); if (!c) return false; var e = c.getExtension('WEBGL_lose_context'), i = c.getExtension('WEBGL_debug_renderer_info');
      /* senza una scheda grafica vera un solo fotogramma può durare venti secondi: lì resta il disegno leggero di prima */
      if (i && /swiftshader|llvmpipe|software/i.test(c.getParameter(i.UNMASKED_RENDERER_WEBGL))) lentaScheda = true; if (e) e.loseContext(); return !!T.DataTexture3D; } catch (e2) { return false; } }
  var puo = null, lentaScheda = false; function disponibile(T) { if (puo === null) puo = si(T); return puo && (!lentaScheda || !!g.BSI_SCENA_PIENA || !!g.BSINubeVolume.piena); }

  /* numero in mezza precisione (16 bit) */
  var F1 = new Float32Array(1), U1 = new Uint32Array(F1.buffer);
  function mezzo(v) { F1[0] = v; var x = U1[0], sg = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) return e < -10 ? sg : sg | ((m | 0x800000) >> (14 - e)); return e > 30 ? sg | 0x7bff : sg | (e << 10) | (m >> 13); }
  /* il valore di |ψ|² sopra il quale sta la quota q della probabilità, letto dalla griglia con un istogramma logaritmico (per le scene che cambiano a ogni fotogramma) */
  function quota(Q, max, q) { var B = 400, H = new Float64Array(B), tot = 0, i, k = B / 14, s = 0; for (i = 0; i < Q.length; i++) { if (!(Q[i] > 0)) continue; H[Math.min(B - 1, Math.max(0, Math.floor(-Math.log(Q[i] / max) * k)))] += Q[i]; tot += Q[i]; } for (i = 0; i < B; i++) { s += H[i]; if (s >= q * tot) return max * Math.exp(-(i + 0.5) / k); } return max / 40; }
  function nube(T, opz) {
    if (!disponibile(T)) return null; var N = opz.lati || opz.N || (telefono() ? 56 : 80), L = opz.L, V = N * N * N, D = new Uint16Array(V * 2), R = new Float32Array(V), I = new Float32Array(V), Q = new Float32Array(V);
    var x = new T.DataTexture3D(D, N, N, N); x.format = T.RGFormat; x.type = T.HalfFloatType; x.internalFormat = 'RG16F'; x.minFilter = x.magFilter = T.LinearFilter; x.unpackAlignment = 1;
    var u = comuni(T, L, opz); u.uT.value = x; u.uRif = { value: 1 }; u.uCos = { value: 1 }; u.uFase.value = opz.stati ? -300 : opz.due ? -200 : opz.reale === false ? 0 : -100;
    function riempi(psi, griglia, soglia) {
      var max = 0, i = 0, a, b, c, p; for (a = 0; a < N; a++) for (b = 0; b < N; b++) for (c = 0; c < N; c++) { p = griglia ? griglia(c, b, a) : psi(((c + 0.5) / N * 2 - 1) * L, ((b + 0.5) / N * 2 - 1) * L, ((a + 0.5) / N * 2 - 1) * L); if (typeof p === 'number') { R[i] = p; I[i] = 0; } else { R[i] = p.re; I[i] = p.im; } Q[i] = opz.due ? R[i] + I[i] : R[i] * R[i] + I[i] * I[i]; if (Q[i] > max) max = Q[i]; i++; }
      if (!(max > 0)) max = 1e-30; if (!(soglia > 0)) soglia = quota(Q, max, 0.9);
      /* si salva ψ·|ψ|^(−½) in mezza precisione: il segno passa per zero sui nodi. Il tetto taglia solo il picco sul nucleo */
      var tet = opz.due ? max : Math.sqrt(Math.min(max, soglia * 90)); for (i = 0; i < V; i++) { var m = opz.due ? R[i] + I[i] : Math.sqrt(Q[i]), s = m > 0 ? Math.sqrt(Math.min(1, m / tet)) / m : 0; D[i * 2] = mezzo(R[i] * s); D[i * 2 + 1] = mezzo(I[i] * s); }
      u.uRif.value = (opz.due ? tet : tet * tet) / soglia; x.needsUpdate = true;
    }
    riempi(opz.psi, opz.griglia, opz.soglia); var o = maglia(T, L, u, false);
    /** cambia la funzione d'onda senza rifare la scena */
    o.userData.aggiorna = function (psi, soglia) { riempi(psi, null, soglia); }; return o;
  }
  function atomo(T, opz) {
    if (!disponibile(T)) return null; var N = 1024, D = new Uint8Array(N * 4), V = [], max = 0, i; for (i = 0; i < N; i++) { var q = opz.profilo((i + 0.5) / N * opz.R); V.push(q); max = Math.max(max, q[0]); }
    V.forEach(function (q, i) { D[i * 4] = 255 * Math.min(1, q[1]); D[i * 4 + 1] = 255 * Math.min(1, q[2]); D[i * 4 + 2] = 255 * Math.min(1, q[3]); D[i * 4 + 3] = 255 * Math.sqrt(q[0] / max); });
    var x = new T.DataTexture(D, N, 1, T.RGBAFormat); x.minFilter = x.magFilter = T.LinearFilter; x.needsUpdate = true; var u = comuni(T, opz.R, opz); u.uT.value = x; return maglia(T, opz.R, u, true);
  }
  g.BSINubeVolume = { nube: nube, atomo: atomo, disponibile: disponibile, attrezzi: { mezzo: mezzo, quota: quota } };
})(typeof window !== 'undefined' ? window : globalThis);
