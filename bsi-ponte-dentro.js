/* ═══════════════════════════════════════════════════════════════════════════
   bsi-ponte-dentro.js — 🌉 l'altra metà del ponte: gira DENTRO i moduli del menu ✨ (v367)
   BioSpecInfo · © Samuele Pio Provenzano

   Lab Quantistico, simulazioni.html, chimorga.html, pro.html e astro.html sono pagine in un riquadro.
   Questo file mette accanto a ogni argomento la scheda della sua scena vera (con l'anteprima
   fotografata dalla scena stessa) e ripiega il vecchio disegno piatto, che resta a disposizione con
   i suoi comandi. Se la pagina è aperta da sola, fuori dall'app, non fa nulla.

   Regola: [dove, [voci di BSIPonteMenu], ripiega?]   dove = selettore, oppure "h:2.2" = il titolo che comincia così
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var P = null; try { P = window.parent !== window && window.parent.BSIPonteMenu; } catch (e) { } if (!P) return;
  var t = P.t, D = document;
  var REGOLE = {
    lab: [['#m-orb', ['orbitali', 'nuvola', 'correnti'], 1], ['#m-hyd', ['atomo', 'bohr'], 1], ['#m-mo', ['molecolari', 'h2p'], 1], ['#m-vsepr', ['coppie'], 1], ['#m-vib', ['valli', 'vibra', 'rotovib'], 1], ['#m-ho', ['onda-oscillatore', 'stati', 'morse'], 1], ['#m-box', ['onda-scatola', 'onda-recinto'], 1], ['#m-spec', ['taratura', 'vibra', 'lauterbur', 'rotovib']], ['#m-kin', ['urti', 'arrhenius'], 1], ['#m-mb', ['boltzmann', 'maxwell'], 1], ['#m-jab', ['cuvetta', 'jablonski']], ['#m-kin2', ['michaelis', 'composte']], ['#m-tunnel', ['onda-tunnel', 'tunnel'], 1], ['#m-black', ['planck'], 1], ['#m-photo', ['foto'], 1], ['#m-dslit', ['onda-fenditure', 'fenditure', 'debroglie'], 1]],
    simulazioni: [['#sim-ph', ['specie']], ['#sim-titr', ['titola']], ['#sim-buf', ['tampone']], ['#sim-beer', ['cuvetta', 'taratura']], ['#sim-gas', ['boltzmann', 'pvt', 'clausius']], ['#sim-kin', ['urti', 'arrhenius', 'composte']]],
    pro: [['#pane-dash', ['galleria']], ['#ml-radar', ['spazio']], ['#pib-canvas', ['onda-scatola', 'onda-recinto']], ['#ho-canvas', ['onda-oscillatore', 'morse']], ['#h-canvas', ['orbitali', 'nuvola']], ['#arr-canvas', ['arrhenius', 'urti']], ['#bolt-canvas', ['boltzmann', 'maxwell', 'livelli']], ['#fd-canvas', ['fermibose']], ['#einstein-canvas', ['einstein']]],
    chimorga: [['h:1.1', ['coppie', 'molecolari']], ['h:1.3', ['specie']], ['h:2.2', ['conf-butano', 'conf-etano'], 1], ['h:2.3', ['conf-cicloesano', 'conf-metilcicloesano'], 1], ['h:2.4', ['mecc-radicalica']], ['h:3.1', ['pasteur']], ['h:4.1', ['mecc-markovnikov']], ['h:4.2', ['mecc-bromolo', 'mecc-idrogenazione', 'mecc-diidrossilazione', 'mecc-epossidazione']], ['h:5.1', ['kekule']], ['h:5.2', ['mecc-nitrazione']], ['h:5.3', ['hammett']], ['h:5.4', ['mecc-friedelcrafts']], ['h:6.1', ['mecc-sn2', 'mecc-sn1'], 1], ['h:6.4', ['mecc-e2', 'mecc-e1']], ['h:7.1', ['mecc-ossidazionealcol']], ['h:7.3', ['mecc-epossidazione']], ['h:8.1', ['mecc-idruro', 'mecc-emiacetale']], ['h:8.3', ['mecc-aldolica']], ['h:9.2', ['mecc-acilica']], ['h:10.3', ['mecc-diazonio']], ['h:11.2', ['mecc-dielsalder']], ['h:11.3', ['mecc-wittig']], ['h:12.2', ['mecc-idruro', 'mecc-idrogenazione']], ['h:13.2', ['mecc-emiacetale']], ['h:14.2', ['rese']], ['h:15.4', ['pauling', 'anfinsen']], ['h:16.1', ['betaox']], ['h:16.4', ['isoprene']], ['h:17.4', ['franklin']], ['h:Cross-coupling', ['mecc-crosscoupling', 'mecc-heck']], ['h:Riarrangiamenti', ['mecc-claisen']], ['h:21.2', ['mecc-dielsalder']], ['h:21.3', ['mecc-claisen']], ['h:22.2', ['mecc-crosscoupling']], ['h:23.1', ['mecc-radicalica']], ['h:24.2', ['vibra']], ['h:24.3', ['lauterbur']]]
  };
  var CSS = '.bsiPD{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin:12px 0}.bsiPD.solo{grid-template-columns:minmax(0,440px)}.bsiPD button{position:relative;display:block;width:100%;min-height:104px;aspect-ratio:4/3;max-height:260px;padding:0;border:1px solid rgba(0,201,183,.45);border-radius:14px;overflow:hidden;background:radial-gradient(circle at 60% 30%,#12304d,#050b14 75%);color:#fff;cursor:pointer;text-align:left}.bsiPD button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}.bsiPD img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.bsiPD span{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 9px;font:700 .86rem/1.3 system-ui,sans-serif;background:linear-gradient(transparent,rgba(2,6,12,.92) 45%);overflow-wrap:anywhere}.bsiPD b{position:absolute;top:8px;right:8px;padding:3px 9px;border-radius:999px;background:rgba(3,12,20,.72);color:#5eead4;font:700 .7rem system-ui,sans-serif}.bsiPD-v{margin:8px 0}.bsiPD-v>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:#8fd0ff;font:600 .88rem system-ui,sans-serif}.bsiPD-t{font:700 1.02rem/1.35 system-ui,sans-serif;color:#eaf2fb;margin:18px 0 2px}.bsiPD-s{font:400 .84rem/1.45 system-ui,sans-serif;color:#9fb3c8;margin:0 0 4px}@media print{.bsiPD{display:none}}';
  function el(n, c, x) { var e = D.createElement(n); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function tessera(id) {
    var b = el('button'), i = el('img'); b.type = 'button'; b.setAttribute('data-vera', id); i.alt = ''; i.loading = 'lazy'; i.src = './img/vere/' + id + '.webp'; i.onerror = function () { i.remove(); }; b.appendChild(i); b.appendChild(el('b', null, '3D')); b.appendChild(el('span', null, P.nome(id)));
    b.addEventListener('click', function () { P.apri(id); }); return b;
  }
  function gruppo(ids) { ids = ids.filter(P.ha); if (!ids.length) return null; var d = el('div', 'bsiPD' + (ids.length === 1 ? ' solo' : '')); ids.forEach(function (i) { d.appendChild(tessera(i)); }); return d; }
  /** tutte le scene, dal più piccolo al più grande */
  function galleria() { var d = el('div', 'bsiPD-g'); P.SCALA.forEach(function (s) { var x = gruppo(s[2]); if (!x) return; d.appendChild(el('div', 'bsiPD-t', t(s[0][0], s[0][1]))); d.appendChild(el('p', 'bsiPD-s', t(s[1][0], s[1][1]))); d.appendChild(x); }); return d; }
  function titolo(ini) { return [].filter.call(D.querySelectorAll('h3'), function (h) { return h.textContent.trim().indexOf(ini) === 0; })[0]; }
  function metti(r) {
    if (r[1][0] === 'galleria') { var pa = D.querySelector(r[0]); if (pa && !pa.querySelector('.bsiPD-g')) pa.appendChild(galleria()); return; }
    var h = r[0].indexOf('h:') === 0, e = h ? titolo(r[0].slice(2)) : D.querySelector(r[0]); if (!e || e._ponte) return; var c = gruppo(r[1]); if (!c) return; e._ponte = true;
    if (h) { var w = e.nextElementSibling; e.insertAdjacentElement('afterend', c); if (r[2] && w && w.classList.contains('widget')) ripiega([w], c); return; }
    if (e.tagName === 'CANVAS') { var k = e.closest('.card') || e.parentNode; k.parentNode.insertBefore(c, k); return; }
    var p = e.querySelector('.panel') || e, de = p.querySelector('.mdesc') || p.querySelector('.mtitle'); if (de && de.parentNode === p) de.insertAdjacentElement('afterend', c); else p.insertBefore(c, p.firstChild);
    if (r[2]) ripiega([].filter.call(p.children, function (x) { return x !== c && !/mtitle|mdesc/.test(x.className); }), c);
  }
  function ripiega(n, dopo) { var v = el('details', 'bsiPD-v'); v.appendChild(el('summary', null, t('📐 Il disegno piatto con i suoi comandi', '📐 The flat drawing with its controls'))); dopo.insertAdjacentElement('afterend', v); n.forEach(function (x) { v.appendChild(x); }); }
  function parti() {
    var s = el('style'); s.textContent = CSS; D.head.appendChild(s); var q = D.documentElement.getAttribute('data-modulo') || (location.pathname.match(/(\w+)\.html$/) || [])[1]; (REGOLE[q] || []).forEach(metti);
    [].forEach.call(D.querySelectorAll('[data-galleria]'), function (x) { x.appendChild(galleria()); });
  }
  window.BSIPonteDentro = { REGOLE: REGOLE, gruppo: gruppo, galleria: galleria, stile: function () { } };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', parti); else parti();
})();
