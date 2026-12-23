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
V=lambda *t,l=None:(lambda:villager(list(t),l))
CL={'w':(58,(190,170),[('idle',V(),simple('Idle_Loop',6)),('walk',V(),w_walk)]+[('c_'+r,V(l=r),simple('Walk_Carry_Loop',8)) for r in('wood','food','gold','stone')]+[('chop',V('axe'),simple('TreeChopping_Loop',10,.75,(0,.2,0))),('mine',V('pick'),simple('Mining_Loop',10,.62,(0,.2,0))),('farm',V('sickle'),simple('Farm_Harvest',12)),('build',V('hammer'),simple('TreeChopping_Loop',10,.75)),('die',V(),simple('Death01',8,end=True))]),
 's':(66,(260,230),[('idle',swordsman,simple('Idle_Shield_Loop',6)),('walk',swordsman,sw_walk),('atk',swordsman,sw_atk),('die',swordsman,simple('Death01',8,end=True))]),
 'a':(66,(260,230),[('idle',archer,ar_mv('Idle_Loop',6)),('walk',archer,ar_mv('Walk_Loop',12)),('atk',archer,ar_atk),('die',archer,ar_die)]),
 'k':(51,(300,250),[('idle',Rider,kn('Idle',6,'Idle_Shield_Loop',2)),('walk',Rider,kn('Walk',8,'Idle_Shield_Loop',4)),('run',Rider,kn('Gallop',12,'Idle_Shield_Loop',14)),('atk',Rider,kn('Idle',10,'Sword_Attack_Standing',6,ht=.1)),('die',Rider,kn('Death',8,'Idle_Shield_Loop',0,True))])}
px,(W,H),C=CL[kind];FT=(W//2,int(H*.7));fr=[];idx={};cache=None
for nm,mk,gen in C:
  if mk is not cache or not callable(mk):
    reset();palette();b=mk();cache=mk;reset();palette();o=Obj(b);scene(px,W,H,FT,int(sys.argv[2]))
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
