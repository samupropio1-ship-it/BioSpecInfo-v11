#!/usr/bin/env node
/* ════════════════════════════════════════════════════════════════════════════
   test_spectra_scena — 🧊 Spectra non è più una sfera: è la scena 3D dell'argomento (v362)

   1) ogni sezione ha una scena 3D che esiste; gli argomenti chiave hanno la loro;
   2) aprendo una sezione nel pallino c'è la scena, disegnata davvero;
   3) nell'area con l'assistente la scena prende il posto della sfera, che non si disegna più; resta l'argomento
      da cui si arriva; il pallino riceve la copia;
   4) una scoperta nominata chiama la sua scena, poi si torna; una forma di particelle chiesta apposta ha il suo posto;
   5) una scena sola per volta: niente resti in pagina, contesti restituiti; ferma in Risparmio;
   6) senza scheda grafica vera restano le particelle.
   La scheda grafica qui è simulata: BSI_SCENA_PIENA accende le scene lo stesso.

   USO   node tools/banchi/test_spectra_scena.js     (serve un server su :8899)
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
let ok = 0, ko = 0;
function vero(d, x, extra) { if (x) { ok++; console.log('  ✓ ' + d); } else { ko++; console.log('  ✗ ' + d + (extra != null ? '\n      avuto: ' + JSON.stringify(extra).slice(0, 900) : '')); } }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), err = [];
  async function pagina(piena) { const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (/scena dal vero|Too many active WebGL/i.test(m.text())) err.push(m.text()); }); await p.addInitScript(x => { localStorage.setItem('bsi_guide_v3', '1'); if (x) window.BSI_SCENA_PIENA = 1; const G = HTMLCanvasElement.prototype.getContext, L = window.__gl = []; HTMLCanvasElement.prototype.getContext = function (t) { const c = G.apply(this, arguments); if (c && /webgl/.test(t) && !L.includes(c)) L.push(c); return c; }; }, piena); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSISpectraScena && BSISpectraAbito.ora().k, null, { timeout: 40000 }); return p; }
  const p = await pagina(true);

  console.log('\n── Una scena per ogni sezione ──');
  const m = await p.evaluate(() => { const S = BSISpectraScena.scelte(), M = Object.keys(BSISpectraSezioni.MAPPA); return { n: M.length, senza: M.filter(x => !S[x] || !BSIVive.TRE[S[x]]), div: new Set(Object.values(S)).size, S }; });
  vero('tutte le ' + m.n + ' sezioni hanno una scena 3D che esiste', m.n >= 244 && !m.senza.length, m.senza); vero('almeno 90 scene diverse (' + m.div + ')', m.div >= 90);
  const att = { skrebs: 'krebs', sfiscaos: 'lorenz', sastrobh: 'interstellar', smatprob: 'pascal', surea: 'urea', scristalli: 'cristallo', smm: 'michaelis', shammett: 'hammett', sastrowh: 'thorne', sfisem: 'maxwell', stitr: 'titola', scroma: 'tsvet', sorbitali: 'bohr', smatbasi: 'euclide' }; vero('gli argomenti chiave hanno la loro', Object.keys(att).every(k => m.S[k] === att[k]), Object.keys(att).filter(k => m.S[k] !== att[k]).map(k => [k, m.S[k]]));

  async function va(s, id, dove) { await p.evaluate(x => goSection(x), s); await p.waitForFunction(a => { const o = BSISpectraScena.ora(); return o && o.id === a[0] && o.dove === a[1] && o.casa.classList.contains('su'); }, [id, dove], { timeout: 45000 }).catch(() => { }); await p.waitForTimeout(1500); return p.evaluate(() => { const o = BSISpectraScena.ora() || {}; window.__S = window.__S || []; if (o.S && !__S.includes(o.S)) __S.push(o.S); return { id: o.id, dove: o.dove, su: o.casa && o.casa.classList.contains('su'), n: document.querySelectorAll('.bsiSN').length, dentro: o.casa && (o.casa.closest('#bsiJV-fab') ? 'pal' : o.casa.closest('.bsiSF') ? 'fig' : ''), ti: document.getElementById('bsiJV-fab').title }; }); }
  const luce = () => p.evaluate(async () => { const o = BSISpectraScena.ora(), S = o.S, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 60; for (let i = 0; i < 6; i++) S.fotogrammi.forEach(f => f(0.05)); /* nel pallino i disegni più vicini di 45 ms si saltano: si legge la tela solo dopo un disegno avvenuto davvero */ for (let i = 0; i < 100; i++) { const n = S.ren.info.render.frame; S.disegna(); if (S.ren.info.render.frame !== n) break; await new Promise(r => setTimeout(r, 15)); } q.drawImage(S.ren.domElement, 0, 0, 60, 60); const a = q.getImageData(0, 0, 60, 60).data, k = new Set(); for (let i = 0; i < a.length; i += 4) k.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); return k.size; });

  console.log('\n── Nel pallino ──');
  const a1 = await va('skrebs', 'krebs', 'pal'), l1 = await luce(); vero('Krebs: nel pallino c\'è il ciclo in 3D, disegnato', a1.id === 'krebs' && a1.dentro === 'pal' && a1.su && l1 > 20 && /Krebs/.test(a1.ti), [a1, l1]);
  vero('non ruba tocchi e non è un secondo comando', await p.evaluate(() => { const o = BSISpectraScena.ora(), t = o.S.ren.domElement; return getComputedStyle(t).pointerEvents === 'none' && o.casa.inert && o.casa.getAttribute('aria-hidden') === 'true'; }));

  console.log('\n── Al posto della sfera ──');
  const a2 = await va('sareachim', 'krebs', 'fig'), l2 = await luce(); vero('nell\'area con l\'assistente resta l\'argomento, grande', a2.id === 'krebs' && a2.dentro === 'fig' && l2 > 20, [a2, l2]);
  const f = await p.evaluate(async () => { const F = BSISpectraFigura.figura, c = F.ren.domElement; F.box.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 2500)); const r0 = F.ren.info.render.frame; await new Promise(r => setTimeout(r, 1500)); const o = BSISpectraScena.ora(), a = o.casa.getBoundingClientRect(), b = c.getBoundingClientRect(), t = BSISpectraAbito.tela().getContext('2d').getImageData(0, 0, 132, 132).data; let n = 0; for (let i = 0; i < t.length; i += 4) n += t[i] + t[i + 1] + t[i + 2] > 60; return { op: +getComputedStyle(c).opacity, disegni: F.ren.info.render.frame - r0, largo: a.width / F.box.clientWidth, copia: n, az: a.bottom <= F.box.querySelector('.bsiSF-az').getBoundingClientRect().top + 1 }; });
  vero('la sfera non si vede e non si disegna più', f.op < 0.02 && f.disegni === 0, f); vero('la scena occupa tutto il riquadro, sopra i tasti', f.largo > 0.95 && f.az, f); vero('il pallino riceve la stessa immagine', f.copia > 500, f);

  console.log('\n── Quando parla ──');
  const q = await p.evaluate(async () => { const S = BSISpectraFigura.figura.spectra, att = async (f, n) => { for (let i = 0; i < n; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; }, o = {}; o.parla = BSISpectraScena.parla('lorenz', 4) && await att(() => BSISpectraScena.ora().id === 'lorenz' && BSISpectraScena.ora().casa.classList.contains('su'), 200); o.torna = await att(() => BSISpectraScena.ora().id === 'krebs', 300); await new Promise(r => setTimeout(r, 1200)); S.diventa('dna'); await att(() => S.formaVuole, 60); BSISpectraScena.colloca(); await new Promise(r => setTimeout(r, 1200)); o.forma = S.formaVuole; o.via = !BSISpectraScena.ora().casa.classList.contains('su') && +getComputedStyle(BSISpectraFigura.figura.ren.domElement).opacity > 0.9; S.formaVuole = null; S.aCasa(); BSISpectraScena.colloca(); await new Promise(r => setTimeout(r, 1200)); o.scena = BSISpectraScena.ora().casa.classList.contains('su'); return o; });
  vero('una scoperta nominata: Spectra diventa quella, poi torna', q.parla && q.torna, q); vero('una forma di particelle chiesta apposta: la scena le lascia il posto, poi rientra', q.forma === 'dna' && q.via && q.scena, q);

  console.log('\n── Pulita ──');
  let g0 = null; for (const x of [['smm', 'michaelis'], ['sfiscaos', 'lorenz'], ['smatprob', 'pascal'], ['surea', 'urea']]) g0 = await va(x[0], x[1], 'pal'); await p.waitForTimeout(1200);
  const c = await p.evaluate(() => ({ n: document.querySelectorAll('.bsiSN').length, vivi: __S.filter(x => !x.ren.getContext().isContextLost()).length, tutti: __S.length, fuori: document.querySelectorAll('body > div[style*="-9999px"]').length })); vero('dopo sei sezioni c\'è una scena sola e i contesti sono restituiti', g0.id === 'urea' && c.n === 1 && !c.fuori && c.vivi === 1 && c.tutti >= 5, [g0, c]);
  const r = await p.evaluate(async () => { const mm = BSIRisoluzione.modo(); BSIRisoluzione.imposta('risparmio'); await new Promise(r => setTimeout(r, 3000)); const S = BSISpectraScena.ora().S, n = S.ren.info.render.frame; await new Promise(r => setTimeout(r, 2000)); const d = S.ren.info.render.frame - n; BSIRisoluzione.imposta(mm); return d; }); vero('in Risparmio la scena del pallino è quasi ferma', r <= 40, r);
  await p.context().close(); const s = await pagina(false); await s.evaluate(() => goSection('sfiscaos')); await s.waitForFunction(() => BSISpectraAbito.ora().k === 'caos', null, { timeout: 20000 }).catch(() => { }); await s.waitForTimeout(2500); vero('senza scheda grafica vera restano le particelle', await s.evaluate(() => !BSISpectraScena.attiva() && !document.querySelector('.bsiSN') && BSISpectraAbito.ora().k === 'caos'));
  vero('nessun errore', err.length === 0, [...new Set(err)].slice(0, 5));
  await b.close(); console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' : '') + ok + ' controlli passati'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
