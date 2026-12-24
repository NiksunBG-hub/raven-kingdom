import sys,json;sys.path.insert(0,'/root/w/b')
from men import *
kind=sys.argv[1];out='/root/w/b/out/';os.makedirs(out,exist_ok=True)
LA=[i for i,k in enumerate(BN) if k.endswith('_l') and k.split('_')[0] in('clavicle','upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')]
def arm_from(n,t,R):
  Q,_=anim(n,t);c=BI['spine_03'];M=R[c]@Q[c].T;R=R.copy()
  for i in LA:R[i]=M@Q[i]
  return R
def simple(n,k,off=0,ikp=None,end=False):
  def g(b):
    for i in range(k):
      t=i/(k-1) if end else (i/k+off)%1;R,P=anim(n,t)
      if ikp:R=ik(b,R,P,RH+np.array(ikp))
      yield b.pose(R,P)
  return g
def trot(t,q=.5):
  # между ход и бяг: бърза, но спокойна крачка
  A,p=anim('Walk_Loop',t);B,r=anim('Jog_Fwd_Loop',(t-.07)%1);M=A*(1-q)+B*q;u,_,vt=np.linalg.svd(M);return u@vt,p*(1-q)+r*q
def w_walk(b):
  for i in range(12):yield b.pose(*trot(i/12))
def sw_walk(b):
  for i in range(12):R,P=trot(i/12,.4);yield b.pose(arm_from('Idle_Shield_Loop',i/12,R),P)
def sw_atk(b):
  for i in range(12):
    a=i/12;t=a/.42*.38 if a<.42 else .38+(a-.42)/.58*.62;yield b.pose(*anim('Sword_Attack_Standing',t))
def ar_mv(n,k):
  def g(b):
    for i in range(k):R,P=anim(n,i/k) if n!='Walk_Loop' else trot(i/k,.4);yield arch(b,arm_from('Bow_Notch',.3,R),P)
  return g
def ar_atk(b):
  for n,t,d,a in(('Bow_Notch',.14,0,0),('Bow_Notch',.24,0,0),('Bow_Notch',.36,.5,1),('Bow_Notch',.6,1,1),('Bow_Aim_Neutral',.5,1,1),('Bow_Shoot',.2,0,0),('Bow_Shoot',.32,0,0),('Bow_Shoot',.44,0,0),('Bow_Shoot',.56,0,0),('Bow_Shoot',.7,0,0),('Bow_Shoot',.85,0,0),('Bow_Shoot',.98,0,0)):yield arch(b,*anim(n,t),d,a)
def ar_die(b):
  for i in range(8):yield arch(b,*anim('Death01',i/7))
def kn(h,k,up,lean,end=False,ht=None):
  def g(b):
    for i in range(k):
      t=i/(k-1) if end else i/k;yield b.frame(h,ht if ht is not None else t,up,t if up!='Sword_Attack_Standing' else (t/.42*.38 if t<.42 else .38+(t-.42)/.58*.62),lean)
  return g
def sp_hold(n,k):
  def g(b):
    for i in range(k):
      R,P=(trot(i/k,.4) if n=='Walk_Loop' else anim(n,i/k));R=arm_from('Idle_Shield_Loop',i/k,R);b.pose(R,P);S=b.pos['upperarm_r'];yield b.pose(arm(b,R,P,'r',S+np.array([-.14,-.22,-.36]),grip((0,-.2,1),(0,-1,0))),P)
  return g
def sp_atk(b):
  for i in range(12):
    a=i/12;e=max(0,1-abs(a-.42)/.2)**.7;w=max(0,min(1,a/.25))*(1 if a<.3 else max(0,1-(a-.3)/.12));R,P=anim('Idle_Shield_Loop',.1);P=P+np.array([0,-.16*e+.07*w,-.03*e]);U=rot('x',14*e-6*w)@rot('z',34*e-22*w)
    for k,n in enumerate(BN):
      if n.split('_')[0] in('spine','neck','clavicle','upperarm','lowerarm','hand','index','middle','ring','pinky','thumb','Head') :R[k]=(U if n!='Head' and n[:4]!='neck' else rot('x',8*e))@R[k]
    b.pose(R,P);S=b.pos['upperarm_r'];T=S+np.array([-.05,-.1-.42*e+.2*w,-.12+.03*e]);up=np.array([.06,-1,-.08+.22*(1-max(e,w))]);yield b.pose(arm(b,R,P,'r',T,grip(up,(.3,0,-1)),(-.2,.1,-.1)),P)
