/* The fifth floor: layout, textures, light, path-finding and bodies. Both phones build the same floor from one seed. */
window.W=(()=>{
const T=THREE,H=2.6,MW=17,MH=12;
const MAP=['AAABBBBCCCCDDDEEE','AAABBBBCCCCDDDEEE','aaaBBbbccCCDDDeee','.................','.FFFGGG.L.HHHIII.','.FFFGGG.L.HHHIII.','.fffGGG...HHHiii.','.fffggg...hhhiii.','.................','JJJKKKKMMMMNNNOOO','JJJKKKKMMMMNNNOOO','jjjKKkkmmMMNNNooo'];
const NUM={A:501,B:502,C:503,D:504,E:505,F:506,G:507,H:508,I:509,J:510,K:511,M:512,N:513,O:514};
/* doors: [x,y,dir] dir 0 = wall on the left of cell, 1 = wall on the top of cell */
const DOORS=[[1,3,1],[1,2,1],[3,3,1],[5,2,1],[9,3,1],[8,2,1],[12,3,1],[15,3,1],[15,2,1],[1,6,0],[2,6,1],[3,4,1],[7,5,0],[5,7,1],[5,8,1],[10,5,0],[11,7,1],[11,8,1],[16,6,0],[14,6,1],[13,4,1],
[1,9,1],[1,11,1],[4,9,1],[5,11,1],[9,9,1],[8,11,1],[12,9,1],[15,9,1],[15,11,1]];
const LIFT={x:17,z:10,w:2,front:12};
const id=(x,y)=>y<0||y>=MH||x<0||x>=MW?'#':MAP[y][x];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* textures */
const texs={};
function tex(n,fn,s=64){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');const r=rng(n.length*977+n.charCodeAt(0)*31+n.charCodeAt(n.length-1));
 const f=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const sp=(k,a,x=0,y=0,w=s,h=s)=>{for(let i=0;i<k;i++){g.fillStyle=r()<.6?`rgba(0,0,0,${r()*a})`:`rgba(255,255,255,${r()*a*.6})`;g.fillRect(x+r()*w|0,y+r()*h|0,1+r()*2|0,1+r()*2|0)}};
 const st=(k,a,y0=0)=>{for(let i=0;i<k;i++){const x=r()*s,y=y0+r()*(s-y0),q=4+r()*12;const gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,`rgba(20,12,4,${a})`);gr.addColorStop(1,'rgba(20,12,4,0)');g.fillStyle=gr;g.fillRect(x-q,y-q,q*2,q*2)}};
 fn(f,sp,st,r,g);const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapLinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;texs[n]=t}
function textures(){
 tex('hall',(f,sp,st,r)=>{f('#8d8a70',0,0,128,76);f('#3f5a4c',0,76,128,52);f('#2a3a31',0,74,128,3);f('#22201b',0,120,128,8);sp(900,.16);st(6,.35);for(let i=0;i<9;i++){const x=r()*128|0;f('rgba(30,20,8,.22)',x,0,1+r()*2,20+r()*60)}},128);
 tex('hfloor',(f,sp,st,r)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++)f((x+y)%2?'#4a463d':'#5e594c',x*16,y*16,16,16);for(let i=0;i<4;i++){f('#2b2822',i*16,0,1,64);f('#2b2822',0,i*16,64,1)}sp(500,.22);st(5,.4)});
 tex('ceil',(f,sp,st)=>{f('#7d7a6c',0,0,64,64);f('#55534a',0,0,64,1);f('#55534a',0,0,1,64);sp(320,.18);st(4,.45)});
 tex('paper',(f,sp,st,r)=>{f('#86705a',0,0,128,128);for(let x=0;x<128;x+=16){f('#776048',x,0,8,128);for(let y=0;y<112;y+=16){f('#9c5f49',x+3,y+5+(x%32?8:0),3,3);f('#5b6a47',x+2,y+9+(x%32?8:0),1,4)}}f('#3a2a1c',0,112,128,16);f('#5a4430',0,112,128,2);sp(900,.16);st(8,.38)},128);
 tex('green',(f,sp,st)=>{f('#6d7a66',0,0,128,128);f('#e0dcc6',0,78,128,2);f('#4a5648',0,80,128,40);f('#2a2f28',0,118,128,10);sp(900,.16);st(8,.4)},128);
 tex('tile',(f,sp,st)=>{f('#a9ada1',0,0,128,128);for(let i=0;i<8;i++){f('#6f7468',i*16,0,1,128);f('#6f7468',0,i*16,128,1)}sp(700,.16);st(9,.42)},128);
 tex('wood',(f,sp,st,r)=>{for(let y=0;y<4;y++){f(['#5c4128','#533a23','#64482d','#4e3620'][y],0,y*16,64,16);f('#22160b',0,y*16,64,1);f('#22160b',(y*23)%64,y*16,1,16);for(let i=0;i<9;i++)f('rgba(20,10,0,.2)',r()*64|0,y*16+r()*15|0,10,1)}sp(180,.2);st(3,.3)});
 tex('grain',(f,sp,st,r)=>{f('#b59a78',0,0,64,64);for(let i=0;i<60;i++)f(`rgba(50,28,8,${.1+r()*.22})`,r()*64|0,r()*64|0,3+r()*24|0,1);sp(120,.14)});
 tex('cloth',(f,sp)=>{f('#a8a49c',0,0,64,64);for(let y=0;y<64;y+=2)f('rgba(0,0,0,.07)',0,y,64,1);sp(500,.2)});
 tex('metal',(f,sp,st)=>{f('#8d918f',0,0,64,64);f('#a9adaa',0,0,64,2);f('#5c605e',0,62,64,2);sp(300,.2);st(4,.3)});
 tex('door',(f,sp,st)=>{f('#6b3f28',0,0,64,64);for(const[x,y,w,h]of[[8,6,20,22],[36,6,20,22],[8,36,20,24],[36,36,20,24]]){f('#3f2415',x,y,w,h);f('#744830',x+2,y+2,w-3,h-3)}f('#c9a24a',55,33,4,4);sp(260,.2);st(3,.35,20)});
 tex('board',(f,sp,st,r)=>{f('#7b6040',0,0,64,64);for(let i=0;i<30;i++)f('rgba(40,22,6,.3)',0,r()*64|0,64,1);f('#2a2a28',4,10,3,3);f('#2a2a28',57,10,3,3);f('#2a2a28',4,50,3,3);f('#2a2a28',57,50,3,3);sp(200,.2)});
 tex('glow',f=>f('#fff',0,0,64,64));
 tex('win',(f,sp)=>{f('#0b1118',0,0,64,64);f('#17222e',4,4,26,56);f('#17222e',34,4,26,56);f('#d5cfbd',30,0,4,64);f('#d5cfbd',0,0,64,4);f('#d5cfbd',0,60,64,4);f('#d5cfbd',0,0,4,64);f('#d5cfbd',60,0,4,64);sp(90,.2)});
 for(const[n,a,b,c]of[['jackA','#c9962e','#8f671a','#4d370c'],['jackB','#2f8290','#1e5863','#0e2f36']])tex(n,(f,sp)=>{f(a,0,0,64,64);f(b,0,40,64,24);f(c,31,0,2,64);f(c,0,58,64,6);f(c,12,36,12,1);f(c,40,36,12,1);sp(320,.16)});
 tex('jean',(f,sp)=>{f('#39424f',0,0,64,64);sp(420,.2);f('#262d37',0,0,2,64)});tex('shoe',(f,sp)=>{f('#23211f',0,0,64,64);f('#b8b2a2',0,52,64,12);sp(80,.2)});
 const skin='#c29274';
 tex('skin',(f,sp)=>{f(skin,0,0,64,64);sp(150,.1)});
 tex('face',(f,sp)=>{f(skin,0,0,128,128);f('#a87659',34,20,60,6);for(const x of[45,71]){f('#2a1a12',x-1,38,14,3);f('#8f6248',x-1,44,14,10);f('#e9e4d6',x+1,46,10,6);f('#241a14',x+4,46,5,6)}f('#a5735a',61,50,6,18);f('#7d5341',58,67,12,3);f('#6b3a33',52,80,24,3);f('#a4675a',54,83,20,3);f('#a87659',40,60,8,10);f('#a87659',80,60,8,10);f('#2a1c14',0,0,128,14);f('#2a1c14',0,0,24,128);f('#2a1c14',104,0,24,128);sp(420,.1)},128);
 const plain=(f,sp)=>{f(skin,0,0,128,128);f('#a87659',34,20,60,6);for(const x of[45,71]){f('#2a1a12',x-1,38,14,3);f('#8f6248',x-1,44,14,10)}f('#a5735a',61,50,6,18);f('#7d5341',58,67,12,3);f('#2a1c14',0,0,128,14);f('#2a1c14',0,0,24,128);f('#2a1c14',104,0,24,128);sp(420,.1)};
 tex('eyes',(f,sp)=>{plain(f,sp);for(const x of[45,71])f('#0a0706',x+1,45,11,8);f('#6b3a33',52,80,24,3);f('#a4675a',54,83,20,3)},128);
 tex('smile',(f,sp)=>{plain(f,sp);for(const x of[45,71]){f('#e9e4d6',x+1,46,10,6);f('#241a14',x+4,46,5,6)}f('#4a201c',42,78,44,9);f('#e2dcc4',44,79,40,6);for(let i=0;i<9;i++)f('#8d8268',47+i*4,79,1,6);f('#4a201c',39,74,4,7);f('#4a201c',85,74,4,7)},128);
 tex('paper2',(f,sp,st,r)=>{f('#d8cfae',0,0,64,64);for(let y=8;y<58;y+=6)f('#4a4334',6,y,30+r()*22|0,2);sp(120,.12)});
 tex('mface',(f,sp,st,r)=>{f('#a99486',0,0,128,128);for(const x of[42,72]){f('#0a0504',x-2,34,18,26);f('#dcd6c8',x+5,46,4,4);f('#5c2f28',x,60,2,24);f('#5c2f28',x+9,60,1,34)}f('#0a0302',42,70,44,58);for(let i=0;i<9;i++){f('#c9bea2',44+i*5,70,3,5+r()*7);f('#c9bea2',44+i*5,118-r()*8,3,10)}f('#14100d',0,0,128,10);f('#14100d',0,0,20,128);f('#14100d',108,0,20,128);sp(900,.3);st(6,.5)},128);
}

