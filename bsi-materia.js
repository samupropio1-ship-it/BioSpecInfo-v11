/* ═══════════════════════════════════════════════════════════════════════════
   bsi-materia.js — 🪨 la materia vera nelle scene 3D (v363)
   BioSpecInfo · © Samuele Pio Provenzano

   Perché una scena sembra un cartone animato: superfici tutte uguali e lucide
   come plastica, e luce sommata sui colori dello schermo invece che
   sull'energia. Qui si tolgono le due cause, per ogni materiale illuminato
   delle scene in luce da studio (bsi-realismo.js):

   · LUCE LINEARE. I colori scritti nell'app sono codificati per lo schermo
     (gamma 2,2). Prima di illuminarli si riportano all'energia, si sommano le
     luci, e solo alla fine si torna allo schermo. Le alte luci non si tagliano:
     le comprime la curva da pellicola (ACES, approssimazione di Narkowicz).
   · PIGMENTI. La regola sui colori troppo accesi sta in bsi-risoluzione.js, e
     vale anche per le scene che non passano di qui (v376).
   · GRANA. Rumore frattale tridimensionale legato all'oggetto (non scivola
     quando si muove, non ha cuciture): piccole irregolarità della superficie,
     della ruvidità e del colore. La grana più fine di un pixel si spegne da sé.
   · LUCE CHE ENTRA. Pelle, tessuti, cera, molecole disegnate: la luce passa il
     confine dell'ombra e si scalda. Non è un calcolo di trasporto: è il modello
     «avvolto» (wrap lighting), una buona imitazione a costo quasi nullo.

   Le famiglie: corpo (di serie) · tessuto · proteina · metallo · pietra · carta · liscia.
   Una scena sceglie con mesh.userData.materia = 'tessuto'; se tace decide il
   materiale. API: BSIMateria.vesti(S, mesh, materiale) · .FAMIGLIE
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  /*            rilievo  freq   macchie ruvidità± luce che entra (colore)       lucido  ruvido minimo  graffi */
  var FAM = {
    corpo:   { ri: 0.0005, fr: 34, ma: 0.05, ru: 0.12, en: [0.30, 0.24, 0.20], lu: 0.45, rm: 0.34, gr: 0 },
    tessuto: { ri: 0.0042, fr: 15, ma: 0.16, ru: 0.16, en: [0.62, 0.20, 0.13], lu: 0.75, rm: 0.42, gr: 0 },
    proteina: { ri: 0.0022, fr: 30, ma: 0.05, ru: 0.12, en: [0.42, 0.34, 0.28], lu: 0.4, rm: 0.5, gr: 0 },
    metallo: { ri: 0.00002, fr: 90, ma: 0.03, ru: 0.09, en: [0, 0, 0], lu: 0, rm: 0.16, gr: 1 },
    pietra:  { ri: 0.012, fr: 20, ma: 0.32, ru: 0.15, en: [0.05, 0.05, 0.05], lu: 0, rm: 0.62, gr: 0 },
    carta:   { ri: 0.004, fr: 60, ma: 0.05, ru: 0.08, en: [0.20, 0.18, 0.15], lu: 0, rm: 0.75, gr: 0 },
    liscia:  { ri: 0, fr: 20, ma: 0.03, ru: 0.05, en: [0.14, 0.14, 0.14], lu: 0.5, rm: 0.2, gr: 0 }
  };
  var V0 = 'varying vec3 vMat;\nuniform float mUni;\n',
    V1 = '\n{ vec3 mS = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\n mS *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));\n#endif\n vMat = position*mS*mUni; }\n';
  /* rumore a valori con la sua pendenza esatta (Quilez): .x quota, .yzw gradiente */
  var F0 = 'varying vec3 vMat;\nuniform float mAcceso, mGrana, mTono, mRi, mFr, mMa, mRu, mGr, mRm; uniform vec3 mEn;\n' +
    'float mH(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }\n' +
    'vec4 mN(vec3 x){ vec3 i = floor(x), w = fract(x), u = w*w*w*(w*(w*6. - 15.) + 10.), du = 30.*w*w*(w*(w - 2.) + 1.); float a = mH(i), b = mH(i + vec3(1,0,0)), c = mH(i + vec3(0,1,0)), d = mH(i + vec3(1,1,0)), e = mH(i + vec3(0,0,1)), f = mH(i + vec3(1,0,1)), g = mH(i + vec3(0,1,1)), h = mH(i + vec3(1,1,1)); float k0 = a, k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + g, k6 = a - b - e + f, k7 = -a + b + c - d + e - f - g + h; return vec4(-1. + 2.*(k0 + k1*u.x + k2*u.y + k3*u.z + k4*u.x*u.y + k5*u.y*u.z + k6*u.z*u.x + k7*u.x*u.y*u.z), 2.*du*vec3(k1 + k4*u.y + k6*u.z + k7*u.y*u.z, k2 + k5*u.z + k4*u.x + k7*u.z*u.x, k3 + k6*u.x + k5*u.y + k7*u.x*u.y)); }\n' +
    'vec3 mACES(vec3 x){ return clamp((x*(2.51*x + .03))/(x*(2.43*x + .59) + .14), 0., 1.); }\n';
  var F_COL = '\nfloat mPx = 1., mG = 0.; vec4 mR = vec4(0.);\nif (mAcceso > .5) { vec4 l0 = vec4(0.); if (mGrana > .5) { vec3 mq = vMat*mFr; mPx = max(length(dFdx(mq)), length(dFdy(mq)));\n' +
    ' float a0 = 1. - smoothstep(.35, 1.1, mPx), a1 = 1. - smoothstep(.35, 1.1, mPx*2.7), a2 = 1. - smoothstep(.35, 1.1, mPx*7.1);\n' +
    ' vec4 n0 = mN(mq), n1 = mN(mq*2.7 + 11.3), n2 = mN(mq*7.1 + 5.7); l0 = mN(mq*.21 + 3.1); mR = vec4(n0.x*a0 + .5*n1.x*a1 + .25*n2.x*a2, n0.yzw*a0 + 1.35*n1.yzw*a1 + 1.77*n2.yzw*a2);\n' +
    ' if (mGr > .5) { vec4 s = mN(mq*vec3(.35, 9., 9.)); mG = s.x*(1. - smoothstep(.35, 1.1, mPx*9.)); } }\n' +
    ' vec3 c = pow(max(diffuseColor.rgb, vec3(0.)), vec3(2.2)); float lu = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(lu), c, .9); diffuseColor.rgb = c*max(.1, 1. + mMa*(l0.x*1.1 + mR.x*.7)); }\n';
  var F_RUV = '\nif (mAcceso > .5) roughnessFactor = clamp(max(roughnessFactor, mRm)*(1. + mRu*(mR.x + 1.6*mG)), .06, 1.);\n';
  var F_NOR = '\nif (mAcceso > .5 && mGrana > .5 && mRi > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), dx = dFdx(vMat), dy = dFdy(vMat); float hx = dot(mR.yzw, dx)*mFr*mRi, hy = dot(mR.yzw, dy)*mFr*mRi; float ks = length(sx)/max(length(dx), 1e-9); hx *= ks; hy *= ks; vec3 ta = cross(sy, normal), tb = cross(normal, sx); float dt = dot(sx, ta); dt *= float(gl_FrontFacing)*2. - 1.; vec3 gr = sign(dt)*(hx*ta + hy*tb); vec3 nn = abs(dt)*normal - gr; if (dot(nn, nn) > 1e-30) normal = normalize(nn); }\n';
  var F_CC = '\n#ifdef CLEARCOAT\nif (mAcceso > .5) clearcoatNormal = normalize(mix(geometryNormal, normal, .55));\n#endif\n';
  var F_EM = '\nif (mAcceso > .5) totalEmissiveRadiance = pow(max(totalEmissiveRadiance, vec3(0.)), vec3(2.2))*1.6;\n';
  /* la luce che entra: solo dalla prima luce, quella principale */
  var F_ENT = '\n#if NUM_DIR_LIGHTS > 0\nif (mAcceso > .5) { float nl = dot(normal, directionalLights[0].direction), w = max(0., (nl + .55)/1.55); w = w*w - max(0., nl)*max(0., nl); vec3 al = material.diffuseColor/max(.05, max(material.diffuseColor.r, max(material.diffuseColor.g, material.diffuseColor.b))); float bordo = pow(1. - max(0., dot(normal, geometry.viewDir)), 3.); reflectedLight.directDiffuse += directionalLights[0].color*material.diffuseColor*mEn*al*(max(0., w)*1.3 + .22*bordo); }\n#endif\n';
  var F_FIN = '\nif (mAcceso > .5) { vec3 c = max(gl_FragColor.rgb, vec3(0.)); if (mTono > .5) c = mACES(c*1.12); gl_FragColor.rgb = pow(c, vec3(1./2.2)); }\n';

  /* le lamelle del cervelletto: solchi fini in piani che passano per l'asse destra–sinistra della sua sostanza bianca. Sotto il millimetro la risonanza non le vede: sono aggiunte */
  var L0 = 'uniform vec3 mLc, mLa; vec3 mLg = vec3(0.); float mLs = 0.;\n';
  var L_COL = '\nif (mAcceso > .5) { vec3 d = vMat - mLc, e1 = normalize(cross(mLa, vec3(0., 1., 0.))), e2 = cross(mLa, e1); float a = dot(d, e1), b = dot(d, e2), r2 = max(a*a + b*b, .002); vec4 w0 = mN(vMat*9. + 4.); float f = atan(b, a)*96. + w0.x*5.; float px = max(length(vec2(dFdx(a), dFdy(a))), length(vec2(dFdx(b), dFdy(b))))*96./sqrt(r2); float k = 1. - smoothstep(1.1, 3., px), s = sin(f*.5), g = exp(-7.*s*s); mLs = g*k; mLg = k*7.*g*s*cos(f*.5)*((e2*a - e1*b)*96./r2 + w0.yzw*45.); diffuseColor.rgb *= 1. - .62*mLs - .2*(1. - k); }\n';
  function famiglia(o, m) { var f = o.userData.materia || m.userData.materia; if (f && FAM[f]) return f; if (m.metalness > 0.5) return 'metallo'; if (m.transparent || o.userData.ombra === false) return 'liscia'; return 'corpo'; }
  function comuni(S) { return S._mat || (S._mat = { mAcceso: { value: 0 }, mGrana: { value: 1 }, mTono: { value: 1 }, mUni: { value: 1 } }); }
  function aggancia(testo, dopo, cosa) { var k = '#include <' + dopo + '>'; if (testo.indexOf(k) < 0) throw new Error('manca ' + dopo); return testo.replace(k, k + cosa); }
  /** un materiale illuminato riceve la sua grana. Una volta sola; quelli con uno shader proprio non si toccano */
  function vesti(S, o, m) {
    if (!m || m.__materia || !m.isMeshStandardMaterial || !S.ren.capabilities.isWebGL2 || m.hasOwnProperty('onBeforeCompile')) return false;
    var nome = famiglia(o, m), f = FAM[nome], u = comuni(S), p = { mRi: { value: f.ri }, mFr: { value: f.fr }, mMa: { value: m.map ? 0 : f.ma }, mRu: { value: f.ru }, mGr: { value: f.gr }, mRm: { value: m.userData.specchio ? 0 : f.rm }, mEn: { value: new S.T.Vector3().fromArray(f.en) } };
    var la = m.userData.lamelle; m.__materia = nome; m.__prima = { clearcoat: m.clearcoat, roughness: m.roughness }; if (m.clearcoat != null && m.clearcoat > 0) m.clearcoat *= f.lu;
    m.onBeforeCompile = function (s) {
      var k; for (k in u) s.uniforms[k] = u[k]; for (k in p) s.uniforms[k] = p[k];
      s.vertexShader = V0 + aggancia(s.vertexShader, 'begin_vertex', V1); var F = F0 + s.fragmentShader;
      if (la) { s.uniforms.mLc = { value: la.centro }; s.uniforms.mLa = { value: la.asse }; F = L0 + F; } F = aggancia(F, 'color_fragment', F_COL + (la ? L_COL : '')); F = aggancia(F, 'roughnessmap_fragment', F_RUV); F = aggancia(F, 'normal_fragment_maps', la ? F_NOR.replace(/dot\(mR\.yzw, (d[xy])\)\*mFr\*mRi/g, '(dot(mR.yzw, $1)*mFr*mRi + dot(mLg, $1)*.0045)') : F_NOR); F = aggancia(F, 'clearcoat_normal_fragment_begin', F_CC); F = aggancia(F, 'emissivemap_fragment', F_EM); F = aggancia(F, 'lights_fragment_end', F_ENT);
      s.fragmentShader = aggancia(F, 'tonemapping_fragment', F_FIN);
    };
    m.customProgramCacheKey = function () { return la ? 'bsi-materia-lamelle' : 'bsi-materia'; }; m.needsUpdate = true; return true;
  }
  /** a ogni disegno: accesa o spenta, e chi fa la curva da pellicola (la resa «cinema» se c'è, altrimenti il materiale) */
  function stato(S, si, raggio) { var u = comuni(S), Q = g.BSIRisoluzione; u.mGrana.value = S.ren.domElement.width < 260 || Q && Q.fattore && Q.fattore() < 0.6 ? 0 : 1;   /* nel pallino e su un telefono che fatica la grana si spegne: restano luce e tono */ u.mAcceso.value = si ? 1 : 0; u.mTono.value = S._post ? 0 : 1; if (raggio) u.mUni.value = 1 / raggio; }
  g.BSIMateria = { FAMIGLIE: FAM, vesti: vesti, stato: stato, famiglia: famiglia };
})(typeof window !== 'undefined' ? window : globalThis);
