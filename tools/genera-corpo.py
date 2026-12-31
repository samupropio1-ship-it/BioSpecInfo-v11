#!/usr/bin/env python3
"""genera-corpo.py — il corpo umano dell'atlante, dalle superfici di BodyParts3D (v366)

ENTRA   la cartella assets/BodyParts3D_data del deposito pubblico
        https://github.com/Kevin-Mattheus-Moerman/BodyParts3D (superfici STL in millimetri, una per parte,
        codici FMA). Dati: «BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share
        Alike 2.1 Japan». I file prodotti sono opera derivata e restano sotto la stessa licenza.
ESCE    models/vere/corpo-{ossa,muscoli,organi,cervello,pelle,mano}.bin nel formato BSR2 (sotto) + corpo-indice.json

COSA FA  1. toglie i vertici doppi e riduce i triangoli (errore quadrico), senza spostare le parti
         2. calcola quanta luce arriva a ogni vertice (raggi veri contro le parti dello stesso strato)
         3. per i muscoli costruisce le coordinate delle fibre: u lungo l'asse del muscolo, (a, b) nella
            sezione divisa per il suo raggio, così le fibre convergono dove il muscolo si stringe nel tendine.
            È un modello geometrico: il verso delle fibre NON è misurato.
BSR2    «BSR2», uint32 lunghezza, JSON {raggio, centro, parti:[{nome, nv, nf, fibre, pezzi:[[codice, nome, v0, n, i0, m, volume in mL o -1]]}]}
        poi per ogni parte: posizioni int16×3, luce uint8, pezzo uint16, normali int8×3, [fibre int16×3, tendine uint8], triangoli uint16×3
USO     python -I tools/genera-corpo.py CARTELLA_DATI CARTELLA_USCITA [strato…]
"""
import json, os, re, struct, sys, time
import numpy as np, fast_simplification as fs, trimesh
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
D, OUT = sys.argv[1], sys.argv[2]; SOLO = sys.argv[3:]
nomi = {}
for l in open(D + '/parts_list_e.txt', encoding='utf8', errors='replace'):
    q = l.rstrip('\n').split('\t')
    if len(q) > 1: nomi[q[0]] = q[1].replace(', nsn', '')
TUTTI = {f[:-4]: nomi.get(f[:-4], f[:-4]) for f in sorted(os.listdir(D + '/stl')) if f.endswith('.stl')}
R_ = lambda s: re.compile(s)
# l'ordine conta: il primo che riconosce il nome si tiene la parte
OSSA = R_(r"vertebra|\brib\b|sternum|manubrium|xiphoid|phalanx|carpal bone|tarsal bone|metacarpal|metatarsal|\b(atlas|axis|clavicle|scapula|humerus|radius|ulna|femur|tibia|fibula|patella|calcaneus|talus|sacrum|coccyx|mandible|maxilla|vomer|ethmoid|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)$|\bbone$|\bbone of|nasal concha|costal cartilage|intervertebral disk|tooth|nasal cartilages|thyroid cartilage|gingiva")
SALTA = R_(r"penis|testis|urethra|deferent|pubic hair|epididymis|head hairs|eyebrows|interventricular foramen|interpeduncular|labial part of mouth|internal intercostal muscle|innermost intercostal muscle")
CERV = R_(r"gyrus|gyri|lobule|occipital lobe|insula|cerebell|pons$|medulla|midbrain|thalam|caudate|putamen|pallidus|hippocampus|amygdala|corpus callosum|fornix|ventricle$|aqueduct|commissure|capsule|collicul|geniculate|pineal|pituitary|habenula|mammillary|optic|septum pellucidum|stria |choroid plexus|white matter|tuber cinereum|lamina terminalis|central canal")
CUORE = R_(r"coronary|cardiac vein|veins of left ventricle|papillary|valve|wall of heart")
VASI = R_(r"artery|aorta|vein\b|vena cava")
ORG = R_(r"lung|bronchus|trachea|esophagus|stomach|duodenum|jejunum|ileum|colon|taenia|appendix|rectum|liver|gallbladder|pancrea|spleen|kidney|adrenal|ureter|bladder|urethra|prostate|seminal|deferent|testis|thymus|eyeball|ear$")
def strato(n):
    if SALTA.search(n): return None
    if n == 'skin': return 'pelle'
    if n.startswith('diaphragm'): return 'muscoli'
    if CUORE.search(n) or VASI.search(n): return 'organi'
    if CERV.search(n): return 'cervello'
    if ORG.search(n): return 'organi'
    if OSSA.search(n): return 'ossa'
    return 'muscoli'
