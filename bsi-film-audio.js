/* ═══════════════════════════════════════════════════════════════════════════
   bsi-film-audio.js — 🔊 il suono dei film (v356)
   BioSpecInfo · © Samuele Pio Provenzano

   Il film di bsi-film.js nasceva muto. Qui si prepara la colonna sonora, tutta sul
   dispositivo e prima di girare:
   · musica: composta qui, nota per nota, a partire dal titolo (lo stesso titolo dà
     sempre la stessa musica). Nessun brano di altri;
   · commento: un testo scritto da chi gira, letto dalla voce dell'app — ElevenLabs se
     è configurata, altrimenti la voce integrata che funziona senza rete — con i
     sottotitoli a tempo; mentre la voce parla la musica si abbassa;
   · un file audio di chi gira.
   Poi si codifica: AAC dove il dispositivo lo sa fare; su Safari senza codificatore
   ALAC non compresso, che i dispositivi Apple leggono; altrove Opus.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var B = g.BSIFilm; if (!B || !B.K) return;
  var K = B.K, HZ = 48000, OAC = g.OfflineAudioContext || g.webkitOfflineAudioContext;
  function en() { try { return !!(g.BSILingue && g.BSILingue.corrente && g.BSILingue.corrente() === 'en'); } catch (e) { return false; } }
  function caso(s) { var a = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var r = Math.imul(a ^ a >>> 15, 1 | a); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function decodifica(ab) { var c = new OAC(2, 1, HZ); return new Promise(function (ok, ko) { var p = c.decodeAudioData(ab, ok, ko); if (p && p.catch) p.catch(ko); }); }

  /* ═══ la musica ═══
     quattro accordi che si danno il cambio ogni 4 s, un basso e campanelle sulla scala pentatonica, in un riverbero fatto di rumore che si spegne */
  var GIRI = [[[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, -2, 3], [-2, 2, 5, 10]], [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], [[0, 5, 7, 12], [-2, 3, 5, 10], [-4, 3, 7, 8], [-5, 2, 5, 7]], [[0, 7, 14, 16], [-3, 4, 7, 12], [2, 5, 9, 12], [-5, 2, 7, 11]]];
  K.note = function (durata, seme) {
    var r = caso(seme || 'BioSpecInfo'), G = GIRI[Math.floor(r() * 4)], base = 48 + Math.floor(r() * 7), P = [0, 3, 7, 10, 12, 15, 19].map(function (x) { return G[0].indexOf(4) >= 0 || G[0].indexOf(16) >= 0 ? { 3: 4, 10: 9, 15: 16 }[x] || x : x; }), o = [], t, i;
    for (t = 0, i = 0; t < durata; t += 4, i++) { var a = G[i % 4]; a.forEach(function (n, j) { o.push({ s: 'tappeto', t: t, d: 4, n: base + n + 12, p: j / 1.5 - 1 }); }); o.push({ s: 'basso', t: t, d: 4, n: base + a[0] - 12, p: 0 }); }
    for (t = 1; t < durata - 2; t += 0.5) if (r() < 0.42) o.push({ s: 'campana', t: t, d: 2.4, n: base + 24 + P[Math.floor(r() * P.length)], p: r() * 1.4 - 0.7, v: 0.4 + 0.6 * r() }); return o;
  };
  K.musica = function (durata, seme) {
    var c = new OAC(2, Math.ceil(durata * HZ), HZ), u = c.createGain(), se = c.createGain(), ba = c.createGain(), co = c.createConvolver(), r = caso('eco' + seme), L = Math.round(2.6 * HZ), im = c.createBuffer(2, L, HZ), k, i;
    for (k = 0; k < 2; k++) { var d = im.getChannelData(k); for (i = 0; i < L; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / L, 2.8); } co.buffer = im; se.gain.value = 0.8; ba.gain.value = 0.55; u.connect(se); se.connect(c.destination); u.connect(co); co.connect(ba); ba.connect(c.destination);
    K.note(durata, seme).forEach(function (n) {
      var f = 440 * Math.pow(2, (n.n - 69) / 12), v = c.createGain(), pa = c.createStereoPanner ? c.createStereoPanner() : null, e = v.gain; if (pa) { pa.pan.value = Math.max(-1, Math.min(1, n.p)); v.connect(pa); pa.connect(u); } else v.connect(u);
      function osc(tipo, hz, dest, fine) { var o = c.createOscillator(); o.type = tipo; o.frequency.value = hz; o.connect(dest); o.start(n.t); o.stop(fine); return o; }
      e.setValueAtTime(0, n.t);
      if (n.s === 'tappeto') { var fi = c.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.setValueAtTime(500, n.t); fi.frequency.linearRampToValueAtTime(1300, n.t + 2.2); fi.frequency.linearRampToValueAtTime(500, n.t + 5.6); fi.connect(v); e.linearRampToValueAtTime(0.05, n.t + 1.3); e.setValueAtTime(0.05, n.t + 3.6); e.linearRampToValueAtTime(0, n.t + 5.8); osc('triangle', f * 1.0015, fi, n.t + 6); osc('sawtooth', f * 0.9985, fi, n.t + 6); }
      else if (n.s === 'basso') { e.linearRampToValueAtTime(0.12, n.t + 0.5); e.setValueAtTime(0.12, n.t + 3.4); e.linearRampToValueAtTime(0, n.t + 4.4); osc('sine', f, v, n.t + 4.6); }
      else { e.linearRampToValueAtTime(0.07 * n.v, n.t + 0.012); e.exponentialRampToValueAtTime(0.0002, n.t + n.d); osc('sine', f, v, n.t + n.d + 0.1); var w = c.createGain(); w.gain.setValueAtTime(0.35, n.t); w.gain.exponentialRampToValueAtTime(0.001, n.t + 0.7); w.connect(v); osc('sine', f * 2.756, w, n.t + 1); }
    }); return c.startRendering();
  };

  /* ═══ la voce ═══ */
  K.frasi = function (x) { var o = []; (String(x || '').replace(/\s+/g, ' ').trim().match(/[^.!?…;]+(?:[.!?…;]+(?=\s|$)|[.!?…;](?=\S)|$)/g) || []).forEach(function (f) { var u = o.length - 1; if (u >= 0 && (/\d[.]$/.test(o[u]) && /^\d/.test(f) || o[u].length < 12)) o[u] += f; else o.push(f); }); return o.map(function (s) { return s.trim(); }).filter(Boolean); };
  function el() { var E = g.BSISpectraElevenLabs; try { return E && E.attiva && E.attiva() ? E.voce() : null; } catch (e) { return null; } }
  K.voceNome = function () { return el() ? 'ElevenLabs' : ''; };
  /** legge le frasi → [{testo, buf}]. ElevenLabs se c'è e risponde, altrimenti la voce integrata */
  K.voce = function (testo) {
    var F = K.frasi(testo), li = en() ? 'en' : 'it', V = el(), Vo = g.BSISpectraVoce, I = g.BSISpectraTTSIntegrata; function dire(s) { return Vo && Vo.pronunciabile ? Vo.pronunciabile(s, li) : s; } function intero(p) { return F.reduce(function (c, s) { return c.then(function (o) { return p(dire(s)).then(decodifica).then(function (b) { o.push({ testo: s, buf: b }); return o; }); }); }, Promise.resolve([])); }
    function integrata() { if (!I) return Promise.reject(new Error('voce')); return I.prepara(li).then(function (v) { return intero(function (s) { var w = g.meSpeak.speak(s, { rawdata: 'array', voice: v.id, speed: 152, pitch: 46, amplitude: 100, variant: 'm3' }); if (!w || !w.length) return Promise.reject(new Error('voce')); return Promise.resolve(new Uint8Array(w).buffer); }); }); }
    if (!F.length) return Promise.resolve([]); return V ? intero(function (s) { return V._sintetizza(s, { opz: {} }, new AbortController().signal); }).catch(integrata) : integrata();
  };

  /** la colonna: o = {audio: 'musica'|'voce'|'file'|'no', durata, titolo, commento, file} → {buf, sotto: [{a, z, testo}], durata} */
  K.colonna = function (o) {
    var testo = String(o.commento || '').trim(), conVoce = o.audio === 'voce' && testo;
    return (conVoce ? K.voce(testo) : Promise.resolve([])).then(function (V) {
      var t = 0.9, S = []; V.forEach(function (v) { S.push({ a: t, z: t + v.buf.duration, testo: v.testo, buf: v.buf }); t += v.buf.duration + 0.32; });
      /* il commento non si taglia: se è più lungo del film, il film si allunga */
      var dur = Math.min(180, Math.max(o.durata, V.length ? t + 0.9 : 0)); if (o.audio === 'no') return { buf: null, sotto: S, durata: dur };
      return (o.audio === 'file' && o.file ? decodifica(o.file.slice(0)) : K.musica(dur, o.titolo)).then(function (M) {
        var c = new OAC(2, Math.ceil(dur * HZ), HZ), m = c.createBufferSource(), gm = c.createGain(), pk = 1e-4, k, i; for (k = 0; k < M.numberOfChannels; k++) { var d = M.getChannelData(k); for (i = 0; i < d.length; i += 3) pk = Math.max(pk, Math.abs(d[i])); }
        var su = Math.min(6, (o.audio === 'file' ? 0.8 : 0.5) / pk), giu = su * 0.15, G = gm.gain; m.buffer = M; m.loop = o.audio === 'file'; m.connect(gm); gm.connect(c.destination); G.setValueAtTime(0, 0); G.linearRampToValueAtTime(su, 0.6);
        if (S.length) { G.setValueAtTime(su, S[0].a - 0.25); G.linearRampToValueAtTime(giu, S[0].a); var z = S[S.length - 1].z; G.setValueAtTime(giu, z); G.linearRampToValueAtTime(su, z + 0.5); } G.setValueAtTime(S.length ? giu + (su - giu) * Math.min(1, Math.max(0, (dur - 1.2 - S[S.length - 1].z) / 0.5)) : su, dur - 1.2); G.linearRampToValueAtTime(0, dur - 0.02); m.start(0);
        S.forEach(function (s) { var b = c.createBufferSource(), v = c.createGain(), d = s.buf.getChannelData(0), p = 1e-4; for (var j = 0; j < d.length; j += 2) p = Math.max(p, Math.abs(d[j])); v.gain.value = Math.min(8, 0.72 / p); b.buffer = s.buf; b.connect(v); v.connect(c.destination); b.start(s.a); });
        return c.startRendering().then(function (b) { return { buf: b, sotto: S.map(function (s) { return { a: s.a, z: s.z, testo: s.testo }; }), durata: dur }; });
      });
    });
  };

  /* ═══ la codifica ═══ */
  /** ALAC senza compressione: 16 bit, blocchi da 4096. Ogni blocco: etichetta, «campioni così come sono», valori, chiusura */
  K.alac = function (buf) {
    var L = buf.getChannelData(0), R = buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0), n = L.length, Q = 4096, C = [], i, j; function s16(x) { return Math.max(-32768, Math.min(32767, Math.round(x * 32767))) & 65535; }
    for (i = 0; i < n; i += Q) {
      var m = Math.min(Q, n - i), corto = m < Q, bit = 23 + (corto ? 32 : 0) + m * 32 + 3, o = new Uint8Array(Math.ceil(bit / 8)), p = 0; /* jshint loopfunc: true */
      var metti = function (v, b) { while (b > 0) { var l = 8 - (p & 7), k = Math.min(l, b); o[p >> 3] |= ((v >>> (b - k)) & ((1 << k) - 1)) << (l - k); p += k; b -= k; } };
      metti(1, 3); metti(0, 16); metti(corto ? 1 : 0, 1); metti(0, 2); metti(1, 1); if (corto) metti(m, 32); for (j = 0; j < m; j++) { metti(s16(L[i + j]), 16); metti(s16(R[i + j]), 16); } metti(7, 3); C.push({ dati: o, d: m });
    }
    var h = new DataView(new ArrayBuffer(24)); h.setUint32(0, Q); [0, 16, 40, 10, 14, 2].forEach(function (v, k) { h.setUint8(4 + k, v); }); h.setUint16(10, 255); h.setUint32(12, 0); h.setUint32(16, 0); h.setUint32(20, buf.sampleRate); return { codec: 'alac', descrizione: new Uint8Array(h.buffer), hz: buf.sampleRate, canali: 2, campioni: C };
  };
  K.audioCodec = function () {
    function sa(c, b) { if (!g.AudioEncoder || !g.AudioData) return Promise.resolve(null); var o = { codec: c, sampleRate: HZ, numberOfChannels: 2, bitrate: b }; return g.AudioEncoder.isConfigSupported(o).then(function (r) { return r.supported ? o : null; }).catch(function () { return null; }); }
    var v = g.document.createElement('video'), apple = false; try { apple = !!v.canPlayType('audio/mp4; codecs="alac"'); } catch (e) { } return sa('mp4a.40.2', 160000).then(function (a) { return a || (apple ? { codec: 'alac' } : sa('opus', 128000)); });
  };
  /** AudioBuffer → {codec, descrizione, hz, canali, campioni: [{dati, d}]} per K.mp4, oppure null */
  K.audio = function (buf) {
    return K.audioCodec().then(function (conf) {
      if (!conf) return null; if (conf.codec === 'alac') return K.alac(buf);
      return new Promise(function (ok, ko) {
        var C = [], de = null, n = buf.length, i = 0, E = new g.AudioEncoder({ error: ko, output: function (k, m) { var b = new Uint8Array(k.byteLength); k.copyTo(b); if (m && m.decoderConfig && m.decoderConfig.description) { var z = m.decoderConfig.description; de = z.buffer ? new Uint8Array(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength)) : new Uint8Array(z.slice(0)); } C.push({ dati: b, d: Math.round((k.duration || (conf.codec === 'opus' ? 20000 : 1024e6 / HZ)) * HZ / 1e6) }); } }); E.configure(conf);
        for (; i < n; i += 4800) { var m = Math.min(4800, n - i), d = new Float32Array(m * 2); d.set(buf.getChannelData(0).subarray(i, i + m), 0); d.set(buf.getChannelData(1).subarray(i, i + m), m); var A = new g.AudioData({ format: 'f32-planar', sampleRate: HZ, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / HZ), data: d }); E.encode(A); A.close(); }
        E.flush().then(function () { E.close(); if (!de && conf.codec !== 'opus') { ok(null); return; } ok(C.length ? { codec: conf.codec, descrizione: de, hz: HZ, canali: 2, campioni: C } : null); }, ko);
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
