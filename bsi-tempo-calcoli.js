/* ═══════════════════════════════════════════════════════════════════════════
   bsi-tempo-calcoli.js — ⏳ Il tempo: i calcoli
   BioSpecInfo · © Samuele Pio Provenzano

   Solo numeri, nessuna grafica: cosi' ogni formula si verifica da sola.
   I temi seguono quelli resi celebri da C. Rovelli, «L'ordine del tempo»
   (Adelphi, 2017); testi, formule e codice sono originali.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var F = g.BSIFisica;
  if (!F) return;
  /* CODATA 2018; GM e raggio della Terra WGS-84 */
  var c = 299792458, G = 6.6743e-11, hb = 1.054571817e-34, kB = 1.380649e-23;
  var GM = 3.986004418e14, RT = 6.371e6, GIORNO = 86400, ANNO = 365.25 * GIORNO, AL = 9.4607304725808e15;

  /* ── gravita' e velocita' ─────────────────────────────────────────────── */
  /* scarto relativo fra un orologio a quota h e uno al suolo (campo debole) */
  function scartoQuota(h) { return GM / (c * c) * (1 / RT - 1 / (RT + h)); }
  /* orologio in orbita circolare di raggio r, in microsecondi al giorno */
  function satellite(r) {
    var grav = GM / (c * c) * (1 / RT - 1 / r), vel = -GM / (2 * r * c * c);
    return { gravita: grav * GIORNO * 1e6, velocita: vel * GIORNO * 1e6, totale: (grav + vel) * GIORNO * 1e6 };
  }
  /* ritmo di un orologio fermo a distanza r (in raggi di Schwarzschild) */
  function ritmoBucoNero(x) { return x <= 1 ? 0 : Math.sqrt(1 - 1 / x); }
  function gamma(b) { return 1 / Math.sqrt(1 - b * b); }

  /* ── il presente ──────────────────────────────────────────────────────── */
  /* durata dell'intervallo che non e' ne' passato ne' futuro, a distanza d */
  function presenteEsteso(d) { return 2 * d / c; }
  /* di quanto si sposta il «contemporaneo» lontano per chi si muove a v */
  function spostamentoPresente(d, v) { return gamma(v / c) * v * d / (c * c); }

  /* ── la freccia ───────────────────────────────────────────────────────── */
  function lnFatt(n) { var s = 0; for (var i = 2; i <= n; i++) s += Math.log(i); return s; }
  /* S/k = ln W per n palline a sinistra su N */
  function entropiaMeta(N, n) { return lnFatt(N) - lnFatt(n) - lnFatt(N - n); }
  /* tempo medio di ritorno (in passi) nell'urna di Ehrenfest: teorema di Kac */
  function ritornoEhrenfest(N, n) { return Math.exp(N * Math.LN2 - entropiaMeta(N, n)); }
  /* un passo dell'urna: una pallina scelta a caso cambia parte */
  function passoEhrenfest(N, n, u) { return u * N < n ? n - 1 : n + 1; }

  /* gas senza urti in una scatola larga 1: posizione ESATTA al tempo t */
  function specchio(x) { x = ((x % 2) + 2) % 2; return x > 1 ? 2 - x : x; }
  function gas(p, t) { return p.map(function (q) { return [specchio(q[0] + q[2] * t), specchio(q[1] + q[3] * t)]; }); }
  /* entropia per particella vista con una griglia m × m (sfocatura) */
  function entropiaSfocata(pos, m) {
    var n = new Array(m * m).fill(0), N = pos.length, s = 0;
    pos.forEach(function (q) { n[Math.min(m - 1, Math.floor(q[0] * m)) * m + Math.min(m - 1, Math.floor(q[1] * m))]++; });
    n.forEach(function (k) { if (k) s -= k / N * Math.log(k / N); });
    return s;
  }

  /* ── il tempo quantistico e termico ───────────────────────────────────── */
  function planck() { return { t: Math.sqrt(hb * G / Math.pow(c, 5)), l: Math.sqrt(hb * G / Math.pow(c, 3)) }; }
  /* ħ/kT: la scala che lega il flusso termico al tempo ordinario */
  function tempoTermico(T) { return hb / (kB * T); }

  /* ── matematica ───────────────────────────────────────────────────────── */
  /* oscillatore: il flusso e' un GRUPPO (ha l'inverso, si torna indietro) */
  function flusso(s, t) { return [s[0] * Math.cos(t) + s[1] * Math.sin(t), s[1] * Math.cos(t) - s[0] * Math.sin(t)]; }
  /* calore: ampiezza del modo k; e' solo un SEMIGRUPPO, indietro esplode */
  function modoCalore(a, k, t) { return a * Math.exp(-k * k * t); }

  /* ── tempo chimico ────────────────────────────────────────────────────── */
  var T14 = 5730 * ANNO, R = 8.314462618;
  /* eta' (anni) di un reperto che conserva la frazione f di carbonio-14 */
  function etaC14(f) { return 5730 * Math.log(1 / f) / Math.LN2; }
  /* Arrhenius: k = A·exp(−Ea/RT); tempo di dimezzamento del 1° ordine */
  function arrhenius(A, Ea, Tk) { return A * Math.exp(-Ea / (R * Tk)); }
  function dimezzamento(k) { return Math.LN2 / k; }
  /* «brusselator»: l'orologio chimico piu' semplice; oscilla se B > 1 + A² */
  function brusselator(s, A, B, h) {
    function f(x, y) { return [A - (B + 1) * x + x * x * y, B * x - x * x * y]; }
    var a = f(s[0], s[1]), b = f(s[0] + h / 2 * a[0], s[1] + h / 2 * a[1]), c2 = f(s[0] + h / 2 * b[0], s[1] + h / 2 * b[1]), d = f(s[0] + h * c2[0], s[1] + h * c2[1]);
    return [s[0] + h / 6 * (a[0] + 2 * b[0] + 2 * c2[0] + d[0]), s[1] + h / 6 * (a[1] + 2 * b[1] + 2 * c2[1] + d[1])];
  }
  /* la scala dei tempi: [secondi, italiano, inglese] */
  var SCALE = [
    [5.39e-44, 'tempo di Planck', 'Planck time'], [1e-24, 'la luce attraversa un protone (circa)', 'light crosses a proton (about)'],
    [2.4e-17, 'tempo atomico: ħ/E di Hartree', 'atomic time: ħ/Hartree'], [1e-14, 'vibrazione di un legame chimico', 'vibration of a chemical bond'],
    [1e-9, 'vita di uno stato eccitato fluorescente', 'fluorescent excited-state lifetime'], [1e-3, 'un potenziale d’azione', 'an action potential'],
    [1, 'un battito del cuore', 'a heartbeat'], [86400, 'un giorno', 'a day'], [5730 * ANNO, 'emivita del carbonio-14', 'carbon-14 half-life'],
    [4.54e9 * ANNO, 'età della Terra', 'age of the Earth'], [13.8e9 * ANNO, 'età dell’universo', 'age of the universe']
  ];

  F.calcolo.tempo = {
    etaC14: etaC14, arrhenius: arrhenius, dimezzamento: dimezzamento, brusselator: brusselator, SCALE: SCALE,
    c: c, RT: RT, ANNO: ANNO, AL: AL, scartoQuota: scartoQuota, satellite: satellite, ritmoBucoNero: ritmoBucoNero, gamma: gamma,
    presenteEsteso: presenteEsteso, spostamentoPresente: spostamentoPresente, entropiaMeta: entropiaMeta,
    ritornoEhrenfest: ritornoEhrenfest, passoEhrenfest: passoEhrenfest, gas: gas, entropiaSfocata: entropiaSfocata,
    planck: planck, tempoTermico: tempoTermico, flusso: flusso, modoCalore: modoCalore
  };
})(typeof window !== 'undefined' ? window : globalThis);