def mk_hold(n,k,lift=0):
  def g(b):
    for i in range(k):
      t=i/k;R,P=(anim('Walk_Loop',t) if n=='Walk_Loop' else anim(n,t));e=math.sin(math.pi*min(1,t*1.15))**.8*lift if lift else 0;b.pose(R,P);S=b.pos['upperarm_r'];R=arm(b,R,P,'r',S+np.array([-.12,-.3-.06*e,-.3+.5*e]),grip((0,-.12-.1*e,1),(0,-1,0)))
      if lift:b.pose(R,P);S=b.pos['upperarm_l'];R=arm(b,R,P,'l',S+np.array([.16*e+.05,-.2-.18*e,-.4+.62*e]),grip((-.4,.2,1),(0,-1,.4*e),'l'))
      yield b.pose(R,P)
  return g
def gd_hold(n,k):
  def g(b):
    for i in range(k):
      R,P=(trot(i/k,.4) if n=='Walk_Loop' else anim(n,i/k));b.pose(R,P);S=b.pos['upperarm_r'];R=arm(b,R,P,'r',S+np.array([.1,-.28,-.25]),grip((-.3,.42,1),(.5,-1,0)));yield b.pose(ik(b,R,P,RH+np.array([0,.17,0])),P)
  return g
def gd_atk(b):
  for i in range(12):
    R,P=anim('TreeChopping_Loop',(i/12-.17)%1);yield b.pose(ik(b,R,P,RH+np.array([0,.18,0])),P)
def ha(h,k,seq=None,lean=4,end=False,ht=None):
  def g(b):
    P0_=b.m.pose
    for i in range(k):
      t=i/(k-1) if end else i/k;n,u,d,a=seq[i] if seq else ('Bow_Notch',.3,0,0)
      b.m.pose=lambda R,P,b=b,d=d,a=a:(setattr(b.m,'pose',P0_),arch(b.m,R,P,d,a),)[1]
      yield b.frame(h,ht if ht is not None else t,n,u,lean);b.m.pose=P0_
  return g
BOWS=(('Bow_Notch',.14,0,0),('Bow_Notch',.24,0,0),('Bow_Notch',.36,.5,1),('Bow_Notch',.6,1,1),('Bow_Aim_Neutral',.5,1,1),('Bow_Shoot',.2,0,0),('Bow_Shoot',.32,0,0),('Bow_Shoot',.44,0,0),('Bow_Shoot',.56,0,0),('Bow_Shoot',.7,0,0),('Bow_Shoot',.85,0,0),('Bow_Shoot',.98,0,0))
def fr(L):
  def g(b):
    for q in L:yield b.frame(**q)
  return g
RAM=lambda:Machine('ram')
CAT=lambda:Machine('cata')
V=lambda *t,l=None:(lambda:villager(list(t),l))
CL={'w':(58,(190,170),[('idle',V(),simple('Idle_Loop',6)),('walk',V(),w_walk)]+[('c_'+r,V(l=r),simple('Walk_Carry_Loop',8)) for r in('wood','food','gold','stone')]+[('chop',V('axe'),simple('TreeChopping_Loop',10,.75,(0,.2,0))),('mine',V('pick'),simple('Mining_Loop',10,.62,(0,.2,0))),('farm',V('sickle'),simple('Farm_Harvest',12)),('build',V('hammer'),simple('TreeChopping_Loop',10,.75)),('die',V(),simple('Death01',8,end=True))]),
 's':(66,(260,230),[('idle',swordsman,simple('Idle_Shield_Loop',6)),('walk',swordsman,sw_walk),('atk',swordsman,sw_atk),('die',swordsman,simple('Death01',8,end=True))]),
 'a':(66,(260,230),[('idle',archer,ar_mv('Idle_Loop',6)),('walk',archer,ar_mv('Walk_Loop',12)),('atk',archer,ar_atk),('die',archer,ar_die)]),
 'k':(51,(300,250),[('idle',Rider,kn('Idle',6,'Idle_Shield_Loop',2)),('walk',Rider,kn('Walk',8,'Idle_Shield_Loop',4)),('run',Rider,kn('Gallop',12,'Idle_Shield_Loop',14)),('atk',Rider,kn('Idle',10,'Sword_Attack_Standing',6,ht=.1)),('die',Rider,kn('Death',8,'Idle_Shield_Loop',0,True))])}
