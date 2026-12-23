/* ═══════════════════════════════════════════════════════════════════════════
   bsi-astro-nasa.js — 🛰️ Telescopio NASA 3D
   BioSpecInfo · © Samuele Pio Provenzano

   Un osservatorio 3D che porta dentro l'app le immagini dei grandi telescopi
   spaziali della NASA e le mostra come un cielo immersivo:

   · LE FONTI: la «foto astronomica del giorno» (APOD), e le gallerie di
     Hubble e del James Webb (JWST) attraverso la NASA Image and Video Library
     (images-api.nasa.gov). Le immagini si scaricano sul dispositivo
     dell'utente; quando la rete non è disponibile (o un proxy la blocca) la
     sezione NON resta vuota: mostra comunque un «campo profondo» generato in
     locale, deterministico, con stelle e galassie, così l'animazione 3D c'è
     sempre.
   · LA SCENA: le stelle del campo e le galassie (sprite luminosi con texture
     disegnata a runtime) stanno su una sfera attorno all'osservatore; quando
     arriva un'immagine reale viene applicata come cupola immersiva (sfera
     vista da dentro) o come «quadro» curvo davanti alla camera. La camera
     orbita e fa zoom.
   · L'OTTICA: il potere risolutivo di un telescopio è limitato dalla
     diffrazione, θ ≈ 1,22 λ/D: a parità di lunghezza d'onda uno specchio più
     grande vede più fine. JWST (6,5 m, infrarosso) e Hubble (2,4 m, visibile)
     sono confrontati con le formule, calcolate come funzioni pure provate dal
     banco.

   La chiave API è la DEMO_KEY pubblica della NASA (limitata ma senza
   registrazione); l'utente può metterne una propria in localStorage
   ('bsi-nasa-key'). Nessun segreto nel codice.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (globale) {
  'use strict';
  var F = globale.BSIFisica;
  if (!F) return;
  var t = F.t;
  var PI = Math.PI;

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var r = Math.imul(a ^ a >>> 15, 1 | a); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* ═══ OTTICA (funzioni pure) ═══════════════════════════════════════════ */
  /* potere risolutivo per diffrazione: θ = 1,22 λ / D (apertura circolare) */
  function risoluzioneAngolare(lambda, D) { var rad = 1.22 * lambda / D; return { rad: rad, arcsec: rad * 206264.806247 }; }
  /* area di raccolta efficace (specchio circolare, senza ostruzione) */
  function areaRaccolta(D) { return PI * D * D / 4; }
  /* guadagno in raccolta rispetto a un'apertura di riferimento */
  function guadagnoRaccolta(D, Drif) { return (D * D) / (Drif * Drif); }

  /* i grandi osservatori spaziali della NASA (dati nominali) */
  var TELESCOPI = [
    { id: 'jwst', nome: ['James Webb (JWST)', 'James Webb (JWST)'], D: 6.5, lambda: 2.0e-6, banda: ['infrarosso 0,6–28 µm', 'infrared 0.6–28 µm'], orbita: ['punto di Lagrange L2 (1,5 milioni di km)', 'Sun–Earth L2 (1.5 million km)'], anno: 2021 },
    { id: 'hubble', nome: ['Hubble (HST)', 'Hubble (HST)'], D: 2.4, lambda: 5.5e-7, banda: ['ultravioletto–visibile–vicino IR', 'ultraviolet–visible–near IR'], orbita: ['orbita terrestre bassa (~540 km)', 'low Earth orbit (~540 km)'], anno: 1990 },
    { id: 'spitzer', nome: ['Spitzer', 'Spitzer'], D: 0.85, lambda: 8.0e-6, banda: ['infrarosso 3–180 µm', 'infrared 3–180 µm'], orbita: ['orbita eliocentrica di inseguimento', 'Earth-trailing heliocentric orbit'], anno: 2003 },
    { id: 'chandra', nome: ['Chandra (raggi X)', 'Chandra (X-ray)'], D: 1.2, lambda: 1.0e-9, banda: ['raggi X 0,1–10 keV', 'X-ray 0.1–10 keV'], orbita: ['orbita ellittica molto alta', 'high elliptical orbit'], anno: 1999 }
  ];

  /* B − V → colore RGB approssimato (stelle) */
  function bvRGB(bv) {
    bv = clamp(bv, -0.4, 2.0);
    var r, g, b;
    if (bv < 0.0) { r = 0.6 + 0.4 * (bv + 0.4) / 0.4; g = 0.7 + 0.3 * (bv + 0.4) / 0.4; b = 1.0; }
    else if (bv < 0.4) { r = 0.85 + 0.15 * bv / 0.4; g = 0.9 + 0.1 * bv / 0.4; b = 1.0; }
    else if (bv < 1.0) { r = 1.0; g = 1.0 - 0.15 * (bv - 0.4) / 0.6; b = 1.0 - 0.45 * (bv - 0.4) / 0.6; }
    else { r = 1.0; g = 0.8 - 0.3 * (bv - 1.0) / 1.0; b = 0.55 - 0.35 * (bv - 1.0) / 1.0; }
    return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1)];
  }

  /* un «campo profondo» deterministico: stelle + galassie su un guscio sferico */
  function puntoSulGuscio(rnd, rMin, rMax) {
    var u = rnd() * 2 - 1, th = rnd() * 2 * PI, s = Math.sqrt(1 - u * u);
    var r = rMin + (rMax - rMin) * Math.cbrt(rnd());
    return [r * s * Math.cos(th), r * s * Math.sin(th), r * u];
  }
  function campoProfondo(seed) {
    var rnd = mulberry32((seed | 0) || 20211225);
    var stelle = [], galassie = [];
    var i;
    for (i = 0; i < 1500; i++) {
      var p = puntoSulGuscio(rnd, 600, 900);
      var bv = -0.3 + rnd() * 2.2, mag = rnd() * rnd();
      stelle.push({ x: p[0], y: p[1], z: p[2], bv: bv, dim: 1 + 5 * (1 - mag) });
    }
    var tipi = ['spirale', 'ellittica', 'irregolare'];
    for (i = 0; i < 90; i++) {
      var q = puntoSulGuscio(rnd, 250, 820);
      var z = 0.2 + rnd() * 6.5;                 /* redshift: più lontano = più rosso */
      var tono = clamp(0.55 - z * 0.05, 0.1, 0.6);
      galassie.push({
        x: q[0], y: q[1], z: q[2],
        raggio: 8 + rnd() * 34, incl: rnd() * PI, rot: rnd() * 2 * PI,
        tipo: tipi[(rnd() * tipi.length) | 0], red: z,
        colore: [clamp(0.8 + z * 0.03, 0, 1), tono + 0.15, clamp(0.9 - z * 0.12, 0.2, 1)]
      });
    }
    return { stelle: stelle, galassie: galassie };
  }

  /* costruttori di URL (puri) */
  function chiaveNasa() { try { return (globale.localStorage && localStorage.getItem('bsi-nasa-key')) || 'DEMO_KEY'; } catch (e) { return 'DEMO_KEY'; } }
  function dataValida(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || ''); }
  function apodUrl(data, chiave) {
    chiave = chiave || chiaveNasa();
    var u = 'https://api.nasa.gov/planetary/apod?api_key=' + encodeURIComponent(chiave) + '&thumbs=true';
    if (dataValida(data)) u += '&date=' + data;
    return u;
  }
  function ricercaUrl(query, anno) {
    var u = 'https://images-api.nasa.gov/search?media_type=image&q=' + encodeURIComponent(query || '');
    if (anno) u += '&year_start=' + anno;
    return u;
  }

  F.calcolo.nasa = {
    risoluzioneAngolare: risoluzioneAngolare, areaRaccolta: areaRaccolta, guadagnoRaccolta: guadagnoRaccolta,
    bvRGB: bvRGB, campoProfondo: campoProfondo, apodUrl: apodUrl, ricercaUrl: ricercaUrl, dataValida: dataValida,
    TELESCOPI: TELESCOPI
  };

  /* ═══ GRAFICA ══════════════════════════════════════════════════════════ */
  function L3() { return globale.BSILab3D; }
  function oggi() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* texture morbida (disco luminoso) per stelle e galassie */
  function texBagliore(T, tinta) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, tinta || 'rgba(230,240,255,0.9)');
    g.addColorStop(0.6, 'rgba(120,160,255,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    var tex = new T.CanvasTexture(cv); tex.needsUpdate = true; return tex;
  }

  function costruisciScena(pan, S, destra, stato) {
    var T = globale.THREE;
    var radice = new T.Group(); S.aggiungi ? S.aggiungi(radice) : S.radice.add(radice);
    stato.radice = radice;

    /* campo profondo: stelle come Points */
    var cp = campoProfondo(stato.seed);
    var geo = new T.BufferGeometry(), pos = [], col = [], dim = [];
    cp.stelle.forEach(function (s) {
      pos.push(s.x, s.y, s.z); var rgb = bvRGB(s.bv); col.push(rgb[0], rgb[1], rgb[2]); dim.push(s.dim);
    });
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    var matS = new T.PointsMaterial({ size: 4, vertexColors: true, map: texBagliore(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true });
    var punti = new T.Points(geo, matS); radice.add(punti); stato.stelle = punti;

    /* galassie: sprite luminosi colorati */
    var gruppoGal = new T.Group(); radice.add(gruppoGal);
    cp.galassie.forEach(function (gx) {
      var tinta = 'rgba(' + Math.round(gx.colore[0] * 255) + ',' + Math.round(gx.colore[1] * 255) + ',' + Math.round(gx.colore[2] * 255) + ',0.95)';
      var m = new T.SpriteMaterial({ map: texBagliore(T, tinta), color: new T.Color(gx.colore[0], gx.colore[1], gx.colore[2]), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      var sp = new T.Sprite(m); sp.position.set(gx.x, gx.y, gx.z); sp.scale.set(gx.raggio, gx.raggio * (gx.tipo === 'ellittica' ? 0.8 : 0.55), 1);
      gruppoGal.add(sp);
    });
    stato.galassie = gruppoGal;

    /* cupola immersiva (vuota finché non arriva un'immagine) */
    var domeGeo = new T.SphereGeometry(950, 48, 32); domeGeo.rotateX(PI / 2);
    var domeMat = new T.MeshBasicMaterial({ color: 0x0a1428, side: T.BackSide, transparent: true, opacity: 0 });
    var dome = new T.Mesh(domeGeo, domeMat); radice.add(dome); stato.dome = dome; stato.domeMat = domeMat;

    if (S.cam) { S.cam.far = 4000; S.cam.updateProjectionMatrix(); }
    S.ren && S.ren.setClearColor(0x01030a, 1);

    S.ogniFotogramma(function (dt) {
      if (stato.morto) return false;
      if (!stato.pausa) { radice.rotation.z += dt * 0.012; punti.rotation.z += dt * 0.003; }
      return true;
    });
    S.avvia && S.avvia();
  }

  function applicaImmagine(stato, url) {
    var T = globale.THREE; if (!T || !stato.dome) return;
    var loader = new T.TextureLoader(); loader.setCrossOrigin('anonymous');
    loader.load(url, function (tex) {
      if (stato.morto) return;
      if (tex.colorSpace !== undefined && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      tex.wrapS = T.RepeatWrapping; tex.repeat.x = -1;
      stato.domeMat.map = tex; stato.domeMat.opacity = 1; stato.domeMat.color.set(0xffffff); stato.domeMat.needsUpdate = true;
      stato.conImmagine = true;
      if (stato.galassie) stato.galassie.visible = false;
      stato.S && stato.S.avvia && stato.S.avvia();
    }, undefined, function () { /* immagine non raggiungibile: resta il campo profondo */ });
  }

  function tornaAlCampo(stato) {
    if (!stato.domeMat) return;
    stato.domeMat.opacity = 0; stato.domeMat.map = null; stato.domeMat.needsUpdate = true;
    stato.conImmagine = false; if (stato.galassie) stato.galassie.visible = true;
    stato.S && stato.S.avvia && stato.S.avvia();
  }

  /* recupero di un'immagine reale (con fallback silenzioso) */
  function caricaApod(stato, data, mostra) {
    try {
      fetch(apodUrl(data)).then(function (r) { return r.json(); }).then(function (j) {
        if (stato.morto || !j) return;
        var url = j.hdurl || j.url || (j.thumbnail_url);
        if (j.media_type === 'video') url = j.thumbnail_url || null;
        mostra({ titolo: j.title, data: j.date, testo: j.explanation, credito: j.copyright || 'NASA/APOD', url: url });
        if (url) applicaImmagine(stato, url);
      }).catch(function () { mostra(null); });
    } catch (e) { mostra(null); }
  }
  function caricaGalleria(stato, query, mostra) {
    try {
      fetch(ricercaUrl(query)).then(function (r) { return r.json(); }).then(function (j) {
        if (stato.morto) return;
        var items = (j && j.collection && j.collection.items) || [];
        if (!items.length) { mostra(null); return; }
        var it = items[(Math.random() * Math.min(items.length, 40)) | 0] || items[0];
        var d = (it.data && it.data[0]) || {}, link = (it.links && it.links[0] && it.links[0].href) || null;
        mostra({ titolo: d.title, data: (d.date_created || '').slice(0, 10), testo: d.description, credito: d.center || 'NASA', url: link });
        if (link) applicaImmagine(stato, link);
      }).catch(function () { mostra(null); });
    } catch (e) { mostra(null); }
  }

  /* ═══ la scheda ════════════════════════════════════════════════════════ */
  function schedaOsservatorio(div) {
    var griglia = F.el('div', { 'class': 'bsiFX-griglia' }), pan = F.el('div', { 'class': 'bsiFX-pannello' }), destra = F.el('div');
    griglia.appendChild(pan); griglia.appendChild(destra); div.appendChild(griglia);
    var lab = L3();
    if (!lab) { pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', testo: t('Serve il Laboratorio 3D (bsi-lab3d.js).', 'The 3D Laboratory (bsi-lab3d.js) is required.') })); return; }

    var stato = { seed: 20211225, pausa: false, morto: false, conImmagine: false };

    /* intestazione + fonti */
    pan.appendChild(F.el('div', { 'class': 'bsiFX-nota', html: t(
      'Osservatorio 3D con le immagini dei telescopi spaziali della NASA. Scegli una fonte: le immagini si scaricano sul tuo dispositivo; senza rete resta il <b>campo profondo</b> generato in locale, sempre animato.',
      '3D observatory with imagery from NASA\'s space telescopes. Pick a source: images download on your device; with no network the locally generated <b>deep field</b> stays, always animated.') }));

    var info = F.el('div', { 'class': 'bsiFX-nota', style: 'min-height:48px', testo: t('Pronto. Campo profondo locale in mostra.', 'Ready. Showing the local deep field.') });

    function mostraInfo(d) {
      if (!d) { info.innerHTML = '<b>' + t('Immagine non raggiungibile ora', 'Image not reachable right now') + '</b> — ' + t('resta il campo profondo locale. Riprova quando c\'è rete; la chiave dimostrativa della NASA ha un numero limitato di richieste.', 'the local deep field stays. Retry when online; NASA\'s demo key allows a limited number of requests.'); stato.ultimaLettura = ''; return; }
      var testo = (d.testo || '').trim();
      info.innerHTML = '<b>' + (d.titolo || '—') + '</b>' + (d.data ? ' · <span style="color:#8fb3d9">' + d.data + '</span>' : '') +
        '<div style="margin-top:5px;font-size:.82rem;line-height:1.45">' + (testo.length > 320 ? testo.slice(0, 320) + '…' : testo) + '</div>' +
        '<div style="margin-top:4px;font-size:.74rem;color:#7fa6cc">© ' + (d.credito || 'NASA') + '</div>';
      stato.ultimaLettura = (d.titolo || '') + '. ' + testo;
    }

    var FONTI = [
      { id: 'apod', nm: ['🌌 Foto del giorno (APOD)', '🌌 Picture of the day (APOD)'], vai: function () { caricaApod(stato, '', mostraInfo); } },
      { id: 'apoddata', nm: ['📅 APOD per data…', '📅 APOD by date…'], data: true },
      { id: 'hubble', nm: ['🔭 Hubble', '🔭 Hubble'], vai: function () { caricaGalleria(stato, 'Hubble deep field galaxy', mostraInfo); } },
      { id: 'jwst', nm: ['🛰️ James Webb (JWST)', '🛰️ James Webb (JWST)'], vai: function () { caricaGalleria(stato, 'James Webb Space Telescope', mostraInfo); } },
      { id: 'nebulose', nm: ['☁️ Nebulose', '☁️ Nebulae'], vai: function () { caricaGalleria(stato, 'nebula', mostraInfo); } },
      { id: 'campo', nm: ['✨ Campo profondo (locale)', '✨ Deep field (local)'], vai: function () { tornaAlCampo(stato); mostraInfo({ titolo: t('Campo profondo locale', 'Local deep field'), testo: t('Stelle e galassie generate in locale, sempre disponibili e animate in 3D.', 'Locally generated stars and galaxies, always available and animated in 3D.'), credito: 'BioSpecInfo' }); } }
    ];

    var barra = F.el('div', { 'class': 'bsiFX-schede', role: 'group', 'aria-label': t('Fonti NASA', 'NASA sources') });
    var dataInp = F.el('input', { type: 'date', value: oggi(), 'aria-label': t('Data APOD', 'APOD date'), style: 'min-height:40px;border-radius:9px;border:1px solid #2a8fbf;background:#031621;color:#e8fbff;padding:4px 8px;font:500 .85rem system-ui;display:none' });
    FONTI.forEach(function (f) {
      var b = F.el('button', { type: 'button', testo: F.tt(f.nm) });
      b.addEventListener('click', function () {
        [].forEach.call(barra.children, function (x) { x.setAttribute && x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        dataInp.style.display = f.data ? '' : 'none';
        if (f.data) { info.textContent = t('Scegli una data e premi Invio.', 'Pick a date and press Enter.'); }
        else if (f.vai) { info.textContent = t('Carico…', 'Loading…'); f.vai(); }
      });
      barra.appendChild(b);
    });
    dataInp.addEventListener('change', function () { if (dataValida(dataInp.value)) { info.textContent = t('Carico…', 'Loading…'); caricaApod(stato, dataInp.value, mostraInfo); } });
    pan.appendChild(barra); pan.appendChild(dataInp);

    /* controlli 3D + voce */
    var com = F.el('div', { 'class': 'bsiFX-anim', role: 'group', 'aria-label': t('Controlli 3D', '3D controls') });
    var bP = F.el('button', { type: 'button', testo: '❚❚', 'aria-label': t('Pausa', 'Pause') });
    bP.addEventListener('click', function () { stato.pausa = !stato.pausa; bP.textContent = stato.pausa ? '▶' : '❚❚'; stato.S && stato.S.avvia && stato.S.avvia(); });
    com.appendChild(bP);
    var bVoce = F.el('button', { type: 'button', testo: t('🔊 Spectra legge', '🔊 Spectra reads') });
    bVoce.addEventListener('click', function () {
      var testo = stato.ultimaLettura || t('Campo profondo locale: stelle e galassie generate dall\'app.', 'Local deep field: stars and galaxies generated by the app.');
      try { if (globale.BSISpectraVoce && globale.BSISpectraVoce.parla) { globale.BSISpectraVoce.parla(testo); return; } } catch (e) { }
      try { if (globale.speechSynthesis) { globale.speechSynthesis.cancel(); var u = new globale.SpeechSynthesisUtterance(testo); u.lang = t('it-IT', 'en-GB'); globale.speechSynthesis.speak(u); } } catch (e) { }
    });
    com.appendChild(bVoce);
    pan.appendChild(com);
    pan.appendChild(info);

    /* tabella dell'ottica */
    var tab = F.el('div', { 'class': 'bsiFX-nota', style: 'margin-top:8px' });
    var righe = TELESCOPI.map(function (tel) {
      var r = risoluzioneAngolare(tel.lambda, tel.D);
      return '<tr><td style="padding:2px 8px 2px 0;font-weight:700">' + F.tt(tel.nome) + '</td><td style="padding:2px 8px;color:#8fb3d9">' + tel.D.toFixed(1) + ' m</td><td style="padding:2px 8px;color:#8fb3d9">' + F.tt(tel.banda) + '</td><td style="padding:2px 0;color:#7fe7ff">' + (tel.id === 'chandra' ? t('≈ 0,5″ (limite degli specchi, non della diffrazione)', '≈ 0.5″ (limited by the mirrors, not by diffraction)') : r.arcsec.toFixed(3) + '″') + '</td></tr>';
    }).join('');
    tab.innerHTML = '<b>' + t('Potere risolutivo (θ ≈ 1,22 λ/D)', 'Resolving power (θ ≈ 1.22 λ/D)') + '</b><table style="margin-top:4px;border-collapse:collapse;font-size:.8rem"><tr style="color:#9fb3c8"><td></td><td style="padding:0 8px">' + t('specchio', 'mirror') + '</td><td style="padding:0 8px">' + t('banda', 'band') + '</td><td>' + t('risoluzione', 'resolution') + '</td></tr>' + righe + '</table>';
    pan.appendChild(tab);

    /* la scena */
    var attesa = F.el('div', { 'class': 'bsiFX-nota', testo: t('Caricamento del motore 3D…', 'Loading the 3D engine…') }); destra.appendChild(attesa);
    lab.stile();
    lab.caricaThree().then(function () {
      if (stato.morto) return;
      attesa.remove();
      var S = new lab.Scena(destra, 0.62); stato.S = S; div._scenaNasa = S; div._statoNasa = stato;
      costruisciScena(pan, S, destra, stato);
      /* avvio: prova APOD, ma il campo profondo è già lì */
      barra.firstChild && barra.firstChild.setAttribute('aria-pressed', 'true');
      caricaApod(stato, '', mostraInfo);
    }).catch(function (e) { attesa.textContent = '⚠ ' + e.message; });

    div._fermaNasa = function () { stato.morto = true; if (stato.S && stato.S.pulisci) stato.S.pulisci(); };
  }

  F.sezione('sastronasa', {
    titolo: ['🛰️ Telescopio NASA 3D', '🛰️ NASA Telescope 3D'],
    sotto: [
      'Un osservatorio immersivo con le immagini di Hubble, del James Webb e la foto astronomica del giorno (APOD) della NASA, mostrate come cielo 3D. Senza rete resta un campo profondo generato in locale, sempre animato; in basso il confronto del potere risolutivo dei grandi telescopi spaziali (θ ≈ 1,22 λ/D).',
      'An immersive observatory with imagery from Hubble, James Webb and NASA\'s Astronomy Picture of the Day (APOD), shown as a 3D sky. With no network a locally generated deep field stays, always animated; below, the resolving-power comparison of the great space telescopes (θ ≈ 1.22 λ/D).'
    ],
    schede: [{ nome: ['🛰️ Osservatorio', '🛰️ Observatory'], costruisci: schedaOsservatorio }]
  });

})(window);
