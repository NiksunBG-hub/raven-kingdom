// Правилата на свободната игра: база, работници, епохи, до 4 играчи.
// Всички устройства смятат една и съща игра от едни и същи заповеди, затова тук:
// няма Math.random, няма синуси/hypot/pow (браузърите ги закръглят различно), само + - * / и sqrt.
(function(G){
const D=G.D||require('./data.js');
const R={W:2400,H:1600,C:40,V:1,RULES:2}; // RULES се вдига при всяка промяна на правилата. Запазените игри с приятели се преиграват от заповедите,
// затова старото поведение остава зад S.rl (1 = до v0.4.2, 2 = по-бързи и послушни хора от v0.5.0)
const GW=R.W/R.C,GH=R.H/R.C;
const hyp=(x,y)=>Math.sqrt(x*x+y*y),abs=Math.abs,min=Math.min,max=Math.max;
const rnd=S=>{let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
R.RES=['wood','food','stone','gold'];
const base=D.U;
R.U={worker:{n:['Работник','Worker'],d:['Събира ресурси и строи','Gathers and builds'],c:{food:50},hp:58,dmg:4,rate:1.1,rng:20,spd:56,tt:6,age:1,bld:.5}};
for(const k of['sword','archer','knight'])R.U[k]=Object.assign({},base[k]);
R.U.sword.c={food:50,gold:10};R.U.archer.c={food:25,wood:40};R.U.knight.c={food:75,gold:50};R.U.sword.tt=6;R.U.archer.tt=6.5;R.U.knight.tt=10;
R.B={
 house:{n:['Къщи','Houses'],d:['+8 места за хора','+8 population'],c:{wood:60},hp:420,bt:9,r:40,age:1},
 sawmill:{n:['Дъскорезница','Sawmill'],d:['Тук работниците оставят дървото. Строй я до гората','Workers drop off wood here. Build it next to a forest'],c:{wood:60},hp:420,bt:9,r:42,age:1,drop:['wood']},
 mill:{n:['Мелница','Mill'],d:['Нива за 6 работници, храната не свършва','Fields for 6 workers, endless food'],c:{wood:80},hp:420,bt:10,r:42,age:1,drop:['food'],slots:6},
 mine:{n:['Мина','Mine'],d:['Тук работниците оставят златото и камъка. Строй я до залежите','Workers drop off gold and stone here. Build it next to the deposits'],c:{wood:70},hp:460,bt:10,r:42,age:1,drop:['stone','gold']},
 barracks:{n:['Казарма','Barracks'],d:['Обучава войници','Trains soldiers'],c:{wood:120,stone:30},hp:900,bt:15,r:46,age:1},
 smith:{n:['Ковачница','Smithy'],d:['По-силни оръжия, брони и сечива','Better weapons, armour and tools'],c:{wood:110,stone:60},hp:560,bt:14,r:44,age:2},
 tower:{n:['Кула','Tower'],d:['Стреля по врагове наблизо','Shoots nearby enemies'],c:{wood:40,stone:100},hp:950,bt:16,r:28,age:2},
 castle:{n:['Замък','Castle'],d:['Нова база. Губиш чак когато паднат всички замъци.','A new base. You lose only when every castle falls.'],c:{wood:350,stone:400,gold:200},hp:2600,bt:45,r:72,age:3,drop:['wood','food','stone','gold']}
};
R.AGE=[null,null,{c:{food:320,wood:180},t:22},{c:{food:600,stone:200,gold:320},t:32}];
R.UP={blade:{n:['Остриета','Blades'],d:['+15% сила на удара','+15% damage'],c:{food:120,gold:90},i:'swords'},armor:{n:['Брони','Armour'],d:['+15% живот','+15% health'],c:{food:120,stone:80},i:'helmet'},tools:{n:['Сечива','Tools'],d:['+20% по-бързо събиране','+20% faster gathering'],c:{wood:140,food:80},i:'hammer'}};
R.NODE={tree:{res:'wood',r:13},gold:{res:'gold',r:34},stone:{res:'stone',r:34},wheat:{res:'food',r:36}};
const NK={wood:'tree',gold:'gold',stone:'stone',food:'wheat'};
R.CARRY=12;R.TICK=1/30;
R.popMax=S=>S.P.length>3?45:S.P.length>2?52:64;
R.foe=(S,a,b)=>S.P[a].team!==S.P[b].team;

// --- начало. players: [{name,team,bot:0..3}] (0 = човек)
const START=[[360,330],[2040,1270],[2040,330],[360,1270]];
R.create=(seed,players,rl=R.RULES)=>{
 const S={v:R.V,rl,rs:seed|0,seed:seed|0,k:0,t:0,nid:1,over:0,win:-1,P:[],u:[],b:[],n:[],pr:[],ev:[]};
 // отборите стоят един до друг
 const ord=players.map((p,i)=>i),two=players.length===2;let spots=two?[0,1]:[0,3,2,1];
 if(!two)ord.sort((a,b)=>players[a].team-players[b].team||a-b);
 // при 2 играчи краищата се теглят, при повече само се завърта кой от коя страна е
 const flip=rnd(S)<.5;if(flip)spots=two?[1,0]:[1,2,3,0];
 players.forEach((p,i)=>S.P.push({i,name:String(p.name||'').slice(0,16),team:p.team,bot:p.bot||0,hum:p.bot?0:1,res:{wood:220,food:220,stone:120,gold:120},age:1,aging:0,agT:0,up:{blade:0,armor:0,tools:0},upq:null,out:0,rally:null,home:null,st:{kill:0,lost:0,got:0,made:0},ai:{at:0,wave:0,n0:0,mode:0,tg:-1}}));
 const node=(k,x,y,a)=>S.n.push({id:S.nid++,k,x,y,a,a0:a,g:S.n.length*7%5});
 const quad=(x,y,k,a)=>{for(const[fx,fy]of[[0,0],[1,0],[0,1],[1,1]])node(k,fx?R.W-x:x,fy?R.H-y:y,a)};
 const jt=()=>rnd(S)*10-5;
 const wood=(cx,cy,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if((i===0||i===w-1)&&(j===0||j===h-1)&&rnd(S)<.6)continue;quad(cx+(i-(w-1)/2)*33+jt()+(j&1?14:0),cy+(j-(h-1)/2)*25+jt()*.7,'tree',130)}};
 wood(175,560,4,5);wood(690,165,6,3);wood(880,640,4,4);
 quad(560,470,'gold',1500);quad(330,590,'stone',1300);quad(560,250,'wheat',900);
 quad(980,330,'gold',1500);quad(620,760,'stone',900);
 node('gold',1200,800,4000);
 for(const[x,y]of[[1130,520],[1200,505],[1265,525],[1165,545],[1235,550]]){node('tree',x,y,130);node('tree',R.W-x,R.H-y,130)}
 S.n.sort((a,b)=>a.id-b.id);
 ord.forEach((pi,j)=>{const[x,y]=START[spots[j]],P=S.P[pi];P.home=[x,y];addB(S,pi,'castle',x,y,1);const sx=x<R.W/2?1:-1,sy=y<R.H/2?1:-1;P.rally=[x+sx*170,y+sy*90];
  for(let i=0;i<5;i++){const u=spawn(S,pi,'worker',x+sx*(60+i*22),y+90+(i&1)*16);assign(S,u,i<3?'food':'wood')}
  const s=spawn(S,pi,'sword',x+sx*120,y+130);s.ox=s.x;s.oy=s.y});
 return S};
const ev=(S,k,o)=>{if(S.ev.length<400)S.ev.push(Object.assign({k},o))};
function addB(S,p,k,x,y,done){const B=R.B[k],hp=B.hp;const b={id:S.nid++,p,k,x,y,r:B.r,hp:done?hp:hp*.1,mh:hp,bt:done?0:B.bt,bT:B.bt,cd:0,q:[]};S.b.push(b);S.gv=(S.gv||0)+1;return b}
function spawn(S,p,t,x,y){const U=R.U[t],P=S.P[p],hp=U.hp*(t==='worker'?1:(1+.15*P.up.armor)*(1+.08*(P.age-1)));
 const u={id:S.nid++,p,t,x,y,hp,mh:hp,cd:rnd(S)*.4,f:x<R.W/2?1:-1,ox:x,oy:y,tg:0,lk:0,fm:0,mv:0,vx:0,vy:0,ch:0,wu:0,as:-9,gs:0,ar:1};if(t==='worker'){u.j=null;u.c=0;u.ck=''}S.u.push(u);return u}
R.spawn=spawn;

// --- сметки
R.can=(P,c)=>{for(const k in c)if(P.res[k]<c[k])return false;return true};
const pay=(P,c)=>{for(const k in c)P.res[k]-=c[k]},back=(P,c,q)=>{for(const k in c)P.res[k]+=Math.floor(c[k]*q)};
R.pop=(S,p)=>{let n=0;for(const u of S.u)if(u.p===p)n++;for(const b of S.b)if(b.p===p)n+=b.q.length;return n};
R.cap=(S,p)=>{let c=0;for(const b of S.b)if(b.p===p&&b.bt<=0)c+=b.k==='house'?8:b.k==='castle'?12:0;return min(R.popMax(S),c)};
R.count=(S,p)=>{const c={wood:0,food:0,stone:0,gold:0,build:0,idle:0,worker:0,sword:0,archer:0,knight:0};for(const u of S.u)if(u.p===p){c[u.t]++;if(u.t==='worker'){const r=resOf(S,u);if(r)c[r]++;else if(u.j&&u.j.b)c.build++;else c.idle++}}return c};
function resOf(S,u){const j=u.j;return!j?'':j.n?j.r:j.f?'food':j.b?(u.pj||''):''}
R.resOf=resOf;
R.upCost=(P,k)=>{const o={},l=P.up[k]+1;for(const r in R.UP[k].c)o[r]=R.UP[k].c[r]*l;return o};
R.why=(S,p,t)=>{const P=S.P[p],U=R.U[t];if(P.out||S.over)return'out';const L=prod(S,p,t);if(!L.length)return'barracks';if(U.age>P.age)return'age';if(!R.can(P,U.c))return'res';if(R.pop(S,p)>=R.cap(S,p))return'pop';if(L[0].q.length>=6)return'queue';return''};
const prod=(S,p,t)=>S.b.filter(b=>b.p===p&&b.bt<=0&&b.k===(t==='worker'?'castle':'barracks')).sort((a,b)=>a.q.length-b.q.length||a.id-b.id);
R.canPlace=(S,p,k,x,y)=>{const B=R.B[k];if(!B||!(x>70+B.r&&x<R.W-70-B.r&&y>95+B.r&&y<R.H-90-B.r))return false;
 for(const b of S.b){const dx=b.x-x,dy=(b.y-y)*1.2;if(hyp(dx,dy)<b.r+B.r+10)return false;if(R.foe(S,p,b.p)&&hyp(b.x-x,b.y-y)<(b.k==='castle'?330:190))return false}
 for(const n of S.n){if(hyp(n.x-x,(n.y-y)*1.2)<B.r+R.NODE[n.k].r+(n.k==='tree'?-2:10))return false}return true};

// --- мрежа за заобикаляне на гори и сгради
const grids=new WeakMap;
function grid(S){let g=grids.get(S);const ver=(S.gv||0)*10000+S.n.length;if(g&&g.ver===ver)return g;if(!g){g={};grids.set(S,g)}g.ver=ver;g.c=new Uint8Array(GW*GH);
 for(const n of S.n){if(n.k==='wheat')continue;const r=n.k==='tree'?1:30;for(let y=((n.y-r)/R.C)|0;y<=((n.y+r)/R.C|0);y++)for(let x=((n.x-r)/R.C)|0;x<=((n.x+r)/R.C|0);x++)if(x>=0&&y>=0&&x<GW&&y<GH)g.c[y*GW+x]=1}
 for(const b of S.b){const r=b.r-4;for(let y=((b.y-r)/R.C)|0;y<=((b.y+r)/R.C|0);y++)for(let x=((b.x-r)/R.C)|0;x<=((b.x+r)/R.C|0);x++)if(x>=0&&y>=0&&x<GW&&y<GH&&hyp((x+.5)*R.C-b.x,(y+.5)*R.C-b.y)<b.r+8)g.c[y*GW+x]=1}
 return g}
const cell=(x,y)=>max(0,min(GH-1,(y/R.C)|0))*GW+max(0,min(GW-1,(x/R.C)|0));
function clear(g,x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d/16);const a=cell(x0,y0),b=cell(x1,y1);for(let i=1;i<n;i++){const c=cell(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);if(g.c[c]&&c!==a&&c!==b)return false}return true}
const GS=new Int32Array(GW*GH),PR=new Int32Array(GW*GH),ST=new Int32Array(GW*GH);let stamp=0;const HK=new Int32Array(GW*GH*8),HF=new Int32Array(GW*GH*8);
function astar(g,a,b){stamp++;let n=0;const bx=b%GW,by=(b/GW)|0;const h=c=>{const dx=abs(c%GW-bx),dy=abs(((c/GW)|0)-by);return 10*(dx+dy)-6*min(dx,dy)};
 const push=(c,f)=>{let i=n++;while(i){const p=(i-1)>>1;if(HF[p]<=f)break;HF[i]=HF[p];HK[i]=HK[p];i=p}HF[i]=f;HK[i]=c},pop=()=>{const r=HK[0],c=HK[--n],f=HF[n];let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&HF[j+1]<HF[j])j++;if(HF[j]>=f)break;HF[i]=HF[j];HK[i]=HK[j];i=j}HF[i]=f;HK[i]=c;return r};
 ST[a]=stamp;GS[a]=0;PR[a]=-1;push(a,h(a));let it=0;
 while(n&&it++<9000){const c=pop();if(c===b)break;const cx=c%GW,cy=(c/GW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=cx+dx,y=cy+dy;if(x<1||y<2||x>=GW-1||y>=GH-1)continue;const d=y*GW+x;let w=dx&&dy?14:10;if(g.c[d]&&d!==b)w+=160;else if(dx&&dy&&(g.c[cy*GW+x]||g.c[y*GW+cx]))w+=40;const q=GS[c]+w;if(ST[d]!==stamp||q<GS[d]){ST[d]=stamp;GS[d]=q;PR[d]=c;push(d,q+h(d))}}}
 if(ST[b]!==stamp)return null;const o=[];for(let c=b;c!==a&&c>=0;c=PR[c])o.push(c);o.reverse();return o}
