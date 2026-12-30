/* ═══════════════════════════════════════════════════════════════════════════
   bsi-scoperte.js — 🧠 I maestri: la sezione, i pulsanti ▶ e i collegamenti
   BioSpecInfo · © Samuele Pio Provenzano

   Una pagina per maestro: la scoperta simulata, la teoria con la voce, le formule,
   il calcolo a passi, i lavori originali (bsi-maestri-dati.js). Gli autori senza una
   simulazione propria hanno la pagina costruita dai loro lavori, con il collegamento
   alla simulazione che l'app ha già in un'altra sezione.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica, D = g.document, TE = g.BSIScoperteTesti, SC = g.BSIScoperte, M = g.BSIMaestri; if (!F || !D || !TE || !SC || !M) return;
  var t = F.t, tt = F.tt, el = F.el, ID = 'smaestri', PER = {}, DI = {};
  TE.schede.forEach(function (x) { DI[x.id] = x; });
  /** la scheda padrona del lavoro `id`: una sola. Le schede aggiunte dopo sono dedicate, quindi vincono */
  var PRE = null, quante = -1;
  function schedaDi(id) {
    if (!PRE || quante !== TE.schede.length) { PRE = Object.create(null); quante = TE.schede.length; TE.schede.forEach(function (x, i) { x.o.forEach(function (p) { PRE[p] = i; }); }); }
    for (var n = 0, k = -1; n <= id.length; n++) { var i = PRE[id.slice(0, n)]; if (i > k) k = i; } return k < 0 ? null : TE.schede[k];
  }
  /** la simulazione che l'app ha già per il lavoro `id`: [sezione, inizio del nome] (vince la chiave più lunga) */
  function link(id) { var k = Object.keys(TE.LINK).filter(function (p) { return id.indexOf(p) === 0; }).sort(function (a, b) { return b.length - a.length; })[0]; return k ? TE.LINK[k] : null; }
  function apriSezione(id) { var L = g.BSISpectraLive; if (L && L.calcolo && L.calcolo.apriSezione) L.calcolo.apriSezione(id); else { var b = D.querySelector('.nav-btn[data-s="' + id + '"]'); if (b) b.click(); } }
  function chiudiTutto() { if (g.BSISlide) g.BSISlide.chiudi(); if (g.BSITeoria) g.BSITeoria.chiudi(true); M.chiudi(); }
  /** apre la sezione e la scheda il cui nome comincia con `ini` */
  function vai(sez, ini) { var dv = g.BSIFisica && g.BSIFisica.dove ? g.BSIFisica.dove(sez, ini) : null; if (dv && dv[0] !== sez) { sez = dv[0]; ini = dv[1].replace(/\uFE0F/g, ''); } chiudiTutto(); apriSezione(sez); if (!ini) return; var n = 0; (function prova() { var s = D.getElementById(sez), b = s && [].filter.call(s.querySelectorAll('.bsiFX-schede button'), function (x) { return x.textContent.replace(/\uFE0F/g, '').trim().indexOf(ini) === 0; })[0]; if (b) { b.click(); b.scrollIntoView({ block: 'center' }); } else if (n++ < 25) setTimeout(prova, 200); })(); }
  function monta(x, div) { if (x.tm != null) { (x.id === 'thorne' ? [2, 1] : [x.tm]).forEach(function (i) { var T = g.BSITempoMaestri && g.BSITempoMaestri[i]; if (T) { var d = el('div', { 'class': 'bsiFX' }); d.appendChild(el('h4', { testo: tt(T.nome) })); div.appendChild(d); T.costruisci(d); } }); return true; } var d2 = el('div'), s; div.appendChild(d2); s = SC.monta(x.id, d2); if (s && g.BSIVive && g.BSIVive.conTasto) g.BSIVive.conTasto(x.id, s, d2, function () { return d2.isConnected; }); return !!s; }

  function stile() {
    if (D.getElementById('bsiSM-stile')) return; var s = D.createElement('style'); s.id = 'bsiSM-stile';
    s.textContent = '.bsiSM{color:#efe9d8;font:400 1rem/1.65 system-ui,sans-serif}.bsiSM h3{font:800 1.35rem/1.25 system-ui,sans-serif;color:#fff;margin:.6em 0 .2em;text-wrap:balance}.bsiSM h4{font:700 1.05rem/1.3 system-ui,sans-serif;color:#f0cf6a;margin:1.4em 0 .4em}.bsiSM p{margin:.4em 0;max-width:70ch;overflow-wrap:anywhere;color:inherit}.bsiSM .sc{color:#f0cf6a;font-weight:600;font-size:1.08rem}' +
      '.bsiSM button,.bsiSM select{min-height:42px;border-radius:9px;border:1px solid #7d6a30;background:#221d0b;color:#fff3cf;font:600 .88rem system-ui,sans-serif;padding:6px 13px;cursor:pointer;margin:3px 6px 3px 0}.bsiSM .bsiFX button{min-height:34px}.bsiSM input[type=search]{width:100%;box-sizing:border-box;min-height:44px;border-radius:9px;border:1px solid #7d6a30;background:#0c0b04;color:#fff;font:inherit;padding:6px 12px}.bsiSM :focus-visible{outline:2px solid #f0cf6a;outline-offset:2px}' +
      '.bsiSM .el{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:0 22px;margin-top:10px}.bsiSM .el button{display:block;width:100%;text-align:left;background:none;border:0;border-top:1px solid #3b3417;border-radius:0;padding:11px 4px;margin:0;color:#fff}.bsiSM .el small{display:block;color:#c9bf9f;font-weight:400;line-height:1.4}.bsiSM .el button:hover{background:#1a170a}.bsiSM .fi button[aria-pressed=true]{background:#f0cf6a;color:#1a1400}' +
      '.bsiSM ol{padding-left:22px;margin:.4em 0}.bsiSM li{margin:.35em 0}.bsiSM .ri{font-weight:700;color:#9ee6a8}.bsiMA .sim .bsiFX button,#bsiDP .bsiFX button{min-height:34px}#bsiDP .scoperta{max-width:1100px}';
    D.head.appendChild(s);
  }
  function voce(p, testo) { var VO = g.BSISpectraVoce, su = false; if (!VO || !VO.parla) return; var b = el('button', { type: 'button', testo: t('🔊 Ascolta', '🔊 Listen') }); function fine() { su = false; b.textContent = t('🔊 Ascolta', '🔊 Listen'); } b.onclick = function () { if (su) { VO.ferma(); fine(); return; } su = true; b.textContent = t('⏹ Ferma', '⏹ Stop'); Promise.resolve(VO.parla(testo)).then(fine, fine); }; p.appendChild(b); }
  function calcolo(x, div) {
    div.appendChild(el('h4', { testo: t('🧮 Il calcolo, passo per passo', '🧮 The calculation, step by step') })); div.appendChild(el('p', null, [M.formula(tt(x.k[0]))])); var ol = el('ol'), n = 0, ris = el('p', { 'class': 'ri', 'aria-live': 'polite' }), b = el('button', { type: 'button', testo: t('Mostra il primo passo', 'Show the first step') });
    b.onclick = function () { if (n < x.k[1].length) { ol.appendChild(el('li', null, [M.formula(tt(x.k[1][n]))])); n++; b.textContent = n < x.k[1].length ? t('Passo successivo', 'Next step') : t('Mostra il risultato', 'Show the result'); } else { ris.appendChild(M.formula('→ ' + tt(x.k[2]))); b.remove(); } }; div.appendChild(ol); div.appendChild(ris); div.appendChild(b);
  }
  function formule(x, div) { div.appendChild(el('h4', { testo: t('∑ Le formule', '∑ The formulas') })); x.f.forEach(function (f) { div.appendChild(el('div', { 'class': 'bsiMA-fo' }, [M.formula(f[0]), el('small', null, [M.formula(t(f[1], f[2]))])])); }); }
  function lavori(L, div) { div.appendChild(el('h4', { testo: t('📄 I lavori originali', '📄 The original papers') + ' (' + L.length + ')' })); L.forEach(function (m) { div.appendChild(M.voce(m, null)); }); }

  /* ── la pagina di un maestro ── */
  function pagina(p, div) {
    div.textContent = ''; var x = p.x; div.appendChild(el('button', { type: 'button', testo: t('← Tutti i maestri', '← All masters'), onclick: function () { elenco(div); div.scrollIntoView({ block: 'start' }); } })); div.appendChild(el('h3', { testo: p.n }));
    if (x) {
      div.appendChild(el('p', { 'class': 'sc', testo: tt(x.q) })); div.appendChild(el('h4', { testo: t('▶ La scoperta, simulata', '▶ The discovery, simulated') })); var s = el('div'); div.appendChild(s); monta(x, s);
      div.appendChild(el('h4', { testo: t('📖 La teoria', '📖 The theory') })); div.appendChild(el('p', null, [M.formula(tt(x.t), true)])); voce(div, tt(x.q) + '. ' + tt(x.t)); formule(x, div); calcolo(x, div);
    }
    lavori(p.L, div); var Z = {}; p.L.forEach(function (m) { m.sezioni.forEach(function (z) { Z[z] = 1; }); }); (x ? x.s : []).forEach(function (z) { Z[z] = 1; });
    div.appendChild(el('h4', { testo: t('🔗 Nelle sezioni', '🔗 In the sections') })); var c = el('div'); Object.keys(Z).forEach(function (z) { var b = D.querySelector('.nav-btn[data-s="' + z + '"]'); if (b) c.appendChild(el('button', { type: 'button', testo: b.textContent.trim(), onclick: function () { apriSezione(z); } })); }); div.appendChild(c);
  }
  /* ── tutti: prima chi ha la simulazione propria, poi gli altri autori ricavati dai lavori ── */
  var CAMPI = [['fisica', '⚛️ Fisica', '⚛️ Physics'], ['astronomia', '🔭 Astronomia', '🔭 Astronomy'], ['chimica', '🧪 Chimica', '🧪 Chemistry'], ['biochimica', '🧬 Biochimica', '🧬 Biochemistry'], ['matematica', '∑ Matematica', '∑ Mathematics']];
  function campoDi(L) { var z = L[0].sezioni[0]; return /^sastro|^snub|^ssaha|^scosmo|^solog/.test(z) ? 'astronomia' : /^sfis|^sqm|^ssch|^snucl|^stempo|^shf|^sfouc|^sdin|^srotov/.test(z) ? 'fisica' : /^smat|^sdistr|^sanimmat|^suniv/.test(z) ? 'matematica' : /^s(mm|bio|struct|aa|krebs|etc|beta|ppp|urea|gluco|gly|farm|dint|pk|med|clin|3d|macro|morb|glic|morb|buffer|voce)/.test(z) ? 'biochimica' : 'chimica'; }
  function tutti() {
    var usati = {}, o = TE.schede.map(function (x) { var L = M.voci.filter(function (m) { return schedaDi(m.id) === x; }); L.forEach(function (m) { usati[m.id] = 1; }); return { id: x.id, n: x.n, c: x.c, q: tt(x.q), x: x, L: L }; }), A = {};
    M.voci.forEach(function (m) { if (usati[m.id]) return; var a = m.autori.split(/, | \(|;/)[0]; (A[a] = A[a] || []).push(m); });
    Object.keys(A).forEach(function (a) { o.push({ id: A[a][0].id, n: A[a][0].autori.length < 60 ? A[a][0].autori : a + t(' e altri', ' et al.'), c: campoDi(A[a]), q: A[a][0].titolo, x: null, L: A[a] }); }); return o;
  }
  var ST = { c: '', q: '' };
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function elenco(div) {
    div.textContent = ''; var T = tutti(), i = el('input', { type: 'search', placeholder: t('Cerca: Boltzmann, entropia, π, DNA…', 'Search: Boltzmann, entropy, π, DNA…'), 'aria-label': t('Cerca un maestro o un argomento', 'Search a master or topic') }), f = el('div', { 'class': 'fi' }), n = el('p', { role: 'status' }), G = el('div'); i.value = ST.q; div.appendChild(i); div.appendChild(f); div.appendChild(n); div.appendChild(G);
    [['', 'Tutti', 'All']].concat(CAMPI).forEach(function (c) { var b = el('button', { type: 'button', testo: t(c[1], c[2]), 'aria-pressed': String(ST.c === c[0]), onclick: function () { ST.c = c[0]; [].forEach.call(f.children, function (z) { z.setAttribute('aria-pressed', String(z === b)); }); mostra(); } }); f.appendChild(b); });
    function mostra() { ST.q = i.value; var w = norm(i.value).split(/\s+/).filter(Boolean), R = T.filter(function (p) { if (ST.c && p.c !== ST.c) return false; if (!w.length) return true; var h = norm([p.n, p.q, p.x ? tt(p.x.t) : '', p.L.map(function (m) { return m.autori + ' ' + m.titolo + ' ' + t(m.it, m.en); }).join(' ')].join(' ')); return w.every(function (k) { return h.indexOf(k) >= 0; }); }); G.textContent = ''; n.textContent = R.length + t(' pagine', ' pages') + ' · ' + R.filter(function (p) { return p.x; }).length + t(' con la scoperta simulata qui', ' with the discovery simulated here');
      [[true, t('▶ Scoperte simulate', '▶ Simulated discoveries')], [false, t('Altri maestri', 'Other masters')]].forEach(function (k) { var L = R.filter(function (p) { return !!p.x === k[0]; }); if (!L.length) return; G.appendChild(el('h4', { testo: k[1] })); var d = el('div', { 'class': 'el' }); L.forEach(function (p) { d.appendChild(el('button', { type: 'button', 'data-id': p.id, onclick: function () { pagina(p, div); div.scrollIntoView({ block: 'start' }); } }, [p.n, el('small', { testo: p.q })])); }); G.appendChild(d); }); }
    i.addEventListener('input', mostra); mostra();
  }
  var ORA = null;
  F.sezione(ID, { titolo: ['🧠 I maestri', '🧠 The masters'], sotto: ['Le scoperte rifatte al calcolatore: Boltzmann, Schrödinger, Einstein, Maxwell, Meitner, Noether, Rubin, Krebs, Turing, Archimede e molti altri. Per ciascuno la simulazione, la teoria, le formule, un calcolo a passi e i lavori originali.', 'Discoveries redone by computer: Boltzmann, Schrödinger, Einstein, Maxwell, Meitner, Noether, Rubin, Krebs, Turing, Archimedes and many more. For each, the simulation, the theory, the formulas, a step-by-step calculation and the original papers.'],
    schede: [{ nome: ['🧠 Maestri e scoperte', '🧠 Masters and discoveries'], costruisci: function (div) { stile(); M.stile(); div.classList.add('bsiSM'); ORA = div; elenco(div); } }] });
  /** apre la pagina di un maestro (id della scheda, o di un lavoro) */
  function apri(id) { chiudiTutto(); apriSezione(ID); var n = 0; (function prova() { if (ORA && ORA.isConnected && ORA.offsetParent !== null) { var p = tutti().filter(function (z) { return z.id === id || z.L.some(function (m) { return m.id === id; }); })[0]; if (p) pagina(p, ORA); } else if (n++ < 30) setTimeout(prova, 150); })(); }

  /* ── ▶ dentro la voce di un lavoro, nelle altre sezioni ── */
  function pulsante(m, div) {
    var x = schedaDi(m.id), l = link(m.id); stile();
    if (l) div.appendChild(el('button', { type: 'button', testo: l[1] ? t('▶ Vedi la simulazione', '▶ See the simulation') : t('▶ Apri lo strumento', '▶ Open the tool'), onclick: function () { vai(l[0], l[1]); } }));
    if (x) { var c = el('div', { 'class': 'sim' }), b = el('button', { type: 'button', testo: t('▶ La scoperta simulata', '▶ The simulated discovery'), 'aria-expanded': 'false', onclick: function () { if (c.firstChild) { c.textContent = ''; b.setAttribute('aria-expanded', 'false'); } else { monta(x, c); b.setAttribute('aria-expanded', 'true'); } } }); if (!l || x.o.length) div.appendChild(b); div.appendChild(el('button', { type: 'button', testo: t('Teoria e calcolo', 'Theory and calculation'), onclick: function () { apri(x.id); } })); div.appendChild(c); }
  }
  g.BSIScopri = { teoria: function (x, div) { stile(); div.classList.add('bsiSM'); div.appendChild(el('h4', { testo: t('📖 La teoria', '📖 The theory') })); div.appendChild(el('p', null, [M.formula(tt(x.t), true)])); voce(div, tt(x.q) + '. ' + tt(x.t)); formule(x, div); calcolo(x, div); }, apri: apri, vai: vai, monta: monta, schedaDi: schedaDi, link: link, pulsante: pulsante, tutti: tutti, DI: DI, formule: formule };
})(typeof window !== 'undefined' ? window : globalThis);
