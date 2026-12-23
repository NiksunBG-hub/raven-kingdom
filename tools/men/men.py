from lib import *
def palette():
  MATS.clear()
  mat('team',hx('#2c55a8'),.85);mat('teamD',hx('#213f80'),.85)
  mat('Skin',hx('#d9a27c'),.6,0,.05);mat('Hair',hx('#4a2d1a'),.9);mat('Eyebrows',hx('#3a2415'));mat('Eye',hx('#1d1712'));mat('Hair_White',hx('#c9c4b8'))
  mat('linen',hx('#cbb893'),.95);mat('pants',hx('#6e5438'),.95);mat('pantsD',hx('#574129'),.95);mat('leather',hx('#6b4526'),.6);mat('leatherD',hx('#46301d'),.65);mat('boot',hx('#4b3422'),.7)
  mat('steel',hx('#b9b6ae'),.34,.75,.08);mat('steelD',hx('#7d7a74'),.4,.75,.08);mat('gold',hx('#d9a43a'),.35,.7);mat('wood',hx('#8a6238'),.85,0,.2);mat('woodD',hx('#5f4125'),.85,0,.2);mat('bark',hx('#5a4330'),.95,0,.25,30);mat('cut',hx('#d8b27a'),.9)
  mat('wheat',hx('#e2b548'),.9,0,.2,40);mat('stone',hx('#a3a19b'),.95,0,.15);mat('nugget',hx('#f2bd3c'),.3,.6,.2);mat('string',hx('#e6dcc4'))
  for a,h,r,m in(('Brown','#5f4125',.8,0),('DarkGrey','#5c5a56',.5,.6),('Grey','#8d8a84',.4,.7),('LightSteel','#cfccc4',.3,.75),('Steel','#aeaba3',.35,.75),('LightWood','#8a6238',.8,0),('Metal','#aeaba3',.35,.75),('Red','#5a2320',.7,0),('Gold','#d9a43a',.35,.7)):mat(a,hx(h),r,m)
  mat('Main',hx('#7a4a2a'),.6,0,.1,5);mat('Main_Dark',hx('#5b351d'),.6,0,.1,5);mat('Main_Light',hx('#93603a'),.6,0,.1,5);mat('hHair',hx('#2b2019'),.8);mat('Muzzle',hx('#3d2a1f'),.7);mat('Hooves',hx('#3a322a'),.6);mat('Eye_Black',hx('#0c0a08'),.3);mat('Eye_White',hx('#3a322a'),.5)
def cyl(a,b,r0,r1,n=10,cap=True):
  a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u);v=[];f=[]
  for p,r in((a,r0),(b,r1)):
    for i in range(n):t=2*math.pi*i/n;v.append(p+r*(math.cos(t)*u+math.sin(t)*w))
  for i in range(n):j=(i+1)%n;f.append((i,j,n+j,n+i))
  if cap:f+=[tuple(range(n))[::-1],tuple(range(n,2*n))]
  return np.array(v),f
def box(c,s,R=np.eye(3)):
  v=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*np.array(s)/2@np.asarray(R).T+c;return v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def skirt(b,z0,z1,rx0,ry0,rx1,ry1,m,cy=-.055,n=22,rings=5,sw=.85,trim=None,cy1=-.06):
  """пола на туниката: горе следва тялото, долу краката"""
  V=np.concatenate(b.V);WW=np.concatenate(b.W);v=[];w=[];f=[];mm=[]
  for k in range(rings):
    q=k/(rings-1);e=q**.7;z=z0+(z1-z0)*q;rx=rx0+(rx1-rx0)*e;ry=ry0+(ry1-ry0)*e;c=cy+(cy1-cy)*q
    for i in range(n):
      t=2*math.pi*i/n;x,y=math.cos(t),math.sin(t);fold=1+.06*q*math.cos(t*8);p=np.array([rx*x*fold,c+ry*y*fold,z]);r=np.zeros(len(BN));s=min(1,q*1.35)*sw;L=.5+.5*max(-1,min(1,x*1.9));r[BI['pelvis']]=1-s;r[BI['thigh_l']]=s*L;r[BI['thigh_r']]=s*(1-L)
      if q<.3:
        i0=np.argsort(((V-p)**2).sum(1))[:4];r=r*(q/.3)+WW[i0].mean(0)*(1-q/.3)
      v.append(p);w.append(r/r.sum())
  for k in range(rings-1):
    for i in range(n):j=(i+1)%n;f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i));mm.append(trim if trim and k==rings-2 else m)
  b.add(np.array(v),f,mm,np.array(w))