function nav(S,u,gx,gy){const d=hyp(gx-u.x,gy-u.y);if(d<52){u.pa=null;return[gx,gy]}const key=cell(gx,gy);
 if(u.pk!==key||S.k>=(u.pt||0)){u.pk=key;u.pt=S.k+50+u.id%20;const g=grid(S);u.pa=null;if(!clear(g,u.x,u.y,gx,gy)){const L=astar(g,cell(u.x,u.y),key);if(L&&L.length>1){const o=[];let x=u.x,y=u.y;for(let i=0;i<L.length;i++){const nx=(L[i]%GW+.5)*R.C,ny=(((L[i]/GW)|0)+.5)*R.C;const last=i===L.length-1;const tx=last?gx:nx,ty=last?gy:ny;if(!last){const m=i+1===L.length-1?[gx,gy]:[(L[i+1]%GW+.5)*R.C,(((L[i+1]/GW)|0)+.5)*R.C];if(clear(g,x,y,m[0],m[1]))continue}o.push(tx,ty);x=tx;y=ty}u.pa=o}}}
 const p=u.pa;if(p&&p.length){if(p.length>2&&hyp(p[0]-u.x,p[1]-u.y)<20)p.splice(0,2);return[p[0],p[1]]}return[gx,gy]}

// --- работници
const drops=(S,p,r)=>S.b.filter(b=>b.p===p&&b.bt<=0&&R.B[b.k].drop&&R.B[b.k].drop.includes(r));
function near(L,x,y){let b=null,bd=1e9;for(const o of L){const d=hyp(o.x-x,o.y-y);if(d<bd){bd=d;b=o}}return b}
function millFree(S,p,x,y){let bb=null,bd=1e9;for(const b of S.b)if(b.p===p&&b.k==='mill'&&b.bt<=0){let used=0;for(const u of S.u)if(u.p===p&&u.j&&u.j.f===b.id)used|=1<<u.j.i;let i=0;while(i<6&&used>>i&1)i++;if(i<6){const d=hyp(b.x-x,b.y-y);if(d<bd){bd=d;bb=[b,i]}}}return bb}
function bestNode(S,p,r,x,y,lim){const D0=drops(S,p,r),cr={};for(const u of S.u)if(u.p===p&&u.j&&u.j.n)cr[u.j.n]=(cr[u.j.n]||0)+1;let best=null,bd=lim||1e9;const k=NK[r];for(const n of S.n){if(n.k!==k)continue;const q=near(D0,n.x,n.y);let d=hyp(n.x-x,n.y-y)*.45+(q?hyp(q.x-n.x,q.y-n.y):300)+(cr[n.id]||0)*(k==='tree'?55:14);
  for(const e of S.b)if(e.k==='castle'&&R.foe(S,p,e.p)&&hyp(e.x-n.x,e.y-n.y)<480)d+=1500;if(d<bd){bd=d;best=n}}return best}
