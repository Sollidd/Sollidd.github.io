(()=>{
const $=i=>document.getElementById(i),T=THREE,{clamp,LIFT}=W,KEY='sollidd-ity';
const SV=Object.assign({vol:.8,look:1,bri:1,res:420,way:true,fx:true,storm:true,sec:{},auto:true,calm:false,tog:false,inv:false,cap:false,mus:.7,fov:0,big:1,df:1,ends:{},notes:{},eggs:{},runs:0,intro:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}})());
if(!(SV.v>=4)){SV.res=Math.max(SV.res,420);SV.v=4}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
const SIG=['','Wave','Flash','Duck','Hands up','Come here'],SIC=['','wave','light','duckp','up','come'],SAY=['','Wave','Flash your light','Duck','Hands up'],NM=STORY.names,ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const FR=()=>NM[1-role],fill=s=>String(s).replace(/\{f\}/g,FR()).replace(/[Yy]our friend/g,FR());
const ENDS=STORY.ends,TIPS=STORY.tips;
let F,room=null,role=0,mode='menu',t=0,last=0;
const P={x:0,z:0,y:1.62,yaw:0,pit:0,sp:0,st:1,duck:0,light:1,run:0,sg:[0,0],sgT:9,off:0,ready:0,hide:0,bat:1},Q={x:0,z:0,yaw:0,pit:0,sp:0,duck:0,light:1,sg:[0,0],sgT:9,ready:0,hid:0,hide:0,rev:0,tx:0,tz:0,ty:0},CV={x:0,z:0,yaw:0,sp:0,on:0,mon:0,down:0,flaw:0,duck:0,sg:[0,0],sgT:9,tx:0,tz:0,ty:0};
/* the shared world, owned by whoever made the room */
let S=null;
const fresh=()=>({f:[0,0,0,0],pw:0,lt:0,lo:0,dn:[0,0],lost:[0,0],sg:1,kn:0,met:0,c:[0,0,0,0,0,0,0,0,0],it:F?F.items.map(()=>0):[],hc:[0,0],ck:[0,0,0,0],dr:F?F.fd.reduce((m,d)=>m|(d.open?1<<d.i:0),0):0,br:[0,0],st:[0,0,0],df:1});
let solo=false,cine=null;
const me=()=>role,it=()=>1-role;

/* ---------- sound ---------- */
let ac,master,nb,drone,heart=0;const SND={
 init(){if(ac){if(ac.state!='running')ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A;master=ac.createGain();master.gain.value=SV.vol;const cp=ac.createDynamicsCompressor();master.connect(cp);cp.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const g=drone=ac.createGain();g.gain.value=0;g.connect(master);const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;const ng=ac.createGain();ng.gain.value=.5;n.connect(lp).connect(ng).connect(g);n.start();
  for(const[f,v]of[[41,.32],[43.3,.26],[82.6,.05]]){const o=ac.createOscillator(),q=ac.createGain();o.type='sawtooth';o.frequency.value=f;q.gain.value=v*.4;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=130;o.connect(l).connect(q).connect(g);o.start()}
  const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.07;lg.gain.value=60;lf.connect(lg).connect(lp.frequency);lf.start();const rn=ac.createBufferSource();rn.buffer=nb;rn.loop=true;rn.playbackRate.value=.8;const hp=ac.createBiquadFilter();hp.type='bandpass';hp.frequency.value=1500;hp.Q.value=.35;rain=ac.createGain();rain.gain.value=0;rn.connect(hp).connect(rain).connect(master);rn.start()},
 out(p,g,muf){const v=ac.createGain();v.gain.value=g;if(!p){v.connect(master);return v}const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);const los=F&&F.los(P.x,P.z,p.x,p.z);v.gain.value=g/(1+d*d*.045)*(los?1:.6);const s=ac.createStereoPanner?ac.createStereoPanner():null,l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=los?9000:700;v.connect(l);if(s){s.pan.value=d<.3?0:clamp((dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/d,-1,1)*.85;l.connect(s).connect(master)}else l.connect(master);return v},
 noise(o,f,q,g,len,type='bandpass',at=0,f2){const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const b=ac.createBiquadFilter();b.type=type;b.Q.value=q;const T0=ac.currentTime+at;b.frequency.setValueAtTime(f,T0);if(f2)b.frequency.exponentialRampToValueAtTime(f2,T0+len);const e=ac.createGain();e.gain.setValueAtTime(0,T0);e.gain.linearRampToValueAtTime(g,T0+Math.min(.01,len*.1));e.gain.exponentialRampToValueAtTime(.0008,T0+len);n.connect(b).connect(e).connect(o);n.start(T0,Math.random());n.stop(T0+len+.05)},
 tone(o,f,g,len,type='sine',at=0,f2){const n=ac.createOscillator();n.type=type;const T0=ac.currentTime+at;n.frequency.setValueAtTime(f,T0);if(f2)n.frequency.exponentialRampToValueAtTime(f2,T0+len);const e=ac.createGain();e.gain.setValueAtTime(0,T0);e.gain.linearRampToValueAtTime(g,T0+Math.min(.015,len*.2));e.gain.exponentialRampToValueAtTime(.0008,T0+len);n.connect(e).connect(o);n.start(T0);n.stop(T0+len+.05)},
voice(w,x){if(!ac||ac.state!='running')return;const o=SND.out(null,w=='w'?.16:.12),b=w=='w'?105:w==0?165:215,n=Math.min(26,x.split(' ').length*1.6|0);if(w=='w')SND.noise(o,1900,1,.35,n*.085+.2,'bandpass');for(let i=0;i<n;i++){if(Math.random()<.14)continue;const f=b*(1+(Math.random()-.5)*.24-(i/n)*.08);SND.tone(o,f,.8,.075,w=='w'?'square':'triangle',i*.085,f*.93);SND.noise(o,f*6,3,.12,.05,'bandpass',i*.085)}},
 play(n,p,g=1){caption(n,p);if(!ac||ac.state!='running')return;const o=SND.out(p,g),N=SND.noise,Z=SND.tone;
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
  if(n=='thunder'){N(o,95,.5,2.2,2.8,'lowpass',0,45);N(o,240,.6,.7,.9,'lowpass',.05,70);N(o,70,.5,1.4,3.4,'lowpass',.7,38)}
  if(n=='heart'){Z(o,58,.8,.14,'sine',0,38);Z(o,52,.55,.16,'sine',.22,34)}
  if(n=='low'){Z(o,49,.7,3,'sawtooth',0,36);Z(o,52,.5,3,'triangle',0,37)}
  if(n=='door'){for(let i=0;i<5;i++)Z(o,170+Math.random()*90,.1,.16,'sawtooth',i*.09,120+Math.random()*160);N(o,240,1,.7,.12,'lowpass',.5)}
  if(n=='radio'){N(o,2200,1.5,.5,.09);N(o,1700,.8,.16,.55,'bandpass',.08);N(o,2400,2,.4,.07,'bandpass',.62)}
  if(n=='page'){N(o,3800,1.2,.35,.14);N(o,5200,1.5,.25,.1,'bandpass',.12)}
  if(n=='ring'){for(let i=0;i<8;i++){Z(o,2100,.2,.05,'square',i*.055);Z(o,2650,.14,.05,'square',i*.055+.02)}}
  if(n=='tock'){N(o,2900,6,.3,.03)}
  if(n=='knock'){for(let i=0;i<3;i++)N(o,190,2,1.5,.11,'lowpass',i*.24)}
  if(n=='creak'){for(let i=0;i<7;i++)Z(o,90+Math.random()*50,.09,.2,'sawtooth',i*.13,70+Math.random()*70)}
  if(n=='pipe'){Z(o,310,.13,1.4,'sine');Z(o,743,.07,.9,'sine');N(o,900,4,.4,.05)}
  if(n=='slam'){N(o,130,1,2,.4,'lowpass');N(o,900,1,.5,.09)}
  if(n=='breath'){N(o,700,1.3,.16,.5,'bandpass',0,380);N(o,500,1.3,.13,.6,'bandpass',.7,300)}
  if(n=='pulse'){Z(o,62,.75,.2,'sine',0,36);N(o,3000,1,.05,.05,'highpass',.17)}
  if(n=='down'){N(o,120,1,1.4,.35,'lowpass')}if(n=='up'){Z(o,300,.2,.4,'triangle',0,520)}}};
const CAPN={thunder:'thunder',step:'footsteps',door:'door',screech:'scream',reveal:'it shows itself',whisper:'whispering',knock:'knocking',creak:'floor creaking',pipe:'pipes',slam:'door slams',ring:'alarm clock ringing',fit:'heavy switch',ding:'lift bell',power:'power humming',radio:'radio click',grab:'scream'};let capL=[];
function caption(n,p){if(!SV.cap||!CAPN[n]||mode!='play'||n=='step'&&!p)return;let w='';if(p){const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz),v=(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/(d||1);if(d>13)return;w=v>.4?', right':v<-.4?', left':(-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw))<0?', behind':''}capL=capL.filter(c=>c[1]>t&&c[0]!=CAPN[n]+w);capL.push([CAPN[n]+w,t+2]);if(capL.length>3)capL.shift()}
/* thin music: a few music-box notes, and a pulse when it hunts */
const MUS={at:2,p:0,tick(dt){if(!ac||ac.state!='running'||!SV.mus)return;const hunt=mode=='play'&&CV.mon&&!S.lost[me()]&&Math.hypot(CV.x-P.x,CV.z-P.z)<16;if(hunt){if((this.p-=dt)<0){this.p=.36;SND.play('pulse',null,.8*SV.mus)}return}
 if((this.at-=dt)>0)return;const N=[220,261.6,293.7,329.6,349.2,440,466.2,523.3],o=ac.createGain(),d=ac.createDelay(1.5),fb=ac.createGain();o.gain.value=.055*SV.mus*(mode=='play'?.55:1);d.delayTime.value=.46;fb.gain.value=.42;o.connect(master);o.connect(d);d.connect(fb);fb.connect(d);fb.connect(master);setTimeout(()=>{o.disconnect();d.disconnect();fb.disconnect()},7000);let i=Math.random()*N.length|0,n=mode=='play'?1+(Math.random()*2|0):3+(Math.random()*3|0);for(let k=0;k<n;k++){const f=N[i]*(1+(Math.random()-.5)*.012);SND.tone(o,f*2,1,1.6,'sine',k*.48);SND.tone(o,f*4.02,.25,.7,'sine',k*.48);i=Math.max(0,Math.min(N.length-1,i+[-2,-1,1,2][Math.random()*4|0]))}this.at=mode=='play'?9+Math.random()*12:3.4+Math.random()*2}};
const buzz=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};

