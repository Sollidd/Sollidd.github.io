(()=>{
const $=i=>document.getElementById(i),T=THREE,{clamp,LIFT}=W,KEY='sollidd-ity';
const SV=Object.assign({vol:.8,look:1,bri:1,res:300,calm:false,tog:false,ends:{},runs:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
const SIG=['','Wave','Flash light','Duck','Hands up','Come here'],SAY=['','WAVE','FLASH YOUR LIGHT','DUCK','HANDS UP'];
const ENDS={both:['Together','The lift doors close on the two of you, and only the two of you.'],three:['Three in the Lift','You both made it out. So did something else. It is still wearing your friend.'],wrong:['The Wrong One','The doors shut. Your phone rings. It is your friend, asking why you left without them.'],left:['Left Behind','You hear the lift go down. Your friend is in it, and they are not alone.'],alone:['Alone','You ride down by yourself. Upstairs, someone uses your friend\'s voice to call the lift back.'],none:['Nobody','The lights come back on in the morning. The fifth floor is empty.']};
const TIPS=['Listen to the footsteps. One of them makes no sound at all.','Its sign can be right once it has seen yours. Meet up and get a new one.','When you ask for proof, your real friend always gets the message.','Pressing "Not you" on the thing buys both of you some time.','It likes whoever is on their own.','Red boards mean an apartment is shut for the night.','While your friend is on the ground, anyone walking up to you is not them.'];
let F,room=null,role=0,mode='menu',t=0,last=0;
const P={x:0,z:0,y:1.62,yaw:0,pit:0,sp:0,st:1,duck:0,light:1,run:0,sg:[0,0],sgT:9,off:0,ready:0},Q={x:0,z:0,yaw:0,pit:0,sp:0,duck:0,light:1,sg:[0,0],sgT:9,ready:0,hid:0,tx:0,tz:0,ty:0},CV={x:0,z:0,yaw:0,sp:0,on:0,mon:0,duck:0,sg:[0,0],sgT:9,tx:0,tz:0,ty:0};
/* the shared world, owned by whoever made the room */
let S=null;
const fresh=()=>({f:[0,0,0,0],pw:0,lt:0,lo:0,dn:[0,0],lost:[0,0],sg:1,kn:0,c:[0,0,0,0,0,0,0],pr:0});
const me=()=>role,it=()=>1-role;

/* ---------- sound ---------- */
let ac,master,nb,drone,heart=0;const SND={
 init(){if(ac){if(ac.state!='running')ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A;master=ac.createGain();master.gain.value=SV.vol;const cp=ac.createDynamicsCompressor();master.connect(cp);cp.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const g=drone=ac.createGain();g.gain.value=0;g.connect(master);const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const ng=ac.createGain();ng.gain.value=.5;n.connect(lp).connect(ng).connect(g);n.start();
  for(const[f,v]of[[41,.32],[43.3,.26],[82.6,.05]]){const o=ac.createOscillator(),q=ac.createGain();o.type='sawtooth';o.frequency.value=f;q.gain.value=v*.4;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=130;o.connect(l).connect(q).connect(g);o.start()}
  const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.07;lg.gain.value=60;lf.connect(lg).connect(lp.frequency);lf.start()},
 out(p,g,muf){const v=ac.createGain();v.gain.value=g;if(!p){v.connect(master);return v}const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);const los=F&&F.los(P.x,P.z,p.x,p.z);v.gain.value=g/(1+d*d*.045)*(los?1:.6);const s=ac.createStereoPanner?ac.createStereoPanner():null,l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=los?9000:700;v.connect(l);if(s){s.pan.value=d<.3?0:clamp((dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/d,-1,1)*.85;l.connect(s).connect(master)}else l.connect(master);return v},
 noise(o,f,q,g,len,type='bandpass',at=0,f2){const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=type;b.Q.value=q;const T0=ac.currentTime+at;b.frequency.setValueAtTime(f,T0);if(f2)b.frequency.exponentialRampToValueAtTime(f2,T0+len);const e=ac.createGain();e.gain.setValueAtTime(0,T0);e.gain.linearRampToValueAtTime(g,T0+Math.min(.01,len*.1));e.gain.exponentialRampToValueAtTime(.0008,T0+len);n.connect(b).connect(e).connect(o);n.start(T0,Math.random());n.stop(T0+len+.05)},
 tone(o,f,g,len,type='sine',at=0,f2){const n=ac.createOscillator();n.type=type;const T0=ac.currentTime+at;n.frequency.setValueAtTime(f,T0);if(f2)n.frequency.exponentialRampToValueAtTime(f2,T0+len);const e=ac.createGain();e.gain.setValueAtTime(0,T0);e.gain.linearRampToValueAtTime(g,T0+Math.min(.015,len*.2));e.gain.exponentialRampToValueAtTime(.0008,T0+len);n.connect(e).connect(o);n.start(T0);n.stop(T0+len+.05)},
 play(n,p,g=1){if(!ac||ac.state!='running')return;const o=SND.out(p,g),N=SND.noise,Z=SND.tone;
  if(n=='step'){N(o,140+Math.random()*60,1,.9,.13,'lowpass');N(o,1500,1.5,.05,.05)}
  if(n=='click'){N(o,2600,3,.35,.03)}if(n=='take'){N(o,3200,5,.3,.06);Z(o,1500,.1,.25,'triangle')}
  if(n=='fit'){N(o,500,1,.9,.12,'lowpass');Z(o,110,.35,.5,'square',.08);N(o,4200,2,.35,.35,'bandpass',.05)}
  if(n=='power'){N(o,300,1,1.2,.5,'lowpass');Z(o,50,.5,3,'sawtooth',.1);Z(o,100,.25,3.5,'square',.2)}
  if(n=='ding'){Z(o,988,.35,1.5);Z(o,784,.35,1.9,'sine',.4)}
  if(n=='ask'){Z(o,620,.22,.16,'triangle');Z(o,830,.22,.3,'triangle',.14)}
  if(n=='sign'){Z(o,440,.16,.12,'triangle')}
  if(n=='whisper'){for(let i=0;i<7;i++)N(o,1800+Math.random()*2600,5,.5,.12+Math.random()*.12,'bandpass',i*.15)}
  if(n=='screech'){Z(o,900,.4,1.3,'sawtooth',0,240);Z(o,953,.4,1.2,'square',0,210);N(o,2600,1.2,1.1,1.3,'bandpass',0,600)}
  if(n=='grab'){Z(o,70,1,1.2,'sawtooth',0,34);Z(o,1240,.42,1.1,'sawtooth',0,480);Z(o,1311,.42,1.1,'sawtooth',0,420);N(o,1800,.6,1.5,1.2);N(o,90,1,2,.5,'lowpass')}
  if(n=='reveal'){Z(o,58,.9,2.6,'sawtooth',0,40);Z(o,311,.18,2,'sawtooth');Z(o,329,.18,2,'sawtooth');N(o,900,.8,.7,1.6,'bandpass',0,200)}
  if(n=='heart'){Z(o,58,.8,.14,'sine',0,38);Z(o,52,.55,.16,'sine',.22,34)}
  if(n=='low'){Z(o,49,.7,3,'sawtooth',0,36);Z(o,52,.5,3,'triangle',0,37)}
  if(n=='down'){N(o,120,1,1.4,.35,'lowpass')}if(n=='up'){Z(o,300,.2,.4,'triangle',0,520)}}};
const buzz=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};

/* ---------- picture ---------- */
let gl,scene,cam,PB,CB,FM=[],held;
function initGL(){gl=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});gl.setPixelRatio(1);gl.outputEncoding=T.LinearEncoding;scene=new T.Scene;scene.background=new T.Color(.006,.008,.012);cam=new T.PerspectiveCamera(70,2,.05,60);cam.rotation.order='YXZ';scene.add(cam);W.textures();held=W.fuse();held.position.set(-.3,-.32,-.55);held.rotation.z=.3;held.visible=false;cam.add(held);size();addEventListener('resize',size)}
function size(){const w=innerWidth||800,h=innerHeight||400,k=SV.res/Math.min(w,h);const a=Math.round(w*k),b=Math.round(h*k);gl.setSize(a,b,false);W.U.uRes.value.set(a,b);cam.aspect=w/h;cam.fov=w>h?66:82;cam.updateProjectionMatrix()}
function load(seed){if(F){scene.remove(F.root);F.dispose()}F=W.build(seed);scene.add(F.root);for(const m of FM)scene.remove(m);FM=F.fuses.map(p=>{const m=W.fuse();m.position.set(p.x,p.y,p.z);m.rotation.z=1.5;scene.add(m);return m});if(PB)scene.remove(PB.root,CB.root);const j=role?'jackA':'jackB';PB=W.body(j);CB=W.body(j);scene.add(PB.root,CB.root)}

/* ---------- words ---------- */
let subT=0;const say=(s,d=4.5)=>{$('sub').textContent=s;subT=d};
const doorName=(x,z)=>{const n=F.name(x,z);return n=='lift'?'in the lift':n?'in '+n:'in '+F.hallName(x,z)};

/* ---------- link between players ---------- */
const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):0,arr=v=>Array.isArray(v)?v:[];
const hooks={
 state(){const r=v=>Math.round(v*100)/100,o={p:[r(P.x),r(P.z),r(P.yaw),r(P.pit),P.duck,litNow()?1:0,P.sg[0],P.sg[1]],h:document.hidden?1:0,r:P.ready,m:mode=='play'?1:0,k:runId};if(role==0&&S&&mode=='play')o.w=S;return o},
 peer(s){Q.hid=s.h?1:0;Q.ready=num(s.r,0,99);const p=arr(s.p);if(mode=='play'&&s.m&&s.k===runId){Q.tx=num(p[0],0,34);Q.tz=num(p[1],0,24);Q.ty=num(p[2],-1e4,1e4);Q.pit=num(p[3],-1.5,1.5);Q.duck=p[4]?1:0;Q.light=p[5]?1:0;const g=num(p[7],0,1e6);if(g!=Q.sg[1]){Q.sg=[num(p[6],0,5)|0,g];Q.sgT=0;if(role==0)H.sign(1,Q.sg[0])}
   if(role==1&&s.w)takeWorld(s.w)}lobby()},
 event(n,d){if(!d||typeof d!='object')return;if(role==0){if(H['on_'+n]&&mode=='play')H['on_'+n](1,d)}else if(E[n])E[n](d)},
 join(){P.ready=0;Q.ready=0;SND.play('ding',null,.5);show('s-brief');mode='lobby';$('bmsg').textContent='Your friend is here.'},
 full(){leave('That room already has two people in it.')}};
function takeWorld(w){const g=(a,n,f)=>arr(a).slice(0,n).map(f);const c=arr(w.c);if(!Array.isArray(w.f)||w.f.length!=4||c.length!=7)return;S.f=g(w.f,4,v=>num(v,0,3)|0);S.pw=w.pw?1:0;S.lt=num(w.lt,0,99);S.lo=w.lo?1:0;S.dn=g(w.dn,2,v=>num(v,0,99));S.lost=g(w.lost,2,v=>v?1:0);S.sg=clamp(num(w.sg,1,4)|0,1,4);S.kn=w.kn?1:0;S.pr=num(w.pr,0,9);S.c=c.map(v=>num(v,-1e6,1e6))}
const both=(n,d={})=>{room&&room.emit(n,d);E[n]&&E[n](d)},ask1=(n,d={})=>{if(role==0)H['on_'+n](0,d);else room.emit(n,d)};
let runId=0;

/* things both phones react to */
const E={
 start(d){runId=num(d.seed,0,4e9);start(runId,clamp(num(d.sg,1,4)|0,1,4))},
 msg(d){const m={fit:()=>say(d.n<4?`${d.n} of 4 fuses in.`:'That is all four.'),know:()=>{say('It knows your sign now. Find each other and stand close to get a new one.',7);SND.play('whisper',null,.8);buzz([60,60,60])},sign:()=>{say(`New sign: ${SAY[d.s]||''}. Only you two know it.`,6);SND.play('up')},power:()=>{SND.play('power');buzz(300);say('The power is on. The lift is coming. So is everything else.',6)},lift:()=>{SND.play('ding',{x:17,z:12},3);say('The lift is here.',5)}}[d.t];m&&m();if(d.t=='fit')SND.play('fit',{x:14,z:13},1.5)},
 asked(d){if(d.w!=me())return;SND.play('ask');buzz([80,50,80]);say(`Your friend wants proof. Do the sign: ${SAY[S.sg]}`,6);proofT=8},
 acc(d){if(d.hit){SND.play('screech',{x:CV.x,z:CV.z},2.2);if(d.by==me())say('It was not them. It is running.',5);else say('Your friend found the thing. It is loose again.',4)}else if(d.by==me())say('That was really them. You just put their light out.',5);else{P.off=10;SND.play('click');SND.play('low');buzz(200);say('Your friend thought you were the thing. Your light is out.',5)}},
 rev(d){if(d.w==me()){say('It has stopped pretending. Run.',3.5);buzz(400)}SND.play('reveal',{x:CV.x,z:CV.z},2)},
 grab(d){if(d.w==me()){grabT=1.5;P.sp=0;SND.play('grab');buzz([500,80,300])}else{SND.play('screech',{x:Q.x,z:Q.z},1.4);setTimeout(()=>mode=='play'&&say('Your friend is down. Go and lift them up. Do not trust anyone who walks to you.',7),900)}},
 up(d){SND.play('up');if(d.w==me()){say('You are up. Stay close.',3);grabT=0}},
 lost(d){SND.play('low');if(d.w==me())say('You are gone. Now you see what it sees.',7);else say('Your friend is gone. The lift will take you alone now.',7)},
 end(d){const k=(d.e||[])[me()];if(ENDS[k])finish(k)}};
let grabT=0,proofT=0;

/* ---------- the maker's phone runs the thing ---------- */
const C={};
const who=i=>i==role?P:Q; /* only used on the maker's phone, where role is 0 */
const alive=i=>!S.lost[i]&&!S.dn[i];
const rnd=(a,b)=>a+Math.random()*(b-a);
const H={
 reset(){Object.assign(C,{st:'away',t:34,x:-9,z:-9,yaw:0,tg:Math.random()*2|0,pose:0,close:0,rep:null,beck:4,sg:[0,0],duck:0,dl:[],uses:0,near:0,grabs:[0,0],lifted:0,stuck:0,spd:0,D:null});H.meet=0;H.accT=[0,0]},
 on_take(w,d){const i=num(d.i,0,3)|0,f=F.fuses[i],p=who(w);if(!alive(w)||S.f.includes(w+1)||S.f[i]!=0||!f||Math.hypot(p.x-f.x,p.z-f.z)>3.2)return;S.f[i]=w+1},
 on_fit(w){const i=S.f.indexOf(w+1),p=who(w);if(i<0||Math.hypot(p.x-F.box.x,p.z-F.box.z)>3.5)return;S.f[i]=3;const n=S.f.filter(v=>v==3).length;both('msg',{t:'fit',n});if(C.st=='away')C.t=Math.min(C.t,12);if(n==4){S.pw=1;S.lt=24;both('msg',{t:'power'})}},
 on_ask(w,d){both('asked',{w:1-w});if(d.c&&C.st=='pose')C.rep={t:rnd(1.1,2.3),g:S.kn?S.sg:Math.random()<.25?5:H.other(S.sg)}},
 other(g){let r;do r=1+(Math.random()*4|0);while(r==g);return r},
 on_acc(w,d){if(H.accT[w]>t||!alive(w))return;H.accT[w]=t+6;if(d.c){if(C.st!='pose'&&C.st!='strike')return;C.st='flee';C.t=2.6;C.spd=5.2;C.tg=w;both('acc',{by:w,hit:1})}else{both('acc',{by:w,hit:0});if(C.st=='away'){C.tg=1-w;C.t=Math.min(C.t,3)}}},
 on_rev(w){const o=1-w;if(!alive(w)||!S.dn[o]||S.lost[o]||Math.hypot(who(w).x-who(o).x,who(w).z-who(o).z)>3)return;S.dn[o]=0;S.pr=0;both('up',{w:o});if(C.st!='away'){C.st='away';C.t=16}C.t=Math.max(C.t,12)},
 on_press(w){const p=who(w);if(!S.lo||!alive(w)||!H.inLift(p))return;const o=1-w,ot=!S.lost[o]&&H.inLift(who(o)),c=C.st=='pose'&&H.inLift(C);if(!S.lost[o]&&!ot&&!c)return;const e=[];if(ot){e[0]=e[1]=c?'three':'both'}else if(c){e[w]='wrong';e[o]=S.lost[o]?'none':'left'}else{e[w]='alone';e[o]='none'}both('end',{e})},
 sign(w,g){if(!S||mode!='play'||g!=S.sg||S.kn||H.signT>t)return;H.signT=t+2.5;C.uses++;if(Math.random()<[.0,.2,.65,1][Math.min(3,C.uses)]){S.kn=1;H.meet=-3.5;setTimeout(()=>mode=='play'&&both('msg',{t:'know'}),2600)}},signT:0,
 inLift:p=>p.x>16&&p.x<18&&p.z>8&&p.z<11.95,
 grab(w){C.grabs[w]++;S.dn[w]=C.grabs[w]>1?32:45;const i=S.f.indexOf(w+1);if(i>=0)S.f[i]=0;both('grab',{w});C.st='away';C.t=13;C.x=C.z=-9;if(S.dn[0]&&S.dn[1]||S.lost[1-w])setTimeout(()=>mode=='play'&&both('end',{e:['none','none']}),2600)},
 spawn(){const cand=[0,1].filter(alive);if(!cand.length)return false;let g=C.tg^1;if(!alive(g))g=cand[0];if(S.lo&&!S.lost[0]&&!S.lost[1]){const a=[0,1].filter(i=>H.inLift(who(i)));if(a.length==1)g=a[0]}const p=who(g),D=F.flood(F.cell(p.x,p.z)),L=[];for(let c=0;c<D.length;c++)if(D[c]>=4&&D[c]<=9&&!F.bl[c]){const[x,z]=F.mid(c);if(![0,1].some(i=>!S.lost[i]&&(F.los(who(i).x,who(i).z,x,z)||Math.hypot(who(i).x-x,who(i).z-z)<6)))L.push([x,z])}
  if(!L.length)return false;const q=L[Math.random()*L.length|0];Object.assign(C,{x:q[0],z:q[1],tg:g,st:'pose',pose:0,close:0,rep:null,beck:3,hold:rnd(8,15),max:rnd(20,28),D:null});return true},
 tick(dt){const n=S.f.filter(v=>v==3).length;
  for(let i=0;i<2;i++)if(S.dn[i]&&!S.lost[i]){const h=H.lift===i+1;if(!h)S.dn[i]=Math.max(0,S.dn[i]-dt);if(!S.dn[i]){S.lost[i]=1;both('lost',{w:i});if(S.lost[1-i]||S.dn[1-i])both('end',{e:['none','none']})}}
  if(S.lt>0&&(S.lt=Math.max(0,S.lt-dt))==0){S.lo=1;both('msg',{t:'lift'});if(C.st=='away')C.t=Math.min(C.t,6)}
  const nr=alive(0)&&alive(1)&&Math.hypot(P.x-Q.x,P.z-Q.z)<2.4&&F.los(P.x,P.z,Q.x,Q.z);
  if(S.kn&&nr){H.meet+=dt;if(H.meet>2.2){S.sg=H.other(S.sg);S.kn=0;C.uses=0;H.meet=0;H.signT=t+4;both('msg',{t:'sign',s:S.sg})}}else H.meet=Math.min(0,H.meet+dt);
  const ox=C.x,oz=C.z;let mon=0;
  if(C.st=='away'){C.t-=dt*(S.pw?1.7:1);if(C.t<=0&&!H.spawn())C.t=1}
  else{const p=who(C.tg),o=who(1-C.tg),d=Math.hypot(p.x-C.x,p.z-C.z),los=F.los(C.x,C.z,p.x,p.z);
   if(C.st!='flee'&&!alive(C.tg)){C.st='away';C.t=6}
   else if(C.st=='pose'){const lift=S.lo&&H.inLift(p);if(los&&d<9)C.pose+=dt;
    const pat=lift?1e9:C.hold*(1-n*.09),stop=lift?.95:C.pose>pat?.7:2.5,want=d>7?2.7:d>stop+1.6?2:C.pose>pat?1.5:1.15;
    if(C.rep){C.rep.t-=dt;if(C.rep.t<=0){C.sg=[C.rep.g,C.sg[1]+1];C.rep=null;C.wait=2.3}}
    C.wait=Math.max(0,(C.wait||0)-dt);
    if(!C.wait&&!C.rep&&(d>stop||!los)){if(!F.step(C,p.x,p.z,want*dt))C.stuck+=dt}else C.yaw=Math.atan2(-(p.x-C.x),-(p.z-C.z));
    C.beck-=dt;if(C.beck<0&&los&&d<8&&!C.rep){C.beck=rnd(5,9);C.sg=[Math.random()<.6?5:1,C.sg[1]+1]}
    if(d<1.15&&los&&!lift){C.close+=dt;if(C.close>.75)H.grab(C.tg)}else C.close=0;
    if(lift){C.lifted+=dt;if(C.lifted>25){C.lifted=0;C.st='strike';C.t=8;both('rev',{w:C.tg})}}
    else if(C.pose>C.max*(1-n*.07)){C.st='strike';C.t=8+n*.6;C.hs=.9;both('rev',{w:C.tg})}
    if(C.stuck>4){C.stuck=0;C.st='away';C.t=5}}
   else if(C.st=='strike'){mon=1;C.t-=dt;C.hs=Math.max(0,(C.hs||0)-dt);C.yaw=Math.atan2(-(p.x-C.x),-(p.z-C.z));if(!C.hs)F.step(C,p.x,p.z,(3.15+n*.07)*dt);if(d<.95&&los)H.grab(C.tg);else if(C.t<0){C.st='flee';C.t=2.5}}
   else if(C.st=='flee'){mon=1;C.t-=dt;if(!C.ft){const D=F.flood(F.cell(p.x,p.z));let b=0;for(let c=0;c<D.length;c++)if(!F.bl[c]&&D[c]>D[b])b=c;C.ft=F.mid(b)}F.step(C,C.ft[0],C.ft[1],5*dt);const seen=[0,1].some(i=>!S.lost[i]&&F.los(who(i).x,who(i).z,C.x,C.z));if(C.t<-3||C.t<0&&!seen){C.ft=null;C.st='away';C.t=rnd(24,38)-n*4}}
   /* it copies the way your friend crouches, a moment late */
   C.dl.push([t,o.duck]);while(C.dl.length&&t-C.dl[0][0]>.7)C.duck=C.dl.shift()[1]}
  if(C.st=='away'){C.x=C.z=-9;C.ft=null}
  const r=v=>Math.round(v*100)/100;S.c=[C.st=='away'?0:1,r(C.x),r(C.z),r(C.yaw),mon,(n>=2&&C.duck?10:0)+C.sg[0],C.sg[1]];}};

/* ---------- one round ---------- */
function start(seed,sg){load(seed);S=fresh();S.sg=sg;const a=F.spawn[role],b=F.spawn[1-role];Object.assign(P,{x:a[0],z:a[1],yaw:a[2],pit:0,sp:0,st:1,duck:0,light:1,run:0,off:0,sgT:9,ready:0});Object.assign(Q,{x:b[0],z:b[1],tx:b[0],tz:b[1],yaw:b[2],ty:b[2],duck:0,light:1,sgT:9,sp:0,ready:0});Object.assign(CV,{on:0,x:-9,z:-9,mon:0,sgT:9});W.U.uPow.value=0;grabT=proofT=0;reviveT=0;pw=0;led=-1;if(role==0)H.reset();
 mode='play';show(null);document.body.classList.add('play');document.body.classList.remove('gone');SND.init();const f=$('fade');f.style.transition='none';f.style.opacity=1;setTimeout(()=>{f.style.transition='opacity 2.5s';f.style.opacity=0},80);SND.play('low');say(`Your secret sign tonight: ${SAY[sg]}. Find your friend. Be sure it is them.`,8);wake();goLand()}
function finish(k){if(mode!='play')return;mode='end';SV.ends[k]=(SV.ends[k]||0)+1;SV.runs++;save();P.ready=0;const f=$('fade');f.style.transition='opacity 1.2s';f.style.opacity=1;SND.play(k=='both'||k=='alone'?'ding':'low');if(document.pointerLockElement)document.exitPointerLock();
 setTimeout(()=>{if(mode!='end')return;document.body.classList.remove('play');const n=Object.keys(ENDS).filter(e=>SV.ends[e]).length;$('et').textContent=ENDS[k][0];$('ex').textContent=ENDS[k][1];$('etip').textContent=`Endings found: ${n} of ${Object.keys(ENDS).length}. ${TIPS[SV.runs%TIPS.length]}`;$('emsg').textContent='';$('again').disabled=false;show('s-end');f.style.opacity=0},1700)}
function lobby(){if(mode!='lobby'&&mode!='end')return;const m=mode=='lobby'?$('bmsg'):$('emsg');if(P.ready&&!Q.ready)m.textContent='Waiting for your friend to be ready.';else if(!P.ready&&Q.ready)m.textContent='Your friend is ready.';if(role==0&&P.ready&&Q.ready){P.ready=Q.ready=0;both('start',{seed:Math.random()*2e9|0,sg:1+(Math.random()*4|0)})}}
function leave(msg){if(room){room.close();room=null}mode='menu';P.ready=0;S=null;document.body.classList.remove('play');if(document.pointerLockElement)document.exitPointerLock();$('fade').style.opacity=0;$('mmsg').textContent=msg||'';try{history.replaceState(null,'',location.pathname)}catch(e){}show('s-menu');menuScene()}
function menuScene(){role=0;load(7);P.x=17;P.z=16.9;P.yaw=1.42;P.pit=-.03;Q.x=11.6;Q.z=17.5;Q.yaw=-1.6;PB.root.visible=true;CB.root.visible=true}

/* ---------- actions ---------- */
let act=null,fig=null,reviveT=0,held_=false;
const litNow=()=>P.light&&!(P.off>0)&&!(P.sg[0]==2&&P.sgT<1.7&&P.sgT%.56>.28);
const qLit=()=>Q.light&&!(Q.sg[0]==2&&Q.sgT<1.7&&Q.sgT%.56>.28);
function signal(g){if(mode!='play'||S.lost[me()]||P.sgT<1.2)return;P.sg=[g,P.sg[1]+1];P.sgT=0;SND.play('sign');$('sigs').hidden=true;if(g==S.sg)proofT=0;if(role==0)H.sign(0,g)}
function look(){act=fig=null;if(S.lost[me()]||S.dn[me()]||grabT>0)return;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),see=(x,z,r,c)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);return d<r&&(d<.5||(dx*fx+dz*fz)/d>c)&&F.los(P.x,P.z,x,z)?d:0};
 if(S.dn[it()]&&!S.lost[it()]&&see(Q.x,Q.z,2.2,.3))act={t:'Hold to lift them up',k:'rev',hold:3};
 const car=S.f.indexOf(me()+1);
 if(!act&&car<0)for(let i=0;i<4;i++)if(!S.f[i]&&see(F.fuses[i].x,F.fuses[i].z,1.9,.35)){act={t:'Take the fuse',k:'take',d:{i}};break}
 if(!act&&car>=0&&see(F.box.x+.1,F.box.z,2.1,.3))act={t:'Fit the fuse',k:'fit',hold:1.6};
 if(!act&&S.lo&&H.inLift(P)){const o=S.lost[it()]||H.inLift(Q)||CV.on&&H.inLift(CV);act=o?{t:'Send the lift down',k:'press',hold:1.2}:{t:'The lift needs two people',k:null}}
 let b=9;for(const[c,o]of[[0,Q],[1,CV]]){if(c?!CV.on||CV.mon:S.lost[it()]||S.dn[it()])continue;const d=see(o.x,o.z,9,.955);if(d&&d<b){b=d;fig={c}}}}
