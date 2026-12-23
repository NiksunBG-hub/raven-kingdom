import bpy,numpy as np,math,time,os,mathutils
from PIL import Image
G='/home/claude/trebeljahr/quaternius-showcase/public/glb/'
AN={}
for f in('a1.npz','a2.npz'):
  z=np.load('/root/w/b/'+f);BN=[str(b) for b in z['bones']]
  for k in z.files:
    if k[:2]=='R_':AN[k[2:]]=(z[k].astype(float),z['P_'+k[2:]].astype(float))
BI={b:i for i,b in enumerate(BN)}
def side(n):return n.replace('.L','_l').replace('.R','_r')
MAPB={'Root':'pelvis','Hips':'pelvis','Abdomen':'spine_01','Torso':'spine_02','Chest':'spine_03','Neck':'neck_01','Head':'Head','Shoulder':'clavicle','UpperArm':'upperarm','LowerArm':'lowerarm','Hand':'hand','UpperLeg':'thigh','LowerLeg':'calf','Foot':'foot'}
def mapb(n):
  b=n.split('.')[0].replace('_end','');s={'L':'_l','R':'_r'}.get(n.split('.')[1][0],'') if '.' in n else ''
  if b in MAPB:return MAPB[b]+s
  for f in('Index','Middle','Ring','Pinky','Thumb'):
    if b.startswith(f):
      k=int(b[len(f):] or 1);k=k if f=='Thumb' else max(1,k-1);return f.lower()+'_0%d'%min(3,k)+s
  return None
def rot(ax,deg):
  a=math.radians(deg);c,s=math.cos(a),math.sin(a)
  return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def reset():
  bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(p):
  b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=G+p+'.glb');n=[o for o in bpy.data.objects if o not in b];bpy.context.view_layer.update();return n
def rawmesh(o):
  m=o.data;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;v=np.empty(len(m.vertices)*3);e.vertices.foreach_get('co',v);v=v.reshape(-1,3);M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3]
  return v,[tuple(p.vertices) for p in m.polygons],[ (m.materials[p.material_index].name.split('.')[0] if m.materials else '') for p in m.polygons]
class Body:
  """Скелет + меш; всичко се смята тук, Blender само рисува."""
  def __init__(s):s.V=[];s.F=[];s.M=[];s.W=[];s.n=0;s.J={}
  def joints(s,p):
    n=imp(p);A=[o for o in n if o.type=='ARMATURE'][0];s.par={}
    for b in A.data.bones:
      k=mapb(b.name)
      if k and k not in s.J and b.name!='Root':
        s.J[k]=np.array(A.matrix_world@A.pose.bones[b.name].head);q=b.parent
        while q and (mapb(q.name)==k or q.name=='Root'):q=q.parent
        s.par[k]=mapb(q.name) if q else None
    s.par['pelvis']=None
    for k in('thigh_l','thigh_r'):s.par[k]='pelvis'
    for o in n:bpy.data.objects.remove(o)
  def add(s,v,f,m,w):
    s.V.append(np.asarray(v,float));s.F+= [tuple(i+s.n for i in q) for q in f];s.M+=m;s.W.append(w);s.n+=len(v)
  def part(s,p,pick,mat={},drop=(),dz=0,fn=None):
    n=imp(p)
    for o in n:
      if o.type!='MESH' or pick not in o.name or o.name.startswith('Ico'):continue
      v,f,m=rawmesh(o);w=np.zeros((len(v),len(BN)));g=[mapb(x.name) for x in o.vertex_groups]
      for x in o.data.vertices:
        for e in x.groups:
          if g[e.group]:w[x.index,BI[g[e.group]]]+=e.weight
      w/=np.maximum(w.sum(1,keepdims=True),1e-6);keep=[i for i,x in enumerate(m) if x not in drop]
      if fn:v=fn(v)
      v=v+[0,0,dz];s.add(v,[f[i] for i in keep],[mat.get(m[i],m[i]) for i in keep],w)
    for o in n:bpy.data.objects.remove(o)
  def rigid(s,v,f,m,bone):
    w=np.zeros((len(v),len(BN)));w[:,BI[bone]]=1;s.add(v,f,m,w)
  def prop(s,p,bone,scale,R,at,mat={},drop=(),org=(0,0,0)):
    n=imp(p)
    for o in n:
      if o.type!='MESH' or o.name.startswith('Ico'):continue
      v,f,m=rawmesh(o);v=(v-np.array(org))*scale@np.asarray(R).T+np.array(at);k=[i for i,x in enumerate(m) if x not in drop];s.rigid(v,[f[i] for i in k],[mat.get(m[i],m[i]) for i in k],bone)
    for o in n:bpy.data.objects.remove(o)
  def done(s):s.v=np.concatenate(s.V);s.w=np.concatenate(s.W);return s
  def pose(s,R,P,hip=1.0,off=(0,0,0)):
    # R: завъртане на всяка кост; P: таз спрямо Т-позата
    pos={};out=np.zeros_like(s.v)
    pos['pelvis']=s.J['pelvis']+P
    def jp(b):
      if b in pos:return pos[b]
      q=s.par[b];pos[b]=jp(q)+R[BI[q]]@(s.J[b]-s.J[q]);return pos[b]
    for b in s.J:
      if b not in BI:continue
      w=s.w[:,BI[b]];i=np.nonzero(w)[0]
      if len(i):out[i]+=w[i,None]*((s.v[i]-s.J[b])@R[BI[b]].T+jp(b))
    s.pos=pos;return out+np.array(off)
