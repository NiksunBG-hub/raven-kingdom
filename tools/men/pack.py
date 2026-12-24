# листове -> игра: webp + js/men.js + картинки за бутоните в 4 цвята
import json,sys,numpy as np
from PIL import Image
import cv2
def paint(im,k):
  # по-наситени сенки, тъмен ръб и лека четка, за да пасва на рисуваната карта
  a=np.array(im).astype(np.float32);c,al=a[...,:3]/255,a[...,3:]/255
  g=(c@np.array([.3,.59,.11],np.float32))[...,None];c=g+(c-g)*.86;c=np.clip(c,0,1)
  m=cv2.GaussianBlur(al,(0,0),2.2)[...,None];b=cv2.GaussianBlur(c*al,(0,0),2.2)/np.maximum(m,.02);c=c+(c-b)*.75   # местен контраст
  c=np.clip(c,0,1);c=c*c*(3-2*c)*.45+c*.55;c*=.93
  e=cv2.erode((al[...,0]*255).astype(np.uint8),np.ones((3,3),np.uint8));e=cv2.GaussianBlur(e,(0,0),.8).astype(np.float32)[...,None]/255;c*=.62+.38*e
  r=np.random.default_rng(3);n=cv2.GaussianBlur(r.normal(0,1,g.shape[:2]).astype(np.float32),(0,0),1.1)[...,None];c*=1+n*.11
  return Image.fromarray(np.concatenate([np.clip(c,0,1)*255,a[...,3:]],2).round().astype(np.uint8))
O='/root/w/b/out/';D=sys.argv[1]+'/';M={}
for k in 'wsakhpmgjrc':
  paint(Image.open(O+k+'.png'),k).save(D+'assets/m_%s.webp'%k,quality=82,alpha_quality=85,method=6);j=json.load(open(O+k+'.json'));M[k]=j
M['B']={}
for k in ('stable','market','monastery','siege','bastion','raven'):
  im=Image.open('/root/w/b/bld/%s.png'%k);a=np.array(im);a[a[...,3]<10]=0;im=Image.fromarray(a);bb=im.getbbox();R=json.load(open('/root/w/b/bld/%s.json'%k));im=im.crop(bb);W,H=im.size
  M['B'][k]={'f':[[round((r[0]-bb[0]+3)/W*10,2),round(max(0,(r[1]-bb[1]-3)/H*10),2),round(min(10,(r[2]-bb[0]+3)/W*10),2),round((r[3]-bb[1]+3)/H*10,2)] for r in R]}
  n=560 if k in('bastion','raven') else 400;im=paint(im.resize((round(W*n/H),n),Image.LANCZOS),k);im.save(D+'assets/%s.webp'%k,quality=86,method=6);print(k,im.size,M['B'][k])
open(D+'js/men.js','w').write('// Къде е всеки кадър в листовете assets/m_*.webp: x,y,ширина,височина,отместване. Прави се от tools/men/.\nwindow.MEN='+json.dumps(M,separators=(',',':'))+';\n')
HUE=[None,(1.3,.3,.26),(.36,.95,.42),(1.45,.72,.22)]
for k in 'wsakpmgjrc':
  im=paint(Image.open(O+'u_%s.png'%k),k);im=im.crop((0,0,im.width,int(im.height*(1 if k in 'kjrc' else .66))));im=im.resize((round(im.width*200/im.height),200),Image.LANCZOS) if im.height>200 else im
  for p in range(4):
    a=np.array(im).astype(float)
    if p:
      m=a[...,2]-a[...,:2].max(-1);q=((m>=8)&(a[...,2]>=a[...,0]*1.22))*np.minimum(1,(m-8)/22);l=a[...,2]*.92+6
      for c in range(3):a[...,c]+=(l*HUE[p][c]-a[...,c])*q
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save(D+'assets/u_%s%d.webp'%(k,p),quality=88,method=6)
