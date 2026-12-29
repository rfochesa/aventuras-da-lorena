import cv2,numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
D='/home/user/recorte/'; R=lambda n:cv2.imread(D+f'pecas/{n}.png',-1).astype(np.float32); W=lambda n,o:cv2.imwrite(D+f'pecas/{n}.png',o.clip(0,255).astype(np.uint8))
def blink(n,eyes,dark=False):
    o=R(n); h,w=o.shape[:2]; E=np.zeros((h,w),np.uint8)
    for (c,ax,r) in eyes: cv2.ellipse(E,c,(ax[0]+3,ax[1]+3),r,0,360,255,-1)
    lum=o[...,:3].mean(2); ok=(o[...,3]>240)&(cv2.dilate(E,np.ones((3,3)))==0)
    ok&=(lum<105)&(lum>25) if dark else (lum>120)
    ok=ok.astype(np.float32); f=np.dstack([gaussian_filter(o[...,k]*ok,9)/(gaussian_filter(ok,9)+1e-4) for k in range(3)])
    if dark: f=f*1.12+6
    f+=gaussian_filter(np.random.default_rng(2).standard_normal((h,w)),(.6,1.2))[...,None]*9
    m=gaussian_filter((E>0).astype(np.float32),1.1)[...,None]; q=o[...,:3]*(1-m)+f*m
    S=6; ov=np.zeros((h*S,w*S),np.uint8)
    for (c,ax,r) in eyes:
        t=np.linspace(.12,np.pi-.12,40); rr=np.deg2rad(r); x=np.cos(t)*ax[0]*.88; y=-np.sin(t)*ax[1]*.55+ax[1]*.28
        P=np.stack([c[0]+x*np.cos(rr)-y*np.sin(rr),c[1]+x*np.sin(rr)+y*np.cos(rr)],1)
        for i in range(39): cv2.line(ov,tuple((P[i]*S).astype(int).tolist()),tuple((P[i+1]*S).astype(int).tolist()),255,int(S*(1+2.2*np.sin((i+2)/43*np.pi))))
    a=cv2.resize(ov,(w,h),interpolation=cv2.INTER_AREA)[...,None]/255.; q=q*(1-a)+np.array([22,16,20])*a
    r=o.copy(); r[...,:3]=q; W(n+'_pisca',r)
blink('pipoca',[((117,84),(24,20),0),((161,59),(10,16),-14)])
blink('pacoca',[((84,64),(17,20),20),((134,84),(19,19),0)])
blink('soneca',[((112,75),(22,20),0),((153,45),(11,13),-20)],True)
blink('soneca_deita',[((94,74),(22,20),0),((133,42),(12,14),-20)],True)
blink('pacoca_senta',[((50,49),(15,17),20),((94,76),(18,18),0)])
# corpo da Lorena sem a cabeça (a cabeça vira peça separada, com expressões)
o=R('lorena'); yy,xx=np.mgrid[0:o.shape[0],0:o.shape[1]]
cutm=(yy<107)|((xx<74)&(xx>18)&(yy<113+0*xx)&(yy<122-(abs(xx-58)*.35))); o[...,3]*=1-gaussian_filter(cutm.astype(np.float32),.7); W('lorena_corpo',o)
t=np.zeros((345,240,3),np.float32)+[110,190,120]; T=[]
def put(t,q,x,y,s=1):
    q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s!=1 else q; x,y=int(round(x)),int(round(y)); h,w=q.shape[:2]; y0=max(0,y); x0=max(0,x); q=q[y0-y:,x0-x:]; r=t[y0:y0+q.shape[0],x0:x0+q.shape[1]]; q=q[:r.shape[0],:r.shape[1]]; a=q[...,3:]/255; r[:]=r*(1-a)+q[...,:3]*a
for n,e in (('cab_sorri',(61,105)),('cab_ri',(51,106)),('cab_pisca',(54,109)),('cab_oh',(49,107)),('cab_uau',(52,110))):
    c=t.copy(); put(c,R('lorena_corpo'),20,5); put(c,R(n),20+69-e[0]*.97,5+100-e[1]*.97,.97); T.append(c)
for n in ('pipoca','pacoca','soneca','soneca_deita','pacoca_senta'):
    c=np.zeros((345,240,3),np.float32)+[110,190,120]; put(c,R(n+'_pisca'),5,5); T.append(c)
