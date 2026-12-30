/* tools/riscontra-fonti.js — ogni DOI scritto nell'app confrontato con la scheda dell'archivio Crossref (v358)
 *
 *   node tools/riscontra-fonti.js --rete     chiede a Crossref le schede che mancano (circa 3 al secondo) e riscrive bsi-fonti-dati.js
 *   node tools/riscontra-fonti.js            senza rete: ricontrolla l'app contro le schede già scaricate; esce 1 se una fonte non torna
 *
 * La scheda è quella dell'archivio, non quella scritta da noi. Si riscontrano autore, anno, titolo, rivista, volume e
 * prima pagina: NON che l'articolo sostenga la frase accanto a cui è citato. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.resolve(__dirname, '..'), FILE = path.join(R, 'bsi-fonti-dati.js'), rete = process.argv.includes('--rete');
const leggi = f => fs.readFileSync(path.join(R, f), 'utf8');
const seme = process.argv.find(a => a.startsWith('--schede='));
/* opere citate per esteso il cui collegamento porta a un lavoro successivo che ne parla: nell'app sono dichiarate secondarie */
const SECONDARIE = ['10.1007/bf01475683', '10.1055/s-0040-1706902', '10.1007/978-3-030-85532-1_11'];
/* differenze guardate una per una e accettate, con il motivo */
const ACCETTATE = fs.existsSync(path.join(__dirname, 'fonti-accettate.json')) ? JSON.parse(leggi('tools/fonti-accettate.json')) : {};

function norma(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/ß/g, 'ss').replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/æ/gi, 'ae').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function pulito(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }

