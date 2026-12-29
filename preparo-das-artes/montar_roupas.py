import cv2,numpy as np
s=open('/home/user/recorte/montar_chef.py').read(); a=s.index('D='); exec(s[a:s.index('T=[]')])
R='/home/user/recorte/roupas/'; out={}
def maior(i,k=1):
    n,l,st,_=cv2.connectedComponentsWithStats((i[...,3]>40).astype(np.uint8)); keep=np.isin(l,1+np.argsort(-st[1:,4])[:k]); i=i.copy(); i[...,3]=np.where(keep,i[...,3],0); return i
def nitido(i,z):
    i=fit(i,i.shape[1]*z,i.shape[0]*z); b=cv2.GaussianBlur(i,(0,0),1.4); i[...,:3]=np.clip(i[...,:3]+.7*(i[...,:3]-b[...,:3]),0,255); return i
T=[]; L=dict(chef=(180,202,212,316,217,224),pijama=(186,408,228,318,421,424),rainha=(174,754,268,302,761,783))
for n in 'festa chef pijama inverno rainha'.split():
    for suf,h in(('',500),('_lado',400),('_costas',400),('_busto',330)):
        i=rd(R+(n if not suf else f'r_{n}{suf}')+'.png')
        if suf=='_busto' and n in L:  # sobras da figura de cima, na linha dourada
            ox,oy,a,b,dentro,fora=L[n]; i[:dentro-oy,:,3]=0; i[:fora-oy,:a-ox,3]=0; i[:fora-oy,b-ox:,3]=0
            if n=='rainha': t=i[:fora-oy]; v=cv2.cvtColor(t[...,:3],cv2.COLOR_BGR2HSV); t[...,3][~((v[...,0]>11)&(v[...,0]<36)&(v[...,1]>105))]=0
        i=trim(maior(i),3).astype(np.float32); z=h/i.shape[0]; i=nitido(i,z) if z>1 else fit(i,i.shape[1]*z,h); save(f'r_{n}{suf}',i,88); out[n+suf]=i.shape[:2]; T.append(i)
for n in('coracao','pensa'): save('lorena_'+n,trim(rd(R+n+'.png')).astype(np.float32),90)
def limpa(i):
    # Tira os restos escuros do fundo grudados na beirada do chapeu.
    i=i.copy()
    for _ in range(26):
        fora=cv2.dilate((i[...,3]<90).astype(np.uint8),np.ones((3,3),np.uint8))>0
        t=fora&(i[...,3]>0)&(i[...,:3].max(2)<82); t[int(t.shape[0]*.55):,:int(t.shape[1]*.6)]=False
        if not t.any(): break
        i[t]=0
    return i
b=rd(A+'lorena_corpo.webp')[:232].astype(np.float32); save('lorena_tronco',nitido(b,1.4),90)
for n in 'sorri ri oh pisca uau'.split(): i=limpa(rd(R+f'h_{n}.png')).astype(np.float32); save('rosto_'+n,maior(i.clip(0,255).astype(np.uint8)).astype(np.float32),90); T.append(i)
print(out); q=[]
for c in T:
    p=np.full((330,340,3),(90,190,130),np.float32); f=fit(c.copy(),340,330); al=(f[...,3:]/255); h,w=f.shape[:2]; p[:h,:w]=f[...,:3]*al+p[:h,:w]*(1-al); q.append(p)
cv2.imwrite('/tmp/v.png',np.vstack([np.hstack(q[-5:])]).astype(np.uint8))

