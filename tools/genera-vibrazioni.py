#!/usr/bin/env python3
"""tools/genera-vibrazioni.py — i modi normali veri delle molecole (v364). BioSpecInfo · © Samuele Pio Provenzano

Per ogni molecola: geometria di partenza RDKit (ETKDGv3 + MMFF94), ottimizzazione B3LYP/6-31G(d) con PySCF,
Hessiana analitica, modi normali e intensità infrarosse dalla derivata analitica del momento di dipolo
(risposta CPKS dell'Hessiana). Le frequenze armoniche si scalano di 0,9614 (Scott e Radom, J. Phys. Chem. 1996,
100, 16502, doi:10.1021/jp960976r). Molecola isolata: niente legami a idrogeno, niente anarmonicità.

    python3 genera-vibrazioni.py CARTELLA_JSON [id …]     calcola (minuti per molecola)
    python3 genera-vibrazioni.py CARTELLA_JSON --unisci USCITA.json
    python3 genera-vibrazioni.py --prova                  confronto della derivata del dipolo con le differenze finite
"""
import json, os, sys
import numpy as np
SCALA = 0.9614
DF = bool(os.environ.get('BSI_DF'))   # integrali a due elettroni con density fitting: sopra 9 atomi sempre; sull'etanolo lo scarto massimo è 0,2 cm⁻¹ e 0,07 km/mol
MOL = {  # id: (SMILES, italiano, inglese)
    'acqua': ('O', 'Acqua', 'Water'), 'co2': ('O=C=O', 'Anidride carbonica', 'Carbon dioxide'), 'ammoniaca': ('N', 'Ammoniaca', 'Ammonia'), 'metano': ('C', 'Metano', 'Methane'),
    'formaldeide': ('C=O', 'Formaldeide', 'Formaldehyde'), 'acetonitrile': ('CC#N', 'Acetonitrile', 'Acetonitrile'), 'etanolo': ('CCO', 'Etanolo', 'Ethanol'), 'acetone': ('CC(C)=O', 'Acetone', 'Acetone'),
    'acido_acetico': ('CC(=O)O', 'Acido acetico', 'Acetic acid'), 'acetammide': ('CC(N)=O', 'Acetammide', 'Acetamide'), 'benzene': ('c1ccccc1', 'Benzene', 'Benzene'), 'nitrobenzene': ('O=[N+]([O-])c1ccccc1', 'Nitrobenzene', 'Nitrobenzene'),
    'paracetamolo': ('CC(=O)Nc1ccc(O)cc1', 'Paracetamolo', 'Paracetamol'), 'aspirina': ('CC(=O)Oc1ccccc1C(=O)O', 'Aspirina', 'Aspirin'), 'caffeina': ('Cn1cnc2c1c(=O)n(C)c(=O)n2C', 'Caffeina', 'Caffeine')}
BOHR = 0.529177210903; AMU = 1822.888486209


def campo(mol):
    from pyscf import dft
    mf = dft.RKS(mol); mf.xc = 'b3lypg'; mf.grids.level = 3; mf.conv_tol = 1e-10; mf = mf.density_fit(auxbasis='def2-universal-jkfit') if DF or mol.natm > 9 else mf; return mf   # b3lypg: la forma di Gaussian (VWN3)


def derivata_dipolo(mol, mf, mo1):
    """dμ_c/dR_Ax in unità atomiche: (natomi, 3 x, 3 c)"""
    r = mol.intor('int1e_r'); C = mf.mo_coeff[:, mf.mo_occ > 0]; D = mf.make_rdm1(); irp = mol.intor('int1e_irp').reshape(3, 3, mol.nao, mol.nao)   # ⟨i| r_c ∇_x |j⟩
    out = np.zeros((mol.natm, 3, 3)); sl = mol.aoslice_by_atom()
    for a in range(mol.natm):
        m = np.asarray(mo1[a]).reshape(3, mol.nao, -1); d1 = 2 * np.einsum('xpi,qi->xpq', m, C); d1 = d1 + d1.transpose(0, 2, 1); p, q = sl[a, 2:]
        out[a] = -np.einsum('xpq,cpq->xc', d1, r) + 2 * np.einsum('cxij,ij->xc', irp[:, :, :, p:q], D[:, p:q]) + mol.atom_charge(a) * np.eye(3)
    return out


