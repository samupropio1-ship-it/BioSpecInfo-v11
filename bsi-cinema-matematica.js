/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-matematica.js — 🧵 Grafi, paesaggi e gettoni sul banco (v373)
   Tre scene per bsi-cinema-banco.js: la bacheca di sughero con gli spilli e i fili di lana (grafi), il rilievo
   su cui rotola la discesa del gradiente, le pile di gettoni della rovina del giocatore. Qui c'è solo il disegno:
   nodi, cammini, passi e puntate arrivano dai conti delle schede.
   BioSpecInfo · © Samuele Pio Provenzano
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var C = g.BSICinema; if (!C || !C.banco) return;
  var TI = C.banco.tipi, LEGNO = 'if (id < .5) { me = 0.; ru = .30; return legno(p); } ', MENO = 'vec2 meno(vec2 r, float a, float id){ return a < r.x ? vec2(a, id) : r; }';
  /* ── la bacheca: uMp = filo e spillo più vicini in ogni punto · uDa = estremi e stato dei fili, posto e stato degli spilli · uFo = foglietti ── */
  TI.grafo = ['uniform sampler2D uMp, uDa, uFo;', MENO,
    'vec4 dato(float i, float r){ return texture2D(uDa, vec2((i + .5)/128., (r + .5)/4.)); } vec2 vicini(vec2 p){ return floor(texture2D(uMp, clamp(p/vec2(7.4, 5.3) + .5, .002, .998)).rg*255. + .5); }',
    'vec2 mappa(vec3 p){ vec2 r = vec2(p.z, 0.); r = meno(r, sca(p - vec3(0., 0., .08), vec3(3.7, 2.65, .08), .01), 1.); vec3 q = vec3(abs(p.xy) - vec2(3.78, 2.73), p.z - .14); float a = max(max(q.x, q.y) - .10, -max(q.x, q.y) - .10); a = max(a, abs(q.z) - .14) - .015; r = meno(r, a, 2.);',
    '  if (p.z > .95) { r = meno(r, p.z - .80, 3.); return r; } if (abs(p.x) < 3.7 && abs(p.y) < 2.65) { vec2 k = vicini(p.xy); vec4 e = dato(k.x, 0.); vec2 v = e.zw - e.xy, w = p.xy - e.xy; float u = clamp(dot(w, v)/max(dot(v, v), 1e-5), 0., 1.), l = length(w - v*u), s = dato(k.x, 1.).r, h = .40 - .05*sin(3.1416*u); float R = s > 1.5 && s < 2.5 ? .050 : s > .5 && s < 1.5 ? .038 : .026; float g = atan(p.z - h, l); r = meno(r, (length(vec2(l, p.z - h)) - R*(1. + .14*sin(u*length(v)*70. + g*2.)))*.8, 10.); vec2 o = dato(k.y, 2.).xy; q = vec3(p.xy - o, p.z); r = meno(r, cilZ(q - vec3(0., 0., .35), .018, .20), 3.); a = cilZ(q - vec3(0., 0., .60), .085 + .035*smoothstep(.05, .11, abs(q.z - .60)), .11) - .015; r = meno(r, a*.85, 20.); } return r; }',
    'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 0.; ru = .3; em = 0.; ' + LEGNO + 'if (id < 1.5) { ru = .9; float f = fbm3(vec3(p.xy*9., 1.)), k = no3(vec3(p.xy*34., 3.)); vec3 c = mix(vec3(.26, .125, .045), vec3(.40, .22, .09), f) * (.7 + .45*k); c = mix(c, vec3(.07, .03, .012), smoothstep(.68, .80, no3(vec3(p.xy*16., 8.)))*.6); vec4 t = texture2D(uFo, p.xy/vec2(7.4, 5.3) + .5); return n.z > .5 ? mix(c, t.rgb*t.rgb, t.a) : c; } if (id < 2.5) { ru = .35; return legno(p.yxz*1.4)*.45; } if (id < 3.5) { me = 1.; ru = .15; return vec3(.75); }',
    '  vec2 k = vicini(p.xy); if (id < 11.) { ru = .95; float s = dato(k.x, 1.).r; em = s > 1.5 && s < 2.5 ? .05 : .0; return s < .5 ? vec3(.24, .25, .28) : s < 1.5 ? vec3(.02, .46, .36) : s < 2.5 ? vec3(.95, .56, .03) : vec3(.40, .05, .045); } ru = .16; float s = dato(k.y, 2.).z; return s < .5 ? vec3(.50, .52, .55) : s < 1.5 ? vec3(.03, .22, .62) : s < 2.5 ? vec3(.02, .50, .20) : vec3(.72, .03, .03); }'];
  /* prepara la bacheca per un grafo {V: [x, y] in 0…1, E: [i, j, peso]}: stato(arco), colore(nodo) numeri, cifre = distanze accanto ai nodi */
  C.bacheca = function (S, T, passo) {
    var M = 256, mp = new Uint8Array(M * M * 4), da = new Float32Array(128 * 4 * 4), cv = document.createElement('canvas'); cv.width = 1480; cv.height = 1060;
    var tm = new T.DataTexture(mp, M, M, T.RGBAFormat), td = new T.DataTexture(da, 128, 4, T.RGBAFormat, T.FloatType), tf = new T.CanvasTexture(cv), q = cv.getContext('2d'), G = null, prima = '';
    tm.minFilter = tm.magFilter = td.minFilter = td.magFilter = T.NearestFilter; tf.minFilter = T.LinearFilter; tf.generateMipmaps = false;
    var P = C.banco(S, T, 'grafo', passo, { uMp: { value: tm }, uDa: { value: td }, uFo: { value: tf } });
    function X(v) { return [(v[0] - 0.5) * 7, (0.5 - v[1]) * 4.9]; }
    function foglio(x, y, s, d, fondo) { q.font = 'bold ' + d + 'px system-ui,sans-serif'; var l = q.measureText(s).width / 2 + d * 0.28; q.fillStyle = 'rgba(40,20,5,.35)'; q.fillRect(x - l + 4, y - d * 0.62 + 5, 2 * l, d * 1.24); q.fillStyle = fondo; q.fillRect(x - l, y - d * 0.62, 2 * l, d * 1.24); q.fillStyle = '#10151c'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, x, y + 2); }
    return {
      P: P,
      nuovo: function (g2) {
        G = g2; prima = ''; var A = G.V.map(X), E = G.E, i, j, k; da.fill(0);
        E.forEach(function (e, n) { var a = A[e[0]], b = A[e[1]]; da[4 * n] = a[0]; da[4 * n + 1] = a[1]; da[4 * n + 2] = b[0]; da[4 * n + 3] = b[1]; }); A.forEach(function (a, n) { da[4 * (256 + n)] = a[0]; da[4 * (256 + n) + 1] = a[1]; });
        for (j = 0; j < M; j++) for (i = 0; i < M; i++) {
          var x = ((i + 0.5) / M - 0.5) * 7.4, y = ((j + 0.5) / M - 0.5) * 5.3, m = 1e9, im = 0, h = 1e9, ih = 0, d, o = 4 * (j * M + i);
          for (k = 0; k < E.length; k++) { var ax = da[4 * k], ay = da[4 * k + 1], vx = da[4 * k + 2] - ax, vy = da[4 * k + 3] - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), dx = x - ax - vx * u, dy = y - ay - vy * u; d = dx * dx + dy * dy; if (d < m) { m = d; im = k; } }
          for (k = 0; k < A.length; k++) { d = (x - A[k][0]) * (x - A[k][0]) + (y - A[k][1]) * (y - A[k][1]); if (d < h) { h = d; ih = k; } }
          mp[o] = im; mp[o + 1] = ih; mp[o + 3] = 255;
        }
        tm.needsUpdate = td.needsUpdate = true;
      },
      posa: function (stato, colore, cifre) {
        var se = G.E.map(stato), sn = G.V.map(function (_, i) { return colore(i); }), ch = se.join('') + '|' + sn.join('') + '|' + (cifre || []).join(','); if (ch === prima) return; prima = ch;
        se.forEach(function (s, i) { da[4 * (128 + i)] = s; }); sn.forEach(function (s, i) { da[4 * (256 + i) + 2] = s; }); td.needsUpdate = true;
        var c = G.V.length > 24 ? 0.8 : 1, W = cv.width, H = cv.height; q.clearRect(0, 0, W, H);
        function pu(x) { return [(x[0] / 7.4 + 0.5) * W, (0.5 - x[1] / 5.3) * H]; }
        G.E.forEach(function (e) { var a = pu(X(G.V[e[0]])), b = pu(X(G.V[e[1]])), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, z = dx > 0 ? 1 : -1; if (Array.isArray(e[2])) { [[e[2][0], 0.30], [e[2][1], 0.70]].forEach(function (x) { if (x[0]) foglio(a[0] + dx * x[1], a[1] + dy * x[1], x[0], 40 * c, '#f6f1e2'); }); return; } foglio((a[0] + b[0]) / 2 - dy / l * 26 * z, (a[1] + b[1]) / 2 + dx / l * 26 * z, String(e[2]), 36 * c, '#f6f1e2'); });
        (cifre || []).forEach(function (d, i) { if (typeof d !== 'string' && !(d < Infinity)) return; var a = pu(X(G.V[i])); foglio(a[0], a[1] + (typeof d === 'string' && G.V[i][1] < 0.45 ? -62 : 56), String(d), 50 * c, '#ffe27a'); });
        tf.needsUpdate = true; P.Q.cambia();
      }
    };
  };
  /* ── il rilievo della discesa del gradiente: uC = 0 valle, 1 banana di Rosenbrock, 2 ciotola · la quota è il logaritmo della funzione · uVe.xyz la biglia ── */
  TI.rilievo = ['uniform vec4 uVe;', MENO,
    'vec4 quota(vec2 w){ float f; vec2 g; float k = 1., m; if (uC < .5) { vec2 x = w*vec2(1.3333, 1.25); f = x.x*x.x + 10.*x.y*x.y; g = vec2(2.*x.x, 20.*x.y)*vec2(1.3333, 1.25); m = 5.1; } else if (uC < 1.5) { vec2 x = vec2(w.x*.53333, w.y*.71429 + 1.); float e = x.y - x.x*x.x; f = (1. - x.x)*(1. - x.x) + 100.*e*e; g = vec2(-2.*(1. - x.x) - 400.*x.x*e, 200.*e)*vec2(.53333, .71429); k = .1; m = 5.53; } else { vec2 x = w*vec2(1.3333, 1.25); f = dot(x, x); g = 2.*x*vec2(1.3333, 1.25); m = 3.65; } float s = 1.9/m; return vec4(.35 + s*log(1. + k*f), s*k*g/(1. + k*f), f); }',
    'vec2 mappa(vec3 p){ vec2 r = vec2(p.z, 0.); vec2 c = clamp(p.xy, -vec2(3.75, 2.8), vec2(3.75, 2.8)); vec4 h = quota(c); float l = length(p.xy - c), a = (p.z - h.x)/sqrt(1. + 1.6*dot(h.yz, h.yz) + .3); a = max(a*.8, l > 0. ? l : max(abs(p.x) - 3.75, abs(p.y) - 2.8)); if (l > 0. && p.z > h.x) a = max(a, l); r = meno(r, a, 1.); r = meno(r, sca(p - vec3(0., 0., .06), vec3(3.95, 3., .06), .03), 2.); r = meno(r, length(p - uVe.xyz) - .15, 3.); return r; }',
    'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 0.; ru = .3; em = 0.; ' + LEGNO + 'if (id < 1.5) { vec4 h = quota(p.xy); if (abs(p.x) > 3.735 || abs(p.y) > 2.785) { ru = .8; float s = fbm3(vec3(p.xy*.7, p.z*4.5)); return mix(vec3(.13, .075, .04), vec3(.30, .19, .10), smoothstep(.35, .65, s))*(.8 + .4*no3(p*19.)); } float q = (p.z - .35)/1.9, f = fbm3(vec3(p.xy*3.2, 1.)), b = no3(vec3(p.xy*21., 2.)), e = length(h.yz); ru = .85; vec3 c = mix(vec3(.04, .15, .035), vec3(.13, .22, .05), f); c = mix(c, vec3(.38, .30, .17), smoothstep(.45, .68, q + .25*(f - .5))); c = mix(c, vec3(.28, .26, .25), smoothstep(1.1, 2.1, e)*.8); c = mix(c, vec3(.86, .89, .93), smoothstep(.80, .90, q + .16*(f - .5))*smoothstep(2.6, 1.4, e)); c *= .72 + .5*b; float lv = q*16., w = .03*16./1.9*min(1., e*.6 + .12); return mix(c, c*.28, .7*smoothstep(w, w*.4, abs(fract(lv + .5) - .5))); } if (id < 2.5) { ru = .35; return legno(p.yxz*1.4)*.45; } me = 1.; ru = .08; return vec3(.95, .25, .10); }'];
  C.banco.lim.rilievo = 15;
  /* ── i gettoni: uA del giocatore, uB del banco · uVe.xyz il gettone in volo (w = 1 se c'è) ── */
  TI.gettoni = ['uniform vec4 uVe;', MENO,
    'float pila(vec3 p, float n){ if (n < .5) return 1e3; float H = .11, k = clamp(floor(p.z/H), 0., n - 1.); vec2 o = .022*(fract(sin(vec2(k*12.9 + 1., k*78.2 + 2.))*437.5) - .5); return cilZ(vec3(p.xy - o, p.z - (k + .5)*H), .60, H*.5 - .012) - .010; }',
    'float pile(vec3 p, float n){ float a = pila(p - vec3(0., .75, 0.), min(n, 20.)); return n > 20. ? min(a, pila(p - vec3(0., -.75, 0.), n - 20.)) : a; }',
    'vec2 mappa(vec3 p){ vec2 r = vec2(p.z, 1.); r = meno(r, pile(p - vec3(-1.9, 0., 0.), uA)*.85, 10.); r = meno(r, pile(p - vec3(1.9, 0., 0.), uB)*.85, 11.); if (uVe.w > .5) r = meno(r, cilZ(p - uVe.xyz, .60, .043) - .010, 12.); return r; }',
    'vec3 mat(vec3 p, vec3 n, float id, out float me, out float ru, out float em){ me = 0.; ru = .3; em = 0.; if (id < 1.5) { ru = .95; float s = no3(p*70.), f = fbm3(p*6.); vec3 c = vec3(.012, .115, .050)*(.6 + .5*s + .4*f); vec2 q = vec2(abs(p.x) - 1.9, p.y); float b = max(abs(q.x) - .95, abs(q.y) - 1.65); return mix(c, vec3(.72, .62, .32), .75*smoothstep(.030, .018, abs(b))); }',
    '  vec2 q = id > 11.5 ? p.xy - uVe.xy : vec2(p.x - (id < 10.5 ? -1.9 : 1.9), abs(p.y) - .75); if (id < 11.5 && p.y < 0.) q.y = -q.y; float l = length(q), a = atan(q.y, q.x), k = id > 11.5 ? 3. : floor(p.z/.11), z = step(.62, fract(a*.95493 + fract(sin(k*7.7)*31.)*1.)); ru = .28; vec3 b = id < 10.5 ? vec3(.02, .10, .42) : id < 11.5 ? vec3(.50, .018, .022) : vec3(.62, .38, .04), w = vec3(.84, .82, .76); vec3 c = mix(b, w, z*step(.44, l)); c = mix(c, w, smoothstep(.012, .004, abs(l - .42))); return mix(c, b*1.3, step(l, .36)*.9); }'];
})(typeof window !== 'undefined' ? window : globalThis);
