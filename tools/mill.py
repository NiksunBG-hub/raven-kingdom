# отделя перките от мелницата, за да се въртят
import cv2,numpy as np
im=cv2.imread('assets/mill.webp',-1);h,w=im.shape[:2];P=lambda q:np.array([[x*w/10,y*h/10] for x,y in q],np.int32)
def poly(*qs):
    m=np.zeros((h,w),np.uint8)
    for q in qs: cv2.fillPoly(m,[P(q)],1)
    return m>0
bl=poly([(1.15,1.05),(2.45,.5),(4.15,2.6),(3.75,3.05)],[(4.05,2.5),(5.75,-.1),(6.65,.75),(4.55,2.95)],[(4.2,3.2),(4.8,2.95),(6.55,4.55),(5.95,5.5)],[(3.4,3.05),(3.95,3.35),(2.05,5.75),(1.05,4.9)],[(3.6,2.5),(4.5,2.45),(4.6,3.3),(3.7,3.4)])
sil=poly([(.75,2.95),(2.0,1.95),(3.4,1.6),(4.1,2.3),(4.25,3.3),(4.7,6.2),(1.3,6.2),(1.55,3.4)])
f=lambda m:cv2.GaussianBlur(m.astype(np.float32),(3,3),0)
b=im.copy();b[...,3]=(im[...,3]*f(bl)).astype(np.uint8)
hx,hy=int(4.08*w/10),int(2.92*h/10);R=190;o=np.zeros((2*R,2*R,4),np.uint8)
for y in range(2*R):
    Y=y-R+hy
    if 0<=Y<h:
        x0=max(0,R-hx);x1=min(2*R,R+w-hx);o[y,x0:x1]=b[Y,x0-R+hx:x1-R+hx]
cv2.imwrite('assets/blades.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86])
t=im.copy();hole=cv2.dilate((bl).astype(np.uint8),np.ones((5,5)))>0
src=t[...,:3].copy();mk=((hole)|(im[...,3]<200)).astype(np.uint8);src[mk>0]=0
fil=cv2.inpaint(src,mk,7,cv2.INPAINT_TELEA)
q=hole&sil;t[q,:3]=fil[q];n=np.random.default_rng(1).normal(0,7,(h,w,1));t[q,:3]=np.clip(t[q,:3]+n[q],0,255)
a=np.where(hole,f(sil)*255,im[...,3]);t[...,3]=a.astype(np.uint8)
cv2.imwrite('assets/mill_b.webp',t,[cv2.IMWRITE_WEBP_QUALITY,86]);print(w,h,hx/w,hy/h,R/h)
