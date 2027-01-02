#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════════════
   genera-impronte — scrive in sw.js l'impronta di ogni file precaricato (v376)

   Il service worker serve i file dalla memoria e, a ogni versione, scarica solo
   quelli cambiati: lo capisce confrontando queste impronte. Una impronta vecchia
   farebbe restare sul telefono un file superato, quindi va rifatta DOPO l'ultima
   modifica: la chiama genera-sbom.js, e il banco test_sw controlla che combacino.

   USO   node tools/genera-impronte.js            riscrive
         node tools/genera-impronte.js --verifica esce con 1 se non combaciano
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), F = path.join(R, 'sw.js');
const s = fs.readFileSync(F, 'utf8'), lista = s.slice(s.indexOf('var PRECACHE'), s.indexOf('];', s.indexOf('var PRECACHE'))).replace(/\/\/.*$/gm, '').match(/'\.\/[^']*'/g).map(x => x.slice(1, -1));
const doppi = lista.filter((x, i) => lista.indexOf(x) !== i), manca = lista.filter(x => !fs.existsSync(path.join(R, x))), M = {};
lista.forEach(x => { if (!manca.includes(x)) M[x] = crypto.createHash('sha256').update(fs.readFileSync(path.join(R, x))).digest('hex').slice(0, 10); });
const n = s.replace(/\/\*IMPRONTE\*\/[\s\S]*?\/\*FINE\*\//, () => '/*IMPRONTE*/var IMPRONTE = ' + JSON.stringify(M) + ';/*FINE*/');
if (manca.length) console.log('✗ nel precarico ma non su disco: ' + manca.join(', ')); if (doppi.length) console.log('· ripetuti: ' + doppi.join(', '));
if (process.argv.includes('--verifica')) { const pari = n === s && !manca.length; console.log((pari ? '✓' : '✗') + ' impronte di ' + lista.length + ' file ' + (pari ? 'esatte' : 'NON aggiornate: node tools/genera-impronte.js')); process.exit(pari ? 0 : 1); }
if (n !== s) fs.writeFileSync(F, n); console.log('→ sw.js: impronte di ' + Object.keys(M).length + ' file'); process.exit(manca.length ? 1 : 0);