def belt(b,z,rx,ry,h,m,cy=-.055,n=22):
  V=np.concatenate(b.V);WW=np.concatenate(b.W);v=[];f=[];w=[]
  for z_ in(z-h/2,z+h/2):
    for i in range(n):
      t=2*math.pi*i/n;p=np.array([rx*math.cos(t),cy+ry*math.sin(t),z_]);v.append(p);w.append(WW[np.argsort(((V-p)**2).sum(1))[:4]].mean(0))
  for i in range(n):j=(i+1)%n;f.append((i,j,n+j,n+i))
  w=np.array(w);b.add(np.array(v),f,[m]*n,w/w.sum(1,keepdims=True))
RH=np.array([-.655,-.095,1.405]);LH=np.array([.655,-.095,1.405]) # дланите в Т-поза
# инструмент: дръжката по -Y (към палеца), острието по пръстите
def tool(b,kind,H=RH,bone='hand_r',sg=-1,back=.28,L=.85):
  up=np.array([0,-1,0.]);ed=np.array([sg,0,0.]);p=lambda u,e=0,z=0:H+up*u+ed*e+np.array([0,0,z])
  v,f=cyl(p(-back),p(L-back),.017,.017,8);b.rigid(v,f,['wood']*len(f),bone);t=L-back
  def hexa(pts,th,m):
    v=[];n=len(pts)
    for s in(-1,1):
      for (u,e,k) in pts:v.append(p(u,e,s*th*k))
    b.rigid(np.array(v),[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],[m]*(n+2),bone)
  if kind=='axe':hexa([(t-.13,-.03,1),(t-.02,-.03,1),(t-.02,.03,1),(t+.03,.17,.15),(t-.17,.17,.15),(t-.12,.03,1)],.02,'steel')
  if kind=='pick':hexa([(t-.06,0,1),(t-.045,.16,.7),(t-.13,.31,.15),(t-.015,.17,.7),(t,0,1),(t-.015,-.16,.7),(t-.11,-.29,.15),(t-.045,-.15,.7)],.022,'steel')
  if kind=='hammer':hexa([(t-.1,-.09,1),(t,-.09,1),(t,.09,1),(t-.1,.09,1)],.045,'steelD')
  if kind=='sickle':
    pts=[];n=9
    for i in range(n):a=math.radians(-20+190*i/(n-1));pts.append((t+.13-.15*math.cos(a),.0+.15*math.sin(a)+.02,1))
    for i in range(n)[::-1]:a=math.radians(-20+190*i/(n-1));pts.append((t+.125-.115*math.cos(a),.0+.115*math.sin(a)+.02,.3))
    hexa(pts,.008,'steel')
def ik(b,R,P,L,side='l',grip=None):
  """лявата ръка хваща дръжката в точка L (в Т-поза на дясната длан)"""
  b.pose(R,P);J=b.J;u,l,h='upperarm_'+side,'lowerarm_'+side,'hand_'+side;hr='hand_r';T=b.pos[hr]+R[BI[hr]]@(np.array(L)-J[hr]);palm=(LH-J[h])
  ax=R[BI[hr]]@np.array([0,-1,0.]);S=b.pos[u];E=b.pos[l];a=np.linalg.norm(J[l]-J[u]);c=np.linalg.norm(J[h]-J[l])
  R=R.copy();Hh=R[BI[h]]
  for _ in range(3):
    W=T-Hh@palm;d=W-S;D=np.linalg.norm(d);D2=min(D,(a+c)*.995);n=d/D;po=(E-S)-((E-S)@n)*n+np.array([.0,.0,-.12]);po-=(po@n)*n;po/=np.linalg.norm(po)
    ca=(a*a+D2*D2-c*c)/(2*a*D2);el=S+a*(ca*n+math.sqrt(max(0,1-ca*ca))*po);we=S+n*D2
    fx=(we-el);fx/=np.linalg.norm(fx);y=-ax;x=fx-(fx@y)*y
    x/=np.linalg.norm(x);z=np.cross(x,y);Hh=np.stack([x,y,z],1)
    def al(v0,v1):
      v0=v0/np.linalg.norm(v0);v1=v1/np.linalg.norm(v1);k=np.cross(v0,v1);co=v0@v1;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+K+K@K/(1+co+1e-9)
    Ru=al(R[BI[u]]@(J[l]-J[u]),el-S)@R[BI[u]];Rl=al(R[BI[l]]@(J[h]-J[l]),we-el)@R[BI[l]]
  old=R[BI[h]].copy();R[BI[u]]=Ru;R[BI[l]]=Rl;R[BI[h]]=Hh
  for i,k in enumerate(BN):
    if k[-1]==side and k.split('_')[0] in('index','middle','ring','pinky','thumb'):R[i]=Hh@old.T@R[i] if False else Hh@fist[k]
  return R
