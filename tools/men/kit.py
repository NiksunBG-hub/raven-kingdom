# строителен комплект: каменни зидове, керемиди, греди, платнища. Всяка сграда се сглобява от парчета и се рисува от Blender.
import sys;sys.path.insert(0,'/root/w/b')
from lib import *
import random
C={'stone':'#a9a396','stoneD':'#6f6a62','dark':'#3f3e42','mort':'#5f594e','blue':'#2b437f','wood':'#7a5534','woodD':'#4d3420','woodL':'#a67c4e','plank':'#8a6540','red':'#93432e','shin':'#75675a','plaster':'#d2c3a4','cloth':'#25469a','white':'#ded4bd','gold':'#d9a43a','hole':'#120e0c','hay':'#c9a24a','iron':'#55565a','steel':'#a5a5a2','moss':'#5d6a35','glow':'#ffb84a','black':'#17181d','dirt':'#7b6344','bronze':'#a97a35','leaf':'#56702c'}
class Kit:
  def __init__(s,seed=1):s.V=[];s.F=[];s.K=[];s.n=0;s.r=random.Random(seed)
  def col(s,c,j=.12):
    q=hx(C.get(c,c));k=1+s.r.uniform(-j,j);w=s.r.uniform(-.03,.03);return (max(0,q[0]*(k+w)),max(0,q[1]*k),max(0,q[2]*(k-w)),{'gold':.8,'steel':.7,'iron':.6,'bronze':.7,'glow':2}.get(c,0))
  def mesh(s,v,f,c,j=.12,each=False):
    s.V.append(np.asarray(v,float));k=s.col(c,j)
    for q in f:s.F.append(tuple(i+s.n for i in q));s.K.append(s.col(c,j) if each else k)
    s.n+=len(v)
  def box(s,c,size,m,R=None,j=.12,bev=0):
    h=np.array(size,float)/2;v=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*h
    if bev:v*=1-np.array([s.r.uniform(0,bev) for _ in range(24)]).reshape(8,3)
    if R is not None:v=v@np.asarray(R).T
    s.mesh(v+np.array(c,float),[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,j)
  def beam(s,a,b,w,m='wood',w2=None):
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross([0,0,1] if abs(d[2])<.95 else [0,1,0],d);u/=np.linalg.norm(u);n=np.cross(d,u);s.box((a+b)/2,(L,w,w2 or w),m,np.stack([d,u,n],1),bev=.06)
  def cyl(s,a,b,r0,r1,m,n=14,j=.08,cap=None):
    a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u);v=[p+r*(math.cos(2*math.pi*i/n)*u+math.sin(2*math.pi*i/n)*w) for p,r in((a,r0),(b,r1)) for i in range(n)]
    s.mesh(v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,j);s.mesh(v,[tuple(range(n))[::-1],tuple(range(n,2*n))],cap or m,j)
  # зид между две точки (гледаната страна е отдясно на посоката), отвори: [(от,до,долу,горе,арка)]
  def wall(s,p0,p1,z0,z1,m='stone',th=.35,holes=(),bh=.3,frame='stone',hole='hole'):
    p0,p1=np.array([*p0,0],float),np.array([*p1,0],float);d=p1-p0;L=np.linalg.norm(d);d/=L;o=np.array([d[1],-d[0],0]);R=np.stack([d,o,[0,0,1]],1);q=lambda a,e,z:p0+d*a+o*e+np.array([0,0,z]);s.box(q(L/2,-th/2,(z0+z1)/2),(L,th,z1-z0),'mort',R)
    def inn(a,z,pad=0):
      for h in holes:
        x0,x1,b,t=h[:4]
        if b-pad<z and x0-pad<a<x1+pad:
          if h[4]:
            r=(x1-x0)/2;c=t-r
            if z<c:return True
            if (a-(x0+r))**2+(z-c)**2<(r+pad)**2:return True
          elif z<t+pad:return True
      return False
    z=z0;row=0
    while z<z1-.02:
      h=min(bh*s.r.uniform(.85,1.15),z1-z);a=-s.r.uniform(0,.4)
      if z1-(z+h)<.1:h=z1-z
      while a<L:
        w=s.r.uniform(.34,.72);a0,a1=max(0,a),min(L,a+w)
        if a1-a0>.05 and not inn((a0+a1)/2,z+h/2,.02):
          g=.035;e=s.r.uniform(.02,.09);s.box(q((a0+a1)/2,e/2,z+h/2),(a1-a0-g,e+.08,h-g),m if s.r.random()>.07 else ('moss' if z<z0+.9 else m),R,.2,.07)
        a+=w
      z+=h;row+=1
    for h in holes:
      x0,x1,b,t,arc=h[:5];s.box(q((x0+x1)/2,.012,(b+t)/2-(.0 if not arc else (x1-x0)/8)),(x1-x0,.02,t-b-(0 if not arc else (x1-x0)/4)),h[5] if len(h)>5 else hole,R)
      if arc:
        r=(x1-x0)/2;c=t-r;s.mesh([q(x0+r,.02,c)]+[q(x0+r+r*math.cos(math.pi*i/14),.02,c+r*math.sin(math.pi*i/14)) for i in range(15)],[(0,i,i+1) for i in range(1,15)],h[5] if len(h)>5 else hole);n=9
        for i in range(n):
          t_=math.pi*(i+.5)/n;D=d*math.cos(t_)+np.array([0,0,1])*math.sin(t_);T=np.cross(o,D);s.box(q(x0+r,.09,c)+D*(r+.13),(.26,r*math.pi/n*.98+.05,.2),frame,np.stack([D,T,o],1),.14,.05)
        for x in(x0-.12,x1+.12):
          z=b
          while z<c-.05:k=min(.32,c-z);s.box(q(x,.09,z+k/2),(.26,.2,k-.03),frame,R,.14,.05);z+=k
      else:
        for a_,b_ in((x0,b),(x1,b)):s.beam(q(a_,.08,b-.05),q(a_,.08,t+.05),.11,'woodD')
        s.beam(q(x0-.1,.08,t+.03),q(x1+.1,.08,t+.03),.13,'woodD');s.beam(q(x0-.1,.1,b-.03),q(x1+.1,.1,b-.03),.13,'woodD')
    return q,R,L
  def timber(s,p0,p1,z0,z1,bays=3,brace=True,fill='plaster',holes=()):
    p0_,p1_=np.array([*p0,0],float),np.array([*p1,0],float);d=p1_-p0_;L=np.linalg.norm(d);d/=L;o=np.array([d[1],-d[0],0]);R=np.stack([d,o,[0,0,1]],1);q=lambda a,e,z:p0_+d*a+o*e+np.array([0,0,z]);s.box(q(L/2,-.12,(z0+z1)/2),(L,.25,z1-z0),fill,R)
    for i in range(bays+1):s.beam(q(L*i/bays,.03,z0),q(L*i/bays,.03,z1),.17)
    for z in(z0+.07,z1-.07):s.beam(q(0,.04,z),q(L,.04,z),.17)
    if brace:
      for i in range(bays):a,b=L*i/bays,L*(i+1)/bays;s.beam(q(a if i%2 else b,.02,z0+.1),q((a+b)/2,.02,z1-.1),.12,'woodD')
    for a,b,z,t in holes:
      s.box(q((a+b)/2,.03,(z+t)/2),(b-a,.03,t-z),'hole',R);s.beam(q((a+b)/2,.06,z),q((a+b)/2,.06,t),.05,'woodD');s.beam(q(a,.06,(z+t)/2),q(b,.06,(z+t)/2),.05,'woodD')
      for u,v in(((a,z),(b,z)),((a,t),(b,t)),((a,z),(a,t)),((b,z),(b,t))):s.beam(q(u[0],.06,u[1]),q(v[0],.06,v[1]),.09,'woodD')
    return q,R,L
  # керемиди върху наклонен правоъгълник: A долен ляв, U по стрехата, Vv нагоре
  def tiles(s,A,U,Vv,m='blue',w=.34,h=.3,tri=None):
    A,U,Vv=[np.array(x,float) for x in(A,U,Vv)];LU,LV=np.linalg.norm(U),np.linalg.norm(Vv);u,v=U/LU,Vv/LV;n=np.cross(u,v);s.mesh([A,A+U,A+U+Vv,A+Vv] if tri is None else [A,A+U,A+Vv+U*tri],[(0,1,2,3)] if tri is None else [(0,1,2)],'mort');k=int(LV/h)+1;h=LV/k
    for j in range(k):
      x=-s.r.uniform(0,w)*(.5 if j%2 else 1)
      f=(j+.5)*h/LV;lo,hi=(0,LU) if tri is None else (LU*tri*f,LU*(1-(1-tri)*f))
      while x<LU:
        ww=w*s.r.uniform(.8,1.15);a0,a1=max(lo-.03,x),min(hi+.03,x+ww)
        if a1-a0>.05:
          t=math.radians(s.r.uniform(6,11));vv=v*math.cos(t)-n*math.sin(t);nn=np.cross(u,vv);L=h*1.5*s.r.uniform(.95,1.05);c=A+u*(a0+a1)/2+v*(j*h-.05)+vv*L/2+n*(.075+s.r.uniform(-.01,.015));s.box(c,(a1-a0-.025,L,.05),m,np.stack([u,vv,nn],1),.24,.05)
        x+=ww
  def gable(s,x0,x1,y0,y1,z,rise,m='blue',over=.35,ends='plaster'):
    ym=(y0+y1)/2;hw=(y1-y0)/2;k=rise/hw;zo=z-over*k
    s.tiles((x0-over,y0-over,zo),(x1-x0+2*over,0,0),(0,hw+over,rise+over*k),m);s.tiles((x1+over,y1+over,zo),(-(x1-x0+2*over),0,0),(0,-(hw+over),rise+over*k),m)
    s.mesh([(x0,y0,z),(x0,y1,z),(x0,ym,z+rise)],[(0,2,1)],ends);s.beam((x0-over,y0-over,zo-.04),(x0-over,ym,z+rise-.04),.16,'woodD');s.beam((x0-over,y1+over,zo-.04),(x0-over,ym,z+rise-.04),.16,'woodD')
    x=x0-over
    while x<x1+over:s.box((x+.17,ym,z+rise+.08),(.36,.24,.15),m,None,.2,.1);x+=.34
  def tower(s,x,y,r,z0,z1,m='stone',bh=.32,taper=0,holes=()):
    z=z0;s.cyl((x,y,z0),(x,y,z1),r-.03,r-taper-.03,'mort',24)
    while z<z1-.02:
      h=min(bh*s.r.uniform(.9,1.1),z1-z);R_=r-taper*(z-z0)/(z1-z0);n=max(8,int(2*math.pi*R_/.5));o=s.r.random()
      for i in range(n):
        a=2*math.pi*(i+o)/n
        if any(abs((a-ha+math.pi)%(2*math.pi)-math.pi)*R_<hw and hz<z+h/2<ht for ha,hw,hz,ht in holes):continue
        s.box((x+math.cos(a)*(R_-.02),y+math.sin(a)*(R_-.02),z+h/2),(.16+s.r.uniform(0,.07),2*math.pi*R_/n-.03,h-.035),m,rot('z',math.degrees(a)),.2,.06)
      z+=h
    for ha,hw,hz,ht in holes:s.box((x+math.cos(ha)*(r-.05),y+math.sin(ha)*(r-.05),(hz+ht)/2),(.1,hw*2,ht-hz),'hole',rot('z',math.degrees(ha)))
  def crown(s,x,y,r,z,m='stone',n=12,h=.55):
    s.cyl((x,y,z-.35),(x,y,z),r-.12,r+.1,m,28);s.cyl((x,y,z),(x,y,z+.16),r+.12,r+.12,m,28,cap='stoneD')
    for i in range(n):a=2*math.pi*(i+.5)/n;s.box((x+math.cos(a)*r,y+math.sin(a)*r,z+.16+h/2),(.26,2*math.pi*r/n*.58,h),m,rot('z',math.degrees(a)),.16,.05)
  def cone(s,x,y,r,z,h,m='blue'):
    s.cyl((x,y,z),(x,y,z+h),r*.95,.02,'mort',20);k=int(math.hypot(r,h)/.3);sl=math.atan2(h,r)
    for j in range(k):
      f=j/k;R_=r*(1-f)+.04;n=max(5,int(2*math.pi*R_/.32));o=.5*(j%2)
      for i in range(n):
        a=2*math.pi*(i+o)/n;B=np.stack([[-math.sin(a),math.cos(a),0],[-math.cos(a)*math.cos(sl+.12),-math.sin(a)*math.cos(sl+.12),math.sin(sl+.12)],np.cross([-math.sin(a),math.cos(a),0],[-math.cos(a)*math.cos(sl+.12),-math.sin(a)*math.cos(sl+.12),math.sin(sl+.12)])],1);c=np.array([x+math.cos(a)*R_,y+math.sin(a)*R_,z+h*f])+B[:,1]*.16;s.box(c,(2*math.pi*R_/n+.0,.42,.05),m,B,.24,.05)
    s.cyl((x,y,z+h-.1),(x,y,z+h+.5),.05,.03,'gold',8);s.ball((x,y,z+h+.2),.12,'gold')
  def ball(s,c,r,m,sq=(1,1,1),R=None,n=10):
    v=[];f=[]
    for i in range(n+1):
      for k in range(n*2):t,p=math.pi*i/n,math.pi*k/n;v.append([math.sin(t)*math.cos(p)*r*sq[0],math.sin(t)*math.sin(p)*r*sq[1],math.cos(t)*r*sq[2]])
    for i in range(n):
      for k in range(n*2):k2=(k+1)%(n*2);f.append((i*n*2+k,(i+1)*n*2+k,(i+1)*n*2+k2,i*n*2+k2))
    v=np.array(v);v=v if R is None else v@np.asarray(R).T;s.mesh(v+np.array(c,float),f,m)
  def flag(s,x,y,z,h=1.7,m='cloth'):
    s.cyl((x,y,z),(x,y,z+h),.05,.035,'woodD',8);s.ball((x,y,z+h),.08,'gold');n=9;d=np.array([.86,-.5,0]);v=[]
    for i in range(n):t=i/(n-1);w=.62*(1-t*.62);o=math.sin(t*7)*.1*t;p=np.array([x,y,z+h-.1])+d*t*1.5+np.array([.5,.86,0])*o;v+=[p+[0,0,-.02*i],p+[0,0,-w-.02*i]]
    s.fl=getattr(s,'fl',[])+[np.array(v)];s.mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],m,.05)
  def banner(s,q,a,z,w=.6,h=1.5,e=.16):
    s.mesh([q(a-w/2-.05,e-.01,z+.03),q(a-w/2-.05,e-.01,z-h-.02),q(a,e-.01,z-h-.36),q(a+w/2+.05,e-.01,z-h-.02),q(a+w/2+.05,e-.01,z+.03)],[(0,1,2,3,4)],'gold',.05);s.mesh([q(a-w/2,e,z),q(a-w/2,e,z-h),q(a,e,z-h-.28),q(a+w/2,e,z-h),q(a+w/2,e,z)],[(0,1,2,3,4)],'cloth',.05)
    c=lambda u,v:q(a+u*w,e+.01,z-h*.5+v*w);s.mesh([c(0,.42),c(-.13,.1),c(-.36,.0),c(-.1,-.1),c(0,-.42),c(.1,-.1),c(.36,0),c(.13,.1)],[tuple(range(8))],'gold',.05);s.beam(q(a-w/2-.12,e,z+.05),q(a+w/2+.12,e,z+.05),.07,'woodD')
  def barrel(s,x,y,z=0,r=.32,h=.85):
    for a,b,u,v in((0,.3,.85,1),(.3,.7,1,1),(.7,1,1,.85)):s.cyl((x,y,z+h*a),(x,y,z+h*b),r*u,r*v,'plank',12,.1,'woodD')
    for t in(.18,.82):s.cyl((x,y,z+h*t-.03),(x,y,z+h*t+.03),r*.97,r*.97,'iron',14)
  def crate(s,x,y,z=0,a=.7,rz=0,m='plank'):
    R=rot('z',rz);s.box((x,y,z+a/2),(a*.94,a*.94,a*.94),'woodD',R)
    for i in range(4):
      for ax in(0,1):
        for sg in(-1,1):
          p=np.array([0,0,(i-1.5)*a/4]);p[ax]=sg*a*.48;sz=[a*.98]*3;sz[ax]=.04;sz[2]=a/4-.02;s.box(np.array([x,y,z+a/2])+R@p,sz,m,R,.18)
  def sack(s,x,y,z=0,r=.34,m='white'):s.ball((x,y,z+r*.8),r,m,(1,.9,1));s.cyl((x,y,z+r*1.4),(x,y,z+r*1.95),r*.3,r*.45,m,9)
  def fence(s,a,b,n=4,h=1):
    a,b=np.array([*a,0.]),np.array([*b,0.])
    for i in range(n+1):p=a+(b-a)*i/n;s.beam(p,p+[s.r.uniform(-.04,.04),0,h*s.r.uniform(.95,1.12)],.13,'wood')
    for z in(.42,.8):s.beam(a+[0,0,z*h],b+[0,0,z*h],.09,'plank')
  def bale(s,x,y,z=0,rz=0,sz=(1.1,.65,.6)):
    R=rot('z',rz);s.box((x,y,z+sz[2]/2),np.array(sz)*.95,'hay',R)
    for i in range(130):
      p=np.array([s.r.uniform(-.5,.5)*sz[0],s.r.uniform(-.5,.5)*sz[1],s.r.uniform(0,1)*sz[2]]);k=s.r.randrange(3);p[k]=(s.r.choice((-.5,.5))*sz[k]) if k<2 else sz[2];s.box(np.array([x,y,z])+R@p,(.34,.035,.035),'hay',rot('z',s.r.uniform(0,180))@rot('x',s.r.uniform(-50,50)),.35)
    for i in(-.25,.25):s.box(np.array([x,y,z+sz[2]/2])+R@np.array([i*sz[0],0,0]),(.05,sz[1]+.03,sz[2]+.03),'woodD',R)
  def wheel(s,c,r,ax,m='wood'):
    ax=np.array(ax,float);u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);w=np.cross(ax,u);c=np.array(c,float);n=14;P=lambda t,q:c+(u*math.cos(t)+w*math.sin(t))*q
    for i in range(n):s.beam(P(2*math.pi*i/n,r),P(2*math.pi*(i+1)/n,r),.11,m)
    for i in range(8):s.beam(c,P(math.pi*i/4,r),.07,'plank')
    s.cyl(c-ax*.14,c+ax*.14,.13,.13,'woodD',10)
  def glb(s,p,at,sc,rz=0):
    n=imp(p)
    for o in n:
      if o.type!='MESH' or o.name.startswith('Ico'):continue
      v,f,_=rawmesh(o);m=o.data;v=v*sc@rot('z',rz).T+np.array(at,float);cs=[]
      for x in m.materials:
        b=x.node_tree.nodes.get('Principled BSDF');cs.append(tuple(b.inputs[0].default_value[:3]) if b else (.4,.3,.2))
      s.V.append(v)
      for q,pl in zip(f,m.polygons):s.F.append(tuple(i+s.n for i in q));k=1+s.r.uniform(-.06,.06);c=cs[pl.material_index];s.K.append((c[0]*k,c[1]*k,c[2]*k,0))
      s.n+=len(v)
    for o in n:bpy.data.objects.remove(o)
  def raven(s,x,y,z,yaw_=0,k=1.0,fly=False):
    R=rot('z',yaw_);T=lambda p:np.array([x,y,z])+R@(np.array(p,float)*k)
    s.ball(T((0,0,.3)),.2*k,'black',(1.65,.85,.95),R@rot('y',-28));s.ball(T((.3,0,.52)),.13*k,'black',(1.1,.9,1),R);s.mesh([T((.42,-.05,.57)),T((.42,.05,.57)),T((.42,0,.5)),T((.64,0,.52))],[(0,1,3),(1,2,3),(2,0,3)],'iron');s.box(T((-.42,0,.12)),(.45*k,.16*k,.04*k),'black',R@rot('y',25))
    for sg in(-1,1):s.ball(T((-.08,sg*.15,.28)),.2*k,'black',(1.5,.28,.8),R@rot('y',-24))
    for sg in(-1,1):s.beam(T((0,sg*.06,0)),T((.0,sg*.06,.16)),.03*k,'iron')
  def ground(s,pts,m='dirt'):s.mesh([(*p,.01) for p in pts],[tuple(range(len(pts)))],m,.03)
