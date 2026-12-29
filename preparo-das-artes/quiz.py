import numpy as np, onnxruntime as ort, cv2, sys, glob
from scipy.ndimage import distance_transform_edt
D='/home/user/recorte/'; O='/mnt/project-files/artes/originais/'
so=ort.SessionOptions(); so.intra_op_num_threads=4
enc=ort.InferenceSession(glob.glob(D+'modelos/*encoder*.onnx')[0],so); dec=ort.InferenceSession(glob.glob(D+'modelos/*decoder*.onnx')[0],so)
I={k:cv2.imread(O+f'masterchef-{k}.png') for k in (3,4,5,6)}; I[7]=cv2.imread(O+'quiz-7.png')
def embed(im):  # o modelo só aceita 1024x684
    r=cv2.resize(im,(1024,684),interpolation=cv2.INTER_CUBIC); return enc.run(None,{'input_image':cv2.cvtColor(r,cv2.COLOR_BGR2RGB).astype(np.float32)})[0]
def cut(k,crops,group):
    x0,y0,x1,y1=group; im=I[k][y0:y1,x0:x1]; W=int(max(x1-x0,np.ceil((y1-y0)*1024/684))); H=int(round(W*684/1024)); im=cv2.copyMakeBorder(im,0,H-im.shape[0],0,W-im.shape[1],cv2.BORDER_REPLICATE); s=1024/W; e=embed(im)
    for n,(box,pos,neg) in crops.items():
        P=np.array([(a-x0,b-y0) for a,b in pos+neg]+[(box[0]-x0,box[1]-y0),(box[2]-x0,box[3]-y0)],np.float32)*s; L=np.array([1]*len(pos)+[0]*len(neg)+[2,3],np.float32); mi=np.zeros((1,1,256,256),np.float32); has=np.zeros(1,np.float32)
        for _ in range(3):
            m,iou,low=dec.run(None,{'image_embeddings':e,'point_coords':P[None],'point_labels':L[None],'mask_input':mi,'has_mask_input':has,'orig_im_size':np.array([684,1024],np.float32)}); mi=low; has=np.ones(1,np.float32)
        M=(cv2.resize(m[0,0],(W*2,H*2),interpolation=cv2.INTER_CUBIC)>0).astype(np.uint8)[:(y1-y0)*2,:(x1-x0)*2]; N,l,st,_=cv2.connectedComponentsWithStats(M); M=(l==1+st[1:,4].argmax()).astype(np.uint8); inv=1-M; N,l,st,_=cv2.connectedComponentsWithStats(inv)
        for j in range(1,N):
            if st[j,4]<2500: M[l==j]=1
        a=cv2.GaussianBlur(M.astype(np.float32),(0,0),2.2); a=np.clip((a-.5)*2.6+.36,0,1); a=cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
        b0,b1,b2,b3=max(box[0]-6,x0),max(box[1]-6,y0),min(box[2]+6,x1),min(box[3]+6,y1); A=a[b1-y0:b3-y0,b0-x0:b2-x0]; C=I[k][b1:b3,b0:b2].copy(); ok=A>.97; iy,ix=distance_transform_edt(~ok,return_distances=False,return_indices=True); C=C[iy,ix]; r=np.dstack([C,(A*255).astype(np.uint8)]); cv2.imwrite(D+f'quiz/{n}.png',r); print(n,round(float(iou[0,0]),3),r.shape,(b0,b1))
def c(x0,y0,x1,y1,neg=(),pos=()): return ((x0,y0,x1,y1),[((x0+x1)//2,(y0+y1)//2),*pos],list(neg))
J=[
(7,{'q_apresenta':((98,34,634,524),[(400,200),(240,130),(150,320),(530,250),(330,80),(170,95),(360,375),(270,460),(430,440),(560,430),(600,375),(345,425),(310,490),(510,430)],[(420,560),(640,300),(80,150),(560,80),(140,480),(690,340)])},(80,20,690,570)),
(7,{'q_dourada':((1212,106,1632,625),[(1400,280),(1425,160),(1270,265),(1570,310),(1510,210),(1250,400),(1390,500),(1560,540),(1260,560),(1400,590)],[(1210,480),(1580,250),(1550,412),(1650,300),(1490,600),(1290,630),(1200,200)])},(1170,90,1672,640)),
(7,{'q_mesa':((176,512,670,760),[(420,530),(500,640),(240,600),(640,560),(620,680),(330,560)],[(420,470),(350,700),(720,650),(560,740),(150,560)])},(150,480,700,790)),
(7,{'q_placa':((508,8,1256,214),[(890,110),(580,80),(1185,80),(700,190),(1100,60),(890,50),(890,195)],[(520,190),(1250,190),(900,260),(470,60),(1300,60)])},(480,0,1290,300)),
(7,{'q_rosa':((206,638,520,862),[(380,730),(280,700),(260,790),(480,850),(440,740),(330,850),(495,825)],[(350,900),(540,700),(180,800),(500,650)]),'q_amarelo':((508,670,802,885),[(650,700),(630,770),(560,770),(760,770),(660,850),(610,850),(748,860)],[(650,910),(500,850),(820,800),(700,640)])},(180,600,830,941)),
(7,{'q_azul':((790,636,1046,930),[(930,730),(830,790),(1020,780),(850,665),(920,850),(850,900),(960,870)],[(940,915),(1060,850),(760,880),(1050,700)]),'q_oculos':((1034,648,1304,900),[(1180,770),(1070,740),(1240,710),(1260,820),(1150,860),(1060,870),(1110,740),(1165,665),(1272,838),(1285,800)],[(1230,900),(1345,760),(1010,850),(1020,650),(1280,650)])},(770,600,1330,941)),
(7,{'q_escura':((1232,574,1506,842),[(1330,660),(1410,610),(1400,760),(1470,690),(1350,780),(1260,645),(1330,825)],[(1200,720),(1280,740),(1500,800),(1470,580),(1360,560)]),'q_laranja':((1450,578,1672,820),[(1600,640),(1520,680),(1620,740),(1560,770),(1480,775),(1555,600)],[(1440,740),(1500,840),(1430,620)])},(1200,550,1672,941)),
]
if __name__=='__main__':
    import os; os.makedirs(D+'quiz',exist_ok=True)
    for k,cr,g in J:
        if 'medalha' in cr:
            m=cr.pop('medalha'); cut(k,{'medalha':m},(1340,750,1640,941))
        cut(k,cr,g)
