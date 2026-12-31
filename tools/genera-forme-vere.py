#!/usr/bin/env python3
"""genera-forme-vere.py — le forme di Spectra prese dal vero: models/vere/*.bin (v363)

Uso:  python3 -I tools/genera-forme-vere.py cartella-dati models/vere nome…
      nome: dna, emoglobina, nucleosoma, anticorpo, atpsintasi, cas9,
            coppie, forcina, ribosoma, canale, poro, lipidi, mitocondrio, enzima, subunita-c (v365; il mitocondrio è un modello, non una misura; lipidi vuole anche `rdkit`)
      (serve `pip install numpy scipy scikit-image fast-simplification`)

Dati da mettere nella cartella:
  1bna.ent 4hhb.ent 1aoi.ent 1igt.ent 4oo8.ent 6n2y.cif 1zih.ent 1bl8.ent 7k00.cif 5a9q.cif 4ake.ent 1ake.ent     dal Protein Data Bank (www.ebi.ac.uk/pdbe/entry-files)

Metodo. Proteine: superficie esclusa al solvente (Connolly), cioè il volume degli atomi con i raggi di Bondi gonfiato di 1,4 Å
e ritirato della stessa misura, su una griglia di 0,5–0,8 Å; poi cubi in marcia, lisciatura di Taubin e semplificazione.
Il cervello si fa con genera-cervello-vero.py. L'ombra di contatto è stimata
dalla quantità di materia attorno a ogni vertice. Formato del file: vedi bsi-spectra-vere.js.
"""
import json, struct, sys
import numpy as np, scipy.sparse as sp, fast_simplification as fs
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure
if len(sys.argv) < 4: sys.exit(__doc__)
S = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2].rstrip('/') + '/'

R={'H':1.1,'C':1.70,'N':1.55,'O':1.52,'S':1.80,'P':1.80,'FE':1.8,'MG':1.73}   # raggi di Bondi
def pdb(f):
    o=[]
    for l in open(S+f,encoding='latin1'):
        if l[:6]=='ENDMDL': break
        if l[:6] in('ATOM  ','HETATM') and l[16] in ' A':
            r=l[17:20].strip(); e=l[76:78].strip().upper() or l[12:14].strip()
            if r=='HOH' or e=='H': continue
            o.append((l[:6].strip(),r,l[21],int(l[22:26]),l[12:16].strip(),e,float(l[30:38]),float(l[38:46]),float(l[46:54])))
    return o
def cif(f):
    H=[];o=[]
    for l in open(S+f,encoding='latin1'):
        if l.startswith('_atom_site.'): H.append(l.split('.')[1].strip())
        elif l[:4]=='ATOM' or l[:6]=='HETATM':
            q=l.split(); g=dict(zip(H,q)); e=g['type_symbol'].upper()
            if e=='H' or g['label_comp_id']=='HOH': continue
            o.append((q[0],g['label_comp_id'],g['auth_asym_id'],0,g['label_atom_id'],e,float(g['Cartn_x']),float(g['Cartn_y']),float(g['Cartn_z'])))
    return o
def rim(v,f,n=6):
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); a=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2).tocsr(); a=((a+a.T)>0).astype(float); D=sp.diags(1/np.maximum(1,np.asarray(a.sum(1)).ravel()))@a
    for _ in range(n): v=v+.5*(D@v-v); v=v-.53*(D@v-v)
    return v
# superficie esclusa al solvente (Connolly): si gonfia di 1,4 Å (una molecola d'acqua) e si ritira della stessa misura
def ses(X,r,h,sonda=1.4,cav=True):
    lo=X.min(0)-6; n=np.ceil((X.max(0)+6-lo)/h).astype(int); pieno=np.zeros(n,bool)
    for rr in np.unique(r):
        P=np.ones(n,bool); i=np.round((X[r==rr]-lo)/h).astype(int); P[tuple(i.T)]=False; pieno|=nd.distance_transform_edt(P)*h<=rr+sonda
    if cav: pieno=nd.binary_fill_holes(pieno)
    d=nd.distance_transform_edt(pieno)*h; dentro=d-sonda; dn=nd.distance_transform_edt(~pieno)*h
    F=nd.gaussian_filter(np.where(pieno,dentro,-sonda-dn).astype('f4'),.7)
    v,f,_,_=measure.marching_cubes(F,0); return v,f,F,lo
def maglia(X,r,h,tri,s1=3.,s2=8.):
    v,f,F,lo=ses(X,r,h); v=rim(v,f,4); 
    if len(f)>tri: v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=tri)
    e=sp.coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2); nc,c=sp.csgraph.connected_components(e,directed=False); b=np.bincount(c); use=b[c]>40; m=np.cumsum(use)-1; f=m[f[use[f].all(1)]]; v=v[use]
    # verso dei triangoli: fuori = dove F scende
    occ=(F>0).astype('f4'); o1=nd.map_coordinates(nd.gaussian_filter(occ,s1/h),v.T,order=1); o2=nd.map_coordinates(nd.gaussian_filter(occ,s2/h),v.T,order=1)
    ao=np.clip(1-1.5*np.clip(o1-.42,0,1)-1.1*np.clip(o2-.42,0,1),.12,1); return v*h+lo,f,ao

