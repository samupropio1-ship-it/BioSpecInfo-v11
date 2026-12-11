/* ═══════════════════════════════════════════════════════════════════════════
   test_nasa.js — 🛰️ Telescopio NASA 3D
   BioSpecInfo

   Prova la sezione «sastronasa»: le funzioni pure dell'ottica (limite di
   diffrazione θ = 1,22 λ/D, area di raccolta, campo profondo deterministico),
   e la pagina reale — la scena 3D si disegna anche SENZA rete (campo profondo
   locale: stelle + galassie + cupola), i controlli ci sono, la voce c'è, non
   sborda e non lancia errori JavaScript. Le immagini NASA vere si scaricano
   sul dispositivo dell'utente; nel banco (rete bloccata) deve restare il
   campo profondo, non una pagina vuota.
   ═══════════════════════════════════════════════════════════════════════════ */
const { chromium } = require('playwright-core');

const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';

let ok = 0, ko = 0;
function vero(d, c) { if (c) { ok++; console.log('  ✓ ' + d + '  → true'); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: true\n      avuto:  false'); } }
function vicino(a, b, tol) { return Math.abs(a - b) <= tol; }

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const cx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const pg = await cx.newPage(), err = [];
  pg.on('pageerror', e => err.push(e.message.slice(0, 200)));
  pg.on('console', m => {
    if (m.type() === 'error' && !/Failed to load resource|favicon|ERR_|net::|api\.nasa|images-api|wasm/.test(m.text())) err.push('console: ' + m.text().slice(0, 160));
  });
  await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => !!(window.BSIFisica && window.BSIFisica.calcolo && window.BSIFisica.calcolo.nasa), null, { timeout: 60000 });

  console.log('🛰️ Telescopio NASA 3D\n');

  /* ── l'ottica (funzioni pure) ── */
  console.log('── L\'ottica: diffrazione e raccolta ──');
  const calc = await pg.evaluate(() => {
    const N = window.BSIFisica.calcolo.nasa;
    const hst = N.risoluzioneAngolare(5.5e-7, 2.4), jwst = N.risoluzioneAngolare(2.0e-6, 6.5);
    const cp1 = N.campoProfondo(20211225), cp2 = N.campoProfondo(20211225), cp3 = N.campoProfondo(7);
    const rgbCaldo = N.bvRGB(1.6), rgbFreddo = N.bvRGB(-0.3);
    return {
      hst: hst.arcsec, jwst: jwst.arcsec,
      areaRatio: N.areaRaccolta(6.5) / N.areaRaccolta(2.4),
      guad: N.guadagnoRaccolta(6.5, 2.4),
      nStelle: cp1.stelle.length, nGal: cp1.galassie.length,
      det: JSON.stringify(cp1.stelle[0]) === JSON.stringify(cp2.stelle[0]),
      diverso: JSON.stringify(cp1.stelle[0]) !== JSON.stringify(cp3.stelle[0]),
      rgbOk: rgbCaldo.every(v => v >= 0 && v <= 1) && rgbFreddo.every(v => v >= 0 && v <= 1),
      caldoRosso: rgbCaldo[0] > rgbCaldo[2], freddoBlu: rgbFreddo[2] >= rgbFreddo[0],
      tel: N.TELESCOPI.length,
      apod: N.apodUrl('2024-01-15', 'DEMO_KEY'), ric: N.ricercaUrl('Hubble'),
      dv: N.dataValida('2024-01-15') && !N.dataValida('x')
    };
  });
  vero('Hubble (2,4 m, 550 nm) risolve ≈ 0,058″ (θ = 1,22 λ/D)', vicino(calc.hst, 0.0577, 0.002));
  vero('James Webb (6,5 m, 2 µm) risolve ≈ 0,077″', vicino(calc.jwst, 0.0774, 0.003));
  vero('l\'area di raccolta cresce come D² (6,5/2,4)² ≈ 7,3', vicino(calc.areaRatio, 7.33, 0.1) && vicino(calc.guad, 7.33, 0.1));
  vero('il campo profondo ha 1500 stelle e 90 galassie', calc.nStelle === 1500 && calc.nGal === 90);
  vero('il campo profondo è deterministico (stesso seme → stesso cielo; seme diverso → cielo diverso)', calc.det && calc.diverso);
  vero('il colore B−V è nel gamut e ha senso (stella fredda rossastra, calda bluastra)', calc.rgbOk && calc.caldoRosso && calc.freddoBlu);
  vero('quattro osservatori spaziali nel confronto', calc.tel === 4);
  vero('gli URL NASA sono costruiti bene (APOD con data e chiave, ricerca immagini)', /api\.nasa\.gov\/planetary\/apod\?api_key=DEMO_KEY/.test(calc.apod) && /date=2024-01-15/.test(calc.apod) && /images-api\.nasa\.gov\/search/.test(calc.ric) && /q=Hubble/.test(calc.ric));
  vero('la data si convalida (AAAA-MM-GG sì, spazzatura no)', calc.dv);

  /* ── la pagina: la scena 3D c'è anche senza rete ── */
  console.log('\n── La pagina, senza rete (campo profondo locale) ──');
  await pg.evaluate(() => { window.BSISpectraLive.calcolo.apriSezione('sastronasa'); });
  await pg.waitForTimeout(4500);
  const ui = await pg.evaluate(() => {
    const sec = document.getElementById('sastronasa');
    const vis = sec && getComputedStyle(sec).display !== 'none';
    const cv = sec && sec.querySelector('canvas');
    let host = null; sec.querySelectorAll('*').forEach(e => { if (e._statoNasa) host = e; });
    const scn = host && host._statoNasa, S = host && host._scenaNasa;
    let kinds = {}; if (scn && scn.radice) scn.radice.traverse(o => { kinds[o.type] = (kinds[o.type] || 0) + 1; });
    const btns = sec ? sec.querySelectorAll('.bsiFX-schede button').length : 0;
    const voce = sec ? !!Array.from(sec.querySelectorAll('button')).find(x => /legge|reads/.test(x.textContent)) : false;
    return {
      vis, hasCanvas: !!cv, cvArea: cv ? cv.width * cv.height : 0,
      sceneOk: !!(S && S.radice), stelle: scn && scn.stelle ? scn.stelle.geometry.getAttribute('position').count : 0,
      galassie: scn && scn.galassie ? scn.galassie.children.length : 0, dome: !!(scn && scn.dome),
      conImmagine: scn ? scn.conImmagine : null, btns, voce,
      sb: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  vero('la sezione si apre ed è visibile', ui.vis);
  vero('c\'è una tela 3D con area reale (' + ui.cvArea + ' px²)', ui.hasCanvas && ui.cvArea > 50000);
  vero('la scena è costruita: 1500 stelle (Points) e 90 galassie (Sprite) e la cupola', ui.sceneOk && ui.stelle === 1500 && ui.galassie === 90 && ui.dome);
  vero('senza rete resta il campo profondo (nessuna immagine caricata nel banco)', ui.conImmagine === false);
  vero('ci sono le fonti (APOD, Hubble, JWST, …) e il pulsante voce', ui.btns >= 6 && ui.voce);
  vero('non sborda', ui.sb === 0);
  vero('nessun errore JavaScript', err.length === 0);
  if (err.length) console.log('    errori: ' + err.slice(0, 5).join(' | '));

  await b.close();
  console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' controlli passati' : ok + ' controlli passati'));
  process.exit(ko ? 1 : 0);
})();
