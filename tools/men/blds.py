import sys;sys.path.insert(0,'/root/w/b')
from kit import *
import json
def stable():
  k=Kit(3);
  k.wall((-4,2.2),(-4,-1.6),0,1.2);k.timber((-4,2.2),(-4,-1.6),1.2,3.2,3,True)
  k.box((0,2,1.6),(8,.3,3.2),'woodD');k.box((0,.3,.05),(8,3.6,.1),'dirt');k.box((3.9,.3,1.6),(.3,3.8,3.2),'plank')
  for i in range(6):
    x=-4+1.6*i;k.beam((x,-1.6,0),(x,-1.6,3.2),.24)
    if i<5:
      k.beam((x,-1.6,2.5),(x+.6,-1.6,3.15),.13);k.beam((x+1.6,-1.6,2.5),(x+1,-1.6,3.15),.13)
      for z in(.35,.75,1.15):k.beam((x+.1,-1.62,z),(x+1.5,-1.62,z),.13 if z<1 else .16,'plank')
    if i and i<5:k.box((x,.2,1),(.12,3.6,2),'plank')
  k.beam((-4.2,-1.55,2.98),(4.2,-1.55,2.98),.2);k.gable(-4,4,-1.6,2.2,3.2,2.3,'red',.45,'plaster')
  k.beam((-4.06,.3,3.2),(-4.06,.3,5.4),.16);k.beam((-4.06,-1,3.4),(-4.06,.3,4.9),.13);k.beam((-4.06,1.6,3.4),(-4.06,.3,4.9),.13)
  import json
  z=np.load('/root/w/b/horse.npz');f,m=json.load(open('/root/w/b/horse.json'));co={'Main':'#7a4a2a','Main_Dark':'#5b351d','Main_Light':'#93603a','Hair':'#2b2019','Muzzle':'#3d2a1f','Hooves':'#3a322a'}
  for x,y,s_,rz,t,sh in((-2.4,-.7,.5,8,.2,1),(.8,-.75,.48,-10,.6,1.5),(2.6,-3.1,.5,-62,.4,.75)):
    v=z['V_Idle'][int(t*79)]*s_@rot('z',rz).T+np.array([x,y,0])
    for n in co:
      F=[tuple(q) for q,mm in zip(f,m) if mm==n];q=hx(co[n]);C['tmp']='#%02x%02x%02x'%tuple(int(min(1,(c*sh))**(1/2.2)*255) for c in q)
      if F:k.mesh(v,F,'tmp',.02)
  k.fence((-.2,-4.2),(4.3,-4.2),5);k.fence((4.3,-4.2),(4.3,-1.7),3);k.fence((-.2,-4.2),(-.2,-3.2),1)
  k.bale(-3.3,-2.7,0,12);k.bale(-3.2,-3.4,0,-5);k.bale(-3.3,-3,.6,30);k.barrel(-1.6,-2.3);k.box((-1.2,-3.4,.3),(1.5,.55,.5),'woodD');k.box((-1.2,-3.4,.52),(1.35,.4,.1),'#4a6d86')
  q=lambda a,e,z:np.array([-4-e,2.2-a,z]);k.banner(q,1.9,3.1,.62,1.3,.2);k.flag(-4.2,.3,5.6,1.7);return k
