#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_controprova — risultati noti contro cio' che l'app risponde

   PERCHE' QUESTO BANCO ESISTE
   Fino alla v331 tutti i banchi erano verdi e l'app dava lo stesso risultati
   falsi con sicurezza: ∫₋₁² dx/x² = −3/2, il saccarosio C₁₁H₂₂O₁₁, uno spazio
   di arresto di 50 m invece di 40. I banchi provavano gli esempi che gia'
   funzionavano. Qui stanno i casi trovati nella revisione di dicembre 2026,
   con il valore calcolato a mano: nessuno deve tornare.

   USO   node tools/banchi/test_controprova.js   (solo node, niente browser)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RADICE = path.join(__dirname, '..', '..');
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      avuto:  ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, tol) { if (Math.abs(v - a) <= tol) { ok++; console.log('  ✓ ' + d + '  → ' + (+(+v).toPrecision(8)) + ' (atteso ' + a + ')'); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + ' ± ' + tol + '\n      avuto:  ' + v); } }

const w = { console, Math, Date, JSON, BigInt, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
  document: { getElementById: () => null, head: { appendChild() {} }, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), querySelectorAll: () => [], addEventListener() {}, readyState: 'complete' },
  addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'it' } };
w.window = w; w.globalThis = w; vm.createContext(w);
'fisica-comune mat-cas mat-lineare mat-funzioni mat-multi mat-complessi mat-risolutore mat-esame mat-basi mat-numeri fis-esame chi-esame lab-reazioni chi-fasi chi-equilibrio farm-quantitativa analisi-esame assistente fis-esame-scan chi-esame-scan'
  .split(' ').forEach(f => vm.runInContext(fs.readFileSync(path.join(RADICE, 'bsi-' + f + '.js'), 'utf8'), w, { filename: f }));
const K = w.BSIFisica.calcolo, R = K.risolutore.RISOLUTORI, ris = (k, ...a) => R[k](...a).risultato;

console.log('── Matematica: limiti, integrali, serie ──');
att('lim 1/ln x a +∞', '0', ris('limite', '1/ln(x)', 'inf'));
att('lim ln x/√x a +∞', '0', ris('limite', 'ln(x)/sqrt(x)', 'inf'));
att('lim x·cos x a +∞', 'non esiste', ris('limite', 'x*cos(x)', 'inf'));
att('lim sin(πx) a +∞', 'non esiste', ris('limite', 'sin(pi*x)', 'inf'));
vero('∫ dx/x² fra −1 e 2 diverge', /diverge/.test(ris('integraleDefinito', '1/x^2', '-1', '2')));
vero('∫ tan x fra 0 e π diverge', /diverge/.test(ris('integraleDefinito', 'tan(x)', '0', 'pi')));
att('∫ sin²x fra 0 e 4π', '2π', ris('integraleDefinito', 'sin(x)^2', '0', '4*pi'));
att('∫ 1/(1+x²) su ℝ', 'π', ris('integraleDefinito', '1/(1+x^2)', '-inf', 'inf'));
att('Σ 1/n^1,1', 'converge', ris('serieNumerica', '1/n^1.1'));
vero('Σ (2+(−1)ⁿ)/n diverge', /^diverge/.test(ris('serieNumerica', '(2+(-1)^n)/n')));
vero('Σ cos(n)/n non è dichiarata assolutamente convergente', !/converge assolut/.test(ris('serieNumerica', 'cos(n)/n')));
att('dominio ln(x²)', '(−∞, 0) ∪ (0, +∞)', ris('dominio', 'ln(x^2)'));
att('dominio √(x² − 2)', '(−∞, −√2] ∪ [√2, +∞)', ris('dominio', 'sqrt(x^2-2)'));
att('Taylor di sin x/x', '1 − (1/6)·x² + (1/120)·x⁴', ris('taylor', 'sin(x)/x', '0', 4));

