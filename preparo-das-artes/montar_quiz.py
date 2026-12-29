# Monta as peças do Quiz: palco, púlpito, apresentadora, Cabrita Dourada, plateia e poltronas.
import cv2,numpy as np
s=open('/home/user/recorte/montar_chef.py').read(); a=s.index('D='); exec(s[a:s.index('T=[]')])
Q='/home/user/recorte/quiz/'
def rs(i,z): return fit(i,i.shape[1]*z,i.shape[0]*z)
# palco: cortina sem manchas (média na vertical), barra até o chão, piso mais alto e fachos de luz
p=rd(B+'palco.png')[...,:3].astype(np.float32); cur=cv2.GaussianBlur(p[:900],(1,1),0); m=cv2.blur(cur,(1,501),borderType=cv2.BORDER_REPLICATE); cur=m*(1+.10*np.linspace(1,-1,900)[:,None,None])
fl=cv2.resize(p[940:998],(1500,230),interpolation=cv2.INTER_CUBIC)*np.linspace(.95,1.35,230)[:,None,None]
im=np.vstack([cur,fl]); im[880:900]*=np.linspace(1,.5,20)[:,None,None]; im[900:930]*=np.linspace(.6,1,30)[:,None,None]
h,w=im.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); L=np.zeros((h,w,3),np.float32)
for x0,x1,c in((360,520,(255,190,190)),(1140,980,(150,215,255)),(750,750,(255,200,235))):
    t=yy/h; cx=x0+(x1-x0)*t; ww=30+230*t; L+=np.exp(-((xx-cx)/ww)**4)[...,None]*np.array(c,np.float32)*(.34-.2*t)[...,None]
im=np.clip(im+L*(1-im/300),0,255); cv2.imwrite(A+'palco.webp',im.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
save('cortina',trim(rd(B+'cortina.png'),0).astype(np.float32)[:, :],84)
save('cadeira',rs(trim(rd(B+'cadeira.png'),2),.8),86); save('pulpito',trim(rd(B+'pulpito.png'),2).astype(np.float32),88)
save('q_placa',rd(Q+'q_placa.png').astype(np.float32),92)
def desce(i,n):
    # estica o ombro para baixo: some atrás da poltrona mesmo quando a cabritinha pula
    h,w=i.shape[:2]; o=np.zeros((h+n,w,4),np.float32); o[:h]=i; al=i[...,3]>200
    for x in range(w):
        c=np.where(al[:,x])[0]
        if len(c) and c[-1]>h*.86: y=c[-1]-3; o[y:,x]=i[max(0,y-8):y+1,x].mean(0); o[y:,x,3]=255
    k=int(h*.97); f=cv2.GaussianBlur(o,(0,0),5); f[...,3]=o[...,3]; o[k:]=f[k:]; return o
for n in('q_apresenta','q_dourada'): i=desce(rd(Q+n+'.png').astype(np.float32),70); save(n,rs(i,.8),90); print(n,rs(i,.8).shape)
def tinge(i,faixa,dh,sat=1,val=1,smin=120):
    hsv=cv2.cvtColor(i[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); H=hsv[...,0]; m=((H>=faixa[0])&(H<=faixa[1]) if faixa[0]<faixa[1] else (H>=faixa[0])|(H<=faixa[1]))&(hsv[...,1]>smin); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)[...,None]
    q=hsv.copy(); q[...,0]=(H+dh)%180; q[...,1]=np.clip(q[...,1]*sat,0,255); q[...,2]=np.clip(q[...,2]*val,0,255); r=cv2.cvtColor(q.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32); o=i.copy(); o[...,:3]=i[...,:3]*(1-m)+r*m; return o
def tronco(i,n,cor,cx,top,r):
    # corpo redondo por baixo do recorte: some atras da poltrona mesmo no pulo
    h,w=i.shape[:2]; o=np.zeros((h+n,w,4),np.float32); yy,xx=np.mgrid[0:h+n,0:w].astype(np.float32); d=((xx-cx)/r)**2+((np.minimum(yy,top+r*.9)-(top+r*.9))/(r*.9))**2
    sh=1.04-.34*np.clip(np.abs(xx-cx)/r,0,1)**2.2; o[...,:3]=np.array(cor[::-1],np.float32)*sh[...,None]; o[...,3]=np.clip((1-d)*r/2,0,1)*255
    b=i.copy(); fade=np.clip((h-3-yy[:h])/16,0,1); b[...,3]*=np.where((np.abs(xx[:h]-cx)<r*.96),fade,1); over(o,b,0,0); return o
C=dict(rosa=((246,214,196),185,186,88),amarelo=((240,206,188),155,170,92),azul=((238,205,186),128,206,104),oculos=((240,180,104),120,196,92),escura=((70,54,66),135,206,92),laranja=((246,212,186),130,186,88))
V=dict(rosa=((160,177),-30),amarelo=((7,36),80,1,1,150),azul=((100,120),-48),oculos=((125,155),35),escura=None,laranja=((2,16),120,1,1,178))
T=[]
for n,v in V.items():
    i=rd(Q+f'q_{n}.png').astype(np.float32)
    if v is None:
        j=i.copy(); g=j[...,:3]; sat=(g.max(2)-g.min(2))/(g.max(2)+1); d=((g.max(2)<150)&(sat<.45)).astype(np.float32); d=cv2.GaussianBlur(d,(0,0),1.5)[...,None]; j[...,:3]=g*(1-d)+np.clip(g*np.array([.85,1.25,1.75]),0,255)*d
    else:
        j=tinge(i,*v); cx=dict(amarelo=(48,42,212,152),laranja=(0,0,400,128)).get(n)
        if cx: k=i.copy(); k[cx[1]:cx[3],cx[0]:cx[2]]=j[cx[1]:cx[3],cx[0]:cx[2]]; j=k
    for suf,k in(('',i),('2',j)): k=rs(tronco(k,60,(110,66,52) if n=='escura' and suf else C[n][0],*C[n][1:]),.62); save(f'q_{n}{suf}',k,88); T.append(k); 
    print(n,k.shape)
R=[]
for c in T:
    q=np.full((200,220,3),(150,190,225),np.float32); f=fit(c.copy(),216,196); al=f[...,3:]/255; r=q[2:2+f.shape[0],2:2+f.shape[1]]; r[:]=f[...,:3]*al+r*(1-al); R.append(q.astype(np.uint8))
cv2.imwrite('/home/user/teste/f1.png',np.vstack([np.hstack(R[:6]),np.hstack(R[6:])])); cv2.imwrite('/home/user/teste/f2.png',cv2.resize(im,None,fx=.5,fy=.5))

o=cv2.imread('/mnt/project-files/artes/originais/quiz-7.png')[228:450,586:780].astype(np.float32); h,w=o.shape[:2]; m=np.zeros((h*4,w*4),np.uint8)
cv2.rectangle(m,(5*4+72,4*4),(w*4-5*4-72,h*4-4*4),255,-1); cv2.rectangle(m,(5*4,4*4+72),(w*4-5*4,h*4-4*4-72),255,-1)
for x in(5*4+72,w*4-5*4-72):
    for y in(4*4+72,h*4-4*4-72): cv2.circle(m,(x,y),72,255,-1)
save('q_carta',np.dstack([o,cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)]),90)
