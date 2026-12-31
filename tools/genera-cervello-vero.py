#!/usr/bin/env python3
"""genera-cervello-vero.py — il cervello di Spectra: models/vere/cervello.bin (v363)

Uso:  python3 -I tools/genera-cervello-vero.py cartella-dati models/vere/cervello.bin
      (serve `pip install numpy scipy scikit-image nibabel fast-simplification`; qualche minuto)

Dati da mettere nella cartella, tutti e due da PyPI:
  pycortex-1.4.0.tar.gz               soggetto S1: risonanza T1 e superfici della corteccia (BSD, Regents of the University of California)
  nilearn-0.14.1-py3-none-any.whl     modello MNI ICBM152 2009a: serve solo a sapere DOVE cercare cervelletto e tronco

Metodo. Corteccia: superficie esterna di S1, portata verso l'interno di 1/5 dello spessore per aprire i solchi. Cervelletto e tronco:
soglia sulla T1, dentro la zona indicata dal modello MNI allineato con un'affine. Vasi: NON misurati; percorsi più brevi sulla
superficie dalle zone delle arterie cerebrali (rosse) e del seno sagittale (vene), calibro ∝ (rami serviti)^(1/3), legge di Murray.
Del volto non si calcola nulla. Formato del file: vedi bsi-spectra-vere.js.
"""
import gzip,io,json,os,struct,sys,tarfile,tempfile,zipfile
import numpy as np,nibabel as nib,fast_simplification as fs,scipy.sparse as sp
from scipy import ndimage as nd, optimize as op
from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.spatial import cKDTree
from skimage import measure
if len(sys.argv)<3: sys.exit(__doc__)
DATI,OUT=sys.argv[1:3]; W=os.path.join(DATI,'nilearn-0.14.1-py3-none-any.whl'); D=tempfile.mkdtemp()
with tarfile.open(os.path.join(DATI,'pycortex-1.4.0.tar.gz')) as t:
    for q in('anatomicals/raw.nii.gz','surfaces/pia_lh.gii','surfaces/pia_rh.gii','surfaces/wm_lh.gii','surfaces/wm_rh.gii'):
        with open(os.path.join(D,q.split('/')[1]),'wb') as o: o.write(t.extractfile('pycortex-1.4.0/filestore/db/S1/'+q).read())
im=nib.load(D+'/raw.nii.gz'); X=np.asarray(im.dataobj).astype('f4'); A=im.affine; iA=np.linalg.inv(A)
Vp=[];N=[];F=[];Vw=[]
def normali(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); m=np.zeros_like(v)
    for k in range(3): np.add.at(m,f[:,k],n)
    return m/np.maximum(1e-9,np.linalg.norm(m,axis=1))[:,None]
for h in('lh','rh'):
    p,f=[a.data for a in nib.load(D+f'/pia_{h}.gii').darrays[:2]]; w=nib.load(D+f'/wm_{h}.gii').darrays[0].data; p=p.astype('f8'); f=f.astype(int)
    n=normali(p,f); vol=(p[f[:,0]]*np.cross(p[f[:,1]],p[f[:,2]])).sum()/6; print(h,'volume',vol/1000,'cm3','spessore',np.median(np.linalg.norm(p-w,axis=1)))
    if vol<0: f=f[:,::-1]; n=-n
    Vp.append(p);N.append(n);F.append(f);Vw.append(w.astype('f8'))
