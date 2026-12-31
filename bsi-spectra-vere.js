/* ════════════════════════════════════════════════════════════════════════════
   bsi-spectra-vere.js — 🔬 LE FORME PRESE DAL VERO (v363)

   Qui Spectra non è un disegno: è un oggetto misurato.
     · cervello      corteccia, cervelletto e tronco di una persona (soggetto S1 di pycortex), dalla risonanza magnetica;
                     i vasi sono calcolati, non misurati
     · DNA           dodecamero di Drew e Dickerson, atomo per atomo (PDB 1BNA, raggi X, 1,9 Å)
     · emoglobina    PDB 4HHB, raggi X, 1,74 Å
     · nucleosoma    PDB 1AOI, raggi X, 2,8 Å
     · anticorpo     IgG2a intera, PDB 1IGT, raggi X, 2,8 Å
     · ATP sintasi   Bacillus PS3, PDB 6N2Y, criomicroscopia elettronica, 3,0 Å

   Le superfici delle proteine sono quelle che una molecola d'acqua (sfera di 1,4 Å) può toccare, calcolate sugli
   atomi con i raggi di Bondi; la corteccia è la superficie esterna
   ricostruita dalla risonanza, con i solchi aperti di un quinto dello spessore (vedi tools/genera-cervello-vero.py).
   I vertici portano già l'ombra di contatto. I colori sono scelti per distinguere le parti: una proteina non ha colore.
   La Terra usa le mappe di textures/ (immagini NASA). Il buco nero è calcolato, fotone per fotone.
   Se il file non arriva resta la forma costruita con la formula (cervello, DNA).

   File: models/vere/*.bin — «BSR1», lunghezza, intestazione JSON, poi per ogni parte vertici int16 × 3,
   ombra uint8, catena uint8, [se n = 1: normali int8 × 3], triangoli uint16 × 3.
   API: BSISpectraVere.carica(nome) → Promise · .VOCI · .per(testo) → nome | null · .fatta(nome) → forma per bsi-spectra-diventa.js
   ════════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var B = g.BSISpectraSolidi, F0 = g.BSIFisica; if (!B || !F0 || !B.aggiungi) return;
  var PI = Math.PI, presi = {};
  /** legge un modello; un errore di rete non resta in memoria: si può riprovare */
  function carica(n) {
    if (presi[n]) return presi[n]; return (presi[n] = g.fetch('./models/vere/' + n + '.bin').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(function (b) { return leggi(b); }).catch(function (e) { delete presi[n]; throw e; }));
  }
  function leggi(b) {
    var u = new Uint8Array(b), d = new DataView(b); if (String.fromCharCode(u[0], u[1], u[2], u[3]) !== 'BSR1') throw new Error('modello non riconosciuto'); var l = d.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + l))), p = 8 + l;
    H.parti.forEach(function (q) { q.P = new Int16Array(b.slice(p, p + 6 * q.nv)); p += 6 * q.nv; q.A = u.slice(p, p + q.nv); p += q.nv; q.K = u.slice(p, p + q.nv); p += q.nv; if (q.n) { q.N = new Int8Array(b.slice(p, p + 3 * q.nv)); p += 3 * q.nv; } q.I = new Uint16Array(b.slice(p, p + 6 * q.nf)); p += 6 * q.nf; p += (4 - ((q.n ? 11 : 8) * q.nv + 6 * q.nf) % 4) % 4; }); return H;
  }
  /** la maglia di una parte: gira porta gli assi del file in quelli della forma (y in alto, raggio 1) */
  function maglia(A, H, q, gira, tinte, mat, fondo) {
    var T = A.T, n = q.nv, P = new Float32Array(3 * n), C = new Float32Array(3 * n), G = new T.BufferGeometry(), c = new T.Color(), i, v, k; var TI = tinte.map(function (x) { return c.set(x).toArray(); });
    for (i = 0; i < n; i++) { v = gira(q.P[3 * i] / 32767, q.P[3 * i + 1] / 32767, q.P[3 * i + 2] / 32767); P[3 * i] = v[0]; P[3 * i + 1] = v[1]; P[3 * i + 2] = v[2]; k = TI[q.K[i] % TI.length]; var a = 0.42 + 0.58 * Math.pow(q.A[i] / 255, 0.8); if (fondo) { a = q.A[i] / 255; C[3 * i] = fondo[0] + (k[0] - fondo[0]) * a; C[3 * i + 1] = fondo[1] + (k[1] - fondo[1]) * a; C[3 * i + 2] = fondo[2] + (k[2] - fondo[2]) * a; } else { C[3 * i] = k[0] * a; C[3 * i + 1] = k[1] * a; C[3 * i + 2] = k[2] * a; } }
    G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('color', new T.BufferAttribute(C, 3)); G.setIndex(new T.BufferAttribute(q.I, 1)); if (q.N) { var N = new Float32Array(3 * n), o = gira(0, 0, 0); for (i = 0; i < n; i++) { v = gira(q.N[3 * i], q.N[3 * i + 1], q.N[3 * i + 2]); k = Math.hypot(v[0] - o[0], v[1] - o[1], v[2] - o[2]) || 1; N[3 * i] = (v[0] - o[0]) / k; N[3 * i + 1] = (v[1] - o[1]) / k; N[3 * i + 2] = (v[2] - o[2]) / k; } G.setAttribute('normal', new T.BufferAttribute(N, 3)); } else G.computeVertexNormals(); return new T.Mesh(G, mat);   /* le normali del file vengono dalla superficie piena, molto più fitta */
  }
  /** cambia i colori delle catene di una maglia già fatta */
  function ritingi(T, m, q, tinte) { var c = new T.Color(), C = m.geometry.attributes.color, TI = tinte.map(function (x) { return c.set(x).toArray(); }), i, k, a; for (i = 0; i < q.nv; i++) { k = TI[q.K[i] % TI.length]; a = 0.42 + 0.58 * Math.pow(q.A[i] / 255, 0.8); C.array[3 * i] = k[0] * a; C.array[3 * i + 1] = k[1] * a; C.array[3 * i + 2] = k[2] * a; } C.needsUpdate = true; }
  function materia(A, tipo, o) { var p = { vertexColors: true, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.45 }; for (var k in o || {}) p[k] = o[k]; var m = new A.T.MeshPhysicalMaterial(p); m.userData.materia = tipo; return m; }
  /* una proteina intera: y = asse z del file */
  function dritta(x, y, z) { return [x, z, -y]; }
  /** prepara la scena: si costruisce quando il file è arrivato; se non arriva, `ripiego` */
  function quando(A, nome, fa, ripiego) { var passo = null, morto = false; carica(nome).then(function (H) { passo = fa(H) || function () { }; A.S.sporca = true; A.S.avvia(); }, function () { if (ripiego) passo = ripiego(); else morto = true; }); void morto; return function (dt) { if (passo) passo(dt); }; }

  var RVDW = { C: 1.70, N: 1.55, O: 1.52, S: 1.80, P: 1.80, FE: 1.8 };   /* Å, Bondi */
  var FATTE = {
    cervello: function (A, K, H) {   /* dal lato sinistro, la fronte a sinistra, un po' di tre quarti */
      var ca = Math.cos(0.32), sa = Math.sin(0.32), gira = function (x, y, z) { return [-y * ca - x * sa, z, -x * ca + y * sa]; }, b = gira(H.arbor[0], H.arbor[1], H.arbor[2]), x = gira(1, 0, 0), T = A.T;
      var co = materia(A, 'tessuto', { roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 0.6 }), ce = materia(A, 'tessuto', { roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.24, envMapIntensity: 0.5 }), va = materia(A, 'liscia', { roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.2 }); ce.userData.lamelle = { centro: new T.Vector3().fromArray(b), asse: new T.Vector3().fromArray(x) };
      H.parti.forEach(function (q) { var v = /arterie|vene/.test(q.nome), m = A.metti(maglia(A, H, q, gira, [0xf7c7ab, 0xa86454, 0xe8b096, 0xc0504a, 0x8d5f70], v ? va : q.nome === 'cervelletto' ? ce : co, v ? [0.34, 0.1, 0.09] : [0.46, 0.17, 0.12])); if (v) m.userData.ombra = false; });
    },
    dna: function (A, K, H) {
      var T = A.T, n = H.atomi.length, R = H.raggio, c = H.centro, m = A.tanti(n, new T.SphereGeometry(1, 28, 20), A.mat(0xffffff, { roughness: 0.5, clearcoat: 0.3 })), col = new T.Color(), a = new T.Vector3().fromArray(H.asse), q = new T.Quaternion().setFromUnitVectors(a, new T.Vector3(0, 1, 0)), v = new T.Vector3(), BA = { A: 0x6fbf8b, T: 0xe08a7d, G: 0xe6c36a, C: 0x7da7d9 };
      H.atomi.forEach(function (x, i) { v.set(x[1] - c[0], x[2] - c[1], x[3] - c[2]).applyQuaternion(q).multiplyScalar(1 / R); col.set(x[0] === 'P' ? 0xf0933a : x[6] ? (x[0] === 'O' ? (x[4] === 'A' ? 0xc4554d : 0xb9574f) : x[4] === 'A' ? 0xbfcad6 : 0xd9cdb8) : BA[x[5]] || 0xffffff); if (!x[6] && x[0] !== 'C') col.lerp(new T.Color(x[0] === 'N' ? 0x3f62c8 : 0xc4554d), 0.35); col.multiplyScalar(0.45 + 0.55 * x[7]); m.dai(i, v.x, v.y, v.z, RVDW[x[0]] / R, col.getHex()); }); m.fatto();
    },
    emoglobina: function (A, K, H) {
      var T = A.T, m = materia(A, 'proteina'); H.parti.forEach(function (q) { A.metti(maglia(A, H, q, dritta, [0xc9645a, 0xd9a05e, 0xb3524e, 0xc98a4c], m)); });
      var c = H.centro, R = H.raggio, e = A.tanti(H.eme.length, new T.SphereGeometry(1, 22, 16), A.mat(0xffffff, { roughness: 0.4 })); H.eme.forEach(function (x, i) { e.dai(i, (x[1] - c[0]) / R, (x[3] - c[2]) / R, -(x[2] - c[1]) / R, (RVDW[x[0]] || 1.7) * 1.02 / R, { C: 0x5b1f24, N: 0x4a63b8, O: 0xe5534a, FE: 0xffb347 }[x[0]] || 0xffffff); }); e.fatto();
    },
    nucleosoma: function (A, K, H) { var m = materia(A, 'proteina'); H.parti.forEach(function (q) { A.metti(maglia(A, H, q, function (x, y, z) { return [x, y, z]; }, [0x6f97cf, 0x7dbb8e, 0xe0c069, 0xcf7f72, 0xc9ced8, 0x8f9bb3], m)); }); },
    anticorpo: function (A, K, H) { var m = materia(A, 'proteina'); H.parti.forEach(function (q) { A.metti(maglia(A, H, q, dritta, [0xe3b56a, 0x6e93c9, 0x8fc49a], m)); }); },
    /* il rotore (γ, ε e l'anello di dieci subunità c) gira nello statore; ogni terzo di giro una sosta */
    atpsintasi: function (A, K, H) { var M = motore(A.T, H, 1 / H.raggio), o = new A.T.Group(), t = 0; o.rotation.x = -PI / 2; o.add(M.tutto); M.tutto.position.set(0, 0, -M.mezzo); A.metti(o); return function (dt) { t += dt; var k = t / 2.2, n = Math.floor(k), f = Math.min(1, (k - n) / 0.55); f = f * f * (3 - 2 * f); M.gira((n + f) * 2 * PI / 3); }; }
  };
  /** l'ATP sintasi con l'asse lungo z, F1 in alto e il centro dell'anello nell'origine; k: unità di scena per Å.
      gira(a): verso della sintesi per a > 0. Noji et al. 1997: idrolizzando ATP il rotore gira in senso antiorario visto dalla
      membrana; sintetizzando, orario visto dalla membrana, cioè antiorario visto da F1: positivo attorno a z. */
  function motore(T, H, k) {
    var tin = [0xd77d6d, 0xe2b96a, 0x4f7fc4, 0x79b7a6, 0x9aa7bd, 0x8d9ab3, 0x74a56b, 0xa98fc9, 0xe2b96a, 0xe2b96a], c = H.centro, p = H.perno, R = H.raggio, Q = {}, G = {}, q0 = new T.Quaternion(), v = new T.Vector3(), a = new T.Vector3().fromArray(H.asse), i, m = materia({ T: T }, 'proteina'); H.parti.forEach(function (q) { Q[q.nome] = q; });
    function dal(P, i) { return v.set(P[3 * i] / 32767 * R + c[0] - p[0], P[3 * i + 1] / 32767 * R + c[1] - p[1], P[3 * i + 2] / 32767 * R + c[2] - p[2]); }
    var te = Q.teste, z = 0; for (i = 0; i < te.nv; i += 5) z += dal(te.P, i).dot(a); if (z < 0) a.negate(); q0.setFromUnitVectors(a, new T.Vector3(0, 0, 1));
    /* le tre β: catene 1, 8 e 9. La prima va a mezzogiorno, le altre in senso antiorario */
    var B = [1, 8, 9].map(function (n) { var x = 0, y = 0; for (var i = 0; i < te.nv; i += 3) if (te.K[i] === n) { dal(te.P, i).applyQuaternion(q0); x += v.x; y += v.y; } return Math.atan2(y, x); }), giro = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), PI / 2 - B[0]); q0.premultiply(giro);
    var posto = B.map(function (b) { return ((Math.round((b - B[0]) / (2 * PI / 3)) % 3) + 3) % 3; }), tutto = new T.Group(), ro = new T.Group(), alto = 0;
    H.parti.forEach(function (q) { var o = maglia({ T: T }, H, q, function (x, y, z) { v.set(x * R + c[0] - p[0], y * R + c[1] - p[1], z * R + c[2] - p[2]).applyQuaternion(q0).multiplyScalar(k); alto = Math.max(alto, v.z); return [v.x, v.y, v.z]; }, tin, m); G[q.nome] = o; (q.nome === 'albero' || q.nome === 'anello' ? ro : tutto).add(o); }); tutto.add(ro);
    return { tutto: tutto, rotore: ro, parti: G, porta: function (x, y, z) { v.set(x - p[0], y - p[1], z - p[2]).applyQuaternion(q0).multiplyScalar(k); return [v.x, v.y, v.z]; }, teste: te, mezzo: alto / 2 - 25 * k, posto: posto, gira: function (a) { ro.rotation.z = a; }, colora: function (tre) { var x = tin.slice(); x[0] = 0xaab4c4; [1, 8, 9].forEach(function (n, j) { x[n] = tre[posto[j]]; }); ritingi(T, G.teste, te, x); } };
  }
  /** al posto di un modellino: `finti` restano nascosti finché si aspetta, e tornano solo se il file non arriva */
  function alPosto(A, nome, finti, fa) { finti.forEach(function (o) { o.visible = false; }); return carica(nome).then(function (H) { fa(H); A.S.sporca = true; A.S.avvia(); }).catch(function (e) { if (g.console) console.warn('modello dal vero:', nome, e.message); finti.forEach(function (o) { o.visible = true; }); A.S.sporca = true; A.S.avvia(); }); }
  function ricetta(n, ripiego) { return function (A, K, F, k) { return quando(A, n, function (H) { return FATTE[n](A, K, H); }, ripiego && function () { return ripiego(A, K, F, k); }); }; }

  /* ═══ LA TERRA COM'È: mappe derivate da immagini NASA (textures/CREDITS.md) ═══ */
  function immagine(T, f, poi) { var im = new g.Image(); im.onload = function () { poi(im); }; im.src = './textures/' + f; }
  /** r raggio; il polo nord è +z, il meridiano di Greenwich +x. opz.nubi: false · opz.trasparenza. → gruppo con .gira(angolo) */
  function terra(A, r, opz) {
    opz = opz || {}; var T = A.T, G = A.metti(new T.Group()), geo = new T.SphereGeometry(r, 96, 64).rotateX(PI / 2), m = new T.MeshStandardMaterial({ color: 0x1d4f86, roughness: 0.6 }), s = new T.Mesh(geo, m), nu = null; m.userData.materia = 'liscia'; if (opz.trasparenza) { m.transparent = true; m.opacity = opz.trasparenza; m.depthWrite = false; } G.add(s); G.sfera = s;
    /* v364: lo stesso mondo della sezione Sistema solare, con nubi, luccichio del mare, città di notte e aria */
    if (g.BSIMondi && !opz.trasparenza && opz.nubi !== false) { g.BSIMondi.vesti(T, s, 'terra', r, { sole: 'camera' }); g.BSIMondi.ascolta.push(function () { A.S.sporca = true; A.S.avvia(); }); var ar = g.BSIMondi.atmosfera(T, 'terra', r); if (ar) { ar.userData.ombra = false; } G.gira = function (a) { s.rotation.z = a; }; return G; }
    function svegliati() { m.needsUpdate = true; A.S.sporca = true; A.S.avvia(); }
    function tela(im, inverti) { var c = g.document.createElement('canvas'), q = c.getContext('2d'); c.width = im.width; c.height = im.height; q.drawImage(im, 0, 0); if (inverti) { q.globalCompositeOperation = 'difference'; q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'lighten'; q.fillStyle = 'rgb(82,82,82)'; q.fillRect(0, 0, c.width, c.height); } var x = new T.CanvasTexture(c); x.anisotropy = 8; return x; }
    immagine(T, 'earth_day.jpg', function (im) { m.map = tela(im); m.color.setRGB(1.35, 1.35, 1.35);   /* la mappa è esposta per lo spazio: qui la luce è da studio */ svegliati(); }); immagine(T, 'earth_normal.jpg', function (im) { m.normalMap = tela(im); m.normalScale.set(0.8, 0.8); svegliati(); }); immagine(T, 'earth_specular.jpg', function (im) { m.roughnessMap = tela(im, true); m.roughness = 1; svegliati(); });   /* il mare è liscio e riflette, la terra no */
    if (opz.nubi !== false) immagine(T, 'earth_clouds.png', function (im) { nu = new T.Mesh(new T.SphereGeometry(r * 1.006, 96, 64).rotateX(PI / 2), new T.MeshStandardMaterial({ map: tela(im), transparent: true, depthWrite: false, roughness: 1 })); nu.userData.ombra = false; nu.renderOrder = 2; s.add(nu); svegliati(); });
    var at = new T.Mesh(new T.SphereGeometry(r * 1.03, 64, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide, vertexShader: 'varying vec3 n, p; void main(){ n = normalMatrix*normal; vec4 m = modelViewMatrix*vec4(position, 1.); p = m.xyz; gl_Position = projectionMatrix*m; }', fragmentShader: 'varying vec3 n, p; void main(){ float d = max(0., dot(normalize(n), normalize(p))); gl_FragColor = vec4(vec3(.28, .55, 1.)*smoothstep(0., .34, d)*.75, 1.); }' })); at.userData.ombra = false; at.visible = !opz.trasparenza; G.add(at);   /* dietro un globo trasparente l'alone lo riempirebbe d'azzurro */
    G.gira = function (a) { s.rotation.z = a; if (nu) nu.rotation.z = a * 0.06; }; return G;
  }

  /* ═══ IL BUCO NERO COM'È: ogni punto dello schermo è un fotone seguito all'indietro (lo shader di bsi-astro-buchineri.js) ═══ */
  /** M: unità di scena per massa M. La figura si calcola in un'immagine a parte, più piccola, e poi si mostra */
  function bucoNero(A, M) {
    var N = g.BSIBuchiNeri; if (!N || !N.FRAG) return null; var T = A.T, S = A.S, ren = S.ren, telefono = (g.innerWidth || 1000) < 700, U = { uPos: { value: new T.Vector3() }, uAvanti: { value: new T.Vector3() }, uDestra: { value: new T.Vector3() }, uSu: { value: new T.Vector3() }, uTan: { value: 0.4 }, uAsp: { value: 1 }, uTempo: { value: 0 }, uRin: { value: 6 }, uRout: { value: 16 }, uDoppler: { value: 1 }, uRosso: { value: 1 }, uDisco: { value: 1 }, uGriglia: { value: 0 }, uTnorm: { value: N.TNORM }, uTdisco: { value: 5200 } };
    var rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat }), sc = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qu = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: N.VERT, fragmentShader: N.FRAG, defines: { PASSI: telefono ? 110 : 170 }, uniforms: U, depthTest: false, depthWrite: false })), d = new T.Vector2(), tempo = 0; qu.frustumCulled = false; sc.add(qu); S.nelVuoto = true;
    var mo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb, 1.); }' })); mo.frustumCulled = false; mo.renderOrder = -10; mo.userData.ombra = false; A.S.radice.add(mo);
    function calcola() {
      var c = S.punta(), b = S.vista.bersaglio, E = c.projectionMatrix.elements; ren.getDrawingBufferSize(d); var k = Math.min(1, (telefono ? 560 : 900) / Math.max(d.x, d.y)), w = Math.max(2, Math.round(d.x * k)), h = Math.max(2, Math.round(d.y * k)); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      c.updateMatrixWorld(); U.uPos.value.copy(c.position).sub(b).multiplyScalar(1 / M); var e = c.matrixWorld.elements; U.uDestra.value.set(e[0], e[1], e[2]); U.uSu.value.set(e[4], e[5], e[6]); U.uAvanti.value.set(-e[8], -e[9], -e[10]); U.uTan.value = 1 / E[5]; U.uAsp.value = E[5] / E[0]; U.uTempo.value = tempo;
      /* lo spettacolo sposta l'immagine per lasciare posto al testo: lo stesso spostamento vale per i raggi */
      U.uAvanti.value.addScaledVector(U.uDestra.value, E[8] / E[0]).addScaledVector(U.uSu.value, E[9] / E[5]); var prima = ren.getRenderTarget(); ren.setRenderTarget(rt); ren.render(sc, oc); ren.setRenderTarget(prima);
    }
    mo.passo = function (dt) { tempo += dt * 6; calcola(); }; return mo;
  }

  var VOCI = {
    emoglobina: { re: /^(emoglobina|hemoglobin|haemoglobin|deossiemoglobina|globulo rosso proteina|4hhb)$/, ic: '🩸', nome: ['Emoglobina', 'Haemoglobin'], formula: 'α₂β₂ · 4 Fe(II) · PDB 4HHB · 1,74 Å', fonte: ['G. Fermi, M. F. Perutz, B. Shaanan, R. Fourme, «The crystal structure of human deoxyhaemoglobin at 1.74 Å resolution», Journal of Molecular Biology 175, 159 (1984)', '10.1016/0022-2836(84)90472-8'],
      testo: ['L’emoglobina umana senza ossigeno, com’è nel cristallo misurato ai raggi X: due catene α (rosse) e due β (ambra). In ogni catena c’è una tasca con un eme, l’anello scuro con un atomo di ferro al centro: lì si lega l’ossigeno. I colori servono a distinguere le parti.', 'Human haemoglobin without oxygen, as measured in the crystal with X-rays: two α chains (red) and two β chains (amber). Each chain has a pocket holding a haem, the dark ring with an iron atom at its centre: that is where oxygen binds. Colours only tell the parts apart.'] },
    nucleosoma: { re: /^(nucleosoma|nucleosome|istoni?|histones?|cromatina|chromatin|1aoi)$/, ic: '🧬', nome: ['Nucleosoma', 'Nucleosome'], formula: '(H2A·H2B·H3·H4)₂ + 146 bp · PDB 1AOI · 2,8 Å', fonte: ['K. Luger, A. W. Mäder, R. K. Richmond, D. F. Sargent, T. J. Richmond, «Crystal structure of the nucleosome core particle at 2.8 Å resolution», Nature 389, 251 (1997)', '10.1038/38444'],
      testo: ['Il nucleosoma, il modo in cui il DNA sta avvolto nel nucleo: 146 coppie di basi girano attorno a otto istoni, due copie di ciascuno. H3 è azzurro, H4 verde, H2A giallo, H2B rosso; il DNA è chiaro. È la struttura misurata ai raggi X.', 'The nucleosome, the way DNA is wrapped in the nucleus: 146 base pairs wind around eight histones, two copies of each. H3 is blue, H4 green, H2A yellow, H2B red; DNA is pale. This is the structure measured with X-rays.'] },
    anticorpo: { re: /^(anticorp[oi]|antibod(y|ies)|immunoglobulin[ae]?|igg|1igt)$/, ic: '🛡️', nome: ['Anticorpo', 'Antibody'], formula: 'IgG2a · 2 H + 2 L · PDB 1IGT · 2,8 Å', fonte: ['L. J. Harris, S. B. Larson, K. W. Hasel, A. McPherson, «Refined structure of an intact IgG2a monoclonal antibody», Biochemistry 36, 1581 (1997)', '10.1021/bi962514+'],
      testo: ['Un anticorpo intero, misurato ai raggi X: due catene pesanti (azzurre) e due leggere (ambra). Le punte dei due bracci riconoscono il bersaglio; in verde gli zuccheri fra le due catene del gambo. Nel cristallo i bracci stanno in questa posa; in soluzione si muovono.', 'A whole antibody, measured with X-rays: two heavy chains (blue) and two light chains (amber). The tips of the two arms recognise the target; in green, the sugars between the two chains of the stem. In the crystal the arms hold this pose; in solution they move.'] },
    atpsintasi: { re: /^(atp ?-?sintasi|atp ?-?synthase|sintasi dell ?atp|f1 ?fo|f0f1|fof1|6n2y)$/, ic: '⚙️', nome: ['ATP sintasi', 'ATP synthase'], formula: 'α₃β₃γε · δ · ab₂c₁₀ · PDB 6N2Y · 3,0 Å', fonte: ['H. Guo, T. Suzuki, J. L. Rubinstein, «Structure of a bacterial ATP synthase», eLife 8, e43128 (2019)', '10.7554/eLife.43128'],
      testo: ['L’ATP sintasi di un batterio, misurata al microscopio elettronico a freddo. In basso l’anello viola sta nella membrana: i protoni che la attraversano lo fanno girare, e con lui l’albero blu. In alto l’albero gira dentro sei subunità, tre α rosse e tre β gialle, e a ogni terzo di giro si forma una molecola di ATP. Qui è rallentata, e le subunità β sono tenute ferme: nella realtà si aprono e si chiudono.', 'ATP synthase from a bacterium, measured by cryo-electron microscopy. At the bottom the purple ring sits in the membrane: protons crossing it make it turn, and the blue shaft with it. At the top the shaft turns inside six subunits, three red α and three yellow β, and each third of a turn makes one ATP. It is slowed down here, and the β subunits are held still: in reality they open and close.'] }
  };
  function per(q) { for (var k in VOCI) if (VOCI[k].re.test(q)) return k; return null; }
  /** la forma per lo spettacolo. Senza scheda grafica restano i punti: presi a caso sulla stessa superficie */
  function fatta(n) {
    var V = VOCI[n]; if (!V) return Promise.resolve(null); return carica(n).then(function (H) {
      var TI = [[0.85, 0.5, 0.45], [0.9, 0.7, 0.4], [0.45, 0.62, 0.9], [0.5, 0.8, 0.65], [0.8, 0.83, 0.9], [0.6, 0.66, 0.8], [0.5, 0.72, 0.45], [0.7, 0.6, 0.85]], tot = H.parti.reduce(function (s, q) { return s + q.nv; }, 0);
      return { solido: { vera: n }, ic: V.ic, nome: V.nome, formula: V.formula, fonte: V.fonte, testo: V.testo, inclina: 0.2, fa: function (R) { var i = Math.floor(R() * tot), j = 0; while (i >= H.parti[j].nv) i -= H.parti[j++].nv; var q = H.parti[j], v = dritta(q.P[3 * i] / 32767, q.P[3 * i + 1] / 32767, q.P[3 * i + 2] / 32767); return v.concat(TI[q.K[i] % 8]); } };
    });
  }
  ['cervello', 'dna'].forEach(function (n) { B.aggiungi('classica', n, function (vecchia) { return ricetta(n, vecchia); }); });
  B.aggiungi('classica', 'buconero', function (vecchia) { return function (A, K, F, k) { var b = bucoNero(A, 0.4); if (!b) return vecchia(A, K, F, k); return function (dt) { b.passo(dt); }; }; });
  B.aggiungi('tipo', 'vera', function () { return function (A, K, F, k) { return ricetta(F.solido.vera)(A, K, F, k); }; });
  g.BSISpectraVere = { carica: carica, leggi: leggi, maglia: maglia, materia: materia, motore: motore, alPosto: alPosto, terra: terra, bucoNero: bucoNero, VOCI: VOCI, per: per, fatta: fatta, NOMI: Object.keys(FATTE) };
})(typeof window !== 'undefined' ? window : globalThis);