/* one shader for everything: baked emergency and mains light plus three moving torches */
const U={uPow:{value:0},uEm:{value:1},uBri:{value:1},uT:{value:0},uTP:{value:[new T.Vector3,new T.Vector3,new T.Vector3]},uTD:{value:[new T.Vector3(0,0,-1),new T.Vector3(0,0,-1),new T.Vector3(0,0,-1)]},uTO:{value:[0,0,0]},uRes:{value:new T.Vector2(480,240)}};
const VS=`attribute vec3 tint;attribute vec2 lit;varying vec2 vU;varying vec3 vN,vP,vC;varying vec2 vL;uniform vec2 uLit;uniform float uDyn;uniform vec2 uRes;
void main(){vU=uv;vC=tint;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vL=mix(lit,uLit,uDyn);vec4 p=projectionMatrix*viewMatrix*w;if(p.w>.6){vec2 g=uRes*.5;p.xy=floor(p.xy/p.w*g+.5)/g*p.w;}gl_Position=p;}`;
const FS=`precision highp float;varying vec2 vU;varying vec3 vN,vP,vC;varying vec2 vL;uniform sampler2D uTex;uniform float uPow,uEm,uBri,uGlow,uT;uniform vec3 uTP[3];uniform vec3 uTD[3];uniform float uTO[3];
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 t=texture2D(uTex,vU).rgb*vC;vec3 n=normalize(vN);vec3 l=vec3(.022,.025,.034)+vL.x*uEm*vec3(.5,.42,.2)+vL.y*uPow*vec3(.78,.2,.13);
for(int i=0;i<3;i++){vec3 d=vP-uTP[i];float r=length(d);d/=max(r,.001);float c=smoothstep(.86,.985,dot(d,uTD[i]));float s=smoothstep(.55,.9,dot(d,uTD[i]))*.13;l+=uTO[i]*(c+s)*(.3+.7*max(0.,dot(n,-d)))*3.4/(1.7+.1*r+.05*r*r)*vec3(1.,.95,.8);}
vec3 c=mix(t*l,t,uGlow)*uBri;float f=length(vP-cameraPosition);c=mix(c,vec3(.006,.008,.012),1.-exp(-f*f*.0026));c=pow(c,vec3(.8));c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.045;c=floor(c*36.+.5)/36.;gl_FragColor=vec4(c,1.);}`;
const mat=(t,o={})=>new T.ShaderMaterial({uniforms:{...U,uTex:{value:texs[t]},uGlow:{value:o.glow||0},uDyn:{value:o.dyn?1:0},uLit:o.lit||{value:new T.Vector2}},vertexShader:VS,fragmentShader:FS,side:o.two?T.DoubleSide:T.FrontSide});

