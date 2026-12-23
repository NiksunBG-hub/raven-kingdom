# рисунки за режима с база: земя, дървета, залежи и цветове на отборите (от вече готовите рисунки)
import cv2,numpy as np,sys,os
R=np.random.default_rng(7);M=cv2.imread('assets/map.webp');H,W=M.shape[:2]
def save(n,im,q=84):cv2.imwrite(f'assets/r/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def trim(a):
    ys,xs=np.where(a[...,3]>12);return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def up(a,s=2):
    al=a[...,3];a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(a[...,:3],(0,0),1.6);a[...,:3]=cv2.addWeighted(a[...,:3],1.7,b,-.7,0);return a
# --- дървета
def tree(box,kind):
    x0,y0,x1,y1=box;c=M[y0:y1,x0:x1];h,w=c.shape[:2];m=np.full((h,w),cv2.GC_BGD,np.uint8);fx,top,bot,hw=kind
    if hw>0: # бор: триъгълник
        p=lambda k:np.array([[fx,top-2],[fx+hw*k,bot-4],[fx+2,bot+1],[fx-2,bot+1],[fx-hw*k,bot-4]],np.int32)
        cv2.fillPoly(m,[p(1.12)],cv2.GC_PR_FGD);cv2.fillPoly(m,[p(.45)],cv2.GC_FGD)
    else:
        hw=-hw;cy=top+(bot-top)*.42;cv2.ellipse(m,(fx,int(cy)),(int(hw*1.1),int((bot-top)*.46)),0,0,360,cv2.GC_PR_FGD,-1);cv2.ellipse(m,(fx,int(cy)),(int(hw*.6),int((bot-top)*.3)),0,0,360,cv2.GC_FGD,-1);cv2.rectangle(m,(fx-2,int(cy)),(fx+1,bot),cv2.GC_FGD,-1)
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    a=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255
    a=cv2.GaussianBlur(a,(3,3),0);return trim(up(np.dstack([c,a])))
# кутия на картата, (ос, връх, основа, полуширина) вътре в нея; минус = широколистно
T=[((925,705,995,815),(37,10,104,24)),((400,232,460,318),(32,9,80,18)),((680,770,755,900),(40,6,126,30)),((1255,800,1330,880),(43,12,72,-27)),((1590,380,1672,470),(43,8,88,-34)),((790,820,870,908),(40,8,78,-34))]
TR=[tree(*t) for t in T]
for i,t in enumerate(TR):save(f't{i}',t,82)
# --- залежи от рисунката на мината, нива от мелницата
mine=cv2.imread('assets/mine.webp',-1);mill=cv2.imread('assets/mill.webp',-1)
def cut(im,poly):
    h,w=im.shape[:2];m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array([[x*w/10,y*h/10] for x,y in poly],np.int32)],255);o=im.copy();o[...,3]=cv2.min(o[...,3],cv2.GaussianBlur(m,(3,3),0));return trim(o)
def paste(C,a,x,y,s=1,flip=0):
    if flip:a=a[:,::-1]
    if s!=1:a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    h,w=a.shape[:2];x=int(x-w/2);y=int(y-h);X0,Y0=max(0,x),max(0,y);X1,Y1=min(C.shape[1],x+w),min(C.shape[0],y+h)
    if X1<=X0 or Y1<=Y0:return
    a=a[Y0-y:Y1-y,X0-x:X1-x].astype(np.float32);d=C[Y0:Y1,X0:X1].astype(np.float32);al=a[...,3:]/255
    if C.shape[2]==4:
        A=al+d[...,3:]/255*(1-al);d[...,:3]=(a[...,:3]*al+d[...,:3]*d[...,3:]/255*(1-al))/np.maximum(A,1e-4);d[...,3:]=A*255
    else:d=a[...,:3]*al+d*(1-al)
    C[Y0:Y1,X0:X1]=d.astype(np.uint8)
