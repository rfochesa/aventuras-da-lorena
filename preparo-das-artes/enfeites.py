# Recorta os oito enfeites da prancha 10 (fundo escuro liso) e separa as partes que se mexem.
import cv2,numpy as np
from scipy.ndimage import distance_transform_edt
D='/home/user/recorte/';A='/home/user/jogo25/src/assets/arte/'
I=cv2.imread('/mnt/project-files/artes/originais/enfeites-10.png');bg=np.median(I[:4].reshape(-1,3),0)
d=np.abs(I.astype(int)-bg).sum(2);dark=(cv2.GaussianBlur(d.astype(np.float32),(0,0),.6)<44).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(dark,connectivity=4);ext=l[2,2]
fora=np.zeros_like(dark)
for j in range(1,n):
    if j==ext or st[j,4]>150: fora[l==j]=1
M=1-fora;n,l,st,_=cv2.connectedComponentsWithStats(M)
B={'flores':(25,10,470,300),'banco':(488,8,985,320),'varal':(992,6,1520,296),'balanco':(14,298,494,652),'horta':(480,338,1022,636),'parreira':(1034,300,1518,626),'lago':(48,640,828,1016),'fonte':(866,564,1486,1004)}
big=[j for j in range(1,n) if st[j,4]>400];print([(j,*st[j]) for j in big])
W=M.copy()
fin=np.zeros_like(M);cv2.fillPoly(fin,[np.array([(1176,563),(1192,582),(1198,606),(1204,624),(1204,640),(1146,640),(1146,624),(1152,606),(1158,582)])],1)
def folha(nome):
    x0,y0,x1,y1=B[nome];m=np.zeros_like(M);im=I.copy()
    if nome=='fonte': m[622:]=1;m|=fin;m[:,:850]=0;m&=M
    elif nome=='parreira':
        m[:622,1030:]=1;m&=M;m[fin>0]=0
        im[566:622,1146:1206]=im[566:622,1206:1266];m[566:622,1146:1206]=M[566:622,1206:1266]
    else: m[y0:y1,x0:x1]=M[y0:y1,x0:x1]
    n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8) if nome!='x' else m
    if nome in('flores','horta'):  # a terra escura parece o fundo: nada de buracos
        inv=1-m;n,l,st,_=cv2.connectedComponentsWithStats(inv);m=(l!=l[2,2]).astype(np.uint8)
    return im,m,B[nome]
def alfa(im,m,box,zoom,nome):
    x0,y0,x1,y1=box
    a=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1)-.5)*1.9+.42,0,1)
    ok=cv2.erode(m,np.ones((3,3),np.uint8),iterations=2)>0
    iy,ix=distance_transform_edt(~ok,return_distances=False,return_indices=True)
    c=np.where((a>.985)[...,None],im,im[iy,ix])
    r=np.dstack([c,(a*255).astype(np.uint8)])[y0:y1,x0:x1].astype(np.uint8);r=cv2.resize(r,None,fx=zoom,fy=zoom,interpolation=cv2.INTER_AREA)
    cv2.imwrite(A+nome+'.webp',r,[cv2.IMWRITE_WEBP_QUALITY,86]);return r
def poli(p): m=np.zeros_like(M);cv2.fillPoly(m,[np.array(p)],1);return m
T={}
for n in B:
    im,m,box=folha(n);z=.8 if n in('lago','fonte') else .9
    if n=='balanco':
        s=m&(poli([(276,424),(300,424),(303,532),(370,532),(367,424),(385,424),(393,530),(414,534),(414,580),(256,580),(256,532),(276,528)]))
        n2,l,st,_=cv2.connectedComponentsWithStats(s);s=(l==1+st[1:,4].argmax()).astype(np.uint8)
        T['e_balanco_assento']=alfa(im,s,(254,372,418,584),z,'e_balanco_assento');m=m&(1-s)
        n2,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8)
    if n=='lago':
        h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);buraco=np.zeros_like(M)
        for k,(bx,pt) in enumerate([((262,744,414,896),(340,850)),((420,806,506,886),(465,860)),((510,826,604,914),(560,890))]):
            y=(((h[...,0]<36)|(h[...,0]>170))&(h[...,1]>110)&(h[...,2]>70)).astype(np.uint8);q=np.zeros_like(M);q[bx[1]:bx[3],bx[0]:bx[2]]=y[bx[1]:bx[3],bx[0]:bx[2]]
            n2,l,st,_=cv2.connectedComponentsWithStats(q);q=(l==1+st[1:,4].argmax()).astype(np.uint8);q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((15,15)))
            inv=1-q;n2,l,st,_=cv2.connectedComponentsWithStats(inv);
            for j in range(1,n2):
                if st[j,4]<900: q[l==j]=1
            T[f'e_pato{k}']=alfa(im,q,bx,z,f'e_pato{k}');buraco|=cv2.dilate(q,np.ones((15,15),np.uint8))
        im=cv2.inpaint(im,buraco,7,cv2.INPAINT_TELEA)
    T['e_'+n]=alfa(im,m,box,z,'e_'+n)
tiles=[]
for k,r in T.items():
    s=min(300/r.shape[0],380/r.shape[1]);r=cv2.resize(r,None,fx=s,fy=s).astype(float);t=np.full((300,380,3),(90,190,130),float);a=r[...,3:]/255;t[:r.shape[0],:r.shape[1]]=t[:r.shape[0],:r.shape[1]]*(1-a)+r[...,:3]*a;tiles.append(t)
while len(tiles)%4: tiles.append(tiles[-1]*0)
cv2.imwrite('/tmp/v.png',np.vstack([np.hstack(tiles[k:k+4]) for k in range(0,len(tiles),4)]))
