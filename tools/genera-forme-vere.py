#!/usr/bin/env python3
"""genera-forme-vere.py — le forme di Spectra prese dal vero: models/vere/*.bin (v363)

Uso:  python3 -I tools/genera-forme-vere.py cartella-dati models/vere nome…
      nome: cervello, dna, emoglobina, nucleosoma, anticorpo, atpsintasi, cas9
      (serve `pip install numpy scipy scikit-image nibabel fast-simplification`)

Dati da mettere nella cartella:
  nilearn-0.14.1-py3-none-any.whl     da PyPI: contiene il modello MNI ICBM152 2009a non lineare simmetrico
  1bna.ent 4hhb.ent 1aoi.ent 1igt.ent 4oo8.ent 6n2y.cif     dal Protein Data Bank (www.ebi.ac.uk/pdbe/entry-files)

Metodo. Proteine: superficie esclusa al solvente (Connolly), cioè il volume degli atomi con i raggi di Bondi gonfiato di 1,4 Å
e ritirato della stessa misura, su una griglia di 0,5–0,8 Å; poi cubi in marcia, lisciatura di Taubin e semplificazione.
Cervello: soglia 0,5 della probabilità di sostanza grigia + bianca, dopo una maschera di contrasto (1,1 × la differenza dalla
versione sfocata, σ 2,2 mm) che recupera parte della sfocatura dovuta alla media fra persone. L'ombra di contatto è stimata
dalla quantità di materia attorno a ogni vertice. Formato del file: vedi bsi-spectra-vere.js.
"""
import gzip, json, re, struct, sys, zipfile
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

def cervello():
    # corteccia, cervelletto e tronco dal modello medio MNI152 2009a (152 persone, 1 mm)
    import nibabel as nib
    z=zipfile.ZipFile(S+'nilearn-0.14.1-py3-none-any.whl')
    def vol(k):
        d=gzip.decompress(z.read(f'nilearn/datasets/data/mni_icbm152_{k}_tal_nlin_sym_09a_converted.nii.gz'))
        return nib.Nifti1Image.from_bytes(d)
    gm,wm=vol('gm'),vol('wm'); A=gm.affine; G,W=gm.get_fdata(),wm.get_fdata(); print(G.shape,G.max(),W.max(),A.tolist())
    G/=G.max(); W/=W.max(); P=G+W
    P=np.clip(G+W,0,1)
    # contrasto: si toglie una parte della sfocatura della media fra persone (maschera di contrasto)
    P2=P+1.1*(P-nd.gaussian_filter(P,2.2))
    M=P2>.5; l,n=nd.label(M); k=np.bincount(l.ravel()); k[0]=0; M=l==k.argmax(); fill=nd.binary_fill_holes(M)
    P2=np.where(nd.binary_dilation(M,iterations=1),P2,np.minimum(P2,0)); P2=np.where(fill&~M,1,P2)
    v,f,_,_=measure.marching_cubes(P2,.5); print(len(v),len(f))
    # lisciatura di Taubin: toglie i gradini senza restringere
    def taubin(v,f,n=8):
        e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); a=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2).tocsr(); a=((a+a.T)>0).astype(float); D=sp.diags(1/np.maximum(1,np.asarray(a.sum(1)).ravel()))@a
        for _ in range(n):
            v=v+.5*(D@v-v); v=v-.53*(D@v-v)
        return v
    v=taubin(v,f); v2,f2=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=86000); 
    # componente maggiore
    e=sp.coo_matrix((np.ones(len(f2)*2),(np.r_[f2[:,0],f2[:,1]],np.r_[f2[:,1],f2[:,2]])),shape=(len(v2),)*2); nc,c=sp.csgraph.connected_components(e,directed=False); b=np.bincount(c).argmax(); use=c==b; m=np.cumsum(use)-1; f2=m[f2[use[f2].all(1)]]; v2=v2[use]
    occ=M.astype('f4'); o1=nd.map_coordinates(nd.gaussian_filter(occ,3),v2.T,order=1); o2=nd.map_coordinates(nd.gaussian_filter(occ,8),v2.T,order=1)
    ao=np.clip(1-1.9*np.clip(o1-.42,0,1)-.8*np.clip(o2-.5,0,1),.08,1)
    mm=v2@A[:3,:3].T+A[:3,3]; print(len(v2),len(f2),mm.min(0),mm.max(0),np.percentile(ao,[1,25,50,75,99]))
    return mm,f2,ao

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
    if w=='cervello':
        v,f,occ=cervello(); f=orienta(f,v); scrivi('cervello',[dict(nome='cervello',v=v,f=f,a=occ,k=np.zeros(len(v)))])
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
