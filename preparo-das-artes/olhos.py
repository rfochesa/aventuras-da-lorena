import cv2,numpy as np
D='/home/user/recorte/'; A='/home/user/jogo25/src/assets/'
def green(im,eyes,lim=150):
    o=im.astype(np.float32); h,w=o.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); lum=o[...,:3].mean(2)
    for cx,cy,rx,ry,cut in eyes:
        d=np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2); soft=1.6/rx
        m=np.clip((1-d)/soft+.5,0,1)*np.clip((y-(cy-cut*ry))/1.6+.5,0,1)*np.clip((lim-lum)/45,0,1)
        pupil=np.clip((.46-d)/soft+.5,0,1)
        t=np.clip((d-.35)/.65,0,1); lit=.74+.5*np.clip((y-cy)/ry,-1,1)
        c=(np.array([74,150,112])*(1-t[...,None])+np.array([44,88,58])*t[...,None])*lit[...,None]
        c=c*(1-pupil[...,None])+np.array([14,16,14])*pupil[...,None]
        o[...,:3]=o[...,:3]*(1-m[...,None])+c*m[...,None]
    return o.clip(0,255).astype(np.uint8)
E={'cab_sorri':[(87,68.6,5.6,5.2,.62),(115.6,63.8,5.2,5,.62)],'cab_oh':[(75.6,70.6,6.6,6.8,2),(100.4,65.4,5.6,7,2)],'cab_uau':[(74.4,68.4,6.4,6,.75),(101,61.6,5.4,5.4,.8)],'cab_pisca':[(74,71.4,4.6,3.8,.4)],'lorena_joia':[(82.6,64,5.4,5,.62),(105.6,58,4.4,4.8,.75)],'lorena_lado':[(92.6,57.4,2.6,2.6,1)]}
T=[]
for n,e in E.items():
    q=green(cv2.imread(D+f'pecas/{n}.png',-1),e); cv2.imwrite(A+f'arte/{n}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,95]); cx,cy=int(np.mean([i[0] for i in e])),int(e[0][1]); v=q[max(0,cy-26):cy+24,max(0,cx-36):cx+36,:3]; T.append(cv2.resize(v,(576,400),interpolation=cv2.INTER_CUBIC))
a=cv2.imread(D+'arte.png'); a=green(a,[(621,233.5,10.6,9.2,.5),(721,207.2,9.6,7.2,.5)],105); cv2.imwrite(A+'capa.jpg',a,[cv2.IMWRITE_JPEG_QUALITY,84])
c=cv2.resize(a[60:360,520:880],(1728,1440),interpolation=cv2.INTER_CUBIC)[400:1100]
cv2.imwrite(D+'olhos.png',np.vstack([np.hstack(T[:3]),np.hstack(T[3:]),c]))
# cenário: tira a bordinha clara e completa as cores do fundo
from scipy.ndimage import distance_transform_edt
for n in 'celeiro feno cerca moita flores flores_b flores_r arvore capim pedras'.split():
    q=cv2.imread(D+f'pecas/{n}.png',-1); e=5 if n in('arvore','moita','cerca','celeiro') else 3; al=cv2.erode(q[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(e,e))); ok=al>225; iy,ix=distance_transform_edt(~ok,return_distances=False,return_indices=True); q[...,:3]=q[iy,ix][...,:3]; q[...,3]=al; cv2.imwrite(A+f'arte/{n}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,92])
q=cv2.imread(D+'pecas/fundo.png',-1); ok=q[...,3]>250; iy,ix=distance_transform_edt(~ok,return_distances=False,return_indices=True); q[...,:3]=q[iy,ix][...,:3]; q[...,3]=cv2.GaussianBlur(q[...,3],(0,0),1); cv2.imwrite(A+'arte/fundo.webp',q,[cv2.IMWRITE_WEBP_QUALITY,88])

# na capa os olhos são menores: só o miolo escuro muda, a pálpebra fica intacta
