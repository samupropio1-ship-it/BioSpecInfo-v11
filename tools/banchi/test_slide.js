#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_slide — slide di ogni sezione, slide personali (PDF, .pptx) e lettore di grafia

   PERCHE' QUESTO BANCO ESISTE
   Le slide si devono APRIRE, non solo leggere: qui si apre davvero un .pptx con
   forme, tabella, immagine ritagliata e un grafico (che non si disegna e va
   dichiarato), e un PDF. Il lettore di grafia si prova su una pagina storta e in
   ombra di cui si conoscono angolo e righe; il modello è simulato: niente esce.

   USO   node tools/banchi/test_slide.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const path = require('path');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      trovato: ' + v); } }
function vero(d, c) { att(d, true, !!c); }
/* un PDF di due pagine: la prima con testo, la seconda solo grafica */
function pdf() {
  const O = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R 4 0 R]/Count 2>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 300]/Contents 5 0 R/Resources<</Font<</F 7 0 R>>>>>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 300]/Contents 6 0 R/Resources<<>>>>'];
  [['BT /F 24 Tf 40 200 Td (Legge di Fick) Tj 0 -40 Td (Il flusso segue il gradiente.) Tj ET'], ['0 0 1 rg 100 80 200 120 re f']].forEach(s => O.push('<</Length ' + s[0].length + '>>stream\n' + s[0] + '\nendstream')); O.push('<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
  let t = '%PDF-1.4\n'; const p = O.map((o, i) => { const k = t.length; t += (i + 1) + ' 0 obj' + o + 'endobj\n'; return k; }), x = t.length; t += 'xref\n0 ' + (O.length + 1) + '\n0000000000 65535 f \n' + p.map(k => String(k).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer<</Size ' + (O.length + 1) + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF'; return Buffer.from(t, 'latin1');
}
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true })).newPage(), errs = [], fuori = []; pg.setDefaultTimeout(30000); pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} });
  const apriPagina = async () => { await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await pg.waitForFunction(() => !!(window.BSISlide && window.BSIGrafia && window.BSIPptx && window.BSIMaestri && window.BSITeoria && window.BSISpectraLive), null, { timeout: 90000 }); };
  await apriPagina();

  console.log('── Le slide di ogni sezione ──');
  const M = await pg.evaluate(() => { const T = Object.keys(BSITeoriaDati), m = []; let tot = 0; T.forEach(id => { const S = BSISlide.mazzo(id), x = BSITeoriaDati[id]; tot += S.length; if (S.length < 8) m.push(id + ' solo ' + S.length); const tutto = S.map(s => (s.righe || []).join(' ') + (s.formule || []).map(f => f[0]).join(' ')).join(' ').replace(/\s+/g, ''); x.paragrafi.forEach(p => { if (!tutto.includes(p.testo.replace(/\s+/g, ''))) m.push(id + ' perde «' + p.titolo + '»'); }); x.formule.forEach(f => { if (!tutto.includes(f[0].replace(/\s+/g, ''))) m.push(id + ' perde ' + f[0]); }); S.forEach(s => { if ((s.righe || []).length > 3 && s.tipo !== 'fonti' && s.tipo !== 'titolo' && s.tipo !== 'esercizio') m.push(id + ' troppe righe'); }); }); return { n: T.length, tot, m: m.slice(0, 8).join('; '), f: BSISlide.frasi('Il valore è 3.5 kJ. Vedi J. Bell e cfr. Fig. 2. Poi basta! Fine').join('|') }; });
  att('presentazioni complete, nessun paragrafo o formula persi (' + M.n + ' sezioni, ' + M.tot + ' diapositive)', '', M.m); att('le frasi non si spezzano su iniziali e decimali', 'Il valore è 3.5 kJ.|Vedi J. Bell e cfr. Fig. 2.|Poi basta!|Fine', M.f);
  await pg.evaluate(() => BSISpectraLive.calcolo.apriSezione('sastrobh')); await pg.waitForSelector('#sastrobh .bsiTE-avvia'); await pg.waitForSelector('#sastrobh .bsiDP-avvia'); await pg.click('#sastrobh .bsiTE-avvia'); await pg.waitForSelector('#bsiDP .dia');
  vero('aprendo la teoria si aprono anche le slide', await pg.evaluate(() => !!document.getElementById('bsiTE') && BSISlide.aperto().id === 'sastrobh'));
  await pg.click('#bsiDP footer button >> nth=1'); await pg.waitForTimeout(500); vero('la seconda mostra il disegno vivo della sezione', await pg.evaluate(() => !!document.querySelector('#bsiDP canvas.specchio')));
  await pg.keyboard.press('ArrowRight'); att('si avanza anche con la freccia', 2, await pg.evaluate(() => BSISlide.aperto().i)); vero('sul telefono non sborda e il pulsante ✨ non copre', await pg.evaluate(() => { const p = document.querySelector('#bsiDP .palco'), f = document.getElementById('bsi14-fab'); return p.scrollWidth <= p.clientWidth + 1 && (!f || getComputedStyle(f).clipPath === 'inset(50%)'); }));
  await pg.evaluate(() => { window.__detto = []; BSISpectraVoce.parla = s => { window.__detto.push(s); return new Promise(r => setTimeout(r, 400)); }; BSISpectraVoce.ferma = () => {}; }); const i0 = await pg.evaluate(() => BSISlide.aperto().i); await pg.click('#bsiDP footer button >> nth=2'); await pg.waitForFunction(i => BSISlide.aperto().i > i, i0, { timeout: 15000 });
  vero('la voce legge, evidenzia e gira pagina da sola', await pg.evaluate(() => window.__detto.length >= 3 && BSISlide.aperto().suona)); await pg.keyboard.press('Escape'); vero('Esc chiude le slide e lascia il testo', await pg.evaluate(() => !BSISlide.aperto() && !!document.getElementById('bsiTE')));
  await pg.evaluate(() => { BSITeoria.chiudi(); localStorage.setItem('bsi_slide_auto', '0'); BSITeoria.apri('smm'); }); await pg.waitForTimeout(200); vero('disattivate, la teoria si apre da sola', await pg.evaluate(() => !BSISlide.aperto())); await pg.evaluate(() => { BSITeoria.chiudi(); localStorage.removeItem('bsi_slide_auto'); });

  console.log('\n── Le slide personali ──');
  await pg.evaluate(() => BSISlide.apri('smm', { mie: true })); await pg.setInputFiles('#bsiDP input[type=file]', path.join(__dirname, 'dati', 'prova.pptx')); await pg.waitForSelector('#bsiDP .foglio');
  att('.pptx: quattro diapositive', 4, await pg.evaluate(() => BSISlide.aperto().n)); const vai = async n => { await pg.click('#bsiDP footer button >> nth=1'); await pg.waitForFunction(k => BSISlide.aperto().i === k, n); await pg.waitForTimeout(500); };
  await vai(1); att('testo, pedice e colore', 'true,sub,rgb(200, 0, 0)', await pg.evaluate(() => { const S = [...document.querySelectorAll('#bsiDP .foglio span')], due = S.find(s => s.textContent === '2'), r = S.find(s => s.textContent === 'Rosso grassetto'); return [document.querySelector('#bsiDP .foglio').textContent.includes('Punti chiave'), due.style.verticalAlign, getComputedStyle(r).color].join(); }));
  await vai(2); att('sfondo, tabella 3×3, due immagini, forme', '9,2,true', await pg.evaluate(() => { const f = document.querySelector('#bsiDP .foglio'); return [f.querySelectorAll('td').length, [...f.querySelectorAll('img')].filter(i => i.naturalWidth === 400).length, f.querySelectorAll('svg').length >= 3].join(); }));
  await vai(3); vero('il grafico non si disegna, e lo dice', /1 grafico/.test(await pg.textContent('#bsiDP .avv')));
  await pg.waitForTimeout(300); await apriPagina(); await pg.evaluate(() => BSISlide.apri('smm')); await pg.waitForSelector('#bsiDP .foglio'); att('dopo aver ricaricato l\'app si riapre alla pagina lasciata', 3, await pg.evaluate(() => BSISlide.aperto().i));
  await pg.click('#bsiDP header button >> nth=1'); await pg.setInputFiles('#bsiDP input[type=file]', { name: 'lezione.pdf', mimeType: 'application/pdf', buffer: pdf() }); await pg.waitForSelector('#bsiDP .foglio canvas'); att('PDF: due pagine', 2, await pg.evaluate(() => BSISlide.aperto().n));
  await pg.evaluate(() => { window.__detto = []; BSISpectraVoce.parla = s => { window.__detto.push(s); return new Promise(r => setTimeout(r, 400)); }; BSISpectraVoce.ferma = () => {}; }); await pg.click('#bsiDP footer button >> nth=2'); await pg.waitForFunction(() => /immagine/.test(document.querySelector('#bsiDP .avv').textContent), null, { timeout: 15000 });
  att('legge la pagina col testo e avvisa su quella che è un\'immagine', 'true,1', await pg.evaluate(() => [window.__detto.join(' ').includes('Il flusso segue il gradiente'), BSISlide.aperto().i].join()));
  await pg.click('#bsiDP header button >> nth=1'); await pg.setInputFiles('#bsiDP input[type=file]', { name: 'vecchia.ppt', mimeType: 'application/vnd.ms-powerpoint', buffer: Buffer.from('x') }); await pg.waitForFunction(() => /non si apre qui/.test(document.querySelector('#bsiDP .lista [role=status]').textContent)); vero('un .ppt vecchio: spiega che cosa fare', true);
  await pg.setInputFiles('#bsiDP input[type=file]', { name: 'rotto.pptx', mimeType: '', buffer: Buffer.from('non sono uno zip') }); await pg.waitForFunction(() => /Non sono riuscito/.test(document.querySelector('#bsiDP .avv').textContent)); vero('un file rotto non blocca il visore', true); await pg.evaluate(() => BSISlide.chiudi());

  console.log('\n── Il lettore di grafia ──');
  const foto = gradi => pg.evaluate(g => { const c = document.createElement('canvas'); c.width = 1100; c.height = 1500; const q = c.getContext('2d'); q.fillStyle = '#f4f1e6'; q.fillRect(0, 0, 1100, 1500); q.save(); q.translate(550, 750); q.rotate(g * Math.PI / 180); q.translate(-550, -750); q.strokeStyle = '#c4ccd8'; for (let i = 0; i < 22; i++) { q.beginPath(); q.moveTo(-100, 160 + i * 60); q.lineTo(1200, 160 + i * 60); q.stroke(); } q.fillStyle = '#26304a'; q.font = 'italic 40px serif'; for (let i = 0; i < 10; i++) q.fillText('riga numero ' + (i + 1) + ' degli appunti', 120, 150 + i * 120); q.restore(); const o = q.createLinearGradient(0, 0, 1100, 1500); o.addColorStop(0, 'rgba(0,0,0,.55)'); o.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = o; q.fillRect(0, 0, 1100, 1500); window.__foto = c; const r = BSIGrafia.prepara(c), d = r.tela.getContext('2d').getImageData(0, 0, 200, 60).data; let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i]; return [r.gradi, r.righe, m / d.length * 4]; }, gradi);
  for (const g of [0, 3, -2.5]) { const r = await foto(g); vero('pagina storta di ' + g + '°: angolo ' + r[0] + '°, righe ' + r[1] + ', carta tornata chiara (' + r[2].toFixed(0) + ')', Math.abs(r[0] - g) <= 0.3 && r[1] === 10 && r[2] > 235); }
  const Q = await pg.evaluate(() => { const c = BSIGrafia.confronta('Km cresce molto\nVmax resta', 'Km cresce poco\nVmax resta'), u = BSIGrafia.confronta('a b', 'a b'); localStorage.removeItem(BSIGrafia.CHIAVE); const n = BSIGrafia.impara('il subslrato lega il sito e poi reagisce', 'il substrato lega il sito e poi reagisce'); return [c.testo.replace('\n', '/'), c.dubbi, c.accordo.toFixed(2), u.dubbi, n, JSON.stringify(BSIGrafia.mano()), /subslrato → substrato/.test(BSIGrafia.sistema())].join(' # '); });
  att('due letture a confronto; correzione imparata', 'Km cresce ⟦molto?⟧/Vmax resta # 1 # 0.80 # 0 # 1 # [["subslrato","substrato"]] # true', Q);
  await foto(2); await pg.evaluate(() => { window.__chiamate = []; window.bsiLLM = { provider: () => 'prova', chiave: () => 'finta' }; window.bsiStreamChat = (p, k, m, s, cb) => { window.__chiamate.push([p, m[0].files[0].mime, m[0].files[0].data.length > 5000, /Non completare a senso/.test(s)].join()); const t = window.__chiamate.length === 1 ? 'riga numero 1\nriga ⟦numero?⟧ 2\n[?]' : 'riga numero 1\nriga numera 2\n[?]'; cb.onToken(t, t); return Promise.resolve(t); }; BSIGrafia.apri({ immagine: window.__foto, nome: 'prova' }); }); await pg.waitForSelector('#bsiGR .foto canvas');
  att('finché non si preme «Leggi» non parte niente', 0, await pg.evaluate(() => window.__chiamate.length)); await pg.click('#bsiGR button.forte'); await pg.waitForFunction(() => /Trascritte/.test(document.querySelector('#bsiGR [role=status]').textContent));
  att('una sola immagine, con la regola di non inventare', 'prova,image/jpeg,true,true', await pg.evaluate(() => window.__chiamate.join('|'))); vero('avvisa se mancano righe (3 su 10)', /Potrebbe mancare/.test(await pg.textContent('#bsiGR [role=status]'))); att('i punti dubbi sono elencati', 2, await pg.$$eval('#bsiGR .dub button', x => x.length));
  await pg.click('#bsiGR >> text=Rileggi e confronta'); await pg.waitForFunction(() => /Accordo/.test(document.querySelector('#bsiGR [role=status]').textContent)); vero('la seconda lettura segna il disaccordo', await pg.evaluate(() => /⟦/.test(document.querySelector('#bsiGR textarea').value)));
  await pg.fill('#bsiGR textarea', 'riga numero 1\nriga numero 2\nriga numero 3'); await pg.click('#bsiGR >> text=Conserva'); await pg.waitForFunction(() => /Conservato/.test(document.querySelector('#bsiGR [role=status]').textContent)); att('la trascrizione resta sul dispositivo', 'riga numero 1\nriga numero 2\nriga numero 3', await pg.evaluate(() => BSISlide.archivio.elenco('note').then(a => a[0].testo)));
  await pg.evaluate(() => { window.bsiLLM = { provider: () => '', chiave: () => '' }; BSIGrafia.apri({ immagine: window.__foto }); }); await pg.waitForSelector('#bsiGR .foto canvas'); vero('senza modello lo dice e lascia scrivere a mano', await pg.evaluate(() => /serve un modello/.test(document.querySelector('#bsiGR').textContent) && !document.querySelector('#bsiGR button.forte') && !!document.querySelector('#bsiGR textarea')));
  vero('non sborda sul telefono', await pg.evaluate(() => document.querySelector('#bsiGR').scrollWidth <= innerWidth + 1)); await pg.evaluate(() => BSIGrafia.chiudi());
  att('«cancella i dati» toglie anche slide e trascrizioni', 0, await pg.evaluate(async () => { window.bsiCancellaDati(['app']); await new Promise(r => setTimeout(r, 800)); return (await BSISlide.archivio.elenco('file')).length + (await BSISlide.archivio.elenco('note')).length + BSIGrafia.mano().length; }));
  att('nessun errore JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
