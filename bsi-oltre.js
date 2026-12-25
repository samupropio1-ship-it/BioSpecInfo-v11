/* ═══════════════════════════════════════════════════════════════════════════
   bsi-oltre.js — 🌌 Oltre il visibile: la mappa e la pagina degli esperimenti
   BioSpecInfo · © Samuele Pio Provenzano

   Ogni esperimento si fa in tre tempi: PRIMA si prevede, POI si prova, ALLA FINE
   si misura e si confronta. Due prove si mettono fianco a fianco (A e B), i dati
   si scaricano in CSV, la scena in PNG, le impostazioni si conservano sul
   dispositivo. Accanto a ogni titolo c'è che cosa vale ciò che si vede:
   geometria esatta, fisica confermata, teoria non provata.
   I temi che l'app ha già in altre sezioni non si ripetono: sono collegamenti.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, SC = g.BSIScoperte, OL = g.BSIOltre, TX = g.BSIOltreTesti, D = g.document; if (!F || !SC || !OL || !TX) return;
  var t = F.t, tt = F.tt, el = F.el, E = OL.ESPERIMENTI, U = SC.ut, ID = 'soltre', K_SAL = 'bsi_oltre_salvati', K_PRE = 'bsi_oltre_previsioni';
  var TIPI = { mat: ['Matematica esatta', 'Exact mathematics', '#7db8ff', 'Un teorema o un calcolo: vero sempre, qualunque cosa faccia la natura.', 'A theorem or a calculation: always true, whatever nature does.'], conf: ['Fisica confermata', 'Confirmed physics', '#7ee787', 'Un modello che gli esperimenti hanno messo alla prova e sostenuto.', 'A model that experiments have tested and supported.'], teo: ['Teoria non provata', 'Unproven theory', '#ffb35c', 'Coerente e studiata, ma nessun esperimento l’ha ancora confermata.', 'Consistent and studied, but no experiment has confirmed it yet.'] };
  /* tema: [id, titolo it, en, collegamenti [sezione, inizio della scheda, etichetta it, en]] */
  var LAB = [
    ['dim', 'Più dimensioni', 'More dimensions', [['smattopo', '🎀', 'Nastri di Möbius e bottiglie di Klein', 'Möbius strips and Klein bottles'], ['smatnoneucl', '〰', 'La curvatura delle superfici', 'The curvature of surfaces'], ['smatmulti', '', 'Superfici z = f(x, y) con la tua formula', 'Surfaces z = f(x, y) with your own formula']]],
    ['str', 'Corde e spazio nascosto', 'Strings and hidden space', [['squantum', '', 'Una sezione vera di Calabi–Yau (Quantum Studio)', 'A real Calabi–Yau section (Quantum Studio)'], ['smatedp', '🎸', 'La corda pizzicata', 'The plucked string'], ['smatedp', '🥁', 'La membrana che vibra', 'The vibrating membrane']]],
    ['qua', 'Il mondo dei quanti', 'The quantum world', [['sschrod', 'Stati stazionari', 'Buche di potenziale e livelli', 'Potential wells and levels'], ['sschrod', 'Effetto tunnel', 'L’effetto tunnel', 'Tunnelling'], ['sschrod', '🧊', 'La nuvola 3D |ψ|²', 'The 3D cloud |ψ|²']]],
    ['spa', 'Spazio e tempo', 'Space and time', [['sastrobh', '🕳', 'Il buco nero, con i raggi di luce', 'The black hole, with light rays'], ['sastrobh', '🌀', 'Orbite e geodetiche', 'Orbits and geodesics'], ['sastrowh', 'Il wormhole', 'Attraversare un wormhole', 'Crossing a wormhole']]],
    ['cao', 'Ordine e caos', 'Order and chaos', [['sfiscaos', 'Attrattore', 'L’attrattore di Lorenz in 3D', 'The Lorenz attractor in 3D'], ['sfiscaos', 'Biforcazioni', 'Dall’ordine al caos: le biforcazioni', 'From order to chaos: bifurcations'], ['sfislagrange', 'Doppio pendolo', 'Il doppio pendolo', 'The double pendulum'], ['smatvis', '❄', 'I frattali', 'Fractals'], ['sfisgrav', '🌌', 'Tre o più corpi', 'Three or more bodies'], ['smatgrafi', '⛷', 'La discesa del gradiente', 'Gradient descent']]]
  ];
  function legge(k, d) { try { return JSON.parse(g.localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function scrive(k, v) { try { g.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function formula(s) { return g.BSIMaestri ? g.BSIMaestri.formula(s) : String(s); }
  function num(v) { if (typeof v !== 'number') return String(v); if (!isFinite(v)) return '—'; var a = Math.abs(v), s = Number.isInteger(v) && a < 1e7 ? String(v) : a && (a < 1e-3 || a >= 1e6) ? U.esp(v) : String(+v.toPrecision(4)); return s.replace('.', t(',', '.')).replace('-', '−'); }

  function stile() {
    if (D.getElementById('bsiOL-stile')) return; var s = D.createElement('style'); s.id = 'bsiOL-stile';
    s.textContent = '.bsiOL{color:#e3ecf7;font:400 1rem/1.62 system-ui,sans-serif}.bsiOL h3{font:800 1.45rem/1.2 system-ui,sans-serif;color:#fff;margin:.5em 0 .15em;text-wrap:balance}.bsiOL h4{font:700 1.05rem/1.3 system-ui,sans-serif;color:#fff;margin:1.5em 0 .4em}.bsiOL p{margin:.4em 0;max-width:68ch;overflow-wrap:anywhere}.bsiOL .nt{color:#a9bcd2;font-size:.92rem}' +
      '.bsiOL button{min-height:44px;border-radius:10px;border:1px solid #33507a;background:#0e1d36;color:#e8f0fb;font:600 .9rem system-ui,sans-serif;padding:7px 14px;cursor:pointer;margin:3px 6px 3px 0;text-align:left}.bsiOL .bsiFX button{min-height:36px}.bsiOL button:hover{border-color:#7db8ff}.bsiOL :focus-visible{outline:2px solid #cfe1ff;outline-offset:2px}.bsiOL button[aria-pressed=true],.bsiOL button[aria-selected=true]{background:#dfeaff;color:#0a1730;border-color:#dfeaff}.bsiOL button:disabled{opacity:.6;cursor:default}' +
      '.bsiOL .mappa{position:relative;border-radius:16px;overflow:hidden;background:#050914}.bsiOL .mappa canvas{display:block}.bsiOL .stelle{list-style:none;padding:0;margin:8px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:0 20px}.bsiOL .stelle button{width:100%;background:none;border:0;border-top:1px solid #23395c;border-radius:0;margin:0;padding:12px 2px;font-size:1rem;color:#fff}.bsiOL .stelle small{display:block;font-weight:400;color:#a9bcd2;font-size:.88rem;line-height:1.42}' +
      '.bsiOL .tp{display:inline-flex;align-items:center;gap:7px;font-weight:600;font-size:.86rem}.bsiOL .tp i{width:10px;height:10px;border-radius:50%;flex:none}.bsiOL .lk button{background:none}.bsiOL .pr{border-left:4px solid #dfeaff;padding:2px 0 2px 14px;margin:12px 0}.bsiOL .pr .op{display:block;width:100%;max-width:520px}.bsiOL .op.si{border-color:#7ee787;background:#10301d}.bsiOL .op.no{border-color:#ff8f6b;background:#331a12}' +
      '.bsiOL .fo{padding:8px 0;border-top:1px solid #23395c}.bsiOL .fo b{display:block;font:600 1.12rem/1.5 "Cambria Math","STIX Two Math",serif;color:#fff;overflow-wrap:anywhere}.bsiOL .scorri{overflow-x:auto}.bsiOL table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}.bsiOL th,.bsiOL td{border-top:1px solid #23395c;padding:7px 10px 7px 0;text-align:right;white-space:nowrap}.bsiOL th:first-child,.bsiOL td:first-child{text-align:left;white-space:normal}.bsiOL th{color:#a9bcd2;font-weight:600}' +
      '.bsiOL .palco:fullscreen{background:#050914;overflow:auto;padding:14px;box-sizing:border-box}.bsiOL .palco:fullscreen .bsiFX-griglia{grid-template-columns:minmax(0,3fr) minmax(260px,1fr)!important}';
    D.head.appendChild(s);
  }
  function tipo(k) { var c = TIPI[k], s = el('span', { 'class': 'tp', title: t(c[3], c[4]) }), i = el('i'); i.style.background = c[2]; s.appendChild(i); s.appendChild(D.createTextNode(t(c[0], c[1]))); return s; }
  function per(id) { return E.filter(function (e) { return e.id === id; })[0]; }

  /* ── la mappa: le stelle sono gli esperimenti, le linee i temi ── */
  var POS = { ipercubo: [0.13, 0.3], palla: [0.24, 0.66], corda: [0.36, 0.2], arrotolata: [0.45, 0.56], misura: [0.58, 0.8], zenone: [0.62, 0.3], fiume: [0.78, 0.58], orizzonte: [0.89, 0.24] };
  function mappa(div) {
    var m = el('div', { 'class': 'mappa' }), stretto = (g.innerWidth || 800) < 640, cv, so = null, pz = []; div.appendChild(m); cv = F.tela(m, stretto ? 0.92 : 0.42); cv.setAttribute('aria-hidden', 'true'); cv.style.cursor = 'pointer'; for (var i = 0; i < 170; i++) pz.push([Math.random(), Math.random(), Math.random()]);
    function dove(P, id) { var p = POS[id]; return stretto ? [P.W * (0.2 + 0.6 * p[1]), P.H * (0.02 + 0.96 * p[0])] : [P.W * p[0], P.H * (0.06 + 0.86 * p[1])]; } var mis = { W: 1, H: 1 };
    function vicino(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * mis.W, y = (e.clientY - r.top) / r.height * mis.H, b = null, d = stretto ? 34 : 46; E.forEach(function (z) { var p = dove(mis, z.id), h = Math.hypot(p[0] - x, p[1] - y); if (h < d) { d = h; b = z.id; } }); return b; }
    cv.addEventListener('pointermove', function (e) { so = vicino(e); }); cv.addEventListener('pointerleave', function () { so = null; }); cv.addEventListener('click', function (e) { var b = vicino(e); if (b) apriEsp(b); });
    var tm = 0; F.anima(cv, function (dt) {
      tm += dt; var P = F.pennello(cv), q = P.q, z = q.createRadialGradient(P.W * 0.5, P.H * 0.45, 0, P.W * 0.5, P.H * 0.45, P.W * 0.7); mis = { W: P.W, H: P.H }; z.addColorStop(0, '#16264d'); z.addColorStop(0.55, '#0a1226'); z.addColorStop(1, '#050914'); q.fillStyle = z; q.fillRect(0, 0, P.W, P.H);
      pz.forEach(function (s) { U.O(q, (s[0] + tm * 0.002 * (0.3 + s[2])) % 1 * P.W, s[1] * P.H, 0.4 + 1.1 * s[2], 'rgba(207,225,255,' + (0.2 + 0.35 * s[2] * (1 + Math.sin(tm * (0.6 + s[2]) + s[0] * 40)) / 2).toFixed(2) + ')'); });
      for (var i = 1; i < E.length; i++) { var a = dove(P, E[i - 1].id), b = dove(P, E[i].id), st = E[i - 1].lab === E[i].lab; U.L(q, [a, b], st ? 'rgba(207,225,255,.5)' : 'rgba(125,184,255,.16)', st ? 1.4 : 1, st ? null : [3, 6]); }
      E.forEach(function (e, k) { var p = dove(P, e.id), c = TIPI[e.tipo][2], r = (so === e.id ? 9 : 6) + 0.8 * Math.sin(tm * 1.4 + k), h = q.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 4); h.addColorStop(0, c + 'aa'); h.addColorStop(1, c + '00'); q.fillStyle = h; q.fillRect(p[0] - r * 4, p[1] - r * 4, r * 8, r * 8); U.O(q, p[0], p[1], r, c); U.O(q, p[0], p[1], r * 0.45, '#fff');
        q.font = (so === e.id ? '700 ' : '600 ') + (stretto ? 12 : 13) + 'px system-ui,sans-serif'; q.textAlign = 'center'; q.fillStyle = '#fff'; var nm = tt(e.nome), w = q.measureText(nm).width / 2 + 6; q.fillText(nm, Math.max(w, Math.min(P.W - w, p[0])), p[1] + r + 18); });
      return true; }, { controlli: false });
  }

  var ORA = null;
  function casa(div) {
    div.textContent = ''; mappa(div);
    var le = el('p', { 'class': 'nt' }); ['mat', 'conf', 'teo'].forEach(function (k) { var x = tipo(k); x.style.marginRight = '18px'; le.appendChild(x); }); div.appendChild(le);
    div.appendChild(el('p', { testo: t('Otto esperimenti su cose che nessuno può vedere a occhio nudo. In ognuno prima dici che cosa ti aspetti, poi provi, poi misuri. Il colore dice quanto fidarti: geometria esatta, fisica confermata o teoria ancora senza prove.', 'Eight experiments on things nobody can see with the naked eye. In each one you first say what you expect, then try, then measure. The colour tells how far to trust it: exact geometry, confirmed physics or theory still without evidence.') }));
    var pre = legge(K_PRE, {});
    LAB.forEach(function (l) {
      div.appendChild(el('h4', { testo: t(l[1], l[2]) })); var u = el('ul', { 'class': 'stelle' }); E.filter(function (e) { return e.lab === l[0]; }).forEach(function (e) { var b = el('button', { type: 'button', 'data-esp': e.id, onclick: function () { apriEsp(e.id); } }, [tt(e.nome) + (pre[e.id] != null ? ' ✓' : ''), el('small', { testo: tt(e.breve) })]), x = tipo(e.tipo); x.style.fontWeight = '400'; b.appendChild(x); u.appendChild(el('li', null, [b])); }); div.appendChild(u);
      var k = el('p', { 'class': 'nt lk' }, [t('Già nell’app: ', 'Already in the app: ')]); l[3].forEach(function (c) { if (!D.querySelector('.nav-btn[data-s="' + c[0] + '"]')) return; k.appendChild(el('button', { type: 'button', 'data-vai': c[0], testo: '→ ' + t(c[2], c[3]), onclick: function () { vai(c[0], c[1]); } })); }); div.appendChild(k);
    });
    var S = legge(K_SAL, []); if (S.length) { div.appendChild(el('h4', { testo: t('Le tue prove salvate', 'Your saved runs') })); S.forEach(function (x, i) { var e = per(x.id); if (!e) return; var r = el('div'); r.appendChild(el('button', { type: 'button', testo: tt(e.nome) + ' · ' + x.quando, onclick: function () { apriEsp(x.id, x.v); } })); r.appendChild(el('button', { type: 'button', 'aria-label': t('Elimina ', 'Delete ') + tt(e.nome), testo: '✕', onclick: function () { S.splice(i, 1); scrive(K_SAL, S); casa(div); } })); div.appendChild(r); }); }
    var c = el('p', { 'class': 'nt' }); c.appendChild(D.createTextNode(t('L’idea di riunire questi temi in un solo posto viene anche da ', 'The idea of gathering these topics in one place also comes from '))); c.appendChild(el('a', { href: 'https://calystria.com/', target: '_blank', rel: 'noopener', style: 'color:#9cc8ff', testo: 'CALYSTRIA' })); c.appendChild(D.createTextNode(t(', un laboratorio online in inglese. Testi, codice e grafica qui sono originali; i due progetti non sono collegati.', ', an online laboratory in English. Texts, code and graphics here are original; the two projects are not related.'))); div.appendChild(c);
  }
  /* apre una sezione e la scheda che comincia per `ini` */
  function vai(sez, ini) { var L = g.BSISpectraLive; if (L && L.calcolo && L.calcolo.apriSezione) L.calcolo.apriSezione(sez); else D.querySelector('.nav-btn[data-s="' + sez + '"]').click(); if (!ini) return; var n = 0; (function prova() { var s = D.getElementById(sez), b = s && [].filter.call(s.querySelectorAll('.bsiFX-schede button'), function (x) { return x.textContent.replace(/\uFE0F/g, '').trim().indexOf(ini) === 0; })[0]; if (b) b.click(); else if (n++ < 25) setTimeout(prova, 200); })(); }
  function scarica(nome, blob) { var u = URL.createObjectURL(blob), a = el('a', { href: u, download: nome }); D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }
  function csv(R) { return '\uFEFF' + R.map(function (r) { return r.map(function (v) { v = String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n'); }

  function apriEsp(id, val) {
    if (!ORA) return; var e = per(id), x = TX[id], div = ORA, s, A = null, B = null; if (!e) return; div.textContent = ''; div._id = id;
    div.appendChild(el('button', { type: 'button', testo: t('← La mappa', '← The map'), onclick: function () { casa(div); div.scrollIntoView({ block: 'start' }); } })); div.appendChild(el('h3', { testo: tt(e.nome) })); div.appendChild(tipo(e.tipo)); div.appendChild(el('p', { testo: tt(e.breve) }));

    /* 1 · la previsione */
    div.appendChild(el('h4', { testo: t('1 · Che cosa ti aspetti?', '1 · What do you expect?') })); var pr = el('div', { 'class': 'pr' }), es = el('p', { 'aria-live': 'polite' }); div.appendChild(pr); pr.appendChild(el('p', { testo: t(x.p[0], x.p[1]) }));
    var ops = x.p[2].map(function (o, i) { var b = el('button', { type: 'button', 'class': 'op', testo: tt(o), onclick: function () { ops.forEach(function (z, k) { z.disabled = true; if (k === x.p[3]) z.classList.add('si'); }); if (i !== x.p[3]) b.classList.add('no'); es.textContent = (i === x.p[3] ? '✓ ' : '✗ ') + t(x.p[4], x.p[5]); var P = legge(K_PRE, {}); P[id] = i; scrive(K_PRE, P); es.appendChild(el('br')); es.appendChild(el('b', { testo: t('Provalo: ', 'Try it: ') + t(x.p[6], x.p[7]) })); } }); pr.appendChild(b); return b; }); pr.appendChild(es);

    /* 2 · la prova */
    div.appendChild(el('h4', { testo: t('2 · Prova', '2 · Try') })); var pal = el('div', { 'class': 'palco' }); div.appendChild(pal); s = SC.monta(e, pal); if (val) Object.keys(val).forEach(function (k) { if (typeof val[k] === 'number' && e.cur.some(function (c) { return c[0] === k; })) s.imposta(k, val[k]); });
    var st = el('p', { 'class': 'nt', role: 'status' }), bar = el('div'); div.appendChild(bar); div.appendChild(st);
    function bott(testo, fn) { var b = el('button', { type: 'button', testo: testo, onclick: function () { fn(b); } }); bar.appendChild(b); return b; }
    bott(t('💾 Salva questa prova', '💾 Save this run'), function () { var S = legge(K_SAL, []), v = {}; e.cur.forEach(function (c) { v[c[0]] = s[c[0]]; }); S.unshift({ id: id, v: v, quando: new Date().toLocaleDateString(t('it-IT', 'en-GB'), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }); st.textContent = scrive(K_SAL, S.slice(0, 40)) ? t('Salvata: la ritrovi sotto la mappa.', 'Saved: you will find it below the map.') : t('Il browser non permette di salvare.', 'The browser does not allow saving.'); });
    bott(t('⬇ Dati (CSV)', '⬇ Data (CSV)'), function () { scarica('oltre-' + id + '.csv', new Blob([csv(e.dati(s))], { type: 'text/csv;charset=utf-8' })); }); bott(t('📷 Immagine', '📷 Picture'), function () { s.tela.toBlob(function (b) { if (b) scarica('oltre-' + id + '.png', b); }, 'image/png'); });
    if (pal.requestFullscreen) bott(t('⛶ Presenta', '⛶ Present'), function () { pal.requestFullscreen().catch(function () { }); });

    /* 3 · le misure */
    div.appendChild(el('h4', { testo: t('3 · Misura e confronta', '3 · Measure and compare') })); div.appendChild(el('p', { 'class': 'nt', testo: t('Fissa una prova come A, cambia un cursore, fissala come B: la tabella le mette fianco a fianco.', 'Fix a run as A, change a slider, fix it as B: the table puts them side by side.') })); var bt = el('div'), tb = el('div', { 'class': 'scorri' }); div.appendChild(bt); div.appendChild(tb);
    function fissa(q) { var m = e.misure(s).map(function (r) { return r.slice(); }); if (q === 'A') A = m; else B = m; tavola(); } bt.appendChild(el('button', { type: 'button', testo: t('Fissa A', 'Fix A'), onclick: function () { fissa('A'); } })); bt.appendChild(el('button', { type: 'button', testo: t('Fissa B', 'Fix B'), onclick: function () { fissa('B'); } }));
    function tavola() { var M = e.misure(s), T = el('table'), h = el('tr'); [t('Grandezza', 'Quantity'), t('Adesso', 'Now')].concat(A ? ['A'] : [], B ? ['B'] : [], A && B ? ['B / A'] : []).forEach(function (z) { h.appendChild(el('th', { scope: 'col', testo: z })); }); T.appendChild(h); M.forEach(function (m, i) { var r = el('tr'), un = m[3] ? ' ' + m[3] : ''; r.appendChild(el('td', { testo: t(m[0], m[1]) + (m[3] ? ' (' + m[3] + ')' : '') })); r.appendChild(el('td', { testo: num(m[2]) })); if (A) r.appendChild(el('td', { testo: num(A[i][2]) })); if (B) r.appendChild(el('td', { testo: num(B[i][2]) })); if (A && B) r.appendChild(el('td', { testo: A[i][2] ? num(B[i][2] / A[i][2]) : '—' })); T.appendChild(r); }); tb.textContent = ''; tb.appendChild(T); }
    tavola(); var ti = setInterval(function () { if (!tb.isConnected) { clearInterval(ti); return; } if (tb.offsetParent !== null && !D.hidden) tavola(); }, 700);

    /* perché succede, a tre livelli */
    div.appendChild(el('h4', { testo: t('Perché succede', 'Why it happens') })); var L3 = [['u', 'Con parole', 'In words'], ['m', 'Con la matematica', 'With mathematics'], ['a', 'Per chi sa già', 'Advanced']], tl = el('div', { role: 'tablist' }), pp = el('p', { role: 'tabpanel', tabindex: '0' }), sc = 'u', VO = g.BSISpectraVoce; div.appendChild(tl); div.appendChild(pp);
    var TB = L3.map(function (l) { var b = el('button', { type: 'button', role: 'tab', 'aria-selected': 'false', testo: t(l[1], l[2]), onclick: function () { mostra(l[0]); } }); tl.appendChild(b); return b; }); function mostra(k) { sc = k; TB.forEach(function (b, i) { b.setAttribute('aria-selected', String(L3[i][0] === k)); }); pp.textContent = ''; pp.appendChild(D.createTextNode(tt(x[k]))); } mostra('u');
    if (VO && VO.parla) { var su = false, bv = el('button', { type: 'button', testo: t('🔊 Ascolta', '🔊 Listen'), onclick: function () { if (su) { VO.ferma(); fine(); return; } su = true; bv.textContent = t('⏹ Ferma', '⏹ Stop'); Promise.resolve(VO.parla(tt(x[sc]))).then(fine, fine); } }), fine = function () { su = false; bv.textContent = t('🔊 Ascolta', '🔊 Listen'); }; div.appendChild(bv); }
    x.f.forEach(function (f) { div.appendChild(el('div', { 'class': 'fo' }, [el('b', null, [formula(f[0])]), el('span', { 'class': 'nt', testo: t(f[1], f[2]) })])); });
    div.appendChild(el('h4', { testo: t('Che cosa non dice', 'What it does not say') })); div.appendChild(el('p', { testo: tt(x.li) }));
    if (x.fo.length) { div.appendChild(el('h4', { testo: t('Fonte', 'Source') })); x.fo.forEach(function (f) { var p = el('p', { 'class': 'nt', testo: f[0] + '. ' }); p.appendChild(el('a', { href: f[2] || 'https://doi.org/' + encodeURIComponent(f[1]).replace(/%2F/g, '/'), target: '_blank', rel: 'noopener', style: 'color:#9cc8ff', testo: f[2] ? 'arXiv' : 'DOI' })); div.appendChild(p); }); }
    var i = E.indexOf(e), nx = E[(i + 1) % E.length]; div.appendChild(el('p', null, [el('button', { type: 'button', testo: t('Prossimo: ', 'Next: ') + tt(nx.nome) + ' →', onclick: function () { apriEsp(nx.id); } })])); div.scrollIntoView({ block: 'start' }); return s;
  }

  F.sezione(ID, { titolo: ['🌌 Oltre il visibile', '🌌 Beyond the visible'], sotto: ['Un cubo in nove dimensioni, una corda che non distingue grande e piccolo, atomi che non scattano se li guardi, lo spazio che cade in un buco nero. Prima prevedi, poi provi, poi misuri.', 'A cube in nine dimensions, a string that cannot tell large from small, atoms that do not jump while watched, space falling into a black hole. First predict, then try, then measure.'],
    schede: [{ nome: ['🌌 La mappa', '🌌 The map'], costruisci: function (div) { stile(); div.classList.add('bsiOL'); ORA = div; casa(div); } }] });
  /** apre la sezione e, se dato, un esperimento */
  function apri(id) { vai(ID, ''); if (!id) return; var n = 0; (function prova() { if (ORA && ORA.isConnected && ORA.offsetParent !== null) apriEsp(id); else if (n++ < 30) setTimeout(prova, 150); })(); }
  OL.apri = apri; OL.LAB = LAB; OL.TIPI = TIPI; OL.csv = csv; OL.vai = vai;
})(typeof window !== 'undefined' ? window : globalThis);
