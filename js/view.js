// Рисуване на бойното поле върху canvas.
(function(){
const cv=document.getElementById('cv'),cx0=cv.getContext('2d',{alpha:false});let cx=cx0;const V=window.View={cam:{x:640,y:430,z:1},img:{},sel:new Set,open:null,mode:null,t:0,top:60,bot:150};
let ww=D.W,wh=D.H;V.world=(w,h)=>{ww=w;wh=h};
let lim=2,vig,W=0,H=0,dpr=1,maps=[],P=[],FX=[],DEC=[],ST=[],mips={},tm=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=(a,b)=>a+Math.random()*(b-a);
const names='mill_b blades castle house mill sawmill barracks tower etower mine smith fort m_w m_s m_a m_k m_h map i_wood i_food i_stone i_gold i_hammer i_swords i_scroll i_map i_raven i_crown i_chest i_wolf i_helmet i_bow i_horse i_wall'.split(' ');
V.load=cb=>{let n=0;return Promise.all(names.map(k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{V.img[k]=i;cb(++n/names.length);ok()};i.onerror=()=>no(new Error(k));i.src='assets/'+k+'.webp'}))).then(()=>{
 const tint=[['#ffdca0',.16],['#9fc4ff',.34],['#7a2b3a',.34]];for(const[c,a]of tint){const m=mk(D.W,D.H),g=m.getContext('2d');g.drawImage(V.img.map,0,0);g.globalCompositeOperation=c==='#ffdca0'?'soft-light':'multiply';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,D.W,D.H);maps.push(m)}
 V.img.mill=V.img.mill_b;for(const k in FLAGS){const im=V.img[k],c=mk(im.width,im.height),g=c.getContext('2d');FL[k]=im;g.drawImage(im,0,0);for(const f of FLAGS[k])g.clearRect(f[0]*im.width/10,f[1]*im.height/10,(f[2]-f[0])*im.width/10,(f[3]-f[1])*im.height/10);V.img[k]=c}})};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function spr(k,h){const im=V.img[k],s=h*V.cam.z*dpr;let q=1;while(im.height*q*.5>=s&&q>.13)q*=.5;if(q===1)return im;const id=k+q;if(mips[id])return mips[id];const src=q===.5?im:spr2(k,q*2),c=mk(Math.max(1,im.width*q|0),Math.max(1,im.height*q|0)),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return mips[id]=c}
function spr2(k,q){const id=k+q;if(q===1)return V.img[k];if(mips[id])return mips[id];const im=V.img[k],c=mk(im.width*q|0,im.height*q|0),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(spr2(k,q*2),0,0,c.width,c.height);return mips[id]=c}
V.size=()=>{W=innerWidth;H=innerHeight;dpr=Math.min(lim,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;V.clamp()};
V.cap=n=>{if(dpr>n){dpr=n;cv.width=W*dpr;cv.height=H*dpr}lim=n};
V.minZ=()=>Math.max(W/ww,(H-V.top-V.bot)/wh,ww>D.W?.4:0);
V.clamp=()=>{const c=V.cam,mn=V.minZ();c.z=Math.max(mn,Math.min(Math.max(1.7,mn),c.z));const hw=W/2/c.z;c.x=Math.max(hw,Math.min(ww-hw,c.x));const t=V.top/c.z,b=V.bot/c.z,hh=H/2/c.z;const lo=hh-t,hi=wh-hh+b;c.y=lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,c.y))};
V.toW=(x,y)=>[(x-W/2)/V.cam.z+V.cam.x,(y-H/2)/V.cam.z+V.cam.y];V.toS=(x,y)=>[(x-V.cam.x)*V.cam.z+W/2,(y-V.cam.y)*V.cam.z+H/2];
V.zoom=(f,x,y)=>{const a=V.toW(x,y);V.cam.z*=f;V.clamp();const b=V.toW(x,y);V.cam.x+=a[0]-b[0];V.cam.y+=a[1]-b[1];V.clamp()};
V.reset=()=>{P=[];FX=[];DEC=[];ST=[];DB=[];FA=[];V.cheer=0;shot=null;VS.clear();V.sel.clear();V.open=null;V.mode=null};
const BH={castle:215,fort:222,house:112,mill:134,sawmill:112,barracks:122,mine:118,smith:122,tower:134,etower:134};V.BH=BH;
const VS=new Map;V.a=1;
// ефекти
const puff=(x,y,n,c,sp=22,l=.8,r=5)=>{for(let i=0;i<n&&P.length<420;i++)P.push({x:x+R(-8,8),y:y+R(-5,5),vx:R(-sp,sp),vy:R(-sp,sp*.2),l:R(l*.5,l),L:l,c,r:R(r*.5,r)})};
const text=(x,y,t,c,s=18)=>FX.push({k:'t',x,y,t,c,s,l:1.5,L:1.5});
V.text=text;
V.mark=(x,y,atk)=>FX.push({k:'m',x,y,c:atk?'255,96,76':'255,224,140',l:.8,L:.8});
V.event=(S,e)=>{const s={play:k=>k==='wave'||k==='age'||k==='horn'||k==='loot'?Snd.play(k):Snd.play(k,e.x,e.y)};switch(e.k){
 case'hit':puff(e.x,e.y,3,'255,225,150',60,.22,2);s.play('hit');break;case'block':puff(e.x,e.y,8,'255,240,190',95,.25,1.8);s.play('block');break;case'charge':puff(e.x,e.y+18,16,'195,170,130',75,.9,9);puff(e.x,e.y,6,'255,225,150',90,.25,2);FX.push({k:'shake',l:.14,L:.5});s.play('bash');s.play('hit');break;
 case'miss':s.play('miss');ST.push({x:e.x,y:e.y,a:e.a,l:7});if(ST.length>70)ST.shift();puff(e.x,e.y,2,'175,150,110',14,.4,3);break;case'bash':puff(e.x,e.y,4,'190,170,140',34,.5,4);s.play('bash');break;
 case'arrow':puff(e.x,e.y,2,'235,215,180',30,.25,2);s.play('arrow');break;case'bow':s.play('bow');break;
 case'crit':text(e.x,e.y-52,'×2','#ffd35c',22);s.play('crit');break;
 case'die':lose(e,e.s?1:0);puff(e.x,e.y,5,'150,120,90',20,.7,6);s.play('die');break;
 case'build':puff(e.x,e.y+10,14,'205,185,150',40,1,11);s.play('build');break;case'done':puff(e.x,e.y-30,18,'255,220,120',70,.9,4);s.play('done');break;
 case'sell':puff(e.x,e.y,20,'180,160,130',40,1,12);s.play('build');break;
 case'ruin':shatter(e);puff(e.x,e.y-20,46,'120,105,95',70,1.9,20);puff(e.x,e.y-30,24,'255,150,60',90,.9,8);FX.push({k:'shake',l:.5,L:.5});s.play('ruin');break;
 case'loot':{let i=0;for(const r in e.g)text(e.x,e.y-34-20*i++,'+'+e.g[r]+' '+T(D.resN[r]).toLowerCase(),'#ffe7ae',17);puff(e.x,e.y-14,e.jack?36:14,'255,214,100',80,.9,4);s.play('loot');break}
 case'age':puff(e.x,e.y-70,50,'255,220,130',120,1.6,6);s.play('age');break;case'horn':for(const u of S.u)if(!u.s)puff(u.x,u.y-24,2,'255,226,140',20,.8,4);s.play('horn');break;
 case'unit':puff(e.x,e.y,4,'205,185,150',20,.6,5);s.play(e.t==='worker'?'work':'unit');break;case'wave':s.play('wave');break;case'decree':s.play('done');break}};
// знамена: режат се от рисунката и се веят на ленти
const FL={},FLAGS={castle:[[3.09,.9,4.65,1.5],[7.27,.38,9.02,.92]],fort:[[3.24,.45,4.4,1.02],[5.67,.08,7.05,.64],[1.12,2.45,2.35,3.02],[8.62,1.9,9.95,2.45]],barracks:[[2.92,.65,4.6,1.45],[8.12,.25,9.62,1]],tower:[[5.02,.1,8,.82]],etower:[[5.02,.1,8,.82]]};
function flags(k,x,y,w,h){if(!FLAGS[k])return;const im=FL[k],iw=im.width/10,ih=im.height/10,sx=w/10,sy=h/10,n=9;for(const[j,f]of FLAGS[k].entries()){const fw=f[2]-f[0];for(let i=0;i<n;i++){const q=i/n,o=calm?0:Math.sin(tm*6.5-i*.75+j*2+x)*q*h*.014,sq=calm?1:1-.1*q*(1+Math.sin(tm*2.1+j));cx.drawImage(im,(f[0]+fw*q)*iw,f[1]*ih,fw/n*iw+1,(f[3]-f[1])*ih,x+(f[0]+fw*q*sq)*sx,y+f[1]*sy+o,fw/n*sx+.8,(f[3]-f[1])*sy)}}}
function blades(x,y,w,h,run){const im=spr('blades',h*.98),R=h*.4872;cx.save();cx.translate(x+w*.4074,y+h*.2897);cx.rotate(run?tm*.9:0);cx.drawImage(im,-R,-R,R*2,R*2);cx.restore()}
const softs={};function soft(c){if(softs[c])return softs[c];const m=mk(48,48),g=m.getContext('2d'),q=g.createRadialGradient(24,24,0,24,24,24);q.addColorStop(0,'rgba('+c+',1)');q.addColorStop(.45,'rgba('+c+',.6)');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.fillRect(0,0,48,48);return softs[c]=m}
let DB=[],FA=[],BI=[];
function shatter(e){const h=BH[e.b],im=V.img[e.b],w=h*im.width/im.height,N=e.b==='fort'||e.b==='castle'?8:6,x0=e.x-w/2,y0=e.y+h*.3-h;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i+.5)/N-.5,v=j/N;DB.push({k:e.b,sx:i/N,sy:v,n:N,w:w/N,h:h/N,x:x0+(i+.5)*w/N,y:y0+(j+.5)*h/N,vx:u*R(50,150),vy:-R(10,95)*(1-v*.6),r:0,vr:R(-3.5,3.5),d:v*.55+Math.random()*.18,g:e.y+h*.12+R(-.1,.16)*h,l:4.2})}
 for(let i=0;i<5;i++)FX.push({k:'boom',x:e.x+R(-w*.35,w*.35),y:e.y-R(0,h*.5),d:i*.16,l:.5,L:.5})}