def mats():
  m=bpy.data.materials.new('kit');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;N=t.nodes.new
  a=N('ShaderNodeAttribute');a.attribute_name='col';g=N('ShaderNodeTexCoord');z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=3.2;z.inputs['Detail'].default_value=9;z.inputs['Roughness'].default_value=.68;L(g.outputs['Object'],z.inputs['Vector'])
  r=N('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=.55;r.inputs[4].default_value=1.3;L(z.outputs[0],r.inputs[0]);x=N('ShaderNodeVectorMath');x.operation='SCALE';L(a.outputs['Color'],x.inputs[0]);L(r.outputs[0],x.inputs['Scale']);L(x.outputs[0],b.inputs['Base Color'])
  z2=N('ShaderNodeTexNoise');z2.inputs['Scale'].default_value=11;z2.inputs['Detail'].default_value=6;L(g.outputs['Object'],z2.inputs['Vector']);u=N('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.06;L(z2.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal'])
  q=N('ShaderNodeMath');q.operation='MINIMUM';L(a.outputs['Alpha'],q.inputs[0]);q.inputs[1].default_value=.75;L(q.outputs[0],b.inputs['Metallic']);b.inputs['Roughness'].default_value=.72
  e=N('ShaderNodeMath');e.operation='GREATER_THAN';L(a.outputs['Alpha'],e.inputs[0]);e.inputs[1].default_value=1.5;e2=N('ShaderNodeMath');e2.operation='MULTIPLY';L(e.outputs[0],e2.inputs[0]);e2.inputs[1].default_value=2.2;L(a.outputs['Color'],b.inputs['Emission Color']);L(e2.outputs[0],b.inputs['Emission Strength']);return m