def leggi(c):
    b = open(D + '/stl/' + c + '.stl', 'rb').read(); n = struct.unpack('<I', b[80:84])[0]
    a = np.frombuffer(b, dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')], count=n, offset=84)['v'].reshape(-1, 3)
    k = np.round(a * 1000).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True)
    f = inv.reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return a[i].astype(np.float32), f.astype(np.int32)
def normali(v, f):
    c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]).astype(np.float64); n = np.zeros((len(v), 3))
    for j in range(3): np.add.at(n, f[:, j], c)
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
def volume(v, f):
    """millilitri, solo se la superficie è chiusa (ogni spigolo in due triangoli); altrimenti -1"""
    e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1).astype(np.int64); _, k = np.unique(e[:, 0] * len(v) + e[:, 1], return_counts=True)
    if (k != 2).mean() > .002: return -1
    w = v.astype(np.float64) - v.mean(0); return round(abs(np.einsum('ij,ij->i', w[f[:, 0]], np.cross(w[f[:, 1]], w[f[:, 2]])).sum()) / 6000, 2)
def area(v, f): return np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2
def liscia(v, f, giri=2):
    """Taubin: toglie i gradini della segmentazione senza restringere"""
    n = len(v); e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); g = np.bincount(e[:, 0], minlength=n)[:, None].clip(1)
    w = v.astype(np.float64)
    for _ in range(giri):
        for l in (.5, -.53):
            s = np.zeros_like(w)
            for j in range(3): s[:, j] = np.bincount(e[:, 0], w[e[:, 1], j], n)
            w = w + l * (s / g - w)
    return w.astype(np.float32)
LUNGHI = R_(r'flexor (digitorum|carpi)|flexor (pollicis|hallucis) longus|extensor|palmaris|fibularis|tibialis|plantaris|abductor pollicis longus')
def fibre(v, f, no, nome):
    """coordinate (u, a, b) in mm e quota di tendine: asse principale, linea dei centri, sezione divisa per il raggio"""
    c = v.mean(0); w, E = np.linalg.eigh(np.cov((v - c).T)); ax = E[:, 2]; x = (v - c) @ E[:, ::-1]; u = x[:, 0]; L = np.ptp(u); m = 40
    b = np.clip(((u - u.min()) / L * m).astype(int), 0, m - 1); n = np.bincount(b, minlength=m).astype(float)
    def fascia(q, s): return gaussian_filter1d(np.bincount(b, q, m), s, mode='nearest') / np.maximum(gaussian_filter1d(n, s, mode='nearest'), 1e-6)
    t = np.clip((u - u.min()) / L * m - .5, 0, m - 1); qui = lambda y: np.interp(t, np.arange(m), y)
    a, z = x[:, 1] - qui(fascia(x[:, 1], 2)), x[:, 2] - qui(fascia(x[:, 2], 2)); r1, r2 = np.sqrt(fascia(a * a, 1.5)), np.sqrt(fascia(z * z, 1.5))
    M1, M2 = np.percentile(r1, 80), np.percentile(r2, 80); q1, q2 = qui(r1), qui(r2)
    ten = np.clip((.42 - q1 * q2 / (M1 * M2)) / .3, 0, 1) if L > 2.2 * np.ptp(x[:, 1]) else np.clip((.25 - q1 * q2 / (M1 * M2)) / .2, 0, 1) * .7
    if LUNGHI.search(nome):   # tendini lunghi e ramificati (dita): sottili rispetto al ventre, misurando lo spessore con un raggio verso l'interno
        S = rs.EmbreeScene(); TriangleMesh(S, v[f].astype(np.float32)); s = np.minimum(S.run((v - no * .15).astype(np.float32), (-no).astype(np.float32), dists=np.full(len(v), 1e5, np.float32), query='DISTANCE'), 60)
        j = cKDTree(v).query(v, k=min(30, len(v)))[1]; s = np.percentile(s[j], 75, axis=1); ten = np.maximum(ten, np.clip((.36 - s / np.percentile(s, 92)) / .16, 0, 1)); ten = ten[j[:, :12]].mean(1)
    return np.stack([u, a / np.maximum(q1, .12 * M1) * M1, z / np.maximum(q2, .12 * M2) * M2], 1), ten
