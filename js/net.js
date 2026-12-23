// Игра в мрежа. Домакинът подрежда заповедите, всички смятат една и съща игра от тях.
// Две връзки с еднакво поведение: „стая“ на страницата в Claude и директна връзка (PeerJS) на самостоятелния сайт.
(function(){
const N=window.Net={on:null};
const pid=(()=>{const mk=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('');try{let p=sessionStorage.getItem('rk_pid');if(!p){p=mk();sessionStorage.setItem('rk_pid',p)}return p}catch(e){return mk()}})();
N.pid=pid;const inClaude=()=>!!(window.claude&&window.claude.use);
const to=(p,ms,e)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error(e)),ms))]);
// --- връзка 1: стая в Claude
async function roomT(code,host,cb){const room=await to(window.claude.use('room'),25000,'nonet').catch(()=>null);if(!room)throw new Error('nonet');
 let R;try{R=await to(room.join('rk-'+code),12000,'nonet')}catch(e){throw new Error('nonet')}
 const off=R.onPeers(({peers})=>{for(const p of peers){if(p.sameTab||!p.presence)continue;const s=p.presence.s;if(s&&typeof s==='object')cb(p.peer,s)}},()=>cb(null,null));
 return{set:s=>{R.presence({s}).catch(()=>{})},each:null,close(){try{off();R.leave()}catch(e){}},rate:100}}
// --- връзка 2: директно между браузърите
let lib=null;const load=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/peerjs.min.js';s.onload=ok;s.onerror=()=>{lib=null;no(new Error('nonet'))};document.head.append(s)}));
async function peerT(code,host,cb){await load();const id='raven-kingdom-'+code,opt=window.__peerOpts||{};
 return to(new Promise((ok,no)=>{const P=host?new window.Peer(id,opt):new window.Peer(opt),conns=new Map;let up=false,closed=false,last=null,main=null;
  const api={set(s){last=s;for(const c of conns.values())if(c.open&&c.dataChannel&&c.dataChannel.bufferedAmount<2e5)c.send(s)},close(){closed=true;P.destroy()},rate:66};
  const wire=c=>{conns.set(c.peer,c);c.on('data',d=>{if(d&&typeof d==='object')cb(c.peer,d)});c.on('close',()=>{conns.delete(c.peer);if(!host&&!closed)retry()});c.on('open',()=>{if(!up){up=true;ok(api)}if(last)c.send(last)})};
  let tries=0;const retry=()=>{if(closed||tries++>20)return;setTimeout(()=>{if(closed)return;try{if(P.disconnected&&!P.destroyed)P.reconnect();main=P.connect(id,{reliable:true,serialization:'json'});if(main)wire(main)}catch(e){}},1500)};
  P.on('open',()=>{if(host){if(!up){up=true;ok(api)}}else if(!main){main=P.connect(id,{reliable:true,serialization:'json'});wire(main)}});
  P.on('connection',c=>{if(host){if(conns.size<8)wire(c);else c.close()}else c.close()});P.on('disconnected',()=>{if(!closed)setTimeout(()=>{if(!closed&&!P.destroyed)P.reconnect()},2000)});
  P.on('error',e=>{if(up)return;const t=e&&e.type;P.destroy();no(new Error(t==='peer-unavailable'?'noroom':t==='unavailable-id'?'taken':'nonet'))})}),25000,'nonet')}
