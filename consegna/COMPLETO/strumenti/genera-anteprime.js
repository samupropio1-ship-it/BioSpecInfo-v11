/* genera-anteprime.js — le fotografie delle scene vere per le schede del menu ✨ (v367)
   USO   node tools/genera-anteprime.js [id …]        (serve un server su :8899; BSI_URL_BASE per cambiarlo; playwright-core; python3 con Pillow)
   Senza id rifà tutte quelle che mancano in img/vere/. Ogni immagine è la tela della scena, ritagliata 4:3 e ridotta a 400×300. */
'use strict';
const PIL = `import sys,os
from PIL import Image, ImageStat
a,d=sys.argv[1:3]
for f in [sys.argv[3]]:
    m=Image.open(os.path.join(a,f)).convert('RGB');w,h=m.size
    if w*3>h*4: x=(w-h*4//3)//2;m=m.crop((x,0,w-x,h))
    else: y=(h-w*3//4)//2;m=m.crop((0,y,w,h-y))
    s=ImageStat.Stat(m); m.resize((400,300),Image.LANCZOS).save(os.path.join(d,f[:-4]+'.webp'),quality=74,method=6)
    if max(s.stddev)<4: print('quasi vuota:',f)`;
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/', DEST = path.join(__dirname, '..', 'img', 'vere'), PY = process.env.BSI_PYTHON || 'python3', N = +process.env.BSI_PARALLELI || 2, CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
/* certe scene hanno bisogno di arrivare al momento bello (secondi) */
const ATTESA = { 'onda-fenditure': 16, 'onda-tunnel': 4.5, titola: 8, tampone: 6, 'astro-kilonova': 9, 'astro-supernova': 9, 'astro-collision': 10, 'astro-quasar': 10, 'astro-tde': 9 };
(async () => {
  fs.mkdirSync(DEST, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ante-')), b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  let ids = process.argv.slice(2), k = 0, no = []; const apri = async () => { const p = await (await b.newContext({ viewport: { width: 480, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block' })).newPage(); await p.addInitScript(() => localStorage.setItem('bsi_guide_v3', '1')); await p.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.BSIPonteMenu, null, { timeout: 60000 }); await p.addStyleTag({ content: '.bsi3d-barra,.bsi3d-dida,.bsiPT-testa,#bsi14-fab,#bsi-spectra-fab{opacity:0!important}' }); return p; };
  const p0 = await apri(); if (!ids.length) ids = (await p0.evaluate(async () => { const r = await (await fetch('./bsi-ponte-dentro.js')).text(), M = BSIPonteMenu, tutti = new Set(M.SCALA.flatMap(s => s[2])); Object.keys(M.VERE).forEach(i => { if (r.indexOf("'" + i + "'") >= 0) tutti.add(i); }); return [...tutti].filter(M.ha); })).filter(i => !fs.existsSync(path.join(DEST, i + '.webp'))); console.log(ids.length + ' da fotografare');
  await Promise.all(Array.from({ length: N }, async (_, q) => { const p = q ? await apri() : p0; while (k < ids.length) { const id = ids[k++]; try {
    if (!await p.evaluate(i => !!BSIPonteMenu.apri(i), id)) throw Error('voce assente'); await p.waitForFunction(() => { const x = BSIPonteAstro.aperto(); return x && [...x.querySelectorAll('canvas')].some(c => c.offsetParent && c.clientHeight > 90 && c.width > 50); }, null, { timeout: 30000 }); await p.waitForTimeout(1000 * (ATTESA[id] || 5));
    const h = await p.evaluateHandle(() => { const L = [...BSIPonteAstro.aperto().querySelectorAll('canvas')].filter(c => c.offsetParent && c.clientHeight > 90), tre = c => { for (let e = c; e; e = e.parentElement) if (e._scena && e._scena.ren && e._scena.ren.domElement === c) return true; return false; }; return L.find(tre) || L[0]; }); await h.asElement().screenshot({ path: path.join(tmp, id + '.png'), timeout: 60000 }); execFileSync(PY, ['-I', '-c', PIL, tmp, DEST, id + '.png'], { stdio: 'inherit' });   /* subito: se il giro si ferma, il lavoro fatto resta */ } catch (e) { no.push(id + ': ' + e.message.split('\n')[0]); }
    await p.evaluate(() => BSIPonteMenu.chiudi()).catch(() => {}); } }));
  await b.close(); if (no.length) console.log('non riuscite:\n  ' + no.join('\n  '));
  fs.rmSync(tmp, { recursive: true });
})();