def render(k,out,W=560,H=560,el=30,az=36,spp=96):
  me=bpy.data.meshes.new('b');me.from_pydata(np.concatenate(k.V).tolist(),[],k.F);me.materials.append(mats());a=me.attributes.new('col','FLOAT_COLOR','FACE');a.data.foreach_set('color',np.array(k.K,np.float32).ravel());o=bpy.data.objects.new('b',me);s=bpy.context.scene;s.collection.objects.link(o)
  import addon_utils;addon_utils.enable('cycles');s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_denoising=False;c.max_bounces=4;c.device='CPU';c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=1.4;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
  w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;g=w.node_tree.nodes['Background'];g.inputs[0].default_value=(.66,.76,1,1);g.inputs[1].default_value=.75
  def sun(e,col,d,an):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=col;l.angle=an;q=bpy.data.objects.new('s',l);s.collection.objects.link(q);q.rotation_euler=(-mathutils.Vector(d)).to_track_quat('-Z','Y').to_euler()
  A,E_=math.radians(az),math.radians(el);v=np.array([-math.sin(A)*math.cos(E_),-math.cos(A)*math.cos(E_),math.sin(E_)]);right=np.array([math.cos(A),-math.sin(A),0]);up=np.cross(right,-v)*1.0;up=np.cross(-v,right)*-1 if up[2]<0 else up
  sun(4.0,(1,.9,.74),v*.9-right*.75+np.array([0,0,.75]),.05);sun(.8,(1,.85,.7),right+np.array([0,0,.4]),.4)
  P=np.concatenate(k.V);px,py=P@right,P@up;cx,cy=(px.min()+px.max())/2,(py.min()+py.max())/2;sc=max((px.max()-px.min())*max(1,H/W),(py.max()-py.min())*max(1,W/H))*1.03
  d=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',d);s.collection.objects.link(q);s.camera=q;d.type='ORTHO';d.ortho_scale=sc;q.location=mathutils.Vector(right*cx+up*cy+v*60);q.rotation_euler=mathutils.Vector(-v).to_track_quat('-Z','Y').to_euler();d.clip_end=200
  k.rect=[[float(((q@right).min()-cx)/sc*max(W,H)+W/2),float(H/2-((q@up).max()-cy)/sc*max(W,H)),float(((q@right).max()-cx)/sc*max(W,H)+W/2),float(H/2-((q@up).min()-cy)/sc*max(W,H))] for q in getattr(k,'fl',[])];s.render.resolution_x=W;s.render.resolution_y=H;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=out;bpy.ops.render.render(write_still=True)
