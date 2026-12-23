// Звук без файлове: всичко се синтезира в браузъра.
(function(){
let ac,mg,sg,nb,timer,on={snd:1,mus:1},last={},stp=0;
const A=window.Snd={on,
 init(){if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C}catch(e){return}
  sg=ac.createGain();mg=ac.createGain();const cp=ac.createDynamicsCompressor();sg.connect(cp);mg.connect(cp);cp.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.set();timer=setInterval(music,420)},
 set(){if(!ac)return;sg.gain.value=on.snd?.5:0;mg.gain.value=on.mus?.16:0},
 hush(h){if(ac)h?ac.suspend():ac.resume()},
 play(k){if(!ac||!on.snd||ac.state!=='running')return;const t=ac.currentTime;if(t-(last[k]||0)<({hit:.07,arrow:.09,bow:.08,bash:.1,die:.12}[k]||.05))return;last[k]=t;(F[k]||F.tap)(t)}};
function tone(t,f,d,v,type='triangle',f2,out=sg){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,f,q=1,type='bandpass',f2){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(sg);s.start(t,Math.random()*.5,d+.02)}
const F={
 tap:t=>tone(t,520,.06,.16,'triangle',380),no:t=>tone(t,190,.16,.25,'triangle',120),
 hit:t=>{const f=1700+Math.random()*1500;tone(t,f,.13,.07,'square',f*.93);noise(t,.06,.22,3800,2)},
 block:t=>{tone(t,720,.16,.13,'triangle',610);noise(t,.07,.3,2600,3)},
 bash:t=>{noise(t,.13,.45,420,1);tone(t,110,.1,.25,'sine',60)},
 bow:t=>noise(t,.1,.13,1500,2,'bandpass',500),arrow:t=>noise(t,.05,.2,900,2),
 die:t=>noise(t,.22,.22,300,1,'lowpass',90),
 chop:t=>noise(t,.045,.16,1000,2),
 build:t=>{for(let i=0;i<3;i++){noise(t+i*.15,.05,.4,1100,3);tone(t+i*.15,240,.06,.2)}},
 done:t=>[523,659,784].forEach((f,i)=>tone(t+i*.08,f,.3,.16)),
 loot:t=>[880,1175,1568,1760].forEach((f,i)=>tone(t+i*.055,f,.25,.11)),
 unit:t=>{tone(t,392,.12,.12);tone(t+.09,523,.18,.12)},
 wave:t=>{[[0,147,.5],[.45,147,.2],[.65,196,.8]].forEach(([a,f,d])=>{tone(t+a,f,d,.22,'sawtooth');tone(t+a,f*1.5,d,.1,'sawtooth')})},
 horn:t=>{[[0,196,.3],[.3,294,.9]].forEach(([a,f,d])=>{tone(t+a,f,d,.2,'sawtooth');tone(t+a,f*2,d,.08)})},
 rain:t=>{for(let i=0;i<9;i++)noise(t+i*.09,.14,.2,2200,1,'bandpass',500)},
 ruin:t=>{noise(t,1.1,.7,260,.6,'lowpass',60);tone(t,80,.7,.4,'sine',35)},
 age:t=>[392,494,587,784,988].forEach((f,i)=>tone(t+i*.12,f,.6,.17)),
 win:t=>[392,392,523,659,784,1047].forEach((f,i)=>tone(t+i*.16,f,.7,.2)),
 lose:t=>[330,294,247,196].forEach((f,i)=>tone(t+i*.28,f,.8,.18)),
 streak:t=>[523,784,1047].forEach((f,i)=>{tone(t+i*.07,f,.35,.16);tone(t+i*.07,f*1.5,.3,.07)}),fire:t=>{noise(t,.5,.3,500,.7,'lowpass',90);tone(t,300,.18,.08,'sine',900)},
 crit:t=>tone(t,900,.12,.12,'triangle',1500)};
// тиха лютня в дорийски лад
const sc=[146.8,164.8,174.6,196,220,246.9,261.6,293.7,329.6,349.2,392,440],bass=[73.4,98,87.3,110];
let p=7;function music(){if(!ac||!on.mus||ac.state!=='running')return;const t=ac.currentTime+.05,b=stp%8,bar=Math.floor(stp/8);stp++;
 if(A.war&&on.mus){if([0,3,4,6].includes(b))tone(t,b%4?78:62,.26,b?1.1:1.6,'sine',38,mg);if(b===0&&bar%2===0)tone(t,146.8,1.5,.22,'sawtooth',0,mg)}
 if(b===0||b===5)tone(t,bass[bar%4],1.6,.5,'triangle',0,mg);
 if([0,2,3,4,6].includes(b)&&Math.random()<.78||b===0){p+=Math.round((Math.random()-.5)*4);p=Math.max(2,Math.min(11,p));if(b===0)p=[7,3,9,4][bar%4];tone(t,sc[p],1.1,.42,'triangle',0,mg);tone(t,sc[p]*2,.5,.09,'sine',0,mg);if(bar%4===3&&b===0)tone(t,sc[p-2],1.1,.25,'triangle',0,mg)}}
})();