console.log('\n── Matematica: funzioni, equazioni, matrici ──');
const st = s => K.funzioni.studio(s, -6, 6);
att('x⁴ non ha flessi', 0, st('x^4').flessi.length);
att('una retta non ha flessi', 0, st('2x+1').flessi.length);
att('|x| ha il minimo in 0', '0 min', st('abs(x)').estremi.map(p => p.x + ' ' + p.tipo).join());
att('ln x/x: asintoto verticale in 0', '0', st('ln(x)/x').verticali.join());
att('1/ln x: dominio (0,1) ∪ (1,6], nessuno zero', '0,1,1,6|true,true,true,false|0', (r => r.dominio.join() + '|' + r.aperti.join() + '|' + r.zeri.length)(st('1/ln(x)')));
att('e^(−1/x²) non ha zeri (il trabocco verso 0 non conta)', 0, st('e^(-1/x^2)').zeri.length);
att('eˣ = 0 non ha soluzioni', 0, K.basi.risolvi('e^x = 0').radici.length);
{ const r = K.basi.risolvi('x^2/(0.01-x) = 1e-14').radici.map(z => z.re).filter(z => z > 0); circa('x²/(0,01 − x) = 10⁻¹⁴: la radice chimica è 10⁻⁸', 1e-8, r[0], 1e-12); }
att('4,35 a due cifre', '4.4', K.basi.arrotondaSig(4.35, 2));
{ const crit = s => K.multi.analizza(s, [-2.5, 2.5, -2.5, 2.5]).critici.map(p => p.x + ',' + p.y + ' ' + p.tipo).sort().join(' | ');
  att('e^(−5(x²+y²)): un solo punto critico', '0,0 massimo', crit('e^(-5(x^2+y^2))'));
  att('x³ − 3x + y²: sella e minimo', '-1,0 sella | 1,0 minimo', crit('x^3-3x+y^2')); }
{ let male = 0, a = 7; const rnd = () => { a = (a * 1103515245 + 12345) % 2147483648; return Math.floor(a / 65536) % 11 - 5; }, L = K.lineare;
  for (let i = 0; i < 60; i++) { const [p, q, r, s, t, u] = Array.from({ length: 6 }, rnd); if (!R.autovalori([[p, q, r], [q, s, t], [r, t, u]].map(z => z.join(' ')).join('\n')).diagonalizzabile) male++; }
  att('60 matrici simmetriche a caso: tutte diagonalizzabili (teorema spettrale)', 0, male);
  vero('[1 2 3; 4 5 6; 7 8 9] è diagonalizzabile (tre autovalori distinti)', R.autovalori('1 2 3\n4 5 6\n7 8 9').diagonalizzabile); }
{ const z = K.numeri.esteso(2147483647, 1000000007); att('Bézout con numeri grandi: a·x + b·y = MCD', '1', (2147483647n * BigInt(z.x) + 1000000007n * BigInt(z.y)).toString()); }
{ const E = s => w.BSIAnalisiEsame.risolviTesto(s).risultato;
  att('x² − y² + 2x: sella in (−1, 0)', 'sella (−1, 0)', E('Determinare massimi e minimi di f(x,y) = x^2 - y^2 + 2x'));
  att("y′ = x·y, y(0) = 1", 'y = e^(x²/2)', E("Risolvere y' = x*y, y(0)=1")); }