def calcola(nome, smi, ottimizza=True):
    from pyscf import gto
    from rdkit import Chem
    from rdkit.Chem import AllChem
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); AllChem.EmbedMolecule(m, randomSeed=7); AllChem.MMFFOptimizeMolecule(m, maxIters=2000)
    El = [a.GetSymbol() for a in m.GetAtoms()]; X = m.GetConformer().GetPositions()
    mol = gto.M(atom=[(e, tuple(x)) for e, x in zip(El, X)], basis='6-31g*', verbose=0, max_memory=3500)
    if ottimizza:
        from pyscf.geomopt.geometric_solver import optimize
        mol = optimize(campo(mol), maxsteps=120, convergence_energy=1e-7, convergence_grms=5e-5, convergence_gmax=1e-4, convergence_drms=4e-4, convergence_dmax=6e-4)
    mf = campo(mol); mf.kernel(); assert mf.converged; H = mf.Hessian(); preso = {}; vecchia = H.solve_mo1

    def spia(*a, **k):
        r = vecchia(*a, **k); preso['mo1'] = r[0]; return r
    H.solve_mo1 = spia; h = H.kernel(); mo1 = preso['mo1']
    if isinstance(mo1, str):
        from pyscf import lib
        mo1 = [lib.chkfile.load(mo1, 'scf_mo1/%d' % a) for a in range(mol.natm)]
    dmu = derivata_dipolo(mol, mf, mo1); n = mol.natm; ms = mol.atom_mass_list(isotope_avg=False) ; X = mol.atom_coords()
    F = h.transpose(0, 2, 1, 3).reshape(3 * n, 3 * n); w = np.repeat(ms, 3) ** -0.5; F = F * w[:, None] * w[None]
    # si tolgono traslazioni e rotazioni
    c = (X * ms[:, None]).sum(0) / ms.sum(); B = []
    for k in range(3):
        e = np.zeros(3); e[k] = 1; B += [(np.tile(e, (n, 1)) / w.reshape(n, 3)).ravel(), (np.cross(e, X - c) / w.reshape(n, 3)).ravel()]
    U, s, _ = np.linalg.svd(np.array(B).T, full_matrices=False); U = U[:, s > 1e-3 * s[0]]; P = np.eye(3 * n) - U @ U.T; e, V = np.linalg.eigh(P @ F @ P)
    j = np.argsort(np.abs(e))[U.shape[1]:]; j = j[np.argsort(e[j])]; e, V = e[j], V[:, j]
    nu = np.sign(e) * np.sqrt(np.abs(e) / AMU) * 219474.6313632; L = V * w[:, None]   # spostamenti cartesiani per √amu
    I = (np.einsum('axc,axm->mc', dmu, L.reshape(n, 3, -1)) ** 2).sum(1) * 974.8801   # km/mol: (e/√amu)²·974,88
    lega = [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), 1.5 if b.GetIsAromatic() else b.GetBondTypeAsDouble()] for b in m.GetBonds()]
    print(nome, 'E', round(mf.e_tot, 6), 'regola di somma', np.abs(dmu.sum(0)).max().round(4), 'modi', [(int(round(a)), round(float(b), 1)) for a, b in zip(nu * SCALA, I)], flush=True)
    return dict(id=nome, smiles=smi, energia=round(float(mf.e_tot), 6), el=El, x=np.round((X - c) * BOHR, 4).tolist(), leg=lega,
                modi=[[round(float(a * SCALA), 1), round(float(b), 2), np.round(L[:, k] / np.abs(L[:, k]).max(), 3).tolist()] for k, (a, b) in enumerate(zip(nu, I))])


def prova():
    from pyscf import gto
    def dip(d):
        q = campo(gto.M(atom=[('O', (0, 0, 0)), ('H', (.02 + d, .757, .587)), ('H', (0, -.757, .587))], basis='6-31g*', verbose=0)); q.kernel(); return q.dip_moment(unit='AU', verbose=0), q
    _, mf = dip(0); H = mf.Hessian(); p = {}; v = H.solve_mo1; H.solve_mo1 = lambda *a, **k: p.setdefault('m', v(*a, **k)); H.kernel(); a = derivata_dipolo(mf.mol, mf, p['m'][0])[1, 0]; d = 1e-3; f = (dip(d)[0] - dip(-d)[0]) / (2 * d / BOHR)
    print('analitica', a, 'differenze finite', f); assert np.abs(a - f).max() < 2e-3


if __name__ == '__main__':
    if sys.argv[1] == '--prova': prova(); sys.exit()
    C = sys.argv[1]; os.makedirs(C, exist_ok=True)
    if sys.argv[2:3] == ['--unisci']:
        r = []
        for k, (s, it, en) in MOL.items():
            f = os.path.join(C, k + '.json')
            if os.path.exists(f): d = json.load(open(f)); d['nome'] = [it, en]; d['modi'] = [[a, b, [int(round(z * 1000)) for z in v]] for a, b, v in d['modi']]; r.append(d)
        json.dump({'metodo': 'B3LYP/6-31G(d), PySCF, fattore 0,9614', 'mol': r}, open(sys.argv[3], 'w'), separators=(',', ':'), ensure_ascii=False); print(len(r), os.path.getsize(sys.argv[3])); sys.exit()
    for k in sys.argv[2:] or MOL:
        json.dump(calcola(k, MOL[k][0]), open(os.path.join(C, k + '.json'), 'w'))
