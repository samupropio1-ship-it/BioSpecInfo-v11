#!/usr/bin/env python3
"""genera-scene-molecole.py — geometrie calcolate per le scene «isoprene», «pentosi» e «noe» (v367)

Uso:  python3 tools/genera-scene-molecole.py models/scene-molecole.json        (serve `pip install rdkit`)

RDKit ETKDGv3 + MMFF94, molecole isolate. Le catene sono tenute distese a mano (angoli diedri fissati) perché si leggano:
in acqua si piegano e, per gli zuccheri, si chiudono ad anello. Gli zuccheri sono nella forma aperta, quella su cui lavorano
transchetolasi e transaldolasi. La stereochimica è imposta come codici R/S e ricontrollata; la stricnina con l'InChIKey.
"""
import itertools, json, sys
import numpy as np
from rdkit import Chem, RDLogger
from rdkit.Chem import AllChem, rdMolTransforms as MT
from rdkit.Chem.EnumerateStereoisomers import EnumerateStereoisomers
RDLogger.DisableLog('rdApp.*')

def nasce(m, seme=11):
    m = Chem.AddHs(m); p = AllChem.ETKDGv3(); p.randomSeed = seme
    if AllChem.EmbedMolecule(m, p) < 0: p.useRandomCoords = True; assert AllChem.EmbedMolecule(m, p) == 0
    return m

def rilassa(m, diedri=(), giri=4000, k=200.0):
    P = AllChem.MMFFGetMoleculeProperties(m); assert P, 'parametri MMFF94 mancanti'
    f = AllChem.MMFFGetMoleculeForceField(m, P)
    for (a, b, c, d, g) in diedri: f.MMFFAddTorsionConstraint(a, b, c, d, False, g - 2, g + 2, k)
    f.Minimize(maxIts=giri); return m.GetConformer().GetPositions()

def idro(m, i): return [v.GetIdx() for v in m.GetAtomWithIdx(i).GetNeighbors() if v.GetAtomicNum() == 1]
def un(v): return v / np.linalg.norm(v)

# ── catena isoprenica: otto unità testa-coda, tutti i doppi legami E ─────────────────────────────
def prenile(N=8):
    smi = 'C/C(C)=C/C' * N + 'O'; base = nasce(Chem.MolFromSmiles(smi)); meglio = None
    U = [dict(c4=5 * i, c3=5 * i + 1, c5=5 * i + 2, c2=5 * i + 3, c1=5 * i + 4) for i in range(N)]
    for sa, sb, alt in itertools.product((1, -1), (1, -1), (1, -1)):
        m = Chem.Mol(base); D = []
        for i in range(N - 1):
            u, w = U[i], U[i + 1]; s = alt ** i
            D += [(u['c3'], u['c2'], u['c1'], w['c4'], 115 * sa * s), (u['c2'], u['c1'], w['c4'], w['c3'], 180), (u['c1'], w['c4'], w['c3'], w['c2'], 115 * sb * s)]
        for a, b, c, d, g in D: MT.SetDihedralDeg(m.GetConformer(), a, b, c, d, float(g))
        X = rilassa(m, D); L = np.linalg.norm(X[U[-1]['c1']] - X[0])
        if meglio is None or L > meglio[0]: meglio = (L, m, X)
    L, m, X = meglio; X = X - X[:5 * N].mean(0); ass = un(X[U[-1]['c1']] - X[0])
    _, _, V = np.linalg.svd(X[:5 * N]); R = np.array([ass, un(V[1] - V[1] @ ass * ass), [0, 0, 0]]); R[2] = np.cross(R[0], R[1]); X = X @ R.T
    # il pirofosfato: stesso frammento appoggiato al C1 di ogni unità
    q = nasce(Chem.MolFromSmiles('CC(C)=CCOP(=O)([O-])OP(=O)([O-])[O-]')); d1 = [(3, 4, 5, 6, 180), (4, 5, 6, 9, 180), (5, 6, 9, 10, 180)]
    for a in d1: MT.SetDihedralDeg(q.GetConformer(), *a[:4], 180.0)
    Q = rilassa(q, d1); opp = [5, 6, 7, 8, 9, 10, 11, 12, 13]; fuori = []
    for i, u in enumerate(U):
        seg = U[i + 1]['c4'] if i + 1 < N else 5 * N
        def terna(c2, c1, x): z = un(x - c1); y = un((c2 - c1) - (c2 - c1) @ z * z); return np.array([np.cross(y, z), y, z])
        A = terna(Q[3], Q[4], Q[5]); B = terna(X[u['c2']], X[u['c1']], X[seg]); best = None
        O = [(p - Q[4]) @ A.T @ B for p in Q[opp]]; asse = un(X[seg] - X[u['c1']])
        for g in range(0, 360, 10):
            th = np.radians(g); W = []
            for v in O[1:]:
                v = v - O[0]; W.append(v * np.cos(th) + np.cross(asse, v) * np.sin(th) + asse * (asse @ v) * (1 - np.cos(th)) + O[0] + X[u['c1']])
            W = np.array([O[0] + X[u['c1']]] + W); dentro = [k for k in range(5 * (i + 1)) if k not in (u['c1'],)]
            vic = min(np.linalg.norm(a - X[k]) for a in W[1:] for k in dentro); punti = W[-1][0] + (0 if vic > 2.6 else -50)
            if best is None or punti > best[0]: best = (punti, W)
        c = [u[k] for k in ('c1', 'c2', 'c3', 'c4', 'c5')]; h4 = idro(m, u['c4'])
        n = un(np.cross(X[u['c1']] - X[u['c2']], X[u['c3']] - X[u['c2']])); extra = X[h4[2]] if i == 0 else X[u['c2']] + 1.0 * n
        at = [X[k] for k in c] + [X[k] for k in idro(m, u['c1'])] + [X[k] for k in idro(m, u['c2'])] + [X[k] for k in h4[:2]] + [X[k] for k in idro(m, u['c5'])] + [extra] + list(best[1])
        assert len(at) == 23, len(at); fuori.append(np.round(at, 3).tolist())
    print('prenile: passo medio %.2f Å per unità' % (L / N)); return fuori