fist={}
def _f():
  R,_=anim('TreeChopping_Loop',.3);
  for i,k in enumerate(BN):
    if k.split('_')[0] in('index','middle','ring','pinky','thumb') and k[-1]=='r':
      q=R[BI['hand_r']].T@R[i];M=np.diag([-1,1,1.]);fist[k[:-1]+'l']=M@q@M
_f()
def villager(tools=(),load=None):
  b=Body();b.joints('modular_men/Adventurer')
  mt={'Green':'team','LightGreen':'linen','Brown2':'pants','Brown':'pantsD','Black':'boot','Grey':'leatherD'}
  for k in('Body','Head','Legs','Feet'):b.part('modular_men/Adventurer','Adventurer_'+k,mt)
  skirt(b,1.07,.68,.155,.13,.225,.165,'team',trim='teamD');belt(b,1.06,.163,.14,.055,'leather')
  for t in tools:tool(b,t,L={'axe':.8,'pick':.85,'hammer':.5,'sickle':.3}[t],back={'axe':.25,'pick':.28,'hammer':.14,'sickle':.08}[t])
  if load:LOADS[load](b)
  return b.done()
LOADS={}

def log(a,c,r,b,bone,seed=0):
  v,f=cyl(a,c,r,r*.92,9);b.rigid(v,f,['bark']*9+['cut']*2,bone)
def L_wood(b):
  B='spine_03'
  for y,z,r,o in((-.36,1.10,.062,0),(-.47,1.11,.055,.03),(-.41,1.2,.058,-.03)):log((-.36+o,y,z),(.38+o,y,z+.01),r,b,B)
def L_wheat(b):
  import random;R=random.Random(4)
  for i in range(46):
    a=R.uniform(0,6.28);r=R.uniform(0,.085);x=r*math.cos(a);z=r*math.sin(a);k=1.9;p=lambda t:np.array([t,-.4+x*(1+k*abs(t)),1.14+z*(1+k*abs(t))+.02]);v,f=cyl(p(-.3),p(.24),.008,.01,4);b.rigid(v,f,['wheat']*len(f),'spine_03');v,f=cyl(p(.24),p(.4),.022,.006,5);b.rigid(v,f,['wheat']*len(f),'spine_03')
  v,f=cyl((-.03,-.4,1.15),(.03,-.4,1.15),.108,.108,12);b.rigid(v,f,['leather']*len(f),'spine_03')
def basket(b,m):
  import random;R=random.Random(7);v,f=cyl((0,-.4,1.02),(0,-.4,1.2),.15,.2,14);b.rigid(v,f[:-1],['wood']*(len(f)-1),'spine_03');v,f=cyl((0,-.4,1.18),(0,-.4,1.215),.207,.207,14,False);b.rigid(v,f,['woodD']*len(f),'spine_03')
  v,f=cyl((0,-.4,1.1),(0,-.4,1.17),.17,.18,14);b.rigid(v,f,[m]*len(f),'spine_03')
  for i in range(13):
    a=R.uniform(0,6.28);r=R.uniform(0,.13);s=R.uniform(.07,.12);q=rot('x',R.uniform(0,90))@rot('z',R.uniform(0,90));v,f=box(np.array([r*math.cos(a),-.4+r*math.sin(a),1.2+(.13-r)*.55]),(s,s*.8,s*.75),q);b.rigid(v,f,[m]*6,'spine_03')
