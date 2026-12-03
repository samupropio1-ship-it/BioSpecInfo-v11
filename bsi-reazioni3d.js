/* ─────────────────────────────────────────────────────────────────────
   bsi-reazioni3d.js — le reazioni di «Meccanismi animati» in 3D reale
   ─────────────────────────────────────────────────────────────────────
   La sezione #sanimmech mostrava, per ogni passo, un riquadro 2D disegnato
   solo per due o tre reazioni; tutte le altre cadevano su `drawGeneric`, che
   scriveva il segnaposto «NOME · Step N» su sfondo nero. Qui ogni reazione
   riceve una SCENA 3D VERA: la molecola principale del passo, costruita con
   RDKit (BSIGeom3D) e disegnata dal visore 3D dell'app (BSIMol3D), la stessa
   coppia che rende la struttura 3D nel Centro Spettroscopico.

   Non si inventano geometrie di stato di transizione: per i passi astratti
   (TS, carbocationi generici «R₃C⁺») si mostra la specie concreta più vicina
   — il reagente o il prodotto — così la geometria è sempre reale e, se RDKit
   rifiuta uno SMILES con carica, si ripiega su un passo adiacente.

   Per le otto reazioni che esistono anche nel motore ricco `BSIMeccanismi3D`
   (frecce degli elettroni + profilo energetico) si aggiunge un pulsante che
   apre quella versione completa.
   ───────────────────────────────────────────────────────────────────── */