GIR = np.pi * (3 - np.sqrt(5)); NR = 56; _i = np.arange(NR); _z = np.sqrt(1 - (_i + .5) / NR); DIR = np.stack([np.sqrt(1 - _z * _z) * np.cos(GIR * _i), np.sqrt(1 - _z * _z) * np.sin(GIR * _i), _z], 1)
def luce(v, n, S, lung):
    """frazione di raggi (pesati col coseno) che da ogni vertice esce senza incontrare altro entro lung mm"""
    s = np.where(n[:, 2:3] < 0, -1., 1.); p = -1 / (s[:, 0] + n[:, 2]); q = n[:, 0] * n[:, 1] * p
    t = np.stack([1 + s[:, 0] * n[:, 0] ** 2 * p, s[:, 0] * q, -s[:, 0] * n[:, 0]], 1); b = np.stack([q, s[:, 0] + n[:, 1] ** 2 * p, -n[:, 1]], 1); o = v + n * .35; a = np.zeros(len(v))
    for d in DIR:
        w = t * d[0] + b * d[1] + n * d[2]; h = S.run(o.astype(np.float32), w.astype(np.float32), dists=np.full(len(v), 1e5, np.float32), query='DISTANCE')
        a += np.clip(h / lung, 0, 1) ** .7
    return a / NR
# strato: triangoli, distanza dell'ombra (mm)
PIANO = {'ossa': (300000, 60), 'muscoli': (380000, 45), 'organi': (330000, 45), 'cervello': (170000, 25), 'pelle': (90000, 120), 'mano': (60000, 40)}
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
G = {}
for c, n in TUTTI.items():
    s = strato(n)
    if s: G.setdefault(s, []).append((c, n))