P=np.vstack(Vp);Nn=np.vstack(N)
# dentro la corteccia, sulla griglia della risonanza
I=np.indices(X.shape).reshape(3,-1).T@A[:3,:3].T+A[:3,3]; q=((I>P.min(0)-3)&(I<P.max(0)+3)).all(1); d,j=cKDTree(P).query(I[q],workers=3,distance_upper_bound=60); ins=((I[q]-P[j])*Nn[j]).sum(1)<0; C=np.zeros(X.size,bool); C[np.where(q)[0][ins]]=1; C=C.reshape(X.shape); C=nd.binary_opening(C); print('cervello cm3',C.sum()/1000)
z=zipfile.ZipFile(W); g=lambda k:nib.Nifti1Image.from_bytes(gzip.decompress(z.read(f'nilearn/datasets/data/mni_icbm152_{k}_tal_nlin_sym_09a_converted.nii.gz')))
gm,wm=g('gm'),g('wm'); M=gm.get_fdata()/gm.get_fdata().max()+wm.get_fdata()/wm.get_fdata().max(); B=gm.affine; iB=np.linalg.inv(B)
# campioni: dentro la corteccia di S1 e fuori ma vicino in alto (dove non c'è il cervelletto)
idx=np.argwhere(C); xyz=idx@A[:3,:3].T+A[:3,3]; rng=np.random.default_rng(1); co=xyz[rng.choice(len(xyz),20000)]; 
sh=nd.binary_dilation(C,iterations=9)&~nd.binary_dilation(C,iterations=1); so=np.argwhere(sh)@A[:3,:3].T+A[:3,3]; so=so[so[:,2]>co[:,2].mean()]; so=so[rng.choice(len(so),15000)]
Ms=nd.gaussian_filter(np.clip(M,0,1),2)
def T(p): 
    R=np.eye(4); R[:3,:3]=np.eye(3)+p[3:12].reshape(3,3); R[:3,3]=p[:3]*100; return R
t1=g('t1'); H=t1.get_fdata().astype('f4'); iH=np.linalg.inv(t1.affine)
sh=nd.binary_dilation(C,iterations=14); sc=np.argwhere(sh); sc=sc[rng.choice(len(sc),40000)]; pw=sc@A[:3,:3].T+A[:3,3]; Xs=nd.gaussian_filter(X,1.5); a=Xs[tuple(sc.T)]; a=np.minimum(a,np.percentile(a,97)); a=(a-a.mean())/a.std()
def costo(p,lam=1.):
    R=iH@T(p); b=nd.map_coordinates(Hs,(pw@R[:3,:3].T+R[:3,3]).T,order=1); return -((b-b.mean())*a).mean()/(b.std()+1e-6)
p0=np.zeros(12); p0[:3]=(np.array([0,-18,14.])-co.mean(0))/100; c0=p0
for sg in(6,2.5):
    Hs=nd.gaussian_filter(H,sg); r=op.minimize(costo,p0,method='Powell',options=dict(maxiter=8,xtol=1e-3,ftol=1e-4)); print('correlazione',-costo(p0),-r.fun); p0=r.x
print(T(r.x).round(3).tolist())
R=iB@T(r.x); al=I@R[:3,:3].T+R[:3,3]; roi=nd.map_coordinates(M,al.T,order=1).reshape(X.shape); mni=(I@T(r.x)[:3,:3].T+T(r.x)[:3,3]).reshape(X.shape+(3,))
roi=roi.astype('f4'); mni=mni.astype('f4'); TA=T(r.x)
rng=np.random.default_rng(7)
def adj(n,f):
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); a=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr(); return ((a+a.T)>0).astype(float)
def taubin(v,f,n):
    a=adj(len(v),f); Q=sp.diags(1/np.maximum(1,np.asarray(a.sum(1)).ravel()))@a
    for _ in range(n): v=v+.5*(Q@v-v); v=v-.53*(Q@v-v)
    return v
def riduci(v,f,n): 
    a,b=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=n); return a.astype('f8'),b.astype(int)
