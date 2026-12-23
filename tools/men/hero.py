import sys;sys.argv=['x','none'];src=open('/root/w/b/full.py').read().split("px,(W,H),C=")[0].replace("kind=sys.argv[1]","kind='x'")
exec(src)
px=150;W,H=620,560;FT=(W//2,int(H*.78));fr=[];idx={}
def ar_aim(b):yield arch(b,*anim('Bow_Aim_Neutral',.5),1,1)
def one(n,t,ikp=None):
  def g(b):
    R,P=anim(n,t)
    if ikp:R=ik(b,R,P,RH+np.array(ikp))
    yield b.pose(R,P)
  return g
def cut(im):
  A=np.array(im);A[A[...,3]<10]=0;im=Image.fromarray(A);return im,im.getbbox()
for n,mk,g,d,ph,pg,pd in (('w',V('axe'),simple('Idle_Loop',8),3,250,one('TreeChopping_Loop',.98,(0,.2,0)),1),('s',swordsman,simple('Idle_Shield_Loop',8),1,255,one('Sword_Attack_Standing',.22),1),('a',archer,ar_mv('Idle_Loop',8),1,255,ar_aim,1),('k',Rider,kn('Idle',8,'Idle_Shield_Loop',2),3,340,kn('Gallop',1,'Idle_Shield_Loop',12,ht=.35),0)):
  reset();palette();b=mk();reset();palette();o=Obj(b);scene(px,W,H,FT,64);idx[n]=[len(fr),8,ph]
  for v in g(b):
    o.set(v@rot('z',yaw(d)).T);im,bb=cut(shot('/tmp/h.png'));fr.append((im.crop(bb),bb[0]-FT[0],bb[1]-FT[1]))
  o.set(next(iter(pg(b)))@rot('z',yaw(pd)).T);im,bb=cut(shot('/tmp/h.png'));im.crop(bb).save('/root/w/b/out/u_%s.png'%n);print(n,bb,flush=True)
od=sorted(range(len(fr)),key=lambda i:-fr[i][0].height);x=y=h=1;pos={}
for i in od:
  w,hh=fr[i][0].size
  if x+w+2>2048:x=1;y+=h+2;h=0
  pos[i]=(x,y);x+=w+2;h=max(h,hh)
S=Image.new('RGBA',(2048,y+h+1));R=[]
for i,(im,ox,oy) in enumerate(fr):S.paste(im,pos[i]);R.append([*pos[i],*im.size,ox,oy])
S.save('/root/w/b/out/h.png');json.dump({'px':px,'c':idx,'r':[z for q in R for z in q]},open('/root/w/b/out/h.json','w'),separators=(',',':'));print('готово',S.size)