if __name__ == '__main__':
    tot = {}; TAGLIO = None
    for s, (NT, LU) in PIANO.items():
        if SOLO and s not in SOLO: continue
        t0 = time.time(); el = G['pelle'] if s == 'mano' else G[s]; L = []
        for c, n in el:
            v, f = leggi(c)
            if s in ('mano',):   # la mano destra: tutto ciò che sta oltre il polso, con la griglia fitta della superficie originale
                p = np.vstack([leggi(k)[0] for k in ('FMA24464', 'FMA24466', 'FMA24468', 'FMA24470', 'FMA24472', 'FMA24460', 'FMA24461', 'FMA24462', 'FMA24463', 'FMA24459') if k in TUTTI]); lo, hi = p.min(0) - 22, p.max(0) + 22
                d = ((v > lo) & (v < hi)).all(1); f = f[d[f].all(1)]; u = np.unique(f); q = np.zeros(len(v), int); q[u] = np.arange(len(u)); v, f = v[u], q[f].astype(np.int32)
            if n == 'eyeball': f = f[(v[f][:, :, 2] > 1480).all(1)]; u = np.unique(f); q = np.zeros(len(v), int); q[u] = np.arange(len(u)); v, f = v[u], q[f].astype(np.int32)   # il file originale contiene anche frammenti staccati nel torace
            vol = volume(v, f)
            if s == 'pelle':   # la pelle ha due facce: si tiene quella che vede l'esterno, l'interna non serve e raddoppia i triangoli
                S = rs.EmbreeScene(); TriangleMesh(S, v[f].astype(np.float32)); a = luce(v, normali(v, f), S, 1e5) > .03; f = f[a[f].sum(1) >= 2]
                M = trimesh.Trimesh(v, f, process=False); k = trimesh.graph.connected_component_labels(M.face_adjacency, node_count=len(f)); b = np.bincount(k); f = f[b[k] > .002 * len(f)]; u = np.unique(f); q = np.zeros(len(v), int); q[u] = np.arange(len(u)); v, f = v[u], q[f].astype(np.int32); print('pelle: facce tenute', len(f), 'pezzi', (b > .002 * len(k)).sum())
            L.append([c, n, v, f, area(v, f), vol])
        # i triangoli si dividono con la radice dell'area: le parti piccole restano leggibili
        w = np.array([x[4] ** .62 * (1.9 if CUORE.search(x[1]) else 1) for x in L]); q = np.minimum(np.maximum(NT * w / w.sum(), 260), [len(x[3]) for x in L])
        P = []
        for x, k in zip(L, q):
            v, f = x[2], x[3]; v = liscia(v, f, 3 if s != 'mano' else 2)
            if len(f) > k * 1.05: v, f = fs.simplify(v, f, target_count=int(k), agg=5)
            P.append((x[0], x[1], v, f, normali(v, f), x[5]))
        V = np.vstack([p[2] for p in P]); o = np.cumsum([0] + [len(p[2]) for p in P]); F = np.vstack([p[3] + o[i] for i, p in enumerate(P)]); N = np.vstack([p[4] for p in P])
        S = rs.EmbreeScene(); TriangleMesh(S, V[F].astype(np.float32)); A = luce(V, N, S, LU)
        c0 = (V.min(0) + V.max(0)) / 2; R = float(np.abs(V - c0).max()); parti = []; cur = None; H = []; B = b''
        for i, p in enumerate(P):   # parti da meno di 65 536 vertici
            if cur is None or cur[1] + len(p[2]) > 65000: cur = [[], 0]; parti.append(cur)
            cur[0].append(i); cur[1] += len(p[2])
        for j, (ii, nv) in enumerate(parti):
            pz = []; a = b = 0; fi = []; te = []; ff = []
            for i in ii:
                p = P[i]; pz.append([p[0], p[1], a, len(p[2]), b, len(p[3]) * 3, p[5]]); ff.append(p[3] + a); a += len(p[2]); b += len(p[3]) * 3
                if s == 'muscoli': x, t = fibre(p[2], p[3], p[4], p[1]); fi.append(x); te.append(t)
            assert nv < 65536, s + ': troppi vertici per indici a 16 bit (%d)' % nv
            sel = np.concatenate([np.arange(o[i], o[i + 1]) for i in ii]); f = np.vstack(ff); H.append(dict(nome=s + str(j), nv=int(nv), nf=len(f), fibre=int(s == 'muscoli'), pezzi=pz))
            B += np.round((V[sel] - c0) / R * 32767).astype('<i2').tobytes() + np.round(A[sel] * 255).astype('u1').tobytes() + np.concatenate([np.full(z[3], k) for k, z in enumerate(pz)]).astype('<u2').tobytes() + np.round(N[sel] * 127).astype('i1').tobytes()
            if fi: B += np.round(np.vstack(fi) * 20).clip(-32767, 32767).astype('<i2').tobytes() + np.round(np.concatenate(te) * 255).astype('u1').tobytes()
            B += f.astype('<u2').tobytes()
        j = json.dumps(dict(raggio=R, centro=[float(x) for x in c0], parti=H), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(OUT + '/corpo-' + s + '.bin', 'wb').write(b'BSR2' + struct.pack('<I', len(j)) + j + B)
        print(s, 'parti', len(P), 'vertici', len(V), 'triangoli', len(F), 'MB %.1f' % ((len(B) + len(j)) / 1e6), 'luce', np.percentile(A, [5, 50, 95]).round(2), 'centro', c0.round(1), 'R', round(R, 1), 's %.0f' % (time.time() - t0), flush=True)