LOADS.update(wood=L_wood,food=L_wheat,gold=lambda b:basket(b,'nugget'),stone=lambda b:basket(b,'stone'))
SW=np.array([[1,0,0],[0,0,-1],[0,1,0.]]) # z->-Y
def swordsman(mount=False):
  b=Body();b.joints('modular_men/King');mt={'Blue':'team','Metal':'steel','Metal_Dark':'steelD','Beige':'linen','DarkBrown':'pantsD'}
  for k in('Body','Legs','Feet'):b.part('modular_men/King','King_'+k,mt)
  b.part('modular_men/Adventurer','Adventurer_Head',{},drop=('Hair',))
  if not mount:skirt(b,1.05,.62,.165,.135,.235,.175,'team',trim='gold');belt(b,1.05,.173,.145,.06,'leather')
  hm='Helmet3' if mount else 'Helmet1'
  b.prop('single_knight_pack/'+hm,'Head',.165 if mount else .15,np.eye(3),(0,-.045,1.70 if mount else 1.755),{'Metal':'steel','Metal_Dark':'steelD','Steel':'steel','Grey':'steel','LightSteel':'steel','DarkGrey':'Eye_Black','Black':'Eye_Black','Golden':'gold'})
  b.prop('single_knight_pack/Sword','hand_r',.235,SW,RH+np.array([0,-.02,0]),{})
  R=np.array([[-1,0,0],[0,0,-1],[0,-1,0.]]);b.prop('medieval_weapons_pack/Shield_Heater','lowerarm_l',.29,R,(.5,-.07,1.51),{'LightWood':'team','Brown':'teamD','Wood':'team','DarkWood':'teamD','Metal':'steel','Steel':'steel','Grey':'steel','LightSteel':'steel'})
  return b.done()
def bow(b,H=LH,bone='hand_l'):
  n=14;pr=None;f=lambda t:H+np.array([.0+.0-.30*t*t+(.05*max(0,abs(t)-.8)*8),-.72*t,0]) # t -1..1 по височина
  pts=[f(-1+2*i/n) for i in range(n+1)]
  for i in range(n):
    r=.02-.011*abs(-1+2*i/n);v,q=cyl(pts[i],pts[i+1],r,r,6);b.rigid(v,q,['woodD']*len(q),bone)
  return pts
def archer(arrow=False,string=0):
  b=Body();b.joints('modular_men/Adventurer');mt={'Green':'team','LightGreen':'leather','Brown2':'pants','Brown':'pantsD','Black':'boot','Grey':'leatherD'}
  for k in('Body','Legs','Feet'):b.part('modular_men/Adventurer','Adventurer_'+k,mt)
  b.part('modular_men/Adventurer','Adventurer_Head',{},drop=())
  b.part('modular_women/Medieval','Medieval_Head',{'DarkBrown':'teamD','Black':'teamD'},drop=('Skin','Brown','White'))
  skirt(b,1.07,.72,.155,.13,.215,.16,'team',trim='leather');belt(b,1.06,.163,.14,.05,'leatherD')
  v,f=cyl((.07,.14,1.05),(-.1,.13,1.5),.05,.065,10);b.rigid(v,f[:-1],['leather']*(len(f)-1),'spine_03')
  for i in range(6):
    x,y=-.105+.03*math.cos(i),.13+.03*math.sin(i*1.9);v,f=cyl((x+.05,y,1.4),(x-.02,y,1.62),.006,.006,4);b.rigid(v,f,['cut']*len(f),'spine_03');v,f=box(np.array([x-.018,y,1.6]),(.03,.008,.07));b.rigid(v,f,['string']*6,'spine_03')
  b.pts=bow(b);b.n0=b.n
  for z in range(2):v,f=cyl((0,0,0),(.01,0,0),.005,.005,4,False);b.rigid(v,f,['string']*4,'hand_l')
  v,f=cyl((0,0,0),(.01,0,0),.008,.008,5);b.rigid(v,f,['cut']*len(f),'hand_l');v,f=box(np.zeros(3),(.01,.01,.01));b.rigid(v,f,['string']*6,'hand_l')
  return b.done()
def seg(a,c,r,n):
  return cyl(a,c,r,r,n,False)[0]
