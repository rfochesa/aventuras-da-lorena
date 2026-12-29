import cv2,numpy as np,json
D='/home/user/recorte/'; I={k:cv2.imread(f'/mnt/project-files/artes/originais/prancha-{k}.png',-1) for k in (1,2)}
C={'pipoca':(1,556,486,184,274),'pacoca':(1,797,494,205,264),'soneca':(1,1036,499,192,259),'fofoca':(1,1287,500,219,258),
'soneca_deita':(2,414,474,177,236),'pacoca_senta':(2,231,478,173,233),'lorena':(2,862,9,197,334),'lorena_joia':(2,1074,11,163,331),'lorena_lado':(2,1248,16,127,325),'lorena_costas':(2,1388,16,143,324),
'cab_sorri':(2,734,349,158,130),'cab_ri':(2,885,352,138,130),'cab_pisca':(2,1140,351,138,128),'cab_oh':(2,1014,351,133,130),'cab_uau':(2,1268,353,132,129),
'celeiro':(2,7,897,188,124),'feno':(2,209,932,167,88),'cerca':(2,390,937,156,74),'moita':(2,554,931,90,78),'flores':(2,650,948,90,63),'arvore':(2,741,901,118,119),'catavento':(2,867,902,62,117),'capim':(2,1107,962,104,51),'nuvem1':(2,946,924,71,39),'nuvem2':(2,941,968,97,49),'sol':(2,1028,920,71,65),
'flores_b':(1,1178,944,66,63),'flores_r':(1,1244,944,57,63),'cesta':(1,744,934,80,82),'pedras':(1,1296,969,56,36),'placa':(2,512,0,327,211),'capa':(2,16,3,646,463)}
def comp(k,x,y,w,h,pad=4):
    im=I[k]; a=im[...,3].astype(np.float32); hi=a.max()
    b=(a>24).astype(np.uint8); n,l,s,c=cv2.connectedComponentsWithStats(b[y:y+h,x:x+w]); i=1+int(s[1:,4].argmax())
    keep=cv2.dilate((l==i).astype(np.uint8),np.ones((3,3)))
    o=np.zeros((h+2*pad,w+2*pad,4),np.float32); q=im[y:y+h,x:x+w].astype(np.float32); q[...,3]=np.clip((q[...,3]-12)/(hi-24)*255,0,255)*keep; o[pad:pad+h,pad:pad+w]=q; return o
if __name__=='__main__':
    for n,v in C.items():
        o=comp(*v)
        # cor das bordas estendida para fora, para não aparecer halo
        from scipy.ndimage import distance_transform_edt
        ok=o[...,3]>200; iy,ix=distance_transform_edt(~ok,return_distances=False,return_indices=True); o[...,:3]=np.where(ok[...,None],o[...,:3],o[iy,ix][...,:3]); cv2.imwrite(D+f'pecas/{n}.png',o.clip(0,255).astype(np.uint8))
    T=[]
    for n in ['pipoca','pacoca','soneca','fofoca','lorena','lorena_joia','lorena_lado','soneca_deita']:
        q=cv2.imread(D+f'pecas/{n}.png',-1).astype(float); a=q[...,3:]/255; v=(q[...,:3]*a+np.array([120,190,110])*(1-a)); z=2.6 if 'lorena' not in n else 2.1; v=cv2.resize(v,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8)
        for g in range(0,400,20):
            p=int(g*z); col=(0,0,255) if g%100==0 else (255,120,0)
            if p<v.shape[1]: cv2.line(v,(p,0),(p,v.shape[0]),col,1); cv2.putText(v,str(g),(p+1,9),0,.32,(0,0,0),1)
            if p<v.shape[0]: cv2.line(v,(0,p),(v.shape[1],p),col,1); cv2.putText(v,str(g),(1,p+10),0,.32,(0,0,0),1)
        o=np.zeros((740,600,3),np.uint8); o[:min(740,v.shape[0]),:min(600,v.shape[1])]=v[:740,:600]; T.append(o)
    cv2.imwrite(D+'g1.png',np.hstack(T[:4])); cv2.imwrite(D+'g2.png',np.hstack(T[4:]))