function debris(dt){for(const p of DB){if(p.d>0)p.d-=dt;else if(!p.on){p.vy+=430*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>p.g){p.y=p.g;if(p.vy>90){p.vy*=-.28;p.vx*=.5;p.vr*=.5;puff(p.x,p.y,1,'150,135,120',20,.9,9)}else p.on=1}}if(p.d<=0)p.l-=dt;const im=V.img[p.k],sw=im.width/p.n,sh2=im.height/p.n;cx.save();cx.globalAlpha=Math.max(0,Math.min(1,p.l));cx.translate(p.x+(p.d>0&&p.d<.4?R(-1.5,1.5):0),p.y);cx.rotate(p.r);cx.drawImage(im,p.sx*im.width,p.sy*im.height,sw,sh2,-p.w/2,-p.h/2,p.w+.6,p.h+.6);cx.restore()}DB=DB.filter(p=>p.l>0)}
V.fire=(x,y)=>{const c=['255,214,100','120,170,255','255,120,90','255,255,255'][Math.random()*4|0];for(let i=0;i<34;i++){const a=R(0,6.28),v=R(40,130);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:R(.7,1.3),L:1.3,c,r:R(1.4,2.8),gr:70})}};
// камера за кратки моменти: начало, победа, загуба
let shot=null;V.go=(x,y,z,T,from)=>{const c=V.cam;if(from)Object.assign(c,from);shot=calm?(Object.assign(c,{x,y,z}),V.clamp(),null):{a:{...c},b:{x,y,z},t:0,T}};V.stopShot=()=>{if(!shot)return false;Object.assign(V.cam,shot.b);shot=null;V.clamp();return true};
function shotStep(dt){if(!shot)return;shot.t+=dt;const q=ease(shot.t/shot.T),c=V.cam;for(const k of['x','y','z'])c[k]=shot.a[k]+(shot.b[k]-shot.a[k])*q;V.clamp();if(shot.t>=shot.T)shot=null}
function birds(dt){if(calm)return;if(!BI.length||BI[0].x>ww+200||BI[0].x<-260){const f=Math.random()<.5?1:-1,y=R(120,wh-240);BI=Array.from({length:3+Math.random()*4|0},(_,i)=>({x:f>0?-60-i*26-R(0,10):ww+60+i*26+R(0,10),y:y+(i%2?1:-1)*i*9,f,o:R(0,6),v:R(48,54)}))}for(const b of BI){b.x+=b.f*b.v*dt;b.y+=Math.sin(tm*.7)*4*dt;const w=Math.sin(tm*8+b.o)*(Math.sin(tm*.9+b.o)>.2?1:.25);cx.fillStyle='rgba(10,10,6,.13)';cx.beginPath();cx.ellipse(b.x+24,b.y+80,7,2.4,0,0,7);cx.fill();cx.strokeStyle='#14161d';cx.lineWidth=2.3;cx.lineCap='round';cx.beginPath();cx.moveTo(b.x-9,b.y-w*6);cx.quadraticCurveTo(b.x-4,b.y-2-w*2,b.x,b.y);cx.quadraticCurveTo(b.x+4,b.y-2-w*2,b.x+9,b.y-w*6);cx.stroke();cx.fillStyle='#14161d';cx.beginPath();cx.ellipse(b.x+b.f*1.5,b.y,4,1.8,0,0,7);cx.fill()}}
function sh(x,y,r,a=.34){cx.fillStyle='rgba(18,16,10,'+a+')';cx.beginPath();cx.ellipse(x+r*.18,y,r,r*.4,0,0,7);cx.fill()}
function bar(x,y,w,f,s,h=5){cx.fillStyle='#0b1120cc';cx.fillRect(x-w/2-1,y-1,w+2,h+2);cx.fillStyle=s?'#e5483d':f>.5?'#74c05a':f>.25?'#e8bd5a':'#e5483d';cx.fillRect(x-w/2,y,w*Math.max(0,f),h)}
function drawB(b,S){const h=BH[b.k],im=spr(b.k,h),w=h*im.width/im.height,base=b.y+h*.3,castle=b.k==='castle'||b.k==='fort';
 if(V.open===b.id){cx.strokeStyle='#ffe09a';cx.lineWidth=3;cx.beginPath();cx.ellipse(b.x,b.y+h*.12,w*.56,w*.27,0,0,7);cx.stroke()}
 cx.fillStyle='rgba(20,18,8,.3)';cx.beginPath();cx.ellipse(b.x+w*.07,b.y+h*.17,w*.5,w*.2,-.12,0,7);cx.fill();
 const hot=S.t-(b.hit??-9)<.09;const x=b.x-w/2+(hot?R(-1.5,1.5):0),y=base-h;
 if(b.bt>0&&b.lv===1){const f=1-b.bt/b.bT;cx.globalAlpha=.28;cx.drawImage(im,x,y,w,h);cx.globalAlpha=1;const k=.12+.88*f;cx.drawImage(im,0,im.height*(1-k),im.width,im.height*k,x,y+h*(1-k),w,h*k);if(Math.random()<.12)puff(b.x+R(-w/3,w/3),base-h*k,1,'215,195,160',14,.7,6)}
 else{cx.drawImage(im,x,y,w,h);flags(b.k,x,y,w,h);if(b.k==='mill')blades(x,y,w,h,!calm);
  if(!calm&&P.length<260){if((b.k==='house'||b.k==='smith')&&Math.random()<.09)P.push({x:b.x+(b.k==='house'?-w*.33:w*.13),y:y+2,vx:R(4,12),vy:-16,l:2.6,L:2.6,c:'225,225,230',r:5,g:4});
   if(b.k==='smith'&&Math.random()<.1)P.push({x:b.x+w*.2,y:base-h*.3,vx:R(-12,12),vy:R(-40,-15),l:.6,L:.6,c:'255,170,70',r:1.7})}
  if(b.k==='smith'||b.k==='mine'){cx.globalCompositeOperation='lighter';const g=.16+.07*Math.sin(tm*7+b.id);const gx=b.x+(b.k==='smith'?w*.2:-w*.1),gy=base-h*.34;const gr=cx.createRadialGradient(gx,gy,0,gx,gy,34);gr.addColorStop(0,'rgba(255,160,60,'+g*2+')');gr.addColorStop(1,'rgba(255,140,40,0)');cx.fillStyle=gr;cx.fillRect(gx-34,gy-34,68,68);cx.globalCompositeOperation='source-over'}
  const f=b.hp/b.mh;if(f<.55&&Math.random()<(.62-f)*.7){const px=b.x+R(-w*.3,w*.3),py=base-h*R(.25,.8);P.push({x:px,y:py,vx:R(-4,8),vy:R(-46,-22),l:.7,L:.7,c:'255,'+(90+(Math.random()*4|0)*28)+',40',r:R(4,8)});if(Math.random()<.5)P.push({x:px,y:py-10,vx:R(2,12),vy:-30,l:1.8,L:1.8,c:'60,55,55',r:9,g:7})}}
 if(b.lv>1&&!castle&&b.k!=='etower'){for(let i=0;i<b.lv-1;i++){cx.fillStyle='#ffd35c';star(b.x+(i-(b.lv-2)/2)*17,base+7,8)}}
 let yy=y-10;if(b.bt>0){bar(b.x,yy,58,1-b.bt/b.bT,0,6);cx.drawImage(spr('i_hammer',22),b.x-45-9,yy-9,24,24);yy-=12}
 if(b.hp<b.mh-1||castle)bar(b.x,yy,castle?120:58,b.hp/b.mh,b.s,castle?9:6);
 if(b.q.length)bar(b.x,yy-10,46,1-b.q[0].l/b.q[0].T,0,4)}