/* geometry builder */
class Geo{constructor(l){this.b={};this.l=l}
 q(t,o,u,v,n,rep=[1,1],sub=[1,1],c=[1,1,1]){const b=this.b[t]||(this.b[t]={p:[],n:[],u:[],l:[],c:[]});const P=(i,j)=>{const a=i/sub[0],e=j/sub[1];return[o[0]+u[0]*a+v[0]*e,o[1]+u[1]*a+v[1]*e,o[2]+u[2]*a+v[2]*e,a*rep[0],e*rep[1]]};
  const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],fl=cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0;
  for(let i=0;i<sub[0];i++)for(let j=0;j<sub[1];j++){const a=P(i,j),d=P(i+1,j),e=P(i+1,j+1),f=P(i,j+1);for(const k of fl?[a,e,d,a,f,e]:[a,d,e,a,e,f]){b.p.push(k[0],k[1],k[2]);b.u.push(k[3],k[4]);b.n.push(...n);b.c.push(...c);const L=this.l?this.l(k[0]+n[0]*.12,k[1],k[2]+n[2]*.12,n):[0,0];b.l.push(L[0],L[1])}}return this}
 box(t,x,y,z,w,h,d,c,rep=[1,1]){const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,W_=[w,0,0],Hh=[0,h,0],D=[0,0,d];
  this.q(t,[a,y,f],W_,Hh,[0,0,1],rep,[1,1],c).q(t,[b,y,e],[-w,0,0],Hh,[0,0,-1],rep,[1,1],c).q(t,[b,y,f],[0,0,-d],Hh,[1,0,0],rep,[1,1],c).q(t,[a,y,e],D,Hh,[-1,0,0],rep,[1,1],c).q(t,[a,y+h,f],W_,[0,0,-d],[0,1,0],rep,[1,1],c);if(y>.05)this.q(t,[a,y,e],W_,D,[0,-1,0],rep,[1,1],c);return this}
 /* rings: [y,rx,rz,ox,oz] from top to bottom */
 loft(t,rs,n=8,c=[1,1,1]){const b=this.b[t]||(this.b[t]={p:[],n:[],u:[],l:[],c:[]});const pt=(r,i)=>{const a=i/n*6.28318;return[(r[3]||0)+Math.sin(a)*r[1],r[0],(r[4]||0)+Math.cos(a)*r[2]]};const N=i=>{const a=i/n*6.28318;return[Math.sin(a),.12,Math.cos(a)]};const y0=rs[0][0],yl=rs[rs.length-1][0];
  const push=(p,nn,u,v)=>{b.p.push(...p);b.n.push(...nn);b.u.push(u,v);b.c.push(...c);b.l.push(0,0)};
  for(let k=0;k<rs.length-1;k++){const A=rs[k],B=rs[k+1],va=(A[0]-yl)/(y0-yl),vb=(B[0]-yl)/(y0-yl);for(let i=0;i<n;i++){const u=i/n,w=(i+1)/n;const a=pt(A,i),d=pt(A,i+1),e=pt(B,i+1),f=pt(B,i);push(f,N(i),u,vb);push(e,N(i+1),w,vb);push(d,N(i+1),w,va);push(f,N(i),u,vb);push(d,N(i+1),w,va);push(a,N(i),u,va)}}
  for(const[r,up]of[[rs[0],1],[rs[rs.length-1],-1]])for(let i=0;i<n;i++){const a=pt(r,i),d=pt(r,i+1),m=[r[3]||0,r[0],r[4]||0],nn=[0,up,0];if(up>0){push(m,nn,.02,.98);push(a,nn,.02,.98);push(d,nn,.02,.98)}else{push(m,nn,.02,.02);push(d,nn,.02,.02);push(a,nn,.02,.02)}}
  return this}
 mesh(o={}){const g=new T.Group;for(const t in this.b){const b=this.b[t],G=new T.BufferGeometry;for(const[k,a,s]of[['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['tint',b.c,3],['lit',b.l,2]])G.setAttribute(k,new T.Float32BufferAttribute(a,s));const m=new T.Mesh(G,mat(t,{...o,glow:t=='glow'?1:o.glow}));g.add(m)}return g}}

let F=null;
/* build a floor */
function build(seed){
 const R=rng(seed),pick=a=>a[R()*a.length|0],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const dk=(x,y,d)=>d*1000+y*20+x,door={},shut={};for(const[x,y,d]of DOORS)door[dk(x,y,d)]=1;
 const closed=new Set(shuf(['A','B','C','D','E','J','K','M','N','O']).slice(0,4));
 for(const[x,y,d]of DOORS){const a=id(x,y),b=d?id(x,y-1):id(x-1,y);const o=a=='.'?b:b=='.'?a:null;if(o&&closed.has(o.toUpperCase()))shut[dk(x,y,d)]=1}
 const edge=(x,y,d)=>{const a=id(x,y),b=d?id(x,y-1):id(x-1,y);if(a==b)return 0;const k=dk(x,y,d);if(d&&x==8&&y==6)return 3;return door[k]?shut[k]?4:2:1}; /*0 open 1 wall 2 doorway 3 lift 4 boarded*/
 const solids=[],bl=new Uint8Array(MW*MH);const S=(x0,x1,z0,z1,o={})=>{const s={x0,x1,z0,z1,on:true,...o};solids.push(s);return s};
 const f=F={seed,solids,edge,closed,liftOpen:false,bl,dmap:{},fd:[],hides:[]};
 const allow=(x,y,d,at)=>{const e=edge(x,y,d);if(!e)return true;const c=(d?x:y)*2+1;if(e==2){const D=f.dmap[dk(x,y,d)];return Math.abs(at-c)<.475&&!(D&&!D.open)}if(e==3)return f.liftOpen&&Math.abs(at-c)<.7;return false};
 f.los=(ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/.12));let cx=Math.floor(ax/2),cy=Math.floor(az/2);for(let i=1;i<=n;i++){const x=ax+dx*i/n,z=az+dz*i/n,nx=Math.floor(x/2),ny=Math.floor(z/2);if(nx!=cx){if(!allow(Math.max(nx,cx),cy,0,z))return false;cx=nx}if(ny!=cy){if(!allow(cx,Math.max(ny,cy),1,x))return false;cy=ny}}return true};
 /* lamps */
 const em=[],mains=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(id(x,y)!='.')continue;if((y==3||y==8)&&x%4==2||(x==0||x==16)&&y==5){mains.push([x*2+1,y*2+1,1]);if(R()<.5)em.push([x*2+1,y*2+1,.6+R()*.4])}}
 em.push([17,14,1.1]);mains.push([17,14,1.3]);
 const lit=(x,y,z,n)=>{const g=(L)=>{let s=0;for(const[a,b,p]of L){const dx=a-x,dz=b-z,dy=2.45-y,q=dx*dx+dz*dz;if(q>49)continue;const D=Math.sqrt(q+dy*dy)||.1,k=(dx*n[0]+dy*n[1]+dz*n[2])/D;if(k<=0)continue;if(!f.los(a,b,x,z))continue;s+=p*k*1.5/(1+.32*q)}return Math.min(1.5,s)};return[g(em),g(mains)]};
 f.setDoor=(i,v,snap)=>{const D=f.fd[i];D.open=!!v;D.sh.on=!v;D.ol.on=!!v;D.to=v?(D.d?-D.ins:D.ins)*1.52:0;if(snap)D.m.rotation.y=D.cur=D.to};
 f.lit=(x,z)=>{const a=lit(x,1.2,z,[0,1,0]);return a};
 const G=new Geo(lit),skinOf={};const wallOf=c=>c=='.'?'hall':c=='L'?'metal':skinOf[c]||(skinOf[c]=c<'a'?pick(['paper','green','paper']):pick(['tile','green','paper']));
 const floorOf=c=>c=='.'?'hfloor':c=='L'?'metal':wallOf(c)=='tile'?'hfloor':'wood';
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=id(x,y);G.q(floorOf(c),[x*2,0,y*2+2],[2,0,0],[0,0,-2],[0,1,0],[1,1],[2,2],c=='.'||c=='L'?[1,1,1]:[.85,.85,.85]);G.q('ceil',[x*2,H,y*2],[2,0,0],[0,0,2],[0,-1,0],[2,2],[2,2])}
 const signs=[];
 for(let d=0;d<2;d++)for(let y=0;y<=MH;y++)for(let x=0;x<=MW;x++){if(d?x==MW:y==MH)continue;const e=edge(x,y,d);if(!e)continue;const a=id(x,y),b=d?id(x,y-1):id(x-1,y);const at=(d?y:x)*2,lo=(d?x:y)*2;
  const holes=e==1?null:e==3?[.3,1.7,2.15]:[.5,1.5,2.08];
  /* face(s,e,y0,y1) on both sides */
  const face=(s,en,y0,y1)=>{for(const[r,sg]of[[a,1],[b,-1]]){if(r=='#')continue;const o=at+sg*.05,L=en-s;const og=d?[lo+s,y0,o]:[o,y0,lo+s],u=d?[L,0,0]:[0,0,L],n=d?[0,0,sg]:[sg,0,0];const b_=G.b[wallOf(r)];const st=b_?b_.u.length:0;G.q(wallOf(r),og,u,[0,y1-y0,0],n,[1,1],[Math.max(1,Math.round(L)),y1-y0>1.2?2:1]);const B=G.b[wallOf(r)];for(let i=st;i<B.u.length;i+=2){B.u[i]=(s+B.u[i]*L)/2;B.u[i+1]=(y0+B.u[i+1]*(y1-y0))/H}}};
  const so=(s,en,o)=>d?S(lo+s,lo+en,at-.05,at+.05,o):S(at-.05,at+.05,lo+s,lo+en,o);
  if(!holes){face(0,2,0,H);so(-.05,2.05);continue}
  const[s,en,h]=holes;face(0,s,0,H);face(en,2,0,H);face(s,en,h,H);so(-.05,s);so(en,2.05);
  const fr=[.32,.22,.14],bx=(p,y0,w,hh,t,dp=.16,c)=>d?G.box(t,lo+p,y0,at,w,hh,dp,c):G.box(t,at,y0,lo+p,dp,hh,w,c);
  bx(s-.03,0,.08,h+.05,e==3?'metal':'grain',.18,e==3?[.7,.7,.7]:fr);bx(en+.03,0,.08,h+.05,e==3?'metal':'grain',.18,e==3?[.7,.7,.7]:fr);bx(1,h,en-s+.14,.08,e==3?'metal':'grain',.18,e==3?[.7,.7,.7]:fr);
  if(e==4){bx(1,0,en-s,h,'door',.05,[.8,.8,.8]);so(s,en);const side=a=='.'?.1:-.1;for(const yy of[.55,1.15,1.7]){d?G.box('board',lo+1,yy,at+side,1.3,.17,.05,[.9,.9,.9]):G.box('board',at+side,yy,lo+1,.05,.17,1.3,[.9,.9,.9])}}
  if(e==3)f.liftSolid=so(s,en);
  if(a=='.'||b=='.'){const u=(a=='.'?b:a).toUpperCase();if(NUM[u])signs.push({n:NUM[u],x:d?lo+1.72:at+(a=='.'?.06:-.06),z:d?at+(a=='.'?.06:-.06):lo+1.72,n3:d?[0,0,a=='.'?1:-1]:[a=='.'?1:-1,0,0]})}
  /* a front door that swings: hinge on the low side, opens into the apartment */
  if(e==2&&a!=b&&(a=='.'||b=='.')){const ins=a=='.'?-1:1,g=new Geo,hx=d?lo+.52:at,hz=d?at:lo+.52;if(d)g.box('door',.48,.01,0,.96,2.05,.05,[.95,.95,.95]).box('metal',.86,1,0,.05,.05,.15,[1,.85,.5]);else g.box('door',0,.01,.48,.05,2.05,.96,[.95,.95,.95]).box('metal',0,1,.86,.15,.05,.05,[1,.85,.5]);const lt=f.lit(d?lo+1:at-ins*.5,d?at-ins*.5:lo+1),m=g.mesh({dyn:1,lit:{value:new T.Vector2(lt[0],lt[1])}});m.position.set(hx,0,hz);
   const D={i:f.fd.length,x:d?lo+1:at,z:d?at:lo+1,d,ins,open:true,m,to:0,cur:0,n:NUM[(a=='.'?b:a).toUpperCase()],sh:so(s,en),ol:d?S(hx-.04,hx+.04,Math.min(hz,hz+ins*.95),Math.max(hz,hz+ins*.95)):S(Math.min(hx,hx+ins*.95),Math.max(hx,hx+ins*.95),hz-.04,hz+.04)};D.ol.on=false;f.fd.push(D);f.dmap[dk(x,y,d)]=D}}
 /* navigation */
 const C=(x,y)=>y*MW+x;f.cell=(x,z)=>C(clamp(Math.floor(x/2),0,MW-1),clamp(Math.floor(z/2),0,MH-1));f.mid=c=>[(c%MW)*2+1,(c/MW|0)*2+1];
 const pass=(x,y,k)=>{const[dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]][k],nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)return-1;const e=k<2?edge(Math.max(x,nx),y,0):edge(x,Math.max(y,ny),1);if(e==1||e==4||e==3&&!f.liftOpen||bl[C(nx,ny)])return-1;return C(nx,ny)};
 f.flood=t=>{const D=new Int16Array(MW*MH).fill(-1),q=[t];D[t]=0;for(let h=0;h<q.length;h++){const c=q[h];for(let k=0;k<4;k++){const n=pass(c%MW,c/MW|0,k);if(n>=0&&D[n]<0){D[n]=D[c]+1;q.push(n)}}}return D};
 f.clear=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/L*.24,nz=(bx-ax)/L*.24;if(!f.los(ax+nx,az+nz,bx+nx,bz+nz)||!f.los(ax-nx,az-nz,bx-nx,bz-nz))return false;const n=Math.ceil(L/.2);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(const s of solids)if(s.f&&x>s.x0-.22&&x<s.x1+.22&&z>s.z0-.22&&z<s.z1+.22)return false}return true};
 f.step=(e,tx,tz,d)=>{let gx=tx,gz=tz;e.door=null;const c=f.cell(e.x,e.z),t=f.cell(tx,tz);if(!(Math.hypot(tx-e.x,tz-e.z)<9&&f.clear(e.x,e.z,tx,tz))&&c!=t){if(e.dt!=t||!e.D||e.lo!=f.liftOpen){e.D=f.flood(t);e.dt=t;e.lo=f.liftOpen}const x=c%MW,y=c/MW|0;let b=-1,bk=0,bd=e.D[c]<0?1e9:e.D[c];for(let k=0;k<4;k++){const n=pass(x,y,k);if(n>=0&&e.D[n]>=0&&e.D[n]<bd){bd=e.D[n];b=n;bk=k}}if(b<0)return false;const[mx,mz]=f.mid(b),ed=bk<2?edge(Math.max(x,b%MW),y,0):edge(x,Math.max(y,b/MW|0),1);if(ed){if(ed==2)e.door=f.dmap[bk<2?dk(Math.max(x,b%MW),y,0):dk(x,Math.max(y,b/MW|0),1)]||null;const px=bk<2?Math.max(x,b%MW)*2:x*2+1,pz=bk<2?y*2+1:Math.max(y,b/MW|0)*2;const al=bk<2?Math.abs(e.z-pz):Math.abs(e.x-px);if(al<.2){gx=mx;gz=mz}else{gx=bk<2?px-(bk?-.35:.35):px;gz=bk<2?pz:pz-(bk==3?-.35:.35)}}else{gx=mx;gz=mz}}
  const dx=gx-e.x,dz=gz-e.z,L=Math.hypot(dx,dz);if(L<.02)return true;const m=Math.min(d,L);e.x+=dx/L*m;e.z+=dz/L*m;e.yaw=Math.atan2(-dx,-dz);return true};
 /* furniture */
 const isDoorEdge=(x,y,k)=>{const e=k<2?edge(x+(k==0?1:0),y,0):edge(x,y+(k==2?1:0),1);return e>1};
 const wallAt=(x,y,k)=>(k<2?edge(x+(k==0?1:0),y,0):edge(x,y+(k==2?1:0),1))==1;
 const units={};for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=id(x,y);if(c!='.'&&c!='L')(units[c]=units[c]||[]).push([x,y])}
 const COL=[[.5,.2,.16],[.24,.33,.3],[.42,.36,.24],[.28,.24,.36],[.5,.42,.3]];const dk1=[.42,.3,.2],wt=[.95,.93,.86];
 f.tables=[];
 for(const c in units){const cs=shuf(units[c].slice()),bath=wallOf(c)=='tile',kit=c<'a'?['sofa','tv','ward','shelf','kitchen','table','window','table']:bath?['bath','sink','loo','table']:['bed','ward','window','table','shelf'];const col=pick(COL);
  const used={};for(const k0 of kit){let done=false;for(const[x,y]of cs){for(const k of shuf([0,1,2,3])){if(done||!wallAt(x,y,k)||used[x+','+y+','+k])continue;if(k0=='window'&&id(x+[1,-1,0,0][k],y+[0,0,1,-1][k])!='#')continue;
    /* keep clear of doors on side walls of this cell */
    const sideDoor=[0,1,2,3].some(j=>j!=k&&(j<2)!=(k<2)&&isDoorEdge(x,y,j));if(sideDoor&&k0!='window'&&k0!='table')continue;if(isDoorEdge(x,y,k^1)&&k0=='bed')continue;
    if(Object.keys(used).some(u=>u.startsWith(x+','+y+','))&&k0!='window')continue;
    if(k0=='bed'){bl[C(x,y)]=1;const st=units[c].find(([a,b])=>!bl[C(a,b)]);const D=f.flood(C(st[0],st[1]));const ok=units[c].every(([a,b])=>bl[C(a,b)]||D[C(a,b)]>=0&&D[C(a,b)]<9)&&![0,1,2,3].some(j=>isDoorEdge(x,y,j));if(!ok){bl[C(x,y)]=0;continue}}
    done=true;used[x+','+y+','+k]=1;const cx=x*2+1,cz=y*2+1,ox=[1,-1,0,0][k],oz=[0,0,1,-1][k];
    /* p(along, depth from wall) */
    const B=(t,al,dp,y0,w,h,dd,cc,so)=>{const X=cx+ox*(.95-dp)+(ox?0:al),Z=cz+oz*(.95-dp)+(oz?0:al),wx=ox?dd:w,wz=ox?w:dd;G.box(t,X,y0,Z,wx,h,wz,cc);if(so)S(X-wx/2,X+wx/2,Z-wz/2,Z+wz/2,{f:1})};
    if(k0=='sofa'){B('cloth',0,.32,.08,1.7,.34,.62,col,1);B('cloth',0,.1,.42,1.7,.42,.18,col);B('cloth',-.8,.32,.42,.14,.2,.6,col);B('cloth',.8,.32,.42,.14,.2,.6,col)}
    else if(k0=='tv'){B('grain',0,.22,0,1.2,.45,.42,dk1,1);B('shoe',0,.22,.45,.72,.54,.4,[.8,.8,.8]);B('win',0,.43,.5,.6,.42,.02,[.6,.7,.7])}
    else if(k0=='shelf'){B('grain',0,.16,0,1,1.9,.03,dk1,1);B('grain',-.5,.17,0,.04,1.9,.32,dk1);B('grain',.5,.17,0,.04,1.9,.32,dk1);for(let i=0;i<5;i++){B('grain',0,.17,.08+i*.44,1,.03,.32,dk1);let q=-.45;while(q<.4&&i<4){const w=.04+R()*.05;if(R()<.75)B('cloth',q+w/2,.2,.11+i*.44,w,.2+R()*.12,.2,pick(COL));q+=w+.005}}}
    else if(k0=='kitchen'){B('grain',.3,.3,0,1.3,.86,.58,wt,1);B('metal',.3,.3,.86,1.34,.05,.62,[.5,.5,.5]);B('grain',.3,.17,1.5,1.3,.6,.32,wt);B('metal',-.68,.32,0,.62,1.75,.62,wt,1);B('metal',-.44,.65,.9,.03,.5,.04,[.4,.4,.4])}
    else if(k0=='table'){B('grain',0,.3,.66,.8,.05,.5,dk1,1);for(const a of[-.35,.35])for(const b of[.1,.5])B('grain',a,b,0,.05,.66,.05,dk1);f.tables.push({x:cx+ox*.65,z:cz+oz*.65,y:.71,c,cell:C(x,y)})}
    else if(k0=='bed'){B('grain',0,.95,.05,1.2,.25,1.85,dk1,1);B('cloth',0,.95,.3,1.14,.2,1.8,wt);B('cloth',0,1.2,.36,1.2,.17,1.3,col);B('cloth',0,.25,.5,.8,.12,.34,wt);B('grain',0,.03,.3,1.2,.7,.06,dk1)}
    else if(k0=='ward'){f.hides.push({i:f.hides.length,x:cx+ox*.62,z:cz+oz*.62,fx:cx+ox*.05,fz:cz+oz*.05,yaw:Math.atan2(ox,oz),c});B('grain',0,.3,0,1.2,2,.56,dk1,1);B('grain',0,.585,.1,.02,1.8,.01,[.1,.08,.06]);B('metal',-.07,.6,1,.02,.14,.03);B('metal',.07,.6,1,.02,.14,.03)}
    else if(k0=='bath'){B('metal',0,.33,0,1.7,.55,.64,wt,1);B('metal',0,.33,.551,1.5,.005,.48,[.15,.12,.1])}
    else if(k0=='sink'){B('metal',0,.22,.75,.6,.16,.42,wt,1);B('metal',0,.2,0,.14,.75,.14,wt);B('win',0,.02,1.2,.55,.7,.02,[.9,1,1])}
    else if(k0=='loo'){B('metal',0,.38,0,.4,.42,.5,wt,1);B('metal',0,.1,.4,.44,.42,.18,wt)}
    else if(k0=='window'){B('win',0,.0,1,1.1,1.1,.03,[1,1,1]);B('cloth',-.68,.06,.7,.28,1.6,.06,col);B('cloth',.68,.06,.7,.28,1.6,.06,col)}
   }if(done)break}}}
 /* lift car trim and fuse box */
 G.box('metal',LIFT.x,.9,8.1,1.6,.06,.06,[.5,.5,.5]);G.box('metal',17.92,1.05,11.2,.05,.4,.22,[.35,.35,.35]);
 for(const[a,b]of mains)G.box('metal',a,H-.08,b,1.1,.07,.16,[.8,.8,.78]);
 const root=f.root=G.mesh();
 f.box={x:14.12,z:13};{const g=new Geo(lit);g.box('metal',14.1,1.05,13,.1,.75,.62,[.55,.58,.55]);root.add(g.mesh())}
 f.leds=[0,1,2,3].map(i=>{const g=new Geo;g.box('glow',0,0,0,.03,.07,.07);const m=g.mesh();m.position.set(14.16,1.58,12.79+i*.14);root.add(m);return m});
 f.setLed=(i,on)=>{f.leds[i].children[0].material.uniforms.uTex.value=texs.glow;f.leds[i].scale.y=on?1:.35;f.leds[i].children[0].geometry.attributes.tint.array.fill(0);const a=f.leds[i].children[0].geometry.attributes.tint;for(let k=0;k<a.count;k++)a.setXYZ(k,on?.3:.7,on?1:.08,on?.4:.05);a.needsUpdate=true};for(let i=0;i<4;i++)f.setLed(i,0);
 f.doors=[-1,1].map(s=>{const g=new Geo(()=>[.3,.3]);g.box('metal',0,0,0,.7,2.15,.04,[.8,.82,.8]);const m=g.mesh();m.position.set(17+s*.35,0,12);m.userData.s=s;root.add(m);return m});
 {const g=new Geo;g.box('glow',17.86,1.32,11.2,.03,.09,.09,[.9,.25,.12]);root.add(g.mesh())}
 /* number plates */
 for(const s of signs){const c=document.createElement('canvas');c.width=64;c.height=32;const g=c.getContext('2d');g.fillStyle='#20241f';g.fillRect(0,0,64,32);g.strokeStyle='#b9b08c';g.strokeRect(2,2,60,28);g.fillStyle='#e8dfb8';g.font='26px Jersey,monospace';g.textAlign='center';g.fillText(s.n,32,25);const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;const G2=new Geo(lit),n=s.n3,w=.34,u=[n[2]*w,0,-n[0]*w];G2.q('glow',[s.x-u[0]/2,1.6,s.z-u[2]/2],u,[0,.17,0],n);const m=G2.mesh({});m.children[0].material.uniforms.uGlow.value=.12;m.children[0].material.uniforms.uTex.value=t;root.add(m)}
 f.brk=[{x:.2,z:11,n:'west'},{x:33.8,z:11,n:'east'}];for(const q of f.brk){const g=new Geo(lit);g.box('metal',q.x<17?.1:33.9,.95,11,.1,.8,.5,[.62,.5,.2]);root.add(g.mesh());const h=new Geo;h.box('metal',0,0,0,.05,.34,.07,[.9,.2,.15]).box('glow',0,.3,0,.07,.08,.12,[.85,.12,.08]);const l=q.l=h.mesh({dyn:1,lit:{value:new T.Vector2(.7,.5)}});l.position.set(q.x<17?.2:33.8,1.3,11);root.add(l)}
 for(const D of f.fd){root.add(D.m);f.setDoor(D.i,R()<.35,1)}
 /* fuses and starting places */
 const D0=f.flood(C(8,6)),us={};for(const t of shuf(f.tables.slice())){if(D0[t.cell]<0)continue;const u=t.c.toUpperCase();if(!us[u]||t.c>'Z')us[u]=t}
 const av=shuf(Object.values(us)),left=av.filter(t=>t.x<17),right=av.filter(t=>t.x>17);f.fuses=[];while(f.fuses.length<4&&(left.length||right.length)){const s=f.fuses.length%2?(left.length?left:right):(right.length?right:left);f.fuses.push(s.pop())}
 let gi=0;while(f.fuses.length<4){f.fuses.push([{x:1,z:5*2+1,y:.1},{x:33,z:11,y:.1},{x:1,z:17,y:.1}][gi++])}
 {const D1=f.flood(C(8,6)),sp=[];for(const c in units)for(const[x,y]of units[c]){if(D1[C(x,y)]<0)continue;for(const[a,b]of[[-.58,-.58],[.58,-.58],[-.58,.58],[.58,.58]]){const X=x*2+1+a,Z=y*2+1+b;if(solids.some(q=>X>q.x0-.2&&X<q.x1+.2&&Z>q.z0-.2&&Z<q.z1+.2))continue;sp.push([X,Z,c])}}
  shuf(sp);f.items=[];const kinds=['bat','note','clock','bat','note','egg','bat','note','clock','bat'];const got=new Set;for(const k of kinds){let j=sp.findIndex(q=>!got.has(q[2]));if(j<0)j=0;const q=sp.splice(j,1)[0];if(!q)break;got.add(q[2]);f.items.push({k,x:q[0],z:q[1],r:R()*6})}
  f.noteSeed=R();f.eggSeed=R()}
 f.spawn=R()<.5?[[1,7,-Math.PI/2],[33,17,Math.PI/2]]:[[33,7,Math.PI/2],[1,17,-Math.PI/2]];
 f.name=(x,z)=>{const c=id(Math.floor(x/2),Math.floor(z/2));return c=='L'?'lift':NUM[c.toUpperCase()]||0};f.hallName=(x,z)=>z<8?'the north corridor':z>=16?'the south corridor':x<2?'the west corridor':x>=32?'the east corridor':'the hall by the lift';
 f.hit=(p,r)=>{for(let k=0;k<2;k++)for(const s of solids){if(!s.on)continue;if(p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r){const cx=clamp(p.x,s.x0,s.x1),cz=clamp(p.z,s.z0,s.z1);let dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d>.0001){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const m=[p.x-s.x0,s.x1-p.x,p.z-s.z0,s.z1-p.z],i=m.indexOf(Math.min(...m));if(i==0)p.x=s.x0-r;else if(i==1)p.x=s.x1+r;else if(i==2)p.z=s.z0-r;else p.z=s.z1+r}}}};
 f.setLift=v=>{f.liftOpen=v;f.liftSolid.on=!v};
 f.dispose=()=>root.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});
 return f}