def scrivi(nome,parti,extra={}):
    B=b'';H=[]
    allv=np.vstack([p['v'] for p in parti]); c=(allv.min(0)+allv.max(0))/2; R=np.abs(allv-c).max(); 
    for p in parti:
        v,f,a,k=p['v'],p['f'],p['a'],p['k']; assert len(v)<65536
        q=np.round((v-c)/R*32767).astype('<i2'); H.append(dict(nome=p['nome'],nv=len(v),nf=len(f)))
        B+=q.tobytes()+np.round(a*255).astype('u1').tobytes()+k.astype('u1').tobytes(); B+=f.astype('<u2').tobytes(); B+=b'\0'*(-len(B)%4)
    j=json.dumps(dict(raggio=float(R),centro=[float(x) for x in c],parti=H,**extra)).encode(); j+=b' '*(-len(j)%4)
    open(OUT+nome+'.bin','wb').write(b'BSR1'+struct.pack('<I',len(j))+j+B); print(nome,[(h['nome'],h['nv'],h['nf']) for h in H],round((len(B)+len(j))/1e3),'kB R',round(float(R),1),flush=True)
def orienta(f,v,ctr=None):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); vol=(v[f[:,0]]*n).sum()
    return f if vol>0 else f[:,::-1]
def parte(nome,a,cat,h,tri,tutti=None,**k):
    X=np.array([q[6:9] for q in a]); r=np.array([R.get(q[5],1.7) for q in a]); v,f,ao=maglia(X,r,h,tri,**k); f=orienta(f,v); _,i=cKDTree(X).query(v); ch=np.array([cat[q[2]] for q in a])[i]
    if tutti is not None:   # ombra anche dagli altri pezzi
        Y=np.array([q[6:9] for q in tutti]); n=np.array([len(z) for z in cKDTree(Y).query_ball_point(v,9.,workers=2)]); ao=np.clip(ao*np.clip(1.35-n/ (np.percentile(n,97)),.25,1),.1,1)
    return dict(nome=nome,v=v,f=f,a=ao,k=ch)
def atomi(a): return [[q[5]]+[round(x,2) for x in q[6:9]]+[q[2]] for q in a]