cv2.imwrite(D+'g4.png',np.vstack([np.hstack(T[:5]),np.hstack(T[5:])]))
# texturas do chão, sem emenda
def streak(n_,L,seed,s,ang):
    n=gaussian_filter(np.random.default_rng(seed).standard_normal((n_,n_)),s,mode='wrap'); y,x=np.mgrid[0:n_,0:n_].astype(np.float32); a=0
    for t_ in np.linspace(-L,L,25): a=a+map_coordinates(n,[y+np.sin(ang)*t_,x+np.cos(ang)*t_],order=1,mode='grid-wrap')*np.exp(-2*(t_/L)**2)
    return a/a.std()
N=512; s=streak(N,14,1,1.,1.45)*.4+streak(N,26,2,1.8,1.7)*.5+streak(N,20,3,1.3,1.3)*.35
lo=gaussian_filter(np.random.default_rng(9).standard_normal((N,N)),50,mode='wrap'); lo/=lo.std(); l=np.clip(.55+s*.15+lo*.07,0,1)[...,None]
cv2.imwrite(D+'pecas/grama.jpg',(np.array([40,140,104])+(np.array([92,220,186])-np.array([40,140,104]))*l).clip(0,255),[1,84])
r=np.random.default_rng(4); g=gaussian_filter(r.standard_normal((N,N)),1.2,mode='wrap'); g/=g.std(); l=np.clip(.55+g*.1+lo*.12,0,1)[...,None]; dirt=(np.array([96,150,196])+(np.array([150,200,236])-np.array([96,150,196]))*l).astype(np.float32).copy()
for i in range(90):
    x,y=r.integers(8,N-8,2); q=int(r.integers(2,5)); cv2.ellipse(dirt,(int(x),int(y)+1),(q+1,q),0,0,360,(84,128,170),-1,cv2.LINE_AA); cv2.ellipse(dirt,(int(x),int(y)),(q,max(1,q-1)),0,0,360,(172,212,236),-1,cv2.LINE_AA)
cv2.imwrite(D+'pecas/terra.jpg',dirt.clip(0,255),[1,84])
# fundo: colinas e fileiras de árvores, com bruma para dar distância
H,Wd=520,2048; F=np.zeros((H,Wd,4),np.float32); y,x=np.mgrid[0:H,0:Wd].astype(np.float32)
def lay(q,X,Y,sc,haze,hz=np.array([238,226,190.])):
    q=cv2.resize(q,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA).copy(); q[...,:3]=q[...,:3]*(1-haze)+hz*haze; h,w=q.shape[:2]; X-=w//2; Y-=h
    x0,y0=max(0,X),max(0,Y); q=q[y0-Y:,x0-X:]; r=F[y0:y0+q.shape[0],x0:x0+q.shape[1]]; q=q[:r.shape[0],:r.shape[1]]; a=q[...,3:]/255; b=r[...,3:]/255; na=a+b*(1-a); r[...,:3]=(q[...,:3]*a+r[...,:3]*b*(1-a))/np.maximum(na,1e-4); r[...,3:]=na*255
def hill(base,amp,f,ph,c1,c2):
    top=base-amp*(np.sin(x*f+ph)+.5*np.sin(x*f*2.3+ph*2)); a=np.clip(y-top,0,1); c=np.array(c1)+(np.array(c2)-np.array(c1))*np.clip((y-top)/160,0,1)[...,None]; F[...,:3]=F[...,:3]*(1-a[...,None])+c*a[...,None]; F[...,3]=np.maximum(F[...,3],a*255)
hill(170,46,.0045,1,[196,206,150],[170,204,150]); hill(235,34,.0062,3,[140,206,160],[110,196,160])
tr,mo=R('arvore'),R('moita'); r=np.random.default_rng(8)
for k in range(46): lay(tr,int(k*46+r.integers(-14,14)),int(300+r.integers(-8,8)),r.uniform(.5,.72),.42)
hill(312,8,.006,2,[110,204,168],[84,196,158])
for k in range(30): lay(mo,int(k*72+r.integers(-20,20)),int(352+r.integers(-6,6)),r.uniform(.4,.7),.22)
for k in range(17): lay(tr,int(k*128+r.integers(-34,34)),int(372+r.integers(-8,10)),r.uniform(.9,1.25),.14)
hill(362,5,.008,0,[92,208,170],[72,186,148])
ce=R('cerca')
for k in range(15): lay(ce,int(k*142+60),402,.98,.06)
W('fundo',F)
