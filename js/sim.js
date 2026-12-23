// Правилата на битката. Без графика: състоянието S е чист JSON, за да може да се записва.
(function(G){
const D=G.D||require('./data.js');
const Sim={};
const rnd=S=>{let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
Sim.rnd=rnd;
const mul=(m,o)=>{for(const k in o)m[k]=D.add[k]?(m[k]||0)+o[k]:(m[k]??1)*o[k];return m};
Sim.mul=mul;
const M=(m,k)=>m[k]??1;
const hyp=Math.hypot;
Sim.relicMods=(owned,eq)=>{const m={};for(const id of eq){const r=D.relics.find(r=>r.id===id),o=owned[id];if(!r||!o)continue;const x={};for(const k in r.k)x[k]=r.k[k][0]+r.k[k][1]*(o.lv-1);mul(m,x)}return m};

Sim.create=(lvl,seed,rm,fateId,easy)=>{
 const S={v:1,lvl,rs:seed|0,t:0,nid:1,over:0,res:{wood:190,food:150,stone:70,gold:55},age:1,aging:0,m:{},em:{},u:[],b:[],pr:[],ch:[],zones:[],ev:[],dec:[],decOffer:[],event:null,nextEvent:62,nextChest:24,fate:fateId,rw:1,easy:easy||1,
  cd:{rain:0,horn:0},horn:0,st:{kill:0,lost:0,chest:0,train:0,build:0,power:0},ai:null,hint:0};
 mul(S.m,rm||{});const f=D.fates.find(f=>f.id===fateId);if(f){mul(S.m,f.m);mul(S.em,f.e||{});S.rw=f.rw||1}
 const d=lvl;mul(S.em,{atk:1+.02*d,hp:1+.02*d,bhp:1+.045*d,tower:1+.04*d});
 addB(S,0,'castle',D.castle.x,D.castle.y,1700*M(S.m,'bhp'),70);
 addB(S,1,'fort',D.fort.x,D.fort.y,(lvl?3000:2000)*M(S.em,'bhp'),74);
 const nt=lvl<1?0:lvl<4?1:2;for(let i=0;i<nt;i++){const p=D.etowers[(i+lvl)%2];addB(S,1,'etower',p[0],p[1],900*M(S.em,'bhp'),26)}
 S.ai={n:0,at:Math.max(85,105-lvl*2),plan:null,gar:4+Math.min(8,Math.floor(lvl*.6)),respawn:0};plan(S);
 for(let i=0;i<S.ai.gar;i++)spawn(S,1,i%3?'sword':'archer',D.fort.x-110-(i%3)*26,D.fort.y+30+(i-S.ai.gar/2)*24).gd=1;
 spawn(S,0,'sword',610,400);spawn(S,0,'sword',610,430);spawn(S,0,'archer',585,455);
 offer(S);return S};
function addB(S,s,k,x,y,hp,r){const b={id:S.nid++,s,k,lv:1,x,y,r,hp,mh:hp,cd:0,bt:0,q:[]};S.b.push(b);return b}
function spawn(S,s,t,x,y){const U=D.U[t],m=s?S.em:S.m,hp=U.hp*M(m,'hp')*M(m,t+'_hp')*(s?1:smith(S,.08));
 const u={id:S.nid++,s,t,x,y,hp,mh:hp,cd:rnd(S)*.4,f:s?-1:1,ox:x,oy:y,tg:0,fm:0,mv:0,vx:0,vy:0,ch:0,wu:0,as:-9,gs:0,ar:1};S.u.push(u);return u}
Sim.spawn=spawn;
function smith(S,k){let l=0;for(const b of S.b)if(b.k==='smith'&&!b.s&&(b.bt<=0||b.lv>1))l+=b.bt>0?b.lv-1:b.lv;return 1+k*Math.min(l,6)}
function offer(S){const o=[],pool=D.decrees.filter(d=>!S.dec.includes(d.id));
 while(o.length<3&&pool.length){let W=0;for(const d of pool)W+=D.R[d.r].w;let x=rnd(S)*W,i=0;while((x-=D.R[pool[i].r].w)>0&&i<pool.length-1)i++;o.push(pool.splice(i,1)[0].id)}
 S.decOffer.push(o)}
Sim.pick=(S,i)=>{const o=S.decOffer[0];if(!o||!o[i])return;S.decOffer.shift();const d=D.decrees.find(d=>d.id===o[i]);S.dec.push(d.id);
 const oh=M(S.m,'hp'),ob=M(S.m,'bhp'),ok=M(S.m,'knight_hp');mul(S.m,d.m);const h=M(S.m,'hp')/oh,b=M(S.m,'bhp')/ob,k=M(S.m,'knight_hp')/ok;
 for(const u of S.u)if(!u.s){const q=h*(u.t==='knight'?k:1);u.hp*=q;u.mh*=q}for(const x of S.b)if(!x.s){x.hp*=b;x.mh*=b}
 ev(S,'decree')};
const ev=(S,k,o)=>{if(S.ev.length<300)S.ev.push(Object.assign({k},o))};
// --- икономика
Sim.can=(S,c)=>{for(const k in c)if(S.res[k]<c[k])return false;return true};
const pay=(S,c)=>{for(const k in c)S.res[k]-=c[k]};
const scale=(c,k)=>{const o={};for(const r in c)o[r]=Math.round(c[r]*k/5)*5||Math.round(c[r]*k);return o};
Sim.bCost=(S,k,lv=1)=>{const c=scale(D.B[k].c,D.lvCost[lv]);if(lv>1)c.stone=(c.stone||0)+(lv-1)*25;return c};
Sim.uCost=(S,t)=>{const c={};for(const r in D.U[t].c)c[r]=Math.round(D.U[t].c[r]*M(S.m,'ucost'));return c};
Sim.pop=S=>{let n=0;for(const u of S.u)if(!u.s)n++;for(const b of S.b)n+=b.s?0:b.q.length;return n};
Sim.cap=S=>{let c=10+(S.age-1)*4+(S.m.pop||0);for(const b of S.b)if(b.k==='house'){const l=b.bt>0?b.lv-1:b.lv;c+=l?8+(l-1)*5:0}return Math.min(60,c)};
Sim.rates=S=>{const r={wood:.9,food:.9,stone:.25,gold:.35};for(const b of S.b){if(b.s)continue;const mk=D.B[b.k]&&D.B[b.k].make;if(!mk)continue;const l=b.bt>0?b.lv-1:b.lv;if(l<1)continue;for(const k in mk)r[k]+=mk[k]*D.lvMul[l]}
 for(const k in r)r[k]*=M(S.m,k);return r};
Sim.at=(S,i)=>S.b.find(b=>b.slot===i);
Sim.build=(S,i,k)=>{if(S.over||Sim.at(S,i)||!D.B[k])return 0;const c=Sim.bCost(S,k);if(!Sim.can(S,c))return 0;pay(S,c);const p=D.slots[i],B=D.B[k];
 const b=addB(S,0,k,p[0],p[1],B.hp*M(S.m,'bhp'),k==='tower'?26:44);b.slot=i;b.bt=b.bT=B.bt*M(S.m,'build');S.st.build++;ev(S,'build',{x:b.x,y:b.y});return b};
Sim.upg=(S,b)=>{if(b.bt>0||b.lv>=3||b.lv>=S.age||!D.B[b.k])return 0;const c=Sim.bCost(S,b.k,b.lv+1);if(!Sim.can(S,c))return 0;pay(S,c);b.lv++;b.bt=b.bT=D.B[b.k].bt*1.3*b.lv/2*M(S.m,'build');const a=D.B[b.k].hp*.45*M(S.m,'bhp');b.mh+=a;b.hp+=a;S.st.build++;ev(S,'build',{x:b.x,y:b.y});return 1};
Sim.sell=(S,b)=>{const c=Sim.bCost(S,b.k);for(const k in c)S.res[k]+=Math.round(c[k]*.5);for(const t of b.q)for(const k in t.c)S.res[k]+=t.c[k];S.b.splice(S.b.indexOf(b),1);ev(S,'sell',{x:b.x,y:b.y})};
Sim.why=(S,t)=>{const U=D.U[t],B=S.b.filter(b=>b.k==='barracks'&&!b.s&&(b.bt<=0||b.lv>1));if(!B.length)return'barracks';if(U.age>S.age)return'age';if(Sim.pop(S)>=Sim.cap(S))return'pop';if(!Sim.can(S,Sim.uCost(S,t)))return'res';if(Math.min(...B.map(b=>b.q.length))>=5)return'queue';return''};
Sim.train=(S,t)=>{if(S.over||Sim.why(S,t))return 0;const c=Sim.uCost(S,t);const b=S.b.filter(b=>b.k==='barracks'&&!b.s&&(b.bt<=0||b.lv>1)).sort((a,b)=>a.q.length-b.q.length)[0];pay(S,c);const T=D.U[t].tt*M(S.m,'train')/(1+.3*(b.lv-1));b.q.push({t,l:T,T,c});S.st.train++;return 1};
Sim.ageUp=S=>{if(S.aging>0||S.age>=3)return 0;const A=D.ages[S.age+1];if(!Sim.can(S,A.c))return 0;pay(S,A.c);S.aging=S.agingT=A.t;return 1};
// --- заповеди
Sim.order=(S,types,x,y,tg,force)=>{const L=S.u.filter(u=>!u.s&&types.includes(u.t));if(!L.length)return 0;
 let cx=0,cy=0;for(const u of L){cx+=u.x;cy+=u.y}cx/=L.length;cy/=L.length;let a=Math.atan2(y-cy,x-cx);const old={};for(const u of L)old[u.id]=u.lk?0:u.tg;const rk={sword:0,knight:1,archer:2};L.sort((p,q)=>rk[p.t]-rk[q.t]);
 const w=Math.max(3,Math.ceil(Math.sqrt(L.length*2))),gs=Math.min(...L.map(u=>D.U[u.t].spd));L.forEach((u,i)=>{const r=Math.floor(i/w),n=Math.min(w,L.length-r*w),c=i%w-(n-1)/2;const jx=(u.id*7%9)-4,jy=(u.id*5%9)-4,p=clampF(x-Math.cos(a)*r*36-Math.sin(a)*c*32+jx,y-Math.sin(a)*r*30+Math.cos(a)*c*29+jy);u.ox=p[0];u.oy=p[1];u.tg=tg||0;u.lk=tg?1:0;u.fm=force?1:0;u.gs=force?0:gs;u.ar=0;if(force)u.wu=0;if(!force&&!tg&&old[u.id])u.tg=old[u.id]});
 S.rally=S.rally||{};for(const t of types)S.rally[t]=[x,y];return L.length};
Sim.power=(S,k,x,y)=>{if(S.over||S.cd[k]>0)return 0;if(k==='rain'){S.zones.push({x,y,l:3.2,tk:0});S.cd.rain=S.cdT=38}else{S.horn=10;S.cd.horn=60;for(const u of S.u)if(!u.s)u.hp=Math.min(u.mh,u.hp+u.mh*.25);ev(S,'horn')}S.st.power++;return 1};
Sim.loot=(S,id)=>{const i=S.ch.findIndex(c=>c.id===id);if(i<0)return 0;const c=S.ch[i];S.ch.splice(i,1);const g={};const k=(1+.25*(S.age-1))*M(S.m,'loot');const jack=rnd(S)<.1;const n=jack?4:1+(rnd(S)<.4);
 const p=D.res.slice();for(let j=0;j<n;j++){const r=p.splice(Math.floor(rnd(S)*p.length),1)[0];g[r]=Math.round((30+rnd(S)*35)*k*(r==='gold'||r==='stone'?.7:1))}for(const r in g)S.res[r]+=g[r];S.st.chest++;ev(S,'loot',{x:c.x,y:c.y,g,jack});return g};
// --- събития: картичка отстрани, не спира играта
const EV={
 merchant:{i:'gold',n:['Пътуващ търговец','Travelling merchant'],d:['Продава злато за дърво.','He sells gold for wood.'],a:[['80 дърво → 70 злато','80 wood → 70 gold'],['Не, благодаря','No, thanks']],c:{wood:80},go(S){S.res.gold+=70}},
 mercs:{i:'swords',n:['Наемници край огъня','Mercenaries by the fire'],d:['Трима бойци търсят господар.','Three fighters seek a lord.'],a:[['Наеми ги за 55 злато','Hire them for 55 gold'],['Отпрати ги','Send them away']],c:{gold:55},go(S){for(let i=0;i<3;i++)spawn(S,0,['sword','archer','knight'][Math.floor(rnd(S)*(S.age>1?3:2))],600+i*18,440)}},
 gamble:{i:'chest',n:['Заключен сандък','A locked chest'],d:['Половин шанс за 140 злато, иначе е празен.','Even odds of 140 gold, or nothing at all.'],a:[['Рискувай 50 храна','Risk 50 food'],['Остави го','Leave it']],c:{food:50},go(S){if(rnd(S)<.5){S.res.gold+=140;ev(S,'msg',{m:['В сандъка имаше 140 злато!','The chest held 140 gold!']})}else ev(S,'msg',{m:['Сандъкът беше празен.','The chest was empty.']})}},
 healer:{i:'food',n:['Лечителка от гората','A healer from the woods'],d:['Ще излекува цялата армия.','She can heal your whole army.'],a:[['Дай ѝ 60 храна','Give her 60 food'],['Не сега','Not now']],c:{food:60},go(S){for(const u of S.u)if(!u.s)u.hp=u.mh;ev(S,'horn')}},
 mason:{i:'hammer',n:['Стар зидар','An old mason'],d:['Ще поправи замъка и сградите.','He can repair the castle and buildings.'],a:[['Дай му 50 камък','Give him 50 stone'],['Не сега','Not now']],c:{stone:50},go(S){for(const b of S.b)if(!b.s)b.hp=Math.min(b.mh,b.hp+b.mh*.45)}}
};
Sim.EV=EV;
Sim.answer=(S,yes)=>{const e=S.event;if(!e)return 0;const E=EV[e.k];if(yes){if(!Sim.can(S,E.c))return 0;pay(S,E.c);E.go(S)}S.event=null;return 1};
// --- врагът
function plan(S){const a=S.ai,n=a.n,d=S.lvl;let v=(1.8+n*1.05+n*n*.06)*(1+d*.043)*.92*(S.easy||1)*(d===1||d===2?.85:1)+Math.min(d,12)*.22;
 const cnt={sword:1,archer:1,knight:1};for(const u of S.u)if(!u.s)cnt[u.t]++;
 const w={sword:1+cnt.knight*.12*Math.min(1,d/5),archer:.75+cnt.sword*.1*Math.min(1,d/5),knight:(n>2-Math.min(2,d/3)?.55:0)*(1+cnt.archer*.14*Math.min(1,d/5))};
 for(const k in w)w[k]*=.4+rnd(S)*1.4;const T=w.sword+w.archer+w.knight,p={sword:0,archer:0,knight:0};
 for(let i=0;i<60&&v>.6;i++){let x=rnd(S)*T,k='sword';if((x-=w.sword)>0)k=(x-=w.archer)>0?'knight':'archer';p[k]++;v-=D.U[k].val}a.plan=p}
function wave(S){const a=S.ai;let n=S.u.filter(u=>u.s).length,i=0;for(const t of['sword','knight','archer'])for(let j=0;j<a.plan[t]&&n<55;j++,n++,i++){const u=spawn(S,1,t,D.fort.x-95-(i%5)*20,D.fort.y+(i%9-4)*22+rnd(S)*8);u.x=D.fort.x-100-({sword:70,knight:34,archer:0}[t])-(j/7|0)*26;u.y=D.fort.y+(j%7-3)*28+(u.id*5%9)-4;u.x+=(u.id*7%13)-6;u.gs=a.plan.sword?44:a.plan.archer?46:0;u.ar=0;u.ox=D.castle.x+90;u.oy=D.castle.y+40+(j%7-3)*22}
 a.n++;a.at=S.t+Math.max(34,56-S.lvl*.6-a.n*.5);ev(S,'wave',{n:a.n});plan(S)}
// --- геометрия
function clampF(x,y){const P=D.field;let ins=false,bd=1e9,bx=x,by=y;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ins=!ins;const vx=c-a,vy=d-b,t=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy))),qx=a+vx*t,qy=b+vy*t,q=hyp(x-qx,y-qy);if(q<bd){bd=q;bx=qx;by=qy}}return ins?[x,y]:[bx,by]}
Sim.clampF=clampF;
function shoot(S,x,y,z,t,d,s,o){const D0=hyp(t.x-x,t.y-y),T=Math.max(.22,D0/285),sc=t.t?3+D0*.035:8,a=rnd(S)*6.28,q=Math.sqrt(rnd(S))*sc;
 S.pr.push({x0:x,y0:y,z0:z,x1:t.x+(t.vx||0)*T*.85+Math.cos(a)*q,y1:t.y+(t.vy||0)*T*.85+Math.sin(a)*q*.7,z1:t.t?20:34,t:0,T,h:14+D0*.17,tg:t.id,d,s,o})}