function plan(cv){const g=cv.getContext('2d'),s=64,ox=16,oy=16;g.fillStyle='#0c0c0a';g.fillRect(0,0,cv.width,cv.height);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=id(x,y);g.fillStyle=c=='.'?'#2b2a23':c=='L'?'#7a5b18':F.closed.has(c.toUpperCase())?'#100f0e':'#1b2320';g.fillRect(ox+x*s,oy+y*s,s,s)}
 g.lineWidth=4;for(let d=0;d<2;d++)for(let y=0;y<=MH;y++)for(let x=0;x<=MW;x++){if(d?x==MW:y==MH)continue;const e=F.edge(x,y,d);if(!e)continue;const L=(a,b,c)=>{g.strokeStyle=c;g.beginPath();d?(g.moveTo(ox+(x+a)*s,oy+y*s),g.lineTo(ox+(x+b)*s,oy+y*s)):(g.moveTo(ox+x*s,oy+(y+a)*s),g.lineTo(ox+x*s,oy+(y+b)*s));g.stroke()};if(e==1)L(0,1,'#a9a490');else{L(0,.25,'#a9a490');L(.75,1,'#a9a490');if(e==4)L(.25,.75,'#b02b20')}}
 g.textAlign='center';g.textBaseline='middle';const seen={};for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=id(x,y);if(NUM[c]){(seen[c]=seen[c]||[]).push([x,y])}}
 g.font='38px Jersey,monospace';for(const c in seen){const a=seen[c].reduce((p,q)=>[p[0]+q[0],p[1]+q[1]],[0,0]).map(v=>v/seen[c].length+.5);g.fillStyle=F.closed.has(c)?'#6b2720':'#e6e2d3';g.fillText(F.closed.has(c)?'shut':NUM[c],ox+a[0]*s,oy+a[1]*s)}g.fillStyle='#d8ab4e';g.fillRect(ox-6,oy+5.25*s,12,.5*s);g.fillRect(ox+17*s-6,oy+5.25*s,12,.5*s);g.font='28px Jersey,monospace';g.save();g.translate(ox+.5*s,oy+5.5*s);g.rotate(-1.571);g.fillText('BREAKER',0,0);g.restore();g.save();g.translate(ox+16.5*s,oy+5.5*s);g.rotate(1.571);g.fillText('BREAKER',0,0);g.restore();g.font='38px Jersey,monospace';g.fillStyle='#fff';g.fillText('LIFT',ox+8.5*s,oy+5*s)}

