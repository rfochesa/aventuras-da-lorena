import cv2,numpy as np,sys
sys.argv=['x']; src=open('olhos.py').read(); exec(src[src.index('def green'):src.index('E={')])
D='/home/user/recorte/chef/'; B='/home/user/blender/out/'; A='/home/user/jogo25/src/assets/arte/'
def rd(f): return cv2.imread(f,-1)
def trim(i,p=4):
    y,x=np.where(i[...,3]>12); return cv2.copyMakeBorder(i[y.min():y.max()+1,x.min():x.max()+1],p,p,p,p,cv2.BORDER_CONSTANT,value=(0,0,0,0))
def fit(i,w,h):
    z=min(w/i.shape[1],h/i.shape[0]); f=i.astype(np.float32); a=f[...,3:]/255; f[...,:3]*=a; f=cv2.resize(f,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC); f=f.clip(0,255); al=f[...,3:]/255; f[...,:3]=np.where(al>.01,f[...,:3]/np.maximum(al,.01),0); return f.clip(0,255)
def over(bg,fg,x,y):
    x,y=int(round(x)),int(round(y)); h,w=fg.shape[:2]; r=bg[y:y+h,x:x+w]; a=fg[...,3:]/255; b=r[...,3:]/255; o=a+b*(1-a); r[...,:3]=np.where(o>0,(fg[...,:3]*a+r[...,:3]*b*(1-a))/np.maximum(o,1e-3),0); r[...,3:]=o*255
def save(n,i,q=88): cv2.imwrite(A+n+'.webp',i.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
T=[]
plate=trim(rd(B+'prato.png'),2)
for n,f in dict(salada='p_salada',massa='p_massa',polenta='p_polenta',bife='p_bife',galeto='p_galeto',panqueca='p_panqueca',lasanha='p_lasanha',feijoada='p_feijoada',brocolis='p_brocolis',pudim='p_pudim',amendoim='p_amendoim',agnoline='p_agnoline',esfregola=None).items():
    c=np.zeros((270,330,4),np.float32); p=fit(plate,318,200); py=262-p.shape[0]; over(c,p,6,py)
    if f:
        d=fit(trim(rd(D+f+'.png'),0),276 if f!='p_galeto' else 238,240); over(c,d,165-d.shape[1]/2,262-18-d.shape[0]+(0 if f!='p_galeto' else -8))
    else: d=fit(trim(rd(B+'esfregola.png'),0),326,240); c[:]=0; over(c,d,165-d.shape[1]/2,264-d.shape[0])
    save('prato_'+n,c); T.append(c)
save('prato',np.pad(fit(plate,318,200),((4,4),(6,6),(0,0)))); save('tampa',fit(trim(rd(B+'tampa.png')),330,300))
ING='ovos leite condensado manteiga acucar amendoim agnoline caldo cenoura cebolinha azeite salsinha sal tomate queijo molho carne manjericao baunilha'.split(); BL='alface massa fuba bife batata frango alho farinha folhas feijao linguica couve laranja brocolis bota meia sabao banana capim'.split()
for n in ING+BL:
    i=trim(rd((D if n in ING else B)+f'i_{n}.png'),0)
    if n in('azeite','leite','caldo'):
        h=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2HSV); y,x=np.mgrid[0:i.shape[0],0:i.shape[1]]; w=i.shape[1]; m=(h[...,0]>8)&(h[...,0]<20)&(h[...,1]>70)&(h[...,1]<190)&(h[...,2]>195)&(x>w*(.72 if n!='caldo' else .8)); i[...,3][cv2.dilate(m.astype(np.uint8),np.ones((2,2)))>0]=0
    q=fit(i,148,138); c=np.zeros((144,152,4),np.float32); over(c,q,(152-q.shape[1])/2,142-q.shape[0]); save('i_'+n,c); T.append(c)
for g in('pipoca','pacoca','soneca','fofoca'): save('chef_'+g,rd(D+f'chef_{g}.png').astype(np.float32),92)
l=green(rd(D+'chef_lorena.png'),[(191.2,108.5,7.6,7.2,.75),(238.8,92.6,7.2,6.8,.75)],150); save('chef_lorena',l,92)
a=cv2.imread('/mnt/project-files/artes/originais/masterchef-5.png'); a=green(a,[(221,176,15,13,.62),(301,140,14,12,.62)],150); cv2.imwrite(A+'melancia.webp',cv2.resize(a,(1080,720),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
z=lambda q:cv2.resize(q,(600,400),interpolation=cv2.INTER_CUBIC)
cv2.imwrite('../teste/olhosc.png',np.hstack([z(l[70:130,170:260,:3]),z(a[115:205,195:330])]))
k=cv2.imread('/home/user/blender/out_cozinha.png'); cv2.imwrite(A+'cozinha.webp',cv2.resize(k[:1120],(1500,933),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
t=trim(rd(B+'toalha.png'),0); print(t.shape); save('toalha',cv2.resize(t,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA).astype(np.float32),82)
R=[]
for c in T:
    q=np.full((200,220,3),(150,190,225),np.float32); f=fit(c.copy(),216,196); al=f[...,3:]/255; q[2:2+f.shape[0],2:2+f.shape[1]]=f[...,:3]*al+q[2:2+f.shape[0],2:2+f.shape[1]]*(1-al); R.append(q.astype(np.uint8))
while len(R)%9: R.append(R[0]*0+255)
cv2.imwrite('../teste/f1.png',np.vstack([np.hstack(R[k:k+9]) for k in range(0,len(R),9)]))
t=cv2.imread(B+'toalha.png')[158:470]; r=341-158; 
for i in range(-5,10): t[r+i]=(t[r-6].astype(float)*(1-(i+5)/15)+t[r+10].astype(float)*((i+5)/15)).astype(np.uint8)
cv2.imwrite(A+'toalha.webp',cv2.resize(t,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