function arrow(s){cx.strokeStyle='#3a2a18';cx.lineWidth=1.8;cx.beginPath();cx.moveTo(-9,0);cx.lineTo(6,0);cx.stroke();cx.fillStyle=s==null?'#d9d2c0':s?'#d0453b':'#4f78d8';cx.fillRect(-11,-2,5,4);cx.fillStyle='#e6e9ee';cx.beginPath();cx.moveTo(10,0);cx.lineTo(5,-2.6);cx.lineTo(5,2.6);cx.fill()}
function star(x,y,r){cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.strokeStyle='#4b3208';cx.lineWidth=2;cx.stroke();cx.fill()}
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);let gal=0;
// сянка по формата на фигурата, полегнала по земята
const SIL={};function sil(k){if(SIL[k])return SIL[k];const im=V.img[k];if(!im)return null;const h=56,w=Math.max(1,Math.round(h*im.width/im.height)),c=mk(w+8,h+4),g=c.getContext('2d');g.drawImage(im,4,2,w,h);g.globalCompositeOperation='source-in';g.fillStyle='#0b0d08';g.fillRect(0,0,w+8,h+4);return SIL[k]=c}
function cast(k,x,y,h,F=1,a=.3,rot=0){const c=sil(k);if(!c)return;const w=h*c.width/c.height;cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.transform(F,0,-.62,.34,0,0);if(rot)cx.rotate(rot);cx.drawImage(c,-w/2,-h,w,h);cx.restore()}
// Хора и коне: кадри от триизмерни модели, гледани от 8 посоки. js/men.js пази къде е всеки кадър.
const MK={worker:'w',sword:'s',archer:'a',knight:'k',spear:'p',harcher:'j',monk:'m',ram:'r',cata:'c',guard:'g'},MW={worker:30,sword:36,archer:36,knight:62,spear:36,harcher:58,monk:32,ram:70,cata:64,guard:40},MH={worker:46,sword:52,archer:52,knight:72,spear:54,harcher:72,monk:52,ram:56,cata:58,guard:62},ACT={archer:1.12,knight:.48,harcher:1.12,monk:1,ram:1.2,cata:2.2,guard:.8},MT={knight:1,harcher:1},SG={ram:1,cata:1},SCL={p:29.3/MEN.p.px,m:28/MEN.m.px,g:31/MEN.g.px,j:28.5/MEN.j.px,r:23/MEN.r.px,c:23/MEN.c.px,w:27.5/MEN.w.px,s:29.5/MEN.s.px,a:29/MEN.a.px,k:28.5/MEN.k.px},SHT={};
// цветът на дрехите: синьото от рисунката става цвета на играча
const HUE=[null,[1.3,.3,.26],[.36,.95,.42],[1.45,.72,.22]];
function tint(im,p){const c=mk(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const H=HUE[p];for(let y=0;y<im.height;y+=256){const h=Math.min(256,im.height-y),d=g.getImageData(0,y,im.width,h),a=d.data;for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const r=a[i],G=a[i+1],b=a[i+2],m=b-(r>G?r:G);if(m<8||b<r*1.22)continue;const k=Math.min(1,(m-8)/22),l=b*.92+6;a[i]=r+(l*H[0]-r)*k;a[i+1]=G+(l*H[1]-G)*k;a[i+2]=b+(l*H[2]-b)*k}g.putImageData(d,0,y)}return c}
function sheet(m,p,q){const id=m+p+'_'+q;if(SHT[id])return SHT[id];if(q===1)return SHT[id]=p?tint(V.img['m_'+m],p):V.img['m_'+m];if(p)return SHT[id]=tint(sheet(m,0,q),p);const im=sheet(m,0,q*2),c=mk(Math.ceil(im.width/2),Math.ceil(im.height/2)),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,im.width/2,im.height/2);return SHT[id]=c}
function shade(m){const id=m+'sh';if(SHT[id])return SHT[id];const im=sheet(m,0,.5),c=mk(im.width/2|0,im.height/2|0),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,im.width/2,im.height/2);g.globalCompositeOperation='source-in';g.fillStyle='#0b0d08';g.fillRect(0,0,c.width,c.height);return SHT[id]=c}
// приготвя цветовете предварително, за да няма засичане по време на игра
// На телефон с повече от двама играчи чуждите войски ползват по-леки кадри, за да стигне паметта.
let lite=-1;let phone=matchMedia('(pointer:coarse)').matches;V.warm=S=>{const N=new Set;for(const u of S.u)N.add(MK[u.t]+u.p);for(const b of S.b)for(const q of b.q)N.add(MK[q.t]+b.p);for(const k of N){const m=k[0],p=+k[1];if(!V.img['m_'+m])continue;const q=qual(m,p);if(!SHT[m+p+'_'+q]&&p){sheet(m,p,q);return}}};
// новите войници са големи листове: на телефон чуждите цветове са по-леки
const qual=(m,p)=>SCL[m]*V.cam.z*dpr<=.5||lite>=0&&p!==lite||phone&&p!==V.me&&'pmgjrc'.includes(m)?.5:1;
V.prep=(ps,me=0)=>{lite=ps.length>2&&matchMedia('(pointer:coarse)').matches?me:-1;for(const k in SHT)if(!ps.includes(+k[1])&&k[1]>0)delete SHT[k];const q=V.cam.z*dpr*.47<=.5?.5:1;for(const p of ps)if(p)for(const m of'wsak')sheet(m,p,lite<0||p===lite?q:.5)};
function man(m,p,clip,f,d,x,y,al=.3,sc=1){if(!V.img['m_'+m])return;const M=MEN[m],c=M.c[clip],i=(c[0]+d*c[1]+f)*6,r=M.r,s=SCL[m]*sc,sx=r[i],sy=r[i+1],w=r[i+2],h=r[i+3],ox=r[i+4]*s,oy=r[i+5]*s;
 if(al>0){cx.save();cx.globalAlpha*=al;cx.translate(x,y);cx.transform(1,0,-.62,.34,0,0);cx.drawImage(shade(m),sx/4,sy/4,w/4,h/4,ox,oy,w*s,h*s);cx.restore()}
 const q=qual(m,p);cx.drawImage(sheet(m,p,q),sx*q,sy*q,w*q,h*q,x+ox,y+oy,w*s,h*s)}
// завиване: тялото минава през съседните посоки, без прескачане
const SEC=Math.PI/4,TAU=Math.PI*2;
function face(v,a,dt,k=11){if(v.a==null){v.a=a;v.d=Math.round(a/SEC)&7;return v.d}let q=(a-v.a)%TAU;if(q>Math.PI)q-=TAU;if(q<-Math.PI)q+=TAU;const m=k*dt;v.a+=Math.abs(q)<m?q:q>0?m:-m;let e=(v.a-v.d*SEC)%TAU;if(e>Math.PI)e-=TAU;if(e<-Math.PI)e+=TAU;if(Math.abs(e)>SEC*.62)v.d=Math.round(v.a/SEC)&7;return v.d}
function track(u,X,Y,cyc){let v=VS.get(u.id);if(!v)VS.set(u.id,v={x:X,y:Y,p:u.id*1.7,mv:0,dx:0,dy:0});const dx=X-v.x,dy=Y-v.y,dist=Math.min(12,Math.hypot(dx,dy)),dt=V.dt,j=Math.min(1,dt*10);v.seen=tm;v.x=X;v.y=Y;if(dt>0){v.dx+=(dx/dt-v.dx)*j;v.dy+=(dy/dt-v.dy)*j;v.sp=Math.hypot(v.dx,v.dy)}v.sp=v.sp||0;gal=MT[u.t]?ease((v.sp-50)/20):0;v.gl=MT[u.t]?(v.sp>62?1:v.sp<50?0:v.gl||0):0;v.p+=dist/(MT[u.t]?(v.gl?92:50):SG[u.t]?12.6:cyc)*TAU;v.mv+=((u.mv?1:0)-v.mv)*Math.min(1,dt*12);return v}
const loop=(v,n)=>Math.floor((v.p/TAU%1+1)%1*n)%n;
// звук и прах точно когато кракът стъпи и оръжието тръгне
function feel(u,v,X,Y,at){const kn=MT[u.t],sg=SG[u.t],n=Math.floor(v.p/(sg?18.85:kn&&v.gl?2.0944:3.1416));if(n!==v.n){v.n=n;if(v.mv>.6&&V.cam.z>.5){if(kn){Snd.play('hoof',X,Y,.6+.5*gal);if(v.gl)puff(X-Math.cos(v.a||0)*14,Y+R(-2,2),1,'175,150,112',14,.7,6)}else if(sg){puff(X+R(-12,12),Y+2,1,'170,145,108',8,.8,5);if(Math.random()<.5)Snd.play('hoof',X,Y,.35)}else if(Math.random()<.4)Snd.play('step',X,Y)}}if(at>.3&&v.as!==u.as){v.as=u.as;if(u.t==='cata')Snd.play('swing',X,Y);else if(!Rts.U[u.t].rg&&u.t!=='worker'&&u.t!=='monk'&&u.t!=='ram')Snd.play('swing',X,Y)}}
const ring=(X,Y,w,c,l,a=1)=>{cx.strokeStyle=c;cx.globalAlpha=a;cx.lineWidth=l;cx.beginPath();cx.ellipse(X,Y,w*.5,w*.24,0,0,7);cx.stroke();cx.globalAlpha=1};
const lose=(e,p)=>{let d=e.f>0?1:3,b=81;for(const v of VS.values()){const q=(v.x-e.x)**2+(v.y-e.y)**2;if(q<b&&v.d!=null){b=q;d=v.d}}DEC.push({x:e.x,y:e.y,vx:e.vx||0,m:MK[e.t],p,d,l:9,L:9});if(DEC.length>34)DEC.shift()};
function corpse(d,dt){d.l-=dt;const g=d.L-d.l,T=d.m==='k'||d.m==='j'?.8:.95,n=MEN[d.m].c.die[1],f=Math.min(n-1,g/T*n|0);d.x+=(d.vx||0)*dt*Math.max(0,1-g*1.5);if(f>=n-3&&!d.hit){d.hit=1;puff(d.x,d.y,9,'160,135,100',30,.9,8)}return()=>{cx.globalAlpha=Math.min(1,d.l/1.8);man(d.m,d.p,'die',f,d.d,d.x,d.y+2,.3*Math.max(.25,1-g/T));cx.globalAlpha=1}}
function fighter(u,v,X,Y,at,p,lift=0){const m=MK[u.t],c=MEN[m].c,mv=v.mv>.35;let k,f;if(at>=0&&(!mv||at<.55)){k='atk';f=Math.min(c.atk[1]-1,at*c.atk[1]|0)}else if(mv){k=v.gl?'run':'walk';f=loop(v,c[k][1])}else{k='idle';f=Math.floor(tm*2.6+u.id*1.7)%c.idle[1]}
 return[m,p,k,f]}