gold1=cut(mine,[(1.95,8.1),(2.5,7.75),(3.2,7.8),(3.85,8.75),(3.75,9.0),(4.45,8.9),(5.05,9.55),(4.9,10),(3.5,10),(3.3,9.75),(2.7,10),(1.8,9.9),(1.05,9.3),(1.1,8.6),(1.9,8.9)])
goldside=cut(mine,[(.55,4.45),(1.2,4.15),(1.95,4.4),(1.9,5.2),(2.2,6.1),(1.6,6.8),(.6,7),(.1,6.4),(.2,5.6)])
b1=cut(mine,[(1.65,6.75),(2.55,6.6),(2.75,7.2),(2.8,7.75),(2.0,7.95),(1.5,7.7)]);b2=cut(mine,[(1.95,8.8),(3.1,8.65),(3.6,9.2),(3.3,9.8),(2.6,10),(1.9,9.85),(1.7,9.4)]);b3=cut(mine,[(.75,2.5),(1.3,2.2),(3,2.15),(4.7,2.9),(5.1,3.15),(4.3,3.3),(2,3.95),(1.2,4.4),(.7,3.8)])
g=np.zeros((230,300,4),np.uint8)
for a,x,y,s,f in[(b1,150,120,1.5,0),(goldside,110,150,.95,0),(goldside,188,152,.95,1),(b2,150,165,1.1,0),(gold1,112,200,.95,0),(gold1,190,205,.85,1),(b1,60,195,.7,0)]:paste(g,a,x,y,s,f)
for a,x,y,s,f in[(gold1,150,150,.6,0),(goldside,150,120,.62,0),(gold1,75,170,.55,1),(gold1,232,178,.55,0)]:paste(g,a,x,y,s,f)
h=cv2.cvtColor(g[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);w=((h[...,0]>12)&(h[...,0]<32)&(h[...,1]>95)).astype(np.float32);w=cv2.GaussianBlur(w,(5,5),0);h[...,1]*=1+.35*w;h[...,2]=h[...,2]*(1+.3*w)+22*w;h=np.clip(h,0,255);g[...,:3]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR);g[...,:3]=np.clip(g[...,:3].astype(np.float32)*(1-(1-w[...,None])*np.array([.22,.1,.02],np.float32)),0,255).astype(np.uint8)
save('gold',trim(g),86)
g=np.zeros((230,300,4),np.uint8)
for a,x,y,s,f in[(b3,150,105,.7,0),(b1,105,130,1.45,0),(b1,190,135,1.5,1),(b2,150,160,1.25,0),(b1,75,175,1.15,1),(b1,225,178,1.1,0),(b2,120,195,1.05,1),(b2,185,200,1.0,0)]:paste(g,a,x,y,s,f)
save('stone',trim(g),86)
hay=cut(mill,[(5.05,6.0),(5.35,5.8),(5.75,6.0),(5.85,6.6),(6.05,7.25),(5.3,7.45),(5.05,7.3)]);wh=cut(mill,[(3.3,8.35),(3.9,7.8),(5.1,7.35),(7.0,6.55),(7.6,6.5),(9.35,7.1),(9.4,7.5),(8.6,8.2),(5.6,9.1),(4.7,9.4),(3.6,8.8)])
g=np.zeros((230,340,4),np.uint8)
for a,x,y,s,f in[(wh,195,110,.95,1),(wh,150,150,1,0),(hay,60,165,1.3,0),(hay,285,150,1.2,1),(hay,250,190,1.45,0)]:paste(g,a,x,y,s,f)
save('wheat',trim(g),86)
# --- земя: ушита от късчета трева без пътища и камъни
bad=np.zeros((H,W),np.uint8);road=[[(0,430),(420,430),(640,418),(800,435),(1000,440),(1250,436),(1400,445),(1445,500)],[(1100,60),(965,160),(985,240),(860,310),(800,390),(800,435),(650,520),(585,560),(570,630),(420,660),(335,690)],[(800,435),(880,510),(1050,600),(1125,740)],[(1250,436),(1300,370),(1420,310)],[(1290,665),(1330,625),(1480,610)]]
for r in road:cv2.polylines(bad,[np.array(r,np.int32)],0,255,44)
for b in[(460,540,540,590),(585,665,690,715),(770,700,915,790),(1195,535,1290,590),(1195,325,1290,375),(1065,370,1150,410),(355,445,560,480),(490,265,550,295),(1000,690,1100,720)]:cv2.rectangle(bad,b[:2],b[2:],255,-1)
ok=np.zeros((H,W),np.uint8);cv2.fillPoly(ok,[np.array([(480,260),(640,225),(960,150),(1060,240),(1180,280),(1300,300),(1290,640),(1130,670),(1000,690),(740,790),(560,720),(480,640),(470,430)],np.int32)],255);ok[bad>0]=0
GW,GH=2400,1600;Q,O=88,26;I=cv2.integral((ok==0).astype(np.uint8));P=[(x,y) for y in range(0,H-Q,5) for x in range(0,W-Q,5) if I[y+Q,x+Q]-I[y,x+Q]-I[y+Q,x]+I[y,x]==0]
print('късчета',len(P));Mf=M.astype(np.float32);low=cv2.GaussianBlur(Mf,(0,0),40);mean=np.array([Mf[ok>0].mean(0)],np.float32);src=np.clip(Mf-(low-mean)*.75,0,255)
G=np.zeros((GH+Q,GW+Q,3),np.float32)
def cutm(e):
    h,w=e.shape;c=e.copy()
    for i in range(1,h):
        p=c[i-1];c[i]+=np.minimum(p,np.minimum(np.r_[1e9,p[:-1]],np.r_[p[1:],1e9]))
    m=np.zeros((h,w),np.float32);j=int(c[-1].argmin())
    for i in range(h-1,-1,-1):
        m[i,j:]=1
        if i:a=max(0,j-1);j=a+int(c[i-1][a:j+2].argmin())
    return cv2.GaussianBlur(m,(5,1),0)
