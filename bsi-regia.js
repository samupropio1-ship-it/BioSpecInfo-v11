/* ═══════════════════════════════════════════════════════════════════════════
   bsi-regia.js — 🎥 la regia delle scene «Dal vero» (v361)
   BioSpecInfo · © Samuele Pio Provenzano

   Vale per tutte le scene montate da bsi-vive-3d.js:
   · la resa «cinema» in movimento: bagliore delle luci, tono da pellicola e ombra
     di contatto dove i pezzi si toccano (bsi-lab3d.js, Cinema);
   · l'apertura: la camera arriva da lontano, gira attorno e si ferma sul soggetto,
     poi ondeggia appena, così la profondità si legge. Al primo tocco lascia i
     comandi e non li riprende;
   · chi fatica scende da solo: prima senza ombra di contatto, poi senza resa.
   «Riduci movimento» spegne i movimenti della camera; il modo Risparmio spegne la resa.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (g) {
  'use strict';
  var PI = Math.PI, LIM = 1 / 24;
  function ferma() { try { return !!(g.BSI_SENZA_REGIA || g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function software(ren) { try { var gl = ren.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'); return !!(ex && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL))); } catch (e) { return false; } }
  function stretto() { try { return (g.innerWidth || 1000) < 700 || g.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
  /** di quanto la camera è spostata dalla sua vista a t secondi dall'apertura: [azimut, distanza ×, quota] */
  function mossa(t) {
    var D = 2.6, x = Math.min(1, t / D), e = 1 - Math.pow(1 - x, 4), k = Math.min(1, Math.max(0, (t - D) / 3)), u = Math.max(0, t - D);
    return [-0.75 * (1 - e) + 0.13 * k * Math.sin(2 * PI * u / 26), 1 + 0.55 * (1 - e) - 0.025 * k * (1 - Math.cos(2 * PI * u / 34)), -0.16 * (1 - e) + 0.035 * k * Math.sin(2 * PI * u / 19)];
  }
  function Regia(S, o) {
    var self = this, el = S.ren.domElement; this.S = S; this.t = 0; this.ult = [0, 1, 0]; this.viva = !ferma(); this.livello = 0; this.media = 0; this.conta = 0;
    if (S.cinema && !(g.BSIRisoluzione && g.BSIRisoluzione.modo && g.BSIRisoluzione.modo() === 'risparmio') && (g.BSI_REGIA_PIENA || !software(S.ren))) {
      S.studio = true; S.cinema({ forza: 0.42, soglia: 0.72, vignetta: 0.26, esposizione: 1.12, ao: 0.85, campioni: stretto() ? 4 : 8 }); if (S._post) this.livello = 2;
    }
    function lascia() { self.viva = false; }
    el.addEventListener('pointerdown', lascia); el.addEventListener('wheel', lascia, { passive: true });
    /* ogni tasto della barra (gira da sola, vista iniziale, film…) è una scelta: la regia si fa da parte */
    var ba = S.box.querySelector('.bsi3d-barra'); if (ba) ba.addEventListener('click', lascia, true);
    if (this.viva && !(o && o.fermo)) this.sposta(mossa(0));
  }
  Regia.prototype.sposta = function (m) { var v = this.S.vista, a = this.ult; v.th += m[0] - a[0]; v.r *= m[1] / a[1]; v.ph = Math.max(0.05, Math.min(PI - 0.05, v.ph + m[2] - a[2])); this.ult = m; };
  /** a ogni fotogramma, prima della scena */
  Regia.prototype.passo = function (dt) {
    var S = this.S; if (S._film) return;
    if (this.viva && !S.gira) { this.t += Math.min(dt, LIM); this.sposta(mossa(this.t)); }
    var ora = g.performance.now(), d = ora - (this.ora || ora); this.ora = ora; if (!this.livello || d <= 0 || d > 400) return;
    this.media += (d - this.media) * 0.08; if (++this.conta < 45) return;
    if (this.media > 34) { this.conta = 0; this.media = 0; if (--this.livello === 1) S._post.ao = 0; else S.cinema(false); }
  };
  g.BSIRegia = { apri: function (S, o) { return new Regia(S, o); }, mossa: mossa };
})(typeof window !== 'undefined' ? window : globalThis);