P0=np.array([0,.05,.92])
def anim(n,t,loop=True,detrend=True):
  """кадър t (0..1) от движение n"""
  R,P=AN[n];N=len(R)-1;x=t*N;i=min(int(x),N-1);f=x-i;r=R[i]*(1-f)+R[i+1]*f;u,_,vt=np.linalg.svd(r);r=u@vt;p=P[i]*(1-f)+P[i+1]*f
  if detrend:p=p-(P[-1]-P[0])*[1,1,0]*t
  return r,p-P0
MATS={}
def mat(n,c,rough=.8,metal=0,noise=.12,sc=14):
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=sc;z.inputs['Detail'].default_value=3;r=t.nodes.new('ShaderNodeMix');r.data_type='RGBA'
  k=lambda q:tuple(min(1,x*q) for x in c)+(1,)
  r.inputs[6].default_value=k(1-noise*2.4);r.inputs[7].default_value=k(1+noise*2.4);g=t.nodes.new('ShaderNodeAttribute');g.attribute_name='rest';t.links.new(g.outputs['Vector'],z.inputs['Vector']);t.links.new(z.outputs[0],r.inputs[0]);t.links.new(r.outputs[2],b.inputs['Base Color']);MATS[n]=m;return m
def hx(h):
  q=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in q)
class Obj:
  def __init__(s,b,pal=None,smooth=True):
    s.b=b;me=bpy.data.meshes.new('m');me.from_pydata(b.v.tolist(),[],b.F);names=sorted(set(b.M));miss=[n for n in names if n not in MATS]
    if miss:print('без цвят:',miss)
    for n in names:me.materials.append(MATS.get(n) or mat(n,(1,0,1)))
    ix={n:i for i,n in enumerate(names)};me.polygons.foreach_set('material_index',[ix[x] for x in b.M]);a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',b.v.astype(np.float32).ravel())
    if smooth:me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(48))
    s.o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(s.o)
  def set(s,v):s.o.data.vertices.foreach_set('co',v.astype(np.float32).ravel());s.o.data.update()
EL=36
def scene(pxm,W,H,foot,spp=40):
  """pxm пиксела на метър; foot = къде в кадъра са стъпалата (x,y от горе)"""
  import addon_utils;addon_utils.enable('cycles');s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=3;c.device='CPU';s.render.use_persistent_data=True;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=1.3
  s.render.film_transparent=True;s.view_settings.view_transform='Standard'
  w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;g=w.node_tree.nodes['Background'];g.inputs[0].default_value=(.62,.74,1,1);g.inputs[1].default_value=.7
  def sun(e,col,x,z,a):
    d=bpy.data.lights.new('s','SUN');d.energy=e;d.color=col;d.angle=a;o=bpy.data.objects.new('s',d);s.collection.objects.link(o);o.rotation_euler=(math.radians(x),0,math.radians(z))
  sun(3.7,(1,.9,.72),50,-42,.12);sun(1.1,(1,.85,.65),70,150,.3)
  d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);s.collection.objects.link(o);s.camera=o;d.type='ORTHO';d.ortho_scale=max(W,H)/pxm
  e=math.radians(EL);cx,cy=(W/2-foot[0])/pxm,(foot[1]-H/2)/pxm  # отместване в равнината на кадъра
  up=mathutils.Vector((0,math.sin(e),math.cos(e)));fw=mathutils.Vector((0,math.cos(e),-math.sin(e)));o.location=mathutils.Vector((cx,0,0))+up*cy-fw*20;o.rotation_euler=(math.radians(90-EL),0,0)
  s.render.resolution_x=W;s.render.resolution_y=H;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
def yaw(d,n=8):
  """посока на екрана d (0=надясно, по часовника) -> завъртане на модела, който гледа към -Y (към нас)"""
  a=2*math.pi*d/n;x,y=math.cos(a),math.sin(a)/math.sin(math.radians(EL));return math.degrees(math.atan2(-y,x))+90
def shot(f):
  s=bpy.context.scene;s.render.filepath=f;bpy.ops.render.render(write_still=True);return Image.open(f).convert('RGBA')
