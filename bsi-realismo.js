/* ═══════════════════════════════════════════════════════════════════════════
   bsi-realismo.js — la luce vera nelle scene 3D del laboratorio
   BioSpecInfo · © Samuele Pio Provenzano

   Vale per ogni scena costruita con BSILab3D.Scena che usa le luci di serie.
   · In movimento: uno studio fotografico (pannelli luminosi calcolati qui, non
     un'immagine scaricata) che si riflette nei materiali, ombre portate, e
     sotto l'oggetto un piano invisibile che ne raccoglie solo l'ombra.
   · Da ferma: si sommano fino a 96 pose della stessa scena. In ogni posa la
     luce principale parte da un punto diverso del suo pannello, quella del cielo
     da una direzione diversa, e l'inquadratura si sposta di una frazione di
     pixel. La media è ciò che farebbe una fotografia: penombre che si allargano
     con la distanza, angoli più scuri perché vedono meno cielo, bordi lisci.
   Chi ha luci proprie (stelle, pianeti: lì l'ombra è fisica del problema) non
   viene toccato. In modo «Risparmio», o se il telefono fatica, si torna al
   disegno semplice. `bsi-realismo` = 0 lo spegne.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var POSE = 96, PI = Math.PI, LUCE = 2.1;   /* in luce lineare la stessa scena chiede più energia */
  function acceso() { try { if (g.localStorage.getItem('bsi-realismo') === '0') return false; } catch (e) { } return !(g.BSIRisoluzione && g.BSIRisoluzione.modo() === 'risparmio'); }
  function halton(i, b) { var f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
  /* lo studio: una stanza scura con tre pannelli e un pavimento chiaro; i riflessi vengono da qui */
  function foto(T) { var C = g.BSICinema, I = C && C.immagini ? C.immagini(T) : null; return I && I.avvisa ? I : null; }
  function studio(T, ren, poi) {
    var I = foto(T), ok = !!(I && I.ok); if (poi && I && !ok) I.avvisa.push(poi); if (ren.__studio && ren.__studioFoto === ok) return ren.__studio; ren.__studioFoto = ok; var s = new T.Scene(), M = function (c, k) { return new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }); };
    var ma = !!g.BSIMateria && ren.capabilities.isWebGL2, st = new T.Mesh(new T.SphereGeometry(20, 24, 16), M(ma ? 0x1c222b : 0x33404f, 1)); s.add(st);
    /* (v373) la stanza è la fotografia a luce vera di un laboratorio (Poly Haven, CC0), la stessa del banco: nei metalli e nei vetri si specchiano finestre e banconi */
    if (ok) { st.material.dispose(); st.geometry.dispose(); st.geometry = new T.SphereGeometry(20, 64, 40); st.material = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { q: { value: I.luce } }, vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D q; varying vec3 w; void main(){ vec3 d = normalize(w); vec2 u = vec2(.5 - (atan(d.y, d.x) + 3.15)*.1591549, clamp(acos(clamp(d.z, -1., 1.))*.3183099, .003, .997)); vec3 c = pow(texture2D(q, vec2(u.x, 1. - u.y*.25)).rgb, vec3(2.2)); gl_FragColor = vec4(c/max(1. - c, .012)*1.25, 1.);\n#include <encodings_fragment>\n }' }); }
    function pan(x, y, z, w, h, c, k) { var p = new T.Mesh(new T.PlaneGeometry(w, h), M(c, k)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); }
    if (ok) { pan(7, 8, 10, 8, 7, 0xfff1dd, 7); pan(-12, 2, 5, 1.6, 13, 0xcfe2ff, 4); pan(11, -9, 3, 1.2, 12, 0xffe2c4, 3); } else
    if (ma) {   /* (v363) come in uno studio vero: una finestra grande, due strisce strette, il resto quasi buio. È il contrasto dei riflessi a dire di che materia è un corpo */
      pan(7, 8, 10, 8, 7, 0xfff1dd, 9); pan(-12, 2, 5, 1.6, 13, 0xcfe2ff, 7); pan(11, -9, 3, 1.2, 12, 0xffe2c4, 5); pan(0, 0, 15, 9, 9, 0xf2f6ff, 2.4); pan(1, -13, 6, 12, 4, 0xe8f0ff, 1.1); pan(0, 0, -12, 26, 26, 0x2b2f36, 1);
    } else {
    pan(6, 7, 11, 9, 6, 0xfff4e4, 4.2); pan(-12, 3, 4, 5, 11, 0xa9ccff, 1.6); pan(2, -13, 5, 14, 6, 0xe8f0ff, 0.95); pan(0, 0, 14, 7, 7, 0xffffff, 2.2); pan(0, 0, -12, 26, 26, 0x2a3442, 1); }
    var P = new T.PMREMGenerator(ren), rt = P.fromScene(s, 0.03); P.dispose(); s.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); ren.__studio = rt.texture; return rt.texture;
  }
  /* al risveglio della grafica lo studio si ricostruisce, una volta per renderer, e lo riprende chi lo usava */
  function rinasce(T, ren, scena) { var R = g.BSIRisoluzione; if (!R || !R.rinasce) return; if (!ren.__studioRin) { ren.__studioRin = []; R.rinasce(ren, function () { var v = ren.__studio; ren.__studio = null; ren.__studioRin.forEach(function (s) { if (s.environment && s.environment === v) s.environment = studio(T, ren); }); }); } if (ren.__studioRin.indexOf(scena) < 0) ren.__studioRin.push(scena); }
  var VP = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  var VQ = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';

  /* i fondi di serie delle scene da laboratorio: lì va il fondale grigio. Chi sta al buio per una ragione (orbitali, spazio) tiene il suo */
  var STUDIO = [0x17181a, 0x04070d, 0x03060d, 0x05070f, 0x05080f, 0x05090f, 0x04070f, 0x03060c, 0x020509, 0x03050b];
  var tc = null; function inStudio(S) { return !S.nelVuoto && STUDIO.indexOf(S.ren.getClearColor(tc || (tc = new S.T.Color())).getHex()) >= 0; }
  function Realismo(S) { this.S = S; this.n = 0; this.giro = 0; this.stato = null; this.eta = -1e9; }
  /* si applica solo se le luci sono le tre di serie */
  Realismo.prototype.adatto = function () {
    var S = this.S, L = 0, altre = false, tri = 0; S.sc.traverse(function (o) { if (o.isLight) { L++; if (o !== S.luci.em && o !== S.luci.d1 && o !== S.luci.d2 && !o.__real && (o.intensity > 0.8 || o.isDirectionalLight)) altre = true; /* un riempimento debole non disturba */ } if (o.isMesh && o.visible && o.geometry) { var q = o.geometry, k = q.index ? q.index.count : q.attributes.position ? q.attributes.position.count : 0; tri += k / 3 * (o.isInstancedMesh ? o.count : 1); } });
    /* fra le stelle niente studio fotografico; le scene con la resa «cinema» lo chiedono con S.studio */
    if (S._post && !S.studio || S.box.closest && S.box.closest('[id^=sastro],[id=scosmo],[id=suniverso],[id=snubeism]')) return false;
    this.tri = tri; return !altre && L >= 3 && tri < 1500000 && S.luci.d1.visible && S.luci.d1.intensity > 0.3;
  };
  /* chi fa ombra: superfici piene; la scatola che le contiene */
  Realismo.prototype.esamina = function () {
    var S = this.S, T = S.T, B = new T.Box3(), b = new T.Box3(), c = new T.Vector3(), M = new T.Matrix4(), solidi = 0, illuminati = 0, Bl = new T.Box3(), fili = 0, punte = 0; speso = 0; S.radice.updateMatrixWorld(true);
    S.radice.traverseVisible(function (o) {
      /* v376: anche una scena di sole linee e frecce (vettori, assi, campi) merita lo studio: bsi-fili.js le fa solide */
      if (o.isLine && o.geometry && o.geometry.attributes.position) { var ql = o.geometry, vl = ql.attributes.position.version; if (!ql.boundingBox || ql.__bbv !== vl) { ql.computeBoundingBox(); ql.__bbv = vl; } b.copy(ql.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(b.min.x + b.max.x)) { Bl.union(b); fili++; } return; }
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; var m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m) return;
      var lit = m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial, pieno = lit && m.depthWrite && m.blending === T.NormalBlending && !m.wireframe && (!m.transparent || m.opacity > 0.8);
      if (o.userData.ombra === false) pieno = false; o.castShadow = pieno; o.receiveShadow = lit && !m.isMeshLambertMaterial && (pieno || m.opacity > 0.5); /* i materiali Lambert applicherebbero l'ombra anche alle luci che non la fanno: resterebbero neri */ if (m.isMeshStandardMaterial && m.__env == null) { m.__env = 1; if (m.envMapIntensity === 1) m.envMapIntensity = m.metalness > 0.5 ? 1.35 : g.BSIMateria ? 0.3 : 0.5; if (pieno && o.geometry.type === 'SphereGeometry' && m.roughness > 0.24 && m.roughness < 0.6 && !m.map) m.roughness = 0.24; } if (!lit) return; if (g.BSIMateria) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (x) { g.BSIMateria.vesti(S, o, x); }); illuminati++; if (pieno) solidi++; if (o.parent && o.parent.__sol) { punte++; o.castShadow = false; } /* la punta di una freccia: l'asta non fa ombra, da sola la punta lascerebbe una macchia */
      var q = o.geometry = liscia(T, o), ve = q.attributes.position.version; if (!q.boundingBox || q.__bbv !== ve) { q.computeBoundingBox(); q.__bbv = ve; } /* una forma che si muove cambia anche la sua scatola */ if (o.isInstancedMesh) { for (var i = 0; i < o.count; i += Math.max(1, o.count >> 7)) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); b.copy(q.boundingBox).applyMatrix4(M); if (isFinite(b.min.x + b.max.x)) B.union(b); } } else { b.copy(q.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(b.min.x + b.max.x)) B.union(b); }
    });
    if (illuminati === punte && fili && inStudio(S)) B = Bl; else if (!illuminati) return false; if (B.isEmpty()) return false; B.getCenter(c); var r = B.getSize(new T.Vector3()).length() / 2; if (!(r > 1e-6) || r > 1e4) return false; this.c = c; this.r = r; this.z = B.min.z; return true;
  };
  /* sfere con pochi spicchi: da vicino si vedono gli angoli. Si rifanno più fitte, finché il conto dei triangoli lo permette */
  var speso = 0;
  function liscia(T, o) {
    var q = o.geometry, p = q.parameters, tanti = o.isInstancedMesh ? Math.max(o.count, o.instanceMatrix ? o.instanceMatrix.count : 1) : 1 /* quante ce ne potranno stare: contarle mentre la scena è ancora vuota dava a ognuna i triangoli di una sola */, tipo = q.type, k = tanti === 1 ? '__fine1' : '__fine' /* la stessa sfera può servire a un atomo solo e a cento copie: due finezze diverse */, f, tri; if (!p || q[k] === q) return q; if (q[k]) return q[k];
    if (tipo === 'SphereGeometry') {
      if ((p.phiLength != null && p.phiLength < 6.28) || (p.thetaLength != null && p.thetaLength < 3.14)) return q; var a = tanti === 1 ? 96 : 36, b = tanti === 1 ? 64 : 24; if (p.widthSegments >= (tanti === 1 ? 90 : 30)) return q; tri = 2 * a * (b - 1); if (speso + tanti * tri > 520000) return q;
      if (o.userData.fissa) return q; f = new T.SphereGeometry(p.radius, a, b);
    } else if (tipo === 'CylinderGeometry' || tipo === 'ConeGeometry') {   /* un prisma a sei o sette facce è voluto; da otto in su voleva essere tondo */
      var n = tanti === 1 ? 72 : 24; if (p.radialSegments < 8 || p.radialSegments >= n || p.thetaLength < 6.28) return q; tri = n * (2 * p.heightSegments + 2); if (speso + tanti * tri > 520000) return q; var rt = tipo === 'ConeGeometry' ? 0 : p.radiusTop, rb = tipo === 'ConeGeometry' ? p.radius : p.radiusBottom; f = new T.CylinderGeometry(rt, rb, p.height, n, p.heightSegments, p.openEnded);
    } else return q;
    /* una geometria girata o spostata dopo la nascita non è più quella dei suoi parametri: non si tocca */
    if (!q.boundingBox) q.computeBoundingBox(); f.computeBoundingBox(); var u = q.boundingBox, v = f.boundingBox, l = v.getSize(new T.Vector3()).length() * 0.08; if (u.min.distanceTo(v.min) > l || u.max.distanceTo(v.max) > l || q.groups.length !== f.groups.length || q.attributes.color) return q;
    f.__fine = f.__fine1 = f; q[k] = f; speso += tanti * tri; return f;
  }
  Realismo.prototype.accendi = function () {
    var S = this.S, T = S.T, l = S.luci; this.stato = { em: l.em.intensity, d1: l.d1.intensity, d2: l.d2.intensity };
    S.sc.environment = studio(T, S.ren, function () { if (S._real && S._real.stato) { S.sc.environment = studio(T, S.ren); S.sporca = true; S.avvia(); } }); S.ren.shadowMap.enabled = true; S.ren.shadowMap.type = T.PCFSoftShadowMap; rinasce(T, S.ren, S.sc);
    var s = l.d1.shadow; var fine = S.ren.capabilities.maxTextureSize >= 8192 && !(g.BSIRisoluzione && g.BSIRisoluzione.fattore && g.BSIRisoluzione.fattore() < 1), lato = fine ? 2048 : 1024; s.mapSize.set(lato, lato); s.bias = fine ? -0.0004 : -0.0006; s.radius = fine ? 4 : 3; l.d1.castShadow = true; S.sc.add(l.d1.target);
    var c = this.cielo = new T.DirectionalLight(0xcfe0ff, 0); c.__real = true; c.shadow.mapSize.set(fine ? 1024 : 512, fine ? 1024 : 512); c.shadow.bias = -0.0015; S.sc.add(c); S.sc.add(c.target);
    this.piano = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ color: 0x000000, opacity: 0.6, depthWrite: false })); this.piano.receiveShadow = true; this.piano.renderOrder = -5; S.sc.add(this.piano);
    /* il fondale: una pozza di luce che sfuma nel buio, su cui l'ombra si legge */
    this.luce = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VP, fragmentShader: 'varying vec2 v; void main(){ float d = length(v - .5) * 2., a = pow(max(0., 1. - d), 1.7); gl_FragColor = vec4(mix(vec3(.08, .082, .086), vec3(.42, .42, .425), a), a * .8); }' })); this.luce.renderOrder = -6; S.sc.add(this.luce);
    /* v376: dietro, un fondale di carta grigia come in uno studio fotografico, al posto del blu piatto; un velo di rumore evita le fasce nelle sfumature */
    this.fondo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uRit: { value: new T.Vector4(0, 0, 0, 0) } }, vertexShader: 'varying vec2 v; uniform vec4 uRit; void main(){ v = uRit.z > 0. ? uRit.xy + uv*uRit.zw : uv; gl_Position = vec4(position.xy, 1., 1.); }', fragmentShader: 'varying vec2 v; void main(){ vec2 q = (v - vec2(.5, .46))*vec2(1.15, 1.35); float a = exp(-dot(q, q)*3.1); vec3 c = mix(vec3(.050, .052, .057), vec3(.215, .216, .220), a); c *= 1. - .22*smoothstep(.5, 0., v.y); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5453) - .5)/170.; gl_FragColor = vec4(c, 1.); }' })); this.fondo.frustumCulled = false; this.fondo.renderOrder = -20; this.fondo.raycast = function () { }; S.sc.add(this.fondo); l.em.intensity = this.stato.em * 0.62;
  };
  Realismo.prototype.spegni = function () {
    if (!this.stato) return; var S = this.S, l = S.luci, s = this.stato; l.em.intensity = s.em; l.d1.intensity = s.d1; l.d2.intensity = s.d2; l.d1.castShadow = false; l.d1.position.set(4, 6, 8); l.d1.target.position.set(0, 0, 0); S.sc.environment = null; S.sc.remove(this.cielo); S.sc.remove(this.cielo.target); S.sc.remove(this.fondo); this.fondo.geometry.dispose(); this.fondo.material.dispose(); S.sc.remove(this.luce); this.luce.geometry.dispose(); this.luce.material.dispose(); S.sc.remove(this.piano); this.piano.geometry.dispose(); this.piano.material.dispose(); this.stato = null; this.libera();
  };
  Realismo.prototype.libera = function () { var a = this; ['p', 'a', 'b'].forEach(function (k) { if (a[k]) { a[k].dispose(); a[k] = null; } }); };
  function punta(l, c, r, x, y, z, k) { var m = Math.hypot(x, y, z), d = r * 3; l.position.set(c.x + x / m * d, c.y + y / m * d, c.z + z / m * d); l.target.position.copy(c); l.target.updateMatrixWorld(); var o = l.shadow.camera, R = r * k; if (o.right !== R) { o.left = o.bottom = -R; o.right = o.top = R; o.near = r * 0.5; o.far = r * 7; o.updateProjectionMatrix(); } }
  function quanti(o) { var n = 1, C = o.children; for (var i = 0; i < C.length; i++) n += C[i].children.length ? quanti(C[i]) : 1; return n; }
  Realismo.prototype.studioLuci = function () { var l = this.S.luci; punta(l.d1, this.c, this.r, 4, 6, 8, 1.25); this.piano.position.set(this.c.x, this.c.y, this.z - this.r * 0.02); this.piano.scale.set(this.r * 7, this.r * 7, 1); this.luce.position.copy(this.piano.position); this.luce.position.z -= this.r * 0.004; this.luce.scale.copy(this.piano.scale); this.piano.visible = this.luce.visible = !this.S.nelVuoto; this.fondo.visible = inStudio(this.S); /* chi ha scelto un fondo suo lo tiene */ };
  /** prima di ogni disegno: true se la scena è in luce vera */
  Realismo.prototype.prima = function () {
    this.n = 0; this.giro++; var ok = acceso(), ora = g.performance.now(); if (this.S.nelVuoto && !this.vuoto) { this.vuoto = true; if (this.S.ren.getClearColor(tc || (tc = new this.S.T.Color())).getHex() === 0x17181a) this.S.ren.setClearColor(0x020305, 1); /* nel vuoto il fondo è nero */ }
    /* si riguarda ogni secondo, e subito se è stato aggiunto o tolto qualcosa (una scena ferma non avrebbe un'altra occasione) */
    var q = quanti(this.S.radice); if (ok && (ora - this.eta > 900 || q !== this.quanti) && this.eta < 1e12) { this.eta = ora; this.quanti = q; ok = this.adatto() && this.esamina(); this.va = ok; } else ok = ok && this.va;
    if (!ok) { if (g.BSIFili) g.BSIFili.togli(this.S); this.spegni(); if (g.BSIMateria) g.BSIMateria.stato(this.S, false); return false; }
    try { if (!this.stato) this.accendi(); } catch (e) { this.va = false; this.stato = null; if (g.console) console.warn('luce vera', e.message); return false; }
    if (g.BSIFili) try { g.BSIFili.passo(this.S); } catch (e) { if (!this.filiRotti && g.console) console.error('fili', e); this.filiRotti = true; g.BSIFili.togli(this.S); }
    var lento = g.BSIRisoluzione && g.BSIRisoluzione.fattore && g.BSIRisoluzione.fattore() < 0.6 || this.tri > 600000, /* scene fittissime: ombre solo nella fotografia */ l = this.S.luci; if (l.d1.castShadow === lento) l.d1.castShadow = !lento; l.d1.intensity = this.stato.d1; l.d2.intensity = this.stato.d2; l.em.intensity = this.stato.em * 0.5; this.cielo.intensity = 0; this.cielo.castShadow = false; this.studioLuci(); if (this.mat = !!g.BSIMateria && this.S.ren.capabilities.isWebGL2) { g.BSIMateria.stato(this.S, true, this.r); l.d1.intensity *= LUCE; l.d2.intensity *= 1.5; l.em.intensity = this.stato.em * 0.2; } return true;
  };
  /** dopo ogni disegno: se per un attimo nessuno ridisegna, comincia la fotografia */
  Realismo.prototype.poi = function () { var a = this, mio = this.giro; if (!this.stato) return; clearTimeout(this.att); this.att = setTimeout(function () { if (mio === a.giro) a.fotografa(mio); }, 220); };
  Realismo.prototype.bersagli = function () {
    var S = this.S, T = S.T, c = S.ren.domElement, w = c.clientWidth, h = c.clientHeight, k = Math.min(2, g.BSIRisoluzione ? g.BSIRisoluzione.nativa() : 1, 2200 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k); if (S._dim) { w = S._dim[0]; h = S._dim[1]; } if (this.p && this.p.width === w && this.p.height === h) return; this.libera();
    var tipo = S.ren.capabilities.isWebGL2 && S.ren.extensions.has('EXT_color_buffer_float') ? T.FloatType : T.HalfFloatType, f = T.LinearFilter, o = { minFilter: f, magFilter: f, format: T.RGBAFormat, depthBuffer: false }; if (tipo === T.FloatType && !S.ren.extensions.has('OES_texture_float_linear')) tipo = T.HalfFloatType; o.type = tipo;
    this.p = new T.WebGLRenderTarget(w, h, { minFilter: f, magFilter: f, format: T.RGBAFormat, stencilBuffer: true, type: S.ren.capabilities.isWebGL2 && S.ren.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType }); /* con lo stencil la profondità è a 24 bit, senza a 16 */ this.a = new T.WebGLRenderTarget(w, h, o); this.b = new T.WebGLRenderTarget(w, h, o);
    if (!this.q) { this.qs = new T.Scene(); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.m = new T.ShaderMaterial({ vertexShader: VQ, fragmentShader: 'uniform sampler2D a, b; uniform float k; varying vec2 v; void main(){ gl_FragColor = vec4(mix(texture2D(a, v).rgb, texture2D(b, v).rgb, k), 1.); }', uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, depthTest: false, depthWrite: false }); this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.qs.add(this.q); }
  };
  Realismo.prototype.passa = function (a, b, k, dest) { var r = this.S.ren, u = this.m.uniforms; u.a.value = a; u.b.value = b; u.k.value = k; r.setRenderTarget(dest); r.render(this.qs, this.qc); };
  /* una posa: la luce si sposta sul suo pannello, il cielo cambia direzione, l'inquadratura di una frazione di pixel */
  /* ap = raggio dell'obiettivo: spostandolo sul piano del foro e tenendo fermo il piano a fuoco (quello del soggetto) il resto si sfoca da sé */
  Realismo.prototype.posa = function (ap) {
    var S = this.S, l = S.luci, i = this.n + 1, c = S.cam, E = c.projectionMatrix.elements, u = halton(i, 2), v = halton(i, 3), a = 2 * PI * u, ra = 1.55 * Math.sqrt(v);
    var jx = (halton(i, 5) - 0.5) * 2 / this.p.width, jy = (halton(i, 7) - 0.5) * 2 / this.p.height, e8 = E[8], e9 = E[9], px = c.position.x, py = c.position.y, pz = c.position.z, vera = !!this.stato;
    if (vera) { if (S._mat) S._mat.mGrana.value = 1; punta(l.d1, this.c, this.r, 4 + ra * Math.cos(a), 6 + ra * Math.sin(a) * 0.8, 8 - ra * Math.sin(a) * 0.6, 1.25);
    var cz = halton(i, 11), s = Math.sqrt(1 - cz * cz), f = 2 * PI * halton(i, 13); punta(this.cielo, this.c, this.r, s * Math.cos(f), s * Math.sin(f), Math.max(0.06, cz), 1.25);
    l.d1.castShadow = true; l.em.intensity = this.stato.em * (this.mat ? 0.12 : 0.22); this.cielo.intensity = this.mat ? 0.42 : 0.5; this.cielo.castShadow = true; } E[8] += jx; E[9] += jy;
    if (ap > 0) { var lr = ap * Math.sqrt(halton(i, 17)), la = 2 * PI * halton(i, 19), lx = lr * Math.cos(la), ly = lr * Math.sin(la), df = Math.max(c.near * 2, S.vista.r); E[8] -= E[0] * lx / df; E[9] -= E[5] * ly / df; c.translateX(lx); c.translateY(ly); }
    try { S.ren.setRenderTarget(this.p); S.ren.render(S.sc, c); this.passa(this.a.texture, this.p.texture, 1 / i, this.b); var t = this.a; this.a = this.b; this.b = t; } finally { E[8] = e8; E[9] = e9; c.position.set(px, py, pz); S.ren.setRenderTarget(null); }
    this.n = i;
  };
  Realismo.prototype.fotografa = function (mio) {
    var a = this, S = this.S; if (!this.stato || S.ren.__perso || S.ren.__dorme || !S.box.offsetParent || S.visibile === false) return; try { this.bersagli(); } catch (e) { return; } this.n = 0; var t0 = g.performance.now(), ult = t0;
    (function giro() {
      if (mio !== a.giro || !a.stato || S.ren.__dorme || S.ren.__perso || !S.box.isConnected) return; if (D.hidden) return;
      try { var q = a.n < 2 ? 1 : 2; while (q-- && a.n < POSE) a.posa(a.r * 0.012); /* si passa dalla resa in movimento alla fotografia solo quando è già pulita */ if (a.n >= 12 && !S._post) a.passa(a.a.texture, a.a.texture, 1, null); else if (S._post && a.n >= 12 && (a.n === POSE || a.n % 16 < 2)) S._post.render(S.sc, S.cam, a.a.texture); S.ren.setRenderTarget(null); } catch (e) { a.giro++; a.va = false; a.eta = 1e13; if (g.console) console.warn('fotografia', e.message); return; }
      var ora = g.performance.now(), dt = ora - ult; ult = ora; if (a.n < POSE && !(ora - t0 > 6000) && !(a.n >= 16 && dt > 160)) g.requestAnimationFrame(giro); else if (a.n >= 12) S.fotografata = a.n;
    })();
  };
  var D = g.document;
  /** per le scene costruite fuori dalla Scena comune: riflessi da studio e, se si vuole, le ombre della luce indicata */
  function vesti(T, ren, scena, luce, raggio) { if (!acceso()) return false; try { scena.environment = studio(T, ren, function () { if (scena.environment) scena.environment = studio(T, ren); }); rinasce(T, ren, scena); if (luce) { ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; luce.castShadow = true; var s = luce.shadow, c = s.camera; s.mapSize.set(1024, 1024); s.bias = -0.0008; s.radius = 3; c.left = c.bottom = -raggio; c.right = c.top = raggio; c.near = 0.1; c.far = raggio * 8; c.updateProjectionMatrix(); } return true; } catch (e) { return false; } }
  g.BSIRealismo = { vesti: vesti, monta: function (S) { return (S._real = new Realismo(S)); }, acceso: acceso, POSE: POSE };
})(typeof window !== 'undefined' ? window : globalThis);
