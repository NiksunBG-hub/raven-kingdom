import sys;sys.argv=['x','none'];src=open('/root/w/b/full.py').read().split("CL.update(")[0].split("px,(W,H),C=")[0].replace("kind=sys.argv[1]","kind='x'")
exec(src)
px=150;W,H=700,640;FT=(W//2,int(H*.78))
def nth(g,i):
  def f(b):yield list(g(b))[i]
  return f
for n,mk,g,d in (('p',spearman,nth(sp_hold('Idle_Loop',6),0),3),('m',monk,nth(mk_hold('Idle_Loop',12,1),5),3),('g',guard,nth(gd_hold('Idle_Loop',6),0),1),('j',HArcher,nth(ha('Gallop',4,BOWS[3:7],lean=8),1),0),('r',RAM,fr([{}]),1),('c',CAT,fr([{}]),0)):
  reset();palette();b=mk();o=Obj(b);scene(px if n not in 'rc' else 130,W,H,FT,64);o.set(next(iter(g(b)))@rot('z',yaw(d)).T);im=shot('/tmp/h2.png');A=np.array(im);A[A[...,3]<10]=0;im=Image.fromarray(A);im.crop(im.getbbox()).save('/root/w/b/out/u_%s.png'%n);print(n,flush=True)