/* ---------- picture ---------- */
let gl,scene,cam,PB,CB,MB,HV,CK,IM=[],FM=[],held,resNow=0,slow=0;
/* finishing pass: glow around bright things, a colour grade, soft edges and a little grain */
const FX={on:true,init(){try{const q=new T.PlaneGeometry(2,2),vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(fs,un)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'precision highp float;varying vec2 u;'+fs,uniforms:un,depthTest:false,depthWrite:false});this.cam=new T.Camera;this.sc=new T.Scene;this.q=new T.Mesh(q);this.q.frustumCulled=false;this.sc.add(this.q);
  const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat};this.main=new T.WebGLRenderTarget(8,8,o);this.a=new T.WebGLRenderTarget(8,8,{...o,depthBuffer:false});this.b=new T.WebGLRenderTarget(8,8,{...o,depthBuffer:false});
  this.br=M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=texture2D(t,u+(vec2(float(x),float(y))-.5)*d*2.).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.66,1.,l),1.);}',{t:{value:null},d:{value:new T.Vector2}});
  this.bl=M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2}});
  this.co=M(`uniform sampler2D t,g;uniform vec2 d;uniform float T_,fear,mono;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 e=u-.5;float v=dot(e,e);vec2 o=e*v*(.012+fear*.03);vec3 M=texture2D(t,u).rgb,W3=vec3(.3,.59,.11);float lm=dot(M,W3),n=dot(texture2D(t,u+vec2(0.,d.y)).rgb,W3),s=dot(texture2D(t,u-vec2(0.,d.y)).rgb,W3),r=dot(texture2D(t,u+vec2(d.x,0.)).rgb,W3),w=dot(texture2D(t,u-vec2(d.x,0.)).rgb,W3),hi=max(lm,max(max(n,s),max(r,w))),lo=min(lm,min(min(n,s),min(r,w)));
if(hi-lo>max(.025,hi*.12)){vec2 q=vec2(n-s,-(r-w));q=q/max(max(abs(q.x),abs(q.y)),.0001)*d*.75;M=(texture2D(t,u+q).rgb+texture2D(t,u-q).rgb+M)/3.;}
vec3 c=vec3(mix(M.r,texture2D(t,u+o).r,.5),M.g,mix(M.b,texture2D(t,u-o).b,.5));c+=texture2D(g,u).rgb*.5;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08-fear*.25);c+=mix(vec3(-.004,.007,.013),vec3(.022,.008,-.02),smoothstep(.05,.6,l));c=mix(c,c*c*(3.-2.*c),.3);c*=1.-v*(.85+fear*.8);c+=(h(u*vec2(913.,531.)+fract(T_)*37.)-.5)*(.028+fear*.03);gl_FragColor=vec4(c,1.);}`,{t:{value:null},g:{value:null},d:{value:new T.Vector2},T_:{value:0},fear:{value:0},mono:{value:0}})}catch(e){this.on=false}},
 size(w,h){if(!this.main)return;this.main.setSize(w,h);const a=w>>2||1,b=h>>2||1;this.a.setSize(a,b);this.b.setSize(a,b);this.w=w;this.h=h;this.s=[a,b]},
 pass(m,to){this.q.material=m;gl.setRenderTarget(to);gl.render(this.sc,this.cam)},
 draw(){if(!this.on||!SV.fx||!this.main||this.off){gl.setRenderTarget(null);gl.render(scene,cam);return}gl.setRenderTarget(this.main);gl.render(scene,cam);this.br.uniforms.t.value=this.main.texture;this.br.uniforms.d.value.set(1/this.w,1/this.h);this.pass(this.br,this.a);for(let i=0;i<2;i++){this.bl.uniforms.t.value=this.a.texture;this.bl.uniforms.d.value.set((1+i)/this.s[0],0);this.pass(this.bl,this.b);this.bl.uniforms.t.value=this.b.texture;this.bl.uniforms.d.value.set(0,(1+i)/this.s[1]);this.pass(this.bl,this.a)}const c=this.co.uniforms;c.t.value=this.main.texture;c.g.value=this.a.texture;c.T_.value=t%10;c.d.value.set(1/this.w,1/this.h);this.pass(this.co,null)}};
/* steps down one at a time on slower phones, and remembers where it settled */
function quality(){const n=SV.auto?SV.low||0:0;resNow=[0,360,300,300,300,240,200][n];FX.off=n>=4;W.U.uDet.value=n>=3?0:1}
let DU,BM=[],flash=0,flT=9,rain;
/* lightning: a double flicker, thunder a moment later */
function storm(dt){if(rain&&F){let d=9;for(const w of F.wins)d=Math.min(d,Math.hypot(w[0]-P.x,w[1]-P.z));const g=SV.storm?.012+.05*Math.max(0,1-d/7):0;rain.gain.value+=(g-rain.gain.value)*Math.min(1,dt*2)}W.U.uFl.value=flash;flash=Math.max(0,flash-dt*3.2);if(!SV.storm)return;if((flT-=dt)<0){flT=16+Math.random()*30;if(!SV.calm){flash=1;setTimeout(()=>flash=.8,170)}setTimeout(()=>SND.play('thunder',null,.5+Math.random()*.4),500+Math.random()*1800)}}
function initGL(){gl=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});gl.setPixelRatio(1);gl.setOpaqueSort((a,b)=>a.renderOrder-b.renderOrder||a.z-b.z);gl.outputEncoding=T.LinearEncoding;scene=new T.Scene;scene.background=new T.Color(.006,.008,.012);cam=new T.PerspectiveCamera(70,2,.05,60);cam.rotation.order='YXZ';scene.add(cam);W.textures();held=W.fuse();held.position.set(-.3,-.32,-.55);held.rotation.z=.3;held.visible=false;cam.add(held);DU=W.dust();scene.add(DU);for(let i=0;i<2;i++){BM[i]=W.beam();scene.add(BM[i])}FX.init();quality();size();addEventListener('resize',()=>resz=1)}
let resz=0;
function size(){const w=innerWidth||800,h=innerHeight||400,k=Math.min(SV.res,resNow||999)/Math.min(w,h);const a=Math.round(w*k),b=Math.round(h*k);gl.setSize(a,b,false);FX.size(a,b);DU.material.uniforms.uS.value=b/150;W.U.uRes.value.set(a,b);cam.aspect=w/h;cam.fov=(w>h?66:82)+SV.fov;cam.updateProjectionMatrix()}
function load(seed){if(F){scene.remove(F.root);F.dispose()}F=W.build(seed);scene.add(F.root);for(const m of FM)scene.remove(m);FM=F.fuses.map(p=>{const m=W.fuse();m.position.set(p.x,p.y,p.z);m.rotation.z=1.5;scene.add(m);return m});for(const m of IM)scene.remove(m);IM=F.items.map(q=>{const m=W.item(q.k);m.position.set(q.x,.01,q.z);m.rotation.y=q.r;m.scale.setScalar(1.25);scene.add(m);return m});if(CK)scene.remove(CK);CK=W.item('clock');CK.visible=false;CK.scale.setScalar(1.3);scene.add(CK);if(PB)scene.remove(PB.root,CB.root,MB.root);const j=role?'jackA':'jackB',mj=role?'jackB':'jackA';MB=W.body(mj);scene.add(MB.root);MB.root.visible=false;if(HV)cam.remove(HV);HV=W.hand(mj);cam.add(HV);PB=W.body(j);CB=W.body(j);scene.add(PB.root,CB.root)}

/* ---------- words ---------- */
let subT=0;const say=(s,d=4.5)=>{$('sub').textContent=fill(s);subT=d};
/* people talking: one line at a time, with a face */
const DL={q:[],cur:0,t:0,face:[],now(w,x,d){this.cur=[w,x];this.t=d||1.6+x.length*.052;const e=$('dlg'),c=w=='w'?'var(--dim)':w==0?'var(--a)':'var(--c)';e.hidden=true;void e.offsetWidth;e.style.setProperty('--dw',c);$('dname').textContent=w=='w'?'Walt, on the intercom':NM[w];$('dtext').textContent=x;const f=$('dface');f.style.backgroundImage=w=='w'?'none':`url(${this.face[w]||''})`;f.firstElementChild.style.display=w=='w'?'':'none';e.hidden=false;SND.voice(w,x)},
 push(L){this.q.push(...L)},clear(){this.q=[];this.cur=0;$('dlg').hidden=true},get busy(){return !!this.cur||this.q.length>0},
 tick(dt){if(this.cur&&(this.t-=dt)<=0){this.cur=0;$('dlg').hidden=true;this.gap=.25}if(!this.cur&&this.q.length&&(this.gap=(this.gap||0)-dt)<=0){const[w,x]=this.q.shift();this.now(w,x)}}};
const talk=k=>STORY.talk[k]&&DL.push(STORY.talk[k]);
const lineOf=(k,i,w)=>{const a=k=='room'?STORY.rooms[i]&&STORY.rooms[i][4+w]:k=='th'?STORY.thing[i]:Object.prototype.hasOwnProperty.call(STORY.mut,k)&&STORY.mut[k][i]&&STORY.mut[k][i][w];return typeof a=='string'?a:''};
let barkT=0;const bark=(k,i)=>{if(k!='room'&&i===undefined)i=Math.random()*STORY.mut[k].length|0;if(mode=='play'&&!cine)ask1('bark',{k,i});barkT=0};
const stage=()=>S.pw?4:S.f.every(v=>v==3)?3:S.met||S.f.some(v=>v)?2:1;
const chapter=n=>{const c=STORY.ch[n],e=$('chap');$('cht').textContent=c[0];$('chs').textContent=fill(c[1]);e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const doorName=(x,z)=>{const n=F.name(x,z);return n=='lift'?'in the lift':n?'in '+n:'in '+F.hallName(x,z)};

/* ---------- link between players ---------- */
const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):0,arr=v=>Array.isArray(v)?v:[];
const hooks={
 state(){const r=v=>Math.round(v*100)/100,o={p:[r(P.x),r(P.z),r(P.yaw),r(P.pit),P.duck,litNow()?1:0,P.sg[0],P.sg[1],P.hide,H.hk=='rev'?1:0],h:document.hidden?1:0,r:P.ready,d:SV.df,m:mode=='play'?1:0,k:runId};if(role==0&&S&&mode=='play')o.w=S;return o},
 peer(s){Q.hid=s.h?1:0;Q.ready=num(s.r,0,99);const p=arr(s.p);if(mode=='play'&&s.m&&s.k===runId){Q.tx=num(p[0],0,34);Q.tz=num(p[1],0,24);Q.ty=num(p[2],-1e4,1e4);Q.pit=num(p[3],-1.5,1.5);Q.duck=p[4]?1:0;Q.light=p[5]?1:0;Q.hide=num(p[8],0,40)|0;Q.rev=p[9]?1:0;const g=num(p[7],0,1e6);if(g!=Q.sg[1]){Q.sg=[num(p[6],0,5)|0,g];Q.sgT=0;if(role==0)H.sign(1,Q.sg[0])}
   if(role==1&&s.w)takeWorld(s.w)}if(role==1&&s.d!==undefined&&mode!='play'){S0=clamp(num(s.d,0,2)|0,0,2);diffUI()}lobby()},
 event(n,d){if(!d||typeof d!='object')return;if(role==0){if(H['on_'+n]&&mode=='play')H['on_'+n](1,d)}else if(E[n])E[n](d)},
 join(again){if(role==0&&mode=='play'){room.emit('start',{seed:runId,sg:S.sg,df:S.df,re:[Q.x,Q.z]});say('Your friend is back.');return}P.ready=0;Q.ready=0;SND.play('ding',null,.5);show('s-brief');mode='lobby';diffUI();lobby()},
 full(){if(performance.now()-room.born>12000)leave('That room already has two people in it.')}};
function takeWorld(w){const g=(a,n,f)=>arr(a).slice(0,n).map(f);const c=arr(w.c);if(!Array.isArray(w.f)||w.f.length!=4||c.length!=9)return;S.it=g(w.it,F.items.length,v=>v?1:0);S.hc=g(w.hc,2,v=>v?1:0);S.ck=g(w.ck,4,v=>num(v,0,99));S.br=g(w.br,2,v=>num(v,0,99));S.st=g(w.st,3,v=>num(v,0,999)|0);S.dr=num(w.dr,0,2**30)|0;if(S.ck.length<4||S.br.length<2||S.st.length<3||S.hc.length<2)return;S.f=g(w.f,4,v=>num(v,0,3)|0);S.pw=w.pw?1:0;S.lt=num(w.lt,0,99);S.lo=w.lo?1:0;S.dn=g(w.dn,2,v=>num(v,0,99));S.lost=g(w.lost,2,v=>v?1:0);S.sg=clamp(num(w.sg,1,4)|0,1,4);S.kn=w.kn?1:0;S.met=w.met?1:0;S.pr=num(w.pr,0,9);S.c=c.map(v=>num(v,-1e6,1e6))}
const both=(n,d={})=>{room&&room.emit(n,d);if(solo)BOT.on(n,d);E[n]&&E[n](d)},ask1=(n,d={})=>{if(role==0)H['on_'+n](0,d);else room.emit(n,d)};
let runId=0,S0=1;

