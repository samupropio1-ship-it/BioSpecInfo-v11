/* ═══════════════════════════════════════════════════════════════════════════
   bsi-tocca-atomi.js — 👆 tocca un atomo o un legame e l'app dice che cos'è (v375)
   BioSpecInfo · © Samuele Pio Provenzano

   Vale per tutte le molecole 3D: quelle di bsi-molecole-vere.js (ogni gruppo si iscrive da solo) e i visori 3Dmol
   (molecole, proteine, PubChem). Un tocco breve — non un trascinamento — manda un raggio dalla camera: si sceglie
   l'atomo o il legame che incontra, con un margine di 15 px per il dito, e si apre una scheda.

   Ogni numero è un dato o una misura sul modello:
   · masse atomiche standard, valori convenzionali IUPAC; elettronegatività di Pauling;
   · raggi covalenti: Cordero et al., Dalton Trans. 2008, 2832, doi:10.1039/b801115j. Servono a decidere se il modello
     è in scala: se la distanza disegnata è lontana dalla somma dei raggi, la scheda non dà la lunghezza;
   · angoli e lunghezze sono misurati sulle coordinate mostrate.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var D = g.document; if (!D) return;
  function en() { try { return g.BSILingue && g.BSILingue.corrente ? g.BSILingue.corrente() === 'en' : (localStorage.getItem('bsi_lang') || 'it') !== 'it'; } catch (e) { return false; } }
  function t(i, e) { return en() ? e : i; }
  function num(x, d) { var s = x.toFixed(d); return en() ? s : s.replace('.', ','); }
  /* simbolo: [italiano, inglese, Z, massa, χ di Pauling (0 = non definita), raggio covalente in Å] */
  var EL = {
    H: ['Idrogeno', 'Hydrogen', 1, 1.008, 2.20, 0.31], Li: ['Litio', 'Lithium', 3, 6.94, 0.98, 1.28], B: ['Boro', 'Boron', 5, 10.81, 2.04, 0.84], C: ['Carbonio', 'Carbon', 6, 12.011, 2.55, 0.76],
    N: ['Azoto', 'Nitrogen', 7, 14.007, 3.04, 0.71], O: ['Ossigeno', 'Oxygen', 8, 15.999, 3.44, 0.66], F: ['Fluoro', 'Fluorine', 9, 18.998, 3.98, 0.57], Na: ['Sodio', 'Sodium', 11, 22.990, 0.93, 1.66],
    Mg: ['Magnesio', 'Magnesium', 12, 24.305, 1.31, 1.41], Al: ['Alluminio', 'Aluminium', 13, 26.982, 1.61, 1.21], Si: ['Silicio', 'Silicon', 14, 28.085, 1.90, 1.11], P: ['Fosforo', 'Phosphorus', 15, 30.974, 2.19, 1.07],
    S: ['Zolfo', 'Sulfur', 16, 32.06, 2.58, 1.05], Cl: ['Cloro', 'Chlorine', 17, 35.45, 3.16, 1.02], K: ['Potassio', 'Potassium', 19, 39.098, 0.82, 2.03], Ca: ['Calcio', 'Calcium', 20, 40.078, 1.00, 1.76],
    Cr: ['Cromo', 'Chromium', 24, 51.996, 1.66, 1.39], Mn: ['Manganese', 'Manganese', 25, 54.938, 1.55, 1.39], Fe: ['Ferro', 'Iron', 26, 55.845, 1.83, 1.32], Co: ['Cobalto', 'Cobalt', 27, 58.933, 1.88, 1.26],
    Ni: ['Nichel', 'Nickel', 28, 58.693, 1.91, 1.24], Cu: ['Rame', 'Copper', 29, 63.546, 1.90, 1.32], Zn: ['Zinco', 'Zinc', 30, 65.38, 1.65, 1.22], Se: ['Selenio', 'Selenium', 34, 78.971, 2.55, 1.20],
    Br: ['Bromo', 'Bromine', 35, 79.904, 2.96, 1.20], Pd: ['Palladio', 'Palladium', 46, 106.42, 2.20, 1.39], Ag: ['Argento', 'Silver', 47, 107.87, 1.93, 1.45], I: ['Iodio', 'Iodine', 53, 126.90, 2.66, 1.39],
    Xe: ['Xenon', 'Xenon', 54, 131.29, 2.60, 1.40], Ir: ['Iridio', 'Iridium', 77, 192.22, 2.20, 1.41], Pt: ['Platino', 'Platinum', 78, 195.08, 2.28, 1.36]
  };
  function nome(e) { return EL[e] ? EL[e][en() ? 1 : 0] : e === 'E' ? t('Coppia solitaria', 'Lone pair') : e === 'Me' ? t('Gruppo o atomo generico', 'Generic group or atom') : e; }
  var ORD = { 1: ['semplice', 'single'], 1.5: ['aromatico (delocalizzato)', 'aromatic (delocalised)'], 2: ['doppio', 'double'], 3: ['triplo', 'triple'] };
  function ordine(o) { var k = o === 4 ? 1.5 : o; return ORD[k] ? t(ORD[k][0], ORD[k][1]) : t('parziale', 'partial'); }
  /* in scala? la distanza disegnata deve somigliare alla somma dei raggi covalenti */
  function inScala(a, b, d) { var s = EL[a] && EL[b] ? EL[a][5] + EL[b][5] : 0; return s > 0 && d > s * 0.72 && d < s * 1.3; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function angolo(p, a, b) { var u = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], v = [b[0] - p[0], b[1] - p[1], b[2] - p[2]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(u[0], u[1], u[2]) * Math.hypot(v[0], v[1], v[2]) || 1)))) * 180 / Math.PI; }

  /** la scheda di un atomo. M = {el, leg}, X = posizioni; legami: presenza (0…1) di ciascun legame */
  function diAtomo(M, X, i, vis) {
    var e = M.el[i], q = EL[e], vic = []; M.leg.forEach(function (l, k) { if (vis && vis[k] < 0.5) return; if (l[0] === i) vic.push([l[1], l[2] || 1]); else if (l[1] === i) vic.push([l[0], l[2] || 1]); });
    var veri = vic.filter(function (v) { return M.el[v[0]] !== 'E'; }), coppie = vic.length - veri.length, r = { titolo: nome(e) + (q ? ' (' + e + ')' : ''), righe: [] };
    if (q) r.righe.push('Z = ' + q[2] + ' · ' + t('massa ', 'mass ') + (en() ? String(q[3]) : String(q[3]).replace('.', ',')) + ' u · χ = ' + num(q[4], 2));
    if (e === 'E') r.righe.push(t('Due elettroni che non legano: occupano spazio e piegano gli angoli.', 'Two non-bonding electrons: they take up space and bend the angles.'));
    if (e === 'Me') r.righe.push(t('Segnaposto del modello: il disegno non dice quale atomo è.', 'Placeholder in the model: the drawing does not say which atom it is.'));
    if (veri.length && e !== 'E') { var c = {}; veri.forEach(function (v) { var k = M.el[v[0]] + '|' + v[1]; c[k] = (c[k] || 0) + 1; }); r.righe.push(t('Legato a: ', 'Bonded to: ') + Object.keys(c).map(function (k) { var z = k.split('|'); return (c[k] > 1 ? c[k] + ' × ' : '') + (EL[z[0]] ? z[0] : nome(z[0]).toLowerCase()) + (+z[1] === 1 ? '' : ' (' + ordine(+z[1]) + ')'); }).join(', ')); }
    if (coppie) r.righe.push(t('Coppie solitarie disegnate: ', 'Lone pairs drawn: ') + coppie);
    if (veri.length > 1 && veri.length < 5) { var s = []; for (var a = 0; a < veri.length; a++) for (var b = 0; b < a; b++) s.push(angolo(X[i], X[veri[a][0]], X[veri[b][0]])); var mi = Math.min.apply(0, s), ma = Math.max.apply(0, s); r.righe.push((s.length > 1 ? t('Angoli nel modello: ', 'Angles in the model: ') : t('Angolo nel modello: ', 'Angle in the model: ')) + (ma - mi < 1 ? num((ma + mi) / 2, 0) + '°' : num(mi, 0) + '–' + num(ma, 0) + '°')); }
    return r;
  }
  /** la scheda di un legame */
  function diLegame(M, X, k) {
    var l = M.leg[k], a = M.el[l[0]], b = M.el[l[1]], o = l[2] || 1, d = dist(X[l[0]], X[l[1]]), qa = EL[a], qb = EL[b], r = { titolo: t('Legame ', 'Bond ') + (qa ? a : nome(a).toLowerCase()) + (o === 2 ? '=' : o === 3 ? '≡' : '–') + (qb ? b : nome(b).toLowerCase()), righe: [] };
    r.righe.push((qa ? nome(a) : a) + ' + ' + (qb ? nome(b).toLowerCase() : b) + ' · ' + ordine(o));
    if (qa && qb) {
      r.righe.push(inScala(a, b, d) ? t('Lunghezza nel modello: ', 'Length in the model: ') + num(d, 2) + ' Å (' + num(d * 100, 0) + ' pm)' : t('Modello non in scala: la lunghezza disegnata non è quella vera.', 'Model not to scale: the drawn length is not the real one.'));
      var x = Math.abs(qa[4] - qb[4]), n = qa[4] > qb[4] ? a : b; r.righe.push('Δχ = ' + num(x, 2) + ' · ' + (x < 0.4 ? t('poco o per nulla polare', 'little or no polarity') : x < 1.7 ? t('polare: la parziale carica negativa sta su ', 'polar: the partial negative charge is on ') + n : t('molto polare, con forte carattere ionico: gli elettroni stanno su ', 'very polar, with strong ionic character: the electrons sit on ') + n));
    }
    return r;
  }

  /* ── la scheda sullo schermo ── */
  var box = null, via = 0;
  function chiudi() { if (box) { box.remove(); box = null; } g.clearTimeout(via); }
  function mostra(r, x, y) {
    chiudi(); box = D.createElement('div'); box.id = 'bsi-tocca'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    box.style.cssText = 'position:fixed;z-index:2147483000;max-width:min(290px,calc(100vw - 20px));padding:10px 13px;border-radius:13px;background:rgba(6,14,24,.94);border:1px solid #5eead4;box-shadow:0 8px 30px rgba(0,0,0,.6);color:#e8f2fb;font:14px/1.45 system-ui,sans-serif;pointer-events:none';
    var h = D.createElement('div'); h.style.cssText = 'font-weight:700;font-size:16px;color:#7ff0dc;margin-bottom:3px'; h.textContent = r.titolo; box.appendChild(h); r.righe.forEach(function (s) { var d = D.createElement('div'); d.textContent = s; box.appendChild(d); });
    (D.fullscreenElement || D.body).appendChild(box); var q = box.getBoundingClientRect(), W = g.innerWidth, H = g.innerHeight, X = Math.max(10, Math.min(W - q.width - 10, x - q.width / 2)), Y = y - q.height - 26; if (Y < 10) Y = Math.min(H - q.height - 10, y + 30); box.style.left = X + 'px'; box.style.top = Y + 'px';
    via = g.setTimeout(chiudi, 9000); return box;
  }

  /* ── le molecole disegnate dall'app ── */
  var vivi = [];
  function segui(G) { vivi = vivi.filter(function (x) { return x !== G && !x.morta; }); vivi.push(G); if (vivi.length > 120) vivi = vivi.filter(function (x) { return !x.carta || x.carta.isConnected; }); }
  function lascia(G) { G.morta = true; vivi = vivi.filter(function (x) { return x !== G; }); }
  function inVista(G) { for (var o = G; o; o = o.parent) if (!o.visible) return false; return true; }
  /** che cosa c'è sotto il punto (px, py): {G, tipo: 'atomo'|'legame', i, r} oppure null */
  function cerca(tela, px, py) {
    var q = tela.getBoundingClientRect(), T = g.THREE, me = null; if (!T || !q.width) return null;
    vivi.forEach(function (G) {
      if (G.carta !== tela || !G.occhio || !inVista(G)) return; var c = G.occhio, M = G.dati, X = G.X, s = G.stato(), inv = new T.Matrix4().copy(G.matrixWorld).invert(), a = new T.Vector3(), b = new T.Vector3((px - q.left) / q.width * 2 - 1, 1 - (py - q.top) / q.height * 2, 0.5).unproject(c);
      a.setFromMatrixPosition(c.matrixWorld); a.applyMatrix4(inv); b.applyMatrix4(inv); var d = b.sub(a).normalize(), k = 2 * Math.tan(c.fov * Math.PI / 360) / (q.height * (c.zoom || 1)) * 15, w = new T.Vector3(), i;
      function prova(tipo, i, r, dd, z) { if (z <= 0) return; var tol = k * z, v = dd <= r ? 0 : dd <= Math.max(r, tol) ? dd / tol : 9; if (v > 1) return; /* chi è colpito in pieno vince, e fra i colpiti il più vicino; poi chi è sfiorato, prima gli atomi */ var p = v === 0 ? z : 1e5 * (1 + v + (tipo === 'legame' ? 0.15 : 0)); if (!me || p < me.p) me = { G: G, tipo: tipo, i: i, p: p }; }
      for (i = 0; i < M.el.length; i++) { if (s.opaco[i] < 0.12 || s.scala[i] < 0.2) continue; w.set(X[i][0], X[i][1], X[i][2]).sub(a); var z = w.dot(d); var ra = Math.max(0.12, G.R[i] * s.scala[i]), dd = Math.sqrt(Math.max(0, w.lengthSq() - z * z)); prova('atomo', i, ra, dd, z - (dd < ra ? Math.sqrt(ra * ra - dd * dd) : 0)); }
      M.leg.forEach(function (l, j) {
        if (s.legami[j] < 0.12 || Math.min(s.opaco[l[0]], s.opaco[l[1]]) < 0.12) return; var A = new T.Vector3().fromArray(X[l[0]]), u = new T.Vector3().fromArray(X[l[1]]).sub(A), o = new T.Vector3().subVectors(a, A), uu = u.lengthSq(), ud = u.dot(d), uo = u.dot(o), dO = d.dot(o), den = uu - ud * ud, f = den > 1e-6 ? (uo - ud * dO) / den : 0.5; /* il legame si vede solo fuori dalle due sfere */ var lu = Math.sqrt(uu) || 1; f = Math.max(Math.min(0.45, G.R[l[0]] * s.scala[l[0]] / lu), Math.min(1 - Math.min(0.45, G.R[l[1]] * s.scala[l[1]] / lu), f));
        var P = u.multiplyScalar(f).sub(o), zz = P.dot(d); prova('legame', j, G.rL * ((l[2] || 1) > 1 ? 2.4 : 1.2), Math.sqrt(Math.max(0, P.lengthSq() - zz * zz)), zz);
      });
    });
    if (!me) return null; me.r = me.tipo === 'atomo' ? diAtomo(me.G.dati, me.G.X, me.i, me.G.stato().legami) : diLegame(me.G.dati, me.G.X, me.i); return me;
  }
  /* il pezzo toccato si accende per poco più di un secondo, poi torna com'era */
  var acceso = null;
  function spegni() { if (!acceso) return; var a = acceso; acceso = null; g.clearTimeout(a.t); if (a.G.morta) return; a.G[a.f](a.i, a.v.slice(0, 3), a.v[3]); risveglia(a.G.carta); }
  function risveglia(c) { if (c) try { c.dispatchEvent(new CustomEvent('bsi-risveglio')); } catch (e) { } }
  function accendi(m) { spegni(); var at = m.tipo === 'atomo', f = at ? 'accendiAtomo' : 'accendi', v = at ? m.G.luceAtomo(m.i) : m.G.luceLegame(m.i); m.G[f](m.i, [0.25, 1, 0.8], 0.55); acceso = { G: m.G, f: f, i: m.i, v: v, t: g.setTimeout(spegni, 1300) }; risveglia(m.G.carta); }

  /* ── il gesto: un tocco breve con un dito solo ── */
  var giu = null, dita = 0;
  D.addEventListener('pointerdown', function (e) { dita++; chiudi(); giu = dita === 1 && e.target && e.target.tagName === 'CANVAS' ? { x: e.clientX, y: e.clientY, t: e.timeStamp, c: e.target } : null; ultimo = [e.clientX, e.clientY]; }, true);
  function su(e) { dita = Math.max(0, dita - 1); if (e.type !== 'pointerup') giu = null; }
  D.addEventListener('pointercancel', su, true);
  D.addEventListener('pointerup', function (e) {
    su(e); var a = giu; giu = null; if (!a || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 9 || e.timeStamp - a.t > 1000) return;
    var m; try { m = cerca(a.c, e.clientX, e.clientY); } catch (x) { if (g.console) console.error(x); } if (!m) return; mostra(m.r, e.clientX, e.clientY); accendi(m);
  }, true);
  D.addEventListener('scroll', chiudi, { capture: true, passive: true });

  /* ── i visori 3Dmol: ogni modello caricato diventa toccabile ── */
  var ultimo = [0, 0], AA = { ALA: 'alanina|alanine', ARG: 'arginina|arginine', ASN: 'asparagina|asparagine', ASP: 'acido aspartico|aspartic acid', CYS: 'cisteina|cysteine', GLN: 'glutammina|glutamine', GLU: 'acido glutammico|glutamic acid', GLY: 'glicina|glycine', HIS: 'istidina|histidine', ILE: 'isoleucina|isoleucine', LEU: 'leucina|leucine', LYS: 'lisina|lysine', MET: 'metionina|methionine', PHE: 'fenilalanina|phenylalanine', PRO: 'prolina|proline', SER: 'serina|serine', THR: 'treonina|threonine', TRP: 'triptofano|tryptophan', TYR: 'tirosina|tyrosine', VAL: 'valina|valine', HOH: 'acqua|water', HEM: 'eme|heme' };
  function di3Dmol(a, m) {
    var at = m && m.selectedAtoms ? m.selectedAtoms({}) : [], v = [a].concat((a.bonds || []).map(function (i) { return at[i]; }).filter(Boolean)), sim = function (x) { x = String(x.elem || ''); return x.length > 1 ? x[0] + x.slice(1).toLowerCase() : x; };
    var r = diAtomo({ el: v.map(sim), leg: v.slice(1).map(function (x, i) { return [0, i + 1, (a.bondOrder || [])[i] || 1]; }) }, v.map(function (x) { return [x.x, x.y, x.z]; }), 0);
    if (a.resn && a.resn !== 'UNK' && a.resn !== 'UNL') { var q = AA[a.resn]; r.righe.unshift((q ? q.split('|')[en() ? 1 : 0] : a.resn) + (a.resi ? ' ' + a.resi : '') + (a.chain && a.chain.trim() ? t(' · catena ', ' · chain ') + a.chain : '') + (a.atom ? ' · ' + a.atom : '')); } return r;
  }
  function visore3Dmol(v) {
    ['addModel', 'addModels', 'addAsOneMolecule', 'addModelsAsFrames'].forEach(function (n) { var f = v[n]; if (typeof f !== 'function') return; v[n] = function () { var r = f.apply(v, arguments); try { v.setClickable({}, true, function (a) { mostra(di3Dmol(a, v.getModel ? v.getModel(a.model || 0) : null), ultimo[0], ultimo[1]); }); } catch (e) { } return r; }; });
  }
  g.BSITocca = { segui: segui, lascia: lascia, cerca: cerca, mostra: mostra, chiudi: chiudi, diAtomo: diAtomo, diLegame: diLegame, di3Dmol: di3Dmol, visore3Dmol: visore3Dmol, ELEMENTI: EL, molecole: function () { return vivi.slice(); } };
})(typeof window !== 'undefined' ? window : globalThis);