def arch(b,R,P,draw=0,arrow=False):
  v=b.pose(R,P);h=BI['hand_l'];g=lambda p:R[h]@(p-b.J['hand_l'])+b.pos['hand_l'];A,B=g(b.pts[0]),g(b.pts[-1]);k=b.n0;pr=b.pos['hand_r']+R[BI['hand_r']]@(RH+np.array([0,0,.0])-b.J['hand_r']);mid=(A+B)/2;m=mid+(pr-mid)*draw
  v[k:k+8]=seg(A,m,.005,4);v[k+8:k+16]=seg(m,B,.005,4);k+=16
  if arrow:
    tip=g(LH);d=(tip-pr)/np.linalg.norm(tip-pr);v[k:k+10]=seg(pr,pr+d*.8,.008,5);v[k+10:k+18]=box(pr+d*.04,(.05,.05,.05))[0]
  else:v[k:k+18]=A
  return v

HZ=None
class Rider:
  S=.5
  def __init__(s):
    import json
    global HZ
    HZ=HZ or {k:v for k,v in np.load('/root/w/b/horse.npz').items()};f,m=json.load(open('/root/w/b/horse.json'));s.m=swordsman(True);v0=HZ['rest'];s.nh=len(v0)
    f=[tuple(x) for x in f];m=['hHair' if x=='Hair' else x for x in m];c=np.array([v0[list(q)].mean(0) for q in f]);pick=[i for i in range(len(f)) if m[i].startswith('Main') and c[i,2]>2.0 and -1.6<c[i,1]<2.3 and not(c[i,2]>3.3 and c[i,1]<-1.2)]
    us=sorted({j for i in pick for j in f[i]});ix={j:i for i,j in enumerate(us)};s.us=np.array(us);s.hf=f
    # седло
    sv,sf=box((0,-.12,3.47),(.62,.95,.14));s.sd=np.concatenate([sv,box((0,.42,3.62),(.55,.12,.34))[0],box((0,-.6,3.6),(.3,.12,.3))[0]])
    s.F=f+[tuple(ix[j]+s.nh for j in f[i]) for i in pick];s.M=m+['gold' if c[i,2]<2.18 else 'team' for i in pick];n=s.nh+len(us)
    for k in range(3):s.F+=[tuple(j+n+8*k for j in q) for q in sf];s.M+=['leather']*6
    n+=24;s.F+=[tuple(j+n for j in q) for q in s.m.F];s.M+=s.m.M
    s.tri=np.array([[q[0],q[i],q[i+1]] for q in f for i in range(1,len(q)-1)]);s.v=np.concatenate([v0,v0[s.us],s.sd,s.m.v*2])
  def frame(s,h,t,up,ut,lean=0,loop=True):
    V,Q=HZ['V_'+h],HZ['S_'+h];N=len(V)-1;x=t*N;i=min(int(x),N-1);a=x-i;v=(V[i]*(1-a)+V[i+1]*a).astype(float);q=Q[i]*(1-a)+Q[i+1]*a;D=q@np.linalg.inv(HZ['S_rest'])
    u_,_,vt=np.linalg.svd(D[:3,:3]);D[:3,:3]=u_@vt
    n=np.zeros_like(v);e=np.cross(v[s.tri[:,1]]-v[s.tri[:,0]],v[s.tri[:,2]]-v[s.tri[:,0]])
    for k in range(3):np.add.at(n,s.tri[:,k],e)
    # еднакви точки -> обща нормала
    key=np.round(HZ['rest'],3);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();z=np.zeros((inv.max()+1,3));np.add.at(z,inv,n);n=z[inv];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    cl=v[s.us]+n[s.us]*.07;ap=lambda p:p@D[:3,:3].T+D[:3,3];R,_=anim(up,ut);R=R.copy();yw=R[BI['pelvis']];
    ang=math.atan2(yw[1,0],yw[0,0])*.8;U=rot('x',-lean)@rot('z',-math.degrees(ang))
    for k in range(len(BN)):R[k]=U@R[k]
    B0=np.eye(3);R[BI['pelvis']]=B0
    for sd,g in(('l',-1),('r',1)):
      R[BI['thigh_'+sd]]=rot('y',g*38)@rot('x',-52);R[BI['calf_'+sd]]=rot('y',g*8)@rot('x',12);R[BI['foot_'+sd]]=rot('z',-g*12)@rot('x',-8);R[BI['ball_'+sd]]=R[BI['foot_'+sd]]
    r=s.m.pose(R,np.zeros(3))-s.m.J['pelvis']
    r=ap(r/s.S+np.array([0,-.1,3.72]))
    return np.concatenate([v,cl,ap(s.sd),r])*s.S+np.array([0,.25,0])
