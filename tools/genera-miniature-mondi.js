/* node tools/genera-miniature-mondi.js [indirizzo] — l'atlante delle miniature della scheda «Mondi dal vero»
   (textures/mondi/miniature.webp): ogni mondo reso dallo stesso motore dell'app, griglia 6×6, 112 pixel l'uno. */
const { chromium } = require('playwright-core'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage(); await p.goto((process.argv[2] || 'http://127.0.0.1:8901/') + 'index.html', { waitUntil: 'load' }); await p.waitForFunction(() => window.BSIMondiScheda && window.BSILab3D);
  const u = await p.evaluate(async () => {
    await BSILab3D.caricaThree(); const T = THREE, N = 112, c = document.createElement('canvas'); c.width = c.height = N * 6; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(N * 2, N * 2); r.setClearColor(0, 0);
    for (let i = 0; i < BSIMondiScheda.L.length; i++) {
      const x = BSIMondiScheda.L[i], s = new T.Scene(), k = new T.PerspectiveCamera(30, 1, 0.1, 100), l = new T.DirectionalLight(0xffffff, 1.6), G = BSIMondiScheda.corpo(T, x); k.up.set(0, 0, 1); s.add(G); s.add(l); l.position.set(10, -8, 3); const d = x[0] === 'saturno' ? 9.2 : x[0] === 'sole' ? 5 : 4.35; k.position.set(d, 0, d * 0.2); k.lookAt(0, 0, 0); if (x[0] === 'saturno') G.rotation.x = 0.35;
      if (G.sfera) { G.sfera.rotation.z = -x[6] * Math.PI / 180; const t0 = performance.now(); while (!G.sfera.material.userData.pronto && performance.now() - t0 < 8000) await new Promise(o => setTimeout(o, 40)); } await new Promise(o => setTimeout(o, /luna|terra|saturno/.test(x[0]) ? 900 : 120));
      r.render(s, k); q.drawImage(r.domElement, (i % 6) * N, Math.floor(i / 6) * N, N, N);
    }
    return c.toDataURL('image/webp', 0.86);
  });
  const f = path.join(__dirname, '../textures/mondi/miniature.webp'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(fs.statSync(f).size, 'byte'); await b.close();
})();