function doAct(){if(act&&act.k&&!act.hold){ask1(act.k,act.d);SND.play('take')}}
let askT=0,accT=0;
const doAsk=()=>{if(fig&&t>askT){askT=t+4;SND.play('click');say('You ask for the sign.',2.5);ask1('ask',{c:fig.c})}},doAcc=()=>{if(fig&&t>accT){accT=t+6;ask1('acc',{c:fig.c})}};

/* ---------- controls ---------- */
const K={},IN={mx:0,mz:0};let runHeld=false;
const touchOn=()=>document.body.classList.add('touch');
if(matchMedia('(pointer:coarse)').matches)touchOn();
function controls(){const c=$('touch'),R=52;let mv=null,lk=null;
 c.addEventListener('pointerdown',e=>{SND.init();if(mode!='play')return;if(e.pointerType=='mouse'){if(document.pointerLockElement)return;try{const p=c.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY};return}touchOn();try{c.setPointerCapture(e.pointerId)}catch(_){}if(e.clientX<innerWidth*.45&&!mv){mv={id:e.pointerId,x:e.clientX,y:e.clientY};const s=$('stick').style;s.left=e.clientX-59+'px';s.top=e.clientY-59+'px';s.bottom='auto';s.opacity=1}else if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY}});
 c.addEventListener('pointermove',e=>{if(mv&&e.pointerId==mv.id){let x=e.clientX-mv.x,y=e.clientY-mv.y;const l=Math.hypot(x,y),k=l>R?R/l:1;x*=k;y*=k;IN.mx=x/R;IN.mz=y/R;$('knob').style.transform=`translate(${x}px,${y}px)`}else if(lk&&e.pointerId==lk.id&&!document.pointerLockElement){turn((e.clientX-lk.x)*.0052,(e.clientY-lk.y)*.0044);lk.x=e.clientX;lk.y=e.clientY}});
 const up=e=>{if(mv&&e.pointerId==mv.id){mv=null;IN.mx=IN.mz=0;const s=$('stick').style;s.left=s.top=s.bottom=s.opacity='';$('knob').style.transform=''}if(lk&&e.pointerId==lk.id)lk=null};for(const n of['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,up);
 addEventListener('mousemove',e=>{if(document.pointerLockElement&&mode=='play')turn(clamp(e.movementX,-200,200)*.0022,clamp(e.movementY,-200,200)*.0022)});
 const B=(i,d,u)=>{const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.init();d&&d(e)});if(u)for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,u)};
 B('run',()=>{runHeld=SV.tog?!runHeld:true},()=>{if(!SV.tog)runHeld=false});B('duck',()=>{P.duck^=1});B('light',torch);B('use',()=>{held_=true;doAct()},()=>held_=false);B('ask',doAsk);B('acc',doAcc);B('sigb',()=>{$('sigs').hidden=!$('sigs').hidden});B('menub',openPause);
 for(let g=1;g<6;g++){const b=document.createElement('button');b.className='b';b.id='sg'+g;b.innerHTML=SIG[g]+`<kbd>${g}</kbd>`;$('sigs').append(b);B('sg'+g,()=>signal(g))}
 addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.repeat||e.ctrlKey||e.metaKey)return;K[e.code]=1;if(mode!='play')return;const k=e.code;if(k=='KeyE'){held_=true;doAct()}else if(k=='KeyQ')doAsk();else if(k=='KeyX')doAcc();else if(k=='KeyF')torch();else if(k=='KeyC')P.duck^=1;else if(/^Digit[1-5]$/.test(k))signal(+k[5]);else if(k=='KeyP'||k=='KeyM'||k=='Tab'){e.preventDefault();$('s-pause').hidden?openPause():show(null)}});
 addEventListener('keyup',e=>{K[e.code]=0;if(e.code=='KeyE')held_=false});addEventListener('blur',()=>{for(const k in K)K[k]=0;held_=runHeld=false});
 document.addEventListener('contextmenu',e=>e.preventDefault())}