# ── zuccheri fosfato in forma aperta: per ogni carbonio C, O, Ha, Hb, H dell'ossidrile (null se non c'è) ──
ZUC = {'Xu5P': ('OCC(=O)C(O)C(O)COP(=O)([O-])[O-]', {3: 'S', 4: 'R'}), 'R5P': ('O=CC(O)C(O)C(O)COP(=O)([O-])[O-]', {2: 'R', 3: 'R', 4: 'R'}), 'G3P': ('O=CC(O)COP(=O)([O-])[O-]', {2: 'R'}),
       'S7P': ('OCC(=O)C(O)C(O)C(O)C(O)COP(=O)([O-])[O-]', {3: 'S', 4: 'R', 5: 'R', 6: 'R'}), 'F6P': ('OCC(=O)C(O)C(O)C(O)COP(=O)([O-])[O-]', {3: 'S', 4: 'R', 5: 'R'}), 'E4P': ('O=CC(O)C(O)COP(=O)([O-])[O-]', {2: 'R', 3: 'R'})}
def zucchero(nome):
    smi, rs = ZUC[nome]; giusto = None
    for z in EnumerateStereoisomers(Chem.MolFromSmiles(smi)):
        Chem.AssignStereochemistry(z, cleanIt=True, force=True); C = [a.GetIdx() for a in z.GetAtoms() if a.GetAtomicNum() == 6]
        if {i + 1: z.GetAtomWithIdx(c).GetProp('_CIPCode') for i, c in enumerate(C) if z.GetAtomWithIdx(c).HasProp('_CIPCode')} == rs: assert giusto is None; giusto = z
    m = nasce(giusto); C = [a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() == 6]; P = [a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() == 15][0]
    ox = lambda c: [v.GetIdx() for v in m.GetAtomWithIdx(c).GetNeighbors() if v.GetAtomicNum() == 8][0]; oe = ox(C[-1]); fila = C + [oe, P]
    D = [(*fila[i:i + 4], 180) for i in range(len(fila) - 3)]
    for a in D: MT.SetDihedralDeg(m.GetConformer(), *a[:4], 180.0)
    X = rilassa(m, D); Chem.AssignStereochemistryFrom3D(m)
    assert {i + 1: m.GetAtomWithIdx(c).GetProp('_CIPCode') for i, c in enumerate(C) if m.GetAtomWithIdx(c).HasProp('_CIPCode')} == rs, nome
    z = un(X[C[0]] - X[C[-1]]); lat = X[C[-2]] - X[C[-1]]; x = un(lat - lat @ z * z); R = np.array([x, np.cross(z, x), z]); X = (X - X[C[-1]]) @ R.T
    r = lambda k: np.round(X[k], 3).tolist(); fuori = []
    for c in C: o = ox(c); h = idro(m, c); ho = idro(m, o); fuori.append([r(c), r(o), r(h[0]) if h else None, r(h[1]) if len(h) > 1 else None, r(ho[0]) if ho else None, 2 if m.GetBondBetweenAtoms(c, o).GetBondType() == Chem.BondType.DOUBLE else 1])
    return {'c': fuori, 'p': [r(P)] + [r(v.GetIdx()) for v in m.GetAtomWithIdx(P).GetNeighbors() if v.GetIdx() != oe]}

def stricnina():
    m = Chem.MolFromSmiles('C1CN2CC3=CCO[C@H]4CC(=O)N5[C@H]6[C@H]4[C@H]3C[C@H]2[C@@]61C7=CC=CC=C75'); assert Chem.MolToInchiKey(m) == 'QMGVPVSNSZLJIA-FVWCLLPLSA-N', Chem.MolToInchiKey(m)
    m = nasce(m); X = rilassa(m); X = X - X.mean(0); o = {Chem.BondType.SINGLE: 1, Chem.BondType.DOUBLE: 2, Chem.BondType.AROMATIC: 1.5}
    return {'el': [a.GetSymbol() for a in m.GetAtoms()], 'x': np.round(X, 3).tolist(), 'leg': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), o[b.GetBondType()]] for b in m.GetBonds()]}

if __name__ == '__main__':
    d = {'nota': 'RDKit ETKDGv3 + MMFF94, da tools/genera-scene-molecole.py: non modificare a mano', 'prenile': prenile(), 'zuccheri': {k: zucchero(k) for k in ZUC}, 'stricnina': stricnina()}
    s = json.dumps(d, separators=(',', ':')); open(sys.argv[1], 'w').write(s); X = np.array(d['stricnina']['x']); H = [i for i, e in enumerate(d['stricnina']['el']) if e == 'H']
    r = sorted(np.linalg.norm(X[a] - X[b]) for a in H for b in H if a < b); q = [min(abs(z - t) for z in r) for t in np.arange(1.8, 5.01, 0.1)]
    print('stricnina:', len(X), 'atomi; scarto massimo sulle distanze H–H richieste %.3f Å' % max(q)); print(len(s) // 1024, 'kB')
