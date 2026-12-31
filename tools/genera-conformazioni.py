#!/usr/bin/env python3
"""genera-conformazioni.py — percorsi di conformazione per la scena «Conformazioni dal vero» (v367)

Uso:  python3 tools/genera-conformazioni.py models/conformazioni.json        (serve `pip install rdkit`)

RDKit, campo di forza MMFF94, molecole isolate, tutto rilassato tranne il moto che si guida:
  · etano e butano: rotazione attorno a un legame C–C, un fotogramma ogni 5°;
  · cicloesano (e metilcicloesano): dalla sedia alla sedia opposta, passando per la semisedia e per la barca ritorta,
    lungo il cammino di minima energia (nudged elastic band con immagine che sale).
Le energie sono quelle del campo di forza (kJ/mol, dal minimo): non sono misure, e la scena mette accanto i valori sperimentali.
"""
import json, sys
import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem, rdMolTransforms as MT, rdMolAlign as AL

KJ = 4.184
def nasce(smi, seme=7):
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); assert AllChem.EmbedMolecule(m, randomSeed=seme) == 0; AllChem.MMFFOptimizeMolecule(m, maxIters=5000); return m

def campo(m): return AllChem.MMFFGetMoleculeForceField(m, AllChem.MMFFGetMoleculeProperties(m))
def energia(m): return campo(m).CalcEnergy() * KJ
def rilassa(m, vincoli, k=20.0):
    for _ in range(6):
        f = campo(m)
        for (a, b, c, d, g) in vincoli: f.MMFFAddTorsionConstraint(a, b, c, d, False, g, g, k)
        if f.Minimize(maxIts=4000, forceTol=1e-6, energyTol=1e-9) == 0: break
    return energia(m)

def fissa(P, i, j, k):
    """i nell'origine, j sull'asse x, k nel piano xy"""
    o = P[i]; x = P[j] - o; x /= np.linalg.norm(x); y = P[k] - o; y -= x * (x @ y); y /= np.linalg.norm(y); return (P - o) @ np.array([x, y, np.cross(x, y)]).T

def ordina(m, A, B):
    """stesso fotogramma, idrogeni equivalenti rinominati così che il moto sia continuo"""
    from itertools import permutations
    C = B.copy()
    for a in m.GetAtoms():
        h = [v.GetIdx() for v in a.GetNeighbors() if v.GetAtomicNum() == 1]
        if len(h) > 1: q = min(permutations(h), key=lambda q: ((B[list(q)] - A[h]) ** 2).sum()); C[h] = B[list(q)]
    return C

def rotazione(smi, quat):
    """0–180° rilassando da entrambi i versi e tenendo l'energia più bassa; l'altra metà è l'immagine allo specchio"""
    m = nasce(smi); G = list(range(0, 181, 5)); me = {}
    for giro in (G, G[::-1], G):
        for g in giro:
            c = m.GetConformer(); MT.SetDihedralDeg(c, *quat, float(g)); e = rilassa(m, [(*quat, float(g))]); P = fissa(c.GetPositions(), quat[1], quat[2], quat[0]); P[:, 0] -= P[quat[2], 0] / 2
            if g not in me or e < me[g][0]: me[g] = (e, P)
    E = [me[g][0] for g in G]; Q = [me[0][1]]
    for g in G[1:]: Q.append(ordina(m, Q[-1], me[g][1]))
    for g in G[-2:0:-1]: Q.append(ordina(m, Q[-1], me[g][1] * [1, 1, -1])); E.append(me[g][0])
    return m, Q, E

def grad(m, P):
    f = campo(m); x = P.reshape(-1).tolist(); return f.CalcEnergy(x) * KJ, np.array(f.CalcGrad(x)).reshape(-1, 3) * KJ

def allinea(A, B, an):
    A = A - A[an].mean(0); V, _, W = np.linalg.svd(A.T @ B); D = np.diag([1, 1, np.sign(np.linalg.det(V @ W))]); return A @ (V @ D @ W)

def elastico(m, Q, an, giri=6000, k=150.0):
    """nudged elastic band con immagine che sale (Henkelman 2000): il cammino di minima energia fra due minimi"""
    Q = [q.copy() for q in Q]; n = len(Q); vel = [np.zeros_like(q) for q in Q]; dt = 0.0025
    for g in range(giri):
        EG = [grad(m, q) for q in Q]; E = [e for e, _ in EG]; su = int(np.argmax(E)); tot = 0
        for i in range(1, n - 1):
            a, b = Q[i + 1] - Q[i], Q[i] - Q[i - 1]
            if E[i + 1] > E[i] > E[i - 1]: tau = a
            elif E[i + 1] < E[i] < E[i - 1]: tau = b
            else:
                M, mi = max(abs(E[i + 1] - E[i]), abs(E[i - 1] - E[i])), min(abs(E[i + 1] - E[i]), abs(E[i - 1] - E[i])); tau = a * M + b * mi if E[i + 1] > E[i - 1] else a * mi + b * M
            tau = tau / np.linalg.norm(tau); F = -EG[i][1]; Fp = (F * tau).sum()
            F = F - 2 * Fp * tau if g > 1500 and i == su else F - Fp * tau + k * (np.linalg.norm(a) - np.linalg.norm(b)) * tau
            v = vel[i]; pw = (v * F).sum(); v = F * pw / (F * F).sum() if pw > 0 else v * 0; vel[i] = v + dt * F; s = dt * vel[i]; mx = np.abs(s).max(); Q[i] = Q[i] + (s if mx < 0.05 else s * 0.05 / mx); tot = max(tot, np.abs(F - (0 if i == su else 0)).max())
        for i in range(1, n): Q[i] = allinea(Q[i], Q[i - 1], an)
        if g > 1600 and tot < 2.0: break
    return Q, [grad(m, q)[0] for q in Q], g, tot