function assign(S,u,r,nd){u.tg=0;u.lk=0;u.fm=0;u.wu=0;u.st=0;u.pj='';if(r==='food'&&!nd){const w=bestNode(S,u.p,'food',u.x,u.y,420);if(!w){const m=millFree(S,u.p,u.x,u.y);if(m){u.j={f:m[0].id,i:m[1]};return 1}u.j=null;return 0}nd=w}
 nd=nd||bestNode(S,u.p,r,u.x,u.y);if(!nd){u.j=null;return 0}u.j={n:nd.id,r};return 1}
const WANT={food:.42,wood:.34,gold:.15,stone:.09};
function autoRes(S,p,W){const c=R.count(S,p),n=c.food+c.wood+c.gold+c.stone+1;let b='wood',bd=-9;W=W||WANT;for(const r of R.RES){const d=(W[r]||0)-c[r]/n;if(d>bd&&(r!=='food'||foodOk(S,p))){bd=d;b=r}}return b}
const foodOk=(S,p)=>{const P=S.P[p];return!!bestNode(S,p,'food',P.home[0],P.home[1],420)||!!millFree(S,p,0,0)};R.foodOk=foodOk;

// --- заповеди. Идват и по мрежата, затова всичко се проверява.
const num=v=>typeof v==='number'&&v===v&&abs(v)<1e5;
const ids=(S,p,L)=>{if(!Array.isArray(L))return[];const s=new Set(L.slice(0,80));return S.u.filter(u=>u.p===p&&s.has(u.id))};
const cx=x=>max(80,min(R.W-80,x)),cy=y=>max(95,min(R.H-90,y));
R.clamp=(x,y)=>[cx(x),cy(y)];
R.cmd=(S,p,c)=>{const P=S.P[p];if(!P||!Array.isArray(c))return 0;const op=c[0];
 if(op==='bot'){P.bot=2;P.hum=0;return 1}if(op==='hum'){P.bot=0;P.hum=1;return 1}
 if(P.out||S.over)return 0;
 if(op==='q'){for(const b of S.b)if(b.p===p&&b.k==='castle')b.hp=0;return 1}
 if(op==='m'){if(!num(c[2])||!num(c[3]))return 0;return move(S,ids(S,p,c[1]),cx(c[2]),cy(c[3]),0,c[4]?1:0,S.rl>1&&!P.bot)}
 if(op==='a'){const L=ids(S,p,c[1]);const e=S.u.find(u=>u.id===c[2])||S.b.find(b=>b.id===c[2]);if(e&&R.foe(S,p,e.p))return move(S,L,e.x,e.y,e.id,0,S.rl>1&&!P.bot);
  const W=L.filter(u=>u.t==='worker');if(e&&e.p===p&&!e.t){if(e.bt>0||(e.hp<e.mh-1&&e.k!=='mill')){for(const u of W){u.pj=resOf(S,u)||u.pj;u.j={b:e.id};u.st=0;u.fm=0;u.tg=0}return W.length}if(e.k==='mill')for(const u of W){const m=millFree(S,p,e.x,e.y);if(m){u.j={f:m[0].id,i:m[1]};u.st=0;u.fm=0;u.tg=0}}return W.length}
  const n=S.n.find(n=>n.id===c[2]);if(n){for(const u of W){const m=W.length>2&&n.k==='tree'?bestNode(S,p,'wood',n.x,n.y):n;assign(S,u,R.NODE[n.k].res,m||n)}return W.length}return 0}
 if(op==='b'){const k=c[1],x=c[2],y=c[3],B=Object.prototype.hasOwnProperty.call(R.B,k)?R.B[k]:0;if(!B||!num(x)||!num(y)||B.age>P.age||!R.can(P,B.c)||!R.canPlace(S,p,k,x,y))return 0;let W=ids(S,p,c[4]).filter(u=>u.t==='worker');
  if(!W.length){const n=k==='castle'?4:k==='barracks'||k==='smith'||k==='tower'?2:1;W=S.u.filter(u=>u.p===p&&u.t==='worker'&&!(u.j&&u.j.b)).map(u=>[hyp(u.x-x,u.y-y)-(u.j?0:300)+(u.c>0?40:0),u]).sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id).slice(0,n).map(a=>a[1])}
  if(!W.length)W=S.u.filter(u=>u.p===p&&u.t==='worker').slice(0,1);if(!W.length)return 0;
  pay(P,B.c);const b=addB(S,p,k,x,y);for(const u of W){u.pj=resOf(S,u)||u.pj||'';u.j={b:b.id};u.st=0;u.fm=0;u.tg=0}ev(S,'build',{x,y,p});return 1}
 if(op==='t'){const t=c[1];if(!Object.prototype.hasOwnProperty.call(R.U,t)||R.why(S,p,t))return 0;const b=prod(S,p,t)[0],U=R.U[t];pay(P,U.c);b.q.push({t,l:U.tt,T:U.tt});return 1}
 if(op==='c'){const b=S.b.find(b=>b.id===c[1]&&b.p===p);if(!b||!b.q.length)return 0;let i=b.q.length-1;if(typeof c[2]==='string'){while(i>=0&&b.q[i].t!==c[2])i--;if(i<0)return 0}const q=b.q.splice(i,1)[0];back(P,R.U[q.t].c,1);return 1}
 if(op==='g'){const A=R.AGE[P.age+1];if(P.aging>0||!A||!R.can(P,A.c))return 0;pay(P,A.c);P.aging=P.agT=A.t;return 1}
 if(op==='u'){const k=c[1];if(!Object.prototype.hasOwnProperty.call(R.UP,k)||P.upq||P.up[k]>=3||P.up[k]>=P.age||!S.b.some(b=>b.p===p&&b.k==='smith'&&b.bt<=0))return 0;const q=R.upCost(P,k);if(!R.can(P,q))return 0;pay(P,q);P.upq={k,l:20,T:20};return 1}
 if(op==='r'){if(!num(c[1])||!num(c[2]))return 0;P.rally=[cx(c[1]),cy(c[2])];return 1}
 if(op==='w'){const r=c[1];if(!R.RES.includes(r))return 0;if(r==='food'&&!foodOk(S,p))return 0;const cn=R.count(S,p);let L=S.u.filter(u=>u.p===p&&u.t==='worker'&&!u.j);if(!L.length){let q='',m=0;for(const k of R.RES)if(k!==r&&cn[k]>m){m=cn[k];q=k}if(!q)return 0;L=S.u.filter(u=>u.p===p&&u.t==='worker'&&!(u.j&&u.j.b)&&resOf(S,u)===q).sort((a,b)=>a.c-b.c||a.id-b.id)}return L.length?assign(S,L[0],r):0}
 if(op==='x'){const i=S.b.findIndex(b=>b.id===c[1]&&b.p===p);if(i<0)return 0;const b=S.b[i];if(b.k==='castle'&&S.b.filter(q=>q.p===p&&q.k==='castle'&&q.bt<=0).length<2&&b.bt<=0)return 0;back(P,R.B[b.k].c,b.bt>0?.8:.4);for(const q of b.q)back(P,R.U[q.t].c,1);S.b.splice(i,1);S.gv++;ev(S,'sell',{x:b.x,y:b.y});return 1}
 return 0};
