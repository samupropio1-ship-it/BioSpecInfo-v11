/* test_ponte_astro.js — 🌉 Astrochimica 3D PRO (menu ✨) apre le scene vere delle sezioni: una sola versione per argomento.
   USO   node tools/banchi/test_ponte_astro.js      (serve un server su :8899) */
'use strict';
const { chromium } = require('playwright-core'), BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ko = 0, ok = 0; function vero(n, v, d) { if (v) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + (d !== undefined ? '\n      trovato: ' + JSON.stringify(d) : '')); } }
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIPonteAstro && window.openAstro && window.BSISpaccato, null, { timeout: 60000 });
  const rotte = await p.evaluate(() => Object.keys(BSIPonteAstro.SCENE).filter(k => !BSIPonteAstro.ha(k) || !document.getElementById(BSIPonteAstro.SCENE[k][0]))); vero('ogni scena del ponte ha la sua scheda e la sua sezione', !rotte.length, rotte);
  await p.evaluate(() => openAstro()); await p.waitForFunction(() => { const f = document.querySelector('#bsi-astro-ov iframe'); return f && f.contentWindow && f.contentWindow.ST && f.contentWindow._cosmoVera; }, null, { timeout: 60000 });
  const f = p.frames().find(x => /astro\.html/.test(x.url())); await f.evaluate(() => ST('cosmo')); await f.waitForSelector('.cosmo-fam', { timeout: 40000 }); await p.waitForTimeout(800);
  const A = await f.evaluate(() => { const B = [...document.querySelectorAll('.cosmo-btn')], N = B.map(x => x.dataset.scene), F = _COSMO_FAM.map(x => x[2].split(' ')).flat(), vis = _COSMO_FAM.map(x => { document.querySelector('.cosmo-fam[data-fam="' + x[0] + '"]').click(); return B.filter(y => y.offsetParent).length; }); const s = document.getElementById('cosmo-search'); s.value = 'pulsar'; s.oninput(); const cerca = B.filter(y => y.offsetParent).map(y => y.dataset.scene); _cosmoFamMostra('buchi');
    return { n: N.length, senza: N.filter(x => !F.includes(x)), vuote: F.filter(x => !N.includes(x)), doppi: F.filter((x, i) => F.indexOf(x) !== i), somma: vis.reduce((a, c) => a + c, 0), cerca, alto: Math.min(...[...document.querySelectorAll('.cosmo-fam')].map(x => x.offsetHeight)), sborda: document.documentElement.scrollWidth - innerWidth }; });
  vero('ogni corpo sta in una famiglia sola (' + A.n + ')', !A.senza.length && !A.vuote.length && !A.doppi.length && A.somma === A.n, A); vero('la ricerca guarda in tutte le famiglie', A.cerca.includes('pulsar'), A.cerca); vero('i tasti delle famiglie si toccano bene e niente sborda', A.alto >= 44 && A.sborda <= 0, A);
  vero('all’apertura la scena vera è proposta, non si apre da sola', await p.evaluate(() => !BSIPonteAstro.aperto()) && await f.evaluate(() => { const c = document.getElementById('cosmo-vera'); return !!c && c.style.display === 'block'; }));
  for (const [n, sel] of [['blackhole', 'canvas'], ['pulsar', 'canvas'], ['magnetar', 'canvas'], ['dwarfplanet', 'canvas']]) {
    await f.evaluate(x => document.querySelector('.cosmo-btn[data-scene="' + x + '"]').click(), n); await p.waitForFunction(() => { const x = BSIPonteAstro.aperto(); return x && x.querySelector('canvas'); }, null, { timeout: 40000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const x = BSIPonteAstro.aperto(), c = x.querySelector('.bsiPT-corpo'), t = Math.min(...[...x.querySelectorAll('canvas')].filter(q => q.offsetParent).map(q => q.getBoundingClientRect().top)); return { avviso: /⚠/.test(c.textContent), sborda: c.scrollWidth - c.clientWidth, alto: Math.round(t), nome: x.getAttribute('aria-label') }; });
    vero(n + ' → «' + r.nome + '»: la scena si vede subito, senza avvisi né sbordi', !r.avviso && r.sborda <= 0 && r.alto < 420, r);
  }
  await p.keyboard.press('Escape'); vero('Esc chiude e il modulo resta aperto', await p.evaluate(() => !BSIPonteAstro.aperto() && document.getElementById('bsi-astro-ov').style.display !== 'none'));
  await f.evaluate(() => document.querySelector('.cosmo-btn[data-scene="universe"]').click()); await p.waitForTimeout(800); vero('un corpo senza equivalente resta nel modulo', await p.evaluate(() => !BSIPonteAstro.aperto()) && await f.evaluate(() => document.getElementById('cosmo-vera').style.display === 'none'));
  vero('nessun errore JavaScript', !err.length, err.slice(0, 3)); await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