/* bodies: forward is -z */
function body(j){const lit={value:new T.Vector2},o={dyn:1,lit},root=new T.Group,g=(p,x,y,z,G)=>{const n=new T.Group;n.position.set(x,y,z);if(G)n.add(G.mesh(o));p.add(n);return n};
 const hip=g(root,0,.92,0),tor=g(hip,0,0,0,new Geo().loft(j,[[.58,.07,.07],[.55,.17,.1],[.47,.235,.13],[.25,.2,.135],[.02,.2,.13],[-.07,.2,.13]],8));
 tor.add(new Geo().loft(j,[[.63,.09,.09,0,.02],[.53,.15,.13,0,.05]],8,[.75,.75,.75]).mesh(o));
 const neck=g(tor,0,.56,0,new Geo().loft('skin',[[.12,.05,.055],[-.02,.055,.06]],6)),head=g(neck,0,.09,0);
 const R=[[.27,.05,.06,0,.01],[.245,.085,.1,0,.01],[.18,.1,.118],[.09,.098,.115],[.03,.08,.1,0,-.008],[-.02,.045,.06,0,-.025]],hm=new Geo().loft('face',R,10).mesh(o);head.add(hm);
 const hair=new Geo().loft('shoe',[[.295,.05,.06,0,.012],[.265,.098,.112,0,.014],[.19,.112,.126,0,.02],[.175,.108,.1,0,.035]],10,[1.1,.8,.6]).mesh(o);hair.children.forEach(m=>{const a=m.geometry.attributes.uv;for(let i=0;i<a.count;i++)a.setY(i,.5+a.getY(i)*.4)});head.add(hair);
 const arm=s=>{const a=g(tor,s*.245,.47,0,new Geo().loft(j,[[.05,.05,.05],[0,.068,.068],[-.28,.052,.055]],7)),b=g(a,0,-.27,0,new Geo().loft(j,[[.02,.05,.052],[-.23,.042,.044]],7));b.add(new Geo().loft('skin',[[-.22,.032,.036],[-.29,.042,.03],[-.37,.028,.022]],6).mesh(o));return[a,b]};
 const leg=s=>{const a=g(hip,s*.1,-.03,0,new Geo().loft('jean',[[.06,.095,.1],[-.1,.092,.1],[-.42,.066,.07]],7)),b=g(a,0,-.42,0,new Geo().loft('jean',[[.02,.067,.07],[-.4,.055,.06]],7));b.add(new Geo().box('shoe',0,-.47,-.05,.11,.1,.27).mesh(o));return[a,b]};
 const A=[arm(-1),arm(1)],Lg=[leg(-1),leg(1)];
 const tl=new Geo().loft('shoe',[[-.3,.022,.022],[-.46,.022,.022],[-.5,.035,.035]],6).mesh(o);A[1][1].add(tl);const lens=new Geo().box('glow',0,-.515,0,.045,.012,.045,[1,.95,.8]).mesh();A[1][1].add(lens);
 const hands=new T.Vector3;let ph=0,mon=false,tk=0;const cur={};const to=(k,v,q)=>cur[k]=(cur[k]===undefined?v:cur[k]+(v-cur[k])*q);
 const B={root,head,lit,torch:hands,dir:new T.Vector3,duck:0,
  monster(v){if(mon==v)return;mon=v;hm.children[0].material.uniforms.uTex.value=texs[v?'mface':'face'];tl.visible=lens.visible=!v;tk=-1;const s=v?1.5:1;for(const a of A){a[0].scale.y=s}for(const l of Lg)l[0].scale.y=v?1.18:1;hip.position.y=v?1.08:.92;neck.scale.y=v?1.9:1;head.scale.set(v?1.1:1,v?.72:1,v?1.1:1)},
  /* 1 black eyes, 2 wide smile, 3 torch in the wrong hand, 4 legs do not move */
  flaw(k){if(mon||tk==k)return;tk=k;hm.children[0].material.uniforms.uTex.value=texs[k==1?'eyes':k==2?'smile':'face'];A[k==3?0:1][1].add(tl,lens)},
  /* s: speed, duck 0/1, sg: signal id, st: signal time, down, light */
  pose(dt,s,duck,sg,st,down,light,pitch=0){const q=Math.min(1,dt*10);ph+=dt*Math.min(9,s*3.4);const w=tk==4?0:Math.min(1,s/1.6),r=s>2.6?1.35:1,sn=Math.sin(ph),c2=Math.cos(ph);if(sg==3&&st<1.9)duck=st%.95<.5?1:0;const d=B.duck=to('d',duck?1:0,q);const t=performance.now()/1000;
   hip.position.y=(mon?1.08:.92)-d*.36+Math.abs(c2)*.03*w;tor.rotation.x=-d*.35-(r>1?.16:.04)*w-(mon?.25:0)+Math.sin(t*1.6)*.012;tor.rotation.z=mon?Math.sin(t*3)*.06:0;tor.rotation.y=sn*.08*w;
   Lg.forEach((l,i)=>{const k=i?1:-1;l[0].rotation.x=k*sn*.55*w*r+d*1.05;l[1].rotation.x=-Math.max(0,-k*c2)*.95*w*r-d*1.75;});
   let L=[-(-sn)*.45*w*r+.05,.12,.25+.3*w],Rr=[light?1.15+pitch*.7:-sn*.45*w*r,light?.05:-.12,light?.55:.25+.3*w];
   if(sg==1&&st<2.2)L=[.3,-2.55+Math.sin(st*13)*.35,.25];if(sg==4&&st<2.2){L=[.2,-2.8,.15];Rr=[.2,2.8,.15]}if(sg==5&&st<2)L=[1.35,0,.5+Math.sin(st*10)*.55];
   if(tk==3&&!mon){const q=L;L=[Rr[0],-Rr[1],Rr[2]];Rr=[q[0],-q[1],q[2]]}
   if(mon){L=[1.35+Math.sin(t*9)*.15,.15,.3];Rr=[1.45+Math.cos(t*8)*.15,-.15,.3]}
   A[0][0].rotation.x=to('a',L[0],q);A[0][0].rotation.z=-to('b',L[1],q)*(1);A[0][1].rotation.x=to('c',L[2],q);A[1][0].rotation.x=to('e',Rr[0],q);A[1][0].rotation.z=-to('f',Rr[1],q);A[1][1].rotation.x=to('g',Rr[2],q);
   head.rotation.x=to('h',mon?.2:pitch*.6+d*.25,q);head.rotation.z=mon?.5+Math.sin(t*11)*.12:0;
   const dn=to('n',down?1:0,Math.min(1,dt*5));root.rotation.x=dn*1.45;root.position.y=dn*.14;lens.children[0].material.uniforms.uGlow.value=light?1:0;
   root.updateMatrixWorld(true);lens.getWorldPosition(hands)}};
 return B}