console.log('\n── Chimica ──');
const E = (i, d) => K.esameChimica.risolvi(i, d).risultati;
vero('saccarosio (C 42,11; H 6,48; O 51,41 %): C₁₂H₂₂O₁₁', /C₁₂H₂₂O₁₁/.test(E('formulaminima', { comp: 'C: 42.11, H: 6.48, O: 51.41', M: 342.3 })[0].nome));
/* h² − C·h − Kw = 0 con C = 10⁻⁸: h = 1,0512·10⁻⁷, pH = 6,978 */
circa('acido forte 10⁻⁸ M: pH appena sotto 7', 6.978, E('phforte', { tipo: 'acido', C: 1e-8 })[0].v, 0.002);
{ const L = w.BSILabReazioni, bil = (s, amb) => { const x = L.leggiReazione(s), b = L.bilancia(x.reag, x.prod, amb || 'acido'); return b ? b.reagenti.concat(b.prodotti).map(q => q.coef).sort((m, n) => m - n).join(' ') + (L.verificaBilancio(b) ? '' : ' NON CHIUDE') : 'nulla'; };
  att('2 KMnO₄ + 16 HCl → 2 KCl + 2 MnCl₂ + 5 Cl₂ + 8 H₂O', '2 2 2 5 8 16', bil('KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O'));
  att('K₂Cr₂O₇ + 14 HCl → 2 KCl + 2 CrCl₃ + 3 Cl₂ + 7 H₂O', '1 2 2 3 7 14', bil('K2Cr2O7 + HCl -> KCl + CrCl3 + Cl2 + H2O'));
  att('MnO₂ + 4 HCl → MnCl₂ + Cl₂ + 2 H₂O', '1 1 1 2 4', bil('MnO2 + HCl -> MnCl2 + Cl2 + H2O'));
  att('C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', '1 3 4 5', bil('C3H8 + O2 -> CO2 + H2O')); }
{ /* tensione di sublimazione del ghiaccio a 250 K: 76 Pa */
  att('acqua a 250 K: solida a 100 Pa, vapore a 50 Pa', 'solido gas', [100, 50].map(P => { const f = K.fasi.fase('acqua', 250, P); return /sol/i.test(JSON.stringify(f)) ? 'solido' : /gas|vap/i.test(JSON.stringify(f)) ? 'gas' : JSON.stringify(f); }).join(' ')); }
{ const Q = K.equilibrio; let nan = 0, max = 0;
  Object.keys(Q.REAZIONI).forEach(k => [200, 250, 400, 700, 1000].forEach(T => { const X = Q.REAZIONI[k], Kc = Q.costante(X, T).K, eq = Q.equilibrio(X, X.c0, Kc).c; let c = X.c0.slice(); for (let i = 0; i < 1500; i++) c = Q.passo(X, c, Kc, 1, 0.01); if (!c.every(isFinite)) nan++;
    if (k === 'n2o4') max = Math.max(max, Math.abs(c[1] - eq[1])); }));
  att('simulatore di equilibrio: nessun NaN fra 200 e 1000 K', 0, nan);
  circa('N₂O₄ ⇌ 2 NO₂: la cinetica arriva all’equilibrio esatto a ogni temperatura', 0, max, 1e-5); }

console.log('\n── Le tracce scritte a parole ──');
const F = s => w.BSIFisEsameScan.risolviProblema(s), C = s => w.BSIChiEsameScan.risolviProblema(s);
circa('auto a 20 m/s, decelerazione 5 m/s^2: 40 m', 40, F('Un’auto che viaggia a 20 m/s frena con decelerazione 5 m/s^2. Calcolare lo spazio di arresto.').risultati.find(r => r.nome === 'arresto').v, 1e-9);
circa('10, 20 e 30 ohm in serie: 60 Ω', 60, F('Tre resistenze da 10, 20 e 30 ohm sono collegate in serie a una batteria da 12 V.').risultati[0].v, 1e-9);
circa('satellite a 400 km di quota: 7672 m/s', 7672, F('Calcolare la velocità orbitale di un satellite a 400 km di quota.').risultati[0].v, 3);
circa('Carnot fra 300 K e 600 K: rendimento 1/2', 0.5, F('Una macchina di Carnot lavora tra 300 K e 600 K. Calcolare il rendimento.').risultati[0].v, 1e-9);
circa('lente f = 10 cm, oggetto a 30 cm: immagine a 15 cm', 15, F('Una lente ha focale 10 cm; l’oggetto è a 30 cm. Trovare la posizione dell’immagine.').risultati[0].v, 1e-6);
{ const r = C('Una reazione del primo ordine ha k = 0.0231 s^-1 e [A]0 = 1 M. Calcolare la concentrazione dopo 90 s.');
  circa('primo ordine, k = 0,0231 s^-1, 90 s: 0,125 M', Math.exp(-0.0231 * 90), r.risultati[0].v, 1e-9);
  const s = C('Una reazione del primo ordine ha k = 0.0231 s^-1. Calcolare la concentrazione dopo 90 s.');
  att('un dato mancante è marcato come predefinito, non come letto', 'predefinito', s.origine.A0); }

