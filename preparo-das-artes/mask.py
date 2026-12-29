import numpy as np, onnxruntime as ort, cv2
D='/home/user/recorte/'
d=ort.InferenceSession(D+'modelos/sam_vit_b_01ec64.decoder.onnx'); emb=np.load(D+'emb.npy'); im=cv2.imread(D+'arte.png'); h,w=im.shape[:2]; s=1024/w
P={
'pipoca':([(280,290),(90,400),(230,540),(180,590),(120,230),(155,265),(230,200),(322,510),(290,485),(125,545),(340,390)],[(200,690),(350,620),(60,250),(400,300),(70,520),(410,430)]),
'soneca':([(200,700),(50,830),(60,640),(60,705),(150,585),(300,700),(150,930),(290,930),(360,930),(65,960),(230,870),(310,770),(260,1000)],[(430,650),(430,870),(30,520),(250,560),(20,960)]),
'pacoca':([(960,330),(850,285),(1100,420),(920,235),(1080,330),(940,395),(900,505),(790,415),(970,485),(990,560),(840,420)],[(700,520),(1120,500),(1100,260),(860,600),(790,250),(1000,600)]),
'fofoca':([(1130,650),(1320,710),(1250,540),(1300,620),(1070,660),(1120,785),(1080,830),(1000,830),(1060,935),(1200,870),(1180,490),(1120,1000)],[(900,900),(1300,930),(960,640),(1400,650),(1050,480),(1000,1000)]),
'lorena':([(680,220),(600,60),(380,250),(490,95),(760,700),(340,600),(480,480),(480,600),(640,900),(850,880),(640,600),(800,90),(560,150),(700,450)],[(280,300),(200,700),(960,330),(1130,650),(950,60),(400,430),(980,560)]),
}
def run(pos,neg,it=3):
    pts=np.array(pos+neg+[(0,0)],np.float32)*s; lab=np.array([1]*len(pos)+[0]*len(neg)+[-1],np.float32)
    mi=np.zeros((1,1,256,256),np.float32); has=np.zeros(1,np.float32)
    for _ in range(it):
        m,iou,low=d.run(None,{'image_embeddings':emb,'point_coords':pts[None],'point_labels':lab[None],'mask_input':mi,'has_mask_input':has,'orig_im_size':np.array([h,w],np.float32)})
        k=int(iou[0].argmax()) if m.shape[1]>1 else 0; mi=low[:,k:k+1]; has=np.ones(1,np.float32)
    return m[0,k],iou[0,k]
tiles=[]
for n,(p,q) in P.items():
    m,i=run(p,q); b=(m>0).astype(np.uint8)*255; cv2.imwrite(D+f'm_{n}.png',b); print(n,i,b.mean())
    v=im.copy(); v[b==0]=(v[b==0]*0.15+[180,0,180]).clip(0,255).astype(np.uint8)
    tiles.append(cv2.resize(v,(768,512)))
tiles.append(np.zeros_like(tiles[0])); cv2.imwrite(D+'mascaras.png',np.vstack([np.hstack(tiles[i:i+2]) for i in (0,2,4)]))