/* ── le citazioni dell'app ── */
function citazioni() {
  const C = [], add = (doi, file, a, b, campi) => C.push({ doi: doi.toLowerCase(), file, prima: a, dopo: b, campi });
  const M = leggi('bsi-maestri-dati.js'); let m;
  const reV = /\{"id":"([^"]+)","autori":"([^"]*)","anno":(-?\d+),"titolo":"((?:[^"\\]|\\.)*)","rivista":"((?:[^"\\]|\\.)*)"(?:,"vol":"([^"]*)")?(?:,"pag":"([^"]*)")?([^{}]*?)"sezioni"/g;
  while ((m = reV.exec(M))) { const d = /"doi":"([^"]+)"/.exec(m[8]) || /"url":"[^"]*?(10\.\d{4,9}\/[^"?#]+)"/.exec(m[8]); if (d) add(d[1], 'bsi-maestri-dati.js', '', '', { id: m[1], autore: m[2], anno: +m[3], titolo: JSON.parse('"' + m[4] + '"'), vol: m[6], pag: m[7] }); }
  ['bsi-chembl.js', 'bsi-corsi-dati.js'].forEach(f => { const s = leggi(f), re = /"([^"]+)":\s*\["((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)",\s*"?(\d{4})"?,\s*"(10\.[^"]+)"(?:,\s*"((?:[^"\\]|\\.)*)")?/g; while ((m = re.exec(s))) add(m[5], f, '', '', { id: m[1], titolo: JSON.parse('"' + m[2] + '"'), anno: +m[4], autore: m[6] }); });
  const visti = new Set(C.map(x => x.file));
  fs.readdirSync(R).filter(f => (/^bsi-.*\.js$/.test(f) || f === 'index.html') && !visti.has(f) && f !== 'bsi-fonti-dati.js').forEach(f => { const s = leggi(f), re = /10\.\d{4,9}\/(?:[^\s"'<>|\\`,«»]+<[^<>\s]+>\d[\w.;-]*|[^\s"'<>|\\`,«»]+)/g; while ((m = re.exec(s))) { let d = m[0].replace(/[.;:]+$/, ''); while (/\)$/.test(d) && (d.match(/\(/g) || []).length < (d.match(/\)/g) || []).length) d = d.slice(0, -1).replace(/[.;:]+$/, ''); if (/[…${}*[\]]/.test(d) || d.length < 9 || d === '10.1000/x' /* esempio nei commenti */) continue; add(d, f, s.slice(Math.max(0, m.index - 320), m.index), s.slice(m.index + d.length, m.index + d.length + 220)); } });
  return C;
}

/* ── la scheda dell'archivio, ridotta ai campi che si mostrano ── */
function riduci(x) {
  const a = (x.author || []).map(z => (z.family || z.name || '').replace(/,\s*([A-Z]\.\s*)+$/, '')).filter(Boolean), dp = k => x[k] && x[k]['date-parts'] && x[k]['date-parts'][0] && x[k]['date-parts'][0][0];
  const o = { a: a.slice(0, 3), n: a.length, y: dp('issued') || dp('published-print') || null, t: pulito((x.title || [])[0]), r: pulito((x['container-title'] || [])[0]), v: x.volume || '', p: x.page || '' };
  if (dp('published-print') && dp('published-print') !== o.y) o.y2 = dp('published-print');
  if ((x['original-title'] || [])[0]) o.t0 = pulito(x['original-title'][0]);
  const u = (x['updated-by'] || []).map(z => z.type); if (/^\s*(retracted|withdrawn)\b/i.test(o.t) || u.some(z => /retraction|withdrawal/.test(z))) o.rit = 1; else if (u.some(z => /correction|erratum|corrigendum/.test(z))) o.corr = 1;
  return o;
}
function chiedi(d) {
  for (let i = 0; i < 7; i++) {
    const s = execFileSync('curl', ['-s', '-L', '-m', '20', '-w', '\n%{http_code}', '-A', 'BioSpecInfo-verifica/1.0 (mailto:biospecinfo@users.noreply.github.com)', 'https://api.crossref.org/works/' + encodeURIComponent(d)], { encoding: 'utf8', maxBuffer: 3e7 }), k = s.lastIndexOf('\n'), c = s.slice(k + 1);
    execFileSync('sleep', [c === '200' || c === '404' ? '0.4' : String(3 * Math.pow(2, i))]); if (c === '200') return JSON.parse(s.slice(0, k)).message; if (c === '404') return null;
  } return undefined;
}

function confronta(c, s) {
  const p = [], T = norma(s.t + ' ' + (s.t0 || '')), au = s.a.map(norma), anni = [s.y, s.y2].filter(Boolean), par = z => norma(z).split(' ').filter(w => w.length > 3);
  if (s.rit) p.push('RITIRATO');
  if (c.campi) {
    const f = c.campi, w = par(s.t), n = norma(f.titolo), w2 = par(f.titolo);
    if (anni.length && !anni.includes(f.anno)) p.push('anno: ' + f.anno + ' ≠ ' + anni.join('/'));
    if (f.autore && au.length && !au.some(z => z && norma(f.autore).includes(z.split(' ').pop()))) p.push('autore: ' + f.autore + ' ≠ ' + s.a.join(', '));
    if (w.length && w2.length && w.filter(z => n.includes(z)).length / w.length < 0.6 && w2.filter(z => T.includes(z)).length / w2.length < 0.6) p.push('titolo: ' + f.titolo + ' ≠ ' + s.t);
    if (f.vol && s.v && !norma(f.vol).split(' ').includes(norma(s.v)) && norma(s.v) !== norma(f.vol)) p.push('volume: ' + f.vol + ' ≠ ' + s.v);
    if (f.pag && s.p) { const a = (norma(f.pag).split(' ')[0]), b = (norma(s.p).split(' ')[0]); if (a !== b) p.push('pagina: ' + f.pag + ' ≠ ' + s.p); }
  } else {
    const q = norma(c.prima + ' ' + c.dopo), W = q.split(' '), w = par(s.t), tit = w.length && w.filter(z => q.includes(z)).length / w.length >= 0.6, vp = s.v && s.p && W.includes(norma(s.v)) && W.includes(norma(s.p).split(' ')[0]);
    const ha = [anni.some(y => W.includes(String(y))), au.some(z => z && W.includes(z.split(' ').pop())), tit || vp].filter(Boolean).length;
    if (ha < 2) p.push('nel testo accanto non si riconosce l’opera: ' + s.a[0] + ' ' + s.y + ', ' + s.t.slice(0, 70));
  } return p;
}

const C = citazioni(), doi = [...new Set(C.map(c => c.doi))].sort(); let F = { data: null, s: {} };
if (fs.existsSync(FILE)) { const g = {}; new Function('window', fs.readFileSync(FILE, 'utf8'))(g); F = g.BSIFontiDati; }
if (rete) {
  const pre = seme ? JSON.parse(fs.readFileSync(seme.slice(9), 'utf8')) : {}, low = {}; Object.keys(pre).forEach(k => { low[k.toLowerCase()] = pre[k]; });
  const N = {}; const salva = q => { if (seme) { fs.writeFileSync(seme.slice(9) + '.parz', JSON.stringify(q)); } }; if (seme && fs.existsSync(seme.slice(9) + '.parz')) F.s = Object.assign(JSON.parse(fs.readFileSync(seme.slice(9) + '.parz', 'utf8')), F.s);
  doi.forEach((d, i) => { if (F.s[d]) { N[d] = F.s[d]; return; } const x = low[d] || chiedi(d); if (x === undefined) { console.log('… nessuna risposta per ' + d + ': si riprova al prossimo giro'); return; } N[d] = x ? riduci(x) : { no: 1 }; if (!low[d]) salva(N); if (i % 50 === 0) console.log(i + '/' + doi.length); });
  Object.keys(N).forEach(k => { delete N[k].nota; if (N[k].a) N[k].a = N[k].a.map(z => z.replace(/,\s*([A-Z]\.\s*)+$/, '')); if (ACCETTATE[k]) N[k].nota = ACCETTATE[k]; });
  F = { data: new Date().toISOString().slice(0, 10), s: N };
  fs.writeFileSync(FILE, '/* bsi-fonti-dati.js — schede bibliografiche restituite da Crossref (metadati liberi) per ogni DOI citato nell\'app.\n   GENERATO da tools/riscontra-fonti.js --rete: non si scrive a mano. */\n(function (g) { g.BSIFontiDati = {"data":"' + F.data + '","s":{\n' + Object.keys(N).map(k => JSON.stringify(k) + ':' + JSON.stringify(N[k])).join(',\n') + '\n}}; })(typeof window !== "undefined" ? window : globalThis);\n');
}
let male = 0, acc = 0, sec = 0, senza = [];
C.forEach(c => { const s = F.s[c.doi]; if (!s || s.no) { if (!senza.includes(c.doi)) senza.push(c.doi); if (!ACCETTATE[c.doi]) { male++; console.log('✗ ' + c.doi + ' [' + c.file + '] ' + (s ? 'non esiste su Crossref' : 'scheda mai scaricata')); } return; } const p = confronta(c, s); if (!p.length) return; if (SECONDARIE.includes(c.doi)) { sec++; return; } if (ACCETTATE[c.doi]) { acc++; return; } male++; console.log('✗ ' + c.doi + ' [' + c.file + (c.campi ? ' ' + c.campi.id : '') + '] ' + p.join(' | ')); });
console.log(doi.length + ' DOI in ' + C.length + ' citazioni · schede ' + Object.values(F.s).filter(x => !x.no).length + ' · ' + sec + ' secondarie dichiarate · ' + acc + ' differenze accettate · ' + Object.values(F.s).filter(x => x.corr).length + ' con rettifica · ' + Object.values(F.s).filter(x => x.rit).length + ' ritirate · ' + male + ' da sistemare');
if (male) process.exitCode = 1;