/* things both phones react to */
const E={
 start(d){runId=num(d.seed,0,4e9);start(runId,clamp(num(d.sg,1,4)|0,1,4),clamp(num(d.df,0,2)|0,0,2),Array.isArray(d.re)?d.re.map(v=>num(v,0,34)):null)},
 msg(d){const m={fit:()=>{say(`Fuse ${d.n} of 4 is in.`,3);talk('f'+d.n)},met:()=>{SND.play('up');talk('met')},know:()=>{say('It knows your sign now. Find each other and stand close to get a new one.',7);SND.play('whisper',null,.8);buzz([60,60,60])},sign:()=>{say(`New sign: ${SAY[d.s]||''}. Only you two know it.`,6);SND.play('up')},brk:()=>0,pull:()=>{SND.play('fit',F.brk[d.b?1:0],2.4);say(d.w==me()?'Breaker down. It will not hold for long.':`Your friend pulled the ${d.b?'east':'west'} breaker. Pull the other one now!`,5)},spring:()=>{SND.play('fit',null,.5);say('The breaker jumped back up. Count down and pull together.',5)},power:()=>{SND.play('power');buzz(300);talk('power')},lift:()=>{SND.play('ding',{x:17,z:12},3);say('The lift is here.',4);bark('lift')}}[d.t];m&&m();if(d.t=='fit')SND.play('fit',{x:14,z:13},1.5)},
 asked(d){if(d.w!=me())return;SND.play('ask');buzz([80,50,80]);say(`Your friend wants proof. Do the sign: ${SAY[S.sg]}`,6);proofT=8},
 radio(d){if(d.w!=me())return;const pl=String(d.pl||'').slice(0,40);SND.play(d.f?'whisper':'radio',null,d.f?.5:1);buzz(60);say(`${FR()}, on the radio: "${['',S.lost[it()]?'I can see you on the cameras.':'I am '+pl+'.','Come to me. I am '+pl+'.','I need help! I am '+pl+'.','Run!'][num(d.k,1,4)|0]}"`,6)},
 got(d){const i=num(d.i,0,30)|0,q=F.items[i];if(!q)return;const mine=d.w==me();if(mine||q.k!='bat')SND.play(q.k=='note'||q.k=='egg'?'page':'take',mine?null:q);if(q.k=='bat'){if(mine){P.bat=Math.min(1,P.bat+.6);say('Fresh batteries.',2.5)}}else if(q.k=='clock'){if(mine)say('An alarm clock. Put it down and it will ring in 4 seconds. The thing will go to it.',6)}else if(q.k=='note'){const n=noteAt(i);SV.notes[n]=1;save();mine?read(STORY.notes[n]):say('Your friend found a note. It is saved in Extras.',4)}else{const n=F.eggSeed*STORY.eggs.length|0;SV.eggs[n]=1;save();mine?read(STORY.eggs[n],'Secret found: '):say('Your friend found a secret. It is saved in Extras.',4)}},
 clock(d){SND.play('click',{x:num(d.x,0,34),z:num(d.z,0,24)},2)},
 acc(d){if(d.hit){SND.play('screech',{x:CV.x,z:CV.z},2.2);if(d.by==me())say('It was not them. It is running.',5);else say('Your friend found the thing. It is loose again.',4)}else if(d.by==me())say('That was really them. You just put their light out.',5);else{P.off=10;SND.play('click');SND.play('low');buzz(200);say('Your friend thought you were the thing. Your light is out.',5)}},
 rev(d){if(d.w==me()){say('It has stopped pretending. Run.',3.5);buzz(400);DL.clear();bark('hunt')}SND.play('reveal',{x:CV.x,z:CV.z},2)},
 grab(d){if(d.w==me()){DL.clear();say('');if(P.hide){const h=F.hides[P.hide-1];P.x=h.fx;P.z=h.fz;P.hide=0}grabT=1.5;P.sp=0;SND.play('grab');buzz([500,80,300])}else{SND.play('screech',{x:Q.x,z:Q.z},1.4);setTimeout(()=>mode=='play'&&say('Your friend is hurt. Follow the marker and lift them up.',6),900)}},
 up(d){SND.play('up');if(d.w==me()){say('You are up. Stay close.',3);grabT=0;bark('up')}},
 lost(d){SND.play('low');if(d.w==me()){say('It has you. You can still watch the cameras and warn your friend on the radio.',9);DL.clear()}else{say('Your friend is gone. The lift will take you alone now.',7);talk('lost')}},
 bark(d){const i=num(d.i,0,999)|0,w=d.w?1:0,x=lineOf(String(d.k),i,w);if(!x||DL.busy)return;if(d.c){if(CV.on&&!CV.mon&&Math.hypot(CV.x-P.x,CV.z-P.z)<10)DL.now(it(),x)}else if(w==me()||Math.hypot(Q.x-P.x,Q.z-P.z)<11)DL.now(w,x)},
 banter(d){const b=STORY.banter[num(d.i,0,99)|0];if(b&&!DL.busy)DL.push(b)},
 end(d){const k=arr(d.e)[me()];if(ENDS[k])finish(k)}};
const noteAt=i=>{const k=F.items.slice(0,i).filter(q=>q.k=='note').length;return((F.noteSeed*STORY.notes.length|0)+k*5)%STORY.notes.length};
let rdT=0;const read=(n,pre='')=>{$('rt').textContent=pre+n[0];$('rb').textContent=n[1];$('read').hidden=false;rdT=11};
let grabT=0,proofT=0;

/* ---------- the maker's phone runs the thing ---------- */
const C={};
const who=i=>i==role?P:Q; /* only used on the maker's phone, where role is 0 */
const alive=i=>!S.lost[i]&&!S.dn[i];
const rnd=(a,b)=>a+Math.random()*(b-a);
const H={
 reset(){Object.assign(C,{st:'away',t:34,x:-9,z:-9,yaw:0,tg:Math.random()*2|0,pose:0,close:0,rep:null,beck:4,sg:[0,0],duck:0,dl:[],uses:0,near:0,grabs:[0,0],lifted:0,stuck:0,spd:0,D:null,flaw:0,down:0,hw:0,seenHide:[0,0],bank:0,ph:[0,0]});C.t=[55,34,22][S.df];H.meet=0;H.rad=rnd(50,80);H.heard=[[],[]];H.ban=16;H.bn=Math.random()*STORY.banter.length|0;H.hk='';H.accT=[0,0]},
 on_door(w,d){const D=F.fd[num(d.i,0,29)|0],p=who(w);if(!D||!alive(w)||Math.hypot(p.x-D.x,p.z-D.z)>2.6)return;if(D.open&&[P,Q,C].some(q=>Math.hypot(q.x-D.x,q.z-D.z)<.42))return;S.dr^=1<<D.i},
 on_item(w,d){const i=num(d.i,0,30)|0,q=F.items[i],p=who(w);if(!q||S.it[i]||!alive(w)||Math.hypot(p.x-q.x,p.z-q.z)>3)return;if(q.k=='clock'){if(S.hc[w])return;S.hc[w]=1}S.it[i]=1;both('got',{w,i})},
 on_clock(w){const p=who(w);if(!S.hc[w]||!alive(w)||S.ck[0])return;S.hc[w]=0;S.ck=[1,p.x,p.z,16];both('clock',{x:p.x,z:p.z})},
 on_bark(w,d){const k=String(d.k).slice(0,8),i=num(d.i,0,999)|0;if(!lineOf(k,i,w)||S.lost[w])return;if(k=='room'||k=='alone')H.heard[w].push([k,i]);both('bark',{w,k,i})},
 on_radio(w,d){const p=who(w);both('radio',{w:1-w,k:clamp(num(d.k,1,4)|0,1,4),pl:doorName(p.x,p.z)})},
 on_pull(w,d){const b=d.b?1:0,q=F.brk[b],p=who(w);if(S.f.some(v=>v!=3)||S.pw||S.br[b]||!alive(w)||Math.hypot(p.x-q.x,p.z-q.z)>3)return;S.br[b]=S.lost[1-w]?90:10;if(S.br[0]&&S.br[1]){S.pw=1;S.lt=[30,26,26][S.df];S.br=[99,99];both('msg',{t:'power'});if(C.st=='away')C.t=Math.min(C.t,8)}else both('msg',{t:'pull',b,w})},
 on_bait(w){if(C.st=='bait'&&alive(w)&&Math.hypot(who(w).x-C.x,who(w).z-C.z)<2.6)H.grab(w)},
 on_take(w,d){const i=num(d.i,0,3)|0,f=F.fuses[i],p=who(w);if(!alive(w)||S.f.includes(w+1)||S.f[i]!=0||!f||Math.hypot(p.x-f.x,p.z-f.z)>3.2)return;S.f[i]=w+1},
 on_fit(w){const i=S.f.indexOf(w+1),p=who(w);if(i<0||Math.hypot(p.x-F.box.x,p.z-F.box.z)>3.5)return;S.f[i]=3;const n=S.f.filter(v=>v==3).length;both('msg',{t:'fit',n});if(C.st=='away')C.t=Math.min(C.t,12);if(n==4)both('msg',{t:'brk'})},
 on_ask(w,d){S.st[1]++;both('asked',{w:1-w});if(d.c&&C.st=='pose')C.rep={t:rnd(1.1,2.3),g:S.kn?S.sg:Math.random()<.25?5:H.other(S.sg)}},
 other(g){let r;do r=1+(Math.random()*4|0);while(r==g);return r},
 on_acc(w,d){if(H.accT[w]>t||!alive(w))return;H.accT[w]=t+6;if(d.c){if(!['pose','strike','bait'].includes(C.st))return;C.st='flee';C.down=0;C.t=2.6;C.spd=5.2;C.tg=w;both('acc',{by:w,hit:1})}else{S.st[2]++;both('acc',{by:w,hit:0});if(C.st=='away'){C.tg=1-w;C.t=Math.min(C.t,3)}}},
 on_rev(w){const o=1-w;if(!alive(w)||!S.dn[o]||S.lost[o]||Math.hypot(who(w).x-who(o).x,who(w).z-who(o).z)>3)return;S.dn[o]=0;S.pr=0;both('up',{w:o});if(C.st!='away')H.away(16);C.t=Math.max(C.t,12)},
 on_press(w){const p=who(w);if(!S.lo||!alive(w)||!H.inLift(p))return;const o=1-w,ot=!S.lost[o]&&H.inLift(who(o)),c=C.st=='pose'&&H.inLift(C);if(!S.lost[o]&&!ot&&!c)return;const e=[];if(ot){e[0]=e[1]=c?'three':'both'}else if(c){e[w]='wrong';e[o]=S.lost[o]?'none':'left'}else{e[w]='alone';e[o]='none'}both('end',{e})},
 sign(w,g){if(!S||mode!='play'||g!=S.sg||S.kn||H.signT>t)return;H.signT=t+2.5;C.uses++;if(Math.random()<[.0,.2,.65,1][Math.min(3,C.uses)]){S.kn=1;H.meet=-3.5;setTimeout(()=>mode=='play'&&both('msg',{t:'know'}),2600)}},signT:0,
 away(t){C.st='away';C.t=t;C.down=0;C.lurk=0;C.x=C.z=-9;C.ft=null},
 go(x,z,v){const D=C.door;if(D&&!D.open&&Math.hypot(C.x-D.x,C.z-D.z)<.75){C.dw=(C.dw||0)+H.dt;if(C.dw<(C.st=='strike'?1.3:.9))return true;C.dw=0;S.dr|=1<<D.i;return true}C.mv=1;C.vv=(C.vv||0)+(v/H.dt-(C.vv||0))*Math.min(1,H.dt*4.5);return F.step(C,x,z,C.vv*H.dt)},
 inLift:p=>p.x>16&&p.x<18&&p.z>8&&p.z<11.95,
 grab(w){C.grabs[w]++;S.st[0]++;S.dn[w]=C.grabs[w]>1?[45,32,24][S.df]:[60,45,34][S.df];const i=S.f.indexOf(w+1);if(i>=0)S.f[i]=0;both('grab',{w});H.away([18,13,9][S.df]);if(S.dn[0]&&S.dn[1]||S.lost[1-w])setTimeout(()=>mode=='play'&&both('end',{e:['none','none']}),2600)},
 spawn(){const n3=S.f.filter(v=>v==3).length;const cand=[0,1].filter(alive);if(!cand.length)return false;let g=C.tg^1;if(!alive(g))g=cand[0];if(S.lo&&!S.lost[0]&&!S.lost[1]){const a=[0,1].filter(i=>H.inLift(who(i)));if(a.length==1)g=a[0]}const p=who(g),D=F.flood(F.cell(p.x,p.z)),L=[];for(let c=0;c<D.length;c++)if(D[c]>=4&&D[c]<=9&&!F.bl[c]){const[x,z]=F.mid(c);if(![0,1].some(i=>!S.lost[i]&&(F.los(who(i).x,who(i).z,x,z)||Math.hypot(who(i).x-x,who(i).z-z)<6)))L.push([x,z])}
  if(!L.length)return false;const q=L[Math.random()*L.length|0];Object.assign(C,{x:q[0],z:q[1],tg:g,st:'pose',pose:0,close:0,rep:null,beck:3,hold:rnd(8,15)*[1.25,1,.8][S.df],max:rnd(20,28)*[1.2,1,.85][S.df],D:null,lurk:0,down:0,hw:0,flaw:Math.random()<[.95,.7,.35][S.df]?1+(Math.random()*4|0):0});if(n3>0&&!S.lo&&alive(0)&&alive(1)&&Math.random()<.2){C.st='bait';C.down=1;C.t=40;C.yaw=Math.random()*6}return true},
 fake(){/* it uses the radio, then waits where it said it was */const g=C.tg^1;if(!alive(g)||!alive(1-g)||Math.hypot(P.x-Q.x,P.z-Q.z)<10)return;const p=who(g),L=F.hides.concat(F.items).filter(q=>{const c=F.cell(q.x,q.z);return !F.bl[c]&&F.name(q.x,q.z)&&Math.hypot(p.x-q.x,p.z-q.z)>7&&Math.hypot(who(1-g).x-q.x,who(1-g).z-q.z)>6&&F.flood(F.cell(17,13))[c]>=0&&!F.los(p.x,p.z,...F.mid(c))});if(!L.length)return;const q=L[Math.random()*L.length|0],[x,z]=F.mid(F.cell(q.x,q.z));Object.assign(C,{x,z,tg:g,st:'pose',lurk:45,pose:0,close:0,rep:null,beck:3,hold:rnd(5,8),max:22,D:null,down:0,hw:0,flaw:Math.random()<.6?1+(Math.random()*3|0):0});both('radio',{w:g,k:Math.random()<.7?2:3,pl:doorName(x,z),f:1})},
 tick(dt){H.dt=dt;const n=S.f.filter(v=>v==3).length;
  if(S.ck[0]&&(S.ck[3]-=dt)<=0)S.ck=[0,0,0,0];
  if(!S.pw)for(let b=0;b<2;b++)if(S.br[b]&&(S.br[b]=Math.max(0,S.br[b]-dt))==0)both('msg',{t:'spring'});
  if(C.st=='away'&&S.df>0&&!S.lo&&(H.rad-=dt)<0){H.rad=rnd(60,110);H.fake()}
  /* did it watch someone get into a wardrobe? */
  for(let i=0;i<2;i++){const h=who(i).hide;if(h&&!C.ph[i])C.seenHide[i]=C.st=='strike'&&Math.hypot(who(i).x-C.x,who(i).z-C.z)<5.5?1:0;C.ph[i]=h}
  for(let i=0;i<2;i++)if(S.dn[i]&&!S.lost[i]){const h=i==1?H.lift===2:Q.rev;if(!h)S.dn[i]=Math.max(0,S.dn[i]-dt);if(!S.dn[i]){S.lost[i]=1;both('lost',{w:i});if(S.lost[1-i]||S.dn[1-i])both('end',{e:['none','none']})}}
  if(S.lt>0&&(S.lt=Math.max(0,S.lt-dt))==0){S.lo=1;both('msg',{t:'lift'});if(C.st=='away')C.t=Math.min(C.t,6)}
  const nr=alive(0)&&alive(1)&&Math.hypot(P.x-Q.x,P.z-Q.z)<2.4&&F.los(P.x,P.z,Q.x,Q.z);
  if(nr&&!S.met){S.met=1;both('msg',{t:'met'})}
  if(nr&&!S.kn&&C.st!='strike'&&(H.ban-=dt)<0){H.ban=rnd(38,60);both('banter',{i:H.bn++%STORY.banter.length})}
  if(!C.mv)C.vv=0;C.mv=0;
  if(S.kn&&nr){H.meet+=dt;if(H.meet>2.2){S.sg=H.other(S.sg);S.kn=0;C.uses=0;H.meet=0;H.signT=t+4;both('msg',{t:'sign',s:S.sg})}}else H.meet=Math.min(0,H.meet+dt);
  const ox=C.x,oz=C.z;let mon=0;
  if(C.st=='away'){C.t-=dt*(S.pw?1.7:1);if(C.t<=0&&!H.spawn())C.t=1}
  else{const p0=who(C.tg),rn=S.ck[0]&&S.ck[3]<12&&C.st!='flee'&&C.st!='bait',hd=p0.hide?F.hides[p0.hide-1]:null,p=hd?{x:hd.fx,z:hd.fz,duck:0}:p0,o=who(1-C.tg),d=Math.hypot(p.x-C.x,p.z-C.z),los=!hd&&F.los(C.x,C.z,p.x,p.z);
   if(C.st!='flee'&&!alive(C.tg))H.away(6);
   else if(rn){H.go(S.ck[1],S.ck[2],(C.st=='strike'?3.2:2.6)*dt);mon=C.st=='strike'?1:0;if(S.ck[3]<.2){S.ck=[0,0,0,0];if(C.st=='strike')H.away(14)}}
   else if(C.st=='bait'){C.t-=dt;if(C.t<0||S.lo)H.away(5)}
   else if(hd&&(C.st=='pose'||C.st=='strike')){mon=C.st=='strike'?1:0;if(d>.5)H.go(p.x,p.z,(mon?3:1.7)*dt);else{C.yaw=Math.atan2(-(hd.x-C.x),-(hd.z-C.z));C.hw+=dt;if(C.seenHide[C.tg]&&C.hw>.5){C.seenHide[C.tg]=0;H.grab(C.tg)}else if(C.hw>(mon?4:6)){C.hw=0;H.away(rnd(12,20))}}}
   else if(C.st=='pose'&&C.lurk>0&&!los){C.lurk-=dt;if(C.lurk<=0)H.away(4)}
   else if(C.st=='pose'){C.lurk=0;const lift=S.lo&&H.inLift(p);if(los&&d<9)C.pose+=dt;
    const pat=lift?1e9:C.hold*(1-n*.09),stop=lift?.95:C.pose>pat?.7:2.5,want=d>7?2.7:d>stop+1.6?2:C.pose>pat?1.5:1.15;
    if(C.rep){C.rep.t-=dt;if(C.rep.t<=0){C.sg=[C.rep.g,C.sg[1]+1];C.rep=null;C.wait=2.3}}
    C.wait=Math.max(0,(C.wait||0)-dt);
    if(!C.wait&&!C.rep&&(d>stop||!los)){if(!H.go(p.x,p.z,want*dt))C.stuck+=dt}else C.yaw=Math.atan2(-(p.x-C.x),-(p.z-C.z));
    if(los&&d<6.5&&(C.sayT=(C.sayT===undefined?rnd(2,5):C.sayT)-dt)<0){C.sayT=rnd(9,15);const h=H.heard[1-C.tg],q=h.length&&Math.random()<.6?h[Math.random()*h.length|0]:['th',Math.random()*STORY.thing.length|0];both('bark',{w:1-C.tg,k:q[0],i:q[1],c:1})}
    C.beck-=dt;if(C.beck<0&&los&&d<8&&!C.rep){C.beck=rnd(5,9);C.sg=[Math.random()<.6?5:1,C.sg[1]+1]}
    if(d<1.15&&los&&!lift){C.close+=dt;if(C.close>.75)H.grab(C.tg)}else C.close=0;
    if(lift){C.lifted+=dt;if(C.lifted>25){C.lifted=0;C.st='strike';C.t=8;both('rev',{w:C.tg})}}
    else if(C.pose>C.max*(1-n*.07)){C.st='strike';C.t=8+n*.6;C.hs=.9;both('rev',{w:C.tg})}
    if(C.stuck>4){C.stuck=0;H.away(5)}}
   else if(C.st=='strike'){mon=1;C.t-=dt;C.hs=Math.max(0,(C.hs||0)-dt);C.yaw=Math.atan2(-(p.x-C.x),-(p.z-C.z));if(!C.hs)H.go(p.x,p.z,([2.9,3.15,3.4][S.df]+n*.07)*dt);if(d<.95&&los)H.grab(C.tg);else if(C.t<0){C.st='flee';C.t=2.5}}
   else if(C.st=='flee'){mon=1;C.t-=dt;if(!C.ft){const D=F.flood(F.cell(p.x,p.z));let b=0;for(let c=0;c<D.length;c++)if(!F.bl[c]&&D[c]>D[b])b=c;C.ft=F.mid(b)}H.go(C.ft[0],C.ft[1],5*dt);const seen=[0,1].some(i=>!S.lost[i]&&F.los(who(i).x,who(i).z,C.x,C.z));if(C.t<-3||C.t<0&&!seen){H.away((rnd(24,38)-n*4)*[1.4,1,.7][S.df])}}
   /* it copies the way your friend crouches, a moment late */
   C.dl.push([t,o.duck]);while(C.dl.length&&t-C.dl[0][0]>.7)C.duck=C.dl.shift()[1]}
  if(C.st=='away'){C.x=C.z=-9;C.ft=null}
  const r=v=>Math.round(v*100)/100;S.c=[C.st=='away'?0:1,r(C.x),r(C.z),r(C.yaw),mon,(n>=2&&C.duck?10:0)+C.sg[0],C.sg[1],C.flaw,C.down];}};