S=Q-O
for y in range(0,GH,S):
    for x in range(0,GW,S):
        best=None
        for k in R.choice(len(P),70 if x or y else 1):
            px,py=P[k];q=src[py:py+Q,px:px+Q]
            e=(((q[:,:O]-G[y:y+Q,x:x+O])**2).sum() if x else 0)+(((q[:O]-G[y:y+O,x:x+Q])**2).sum() if y else 0)
            if best is None or e<best[0]:best=(e,q)
        q=best[1];m=np.ones((Q,Q),np.float32)
        if x:m[:,:O]*=cutm(((q[:,:O]-G[y:y+Q,x:x+O])**2).sum(2))
        if y:m[:O]*=cutm(((q[:O]-G[y:y+O,x:x+Q])**2).sum(2).T).T
        G[y:y+Q,x:x+Q]=q*m[...,None]+G[y:y+Q,x:x+Q]*(1-m[...,None])
G=G[:GH,:GW]
n=cv2.resize(R.normal(0,1,(7,10)).astype(np.float32),(GW,GH),interpolation=cv2.INTER_CUBIC)[...,None];G=np.clip(G*(1+n*.045)+n*np.array([-3,1,4],np.float32),0,255).astype(np.uint8)
# ръб от гора, камъни и храсти
rock=[]
items=[]
for i in range(1500):
    t=R.random();side=R.integers(4);d=abs(R.normal(0,30));
    if side==0:x,y=t*GW,d+18
    elif side==1:x,y=t*GW,GH+34-d*.8
    elif side==2:x,y=d-2,t*GH
    else:x,y=GW+2-d,t*GH
    items.append((y,x))
items.sort();dark=G.copy()
for y,x in items:cv2.ellipse(dark,(int(x+6),int(y)),(24,9),0,0,360,(20,24,20),-1)
G=cv2.addWeighted(G,.55,cv2.GaussianBlur(dark,(0,0),4),.45,0)
for y,x in items:
    k=R.choice(6,p=[.3,.26,.26,.07,.05,.06]);t=TR[k];h={0:104,1:86,2:128,3:74,4:84,5:78}[k]*R.uniform(.85,1.2);paste(G,t,x,y,h/t.shape[0],R.random()<.5)
save('ground',G,66);cv2.imwrite('/root/w/ground.jpg',cv2.resize(G,None,fx=.6,fy=.6,interpolation=3))
# --- цветове на отборите: синьото става зелено, лилаво или червено
def hue(a,h,sat=1,val=1):
    b=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);H0,S0=b[...,0],b[...,1];w=np.clip((S0-34)/40,0,1)*((H0>94)&(H0<132));b2=b.copy();b2[...,0]=(h+(H0-113)*.4)%180;b2[...,1]=np.clip(S0*sat,0,255);b2[...,2]=np.clip(b[...,2]*val,0,255)
    c=cv2.cvtColor(b2.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32);o=a.copy();w=cv2.GaussianBlur(w.astype(np.float32),(3,3),0)[...,None];o[...,:3]=(c*w+a[...,:3]*(1-w)).astype(np.uint8);return o
C={'r':(178,1.05,1.15),'g':(62,.95,1.02),'y':(14,1.15,1.45)}
for t,(h,s,v) in C.items():
    for k in['castle','barracks','tower','house']+(['p_sword','p_archer','p_knight'] if t!='r' else []):
        if t=='r' and k in('castle','tower'):continue
        save(f'{t}_{k}',hue(cv2.imread(f'assets/{k}.webp',-1),h,s,v),84)
