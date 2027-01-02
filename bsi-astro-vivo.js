/* ═══════════════════════════════════════════════════════════════════════════
   bsi-astro-vivo.js — 🌠 la materia delle scene di astronomia (v375)
   BioSpecInfo · © Samuele Pio Provenzano

   Attrezzi comuni alle schede astro, disegnati con formule e rumore, nessuna fotografia:
   · galassie: un atlante di galassie volumetriche (bsi-galassie-vere.js) ritratte una volta
     sola e poi posate a centinaia nello spazio, ognuna con tipo, inclinazione e verso propri;
   · gas: il guscio espulso da una stella, attraversato raggio per raggio;
   · politropo: una stella aperta a spicchio, con la temperatura calcolata dalla Lane–Emden;
   · volta: il cielo di giorno e al crepuscolo per diffusione singola (Rayleigh + Mie);
   · suolo, velo, plasma: colline all'orizzonte, dischi sfumati, gas caldo di sfondo.
   Filamenti e grana sono rumore: danno l'aspetto, non la posizione di un oggetto reale.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  function C() { return g.BSICinema; }
  function V() { return g.BSIGalVere; }
  var tavole = null;
  /* solo le funzioni di rumore del motore, senza la camera del riquadro */
  function rumore() { return 'uniform sampler2D uNo;\n' + C().RUMORE.split('\n').filter(function (r) { return /^(float (no3|fbm3|fbm2|dado)|vec3 nero)/.test(r); }).join('\n') + '\n'; }
  function tavola(T) { return tavole || (tavole = C().tavola(T)); }
  var VOL = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  function pronto() { return !!(C() && C().RUMORE && V() && V().oggetto); }
  function segueOcchio(T, M, U) { var inv = new T.Matrix4(); M.userData.ombra = false; M.frustumCulled = false; M.onBeforeRender = function (r, s, cam) { inv.copy(M.matrixWorld).invert(); U.uC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); }; return M; }

  /* ── 1. atlante di galassie ── sedici ritratti 256×256, uno per fotogramma */
  var RITRATTI = [['SBb', 0.35], ['Sb', 0.75], ['Sc', 0.2], ['Sb', 1.28], ['SBc', 0.6], ['Sa', 1.0], ['E1', 0], ['Sc', 1.1], ['Sb', 0.1], ['S0', 1.2], ['SBb', 0.95], ['E4', 0.4], ['Irr', 0.3], ['Sc', 0.7], ['Sb', 1.5], ['Irr', 0.9]];
  function ritratti(S, T) {
    fluido(S); if (S._atlGal) return S._atlGal;
    var L = 256, rt = new T.WebGLRenderTarget(4 * L, 4 * L, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, depthBuffer: false, stencilBuffer: false }), k = 0, sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 400), tipi = g.BSIAstroGalassie && g.BSIAstroGalassie.TIPI || g.BSIAstroGalassie && g.BSIAstroGalassie.tipi || {}, pulito = 0;
    cam.up.set(0, 0, 1); S._atlGal = { tex: rt.texture, rt: rt, fatti: function () { return k; } };
    function parametri(n) { return tipi[n] || (n.charAt(0) === 'E' ? { ell: +n.charAt(1) / 10 } : n === 'Irr' ? { irr: true } : n === 'S0' ? { fb: 0.42, m: 0, pitch: 0, giovani: 0, polv: 0, barra: 0, eps: 0 } : { fb: n === 'Sa' ? 0.3 : n.slice(-1) === 'b' ? 0.16 : 0.07, m: 2, pitch: n === 'Sa' ? 8 : n.slice(-1) === 'b' ? 13 : 20, giovani: n === 'Sa' ? 0.07 : n.slice(-1) === 'b' ? 0.14 : 0.23, polv: 0.09, barra: n.slice(0, 2) === 'SB' ? 1.05 : 0, eps: 0.34 }); }
    function uno() {
      if (k >= 16) return false;
      var R = S.ren, q = RITRATTI[k], o = V().oggetto(T, parametri(q[0]), { passi: 34, luce: 1.15 }), prima = R.getRenderTarget(), col = new T.Color(), al = R.getClearAlpha(), ac = R.autoClear; R.getClearColor(col);
      o.material.uniforms.uTe.value = 37 * k; o.material.uniforms.uFa.value = 1.7 * k; sc.add(o); cam.position.set(0, -108 * Math.sin(q[1]), 108 * Math.cos(q[1]) + 1e-3); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      rt.scissorTest = true; rt.viewport.set((k % 4) * L, (k >> 2) * L, L, L); rt.scissor.copy(rt.viewport); R.setClearColor(0x000000, 0); R.autoClear = true;
      R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.setRenderTarget(prima); R.setClearColor(col, al); R.autoClear = ac;
      sc.remove(o); o.geometry.dispose(); o.material.dispose(); k++; return true;
    }
    S._atlGal.giro = function () { if (k < 16 && S.ren) { uno(); S.sporca = true; return true; } if (!pulito) { pulito = 1; S.sporca = true; } return false; };
    if (g.BSIRisoluzione && g.BSIRisoluzione.rinasce) g.BSIRisoluzione.rinasce(S.ren, function () { k = pulito = 0; if (S.fotogrammi.indexOf(S._atlGal.giro) < 0) S.fotogrammi.push(S._atlGal.giro); });
    return S._atlGal;
  }
  /* lista di {d: diametro in unità di scena, tipo: 0–15 (facoltativo), c: [r, g, b], l: luce}; le posizioni si scrivono in .p (x, y, z) e poi .pronta() */
  function galassie(S, T, lista, seme) {
    var n = lista.length, r = C().seme(seme || 11), P = new Float32Array(3 * n), A = new Float32Array(4 * n), K = new Float32Array(3 * n), at = ritratti(S, T), i;
    if (at.fatti() < 16 && S.fotogrammi.indexOf(at.giro) < 0) S.ogniFotogramma(at.giro);   /* anche dopo un S.pulisci() */
    for (i = 0; i < n; i++) { var o = lista[i], u = r(); if (o.p) { P[3 * i] = o.p[0]; P[3 * i + 1] = o.p[1]; P[3 * i + 2] = o.p[2]; } A[4 * i] = o.tipo != null ? o.tipo : Math.floor(r() * 16); A[4 * i + 1] = 6.283 * r(); A[4 * i + 2] = o.d; A[4 * i + 3] = o.l == null ? 1 : o.l; var c = o.c || [1, 0.94 + 0.06 * u, 0.88 + 0.16 * u]; K.set(c, 3 * i); }
    var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('a', new T.BufferAttribute(A, 4)); ge.setAttribute('k', new T.BufferAttribute(K, 3));
    var U = { uA: { value: at.tex }, uPx: { value: 400 }, uS: { value: 1 }, uMin: { value: 2.2 } };
    var m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 a; attribute vec3 k; uniform float uPx, uS, uMin; varying vec4 vA; varying vec3 vK; void main(){ vec4 m = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*m; float s = a.z*uS*uPx/max(.01, -m.z); gl_PointSize = clamp(s, uMin, 900.); vA = vec4(a.x, cos(a.y), sin(a.y), a.w*clamp(s/uMin, .25, 1.)); vK = k; }',
      fragmentShader: 'uniform sampler2D uA; varying vec4 vA; varying vec3 vK; void main(){ vec2 q = gl_PointCoord - .5; q = vec2(q.x*vA.y - q.y*vA.z, q.x*vA.z + q.y*vA.y); float f = smoothstep(.5, .42, length(q)); vec2 t = vec2(mod(vA.x, 4.), floor(vA.x/4.)); vec4 c = texture2D(uA, (t + clamp(q + .5, .004, .996))/4.); gl_FragColor = vec4(c.rgb*vK, c.a)*f*vA.w; }' }); m.toneMapped = false;
    var M = new T.Points(ge, m), mis = new T.Vector2(); M.frustumCulled = false; M.userData.ombra = false; M.onBeforeRender = function (R, s, cam) { var rt = R.getRenderTarget(), h = rt && !R.__pieno ? rt.height : R.getDrawingBufferSize(mis).y; U.uPx.value = h / (2 * Math.tan(cam.fov * Math.PI / 360)); };
    M.p = P; M.dati = A; M.scala = function (x) { U.uS.value = x; }; M.pronta = function () { ge.attributes.position.needsUpdate = true; }; M.luce = function () { ge.attributes.a.needsUpdate = true; }; return M;
  }
  /* un fondo di galassie lontanissime, sparse su una sfera di raggio R */
  function profondo(S, T, R, n, l) { var r = C().seme(91), L = [], i; for (i = 0; i < (n || 260); i++) { var z = 2 * r() - 1, f = 6.283 * r(), s = Math.sqrt(1 - z * z), h = Math.pow(r(), 5), q = R * (0.8 + 0.2 * r()); L.push({ p: [q * s * Math.cos(f), q * s * Math.sin(f), q * z], d: R * (0.010 + 0.075 * h), l: (l || 0.55) * (0.35 + 0.65 * r()), c: [1, 0.72 + 0.25 * r(), 0.55 + 0.45 * r()] }); } var M = galassie(S, T, L, 92); M.renderOrder = -7; return M; }

  /* ── 2. gas espulso ── sfera di raggio 1: si scala con M.scale; .et = età da 0 a 1, .tipo 0 nebulosa planetaria, 1 resto di supernova */
  function gas(T, o) {
    o = o || {}; var U = { uNo: { value: tavola(T) }, uC: { value: new T.Vector3() }, uE: { value: 0 }, uT: { value: 0 }, uTi: { value: o.tipo || 0 }, uF: { value: 1 } };
    var m = new T.ShaderMaterial({ uniforms: U, defines: { PASSI: o.passi || 44 }, side: T.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: VOL,
      fragmentShader: 'varying vec3 vP; uniform vec3 uC; uniform float uE, uT, uTi, uF;\n' + rumore() + [
        'float fil(vec3 p){ float a = 1. - abs(2.*fbm3(p)/.9375 - 1.); a *= a; a *= a; return a*a; }',
        'vec4 pn(vec3 p){ float r = length(p); vec3 q = p*vec3(1., 1., .74); float w = (fbm2(p*2.6 + 3.) - .46)*.30, s = length(q) + w, f = fil(p*4.6 + 7.), g2 = fil(p*9.5 + 2.);',
        '  float dentro = exp(-pow((s - .40)/.10, 2.)), fuori = exp(-pow((s - .56)/.060, 2.)), al = exp(-pow((r - .82)/.10, 2.))*.07, cav = smoothstep(.10, .34, s);',
        '  vec3 c = vec3(.03, .62, .50)*dentro*(.10 + 1.0*g2 + .6*f)*cav*1.0 + vec3(1., .10, .07)*fuori*(.06 + 2.6*f + 1.1*g2)*1.1 + vec3(1., .40, .08)*fuori*g2*f*1.6 + vec3(.06, .14, .55)*exp(-r*r*16.)*.22 + vec3(.55, .12, .16)*al*smoothstep(.985, .84, r)*(.08 + 2.*f);',
        '  return vec4(c, (fuori*f*1.6 + dentro*.25)); }',
        'vec4 sn(vec3 p){ float r = length(p); float w = (fbm2(p*3.2 + 1.) - .46)*.26, s = r + w, f = fil(p*5.2 + 4. + w*3.), g2 = fil(p*12. + 9.), u = no3(p*3.1 + 20.);',
        '  float guscio = exp(-pow((s - .74)/.055, 2.)), urto = exp(-pow((r + w*.35 - .88)/.018, 2.)), corpo = smoothstep(.80, .30, s)*smoothstep(.02, .30, s);',
        '  vec3 e = mix(vec3(1., .16, .07), vec3(.18, .72, .48), smoothstep(.45, .66, u)); e = mix(e, vec3(1., .56, .16), smoothstep(.60, .78, g2));',
        '  vec3 c = e*(guscio*(.05 + 3.4*f + 1.2*g2) + corpo*(1.5*f + .7*g2*f))*.85 + vec3(.14, .34, 1.)*urto*(.10 + .9*pow(no3(p*9.), 2.))*.75 + vec3(.16, .32, .85)*corpo*.035;',
        '  c += vec3(1., .80, .52)*exp(-uE*11.)*(corpo + guscio)*3.; return vec4(c, guscio*f*1.2 + corpo*.15); }',
        'void main(){ vec3 d = normalize(vP - uC), o = uC; float b = dot(o, d), h = b*b - dot(o, o) + .98; if (h < 0.) discard; h = sqrt(h); float t0 = max(-b - h, 0.), t1 = -b + h; if (t1 < t0) discard; float ds = (t1 - t0)/float(PASSI), j = dado(gl_FragCoord.xy*.0137); vec3 col = vec3(0.); float tr = 1.;',
        '  for (int i = 0; i < PASSI; i++) { vec3 p = o + d*(t0 + (float(i) + j)*ds); p.xy += .02*sin(uT*.2 + p.yx*3.); vec4 q = uTi > .5 ? sn(p) : pn(p); col += tr*q.rgb*ds*3.; tr *= exp(-q.a*ds*1.6); }',
        '  col *= uF*mix(1.35, uTi > .5 ? .30 : .44, smoothstep(0., uTi > .5 ? .4 : .7, uE)); col = pow(1. - exp(-col), vec3(.4545)); gl_FragColor = vec4(col, clamp((1. - tr)*uF, 0., 1.)); }'].join('\n') }); m.toneMapped = false;
    var M = segueOcchio(T, new T.Mesh(new T.SphereGeometry(1, 48, 32), m), U); M.renderOrder = 4; M.u = U; M.passo = function (dt) { U.uT.value += dt; }; return M;
  }

  /* ── 3. politropo aperto ── sfera di raggio R; tab(x) → θ per x = r/R in [0, 1]; masse = raggi che racchiudono 50 % e 90 % della massa */
  function politropo(T, R) {
    var D = new Uint8Array(4 * 256), tx = new T.DataTexture(D, 256, 1, T.RGBAFormat); tx.magFilter = tx.minFilter = T.LinearFilter;
    var U = { uNo: { value: tavola(T) }, uC: { value: new T.Vector3() }, uTh: { value: tx }, uM: { value: new T.Vector2(0.3, 0.6) }, uT: { value: 0 }, uN: { value: 3 } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, transparent: true, depthWrite: false, extensions: { derivatives: true }, vertexShader: VOL.replace('vP = position', 'vP = position/' + R.toFixed(3)),
      fragmentShader: 'varying vec3 vP; uniform vec3 uC; uniform sampler2D uTh; uniform vec2 uM; uniform float uT, uN;\n' + rumore() + [
        'vec3 luce(float th){ float K = 1900. + 9800.*pow(th, 1.35); vec3 c = nero(K); return c*c*mix(vec3(1., .62, .34), vec3(1.), smoothstep(.25, .8, th)); }',
        'void main(){ vec3 o = uC/' + R.toFixed(3) + ', d = normalize(vP - o); float b = dot(o, d), cc = dot(o, o), q = max(0., cc - b*b), h = 1. - q; vec3 col = vec3(0.); float al = 0.;',
        '  float al0 = exp(-max(0., sqrt(q) - 1.)*9.)*.34*step(0., -b);',
        '  if (h > 0.) { h = sqrt(h); float t0 = -b - h, t1 = -b + h; vec3 p = o + d*t0; bool taglio = p.x > 0. && p.y < 0.; float t = t0; if (taglio) { float a = d.x < 0. ? -o.x/d.x : 1e5, c = d.y > 0. ? -o.y/d.y : 1e5; t = min(a < t0 ? 1e5 : a, c < t0 ? 1e5 : c); }',
        '    if (t <= t1) { p = o + d*t; float r = length(p); al = 1.;',
        '      if (taglio) { float th = texture2D(uTh, vec2(r, .5)).r, n = fbm3(p*7. + vec3(0., 0., uT*.06)), n2 = no3(p*26. - uT*.1); col = luce(clamp(th*(.93 + .16*n), 0., 1.))*(.16 + 1.25*th)*(.42 + .95*n + .25*n2); col += vec3(1., .86, .66)*exp(-r*r*26.)*1.1;',
        '        float w = fwidth(r)*1.3 + 1e-4; col = mix(col, vec3(.55, 1., .92), .85*(1. - smoothstep(w, 2.*w, abs(r - uM.x)))*step(.42, fract(atan(p.z, length(p.xy))*9.))); col = mix(col, vec3(1., .74, .36), .85*(1. - smoothstep(w, 2.*w, abs(r - uM.y)))*step(.42, fract(atan(p.z, length(p.xy))*14.)));',
        '        col += vec3(1., .5, .2)*exp(-abs(r - 1.)*60.)*.35; col *= .74 + .26*smoothstep(0., .25, max(p.x, -p.y)); }',
        '      else { float mu = clamp(dot(p, -d), 0., 1.), c1 = fbm3(p*5. + uT*.03), g1 = no3(p*34. + uT*.12), g2 = no3(p*71. - uT*.1); float e = .58 + .5*(c1 - .46) + .34*(g1 - .5) + .2*(g2 - .5); col = vec3(1., .34, .07)*pow(max(e, 0.), 1.8)*(.22 + 1.*mu)*1.7; col += vec3(1., .62, .22)*pow(max(e, 0.), 4.)*mu*1.2; } } }',
        '  if (al < .5) { float k = al0*(.7 + .6*fbm2(normalize(o + d*(-b))*4. + uT*.04)); col += vec3(1., .46, .16)*k; al = 0.; }',
        '  col = pow(1. - exp(-col*1.25), vec3(.4545)); gl_FragColor = vec4(col, al); }'].join('\n'), blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }); m.toneMapped = false;
    var M = segueOcchio(T, new T.Mesh(new T.SphereGeometry(R * 1.7, 40, 26), m), U); M.u = U; M.passo = function (dt) { U.uT.value += dt; };
    M.profilo = function (fn, m50, m90, n) { for (var i = 0; i < 256; i++) { D[4 * i] = Math.round(255 * Math.max(0, Math.min(1, fn(i / 255)))); D[4 * i + 3] = 255; } tx.needsUpdate = true; U.uM.value.set(m50, m90); U.uN.value = n; }; return M;
  }

  /* ── 4. la volta del cielo ── z allo zenit; .sole(vettore unitario). Diffusione singola, Terra sferica, scale 8 e 1,2 km */
  function volta(T, R) {
    var U = { uS: { value: new T.Vector3(0, 0, -1) }, uF: { value: 1 } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: [
      'varying vec3 vD; uniform vec3 uS; uniform float uF; const float RT = 6371., RA = 6431.;',
      'float fine(vec3 o, vec3 d, float r){ float b = dot(o, d), h = b*b - dot(o, o) + r*r; return h < 0. ? -1. : -b + sqrt(h); }',
      'void main(){ vec3 d = normalize(vD); d.z = max(d.z, .002); d = normalize(d); vec3 o = vec3(0., 0., RT + .2), br = vec3(5.8e-3, 13.5e-3, 33.1e-3), sr = vec3(0.), sm = vec3(0.); float bm = 6e-3, L = fine(o, d, RA), ds = L/16., oR = 0., oM = 0.;',
      '  for (int i = 0; i < 16; i++) { vec3 p = o + d*(float(i) + .5)*ds; float h = length(p) - RT, hr = exp(-h/8.)*ds, hm = exp(-h/1.2)*ds; oR += hr; oM += hm; float b = dot(p, uS), om = b > 0. ? 1. : smoothstep(-2., 6., sqrt(max(0., dot(p, p) - b*b)) - RT); if (om <= 0.) continue; float l = fine(p, uS, RA)/6., sR = 0., sM = 0.; for (int j = 0; j < 6; j++) { float q = max(0., length(p + uS*(float(j) + .5)*l) - RT); sR += exp(-q/8.)*l; sM += exp(-q/1.2)*l; }',
      '    vec3 a = exp(-(br*(oR + sR) + bm*1.1*(oM + sM) + vec3(1.0e-3, 2.1e-3, .1e-3)*(oR + sR)))*om; sr += a*hr; sm += a*hm; }',
      '  float mu = dot(d, uS), g1 = .78, fr = .0597*(1. + mu*mu), fm = .1194*((1. - g1*g1)*(1. + mu*mu))/((2. + g1*g1)*pow(1. + g1*g1 - 2.*g1*mu, 1.5)); vec3 c = 21.*(sr*br*fr + sm*bm*fm);',
      '  c += vec3(.0011, .0017, .0032) + vec3(.0030, .0042, .0034)*exp(-d.z*7.); c = pow(1. - exp(-c*uF), vec3(.4545)); gl_FragColor = vec4(c, 1.); }'].join('\n') }); m.toneMapped = false;
    var M = new T.Mesh(new T.SphereGeometry(R, 64, 40), m); M.renderOrder = -12; M.frustumCulled = false; M.userData.ombra = false; M.sole = function (v) { U.uS.value.set(v[0], v[1], v[2]).normalize(); }; return M;
  }
  /* il paesaggio: colline fino a ~3° sull'orizzonte e prato, in luce secondo l'altezza del Sole */
  function suolo(T, R) {
    var U = { uNo: { value: tavola(T) }, uS: { value: new T.Vector3(0, 0, -1) } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, transparent: true, depthWrite: false, depthTest: false, extensions: { derivatives: true }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec3 vD; uniform vec3 uS;\n' + rumore() + [
      'float colle(vec2 a, float k){ return fbm3(vec3(a*k, k)) ; }',
      'void main(){ vec3 d = normalize(vD); vec2 a = normalize(d.xy + 1e-5); float h = asin(d.z), px = fwidth(h) + 1e-5; float l1 = .060*colle(a, 2.2) - .004, l2 = .045*colle(a, 5.1) - .006, l3 = .018*colle(a, 11.) - .004 + .0035*no3(vec3(a*90., 3.)) ; if (h > max(l1, max(l2, l3)) + px) discard;',
      '  float gi = smoothstep(-.10, .25, uS.z), cr = smoothstep(-.22, .02, uS.z)*(1. - gi); vec3 am = vec3(.0035, .0050, .0075) + vec3(.34, .40, .46)*gi + vec3(.09, .055, .06)*cr, so = vec3(1., .88, .70)*gi*.9 + vec3(.8, .32, .12)*cr*.25;',
      '  vec3 base, neb = am*1.25 + so*.12; float fa; if (h < l3) { float di = h < -.004 ? 1./max(.004, -d.z) : 250.; vec2 q = a*min(di, 250.)*.9; float n = fbm3(vec3(q*1.1, 1.)), e = no3(vec3(q*9., 4.))*smoothstep(60., 6., di); base = mix(vec3(.050, .075, .022), vec3(.15, .145, .055), n) * (.7 + .6*e); fa = 1. - exp(-di*.006); } else if (h < l2) { base = vec3(.040, .066, .028)*(.6 + .8*no3(vec3(a*60., h*300.))); fa = .42; } else { base = vec3(.055, .07, .05); fa = .74; }',
      '  vec3 c = base*(am*2. + so*(.55 + .45*dot(a, normalize(uS.xy + 1e-5)))); c = mix(c, neb*.55, fa*.8); gl_FragColor = vec4(pow(1. - exp(-c*1.5), vec3(.4545)), smoothstep(0., 2.*px, max(l1, max(l2, l3)) + px - h)); }'].join('\n') }); m.toneMapped = false;
    var M = new T.Mesh(new T.SphereGeometry(R, 96, 64), m); M.frustumCulled = false; M.userData.ombra = false; M.sole = function (v) { U.uS.value.set(v[0], v[1], v[2]).normalize(); }; return M;
  }

  /* ── 5. velo ── un anello piatto sfumato e granuloso al posto di un disco di tinta unita */
  function velo(T, r0, r1, colore, opac, o) {
    o = o || {}; var c = new T.Color(colore), U = { uNo: { value: tavola(T) }, uK: { value: c }, uO: { value: opac }, uR: { value: new T.Vector2(r0, r1) } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: 'varying vec2 q; uniform vec3 uK; uniform float uO; uniform vec2 uR;\n' + rumore() + 'void main(){ float r = length(q), x = (r - uR.x)/(uR.y - uR.x), L = uR.y; if (x < 0. || x > 1.) discard; vec2 a = q/max(r, 1e-4); float s = no3(vec3(r/L*46., a*1.5)), n = fbm3(vec3(a*3., r/L*9.)); float b = smoothstep(0., .10, x)*smoothstep(1., .72, x), e = exp(-x*34.)*.9 + exp(-(1. - x)*34.)*.5*step(.001, uR.x); gl_FragColor = vec4(uK*uO*((.35 + .9*s*n*1.6)*b + e*.8), 1.); }' });
    var M = new T.Mesh(new T.RingGeometry(r0, r1, 160, 1), m); M.userData.ombra = false; M.opaco = function (x) { U.uO.value = x; }; return M;
  }
  /* ── 6. plasma ── gas caldissimo tutt'intorno (interno di una stella) */
  function plasma(T, R, o) {
    o = o || {}; var U = { uNo: { value: tavola(T) }, uT: { value: 0 }, uA: { value: new T.Color(o.a || 0x2a0a02) }, uB: { value: new T.Color(o.b || 0xff8a2a) }, uL: { value: o.luce || 0.5 } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: 'varying vec3 vD; uniform float uT, uL; uniform vec3 uA, uB;\n' + rumore() + 'void main(){ vec3 d = normalize(vD); float a = fbm3(d*2.4 + uT*.02), b = fbm3(d*5. + a*2.4 - uT*.03), c = 1. - abs(2.*fbm3(d*9. + b*1.8 + uT*.05)/.9375 - 1.); vec3 k = mix(uA*.5, uB, pow(smoothstep(.30, .80, b), 1.8))*(.10 + 1.1*a*a)*uL + uB*pow(c, 7.)*.30*uL; gl_FragColor = vec4(pow(1. - exp(-k), vec3(.4545)), 1.); }' }); m.toneMapped = false;
    var M = new T.Mesh(new T.SphereGeometry(R, 40, 26), m); M.renderOrder = -11; M.frustumCulled = false; M.userData.ombra = false; M.passo = function (dt) { U.uT.value += dt; }; return M;
  }
  /* ── 7. telo ── lo spazio curvo come superficie: vetro scuro con cerchi e raggi di luce; prende la forma e i colori della geometria (attributo color facoltativo) */
  function telo(T, o) {
    o = o || {}; var U = { uNo: { value: tavola(T) }, uK: { value: new T.Color(o.colore || 0x2f7fd0) }, uG: { value: new T.Vector2(o.passo || 0.5, o.raggi || 24) }, uFo: { value: 1 }, uRm: { value: o.raggio || 4 }, uL: { value: o.luce || 1 } };
    var m = new T.ShaderMaterial({ uniforms: U, vertexColors: !!o.colori, side: T.DoubleSide, transparent: true, depthWrite: true, extensions: { derivatives: true }, vertexShader: 'varying vec3 p, v; varying vec3 k; void main(){ p = position; vec4 m = modelViewMatrix*vec4(position, 1.); v = m.xyz;\n#ifdef USE_COLOR\n k = color;\n#else\n k = vec3(0.);\n#endif\n gl_Position = projectionMatrix*m; }',
      fragmentShader: 'varying vec3 p, v, k; uniform vec3 uK; uniform vec2 uG; uniform float uRm, uL, uFo;\n' + rumore() + ['float riga(float x, float w){ float f = abs(fract(x - .5) - .5)/max(fwidth(x)*uFo, 1e-5); return 1. - smoothstep(w, w + 1.2, f); }',
        'void main(){ float r = length(p.xy); vec2 a = p.xy/max(r, 1e-4); vec3 n = normalize(cross(dFdx(v), dFdy(v))), V = normalize(-v); if (dot(n, V) < 0.) n = -n; float fr = pow(1. - max(0., dot(n, V)), 2.5), an = atan(a.y, a.x)/6.28319*uG.y; an = a.x < -.999 && abs(a.y) < .01 ? .5 : an;',
        '  float c1 = riga(r/uG.x, .25), c2 = abs(fwidth(an))*uFo > .6 ? 0. : riga(an, .15)*smoothstep(.1, .35, r/uRm + .2); vec3 L = normalize(vec3(.4, .7, .6)), h = normalize(L + V); float sp = pow(max(0., dot(n, h)), 40.), gr = fbm2(vec3(p.xy*1.6, 2.));',
        '  vec3 base = uK*(.05 + .10*gr + .30*max(0., dot(n, L))*.5) + k*.75; vec3 c = base + (uK*1.1 + vec3(.12, .2, .22))*(c1*.42 + c2*.26) + uK*fr*.95 + vec3(.8, .92, 1.)*sp*.35; float b = smoothstep(uRm, uRm*.72, r); gl_FragColor = vec4(c*uL, b*(.62 + .3*fr + .2*max(c1, c2))); }'].join('\n') }); return m;
  }
  /* ── 8. bolla ── un fronte di plasma: luminoso di taglio, quasi trasparente di faccia, con filamenti che scorrono */
  function bolla(T, colore, forza) {
    var U = { uNo: { value: tavola(T) }, uK: { value: new T.Color(colore) }, uL: { value: forza || 1 }, uT: { value: 0 } };
    return new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, extensions: { derivatives: true }, vertexShader: 'varying vec3 p, v; void main(){ p = position; vec4 m = modelViewMatrix*vec4(position, 1.); v = m.xyz; gl_Position = projectionMatrix*m; }',
      fragmentShader: 'varying vec3 p, v; uniform vec3 uK; uniform float uL, uT;\n' + rumore() + 'void main(){ vec3 n = normalize(cross(dFdx(v), dFdy(v))), V = normalize(-v); float f = 1. - abs(dot(n, V)), a = fbm3(p*.55 + uT*.05), b = 1. - abs(2.*fbm3(p*1.3 + a*2. - uT*.08)/.9375 - 1.); gl_FragColor = vec4(uK*uL*(pow(f, 3.2)*(.55 + .9*a) + .05 + .20*pow(b, 5.)*(.3 + f)), 1.); }' });
  }
  /* ── 10. nastro ── una linea di luce larga (in punti dello schermo) al posto delle linee da un pixel: orbite, scie, raggi.
     M.metti(punti, n) la riscrive (punti = x,y,z di seguito); coda = true la fa svanire verso l'inizio */
  function nastro(T, max, colore, o) {
    o = o || {}; var P = new Float32Array(6 * max), D = new Float32Array(6 * max), Q = new Float32Array(4 * max), I = new Uint32Array(6 * Math.max(0, max - 1)), i, mis = new T.Vector2();
    for (i = 0; i < max; i++) { Q[4 * i] = 1; Q[4 * i + 2] = -1; if (i < max - 1) I.set([2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2], 6 * i); }
    var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('dopo', new T.BufferAttribute(D, 3)); ge.setAttribute('q', new T.BufferAttribute(Q, 2)); ge.setIndex(new T.BufferAttribute(I, 1)); ge.setDrawRange(0, 0);
    var U = { uK: { value: new T.Color(colore) }, uW: { value: o.larg || 3 }, uR: { value: new T.Vector2(400, 300) }, uO: { value: o.opac == null ? 1 : o.opac }, uC: { value: o.coda ? 1 : 0 } };
    var m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'attribute vec3 dopo; attribute vec2 q; uniform vec2 uR; uniform float uW; varying vec2 vQ; void main(){ vec4 a = projectionMatrix*modelViewMatrix*vec4(position, 1.), b = projectionMatrix*modelViewMatrix*vec4(dopo, 1.); vec2 d = (b.xy/max(b.w, 1e-3) - a.xy/max(a.w, 1e-3))*uR; d = length(d) > 1e-5 ? normalize(d) : vec2(1., 0.); a.xy += vec2(-d.y, d.x)*q.x*uW*3./uR*a.w; vQ = q; gl_Position = a; }',
      fragmentShader: 'varying vec2 vQ; uniform vec3 uK; uniform float uO, uC; void main(){ float x = abs(vQ.x), c = exp(-x*x*34.), h = exp(-x*x*5.)*.26, f = mix(1., vQ.y*vQ.y, uC); gl_FragColor = vec4((mix(uK, vec3(1.), .22)*c + uK*h)*uO*f*smoothstep(1., .8, x), 1.); }' });
    var M = new T.Mesh(ge, m); M.frustumCulled = false; M.userData.ombra = false;
    M.onBeforeRender = function (R) { var t = R.getRenderTarget(), c = R.domElement; if (t && R.__pieno) { var z = R.__pieno[1] / Math.max(1, c.clientHeight || 1); U.uR.value.set(t.width / z, t.height / z); return; } /* un tassello della foto gigante: la sua misura in punti dello schermo */ if (t) mis.set(t.width, t.height); else R.getDrawingBufferSize(mis); var k = mis.y / Math.max(1, c.clientHeight || mis.y); U.uR.value.set(mis.x / k, mis.y / k); };
    M.metti = function (p, n) {
      n = Math.min(n == null ? p.length / 3 : n, max); for (var i = 0; i < n; i++) { var j = Math.min(i, n - 2), a = 3 * i, b = 3 * j, c; for (c = 0; c < 3; c++) { P[6 * i + c] = P[6 * i + 3 + c] = p[a + c]; D[6 * i + c] = D[6 * i + 3 + c] = p[a + c] + (p[b + 3 + c] - p[b + c]); } Q[4 * i + 1] = Q[4 * i + 3] = i / Math.max(1, n - 1); }
      ge.attributes.position.needsUpdate = ge.attributes.dopo.needsUpdate = ge.attributes.q.needsUpdate = true; ge.setDrawRange(0, 6 * Math.max(0, n - 1)); return M; };
    M.colore = function (c) { U.uK.value.set(c); }; return M;
  }
  function linea(T, pts, colore, o) { var p = []; pts.forEach(function (x) { p.push(x[0], x[1], x[2]); }); return nastro(T, pts.length, colore, o).metti(p); }
  /* ── 11. involucro ── una parete di gas col colore dei vertici: luminosa di taglio, granulosa, trasparente di faccia */
  function involucro(T, forza, grana) {
    return new T.ShaderMaterial({ uniforms: { uNo: { value: tavola(T) }, uL: { value: forza || 1 }, uG: { value: grana || 1 } }, vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec3 p, v, n, k; void main(){ p = position; k = color; n = normalMatrix*normal; vec4 m = modelViewMatrix*vec4(position, 1.); v = m.xyz; gl_Position = projectionMatrix*m; }',
      fragmentShader: 'varying vec3 p, v, n, k; uniform float uL, uG;\n' + rumore() + 'void main(){ float f = 1. - abs(dot(normalize(n), normalize(v))), a = fbm3(p*uG), b = 1. - abs(2.*fbm3(p*uG*2.6 + a*2.)/.9375 - 1.); gl_FragColor = vec4(k*uL*(pow(f, 2.4)*(.5 + a) + .10*a + .45*pow(b, 6.)*(.3 + f)), 1.); }' });
  }
  /* ── 9. terreno ── una piana desertica per gli strumenti */
  function terreno(T, L) {
    var m = new T.ShaderMaterial({ uniforms: { uNo: { value: tavola(T) }, uL: { value: L } }, transparent: true, side: T.DoubleSide, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec2 p; uniform float uL;\n' + rumore() + 'float al(vec2 q){ return fbm3(vec3(q*1.7, 1.)) + .35*no3(vec3(q*9., 4.)) + .12*no3(vec3(q*31., 7.)); } void main(){ float e = .02, h = al(p), dx = al(p + vec2(e, 0.)) - h, dy = al(p + vec2(0., e)) - h; vec3 n = normalize(vec3(-dx, -dy, e*3.2)); float lu = max(0., dot(n, normalize(vec3(-.6, .35, .62)))); float ce = smoothstep(.62, .78, no3(vec3(p*6., 12.)))*smoothstep(.4, .8, no3(vec3(p*23., 3.))); vec3 c = mix(vec3(.17, .115, .075), vec3(.27, .20, .13), h)*(.16 + 1.15*lu); c = mix(c, vec3(.05, .065, .035)*(.4 + lu), ce*.8); gl_FragColor = vec4(pow(c, vec3(.62)), smoothstep(uL, uL*.62, length(p))); }' });
    var M = new T.Mesh(new T.CircleGeometry(L, 64), m); M.userData.ombra = false; return M;
  }
  /* il cielo vero di Hipparcos al posto dei puntini a caso; se manca il modulo torna null */
  function cielo(T, R, o) { return g.BSIMondi && g.BSIMondi.cielo ? g.BSIMondi.cielo(T, R, o || { forza: 0.55 }) : null; }

  /* ── fluidità ── le scene in volume costano per ogni pixel: in moto se ne disegnano quanti la scheda grafica regge (mediana di 6 fotogrammi attorno a 17–24 ms),
     appena la scena si ferma torna alla misura piena. L'ultimo valore buono resta nella memoria del dispositivo */
  function fluido(S) {
    if (S._fluido || S._quadro || !S.ren) return S; S._fluido = 1; var f = 0.6, L = [], prima = 0, blocco = 0, fermo = 0, R = S.ren;
    try { f = +g.localStorage.getItem('bsi-volume-f') || (g.innerWidth < 800 ? 0.5 : 0.75); } catch (e) { }
    function metti(x) { if (S._film) x = 1; if (Math.abs((R.__volume || 1) - x) < 0.02) return; R.__volume = x; var c = R.domElement, w = c.clientWidth, h = c.clientHeight; if (w && h && g.BSIRisoluzione) { R.setPixelRatio(g.BSIRisoluzione.dpr(w, h) * x); R.setSize(w, h, false); S.sporca = true; } }
    function giro() {
      if (S._film) { metti(1); return false; } var ora = g.performance.now(), d = ora - prima; prima = ora; if ((R.__volume || 1) !== f) metti(f);
      clearTimeout(fermo); fermo = setTimeout(function () { if (!S.attiva && S.box.isConnected && R.__volume !== 1) { metti(1); S.sporca = true; try { S.disegna(); } catch (e) { } } }, 260);
      if (S._atlGal && S._atlGal.fatti() < 16) { L = []; return false; } if (d > 4 && d < 2500) L.push(d); if (L.length >= 6) { var m = L.slice().sort(function (a, b) { return a - b; })[3], n = f; L = []; if (m > 24) { n = f * Math.max(0.55, Math.sqrt(18 / m)); blocco = ora + 12000; } else if (m < 17.6 && ora > blocco) { n = f * 1.12; blocco = ora + 1500; } var minimo = 0.62 / Math.max(1, g.devicePixelRatio || 1); n = Math.max(minimo, Math.min(1, n)); if (Math.abs(n - f) > 0.02) { f = n; try { g.localStorage.setItem('bsi-volume-f', f.toFixed(3)); } catch (e) { } } }
      return false;
    }
    S._giroFluido = giro; S.fotogrammi.push(giro); var p = S.pulisci; S.pulisci = function () { p.apply(S, arguments); S.fotogrammi.push(giro); }; return S;
  }

  g.BSIAstroVivo = { nastro: nastro, linea: linea, involucro: involucro, fluido: fluido,  pronto: pronto, galassie: galassie, profondo: profondo, ritratti: ritratti, gas: gas, politropo: politropo, volta: volta, suolo: suolo, velo: velo, plasma: plasma, telo: telo, bolla: bolla, terreno: terreno, cielo: cielo };
})(typeof window !== 'undefined' ? window : globalThis);
