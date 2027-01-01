/* ═══════════════════════════════════════════════════════════════════════════
   bsi-corpi-motore.js — 🌠 Corpi dal vero: il motore comune (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Ogni corpo è un volume: un raggio per ogni punto dello schermo attraversa gas, polvere e plasma,
   somma la luce emessa e toglie quella assorbita; le superfici si calcolano dove il raggio le tocca.
   Un corpo dichiara:
     frag     GLSL con  float corpo(vec3 o, vec3 d, inout vec3 c)      superficie (distanza, o 1e5)
                        void  mezzo(vec3 p, inout vec3 em, inout vec3 ab)  luce emessa e assorbimento per unità
                        float passo(vec3 p)                             quanto si può avanzare qui
     rag      raggio della sfera che contiene il mezzo
     cur      [[etichetta, min, max, passo, valore, formato]]  → uniform uA, uB, uC, uD nell'ordine
     conti(v) i numeri della scheda, calcolati dai cursori
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, C = g.BSICinema; if (!F || !C || !F.schede) return;
  var t = F.t, tt = F.tt, el = F.el, CORPI = {}, ORD = [], LET = ['uA', 'uB', 'uC', 'uD'];

  var COMUNE = [
    'uniform float uT, uA, uB, uC, uD, uV;',
    'const float LONT = 1e5;',
    /* colore del corpo nero in scala lineare: i toni restano pieni dopo la resa finale */
    'vec3 nl(float T){ return pow(nero(T), vec3(2.2)); }',
    'vec2 dentro(vec3 o, vec3 d, float r){ float b = dot(o, d), h = b*b - dot(o, o) + r*r; if (h < 0.) return vec2(1., -1.); h = sqrt(h); return vec2(-b - h, -b + h); }',
    'float sfera(vec3 o, vec3 d, float r){ vec2 q = dentro(o, d, r); return q.y > q.x && q.x > 0. ? q.x : LONT; }',
    'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }',
    /* alone di una sorgente puntiforme: quanto il raggio le passa vicino */
    'float alone(vec3 o, vec3 d, vec3 c, float r){ vec3 w = c - o; float q = dot(w, d); if (q < 0.) return 0.; vec3 e = w - q*d; return r*r/(dot(e, e) + r*r*.08)*pow(q/length(w), 5.); }',
    /* fotosfera: granuli che bollono, macchie, oscuramento al bordo; il colore viene dalla temperatura */
    'vec3 foto(vec3 n, vec3 d, float T, float sc, float con, float t){ float mu = clamp(-dot(n, d), 0., 1.); vec3 q = n*sc; float w = fbm2(q*.55 + vec3(0., 0., t*.05)); vec3 e = q + 1.4*w + t*vec3(.05, .03, .07); float a = 1. - abs(2.*no3(e*1.7) - 1.), b = no3(e*4.3 + a), f = no3(e*11. - t*.2); float v = (.55*a + .3*b + .15*f - .52) + .6*(w - .47); float z = clamp(.5 + con*2.6*v, 0., 1.6); return nl(T*(1. + con*.45*v))*(.10 + .95*z*z)*mix(.25, 1., pow(mu, .75)); }',
    /* linee di campo di un dipolo lungo z: L = r/sin²θ, gusci fra L0 e L1, N spicchi */
    'float dipolo(vec3 p, float L0, float L1, float N, float tw){ float r = length(p), s2 = max(1e-4, 1. - p.z*p.z/(r*r)), L = r/s2; float f = atan(p.y, p.x)*N/6.28318 + tw*p.z/r; float u = abs(fract(f) - .5)*6.28318/N*r*sqrt(s2); float k = log(L/L0)/log(L1/L0)*3.; float g = abs(fract(k + .5) - .5)*r*.35; return k > -.4 && k < 3.4 ? exp(-(u*u + g*g)*1400./(r*r*.6 + .25)) : 0.; }'
  ].join('\n');
  var FINE = [
    'void main(){ vec3 d = raggio(), o = uPos, c = stelle(d, 46., .86) + stelle(d, 21., .93)*1.5 + vec3(.0025, .0035, .006); float tb = corpo(o, d, c); vec2 q = dentro(o, d, RAG);',
    '  float s = max(q.x, 0.), fine = min(q.y, tb); vec3 col = vec3(0.), tr = vec3(1.);',
    '  if (q.y > 0. && s < fine) { s += passo(o + d*s)*SCALA*fract(dado(vUv*913.7) + uSeme);',
    '    for (int i = 0; i < PASSI; i++) { if (s >= fine || max(tr.x, max(tr.y, tr.z)) < .012) break; vec3 p = o + d*s, em = vec3(0.), ab = vec3(0.); float h = min(passo(p)*SCALA, fine - s + 1e-4); mezzo(p, em, ab); vec3 a = exp(-ab*h); col += tr*em*h; tr *= a; s += h; } }',
    '  gl_FragColor = vec4(min(col + tr*c, 60.), 1.); }'
  ].join('\n');

  function aggiungi(o) { CORPI[o.id] = o; ORD.push(o.id); }
  function di(sez) { return ORD.filter(function (k) { return CORPI[k].sez === sez; }); }
  function shader(o) { return COMUNE + '\n' + o.frag + '\n' + FINE; }

  /** la scheda di una sezione: riquadri per scegliere il corpo, scena, comandi, conti, teoria */
  function costruttore(ids, primo) {
    return function (pan, dx, div) {
      var s = { id: primo || ids[0], v: {}, va: true, vel: 1 }, tit = el('div', { 'class': 'bsiFX-nota' }), scelte = el('div', { 'class': 'bsiCO-scelte', role: 'group', 'aria-label': t('Scegli il corpo', 'Choose the body') }), ctl = el('div'), info = el('div', { 'class': 'bsiFX-nota' }), one = el('div', { 'class': 'bsiFX-nota' }), st = el('div'), bott = {}, S, T, Q, U, eta = 0; div._stato = s;
      if (!g.document.getElementById('bsiCO-stile')) g.document.head.appendChild(el('style', { id: 'bsiCO-stile', testo: '.bsiCO-scelte{display:flex;gap:6px;overflow-x:auto;padding:8px 2px;-webkit-overflow-scrolling:touch}.bsiCO-scelte button{flex:0 0 auto;min-height:44px;padding:6px 12px;border-radius:22px;border:1px solid #2a4360;background:#0c1f33;color:#e9eef6;font:600 .84rem/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}.bsiCO-scelte button[aria-pressed=true]{background:#5eead4;color:#04121e;border-color:#5eead4}@media(min-width:761px){.bsiCO-scelte{flex-wrap:wrap}}' }));
      pan.appendChild(tit); pan.appendChild(ctl); pan.appendChild(info); pan.appendChild(one);
      if (ids.length > 1) { dx.appendChild(scelte); ids.forEach(function (k) { bott[k] = el('button', { type: 'button', 'aria-pressed': 'false', testo: tt(CORPI[k].nome), onclick: function () { if (s.id !== k) passa(k); } }); scelte.appendChild(bott[k]); }); }
      setTimeout(function () { div.appendChild(st); testi(); }, 0);
      function val() { var o = CORPI[s.id]; return s.v[s.id] || (s.v[s.id] = (o.cur || []).map(function (c) { return c[4]; })); }
      function testi() {
        var o = CORPI[s.id], v = val(); ids.forEach(function (k) { if (bott[k]) bott[k].setAttribute('aria-pressed', String(k === s.id)); }); tit.innerHTML = '<b style="font-size:1.25rem;color:#fff">' + tt(o.nome) + '</b><br>' + tt(o.frase); ctl.textContent = '';
        (o.cur || []).forEach(function (c, i) { if (c[5] === 'casella') C.casella(ctl, c[0], !!v[i], function (x) { v[i] = x ? 1 : 0; agg(); }); else if (Array.isArray(c[5])) F.scelta(ctl, c[0], c[5].map(function (x, k) { return [String(k), tt(x)]; }), String(v[i]), function (x) { v[i] = +x; agg(); }); else F.cursore(ctl, c[0], c[1], c[2], c[3], v[i], function (x) { v[i] = x; agg(); }, c[5]); });
        if (!o.fermo) F.cursore(ctl, ['Velocità del tempo', 'Speed of time'], 0, 3, 0.1, s.vel, function (x) { s.vel = x; s.va = x > 0; if (S) S.avvia(); }, function (x) { return x ? '×' + C.nu(x, 1) : t('fermo', 'stopped'); });
        one.innerHTML = '<i>' + tt(o.onesta) + '</i>'; st.textContent = ''; C.studio(st, { testo: o.testo, formule: o.formule, quiz: o.quiz, fonti: o.fonti }); conti();
      }
      function conti() { var o = CORPI[s.id]; info.innerHTML = o.conti ? o.conti(val(), Q ? { th: S.vista.th, ph: S.vista.ph } : null) : ''; }
      function agg() { var o = CORPI[s.id], v = val(); if (U) { LET.forEach(function (k, i) { U[k].value = v[i] || 0; }); if (o.prepara) o.prepara(v, U, T, s); if (o.punti) o.punti.agg(s, v); Q.cambia(); } conti(); }
      function monta() {
        var o = CORPI[s.id]; eta = 0; U.uT.value = o.t0 || 0; U.uV.value = 1; Q.mat.defines.RAG = (o.rag || 4).toFixed(3); Q.mat.defines.PASSI = Math.round((o.passi || 110) * (Q.lento ? 0.4 : Q.tel ? 0.6 : 1)); Q.mat.defines.SCALA = Q.lento ? '2.4' : Q.tel ? '1.6' : '1.0'; if (Q.o.lim) Q.o.lim = o.lim || [1.3, 14]; Q.glow = o.glow == null ? 0.45 : o.glow; Q.espo = o.espo || 1;
        if (s.pun) { s.pun.libera(S); s.pun = null; } Q.o.punti = !!o.punti; if (o.punti) s.pun = o.punti.monta(S, T, Q, s, val()); else Q.nuovoFrag(shader(o));
        S.didascalia.textContent = tt(o.dida || o.nome); var r = (o.vista || [6, -1.2, 1.25]).slice(); if (S.cam.aspect < 1.05) r[0] *= 1.12; S.inquadra(r[0], r[1], r[2]); agg();
      }
      function passa(k) { s.id = k; testi(); if (S) monta(); }
      s.passa = passa;
      return { s: s, tre: function (S0, T0) {
        S = S0; T = T0; s.scena = S0; U = { uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uC: { value: 0 }, uD: { value: 0 }, uV: { value: 1 }, uPu: { value: [] }, uPk: { value: [] }, uFa: { value: 0 }, uFi: { value: 0 }, uMq: { value: 0.1 }, uTx: { value: null } }; for (var i = 0; i < 12; i++) U.uPu.value.push(new T.Vector4()); for (i = 0; i < 12; i++) U.uPk.value.push(new T.Vector4()); S.nelVuoto = true;
        Q = new C.Quadro(S, T, { frag: shader(CORPI[s.id].frag ? CORPI[s.id] : CORPI[ORD[0]]), uni: U, defines: { PASSI: 60, RAG: '4.0', SCALA: '1.6' }, glow: 0.45, lim: [1.3, 14], passo: function (dt) {
          var o = CORPI[s.id]; dt = Math.min(0.05, Math.max(0, dt || 0)); if (o.angolo) { var a = S.vista.th.toFixed(2) + S.vista.ph.toFixed(2); if (a !== s.an) { s.an = a; conti(); } } if (!s.va || o.fermo) return false; eta += dt * s.vel; U.uT.value = (o.t0 || 0) + eta * (o.ritmo || 1); if (o.moto) o.moto(eta, val(), U, s, dt * s.vel); if (s.pun) s.pun.passo(dt * s.vel, val()); if (o.orbita !== 0) S.vista.th += dt * (o.orbita || 0.03) * s.vel; return true; } });
        div._q = Q; if (Q.lento && !g.BSI_CORPI_VIVI) s.va = false; monta();
      } };
    };
  }
  g.BSICorpi = { CORPI: CORPI, aggiungi: aggiungi, di: di, shader: shader, costruttore: costruttore, COMUNE: COMUNE,
    /** una scheda su un solo corpo o su un gruppo, che parte da «primo» */
    scheda: function (sez, primo) { return C.scheda(costruttore(di(sez), primo), 0.95); } };
})(typeof window !== 'undefined' ? window : globalThis);
