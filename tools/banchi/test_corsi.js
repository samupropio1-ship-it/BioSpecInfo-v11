#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   test_corsi — approfondimenti nelle sezioni, risolutore di matematica, dati corretti

   PERCHE' QUESTO BANCO ESISTE
   Il confronto con i corsi ha trovato errori che nessun banco vedeva: serie
   divergenti dichiarate convergenti, limiti finiti dati per inesistenti, unità
   e formule sbagliate. Qui stanno circa 90 esercizi con la risposta nota, i conti
   delle schede e le correzioni, perché non tornino indietro.

   USO   node tools/banchi/test_corsi.js   (serve un server su :8899)
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const BASE = process.env.BSI_URL_BASE || 'http://127.0.0.1:8899/';
const CHROME = process.env.BSI_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const RAD = path.join(__dirname, '..', '..');
let ok = 0, ko = 0;
function att(d, a, v) { if (String(a) === String(v)) { ok++; console.log('  ✓ ' + d + '  → ' + v); } else { ko++; console.log('  ✗ ' + d + '\n      atteso: ' + a + '\n      trovato: ' + v); } }
function vero(d, c) { att(d, true, !!c); }
function circa(d, a, v, e) { if (Math.abs(a - v) <= e) { ok++; console.log('  ✓ ' + d + '  → ' + (+v).toFixed(4)); } else { ko++; console.log('  ✗ ' + d + '  atteso ' + a + ' trovato ' + v); } }
/* gira nella pagina: ogni gruppo ritorna [quanti, elenco degli sbagliati] */
function CASI(gruppo) {
  const T = BSIFisica.calcolo.esameMatematica.TIPI, strip = s => String(s).replace(/<[^>]*>/g, ''), KO = []; let ko = 0, n = 0;
  const G = {};
  G['serie numeriche'] = function () { const S=[['1/ln(n)^2','diverge pos'],['1/ln(n)^3','diverge pos'],['1/sqrt(ln(n))','diverge pos'],['1/ln(n)','diverge pos'],['(-1)^n/(n+sin(n))','converge semplicemente'],['(-1)^n/(n+cos(n))','converge semplicemente'],['1/(n*ln(n)*ln(ln(n)))','diverge pos'],['1/(n*ln(n)*sqrt(ln(ln(n))))','diverge pos'],['1/(n*ln(n)*ln(ln(n))^2)','converge'],['1/(n*ln(n)^(1.1))','converge'],['1/(n*ln(n)^(0.9))','diverge pos'],['1/(n*ln(n))','diverge pos'],['1/(n*ln(n)^2)','converge'],['1/(n*ln(n)^(3/2))','converge'],['1/n','diverge pos'],['1/n^2','converge'],['1/n^(1.01)','converge'],['1/n^(0.99)','diverge pos'],['ln(n)/n','diverge pos'],['ln(n)/n^2','converge'],['abs(sin(n))/n','diverge pos'],['sin(n)^2/n','diverge pos'],['sin(n)/n^2','converge assolutamente'],['(sqrt(n+1)-sqrt(n))/n','converge'],['1/n-ln(1+1/n)','converge'],['1-cos(1/n)','converge'],['n^3/2^n','converge'],['(0.9999)^n','converge'],['(1-1/n)^(n^2)','converge'],['(2n)!/(n!)^2/5^n','converge'],['(2n)!/(n!*n!*4^n)','diverge pos'],['(-1)^n/sqrt(n)','converge semplicemente'],['(-1)^n','non converge'],['n/(n+1)','diverge (il'],['(-1)^n/ln(n)','converge semplicemente'],['1/(sqrt(n)*ln(n)^5)','diverge pos'],['n!/n^n','converge'],['1/ln(n)^n','converge'],['ln(ln(n))/(n*ln(n))','diverge pos'],['ln(ln(n))/(n*ln(n)^2)','converge'],['1/n^(1+1/n)','diverge pos']]; for(const [a,w] of S){n++;let o;try{o=strip(T.serieNumerica.esegui({an:a,n0:/ln\(ln/.test(a)?'3':'2'}).risultato)}catch(e){o='ERR '+e.message}const ok=w==='converge'?o==='converge':o.startsWith(w);if(!ok){ko++;KO.push('SERIE',a,'=>',o,'| atteso',w)}} };
  G['serie di potenze'] = function () { const P=[['n^n/n!','0','[−'],['n!/n^n','0','(−'],['1/n!','0','ogni'],['1/(n^2*2^n)','1','[−1, 3]'],['ln(n)/n','0','[−1, 1)'],['(-1)^n/sqrt(n)','2','(1, 3]'],['3^n/(n+1)','-1','[−4/3, −2/3)'],['(1+1/n)^(n^2)','0','(−'],['n!','0','solo'],['1/(n*ln(n+1)^2)','0','[−1, 1]'],['(2n)!/(n!)^2','0','[−1/4, 1/4)']]; for(const [c,x,w] of P){n++;let r,o;try{r=T.seriePotenze.esegui({cn:c,x0:x});o=strip(r.risultato)}catch(e){o='ERR '+e.message}if(!o.includes(w)){ko++;KO.push('POT',c,'=>',o,'| atteso',w)}} };
  G['limiti'] = function () { const Lm=[['(3^x+4^x)^(1/x)','inf','4'],['x^x/(x+1)^x','inf',.367879],['(1+1/x)^(x^2)/e^x','inf',.606531],['(1+2/x)^(x^2)*e^(-2x)','inf',Math.exp(-2)],['sin(x)','inf','non esiste'],['x*sin(x)','inf','non esiste'],['(1+1/x)^x','inf',Math.E],['sin(x)/x','inf',0],['e^x/x^20','inf','+∞'],['cos(x)^2+x/(x+1)','inf','non esiste'],['ln(x)/sqrt(x)','inf',0]]; for(const [f,x,w] of Lm){n++;let r,o;try{r=T.limite.esegui({f,x0:x});o=strip(r.risultato)}catch(e){o='ERR '+e.message}const ok=typeof w==='number'?Math.abs(r.valore-w)<2e-5:o.startsWith(w);if(!ok){ko++;KO.push('LIM',f,'=>',o,r&&r.valore,'| atteso',w)}} };
  G['integrali'] = function () { const I=[['1/(sqrt(x)*(1+x))','0','inf',Math.PI],['x/(e^x-1)','0','inf',Math.PI*Math.PI/6],['1/sqrt(x*(1-x))','0','1',Math.PI],['e^(-x^2)','-inf','inf',Math.sqrt(Math.PI)],['1/x','0','1',null],['1/(x*ln(x))','2','inf',null],['1/(x*ln(x)^2)','2','inf',1/Math.log(2)],['sin(x)/x','0','inf','no'],['ln(x)','0','1',-1],['1/x^2','1','inf',1],['ln(x)/(1+x^2)','0','inf',0],['1/sqrt(x)','0','4',4]]; for(const [f,a,b,w] of I){n++;let r,o;try{r=T.integraleDefinito.esegui({f,a,b});o=strip(r.risultato)}catch(e){o='ERR '+e.message}const ok=w===null?/diverge/.test(o):w==='no'?/non calcolato/.test(o):Math.abs(r.valore-w)<1e-6&&!/diverge/.test(o);if(!ok){ko++;KO.push('INT',f,'=>',o,r&&r.valore,'| atteso',w)}} };
  G['integrali doppi'] = function () { const D=[['ln(x+y)','x','0,1','0','1',2*Math.log(2)-1.5],['ln(x)','x','0,1','0','1',-1],['x','polari','-pi/2,pi/2','0','2*cos(theta)',Math.PI],['x','polari','-pi/2,pi/2','0','2*cos(t)',Math.PI],['x','polari','-pi/2,pi/2','0','2*cos(θ)',Math.PI],['x*y','x','0,1','0','x',1/8],['1/(x+y)^3','x','0,1','0','1',NaN],['x','polari','0,1','0','2*cos(x)','ERR']]; for(const [f,t,ab,g1,g2,w] of D){n++;let r,o;try{r=T.integraleDoppio.esegui({f,tipo:t,ab,g1,g2});o=strip(r.risultato)}catch(e){o='ERR '+e.message}const ok=w==='ERR'?/ERR/.test(o):Number.isNaN(w)?Number.isNaN(r.valore):r&&Math.abs(r.valore-w)<1e-6;if(!ok){ko++;KO.push('DOPPIO',f,g2,'=>',o,'| atteso',w)}} };
  G['integrali tripli'] = function () { const Q=[['x*y*z','cartesiane','0,1; 0,x; 0,y',1/48],['1','cilindriche','0,1; 0,2*pi; 0,1-r^2',Math.PI/2],['1','cartesiane','0,1; 0,1-x; 0,1-x-y',1/6],['x^2+y^2+z^2','sferiche','0,1; 0,pi; 0,2*pi',4*Math.PI/5],['z','cilindriche','0,2; 0,2*pi; 0,3',18*Math.PI],['1','sferiche','0,2*cos(phi); 0,pi/2; 0,2*pi',4*Math.PI/3]]; for(const [f,t,l,w] of Q){n++;let r,o;try{r=T.integraleTriplo.esegui({f,tipo:t,lim:l});o=strip(r.risultato)}catch(e){o='ERR '+e.message}if(!(r&&Math.abs(r.valore-w)<1e-6)){ko++;KO.push('TRIPLO',f,l,'=>',o,'| atteso',w)}} };
  G['due variabili'] = function () { for(const [f,w] of [['sqrt(x^2+y^2)','minimo (0, 0)'],['x^2+abs(y)','minimo (0, 0)'],['abs(x-1)+y^2','minimo (1, 0)'],['x^2+y^2','minimo (0, 0)'],['abs(x)','—'],['-abs(x)-abs(y-2)','massimo (0, 2)'],['x^2-y^2','sella (0, 0)'],['abs(x)+abs(y)','minimo (0, 0)']]){n++;const o=strip(T.dueVariabili.esegui({f,P:'2,1',v:'1,0'}).risultato);if(o!==w){ko++;KO.push('2VAR',f,'=>',o,'| atteso',w)}} };
  G['forme differenziali'] = function () { for(const [M,N,c,w] of [['-y/(x^2+y^2)','x/(x^2+y^2)','cos(t), sin(t)',/non esatta/],['y','x','cos(t), sin(t)',/^chiusa; ∫ = 0$/]]){n++;const o=strip(T.formeDifferenziali.esegui({M,N,curva:c,tt:'0, 2*pi'}).risultato);if(!w.test(o)){ko++;KO.push('FORMA',M,'=>',o)}} };
  if (!gruppo) return Object.keys(G);
  G[gruppo](); return { n, KO };
}
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const nuova = async () => { const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(); pg.setDefaultTimeout(90000); await pg.addInitScript(() => { try { localStorage.setItem('bsi_guide_v3', '1'); } catch (e) {} }); await pg.goto(BASE + 'index.html', { waitUntil: 'load', timeout: 120000 }); await pg.waitForFunction(() => !!(window.BSICorsi && window.BSISpectraLive && window.BSIFisica.calcolo && window.BSIFisica.calcolo.esameMatematica), null, { timeout: 60000 }); return pg; };
  const pg = await nuova(), errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));

  console.log('── Risolutore: esercizi con la risposta nota ──');
  await pg.evaluate('window.CASI = ' + CASI.toString());
  for (const g of await pg.evaluate(() => CASI())) { const r = await pg.evaluate(g => CASI(g), g); vero(g + ': ' + r.n + ' casi', r.n >= 2); att(g + ': sbagliati', '', r.KO.join(' || ')); }

  console.log('\n── Le schede ──');
  const S = await pg.evaluate(() => { const C = BSICorsi, D = BSICorsiDati, m = []; C.schede.forEach(s => { const par = x => x.trim().split(/\s+/).length; if (!document.getElementById(s[1])) m.push(s[0] + ' sezione'); if (s[2].length !== 2 || s[3].length !== 2 || par(s[3][0]) < 80 || par(s[3][1]) < 70) m.push(s[0] + ' testo'); if (s[3][0] === s[3][1]) m.push(s[0] + ' inglese uguale'); if (s[5].length < 2) m.push(s[0] + ' quiz'); s[5].forEach(q => { if (q[1].length < 3 || !(q[2] >= 0 && q[2] < q[1].length) || new Set(q[1].map(o => o[0])).size !== q[1].length) m.push(s[0] + ' opzioni'); }); if (!s[6] || s[6][1].length < 1) m.push(s[0] + ' esercizio'); s[7].forEach(p => { if (!D.articoli[p]) m.push(s[0] + ' articolo ' + p); }); }); return { n: C.schede.length, id: new Set(C.schede.map(s => s[0])).size, sez: Object.keys(C.PER).length, m, vivi: Object.keys(C.VIVE).filter(k => !C.schede.some(s => s[0] === k)), nv: Object.keys(C.VIVE).length, nan: Object.keys(C.VIVE).filter(k => { const V = C.VIVE[k]; return ![0.1, 0.5, 0.9].some(q => isFinite(V.f[0][0](V.x[0] + q * (V.x[1] - V.x[0]), V.c[4]))); }), txt: JSON.stringify(D) }; });
  att('schede, tutte diverse', '64,64', [S.n, S.id]); vero('sezioni servite: ' + S.sez, S.sez >= 25); att('schede incomplete', '', S.m.join(' | ')); att('grafici vivi senza scheda', '', S.vivi); att('grafici vivi che non danno numeri', '', S.nan); vero('grafici vivi: ' + S.nv, S.nv === 20);
  att('nessun nome, email o percorso di lavoro nei dati', 0, (S.txt.match(/@gmail|calcoli\.py|drive\.google|\/tmp\/|docente/g) || []).length);

  console.log('\n── I conti delle schede, rifatti ──');
  const RR = 8.314462, F = 96485.33;
  circa('Cu⁺: log K′ con l\'ammoniaca', -2.37, (0.52 - 0.15) / 0.05916 + 13.1 - 2 * 10.86, 0.01); circa('spinello: preferenza di Co²⁺ (Δₒ)', 0.267, 0.8 - 1.2 * 4 / 9, 0.001); circa('Racah B di [Ni(H₂O)₆]²⁺', 906.7, (13800 + 25300 - 3 * 8500) / 15, 0.1); circa('⁶He⁺ → ⁶Li²⁺', 0.885, (8 * Math.pow(6, 1.5) / 125) ** 2, 0.001);
  circa('CaCO₃: p(CO₂) a 1000 K', 0.117, Math.exp(-(178300 - 1000 * 160.5) / (RR * 1000)), 0.001); circa('gaussiana sull\'idrogeno', -0.4244, 1.5 * 8 / (9 * Math.PI) - 2 * Math.sqrt(2 * 8 / (9 * Math.PI) / Math.PI), 1e-4); circa('CMC', 8.1, (330.05 - 2) / (65 - 24.5), 1e-9); circa('ATP a riposo (kJ/mol)', -59.2, -30.5 - RR * 0.311 * Math.log(332 / 0.005), 0.1);
  circa('NAD⁺/NADH nel citosol (V)', -0.232, -0.32 + RR * 311.15 / (2 * F) * Math.log(725), 0.001); circa('glutatione (mV)', -231, -240 - 29.58 * Math.log10(0.005 ** 2 / 5e-5), 0.2); circa('Birge–Sponer (eV)', 5.14, (2990 ** 2 / 208 - 1495 + 13) / 8065.54, 0.01); circa('cianina (nm)', 453, 8 * 9.1093837e-31 * 299792458 * (8 * 0.139e-9) ** 2 / (6.62607015e-34 * 9) * 1e9, 1);
  circa('Wittig: economia atomica', 36.8, 100 * 162.19 / (106.12 + 334.35), 0.05); circa('HWE: economia atomica', 56.3, 100 * 162.19 / (106.12 + 182.11), 0.05); circa('SPPS, 20 residui al 95 %', 37.7, 100 * 0.95 ** 19, 0.1); circa('toluene/acqua (g/g)', 4.07, 337 / 423 * 92.14 / 18.015, 0.02); circa('pKa a forza ionica zero', 5.08, 4.8 - Math.log10(0.292 / 0.392) + 0.509 * 3 * 0.1, 0.01);

  console.log('\n── Le correzioni restano ──');
  const I = fs.readFileSync(path.join(RAD, 'index.html'), 'utf8'), NO = ['γ = −(∂G/∂A)', '64πεε₀r', 'Ki per PBP2a', '1.119 \\u00d7 10\\u207b\\u00b3', 'per reazioni elettrodiche veloci', "angolo di spin", 'perdita CO₂+H', 'più stabile del piranosio per il fruttosio', 'fluorocitoico'];
  att('testi sbagliati tornati nell\'app', '', NO.filter(x => I.includes(x)).join(' | '));
  const X = await pg.evaluate(async () => { const F = BSIChembl.FARMACI, a = Object.keys(F).find(k => /Aripiprazolo/.test(k)); return { senza: Object.keys(F).filter(k => !F[k][2].length).length, n: Object.keys(F).length, ari: F[a][1].map(x => x[0]).join(';') }; });
  att('farmaci senza articoli', 0, X.senza); vero('aripiprazolo: agonista parziale D2', /D2 receptor partial agonist/.test(X.ari));

  console.log('\n── Sulla pagina ──');
  for (const [id, sc] of [['smm', 'trasportatori-glut'], ['scft', 'spettro-d8-racah'], ['smatserie', 'serie-funzioni-parametro']]) {
    await pg.evaluate(i => BSISpectraLive.calcolo.apriSezione(i), id); await pg.waitForFunction(i => document.querySelector('#' + i + ' .bsiCR'), id, { timeout: 20000 }).catch(() => {});
    const r = await pg.evaluate(async ([i, s]) => { const P = ms => new Promise(r => setTimeout(r, ms)), d = document.querySelector('#' + i + ' .bsiCR'); if (!d) return null; d.open = true; await P(120); const x = d.querySelector('[data-id="' + s + '"]'); x.open = true; await P(300); const o = x.querySelectorAll('.op'); o[0].click(); let g = 0, bp = [...x.querySelectorAll('button')].find(b => /primo passo/.test(b.textContent)); while (bp && bp.isConnected && g++ < 12) bp.click(); return { voce: /Ascolta/.test(x.textContent), op: o.length, ok: x.querySelectorAll('.op.ok').length, ris: /→/.test(x.textContent), cv: x.querySelectorAll('canvas').length, larga: document.documentElement.scrollWidth <= innerWidth + 1, uno: document.querySelectorAll('#' + i + ' .bsiCR').length }; }, [id, sc]);
    vero(id + ': riquadro con voce, quiz e risultato', r && r.voce && r.op >= 6 && r.ok === 1 && r.ris); vero(id + ': uno solo e senza scorrimento orizzontale', r && r.uno === 1 && r.larga); if (id === 'smm') vero(id + ': grafico vivo', r && r.cv === 1);
  }
  await pg.evaluate(() => BSILingue.imposta('en')); await pg.waitForTimeout(3200); vero('in inglese il riquadro si rifà', await pg.evaluate(() => /In depth/.test((document.querySelector('#smatserie .bsiCR') || {}).textContent)));
  att('errori JavaScript', '', errs.join(' | '));
  await b.close(); console.log('\n' + (ko ? '✗ ' : '✓ ') + ok + ' superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