function hurt(S,e,d,src){e.hp-=d;e.hit=S.t;if(src&&!src.s&&src.t&&S.m.vamp)src.hp=Math.min(src.mh,src.hp+d*S.m.vamp)}
function dmgU(S,u,tg){const U=D.U[u.t],m=u.s?S.em:S.m;let d=U.dmg*M(m,'atk')*M(m,u.t+'_dmg')*(u.s?1:smith(S,.09));if(!u.s&&S.horn>0)d*=1.3;if(tg.t)d*=U.beat===tg.t?D.BEAT:1;else d*=U.bld*M(m,'siege');if(!u.s&&S.m.crit&&rnd(S)<S.m.crit){d*=2;ev(S,'crit',{x:tg.x,y:tg.y})}return d}
Sim.step=(S,dt)=>{
 if(S.over)return;S.t+=dt;
 const r=Sim.rates(S);for(const k in r)S.res[k]=Math.min(2500,S.res[k]+r[k]*dt);
 for(const k in S.cd)S.cd[k]=Math.max(0,S.cd[k]-dt);S.horn=Math.max(0,S.horn-dt);
 if(S.aging>0&&(S.aging-=dt)<=0){S.aging=0;S.age++;const c=S.b.find(b=>b.k==='castle');c.lv=S.age;c.mh+=450;c.hp=Math.min(c.mh,c.hp+450+c.mh*.15);offer(S);ev(S,'age',{x:c.x,y:c.y})}
 // сандъци и събития
 if(S.t>S.nextChest){S.nextChest=S.t+(28+rnd(S)*24)*M(S.m,'chestT');if(S.ch.length<3){const p=clampF(560+rnd(S)*560,250+rnd(S)*440);S.ch.push({id:S.nid++,x:p[0],y:p[1],l:26});ev(S,'chest')}}
 for(let i=S.ch.length;i--;)if((S.ch[i].l-=dt)<=0)S.ch.splice(i,1);
 if(S.t>S.nextEvent&&!S.event){const k=Object.keys(EV);S.event={k:k[Math.floor(rnd(S)*k.length)],l:24};S.nextEvent=S.t+70+rnd(S)*40;ev(S,'event')}
 if(S.event&&(S.event.l-=dt)<=0)S.event=null;
 if(S.t>=S.ai.at)wave(S);
 S.ai.respawn+=dt;if(S.ai.respawn>12){S.ai.respawn=0;if(S.u.filter(u=>u.gd).length<S.ai.gar){const u=spawn(S,1,rnd(S)<.6?'sword':'archer',D.fort.x-100,D.fort.y+40+(rnd(S)-.5)*120);u.gd=1}}
 // сгради
 for(const b of S.b){if(b.bt>0){b.bt-=dt;if(b.bt<=0){b.bt=0;ev(S,'done',{x:b.x,y:b.y,b:b.k})}if(b.lv<2)continue}
  if(b.q.length){const q=b.q[0];q.l-=dt;if(q.l<=0){b.q.shift();const u=spawn(S,0,q.t,b.x+20+rnd(S)*20,b.y+46);const R=S.rally&&S.rally[q.t]||[800,425];const p=clampF(R[0]+(rnd(S)-.5)*70,R[1]+(rnd(S)-.5)*70);u.ox=p[0];u.oy=p[1];ev(S,'unit',{x:u.x,y:u.y,t:q.t})}}
  const T=b.k==='tower'||b.k==='etower'||b.k==='castle'||b.k==='fort';if(T&&(b.cd-=dt)<=0){const lv=b.bt>0?b.lv-1:b.lv,rg=b.k==='castle'||b.k==='fort'?190:D.B.tower.rng+(lv-1)*14;let t=null,bd=rg;for(const u of S.u)if(u.s!==b.s){const d=hyp(u.x-b.x,u.y-b.y);if(d<bd){bd=d;t=u}}
   if(t){b.cd=D.B.tower.rate*(b.k==='fort'?.5:1);shoot(S,b.x,b.y,b.k==='tower'||b.k==='etower'?84:70,t,D.B.tower.dmg*1.08*(b.k==='castle'?.9:1)*D.lvMul[Math.min(3,lv)]**.8*M(b.s?S.em:S.m,'tower'),b.s);ev(S,'bow',{x:b.x,y:b.y})}else b.cd=.25}}
 // войници: всеки има скорост и тежест, затова тръгва, спира и завива плавно
 const byId=new Map(),crowd=new Map();for(const u of S.u){byId.set(u.id,u);u.px=u.x;u.py=u.y;if(u.tg&&u.t!=='archer')crowd.set(u.tg,(crowd.get(u.tg)||0)+1)}for(const b of S.b)byId.set(b.id,b);
 const N=S.u.length,tick=Math.round(S.t*30);
 for(let i=0;i<N;i++){const u=S.u[i],U=D.U[u.t],m=u.s?S.em:S.m,mel=u.t!=='archer';u.cd-=dt;
  let tg=byId.get(u.tg);if(tg&&(tg.hp<=0||tg.s===u.s)){tg=null;u.tg=0;u.lk=0}
  const rng=U.rng*M(m,u.t+'_rng');
  if(!u.fm&&!u.lk&&!(u.wu>0)&&((tick+u.id)%9===0||(!tg&&(tick+u.id)%3===0))){ // избор на цел: близка, удобна и не заградена от свои
   let bd=u.t==='archer'?rng+30:u.gd?210:u.t==='knight'?185:140,best=null;for(let j=0;j<N;j++){const e=S.u[j];if(e.s===u.s||e.hp<=0)continue;let d=hyp(e.x-u.x,e.y-u.y);if(d>bd*1.6)continue;if(U.beat===e.t)d*=.8;if(mel)d+=Math.max(0,(crowd.get(e.id)||0)-(e.id===u.tg?1:0)-1)*16;if(e.id===u.tg)d*=.7;if(d<bd){bd=d;best=e}}
   if(!best){let bb=u.s?95:125;for(const b of S.b)if(b.s!==u.s){const d=hyp(b.x-u.x,b.y-u.y)-b.r-(mel?0:rng-40);if(d<bb){bb=d;best=b}}}
   tg=best;u.tg=best?best.id:0}
  let gx=u.ox,gy=u.oy,go=false,face=0,v=U.spd*M(m,'spd')*(S.horn>0&&!u.s?1.2:1);
  if(tg&&!u.fm){const rr=(tg.r||9)+rng,d=hyp(tg.x-u.x,tg.y-u.y);face=tg.x>=u.x?1:-1;
   if(u.gd&&hyp(u.x-D.fort.x,u.y-D.fort.y)>340){u.tg=0;u.wu=0;go=true;face=0}
   else if(d<=rr+3){
    if(u.cd<=0&&!(u.wu>0)){u.cd=U.rate*(.92+rnd(S)*.16);u.wu=u.t==='archer'?.42:u.t==='knight'?.2:.26;u.wt=tg.id;u.as=S.t}
    else if(!mel&&tg.t&&d<46&&!(u.wu>0)&&u.cd>.35){gx=u.x-(tg.x-u.x);gy=u.y-(tg.y-u.y);go=true;v*=.6} // стрелецът отстъпва
   }else if(!(u.wu>0)){gx=tg.x;gy=tg.y;go=true}
  }else{const l=hyp(gx-u.x,gy-u.y);if(l>(u.ar?20:6)){go=true;u.ar=0;if(u.gs&&!u.fm)v=Math.min(v,u.gs*M(m,'spd')*(S.horn>0&&!u.s?1.2:1))}else{u.ar=1;u.fm=0}}
  // замахът удря по средата на движението, не веднага
  if(u.wu>0&&(u.wu-=dt)<=0){u.wu=0;const t=byId.get(u.wt);if(t&&t.hp>0){const d=hyp(t.x-u.x,t.y-u.y),nx=(t.x-u.x)/(d||1),ny=(t.y-u.y)/(d||1);let dm=dmgU(S,u,t)*(.86+rnd(S)*.28);
    if(!mel)shoot(S,u.x+nx*10,u.y,34,t,dm*1.12,u.s,u.id);
    else if(d<(t.r||9)+rng+16){let push=u.t==='knight'?55:24,k='hit';
     if(u.t==='knight'&&(u.ch||0)>.65){const br=t.t==='sword';dm*=br?1.1:1.7;push=br?60:150;k='charge';for(const e of S.u)if(e!==t&&e.s!==u.s&&hyp(e.x-t.x,e.y-t.y)<28){hurt(S,e,dm*.3,u);e.vx=(e.vx||0)+nx*70;e.vy=(e.vy||0)+ny*50}}
     else if(t.t==='sword'&&rnd(S)<.16){dm*=.25;push*=.6;k='block'}
     u.ch=0;hurt(S,t,dm,u);if(t.t){const w=t.t==='knight'?.45:1;t.vx=(t.vx||0)+nx*push*w;t.vy=(t.vy||0)+ny*push*w*.8}
     ev(S,t.t?k:'bash',{x:(u.x+t.x)/2,y:t.t?t.y-24:u.y-26})}}}
  // желана посока
  let dx=0,dy=0;if(go){dx=gx-u.x;dy=gy-u.y;const l=hyp(dx,dy)||1;dx/=l;dy/=l;
   for(const b of S.b){if(b.id===u.tg)continue;const bx=b.x-u.x,by=(b.y-u.y)*1.25,bd=hyp(bx,by);if(bd<b.r+22&&l>b.r){const dot=(dx*bx+dy*by)/bd;if(dot>0){const c=bx*dy-by*dx>=0?1:-1;dx=-by/bd*c;dy=bx/bd*c}}}
   if(!tg||u.fm)v*=Math.min(1,.3+l/40)}
  // заобикаля другарите си, вместо да минава през тях
  let sx=0,sy=0;for(let j=0;j<N;j++){if(j===i)continue;const e=S.u[j],ex=u.x-e.x,ey=(u.y-e.y)*1.3;if(ex>44||ex<-44||ey>44||ey<-44)continue;const d=hyp(ex,ey)||.5,R=(u.t==='knight'?24:17)+(e.t==='knight'?19:12);if(d<R){const w=(R-d)/R;sx+=ex/d*w;sy+=ey/d*w;if(go&&e.s===u.s&&(dx*-ex+dy*-ey)/d>.6){const c=(u.id&1)?1:-1;sx+=-dy*c*w*.9;sy+=dx*c*w*.9}}}
  const still=!go&&!(hyp(sx,sy)>.45);let wx=go?dx*v+sx*v*.75:still?0:sx*18,wy=go?(dy*v+sy*v*.75)*.92:still?0:sy*18;const wl=hyp(wx,wy);if(wl>v){wx*=v/wl;wy*=v/wl}
  u.vx=u.vx||0;u.vy=u.vy||0;const ax=wx-u.vx,ay=wy-u.vy,al=hyp(ax,ay),am=(u.t==='knight'?125:230)*dt,q=al>am?am/al:1;u.vx+=ax*q;u.vy+=ay*q;u.x+=u.vx*dt;u.y+=u.vy*dt;
  const sp=hyp(u.vx,u.vy);u.mv=go&&sp>7?1:0;u.ch=u.t==='knight'?Math.max(0,Math.min(1,(u.ch||0)+(sp>58?dt*1.5:-dt*.8))):0;
  if(face&&(u.wu>0||sp<14||u.vx*face>0))u.f=face;else if(Math.abs(u.vx)>9)u.f=u.vx>0?1:-1;
 }
 // телата не се застъпват; който се бие, е стъпил здраво
 for(let i=0;i<N;i++){const a=S.u[i];for(let j=i+1;j<N;j++){const b=S.u[j],dx=b.x-a.x,dy=(b.y-a.y)*1.3;if(dx>36||dx<-36||dy>36||dy<-36)continue;const R=(a.t==='knight'?17:12)+(b.t==='knight'?17:12),d=hyp(dx,dy)||.1;if(d<R){const ma=a.mv?1:.35,mb=b.mv?1:.35,p=(R-d)/d*.34/(ma+mb);a.x-=dx*p*ma;a.y-=dy*p*.7*ma;b.x+=dx*p*mb;b.y+=dy*p*.7*mb}}
  for(const b of S.b){const dx=a.x-b.x,dy=(a.y-b.y)*1.25,d=hyp(dx,dy)||1,R=b.r+6;if(d<R){a.x+=dx/d*(R-d)*.5;a.y+=dy/d*(R-d)*.4}}
  const p=clampF(a.x,a.y);a.x=p[0];a.y=p[1]}
 // стрели: летят в дъга към мястото, където целта ще бъде, и могат да пропуснат
 for(let i=S.pr.length;i--;){const p=S.pr[i];if(!p.T){S.pr.splice(i,1);continue}p.t+=dt;if(p.t<p.T)continue;S.pr.splice(i,1);let t=byId.get(p.tg);if(t&&t.hp<=0)t=null;
  if(!(t&&!t.t)){let bd=15,h=null;for(const u of S.u)if(u.s!==p.s&&u.hp>0){const d=hyp(u.x-p.x1,(u.y-p.y1)*1.2)*(u===t?.7:1);if(d<bd){bd=d;h=u}}t=h}
  if(t){const bl=t.t==='sword'&&rnd(S)<.1;hurt(S,t,p.d*(bl?.3:1),byId.get(p.o));ev(S,bl?'block':'arrow',{x:t.t?t.x:p.x1,y:t.t?t.y-26:p.y1-p.z1})}else ev(S,'miss',{x:p.x1,y:p.y1,a:Math.atan2(p.y1-p.y0+60,p.x1-p.x0)})}
 for(let i=S.zones.length;i--;){const z=S.zones[i];z.l-=dt;z.tk-=dt;if(z.tk<=0&&z.l>.2){z.tk=.4;for(const u of S.u)if(u.s&&hyp(u.x-z.x,(u.y-z.y)*1.4)<95)hurt(S,u,17*(1+.35*(S.age-1)))}if(z.l<=0)S.zones.splice(i,1)}
 // смърт
 for(let i=S.u.length;i--;){const u=S.u[i];if(u.hp<=0){S.u.splice(i,1);if(u.s){S.st.kill++;const k=S.str&&S.t-S.str.at<2.6?S.str:(S.str={n:0});k.n++;k.at=S.t;const w={3:8,6:16,12:35,20:70}[k.n];if(w){S.res.gold+=w;ev(S,'streak',{n:k.n,w,x:u.x,y:u.y})}S.res.gold+=u.t==='knight'?5:2}else S.st.lost++;ev(S,'die',{x:u.x,y:u.y,t:u.t,s:u.s,f:u.f,vx:u.vx||0})}}
 for(let i=S.b.length;i--;){const b=S.b[i];if(b.hp<=0){S.b.splice(i,1);ev(S,'ruin',{x:b.x,y:b.y,b:b.k,s:b.s});if(b.k==='castle')S.over=-1;if(b.k==='fort')S.over=1}}
};
Sim.par=S=>420+Math.min(12,S.lvl)*15;
Sim.stars=S=>{if(S.over!==1)return 0;const c=S.b.find(b=>b.k==='castle');return 1+(c.hp/c.mh>=.6?1:0)+(S.t<=Sim.par(S)?1:0)};
Sim.reward=S=>S.over===1?Math.round((35+Math.min(30,S.lvl)*5+Sim.stars(S)*8)*S.rw):Math.round(Math.min(25,5+S.ai.n*2));
G.Sim=Sim;if(typeof module!=='undefined')module.exports=Sim;
})(typeof window!=='undefined'?window:globalThis);