(function (g) {
  'use strict';
  var D = g.document;
  function ling() { try { return (g.BSILingua && g.BSILingua.corrente && g.BSILingua.corrente()) || (g.document.documentElement.lang || 'it'); } catch (e) { return 'it'; } }
  function t(it, en) { return ling() === 'en' ? en : it; }

  /* id della reazione (ANIMATED_MECHANISMS) → { s:[SMILES per passo], full? }
     `s[i]` è la molecola principale del passo i. Stringa vuota = riusa il
     passo non vuoto più vicino. `full` = id nel motore BSIMeccanismi3D. */
  var REAZ = {
    sn2: { full: 'sn2', s: ['CBr', 'CBr', 'CO'] },
    sn1: { full: 'sn1', s: ['CC(C)(C)Br', 'C[C+](C)C', 'CC(C)(C)O'] },
    e2: { full: 'e2', s: ['CCC(Br)C', 'CCC(Br)C', 'CC=CC'] },
    markovnikov: { full: 'markovnikov', s: ['CC=C', 'C[CH+]C', 'CC(Br)C'] },
    diels_alder: { full: 'dielsalder', s: ['C=CC=C.C=C', 'C=CC=C.C=C', 'C1=CCCCC1'] },
    aldol: { s: ['CC=O', 'CC=O', 'CC(O)CC=O'] },
    sear_nitration: { full: 'nitrazione', s: ['c1ccccc1', 'c1ccccc1', 'O=[N+]([O-])c1ccccc1'] },
    nucl_carb: { s: ['CC(C)=O', 'CC(C)=O', 'CC(C)(O)C#N'] },
    pcc_oxidation: { s: ['CCCO', 'CCCO', 'CCC=O'] },
    nabh4: { s: ['CC(C)=O', 'CC(C)=O', 'CC(O)C'] },
    suzuki: { s: ['Brc1ccccc1', 'OB(O)c1ccccc1', 'c1ccc(-c2ccccc2)cc1'] },
    wittig: { s: ['O=Cc1ccccc1', 'O=Cc1ccccc1', 'C(=Cc1ccccc1)c1ccccc1'] },
    grignard: { s: ['CC(C)=O', 'CC(C)=O', 'CCC(C)(O)C'] },
    epoxidation: { s: ['CC=CC', 'CC=CC', 'CC1OC1C'] },
    radical_halogen: { full: 'radicalica', s: ['C', 'C', 'CCl'] },
    protection_tbs: { s: ['CCO', 'CCO[Si](C)(C)C(C)(C)C', 'CCO'] },
    claisen: { s: ['C=CCOC=C', 'C=CCOC=C', 'C=CCCC=O'] },
    organocatalysis: { s: ['CCC=O', 'CCC=O', 'CCC(O)C(C)C=O'] },
    mevalonate: { s: ['CC(=O)O', 'OCCC(O)(C)CC(=O)O', 'CC(C)CCCC(C)C1CCC2C1(CCC3C2CC=C4C3(CCC(C4)O)C)C'] },
    fischer_ester: { s: ['CC(=O)O', 'CC(=O)O', 'CCOC(C)=O'] },
    amide_bond: { s: ['CC(=O)O', 'CC(=O)O', 'CC(=O)NC'] },
    michael_addition: { s: ['C=CC(C)=O', 'C=CC(C)=O', 'O=C(C)CCC#N'] },
    beckmann: { s: ['ON=C1CCCCC1', 'ON=C1CCCCC1', 'O=C1CCCCCN1'] },
    baeyer_villiger: { s: ['O=C1CCCCC1', 'O=C1CCCCC1', 'O=C1CCCCCO1'] },
    mannich: { s: ['CC(C)=O', 'CC(C)=O', 'CC(=O)CCN(C)C'] },
    gabriel: { s: ['O=C1c2ccccc2C(=O)N1', 'O=C1c2ccccc2C(=O)N1CC', 'CCN'] },
    acetal_protection: { s: ['CC(C)=O', 'CC(C)=O', 'CC1(C)OCCO1'] },
    heck_reaction: { s: ['Brc1ccccc1', 'Brc1ccccc1', 'COC(=O)C=Cc1ccccc1'] },
    reductive_amination: { s: ['CC=O', 'CC=NC', 'CCNC'] },
    pauson_khand: { s: ['C#C', 'C#C', 'O=C1CCC=C1'] },
    ring_opening_epoxide: { s: ['C1CO1', 'C1CO1', 'OCCO'] },
    e1: { s: ['CC(C)(C)Br', 'C[C+](C)C', 'CC(=C)C'] },
    hydration_alkene: { s: ['CC=C', 'C[CH+]C', 'CC(O)C'] },
    halogenation_alkene: { s: ['C=C', 'C=C', 'BrCCBr'] },
    hydroboration: { s: ['CC=C', 'CC=C', 'CCCO'] },
    ozonolysis: { s: ['CC=CC', 'CC=CC', 'CC=O'] },
    dihydroxylation: { s: ['C1=CCCCC1', 'C1=CCCCC1', 'OC1CCCCC1O'] },
    fc_acylation: { full: 'acilica', s: ['c1ccccc1', 'c1ccccc1', 'CC(=O)c1ccccc1'] },
    fc_alkylation: { s: ['c1ccccc1', 'c1ccccc1', 'CCc1ccccc1'] },
    snar: { s: ['O=[N+]([O-])c1ccc(Cl)cc1', 'O=[N+]([O-])c1ccc(Cl)cc1', 'O=[N+]([O-])c1ccc(N)cc1'] },
    diazonium_sandmeyer: { s: ['Nc1ccccc1', 'N#[N+]c1ccccc1', 'N#Cc1ccccc1'] },
    ester_hydrolysis: { s: ['CCOC(C)=O', 'CCOC(C)=O', 'CC(=O)[O-]'] },
    imine_enamine: { s: ['CC(C)=O', 'CC(C)=O', 'CC(C)=NC'] },
    claisen_condensation: { s: ['CCOC(C)=O', 'CCOC(C)=O', 'CCOC(=O)CC(C)=O'] },
    knoevenagel: { s: ['CCOC(=O)CC(=O)OCC', 'CCOC(=O)CC(=O)OCC', 'CCOC(=O)C(=Cc1ccccc1)C(=O)OCC'] },
    hwe: { s: ['O=Cc1ccccc1', 'O=Cc1ccccc1', 'CCOC(=O)C=Cc1ccccc1'] },
    cannizzaro: { s: ['O=Cc1ccccc1', 'O=Cc1ccccc1', 'OCc1ccccc1'] },
    pinacol: { s: ['CC(C)(O)C(C)(C)O', 'CC(C)(O)C(C)(C)O', 'CC(=O)C(C)(C)C'] },
    hofmann_rearr: { s: ['CC(N)=O', 'CC(N)=O', 'CN'] },
    hydrogenation: { s: ['C=C', 'C=C', 'CC'] },
    birch: { s: ['c1ccccc1', 'c1ccccc1', 'C1C=CCC=C1'] },
    wolff_kishner: { s: ['CC(=O)c1ccccc1', 'CC(=O)c1ccccc1', 'CCc1ccccc1'] },
    swern: { s: ['CCCO', 'CCCO', 'CCC=O'] },
    cross_coupling: { s: ['Brc1ccccc1', 'Brc1ccccc1', 'c1ccc(-c2ccccc2)cc1'] },
    metathesis: { s: ['C=CCCCCC=C', 'C=CCCCCC=C', 'C1=CCCCC1'] },
    click_cuaac: { s: ['C#Cc1ccccc1', 'C#Cc1ccccc1', 'Cn1cc(-c2ccccc2)nn1'] },
    williamson: { s: ['CCO', 'CCO', 'CCOC'] },
    mitsunobu: { s: ['CCCO', 'CCCO', 'CCCOC(C)=O'] },
    robinson: { s: ['CC(=O)CCC(=O)C', 'CC(=O)CCC(=O)C', 'O=C1CCCC=C1'] }
  };

  function perVisore(smi) {
    try { return (g.BSIGeom3D && g.BSIGeom3D.perVisore) ? g.BSIGeom3D.perVisore(smi) : null; }
    catch (e) { return null; }
  }

  /* prova lo SMILES del passo e, se non dà geometria, ripiega sul passo non
     vuoto più vicino (prima il prodotto finale, poi il reagente iniziale). */
  function molPasso(dati, step) {
    var arr = dati.s || [];
    var ordine = [step];
    for (var i = step + 1; i < arr.length; i++) ordine.push(i);
    for (var j = step - 1; j >= 0; j--) ordine.push(j);
    for (var k = 0; k < ordine.length; k++) {
      var smi = arr[ordine[k]];
      if (!smi) continue;
      var mol = perVisore(smi);
      if (mol && mol.atoms && mol.atoms.length) return mol;
    }
    return null;
  }

  /* RDKit è a caricamento pigro: `perVisore` restituisce null finché
     `window.__rdkit` non esiste. Si innesca il caricamento e si rende quando
     è pronto; un token evita che una scena vecchia sovrascriva quella nuova
     se l'utente cambia passo mentre RDKit sta ancora arrivando. */
  var gettone = 0;
  function conRDKit(cb) {
    if (g.__rdkit) { cb(); return; }
    if (typeof g.bsiLoadRDKit === 'function') { try { g.bsiLoadRDKit(function () { cb(); }); } catch (e) { cb(); } return; }
    cb();
  }

  function montaScena(wrap, id, step) {
    var dati = REAZ[id];
    if (!wrap) return;
    var mio = ++gettone;
    wrap.style.background = '#050e18';
    wrap.innerHTML = '';
    var cv = D.createElement('canvas');
    cv.id = 'bsiRx3d-cv';
    cv.width = 560; cv.height = 184;
    cv.style.cssText = 'display:block;width:100%;height:auto;touch-action:none;cursor:grab';
    wrap.appendChild(cv);
    var attesa = D.createElement('div');
    attesa.className = 'bsiRx3d-attesa';
    attesa.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#5eead4;font-size:12px;pointer-events:none';
    attesa.textContent = t('⏳ costruisco la struttura 3D…', '⏳ building the 3D structure…');
    if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
    wrap.appendChild(attesa);

    conRDKit(function () {
      if (mio !== gettone) return;               /* l'utente ha già cambiato passo */
      if (attesa && attesa.parentNode) attesa.parentNode.removeChild(attesa);
      var mol = molPasso(dati, step);
      if (!mol || !g.BSIMol3D || !g.BSIMol3D.render) {
        var nota = D.createElement('div');
        nota.style.cssText = 'padding:14px;color:#9fb3c8;font-size:12px;text-align:center';
        nota.textContent = t('Scena 3D non disponibile per questo passo.', '3D scene not available for this step.');
        wrap.innerHTML = ''; wrap.appendChild(nota);
        return;
      }
      try { g.BSIMol3D.render(cv, mol); } catch (e) { }
      /* il visore 3D aggiunge la sua barra completa (misura angoli, rivedi
         la formazione…): utile nel Centro Spettroscopico, troppa nel
         riquadro di un passo. Si toglie e resta il modello rotabile pulito. */
      try {
        var barre = wrap.querySelectorAll('.bsi3d-barra');
        for (var bi = 0; bi < barre.length; bi++) barre[bi].remove();
      } catch (e) { }
    });

    var pie = D.createElement('div');
    pie.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 10px;background:#071221;border-top:1px solid #12263c';
    var etich = D.createElement('span');
    etich.style.cssText = 'font-size:11px;color:#8fa3b8;flex:1';
    etich.textContent = t('🧊 Struttura 3D reale · trascina per ruotare', '🧊 Real 3D structure · drag to rotate');
    pie.appendChild(etich);
    if (dati.full && g.BSIMeccanismi3D && g.BSIMeccanismi3D.apri) {
      var b = D.createElement('button');
      b.type = 'button';
      b.style.cssText = 'background:#0c2a22;border:1px solid #1d6b57;color:#5eead4;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer';
      b.textContent = t('▶ Meccanismo 3D completo (frecce + energia)', '▶ Full 3D mechanism (arrows + energy)');
      b.addEventListener('click', function () { try { g.BSIMeccanismi3D.apri(dati.full); } catch (e) { } });
      pie.appendChild(b);
    }
    wrap.appendChild(pie);
  }

  /* trova (o aspetta) il riquadro che il wrapper 2D inserisce prima del
     box dell'equazione, e lo sostituisce con la scena 3D. */
  function aggiorna3D(tentativi) {
    var ms = g.mechState;
    if (!ms || !ms.current) return;
    var id = ms.current.id, step = ms.step || 0;
    if (!REAZ[id]) return; /* voce non chimica: niente scena molecolare */
    var sec = D.getElementById('sanimmech');
    if (!sec) return;
    var cv2d = D.getElementById('mechCv');
    var wrap = cv2d ? cv2d.parentNode : sec.querySelector('.bsiRx3d-host');
    if (!wrap) {
      if ((tentativi || 0) < 10) { setTimeout(function () { aggiorna3D((tentativi || 0) + 1); }, 60); }
      return;
    }
    wrap.className = (wrap.className || '') + ' bsiRx3d-host';
    montaScena(wrap, id, step);
  }

  function installa() {
    if (typeof g.renderMechStep !== 'function' || g._rx3dInstallato) return false;
    var prev = g.renderMechStep;
    g.renderMechStep = function () {
      var r = prev.apply(this, arguments);
      setTimeout(function () { try { aggiorna3D(0); } catch (e) { } }, 0);
      return r;
    };
    g._rx3dInstallato = true;
    return true;
  }

  if (!installa()) {
    var n = 0, iv = setInterval(function () { if (installa() || ++n > 40) clearInterval(iv); }, 300);
  }

  /* NON si precarica RDKit all'avvio: lo scaldarlo da soli spetta solo alla
     Chimica da fermi (bsi-spettri.js), mai con l'app in uso, in Fisica o con
     «Risparmio dati» — contratto di test_avvio. La libreria si carica alla
     prima reazione aperta (montaScena → conRDKit), che in Chimica la trova
     già calda e altrove la carica a richiesta, mostrando l'attesa. */

  g.BSIReazioni3D = { REAZ: REAZ, perVisore: perVisore, aggiorna: function () { aggiorna3D(0); } };
})(window);
