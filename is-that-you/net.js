/* Two-player link: a tiny MQTT client over secure WebSockets, sent through several relays at once. */
(()=>{
const RELAYS=window.ITY_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://test.mosquitto.org/mqtt','wss://mqtt.eclipseprojects.io/mqtt'];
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
/* Room: role 0 makes the room, role 1 joins. Every packet carries the newest state; events are repeated until confirmed. */
class Room{
 constructor(code,role,h){this.code=code;this.role=role;this.h=h;this.id=rid();this.peer=null;this.clear();
  const base='sollidd/ity1/'+code+'/',me=role?'g':'h',it=role?'h':'g';this.topic=base+me;
  this.rs=RELAYS.map((u,i)=>new Relay(u,base+it,this.topic,o=>this.got(o,i)));
  this.born=performance.now();this.iv=setInterval(()=>this.tick(),100)}
 clear(){this.n=0;this.seen=0;this.out=[];this.eid=0;this.ack=0;this.heard=0;this.wins=RELAYS.map(()=>0);this.want=-1;this.lat=0;this.echo=0;this.echoAt=0}
 get up(){return this.rs.some(r=>r.up)}
 get quiet(){return this.peer?performance.now()-this.heard:0}
 emit(t,d){this.out.push([++this.eid,t,d])}
 tick(){const k=++this.n,now=performance.now();if(this.role==0&&!this.peer)return;
  if(this.role==1&&!this.peer&&k%4)return;
  let best=-1,bw=0;this.wins.forEach((w,i)=>{if(w>bw){bw=w;best=i}});if(k%50==0)this.wins=this.wins.map(w=>w*.5);
  const o={i:this.id,to:this.peer||0,n:k,a:this.ack,b:best,t:Math.round(now),r:this.echo?[this.echo,Math.round(now-this.echoAt)]:0,s:this.h.state()};if(this.out.length)o.e=this.out.slice(0,12);
  const u=pkt(0x30,[...str(this.topic),...enc.encode(JSON.stringify(o))]);
  const all=!this.peer||this.quiet>1200||this.want<0||!this.rs[this.want]||!this.rs[this.want].up||k%10==0;
  this.rs.forEach((r,i)=>{if(all||i==this.want)r.send(u)})}
 got(o,ri){if(typeof o.i!='string'||o.i.length>40||!Number.isFinite(o.n))return;
  if(this.role==0){
   if(o.i!==this.peer){if(this.peer&&this.quiet<7000){return this.full(o.i)}
    if(o.to)return;const again=!!this.peer;this.clear();this.peer=o.i;this.heard=performance.now();this.h.join(again)}
  }else{if(o.to!==this.id)return;if(o.full){if(!this.peer)this.h.full();return}
   if(!this.peer){this.clear();this.peer=o.i;this.h.join(false)}else if(o.i!==this.peer)return}
  if(o.n<=this.seen)return;this.seen=o.n;this.wins[ri]++;this.heard=performance.now();
  if(Number.isInteger(o.b))this.want=o.b;
  if(Number.isFinite(o.t)){this.echo=o.t;this.echoAt=performance.now()}
  if(Array.isArray(o.r)){const l=performance.now()-o.r[0]-o.r[1];if(l>=0&&l<20000)this.lat=this.lat?this.lat*.9+l*.1:l}
  if(Number.isFinite(o.a))this.out=this.out.filter(e=>e[0]>o.a);
  if(o.s&&typeof o.s=='object')this.h.peer(o.s);
  if(Array.isArray(o.e))for(const e of o.e){if(!Array.isArray(e)||e[0]!==this.ack+1)continue;this.ack=e[0];this.h.event(e[1],e[2]||{})}}
 full(to){const u=pkt(0x30,[...str(this.topic),...enc.encode(JSON.stringify({i:this.id,to,n:1,full:1}))]);this.rs.forEach(r=>r.send(u))}
 close(){clearInterval(this.iv);this.rs.forEach(r=>r.close())}
}
window.Room=Room;
})();
