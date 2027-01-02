/* Il service worker nelle tre condizioni che contano:
   rete a posto, rete assente, rete PESSIMA (il caso piu' frequente e finora
   il peggio gestito), piu' il comportamento quando esce una versione nuova. */
const { chromium } = require('playwright-core');
const CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  let ok = 0, ko = 0;
  const att = (d, a, v) => {
    if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); }
    else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); }
  };

  /* waitForFunction non aspetta le condizioni asincrone (una promessa vale «vero»): qui si chiede davvero, ogni 200 ms */
  const finche = async (pag, f, x, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 60000)) { if (await pag.evaluate(f, x).catch(() => false)) return true; await new Promise(r => setTimeout(r, 200)); } throw new Error('attesa scaduta'); };
  // ── 1. il worker si installa e mette in cache ──
  console.log('\n1) Installazione e precarico');
  const ctx = await b.newContext();           // qui il SW deve girare davvero
  const pg = await ctx.newPage();
  const err = [];
  pg.on('pageerror', e => err.push(e.message));
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 60000 });
  await pg.evaluate(() => navigator.serviceWorker.ready);
  await finche(pg, async () => { const n = (await caches.keys()).find(x => /^bsi-v/.test(x)); return !!(n && await (await caches.open(n)).match('./__impronte')); });
  const cache = await pg.evaluate(async () => {
    const nomi = await caches.keys();
    const c = await caches.open(nomi.find(n => /^bsi-v/.test(n)));
    const k = await c.keys();
    return { nomi, quanti: k.length };
  });
  const versioni = cache.nomi.filter(n => /^bsi-v/.test(n));
  att('una sola cache di versione, quella corrente (più quella dei file aperti su richiesta)', '1,0', [versioni.length, cache.nomi.filter(n => n !== 'bsi-media' && !/^bsi-v/.test(n)).length].join());
  att('il nome e\' quello della versione', true, /^bsi-v\d+$/.test(versioni[0]));
  console.log('    · cache: ' + versioni[0] + ' con ' + cache.quanti + ' voci');
  att('il precarico ha messo dentro le pagine', true, cache.quanti > 20);
  att('nessun errore JS', 0, err.length);

  // ── 2. offline: la app deve aprirsi lo stesso ──
  console.log('\n2) Offline completo');
  await ctx.setOffline(true);
  const pg2 = await ctx.newPage();
  const err2 = [];
  pg2.on('pageerror', e => err2.push(e.message));
  const t0 = Date.now();
  await pg2.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 60000 });
  const tOff = Date.now() - t0;
  const vivo = await pg2.evaluate(() => ({
    nodi: document.body.getElementsByTagName('*').length,
    titolo: document.title
  }));
  att('la app si apre senza rete', true, vivo.nodi > 100);
  console.log('    · ' + vivo.nodi + ' nodi in ' + tOff + ' ms — "' + vivo.titolo.slice(0, 40) + '"');
  att('nessun errore JS offline', 0, err2.length);
  err2.slice(0, 3).forEach(e => console.log('     ! ' + e.slice(0, 150)));
  await pg2.close();
  await ctx.setOffline(false);

  // ── 3. RETE PESSIMA: il caso che prima bloccava tutto ──
  console.log('\n3) Rete pessima (risposte a 20 secondi)');
  const pg3 = await ctx.newPage();
  const err3 = [];
  pg3.on('pageerror', e => err3.push(e.message));
  // Non "offline": la richiesta parte e resta appesa, come con una tacca.
  // A livello di CONTESTO, altrimenti le richieste del service worker
  // passerebbero indisturbate e la rete non sarebbe lenta per nessuno.
  let colpi3 = 0;
  await ctx.route('**/*', async r => {
    colpi3++;
    await new Promise(res => setTimeout(res, 20000));
    // Alla fine della sezione qualche gestore sta ancora dormendo: quando si
    // sveglia la rotta e' gia' stata tolta, e abortirla farebbe cadere tutto
    // il banco per un dettaglio che non riguarda l'app.
    try { await r.abort('timedout'); } catch (e) {}
  });
  const t1 = Date.now();
  let apertaInTempo = true;
  try {
    await pg3.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 15000 });
  } catch (e) { apertaInTempo = false; }
  const tLenta = Date.now() - t1;
  const vivo3 = apertaInTempo
    ? await pg3.evaluate(() => document.body.getElementsByTagName('*').length) : 0;
  console.log('    · caricata in ' + tLenta + ' ms con ' + vivo3 + ' nodi — rete bloccata ' + colpi3 + ' volte');
  att('nessun file della versione installata ha aspettato la rete', true, tLenta < 9000);
  att('non si aspettano i 20 secondi della rete', true, tLenta < 14000);
  att('la app viene servita dalla cache', true, vivo3 > 100);
  att('nessun errore JS', 0, err3.length);
  err3.slice(0, 3).forEach(e => console.log('     ! ' + e.slice(0, 150)));
  await pg3.close();
  await ctx.unroute('**/*');

  /* (v376) I file della versione installata vengono dalla memoria, senza chiedere niente alla rete: prima ogni avvio
     ne richiedeva oltre trecento. Gli altri (texture, modelli) danno subito la copia e si rinfrescano dietro. */
  console.log('\n3-bis) Prima la memoria, misurata sul singolo fetch');
  const pg3b = await ctx.newPage();
  await pg3b.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 60000 });
  await pg3b.evaluate(() => navigator.serviceWorker.ready);
  att('la pagina e\' davvero governata dal service worker', true, await pg3b.evaluate(() => !!navigator.serviceWorker.controller));
  const prendi = u => pg3b.evaluate(async u => { const t = performance.now(), r = await fetch(u, { cache: 'no-store' }); return { st: r.status, byte: (await r.arrayBuffer()).byteLength, ms: Math.round(performance.now() - t) }; }, u);
  const FUORI = './textures/CREDITS.md'; await prendi(FUORI); await pg3b.waitForTimeout(800);
  let colpi = 0, colpiFuori = 0;
  await ctx.route(/three\.min\.js|CREDITS\.md/, async r => { if (/CREDITS/.test(r.request().url())) colpiFuori++; else colpi++; await new Promise(res => setTimeout(res, 20000)); try { await r.abort('timedout'); } catch (e) {} });
  const gara = await prendi('./three.min.js'), fuori = await prendi(FUORI); await pg3b.waitForTimeout(300);
  console.log('    · file della versione in ' + gara.ms + ' ms, file su richiesta in ' + fuori.ms + ' ms');
  att('un file della versione arriva subito, senza toccare la rete (stato, rete)', '200,0', [gara.st, colpi].join());
  att('in meno di un secondo e mezzo, ed e\' il file vero', 'true,true', [gara.ms < 1500, gara.byte > 1000].join());
  att('un file aperto su richiesta: subito la copia, e la rete e\' stata interrogata', '200,true,true', [fuori.st, fuori.ms < 1500, colpiFuori > 0].join());
  await ctx.unroute(/three\.min\.js|CREDITS\.md/); await pg3b.close();

  console.log('\n3-ter) Aggiornamento leggero');
  const { spawnSync } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), RAD = path.join(__dirname, '..', '..');
  att('le impronte in sw.js sono quelle dei file', 0, spawnSync(process.execPath, [path.join(RAD, 'tools', 'genera-impronte.js'), '--verifica']).status);
  { /* un sito in miniatura che pubblica due versioni: fra l'una e l'altra cambia un file solo */
    const sw0 = fs.readFileSync(path.join(RAD, 'sw.js'), 'utf8'), chiesti = []; let v = 1;
    const F = { '/index.html': () => '<!doctype html><title>x</title><script>navigator.serviceWorker.register("./sw.js")</scr' + 'ipt>', '/a.js': () => 'var a=' + v, '/b.js': () => 'var b=0' };
    const sw = () => sw0.replace(/var CACHE = '[^']+'/, "var CACHE = 'bsi-v" + v + "'").replace(/var PRECACHE = \[[\s\S]*?\];/, "var PRECACHE = ['./index.html','./a.js','./b.js'];").replace(/\/\*IMPRONTE\*\/[\s\S]*?\/\*FINE\*\//, 'var IMPRONTE = {"./index.html":"h","./a.js":"a' + v + '","./b.js":"b"};');
    const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; chiesti.push(u); const f = u === '/sw.js' ? sw : F[u]; r.writeHead(f ? 200 : 404, { 'Content-Type': u.endsWith('.html') ? 'text/html' : 'application/javascript', 'Cache-Control': 'no-store' }); r.end(f ? f() : ''); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const U = 'http://127.0.0.1:' + srv.address().port + '/', cx = await b.newContext(), q = await cx.newPage(), pronta = n => finche(q, async n => { const k = await caches.keys(); return k.length === 1 && k[0] === 'bsi-v' + n && !!(await (await caches.open(k[0])).match('./__impronte')); }, n, 20000);
    await q.goto(U + 'index.html'); await pronta(1); v = 2; chiesti.length = 0; await q.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update()); await pronta(2);
    att('dalla rete solo il file cambiato', '/a.js', chiesti.filter(x => x !== '/sw.js').join()); att('e la versione nuova e\' completa e giusta', 'var a=2|var b=0', await q.evaluate(async () => [await (await fetch('./a.js')).text(), await (await fetch('./b.js')).text()].join('|'))); await cx.close(); srv.close(); }

  // ── 4. nuova versione mentre si sta lavorando ──
  console.log('\n4) Nuova versione: NON deve buttare via il lavoro aperto');
  const pg4 = await ctx.newPage();
  const err4 = [];
  pg4.on('pageerror', e => err4.push(e.message));
  await pg4.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 60000 });
  await pg4.waitForTimeout(2500);
  /* location.reload non si puo' sostituire nelle versioni recenti di Chrome:
     il primo tentativo di questo banco ci ha provato e ha ricaricato per
     davvero, distruggendo il contesto a meta' misura. Si osserva invece la
     ricarica dall'esterno, con un segnale piantato sulla pagina: se dopo la
     chiamata il segnale non c'e' piu', la pagina si e' ricaricata. */
  const segna = () => pg4.evaluate(() => { window.__segnale = 'vivo'; });
  const sopravvissuto = () => pg4.evaluate(() => window.__segnale === 'vivo');

  // caso B per primo: la pagina resta viva e si puo' continuare a misurare.
  console.log('   B) con del lavoro aperto');
  await segna();
  const soloB = await pg4.evaluate(async () => {
    // una nota lunga a meta', come quando si sta studiando
    const ta = document.createElement('textarea');
    ta.id = '__nota';
    ta.value = 'appunti importanti che non voglio assolutamente perdere per un aggiornamento';
    document.body.appendChild(ta);
    window._bsiAggiornamentoPronto();
    await new Promise(r => setTimeout(r, 1600));
    const bar = document.getElementById('bsi-agg-bar');
    return {
      barra: !!bar,
      testoBarra: bar ? bar.textContent.slice(0, 60) : '',
      haBottoni: bar ? bar.querySelectorAll('button').length : 0,
      notaIntatta: ta.value.length
    };
  });
  att('col lavoro aperto NON si ricarica di nascosto', true, await sopravvissuto());
  att('mostra invece la barra di aggiornamento', true, soloB.barra);
  att('con "Aggiorna ora" e "Più tardi"', 2, soloB.haBottoni);
  // conta i caratteri veri invece di un numero scritto a mano (sbagliato al
  // primo colpo: 76, non 74 — il banco deve misurare, non ricordare)
  att('e la nota e\' ancora li\', intatta', true, soloB.notaIntatta > 70);
  console.log('    · barra: ' + soloB.testoBarra);

  // caso A: pagina pulita → deve ricaricarsi da sola, senza chiedere niente
  console.log('   A) senza niente in corso');
  await pg4.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 60000 });
  await pg4.waitForTimeout(2500);
  await segna();
  const barraSubito = await pg4.evaluate(() => {
    window._bsiAggiornamentoPronto();
    return !!document.getElementById('bsi-agg-bar');
  });
  await pg4.waitForTimeout(2500);
  att('senza lavoro aperto si ricarica da sola', false, await sopravvissuto());
  att('e non disturba con nessuna barra', false, barraSubito);
  att('nessun errore JS', 0, err4.length);
  err4.slice(0, 3).forEach(e => console.log('     ! ' + e.slice(0, 150)));

  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' passati');
  process.exit(ko ? 1 : 0);
})();