/* ---------- one round ---------- */
function start(seed,sg,df=1,re=null){load(seed);S=fresh();S.sg=sg;S.df=df;solo||(solo=false);const a=F.spawn[role],b=F.spawn[1-role];Object.assign(P,{x:a[0],z:a[1],yaw:a[2],pit:0,sp:0,st:1,duck:0,light:1,run:0,off:0,sgT:9,ready:0,hide:0,bat:1});if(re){P.x=re[0];P.z=re[1]}Object.assign(Q,{x:b[0],z:b[1],tx:b[0],tz:b[1],yaw:b[2],ty:b[2],duck:0,light:1,sgT:9,sp:0,ready:0,hide:0,rev:0});Object.assign(CV,{on:0,x:-9,z:-9,mon:0,sgT:9,down:0});W.U.uPow.value=0;grabT=proofT=0;reviveT=0;pw=0;led=-1;t0=t;hudOff=false;if(role==0)H.reset();if(solo)BOT.reset();
 mode='play';show(null);$('read').hidden=true;document.body.classList.add('play');document.body.classList.remove('gone','hid','lost');DL.clear();theme();curSt=-1;unit=0;seenU={};aloneT=30;SND.init();const f=$('fade');f.style.transition='none';f.style.opacity=1;setTimeout(()=>{f.style.transition='opacity 1.6s';f.style.opacity=0},80);SND.play('low');wake();goLand();
 const go=()=>{if(re)return;DL.gap=3.6;talk('start');$('sgn').classList.add('new')};if(re)go();else play1(CINE.intro,go)}
let t0=0,hudOff=false,curSt=-1,unit=0,seenU={},aloneT=30,camI=0,camT=0;
const theme=()=>{const e=document.documentElement.style;e.setProperty('--me',role?'var(--c)':'var(--a)');e.setProperty('--it',role?'var(--a)':'var(--c)')};
function finish(k){if(mode!='play')return;mode='end';const tm=Math.round(t-t0),first=!SV.ends[k];SV.ends[k]=(SV.ends[k]||0)+1;SV.runs++;save();P.ready=0;$('read').hidden=true;$('sub').textContent='';DL.clear();const f=$('fade');SND.play(k=='both'||k=='alone'?'ding':'low');if(document.pointerLockElement)document.exitPointerLock();document.body.classList.remove('play');
 play1(CINE[k],()=>{if(mode!='end')return;const n=Object.keys(ENDS).filter(e=>SV.ends[e]).length;$('et').textContent=ENDS[k][0];$('ex').textContent=fill(ENDS[k][1]);$('est').innerHTML=[[`${Math.floor(tm/60)}:${String(tm%60).padStart(2,'0')}`,'on the fifth floor'],[S.st[0],S.st[0]==1?'time taken':'times taken'],[S.st[1],'asked for proof'],[S.st[2],'wrong accusations']].map(q=>`<div><b>${q[0]}</b>${q[1]}</div>`).join('');$('etip').textContent=`${first?'New ending. ':''}${n} of ${Object.keys(ENDS).length} found. ${k=='both'&&SV.df<2&&first?'Cruel difficulty is open.':TIPS[SV.runs%TIPS.length]}`;$('emsg').textContent='';$('again').disabled=false;show('s-end');f.style.transition='opacity .8s';f.style.opacity=0;diffUI()})}
function lobby(){if(mode!='lobby'&&mode!='end')return;const m=mode=='lobby'?$('bmsg'):$('emsg');for(let i=0;i<2;i++){const r=i==role?P.ready:Q.ready,e=$('st'+i);e.classList.toggle('rdy',!!r);e.querySelector('em').textContent=(i==role?'You':'Your friend')+(r?', ready':', not ready yet')}$('ready').hidden=!!P.ready;m.textContent=P.ready&&!Q.ready?'Waiting for your friend.':!P.ready&&Q.ready?'Your friend is ready.':'';if(solo&&P.ready){P.ready=0;startSolo()}else if(role==0&&P.ready&&Q.ready){P.ready=Q.ready=0;both('start',{seed:Math.random()*2e9|0,sg:1+(Math.random()*4|0),df:SV.df})}}
function leave(msg){if(room){room.close();room=null}solo=false;cine=null;DL.clear();document.body.classList.remove('cine','hid','lost','gone');$('read').hidden=true;mode='menu';P.ready=0;S=null;document.body.classList.remove('play');if(document.pointerLockElement)document.exitPointerLock();$('fade').style.opacity=0;toast(msg);try{history.replaceState(null,'',location.pathname)}catch(e){}show('s-menu');menuScene()}
function menuScene(){role=0;load(7);P.x=17;P.z=16.9;P.yaw=1.42;P.pit=-.03;Q.x=11.6;Q.z=17.5;Q.yaw=-1.6;PB.root.visible=true;CB.root.visible=true}

