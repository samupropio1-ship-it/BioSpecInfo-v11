#!/usr/bin/env python3
"""genera-conformeri.py — le conformazioni 3D delle molecole di Spectra (v360)

Uso:  python3 tools/genera-conformeri.py smiles.json bsi-conformeri-dati.js [processi]
      (serve `pip install rdkit`; smiles.json è un elenco di SMILES presi dall'app)

Metodo: ETKDGv3 (Riniker & Landrum, J. Chem. Inf. Model. 55, 2562 (2015), doi 10.1021/acs.jcim.5b00654) per al massimo
40 conformazioni di partenza (8 per le molecole più grandi), poi minimizzazione MMFF94 (Halgren, J. Comput. Chem. 17, 490 (1996),
doi 10.1002/(SICI)1096-987X(199604)17:5/6<490::AID-JCC1>3.0.CO;2-P).
Nelle catene di CH2 metà delle partenze è messa a zig-zag. Il campo di forze lavora nel vuoto, dove le catene si ripiegano su sé stesse: fra le conformazioni entro 5 kcal/mol
dalla più bassa si tiene la più distesa. È una conformazione calcolata, non misurata.
Chi non ha parametri MMFF94 (metalli) resta fuori: l'app usa allora il suo motore interno.

Formato: SMILES → base64 di [n, m, Z × n, (a, b, ordine) × m, xyz int16 little-endian in centesimi di Å];
ordine: 1, 2, 3 oppure 4 = aromatico. Dopo il base64, «?» se un centro stereogenico non è specificato nello SMILES.
"""
import base64, json, os, struct, sys
from multiprocessing import Pool
from rdkit import Chem, RDLogger, rdBase
from rdkit.Chem import AllChem, Descriptors3D, rdMolTransforms

RDLogger.DisableLog('rdApp.*')

def urto(m, i):
    """due atomi pesanti a tre o più legami (o in frammenti diversi) più vicini di 2,2 Å: succede con i sali, dove lo ione cade sull'altro"""
    X = m.GetConformer(i).GetPositions(); T = Chem.GetDistanceMatrix(m); h = [a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() > 1]
    return any(T[a][b] >= 3 and ((X[a] - X[b]) ** 2).sum() < 2.2 ** 2 for a in h for b in h if b < a)

CATENA = Chem.MolFromSmarts('[#6]~[CX4H2;!R]-[CX4H2;!R]~[#6]')

def zigzag(m, ids):
    """metà delle partenze ha le catene di CH2 già tutte anti (180°): nelle catene lunghe il caso da solo non le trova"""
    q = {tuple(sorted(t[1:3])): t for t in m.GetSubstructMatches(CATENA)}
    for i in ids:
        for t in q.values(): rdMolTransforms.SetDihedralDeg(m.GetConformer(i), *t, 180.0)

def una(smi):
    m = Chem.MolFromSmiles(smi)
    if m is None: return smi, None, 'illeggibile'
    dub = any(c[1] == '?' for c in Chem.FindMolChiralCenters(m, includeUnassigned=True, useLegacyImplementation=False))
    m = Chem.AddHs(m)
    n = m.GetNumAtoms()
    if n > 220 or m.GetNumBonds() > 250: return smi, None, 'troppo grande'
    if not AllChem.MMFFHasAllMoleculeParams(m): return smi, None, 'senza parametri MMFF94'
    p = AllChem.ETKDGv3(); p.randomSeed = 20261230; p.maxIterations = 200; p.timeout = 60
    quante = 1 if n < 6 else 40 if n < 60 else 20 if n < 90 else 8
    ids = [i for i in AllChem.EmbedMultipleConfs(m, quante, p) if i >= 0]  # −1 = tempo scaduto
    if not ids:
        p.useRandomCoords = True; ids = [i for i in AllChem.EmbedMultipleConfs(m, 4, p) if i >= 0]
    if not ids: return smi, None, 'non si incastra'
    zigzag(m, ids[: len(ids) // 2])
    r = AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=1500)
    E = [(e, i) for i, (_, e) in zip(ids, r) if not urto(m, i)]
    if not E: return smi, None, 'atomi sovrapposti'
    e0 = min(E)[0]
    i = max((Descriptors3D.RadiusOfGyration(m, confId=i), -i) for e, i in E if e <= e0 + 5)[1] * -1
    X = m.GetConformer(i).GetPositions(); X = X - X.mean(axis=0)
    o = {Chem.BondType.SINGLE: 1, Chem.BondType.DOUBLE: 2, Chem.BondType.TRIPLE: 3, Chem.BondType.AROMATIC: 4}
    B = [(b.GetBeginAtomIdx(), b.GetEndAtomIdx(), o.get(b.GetBondType(), 1)) for b in m.GetBonds()]
    d = bytes([n, len(B)] + [a.GetAtomicNum() for a in m.GetAtoms()] + [k for b in B for k in b]) + b''.join(struct.pack('<3h', *(int(round(100 * c)) for c in x)) for x in X)
    return smi, base64.b64encode(d).decode() + ('?' if dub else ''), ''

if __name__ == '__main__':
    L = json.load(open(sys.argv[1], encoding='utf8')); fuori = []; dati = {}; parz = sys.argv[2] + '.parziale'
    if os.path.exists(parz):  # riprende da dove si era fermato
        for r in open(parz, encoding='utf8'):
            if r.endswith('\n'): s, b, w = json.loads(r); (dati.__setitem__(s, b) if b else fuori.append((s, w)))
    visti = set(dati) | {s for s, _ in fuori}; L = [s for s in L if s not in visti]
    with Pool(int(sys.argv[3]) if len(sys.argv) > 3 else 2) as p:
        for smi, b, perche in p.imap_unordered(una, sorted(L, key=len)):
            open(parz, 'a', encoding='utf8').write(json.dumps([smi, b, perche]) + '\n')
            if b: dati[smi] = b
            else: fuori.append((smi, perche))
    with open(sys.argv[2], 'w', encoding='utf8') as f:
        f.write('/* bsi-conformeri-dati.js — conformazioni 3D calcolate con RDKit ' + rdBase.rdkitVersion + ' (ETKDGv3 + MMFF94) da tools/genera-conformeri.py. Non modificare a mano. */\n(typeof window !== "undefined" ? window : globalThis).BSI_CONFORMERI = ' + json.dumps({k: dati[k] for k in sorted(dati)}, ensure_ascii=False, separators=(',', ':')).replace('","', '",\n"') + ';\n')
    if os.path.exists(parz): os.remove(parz)
    print(len(dati), 'molecole ·', len(fuori), 'fuori:', fuori)