def vox(p): return (p@iA[:3,:3].T+iA[:3,3]).T
# ── cervelletto e tronco: soglia sul T1 dentro la zona trovata
z2=lambda a,o=1:nd.zoom(a,2,order=o,grid_mode=True,mode='nearest')
b=[slice(40,215),slice(125,250),slice(20,150)]; o0=np.array([s.start for s in b]); Xb=X[tuple(b)]; Cb=nd.binary_dilation(C[tuple(b)],iterations=1)
zona=nd.binary_dilation((roi[tuple(b)]>.3)&~nd.binary_dilation(C[tuple(b)],iterations=2)&(mni[tuple(b)][...,2]<-4),iterations=4)&~Cb&(mni[tuple(b)][...,2]<-2)&(mni[tuple(b)][...,2]>-70)
Mb=mni[tuple(b)]; zona|=(np.abs(Mb[...,0])<12)&(np.abs(Mb[...,1]+48+.3*(Mb[...,2]+65))<13)&(Mb[...,2]<-55)&(Mb[...,2]>-92)
x2=nd.zoom(Xb,2,order=3); m2=z2(zona.astype('f4'))>.5; af=x2+1.3*(x2-nd.gaussian_filter(x2,2.6)); sg=62.
q=(af>sg)&m2; q0=nd.binary_opening(q,iterations=3); l,n=nd.label(q0); k=np.bincount(l.ravel()); k[0]=0; q0=l==k.argmax(); q=nd.binary_dilation(q0,iterations=3)&q; q=nd.binary_fill_holes(q); l,n=nd.label(q); k=np.bincount(l.ravel()); k[0]=0; q=l==k.argmax(); print('cervelletto+tronco cm3',q.sum()/8000)
R=nd.gaussian_filter(np.where(nd.binary_dilation(q),af,np.minimum(af,sg-25)),.8); R=np.where(nd.binary_erosion(q,iterations=3),np.maximum(R,sg+20),R); v,f,_,_=measure.marching_cubes(R,sg)
e=adj(len(v),f); nc,c=connected_components(e,directed=False); u=c==np.bincount(c).argmax(); m=np.cumsum(u)-1; f=m[f[u[f].all(1)]]; v=v[u]
w=(v+.5)/2-.5+o0; v=w@A[:3,:3].T+A[:3,3]; v=taubin(v,f,6); 
if (v[f[:,0]]*np.cross(v[f[:,1]],v[f[:,2]])).sum()<0: f=f[:,::-1]
cN=normali(v,f); print('cb',v.shape,f.shape,v.min(0),v.max(0))
occ=C.copy(); cbv=np.zeros(X.shape,bool); s=q[::2,::2,::2]; cbv[tuple(slice(a,a+n) for a,n in zip(o0,s.shape))]=s; occ|=cbv
mn=v@TA[:3,:3].T+TA[:3,3]; tr=(np.abs(mn[:,0])<18)&(mn[:,1]>-39-.38*np.maximum(0,-46-mn[:,2]))
# ── ombra: quanta materia c'è attorno
O2=nd.zoom(occ.astype('f4'),2,order=1); G=[nd.gaussian_filter(O2,s*2) for s in(1.6,3.5,8)]
def ombra(p,n):
    o=[nd.map_coordinates(g,vox(p+n*k)*2+.5,order=1) for g,k in zip(G,(1.2,2.2,3.5))]; return np.clip(1.12-1.15*np.clip(o[0]-.18,0,1)-.75*np.clip(o[1]-.22,0,1)-.55*np.clip(o[2]-.3,0,1),.03,1)
parti=[]
# quello che si può vedere: vicino all'aria che si raggiunge da fuori passando per fessure più larghe di un millimetro
ch=nd.binary_closing(O2>.5,iterations=1); l,_n=nd.label(~ch); fuori=l==l[0,0,0]; dist_f=nd.distance_transform_edt(~fuori)*.5
def visibili(v,f):
    u=nd.map_coordinates(dist_f,vox(v)*2+.5,order=1)<2.6; f=f[u[f].any(1)]; k=np.unique(f); m=np.zeros(len(v),int); m[k]=np.arange(len(k)); return v[k],m[f]