console.log('\n── v333: piano in salita, formule, catalogo, farmaci ──');
{ const g = 9.81, r = Math.PI / 180, a = g * (Math.sin(30 * r) + 0.3 * Math.cos(30 * r)), z = F('Un blocco di 5 kg è lanciato verso l’alto a 6 m/s lungo un piano inclinato di 30° con μ_s = 0,4 e μ_d = 0,3. Quanto sale?');
  circa('blocco lanciato in salita: L = v₀²/2a con l’attrito verso il basso', 36 / (2 * a), z.risultati.find(x => x.nome === 'L').v, 1e-9);
  const l = F('Un corpo di 2 kg sale su un piano inclinato di 20° senza attrito con velocità iniziale 4 m/s'); circa('  · senza attrito torna giù con la velocità di partenza', 4, l.risultati.find(x => /ritorno|return/.test(x.nome)).v, 1e-9); }
const IDX = fs.readFileSync(path.join(RADICE, 'index.html'), 'utf8'), AST = fs.readFileSync(path.join(RADICE, 'astro.html'), 'utf8');
{ const i = IDX.indexOf('function parseFormula(f){'), pf = vm.runInNewContext('(' + IDX.slice(i, IDX.indexOf('\n}', i) + 2) + ')');
  const M = { H: 1.008, N: 14.007, O: 15.999, S: 32.06, Ca: 40.078, Cu: 63.546 }, m = f => { const q = pf(f); return Object.keys(q).reduce((t, e) => t + q[e] * M[e], 0); };
  circa('massa molare di Ca(OH)2', 74.09, m('Ca(OH)2'), 0.01); circa('massa molare di CuSO4·5H2O', 249.68, m('CuSO4·5H2O'), 0.02); circa('massa molare di NH4+', 18.04, m('NH4+'), 0.01);
  att('SO42- è ambigua: rifiutata, non calcolata', '?', Object.keys(pf('SO42-')).join()); }
{ const i = AST.indexOf('var UNIVERSE_DB=['), DB = vm.runInNewContext(AST.slice(i + 16, AST.indexOf('\n];', i) + 2)), nomi = DB.map(o => o.n);
  att('catalogo celeste: nessun nome ripetuto', 0, nomi.length - new Set(nomi).size);
  const el = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"'), i2 = AST.indexOf('id="cat-grid-static"'), stat = (AST.slice(i2, AST.indexOf('\n', i2)).match(/font-size:\.95rem">([^<]+)</g) || []).map(x => el(x.replace(/^.*>([^<]+)<$/, '$1')));
  vero('la copia statica del catalogo coincide col database (' + nomi.length + ' schede)', nomi.join('|') === stat.join('|')); }
vero('amiodarone: la torsione di punta non è fra le indicazioni', !/torsade de pointes \(unico/.test(IDX));
vero('metotrexato: c’è l’avviso «una volta a settimana»', /UNA VOLTA A SETTIMANA/.test(IDX));
{ /* F.grafico legge xl/yl come [italiano, inglese]: [testo, 'unita''] lasciava l'asse senza nome in inglese */
  const rotti = fs.readdirSync(RADICE).filter(f => /^bsi-.*\.js$/.test(f)).filter(f => /\b[xy]l:\s*\[(?:t\([^\]]*\)\s*,\s*'[^']*'|'[^'\]]+'\s*,\s*'')\]/.test(fs.readFileSync(path.join(RADICE, f), 'utf8')));
  att('nessun grafico con l’asse senza nome in inglese', '', rotti.join()); }
vero('carvedilolo: maschera l’ipoglicemia, non l’iperglicemia', !/iperglicemia mascherata/.test(IDX));
vero('il quiz non perde le opzioni con l’apostrofo: nessun onclick costruito col testo della risposta', !/selectAnswer\('\s*\+\s*(opt|o|a)\b/.test(IDX));
vero('tacrolimus: mai «ampio range terapeutico»', !/ampio range terapeutico, monitoraggio/.test(IDX));

console.log('\n' + (ko ? '✗ ' + ko + ' FALLITI, ' + ok + ' passati' : ok + ' controlli passati'));
process.exit(ko ? 1 : 0);