function drawU(u,S){const X=u.px==null?u.x:u.px+(u.x-u.px)*V.a,Y=u.py==null?u.y:u.py+(u.y-u.py)*V.a,w=MW[u.t],v=track(u,X,Y,54),dt=V.dt;
 const c=u.t==='archer'?1.12:u.t==='knight'?.48:.62,q=(S.t-(u.as??-9)+(V.a-1)/30)/c,at=q>=0&&q<1?q:-1,t=u.tg&&(at>=0||v.mv<.35)?look(u,v,S):null;
 face(v,t?Math.atan2(t.y-Y,t.x-X):v.mv>.35&&v.sp>10?Math.atan2(v.dy,v.dx):v.a??(u.f>0?0:Math.PI),dt);feel(u,v,X,Y,at);
 if(!u.s&&V.sel.has(u.t))ring(X,Y,w*1.1,'#ffe09a',2);sh(X,Y,w*.4,.22);
 const hq=S.t-(u.hit??-9),st=Math.max(0,1-hq/.3)**2*3,ch=V.cheer&&!u.s?Math.abs(Math.sin(tm*5.5+u.id*1.3))*7:0,A=fighter(u,v,X,Y,at,u.s?1:0),x=X-Math.cos(v.a)*st,y=Y+2-Math.sin(v.a)*st-ch;
 man(...A,v.d,x,y);if(hq<.09){cx.globalCompositeOperation='lighter';cx.globalAlpha=.35;man(...A,v.d,x,y,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 if(S.horn>0&&!u.s&&Math.random()<.04)P.push({x:X+R(-10,10),y:Y-10,vx:0,vy:-26,l:.8,L:.8,c:'255,220,120',r:2.4});
 if(u.mv&&Math.random()<(u.t==='knight'?(v.gl?.4:.1):.03))puff(X-Math.cos(v.a)*(u.t==='knight'?16:4),Y,1,'190,165,120',9,u.t==='knight'?.9:.6,u.t==='knight'?7:4);
 if(u.hp<u.mh-.5)bar(X,Y-MH[u.t]-6,24,u.hp/u.mh,u.s,3)}
// към кого или към какво гледа (помни се, за да не се търси всеки кадър)
function look(u,v,S){if(v.tg!==u.tg||!v.to){v.tg=u.tg;v.to=S.u.find(q=>q.id===u.tg)||S.b.find(q=>q.id===u.tg)||null}return v.to}
function drawW(b,i,S){const c=D.castle,r={sawmill:'wood',mill:'food',mine:'gold'}[b.k],L=Math.hypot(c.x-b.x,c.y-b.y),T=L/26*2,t=((S.t+i*T/2+b.id*3)%T)/T,out=t>.5,f=out?2-2*t:2*t,a=.2,x=b.x+(c.x-b.x)*(a+f*.55)+(i?8:-8),y=b.y+34+(c.y+30-b.y-34)*(a+f*.55);
 return{y,d(){const u={id:'w'+b.id+'_'+i,t:'worker',mv:1},v=track(u,x,y,out?46:44);if(isNaN(v.p))v.p=i*2;const s=out?-1:1;face(v,Math.atan2((c.y-4-b.y)*s,(c.x-b.x)*s),V.dt,7);sh(x,y,11,.22);const k=out?'walk':'c_'+r;man('w',0,k,loop(v,MEN.w.c[k][1]),v.d,x,y+2)}}}
const cl=[0,1,2,3].map(i=>({x:i*480,y:100+i*190,r:230+i*30}));
V.draw=(S,dt,idle)=>{tm+=dt;V.t=tm;V.dt=dt;shotStep(dt);if(VS.size>150)for(const[k,v]of VS)if(tm-v.seen>2)VS.delete(k);const c=V.cam,area=S?S.lvl>11?S.lvl%3:D.prov[S.lvl].a:0;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#151d14';cx.fillRect(0,0,W,H);
 let sx=0,sy=0;for(const f of FX)if(f.k==='shake'&&!calm){sx=R(-5,5)*f.l;sy=R(-5,5)*f.l}
 const z=c.z*dpr;cx.setTransform(z,0,0,z,(W/2-c.x*c.z+sx)*dpr,(H/2-c.y*c.z+sy)*dpr);cx.imageSmoothingQuality='high';
 cx.drawImage(maps[area],0,0);
 if(!calm&&P.length<300&&Math.random()<.5){const q=Math.random();P.push({x:170+q*70+R(-22,22)-Math.max(0,.45-q)*60,y:80+q*780,vx:R(-4,8),vy:R(14,34),l:.7,L:.7,c:'235,248,255',r:R(1,2.4)})}
 if(S){
  // места за строеж
  D.slots.forEach((p,i)=>{if(Sim.at(S,i))return;const pul=.5+.5*Math.sin(tm*3+i),on=V.open==='s'+i;cx.setLineDash([9,7]);cx.lineWidth=on?4:2.5;cx.strokeStyle='rgba(255,231,174,'+(on?1:.55+.3*pul)+')';cx.fillStyle='rgba(30,24,10,.3)';cx.beginPath();cx.ellipse(p[0],p[1]+8,46,25,0,0,7);cx.fill();cx.stroke();cx.setLineDash([]);cx.globalAlpha=.75+.25*pul;cx.drawImage(spr('i_hammer',36),p[0]-18,p[1]-13,36,37);cx.globalAlpha=1});
  for(const d of DEC)corpse(d,dt)();DEC=DEC.filter(d=>d.l>0);
  for(const q of ST){q.l-=dt;cx.save();cx.globalAlpha=Math.min(1,q.l);cx.translate(q.x,q.y);cx.rotate(Math.cos(q.a)>0?.95:2.2);arrow();cx.restore()}ST=ST.filter(q=>q.l>0);
  for(const z of S.zones){cx.strokeStyle='rgba(255,110,80,.8)';cx.fillStyle='rgba(255,80,50,.13)';cx.lineWidth=3;cx.beginPath();cx.ellipse(z.x,z.y,95,68,0,0,7);cx.fill();cx.stroke()}
  const L=[];for(const b of S.b){L.push({y:b.y+BH[b.k]*.2,d(){drawB(b,S)}});if((b.k==='sawmill'||b.k==='mill'||b.k==='mine')&&(b.bt<=0||b.lv>1)){for(let i=0;i<Math.min(2,b.lv);i++)L.push(drawW(b,i,S))}}
  for(const u of S.u)L.push({y:u.y,d(){drawU(u,S)}});
  for(const q of S.ch)L.push({y:q.y,d(){const b=Math.abs(Math.sin(tm*3+q.id))*5,a=q.l<5?.5+.5*Math.sin(tm*12):1;cx.globalCompositeOperation='lighter';const g=cx.createRadialGradient(q.x,q.y-14,0,q.x,q.y-14,48);g.addColorStop(0,'rgba(255,205,90,.55)');g.addColorStop(1,'rgba(255,190,60,0)');cx.fillStyle=g;cx.fillRect(q.x-48,q.y-62,96,96);cx.globalCompositeOperation='source-over';cx.globalAlpha=a;sh(q.x,q.y,20);const im=spr('i_chest',42);cx.drawImage(im,q.x-22,q.y-38-b,44,42);cx.globalAlpha=1}});
  L.sort((a,b)=>a.y-b.y);for(const o of L)o.d();if(DB.length)debris(dt);
  for(const p of S.pr){if(!p.T)continue;const f=Math.min(1,Math.max(0,(p.t+(V.a-1)/30)/p.T)),x=p.x0+(p.x1-p.x0)*f,g=p.y0+(p.y1-p.y0)*f,z=p.z0+(p.z1-p.z0)*f+4*p.h*f*(1-f);const vx=p.x1-p.x0,vy=(p.y1-p.y0)-(p.z1-p.z0)-4*p.h*(1-2*f);cx.fillStyle='rgba(10,8,4,.28)';cx.beginPath();cx.ellipse(x,g,6,2,0,0,7);cx.fill();cx.save();cx.translate(x,g-z);cx.rotate(Math.atan2(vy,vx));arrow(p.s);cx.restore()}
  for(const z of S.zones)if(z.l>.45){z.sp=(z.sp||0)+dt*46;while(z.sp>1){z.sp--;const a=R(0,6.28),r=Math.sqrt(Math.random());FA.push({x:z.x+Math.cos(a)*r*90,y:z.y+Math.sin(a)*r*62,h:R(300,380)})}}
  for(const f of FA){f.h-=640*dt;const x=f.x-f.h*.3,y=f.y-f.h;if(f.h<=0){ST.push({x:f.x,y:f.y,a:0,l:4});if(ST.length>70)ST.shift();puff(f.x,f.y,3,'255,160,60',45,.45,5);continue}cx.globalCompositeOperation='lighter';cx.strokeStyle='rgba(255,140,40,.4)';cx.lineWidth=3.5;cx.beginPath();cx.moveTo(x-11,y-36);cx.lineTo(x,y);cx.stroke();cx.drawImage(soft('255,170,70'),x-9,y-9,18,18);cx.globalCompositeOperation='source-over';cx.save();cx.translate(x,y);cx.rotate(1.28);arrow();cx.restore()}FA=FA.filter(f=>f.h>0);
 }
 for(const p of P){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.vy+=p.gr*dt;if(p.g)p.r+=p.g*dt;const a=Math.max(0,p.l/p.L);if(p.r>3.2){const q=p.r*2.1;cx.globalAlpha=a*.55;cx.drawImage(soft(p.c),p.x-q,p.y-q,q*2,q*2);cx.globalAlpha=1}else{cx.fillStyle='rgba('+p.c+','+(a*.8)+')';cx.fillRect(p.x-p.r*.8,p.y-p.r*.8,p.r*1.6,p.r*1.6)}}P=P.filter(p=>p.l>0);
 // сенки от облаци
 for(const q of cl){if(!calm)q.x+=dt*9;if(q.x>ww+300)q.x=-300;cx.globalAlpha=.2;cx.drawImage(soft('10,18,30'),q.x-q.r,q.y-q.r,q.r*2,q.r*2);cx.globalAlpha=1}
 birds(dt);
 for(const f of FX){if(f.d>0){f.d-=dt;if(f.d<=0){puff(f.x,f.y,16,'255,170,70',95,.6,9);puff(f.x,f.y,10,'90,80,76',45,1.6,17)}continue}f.l-=dt;if(f.k==='boom'){const q=60*(1.3-f.l/f.L);cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.max(0,f.l/f.L);cx.drawImage(soft('255,190,90'),f.x-q,f.y-q,q*2,q*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';continue}const a=Math.max(0,f.l/f.L);if(f.k==='m'){cx.strokeStyle='rgba('+f.c+','+a+')';cx.lineWidth=4;const r=14+26*(1-a);cx.beginPath();cx.ellipse(f.x,f.y,r,r*.55,0,0,7);cx.stroke()}else if(f.k==='t'){cx.font='800 '+f.s+'px "Alegreya Sans",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(20,14,4,'+a+')';cx.globalAlpha=Math.min(1,a*2);const y=f.y-(1-a)*30;cx.strokeText(f.t,f.x,y);cx.fillStyle=f.c;cx.fillText(f.t,f.x,y);cx.globalAlpha=1}}FX=FX.filter(f=>f.l>0);
 // време
 cx.setTransform(dpr,0,0,dpr,0,0);
 if(!calm&&(area===1||area===2)){const n=area===1?70:34;cx.fillStyle=area===1?'rgba(255,255,255,.75)':'rgba(255,150,70,.7)';for(let i=0;i<n;i++){const s=1+(i%4)*.5,x=((i*197+tm*(14+i%5*7)-c.x*.4*s)%(W+20)+W+20)%(W+20)-10,y=((i*131+(area===1?1:-1)*tm*(32+i%7*8)-c.y*.4*s)%(H+20)+H+20)%(H+20)-10;cx.fillRect(x,y,s*1.4,s*1.4)}}
 if(S&&S.fate==='fog'){for(let i=0;i<3;i++){const x=((i*600+tm*16)%(W+900))-450,g=cx.createRadialGradient(x,H*(.3+.2*i),30,x,H*(.3+.2*i),430);g.addColorStop(0,'rgba(215,225,235,.3)');g.addColorStop(1,'rgba(215,225,235,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}}
 if(S&&S.fate==='moon'){cx.fillStyle='rgba(90,0,18,.16)';cx.fillRect(0,0,W,H)}
 if(!vig){vig=mk(256,256);const v=vig.getContext('2d'),g=v.createRadialGradient(128,128,96,128,128,184);g.addColorStop(0,'rgba(6,10,20,0)');g.addColorStop(1,'rgba(6,10,20,.42)');v.fillStyle=g;v.fillRect(0,0,256,256)}cx.drawImage(vig,0,0,W,H)};
// сцена за началния екран
V.scene=dt=>{V.cam.z=Math.max(V.minZ(),H/760,.75);V.cam.x=760+Math.sin(tm*.05)*20;V.cam.y=430;V.clamp();V.draw(null,dt);const k=Math.min(H*.42,W*.62),by=H*.7;const put=(n,x,y,h,f=1)=>{const im=V.img[n],w=h*im.width/im.height;cx.save();cx.fillStyle='rgba(12,12,6,.4)';cx.beginPath();cx.ellipse(x,y-h*.03,w*.42,w*.12,0,0,7);cx.fill();cx.translate(x,y);cx.scale(f,1);cx.drawImage(im,-w/2,-h,w,h);flags(n,-w/2,-h,w,h);cx.restore()},hero=(n,x,y,h)=>{const m=MEN.h,c=m.c[n],i=(c[0]+Math.floor(tm*4+x)%c[1])*6,r=m.r,s=h/c[2],w=r[i+2],H=r[i+3];sh(x,y,h*.24);cx.drawImage(V.img.m_h,r[i],r[i+1],w,H,x+r[i+4]*s,y+r[i+5]*s,w*s,H*s)};
 const m=W/2,b=Math.sin(tm*1.6)*2;put('castle',m,by,k*1.05);hero('a',m-k*.72,by+k*.05,k*.4);hero('w',m+k*.98,by-k*.01,k*.33);hero('s',m-k*.42,by+k*.13,k*.42);hero('k',m+k*.55,by+k*.13,k*.55);
 cx.fillStyle='#ffd98a55';for(let i=0;i<22;i++){const x=(i*173+tm*12)%W,y=(H-(i*97+tm*22)%H);cx.beginPath();cx.arc(x,y,1.6,0,7);cx.fill()}};
V.mini=(S,m)=>{const g=m.getContext('2d'),k=m.width/D.W;g.drawImage(maps[S.lvl>11?S.lvl%3:D.prov[S.lvl].a],0,0,m.width,m.height);for(const b of S.b){g.fillStyle=b.s?'#ff4d3d':'#5f92ff';const r=b.k==='castle'||b.k==='fort'?11:6;g.fillRect(b.x*k-r,b.y*k-r,r*2,r*2);g.strokeStyle='#000a';g.strokeRect(b.x*k-r,b.y*k-r,r*2,r*2)}for(const u of S.u){g.fillStyle=u.s?'#ff7a68':'#a9c6ff';g.beginPath();g.arc(u.x*k,u.y*k,4,0,7);g.fill()}g.fillStyle='#ffd35c';for(const c of S.ch){g.beginPath();g.arc(c.x*k,c.y*k,6,0,7);g.fill()}
 const a=V.toW(0,V.top),b=V.toW(W,H-V.bot);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(a[0]*k,a[1]*k,(b[0]-a[0])*k,(b[1]-a[1])*k)};
// --- свободна игра: голяма карта, до 4 цвята, мъгла
const RN='ground gold stone wheat t0 t1 t2 t3 t4 t5 r_barracks r_house '+['g','y'].map(c=>['castle','barracks','tower','house'].map(k=>c+'_'+k).join(' ')).join(' ');
V.COL=['#5f92ff','#ff5a48','#4fd06a','#ff9d33'];const COLD=['#29468c','#8b1f1c','#1f6b35','#a35a10'];
let rready=null;V.loadR=()=>rready||(rready=Promise.all(RN.split(' ').map(k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{V.img[k]=i;ok()};i.onerror=()=>{rready=null;no(new Error(k))};i.src='assets/r/'+k+'.webp'}))).then(()=>{for(const k of['r_barracks','g_barracks','y_barracks','g_castle','y_castle','g_tower','y_tower'])if(!FL[k]){FLAGS[k]=FLAGS[k.slice(2)];const im=V.img[k],c=mk(im.width,im.height),g=c.getContext('2d');FL[k]=im;g.drawImage(im,0,0);for(const f of FLAGS[k])g.clearRect(f[0]*im.width/10,f[1]*im.height/10,(f[2]-f[0])*im.width/10,(f[3]-f[1])*im.height/10);V.img[k]=c}}));
const B3=['stable','market','monastery','siege','bastion','raven'];
// новите войници и сгради идват отделно, докато играта вече върви
let xr=null;V.loadX=()=>xr||(xr=Promise.all([...B3.map(k=>[k,'assets/'+k]),...'pmgjrc'.split('').map(m=>['m_'+m,'assets/m_'+m])].map(([k,u])=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{V.img[k]=i;if(MEN.B[k]){RBH[k]&&(BH[k]=RBH[k]);flagCut(k,i)}ok()};i.onerror=()=>{xr=null;no(new Error(k))};i.src=u+'.webp'}))));
const flagCut=(k,im)=>{if(k.length<3||!B3.includes(k.split('#')[0]))return;const F=MEN.B[k.split('#')[0]].f;if(!F.length)return;FLAGS[k]=F;const c=mk(im.width,im.height),g=c.getContext('2d');FL[k]=im;g.drawImage(im,0,0);for(const f of F)g.clearRect(f[0]*im.width/10,f[1]*im.height/10,(f[2]-f[0])*im.width/10,(f[3]-f[1])*im.height/10);V.img[k]=c};
const PIC={};V.pic=(k,p)=>{const key=bkey(k,p);if(!B3.includes(k))return'assets/'+(/_/.test(key)?'r/':'')+key+'.webp';if(!p)return'assets/'+k+'.webp';if(PIC[key])return PIC[key];if(!V.img[key])return'assets/'+k+'.webp';const im=FL[key]||V.img[key],c=mk(Math.round(150*im.width/im.height),150);c.getContext('2d').drawImage(im,0,0,c.width,150);return PIC[key]=c.toDataURL()};
const bkey=(k,p)=>B3.includes(k)?p&&V.img[k]?tb(k,p):k:p===0?k:p===1?({castle:'fort',tower:'etower',barracks:'r_barracks',house:'r_house'}[k]||k):(k==='castle'||k==='tower'||k==='barracks'||k==='house')?'gy'[p-2]+'_'+k:k;V.bkey=bkey;
const RBH={stable:112,market:104,monastery:146,siege:116,bastion:172,raven:190,castle:205,house:104,mill:128,sawmill:106,barracks:118,mine:112,smith:114,tower:130};V.RBH=RBH;
function tb(k,p){const id=k+'#'+p;if(!V.img[id]){const im=tint(FL[k]||V.img[k],p);V.img[id]=im;BH[id]=RBH[k];flagCut(id,im)}return id}
const TH=[104,88,126,84,92,84];
// мъгла: вижда се около своите; веднъж видяното остава по-тъмно
const FC=48;let FW=50,FH=34;let FT=[],fg=null,fcv=null,seen=null,vis=null,shown=null,fogT=0,known=new Set,stumps=[];V.me=0;V.ids=new Set;V.ghost=null;V.box=null;V.nofog=false;
V.resetR=old=>{V.world(Rts.W,Rts.H);const nw=Math.ceil(ww/FC),nh=Math.ceil(wh/FC);if(nw!==FW||nh!==FH){FW=nw;FH=nh;fcv=null}mbg=null;seen=new Uint8Array(FW*FH);if(old)for(let i=0;i<FW*FH;i++)seen[i]=old.charCodeAt(i)===49?1:0;vis=new Uint8Array(FW*FH);shown=new Float32Array(FW*FH).fill(1);fogT=0;known=new Set;stumps=[];FT=[];V.ids.clear();V.ghost=V.box=null;if(!fcv){fcv=mk(FW,FH);fg=fcv.getContext('2d')}};
V.seenAt=(x,y)=>V.nofog||!!seen[Math.max(0,Math.min(FH-1,y/FC|0))*FW+Math.max(0,Math.min(FW-1,x/FC|0))];V.seenStr=()=>seen?Array.from(seen).join(''):'';
const canSee=(x,y)=>V.nofog||!!vis[Math.max(0,Math.min(FH-1,y/FC|0))*FW+Math.max(0,Math.min(FW-1,x/FC|0))];V.canSee=canSee;V.known=b=>V.nofog||known.has(b.id);
function fogStep(S,dt){if((fogT-=dt)<=0){fogT=.25;vis.fill(0);const T=S.P[V.me].team,all=S.over||S.P[V.me].out;const see=(x,y,r)=>{const q=r/FC,cx=x/FC-.5,cy=y/FC-.5;for(let j=Math.max(0,cy-q|0);j<=Math.min(FH-1,cy+q+1);j++)for(let i=Math.max(0,cx-q|0);i<=Math.min(FW-1,cx+q+1);i++)if((i-cx)**2+(j-cy)**2<q*q){vis[j*FW+i]=1;seen[j*FW+i]=1}};
  if(all||S.b.some(b=>b.k==='raven'&&b.bt<=0&&S.P[b.p].team===T)){vis.fill(1);seen.fill(1)}else{for(const u of S.u)if(S.P[u.p].team===T)see(u.x,u.y,u.t==='worker'?230:290);for(const b of S.b)if(S.P[b.p].team===T)see(b.x,b.y,b.k==='castle'?480:b.k==='bastion'?440:b.k==='tower'?380:300)}
  for(const b of S.b)if(canSee(b.x,b.y))known.add(b.id)}
 const im=fg.createImageData(FW,FH),q=Math.min(1,dt*4);for(let i=0;i<FW*FH;i++){const a=V.nofog||vis[i]?0:seen[i]?.42:.97;shown[i]+=(a-shown[i])*q;im.data[i*4]=9;im.data[i*4+1]=13;im.data[i*4+2]=24;im.data[i*4+3]=shown[i]*255}fg.putImageData(im,0,0)}
V.eventR=(S,e)=>{if(e.k==='build'||e.k==='unit'||e.k==='age'||e.k==='up'||e.k==='done'||e.k==='raid'||e.k==='out'){if(e.k==='raid'||e.k==='out'||e.k==='up')return;if(e.p!==V.me){if(canSee(e.x,e.y)&&e.k!=='unit')puff(e.x,e.y-20,12,'255,220,130',60,.9,5);return}return V.event(S,e)}
 if(e.k==='gone'){if(e.n==='tree'){stumps.push([e.x,e.y]);if(stumps.length>160)stumps.shift();if(canSee(e.x,e.y)){FT.push({x:e.x,y:e.y,id:e.id,d:e.id%3?1:-1,t:0});if(FT.length>14)FT.shift();Snd.play('fell',e.x,e.y)}}else if(canSee(e.x,e.y))puff(e.x,e.y-14,9,'150,140,110',34,.8,7);return}
 if(!canSee(e.x,e.y))return;const s=V.toS(e.x,e.y);const far=s[0]<-160||s[1]<-160||s[0]>W+160||s[1]>H+160;if(far&&e.k!=='ruin')return;
 if(e.k==='die'){lose(e,e.p);puff(e.x,e.y,5,'150,120,90',20,.7,6);Snd.play('die');return}
 if(e.k==='rock'){puff(e.x,e.y-4,22,'165,145,115',85,.9,10);puff(e.x,e.y-8,8,'210,200,185',110,.5,3);FX.push({k:'shake',l:.18,L:.5});Snd.play('bash',e.x,e.y,1);return}
 if(e.k==='heal'){for(let i=0;i<7;i++)P.push({x:e.x+R(-11,11),y:e.y-R(4,34),vx:R(-4,4),vy:R(-26,-12),l:R(.6,1.1),L:1.1,c:i&1?'190,255,170':'255,240,170',r:R(1.4,2.6)});return}
 if(e.k==='miss')e.a=e.dx>0?0:3;
 if(e.k==='ruin'){const q=e.b;BH[bkey(q,e.p)]=RBH[q];e.b=bkey(q,e.p);if(e.b==='mill')e.b='mill'}
 V.event(S,e)};
function pennant(x,y,p){cx.strokeStyle='#4a3620';cx.lineWidth=2.6;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-34);cx.stroke();cx.fillStyle=COLD[p];cx.beginPath();cx.moveTo(x,y-34);const o=calm?0:Math.sin(tm*6+x)*2.4;cx.quadraticCurveTo(x+11,y-37+o,x+22,y-30+o);cx.quadraticCurveTo(x+11,y-24-o,x,y-19);cx.fill();cx.fillStyle=V.COL[p];cx.fillRect(x,y-33,5,12)}
const CSZ=[0,.84,.92,1,1.03,1.06];
function side(b,S,w,base,back,h){const a=S.P[b.p].age;if(a<4||b.bt>0)return;const k=bkey('tower',b.p),im=spr(k,130);for(const q of back?(a>4?[-1,1]:[]):[-1,1]){const H=(back?150:122),W=H*im.width/im.height,x=b.x+q*w*(back?.4:.5)-W/2,y=base-(back?h*.36:q>0?h*.1:h*.02)-H;if(!back){cx.fillStyle='rgba(20,18,8,.3)';cx.beginPath();cx.ellipse(x+W*.56,y+H*.96,W*.6,W*.24,0,0,7);cx.fill()}cx.drawImage(im,x,y,W,H);flags(k,x,y,W,H)}}
function drawRB(b,S){const h=RBH[b.k]*(b.k==='castle'?CSZ[S.P[b.p].age]||1:1),key=bkey(b.k,b.p),im=spr(key,h),w=h*im.width/im.height,base=b.y+h*.3,castle=b.k==='castle',x=b.x-w/2+(S.t-(b.hit??-9)<.09?R(-1.5,1.5):0),y=base-h;
 if(V.open===b.id){cx.strokeStyle='#ffe09a';cx.lineWidth=3;cx.beginPath();cx.ellipse(b.x,b.y+h*.12,w*.56,w*.27,0,0,7);cx.stroke()}
 cx.fillStyle='rgba(20,18,8,.32)';cx.beginPath();cx.ellipse(b.x+w*.07,b.y+h*.17,w*.5,w*.2,-.12,0,7);cx.fill();
 if(b.bt>0){const f=1-b.bt/b.bT,k=.1+.9*f;cx.globalAlpha=.3;cx.drawImage(im,x,y,w,h);cx.globalAlpha=1;cx.drawImage(im,0,im.height*(1-k),im.width,im.height*k,x,y+h*(1-k),w,h*k);scaffold(b.x,base-2,w*.86,h,f);if(b.wk>=0&&Math.random()<.1)puff(b.x+R(-w/3,w/3),base-h*k,1,'215,195,160',14,.7,6)}
 else{if(castle)side(b,S,w,base,1,h);cx.drawImage(im,x,y,w,h);flags(key,x,y,w,h);if(castle)side(b,S,w,base,0,h);if(b.k==='raven')for(let i=0;i<3;i++){const a=tm*(.7+i*.13)+i*2.1+b.id,X=b.x+Math.cos(a)*(46+i*12),Y=y+26+Math.sin(a)*15+i*7,f=calm?0:Math.sin(tm*9+i*2)*5;cx.strokeStyle='#101118';cx.lineWidth=2.4;cx.lineCap='round';cx.beginPath();cx.moveTo(X-8,Y-f);cx.quadraticCurveTo(X-3,Y-2,X,Y);cx.quadraticCurveTo(X+3,Y-2,X+8,Y-f);cx.stroke()}if(b.k==='mill')blades(x,y,w,h,!calm);if(!FLAGS[key]&&b.k!=='castle'&&b.k!=='tower'&&b.k!=='barracks')pennant(b.x-w*.42,base-4,b.p);
  if(!calm&&P.length<200&&(b.k==='house'||b.k==='smith')&&Math.random()<.06)P.push({x:b.x+(b.k==='house'?-w*.33:w*.13),y:y+2,vx:R(4,12),vy:-16,l:2.6,L:2.6,c:'225,225,230',r:5,g:4});
  if(b.k==='smith'&&!calm&&canSee(b.x,b.y)){const q=AN.get(b.id)||tm+1;if(tm>=q){Snd.play('anvil',b.x,b.y);for(let i=0;i<7;i++)P.push({x:b.x+w*.2,y:base-h*.3,vx:R(-34,34),vy:R(-60,-20),l:.5,L:.5,c:'255,190,90',r:1.5,gr:160});AN.set(b.id,tm+(Math.random()<.3?R(2.5,5):R(.75,1)))}else AN.set(b.id,q)}
  if(b.k==='smith'||b.k==='mine'){const g=.4+.15*Math.sin(tm*7+b.id),gx=b.x+(b.k==='smith'?w*.2:-w*.1),gy=base-h*.34;cx.globalCompositeOperation='lighter';cx.globalAlpha=g;cx.drawImage(soft('255,140,40'),gx-26,gy-26,52,52);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  const f=b.hp/b.mh;if(f<.55&&P.length<330&&Math.random()<(.62-f)*.6){const px=b.x+R(-w*.3,w*.3),py=base-h*R(.25,.8);P.push({x:px,y:py,vx:R(-4,8),vy:R(-46,-22),l:.7,L:.7,c:'255,'+(90+(Math.random()*4|0)*28)+',40',r:R(4,8)});if(Math.random()<.5)P.push({x:px,y:py-10,vx:R(2,12),vy:-30,l:1.8,L:1.8,c:'60,55,55',r:9,g:7})}}
 let yy=y-10;const foe=S.P[b.p].team!==S.P[V.me].team;if(b.bt>0){bar(b.x,yy,58,1-b.bt/b.bT,0,6);cx.drawImage(spr('i_hammer',22),b.x-54,yy-9,24,24);yy-=12}
 else if(b.hp<b.mh-1||castle)bar(b.x,yy,castle?120:58,b.hp/b.mh,foe,castle?9:6);
 if(castle&&S.P[b.p].name){cx.font='800 17px "Alegreya Sans",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#0b1120cc';const nm=S.P[b.p].name+'  '+['','I','II','III','IV','V'][S.P[b.p].age];cx.strokeText(nm,b.x,yy-6);cx.fillStyle=V.COL[b.p];cx.fillText(nm,b.x,yy-6);yy-=22}
 if(b.q.length&&b.p===V.me)bar(b.x,yy-10,46,1-b.q[0].l/b.q[0].T,0,4)}
// отсечено дърво: накланя се, пада все по-бързо, удря земята, отскача леко и избледнява
function fallen(f,dt){f.t+=dt;const i=f.id%11<8?f.id%3:3+f.id%3,h=TH[i]*(.86+(f.id*37%29)/100),im=spr('t'+i,h),w=h*im.width/im.height,T=.95,q=Math.min(1,f.t/T),a=q**2.7*1.47-(f.t>T?Math.sin(Math.min(1,(f.t-T)/.28)*Math.PI)*.06:0)+(f.t<.3?Math.sin(f.t*40)*.012:0);if(q>=1&&!f.hit){f.hit=1;for(let j=0;j<6;j++)puff(f.x+f.d*h*(.25+j*.13),f.y+R(-6,4),3,i>2?'190,120,60':'92,112,74',34,1.1,8);FX.push({k:'shake',l:.12,L:.5})}
 cast('t'+i,f.x,f.y+2,h*(1-.7*q*q),f.id&1?-1:1,.27*Math.max(0,1-Math.max(0,f.t-1.6)/1.4));cx.save();cx.globalAlpha=Math.max(0,1-Math.max(0,f.t-1.9)/1.3);cx.translate(f.x,f.y+2);cx.rotate(f.d*a);cx.scale(f.id&1?-1:1,1);cx.drawImage(im,-w/2,-h,w,h);cx.restore();if(f.t>3.2)f.done=1}
// скеле около строежа
function scaffold(x,y,w,h,f){const top=y-h*(.22+.72*f),n=4;cx.strokeStyle='#5d4528';cx.lineCap='round';cx.lineWidth=2.6;cx.beginPath();for(let i=0;i<=n;i++){const q=x-w*.5+w*i/n,b=y-Math.abs(i/n-.5)*h*.16;cx.moveTo(q,b);cx.lineTo(q,Math.min(b-10,top-6))}cx.stroke();cx.strokeStyle='#8a6a3e';cx.lineWidth=2.2;cx.beginPath();for(let k=0,l=y-h*.2;l>top;l-=h*.24,k++){cx.moveTo(x-w*.53,l);cx.lineTo(x+w*.53,l);cx.moveTo(x+(k%2?-1:1)*w*.5,l);cx.lineTo(x+(k%2?-1:1)*w*.25,l+h*.2)}cx.stroke()}
const AN=new Map;
// работникът е винаги същият човек; сменят се само сечивото и товарът
function job(u,v,S){const j=u.j;if(!j)return null;const id=j.n||j.b||j.f;if(v.jb!==id){v.jb=id;v.jt=(j.n?S.n.find(q=>q.id===j.n):S.b.find(q=>q.id===id))||null}return v.jt}
function drawRU(u,S){const wk=u.t==='worker',w=MW[u.t],/* малко встрани, за да не стоят един върху друг */X=(u.px==null?u.x:u.px+(u.x-u.px)*V.a)+(wk?(u.id*7%19)-9:0),Y=(u.py==null?u.y:u.py+(u.y-u.py)*V.a)+(wk?(u.id*11%9)-4:0),foe=S.P[u.p].team!==S.P[V.me].team,load=wk&&u.c>=1&&u.ck&&!(u.j&&u.j.f),v=track(u,X,Y,wk?(load?50:58):54),dt=V.dt,mv=v.mv>.35;
 const c=ACT[u.t]||.62,q=(S.t-(u.as??-9)+(V.a-1)/30)/c;let at=q>=0&&q<1?q:-1,A,to=null;
 if(wk){const C=MEN.w.c;let k,f;if(u.wk&&!u.mv){const farm=u.wk===1&&u.ck==='food',T=farm?2.7:1.15;at=((tm+u.id*.37)%T)/T;k=u.wk===2?'build':farm?'farm':u.ck==='wood'?'chop':'mine';f=at*C[k][1]|0;to=farm&&!(u.j&&u.j.n)?{x:X+(u.j&&u.j.i&1?-10:10),y:Y+8}:job(u,v,S);
   if(!farm){if(at>.46&&at<.7){if(!v.hw){v.hw=1;if(canSee(X,Y)){const e=v.a||0;puff(X+Math.cos(e)*17,Y-14+Math.sin(e)*9,u.ck==='wood'?4:3,u.wk===2||u.ck==='wood'?'206,176,124':'212,208,198',46,.45,2);Snd.play(u.wk===2?'build':u.ck==='wood'?'chop':'pick',X,Y,.9)}}}else v.hw=0}at=-1}
  else if(at>=0&&!mv){k='build';f=(.1+at*.8)*C.build[1]|0;to=look(u,v,S)}
  else if(mv){k=load?'c_'+u.ck:'walk';f=loop(v,C[k][1])}
  else{k='idle';f=Math.floor(tm*2.6+u.id*1.7)%C.idle[1]}
  A=['w',u.p,k,f]}
 else{if(u.t==='monk'){if(at>=0||!mv&&u.hl)to=S.u.find(q=>q.id===u.hl)||null}else if(u.tg&&(at>=0||!mv))to=look(u,v,S);A=fighter(u,v,X,Y,at,u.p)}
 face(v,to?Math.atan2(to.y-Y,to.x-X):mv&&v.sp>10?Math.atan2(v.dy,v.dx):v.a??(u.f>0?1:3)*SEC,dt,SG[u.t]?3.2:11);feel(u,v,X,Y,wk?-1:at);
 if(V.ids.has(u.id))ring(X,Y,w*1.15,'#ffe9ae',2.4);else ring(X,Y,w,V.COL[u.p],1.6,.55);sh(X,Y,w*.4,.2);
 const hq=S.t-(u.hit??-9),st=Math.max(0,1-hq/.3)**2*3,x=X-Math.cos(v.a)*st,y=Y+2-Math.sin(v.a)*st;man(...A,v.d,x,y);if(hq<.09){cx.globalCompositeOperation='lighter';cx.globalAlpha=.35;man(...A,v.d,x,y,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 if(MT[u.t]&&u.mv&&Math.random()<(v.gl?.35:.08))puff(X-Math.cos(v.a)*16,Y,1,'190,165,120',9,.9,7);
 if(u.hp<u.mh-.5)bar(X,Y-MH[u.t]-6,24,u.hp/u.mh,foe,3)}
V.drawR=(S,dt)=>{tm+=dt;V.t=tm;V.dt=dt;shotStep(dt);if(VS.size>260)for(const[k,v]of VS)if(tm-v.seen>2)VS.delete(k);fogStep(S,dt);const c=V.cam;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#0b1018';cx.fillRect(0,0,W,H);let sx=0,sy=0;for(const f of FX)if(f.k==='shake'&&!calm){sx=R(-5,5)*f.l;sy=R(-5,5)*f.l}
 const z=c.z*dpr;cx.setTransform(z,0,0,z,(W/2-c.x*c.z+sx)*dpr,(H/2-c.y*c.z+sy)*dpr);cx.imageSmoothingQuality='high';
 const x0=c.x-W/2/c.z,x1=c.x+W/2/c.z,y0=c.y-H/2/c.z,y1=c.y+H/2/c.z,on=(x,y,m)=>x>x0-m&&x<x1+m&&y>y0-m*.6&&y<y1+m*1.5;
 ground(cx,x0,y0,x1,y1);
 for(const b of S.b)if(on(b.x,b.y,120)&&(canSee(b.x,b.y)||known.has(b.id))){const q=b.r*(b.k==='castle'?2.1:1.7);cx.globalAlpha=.34;cx.save();cx.translate(b.x,b.y+b.r*.35);cx.scale(1,.55);cx.drawImage(soft('96,72,40'),-q,-q,q*2,q*2);cx.restore();cx.globalAlpha=1}
 for(const[x,y]of stumps)if(on(x,y,20)){cx.fillStyle='#4a3520';cx.beginPath();cx.ellipse(x,y-2,5,4,0,0,7);cx.fill();cx.fillStyle='#b08a56';cx.beginPath();cx.ellipse(x,y-5,4.6,2.6,0,0,7);cx.fill()}
 for(const d of DEC){const f=corpse(d,dt);if(on(d.x,d.y,60))f()}DEC=DEC.filter(d=>d.l>0);
 for(const q of ST){q.l-=dt;if(!on(q.x,q.y,20))continue;cx.save();cx.globalAlpha=Math.min(1,q.l);cx.translate(q.x,q.y);cx.rotate(Math.cos(q.a)>0?.95:2.2);arrow();cx.restore()}ST=ST.filter(q=>q.l>0);
 const pr=S.P[V.me].rally;if(pr&&V.rallyT>0){V.rallyT-=dt;pennant(pr[0],pr[1],V.me)}
 // накъде тръгват новите селяни
 if(V.wrT>0)V.wrT-=dt;for(const b of S.b){if(b.p!==V.me||b.k!=='castle'||!b.wr||b.wr.r||!(V.open===b.id||V.aim===b.id||V.wrT>0))continue;const w=b.wr,x0=b.x,y0=b.y+b.r*.8;cx.lineWidth=3;cx.strokeStyle='rgba(255,226,140,.8)';cx.setLineDash([9,9]);cx.lineDashOffset=calm?0:-tm*30;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(w.x,w.y);cx.stroke();cx.setLineDash([]);ring(w.x,w.y,50,'#ffe9ae',2.4);pennant(w.x,w.y,V.me)}
 // накъде вървят избраните
 if(V.ids.size){cx.lineWidth=2;cx.setLineDash([5,8]);cx.lineDashOffset=calm?0:-tm*26;for(const u of S.u){if(!V.ids.has(u.id)||u.wk||(u.j&&!u.tg))continue;const t=u.tg?S.u.find(q=>q.id===u.tg)||S.b.find(q=>q.id===u.tg):null,x=t?t.x:u.ox,y=t?t.y:u.oy;if(Math.hypot(x-u.x,y-u.y)<46)continue;cx.strokeStyle=t?'rgba(255,110,90,.55)':'rgba(255,236,180,.5)';cx.beginPath();cx.moveTo(u.x,u.y);cx.lineTo(x,y);cx.stroke();cx.fillStyle=cx.strokeStyle;cx.beginPath();cx.ellipse(x,y,5,3,0,0,7);cx.fill()}cx.setLineDash([])}
 const L=[];for(const n of S.n){if(!on(n.x,n.y,70)||!(V.nofog||seen[(n.y/FC|0)*FW+(n.x/FC|0)]))continue;L.push([n.y+(n.k==='wheat'?-30:n.k==='tree'?0:14),1,n])}
 for(const b of S.b)if(on(b.x,b.y,130)&&(known.has(b.id)||V.nofog))L.push([b.y+RBH[b.k]*.2-(b.k==='mill'?14:0),2,b]);for(const u of S.u)if(on(u.x,u.y,50)&&(canSee(u.x,u.y)||S.P[u.p].team===S.P[V.me].team))L.push([u.y,3,u]);
 for(const f of FT)if(on(f.x,f.y,140))L.push([f.y,4,f]);
 L.sort((a,b)=>a[0]-b[0]);for(const[,t,o]of L){if(t===4)fallen(o,dt);else if(t===2)drawRB(o,S);else if(t===3)drawRU(o,S);else if(o.k==='tree'){const i=o.id%11<8?o.id%3:3+o.id%3,h=TH[i]*(.86+(o.id*37%29)/100),im=spr('t'+i,h),w=h*im.width/im.height;sh(o.x,o.y,w*.3,.24);cast('t'+i,o.x,o.y+2,h*.95,o.id&1?-1:1,.27);const cut=o.a<o.a0&&o.a!==o.va;o.va=o.a;const s=calm?0:cut?Math.sin(tm*30)*.02:Math.sin(tm*1.1+o.x*.02)*.012;cx.save();cx.translate(o.x,o.y+4);cx.transform(o.id&1?-1:1,0,s*4,1,0,0);cx.drawImage(im,-w/2,-h,w,h);cx.restore()}
  else{const h=o.k==='wheat'?86:74*(.72+.28*Math.sqrt(o.a/o.a0)),im=spr(o.k,h),w=h*im.width/im.height;if(o.k!=='wheat')sh(o.x,o.y+16,w*.48,.35);cx.globalAlpha=o.k==='wheat'?.45+.55*Math.min(1,o.a/o.a0*1.5):1;cx.drawImage(im,o.x-w/2,o.y+26-h,w,h);cx.globalAlpha=1;if(o.k==='gold'&&!calm&&Math.random()<.03)P.push({x:o.x+R(-w*.3,w*.3),y:o.y-R(0,h*.5),vx:0,vy:-8,l:.6,L:.6,c:'255,236,150',r:2.2})}}
 FT=FT.filter(f=>!f.done);if(DB.length)debris(dt);
 for(const p of S.pr){if(!on(p.x1,p.y1,200)||!(canSee(p.x1,p.y1)||canSee(p.x0,p.y0)))continue;const f=Math.min(1,Math.max(0,(p.t+(V.a-1)/30)/p.T)),x=p.x0+(p.x1-p.x0)*f,g=p.y0+(p.y1-p.y0)*f,z=p.z0+(p.z1-p.z0)*f+4*p.h*f*(1-f),vx=p.x1-p.x0,vy=(p.y1-p.y0)-(p.z1-p.z0)-4*p.h*(1-2*f);cx.fillStyle='rgba(10,8,4,.28)';cx.beginPath();cx.ellipse(x,g,p.r?9:6,p.r?3.4:2,0,0,7);cx.fill();if(p.r){if(Math.random()<.5)puff(x,g-z,1,'150,140,125',6,.5,4);cx.save();cx.translate(x,g-z);cx.rotate(p.t*7);cx.fillStyle='#4c4943';cx.beginPath();for(let i=0;i<7;i++){const a=i*.898,q=6.6+(i*37%5)*.45;cx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}cx.fill();cx.fillStyle='#a29c90';cx.beginPath();cx.ellipse(-1.4,-1.8,4.2,3.4,.5,0,7);cx.fill();cx.restore();continue}cx.save();cx.translate(x,g-z);cx.rotate(Math.atan2(vy,vx)+(calm?0:Math.sin(p.t*70+p.x0)*.05*Math.max(0,1-f*1.6)));cx.strokeStyle='rgba(255,255,255,.2)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(-28,0);cx.lineTo(-11,0);cx.stroke();arrow(S.P[p.p].team===S.P[V.me].team?0:1);cx.restore()}
 for(const p of P){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.vy+=p.gr*dt;if(p.g)p.r+=p.g*dt;if(!on(p.x,p.y,30))continue;const a=Math.max(0,p.l/p.L);if(p.r>3.2){const q=p.r*2.1;cx.globalAlpha=a*.55;cx.drawImage(soft(p.c),p.x-q,p.y-q,q*2,q*2);cx.globalAlpha=1}else{cx.fillStyle='rgba('+p.c+','+(a*.8)+')';cx.fillRect(p.x-p.r*.8,p.y-p.r*.8,p.r*1.6,p.r*1.6)}}P=P.filter(p=>p.l>0);
 for(const q of cl){if(!calm)q.x+=dt*9;if(q.x>ww+300)q.x=-300;cx.globalAlpha=.2;cx.drawImage(soft('10,18,30'),q.x-q.r,q.y*1.7-q.r,q.r*2,q.r*2);cx.globalAlpha=1}birds(dt);
 if(!V.nofog){cx.imageSmoothingEnabled=true;cx.drawImage(fcv,0,0,FW*FC,FH*FC)}
 const g=V.ghost;if(g){const h=RBH[g.k],im=spr(bkey(g.k,V.me),h),w=h*im.width/im.height,B=Rts.B[g.k];cx.fillStyle=g.ok?'rgba(110,220,110,.3)':'rgba(240,70,50,.34)';cx.strokeStyle=g.ok?'#a7f0a0':'#ff7a68';cx.lineWidth=3;cx.beginPath();cx.ellipse(g.x,g.y+6,B.r+14,(B.r+14)*.7,0,0,7);cx.fill();cx.stroke();cx.globalAlpha=.8;cx.drawImage(im,g.x-w/2,g.y+h*.3-h,w,h);cx.globalAlpha=1;if(g.k==='tower'||g.k==='bastion'){const q=g.k==='tower'?225:280;cx.setLineDash([8,8]);cx.beginPath();cx.ellipse(g.x,g.y,q,q,0,0,7);cx.stroke();cx.setLineDash([])}}
 for(const f of FX){if(f.d>0){f.d-=dt;if(f.d<=0){puff(f.x,f.y,16,'255,170,70',95,.6,9);puff(f.x,f.y,10,'90,80,76',45,1.6,17)}continue}f.l-=dt;const a=Math.max(0,f.l/f.L);if(f.k==='boom'){const q=60*(1.3-a);cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.drawImage(soft('255,190,90'),f.x-q,f.y-q,q*2,q*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}else if(f.k==='m'){cx.strokeStyle='rgba('+f.c+','+a+')';cx.lineWidth=4;const r=14+26*(1-a);cx.beginPath();cx.ellipse(f.x,f.y,r,r*.55,0,0,7);cx.stroke()}else if(f.k==='t'){cx.font='800 '+f.s+'px "Alegreya Sans",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(20,14,4,'+a+')';cx.globalAlpha=Math.min(1,a*2);const y=f.y-(1-a)*30;cx.strokeText(f.t,f.x,y);cx.fillStyle=f.c;cx.fillText(f.t,f.x,y);cx.globalAlpha=1}}FX=FX.filter(f=>f.l>0);
 cx.setTransform(dpr,0,0,dpr,0,0);if(V.box){const b=V.box;cx.strokeStyle='#ffe9ae';cx.fillStyle='rgba(255,231,174,.12)';cx.lineWidth=2;cx.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);cx.strokeRect(b[0],b[1],b[2]-b[0],b[3]-b[1])}
 if(!vig){vig=mk(256,256);const v=vig.getContext('2d'),g=v.createRadialGradient(128,128,96,128,128,184);g.addColorStop(0,'rgba(6,10,20,0)');g.addColorStop(1,'rgba(6,10,20,.42)');v.fillStyle=g;v.fillRect(0,0,256,256)}cx.drawImage(vig,0,0,W,H)};
// земята: малката карта е цялата рисунка; големите повтарят средата ѝ огледално и пак имат гора по края
const EG=100,ES=170;let gst=null;
function tileG(c,im,sx0,sy0,A,B,x0,y0,x1,y1){for(let j=Math.floor(y0/B);j*B<y1;j++)for(let i=Math.floor(x0/A);i*A<x1;i++){const X=Math.floor(Math.max(x0,i*A)),Y=Math.floor(Math.max(y0,j*B)),w=Math.ceil(Math.min(x1,(i+1)*A))-X,h=Math.ceil(Math.min(y1,(j+1)*B))-Y;if(w<=0||h<=0)continue;const fx=i&1,fy=j&1,sx=sx0+(fx?A-(X-i*A)-w:X-i*A),sy=sy0+(fy?B-(Y-j*B)-h:Y-j*B);if(!fx&&!fy){c.drawImage(im,sx,sy,w,h,X,Y,w,h);continue}c.save();c.translate(fx?2*X+w:0,fy?2*Y+h:0);c.scale(fx?-1:1,fy?-1:1);c.drawImage(im,sx,sy,w,h,X,Y,w,h);c.restore()}}
function ground(c,x0,y0,x1,y1){const im=V.img.ground,A=im.width,B=im.height;x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(ww,x1+1);y1=Math.min(wh,y1+1);if(ww<=A)return tileG(c,im,0,0,A,B,x0,y0,x1,y1);
 const a=A-2*EG,b=B-2*EG;tileG(c,im,EG,EG,a,b,x0,y0,x1,y1);
 if(!gst){const cut=(sx,sy,w,h,gx,gy)=>{const m=mk(w,h),g=m.getContext('2d');g.drawImage(im,sx,sy,w,h,0,0,w,h);const q=g.createLinearGradient(gx<0?ES:0,gy<0?ES:0,gx>0?ES:0,gy>0?ES:0);q.addColorStop(0,'#000');q.addColorStop(.6,'#000');q.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=q;g.fillRect(0,0,w,h);return m};gst=[cut(EG,0,a,ES,0,1),cut(EG,B-ES,a,ES,0,-1),cut(0,EG,ES,b,1,0),cut(A-ES,EG,ES,b,-1,0)]}
 const st=(m,ox,oy,X0,Y0,X1,Y1)=>{if(X1<=X0||Y1<=Y0)return;c.save();c.translate(ox,oy);tileG(c,m,0,0,m.width,m.height,X0-ox,Y0-oy,X1-ox,Y1-oy);c.restore()};
 if(y0<ES)st(gst[0],0,0,x0,y0,x1,Math.min(y1,ES));if(y1>wh-ES)st(gst[1],0,wh-ES,x0,Math.max(y0,wh-ES),x1,y1);if(x0<ES)st(gst[2],0,0,x0,y0,Math.min(x1,ES),y1);if(x1>ww-ES)st(gst[3],ww-ES,0,Math.max(x0,ww-ES),y0,x1,y1)}
let mbg=null;V.miniR=(S,m)=>{const g=m.getContext('2d'),k=m.width/ww;if(!mbg){mbg=mk(m.width,m.height);const q=mbg.getContext('2d');q.imageSmoothingQuality='high';q.scale(k,k);ground(q,0,0,ww,wh)}g.drawImage(mbg,0,0);
 for(const n of S.n){g.fillStyle={tree:'#22391f',gold:'#ffd35c',stone:'#c3c7cd',wheat:'#e9b545'}[n.k];const r=(n.k==='tree'?2.6:4.5)*(ww>4000?.75:1);g.fillRect(n.x*k-r,n.y*k-r,r*2,r*2)}
 if(!V.nofog&&fcv)g.drawImage(fcv,0,0,FW*FC*k,FH*FC*k);
 for(const b of S.b){if(!known.has(b.id)&&!V.nofog)continue;g.fillStyle=V.COL[b.p];const r=b.k==='castle'?10:5;g.fillRect(b.x*k-r,b.y*k-r,r*2,r*2);g.strokeStyle='#000b';g.lineWidth=1.5;g.strokeRect(b.x*k-r,b.y*k-r,r*2,r*2)}for(const u of S.u){if(!canSee(u.x,u.y)&&S.P[u.p].team!==S.P[V.me].team)continue;g.fillStyle=V.COL[u.p];g.fillRect(u.x*k-2.5,u.y*k-2.5,5,5)}
 if(V.ping&&tm-V.ping[2]<4){g.strokeStyle='#ff4d3d';g.lineWidth=3;g.beginPath();g.arc(V.ping[0]*k,V.ping[1]*k,8+((tm*18)%14),0,7);g.stroke()}
 const a=V.toW(0,V.top),b=V.toW(W,H-V.bot);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(a[0]*k,a[1]*k,(b[0]-a[0])*k,(b[1]-a[1])*k)};
// лист с кадри за проверка
V.sheet=(c,m,p=0,k='walk')=>{const o=cx,z=V.cam.z;cx=c.getContext('2d');cx.fillStyle='#6d8259';cx.fillRect(0,0,c.width,c.height);V.cam.z=4;const n=MEN[m].c[k][1];for(let d=0;d<8;d++)for(let f=0;f<n;f++)man(m,p,k,f,d,60+f*100,100+d*110,.3,1.6);V.cam.z=z;cx=o;return c.toDataURL('image/jpeg',.85)};
})();