const open=(c,h,cb)=>inClaude()?roomT(c,h,cb):peerT(c,h,cb);
const txt=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,n);N.txt=txt;
const LIM=1350;
// парче от дневника на заповедите от ред a нататък, докъдето се побира
function part(H,a){const c=[];let z=0,i=a;for(;i<H.log.length;i++){const l=JSON.stringify(H.log[i]).length+1;if(z+l>LIM&&c.length)break;z+=l;c.push(H.log[i])}return{a,c,k:i<H.log.length?H.log[i][0]-1:H.k}}
// ============ домакин
N.host=async(name,opt,cb)=>{let T,code;const H={host:true,ph:'lobby',opt,name,guests:new Map,log:[],k:0,cfg:null,hs:new Map,bad:false,me:0};
 const hear=(from,s)=>{if(!from||s.h||typeof s.id!=='string'||s.id.length>20||s.v!==N.ver)return;let g=H.guests.get(s.id);if(!g){if(H.ph==='lobby'){if(H.guests.size>=3)return}else if(!H.cfg.ps.some(p=>p.id===s.id))return;g={id:s.id,name:txt(s.n,14)||'?',ack:0,seq:0,at:0,slot:-1,on:true};H.guests.set(s.id,g);if(H.cfg)g.slot=H.cfg.ps.findIndex(p=>p.id===s.id);H.dirty=true}
  if(H.ph==='lobby'&&s.bye){H.guests.delete(s.id);H.dirty=true;return}
  const now=performance.now();if(!(s.t>=0)||s.t!==g.t||s.e!==g.e){g.t=s.t;g.at=now}if(s.e!==g.e){g.e=s.e;g.ack=0;g.seq=0}if(H.ph==='lobby')g.name=txt(s.n,14)||'?';
  if(H.ph==='play'){if(Number.isInteger(s.a)&&s.a>=0&&s.a<=H.log.length)g.ack=Math.max(g.ack,s.a);if(Array.isArray(s.q))for(const e of s.q){if(!Array.isArray(e)||e[0]!==g.seq+1||!Array.isArray(e[1]))continue;g.seq++;const c=e[1];if(c[0]==='bot'||c[0]==='hum'||JSON.stringify(c).length>900)continue;H.queue.push([g.slot,c])}
   if(Array.isArray(s.hs)&&H.hs.has(s.hs[0])&&H.hs.get(s.hs[0])!==s.hs[1]&&!H.bad){H.bad=true;cb('desync')}if(s.bye&&g.on){g.on=false;H.queue.push([g.slot,['bot']]);cb('left',g)}}};
 for(let i=0;;i++){code=String(10000+Math.random()*90000|0);try{T=await open(code,true,hear);break}catch(e){if(e.message!=='taken'||i>4)throw e}}
 H.code=code;H.queue=[];let n=0;
 H.pub=()=>{n++;const o={h:1,v:N.ver,n,ph:H.ph};if(H.ph==='lobby'){o.l=[name,...[...H.guests.values()].map(g=>g.name)];o.ids=[pid,...H.guests.keys()];o.opt=H.opt}
  else{o.cfg=H.cfg;const L=[...H.guests.values()].filter(g=>g.on&&g.slot>=0);const fresh=L.filter(g=>H.log.length-g.ack<=40),old=L.filter(g=>H.log.length-g.ack>40).sort((a,b)=>a.ack-b.ack)[0];o.m=part(H,fresh.length?Math.min(...fresh.map(g=>g.ack)):H.log.length);if(old){o.r=part(H,old.ack);o.r.p=old.id}o.s={};for(const g of L)o.s[g.id]=[g.seq,g.e]}
  T.set(o)};
 H.timer=setInterval(()=>{const now=performance.now();for(const g of H.guests.values()){const gone=now-g.at>(H.ph==='lobby'?6000:14000);if(H.ph==='lobby'){if(gone){H.guests.delete(g.id);H.dirty=true}}else if(gone&&g.on){g.on=false;H.queue.push([g.slot,['bot']]);cb('left',g)}else if(!gone&&!g.on&&!g.bye){g.on=true;H.queue.push([g.slot,['hum']]);cb('back',g)}}if(H.dirty){H.dirty=false;cb('lobby')}H.pub()},T.rate);
 H.start=cfg=>{H.cfg=cfg;H.ph='play';for(const g of H.guests.values()){g.slot=cfg.ps.findIndex(p=>p.id===g.id);g.at=performance.now()}H.pub()};
 // вика се преди всяка стъпка k+1: връща заповедите, които влизат в сила сега
 H.take=k=>{const L=H.queue;H.queue=[];for(const[p,c]of L)H.log.push([k,p,c]);H.k=k;return L};
 H.send=c=>H.queue.push([H.me,c]);H.close=()=>{clearInterval(H.timer);T.set({h:1,v:N.ver,n:++n,ph:'end'});setTimeout(()=>T.close(),400)};return H};
// ============ гост
N.join=async(code,name,cb)=>{const J={host:false,ph:'wait',code,log:[],k:0,q:[],seq:0,cfg:null,at:performance.now(),hs:null,me:-1};let T,n=0;const e=Math.random()*1e9|0;
 const eat=m=>{if(!m||!Array.isArray(m.c)||!Number.isInteger(m.a)||m.a>J.log.length)return;for(let i=J.log.length-m.a;i<m.c.length;i++){const l=m.c[i];if(!Array.isArray(l)||!Number.isInteger(l[0])||!Array.isArray(l[2]))return;J.log.push(l)}if(m.a+m.c.length>=J.log.length&&Number.isInteger(m.k))J.k=Math.max(J.k,m.k)};
 const hear=(from,s)=>{if(!from){cb('lost');return}if(!s.h)return;if(J.hid&&J.hid!==from&&J.ph==='play'&&!s.cfg)return;if(s.n===J.hn&&from===J.hid)return;J.hid=from;J.hn=s.n;J.at=performance.now();if(s.v!==N.ver){cb('ver');return}
  if(s.ph==='end'){cb('end');return}
  if(s.ph==='lobby'){J.ph='lobby';const L=Array.isArray(s.l)?s.l.slice(0,4).map(x=>txt(x,14)):[];const k=JSON.stringify([L,s.ids,s.opt]);if(k!==J.lk){J.lk=k;J.list=L;J.ids=Array.isArray(s.ids)?s.ids:[];J.opt=s.opt||{};cb('lobby')}return}
  if(s.ph==='play'&&s.cfg&&Array.isArray(s.cfg.ps)){if(J.ph!=='play'){const me=s.cfg.ps.findIndex(p=>p&&p.id===pid);if(me<0){cb('busy');return}J.cfg=s.cfg;J.me=me;J.ph='play';cb('start')}
   eat(s.m);if(s.r&&s.r.p===pid)eat(s.r);const a=s.s&&s.s[pid];if(a&&a[1]===e)J.q=J.q.filter(x=>x[0]>a[0])}};
 T=await open(code,false,hear);const pub=J.pub=()=>{const o={v:N.ver,id:pid,e,n:txt(name,14),t:++n,a:J.log.length};let z=0;o.q=[];for(const x of J.q){z+=JSON.stringify(x).length;if(z>2500&&o.q.length)break;o.q.push(x)}if(J.hs)o.hs=J.hs;if(J.bye)o.bye=1;T.set(o)};
 J.timer=setInterval(pub,T.rate);pub();J.send=c=>{J.q.push([++J.seq,c]);pub()};J.quiet=()=>performance.now()-J.at;J.close=()=>{J.bye=1;pub();clearInterval(J.timer);setTimeout(()=>T.close(),400)};return J};
N.ver='0.4.0';if(inClaude())try{window.claude.use('room').catch(()=>{})}catch(e){}
})();
