/* ═══════════════════════════════════════════════════════════════════════════
   test_barra — la barra in basso e «Cerca e vai» (v376)

   Richiesta dell'autore: l'app apriva lenta i pulsanti in basso a destra, e
   quei pulsanti non erano intuitivi. Si controlla che la barra ci sia PRIMA
   del resto, che un tocco anticipato non vada perso, che niente si copra, e
   che la ricerca trovi le cose anche con un refuso.

   USO   node tools/banchi/test_barra.js      (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core'), BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
let ok = 0, ko = 0; const vero = (n, c, d) => { if (c) { ok++; console.log('  ✓ ' + n); } else { ko++; console.log('  ✗ ' + n + '  → ' + JSON.stringify(d)); } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] }), errs = [];
  const nuova = async o => { const p = await (await b.newContext(Object.assign({ serviceWorkers: 'block' }, o))).newPage(); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); return p; };
  const tel = { viewport: { width: 411, height: 890 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, p = await nuova(tel);

  console.log('── Subito ──'); let libera; const freno = new Promise(r => { libera = r; }); await p.route(/bsi-barra\.js|bsi-materie\.js/, async r => { await freno; await r.continue(); });
  await p.goto(BASE + 'index.html', { waitUntil: 'commit' }); await p.waitForSelector('#bsi-barra button[data-v=cerca]');
  const presto = await p.evaluate(() => { const B = document.getElementById('bsi-barra'), r = B.getBoundingClientRect(); return { nomi: [...B.querySelectorAll('span')].map(x => x.textContent).join(), basso: Math.round(innerHeight - r.bottom), moduli: !!window.BSIBarra }; });
  vero('la barra si vede prima che l’app sia carica, con i nomi', presto.nomi === 'Fisica,Matematica,Spectra,Cerca,Strumenti' && presto.basso === 0 && !presto.moduli, presto);
  await p.tap('#bsi-barra [data-v=cerca]'); vero('un tocco anticipato si ricorda e lo dice', await p.evaluate(() => window.BSIBarraCoda === 'cerca' && document.querySelector('#bsi-barra .attesa').dataset.v === 'cerca')); libera();
  await p.waitForSelector('#bsiCV input', { timeout: 60000 }); vero('e parte da solo appena pronto', await p.evaluate(() => !document.querySelector('#bsi-barra .attesa') && document.activeElement.matches('#bsiCV input')));

  console.log('── Cerca e vai ──'); await p.waitForFunction(() => window.BSITeoriaDati && BSIBarra.indice().length > 600);
  const primi = (q, n) => p.evaluate(([q, n]) => BSIBarra.cerca(q).slice(0, n || 1).map(v => v.id + (v.scheda ? '|' : '')), [q, n || 1]);
  for (const [q, id] of [['buchi neri', 'sastrobh'], ['bucchi neri', 'sastrobh'], ['galassie', 'sastrogal'], ['galasie', 'sastrogal'], ['titolazione', 'stitolazione'], ['BUCHI  neri!', 'sastrobh']]) { const r = await primi(q); vero('«' + q + '» → ' + id, r[0] === id || (id === 'stitolazione' && /titol/i.test(r[0] + await p.evaluate(x => document.querySelector('[data-s="' + x + '"]').textContent, r[0]))), r); }
  vero('trova anche le schede dentro le sezioni', (await primi('sfera di bloch'))[0].endsWith('|')); const te = await p.evaluate(() => BSIBarra.teoria('dna').map(v => v.nome + v.sotto)); vero('«dna» non è il nome di una sezione: si trova nella teoria', te.length > 0 && /DNA|Nucleotidi/.test(te.join()), te);
  vero('una parola senza senso non trova nulla', (await p.evaluate(() => BSIBarra.cerca('zzqqxx').length + BSIBarra.teoria('zzqqxx').length)) === 0);
  await p.fill('#bsiCV input', 'bucchi neri'); await p.waitForFunction(() => /Buchi neri/.test(document.querySelector('#bsiCV .r b').textContent)); await p.tap('#bsiCV .r .s'); await p.keyboard.press('Tab'); await p.focus('#bsiCV input'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('#sastrobh.on')); vero('Invio apre la sezione e chiude la finestra', await p.evaluate(() => !BSIBarra.aperta()));
  await p.evaluate(() => BSIBarra.apri()); const L = await p.evaluate(() => [...document.querySelectorAll('#bsiCV h3')].slice(0, 2).map(h => h.textContent + ':' + h.nextSibling.querySelector('b').textContent)); vero('alla riapertura: la preferita e l’ultima aperta', /^Preferite:.*Buchi neri/.test(L[0]) && /^Ultime aperte:.*Buchi neri/.test(L[1]), L);
  vero('tasti alti almeno 44 px', await p.evaluate(() => [...document.querySelectorAll('#bsiCV button,#bsiCV input,#bsi-barra button')].every(e => !e.offsetParent && getComputedStyle(e).position !== 'fixed' ? true : e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44)));
  vero('niente sborda dallo schermo', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.keyboard.press('Escape'); vero('Esc la chiude', await p.evaluate(() => !BSIBarra.aperta()));

  console.log('── La barra pronta ──'); await p.waitForFunction(() => BSIBarra.pronti(), null, { timeout: 60000 }); await p.evaluate(() => { scrollTo(0, 0); BSIMargine.metti(false); }); await p.waitForTimeout(600);
  const posti = await p.evaluate(() => { const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, T = [...document.querySelectorAll('.bsi-mat-fab'), document.getElementById('bsiJV-fab'), document.querySelector('#bsi-barra [data-v=cerca]'), document.getElementById('bsi14-fab')]; return T.map(e => { const q = c(e), su = document.elementFromPoint(q[0], q[1]); return { x: Math.round(q[0]), tocca: su === e || e.contains(su) }; }); });
  vero('cinque posti, da sinistra a destra, e ognuno riceve il suo tocco', posti.length === 5 && posti.every((x, i) => x.tocca && (!i || x.x > posti[i - 1].x + 50)), posti);
  const m0 = await p.evaluate(() => BSIMaterie.corrente()); await p.tap('.bsi-mat-fab[data-materia=matematica]'); await p.waitForFunction(() => BSIMaterie.corrente() === 'matematica'); vero('un tocco cambia materia', m0 !== 'matematica');
  await p.tap('#bsi14-fab'); vero('Strumenti apre gli strumenti', await p.waitForSelector('#bsi14-sheet.open', { timeout: 5000 }).then(() => 1, () => 0)); await p.evaluate(() => document.getElementById('bsi14-close').click());
  await p.evaluate(() => { const i = document.createElement('input'); i.id = 'prova'; document.getElementById('main').prepend(i); i.focus(); }); await p.waitForTimeout(500); vero('mentre si scrive la barra scende e lascia posto alla tastiera', await p.evaluate(() => document.getElementById('bsi-barra').getBoundingClientRect().top >= innerHeight)); await p.evaluate(() => { document.activeElement.blur(); document.getElementById('prova').remove(); });

  console.log('── Computer, in inglese ──'); const d = await nuova({ viewport: { width: 1280, height: 800 } }); await d.addInitScript(() => localStorage.setItem('bsi-lingua', 'en')); await d.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' }); await d.waitForFunction(() => window.BSIBarra && BSIBarra.pronti(), null, { timeout: 60000 }); await d.waitForTimeout(600);
  const q = await d.evaluate(() => { const r = document.getElementById('bsi-barra').getBoundingClientRect(); return { l: Math.round(r.width), centro: Math.abs(r.left + r.width / 2 - document.documentElement.clientWidth / 2) < 2, nomi: [...document.querySelectorAll('#bsi-barra span')].slice(3).map(x => x.textContent).join() }; }); vero('barra al centro, larga 560 px, in inglese', q.l === 560 && q.centro && q.nomi === 'Search,Tools', q);
  await d.keyboard.press('Control+k'); vero('Ctrl+K apre la ricerca', await d.evaluate(() => BSIBarra.aperta())); await d.keyboard.type('black hole'); await d.keyboard.press('ArrowDown'); await d.keyboard.press('ArrowUp'); await d.keyboard.press('Enter'); vero('«black hole» + Invio apre i buchi neri', await d.waitForFunction(() => document.querySelector('#sastrobh.on'), null, { timeout: 8000 }).then(() => 1, () => 0));
  /* chi cerca in inglese prima che i nomi siano tradotti: l'elenco si aggiorna da sé e l'Invio dato a vuoto vale */
  const u = await nuova({ viewport: { width: 1280, height: 800 } }); await u.addInitScript(() => localStorage.setItem('bsi-lingua', 'en')); await u.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' }); await u.waitForFunction(() => window.BSIBarra && BSIBarra.pronti() && window.BSIFisica, null, { timeout: 60000 }); await u.evaluate(() => BSIBarra.apri()); await u.keyboard.type('black hole'); await u.keyboard.press('Enter'); vero('cercare subito, appena aperta l’app, funziona lo stesso', await u.waitForFunction(() => document.querySelector('#sastrobh.on') && !BSIBarra.aperta(), null, { timeout: 12000 }).then(() => 1, () => 0));
  vero('nessun errore di pagina', !errs.length, errs.slice(0, 3)); await b.close(); console.log((ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
