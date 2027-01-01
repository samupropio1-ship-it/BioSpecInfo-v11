/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-pozzo.js — 🕳️ Il pozzo della gravità (v371)
   Un telo teso in un cerchio: la sua quota è il potenziale gravitazionale, calcolato punto per punto.
   Dentro una stella si usa il potenziale vero di una sfera piena, −GM(3R² − r²)/2R³: il fondo è tondo, non infinito.
   Chi lo usa dà le masse e i corpi; i conti del moto stanno in bsi-fis-gravita.js.
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var C = g.BSICinema; if (!C) return; var RA = 3, NC = 16;
  /** potenziale di una sfera piena di massa k e raggio R */
  function sfera(r, k, R) { return r > R ? -k / r : -k * (3 * R * R - r * r) / (2 * R * R * R); }
  /** somma delle masse, più la parte centrifuga se il sistema gira */
  function potenziale(x, y, M, giro) { var s = -0.5 * giro * (x * x + y * y); M.forEach(function (m) { s += sfera(Math.hypot(x - m.x, y - m.y), m.k, m.R); }); return s; }
  C.K.pozzo = { sfera: sfera, potenziale: potenziale };

  function frag(comune) {
    return [comune,
      'uniform sampler2D uTx; uniform vec4 uMa[4]; uniform vec4 uCa; uniform vec4 uLi; uniform vec2 uZz; uniform vec4 uCo[16]; uniform vec4 uCk[16]; const float RA = 3.;',
      /* uMa = x, y, massa, raggio · uCa = scala, quota zero, giro, unità per raggio del telo · uLi = passo delle curve, tre livelli speciali */
      'float al(vec2 p, out vec2 g){ vec2 u = p*uCa.w; float f = 0.; g = vec2(0.); for (int i = 0; i < 4; i++) { vec4 m = uMa[i]; if (m.z <= 0.) continue; vec2 e = u - m.xy; float q = dot(e, e), R = m.w; if (q > R*R) { float r = sqrt(q); f -= m.z/r; g += m.z*e/(q*r); } else { float c = m.z/(R*R*R); f -= c*.5*(3.*R*R - q); g += c*e; } } f -= .5*uCa.z*dot(u, u); g -= uCa.z*u; g *= uCa.x*uCa.w; return uCa.x*f + uCa.y; }',
      'float vic(vec2 p){ float d = 9.; for (int i = 0; i < 4; i++) if (uMa[i].z > 0.) d = min(d, length(p - uMa[i].xy/uCa.w)); return d; }',
      /* cammino: il telo si trova quando il segno di z − h cambia, poi si bisca; il cerchio è una distanza vera */
      'float telo(vec3 o, vec3 d, out float orlo){ orlo = 0.; vec2 b; float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), c = dot(o.xy, o.xy) - 9.8, D = B*B - A*c; if (D < 0.) return LONT; D = sqrt(D); b = vec2(-B - D, -B + D)/max(A, 1e-6); vec2 z = (uZz - o.z)/(abs(d.z) < 1e-4 ? 1e-4 : d.z); float s = max(0., max(b.x, min(z.x, z.y))), fi = min(b.y, max(z.x, z.y)), pr = s, sg = 0.; vec2 g; s += .01;',
      '  for (int i = 0; i < PASSI; i++) { if (s > fi) break; vec3 p = o + d*s; float l = length(p.xy), h = p.z - al(p.xy, g), r = length(vec2(l - RA, h)) - .050; if (r < .004) { orlo = 1.; return s; } float q = abs(h)/sqrt(1. + dot(g, g));',
      '    if (l < RA) { if (sg != 0. && sg*h < 0.) { float a = pr, e = s; for (int j = 0; j < 12; j++) { float m = .5*(a + e); vec3 x = o + d*m; if ((x.z - al(x.xy, g))*sg < 0.) e = m; else a = m; } return e; } sg = sign(h); } else sg = 0.;',
      '    pr = s; s += max(.007, min(min(q*.72, .05 + .30*vic(p.xy)), max(r, .03)*.9 + (l < 2.7 ? 1. : 0.))); } return LONT; }',
      'const vec3 KL = vec3(.42, .38, .824);',
      'vec3 studio(vec3 d, float ru){ vec3 c = mix(vec3(.008, .012, .022), vec3(.05, .075, .12), smoothstep(-.3, 1., d.z)); float a = dot(d, KL), w = mix(.02, .30, ru), k = mix(1., .25, ru); c += vec3(4.4, 4.0, 3.5)*k*smoothstep(.90 - w, .93 + w*.2, a); c += vec3(.5, 1.0, 1.9)*k*smoothstep(.80 - w, .95, dot(d, vec3(-.77, .33, .546))); return c; }',
      'float cob(vec3 p, vec3 l){ float s = 1.; for (int i = 0; i < 16; i++) { vec4 c = uCo[i]; if (c.w <= 0. || uCk[i].x < .5 || uCk[i].x > 4.5) continue; vec3 w = c.xyz - p; float q = dot(w, l); if (q > 0.) s *= 1. - .8*smoothstep(c.w*1.5, c.w*.5, length(w - q*l)); } return s; }',
      /* luce delle stelle che arriva in un punto */
      'vec3 dalle(vec3 p, vec3 n, float av){ vec3 s = vec3(0.); for (int i = 0; i < 16; i++) { vec4 c = uCo[i]; if (c.w <= 0. || uCk[i].x > .5) continue; vec3 w = c.xyz + vec3(0., 0., c.w*.5) - p; float q = length(w); s += uCk[i].yzw*max(0., (dot(n, w/q) + av)/(1. + av))*min(2.2, .55*(c.w*c.w*14. + .25)/(q*q)); } return s; }',
      'vec3 telaio(vec3 p, vec3 d, float s){ vec2 g; float h = al(p.xy, g); vec3 n = normalize(vec3(-g, 1.)); bool so = dot(n, d) > 0.; if (so) n = -n; float G = length(g), nv = max(0., -dot(n, d)), l = length(p.xy);',
      /* tessuto: trama finissima che svanisce con la distanza */
      '  float tr = mix(.5, .5 + .5*sin(p.x*190.)*sin(p.y*190.), smoothstep(7., 2.5, s)), fo = smoothstep(uZz.x, uZz.y, p.z); vec3 a = mix(vec3(.022, .006, .045), vec3(.004, .012, .024), fo)*(.75 + .5*tr); float om = so ? 1. : cob(p + n*.01, KL), di = max(0., dot(n, KL)); vec3 c = a*(vec3(1.9, 1.8, 1.65)*di*om + vec3(.28, .36, .5));',
      '  c += studio(reflect(d, n), .55)*(.030 + .34*pow(1. - nv, 3.))*mix(.4, 1., om); c += dalle(p, n, .22)*(a*5. + .055);',
      /* curve di uguale potenziale: larghezza costante misurata sul telo, non sulla mappa */
      '  float k = sqrt(1. + G*G)/max(G, .02), lw = .0035 + .0016*s, e = abs(fract(h/uLi.x + .5) - .5)*uLi.x*k, li = smoothstep(lw*1.8, lw*.3, e)*min(1., G*9.)*smoothstep(0., .25, G*uLi.x*2.5 + .1); c += vec3(.03, .34, .44)*li*(so ? .25 : .55);',
      '  for (int i = 0; i < 3; i++) { float v = i == 0 ? uLi.y : i == 1 ? uLi.z : uLi.w; if (v < -90.) continue; c += vec3(1.1, .62, .12)*smoothstep(lw*2.4, lw*.5, abs(h - v)*k)*min(1., G*14.)*(so ? .3 : .9); }',
      '  vec2 q = abs(fract(p.xy*2. + .5) - .5)*.5*vec2(sqrt(1. + g.x*g.x), sqrt(1. + g.y*g.y)); float gr = max(smoothstep(lw*1.4, 0., q.x), smoothstep(lw*1.4, 0., q.y)); c += vec3(.07, .12, .20)*gr*(so ? .2 : .32);',
      '  if (!so) { vec4 t = texture2D(uTx, p.xy/(2.*RA) + .5); c = c*(1. - .6*t.a) + pow(t.rgb, vec3(2.2))*t.a*2.2; } return c; }',
      'vec3 corpoc(vec3 p, vec3 d, int i, vec4 c, vec4 k){ vec3 n = (p - c.xyz)/c.w; float nv = max(0., -dot(n, d)); if (k.x < .5) { float mu = nv, w = fbm2(n*3. + vec3(0., 0., uT*.08)), gr = 1. - abs(2.*no3(n*13. + 2.*w + uT*.12) - 1.); return k.yzw*(.45 + 1.5*gr*gr + .8*(w - .45))*mix(.35, 1.25, pow(mu, .7))*1.5; }',
      '  vec3 a; float sp = .25, m = 0.; if (k.x < 1.5) { float w = fbm2(n*vec3(2.5, 2.5, 7.) + 3.), b = sin(n.z*17. + 2.4*w)*.5 + .5; a = mix(vec3(.62, .40, .24), vec3(.92, .84, .70), b); a = mix(a, vec3(.70, .24, .12), smoothstep(.20, .12, length((n - normalize(vec3(.6, -.7, -.36)))*vec3(1., 1., 1.9)))); sp = .05; }',
      '  else if (k.x < 2.5) { float w = fbm3(n*2.1 + k.y), ma = smoothstep(.47, .50, w); a = mix(vec3(.012, .05, .17), mix(vec3(.06, .15, .04), vec3(.42, .32, .18), smoothstep(.5, .68, w)), ma); a = mix(a, vec3(.9), smoothstep(.80, .88, abs(n.z))); a = mix(a, vec3(.95), .85*smoothstep(.50, .68, fbm3(n*3.6 + vec3(uT*.02, 0., 7.)))); sp = .5*(1. - ma); }',
      '  else if (k.x < 3.5) { float w = fbm3(n*5. + k.y*7.); a = vec3(.30, .28, .26)*(.45 + 1.1*w); n = normalize(n + .5*(vec3(no3(n*9. + 1.), no3(n*9. + 5.), no3(n*9. + 9.)) - .5)); sp = .03; } else { a = vec3(1.0, .74, .32); m = 1.; }',
      '  float di = max(0., dot(n, KL)); vec3 r = reflect(d, n), f = mix(vec3(.04), a, m), F = f + (1. - f)*pow(1. - nv, 5.); vec3 b = a*(1. - m)*(vec3(2.1, 1.95, 1.8)*di + vec3(.07, .10, .15) + dalle(p, n, 0.)*.8) + studio(r, m > .5 ? .12 : .35)*F*(m > .5 ? 1. : sp*2.); if (k.x > 1.5 && k.x < 2.5) b += vec3(.12, .30, .75)*pow(1. - nv, 3.)*(.25 + di); return b; }',
      'void main(){ vec3 d = raggio(), o = uPos, c = stelle(d, 46., .84) + stelle(d, 21., .93)*1.6 + vec3(.0016, .0022, .0045) + vec3(.016, .008, .030)*pow(fbm3(d*2.3 + 4.), 3.)*2.; float orlo, s = telo(o, d, orlo); int id = -1; float sc = s; vec4 co, ck;',
      '  for (int i = 0; i < 16; i++) { vec4 q = uCo[i]; if (q.w <= 0. || uCk[i].x > 4.5) continue; float e = sfera(o - q.xyz, d, q.w); if (e < sc) { sc = e; id = i; co = q; ck = uCk[i]; } }',
      '  if (id >= 0) c = corpoc(o + d*sc, d, id, co, ck); else if (s < LONT) { vec3 p = o + d*s; if (orlo > .5) { float f = atan(p.y, p.x); vec2 g; vec3 r = vec3(cos(f), sin(f), 0.), ce = r*RA; ce.z = al(ce.xy, g); vec3 n = normalize(p - ce); c = studio(reflect(d, n), .22)*vec3(.72, .80, .92)*.8 + vec3(.012, .018, .03) + dalle(p, n, 0.)*.3; } else c = telaio(p, d, s); }',
      /* aloni: le stelle brillano, i punti di Lagrange sono segni di luce sopra tutto */
      '  for (int i = 0; i < 16; i++) { vec4 q = uCo[i], k = uCk[i]; if (q.w <= 0.) continue; if (k.x < .5) { float b = dot(q.xyz - o, d); if (b > 0. && b < sc + q.w*2.) { float e = length(o + d*b - q.xyz)/q.w; c += k.yzw*.16*exp(-max(0., e - 1.)*2.1)*smoothstep(.8, 1.1, e); } } else if (k.x > 4.5) { float b = dot(q.xyz - o, d); if (b > 0. && b < sc + .12) { float e = length(o + d*b - q.xyz)/q.w; c += k.yzw*(1.8*smoothstep(1., .6, e) + .5*exp(-e*1.3)); } } }',
      '  gl_FragColor = vec4(min(c, 60.), 1.); }'].join('\n');
  }

  /** mette il telo nella scena S: torna campo(), corpo(), quota() e la tela delle scie */
  function pozzo(S, T, passo) {
    var P = { M: [], giro: 0, sc: 1, q0: 0, uni: 1 }, i, v4 = function (n) { var a = []; for (var j = 0; j < n; j++) a.push(new T.Vector4()); return a; }, LT = (g.innerWidth || 1000) < 700 ? 768 : 1024, tela = g.document.createElement('canvas'), q = tela.getContext('2d'), tx; tela.width = tela.height = LT; tx = new T.CanvasTexture(tela); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
    var U = { uT: { value: 0 }, uTx: { value: tx }, uMa: { value: v4(4) }, uCa: { value: new T.Vector4(1, 0, 0, 1) }, uLi: { value: new T.Vector4(0.1, -99, -99, -99) }, uZz: { value: new T.Vector2(-3, 1) }, uCo: { value: v4(NC) }, uCk: { value: v4(NC) } }; ['uA', 'uB', 'uC', 'uD', 'uV'].forEach(function (k) { U[k] = { value: 0 }; });
    S.nelVuoto = true; var Q = P.Q = new C.Quadro(S, T, { frag: frag(g.BSICorpi.COMUNE), uni: U, defines: { PASSI: 90 }, glow: 0.55, lim: [2.2, 20], passo: function (dt) { dt = Math.min(0.05, Math.max(0, dt || 0)); if (!passo(dt)) return false; U.uT.value += dt; return true; } });
    if (Q.lento) Q.mat.defines.PASSI = 46; else if (Q.tel) Q.mat.defines.PASSI = 64;
    /** o = {masse:[{x,y,k,R}], giro, sc, lato, alto, passo, livelli} */
    P.campo = function (o) {
      P.M = o.masse; P.giro = o.giro || 0; P.sc = o.sc; P.uni = o.lato / RA; P.q0 = 0; var hi = -1e9, lo = 1e9, f, r, z; for (f = 0; f < 24; f++) for (r = 0; r <= 12; r++) { z = P.quota(o.lato * r / 12 * Math.cos(f * Math.PI / 12), o.lato * r / 12 * Math.sin(f * Math.PI / 12)); hi = Math.max(hi, z); lo = Math.min(lo, z); } o.masse.forEach(function (m) { lo = Math.min(lo, P.quota(m.x, m.y)); });
      if (o.fisso == null || P.q1 == null) P.q1 = (o.alto == null ? 1 : o.alto) - hi; P.q0 = P.q1; U.uZz.value.set(lo + P.q0 - 0.1, hi + P.q0 + 0.2); U.uCa.value.set(o.sc, P.q0, P.giro, P.uni);
      for (f = 0; f < 4; f++) { var m = o.masse[f]; if (m) U.uMa.value[f].set(m.x, m.y, m.k, m.R); else U.uMa.value[f].set(0, 0, 0, 1); } var L = (o.livelli || []).map(function (u) { return o.sc * u + P.q0; }); U.uLi.value.set(o.passo || 0.15, L[0] == null ? -99 : L[0], L[1] == null ? -99 : L[1], L[2] == null ? -99 : L[2]);
    };
    P.quota = function (x, y) { return P.sc * potenziale(x, y, P.M, P.giro) + P.q0; };
    P.spegni = function () { U.uCo.value.forEach(function (c) { c.w = 0; }); };
    /** corpo i in (x, y) del telo, raggio r nella scena: tipo 0 stella (colore), 1 gigante, 2 con oceani, 3 roccia, 4 sonda dorata, 5 segno di luce */
    P.corpo = function (n, x, y, r, tipo, a, b, c) { var h = P.quota(x, y), X = x / P.uni, Y = y / P.uni, e = 1e-3, gx = (P.quota(x + e, y) - h) / e * P.uni, gy = (P.quota(x, y + e) - h) / e * P.uni, k = 1 / Math.sqrt(1 + gx * gx + gy * gy), fuori = Math.hypot(X, Y) > RA; if (tipo === 0) { h = P.quota(x + r * P.uni, y) + 0.45 * r; gx = gy = 0; k = 0; } U.uCo.value[n].set(X - gx * k * r, Y - gy * k * r, h + k * r, fuori ? 0 : r); U.uCk.value[n].set(tipo, a || 0, b || 0, c || 0); return fuori ? null : U.uCo.value[n]; };
    P.pulisci = function () { q.clearRect(0, 0, LT, LT); tx.needsUpdate = true; };
    /** linea sul telo: punti in unità del campo */
    P.linea = function (pts, col, w, da) { var k = LT / (2 * RA * P.uni), X = function (p) { return LT / 2 + p[0] * k; }, Y = function (p) { return LT / 2 - p[1] * k; }; q.strokeStyle = col; q.lineWidth = w * LT / 1024; q.lineJoin = q.lineCap = 'round'; q.beginPath(); for (var j = da || 0; j < pts.length; j++) if (j === (da || 0)) q.moveTo(X(pts[j]), Y(pts[j])); else q.lineTo(X(pts[j]), Y(pts[j])); q.stroke(); tx.needsUpdate = true; };
    return P;
  }
  C.pozzo = pozzo;
})(typeof window !== 'undefined' ? window : globalThis);
