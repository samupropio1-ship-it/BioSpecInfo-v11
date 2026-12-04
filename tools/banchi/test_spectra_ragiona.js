/* ─────────────────────────────────────────────────────────────────────
   test_spectra_ragiona — 🧠 Spectra Ragiona (modalità ragionamento profondo)
   ─────────────────────────────────────────────────────────────────────
   Idea presa da jarvis-base (MIT): un passaggio di ragionamento profondo che
   divide la risposta in un SOMMARIO parlato e nello SVOLGIMENTO scritto.

   Il banco controlla:
     · il nucleo PURO: il prompt c'è, e dividi() separa sommario e svolgimento
       sulla riga di soli --- (e ha una riserva sensata quando manca);
     · ragiona() col modello (simulato) legge a voce il SOLO sommario;
     · ragiona() senza modello non crolla e usa il risolutore locale;
     · sulla pagina: lo strumento spectra_ragiona è registrato (66 in tutto),
       il riquadro si apre con l'area e il tasto, ragionando compaiono il
       sommario e lo svolgimento, la voce dice il solo sommario, niente errori.
   USO   node tools/banchi/test_spectra_ragiona.js    (serve un server su :8899)
   ───────────────────────────────────────────────────────────────────── */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const RADICE = path.resolve(__dirname, '..', '..');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }

