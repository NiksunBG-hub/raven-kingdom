# части: 0 тяло, 1..n крака, последна ръка/оръжие. Координати 0..10 от ширината/височината.
import cv2,numpy as np,json
P={
'sword':dict(hem=[(0,6.6),(2,7.0),(3,7.15),(4.2,7.3),(4.3,7.8),(5.8,7.75),(6,7.0),(6.5,6.9),(8.3,6.65),(9.2,7.15),(10,7.4)],lap=.3,split=[[(5.7,5),(5.7,10)]],piv=[(3.6,6.2),(7.1,5.9)],
  arm=[(0,4.6),(1.1,3.3),(2.75,3.3),(2.5,4.9),(2.4,5.05),(4.6,5.55),(6.95,6.55),(6.95,6.98),(5.9,6.88),(3.6,6.4),(2.0,5.9),(1.6,6.4),(0,5.7)],ap=(2.0,3.6),fill=2.55,over=.5),
'esword':dict(hem=[(0,6.9),(1.5,6.7),(2,6.9),(3.8,7.2),(4,7.7),(6,7.4),(6.6,7.45),(7.4,7.55),(8.6,7.55),(10,7.5)],lap=.25,split=[[(5.4,5),(5.4,10)]],piv=[(3.2,6.3),(7.2,6.6)],
  arm=[(0,0),(3.2,0),(3.2,1.2),(2.05,3.0),(2.9,3.15),(2.9,4.3),(1.2,4.15),(.8,5),(0,5)],ap=(2.9,3.6),over=.45),
'archer':dict(hem=[(0,6.9),(.6,7.3),(1.8,7.5),(4,7.7),(5.9,7.4),(7,7.4),(10,7.4)],split=[[(3.8,5),(3.8,10)]],piv=[(2.2,6.6),(5.0,6.6)],
  arm=[(5.5,0),(10,0),(10,7.4),(6.4,7.4),(6.3,6.6),(6.2,4.6),(6.2,2.9),(5.5,1)],ap=(6.1,3.6),over=.5,back=1),
'earcher':dict(hem=[(0,7.25),(3.6,7.2),(3.8,6.95),(4.2,7.1),(5.6,7.3),(7,7.5),(7.6,7.7),(8.2,7.2),(10,7.1)],split=[[(6.4,5),(6.4,10)]],piv=[(5,6.4),(8,6.4)],
  arm=[(0,0),(4.5,0),(4.3,1.2),(3.9,2.9),(3.9,4.4),(3.5,7.2),(0,7.2)],ap=(4.1,3.5),over=.5,back=1),
'knight':dict(hem=[(0,6.9),(1.2,7.0),(1.6,7.3),(2.2,7.85),(3.4,8.0),(4,7.6),(5,8.2),(5.8,8.1),(6.4,7.3),(7.5,6.55),(8.2,6.4),(10,6.4)],split=[[(2.8,5),(2.8,10)],[(5,5),(5,10)],[(7.0,6),(7.2,6.9),(8.3,9),(8.6,10)]],piv=[(2.0,6.6),(3.6,7),(6.4,6.6),(7.5,6.2)],
  arm=[(5.2,2.45),(10,1.6),(10,2.2),(5.2,3.15)],ap=(5,2.9),over=.2),
'eknight':dict(hem=[(0,6.1),(1.6,6.1),(2.2,6.5),(3.8,6.6),(4.8,7.0),(5.5,7.15),(6.2,7.0),(7.2,6.85),(7.6,8.9),(10,9.6)],split=[[(2.3,5),(2.2,6.2),(1.6,9),(1.5,10)],[(4,5),(4,10)],[(6.3,5),(6.2,7),(5.5,9.5),(5.4,10)]],piv=[(2,5.8),(3,6.1),(5.9,6.5),(7,6.4)],
  arm=[(0,.6),(3.4,1.6),(3.4,2.45),(2.4,2.4),(0,1.3)],ap=(3.7,2.1),over=.3),
'w_wood':dict(hem=[(0,7),(2,7.2),(4,7.85),(6,7.3),(8,6.9),(10,6.9)],split=[[(5.5,5),(5.5,10)]],piv=[(2.8,6.6),(7.5,6.4)]),
'w_food':dict(hem=[(0,8.2),(2.6,8.4),(4,8.85),(6,8.95),(8,8.6),(10,8.6)],split=[[(4.5,5),(4.5,10)]],piv=[(2.6,6.6),(6.4,6.6)]),
'w_mine':dict(hem=[(0,6.9),(1,6.7),(3,6.5),(5,6.65),(7,6.3),(7.6,6.4),(8,8.5),(10,9)],split=[[(4.2,5),(4.2,10)]],piv=[(2.2,6),(5.9,6)]),
}
meta={}
for k,p in P.items():
    im=cv2.imread(f'assets/{k}.webp',-1);h,w=im.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(float);Y=Y/h*10;X=X/w*10
    soft=lambda m:cv2.GaussianBlur(m.astype(np.float32),(3,3),0)
    def poly(pts):
        m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array([[x*w/10,y*h/10] for x,y in pts],np.int32)],1);return m.astype(bool)
    arm=None;base=im.copy()
    if 'arm' in p:
        m=poly(p['arm']);am=m.copy()
        if p.get('over'):
            r=np.hypot((X-p['ap'][0])*w/h,Y-p['ap'][1]);am|=(r<p['over']*1.6)
        arm=im.copy();arm[...,3]=(im[...,3]*soft(am)).astype(np.uint8)
        if 'fill' in p:
            hole=m&(X>p['fill'])&(im[...,3]>0);src=base[...,:3].copy();src[im[...,3]<200]=0
            mk=cv2.dilate(hole.astype(np.uint8),np.ones((5,5)));mk[im[...,3]<200]=0
            fil=cv2.inpaint(src,mk,5,cv2.INPAINT_TELEA);base[...,:3]=np.where(mk[...,None]>0,fil,base[...,:3]);out=m&~hole
        else: out=m
        base[...,3]=(base[...,3]*(1-soft(out))).astype(np.uint8)
    hem=np.interp(X[0],[a for a,_ in p['hem']],[b for _,b in p['hem']])[None,:]
    below=Y>hem
    body=base.copy();body[...,3]=(base[...,3]*soft(~below)).astype(np.uint8)
    legs=[];cut=[np.interp(Y,[b for _,b in s],[a for a,_ in s]) for s in p['split']]
    for i in range(len(cut)+1):
        m=(Y>hem-p.get('lap',.75))
        if i:m&=X>=cut[i-1]
        if i<len(cut):m&=X<cut[i]
        L=base.copy();L[...,3]=(base[...,3]*soft(m)).astype(np.uint8);legs.append(L)
    parts=[body]+legs+([arm] if arm is not None else [])
    cv2.imwrite(f'assets/p_{k}.webp',np.hstack(parts),[cv2.IMWRITE_WEBP_QUALITY,86])
    meta[k]=dict(w=w,h=h,piv=[[x/10,y/10] for x,y in p['piv']],arm=[p['ap'][0]/10,p['ap'][1]/10] if arm is not None else None,back=p.get('back',0))
open('/tmp/parts_raw.js','w').write('// Подвижни части на войниците: създава се от parts.py\nwindow.PARTS='+json.dumps(meta)+';\n')