const torch=()=>{if(P.off>0)return;P.light^=1;SND.play('click')};
function turn(x,y){P.yaw-=x*SV.look;P.pit=clamp(P.pit-y*SV.look,-1.3,1.3)}

/* ---------- every frame ---------- */
let stp=0,qst=0,pw=0,led=-1,shake=0,qx=0;
function ease(o,dt,k=11){const q=1-Math.exp(-k*dt),ox=o.x,oz=o.z;if(Math.hypot(o.tx-o.x,o.tz-o.z)>4){o.x=o.tx;o.z=o.tz;o.yaw=o.ty;o.sp=0;return}o.x+=(o.tx-o.x)*q;o.z+=(o.tz-o.z)*q;let dy=(o.ty-o.yaw)%6.28318;if(dy>3.14159)dy-=6.28318;if(dy<-3.14159)dy+=6.28318;o.yaw+=dy*q;const s=Math.hypot(o.x-ox,o.z-oz)/Math.max(dt,.001);o.sp+=(s-o.sp)*Math.min(1,dt*8)}
function play(dt){t+=dt;const m=me();const paused=room.quiet>3500||Q.hid&&room.quiet<3500;
 const dead=S.lost[m],dn=S.dn[m]>0;document.body.classList.toggle('gone',!!(dead||dn));
 /* me */
 if(!dead&&!dn&&grabT<=0&&!paused){let x=IN.mx+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),z=IN.mz+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}const wantRun=(runHeld||K.ShiftLeft||K.ShiftRight)&&l>.3&&!P.duck;if(P.st<=0)P.tired=1;if(P.st>.3)P.tired=0;const run=wantRun&&!P.tired;P.st=clamp(P.st+(run?-dt/5.5:dt/7),0,1);const v=P.duck?1.1:run?3.7:2.05;const s=Math.sin(P.yaw),c=Math.cos(P.yaw),ox=P.x,oz=P.z;P.x+=(x*c+z*s)*v*dt;P.z+=(-x*s+z*c)*v*dt;F.hit(P,.27);P.sp=Math.hypot(P.x-ox,P.z-oz)/Math.max(dt,.001);stp+=P.sp*dt;if(stp>(run?1.15:.82)){stp=0;SND.play('step',null,P.duck?.12:run?.55:.32)}}else P.sp=0;
 P.off=Math.max(0,P.off-dt);P.sgT+=dt;Q.sgT+=dt;CV.sgT+=dt;proofT=Math.max(0,proofT-dt);
 ease(Q,dt);if(Q.sp>.4&&!S.lost[it()]&&!S.dn[it()]){qst+=Q.sp*dt;if(qst>.85){qst=0;SND.play('step',Q,Q.duck?.4:1.3)}}
 if(m==0&&!paused)H.tick(dt);if(mode!='play')return;
 /* the thing, as everyone sees it */
 {const c=S.c;if(c[0]&&!CV.on){CV.x=CV.tx=c[1];CV.z=CV.tz=c[2];CV.yaw=c[3];CV.sg=[0,c[6]]}CV.on=c[0];CV.tx=c[1];CV.tz=c[2];CV.ty=c[3];CV.mon=c[4]?1:0;CV.duck=c[5]>=10?1:0;if(c[6]!=CV.sg[1]){CV.sg=[c[5]%10|0,c[6]];CV.sgT=0}if(CV.on)ease(CV,dt)}
 /* doors, power, fuses */
 pw+=(S.pw-pw)*Math.min(1,dt*2);W.U.uPow.value=pw*(SV.calm?1:.86+.14*Math.sin(t*7.3)*Math.sin(t*2.1));W.U.uEm.value=SV.calm?1:Math.sin(t*1.7)+Math.sin(t*4.9)>1.75?.45:1;
 if(!!S.lo!=F.liftOpen)F.setLift(!!S.lo);for(const d of F.doors){const k=d.userData.s,x=17+k*(S.lo?1.02:.35);d.position.x+=(x-d.position.x)*Math.min(1,dt*2)}
 const n=S.f.filter(v=>v==3).length;if(n!=led){led=n;for(let i=0;i<4;i++)F.setLed(i,i<n)}FM.forEach((f,i)=>f.visible=S.f[i]==0);held.visible=S.f.includes(m+1)&&!dn;
 look();
 /* holding a button */
 const hold=act&&act.hold&&(held_||K.KeyE);const hk=hold?act.k:'';if(hk&&hk==H.hk){reviveT+=dt;if(reviveT>=act.hold){ask1(act.k);reviveT=-9;held_=false;K.KeyE=0}}else reviveT=0;H.hk=hk;if(m==0)H.lift=hk=='rev'?2:0;$('usef').style.width=hk?clamp(reviveT/act.hold,0,1)*100+'%':'0';
 /* fear */
 const cd=CV.on?Math.hypot(CV.x-P.x,CV.z-P.z):99,fear=dead?0:CV.mon?clamp(1.3-cd/12,0,1):clamp(.5-cd/16,0,.5);heart-=dt*(1+fear*2.2);if(fear>.08&&heart<0){heart=1.5;SND.play('heart',null,.25+fear)}if(drone)drone.gain.value+=((.35+fear*.4)-drone.gain.value)*Math.min(1,dt);
 shake=grabT>0?1:CV.mon?fear*.35:0;if(grabT>0){grabT-=dt;if(grabT<=0){SND.play('down');say(S.lost[1-m]?'There is nobody left to help you.':'You are down. Tell your friend where you are: '+doorName(P.x,P.z)+'.',8)}}
 $('hurt').style.opacity=grabT>0?1:dn?.9:fear>.55?(fear-.55)*1.4:0;hud(paused)}
