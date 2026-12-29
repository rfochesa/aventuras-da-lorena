import cv2,numpy as np
from scipy.ndimage import gaussian_filter
D='/home/user/recorte/pecas/'; A='/home/user/jogo25/src/assets/arte/'
def hsv(o): h=cv2.cvtColor(o[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); return h[...,0]*2,h[...,1]/255,h[...,2]/255
def tone(o,m,col,gain,gamma=1.):
    """pinta o pelo: mantém luz e fios, troca a cor"""
    l=(o[...,:3].astype(np.float32).mean(2)/255)**gamma; c=np.clip(l[...,None]*gain*np.array(col,np.float32),0,255); m=gaussian_filter(m.astype(np.float32),.8)[...,None]; r=o.copy(); r[...,:3]=(o[...,:3]*(1-m)+c*m).clip(0,255); return r
def hue(o,m,h2,s=1.,v=1.):
    q=cv2.cvtColor(o[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); q[...,0]=np.where(m,h2/2,q[...,0]); q[...,1]=np.where(m,np.clip(q[...,1]*s,0,255),q[...,1]); q[...,2]=np.where(m,np.clip(q[...,2]*v,0,255),q[...,2]); r=o.copy(); r[...,:3]=cv2.cvtColor(q.astype(np.uint8),cv2.COLOR_HSV2BGR); return r
def ell(shape,es):
    m=np.zeros(shape[:2],np.uint8)
    for c,a,r in es: cv2.ellipse(m,c,a,r,0,360,255,-1)
    return m>0
V=[]
def go(src,new,f):
    for suf in ('','_pisca'):
        o=cv2.imread(D+src+suf+'.png',-1)
        if o is None: continue
        r=f(o,suf); cv2.imwrite(D+new+suf+'.png',r); cv2.imwrite(A+new+suf+'.webp',r,[cv2.IMWRITE_WEBP_QUALITY,90])
        a=r[...,3:]/255.; v=np.zeros((290,230,3)); q=(r[...,:3]*a+np.array([110,190,120])*(1-a)); v[:]=[110,190,120]; v[:q.shape[0],:q.shape[1]]=q; V.append(v.astype(np.uint8))
def pitoca(o,s):   # cinza-azulada, laço amarelo
    h,sa,v=hsv(o); eyes=ell(o.shape,[((117,85),(23,19),0),((162,60),(10,16),-14)]) if not s else np.zeros(h.shape,bool)
    fur=(sa<.53)&(v>.4)&~eyes&~ell(o.shape,[((160,84),(16,10),0)]); o2=tone(o,fur,(214,196,184),.92,1.25)
    return hue(o2,(h>310)&(h<348)&(sa>.45)&(np.mgrid[0:o.shape[0],0:o.shape[1]][0]<85),46,1.,1.08)
def tapioca(o,s):  # branquinha, flor rosa, coleira verde
    h,sa,v=hsv(o); y,x=np.mgrid[0:o.shape[0],0:o.shape[1]]; flor=ell(o.shape,[((150,28),(26,24),0)])
    fur=(h>12)&(h<50)&(sa>.12)&(sa<.62)&(v>.42)&~flor&~((y>128)&(y<172)&(x>58)&(x<90)); o2=tone(o,fur,(238,248,255),1.16,.8)
    o2=hue(o2,(h>250)&(h<300)&(sa>.25),140,1.,1.); p=flor&(sa<.22)&(v>.55); q=o2.copy(); q[...,:3]=np.where(p[...,None],(o2[...,:3]*np.array([.86,.66,1.])).astype(np.uint8),o2[...,:3]); return q
def minhoca(o,s):  # chocolate
    h,sa,v=hsv(o); y,x=np.mgrid[0:o.shape[0],0:o.shape[1]]
    eyes=ell(o.shape,[((84,64),(16,20),20),((134,84),(19,18),0)]) if not s else np.zeros(h.shape,bool)
    fur=(h>14)&(h<42)&(sa>.36)&(v>.3)&~eyes&~((y>132)&(y<172)&(x>76)&(x<106)); return hue(tone(o,fur,(74,100,150),1.05,1.05),(h>345)|(h<8)&(sa>.75)&(y>124)&(y<148),200,.9,1.25) if False else tone(o,fur,(74,100,150),1.05,1.05)
def maroca(o,s):   # ruivinha
    h,sa,v=hsv(o); y,x=np.mgrid[0:o.shape[0],0:o.shape[1]]
    eyes=ell(o.shape,[((112,75),(24,22),0),((153,46),(13,16),-20)]) if not s else np.zeros(h.shape,bool)
    casco=(y>228); fur=(v<.55)&(sa<.5)&~eyes&~casco&~ell(o.shape,[((160,100),(26,24),0)]); return tone(o,fur,(96,150,236),2.15,.95)

# ---- pelagens: manchas, bolinhas, listras e pintas, com a borda "de pelo"
rng=np.random.default_rng(7)
def warp(sh,amp,sig,seed):
    sh=sh[:2]
    r=np.random.default_rng(seed); n=lambda:gaussian_filter(r.standard_normal(sh),sig)
    a,b=n(),n(); y,x=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32); return x+a/a.std()*amp,y+b/b.std()*amp
def fur_edge(m,seed=3):  # serrilha fininha, no sentido do pelo
    x,y=warp(m.shape,1.1,(1.6,.7),seed); return gaussian_filter(cv2.remap(m.astype(np.float32),x.astype(np.float32),y.astype(np.float32),1),.7)
def paint(o,m,col,gain,gamma=1.): return tone(o,m,col,gain,gamma)
def dots(sh,step,r,seed,x0=0):
    x,y=warp(sh,1.5,9,seed); row=np.floor(y/(step*.86)); xx=(x+x0+(row%2)*step/2)%step-step/2; yy=y%(step*.86)-step*.43; return np.hypot(xx,yy)<r
def stripes(sh,step,w,ang,seed,amp=3):
    x,y=warp(sh,amp,11,seed); a=np.deg2rad(ang); return ((x*np.cos(a)+y*np.sin(a))%step)<w
def patches(sh,seed,cut,sig=17):
    sh=sh[:2]
    r=np.random.default_rng(seed); n=gaussian_filter(r.standard_normal(sh),sig); return n/n.std()>cut
def rosettes(sh,step,seed):
    x,y=warp(sh,2.4,6,seed); row=np.floor(y/(step*.86)); xx=(x+(row%2)*step/2)%step-step/2; yy=y%(step*.86)-step*.43; d=np.hypot(xx,yy); t=np.arctan2(yy,xx)+row*1.7+np.floor(x/step)*2.3
    return (d>step*.2)&(d<step*.37)&(np.sin(t*1.5)>-.75), d<=step*.2
YX=lambda o:np.mgrid[0:o.shape[0],0:o.shape[1]]
def barriga(o):
    h,sa,v=hsv(o); y,x=YX(o); return (y>o.shape[0]*.64)&(y<o.shape[0]*.9)&(h>5)&(h<48)&(sa<.82)&(v>.36)&(o[...,3]>200)
def dobra(o): h,sa,v=hsv(o); return barriga(o)&(sa>.48)
def pelo_pip(o,s,face=True):   # pelo claro da Pipoca, sem olhos, focinho, orelha
    h,sa,v=hsv(o); y,x=YX(o); e=ell(o.shape,[((117,85),(27,23),0),((162,60),(13,19),-14),((158,92),(34,34),0)])
    return ((sa<.5)&(v>.42)|barriga(o))&(y<258)&(o[...,3]>200)&~e&~((y>140)&(y<186)&(x>130)&(x<168))&~((h>300)&(h<348)&(sa>.4)&(y<80))
def pelo_fof(o,s):
    h,sa,v=hsv(o); y,x=YX(o); e=ell(o.shape,[((150,28),(28,26),0),((92,78),(46,42),0)])
    return ((h>8)&(h<54)&(sa<.62)&(v>.45)|barriga(o))&(y<240)&(o[...,3]>200)&~e&~((y>124)&(y<176)&(x>54)&(x<94))
def corpo(o,y0): y,x=YX(o); return y>y0
def laco(o,h2,s=1.,v=1.):
    h,sa,_=hsv(o); return hue(o,(h>310)&(h<348)&(sa>.45)&(YX(o)[0]<85),h2,s,v)
def coleira(o,h2,s=1.,v=1.):
    h,sa,_=hsv(o); y,x=YX(o); m=((h>340)|(h<8))&(sa>.6)&(y>136)&(y<166); return hue(o,m,h2,s,v)
_p,_t,_m,_r=pitoca,tapioca,minhoca,maroca
def pitoca(o,s):   # cinza de bolinhas brancas
    f=pelo_pip(o,s); r=paint(_p(o,s),dobra(o),(214,196,184),.92,1.1); return paint(r,fur_edge(f&dots(o.shape,27,6.2,5))>.5,(250,246,240),1.08,.8)
def tapioca(o,s):  # branca com manchas caramelo
    f=pelo_fof(o,s); r=paint(_t(o,s),dobra(o),(238,248,255),1.1,.8); return paint(r,fur_edge(f&patches(o.shape,12,.45))>.5,(92,160,232),1.12,1.1)
def minhoca(o,s):  # chocolate listrada
    r=_m(o,s); h,sa,v=hsv(o); y,x=YX(o); f=(h>14)&(h<42)&(sa>.36)&(v>.3)&(y>166)&(o[...,3]>200); return paint(r,fur_edge(f&stripes(o.shape,21,7,72,4))>.5,(150,200,246),2.3,.95)
def potoca(o,s):   # malhada, de vaquinha
    f=pelo_pip(o,s); return coleira(laco(paint(paint(o,dobra(o),(236,240,255),1.1,.8),fur_edge(f&patches(o.shape,31,.35))>.5,(74,66,64),.95,1.25),205,1.05,.95),205,.95,1.)
def carioca(o,s):  # ondas do calçadão
    f=pelo_fof(o,s); y,x=YX(o); w=((y+7*np.sin(x/9.5))%25)<11.5; r=paint(_t(o,s),dobra(o),(238,248,255),1.1,.8); r=paint(r,fur_edge(f&w&(y>140))>.5,(78,70,66),.95,1.2); h,sa,v=hsv(r); q=(h>300)&(h<350)&(sa>.12)&ell(o.shape,[((150,28),(26,24),0)]); return hue(r,q,50,2.,1.)
def dondoca(o,s):  # oncinha
    f=pelo_pip(o,s); r=paint(o,f|pelo_face(o,s)&(YX(o)[0]<258),(128,196,250),1.05,1.05); a,b=rosettes(o.shape,25,9); r=paint(r,f&b,(70,140,215),1.05); return paint(r,fur_edge(f&a)>.5,(44,62,96),1.,1.1)
def pororoca(o,s): # lilás de pintinhas
    f=pelo_fof(o,s); h,sa,v=hsv(o); y,x=YX(o); fl=ell(o.shape,[((150,28),(26,24),0)]); base=(h>12)&(h<50)&(sa>.12)&(sa<.62)&(v>.42)&~fl&~((y>128)&(y<172)&(x>58)&(x<90))
    r=paint(o,(base|barriga(o))&(y<246),(236,190,206),1.08,.95); r=hue(r,(h>250)&(h<300)&(sa>.4)&(y>120)&(y<180),45,1.1,1.5); return paint(r,fur_edge(f&dots(o.shape,19,4.2,3))>.5,(190,110,140),1.,1.)
def pelo_face(o,s):
    h,sa,v=hsv(o); e=ell(o.shape,[((117,85),(23,19),0),((162,60),(10,16),-14),((160,84),(16,10),0)]) if not s else ell(o.shape,[((160,84),(16,10),0)]); return (sa<.4)&(v>.5)&(o[...,3]>120)&~e
for a,b,f in [('pipoca','pitoca',pitoca),('fofoca','tapioca',tapioca),('pacoca','minhoca',minhoca),('soneca','maroca',maroca),('pipoca','potoca',potoca),('fofoca','carioca',carioca),('pipoca','dondoca',dondoca),('fofoca','pororoca',pororoca)]: go(a,b,f)
cv2.imwrite('/home/user/recorte/novas.png',np.vstack([np.hstack(V[:7]),np.hstack(V[7:]+[V[0]*0+255]*(14-len(V)))]))