for w in sys.argv[3:]:
    if w=='emoglobina':
        a=pdb('4hhb.ent'); p=[q for q in a if q[1] not in('HEM','PO4')]; cat=dict(A=0,B=1,C=2,D=3)
        scrivi(w,[parte(c,[q for q in p if q[2]==c],cat,.5,17000,tutti=p) for c in 'ABCD'],dict(eme=atomi([q for q in a if q[1]=='HEM'])))
    if w=='nucleosoma':
        a=[q for q in pdb('1aoi.ent') if q[5]!='MN']; cat=dict(A=0,E=0,B=1,F=1,C=2,G=2,D=3,H=3,I=4,J=5); D=[q for q in a if q[2] in 'IJ']; P=[q for q in a if q[2] not in 'IJ']
        scrivi(w,[parte('istoni',P,cat,.7,46000,tutti=a),parte('dna',D,cat,.6,46000,tutti=a)])
    if w=='anticorpo':
        a=pdb('1igt.ent'); cat=dict(A=0,C=0,B=1,D=1,E=2,F=2); p=parte('igg',a,cat,.7,84000); v=p['v']; m=v.mean(0); u,s_,vt=np.linalg.svd(v[::7]-m,full_matrices=False); M=np.array([vt[1],-vt[2],vt[0]]); 
        # la Y in piedi: i bracci (Fab) in alto, il gambo (zuccheri) in basso
        if ((v[p['k']==2]-m)@vt[0]).mean()>0: M=np.array([vt[1],vt[2],-vt[0]])
        if np.linalg.det(M)<0: M[0]*=-1
        print('det',np.linalg.det(M)); p['v']=(v-m)@M.T; scrivi(w,[p])
    if w=='atpsintasi':
        a=[q for q in cif('6n2y.cif') if q[0]=='ATOM']; cat={'A':0,'B':0,'C':0,'D':1,'E':8,'F':9,'G':2,'H':3,'I':4,'b1':5,'b2':5,'a':6}; cat.update({f'c{i}':7 for i in range(10)})
        rot=[q for q in a if q[2] in('G','H') or q[2][0]=='c']; st=[q for q in a if not(q[2] in('G','H') or q[2][0]=='c')]
        f1=[q for q in st if q[2] in 'ABCDEF']; b=[q for q in st if q[2] not in 'ABCDEF']
        c=np.array([q[6:9] for q in a if q[2][0]=='c' and q[2]!='c']); C=[c.reshape(10,-1,3)[i].mean(0) for i in range(10)]; C=np.array(C); o=C.mean(0); u,s,vt=np.linalg.svd(C-o); print('asse',vt[2],s)
        an=[q for q in rot if q[2][0]=='c']; al=[q for q in rot if q[2][0]!='c']
        scrivi(w,[parte('albero',al,cat,.8,18000),parte('anello',an,cat,.8,22000),parte('teste',f1,cat,.8,60000),parte('statore',b,cat,.8,22000)],dict(asse=[float(x) for x in vt[2]],perno=[float(x) for x in o]))
    if w=='dna':
        a=pdb('1bna.ent'); X=np.array([q[6:9] for q in a]); c=(X.min(0)+X.max(0))/2; u,s_,vt=np.linalg.svd(X-X.mean(0)); T=cKDTree(X); n=np.array([len(z) for z in T.query_ball_point(X,7.5)]); ao=np.clip(1.25-n/np.percentile(n,99)*.95,.22,1)
        j=json.dumps(dict(raggio=float(np.abs(X-c).max()),centro=[float(x) for x in c],parti=[],asse=[float(x) for x in vt[0]],atomi=[[q[5],round(q[6],2),round(q[7],2),round(q[8],2),q[2],q[1][-1],int("'" in q[4] or q[5]=='P' or q[4] in('OP1','OP2')),round(float(o),2)] for q,o in zip(a,ao)]),separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(OUT+'dna.bin','wb').write(b'BSR1'+struct.pack('<I',len(j))+j); print(len(j),vt[0],[q[1] for q in a[:1]])

    if w=='cas9':
        a=[q for q in pdb('4oo8.ent') if q[2] in 'ABC']; cat=dict(A=0,B=1,C=2); g={}
        for q in a:
            if q[2]=='B' and 1<=q[3]<=20: g.setdefault(q[3],[]).append(q[6:9])
        c=np.array([np.mean(g[k],0) for k in sorted(g)]); print(sorted(g)); m=c.mean(0); u,s_,vt=np.linalg.svd(c-m); x=vt[0]*np.sign((c[-1]-c[0])@vt[0]); P=np.array([q[6:9] for q in a if q[2]=='A'])-m; z=P.mean(0); z-=z@x*x; z/=np.linalg.norm(z); y=np.cross(z,x); M=np.array([x,y,z]); print(np.linalg.det(M))
        p=parte('proteina',[q for q in a if q[2]=='A'],cat,.7,56000); p['v']=(p['v']-m)@M.T
        b=[q[:6]+tuple((np.array(q[6:9])-m)@M.T)+q[9:] for q in a if q[2]!='A']; scrivi(w,[p,parte('rna_dna',b,cat,.6,20000)],dict(perno=[0,0,0]))

    # ── v365 ──
    if w=='coppie':
        # le coppie di basi del dodecamero, atomo per atomo, riportate sull'asse dell'elica: servono a costruire un DNA lungo quanto si vuole
        a=pdb('1bna.ent'); N={}
        for q in a: N.setdefault((q[2],q[3]),{'b':q[1][-1]})[q[4]]=np.array(q[6:9]),
        cop=[(N['A',i],N['B',25-i]) for i in range(1,13)]; sch=[n for n in N['A',5] if "'" in n]
        nodi=lambda c:np.array([c[s][n][0] for s in(0,1) for n in sch])
        def avvita(P,Q):   # rotazione e traslazione che portano P su Q; ritorna asse, angolo, un punto dell'asse, avanzamento
            p,q=P.mean(0),Q.mean(0); u,_,vt=np.linalg.svd((P-p).T@(Q-q)); D=np.diag([1,1,np.sign(np.linalg.det(vt.T@u.T))]); M=vt.T@D@u.T; an=np.arccos((np.trace(M)-1)/2)
            x=np.array([M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1]])/(2*np.sin(an)); t=q-M@p; h=t@x; c=np.linalg.lstsq(np.eye(3)-M,t-h*x,rcond=None)[0]; return x,an,c,h
        fuori={}; giri=[]
        for i in range(2,10):
            x,an,c,h=avvita(nodi(cop[i-1]),nodi(cop[i+1])); giri.append((np.degrees(an)/2,h/2)); A,B=cop[i]; pa,pb=A["C1'"][0],B["C1'"][0]
            m=(pa+pb)/2; o=c+((m-c)@x)*x; e=pa-pb; e-=e@x*x; e/=np.linalg.norm(e); M=np.array([e,np.cross(x,e),x]); r=lambda p:[round(float(z),3) for z in M@(p-o)]
            L=[[n if n in('OP1','OP2') else n,('P' if n=='P' else n[0]),s]+r(v[0]) for s,Z in((0,A),(1,B)) for n,v in Z.items() if n!='b']; fuori.setdefault(A['b']+B['b'],[]).append((L,i+1))
        print('passo misurato: %.1f gradi, %.2f A'%tuple(np.mean(giri,0)))
        # di ogni coppia si tiene quella con i fosfati più vicini alla media
        med=np.mean([[x[3:] for x in L if x[0]=='P'] for V in fuori.values() for L,_ in V],0); ris={}
        for k,V in fuori.items(): L,i=min(V,key=lambda v:np.abs(np.array([x[3:] for x in v[0] if x[0]=='P'])-med).sum()); ris[k]=L; print(k,len(L),'coppia',i,[x[3:] for x in L if x[0]=='P'])
        json.dump({'fonte':'PDB 1BNA','coppie':ris},open(OUT+'coppie-dna.json','w'),separators=(',',':'))
    if w=='forcina':
        a=pdb('1zih.ent'); X=np.array([q[6:9] for q in a]); c=X.mean(0); u,s_,vt=np.linalg.svd(X-c); T=cKDTree(X); n=np.array([len(z) for z in T.query_ball_point(X,7.5)]); ao=np.clip(1.25-n/np.percentile(n,99)*.95,.22,1)
        z=vt[0]; an=np.array([q[3] for q in a]); k=sorted(set(an)); testa=X[np.isin(an,k[4:8])].mean(0); z=z if (testa-c)@z>0 else -z; x=vt[1]; M=np.array([x,np.cross(z,x),z]); Y=(X-c)@M.T
        json.dump({'fonte':'PDB 1ZIH, modello 1','seq':''.join(next(q[1] for q in a if q[3]==i) for i in k),'atomi':[[q[5]]+[round(float(v),2) for v in y]+[k.index(q[3]),q[4],round(float(o),2)] for q,y,o in zip(a,Y,ao)]},open(OUT+'forcina-rna.json','w'),separators=(',',':')); print(len(a),k)
    if w=='ribosoma':
        a=[q for q in cif('7k00.cif') if q[1] not in('MG','ZN','SPD','SPM','PAR','K')]; tutti=a; g=lambda f:[q for q in a if f(q[2])]; picc='BCDEFGHIJKLMNOPQRSTU'; altri=set('AaXYZ5b')|set(picc)
        cat={c:(1 if c in picc else 3) for c in {q[2] for q in a}}; cat.update(A=0,a=2,b=2,X=4,Y=5,Z=6); cat['5']=7
        scrivi(w,[parte('rna16S',g(lambda c:c=='A'),cat,1.,52000,tutti=a),parte('proteine30S',g(lambda c:c in picc),cat,1.,40000,tutti=a),parte('rna23S',g(lambda c:c in 'ab'),cat,1.,80000,tutti=a),parte('proteine50S',g(lambda c:c not in altri),cat,1.,46000,tutti=a),parte('mRNA',g(lambda c:c=='X'),cat,.7,5000),parte('tRNA_A',g(lambda c:c=='Y'),cat,.7,14000),parte('tRNA_P',g(lambda c:c=='Z'),cat,.7,14000)])
    if w=='canale':
        a=pdb('1bl8.ent'); ion=[q for q in a if q[1]=='K']; a=[q for q in a if q[0]=='ATOM']; ca={}
        for q in a:
            if q[4]=='CA': ca.setdefault(q[3],[]).append(q[6:9])
        C=np.array([np.mean(ca[i],0) for i in sorted(ca) if len(ca[i])==4]); m=C.mean(0); u,s_,vt=np.linalg.svd(C-m); z=vt[0]; f=np.mean([np.mean(ca[i],0) for i in range(75,80)],0); z=z if (f-m)@z>0 else -z
        tr=[np.mean([(np.array(p)-m)@z for p in ca[i]]) for i in(87,113)]; mezzo=np.mean(tr); print('anelli di triptofano',tr); x=np.cross(z,[0,0,1.]); x/=np.linalg.norm(x); M=np.array([x,np.cross(z,x),z]); o=m+mezzo*z
        L=[]
        for ch in 'ABCD': p=parte(ch,[q for q in a if q[2]==ch],dict(A=0,B=1,C=2,D=3),.5,9000,tutti=a); p['v']=(p['v']-o)@M.T; L.append(p)
        scrivi(w,L,dict(ioni=[[round(float(v),2) for v in M@(np.array(q[6:9])-o)] for q in ion]))
    if w=='poro':
        H=[];righe=[];t=open(S+'5a9q.cif',encoding='latin1').read(); i=t.index('_pdbx_struct_oper_list.id'); b=t[i:t.index('\n#',i)].split('\n'); H=[l.split('.')[1].strip() for l in b if l.startswith('_')]; tok=' '.join(l for l in b if not l.startswith('_')); import shlex; tok=shlex.split(tok); n=len(H); OP=[dict(zip(H,tok[j:j+n])) for j in range(0,len(tok)-n+1,n)]; print(len(OP),'operazioni')
        OP=[(np.array([[float(o[f'matrix[{r}][{c}]']) for c in(1,2,3)] for r in(1,2,3)]),np.array([float(o[f'vector[{r}]']) for r in(1,2,3)])) for o in OP]
        x=None
        for M,v in OP:
            an=np.arccos(np.clip((np.trace(M)-1)/2,-1,1))
            if abs(np.degrees(an)-45)<1: x=np.array([M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1]])/(2*np.sin(an)); c=np.linalg.lstsq(np.eye(3)-M,v,rcond=None)[0]; break
        a=[q for q in cif('5a9q.cif') if q[4] in('N','CA','C')]; X=np.array([q[6:9] for q in a]); c=c+((X.mean(0)-c)@x)*x; e=X.mean(0)-c; e/=np.linalg.norm(e); M=np.array([e,np.cross(x,e),x]); print('asse',x,'raggio medio',np.linalg.norm(X.mean(0)-c))
        ent=dict(zip(['0','9','I','R','1','J','S','a','2','K','T','b','3','C','L','U','4','D','M','V','5','E','N','W','6','F','O','X','7','G','P','Y','8','H','Q','Z','A','B'],[0]*4+[1]*4+[2]*4+[3]*4+[4]*4+[5]*4+[6]*4+[7]*4+[8]*4+[9]*2))
        R.update(C=3.2,N=3.2); a=[q[:5]+('C',)+q[6:] for q in a]; p=parte('spicchio',a,ent,2.2,60000); p['v']=(p['v']-c)@M.T; r=np.hypot(p['v'][:,0],p['v'][:,1]); print('raggi',r.min(),r.max(),'z',p['v'][:,2].min(),p['v'][:,2].max()); scrivi(w,[p],dict(volte=8))
    if w=='lipidi':
        # POPC: conformazioni con le code distese e qualche piega gauche, poi rilassate con MMFF94; disposte attorno al canale con 64 A^2 per lipide
        from rdkit import Chem; from rdkit.Chem import AllChem, rdMolTransforms as tr; rng=np.random.default_rng(365)
        mol=Chem.AddHs(Chem.MolFromSmiles('CCCCCCCCCCCCCCCC(=O)OC[C@H](COP(=O)([O-])OCC[N+](C)(C)C)OC(=O)CCCCCCC/C=C\\CCCCCCCC')); 
        ids=list(AllChem.EmbedMultipleConfs(mol,24,randomSeed=365,useRandomCoords=True)); print(len(ids),'partenze'); cc=mol.GetSubstructMatches(Chem.MolFromSmarts('[CH2,CH3][CH2][CH2][CH2,CH3]')); buoni=[]; ip=[x.GetIdx() for x in mol.GetAtoms() if x.GetSymbol()=='P'][0]; ni=[x.GetIdx() for x in mol.GetAtoms() if x.GetSymbol()=='N'][0]; pes=[x.GetIdx() for x in mol.GetAtoms() if x.GetSymbol()!='H']; est=[m[0] for m in mol.GetSubstructMatches(Chem.MolFromSmarts('C(=O)(O)[CH2]'))]; fin=[m[0] for m in mol.GetSubstructMatches(Chem.MolFromSmarts('[CH3][CH2]'))]; pr=AllChem.MMFFGetMoleculeProperties(mol)
        for k in range(24*40):
            cf=Chem.Conformer(mol.GetConformer(ids[k%len(ids)]))
            for d in cc:
                if rng.random()<.96: tr.SetDihedralDeg(cf,*d,float(180 if rng.random()<.78 else rng.choice([65,-65])))
            for d in mol.GetSubstructMatches(Chem.MolFromSmarts('[CH2][CH2]C(=O)O')): tr.SetDihedralDeg(cf,d[0],d[1],d[2],d[4],180.)
            for d in mol.GetSubstructMatches(Chem.MolFromSmarts('CO[C;$(C=O)][CH2]')): tr.SetDihedralDeg(cf,*d,180.)
            for d in mol.GetSubstructMatches(Chem.MolFromSmarts('[CH,CH2;R0]([CH2,CH])O[C;$(C=O)]')): tr.SetDihedralDeg(cf,d[1],d[0],d[2],d[3],float(rng.choice([180,120,-120,90,-90])))
            for d in mol.GetSubstructMatches(Chem.MolFromSmarts('C=C[CH2][CH2]')): tr.SetDihedralDeg(cf,*d,float(rng.choice([110,-110])))
            P=cf.GetPositions(); code=P[fin].mean(0)-P[est].mean(0); L=np.linalg.norm(code); z=-code/L; Q=P-P[est].mean(0); Q=Q-np.outer(Q@z,z); lato=np.linalg.norm(Q[pes],axis=1).max(); al=(P[ip]-P[est].mean(0))@z; D=np.linalg.norm(P[pes][:,None]-P[pes][None],axis=2); D[np.arange(len(pes)),np.arange(len(pes))]=9; urt=(D<1.15).sum()
            if 11<L<15 and al>2.5 and urt==0: buoni.append((lato+4*abs(L-13.4)*.3,k,cf))
        buoni.sort(key=lambda b:b[0]); print(len(buoni),'conformazioni utili'); sc=[]
        for _,k,cf in buoni[:40]:
            m2=Chem.Mol(mol); m2.RemoveAllConformers(); m2.AddConformer(cf,assignId=True); AllChem.MMFFOptimizeMolecule(m2,maxIters=250); P=m2.GetConformer().GetPositions(); code=P[fin].mean(0)-P[est].mean(0); L=np.linalg.norm(code); z=-code/L; x=np.cross(z,[1,0,0]); x/=np.linalg.norm(x); M=np.array([x,np.cross(z,x),z]); Q=(P-P[est].mean(0))@M.T; Q[:,2]-=Q[fin,2].mean(); lato=np.linalg.norm(Q[pes][:,:2],axis=1).max(); 
            if 10.5<L<15.2 and Q[ip,2]>L+2: sc.append((lato,L,Q))
        sc.sort(key=lambda s:s[0]); sc=sc[:7]; print([(round(s[0],1),round(s[1],1),round(float(s[2][ip,2]),1)) for s in sc]); parti=[]; el=[x.GetSymbol() for x in mol.GetAtoms()]; vic=lambda i:{y.GetSymbol() for y in mol.GetAtomWithIdx(i).GetNeighbors()}
        def tipo(i):
            s=el[i]; j=i if s!='H' else mol.GetAtomWithIdx(i).GetNeighbors()[0].GetIdx(); s=el[j]
            if s=='P' or (s=='O' and 'P' in vic(j)): return 2
            if s=='N' or 'N' in vic(j): return 3
            if s=='O' or (s=='C' and 'O' in vic(j)): return 1
            return 0
        ty=[tipo(i) for i in range(len(el))]
        lievi=[]
        for n,s in enumerate(sc):
            at=[('ATOM','POP',str(ty[i]),1,'',el[i].upper(),*s[2][i]) for i in range(len(el))]; parti.append(parte(f'l{n}',at,{'0':0,'1':1,'2':2,'3':3},.4,1500,s1=1.5,s2=4.)); lievi.append(parte(f'l{n}',at,{'0':0,'1':1,'2':2,'3':3},.5,440,s1=1.5,s2=4.))
        # disposizione: un reticolo esagonale con piccoli scarti; per ognuno il giro e la forma che urtano meno
       
        import subprocess; b=open(OUT+'canale.bin','rb').read(); l=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+l]); V=[]; pp=8+l
        for q in h['parti']: V.append(np.frombuffer(b,'<i2',3*q['nv'],pp).reshape(-1,3)/32767*h['raggio']+np.array(h['centro'])); t_=8*q['nv']+6*q['nf']; pp+=t_+(-t_%4)
        V=np.vstack(V)
        lato=84.; ps=np.sqrt(64*2/np.sqrt(3)); messi=[]; heavy=[s[2][pes] for s in sc]
        for f in(1,-1):
            occ=[V[::3]]
            for r in range(-7,8):
                for q in range(-7,8):
                    x0=(q+(r%2)*.5)*ps; y0=r*ps*np.sqrt(3)/2
                    if abs(x0)>lato/2 or abs(y0)>lato/2: continue
                    if (np.hypot(V[:,0]-x0,V[:,1]-y0)[(V[:,2]*f>2)&(V[:,2]*f<20)]<3.4).any(): continue
                    T=cKDTree(np.vstack(occ)); best=None
                    for _ in range(90):
                        k=int(rng.integers(len(sc))); an=rng.uniform(0,2*np.pi); dx,dy=rng.uniform(-1.1,1.1,2); dz=rng.uniform(-1.2,1.2); c_,s_=np.cos(an),np.sin(an); Y=heavy[k]@np.array([[c_,s_,0],[-s_,c_,0],[0,0,1]]); Y=Y+[x0+dx,y0+dy,dz-.4]; Y=Y*[1,f,f]; d,_=T.query(Y,distance_upper_bound=4.); co=np.clip(3.6-d,0,None).sum()
                        if best is None or co<best[0]: best=(co,k,an,x0+dx,y0+dy,dz-.4,Y)
                    occ.append(best[6]); messi.append([best[1],f]+[round(float(v),3) for v in best[2:6]])
        print(len(messi),'lipidi; fosfati a',np.mean([sc[m[0]][2][ip,2]+m[5] for m in messi])); scrivi(w,parti,dict(posti=messi,area=64)); scrivi('lipidi-lievi',lievi)

    if w=='mitocondrio':
        # modello in nanometri: membrana esterna, membrana interna, creste a lamella unite al bordo da giunzioni strette; metà davanti tolta
        rng=np.random.default_rng(365); h=5.; A_,B_=640.,290.; n=(int(2*A_/h)+20,int(2*B_/h)+20,int(2*B_/h)+20); ax=[(np.arange(m)-m/2)*h for m in n]; X,Y,Z=np.meshgrid(*ax,indexing='ij',sparse=False); X=X.astype('f4');Y=Y.astype('f4');Z=Z.astype('f4')
        def rumore(l,seme): r=np.random.default_rng(seme).standard_normal(n).astype('f4'); g=nd.gaussian_filter(r,l/h,mode='wrap'); return g/g.std()
        n1=rumore(110,1); n2=rumore(60,2); curva=60*(X/A_)**2; Zc=Z-curva+20
        q=np.sqrt((np.abs(X)/A_)**2.6+((Y/B_)**2+(Zc/B_)**2)**1.3)**(1/1.3); corpo=q+.028*n1+.012*n2<1; dc=nd.gaussian_filter((nd.distance_transform_edt(corpo)-nd.distance_transform_edt(~corpo)).astype('f4'),1.8)*h; corpo=dc>0
        oS,ims,iS=11.,24.,11.                                   # spessori: membrane ingrossate di circa metà per vederle
        dentro=dc>oS+ims; lume=np.zeros(n,bool); bordi=[]
        x=-A_*.80
        while x<A_*.80:
            incl=rng.uniform(-.28,.28); pieg=rumore(95,int(rng.integers(1e6)))*rng.uniform(9,20); f=X-x-incl*Z-pieg
            r=np.sqrt(Y**2+Zc**2); lim=dc-(oS+ims+iS+26); ang=np.arctan2(Zc,Y); a0=rng.uniform(-np.pi,np.pi); apre=rng.uniform(.0,.55)
            parz=(np.cos(ang-a0)*r>-B_*rng.uniform(.25,1.2)) if rng.random()<.6 else np.ones(n,bool)
            me=11.+3.*n2*.4; lam=(np.abs(f)<me)&(lim>0)&parz; lume|=lam
            for k in range(rng.integers(5,9)):                  # giunzioni: tubi di circa 28 nm dal bordo della lamella allo spazio fra le membrane
                a=a0+rng.uniform(-1.2,1.2) if rng.random()<.7 else rng.uniform(-np.pi,np.pi); u=Y*np.cos(a)+Zc*np.sin(a); v_=-Y*np.sin(a)+Zc*np.cos(a); lume|=(f**2+v_**2<13.5**2)&(u>40)&(lim<=6)&(dc>oS+ims*.5)
            x+=rng.uniform(68,104)
        lume&=corpo&(dc>oS); guscio=(dc>oS)&(dc<=oS+ims); spazio=guscio|lume
        dl=nd.gaussian_filter((nd.distance_transform_edt(~spazio)-nd.distance_transform_edt(spazio)).astype('f4'),.9)*h;
        taglio=-Y+18*np.sin(X/170)-30                          # >0: si toglie
        def sup(F,tri,nome,cat):
            v,f_,_,_=measure.marching_cubes(np.pad(F,1,constant_values=-20),0); v=v-1; v=rim(v,f_,3); v,f_=fs.simplify(v.astype('f4'),f_.astype('i4'),target_count=tri); occ=np.pad(F>0,1).astype('f4')[1:-1,1:-1,1:-1]
            o1=nd.map_coordinates(nd.gaussian_filter(occ,3.5),v.T,order=1); o2=nd.map_coordinates(nd.gaussian_filter(occ,8.),v.T,order=1); ao=np.clip(1.12-1.25*np.clip(o1-.3,0,1)-1.5*np.clip(o2-.28,0,1),.14,1); P=v*h+np.array([a[0] for a in ax]); 
            tg=nd.map_coordinates(taglio,v.T,order=1); k=np.where(np.abs(tg)<h*.9,cat+1,cat); 
            e=sp.coo_matrix((np.ones(len(f_)*2),(np.r_[f_[:,0],f_[:,1]],np.r_[f_[:,1],f_[:,2]])),shape=(len(v),)*2); _,cc=sp.csgraph.connected_components(e,directed=False); b=np.bincount(cc); us=b[cc]>60; m=np.cumsum(us)-1; f_=m[f_[us[f_].all(1)]]; v2=P[us]
            return dict(nome=nome,v=v2,f=orienta(f_,v2),a=ao[us],k=k[us])
        est=np.minimum(np.minimum(dc,oS-dc),-taglio)
        inn=np.minimum(np.minimum(np.minimum(dl,iS-dl),dc-oS-ims*.5),-taglio)
        P1=sup(est,46000,'esterna',0); P2=sup(inn,110000,'interna',2)
        # ATP sintasi sui bordi delle creste (dove la membrana curva di più), testa verso la matrice
        gr=np.array(np.gradient(nd.gaussian_filter(lume.astype('f4'),1.2))); lap=nd.gaussian_laplace(nd.gaussian_filter(lume.astype('f4'),1.),3.); fascia=(np.abs(dl-(iS+9))<h*.6)&(dc>oS+ims+iS+22)&(taglio<-4)&(nd.gaussian_filter(lume.astype('f4'),4.)<.17)
        idx=np.argwhere(fascia); rng.shuffle(idx); presi=[]; T=None; G={}
        for i in idx:
            c_=tuple(i//3); 
            if any((c_[0]+a,c_[1]+b_,c_[2]+d) in G for a in(-1,0,1) for b_ in(-1,0,1) for d in(-1,0,1)): continue
            G[c_]=1; presi.append(i)
            if len(presi)>=1500: break
        pos=np.array(presi)*h+np.array([a[0] for a in ax]); mat=np.argwhere((dl>iS+22)&corpo&(taglio<-14)&(dc>60)); mat=mat[rng.choice(len(mat),min(260,len(mat)),replace=False)]*h+np.array([a[0] for a in ax]); print(len(pos),'ATP sintasi',len(mat),'ribosomi')
        scrivi(w,[P1,P2],dict(sintasi=[[round(float(v),1) for v in p] for p in pos],ribosomi=[[round(float(v),1) for v in p] for p in mat],unita='nm'))

    if w=='subunita-c':
        a=[q for q in cif('6n2y.cif') if q[0]=='ATOM']; al=cif('6n2y.cif'); R1=[q for q in a if q[2]=='c1']; L=open(S+'6n2y.cif',encoding='latin1').read().split('\n'); H=[l.split('.')[1].strip() for l in L if l.startswith('_atom_site.')]; g=[dict(zip(H,l.split())) for l in L if l[:4]=='ATOM']; g=[x for x in g if x['auth_asym_id']=='c1' and x['label_comp_id']=='GLU' and x['label_atom_id']=='CD']
        c=np.array([q[6:9] for q in a if q[2][0]=='c' and q[2]!='c']); o=c.mean(0); z=[np.array([float(x['Cartn_'+k]) for k in 'xyz']) for x in g]; print([(x['auth_seq_id'],np.round(v-o,1)) for x,v in zip(g,z)]); m=min(z,key=lambda v:abs((v-o)@np.linalg.svd(np.array([c.reshape(10,-1,3)[i].mean(0) for i in range(10)])-o)[2][2])); scrivi(w,[parte('c',R1,{'c1':0},.6,3600)],dict(glu=[round(float(v),2) for v in m]))
    if w=='enzima':
        # adenilato chinasi di E. coli: la superficie della forma aperta (4AKE), dove i domini non si toccano, e gli stessi vertici portati nella forma chiusa (1AKE)
        ch=[q for q in pdb('1ake.ent') if q[2]=='A']; li=[q for q in ch if q[1]=='AP5']; ch=[q for q in ch if q[0]=='ATOM']; ap=[q for q in pdb('4ake.ent') if q[2]=='A' and q[0]=='ATOM']; ia={(q[3],q[4]):np.array(q[6:9]) for q in ap}
        core=[i for i in range(1,215) if i<30 or 67<i<118 or i>160]; ic={(q[3],q[4]):np.array(q[6:9]) for q in ch}; k=[(i,'CA') for i in core if (i,'CA') in ia and (i,'CA') in ic]; P=np.array([ia[x] for x in k]); Q=np.array([ic[x] for x in k]); p,q_=P.mean(0),Q.mean(0); u,_,vt=np.linalg.svd((P-p).T@(Q-q_)); D=np.diag([1,1,np.sign(np.linalg.det(vt.T@u.T))]); M=vt.T@D@u.T; ia={x:M@(v-p)+q_ for x,v in ia.items()}
        print('nucleo, scarto quadratico medio %.2f A'%np.sqrt(((np.array([ia[x] for x in k])-Q)**2).sum(1).mean()))
        X=np.array([q[6:9] for q in ch]); dl=np.array([ia.get((q[3],q[4]),np.array(q[6:9])*np.nan)-np.array(q[6:9]) for q in ch]); ok=~np.isnan(dl[:,0]); print('atomi ritrovati',ok.sum(),'su',len(ok),'spostamento massimo %.1f A'%np.linalg.norm(dl[ok],axis=1).max()); apr=[q[:6]+tuple(np.array(q[6:9])+d_) for q,d_,o_ in zip(ch,dl,ok) if o_]; dl=-dl; A=parte('aperta',apr,{'A':0},.55,11000); T=cKDTree(X[ok]-dl[ok]); d,i=T.query(A['v'],12); w_=np.exp(-(d/2.6)**2)+1e-9; mv=(dl[ok][i]*w_[...,None]).sum(1)/w_.sum(1)[:,None]
        # assi: il sito nell'origine, l'apertura verso +z, i due domini mobili lungo x
        nome=lambda q:q[4]; print('ligando',len(li),sorted(nome(q) for q in li)); L=np.array([q[6:9] for q in li]); c=L.mean(0)
        lid=np.mean([ic[i,'CA'] for i in range(122,160)],0); nmp=np.mean([ic[i,'CA'] for i in range(30,60)],0); z=c-X.mean(0); z/=np.linalg.norm(z); x=lid-nmp; x-=x@z*z; x/=np.linalg.norm(x); G=np.array([x,np.cross(z,x),z]); f=lambda v:(v-c)@G.T
        # due meta' del ligando: adenosina con tre fosfati (substrato) e con due (prodotto)
        LA=np.array([q[6:9] for q in li]); nm=[nome(q) for q in li]; A1=[q for q in li if q[4][-1] in 'AF' and q[4][0] in 'NCO' and q[4]!='O3A' or q[4] in('PA','O1A','O2A','O3A','PB','O1B','O2B','O3B')]; A2=A1+[q for q in li if q[4] in('PG','O1G','O2G','O3G')]
        out=[]; A['v']=f(A['v']); ap_=dict(A); ap_['nome']='chiusa'; ap_['v']=A['v']+mv@G.T; out=[A,ap_]
        for n,g in(('substrato',A2),('prodotto',A1)): b=parte(n,g,{'A':0},.35,900,s1=1.2,s2=3.); m=np.array([q[6:9] for q in g]).mean(0); b['v']=f(b['v']); out.append(b); print(n,len(g),f(m))
        scrivi(w,out,dict(centri=[[round(float(v),2) for v in f(np.array([q[6:9] for q in g]).mean(0))] for g in(A2,A1)]))
