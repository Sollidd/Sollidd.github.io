// The look: snapped vertices, slightly warped textures, and a floor-plan light map that knows about walls and doors
import * as T from '../vendor/three.module.min.js';
export const U={uGrid:{value:null},uSnap:{value:new T.Vector2(240,135)},uAff:{value:.12},uMe:{value:new T.Vector4(0,0,0,3.2)},uMeC:{value:new T.Color(1,.72,.4)},uAmb:{value:new T.Color(.026,.034,.047)}};
export function mat(map,o={}){const m=new T.MeshLambertMaterial({map,vertexColors:!!o.vc,side:o.side||T.FrontSide,color:o.color||0xffffff,emissive:o.emissive||0,emissiveMap:o.emissiveMap||null,emissiveIntensity:o.ei??1,flatShading:!!o.flat});
 const own={uFade:{value:1},uBoost:{value:o.boost||0},uDir:{value:1},uIn:{value:o.inn?1:0}};m.userData.u=own;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,own);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uSnap;varying vec3 vWP;varying vec3 vWN;varying vec3 vAf;')
  .replace('#include <project_vertex>','#include <project_vertex>\nvec4 wp0=modelMatrix*vec4(transformed,1.);vWP=wp0.xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);\n#ifdef USE_MAP\nvAf=vec3(vMapUv*gl_Position.w,gl_Position.w);\n#endif\nif(gl_Position.w>.4){vec2 q=gl_Position.xy/gl_Position.w;q=floor(q*uSnap+.5)/uSnap;gl_Position.xy=q*gl_Position.w;}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uGrid;uniform float uAff,uFade,uBoost,uDir,uIn;uniform vec3 uAmb,uMeC;uniform vec4 uMe;varying vec3 vWP;varying vec3 vWN;varying vec3 vAf;
vec3 gr(vec2 p){vec3 c=texture2D(uGrid,(p+vec2(6.,4.))/32.).rgb;return c*c*3.;}`)
  .replace('#include <map_fragment>',`
float dth=fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25))+.125*mod(floor(gl_FragCoord.y),4.));if(dth>=uFade)discard;
#ifdef USE_MAP
vec2 uvA=mix(vMapUv,vAf.xy/vAf.z,uAff);diffuseColor*=texture2D(map,uvA,-.6);
#endif`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
vec2 gp=vWP.xz+vWN.xz*mix(.34,-.7,uIn);vec3 g0=gr(gp);float md=distance(vWP.xz,uMe.xy),ma=max(0.,1.-md/uMe.w);g0+=uMeC*uMe.z*ma*ma/(1.+md*md*.16);float l0=dot(g0,vec3(.33));
vec2 gd=vec2(dot(gr(gp+vec2(.5,0.)),vec3(.33))-dot(gr(gp-vec2(.5,0.)),vec3(.33)),dot(gr(gp+vec2(0.,.5)),vec3(.33))-dot(gr(gp-vec2(0.,.5)),vec3(.33)));
float sh=.72+.42*clamp(dot(vWN.xz,gd/(l0+.05)),-1.,1.);sh*=vWN.y>.5?1.08:vWN.y<-.5?.62:1.;
sh*=.62+.38*smoothstep(0.,2.3,vWP.y);if(vWP.y>2.72)sh=0.;sh*=1.+uIn*1.3;
totalEmissiveRadiance+=mix(diffuseColor.rgb,vec3(.42,.38,.30),uIn*.75)*(g0*sh+uAmb*(1.+.5*vWN.y)+uBoost);`)
  .replace('vec3 outgoingLight =','reflectedLight.directDiffuse*=uDir;\nvec3 outgoingLight =')};
 m.customProgramCacheKey=()=>'ct';return m}
export const POST={uniforms:{t:{value:null},time:{value:0},res:{value:new T.Vector2(480,270)},fear:{value:0},grain:{value:1},hurt:{value:0},flash:{value:0},cam:{value:0},dead:{value:0},gain:{value:1}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 v;uniform sampler2D t;uniform float time,fear,grain,hurt,flash,cam,dead,gain;uniform vec2 res;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float bay(vec2 p){vec2 a=mod(p,2.),b=mod(floor(p*.5),2.);float x=a.x*2.+a.y*3.-4.*a.x*a.y;float y=b.x*2.+b.y*3.-4.*b.x*b.y;return(x*4.+y)/16.;}
void main(){vec2 p=v;float tear=step(.985-fear*.05,h(vec2(floor(p.y*40.),floor(time*9.))))*(fear+cam*.7);p.x+=tear*.02*sin(time*70.)+sin(p.y*220.+time*4.)*.0006*fear;
vec2 c=p-.5;p=.5+c*(1.+.05*dot(c,c)*(1.+hurt*4.));float ab=(.0011+.006*fear+.004*hurt);
vec3 k=vec3(texture2D(t,p+c*ab).r,texture2D(t,p).g,texture2D(t,p-c*ab).b);
vec3 bl=vec3(0.);for(int i=0;i<10;i++){float a=float(i)*2.4,r=1.5+float(i)*1.15;vec3 q=texture2D(t,p+vec2(cos(a),sin(a))*r/res*vec2(1.,1.)).rgb;bl+=max(q-.42,0.);}k+=bl*.075;
k*=1.35*gain;k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=pow(clamp(k,0.,1.),vec3(1./2.2));
float l=dot(k,vec3(.3,.59,.11));k=mix(k,vec3(l)*vec3(.92,1.,1.06),fear*.35+dead*.75);k=mix(k,k*vec3(.96,1.02,1.03)+vec3(.0,.004,.010),.8);
if(cam>.5){k=vec3(l)*vec3(.75,1.05,.85)*1.25;k*=.86+.14*sin(v.y*res.y*3.14);}
k+=(h(floor(v*res)+floor(time*24.)*vec2(3.1,7.7))-.5)*(.045+.05*fear+.05*cam)*grain;
k*=1.-dot(c,c)*(1.05+fear*.6);k=mix(k,vec3(.42,.01,.0)*(l+.25),hurt*.7);k+=flash;
vec2 fp=floor(v*res);k=floor(k*31.+bay(fp))/31.;gl_FragColor=vec4(k,1.);}`};