// now: заповед от човек. Хората я изпълняват веднага, дори да се бият, и секунда и половина не се отплесват по врагове.
function move(S,L,x,y,tg,force,now){if(!L.length)return 0;let mx=0,my=0;for(const u of L){mx+=u.x;my+=u.y}mx/=L.length;my/=L.length;let dx=x-mx,dy=y-my;const l=hyp(dx,dy)||1;dx/=l;dy/=l;
 const rk={sword:0,knight:1,archer:2,worker:3};L.sort((p,q)=>rk[p.t]-rk[q.t]||p.id-q.id);const w=max(3,Math.ceil(Math.sqrt(L.length*2)));let gs=1e9;for(const u of L)gs=min(gs,R.U[u.t].spd);
 L.forEach((u,i)=>{const r=(i/w)|0,n=min(w,L.length-r*w),c=i%w-(n-1)/2;u.ox=cx(x-dx*r*36-dy*c*32+(L.length>1?(u.id*7%9)-4:0));u.oy=cy(y-dy*r*30+dx*c*29+(L.length>1?(u.id*5%9)-4:0));const old=u.lk?0:u.tg;u.tg=tg||(force||now?0:old);if(now){u.wu=0;u.nv=tg?0:S.k+45}u.lk=tg?1:0;u.fm=force?1:0;u.gs=force||L.length<2?0:gs;u.ar=0;u.hm=0;u.pk=-1;if(force||u.t==='worker')u.wu=0;if(u.t==='worker'){u.j=null;u.pj='';u.go=1}});return L.length}

// --- бой
function shoot(S,x,y,z,t,d,p,o){const D0=hyp(t.x-x,t.y-y),T=max(.22,D0/285),sc=t.t?3+D0*.035:8;const a=(rnd(S)+rnd(S)-1)*sc,b=(rnd(S)+rnd(S)-1)*sc*.7;
 S.pr.push({x0:x,y0:y,z0:z,x1:t.x+(t.vx||0)*T*.85+a,y1:t.y+(t.vy||0)*T*.85+b,z1:t.t?20:34,t:0,T,h:14+D0*.17,tg:t.id,d,p,o})}
function hurt(S,e,d,src){e.hp-=d;e.hit=S.t;if(src&&src.p!=null){e.by=src.p;S.P[e.p].al=S.t;S.P[e.p].ax=e.x;S.P[e.p].ay=e.y}}
function dmgU(S,u,tg){const U=R.U[u.t],P=S.P[u.p];let d=U.dmg*(u.t==='worker'?1:(1+.15*P.up.blade)*(1+.08*(P.age-1)));if(tg.t)d*=U.beat===tg.t?D.BEAT:1;else d*=U.bld*(1.05+.2*(P.age-1));return d}
const buckets=[];const BW=Math.ceil(R.W/48),BH=Math.ceil(R.H/48);for(let i=0;i<BW*BH;i++)buckets.push([]);let used=[];
const bk=(x,y)=>max(0,min(BH-1,(y/48)|0))*BW+max(0,min(BW-1,(x/48)|0));