def market():
  k=Kit(5);
  def stall(x,y,w,d,cs,rz=0,h=2.5):
    R=rot('z',rz);T=lambda p:np.array([x,y,0])+R@np.array(p,float)
    for a in(-w/2,w/2):k.beam(T((a,-d/2,0)),T((a,-d/2,h)),.14);k.beam(T((a,d/2,0)),T((a,d/2,h+.75)),.14)
    n=int(w/.42);
    for i in range(n):
      a0,a1=-w/2-.2+(w+.4)*i/n,-w/2-.2+(w+.4)*(i+1)/n;m=cs[i%2];P=[];z=lambda t:h+.8-(.95)*t-.16*math.sin(math.pi*t)
      for t in[j/5 for j in range(6)]:yy=d/2+.15-(d+.75)*t;P+=[T((a0,yy,z(t))),T((a1,yy,z(t)))]
      k.mesh(P,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(5)],m,.04);yy=d/2+.15-(d+.75);k.mesh([T((a0,yy,z(1))),T((a1,yy,z(1))),T((a1,yy-.02,z(1)-.24)),T(((a0+a1)/2,yy-.02,z(1)-.42)),T((a0,yy-.02,z(1)-.24))],[(0,1,2,3,4)],m,.04)
    k.box(T((0,-d/2+.1,.85)),(w,.75,.1),'plank',R);k.box(T((0,-d/2-.22,.45)),(w,.06,.8),'wood',R);k.box(T((0,d/2,1.2)),(w,.07,2.4),'woodD',R)
    for i in range(int(w/.62)):
      a=-w/2+.38+i*.62;c=k.r.choice(['#a83a28','#d08a2c','#7c9a3a','#c9a24a','#8c4a6a','#d9c07a']);C['fr']=c;k.box(T((a,-d/2+.08,.97)),(.55,.6,.14),'woodL',R)
      for j in range(11):k.ball(T((a+k.r.uniform(-.2,.2),-d/2+.08+k.r.uniform(-.22,.22),1.07+k.r.uniform(0,.08))),.1,'fr',n=5)
  stall(-1.9,1.1,3.4,1.7,('cloth','white'));stall(2.2,1.3,3,1.7,('white','cloth'),-4);stall(-2.7,-2.2,2.6,1.5,('cloth','white'),6,2.2)
  k.box((2.5,-1.9,.75),(2.3,1.2,.14),'plank',rot('z',14))
  for sg in(-1,1):
    k.box(np.array([2.5,-1.9,1])+rot('z',14)@np.array([0,sg*.6,0]),(2.3,.08,.45),'wood',rot('z',14))
    for a in(-.6,.65):k.wheel(np.array([2.5,-1.9,.45])+rot('z',14)@np.array([a,sg*.72,0]),.45,rot('z',14)@np.array([0,1.,0]))
  for a,b in((-.7,.1),(-.1,-.2),(.5,.15),(-.3,.3),(.8,-.2)):p=np.array([2.5,-1.9,.8])+rot('z',14)@np.array([a,b,0]);k.sack(p[0],p[1],p[2],.32)
  for p in((-.3,-2.9),(.4,-2.6),(3.9,.1)):k.barrel(*p)
  k.crate(.2,-3.4,0,.7,12);k.crate(-.6,-1.3,0,.75,-8);k.crate(-.5,-1.25,.75,.55,20);k.sack(.35,-1.5);k.sack(.7,-1.1,0,.3);k.crate(3.9,-.8,0,.6,5)
  k.cyl((.25,2.3,0),(.25,2.3,4.4),.09,.07,'woodD',8);k.flag(.25,2.3,3.4,1.9);return k