/* ---------- actions ---------- */
let lookU=0,act=null,fig=null,reviveT=0,held_=false;
const litNow=()=>P.light&&P.bat>0&&!P.hide&&!(P.off>0)&&!(P.sg[0]==2&&P.sgT<1.7&&P.sgT%.56>.28);
const qLit=()=>Q.light&&!(Q.sg[0]==2&&Q.sgT<1.7&&Q.sgT%.56>.28);
function signal(g){if(mode!='play'||cine||S.lost[me()]||P.hide||P.sgT<1.2)return;P.sg=[g,P.sg[1]+1];P.sgT=0;SND.play('sign');$('sigs').hidden=true;if(g==S.sg)proofT=0;if(role==0)H.sign(0,g)}
function look(){act=fig=null;if(S.lost[me()]||S.dn[me()]||grabT>0||cine)return;if(P.hide){act={t:'Climb out',k:'out'};return}const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),see=(x,z,r,c)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);return d<r&&(d<.5||(dx*fx+dz*fz)/d>c)&&F.los(P.x,P.z,x,z)?d:0};
 if(S.dn[it()]&&!S.lost[it()]&&see(Q.x,Q.z,2.2,.3))act={t:'Hold to lift them up',k:'rev',hold:3};
 if(!act&&CV.on&&CV.down&&see(CV.x,CV.z,2.2,.3))act={t:'Hold to lift them up',k:'bait',hold:1.4};
 const car=S.f.indexOf(me()+1);
 if(!act&&car<0)for(let i=0;i<4;i++)if(!S.f[i]&&see(F.fuses[i].x,F.fuses[i].z,1.9,.35)){act={t:'Take the fuse',k:'take',d:{i}};break}
 if(!act)for(let i=0;i<F.items.length;i++){const q=F.items[i];if(!S.it[i]&&!(q.k=='clock'&&S.hc[me()])&&see(q.x,q.z,1.7,.4)){act={t:{bat:'Take the batteries',clock:'Take the alarm clock',note:'Read the note',egg:'Take the old tape'}[q.k],k:'item',d:{i}};break}}
 if(!act&&!S.pw&&S.f.every(v=>v==3))for(let b=0;b<2;b++)if(!S.br[b]&&see(F.brk[b].x,F.brk[b].z,2.1,.3))act={t:'Pull the breaker',k:'pull',d:{b}};
 if(!act&&car>=0&&see(F.box.x+.1,F.box.z,2.1,.3))act={t:'Fit the fuse',k:'fit',hold:1.6};
 if(!act&&S.lo&&H.inLift(P)){const o=S.lost[it()]||H.inLift(Q)||CV.on&&H.inLift(CV);act=o?{t:'Send the lift down',k:'press',hold:1.2}:{t:'The lift needs two people',k:null}}
 if(!act)for(const q of F.sigs)if(q.u!=lookU&&STORY.rooms[q.u]&&see(q.x,q.z,1.9,.6)){act={t:'Look at '+STORY.rooms[q.u][1],k:'look',d:q};break}
 if(!act)for(const h of F.hides)if(see(h.x-Math.sin(-h.yaw)*0,h.z,1.5,.55)&&Q.hide!=h.i+1){act={t:'Hide',k:'hide',d:h};break}
 if(!act){let bd=1.75;for(const D of F.fd){const s=D.d?Math.sign(P.z-D.z)||1:Math.sign(P.x-D.x)||1,x=D.d?D.x:D.x+s*.12,z=D.d?D.z+s*.12:D.z,q=see(x,z,1.75,.62);if(q&&q<bd){bd=q;act={t:D.open?'Shut the door':'Open the door',k:'door',d:{i:D.i}}}}}
 let b=9;for(const[c,o]of[[0,Q],[1,CV]]){if(c?!CV.on||CV.mon:S.lost[it()]||Q.hide)continue;const d=see(o.x,o.z,9,.955);if(d&&d<b){b=d;fig={c}}}}
function doAct(){if(cine){if(cine.t>.6)cine.t=99;return}if(!act||!act.k||act.hold)return;const k=act.k;if(k=='look'){const u=act.d.u,q=STORY.rooms[u];lookU=u;const nw=q[3]&&!SV.sec[u];if(q[3]){SV.sec[u]=1;save()}SND.play(nw?'up':'page');read([(nw?'Secret found: '+q[3]:u+', '+q[0]),q[2]]);return}if(k=='hide'){P.hide=act.d.i+1;P.x=act.d.x;P.z=act.d.z;P.yaw=act.d.yaw;P.pit=0;P.duck=0;SND.play('door');return}if(k=='out'){const h=F.hides[P.hide-1];P.hide=0;P.x=h.fx;P.z=h.fz;SND.play('door');return}ask1(k,act.d);if(k=='take'){SND.play('take');bark('fuse')}}
const radio=k=>{if(mode!='play'||cine||t<rdo)return;rdo=t+5;SND.play('radio');$('sigs').hidden=true;say('You: "'+['','Here is where I am.','Come to me.','Help!','Run!'][k]+'"',2);ask1('radio',{k})},clock=()=>{if(mode=='play'&&S.hc[me()]&&!P.hide&&!S.ck[0])ask1('clock')};let rdo=0;
let askT=0,accT=0;
const doAsk=()=>{if(fig&&t>askT){askT=t+4;SND.play('click');say('You ask for the sign.',2.5);ask1('ask',{c:fig.c})}},doAcc=()=>{if(fig&&t>accT){accT=t+6;ask1('acc',{c:fig.c})}};

/* ---------- controls ---------- */
const K={},IN={mx:0,mz:0};let runHeld=false;
const touchOn=()=>document.body.classList.add('touch');
if(matchMedia('(pointer:coarse)').matches)touchOn();
function controls(){const c=$('touch'),R=52;let mv=null,lk=null;
 c.addEventListener('pointerdown',e=>{SND.init();if(cine){doAct();return}if(mode!='play')return;if(e.pointerType=='mouse'){if(document.pointerLockElement)return;try{const p=c.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY};return}touchOn();try{c.setPointerCapture(e.pointerId)}catch(_){}if(e.clientX<innerWidth*.45&&!mv){mv={id:e.pointerId,x:e.clientX,y:e.clientY};const s=$('stick').style;s.left=e.clientX-59+'px';s.top=e.clientY-59+'px';s.bottom='auto';s.opacity=1}else if(!lk)lk={id:e.pointerId,x:e.clientX,y:e.clientY}});
 c.addEventListener('pointermove',e=>{if(mv&&e.pointerId==mv.id){let x=e.clientX-mv.x,y=e.clientY-mv.y;const l=Math.hypot(x,y),k=l>R?R/l:1;x*=k;y*=k;IN.mx=x/R;IN.mz=y/R;IN.far=l>R*1.75;$('knob').style.transform=`translate(${x}px,${y}px)`}else if(lk&&e.pointerId==lk.id&&!document.pointerLockElement){turn((e.clientX-lk.x)*.0052,(e.clientY-lk.y)*.0044*(SV.inv?-1:1));lk.x=e.clientX;lk.y=e.clientY}});
 const up=e=>{if(mv&&e.pointerId==mv.id){mv=null;IN.mx=IN.mz=0;IN.far=0;const s=$('stick').style;s.left=s.top=s.bottom=s.opacity='';$('knob').style.transform=''}if(lk&&e.pointerId==lk.id)lk=null};for(const n of['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,up);
 addEventListener('mousemove',e=>{if(document.pointerLockElement&&mode=='play')turn(clamp(e.movementX,-200,200)*.0022,clamp(e.movementY,-200,200)*.0022*(SV.inv?-1:1))});
 const B=(i,d,u)=>{const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.init();d&&d(e)});if(u)for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,u)};
 B('run',()=>{runHeld=SV.tog?!runHeld:true},()=>{if(!SV.tog)runHeld=false});B('duck',()=>{P.duck^=1});B('clk',clock);B('light',torch);B('use',()=>{held_=true;doAct()},()=>held_=false);B('ask',doAsk);B('acc',doAcc);B('sigb',()=>{$('sigs').hidden=!$('sigs').hidden});B('menub',openPause);
 {const row=(n)=>{const p=document.createElement('p'),d=document.createElement('div');p.textContent=n;$('sigs').append(p,d);return d},add=(d,id,n,i,f)=>{const b=document.createElement('button');b.className='b';b.id=id;b.innerHTML=ic(i)+n;d.append(b);B(id,f)};
  const a=row('Do a sign. Gold is your secret one.');for(let g=1;g<6;g++)add(a,'sg'+g,SIG[g],SIC[g],()=>signal(g));const c=row('Say it on the radio');['','I am here','Come to me','Help','Run'].forEach((n,k)=>k&&add(c,'rd'+k,n,['','pin','come','help','run'][k],()=>radio(k)))}
 addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.repeat||e.ctrlKey||e.metaKey)return;K[e.code]=1;if(mode!='play')return;const k=e.code;if(k=='KeyE'){held_=true;doAct()}else if(k=='KeyQ')doAsk();else if(k=='KeyX')doAcc();else if(k=='KeyF')torch();else if(k=='KeyC')P.duck^=1;else if(k=='KeyG')clock();else if(k=='KeyR')$('sigs').hidden=!$('sigs').hidden;else if(/^Digit[6-9]$/.test(k))radio(+k[5]-5);else if(k=='Space'&&cine)doAct();else if(/^Digit[1-5]$/.test(k))signal(+k[5]);else if(k=='KeyP'||k=='KeyM'||k=='Tab'||k=='Escape'&&!document.pointerLockElement){e.preventDefault();$('s-pause').hidden?openPause():show(null)}});
 addEventListener('keyup',e=>{K[e.code]=0;if(e.code=='KeyE')held_=false});addEventListener('blur',()=>{for(const k in K)K[k]=0;held_=runHeld=false});
 document.addEventListener('contextmenu',e=>e.preventDefault())}
const torch=()=>{if(P.off>0||P.hide)return;if(P.bat<=0){say('The batteries are dead. Find more.',3);return}P.light^=1;SND.play('click')};
/* controllers */
const PB_={};let padX=0,padY=0;function pad(dt){let g=null;try{g=[...navigator.getGamepads()].find(q=>q&&q.connected&&q.buttons.length>9)}catch(e){}IN.px=IN.pz=0;IN.prun=0;if(!g)return;const dz=v=>Math.abs(v)<.16?0:v,b=i=>g.buttons[i]&&g.buttons[i].pressed,hit=(i,f,u)=>{const v=!!b(i);if(v&&!PB_[i])f();if(!v&&PB_[i]&&u)u();PB_[i]=v};
 if(mode!='play'){hit(0,()=>{const s=[...document.querySelectorAll('.scr')].find(q=>!q.hidden);if(cine){doAct();return}if(!s)return;const e=document.activeElement;(s.contains(e)&&e.click?e:s.querySelector('.main:not([hidden])')||s.querySelector('button')).click()});const mv=d=>{const s=[...document.querySelectorAll('.scr')].find(q=>!q.hidden);if(!s)return;const L=[...s.querySelectorAll('button,input')].filter(e=>e.offsetParent&&!e.disabled),i=L.indexOf(document.activeElement);L.length&&L[(i+d+L.length)%L.length].focus()};hit(12,()=>mv(-1));hit(13,()=>mv(1));hit(14,()=>mv(-1));hit(15,()=>mv(1));return}
 IN.px=dz(g.axes[0]||0);IN.pz=dz(g.axes[1]||0);turn(dz(g.axes[2]||0)*2.6*dt,dz(g.axes[3]||0)*1.8*dt*(SV.inv?-1:1));IN.prun=b(10)||b(6);hit(0,()=>{held_=true;doAct()},()=>held_=false);hit(1,()=>{P.duck^=1});hit(2,doAsk);hit(3,doAcc);hit(5,torch);hit(4,clock);hit(9,openPause);hit(12,()=>signal(4));hit(13,()=>signal(3));hit(14,()=>signal(1));hit(15,()=>signal(2));hit(7,()=>signal(S.sg));hit(8,()=>radio(1))}
function turn(x,y){if(cine||S&&S.dn[me()]&&grabT>0)return;P.yaw-=x*SV.look;P.pit=clamp(P.pit-y*SV.look,-1.3,1.3)}