function item(k){const g=new Geo,L={dyn:1,lit:{value:new T.Vector2(.55,.2)}};
 if(k=='bat')for(const x of[-.05,.05])g.loft('metal',[[.15,.02,.02],[.135,.02,.02],[.13,.04,.04],[.09,.04,.04]],7,[1,.8,.35]).box('glow',0,.02,0,.16,.07,.08,[.12,.5,.2]);
 if(k=='note')g.box('paper2',0,.01,0,.22,.006,.3,[1,1,1]);
 if(k=='clock')g.loft('metal',[[.2,.03,.03],[.18,.09,.05],[.03,.09,.05],[0,.05,.04]],9,[.9,.25,.2]).box('glow',0,.06,-.052,.1,.09,.01,[.85,.82,.7]).loft('metal',[[.25,.02,.02],[.2,.035,.03]],6,[1,.9,.6]);
 if(k=='egg')g.box('shoe',0,.01,0,.2,.04,.13,[2,1.9,1.8]).box('glow',0,.051,0,.14,.002,.07,[.8,.15,.1]);
 const m=g.mesh({...L,glow:k=='note'?.12:0});return m}
function hand(j){const g=new Geo;g.loft('shoe',[[.13,.038,.038],[.09,.038,.038],[.07,.024,.024],[-.14,.024,.024]],8,[1.6,1.6,1.7]).loft('skin',[[.0,.04,.036],[-.05,.05,.045],[-.11,.038,.036]],7).loft(j,[[-.1,.055,.05],[-.42,.075,.07]],8).box('glow',0,.13,0,.05,.004,.05,[1,.95,.8]);const m=g.mesh({dyn:1,lit:{value:new T.Vector2(.75,.3)}});m.rotation.set(-1.38,0,-.12);m.position.set(.21,-.235,-.42);const q=new T.Group;q.add(m);return q}
function fuse(){const g=new Geo;g.loft('glow',[[.2,.03,.03],[.05,.03,.03]],6,[.95,.62,.2]).loft('metal',[[.25,.037,.037],[.19,.037,.037]],6).loft('metal',[[.06,.037,.037],[0,.037,.037]],6);return g.mesh({dyn:1,lit:{value:new T.Vector2(.5,.2)}})}
return{build,plan,body,fuse,item,hand,NUM,textures,U,H,LIFT,clamp,rng,get F(){return F}}
})();
