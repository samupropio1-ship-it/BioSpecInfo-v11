/* ═══════════════════════════════════════════════════════════════════════════
   bsi-cinema-base.js — 🎬 il motore delle scene cosmiche a tutto schermo (v354)
   BioSpecInfo · © Samuele Pio Provenzano

   Le scene di bsi-cinema-*.js calcolano ogni pixel con un raggio. Qui sta ciò che
   hanno in comune:
   · Quadro: il raggio si disegna in piccolo e, quando la vista è ferma, le pose
     successive (ognuna spostata di una frazione di pixel) si sommano: l'immagine si
     pulisce da sola e poi il calcolo si ferma. In movimento la risoluzione segue il
     tempo che il dispositivo impiega davvero;
   · il bagliore: la luce più forte sfocata e aggiunta, come fa un obiettivo;
   · formula(): legge una formula scritta a mano, senza eval, e la restituisce sia
     come funzione sia come testo per la scheda grafica;
   · studio(): teoria, voce e domande sotto la scena.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica; if (!F || !g.document) return;
  var t = F.t, tt = F.tt, el = F.el, PI = Math.PI, TAN = Math.tan(21 * PI / 180);
  function nu(v, d) { return (+v).toFixed(d == null ? 2 : d).replace('.', t(',', '.')); }
  function sc(v, d) { var a = Math.abs(v); if (!a) return '0'; if (a >= 1e-2 && a < 1e5) return String(+v.toPrecision(d || 3)).replace('.', t(',', '.')); var m = v.toExponential((d || 3) - 1).split('e'); return m[0].replace('.', t(',', '.')) + '·10<sup>' + (+m[1]) + '</sup>'; }

  /* ── formule scritte dall'utente: numeri, + − * / ^, parentesi, poche funzioni, solo i nomi ammessi ── */
  var FUN = { sqrt: [1, Math.sqrt], exp: [1, Math.exp], log: [1, Math.log], abs: [1, Math.abs], sin: [1, Math.sin], cos: [1, Math.cos], pow: [2, Math.pow], min: [2, Math.min], max: [2, Math.max] };
  function formula(testo, nomi) {
    var T = String(testo).replace(/·|×/g, '*').replace(/−/g, '-').replace(/÷/g, '/').match(/[A-Za-z]\w*|\d+\.?\d*|\.\d+|\S/g) || [], i = 0;
    if (!T.length || T.length > 80) throw new Error(t('scrivi una formula breve', 'write a short formula'));
    function no(x) { throw new Error(t('non capisco «', 'I do not understand “') + (x == null ? t('fine', 'end') : x) + t('»', '”')); }
    function num(v) { var s = String(v); return /[.e]/.test(s) ? s : s + '.0'; }
    function somma() { var a = prod(); while (T[i] === '+' || T[i] === '-') a = due(T[i++], a, prod()); return a; }
    function prod() { var a = segno(); while (T[i] === '*' || T[i] === '/') a = due(T[i++], a, segno()); return a; }
    function segno() { if (T[i] === '-') { i++; var a = segno(); return { f: function (o) { return -a.f(o); }, s: '(-' + a.s + ')' }; } return pot(); }
    function pot() { var a = atomo(); if (T[i] === '^') { i++; var b = segno(); return { f: function (o) { return Math.pow(a.f(o), b.f(o)); }, s: 'pow(' + a.s + ',' + b.s + ')' }; } return a; }
    function due(op, a, b) { return { f: op === '+' ? function (o) { return a.f(o) + b.f(o); } : op === '-' ? function (o) { return a.f(o) - b.f(o); } : op === '*' ? function (o) { return a.f(o) * b.f(o); } : function (o) { return a.f(o) / b.f(o); }, s: '(' + a.s + op + b.s + ')' }; }
    function atomo() {
      var x = T[i++]; if (x == null) no(); if (x === '(') { var a = somma(); if (T[i++] !== ')') no(T[i - 1]); return a; }
      if (/^[\d.]/.test(x)) { var v = parseFloat(x); return { f: function () { return v; }, s: num(v) }; }
      if (Object.prototype.hasOwnProperty.call(FUN, x)) { if (T[i++] !== '(') no(x); var A = [somma()]; while (T[i] === ',') { i++; A.push(somma()); } if (T[i++] !== ')' || A.length !== FUN[x][0]) no(x); return { f: function (o) { return FUN[x][1].apply(null, A.map(function (z) { return z.f(o); })); }, s: x + '(' + A.map(function (z) { return z.s; }).join(',') + ')' }; }
      if (nomi.indexOf(x) >= 0) return { f: function (o) { return o[x]; }, s: x }; return no(x);
    }
    var R = somma(); if (i < T.length) no(T[i]); return { f: R.f, glsl: R.s };
  }

  /* ── il rumore: una tavola di 256×256 numeri a caso; il secondo canale è il primo spostato, così un solo
        prelievo dà due fette vicine di un rumore a tre dimensioni ── */
  function seme(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var r = Math.imul(a ^ a >>> 15, 1 | a); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function tavola(T) { var N = 256, r = seme(77), v = new Uint8Array(N * N), d = new Uint8Array(N * N * 4), x, y; for (x = 0; x < N * N; x++) v[x] = r() * 256; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var k = (y * N + x) * 4; d[k] = v[((y + 239) & 255) * N + ((x + 37) & 255)]; d[k + 1] = v[y * N + x]; d[k + 2] = v[((y + 91) & 255) * N + ((x + 13) & 255)]; d[k + 3] = 255; } var X = new T.DataTexture(d, N, N, T.RGBAFormat); X.wrapS = X.wrapT = T.RepeatWrapping; X.minFilter = X.magFilter = T.LinearFilter; X.needsUpdate = true; return X; }
  var RUMORE = [
    'uniform sampler2D uNo; uniform vec3 uPos, uAv, uDe, uSu; uniform float uAsp, uSeme; uniform vec2 uJit; varying vec2 vUv;',
    'float no3(vec3 x){ vec3 p = floor(x), f = fract(x); f = f*f*(3. - 2.*f); vec2 q = texture2D(uNo, (p.xy + vec2(37., 239.)*p.z + f.xy + .5)/256.).yx; return mix(q.x, q.y, f.z); }',
    'float fbm3(vec3 p){ return .5*no3(p) + .25*no3(p*2.03 + 5.1) + .125*no3(p*4.11 + 9.7) + .0625*no3(p*8.23 + 2.3); }',
    'float fbm2(vec3 p){ return .62*no3(p) + .31*no3(p*2.17 + 3.7); }',
    'float dado(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }',
    'vec3 raggio(){ vec2 q = (vUv + uJit)*2. - 1.; return normalize(uAv + q.x*' + TAN.toFixed(7) + '*uAsp*uDe + q.y*' + TAN.toFixed(7) + '*uSu); }',
    /* colore di un corpo nero, approssimazione di T. Helland */
    'vec3 nero(float T){ T = clamp(T, 1000., 40000.)/100.; float r, g, b; if (T <= 66.) { r = 1.; g = clamp(.39008158*log(T) - .63184144, 0., 1.); } else { r = clamp(1.29293619*pow(T - 60., -.13320476), 0., 1.); g = clamp(1.12989086*pow(T - 60., -.07551485), 0., 1.); } if (T >= 66.) b = 1.; else if (T <= 19.) b = 0.; else b = clamp(.54320679*log(T - 10.) - 1.19625409, 0., 1.); return vec3(r, g, b); }',
    'vec3 stelle(vec3 d, float sc, float so){ vec3 a = abs(d); vec2 u = a.x > a.y && a.x > a.z ? d.yz/a.x : a.y > a.z ? d.xz/a.y + 7. : d.xy/a.z + 13.; u *= sc; vec2 i = floor(u), f = fract(u) - .5; float h = dado(i); if (h < so) return vec3(0.); vec2 c = (vec2(dado(i + 3.1), dado(i + 8.7)) - .5)*.6; float r2 = dot(f - c, f - c), k = pow((h - so)/(1. - so), 3.); return nero(3000. + 14000.*dado(i + 1.7))*(exp(-r2*900.)*2.2 + exp(-r2*120.)*.12)*k; }'
  ].join('\n');
  /* uRit: il tassello da disegnare nella foto 16K (x, y, larghezza, altezza, da 0 a 1); senza, tutta l'immagine */
  var VS = 'varying vec2 vUv; uniform vec4 uRit; void main(){ vUv = uRit.z > 0. ? uRit.xy + uv*uRit.zw : uv; gl_Position = vec4(position.xy, 0., 1.); }';

  /* quanti pixel per fotogramma regge questo dispositivo: si impara e si ritrova alla prossima apertura */
  var PX = 0, PMIN = 42000, PMAX = 2200000;
  function ora() { return g.performance ? g.performance.now() : Date.now(); }
  function leggiPx(tel) { var v = 0; try { v = +g.localStorage.getItem('bsi-cinema-px') || 0; } catch (e) { } return v > 0 ? Math.max(PMIN, Math.min(PMAX, v)) : tel ? 190000 : 620000; }
  function tieniPx(v) { PX = v; try { g.localStorage.setItem('bsi-cinema-px', Math.round(v)); } catch (e) { } }
  /** un fotogramma in moto è durato ms: 7 misure, poi si decide. Scende subito e in proporzione, risale piano, e non riprova sopra un tetto già fallito */
  Quadro.prototype.misura = function (ms) {
    if (!(ms > 3) || ms > 1500) return; this.camp.push(ms); if (this.camp.length < 7) return; var m = this.camp.sort(function (a, b) { return a - b; })[3], p = this.px, n = ora(); this.camp = [];
    if (this.fermaFino > n) return;
    if (this.prova) { var q = this.prova; this.prova = null; if (m > q.m * 0.94 && p < q.p * 0.7) { /* meno pixel e stessa lentezza: il freno è altrove */ this.px = q.p; this.fermaFino = n + 20000; return; } }
    if (m > 21.5 && p > PMIN) { this.tetto = Math.min(this.tetto, p * 0.97); this.tettoFino = n + 15000; this.prova = { m: m, p: p }; this.px = Math.max(PMIN, p * Math.max(0.4, 16 / m)); tieniPx(this.px); this.calmi = 0; }
    else if (m < 18.5) { if (n > (this.tettoFino || 0)) this.tetto = Infinity; if (++this.calmi >= 5) { this.calmi = 0; var su = Math.min(PMAX, this.tetto, p * 1.18); if (su > p) { this.px = su; tieniPx(su); } } }
  };
  /** Quadro(S, T, {frag, uni, defines, glow, lim, animato}) → prende il posto di S.disegna */
  function Quadro(S, T, o) {
    var self = this, ren = S.ren, lento = false, tel = false; this.S = S; this.o = o; S._quadro = this;
    try { var gl = ren.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'); lento = !!(ex && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL))); } catch (e) { }
    try { tel = (g.innerWidth || 1000) < 700 || !!(g.matchMedia && g.matchMedia('(pointer: coarse)').matches); } catch (e) { }
    this.lento = lento; this.tel = tel; this.k = lento ? 0.22 : tel ? 0.5 : 0.7; this.kMax = lento ? 0.3 : tel ? 0.75 : 1; this.pose = 0; if (g.BSI_CINEMA_K) {  this.k = this.kMax = g.BSI_CINEMA_K; } this.max = g.BSI_CINEMA_MAX || (lento ? 3 : 28); this.glow = o.glow == null ? 0.5 : o.glow; this.espo = 1; this.media = 16;
    /* fluidità (v375): in moto si disegnano i pixel che la scheda regge a 60 immagini al secondo, misurati sul momento e ricordati; da ferma si torna nitidi, a strisce */
    this.auto = !lento && !g.BSI_CINEMA_K || !!g.BSI_CINEMA_AUTO; this.px = PX || (PX = leggiPx(tel)); this.tetto = Infinity; this.camp = []; this.mosso = 0; this.banda = 0; this.copie = {};
    var U = { uNo: { value: tavola(T) }, uPos: { value: new T.Vector3() }, uAv: { value: new T.Vector3() }, uDe: { value: new T.Vector3() }, uSu: { value: new T.Vector3() }, uAsp: { value: 1.5 }, uSeme: { value: 0 }, uJit: { value: new T.Vector2() }, uRit: { value: new T.Vector4(0, 0, 0, 0) } }; Object.keys(o.uni || {}).forEach(function (k) { U[k] = o.uni[k]; }); this.U = U;
    function mat(fs, u, def) { return new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, defines: def || {}, depthTest: false, depthWrite: false }); }
    this.mat = mat(RUMORE + '\n' + o.frag, U, o.defines);
    this.mSomma = mat('uniform sampler2D a, b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(a, vUv), texture2D(b, vUv), k); }', { a: { value: null }, b: { value: null }, k: { value: 1 } });
    this.mSfoca = mat('uniform sampler2D a; uniform vec2 d; uniform float so; varying vec2 vUv; void main(){ vec3 c = vec3(0.); for (int i = -9; i <= 9; i++) { float x = float(i); vec3 q = texture2D(a, vUv + d*x).rgb; c += max(q - so, 0.)*exp(-x*x*.045); } gl_FragColor = vec4(c*.12, 1.); }', { a: { value: null }, d: { value: new T.Vector2() }, so: { value: 0 } });
    this.mFine = mat('uniform sampler2D a, b; uniform float gl, es, ni; uniform vec2 px; uniform vec4 rit; varying vec2 vUv; void main(){ vec2 vT = rit.xy + vUv*rit.zw; vec3 c = texture2D(a, vUv).rgb; if (ni > 0.) { /* in moto i pixel sono meno: si ravvivano i bordi, entro un quarto del valore, così non nascono aloni */ vec3 m = (texture2D(a, vUv + vec2(px.x, 0.)).rgb + texture2D(a, vUv - vec2(px.x, 0.)).rgb + texture2D(a, vUv + vec2(0., px.y)).rgb + texture2D(a, vUv - vec2(0., px.y)).rgb)*.25; c += clamp((c - m)*ni, -.25*c, .25*c); } c += gl*texture2D(b, vT).rgb; c *= es; c = c*(2.51*c + .03)/(c*(2.43*c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(.4545)); { /* pigmenti (v376): i colori troppo accesi tornano a quelli delle cose vere; ciò che fa luce resta acceso */ float pa = max(c.r, max(c.g, c.b)), ps = pa > 0. ? 1. - min(c.r, min(c.g, c.b))/pa : 0.; c = mix(c, vec3(dot(c, vec3(.299, .587, .114))), .46*smoothstep(.4, .92, ps)*smoothstep(.12, .45, pa)); } vec2 q = vT - .5; c *= 1. - .35*dot(q, q); gl_FragColor = vec4(c, 1.); }', { rit: { value: new T.Vector4(0, 0, 1, 1) }, a: { value: null }, b: { value: null }, gl: { value: 0 }, es: { value: 1 }, ni: { value: 0 }, px: { value: new T.Vector2(1, 1) } });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false; this.sq = new T.Scene(); this.sq.add(this.quad); this.co = new T.Camera(); this.T = T; this.rt = null;
    ren.debug.checkShaderErrors = !!g.BSI_PROVA_SHADER; S.disegna = function () { self.disegna(); }; this.vistaPrec = ''; if (g.BSIRisoluzione && g.BSIRisoluzione.rinasce) g.BSIRisoluzione.rinasce(ren, function () { self.gia = false; self.cambia(); }); /* le pose già sommate sono andate perse con la grafica */
    /* il primo giro parte subito, quando chi ci chiama non ha ancora ricevuto il Quadro: si comincia dal prossimo */
    var pronto = false; setTimeout(function () { pronto = true; S.sporca = true; S.avvia(); }, 0);
    S.ogniFotogramma(function (dt) { if (!pronto) return true; self.ciclo = true; if (self.auto && !S._film) { var n0 = ora(); if (self.inMoto && self.ult) self.misura(n0 - self.ult); self.ult = n0; } var viva = o.passo ? o.passo(dt) : false; if (viva) self.cambia(true); else if (self.viva) self.pose = 0; /* il moto si è fermato: si ricomincia a sommare da un fotogramma pulito */ self.viva = viva; if (viva && !lento && !self.auto) { self.media += (dt * 1000 - self.media) * 0.06; if (self.media > 34 && self.k > 0.3) { self.k *= 0.86; self.media = 22; } else if (self.media < 19 && self.k < self.kMax && (self.cr = (self.cr || 0) + 1) > 90) { self.k = Math.min(self.kMax, self.k * 1.1); self.cr = 0; } } return viva || !o.punti && (self.pose < self.max || self.inMoto); });
  }
  Quadro.prototype.cambia = function (mosso) { this.pose = 0; this.banda = 0; if (!mosso) { this.S.sporca = true; this.S.avvia(); } };
  Quadro.prototype.nuovoFrag = function (fr) { this.mat.fragmentShader = RUMORE + '\n' + fr; this.mat.needsUpdate = true; this.cambia(); };
  Quadro.prototype.bersagli = function () {
    var T = this.T, r = this.S.ren, w = r.domElement.width, h = r.domElement.height, k = Math.min(this.k, 1500 / Math.max(w, h)), A = this.auto && !this.S._film, chi = A && (this.inMoto || this.o.punti) ? 'moto' : 'ferma', W, H;
    if (A) { k = Math.min(1, (chi === 'ferma' ? (this.tel ? 1800 : 2560) : this.tel ? 1250 : 1700) / Math.max(w, h)); if (this.o.punti) k = Math.min(k, 0.8); if (chi === 'moto') { k = Math.min(k, Math.sqrt(this.px / (w * h))); /* a gradini: rifare i fogli a ogni minima correzione costerebbe più di quanto fa guadagnare */ k = Math.pow(1.09, Math.floor(Math.log(k) / Math.log(1.09))); } }
    W = Math.max(64, Math.round(w * k)); H = Math.max(40, Math.round(h * k));
    if (this.copie[chi] && this.copie[chi][0].width === W && this.copie[chi][0].height === H) { if (this.rt !== this.copie[chi]) { this.rt = this.copie[chi]; this.pose = 0; this.banda = 0; } return; } if (this.copie[chi]) this.copie[chi].forEach(function (x) { x.dispose(); });
    function n(a, b) { return new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false }); }
    this.rt = this.copie[chi] = [n(W, H), n(W, H), n(W, H), n(Math.max(8, W >> 2), Math.max(8, H >> 2)), n(Math.max(8, W >> 2), Math.max(8, H >> 2))]; this.pose = 0; this.banda = 0;
  };
  Quadro.prototype.passa = function (m, dest) { this.quad.material = m; this.S.ren.setRenderTarget(dest); this.S.ren.render(this.sq, this.co); };
  Quadro.prototype.disegna = function () {
    var S = this.S, v = S.vista, c = S.cam, U = this.U, ren = S.ren, o = this.o; if (o.lim) v.r = Math.max(o.lim[0], Math.min(o.lim[1], v.r)); if (o.vista) o.vista(v);
    var b = v.bersaglio, sp = Math.sin(v.ph); U.uPos.value.set(b.x + v.r * sp * Math.cos(v.th), b.y + v.r * sp * Math.sin(v.th), b.z + v.r * Math.cos(v.ph)); c.position.copy(U.uPos.value); c.up.set(0, 0, 1); c.lookAt(b); c.updateMatrixWorld();
    U.uAv.value.copy(b).sub(U.uPos.value).normalize(); U.uDe.value.set(-Math.sin(v.th), Math.cos(v.th), 0); U.uSu.value.crossVectors(U.uDe.value, U.uAv.value); U.uAsp.value = c.aspect;
    var fi = [v.r, v.th, v.ph, b.x, b.y, b.z].map(function (x) { return x.toPrecision(7); }).join(); var ms = ora(), ciclo = this.ciclo; this.ciclo = false; if (fi !== this.vistaPrec) { if (this.vistaPrec) this.mosso = ms; this.vistaPrec = fi; this.pose = 0; this.banda = 0; } if (this.viva) this.mosso = ms;
    var era = this.inMoto; this.inMoto = this.auto && ciclo && !S._film && ms - this.mosso < 170; if (this.inMoto !== era) { this.camp = []; } this.bersagli();
    /* da ferma una posa intera costerebbe più di un fotogramma: si fa a strisce, e finché la prima non è completa resta l'immagine del moto */
    var strisce = this.auto && ciclo && !this.inMoto && !S._film && !o.punti ? Math.max(1, Math.min(40, Math.ceil(this.rt[0].width * this.rt[0].height / (this.px * 0.7)))) : 1;
    var R = this.rt, n = this.pose + 1, auto = ren.autoClear, tm = ren.toneMapping, sh = ren.shadowMap.autoUpdate; ren.toneMapping = this.T.NoToneMapping;
    U.uSeme.value = (n * 0.61803) % 1; U.uJit.value.set(((n * 0.7548777) % 1 - 0.5) / R[0].width, ((n * 0.5698403) % 1 - 0.5) / R[0].height);
    /* a scena ferma ogni fotogramma guarda da un punto diverso della lente e prende luce da un punto diverso della finestra: sommati danno la sfocatura e la penombra vere */
    if (U.uSole) { var fe = !this.viva && this.max >= 16, an = n * 2.3999632, ra = Math.sqrt(((n * 0.7548777) % 1)), L = this.lente * ra, cx = Math.cos(an), cy = Math.sin(an), W = U.uSole.value.set(-0.420, -0.560, 0.714); U.uLen.value = fe ? 40 : 11; if (fe) { W.x += 0.10 * ra * cy; W.y -= 0.075 * ra * cy; W.z += 0.10 * ra * cx; W.normalize(); var DX = U.uDe.value, DY = U.uSu.value; U.uPos.value.addScaledVector(DX, L * cx).addScaledVector(DY, L * cy); U.uAv.value.addScaledVector(DX, -L * cx / v.r).addScaledVector(DY, -L * cy / v.r); } }
    if (o.punti) { ren.setRenderTarget(R[1]); ren.setClearColor(0, 1); ren.clear(); ren.render(S.sc, c); } else {
      if (strisce > 1) { var hh = R[0].height, y0 = Math.floor(hh * this.banda / strisce), y1 = Math.floor(hh * (this.banda + 1) / strisce); R[0].scissorTest = true; R[0].scissor.set(0, y0, R[0].width, Math.max(1, y1 - y0)); this.passa(this.mat, R[0]); R[0].scissorTest = false; R[0].scissor.set(0, 0, R[0].width, hh); if (++this.banda < strisce) { ren.toneMapping = tm; ren.shadowMap.autoUpdate = sh; ren.setRenderTarget(null); S.sporca = false; return; } this.banda = 0; } else { this.banda = 0; this.passa(this.mat, R[0]); }
      var M = this.mSomma.uniforms; M.a.value = R[1].texture; M.b.value = R[0].texture; M.k.value = this.viva && n === 1 && this.gia ? 0.62 : 1 / n; this.passa(this.mSomma, R[2]); this.gia = true; var x = R[1]; R[1] = R[2]; R[2] = x; }
    this.pose = n; var B = this.mSfoca.uniforms; if (this.glow > 0) { B.a.value = R[1].texture; B.so.value = 0.55; B.d.value.set(1.15 / R[3].width, 0); this.passa(this.mSfoca, R[3]); B.so.value = 0; B.a.value = R[3].texture; B.d.value.set(0, 1.15 / R[3].height); this.passa(this.mSfoca, R[4]); }
    var E = this.mFine.uniforms; E.a.value = R[1].texture; E.b.value = R[4].texture; E.gl.value = this.glow; E.es.value = this.espo; E.ni.value = this.inMoto ? 0.5 : 0; E.px.value.set(1 / R[1].width, 1 / R[1].height); this.passa(this.mFine, null);
    if (!o.punti && S.radice.children.length && S.radice.visible) { ren.autoClear = false; ren.clearDepth(); ren.render(S.sc, c); ren.autoClear = auto; } ren.toneMapping = tm; ren.shadowMap.autoUpdate = sh; S.sporca = false; if (o.dopo) o.dopo();
    var e = S.didascalia.textContent || t('Vista 3D interattiva', 'Interactive 3D view'); if (S._et !== e) { S._et = e; ren.domElement.setAttribute('aria-label', e); }
  };

  /* ── l'impalcatura di una scheda ── */
  function stileDx() { if (!g.document.getElementById('bsiCI-stile')) g.document.head.appendChild(el('style', { id: 'bsiCI-stile', testo: '.bsiCI-dx{min-width:0}@media(max-width:760px){.bsiCI-dx{order:-1}}' })); }
  function scheda(costruisci, rapporto) {
    return function (div) {
      var gr = el('div', { 'class': 'bsiFX-griglia' }), pan = el('div', { 'class': 'bsiFX-pannello' }), dx = el('div', { 'class': 'bsiCI-dx' }), L3 = g.BSILab3D, at = el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') });
      /* sul telefono la scena sta sopra i comandi, così si vede subito che cosa cambiano */
      stileDx();
      gr.appendChild(pan); gr.appendChild(dx); div.appendChild(gr); dx.appendChild(at); var c = costruisci(pan, dx, div); if (!L3) { at.textContent = t('Il motore 3D non è disponibile in questa pagina.', 'The 3D engine is not available on this page.'); return; } L3.stile();
      L3.caricaThree().then(function () { at.remove(); var S = new L3.Scena(dx, rapporto || 0.75); dx.insertBefore(S.box, dx.firstChild); div._scena = S; setTimeout(function () { c.tre(S, g.THREE); }, 0); }).catch(function (e) { at.textContent = '⚠ ' + e.message; });
    };
  }
  function nota(p, h) { var n = el('div', { 'class': 'bsiFX-nota' }); if (h) n.innerHTML = h; p.appendChild(n); return n; }
  function casella(p, e, v, f) { var x = el('input', { type: 'checkbox' }); x.checked = !!v; p.appendChild(el('label', { style: 'display:flex;align-items:center;gap:8px;min-height:32px;font-size:.88rem;color:#cfe3f7;cursor:pointer' }, [x, el('span', { testo: tt(e) })])); x.addEventListener('change', function () { f(x.checked); }); return x; }
  /** teoria con voce, formule e domande: sotto ogni scena */
  function studio(div, o) {
    var d = el('details', { style: 'margin-top:14px;border-top:1px solid #2a4360;padding-top:8px' }); d.appendChild(el('summary', { testo: t('📖 Teoria, formule e domande', '📖 Theory, formulas and questions'), style: 'cursor:pointer;font-weight:700;color:#5eead4;min-height:36px' })); div.appendChild(d);
    o.testo.forEach(function (p) { var n = nota(d, tt(p)); n.style.cssText = 'max-width:75ch;font-size:.95rem;line-height:1.6;color:#dbe6f2'; });
    var VO = g.BSISpectraVoce, su = false; if (VO && VO.parla) { var b = F.bottone(d, ['🔊 Ascolta', '🔊 Listen'], function () { if (su) { VO.ferma(); fine(); return; } su = true; b.textContent = t('⏹ Ferma', '⏹ Stop'); var x = el('div'); x.innerHTML = o.testo.map(tt).join(' '); Promise.resolve(VO.parla(x.textContent)).then(fine, fine); }); } function fine() { su = false; if (b) b.textContent = t('🔊 Ascolta', '🔊 Listen'); }
    (o.formule || []).forEach(function (f) { d.appendChild(el('div', { 'class': 'bsiFX-eq', testo: f[0] })); nota(d, t(f[1], f[2])); });
    (o.quiz || []).forEach(function (q, i) { var x = el('div', { 'class': 'bsiCI-q', style: 'margin:12px 0' }), fatto = false, r; nota(x, '<b>' + (i + 1) + '. ' + tt(q[0]) + '</b>'); q[1].forEach(function (v, k) { var z = F.bottone(x, v, function () { if (fatto) return; fatto = true; z.style.outline = '2px solid ' + (k === q[2] ? '#22c55e' : '#ef4444'); r.innerHTML = (k === q[2] ? '✅ ' : '❌ ') + tt(q[3]); }); z.style.cssText = 'display:block;width:100%;text-align:left;white-space:normal;margin:4px 0'; }); r = nota(x, ''); r.setAttribute('aria-live', 'polite'); d.appendChild(x); });
    if (o.fonti) nota(d, '<b>' + t('Fonti', 'Sources') + '</b><br>' + o.fonti.map(function (f) { return f[0] + ' <a href="https://doi.org/' + f[1] + '" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc">doi:' + f[1] + '</a>'; }).join('<br>')); if (g.BSIFonti) g.BSIFonti.segna(d);
    return d;
  }
  g.BSICinema = { RUMORE: RUMORE, Quadro: Quadro, scheda: scheda, stileDx: stileDx, studio: studio, nota: nota, casella: casella, formula: formula, tavola: tavola, seme: seme, nu: nu, sc: sc, TAN: TAN, K: {} };
})(typeof window !== 'undefined' ? window : globalThis);
