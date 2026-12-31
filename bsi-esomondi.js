/* ═══════════════════════════════════════════════════════════════════════════
   bsi-esomondi.js — 🪐 pianeti di altre stelle, calcolati e non fotografati (v364)
   BioSpecInfo · © Samuele Pio Provenzano

   Nessuno ha mai visto la superficie di un esopianeta. L'aspetto qui è un'IPOTESI, guidata da
   quello che si sa: raggio e temperatura di equilibrio scelgono il tipo di mondo. Rilievi, nubi,
   colate e bande sono rumore calcolato in ogni punto della sfera, quindi nitidi a ogni distanza.
   Luce, terminatore, riflesso del mare e atmosfera seguono la stella della scena.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var M = g.BSIMondi; if (!M) return;
  var TIPI = ['oceano', 'roccia', 'lava', 'ghiacciato', 'ghiaccio', 'gas', 'caldo'];
  /* atmosfere: stessi campi di BSIMondi.ARIE */
  M.ARIE.eso_oceano = M.ARIE.terra; M.ARIE.eso_ghiacciato = [1.03, 0.004, [0.02, 0.045, 0.1], 0.002, [0.02, 0.02, 0.02], [0.95, 0.97, 1], 0.7, 3]; M.ARIE.eso_lava = [1.035, 0.007, [0.03, 0.02, 0.01], 0.006, [0.10, 0.12, 0.15], [1, 0.72, 0.45], 0.7, 2.2];
  M.ARIE.eso_gas = [1.025, 0.004, [0.03, 0.06, 0.12], 0.003, [0.06, 0.06, 0.07], [0.98, 0.94, 0.86], 0.6, 2]; M.ARIE.eso_ghiaccio = M.ARIE.nettuno; M.ARIE.eso_caldo = [1.05, 0.009, [0.05, 0.09, 0.2], 0.006, [0.06, 0.07, 0.1], [1, 0.85, 0.7], 0.65, 2.4];
  var VS = 'varying vec3 vO, vN, vP; varying mat3 vM; void main(){ vO = normalize(position); vN = normalMatrix*normal; vec4 m = modelViewMatrix*vec4(position, 1.); vP = m.xyz; vM = mat3(modelViewMatrix); gl_Position = projectionMatrix*m; }';
  var FS = [
    'varying vec3 vO, vN, vP; varying mat3 vM; uniform float uT, uSe, uNo;', '#include <common>', '#include <bsdfs>', '#include <lights_pars_begin>', M.RUM,
    'const mat3 GI = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6); float px; float fz(vec3 p, float f0){ float s = 0., a = .5, t = 0.; for (int i = 0; i < 9; i++) { float w = smoothstep(.9, .35, px*f0); if (w <= 0.) break; s += a*w*n31(p); t += a*w; p = GI*p*2.03 + vec3(1.7, 9.2, 3.1); f0 *= 2.03; a *= .53; } return t > 0. ? s/t : .5; }',
    'float cre(vec3 p, float f0){ float s = 0., a = .5, t = 0.; for (int i = 0; i < 8; i++) { float w = smoothstep(.9, .35, px*f0); if (w <= 0.) break; float n = 1. - abs(2.*n31(p) - 1.); s += a*w*n*n; t += a*w; p = GI*p*2.07 + vec3(3.1, 1.7, 7.4); f0 *= 2.07; a *= .52; } return t > 0. ? s/t : .3; }',
    /* distanza dalle due celle più vicine: crateri e crepe */
    'vec3 cel(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9., c = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 k = vec3(float(x), float(y), float(z)), q = k + .15 + .7*vec3(h31(i + k), h31(i + k + 17.3), h31(i + k + 41.7)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; c = h31(i + k + 5.); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), c); }',
    'float conca(vec3 p, float f){ vec3 c = cel(p*f); float R = .18 + .26*c.z*c.z, x = c.x/R; float w = smoothstep(.5, .12, px*f); return w*R*(x < 1. ? (x*x - 1.)*.55 + .12*smoothstep(.75, 1., x) : .12*exp(-(x - 1.)*5.)); }',
    'float quota(vec3 p){',
    '#ifdef OCEANO\n vec3 w = p*1.5 + uSe + .55*vec3(fb(p*1.9 + uSe), fb(p*1.9 + 4. + uSe), fb(p*1.9 + 8.)); float h = fz(w, 1.5) - .535; return h + max(0., h)*1.7*cre(p*5. + uSe, 5.);\n#endif',
    '#ifdef ROCCIA\n vec3 w = p + .02*vec3(n31(p*9.), n31(p*9. + 3.), n31(p*9. + 7.)); return .30*fz(p*2.2 + uSe, 2.2) + .07*cre(p*3.1 + uSe, 3.1) + .46*conca(w + uSe, 2.6) + .27*conca(w + uSe + 3., 6.) + .15*conca(w + uSe + 9., 14.) + .075*conca(w + uSe + 1., 33.) + .035*conca(w + uSe + 6., 80.);\n#endif',
    '#ifdef LAVA\n vec3 c = cel(p*3.4 + uSe + .5*fb(p*6.)); return .5*fz(p*3. + uSe, 3.) + .10*smoothstep(0., .22, c.y - c.x) + .1*cre(p*9., 9.);\n#endif',
    '#ifdef GELO\n return .10*fz(p*2.4 + uSe, 2.4) + .05*cre(p*vec3(3., 3., 5.) + .6*fb(p*3. + uSe) + uSe, 5.) + .03*cre(p*11. + uSe, 11.) + .10*conca(p + uSe, 7.);\n#endif',
    ' return 0.; }',
    /* bande che scorrono a velocità diverse, con vortici ai confini */
    'float bande(vec3 p, out float ve){ float la = asin(clamp(p.z, -1., 1.)); float w = 0.; vec3 q = p; for (int i = 0; i < 3; i++) { float k = float(i); float v = sin(la*11. + k*1.7 + uSe); float a = uT*.010*v; q = vec3(q.x*cos(a) - q.y*sin(a), q.y*cos(a) + q.x*sin(a), q.z); w += (n31(q*(5. + 6.*k)*vec3(1., 1., 2.4) + uSe + k) - .5)*(.115/(1. + .9*k)); }',
    '  ve = fz(vec3(q.xy*4.5, (la + w)*21.) + uSe, 14.); return la + w*(.6 + .8*fz(q*7. + uSe, 7.)); }',
    'void main(){ vec3 o = normalize(vO), N = normalize(vN), V = normalize(-vP), L = vec3(0., 0., 1.), I = vec3(0.); float m = 0.; px = length(fwidth(o));',
    '#if NUM_DIR_LIGHTS > 0\n for (int i = 0; i < NUM_DIR_LIGHTS; i++) { float l = dot(directionalLights[i].color, vec3(1.)); if (l > m) { m = l; L = directionalLights[i].direction; I = directionalLights[i].color; } }\n#endif',
    '#if NUM_POINT_LIGHTS > 0\n for (int i = 0; i < NUM_POINT_LIGHTS; i++) { float l = dot(pointLights[i].color, vec3(1.)); if (l > m) { m = l; L = normalize(pointLights[i].position - vP); I = pointLights[i].color; } }\n#endif',
    ' if (m < .01) { I = vec3(1.); L = normalize(vec3(-.6, .4, .7)); } I = I/max(max(I.r, I.g), I.b)*2.7; vec3 c = vec3(0.), em = vec3(0.); float sp = 0., la = o.z, h = 0., ril = 1.; vec3 Ng = N;',
    '#ifndef GASSOSO\n h = quota(o); { float e = max(px*.9, .0009); vec3 gr = vec3(quota(normalize(o + vec3(e, 0., 0.))), quota(normalize(o + vec3(0., e, 0.))), quota(normalize(o + vec3(0., 0., e))))/e - h/e; gr -= o*dot(gr, o);\n#ifdef OCEANO\n gr *= step(0., h)*.75;\n#endif\n N = normalize(vM*normalize(o - gr*.62)); }\n#endif',
    '#ifdef OCEANO\n float mare = step(h, 0.), fr = abs(la) + .12*(fz(o*4., 4.) - .5), um = fz(o*3. + 20. + uSe, 3.); vec3 te = mix(mix(vec3(.30, .21, .11), vec3(.06, .11, .03), smoothstep(.36, .60, um + .25*abs(la) - .1*step(abs(abs(la) - .42), .13))), vec3(.23, .19, .16), smoothstep(.10, .26, h)); te = mix(te, vec3(.82), smoothstep(.24, .36, h + .28*abs(la))); c = mix(te, mix(vec3(.010, .032, .075), vec3(.03, .16, .19), exp(h*34.)), mare); float gh = smoothstep(.80, .86, fr); c = mix(c, vec3(.78, .83, .88), gh); sp = mare*(1. - gh);\n#endif',
    '#ifdef ROCCIA\n float q = fz(o*3.7 + uSe + 5., 3.7); c = mix(vec3(.17, .11, .075), vec3(.42, .31, .22), smoothstep(.30, .68, q)); c = mix(c, vec3(.29, .27, .25), smoothstep(.5, .75, fz(o*1.6 + 9. + uSe, 1.6))); c *= .62 + 1.5*h; c = mix(c, vec3(.55, .47, .38), .35*smoothstep(.62, .8, fz(o*13. + uSe, 13.)));\n#endif',
    '#ifdef LAVA\n vec3 k = cel(o*3.4 + uSe + .5*fb(o*6.)), k2 = cel(o*11. + uSe + .5*fb(o*15.)); float cal = max(0., dot(normalize(vN), L)), mo = fz(o*2.1 + uSe + vec3(0., 0., uT*.004), 2.1); float cr = 1. - smoothstep(0., .05 + .10*mo, k.y - k.x), c2 = (1. - smoothstep(0., .06, k2.y - k2.x))*smoothstep(.45, .7, mo + .22*cal); float lago = smoothstep(.62 - .10*cal, .70, mo); float t = max(max(cr*(.55 + .45*n31(o*30. + uT*.1)), c2*.75), lago*(.62 + .38*fz(o*9. + uT*.02, 9.))); c = mix(vec3(.030, .026, .025), vec3(.085, .066, .058), fz(o*8., 8.)); em = vec3(3.6, .62, .06)*pow(t, 2.2) + vec3(2.4, 1.5, .5)*pow(t, 7.);\n#endif',
    '#ifdef GELO\n float v = cre(o*vec3(3., 3., 5.) + .6*fb(o*3. + uSe) + uSe, 5.), u = fz(o*5. + uSe, 5.); c = mix(vec3(.44, .53, .60), vec3(.74, .78, .81), u); c = mix(c, vec3(.36, .24, .17), .75*smoothstep(.62, .88, v)*smoothstep(.35, .62, fz(o*1.8 + uSe, 1.8))); c = mix(c, vec3(.42, .60, .72), .5*smoothstep(.55, .35, h*2.6)); sp = .12;\n#endif',
    '#ifdef GASSOSO\n float ve, b = bande(o, ve), s = .5 + .5*sin(b*17. + 1.3*sin(b*6. + uSe)), r = .5 + .5*sin(b*41. + uSe*2.); ',
    '#ifdef CALDO\n c = mix(vec3(.10, .045, .035), vec3(.30, .15, .10), s*.7 + .3*r)*(.55 + .9*ve); float gi = dot(normalize(vN), L); em = vec3(1.5, .20, .035)*(.10 + .9*pow(ve, 2.)*(1. - .55*s))*(.35 + .65*smoothstep(-1., .8, gi));\n#else\n#ifdef AZZURRO\n c = mix(vec3(.10, .26, .42), vec3(.26, .50, .60), .45*s + .3*ve + .25*(1. - abs(la))); c = mix(c, vec3(.80, .88, .92), .75*smoothstep(.66, .84, ve)*smoothstep(.5, .9, r));\n#else\n c = mix(mix(vec3(.36, .20, .11), vec3(.62, .45, .30), s), vec3(.80, .72, .60), .55*r*s + .35*smoothstep(.5, .8, ve)); { vec3 oc = normalize(vec3(cos(uSe), sin(uSe), -.38)); vec3 q = o - oc; q.z *= 1.9; float d = length(q)/.19; float f = 1. - smoothstep(.75, 1.15, d + .15*(ve - .5)); c = mix(c, vec3(.55, .19, .09)*(.7 + .6*fz(vec3(d*9. + atan(q.z, dot(q.xy, vec2(-sin(uSe), cos(uSe)))), 2., 1.), 9.)), f); }\n#endif\n c *= .72 + .55*ve;\n#endif\n#endif',
    ' float nl = dot(N, L), ng = dot(normalize(vN), L), te2 = smoothstep(-.10, .16, ng), nv = max(0., dot(N, V)); vec3 X = I*c*.318*max(0., nl)*smoothstep(-.02, .06, ng);',
    '#ifdef GASSOSO\n X = I*c*.318*max(0., ng)*pow(max(.05, nv), .22);\n#endif',
    ' if (sp > 0.) { vec3 H = normalize(L + V); float f = .02 + .98*pow(1. - max(0., dot(H, V)), 5.), e = sp > .5 ? 260. : 40.; X += I*sp*f*(e + 2.)/25.*pow(max(0., dot(normalize(vN), H)), e)*max(0., ng); }',
    /* nubi: due strati che scorrono, con l'ombra a terra */
    '#ifdef OCEANO\n float a = uT*.004, ca = cos(a), sa = sin(a); vec3 q = vec3(o.x*ca - o.y*sa, o.y*ca + o.x*sa, o.z); vec3 w = q*2.3 + uSe + 1.1*vec3(fb(q*2.6 + uSe + a), fb(q*2.6 + 6.), fb(q*2.6 + 11. - a)); float nb = fz(w*vec3(1., 1., 1.7), 4.), nu = smoothstep(.50, .70, nb + .07*cos(la*9.)); vec3 lo = L*vM; vec3 q2 = normalize(q + normalize(lo)*.012); float om = smoothstep(.50, .70, fz((q2*2.3 + uSe + 1.1*vec3(fb(q2*2.6 + uSe + a), fb(q2*2.6 + 6.), fb(q2*2.6 + 11. - a)))*vec3(1., 1., 1.7), 4.) + .07*cos(la*9.)); X *= 1. - .5*om*(1. - nu); X = mix(X, I*.318*vec3(.92)*max(0., ng + .03)*(.62 + .5*nb), nu*.93);\n#endif',
    ' gl_FragColor = vec4(pell(X*1.15 + em*uNo + c*.004), 1.); }'
  ].join('\n');
  var DEF = { oceano: ['OCEANO'], roccia: ['ROCCIA'], lava: ['LAVA'], ghiacciato: ['GELO'], ghiaccio: ['GASSOSO', 'AZZURRO'], gas: ['GASSOSO'], caldo: ['GASSOSO', 'CALDO'] };
  /** gruppo con il polo su +z; .userData.sfera è la palla */
  function pianeta(T, r, tipo, seme) {
    var d = {}; (DEF[tipo] || DEF.roccia).forEach(function (k) { d[k] = 1; }); var U = T.UniformsUtils.merge([T.UniformsLib.lights, { uSe: { value: (seme || 3) * 1.37 % 17 }, uNo: { value: 1 } }]); U.uT = M.tempo();
    var m = new T.ShaderMaterial({ uniforms: U, defines: d, vertexShader: VS, fragmentShader: FS, lights: true, extensions: { derivatives: true } }), G = new T.Group(); m.toneMapped = false; m.userData.materia = 'no';
    var s = new T.Mesh(new T.SphereGeometry(r, 128, 84).rotateX(Math.PI / 2), m), a = M.atmosfera(T, 'eso_' + tipo, r); s.userData.ombra = false; G.add(s); if (a) G.add(a); G.userData.sfera = s; G.userData.tipo = tipo; return G;
  }
  g.BSIEsoMondi = { pianeta: pianeta, TIPI: TIPI };
})(typeof window !== 'undefined' ? window : globalThis);