R.step=S=>{
 if(S.over)return;const dt=R.TICK;S.k++;S.t=S.k/30;const k=S.k;
 for(const P of S.P)if(P.bot&&!P.out)bot(S,P);
 for(const P of S.P){if(P.aging>0&&(P.aging-=dt)<=0){P.aging=0;P.age++;for(const u of S.u)if(u.p===P.i&&u.t!=='worker'){u.hp*=1.07;u.mh*=1.07}for(const b of S.b)if(b.p===P.i&&b.k==='castle'){b.mh+=500;b.hp=min(b.mh,b.hp+700);ev(S,'age',{x:b.x,y:b.y,p:P.i,a:P.age})}}
  if(P.upq&&(P.upq.l-=dt)<=0){const q=P.upq.k;P.upq=null;P.up[q]++;if(q==='armor')for(const u of S.u)if(u.p===P.i&&u.t!=='worker'){const z=(1+.15*P.up.armor)/(.85+.15*P.up.armor);u.hp*=z;u.mh*=z}ev(S,'up',{p:P.i,u:q})}}
 // сгради
 for(const b of S.b){if(b.bt>0)continue;
  if(b.q.length){const q=b.q[0];q.l-=dt;if(q.l<=0){b.q.shift();const P=S.P[b.p],sx=b.x<R.W/2?1:-1,u=spawn(S,b.p,q.t,b.x+sx*(18+rnd(S)*20),b.y+b.r*.8+6);P.st.made++;if(q.t==='worker'){assign(S,u,autoRes(S,b.p,P.bot?botWant(S,P):0))||(u.ox=u.x,u.oy=u.y)}else{u.ox=cx(P.rally[0]+(rnd(S)-.5)*90);u.oy=cy(P.rally[1]+(rnd(S)-.5)*80);u.hm=1}ev(S,'unit',{x:u.x,y:u.y,p:b.p,t:q.t})}}
  if((b.k==='tower'||b.k==='castle')&&(b.cd-=dt)<=0){let t=null,bd=b.k==='castle'?200:225;for(const u of S.u)if(R.foe(S,u.p,b.p)){const d=hyp(u.x-b.x,u.y-b.y);if(d<bd){bd=d;t=u}}if(t){b.cd=b.k==='castle'?.9:1.05;shoot(S,b.x,b.y,b.k==='tower'?84:80,t,(b.k==='tower'?19:17)*(1+.2*(S.P[b.p].age-1)),b.p,0);ev(S,'bow',{x:b.x,y:b.y})}else b.cd=.25}}
 // хора
 const byId=new Map;for(const u of S.u){byId.set(u.id,u);u.px=u.x;u.py=u.y}for(const b of S.b)byId.set(b.id,b);const nodes=new Map;for(const n of S.n)nodes.set(n.id,n);
 const crowd=new Map;for(const u of S.u)if(u.tg&&u.t!=='archer')crowd.set(u.tg,(crowd.get(u.tg)||0)+1);
 for(const i of used)buckets[i].length=0;used=[];for(const u of S.u){const i=bk(u.x,u.y);if(!buckets[i].length)used.push(i);buckets[i].push(u)}
 const N=S.u.length,sm=S.rl>1?1.38:1,acc=S.rl>1?2:1;
 for(let i=0;i<N;i++){const u=S.u[i],U=R.U[u.t],mel=u.t!=='archer',wk=u.t==='worker';u.cd-=dt;
  let tg=byId.get(u.tg);if(tg&&(tg.hp<=0||!R.foe(S,tg.p,u.p))){tg=null;u.tg=0;u.lk=0;u.pk=-1}if(!tg&&u.tg){u.tg=0;u.lk=0}
  const rng=U.rng;
  if(!wk&&!u.fm&&!u.lk&&!(u.wu>0)&&!(u.nv>k)&&((k+u.id)%9===0||(!tg&&(k+u.id)%4===0))){
   let bd=u.t==='archer'?rng+30:u.t==='knight'?190:150,best=null;for(let j=0;j<N;j++){const e=S.u[j];if(e.hp<=0)continue;const ex=e.x-u.x,ey=e.y-u.y;if(ex>310||ex<-310||ey>310||ey<-310||!R.foe(S,e.p,u.p))continue;let d=hyp(ex,ey);if(d>bd*1.6)continue;if(U.beat===e.t)d*=.8;if(e.t==='worker')d*=1.25;if(mel)d+=max(0,(crowd.get(e.id)||0)-(e.id===u.tg?1:0)-1)*16;if(e.id===u.tg)d*=.7;if(d<bd){bd=d;best=e}}
   if(!best){let bb=130;for(const b of S.b)if(R.foe(S,b.p,u.p)){const d=hyp(b.x-u.x,b.y-u.y)-b.r-(mel?0:rng-40);if(d<bb){bb=d;best=b}}}
   tg=best;u.tg=best?best.id:0}
  let gx=u.ox,gy=u.oy,go=false,face=0,v=U.spd*sm,work=0;
  if(wk&&!u.tg&&u.j){const j=u.j,P=S.P[u.p];
   if(j.n){let n=nodes.get(j.n);
    if(u.ck&&u.ck!==j.r&&u.c>0){u.c=0;u.ck=''}
    if(u.c>=R.CARRY||(!n&&u.c>0)){if(!u.dr||!byId.has(u.dr)||(k+u.id)%60===0){const q=near(drops(S,u.p,j.r),u.x,u.y);u.dr=q?q.id:0}const q=byId.get(u.dr);if(q){const d=hyp(q.x-u.x,q.y-u.y);if(d<q.r+20){P.res[u.ck]=min(9999,P.res[u.ck]+u.c);P.st.got+=u.c;u.c=0;u.dr=0;u.pk=-1}else{gx=q.x;gy=q.y;go=true}}else{gx=u.x;gy=u.y}}
    else if(!n){if((k+u.id)%8===0){const m=bestNode(S,u.p,j.r,u.x,u.y,900);if(m){j.n=m.id;u.pk=-1}else if(j.r==='food'){const f=millFree(S,u.p,u.x,u.y);u.j=f?{f:f[0].id,i:f[1]}:null}else{u.j=null}}u.ox=gx=u.x;u.oy=gy=u.y}
    else{const nr=R.NODE[n.k].r+13,d=hyp(n.x-u.x,n.y-u.y);if(d>nr+4){gx=n.x;gy=n.y;go=true;/* ако пътят е затрупан, дървото може да е вътре в гората */if(n.k==='tree'&&d<62&&(k+u.id)%20===0){let q=n,qd=d;for(const o of S.n)if(o.k==='tree'){const z=hyp(o.x-u.x,o.y-u.y);if(z<qd-6){qd=z;q=o}}j.n=q.id}}else{work=1;face=n.x>=u.x?1:-1;u.ck=j.r;const g=1.5*(1+.2*P.up.tools)*(P.bot===3?1.12:P.bot===1?.8:1)*dt,a=min(g,n.a,R.CARRY-u.c);u.c+=a;n.a-=a}}}
   else if(j.f){const b=byId.get(j.f);if(!b){u.j=null;u.ox=u.x;u.oy=u.y}else{const fx=b.x-6+(j.i%3)*24,fy=b.y+30+((j.i/3)|0)*17,d=hyp(fx-u.x,fy-u.y);if(d>9){gx=fx;gy=fy;go=true}else{work=1;face=j.i&1?-1:1;u.ck='food';u.c+=1.05*(1+.2*P.up.tools)*(P.bot===3?1.12:P.bot===1?.8:1)*dt;if(u.c>=6){P.res.food=min(9999,P.res.food+u.c);P.st.got+=u.c;u.c=0}}}}
   else if(j.b){const b=byId.get(j.b);if(!b||(b.bt<=0&&b.hp>=b.mh-1)){u.j=null;let q=null,qd=500;for(const o of S.b)if(o.p===u.p&&o.bt>0){const d=hyp(o.x-u.x,o.y-u.y);if(d<qd){qd=d;q=o}}
      const dr=b&&R.B[b.k].drop;if(q)u.j={b:q.id};else if(dr&&b.k!=='castle'){let r=dr[0];if(b.k==='mine'){const g=near(S.n.filter(n=>n.k==='gold'||n.k==='stone'),b.x,b.y);r=g?R.NODE[g.k].res:'gold'}if(b.k==='mill'){const f=millFree(S,u.p,b.x,b.y);if(f)u.j={f:f[0].id,i:f[1]}}else assign(S,u,r)}else if(u.pj)assign(S,u,u.pj);if(!u.j){u.ox=u.x;u.oy=u.y}u.pk=-1}
     else{const d=hyp(b.x-u.x,b.y-u.y);if(d>b.r+22){gx=b.x;gy=b.y;go=true}else{work=2;face=b.x>=u.x?1:-1;if(b.bt>0){const q=dt/(1+.35*(b.wk||0));b.wn=(b.wn||0)+1;b.bt-=q;b.hp=min(b.mh,b.hp+b.mh*.9*q/b.bT);if(b.bt<=0){b.bt=0;S.gv++;ev(S,'done',{x:b.x,y:b.y,p:b.p,b:b.k,id:b.id})}}else b.hp=min(b.mh,b.hp+14*dt)}}}
   if(u.j&&go){const q=nav(S,u,gx,gy);gx=q[0];gy=q[1]}
  }else if(tg&&!u.fm){const rr=(tg.r||9)+rng,d=hyp(tg.x-u.x,tg.y-u.y);face=tg.x>=u.x?1:-1;
   if(d<=rr+3){if(u.cd<=0&&!(u.wu>0)){u.cd=U.rate*(.92+rnd(S)*.16);u.wu=u.t==='archer'?.42:u.t==='knight'?.2:.26;u.wt=tg.id;u.as=S.t}
    else if(!mel&&tg.t&&d<46&&!(u.wu>0)&&u.cd>.35){gx=u.x-(tg.x-u.x);gy=u.y-(tg.y-u.y);go=true;v*=.6}}
   else if(!(u.wu>0)){const q=nav(S,u,tg.x,tg.y);gx=q[0];gy=q[1];go=true;if(u.lk&&u.gs&&d>260)v=min(v,u.gs*sm)}
  }else{const l=hyp(gx-u.x,gy-u.y);if(l>(u.ar?(wk?14:20):6)){go=true;u.ar=0;if(u.gs&&!u.fm)v=min(v,u.gs*sm);if(l>50){const q=nav(S,u,gx,gy);gx=q[0];gy=q[1]}}else{u.ar=1;u.fm=0;u.go=0}}
  u.wk=work;
  if(u.wu>0&&(u.wu-=dt)<=0){u.wu=0;const t=byId.get(u.wt);if(t&&t.hp>0){const d=hyp(t.x-u.x,t.y-u.y),nx=(t.x-u.x)/(d||1),ny=(t.y-u.y)/(d||1);let dm=dmgU(S,u,t)*(.86+rnd(S)*.28);
    if(!mel)shoot(S,u.x+nx*10,u.y,34,t,dm*1.12,u.p,u.id);
    else if(d<(t.r||9)+rng+16){let push=u.t==='knight'?55:24,kk='hit';
     if(u.t==='knight'&&u.ch>.65){const br=t.t==='sword';dm*=br?1.1:1.7;push=br?60:150;kk='charge';for(const e of S.u)if(e!==t&&R.foe(S,e.p,u.p)&&hyp(e.x-t.x,e.y-t.y)<28){hurt(S,e,dm*.3,u);e.vx+=nx*70;e.vy+=ny*50}}
     else if(t.t==='sword'&&rnd(S)<.16){dm*=.25;push*=.6;kk='block'}
     u.ch=0;hurt(S,t,dm,u);if(t.t){const w=t.t==='knight'?.45:1;t.vx+=nx*push*w;t.vy+=ny*push*w*.8}
     ev(S,t.t?kk:'bash',{x:(u.x+t.x)/2,y:t.t?t.y-24:u.y-26})}}}
  let dx=0,dy=0;if(go){dx=gx-u.x;dy=gy-u.y;const l=hyp(dx,dy)||1;dx/=l;dy/=l;const own=wk&&u.j?(u.c>=R.CARRY?u.dr:u.j.b||u.j.f||0):0;
   for(const b of S.b){if(b.id===u.tg||b.id===own)continue;const bx=b.x-u.x,by=(b.y-u.y)*1.25;if(bx>110||bx<-110||by>110||by<-110)continue;const bd=hyp(bx,by);if(bd<b.r+20&&l>b.r*.6){const dot=(dx*bx+dy*by)/(bd||1);if(dot>0){const c=bx*dy-by*dx>=0?1:-1;dx=-by/bd*c;dy=bx/bd*c}}}
   if(!tg||u.fm)v*=min(1,.3+l/(u.pa&&u.pa.length>2?12:40));if(wk&&u.c>3)v*=.9}
  // заобикаля другите; работниците си минават почти свободно
  let sx=0,sy=0;const X0=(u.x/48)|0,Y0=(u.y/48)|0;for(let Y=max(0,Y0-1);Y<=min(BH-1,Y0+1);Y++)for(let X=max(0,X0-1);X<=min(BW-1,X0+1);X++){const L=buckets[Y*BW+X];for(let q=0;q<L.length;q++){const e=L[q];if(e===u||(wk&&e.p===u.p))continue;const ex=u.x-e.x,ey=(u.y-e.y)*1.3;if(ex>44||ex<-44||ey>44||ey<-44||(e.t==='worker'&&e.p===u.p))continue;const d=hyp(ex,ey)||.5,RR=(u.t==='knight'?24:17)+(e.t==='knight'?19:12);if(d<RR){const w=(RR-d)/RR;sx+=ex/d*w;sy+=ey/d*w;if(go&&e.p===u.p&&(dx*-ex+dy*-ey)/d>.6){const c=(u.id&1)?1:-1;sx+=-dy*c*w*.9;sy+=dx*c*w*.9}}}}
  const still=!go&&!(hyp(sx,sy)>.45);let wx=go?dx*v+sx*v*.75:still?0:sx*18,wy=go?(dy*v+sy*v*.75)*.92:still?0:sy*18;const wl=hyp(wx,wy);if(wl>v){wx*=v/wl;wy*=v/wl}
  const ax=wx-u.vx,ay=wy-u.vy,al=hyp(ax,ay),am=(u.t==='knight'?125:230)*acc*dt,q=al>am?am/al:1;u.vx+=ax*q;u.vy+=ay*q;u.x+=u.vx*dt;u.y+=u.vy*dt;
  const sp=hyp(u.vx,u.vy);u.mv=go&&sp>7?1:0;u.ch=u.t==='knight'?max(0,min(1,u.ch+(sp>58*sm?dt*1.5:-dt*.8))):0;
  if(face&&(u.wu>0||sp<14||u.vx*face>0))u.f=face;else if(abs(u.vx)>9)u.f=u.vx>0?1:-1}
 for(const b of S.b){b.wk=b.wn?b.wn-1:0;b.wn=0}
 // телата не се застъпват, дърветата и сградите не се пресичат
 const g=grid(S);
 for(let i=0;i<N;i++){const a=S.u[i],aw=a.t==='worker';if(!aw){const X0=(a.x/48)|0,Y0=(a.y/48)|0;for(let Y=max(0,Y0-1);Y<=min(BH-1,Y0+1);Y++)for(let X=max(0,X0-1);X<=min(BW-1,X0+1);X++){const L=buckets[Y*BW+X];for(let q=0;q<L.length;q++){const b=L[q];if(b.id<=a.id||b.t==='worker')continue;const dx=b.x-a.x,dy=(b.y-a.y)*1.3;if(dx>36||dx<-36||dy>36||dy<-36)continue;const RR=(a.t==='knight'?17:12)+(b.t==='knight'?17:12),d=hyp(dx,dy)||.1;if(d<RR){const ma=a.mv?1:.35,mb=b.mv?1:.35,p=(RR-d)/d*.34/(ma+mb);a.x-=dx*p*ma;a.y-=dy*p*.7*ma;b.x+=dx*p*mb;b.y+=dy*p*.7*mb}}}
   if(g.c[cell(a.x,a.y)])for(const n of S.n){const dx=a.x-n.x,dy=a.y-n.y;if(dx>40||dx<-40||dy>40||dy<-40||n.k==='wheat')continue;const d=hyp(dx,dy)||1,RR=n.k==='tree'?15:36;if(d<RR){a.x+=dx/d*(RR-d)*.4;a.y+=dy/d*(RR-d)*.4}}}
  if(!(aw&&a.j&&a.j.f))for(const b of S.b){const dx=a.x-b.x,dy=(a.y-b.y)*1.25;if(dx>90||dx<-90||dy>90||dy<-90)continue;const d=hyp(dx,dy)||1,RR=b.r+5;if(d<RR){a.x+=dx/d*(RR-d)*.5;a.y+=dy/d*(RR-d)*.4}}
  a.x=cx(a.x);a.y=cy(a.y)}
 // стрели
 for(let i=S.pr.length;i--;){const p=S.pr[i];p.t+=dt;if(p.t<p.T)continue;S.pr.splice(i,1);let t=byId.get(p.tg);if(t&&t.hp<=0)t=null;
  if(!(t&&!t.t)){let bd=15,h=null;for(const u of S.u)if(u.hp>0){const dx=u.x-p.x1,dy=u.y-p.y1;if(dx>22||dx<-22||dy>22||dy<-22||!R.foe(S,u.p,p.p))continue;const d=hyp(dx,dy*1.2)*(u===t?.7:1);if(d<bd){bd=d;h=u}}t=h}
  if(t){const bl=t.t==='sword'&&rnd(S)<.1;hurt(S,t,p.d*(bl?.3:1),{p:p.p});ev(S,bl?'block':'arrow',{x:t.t?t.x:p.x1,y:t.t?t.y-26:p.y1-p.z1})}else ev(S,'miss',{x:p.x1,y:p.y1,dx:p.x1-p.x0})}
 // изчерпани залежи и смърт
 for(let i=S.n.length;i--;)if(S.n[i].a<=0){const n=S.n[i];S.n.splice(i,1);S.gv=(S.gv||0)+1;ev(S,'gone',{x:n.x,y:n.y,n:n.k,id:n.id,g:n.g})}
 for(let i=S.u.length;i--;){const u=S.u[i];if(u.hp<=0){S.u.splice(i,1);S.P[u.p].st.lost++;if(u.by!=null&&S.P[u.by])S.P[u.by].st.kill++;ev(S,'die',{x:u.x,y:u.y,t:u.t,p:u.p,f:u.f,vx:u.vx})}}
 let fell=0;for(let i=S.b.length;i--;){const b=S.b[i];if(b.hp<=0){S.b.splice(i,1);S.gv++;ev(S,'ruin',{x:b.x,y:b.y,b:b.k,p:b.p});if(b.k==='castle')fell=1}}
 if(fell){for(const P of S.P)if(!P.out&&!S.b.some(b=>b.p===P.i&&b.k==='castle'&&b.bt<=0)){P.out=S.t||1;for(const u of S.u)if(u.p===P.i){u.hp=0;ev(S,'die',{x:u.x,y:u.y,t:u.t,p:u.p,f:u.f,vx:0})}S.u=S.u.filter(u=>u.hp>0);for(let i=S.b.length;i--;){const b=S.b[i];if(b.p===P.i){S.b.splice(i,1);S.gv++;ev(S,'ruin',{x:b.x,y:b.y,b:b.k,p:b.p})}}ev(S,'out',{p:P.i})}
  const T=new Set(S.P.filter(P=>!P.out).map(P=>P.team));if(T.size<2){S.over=1;S.win=T.size?[...T][0]:-1}}
};
// контролно число: ако две устройства се разминат, личи веднага
R.hash=S=>{let h=S.rs|0;const m=v=>{h=Math.imul(h^(v|0),16777619)};for(const u of S.u){m(u.id);m(u.x*64);m(u.y*64);m(u.hp*16)}for(const b of S.b){m(b.id);m(b.hp*8)}for(const P of S.P)for(const r of R.RES)m(P.res[r]*8);return h>>>0};