CL.update({
 'p':(60,(280,250),[('idle',spearman,sp_hold('Idle_Loop',6)),('walk',spearman,sp_hold('Walk_Loop',12)),('atk',spearman,sp_atk),('die',spearman,simple('Death01',8,end=True))]),
 'm':(58,(230,220),[('idle',monk,mk_hold('Idle_Loop',6)),('walk',monk,mk_hold('Walk_Loop',12)),('atk',monk,mk_hold('Idle_Loop',12,1)),('die',monk,simple('Death01',8,end=True))]),
 'g':(64,(290,270),[('idle',guard,gd_hold('Idle_Loop',6)),('walk',guard,gd_hold('Walk_Loop',12)),('atk',guard,gd_atk),('die',guard,simple('Death01',8,end=True))]),
 'j':(49,(290,240),[('idle',HArcher,ha('Idle',6)),('walk',HArcher,ha('Walk',8)),('run',HArcher,ha('Gallop',12,lean=10)),('atk',HArcher,ha('Idle',12,BOWS,ht=.1)),('die',HArcher,ha('Death',8,end=True,lean=0))]),
 'r':(46,(290,240),[('idle',RAM,fr([{}])),('walk',RAM,fr([dict(roll=i/8/4*1.0,bob=.012*(i%2)) for i in range(8)])),('atk',RAM,fr([dict(log=l) for l in(0,.25,.5,.62,-.2,-.62,-.5,-.25,-.05,0)])),('die',RAM,fr([dict(die=(i+1)/7) for i in range(7)]))]),
 'c':(46,(290,270),[('idle',CAT,fr([{}])),('walk',CAT,fr([dict(roll=i/8/4*1.0,bob=.012*(i%2)) for i in range(8)])),('atk',CAT,fr([dict(arm=a,rock=r) for a,r in((8,1),(5,1),(4,1),(40,1),(80,0),(86,0),(80,0),(68,0),(52,0),(36,0),(22,0),(12,0))])),('die',CAT,fr([dict(die=(i+1)/7) for i in range(7)]))])})
px,(W,H),C=CL[kind];FT=(W//2,int(H*.7));fr=[];idx={};cache=None
for nm,mk,gen in C:
  if mk is not cache or not callable(mk):
    reset();palette();b=mk();cache=mk;o=Obj(b);scene(px,W,H,FT,int(sys.argv[2]))
  idx[nm]=[len(fr),0]
  vs=list(gen(b));idx[nm][1]=len(vs)
  for d in range(8):
    M=rot('z',yaw(d))
    for v in vs:
      o.set(v@M.T);im=shot('/tmp/f_%s.png'%kind);A=np.array(im);A[A[...,3]<10]=0;im=Image.fromarray(A);bb=im.getbbox()
      if bb[0]==0 or bb[1]==0 or bb[2]==W or bb[3]==H:print('ръб!',nm,d,bb)
      fr.append((im.crop(bb),bb[0]-FT[0],bb[1]-FT[1]))
  print(nm,len(fr),flush=True)
# подреждане в един лист
od=sorted(range(len(fr)),key=lambda i:-fr[i][0].height);SW_=2048;x=y=h=1;pos={}
for i in od:
  w,hh=fr[i][0].size
  if x+w+2>SW_:x=1;y+=h+2;h=0
  pos[i]=(x,y);x+=w+2;h=max(h,hh)
S=Image.new('RGBA',(SW_,y+h+1));R=[]
for i,(im,ox,oy) in enumerate(fr):S.paste(im,pos[i]);R.append([*pos[i],*im.size,ox,oy])
S.save(out+kind+'.png');json.dump({'px':px,'c':idx,'r':[z for q in R for z in q]},open(out+kind+'.json','w'),separators=(',',':'));print('готово',S.size)
