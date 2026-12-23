// Звук. Записите са в js/snd-fx.js и js/snd-mus.js (правят се с tools/sound.py). Докато се заредят, звучат простите тонове долу.
(function(){
let ac,out,sg,mg,ag,nb,on={snd:1,mus:1},last={},lv={},FX=null,O=null,MU=null,act=[],warN=0;
const A=window.Snd={on,war:false,quiet:false,
 init(){if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C}catch(e){return}
  out=ac.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;out.attack.value=.004;out.release.value=.18;const vol=ac.createGain();vol.gain.value=1.5;out.connect(vol).connect(ac.destination);
  sg=ac.createGain();mg=ac.createGain();ag=ac.createGain();sg.connect(out);mg.connect(out);ag.connect(out);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.set();load()},
 set(){if(!ac)return;const t=ac.currentTime;sg.gain.setTargetAtTime(on.snd?.85:0,t,.03);ag.gain.setTargetAtTime(on.snd?.3:0,t,.2);mg.gain.setTargetAtTime(on.mus?.42:0,t,.2)},
 hush(h){if(ac)h?ac.suspend():ac.resume()},
 // x,y: място на картата. Чува се от посоката си и по-тихо, колкото е по-далеч от погледа.
 play(k,x,y,g=1){if(!ac||!on.snd||ac.state!=='running')return;const t=ac.currentTime;let pan=0,far=0;
  if(x!=null&&window.View){const W=innerWidth,H=innerHeight,s=View.toS(x,y),dx=s[0]/W-.5,dy=s[1]/H-.5,d=Math.max(Math.abs(dx),Math.abs(dy))-.5;if(d>.9)return;pan=Math.max(-.85,Math.min(.85,dx*1.3));far=Math.max(0,d);g*=Math.min(1,.38+View.cam.z*.55)*(1-far/.9)**1.6}
  const L=O&&O[k];if(!FX||!L){if(!FX&&t-(last[k]||0)>.08){last[k]=t;(F[k]||F.tap)(t)}return}
  const gap=GAP[k]||.03;if(t-(last[k]||0)<gap)return;act=act.filter(a=>a[1]>t);const same=act.reduce((n,a)=>n+(a[0]===k),0);if(same>=(MAX[k]||4)||act.length>26&&!BIG[k])return;last[k]=t;
  let i=Math.random()*L.length|0;if(L.length>1&&i===lv[k])i=(i+1)%L.length;lv[k]=i;const[o,d]=L[i],s=ac.createBufferSource(),q=ac.createGain(),r=PIT[k]===0?1:1+(Math.random()-.5)*(PIT[k]||.13);s.buffer=FX;s.playbackRate.value=r;q.gain.value=g*(VOL[k]||.6)*(.82+Math.random()*.36)*(same?.8:1);let n=s;
  if(far>.05||x!=null&&View.cam.z<.6){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=9000*Math.max(.18,1-far*1.2)*Math.min(1,.5+View.cam.z);n.connect(f);n=f}
  n.connect(q);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;q.connect(p).connect(sg)}else q.connect(sg);s.start(t,o+FX.at,d);act.push([k,t+Math.min(d/r,.9)])}};
const GAP={hit:.045,arrow:.05,bow:.05,bash:.07,die:.09,swing:.06,hoof:.035,step:.05,chop:.05,pick:.05,build:.06,miss:.05,wave:3,ruin:.15,fell:.12,anvil:.3},MAX={hit:6,hoof:7,step:4,chop:4,pick:3,build:3,ruin:3,wave:1,age:1,horn:1,unit:2,tap:2,swing:4,bow:5},BIG={ruin:1,wave:1,age:1,horn:1,win:1,lose:1,tap:1,no:1,done:1};
const VOL={hit:.62,block:.6,bash:.72,swing:.3,bow:.5,arrow:.5,miss:.32,die:.72,hoof:.42,step:.16,chop:.42,pick:.36,build:.5,anvil:.26,fell:.6,ruin:1,unit:.42,work:.4,tap:.5,no:.6,loot:.7,done:.65,horn:.8,wave:.75,age:.85,streak:.7,rain:.8,fire:.45,crit:.8,win:.9,lose:.9},PIT={wave:0,horn:0,age:0,win:0,lose:0,done:0,loot:.04,ruin:.1,hit:.16,hoof:.2,step:.2};
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
const bin=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
// началото се намира по кратък белег: различните браузъри добавят различна тишина отпред
async function dec(b){const B=await new Promise((ok,no)=>{const p=ac.decodeAudioData(bin(b),ok,no);if(p&&p.catch)p.catch(no)}),d=B.getChannelData(0),n=Math.min(d.length,B.sampleRate*.3|0);let m=0,at=0;for(let i=0;i<n;i++)if(d[i]>m){m=d[i];at=i}B.at=at/B.sampleRate+.1003;return B}
let busy=0;async function load(){if(busy)return;busy=1;try{await script('js/snd-fx.js');const f=window.SNDFX;O=f.o;FX=await dec(f.d);window.SNDFX=null}catch(e){O=null}
 try{await script('js/snd-mus.js');const f=window.SNDMUS;MU={};for(const k of['mus','amb','war']){const b=await dec(f[k][1]);MU[k]={b,L:f[k][0],g:ac.createGain(),next:0};MU[k].g.gain.value=k==='war'?0:1;MU[k].g.connect(k==='amb'?ag:mg)}window.SNDMUS=null;setInterval(music,350)}catch(e){MU=null}}
// песните се застъпват с ехото си, а барабаните за бой влизат точно в такт върху тях
function part(k,t){const m=MU[k],s=ac.createBufferSource();s.buffer=m.b;s.connect(m.g);s.start(t,m.b.at,m.b.duration-m.b.at)}
function music(){if(!MU||ac.state!=='running')return;const t=ac.currentTime,m=MU.mus,w=MU.war,a=MU.amb;if(m.next<t-1)m.next=t+.15;if(m.next-t<1.2){part('mus',m.next);part('war',m.next);part('war',m.next+w.L);m.next+=m.L}if(a.next<t-1)a.next=t+.1;if(a.next-t<1.2){part('amb',a.next);a.next+=a.L}
 warN=A.war?Math.min(1,warN+.35):Math.max(0,warN-.05);w.g.gain.setTargetAtTime(warN,t,.35);m.g.gain.setTargetAtTime(1-.45*warN,t,.5)}
// --- прости тонове за първите секунди и ако записите не дойдат
function tone(t,f,d,v,type='triangle',f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sg);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,f,q=1,type='bandpass',f2){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(sg);s.start(t,Math.random()*.5,d+.02)}
const F={tap:t=>tone(t,420,.05,.1,'triangle',300),no:t=>tone(t,190,.14,.15,'triangle',120),hit:t=>noise(t,.06,.2,3800,2),block:t=>noise(t,.07,.2,2600,3),bash:t=>noise(t,.13,.3,420,1),bow:t=>noise(t,.1,.1,1500,2,'bandpass',500),arrow:t=>noise(t,.05,.12,900,2),die:t=>noise(t,.22,.2,300,1,'lowpass',90),swing(){},step(){},hoof(){},miss(){},anvil(){},work(){},chop:t=>noise(t,.045,.12,1000,2),pick:t=>noise(t,.045,.12,1600,2),build:t=>noise(t,.05,.3,1100,3),done:t=>[523,659,784].forEach((f,i)=>tone(t+i*.08,f,.3,.1)),ruin:t=>noise(t,1.1,.6,260,.6,'lowpass',60)};
})();