function hud(paused){const n=S.f.filter(v=>v==3).length,m=me(),car=S.f.includes(m+1);let a=S.lost[m]?'You are gone.':S.dn[m]?`Hold on: ${Math.ceil(S.dn[m])}`:S.lo?'Get in the lift. Check who gets in with you.':S.pw?`Lift arrives in ${Math.ceil(S.lt)}`:car?'Take the fuse to the box by the lift':`Find the fuses: ${n} of 4`;if(!S.lost[m]&&S.dn[it()]&&!S.lost[it()]&&!S.dn[m])a=`Your friend is down ${doorName(Q.x,Q.z)}: ${Math.ceil(S.dn[it()])}`;
 const s=S.lost[m]?'':S.kn?'Sign: '+SAY[S.sg]+' (it knows)':'Sign: '+SAY[S.sg],where=S.dn[m]||S.lost[m]?'':doorName(P.x,P.z);const h=a+'|'+s+'|'+where;if(h!=hud.h){hud.h=h;const T_=$('task');T_.textContent=a;const b=document.createElement('b');b.textContent=s;const w=document.createElement('span');w.className='dim';w.textContent=where?'You are '+where:'';T_.append(b,w)}
 const nt=paused?(Q.hid&&room.quiet<3500?'Your friend\'s screen is off. Waiting for them.':'Lost the connection. Trying to get it back.'):room.lat>900?'Slow connection':'';$('net').textContent=nt;$('net').className='hud'+(paused?' bad':'');
 const u=$('use');u.hidden=!act;if(act)$('uset').textContent=act.t;$('who').hidden=!fig||S.dn[m]>0;for(let g=1;g<5;g++)$('sg'+g).classList.toggle('sec',g==S.sg);$('sigb').classList.toggle('on',proofT>0&&proofT%.6>.3);$('run').classList.toggle('on',runHeld&&!P.tired);$('run').style.opacity=.45+.55*P.st;$('duck').classList.toggle('on',!!P.duck);$('light').classList.toggle('on',!!litNow())}