def monastery():
  k=Kit(7);x0,x1,y0,y1=-2.4,4.2,-1.8,2.2
  q,R,L=k.wall((x0,y1),(x0,y0),0,3.6);q,R,L=k.wall((x0,y0),(x1,y0),0,3.6,holes=[(1,1.9,1.1,3,1,'glow'),(2.7,3.6,1.1,3,1,'glow'),(4.6,5.8,0,2.5,1,'woodD')]);k.box((.9,.2,1.8),(6.4,3.9,3.5),'mort')
  for a in(.4,2.3,4.1,6.3):k.box(q(a,.28,1.35),(.42,.55,2.7),'stone',R,.12);k.box(q(a,.2,2.85),(.46,.4,.3),'stoneD',R,.1)
  for a in(1.45,3.15):k.beam(q(a,.07,1.1),q(a,.07,3),.06,'iron');k.beam(q(a-.45,.07,1.9),q(a+.45,.07,1.9),.05,'iron')
  for i in range(4):k.beam(q(4.72+i*.32,.06,.05),q(4.72+i*.32,.06,2.0),.27,'wood',.05)
  k.gable(x0,x1,y0,y1,3.6,2.5,'blue',.3,'stone')
  # камбанария
  tx0,tx1,ty0,ty1=-4.7,-2.3,-1.4,1.0
  k.box((-3.5,-.2,3.4),(2.3,2.3,6.8),'mort');a,b,c=k.wall((tx0,ty1),(tx0,ty0),0,6.8,holes=[(.75,1.65,4.9,6.3,1),(.95,1.45,2.4,3.5,1)]);k.banner(a,1.2,4.5,.55,1.2) ;a,b,c=k.wall((tx0,ty0),(tx1,ty0),0,6.8,holes=[(.75,1.65,4.9,6.3,1),(.6,1.8,0,2.1,1,'woodD')])
  k.box((-3.5,-.2,6.9),(2.9,2.9,.26),'stoneD');k.box((-3.5,-.2,4.6),(2.65,2.65,.16),'stoneD')
  for p,z in((a(1.2,.1,5.9),0),):k.cyl(p,p-np.array([0,0,.55]),.12,.3,'bronze',14);k.cyl(p-np.array([0,0,.55]),p-np.array([0,0,.62]),.33,.33,'bronze',14)
  r=1.65;z=7;h=3.4;X,Y=-3.5,-.2;cs=[(X-r,Y-r),(X+r,Y-r),(X+r,Y+r),(X-r,Y+r)]
  for i in range(4):A,B=np.array([*cs[i],z]),np.array([*cs[(i+1)%4],z]);U=B-A;ap=np.array([X,Y,z+h]);k.tiles(A,U,ap-(A+U/2),'blue',tri=.5)
  k.cyl((X,Y,z+h-.2),(X,Y,z+h+1.3),.07,.05,'gold',8);k.beam((X-.34,Y+.2,z+h+.85),(X+.34,Y-.2,z+h+.85),.1,'gold')
  # двор с градина
  k.fence((4.4,-3.6),(4.4,-1.9),2,.8);k.fence((-1.4,-3.6),(4.4,-3.6),6,.8)
  for i in range(16):x,y=k.r.uniform(-1,4),k.r.uniform(-3.4,-2.5);k.ball((x,y,.15),.2,'leaf',n=6);C['fl']=k.r.choice(['#b04a5a','#d8b84a','#8a6ab0','#d8d0c0']);k.ball((x,y-.05,.36),.09,'fl',n=5)
  k.barrel(-1.7,-2.4,0,.28,.7);return k
def catapult(k,x,y,rz,s_=1,arm=35):
  R=rot('z',rz);T=lambda p:np.array([x,y,0])+R@(np.array(p,float)*s_);b=lambda a,c,w,m='wood':k.beam(T(a),T(c),w*s_,m)
  for g in(-.55,.55):
    b((-1.5,g,.55),(1.5,g,.55),.2);b((.1,g,.6),(.1,g,1.9),.18);b((-.9,g,.6),(.1,g,1.75),.13,'woodD');b((1,g,.6),(.1,g,1.75),.13,'woodD')
    for a in(-1.1,1.1):k.wheel(T((a,g*1.45,.45)),.45*s_,R@np.array([0,1.,0]))
  for a in(-1.4,-.5,.6,1.4):b((a,-.6,.55),(a,.6,.55),.16)
  b((.1,-.65,1.9),(.1,.65,1.9),.2);k.cyl(T((-.1,-.6,.85)),T((-.1,.6,.85)),.16*s_,.16*s_,'white',10)
  t=math.radians(arm);e=(-.1-2.0*math.cos(t),0,.85+2.0*math.sin(t));b((-.1,0,.85),e,.16,'woodL');k.cyl(T(e),T((e[0]-.1,0,e[2]+.22)),.18*s_,.33*s_,'woodD',10);return T,e