def parte(nome,v,f,n,a,k): assert len(v)<65536,(nome,len(v)); parti.append(dict(nome=nome,v=v,f=f,n=n,a=a,k=np.zeros(len(v),int)+k)); print(nome,len(v),len(f),'ombra',np.percentile(a,[5,50,95]).round(2),flush=True)
for h,sg_ in(('lh',-1),('rh',1)):
    p,F=[a.data for a in nib.load(D+f'/pia_{h}.gii').darrays[:2]]; w=nib.load(D+f'/wm_{h}.gii').darrays[0].data.astype('f8'); p=p.astype('f8'); F=F.astype(int)
    if (p[F[:,0]]*np.cross(p[F[:,1]],p[F[:,2]])).sum()<0: F=F[:,::-1]
    g=taubin(p+.2*(w-p),F,3); n=normali(g,F); a=ombra(g,n); v2,f2=riduci(g,F,100000); T=cKDTree(g); _,j=T.query(v2,k=4); n2=n[j].mean(1); n2/=np.linalg.norm(n2,axis=1)[:,None]
    n3=normali(v2,f2); male=(n2*n3).sum(1)<.3; n2[male]=n3[male]; print('normali corrette',male.mean()); parte('corteccia_'+h,v2,f2,n2,a[j].mean(1),0)
    # ── vasi: albero dei percorsi più brevi sulla superficie, dalle arterie cerebrali (rosse) e verso il seno sagittale (vene)
    E=adj(len(g),F).tocoo(); esp=ombra(g,n); L=np.linalg.norm(g[E.row]-g[E.col],axis=1); m0=g@TA[:3,:3].T+TA[:3,3]; T0=cKDTree(m0); su=esp>.5
    for tipo,sem,nt in((3,[(52,8,-8),(56,-12,4),(58,-38,16),(40,24,-12),(3,46,4),(3,30,30),(3,-2,50),(14,-66,-4),(8,-84,2)],1700),(4,[(4,45,45),(4,18,66),(4,-10,74),(4,-38,74),(4,-64,60),(50,-60,-14)],420)):
        no=nd.gaussian_filter(rng.standard_normal((48,48,48)),1.0); no/=no.std(); pr=nd.map_coordinates(no,((g-g.min(0))/(np.ptp(g,axis=0)+1e-6)*46).T,order=1)
        cs=(1+5*np.clip(.62-esp,0,1)+(.9 if tipo==3 else .5)*np.exp(.9*pr)); W=sp.csr_matrix((L*(cs[E.row]+cs[E.col])/2,(E.row,E.col)),shape=(len(g),)*2)
        r0=[int(T0.query([sg_*abs(x),y,z])[1]) for x,y,z in sem]; dist,pre,_=dijkstra(W,indices=r0,return_predecessors=True,min_only=True)
        cand=rng.permutation(np.where(su)[0]); tg=[]; pas=5.0 if tipo==3 else 9.; gr={}
        for i in cand:
            c=tuple((g[i]//pas).astype(int)); 
            if c in gr: continue
            gr[c]=1; tg.append(i)
            if len(tg)>=nt: break
        fl=np.zeros(len(g),int)
        for t in tg:
            i=t
            while i>=0: fl[i]+=1; i=pre[i]
        uso=np.where(fl>0)[0]; figli={}
        for i in uso:
            if pre[i]>=0: figli.setdefault(pre[i],[]).append(i)
        V=[];Fv=[];Nv=[];nb=0; col=0
        inizi=[r for r in r0 if fl[r]>0]; pila=[(r,c) for r in inizi for c in figli.get(r,[])]
        while pila:
            r,c=pila.pop(); ch=[r,c]
            while len(figli.get(ch[-1],[]))==1: ch.append(figli[ch[-1]][0])
            pila+=[(ch[-1],k) for k in figli.get(ch[-1],[])]
            q=g[ch]; fq=fl[ch].astype(float); fq[0]=fq[1]
            if len(q)>3:
                a_,b_=q[0].copy(),q[-1].copy(); q=nd.gaussian_filter1d(q,2.2,axis=0,mode='nearest'); t=np.linspace(0,1,len(q))[:,None]; q=q+(a_-q[0])*(1-t)**4+(b_-q[-1])*t**4
            l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; ns=max(2,int(np.ceil(l[-1]/1.0))+1); s=np.linspace(0,l[-1],ns); q=np.stack([np.interp(s,l,q[:,k]) for k in range(3)],1); rr=(.085 if tipo==3 else .135)*np.minimum(np.interp(s,l,fq),150)**(1/3)
            _,j=T.query(q,k=6); nn=n[j].mean(1); nn/=np.linalg.norm(nn,axis=1)[:,None]; q=q+nn*(((g[j].mean(1)-q)*nn).sum(1)+.05)[:,None]
            t=np.gradient(q,axis=0); si=np.cross(nn,t); si/=np.maximum(1e-9,np.linalg.norm(si,axis=1))[:,None]; rr=rr[:,None]
            on=nd.gaussian_filter1d(rng.standard_normal(ns+24),1.7)[12:12+ns]*1.7; on*=np.minimum(1,np.minimum(s,s[-1]-s)/3); q=q+si*on[:,None]; _,j=T.query(q,k=6); q=q+nn*(((g[j].mean(1)-q)*nn).sum(1)+.05)[:,None]; t=np.gradient(q,axis=0); si=np.cross(nn,t); si/=np.maximum(1e-9,np.linalg.norm(si,axis=1))[:,None]
            V+=[q-si*rr-nn*.12,q+nn*rr*.85,q+si*rr-nn*.12]; Nv+=[nn*.45-si*.9,nn,nn*.45+si*.9]
            k=np.arange(ns-1); B0,B1,B2=nb+k,nb+ns+k,nb+2*ns+k; Fv+=[np.stack(x,1) for x in((B0,B1,B0+1),(B0+1,B1,B1+1),(B1,B2,B1+1),(B1+1,B2,B2+1))]; nb+=3*ns
        V,Fv,Nv=map(np.vstack,(V,Fv,Nv)); Nv/=np.linalg.norm(Nv,axis=1)[:,None]
        cr=np.cross(V[Fv[:,1]]-V[Fv[:,0]],V[Fv[:,2]]-V[Fv[:,0]]); 
        if ((cr*Nv[Fv].mean(1)).sum(1)>0).mean()<.5: Fv=Fv[:,::-1]
        av=esp[T.query(V)[1]]; parte(('arterie_' if tipo==3 else 'vene_')+h,V,Fv,Nv,av,tipo)
a=ombra(v,cN); v2,f2=riduci(*visibili(v,f),72000); _,j=cKDTree(v).query(v2,k=3); n2=cN[j].mean(1); n2/=np.linalg.norm(n2,axis=1)[:,None]; k=tr[j[:,0]]; a2=a[j].mean(1); quale=k[f2].sum(1)>1
for nome,q,c in(('cervelletto',~quale,1),('tronco',quale,2)): u=np.unique(f2[q]); m=np.zeros(len(v2),int); m[u]=np.arange(len(u)); parte(nome,v2[u],m[f2[q]],n2[u],a2[u],c)
# il centro del cervelletto (la sostanza bianca): le lamelle stanno in piani che passano per questo asse destra–sinistra
ce=np.linalg.inv(TA)@np.array([0,-50,-32,1.]); 
al=np.vstack([p['v'] for p in parti]); c=(al.min(0)+al.max(0))/2; R=np.abs(al-c).max(); H=[];B=b''
for p in parti:
    H.append(dict(nome=p['nome'],nv=len(p['v']),nf=len(p['f']),n=1)); B+=np.round((p['v']-c)/R*32767).astype('<i2').tobytes()+np.round(p['a']*255).astype('u1').tobytes()+p['k'].astype('u1').tobytes()+np.round(p['n']*127).astype('i1').tobytes()+p['f'].astype('<u2').tobytes(); B+=b'\0'*(-len(B)%4)
j=json.dumps(dict(raggio=float(R),centro=[float(x) for x in c],parti=H,arbor=[float(x) for x in (ce[:3]-c)/R])).encode(); j+=b' '*(-len(j)%4); open(OUT,'wb').write(b'BSR1'+struct.pack('<I',len(j))+j+B); print('MB',(len(B)+len(j))/1e6,'R',R)