const CINE=SCENES;function play1(c,done){cine={t:0,d:c.d,f:c.f,done};document.body.classList.add('cine')}
/* ---------- a practice partner, for when nobody is around ---------- */
const BOT={g:{x:0,z:0,yaw:0},reset(){Object.assign(this,{ask:0,err:22,f:-1,rv:0,pl:0,off:0,wt:0,far:null,seen:0,us:{},u:0,v:0,fol:true});this.g={x:Q.x,z:Q.z,yaw:Q.yaw}},
 on(n,d){if(n=='asked'&&d.w==1)this.ask=.9+Math.random()*1.3;if(n=='acc'&&!d.hit&&d.by==0)this.off=10;if(n=='radio'&&d.w==1){if(d.k==2||d.k==3){this.f=-1;this.err=30}else if(d.k==1)setTimeout(()=>mode=='play'&&solo&&!S.lost[1]&&both('radio',{w:0,k:1,pl:doorName(Q.x,Q.z)}),1600)}if(n=='up'&&d.w==1)this.g={x:Q.x,z:Q.z,yaw:Q.yaw}},
 go(x,z,v,dt,stop=.1){const g=this.g;if(Math.hypot(x-g.x,z-g.z)<stop&&F.los(g.x,g.z,x,z))return true;const D=g.door;if(D&&!D.open&&Math.hypot(g.x-D.x,g.z-D.z)<.75){this.wt+=dt;if(this.wt>.5){this.wt=0;S.dr|=1<<D.i}return false}this.mv=1;this.v=(this.v||0)+(v-(this.v||0))*Math.min(1,dt*4.5);F.step(g,x,z,this.v*dt);return false},
 tick(dt){const g=this.g;if(!this.mv)this.v=0;this.mv=0;this.off=Math.max(0,this.off-dt);Q.light=this.off>0?0:1;Q.rev=0;if(S.lost[1]||S.dn[1])return;
  if(this.ask&&(this.ask-=dt)<=0){this.ask=0;Q.sg=[S.sg,Q.sg[1]+1];Q.sgT=0;H.sign(1,S.sg)}
  const own=S.f.indexOf(2),n=S.f.filter(v=>v==3).length;
  if(Q.sgT<1.9){/* stands still while signing */}
  else if(S.dn[0]&&!S.lost[0]){if(this.go(P.x,P.z,3.1,dt,1.1)){Q.rev=1;if((this.rv+=dt)>3){this.rv=0;H.on_rev(1)}}}
  else if(C.st=='strike'&&C.tg==1){if(!this.far){const D=F.flood(F.cell(C.x,C.z));let b=F.cell(g.x,g.z);for(let c=0;c<D.length;c++)if(!F.bl[c]&&D[c]>D[b])b=c;this.far=F.mid(b)}this.go(this.far[0],this.far[1],3.3,dt)}
  else if(S.lo)this.go(17.45,10.2,2.4,dt,.3);
  else if(n==4&&!S.pw){const b=S.br[0]?1:S.br[1]?0:P.x<17?1:0,q=F.brk[b],x=q.x<17?1:33;if(this.go(x,11,2.7,dt,.3)&&S.br[1-b]){if((this.pl+=dt)>.9){this.pl=0;H.on_pull(1,{b})}}}
  else if(own>=0){if(this.go(15,13,2.2,dt,.3))H.on_fit(1)}
  else if((this.err-=dt)<0&&n<4){if(this.f<0||S.f[this.f])this.f=S.f.indexOf(0);if(this.f<0)this.err=15;else{const q=F.fuses[this.f],[x,z]=F.mid(F.cell(q.x,q.z));if(this.go(x,z,2.2,dt,.3)){H.on_take(1,{i:this.f});this.f=-1;this.err=35+Math.random()*25}}}
  else if(!P.hide&&(this.fol=!this.go(P.x,P.z,P.sp>3?3.5:2.1,dt,this.fol?2.1:3.5))===false)g.yaw=Math.atan2(-(P.x-g.x),-(P.z-g.z));
  {const u=F.name(g.x,g.z);if(u!=this.u){this.u=u;if(u>0&&!(this.us=this.us||{})[u]&&!DL.busy){this.us[u]=1;H.on_bark(1,{k:'room',i:u})}}}
  if(C.st!='strike')this.far=null;Q.tx=g.x;Q.tz=g.z;Q.ty=g.yaw}};
function startSolo(){SND.init();if(room)room.close();role=0;solo=true;P.sg=[0,0];Q.sg=[0,0];room={quiet:0,lat:0,up:true,born:0,code:'',emit(){},close(){}};both('start',{seed:Math.random()*2e9|0,sg:1+(Math.random()*4|0),df:SV.df})}
/* ---------- every frame ---------- */
let stp=0,qst=0,pw=0,led=-1,shake=0,qx=0;
function ease(o,dt,k=11){const q=1-Math.exp(-k*dt),ox=o.x,oz=o.z;if(Math.hypot(o.tx-o.x,o.tz-o.z)>4){o.x=o.tx;o.z=o.tz;o.yaw=o.ty;o.sp=0;return}o.x+=(o.tx-o.x)*q;o.z+=(o.tz-o.z)*q;let dy=(o.ty-o.yaw)%6.28318;if(dy>3.14159)dy-=6.28318;if(dy<-3.14159)dy+=6.28318;o.yaw+=dy*(1-Math.exp(-7*dt));const s=Math.hypot(o.x-ox,o.z-oz)/Math.max(dt,.001);o.sp+=(s-o.sp)*Math.min(1,dt*8)}
function play(dt){t+=dt;DL.tick(dt);if(cine){hud(false);return}if(solo&&!($('s-pause').hidden&&$('s-set').hidden))return;const m=me();const paused=room.quiet>3500||Q.hid&&room.quiet<3500;
 const dead=S.lost[m],dn=S.dn[m]>0;document.body.classList.toggle('gone',!!(dead||dn));
 /* me */
 if(P.hide)P.sp=0;if(!dead&&!dn&&grabT<=0&&!paused&&!P.hide){let x=IN.mx+(IN.px||0)+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),z=IN.mz+(IN.pz||0)+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}const wantRun=(runHeld||IN.far||IN.prun||K.ShiftLeft||K.ShiftRight)&&l>.3&&!P.duck;if(P.st<=0&&!P.tired){P.tired=1;SND.play('breath')}if(P.st>.3)P.tired=0;const run=wantRun&&!P.tired;P.st=clamp(P.st+(run?-dt/5.5:dt/7),0,1);const v=P.duck?1.1:run?3.7:2.05;const s=Math.sin(P.yaw),c=Math.cos(P.yaw),ox=P.x,oz=P.z;P.x+=(x*c+z*s)*v*dt;P.z+=(-x*s+z*c)*v*dt;F.hit(P,.27);P.sp=Math.hypot(P.x-ox,P.z-oz)/Math.max(dt,.001);stp+=P.sp*dt;if(stp>(run?1.15:.82)){stp=0;SND.play('step',null,P.duck?.12:run?.55:.32)}}else P.sp=0;
 P.off=Math.max(0,P.off-dt);if(litNow()){const b=P.bat;P.bat=Math.max(0,b-dt/[420,300,210][S.df]);if(b>.2&&P.bat<=.2)(say('Your light is getting weak. Look for batteries.',4),bark('dark'));if(b>0&&!P.bat)say('The batteries are dead. Stay near your friend, or find more.',5)}if(solo)BOT.tick(dt);P.sgT+=dt;Q.sgT+=dt;CV.sgT+=dt;proofT=Math.max(0,proofT-dt);
 ease(Q,dt);if(Q.sp>.4&&!Q.hide&&!S.lost[it()]&&!S.dn[it()]){qst+=Q.sp*dt;if(qst>.85){qst=0;SND.play('step',Q,Q.duck?.4:1.3)}}
 if(m==0&&!paused)H.tick(dt);if(mode!='play')return;
 /* the thing, as everyone sees it */
 {const c=S.c;if(c[0]&&!CV.on){CV.x=CV.tx=c[1];CV.z=CV.tz=c[2];CV.yaw=c[3];CV.sg=[0,c[6]]}CV.on=c[0];CV.tx=c[1];CV.tz=c[2];CV.ty=c[3];CV.mon=c[4]?1:0;CV.duck=c[5]>=10?1:0;CV.flaw=c[7]|0;CV.down=c[8]?1:0;if(c[6]!=CV.sg[1]){CV.sg=[c[5]%10|0,c[6]];CV.sgT=0}if(CV.on)ease(CV,dt)}
 /* doors, power, fuses */
 pw+=(S.pw-pw)*Math.min(1,dt*2);W.U.uPow.value=pw*(SV.calm?1:.86+.14*Math.sin(t*7.3)*Math.sin(t*2.1));W.U.uEm.value=SV.calm?1:Math.sin(t*1.7)+Math.sin(t*4.9)>1.75?.45:1;
 if(!!S.lo!=F.liftOpen)F.setLift(!!S.lo);for(const d of F.doors){d.op=(d.op||0)+((S.lo?1:0)-(d.op||0))*Math.min(1,dt*2);slide(d,d.op)}
 const n=S.f.filter(v=>v==3).length;if(n!=led){led=n;for(let i=0;i<4;i++)F.setLed(i,i<n)}FM.forEach((f,i)=>f.visible=S.f[i]==0);held.visible=S.f.includes(m+1)&&!dn;
 sync(dt);{const n=stage();if(n!=curSt){curSt=n;if(!dead)chapter(n)}barkT+=dt;const u=F.name(P.x,P.z);if(u!=unit){unit=u;lookU=0;if(u>0&&!seenU[u]&&!dead&&!dn&&!DL.busy&&!CV.mon){seenU[u]=1;bark('room',u)}}
  if(!dead&&!dn&&Math.hypot(Q.x-P.x,Q.z-P.z)>7&&n<4&&(aloneT-=dt)<0){aloneT=32+Math.random()*26;if(!DL.busy)bark('alone')}}
 look();
 /* holding a button */
 const hold=act&&act.hold&&(held_||K.KeyE);const hk=hold?act.k:'';if(hk&&hk==H.hk){reviveT+=dt;if(reviveT>=act.hold){ask1(act.k);reviveT=-9;held_=false;K.KeyE=0}}else reviveT=0;H.hk=hk;if(m==0)H.lift=hk=='rev'?2:0;$('usef').style.width=hk?clamp(reviveT/act.hold,0,1)*100+'%':'0';
 /* fear */
 const cd=CV.on?Math.hypot(CV.x-P.x,CV.z-P.z):99,fear=dead?0:CV.mon?clamp(1.3-cd/12,0,1):clamp(.5-cd/16,0,.5);heart-=dt*(1+fear*2.2);fearN=grabT>0?1:fear;if(fear>.08&&heart<0){heart=1.5;SND.play('heart',null,.25+fear)}if(drone)drone.gain.value+=((.35+fear*.4)-drone.gain.value)*Math.min(1,dt);
 shake=grabT>0?.45:CV.mon?fear*.22:0;if(grabT>0){grabT-=dt;if(grabT<=0){SND.play('down');S.lost[1-m]?say('There is nobody left to help you.',6):bark('down')}}
 document.body.classList.toggle('hid',!!P.hide);if(rdT>0&&(rdT-=dt)<=0)$('read').hidden=true;MB.root.visible=false;$('hurt').style.opacity=grabT>0?.5:dn?.35:fear>.55?(fear-.55)*1.1:0;document.body.classList.toggle('lost',!!dead);hud(paused)}
const slide=(d,k)=>{d.position.x=17+d.userData.s*(.35+.47*k);d.scale.x=1-.54*k};
let ambT=18,ringT=0;
function sync(dt){for(const D of F.fd){const v=S.dr>>D.i&1;if(!!v!=D.open){F.setDoor(D.i,v);SND.play('door',D,1.5)}if(D.cur!=D.to){D.cur+=clamp(D.to-D.cur,-dt*3.4,dt*3.4);D.m.rotation.y=D.cur}}
 IM.forEach((m,i)=>m.visible=!S.it[i]);F.brk.forEach((b,i)=>{const w=S.br[i]>0?1:0;b.a=(b.a||0)+(w-(b.a||0))*Math.min(1,dt*9);b.l.rotation.x=0;b.l.scale.y=1-2*b.a});
 CK.visible=!!S.ck[0];if(S.ck[0]){CK.position.set(S.ck[1],.01,S.ck[2]);const on=S.ck[3]<12;CK.rotation.z=on?Math.sin(t*70)*.08:0;if((ringT-=dt)<0){ringT=on?.62:.5;SND.play(on?'ring':'tock',{x:S.ck[1],z:S.ck[2]},on?1.5:.8)}}
 if((ambT-=dt)<0){ambT=14+Math.random()*24;const a=Math.random()*6.28,d=6+Math.random()*8;SND.play(['creak','pipe','knock','creak','slam','pipe'][Math.random()*6|0],{x:P.x+Math.sin(a)*d,z:P.z+Math.cos(a)*d},1.1)}}