// --- бот: събира, строи, минава епохи и напада; играе със същите заповеди като човек
const LV=[null,{ev:75,work:12,first:210,grow:4,sz:7,brk:1},{ev:36,work:19,first:165,grow:5,sz:11,brk:2},{ev:20,work:25,first:140,grow:6,sz:14,brk:3}];
function botWant(S,P){const W=P.age<2?{food:.44,wood:.42,gold:.08,stone:.06}:P.age<3?{food:.38,wood:.32,gold:.2,stone:.1}:{food:.4,wood:.28,gold:.27,stone:.05};for(const r of R.RES)if(P.res[r]>450)W[r]*=.3;const t=W.food+W.wood+W.gold+W.stone;for(const r of R.RES)W[r]/=t;return W}
function spot(S,p,k,x,y,r0,r1){for(let i=0;i<26;i++){const r=r0+(r1-r0)*i/26,a=rnd(S)*2-1,b=(1-abs(a))*(rnd(S)<.5?-1:1),l=hyp(a,b)||1,q=[x+a/l*r,y+b/l*r*.85];if(R.canPlace(S,p,k,q[0],q[1]))return q}return null}
function bot(S,P){const L=LV[P.bot]||LV[2],p=P.i,A=P.ai;if((S.k+p*7)%L.ev)return;const c=R.count(S,p),pop=R.pop(S,p),cap=R.cap(S,p),mine=S.b.filter(b=>b.p===p),have=k=>mine.filter(b=>b.k===k).length,busy=mine.filter(b=>b.bt>0),H=P.home,cas=mine.find(b=>b.k==='castle'&&b.bt<=0);if(!cas)return;
 const army=S.u.filter(u=>u.p===p&&u.t!=='worker'),do_=(...a)=>R.cmd(S,p,a),aff=k=>R.can(P,R.B[k].c);
 // недовършен строеж без майстор
 for(const b of busy)if(!S.u.some(u=>u.p===p&&u.j&&u.j.b===b.id)){const w=near(S.u.filter(u=>u.p===p&&u.t==='worker'),b.x,b.y);if(w)do_('a',[w.id],b.id)}
 // работници
 let qw=0;for(const b of mine)for(const q of b.q)if(q.t==='worker')qw++;const want=min(L.work,R.popMax(S)*.45);
 if(c.worker+qw<want&&qw<(P.bot>2?2:1))do_('t','worker');
 const W=botWant(S,P);if(c.idle)do_('w',autoRes(S,p,W));else if(c.worker>6){const n=c.food+c.wood+c.gold+c.stone;let lo='',ld=.13;for(const r of R.RES){const d=W[r]-c[r]/(n||1);if(d>ld){ld=d;lo=r}}if(lo)do_('w',lo)}
 // строежи
 const sx=H[0]<R.W/2?1:-1,sy=H[1]<R.H/2?1:-1;
 if(busy.length<(P.bot>2?2:1)){let k='',q=null;const wheat=S.n.some(n=>n.k==='wheat'&&hyp(n.x-H[0],n.y-H[1])<330&&n.a>250),slots=have('mill')*6;
  if(cap-pop<5&&cap<R.popMax(S))k='house';
  else if(!have('sawmill')&&c.worker>=6)k='sawmill';
  else if(((!wheat&&slots<c.worker*.5)||(c.worker>=11&&!slots)||(wheat?0:c.food>=slots&&slots<18&&c.worker>13)))k='mill';
  else if(!have('barracks')&&(S.t>55||c.worker>=9))k='barracks';
  else if(!have('mine')&&c.worker>=10)k='mine';
  else if(P.age>1&&!have('smith')&&have('barracks')&&P.bot>1)k='smith';
  else if(have('barracks')<L.brk&&S.t>200*have('barracks')&&c.worker>=want*.7)k='barracks';
  else if(P.age>1&&have('tower')<P.bot-1+(S.t>500?1:0)&&P.res.stone>220)k='tower';
  if(k&&aff(k)){
   if(k==='sawmill'){const n=bestNode(S,p,'wood',H[0],H[1]);if(n)q=spot(S,p,k,n.x,n.y,50,170)}
   else if(k==='mine'){const n=bestNode(S,p,'gold',H[0],H[1]);if(n)q=spot(S,p,k,n.x,n.y,70,190)}
   else if(k==='tower')q=spot(S,p,k,H[0]+sx*200,H[1]+sy*150,0,160);
   else q=spot(S,p,k,H[0]+(k==='barracks'?sx*150:0),H[1]+(k==='barracks'?sy*110:0),k==='barracks'?20:120,330);
   if(q)do_('b',k,Math.round(q[0]),Math.round(q[1]))}}
 // епоха и подобрения
 const nx=R.AGE[P.age+1],save=nx&&!P.aging&&c.worker>=want*.75&&army.length>=(P.age<2?4:8)&&S.t>(P.age<2?120:330);
 if(save)do_('g');if(have('smith')&&!P.upq&&!save){for(const k of P.bot>2?['blade','armor','tools']:['blade','armor'])if(do_('u',k))break}
 // войска: това, което бие най-многото при врага
 const foes={sword:1,archer:1,knight:P.age>1?1:0};for(const u of S.u)if(u.t!=='worker'&&R.foe(S,u.p,p))foes[u.t]++;
 if(!(save&&army.length>=6+P.bot*2)&&c.worker>=min(9,want*.6)){let t='sword',bs=-1;const w={sword:.9+foes.knight*.25,archer:.8+foes.sword*.2,knight:P.age>1?.8+foes.archer*.22:0};for(const k in w){const s=w[k]/(1+c[k]*.35)*(.6+rnd(S)*.8);if(s>bs&&R.can(P,R.U[k].c)){bs=s;t=k}}if(bs>0)do_('t',t)}
 // защита, нападение, отстъпление
 let thr=null,td=560;for(const u of S.u)if(R.foe(S,u.p,p)&&u.t!=='worker')for(const b of mine){const d=hyp(u.x-b.x,u.y-b.y);if(d<260&&hyp(u.x-H[0],u.y-H[1])<td){thr=u;td=hyp(u.x-H[0],u.y-H[1])}}
 if(thr){const L2=army.filter(u=>(A.mode!==1||u.hm)&&!u.tg&&hyp(u.x-thr.x,u.y-thr.y)>130);if(L2.length){do_('m',L2.map(u=>u.id),thr.x,thr.y);if(A.mode===1)for(const u of L2)u.hm=1}if(A.mode!==1)return}
 if(A.mode===1){const out=army.filter(u=>!u.hm),e=S.P[A.tg],ec=e&&!e.out&&S.b.find(b=>b.p===A.tg&&b.k==='castle');
  if(!ec||out.length<A.n0*.34){A.mode=0;A.at=S.t+(P.bot>2?38:P.bot>1?60:95);if(out.length)do_('m',out.map(u=>u.id),P.rally[0],P.rally[1],ec?1:0);return}
  const idle=out.filter(u=>!u.tg);if(idle.length)do_('a',idle.map(u=>u.id),ec.id);return}
 const need=L.sz+A.wave*L.grow;if(S.t>L.first&&S.t>A.at&&army.length>=min(need,R.popMax(S)*.5)){let b=null,bd=1e9;for(const Q of S.P)if(!Q.out&&Q.team!==P.team){const d=hyp(Q.home[0]-H[0],Q.home[1]-H[1])+rnd(S)*500;if(d<bd){bd=d;b=Q}}
  if(b){A.mode=1;A.tg=b.i;A.wave++;A.n0=army.length;for(const u of army)u.hm=0;const ec=S.b.find(x=>x.p===b.i&&x.k==='castle');if(ec){do_('a',army.map(u=>u.id),ec.id);for(const u of army){u.lk=0;u.tg=0}move(S,army,ec.x+(ec.x<R.W/2?120:-120),ec.y+60,0,0);ev(S,'raid',{p,to:b.i})}}}
}
G.Rts=R;if(typeof module!=='undefined')module.exports=R;
})(typeof window!=='undefined'?window:globalThis);