def siege():
  k=Kit(9);
  for x in(-3.8,-1.2,1.4,4):
    for y in(-1.4,2.4):k.beam((x,y,0),(x,y,3.7),.34);
    k.beam((x,-1.4,3.7),(x,2.4,3.7),.28);k.beam((x,-1.4,2.8),(x,-.4,3.65),.18);k.beam((x,-1.4,3.7),(x,.5,5.9),.22,'woodD');k.beam((x,2.4,3.7),(x,.5,5.9),.22,'woodD')
  for y in(-1.4,2.4):k.beam((-4.1,y,3.44),(4.3,y,3.44),.24)
  for x in(-3.8,-1.2,1.4):k.beam((x,-1.4,2.7),(x+.9,-1.4,3.6),.17);k.beam((x+2.6,-1.4,2.7),(x+1.7,-1.4,3.6),.17)
  k.box((.1,2.4,1.7),(7.8,.2,3.4),'woodD');k.gable(-3.8,4,-1.4,2.4,3.7,2.4,'shin',.5,'woodD')
  for i in range(9):k.beam((-3.75,2.2-i*.42,.05),(-3.75,2.2-i*.42,k.r.uniform(2.2,2.5)),.36,'plank',.1)
  catapult(k,.9,-3.0,155,1,12)
  k.wheel((-1.3,-2.0,.75),.75,(.35,.93,0));k.wheel((3.3,-1.75,.7),.7,(-.3,.95,0))
  for i,(a,z) in enumerate(((0,0),(.36,0),(.72,0),(.18,.31),(.54,.31),(.36,.62))):k.cyl((-4.3,-2.4-a,.18+z),(-2.2,-2.9-a,.18+z),.17,.16,'wood',10,.1,'woodL')
  k.box((-2.4,.2,.8),(1.9,.8,.12),'plank');[k.beam((-3.2+i*1.6,.2,0),(-3.2+i*1.6,.2,.8),.14) for i in(0,1)]
  for p in((3.7,-3.2),(4.1,-2.6)):k.ball((*p,.3),.32,'stoneD',n=7)
  k.ball((3.4,-2.7,.28),.3,'stone',n=7);k.ball((3.75,-2.9,.78),.3,'stone',n=7);k.barrel(-3,-1.8);k.crate(2.4,.2,0,.8,10)
  q=lambda a,e,z:np.array([-3.8+a,-1.4-e,z]);k.banner(q,2.6,3.6,.62,1.3,.24);k.banner(q,5.2,3.6,.62,1.3,.24);k.flag(-4.1,.5,6,1.6);return k
def bastion():
  k=Kit(11);A=[-1.9,-2.7,-1.1];sl=[(a,.14,z,z+1) for a in A for z in(2.2,4.6)]
  k.tower(0,0,3.1,0,1.1,'stone',.36,.25);k.tower(0,0,2.75,1.1,6.4,'stone',.34,.1,sl);k.crown(0,0,3.0,6.6,'stone',15,.6)
  k.tower(.2,.3,1.6,6.6,9,'stone',.3,0,[(-1.5,.16,7.3,8.3),(-2.6,.16,7.3,8.3)]);k.crown(.2,.3,1.75,9.1,'stone',10,.45);k.cone(.2,.3,1.45,9.6,2.3);k.flag(.2,.3,11.9,1.8)
  for a,z in((-2.75,6),(-1.15,6)):
    d=np.array([math.sin(-a)*0+-math.sin(a),math.cos(a),0]);o=np.array([math.cos(a),math.sin(a),0]);q=lambda u,e,zz,d=d,o=o:o*(2.72+e)+d*u+np.array([0,0,zz]);k.banner(q,0,z,.85,2.1,.2)
  o=np.array([math.cos(-1.95),math.sin(-1.95),0]);d=np.array([-o[1],o[0],0]);R=np.stack([d,o,[0,0,1]],1);k.box(o*3.0+[0,0,1.0],(1.7,.5,2.0),'stoneD',R);k.box(o*3.24+[0,0,.95],(1.15,.06,1.8),'woodD',R)
  for i in range(5):k.box(o*3.28+d*(-.46+i*.23)+[0,0,.95],(.2,.05,1.75),'wood',R)
  for z in(.5,1.4):k.box(o*3.32+[0,0,z],(1.1,.03,.09),'iron',R)
  # балиста горе
  for sg in(-1,1):k.beam((-1.7,-1.4,7.5),(-1.7-.9*sg*.7-.35,-1.4+.9*sg*.7-.35,7.6),.12,'woodL')
  k.beam((-1.2,-.9,7.4),(-2.5,-2.2,7.6),.15);k.beam((-1.6,-1.3,6.7),(-1.6,-1.3,7.5),.18,'woodD')
  for p in((-3.4,-2.2),(-3.0,-2.7)):k.barrel(*p,0,.3,.75)
  k.crate(1.2,-3.6,0,.65,20);return k