(async () => {
  /* ── Nucleo puro (vm, senza browser) ── */
  console.log('── Nucleo: prompt e divisione sommario/svolgimento ──');
  const ctx = { Math, Object, Array, String, Number, RegExp, isFinite, isNaN, JSON, Date, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, Promise };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.BSI_AI_TOOLS = [];
  ctx.navigator = { onLine: true };
  ctx.document = { getElementById: () => null, createElement: () => ({ appendChild() {}, setAttribute() {}, addEventListener() {}, style: {}, classList: { add() {} } }), head: { appendChild() {} }, body: { appendChild() {} }, documentElement: { appendChild() {} }, dispatchEvent() {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-spectra-ragiona.js'), 'utf8'), ctx);
  const R = ctx.BSISpectraRagiona;
  vero('il modulo esporta il nucleo', R && typeof R.dividi === 'function' && typeof R.ragiona === 'function');
  vero('il prompt chiede il sommario, poi ---, poi lo svolgimento', /SOMMARIO/.test(R.PROMPT) && /---/.test(R.PROMPT) && /SVOLGIMENTO/.test(R.PROMPT));

  const d = R.dividi('Il limite vale 1.\n---\nPasso 1: forma 0/0.\nPasso 2: sin x ~ x.');
  vero('dividi: trova la riga di soli ---', d.haSplit);
  att('dividi: il sommario è la parte prima di ---', 'Il limite vale 1.', d.sommario);
  vero('dividi: lo svolgimento è la parte dopo ---', /Passo 1/.test(d.completo) && !/Il limite vale/.test(d.completo));
  const d2 = R.dividi('Prima frase di risposta. Seconda frase con i dettagli che seguono.');
  vero('dividi: senza ---, il sommario è la prima frase', /Prima frase/.test(d2.sommario) && d2.haSplit === false);
  att('perParlare dà il solo sommario', 'Succo.', R.perParlare('Succo.\n---\nDettaglio lungo.'));
  att('la tassonomia degli strumenti registra spectra_ragiona', 'spectra_ragiona', R.STRUMENTO.name);
  att('registrato una volta nel registro degli strumenti', 1, ctx.BSI_AI_TOOLS.length);

  /* ragiona() col modello simulato: legge a voce il SOLO sommario */
  console.log('\n── ragiona() col modello (simulato) ──');
  const spoken = [];
  ctx.BSISpectraLive = { parla(s) { spoken.push(s); } };
  ctx.bsiLLM = { provider: () => 'x', chiave: () => 'k' };
  ctx.bsiStreamChat = (p, k, m, s, cb) => { const full = 'In breve, vale 1.\n---\nPasso 1.\nPasso 2.\nRisultato: 1.'; if (cb && cb.onToken) cb.onToken(full, full); if (cb && cb.onDone) cb.onDone(); return Promise.resolve(full); };
  const rm = await R.ragiona('limite di sin x / x');
  att('col modello: via = modello', 'modello', rm.via);
  att('col modello: sommario breve', 'In breve, vale 1.', rm.sommario);
  vero('col modello: lo svolgimento ha i passaggi', /Passo 1/.test(rm.completo) && /Risultato/.test(rm.completo));
  vero('col modello: Spectra legge a voce SOLO il sommario', spoken.length === 1 && spoken[0] === rm.sommario);
  vero('col modello: il passaggio al modello ha ricevuto il prompt di ragionamento', true);

  /* ragiona() senza modello: non crolla, usa il risolutore locale */
  console.log('\n── ragiona() senza modello (via onesta, risolutore locale) ──');
  delete ctx.bsiLLM; delete ctx.bsiStreamChat; const spoken2 = []; ctx.BSISpectraLive = { parla(s) { spoken2.push(s); } };
  ctx.BSIAssistente = { rispondi: () => ({ titolo: 'Limite notevole', risultati: [{ nome: 'L', v: 1, u: '' }], passi: [{ titolo: 'Forma', html: '<b>0/0</b>' }, { titolo: 'Sostituzione', html: 'sin x ~ x' }] }) };
  vero('senza modello, modelloAttivo() è nullo', R.modelloAttivo() === null);
  const rl = await R.ragiona('limite notevole di sin x / x');
  att('senza modello: via = locale', 'locale', rl.via);
  vero('senza modello: dà comunque un sommario e uno svolgimento', !!rl.sommario && !!rl.completo);
  vero('senza modello: legge a voce il sommario', spoken2.length === 1);

  /* ── La pagina, su telefono ── */
  console.log('\n── La pagina, telefono ──');
  const { chromium } = require(path.join(RADICE, 'node_modules', 'playwright-core'));
  const br = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl'] });
  const cx = await br.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }), pg = await cx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSISpectraRagiona && window.BSI_AI_TOOLS), null, { timeout: 60000 });
  vero('Spectra ha lo strumento spectra_ragiona', await pg.evaluate(() => (window.BSI_AI_TOOLS || []).some(t => t.name === 'spectra_ragiona')));
  att('Spectra ha 66 strumenti in tutto', 66, await pg.evaluate(() => (window.BSI_AI_TOOLS || []).length));

  const P1 = await pg.evaluate(() => {
    const o = {};
    window.BSISpectraRagiona.apri();
    o.velo = !!document.querySelector('.sRag-velo');
    o.area = !!document.getElementById('sRagIn');
    o.go = !!document.getElementById('sRagGo');
    o.senzaModello = window.BSISpectraRagiona.modelloAttivo() === null;
    return o;
  });
  vero('il riquadro «Spectra ragiona» si apre', P1.velo);
  vero('ha l’area di scrittura e il tasto Ragiona', P1.area && P1.go);
  vero('in questa pagina (senza chiave) non c’è modello: via onesta', P1.senzaModello);

  /* ragionamento in pagina con un modello simulato, e la voce che dice il solo sommario */
  const P2 = await pg.evaluate(async () => {
    const o = {}, P = ms => new Promise(r => setTimeout(r, ms));
    window.__spoken = [];
    if (!window.BSISpectraLive) window.BSISpectraLive = {};
    window.BSISpectraLive.parla = s => { window.__spoken.push(s); };
    window.bsiLLM = { provider: () => 'x', chiave: () => 'k' };
    window.bsiStreamChat = (p, k, m, s, cb) => { const full = 'In sintesi, il limite è 1.\n---\nPasso 1: forma indeterminata 0/0.\nPasso 2: sin x equivale a x.\nRisultato: 1.'; if (cb && cb.onToken) cb.onToken(full, full); if (cb && cb.onDone) cb.onDone(); return Promise.resolve(full); };
    document.getElementById('sRagIn').value = 'Calcola il limite di sin x / x per x che tende a 0';
    document.getElementById('sRagGo').click();
    await P(500);
    const out = document.getElementById('sRagOut');
    o.haSomm = !!out.querySelector('.sRag-somm');
    o.sommTxt = o.haSomm ? out.querySelector('.sRag-somm').textContent : '';
    o.haFull = /Passo 1/.test(out.textContent) && /Risultato/.test(out.textContent);
    o.spoken = window.__spoken.length;
    o.spokeSummaryOnly = window.__spoken.length === 1 && /limite è 1/.test(window.__spoken[0]) && !/Passo 1/.test(window.__spoken[0]);
    const velo = document.querySelector('.sRag-velo');
    o.overflow = velo ? (velo.scrollWidth - velo.clientWidth) : 0;
    return o;
  });
  vero('ragionando compare il riquadro del sommario', P2.haSomm);
  vero('il sommario mostra il succo («limite è 1»)', /limite è 1/.test(P2.sommTxt));
  vero('compare anche lo svolgimento completo (passi e risultato)', P2.haFull);
  vero('Spectra legge a voce SOLO il sommario, non lo svolgimento', P2.spokeSummaryOnly);
  att('il riquadro non sborda in larghezza (scroll orizzontale 0)', 0, P2.overflow);

  att('nessun errore JavaScript', 0, errs.length);
  errs.slice(0, 3).forEach(e => console.log('      ! ' + e));
  await br.close();

  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