const V=new T.Vector3;
function draw(dt){const U=W.U,playing=mode=='play'||mode=='end';let x=P.x,z=P.z,y,yaw=P.yaw,pit=P.pit,mine=litNow();draw.y=(draw.y||1.62)+(((P.duck?1.02:1.62))-(draw.y||1.62))*Math.min(1,dt*10);y=draw.y+Math.sin(stp*7.6)*.018*(P.sp>.2?1:0);
 if(mode=='play'&&S){if(S.lost[me()]){if(CV.on){x=CV.x;z=CV.z;yaw=CV.yaw;pit=0;y=1.75;mine=true}else{x=17;z=17;y=2.3;pit=-.2;yaw+=dt;P.yaw=yaw;mine=false}}else if(S.dn[me()]&&grabT<=0){y=.28;mine=false;pit=clamp(pit,-.1,1.2)}}
 const sh=SV.calm?0:shake*.018;cam.position.set(x+(Math.random()-.5)*sh,y+(Math.random()-.5)*sh,z);cam.rotation.set(pit,yaw,S&&S.dn[me()]&&grabT<=0&&playing?.5:0);
 U.uT.value=t%10;U.uBri.value=SV.bri;cam.updateMatrixWorld();cam.getWorldDirection(V);const mt=mode=='menu'?1:mine?1:0;U.uTO.value[0]=mt;U.uTP.value[0].set(x+Math.cos(yaw)*.18,y-.2,z-Math.sin(yaw)*.18);U.uTD.value[0].copy(V);
 const seen=o=>Math.hypot(o.x-x,o.z-z)<14&&(F.los(x,z,o.x,o.z)||F.los(x,z,o.x,o.z)||F.los(o.x,o.z,x-Math.sin(yaw)*1.5,z-Math.cos(yaw)*1.5));
 const put=(i,B,o,on,lt,down,mon)=>{B.root.visible=on;U.uTO.value[i]=0;if(!on)return;B.root.position.x=o.x;B.root.position.z=o.z;B.root.rotation.y=o.yaw;const r=B.root.rotation;r.order='YXZ';B.monster(mon);B.pose(dt,o.sp||0,o.duck,o.sg?o.sg[0]:0,o.sgT===undefined?9:o.sgT,down,lt,o.pit||0);const l=F.lit(o.x,o.z);B.lit.value.set(l[0]*.8+.03,l[1]*.8);if(lt&&!down&&seen(o)){U.uTO.value[i]=.85;U.uTP.value[i].copy(B.torch);const q=o.pit||0;U.uTD.value[i].set(-Math.sin(o.yaw)*Math.cos(q),Math.sin(q)-.08,-Math.cos(o.yaw)*Math.cos(q)).normalize()}};
 if(mode=='menu'){put(1,PB,{...Q,sp:0,pit:0,sgT:9},true,true);put(2,CB,{x:9.2,z:16.35,yaw:-1.6,sp:0,duck:0,sgT:9},true,true)}
 else if(S){const m=me(),gone=S.lost[m];put(1,PB,Q,!S.lost[it()],qLit(),S.dn[it()]>0,false);
  if(grabT>0){const k=clamp(1.5-grabT,0,1),fx=-Math.sin(yaw),fz=-Math.cos(yaw),d=.95-Math.min(.33,k*1.2);CB.root.visible=true;CB.monster(true);CB.root.position.set(x+fx*d,-.27,z+fz*d);CB.root.rotation.set(0,yaw+Math.PI,0);CB.pose(dt,0,0,0,9,false,false);CB.head.getWorldPosition(V);CB.root.position.y+=y-.1-V.y;CB.root.position.x-=(V.x-x-fx*(.8-Math.min(.32,k*.6)));CB.root.position.z-=(V.z-z-fz*(.8-Math.min(.32,k*.6)));CB.lit.value.set(1.3,.6);cam.rotation.x=.02+Math.sin(t*60)*.02;cam.rotation.z=Math.sin(t*41)*.05;U.uTO.value[0]=grabT<.25?0:.35;U.uTO.value[2]=0}
  else put(2,CB,CV,!!CV.on&&!gone,!CV.mon&&!(CV.sg[0]==2&&CV.sgT<1.7&&CV.sgT%.56>.28),false,!!CV.mon)}
 gl.render(scene,cam)}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000||0);last=now;if(subT>0&&(subT-=dt)<=0)$('sub').textContent='';if(mode=='play')play(dt);else t+=dt;if(F&&mode!='lobby')draw(dt);
 if(room&&room.quiet>45000&&(mode=='play'||mode=='lobby'||mode=='end'))leave('Your friend left the room.');
 if(mode=='wait'&&role==1&&performance.now()-room.born>16000&&room.up)leave('Nobody answered with that code. Check it, and ask your friend to keep their page open.');
 if(mode=='wait')$('wmsg').textContent=!room.up?'Connecting...':role?'Looking for the room...':'Send this code or the link to your friend. Keep this page open.';}