def ravens():
  k=Kit(13);k.tower(0,0,2.5,0,1,'dark',.34,.5);k.tower(0,0,1.95,1,8.2,'dark',.34,.35,[(-2.9,.15,3,4.1),(-1.7,.15,4.6,5.7),(-2.4,.15,6.4,7.4)])
  for i in range(11):t=i/11*math.pi*1.5-3.9;z=.9+i*.42;p=np.array([math.cos(t),math.sin(t),0]);k.beam(p*1.6+[0,0,z],p*2.75+[0,0,z],.34,'plank',.1);k.beam(p*1.7+[0,0,z-.55],p*2.6+[0,0,z-.05],.09,'woodD');k.beam(p*2.65+[0,0,z],p*2.65+[0,0,z+.85],.07,'woodD')
  k.cyl((0,0,8.0),(0,0,8.5),1.7,2.5,'woodD',20);k.cyl((0,0,8.5),(0,0,8.65),2.6,2.6,'plank',20)
  for i in range(10):
    a=2*math.pi*(i+.3)/10;p=np.array([math.cos(a),math.sin(a),0]);k.beam(p*2.3+[0,0,8.6],p*2.0+[0,0,10.6],.17,'wood');a2=2*math.pi*(i+1.3)/10;p2=np.array([math.cos(a2),math.sin(a2),0]);k.beam(p*2.42+[0,0,9.35],p2*2.42+[0,0,9.35],.1,'plank')
  k.cyl((0,0,8.6),(0,0,10.7),1.2,1.2,'hole',16);k.cone(0,0,2.75,10.4,4.3)
  for i in range(110):a=k.r.uniform(0,6.3);r=k.r.uniform(.55,.85);k.box((1.1*math.cos(1.0)-2.6+r*math.cos(a),-2.3+r*math.sin(a),1.42+k.r.uniform(-.12,.2)),(.75,.05,.05),'wood',rot('z',math.degrees(a)+90+k.r.uniform(-35,35))@rot('y',k.r.uniform(-18,18)),.3)
  for i in range(5):p=(-3.4,-2.7,0);k.beam((-2+math.cos(i*1.26)*.55,-2.3+math.sin(i*1.26)*.55,0),(-2,-2.3,1.35),.12,'woodD')
  for x,y,z,w,s_ in((-2.0,-1.75,8.65,200,1.35),(.2,-2.62,8.65,-60,1.35),(-2.0,-2.3,1.45,-120,1.5),(1.9,-2.6,0,-40,1.3),(.9,-3.1,0,-170,1.3),(-2.3,-1.3,8.65,150,1.3)):k.raven(x,y,z,w,s_)
  for a,z in((-2.75,7.6),(-1.55,7.6)):
    d=np.array([-math.sin(a),math.cos(a),0]);o=np.array([math.cos(a),math.sin(a),0]);q=lambda u,e,zz,d=d,o=o:o*(1.7+e)+d*u+np.array([0,0,zz]);k.banner(q,0,z,.75,2.2,.24)
  o=np.array([math.cos(-2.05),math.sin(-2.05),0]);d=np.array([-o[1],o[0],0]);R=np.stack([d,o,[0,0,1]],1);k.box(o*2.35+[0,0,.95],(1.5,.4,1.9),'dark',R);k.box(o*2.56+[0,0,.85],(1,.06,1.6),'woodD',R);k.ball(o*2.6+d*.9+[0,0,1.7],.14,'glow',n=6)
  k.flag(0,0,14.7,1.8);return k
B={'stable':stable,'market':market,'monastery':monastery,'siege':siege,'bastion':bastion,'raven':ravens}
if __name__=='__main__':
  for n in sys.argv[2:] or B:
    reset();k=B[n]();print(n,len(k.F),flush=True);render(k,'/root/w/b/bld/%s.png'%n,800,800 if n not in('bastion','raven') else 1100,spp=int(sys.argv[1]));json.dump(k.rect,open('/root/w/b/bld/%s.json'%n,'w'))
