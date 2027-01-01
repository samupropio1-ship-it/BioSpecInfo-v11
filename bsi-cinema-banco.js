/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-banco.js — 🎯 Il banco di meccanica (v372)
   Rotaia, carrelli, molle, pendolo e campo di lancio disegnati raggio per raggio: metallo, legno ed erba con
   ombre e riflessi. Qui c'è solo la luce; le posizioni arrivano dai conti di bsi-fis-meccanica.js.
   Assi: x a destra, y in fondo, z in alto.
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var C = g.BSICinema; if (!C) return;
  var COM = [
    'const vec3 KL = vec3(-.420, -.560, .714); uniform sampler2D uLuce, uLegno, uRil; uniform float uFoto, uBuio; uniform vec3 uSole;',
    /* la luce fotografata: quattro fasce, dalla foto nitida alla luce del tutto diffusa */
    'vec3 fascia(vec2 u, float k){ vec3 c = pow(texture2D(uLuce, vec2(u.x, 1. - (k + clamp(u.y, .003, .997))*.25)).rgb, vec3(2.2)); return c/max(1. - c, .012); }',
    'vec3 luce(vec3 d, float ru){ vec2 u = vec2(.5 - atan(d.y, d.x)*.1591549, acos(clamp(d.z, -1., 1.))*.3183099); float k = ru < .25 ? ru*4. : ru < .55 ? 1. + (ru - .25)/.3 : min(3., 2. + (ru - .55)/.45), f = floor(k); return mix(fascia(u, f), fascia(u, min(3., f + 1.)), k - f); }',
    'vec4 foto(sampler2D q, vec2 u, float l){ \n#if __VERSION__ >= 300\n return textureLod(q, u, l);\n#else\n return texture2D(q, u);\n#endif\n }',
    'float sca(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }',
    'float cilY(vec3 p, float r, float h){ vec2 q = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(q.x, q.y), 0.) + length(max(q, 0.)); }',
    'float cilZ(vec3 p, float r, float h){ vec2 q = vec2(length(p.xy) - r, abs(p.z) - h); return min(max(q.x, q.y), 0.) + length(max(q, 0.)); }',
    'float seg(vec3 p, vec3 a, vec3 b, float r){ vec3 v = b - a, w = p - a; return length(w - v*clamp(dot(w, v)/dot(v, v), 0., 1.)) - r; }',
    /* molla a elica lungo x da a a b */
    'float molla(vec3 p, float a, float b, float n, float R, float w){ float f = atan(p.z, p.y)/6.28318, s = (p.x - a)/(b - a)*n, k = floor(s - f + .5), x = a + clamp((k + f)/n, 0., 1.)*(b - a); return length(vec2(length(p.yz) - R, (p.x - x)*.96)) - w; }',
    /* lo studio fotografico che si specchia nel metallo */
    'vec3 studio(vec3 d, float ru){ if (uFoto > .5) return luce(d, ru)*uBuio; vec3 c = mix(vec3(.020, .018, .018), vec3(.11, .14, .19), smoothstep(-.4, .9, d.z)); float w = mix(.03, .35, ru), k = mix(1., .30, ru); c += vec3(4.4, 4.1, 3.6)*k*smoothstep(.86 - w, .96, dot(d, KL)); vec3 q = normalize(vec3(.85, -.30, .30)); c += vec3(.8, 1.4, 2.4)*k*(1. - smoothstep(.06, .14 + w, abs(dot(d, normalize(cross(q, vec3(0., 0., 1.)))))))*smoothstep(.55, .85, dot(d, q)); return c; }',
    'vec2 assi(vec3 p, out float l, out float b){ float a = floor(p.y/1.15), h = length(p - uPos); l = log2(max(1., 300.*h*.0011/max(.18, abs(uPos.z - p.z)/h))); b = a; return vec2(p.x/3.4 + fract(a*.618)*3.7, (p.y - a*1.15)/3.4 + fract(a*.381 + .1)*.66); }',
    'vec3 legno(vec3 p){ if (uFoto > .5) { float l, b; vec2 u = assi(p, l, b); vec3 c = pow(foto(uLegno, u, l).rgb, vec3(2.2)); c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .62)*vec3(1., .96, .90); c *= 3.6*(.80 + .40*fract(b*.731 + .2)); float j = (.5 - abs(fract(p.y/1.15) - .5))*1.15; return c*mix(.30, 1., smoothstep(.002, .012, j)); } float u = p.y*1.1 + .25*fbm2(vec3(p.x*.35, p.y*1.3, 1.)), a = floor(p.y/1.15), v = fbm3(vec3(p.x*.45 + a*7.3, p.y*7., 2.)), f = no3(vec3(p.x*2.2, p.y*60., 3.)), an = .5 + .5*sin((u*9. + v*5. + a*2.)*2.); vec3 c = mix(vec3(.10, .048, .022), vec3(.235, .125, .060), .35*an + .65*v); c *= .82 + .30*f; return c*mix(.35, 1., smoothstep(.0, .018, abs(fract(p.y/1.15) - .5)*-1. + .5)); }'
  ].join('\n');
  /* mappa(p) → (distanza, materiale); mat(p, n, id, a, me, ru, em) → colore, metallo, ruvidità, luce propria */
  var TIPI = {
    /* due carrelli sulla rotaia a cuscino d'aria. uA, uB posizioni · uC, uD mezze larghezze · uVe velocità e centro di massa */
    urti: ['uniform vec4 uVe;',
      'vec2 carro(vec3 p, float w, float id){ float h = .15 + .55*w; vec3 q = p - vec3(0., 0., 1.06 + h); float d = sca(q, vec3(w - .05, .34, h), .05); d = min(d, sca(p - vec3(0., 0., 1.0), vec3(w - .05, .44, .05), .03)); vec2 r = vec2(d, id); float b = min(cilY((p - vec3(w - .035, 0., 1.16)).yxz, .09, .035), cilY((p - vec3(-w + .035, 0., 1.16)).yxz, .09, .035)); if (b < r.x) r = vec2(b, 4.); float o = cilZ(p - vec3(0., 0., 1.10 + 2.*h), .07, .05); if (o < r.x) r = vec2(o, 3.); return r; }',
      'vec2 freccia(vec3 p, float v, float id){ float s = sign(v), L = abs(v)*.26; p.x *= s; if (L < .05) return vec2(1e3, id); float t = min(.18, L*.5); float d = max(length(p.yz) - .025, max(-p.x, p.x - L + t)), e = max((length(p.yz) - .075*(L - p.x)/t)*.8, max(L - t - p.x, p.x - L)); return vec2(min(d, e), id); }',
      'vec2 mappa(vec3 p){ vec2 r = vec2(p.z, 0.); vec3 q = p; float a = max(abs(q.y) + (q.z - .9)*.75 - .06, max(abs(q.x) - 4.95, max(q.z - .96, .30 - q.z))); a = max(a, -max(abs(q.y) + (q.z - .9)*.75 + .02, max(q.z - .88, abs(q.x) - 5.2))); if (a < r.x) r = vec2(a*.75, 1.);',
      '  q.x = abs(q.x) - 3.6; a = min(sca(q - vec3(0., 0., .17), vec3(.10, .55, .17), .03), sca(q - vec3(0., 0., .04), vec3(.20, .75, .04), .03)); if (a < r.x) r = vec2(a, 5.); q = p; q.x = abs(q.x) - 4.85; a = sca(q - vec3(0., 0., 1.12), vec3(.07, .30, .30), .03); if (a < r.x) r = vec2(a, 5.);',
      '  vec2 c = carro(p - vec3(uA, 0., 0.), uC, 6.); if (c.x < r.x) r = c; c = carro(p - vec3(uB, 0., 0.), uD, 7.); if (c.x < r.x) r = c; c = freccia(p - vec3(uA, 0., 1.95 + uC), uVe.x, 8.); if (c.x < r.x) r = c; c = freccia(p - vec3(uB, 0., 1.95 + uD), uVe.y, 9.); if (c.x < r.x) r = c;',
      '  q = p - vec3(uVe.z, -.62, .62); a = max((length(q.xy) - .10*(-q.z + .12)/.24)*.9, abs(q.z) - .12); q.z = -q.z; if (a < r.x) r = vec2(a, 10.); return r; }',
      'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 1.; ru = .35; em = 0.; if (id < .5) { me = 0.; ru = .30; return legno(p); } if (id < 1.5) { vec2 f = vec2(fract(p.x/.16) - .5, fract((p.z - .30)/.14) - .5); float o = smoothstep(.16, .12, length(f*vec2(1., .87)))*step(p.z, .86)*step(abs(p.x), 4.9); ru = .62; return mix(vec3(.30, .315, .34)*(.92 + .16*no3(vec3(p.x*3., p.y*90., p.z*90.))), vec3(.012), o); } if (id < 3.5) { ru = .16; return vec3(.80, .62, .30); } if (id < 4.5) { ru = .5; me = 0.; return vec3(.03); } if (id < 5.5) { ru = .45; return vec3(.09, .10, .12); } if (id < 6.5) { ru = .30; return vec3(.02, .46, .42); } if (id < 7.5) { ru = .30; return vec3(.72, .10, .07); } me = 0.; em = 1.; return id < 8.5 ? vec3(.15, 1.1, .95) : id < 9.5 ? vec3(1.3, .30, .22) : vec3(1.3, .85, .12); }'],
    /* il pendolo: asta rigida davanti a un goniometro. uA angolo · uB ampiezza iniziale */
    pendolo: ['',
      'vec2 mappa(vec3 p){ vec3 q = p - vec3(0., 0., 3.15); vec2 r = vec2(p.z, 0.); float a = cilY(q - vec3(0., .52, 0.), 2.72, .06); if (a < r.x) r = vec2(a, 1.); a = abs(length(q.xz) - 2.72) - .05; a = length(max(vec2(a, abs(q.y - .48) - .10), 0.)) - .02; if (a < r.x) r = vec2(a, 5.); a = min(sca(p - vec3(0., .85, 1.6), vec3(.16, .14, 1.6), .03), sca(p - vec3(0., .75, .06), vec3(1.3, .75, .06), .04)); if (a < r.x) r = vec2(a, 5.);',
      '  float s = sin(uA), c = cos(uA); vec3 b = vec3(s*2.2, 0., -c*2.2); a = seg(q, vec3(-s*.12, 0., c*.12), b, .022); if (a < r.x) r = vec2(a, 2.); a = length(q - b) - .25; if (a < r.x) r = vec2(a, 3.); a = cilY(q - vec3(0., .10, 0.), .10, .36); if (a < r.x) r = vec2(a, 3.); a = cilY(q - vec3(0., -.06, 0.), .17, .05) - .01; if (a < r.x) r = vec2(a, 2.); return r; }',
      'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 1.; ru = .3; em = 0.; if (id < .5) { me = 0.; ru = .30; return legno(p); } if (id < 1.5) { vec2 q = p.xz - vec2(0., 3.15); float l = length(q), th = atan(q.x, -q.y)*57.29578; me = 0.; ru = .35; vec3 c = vec3(.80, .78, .72)*(.97 + .05*no3(p*40.)); if (n.y > -.5) return c*.5;',
      '    float w = l*.01745, a1 = abs(fract(th + .5) - .5)*w, a5 = abs(fract(th/5. + .5) - .5)*5.*w, a10 = abs(fract(th/30. + .5) - .5)*30.*w, k = smoothstep(.0065, .003, a1)*step(2.46, l) + smoothstep(.010, .005, a5)*step(2.38, l) + smoothstep(.016, .009, a10)*step(2.24, l); k = min(1., k)*step(l, 2.60); k = max(k, smoothstep(.010, .004, abs(l - 2.60))); c = mix(c, vec3(.03, .035, .05), k); float az = abs(th); c = mix(c, vec3(.80, .18, .05), smoothstep(.030, .018, abs(az - uB)*w)*step(1.9, l)*step(l, 2.60)); c = mix(c, c*vec3(.72, .88, .86), step(az, uB)*step(l, 2.20)*step(1.95, l)*.8); return c; }',
      '  if (id < 2.5) { ru = .14; return vec3(.62, .64, .68); } if (id < 3.5) { ru = .10; return vec3(.86, .60, .24); } ru = .42; return vec3(.10, .11, .13); }'],
    /* due masse e tre molle su una guida lucida. uA, uB posizioni */
    molle: ['',
      'vec2 mappa(vec3 p){ vec2 r = vec2(p.z, 0.); vec3 q = p; float a = length(vec2(abs(q.y) - .26, q.z - .55)) - .05; a = max(a, abs(q.x) - 4.5); if (a < r.x) r = vec2(a, 2.); q.x = abs(q.x) - 4.55; a = min(sca(q - vec3(0., 0., .60), vec3(.12, .55, .60), .04), sca(q - vec3(0., 0., .05), vec3(.35, .8, .05), .04)); if (a < r.x) r = vec2(a, 5.);',
      '  a = sca(p - vec3(uA, 0., .95), vec3(.46, .42, .34), .07); if (a < r.x) r = vec2(a, 6.); a = sca(p - vec3(uB, 0., .95), vec3(.46, .42, .34), .07); if (a < r.x) r = vec2(a, 7.); q = p; q.x = min(abs(q.x - uA), abs(q.x - uB)); q.y = abs(q.y) - .26; a = cilY((q - vec3(0., 0., .55)).yxz, .11, .34); if (a < r.x) r = vec2(a, 5.);',
      '  q = p - vec3(0., 0., .95); if (abs(q.y) < .5 && abs(q.z) < .5) { a = min(molla(q, -4.43, uA - .46, 11., .20, .030), molla(q, uB + .46, 4.43, 11., .20, .030))*.62; if (a < r.x) r = vec2(a, 3.); a = molla(q, uA + .46, uB - .46, 11., .20, .010 + .007*uC)*.62; if (a < r.x) r = vec2(a, 11.); } else { a = max(max(abs(q.y), abs(q.z)) - .32, .05); a = max(a, abs(q.x) - 4.5); r.x = min(r.x, max(a, .05)); } return r; }',
      'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 1.; ru = .3; em = 0.; if (id < .5) { me = 0.; ru = .30; return legno(p); } if (id < 2.5) { ru = .12; return vec3(.70, .72, .75); } if (id < 3.5) { ru = .18; return vec3(.66, .67, .70); } if (id < 5.5) { ru = .42; return vec3(.10, .11, .13); } if (id < 6.5) { ru = .28; return vec3(.02, .46, .42); } if (id < 7.5) { ru = .28; return vec3(.72, .10, .07); } ru = .16; return vec3(.88, .62, .22); }']
  };
  var FINE = [
    'vec3 norma(vec3 p){ vec2 e = vec2(.0012, -.0012); return normalize(e.xyy*mappa(p + e.xyy).x + e.yyx*mappa(p + e.yyx).x + e.yxy*mappa(p + e.yxy).x + e.xxx*mappa(p + e.xxx).x); }',
    'uniform float uLen; float ombra(vec3 p){ float s = .03, k = 1.; for (int i = 0; i < 26; i++) { float h = mappa(p + uSole*s).x; k = min(k, uLen*h/s); s += clamp(h, .03, .35); if (k < .01 || s > 7.) break; } k = clamp(k, 0., 1.); return k*k*(3. - 2.*k); }',
    'float chiuso(vec3 p, vec3 n){ float a = 0., w = 1.; for (int i = 1; i <= 4; i++) { float h = .07*float(i); a += w*max(0., h - mappa(p + n*h).x); w *= .7; } return clamp(1. - 2.0*a, 0., 1.); }',
    'vec3 accendi(vec3 p, vec3 d, vec3 n, float id, vec3 ri){ float me, ru, em; vec3 a = mat(p, n, id, me, ru, em); if (em > .5) return a*(.55 + .6*max(0., -dot(n, d))); if (uFoto > .5) { if (id < .5) { float l, b; vec2 u = assi(p, l, b); vec3 q = foto(uRil, u, l).rgb; n = normalize(n + vec3((q.xy - .5)*.55, 0.)); ru = clamp(.16 + q.z*.42, .1, .8); vec3 r = reflect(d, n); ri = mix(luce(r, ru)*uBuio, ri, .45); } else if (me > .5) ru = clamp(ru*(.72 + .56*fbm2(p*3.1)), .03, 1.); } float di = max(0., dot(n, uSole)), om = di > 0. ? ombra(p + n*.01) : 0., ao = chiuso(p, n), nv = max(0., -dot(n, d)); vec3 f0 = mix(vec3(.04), a, me), F = f0 + (1. - f0)*pow(1. - nv, 5.)*(1. - ru*.7); vec3 h = normalize(uSole - d); float sp = pow(max(0., dot(n, h)), mix(400., 24., ru))*mix(3.5, .5, ru)*om; return a*(1. - .85*me)*(vec3(2.1, 1.95, 1.75)*di*om*mix(1., uBuio*.68, uFoto) + (uFoto > .5 ? luce(n, 1.)*uBuio*ao : vec3(.26, .32, .42)*ao*(.6 + .4*n.z))) + F*(ri*mix(.25, 1., ao) + sp*vec3(2., 1.9, 1.7)*mix(1., uBuio*.6, uFoto)) + a*em*8.; }',
    'float cerca(vec3 o, vec3 d, float s, int mx, out float id){ id = -1.; for (int i = 0; i < PASSI; i++) { if (i >= mx) break; vec2 h = mappa(o + d*s); if (h.x < .0009*(1. + s*.5)) { id = h.y; return s; } s += h.x; if (s > 34.) break; } return LONT; }',
    'vec3 vedi(vec3 o, vec3 d, int mx, out float s){ vec3 fo = mix(vec3(.030, .032, .038), vec3(.010, .013, .020), smoothstep(-.05, .5, d.z)); if (uFoto > .5) fo = luce(d, .235)*uBuio*1.1; float id; s = cerca(o, d, .02, mx, id); if (id < 0.) return fo; vec3 p = o + d*s, n = norma(p), r = reflect(d, n), ri = studio(r, .15); if (id < .5) ri = studio(r, .5)*.6; else if (uFoto > .5) { float e, f, h; mat(p, n, id, e, f, h); ri = studio(r, f); }',
    '    #ifdef SPEC\n    float j, e = cerca(p + n*.015, r, .02, 40, j); if (j >= 0. && e < 9.) { float me, ru, em; vec3 q = p + r*e, m = norma(q), a = mat(q, m, j, me, ru, em); ri = em > .5 ? a : a*(.25 + 1.3*max(0., dot(m, KL))) + a*me*studio(reflect(r, m), .4); if (id < .5) ri *= .55; }\n    #endif',
    '    return mix(accendi(p, d, n, id, ri), fo, smoothstep(8., 26., length(p.xy))); }'].join('\n');
  /* «dopo» (facoltativo): vetri, fasci di luce e gas, messi sopra a quello che si vede fino alla distanza s */
  var MAIN = 'void main(){ vec3 d = raggio(), c; float s; c = vedi(uPos, d, PASSI, s);\n#ifdef DOPO\nc = dopo(uPos, d, s, c);\n#endif\ngl_FragColor = vec4(min(c, 40.), 1.); }';
  /* il campo di lancio: prato rasato a strisce, righe ogni «passo» metri, colline e cielo. uA = unità per metro · uB = metri fra le righe · uC = dove parte il tiro */
  var CAMPO = ['const vec3 SO = vec3(-.52, -.60, .608);',
    'vec3 cielo(vec3 d){ float h = max(d.z, 0.); vec3 c = mix(vec3(.50, .66, .82), vec3(.055, .17, .46), pow(h, .48)); float s = max(0., dot(d, SO)); c += vec3(1., .78, .5)*(.22*pow(s, 8.) + 9.*smoothstep(.9994, .9998, s)); vec2 q = d.xy/(d.z + .14); float n = fbm3(vec3(q*1.1 + uT*.012, 3.)); n += .35*(fbm3(vec3(q*3.1 + uT*.02, 8.)) - .5); float k = smoothstep(.52, .78, n)*smoothstep(.02, .22, d.z); return mix(c, mix(vec3(.62, .68, .76), vec3(1.15, 1.1, 1.02), smoothstep(.5, .95, n)), k*.85); }',
    'void main(){ vec3 d = raggio(), o = uPos, c; float a = atan(d.x, d.y), mo = .030 + .030*fbm2(vec3(a*3.2, 1., 2.)) + .014*no3(vec3(a*17., 2., 5.)); if (d.z > 0. || o.z < .01) { c = cielo(d); if (d.z < mo) { float t = fbm2(vec3(a*40., d.z*220., 1.)); c = mix(vec3(.035, .075, .045)*(.7 + .7*t), vec3(.42, .56, .70), .38); } }',
    '  else { float s = -o.z/d.z; vec3 p = o + d*s; vec2 m = vec2((p.x - uC)/uA, p.y/uA); float fa = s*.0016, n = fbm3(vec3(p.xy*1.7, 4.)), f = no3(vec3(p.xy*38., 1.)), f2 = no3(vec3(p.xy*vec2(90., 30.), 7.)); float st = smoothstep(-.06, .06, sin(p.x*3.14159/1.2)); c = mix(vec3(.030, .105, .020), vec3(.060, .185, .034), st*.65 + .35*n); c *= mix(.72 + .36*f + .22*f2, 1., smoothstep(6., 30., s)); c *= 1.45;',
    '    float w = .035 + fa, e = abs(fract(m.x/uB + .5) - .5)*uB*uA, r1 = smoothstep(w, w*.4, e)*step(-.05, p.x - uC + .05)*smoothstep(4.6, 4.5, abs(p.y)), r2 = smoothstep(w, w*.4, abs(abs(p.y) - 4.55))*step(-.05, p.x - uC + .05); c = mix(c, vec3(.95)*(.75 + .4*f), max(r1, r2)*.7); c = mix(c, vec3(.42, .56, .70), smoothstep(18., 160., s)*.60); }',
    '  gl_FragColor = vec4(min(c, 40.), 1.); }'].join('\n');
  /* le tre immagini servono a tutte le schede: si caricano una volta. Se mancano (pagina aperta da file) resta lo studio disegnato */
  var FOTO = null;
  function immagini(T) {
    if (FOTO) return FOTO; FOTO = {}; function x(n, mip) { var q = new T.Texture(); q.wrapS = T.RepeatWrapping; q.wrapT = mip ? T.RepeatWrapping : T.ClampToEdgeWrapping; q.generateMipmaps = !!mip; q.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; q.magFilter = T.LinearFilter; FOTO.attese = (FOTO.attese || 0) + 1; var i = new Image(); i.onload = function () { q.image = i; q.needsUpdate = true; if (!--FOTO.attese) { FOTO.ok = true; FOTO.avvisa.splice(0).forEach(function (f) { f(); }); } }; i.src = './textures/' + n + '.jpg'; return q; }
    FOTO.avvisa = []; if (g.location && g.location.protocol === 'file:') { FOTO.luce = FOTO.legno = FOTO.ril = new T.Texture(); return FOTO; } FOTO.luce = x('luce-laboratorio'); FOTO.legno = x('legno', true); FOTO.ril = x('legno-rilievo', true); return FOTO;
  }
  /* quanta luce resta accesa nella stanza: 1 giorno pieno, meno dove conta la luce della scena */
  /** mette il banco nella scena. tipo: urti, pendolo, molle, campo. P.U = uniform da muovere; P.Q.cambia(true) dopo averle mosse */
  C.banco = function (S, T, tipo, passo, piu) {
    var U = { uVe: { value: new T.Vector4(0, 0, 0, 0) } }; ['uT', 'uA', 'uB', 'uC', 'uD', 'uV'].forEach(function (k) { U[k] = { value: 0 }; }); var I = immagini(T); U.uLuce = { value: I.luce }; U.uLegno = { value: I.legno }; U.uRil = { value: I.ril }; U.uFoto = { value: I.ok ? 1 : 0 }; U.uBuio = { value: C.banco.buio[tipo] || 1 }; U.uSole = { value: new T.Vector3(-0.420, -0.560, 0.714) }; U.uLen = { value: 14 }; Object.keys(piu || {}).forEach(function (k) { U[k] = piu[k]; }); S.nelVuoto = true; var X = C.banco.dopo[tipo], ca = tipo === 'campo', f = ca ? CAMPO : COM + '\n' + TIPI[tipo].join('\n') + '\n' + FINE + '\n' + (X || '') + '\n' + MAIN;
    var Q = new C.Quadro(S, T, { frag: g.BSICorpi.COMUNE + '\n' + f, uni: U, defines: X ? { PASSI: 90, DOPO: 1 } : { PASSI: 90 }, glow: ca ? 0.08 : 0.16, lim: ca ? [5, 30] : [4, C.banco.lim[tipo] || 16], passo: passo, vista: function (v) { v.ph = Math.max(0.25, Math.min(ca ? 1.50 : 1.50, v.ph)); } });
    if (!ca) { Q.lente = 0.045; if (!I.ok) I.avvisa.push(function () { U.uFoto.value = 1; Q.cambia(); }); if (Q.lento) Q.mat.defines.PASSI = 56; else if (!Q.tel) Q.mat.defines.SPEC = 1; } if (ca) { Q.espo = 0.9; } return { U: U, Q: Q };
  };
  C.banco.buio = { laser: 0.30, mz: 0.30, ferro: 0.35, ottica: 0.45, fenditure: 0.30, neve: 0.35 }; C.immagini = immagini;
  C.banco.tipi = TIPI; C.banco.dopo = {}; C.banco.lim = {};
  /** una scena sopra i grafici di una scheda che c'è già: dx è la colonna di destra, tre(S, THREE) la costruisce */
  C.sopra = function (dx, div, rapporto, tre) {
    var L3 = g.BSILab3D; if (!L3) return; C.stileDx(); dx.classList.add('bsiCI-dx'); L3.stile();
    L3.caricaThree().then(function () { var S = new L3.Scena(dx, rapporto); dx.insertBefore(S.box, dx.firstChild); div._scena = S; setTimeout(function () { tre(S, g.THREE); }, 0); }).catch(function (e) { if (g.console) console.error(e); });
  };
  /** due tracce (valori 0…1) in una tessitura da 512 punti: per gli schermi e per i profili di temperatura */
  C.tracce = function (T) {
    var N = 512, d = new Uint8Array(N * 4), x = new T.DataTexture(d, N, 1, T.RGBAFormat); x.minFilter = x.magFilter = T.LinearFilter;
    return { tex: x, metti: function (f, h) { for (var i = 0; i < N; i++) { var u = i / (N - 1); d[4 * i] = Math.round(255 * Math.max(0, Math.min(1, f(u)))); d[4 * i + 1] = h ? Math.round(255 * Math.max(0, Math.min(1, h(u)))) : 0; } x.needsUpdate = true; } };
  };
  /** ❚❚ / ▶ nella barra della vista: chi preferisce meno movimento parte fermo (WCAG 2.2.2) */
  C.pausa = function (S) {
    var F = g.BSIFisica; try { S.fermo = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    var barra = S.box.querySelector('.bsi3d-barra'); if (!barra) return; var b = F.el('button', { type: 'button' });
    function aggiorna() { b.textContent = S.fermo ? '▶' : '❚❚'; var n = S.fermo ? F.t('Avvia il moto', 'Play the motion') : F.t('Ferma il moto', 'Pause the motion'); b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', String(S.fermo)); }
    b.addEventListener('click', function (e) { e.stopPropagation(); S.fermo = !S.fermo; aggiorna(); if (!S.fermo) S.avvia(); }); aggiorna(); barra.insertBefore(b, barra.firstChild);
  };
})(typeof window !== 'undefined' ? window : globalThis);