const seen0={};const put_=(id,v)=>{if(seen0[id]!==v){seen0[id]=v;$(id).textContent=v}};
function goal(){const m=me();if(!SV.way||S.df==2||S.lost[m]||S.dn[m]||cine)return null;if(S.dn[it()]&&!S.lost[it()])return[Q.x,1,Q.z,FR()+' is hurt'];const n=stage();
 if(S.f.includes(m+1))return[F.box.x,1.5,F.box.z,'Fuse box'];if(n==1||n==4)return[17,1.6,13,'Lift'];
 if(n==3){let b=m;if(S.lost[it()])b=S.br[m]?1-m:m;if(S.br[b])return null;return[F.brk[b].x,1.5,F.brk[b].z,(b?'East':'West')+' breaker']}
 const here=F.name(P.x,P.z);let g=null,bd=1e9;F.fuses.forEach((f,i)=>{if(S.f[i])return;const u=F.name(f.x,f.z);if(u==here&&u){bd=-1;g=null;return}for(const D of F.fd)if(D.n==u){const d=Math.hypot(D.x-P.x,D.z-P.z);if(d<bd){bd=d;g=[D.x,1.7,D.z,'Apartment '+u]}}});return g}
const V3=new T.Vector3;function way(){const g=mode=='play'&&!P.hide?goal():null,e=$('way');e.hidden=!g;if(!g)return;const w=innerWidth,h=innerHeight,d=Math.hypot(g[0]-P.x,g[2]-P.z);V3.set(g[0],g[1],g[2]).applyMatrix4(cam.matrixWorldInverse);const back=V3.z>0;V3.applyMatrix4(cam.projectionMatrix);let x=V3.x,y=V3.y;if(back){x=-x;x=x<0?-9:9;y=0}x=clamp((x+1)/2*w,w*.2,w*.8);y=clamp((1-y)/2*h,h*.42,h*.62);const q=way;q.x=q.x===undefined||Math.abs(q.x-x)>w*.4?x:q.x+(x-q.x)*.35;q.y=q.y===undefined?y:q.y+(y-q.y)*.35;put_('wayt',`${g[3]}, ${Math.max(1,Math.round(d))} m`);e.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-50%)`;e.style.opacity=d<2.2?0:.92}
function objective(){const m=me(),n=stage(),here=F.name(P.x,P.z);if(S.lost[m])return'Watch the cameras. Warn '+FR()+' on the radio.';if(S.dn[it()]&&!S.lost[it()])return`${FR()} is hurt ${doorName(Q.x,Q.z)}. Lift them up: ${Math.ceil(S.dn[it()])}`;if(n==1)return`Meet ${FR()} at the lift.`;if(n==2){if(S.f.includes(m+1))return'Take the fuse to the box by the lift.';if(F.fuses.some((f,i)=>!S.f[i]&&F.name(f.x,f.z)==here&&here))return'A fuse is in this apartment. Check the tables.';return S.df==2?'Search the apartments for fuses.':'Get the fuses from these apartments.'}
 if(n==3)return S.br[0]||S.br[1]?`Pull the ${S.br[0]?'east':'west'} breaker now: ${Math.ceil(S.br[0]||S.br[1])}`:S.lost[it()]?'Pull both breakers.':`You pull the ${m?'east':'west'} one. ${FR()} pulls the ${m?'west':'east'} one. Same time.`;return S.lo?`Get in with ${FR()}. Count who is inside, then press the button.`:`The lift arrives in ${Math.ceil(S.lt)}.`}
function hud(paused){document.body.classList.toggle('cine',!!cine);if(cine)return;const m=me(),n=stage();put_('tch',S.lost[m]?'On the cameras':STORY.ch[n][0]);put_('ta',objective());
 const chips=n==2&&!S.lost[m]?F.fuses.map((f,i)=>[S.df==2?(S.f[i]==3?'Done':'?'):F.name(f.x,f.z)||'Hall',S.f[i]]):[],ck=JSON.stringify(chips);if(hud.c!=ck){hud.c=ck;$('tl').innerHTML=chips.map(c=>`<span class="${c[1]?'ok':''}">${c[0]}</span>`).join('')}
 const sk=S.lost[m]?'':S.sg+'|'+S.kn;if(hud.s!=sk){hud.s=sk;$('sgn').innerHTML=sk?ic(SIC[S.sg])+`<span>${S.kn?'It knows your sign':'Secret sign'}: <b>${SAY[S.sg]}</b></span>`:'';$('sgn').className=S.kn?'bad':'';for(let g=1;g<5;g++)$('sg'+g).classList.toggle('sec',g==S.sg)}
 const dn=S.dn[m]>0&&!S.lost[m]&&grabT<=0;$('dn').hidden=!dn;if(dn){put_('dnr',String(Math.ceil(S.dn[m])));$('dnr').style.setProperty('--p',S.dn[m]/([60,45,34][S.df])*100+'%');const d=Math.round(Math.hypot(Q.x-P.x,Q.z-P.z));put_('dnw',S.lost[it()]?'Nobody is coming.':d<3?FR()+' is here. Stay still.':`${FR()} is ${d} m away.`)}
 $('clk').hidden=!S.hc[m]||!!S.dn[m];const L=$('light');L.style.setProperty('--p',P.bat*100+'%');L.style.setProperty('--bc',P.bat<.2?'var(--red)':'var(--a)');put_('cap',SV.cap?capL.filter(c=>c[1]>t).map(c=>'['+c[0]+']').join('  '):'');
 put_('net',paused?(Q.hid&&room.quiet<3500?FR()+'\'s screen is off. Waiting for them.':'Connection lost. Trying to get it back.'):room.lat>900?'Slow connection':'');$('net').className='hud'+(paused?' bad':' slow');
 $('use').hidden=!act;if(act)put_('uset',act.t);$('who').hidden=!fig||S.dn[m]>0;$('sigb').classList.toggle('on',proofT>0&&proofT%.6>.3);$('run').classList.toggle('on',(runHeld||!!IN.far)&&!P.tired);$('run').style.opacity=.45+.55*P.st;$('duck').classList.toggle('on',!!P.duck);L.classList.toggle('on',!!litNow())}
/* fixed cameras for anyone who has been taken */
const CAMS=[[1.3,3,1.3+5.7,'west corridor'],[17,2.35,15.6+1.7,'the lift'],[32.7,2.35,7,'east corridor'],[1.3,2.35,17,'south-west corner'],[32.7,2.35,17,'south-east corner'],[17,2.35,7,'north corridor'],[9,2.35,7,'north corridor, west'],[25,2.35,7,'north corridor, east'],[9,2.35,17,'south corridor, west'],[25,2.35,17,'south corridor, east']];CAMS[0]=[1.3,2.35,7,'north-west corner'];
const V=new T.Vector3,V4=new T.Vector3;let fearN=0;
function draw(dt){const U=W.U,playing=mode=='play'||mode=='end';let x=P.x,z=P.z,y,yaw=P.yaw,pit=P.pit,mine=litNow();draw.y=(draw.y||1.62)+(((P.duck?1.02:1.62))-(draw.y||1.62))*Math.min(1,dt*10);y=draw.y+Math.sin(stp*7.6)*.018*(P.sp>.2?1:0);
 if(mode=='play'&&S){if(P.hide)y=1.55;if(S.lost[me()]){const T_=S.lost[it()]?CV:Q;if((camT-=dt)<0){camT=2.2;let b=camI,bd=1e9;CAMS.forEach((c,i)=>{const d=Math.hypot(c[0]-T_.x,c[2]-T_.z)+(F.los(c[0],c[2],T_.x,T_.z)?0:14)-(i==camI?2:0);if(d<bd){bd=d;b=i}});if(b!=camI){camI=b;draw.cy=undefined;SND.play('click')}$('cam').textContent='Camera '+(camI+1)+', '+CAMS[camI][3]}const c=CAMS[camI];x=c[0];y=c[1];z=c[2];const vis=F.los(x,z,T_.x,T_.z),wy=vis?Math.atan2(-(T_.x-x),-(T_.z-z)):Math.atan2(-(17-x),-(12-z))+Math.sin(t*.25)*.3;let dy=(wy-(draw.cy===undefined?wy:draw.cy))%6.28318;if(dy>3.14159)dy-=6.28318;if(dy<-3.14159)dy+=6.28318;draw.cy=(draw.cy===undefined?wy:draw.cy)+dy*Math.min(1,dt*1.6);yaw=draw.cy;pit=vis?clamp(Math.atan2(1.15-y,Math.hypot(T_.x-x,T_.z-z)),-.62,-.1):-.2;mine=true}else if(S.dn[me()]&&grabT<=0){y=.5+Math.sin(t*1.3)*.02;pit=clamp(pit,-.15,1)}}
 const sh=SV.calm?0:shake*.018;cam.position.set(x+(Math.random()-.5)*sh,y+(Math.random()-.5)*sh,z);cam.rotation.set(pit,yaw,S&&S.dn[me()]&&!S.lost[me()]&&grabT<=0&&playing?.12:0);
 const CI=cine?cine.f(cine.t):null;if(CI){x=CI.cam[0];y=CI.cam[1];z=CI.cam[2];yaw=CI.cam[3];pit=CI.cam[4];mine=CI.light;const j=CI.shake&&!SV.calm?.02:0;cam.position.set(x+(Math.random()-.5)*j,y+(Math.random()-.5)*j,z);cam.rotation.set(pit,yaw,0);$('fade').style.transition='none';$('fade').style.opacity=CI.black||0;W.U.uPow.value=CI.pow||0;W.U.uEm.value=1;if(CI.door!==undefined)for(const d of F.doors)slide(d,CI.door);if(CI.say!==undefined&&CI.say!=cine.said){cine.said=CI.say;$('sub').textContent=fill(CI.say);subT=99}const dk=CI.dl?CI.dl[1]:'';if(dk!=(cine.dk||'')){cine.dk=dk;if(CI.dl)DL.now(CI.dl[0],CI.dl[1],99);else DL.clear()}if(CI.snd&&CI.snd!=cine.sn){cine.sn=CI.snd;SND.play(CI.snd,null,.9)}}
 U.uT.value=t%10;U.uBri.value=SV.bri*(mode=='play'&&S&&S.lost[me()]?1.9:1);cam.updateMatrixWorld();cam.getWorldDirection(V);const mt=mode=='menu'?1:mine?(CI?1:P.bat<.2?.35+P.bat*2+(Math.sin(t*31)*Math.sin(t*7)>.7?-.3:0):1):0;HV.visible=!CI&&mode=='play'&&!P.hide&&!S.dn[me()]&&!S.lost[me()]&&grabT<=0;if(HV.visible)HV.position.set(Math.sin(stp*3.8)*.012-(cam.aspect<1?.1:0),Math.abs(Math.cos(stp*3.8))*.012-(P.run?.02:0),0);U.uTO.value[0]=mt;U.uTP.value[0].set(x+Math.cos(yaw)*.18,y-.2,z-Math.sin(yaw)*.18);U.uTD.value[0].copy(V);
 const seen=o=>Math.hypot(o.x-x,o.z-z)<14&&(F.los(x,z,o.x,o.z)||F.los(x,z,o.x,o.z)||F.los(o.x,o.z,x-Math.sin(yaw)*1.5,z-Math.cos(yaw)*1.5));
 const put=(i,B,o,on,lt,down,mon)=>{B.root.visible=on;U.uTO.value[i]=0;if(!on)return;B.root.position.x=o.x;B.root.position.z=o.z;B.root.rotation.y=o.yaw;const r=B.root.rotation;r.order='YXZ';B.monster(mon);B.flaw(o.flaw|0);B.pose(dt,o.sp||0,o.duck,o.sg?o.sg[0]:0,o.sgT===undefined?9:o.sgT,down,lt,o.pit||0);const l=F.lit(o.x,o.z);B.lit.value.set(l[0]*.8+.03,l[1]*.8);if(lt&&!down&&seen(o)){U.uTO.value[i]=.85;U.uTP.value[i].copy(B.torch);const q=o.pit||0;U.uTD.value[i].set(-Math.sin(o.yaw)*Math.cos(q),Math.sin(q)-.08,-Math.cos(o.yaw)*Math.cos(q)).normalize()}};
 if(mode=='menu'){put(1,PB,{...Q,sp:0,pit:0,sgT:9},true,true);put(2,CB,{x:9.2,z:16.35,yaw:-1.6,sp:0,duck:0,sgT:9},true,true)}
 else if(CI){for(const m of IM)m.visible=false;held.visible=false;const F0=seen;for(const[i,B,o]of[[1,PB,CI.q],[2,CB,CI.c]])put(i,B,o||{},!!o,!(o&&o.mon)&&(!CI.pair||CI.torch),false,!!(o&&o.mon));if(CI.m){const l=F.lit(CI.m.x,CI.m.z);MB.root.visible=true;MB.root.position.x=CI.m.x;MB.root.position.z=CI.m.z;MB.root.rotation.y=CI.m.yaw;MB.flaw(CI.m.flaw|0);MB.pose(dt,0,0,CI.m.sg?CI.m.sg[0]:0,CI.m.sgT===undefined?9:CI.m.sgT,false,!CI.pair||!!CI.torch);MB.lit.value.set(l[0]*.8+.03,l[1]*.8)}else MB.root.visible=false;if(CI.pair&&!CI.torch){U.uTO.value[0]=.95*(CI.pow||0);U.uTP.value[0].set(17,2.45,13.1);U.uTD.value[0].set(0,-.36,-.93).normalize()}}
 else if(S){const m=me(),gone=S.lost[m];put(1,PB,Q,!S.lost[it()]&&!Q.hide,qLit(),S.dn[it()]>0,false);
  if(grabT>0){const k=clamp(1.5-grabT,0,1),fx=-Math.sin(yaw),fz=-Math.cos(yaw),d=.95-Math.min(.33,k*1.2);CB.root.visible=true;CB.monster(true);CB.root.position.set(x+fx*d,-.27,z+fz*d);CB.root.rotation.set(0,yaw+Math.PI,0);CB.pose(dt,0,0,0,9,false,false);CB.head.getWorldPosition(V);CB.root.position.y+=y-.1-V.y;CB.root.position.x-=(V.x-x-fx*(.8-Math.min(.32,k*.6)));CB.root.position.z-=(V.z-z-fz*(.8-Math.min(.32,k*.6)));CB.lit.value.set(1.3,.6);cam.rotation.x=.02+Math.sin(t*34)*.008;cam.rotation.z=Math.sin(t*23)*.014;U.uTO.value[0]=grabT<.25?0:.35;U.uTO.value[2]=0}
  else put(2,CB,CV,!!CV.on,!CV.mon&&!(CV.sg[0]==2&&CV.sgT<1.7&&CV.sgT%.56>.28)&&!CV.down,!!CV.down,!!CV.mon)}
 DU.material.uniforms.uT.value=t%600;{const pw_=U.uPow.value,em=U.uEm.value;for(const h of F.halo){h.material.opacity=h.userData.k?pw_*.4:em*.3*h.userData.p*(1-pw_*.5)}}
 for(let i=0;i<2;i++){const b=BM[i],k=U.uTO.value[i+1];b.visible=k>0;if(k>0){b.position.copy(U.uTP.value[i+1]);b.lookAt(V4.copy(U.uTP.value[i+1]).sub(U.uTD.value[i+1]));}}
 FX.co&&(FX.co.uniforms.fear.value+=((mode=='play'&&!SV.calm&&S?clamp(fearN,0,1):0)-FX.co.uniforms.fear.value)*Math.min(1,dt*3));FX.draw();way()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000||0);last=now;if(subT>0&&(subT-=dt)<=0)$('sub').textContent='';if(resz){resz=0;size()}pad(dt);MUS.tick(dt);storm(dt);if(cine){cine.t+=dt;if(cine.t>=cine.d){const c=cine;cine=null;document.body.classList.remove('cine');$('sub').textContent='';subT=0;DL.clear();$('fade').style.opacity=mode=='end'?1:0;c.done()}}if(mode=='play')play(dt);else t+=dt;if(F&&mode!='lobby'&&mode!='wait'&&(mode!='end'||cine))draw(dt);
 if(SV.auto&&(mode=='play'||mode=='menu')&&!document.hidden){slow=dt>.037?slow+1:Math.max(0,slow-.6);if(slow>45){slow=0;SV.low=Math.min(6,(SV.low||0)+1);save();quality();resz=1}}
 if(room&&room.quiet>45000&&(mode=='play'||mode=='lobby'||mode=='end'))leave('Your friend left the room.');
 if(mode=='wait'&&role==1&&performance.now()-room.born>16000&&room.up)leave('Nobody answered with that code. Check it, and ask your friend to keep their page open. If it still fails, both refresh the page.');
 if(mode=='wait')$('wmsg').textContent=!room.up?'Connecting...':role?'Looking for the room...':'Send this code or the link to your friend. Keep this page open.';}

/* ---------- pages ---------- */
let toT=0;const toast=m=>{clearTimeout(toT);$('mmsg').textContent=m||'';if(m)toT=setTimeout(()=>$('mmsg').textContent='',9000)};
/* pictures of the two friends, taken from their real bodies */
function faces(){try{const sc=new T.Scene,cm=new T.PerspectiveCamera(30,1,.05,20);sc.background=new T.Color(.1,.15,.13);gl.setSize(200,200,false);for(let i=0;i<2;i++){const b=W.body(i?'jackB':'jackA');sc.add(b.root);for(let k=0;k<30;k++)b.pose(.1,0,0,0,9,false,false);b.root.rotation.y=i?-.32:.32;b.lit.value.set(1.15,0);cm.position.set(0,1.62,-1.12);cm.lookAt(0,1.575,0);cm.updateMatrixWorld();W.U.uTO.value=[.55,0,0];W.U.uTP.value[0].set(-.5,1.9,-1.8);W.U.uTD.value[0].set(.25,-.17,.95).normalize();W.U.uBri.value=1.15;gl.render(sc,cm);DL.face[i]=gl.domElement.toDataURL('image/png');$('pf'+i).style.backgroundImage=`url(${DL.face[i]})`;sc.remove(b.root)}}catch(e){}size()}
let back='s-menu';
function show(id){for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=id;$('sigs').hidden=true}
function openPause(){$('ptitle').textContent=solo?'Paused':'Not paused';{const m=me(),mk=[];if(S.df<2&&stage()==2)F.fuses.forEach((f,i)=>S.f[i]||mk.push(F.name(f.x,f.z)));W.plan($('plan'),{marks:mk,me:S.lost[m]?null:[P.x,P.z,P.yaw],col:m?'#4fb3c2':'#e6ad2f'});$('pobj').textContent=objective()}show('s-pause');if(document.pointerLockElement)document.exitPointerLock()}
const AL='BCDFGHJKLMNPRSTVWXZ';
function open(code,r){solo=false;SND.init();if(r)try{history.replaceState(null,'','#'+code)}catch(e){}if(room)room.close();role=r;mode='wait';P.ready=Q.ready=0;P.sg=[0,0];Q.sg=[0,0];S=null;room=new Room(code,r,hooks);$('code').innerHTML=[...code].map(c=>`<span>${c}</span>`).join('');theme();$('wt').textContent=r?'Joining room':'Your room';$('share').hidden=!!r;show('s-wait');wake()}
const link=()=>location.origin+location.pathname+'#'+room.code;
let wl=null;async function wake(){try{if(navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(room)wake();if(ac&&ac.state!='running')ac.resume()}});
const fs=()=>document.fullscreenElement||document.webkitFullscreenElement;
function goFull(){const e=document.documentElement;try{const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'});return Promise.resolve(p).catch(()=>{})}catch(e){return Promise.resolve()}}
function goLand(){try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
function ui(){const on=(i,f)=>$(i).addEventListener('click',()=>{SND.init();SND.play('click');f()});
 on('mfr',()=>show('s-friend'));for(const b of document.querySelectorAll('.back0'))b.addEventListener('click',()=>{SND.play('click');show('s-menu')});on('make',()=>open(Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>AL[b%AL.length]).join(''),0));
 const j=()=>{const c=$('codein').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4){toast('The code is 4 letters.');return}$('codein').blur();toast('');open(c,1)};on('join',j);$('codein').addEventListener('keydown',e=>{if(e.key=='Enter')j()});
 on('share',async()=>{const u=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Is That You?',text:'Play Is That You? with me. Room '+room.code,url:u});return}await navigator.clipboard.writeText(u);$('share').textContent='Link copied'}catch(e){if(e.name!='AbortError')$('share').textContent='Read them the code instead'}setTimeout(()=>$('share').textContent='Send the link',2500)});
 on('wback',()=>leave());on('bleave',()=>leave());on('eleave',()=>leave());on('pleave',()=>leave());
 on('ready',()=>{P.ready=1;if(document.body.classList.contains('touch'))goFull().then(goLand);lobby()});on('again',()=>{P.ready=1;$('again').disabled=true;lobby()});
 on('pback',()=>show(null));on('mset',()=>{back='s-menu';show('s-set')});on('pset',()=>{back='s-pause';show('s-set')});on('mends',()=>{back='s-menu';const cd=(g,a,b,h)=>`<div class="${g?'got':''}"><b>${g?a:'?'}</b>${g?fill(b):h}</div>`,sec=(n,L)=>`<h3>${n}: ${L.filter(q=>q[0]).length} of ${L.length}</h3><div class="gal">${L.map(q=>cd(...q)).join('')}</div>`,R_=Object.keys(STORY.rooms).filter(u=>STORY.rooms[u][3]);
  $('ends').innerHTML=sec('Endings',Object.keys(ENDS).map(k=>[SV.ends[k],...ENDS[k],{both:'Leave with the right person.',three:'You did not count.',wrong:'You did not ask for proof.',left:'Someone took your place.',alone:'Only one of you made it.',none:'The floor keeps you both.'}[k]]))+sec('Secrets',R_.map(u=>[SV.sec[u],STORY.rooms[u][3],STORY.rooms[u][2],'Something in '+u+'.']))+sec('Notes',STORY.notes.map((q,i)=>[SV.notes[i],...q,'Left on a floor somewhere.']));show('s-ends');$('s-ends').scrollTop=0});
 on('solo',()=>startSolo());on('mhow',()=>{back='s-menu';show('s-how')});$('read').addEventListener('pointerdown',e=>{e.stopPropagation();rdT=0;$('read').hidden=true});
 for(let i=0;i<3;i++)for(const q of['df','ds'])$(q+i).addEventListener('click',()=>{if(i==2&&!SV.ends.both)return;SV.df=i;save();SND.play('click');diffUI()});
 for(const b of document.querySelectorAll('.back'))b.addEventListener('click',()=>show(back));on('full',()=>{fs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):goFull().then(goLand)});
 for(const[i,k]of[['vol','vol'],['mus','mus'],['look','look'],['bri','bri'],['res','res'],['fov','fov'],['big','big']]){const e=$('o-'+i);e.value=SV[k];e.addEventListener('input',()=>{SV[k]=+e.value;save();if(k=='vol'&&master)master.gain.value=SV.vol;if(k=='res'){SV.low=0;save();quality();resz=1}if(k=='fov')resz=1;if(k=='big')bigUI()})}for(const k of['calm','tog','inv','cap','auto','way','fx','storm']){const e=$('o-'+k);e.checked=SV[k];e.addEventListener('change',()=>{SV[k]=e.checked;if(k=='auto'){SV.low=0;quality();resz=1}runHeld=false;save()})}}
const DF=['Calm','Normal','Cruel'];function diffUI(){for(let i=0;i<3;i++)for(const q of['df','ds']){const b=$(q+i);b.classList.toggle('main',SV.df==i);b.disabled=i==2&&!SV.ends.both;b.textContent=i==2&&!SV.ends.both?'Cruel (locked)':DF[i]}const g=role==1;$('dfr').hidden=$('dsr').hidden=g;for(const q of['dfg','dsg']){$(q).hidden=!g;$(q).textContent='Your friend picks the difficulty: '+DF[S0]}}
const bigUI=()=>document.documentElement.style.setProperty('--k',SV.big);
try{initGL()}catch(e){toast('This browser cannot show 3D. Try Chrome.');return}
ui();controls();bigUI();diffUI();faces();menuScene();
{const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)){$('codein').value=h;$('mkc').hidden=true;$('frp').style.gridTemplateColumns='minmax(0,520px)';$('join').textContent='Join your friend';show('s-friend')}}
requestAnimationFrame(frame);
if(window.ITY_TEST)window.ITY_TEST({P,Q,CV,C,H,E,get S(){return S},get F(){return W.F},get mode(){return mode},get room(){return room},signal,ask1,look,FX,setFl(v){flash=v;flT=99},BOT,play,DL,stage,goal,objective,startSolo,get cine(){return cine},get solo(){return solo},setCine(c){cine=c},get act(){return act},get fig(){return fig}});
})();