def anello(smi, an, per=16):
    """sedia → barca ritorta → sedia opposta: prima si guidano due diedri, poi il cammino si rilassa con l'elastico"""
    d = lambda k: [an[(k + q) % 6] for q in range(4)]
    for seme in range(1, 60):   # si parte da una sedia, non da una barca ritorta
        m = nasce(smi, seme); c = m.GetConformer(); ang = lambda k: MT.GetDihedralDeg(c, *d(k)); rilassa(m, [])
        if min(abs(ang(k)) for k in range(6)) > 45: break
    a0 = [ang(k) for k in range(6)]; print('  diedri della sedia', [round(a) for a in a0]); s = np.sign(a0[0]); T = [c.GetPositions()]
    for u in np.linspace(0, 1, 40)[1:]: rilassa(m, [(*d(0), a0[0] * (1 - u) - s * 32 * u)]); T.append(c.GetPositions())
    rilassa(m, []); T.append(c.GetPositions()); mezzo = len(T) - 1; b0, b3 = ang(0), ang(3)
    for u in np.linspace(0, 1, 40)[1:]: rilassa(m, [(*d(0), b0 * (1 - u) - a0[0] * u), (*d(3), b3 * (1 - u) - a0[3] * u)]); T.append(c.GetPositions())
    rilassa(m, []); T.append(c.GetPositions()); print('  diedri finali', [round(ang(k)) for k in range(6)])
    P = T[0] - T[0][an].mean(0); U = np.linalg.svd(P[an])[2]; U[2] *= np.sign(np.linalg.det(U)); O = [P @ U.T]
    for q in T[1:]: O.append(allinea(q, O[-1], an))
    fuori, E = [], []
    for (a, b) in ((0, mezzo), (mezzo, len(T) - 1)):
        X = O[a:b + 1]; L = np.concatenate([[0], np.cumsum([np.linalg.norm(X[i + 1] - X[i]) for i in range(len(X) - 1)])]); Y = []
        for z in np.linspace(0, L[-1], per + 1): i = min(len(X) - 2, max(0, np.searchsorted(L, z) - 1)); w = (z - L[i]) / max(1e-9, L[i + 1] - L[i]); Y.append(X[i] * (1 - w) + X[i + 1] * w)
        if fuori: Y = [allinea(Y[0], fuori[-1], an)] + Y[1:]; [Y.__setitem__(i, allinea(Y[i], Y[i - 1], an)) for i in range(1, len(Y))]
        Q, e, g, tot = elastico(m, Y, an); print('  elastico: giri', g, 'forza residua', round(tot, 2), 'kJ/mol/Å'); fuori += Q if not fuori else Q[1:]; E += e if not E else e[1:]
    return m, fuori, E, a0

def scrive(m, Q, E, extra=None):
    e0 = min(E); r = {'a': [a.GetSymbol() for a in m.GetAtoms()], 'l': [[b.GetBeginAtomIdx(), b.GetEndAtomIdx()] for b in m.GetBonds()], 'p': [[round(float(x), 3) for x in P.reshape(-1)] for P in Q], 'e': [round(e - e0, 2) for e in E]}
    r.update(extra or {}); return r

if __name__ == '__main__':
    fuori = {'nota': 'RDKit MMFF94, da tools/genera-conformazioni.py: non modificare a mano'}
    m, Q, E = rotazione('CC', (2, 0, 1, 5)); fuori['etano'] = scrive(m, Q, E, {'quat': [2, 0, 1, 5]})
    m, Q, E = rotazione('CCCC', (0, 1, 2, 3)); fuori['butano'] = scrive(m, Q, E, {'quat': [0, 1, 2, 3]})
    m, Q, E, a = anello('C1CCCCC1', [0, 1, 2, 3, 4, 5]); fuori['cicloesano'] = scrive(m, Q, E, {'anello': [0, 1, 2, 3, 4, 5]})
    m, Q, E, a = anello('CC1CCCCC1', [1, 2, 3, 4, 5, 6]); fuori['metilcicloesano'] = scrive(m, Q, E, {'anello': [1, 2, 3, 4, 5, 6]})
    for k, v in fuori.items():
        if k != 'nota':
            P = np.array(v['p']); s = np.abs(np.diff(P, axis=0)).max(); print(k, 'fotogrammi', len(v['e']), 'max', max(v['e']), 'salto massimo', round(float(s), 2), 'Å'); print('  ', v['e'])
    json.dump(fuori, open(sys.argv[1], 'w'), separators=(',', ':'), ensure_ascii=False)