/* ---------- pages ---------- */
let back='s-menu';
function show(id){for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=id;$('sigs').hidden=true}
function openPause(){W.plan($('plan'));show('s-pause');if(document.pointerLockElement)document.exitPointerLock()}
const AL='BCDFGHJKLMNPRSTVWXZ';
function open(code,r){SND.init();if(room)room.close();role=r;mode='wait';P.ready=Q.ready=0;P.sg=[0,0];Q.sg=[0,0];S=null;room=new Room(code,r,hooks);$('code').textContent=code;$('wt').textContent=r?'Joining room':'Your room';$('share').hidden=!!r;show('s-wait');wake()}
const link=()=>location.origin+location.pathname+'#'+room.code;
let wl=null;async function wake(){try{if(navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(room)wake();if(ac&&ac.state!='running')ac.resume()}});
const fs=()=>document.fullscreenElement||document.webkitFullscreenElement;
function goFull(){const e=document.documentElement;try{const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'});return Promise.resolve(p).catch(()=>{})}catch(e){return Promise.resolve()}}
function goLand(){try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
function ui(){const on=(i,f)=>$(i).addEventListener('click',()=>{SND.init();SND.play('click');f()});
 on('make',()=>open(Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>AL[b%AL.length]).join(''),0));
 const j=()=>{const c=$('codein').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4){$('mmsg').textContent='The code is 4 letters.';return}$('codein').blur();$('mmsg').textContent='';open(c,1)};on('join',j);$('codein').addEventListener('keydown',e=>{if(e.key=='Enter')j()});
 on('share',async()=>{const u=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Is That You?',text:'Play Is That You? with me. Room '+room.code,url:u});return}await navigator.clipboard.writeText(u);$('share').textContent='Link copied'}catch(e){if(e.name!='AbortError')$('share').textContent='Read them the code instead'}setTimeout(()=>$('share').textContent='Send the link',2500)});
 on('wback',()=>leave());on('bleave',()=>leave());on('eleave',()=>leave());on('pleave',()=>leave());
 on('ready',()=>{P.ready=1;if(document.body.classList.contains('touch'))goFull().then(goLand);lobby()});on('again',()=>{P.ready=1;$('again').disabled=true;lobby()});
 on('pback',()=>show(null));on('mset',()=>{back='s-menu';show('s-set')});on('pset',()=>{back='s-pause';show('s-set')});on('mends',()=>{back='s-menu';const u=$('ends');u.textContent='';for(const k in ENDS){const l=document.createElement('li');l.className=SV.ends[k]?'got':'';l.textContent=SV.ends[k]?ENDS[k][0]+': '+ENDS[k][1]:'Not found yet';u.append(l)}show('s-ends')});
 for(const b of document.querySelectorAll('.back'))b.addEventListener('click',()=>show(back));on('full',()=>{fs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):goFull().then(goLand)});
 for(const[i,k]of[['vol','vol'],['look','look'],['bri','bri'],['res','res']]){const e=$('o-'+i);e.value=SV[k];e.addEventListener('input',()=>{SV[k]=+e.value;save();if(k=='vol'&&master)master.gain.value=SV.vol;if(k=='res')size()})}for(const k of['calm','tog']){const e=$('o-'+k);e.checked=SV[k];e.addEventListener('change',()=>{SV[k]=e.checked;runHeld=false;save()})}}
try{initGL()}catch(e){$('mmsg').textContent='This browser cannot show 3D. Try Chrome.';return}
ui();controls();menuScene();
{const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)){$('codein').value=h;$('mmsg').textContent='';$('make').hidden=true;$('join').classList.add('main');$('join').textContent='Join your friend'}}
requestAnimationFrame(frame);
if(window.ITY_TEST)window.ITY_TEST({P,Q,CV,C,H,E,get S(){return S},get F(){return W.F},get mode(){return mode},get room(){return room},signal,ask1,look,get act(){return act},get fig(){return fig}});
})();
