// Online play: the host runs the night, everyone else connects straight to them
const PRE='cold-tenancy-14-';
// Backup route for phones that cannot reach each other directly: public message relays, as used in Is That You?
const RELAYS=()=>window.CT_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const BASE='sollidd/ct1/';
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
function lib(){return window.Peer?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/peerjs.min.js';s.onload=r;s.onerror=()=>j(Error('Could not load online play.'));document.head.append(s)})}
const mk=id=>new Promise((r,j)=>{let p;const t=setTimeout(()=>{try{p&&p.destroy()}catch{}j(Error('No answer from the line. Online play may be blocked on this page or network.'))},14000);try{p=new Peer(id,window.CT_BROKER||{debug:0})}catch(e){clearTimeout(t);return j(Error('This page cannot make online connections.'))}p.on('open',()=>{clearTimeout(t);r(p)});p.on('error',e=>{clearTimeout(t);j(Error(e.type=='unavailable-id'?'That code is taken. Try again.':e.type=='peer-unavailable'?'Nobody is hosting with that code.':'This page or network blocks online connections.'))})});
export class Net{constructor(){this.on=()=>{};this.left=()=>{};this.conns=new Map();this.n=1;this.beat=setInterval(()=>{const t=Date.now();this.send({t:'hb'});if(this.isHost){for(const[id,c]of this.conns)if(t-(c.last||(c.last=t))>20000){this.conns.delete(id);try{c.close()}catch{}this.left(id)}}else if(this.c&&this.lastH&&t-this.lastH>20000){this.lastH=0;this.left(0)}},2500)}
 // one place to admit a player, whichever route they came in by
 admit(c){if(this.locked||this.conns.size>=3){c.send({t:'full'});return false}const id=this.n++;c.pid=id;c.last=Date.now();this.conns.set(id,c);c.send({t:'hi',id});return true}
 async host(){this.isHost=true;const L='BCDFGHJKLMNPRSTVWXZ';this.code=[...crypto.getRandomValues(new Uint8Array(4))].map(b=>L[b%L.length]).join('');const top=BASE+this.code+'/',far=new Map();
  this.rs=RELAYS().map(u=>{const r=new Relay(u,top+'h','',o=>{if(typeof o.i!='string'||o.i.length>40)return;let c=far.get(o.i);if(!c||(o.new&&!this.conns.has(c.pid))){if(!o.new)return;c={open:true,r,send:d=>c.r.send(pub(top+o.i,d)),close(){c.open=false}};if(this.admit(c))far.set(o.i,c);return}if(o.new){if(c.r==r)c.send({t:'hi',id:c.pid});return}if(c.r!=r)return;c.last=Date.now();if(o.d&&typeof o.d=='object')this.on(o.d,c.pid)});return r});
  const direct=(async()=>{await lib();this.peer=await mk(PRE+this.code);this.peer.on('connection',c=>{c.on('open',()=>{if(!this.admit(c))setTimeout(()=>c.close(),400)});c.on('data',d=>{c.last=Date.now();if(c.pid&&d&&typeof d=='object')this.on(d,c.pid)});const bye=()=>{if(c.pid&&this.conns.delete(c.pid))this.left(c.pid)};c.on('close',bye);c.on('error',bye);c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')bye()})});this.peer.on('disconnected',()=>{try{this.peer.reconnect()}catch{}})})();
  const relay=new Promise((r,j)=>{let n=0;this.rw=setInterval(()=>{if(this.rs.some(q=>q.up)){clearInterval(this.rw);r()}else if(++n>70){clearInterval(this.rw);j()}},200)});
  try{await Promise.any([direct,relay])}catch{throw Error('No answer from the line. Online play may be blocked on this page or network.')}direct.catch(()=>{});relay.catch(()=>{});return this.code}
 async join(code){code=code.toUpperCase().trim();let why;try{return await this.near(code)}catch(e){why=e;if(e.full)throw e}try{this.peer?.destroy()}catch{}this.c=null;return this.far(code,why)}
 async near(code){await lib();this.peer=await mk();return new Promise((r,j)=>{const t=setTimeout(()=>j(Error('Could not connect directly.')),9000);this.peer.on('error',e=>{clearTimeout(t);j(Error('Nobody is hosting with that code.'))});const c=this.c=this.peer.connect(PRE+code,{reliable:true});c.on('data',d=>{if(c!=this.c)return;this.lastH=Date.now();if(!d||typeof d!='object'||d.t=='hb')return;if(d.t=='hi'){clearTimeout(t);this.id=d.id;r(d.id)}else if(d.t=='full'){clearTimeout(t);j(Object.assign(Error('That crew is full or already on a job.'),{full:1}))}else this.on(d,0)});c.on('close',()=>{if(c==this.c)this.left(0)})})}
 far(code){const me=rid(),top=BASE+code+'/';return new Promise((r,j)=>{let ok=null;const stop=()=>{clearInterval(ask);clearTimeout(t)};const t=setTimeout(()=>{const up=this.rs.some(q=>q.up);stop();j(Error(up?'Nobody is hosting with that code.':'This page or network blocks online connections.'))},12000);
  this.rs=RELAYS().map(u=>{const q=new Relay(u,top+me,'',d=>{if(ok&&ok!=q)return;this.lastH=Date.now();if(d.t=='hb')return;if(d.t=='hi'){if(ok)return;ok=q;stop();this.id=d.id;this.c={open:true,send:o=>q.send(pub(top+'h',{i:me,d:o}))};this.relayed=true;r(d.id)}else if(d.t=='full'){if(!ok){stop();j(Error('That crew is full or already on a job.'))}}else if(ok)this.on(d,0)});return q});
  const ask=setInterval(()=>{const q=this.rs.find(q=>q.up);if(q&&!ok)q.send(pub(top+'h',{i:me,new:1}))},700)})}
 send(d,to){if(this.isHost){for(const[id,c]of this.conns)if(to==null||to==id)try{c.open&&c.send(d)}catch{}}else try{this.c&&this.c.open&&this.c.send(d)}catch{}}
 close(){clearInterval(this.beat);clearInterval(this.rw);(this.rs||[]).forEach(r=>r.close());try{this.peer&&this.peer.destroy()}catch{}this.left=()=>{};this.on=()=>{}}}
