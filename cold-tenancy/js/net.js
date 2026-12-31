// Online play. Every route is tried at the same time: six public relays, plus a direct link when the network allows one.
// Anything that matters is numbered and resent until the other side confirms it, so a slow or dying route loses nothing.
const PRE='cold-tenancy-15-',BASE='sollidd/ct2/',DROP=45000;
const RELAYS=()=>window.CT_RELAYS||['wss://mqtt.eclipseprojects.io:443/mqtt','wss://test.mosquitto.org:443/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt-dashboard.com:8884/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pkt=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n/128|0;if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
class Relay{
 constructor(url,sub,pub,cb){Object.assign(this,{url,sub,pub,cb,up:false,dead:false,back:800});this.open()}
 open(){if(this.dead)return;this.buf=new Uint8Array(0);let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return this.retry()}
  w.binaryType='arraybuffer';
  const guard=setTimeout(()=>{if(!this.up)w.close()},9000);
  w.onopen=()=>w.send(pkt(0x10,[...str('MQTT'),4,2,0,40,...str('s'+rid())]));
  w.onmessage=e=>{if(w===this.ws)this.feed(new Uint8Array(e.data))};
  w.onclose=()=>{clearTimeout(guard);if(w!==this.ws)return;this.up=false;clearInterval(this.ping);this.retry()};
 }
 retry(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),this.back);this.back=Math.min(8000,this.back*1.7)}
 feed(d){let b=new Uint8Array(this.buf.length+d.length);b.set(this.buf);b.set(d,this.buf.length);
  for(;;){if(b.length<2)break;let i=1,n=0,m=1,c;do{if(i>=b.length||i>4){this.buf=b;return}c=b[i++];n+=(c&127)*m;m*=128}while(c&128);
   if(b.length<i+n)break;const t=b[0]>>4,p=b.subarray(i,i+n);
   if(t==2){if(p[1]===0)this.ws.send(pkt(0x82,[0,1,...str(this.sub),0]));else this.ws.close()}
   else if(t==9){this.up=true;this.back=800;clearInterval(this.ping);this.ping=setInterval(()=>this.raw(new Uint8Array([0xC0,0])),20000)}
   else if(t==3){const l=p[0]<<8|p[1],q=b[0]>>1&3;let o;try{o=JSON.parse(dec.decode(p.subarray(2+l+(q?2:0))))}catch(e){}if(o&&typeof o=='object')this.cb(o)}
   b=b.slice(i+n)}
  this.buf=b}
 raw(u){if(this.ws&&this.ws.readyState==1)this.ws.send(u)}
 send(u){if(this.up)this.raw(u)}
 close(){this.dead=true;this.up=false;clearInterval(this.ping);clearTimeout(this.rt);try{this.ws.close()}catch(e){}}
}
const pub=(t,o)=>pkt(0x30,[...str(t),...enc.encode(JSON.stringify(o))]);
const now=()=>performance.now();
function lib(){return window.Peer?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/peerjs.min.js';s.onload=r;s.onerror=()=>j(Error('no direct link'));document.head.append(s)})}
// one player at the other end, over whichever routes reach them
class Link{constructor(net,far){Object.assign(this,{net,far,n:0,seen:0,eid:0,ack:0,out:[],st:null,heard:now(),wins:net.rs.map(()=>0),want:-1,dc:null,dcAt:0,lat:0,echo:0,echoAt:0,open:true})}
 get direct(){return!!(this.dc&&this.dc.open&&now()-this.dcAt<2500)}
 put(d){if(d.t=='hb')return;if(d.t=='s'||d.t=='p')this.st=d;else{this.out.push([++this.eid,d]);this.soon=true}}
 tick(){const k=++this.n;let best=-1,bw=0;this.wins.forEach((w,i)=>{if(w>bw){bw=w;best=i}});if(k%40==0)this.wins=this.wins.map(w=>w*.5);
  const o={i:this.net.me,to:this.far,n:k,a:this.ack,b:best,t:Math.round(now()),r:this.echo?[this.echo,Math.round(now()-this.echoAt)]:0};if(this.pid)o.p=this.pid;if(this.st)o.s=this.st;if(this.out.length)o.e=this.out.slice(0,16);
  const quiet=now()-this.heard>1200;if(this.dc&&this.dc.open)try{this.dc.send(o)}catch{}
  if(this.direct&&!quiet&&k%20)return;const u=pub(this.net.topic(this.far),o),R=this.net.rs,all=quiet||this.want<0||!R[this.want]?.up||k%12==0;R.forEach((r,i)=>{if(all||i==this.want)r.send(u)})}
 got(o,ri){if(!Number.isFinite(o.n))return;if(ri<0)this.dcAt=now();if(o.n<=this.seen)return;this.seen=o.n;this.heard=now();if(ri>=0)this.wins[ri]++;if(Number.isInteger(o.b))this.want=o.b;if(Number.isFinite(o.t)){this.echo=o.t;this.echoAt=now()}
  if(Array.isArray(o.r)){const l=now()-o.r[0]-o.r[1];if(l>=0&&l<20000)this.lat=this.lat?this.lat*.85+l*.15:l}
  if(Number.isFinite(o.a))this.out=this.out.filter(e=>e[0]>o.a);
  if(Array.isArray(o.e))for(const e of o.e)if(Array.isArray(e)&&e[0]===this.ack+1){this.ack=e[0];this.soon=true;if(e[1]&&typeof e[1]=='object')this.net.on(e[1],this.pid||0)}
  if(o.s&&typeof o.s=='object')this.net.on(o.s,this.pid||0)}}
export class Net{constructor(){this.on=()=>{};this.left=()=>{};this.links=new Map();this.rs=[];this.n=1;this.me=rid();this.k=0}
 topic(far){return this.root+(this.isHost?far:'h')}
 routes(sub){this.root=BASE+this.code+'/';this.rs=RELAYS().map((u,i)=>new Relay(u,this.root+sub,'',o=>this.got(o,i)));this.iv=setInterval(()=>this.tick(),40)}
 get up(){return this.rs.filter(r=>r.up).length}
 // steady packets eleven times a second, sooner when something important is waiting
 tick(){const k=++this.k;for(const[id,l]of this.links){if(k%2==0||l.soon){if(k%2==0||k-(l.last||0)>1){l.soon=false;l.last=k;l.tick()}}if(now()-l.heard>DROP){this.links.delete(id);l.open=false;this.left(l.pid||0)}}}
 got(o,ri,dc){if(!o||typeof o.i!='string'||o.i.length>40)return;let l=this.links.get(o.i);
  if(this.isHost){if(!l){if(o.to||this.gone?.has(o.i))return;if(this.locked||this.links.size>=3){const u={i:this.me,to:o.i,full:1};dc?dc.send(u):this.rs[ri].send(pub(this.topic(o.i),u));return}l=new Link(this,o.i);l.pid=this.n++;this.links.set(o.i,l);l.tick()}if(dc&&l.dc!=dc)l.dc=dc;l.got(o,ri)}
  else{if(o.to!==this.me)return;if(o.full){if(!l)this.done?.(Error('That crew is full or already on a job.'));return}if(!l){if(this.links.size||!o.p)return;l=new Link(this,o.i);this.links.set(o.i,l);this.id=o.p;this.done?.(null)}if(dc&&l.dc!=dc)l.dc=dc;l.got(o,ri)}}
 async direct(id,go){try{await lib();if(this.shut)return;const p=this.peer=new Peer(id,window.CT_BROKER||{debug:0});p.on('open',()=>go(p));p.on('error',()=>{});p.on('disconnected',()=>{if(!this.shut)setTimeout(()=>{try{!p.destroyed&&p.reconnect()}catch{}},3000)})}catch{}}
 async host(){this.isHost=true;const L='BCDFGHJKLMNPRSTVWXZ';this.code=[...crypto.getRandomValues(new Uint8Array(4))].map(b=>L[b%L.length]).join('');this.routes('h');let pd=false;this.direct(PRE+this.code,p=>{pd=true;p.on('connection',c=>{c.on('data',d=>this.got(d,-1,c));c.on('error',()=>{})})});
  for(let i=0;i<100&&!this.shut;i++){if(this.up||pd){return this.code}await new Promise(r=>setTimeout(r,150))}throw Error('Could not reach any of the online routes. Check your internet, or try another network.')}
 join(code){this.code=code.toUpperCase().trim();this.routes(this.me);return new Promise((r,j)=>{let ask,t;const fin=this.done=e=>{clearInterval(ask);clearTimeout(t);this.done=null;e?j(e):r(this.id)};let n=0;const hello=()=>({i:this.me,to:0,n:0});
  ask=setInterval(()=>{const u=pub(this.root+'h',hello());this.rs.forEach(q=>q.send(u));const c=this.dcTry;if(c&&c.open)try{c.send(hello())}catch{}},350);
  this.direct(undefined,p=>{const c=this.dcTry=p.connect(PRE+this.code,{reliable:true});c.on('data',d=>this.got(d,-1,c));c.on('error',()=>{});c.on('open',()=>{const l=[...this.links.values()][0];if(l)l.dc=c})});
  t=setTimeout(()=>fin(Error(this.up?`No crew answered to ${this.code}. Check the code, and that the host still has the game open.`:'Could not reach any of the online routes. Check your internet, or try another network.')),25000)})}
 send(d,to){for(const l of this.links.values())if(to==null||l.pid==to)l.put(d)}
 info(){const L=[...this.links.values()];return{relays:this.up,of:this.rs.length,direct:L.some(l=>l.direct),lat:L.length?Math.round(L.reduce((a,l)=>a+l.lat,0)/L.length):0}}
 close(){this.shut=true;clearInterval(this.iv);this.done=null;this.rs.forEach(r=>r.close());try{this.peer&&this.peer.destroy()}catch{}this.left=()=>{};this.on=()=>{}}}
