// Efekty trybu „Ultra": miękkie cienie zależne od odległości, światło odbite od ziemi,
// odbicia w kałużach, promienie słońca w powietrzu i wnętrza za szybami.
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export const RF={tR:{value:null},uRM:{value:new T.Matrix4},uRO:{value:0}};
const C=T.ShaderChunk;
// półcień rośnie z odległością od przeszkody (PCSS)
export function softShadows(span){const a=C.shadowmap_pars_fragment,i=a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),j=a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',i);
  C.shadowmap_pars_fragment=(a.slice(0,i)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   { vec2 px=1./shadowMapSize; float z=shadowCoord.z; vec2 g=clamp(sG,-4.,4.); float bs=0.,bn=0.;
     for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*11.,t=float(i)*2.39996;vec2 o=vec2(cos(t),sin(t))*r*px;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o));if(d<z+dot(o,g)-.0004){bs+=d;bn+=1.;}}
     if(bn>0.){float R=clamp((z-bs/bn)*199.*.034/${(span*2).toFixed(1)}*shadowMapSize.x,1.1,13.);float s=0.;
       for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.)*R,t=float(i)*2.39996+1.;vec2 o=vec2(cos(t),sin(t))*r*px,u=(shadowCoord.xy+o)*shadowMapSize-.5,f=fract(u);u=(floor(u)+.5)*px;float c=z+dot(o,g);
         s+=mix(mix(texture2DCompare(shadowMap,u,c),texture2DCompare(shadowMap,u+vec2(px.x,0.),c),f.x),mix(texture2DCompare(shadowMap,u+vec2(0.,px.y),c),texture2DCompare(shadowMap,u+px,c),f.x),f.y);}
       shadow=s/22.;} }
   `+a.slice(j)).replace('shadowCoord.z += shadowBias;',`shadowCoord.z += shadowBias;
   #if defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec3 sX=dFdx(shadowCoord.xyz),sY=dFdy(shadowCoord.xyz); float sD=sX.x*sY.y-sX.y*sY.x; vec2 sG=abs(sD)<1e-12?vec2(0.):vec2(sY.y*sX.z-sX.y*sY.z,sX.x*sY.z-sY.x*sX.z)/sD;
   #endif`)}
// słońce odbite od ziemi rozjaśnia ściany, brzuchy aut i postacie; w cieniu otoczenie ciemnieje
export function bounce(mS,b){for(const k of['standard','physical','lambert'])T.ShaderLib[k].uniforms.gS={value:mS};
  C.lights_pars_begin='uniform sampler2D gS;\n'+C.lights_pars_begin;
  C.lights_fragment_end=`#if defined( RE_IndirectDiffuse )
  {vec3 wN=inverseTransformDirection(geometryNormal,viewMatrix),wP=cameraPosition+(vec4(geometryPosition,0.)*viewMatrix).xyz;float h=max(wP.y,0.);
   #define GU(q) clamp((q-vec2(${b[0].toFixed(1)},${b[1].toFixed(1)}))/vec2(${(b[2]-b[0]).toFixed(1)},${(b[3]-b[1]).toFixed(1)}),.001,.999)
   float s=.5*textureLod(gS,GU(wP.xz+wN.xz*(1.+h*.7)),2.5).r+.5*textureLod(gS,GU(wP.xz+wN.xz*(4.+h*1.2)),4.).r;
   irradiance*=mix(.90,1.04,s);irradiance+=vec3(1.62,1.18,.72)*s*pow(clamp(.62-.62*wN.y,0.,1.),1.2)/(1.+h*.045);}
  #endif\n`+C.lights_fragment_end}
// pokój za szybą: promień wzroku trafia w podłogę, sufit albo ściany
export const ROOM=`float rh(float n){return fract(sin(n*127.1)*43758.5453);}
 vec3 room(vec2 p,vec3 d,vec3 m,float s){vec3 q=(step(0.,d)*m-vec3(p,0.))/(d+vec3(d.x<0.?-1e-4:1e-4,d.y<0.?-1e-4:1e-4,1e-4));float t=min(q.x,min(q.y,q.z));vec3 h=vec3(p,0.)+d*t;
  vec3 wc=mix(vec3(.62,.55,.44),mix(vec3(.45,.52,.50),vec3(.66,.60,.55),rh(s+3.)),rh(s+1.));vec3 c;
  if(t==q.y)c=d.y>0.?vec3(.74):vec3(.30,.19,.11)*(.8+.4*step(.5,fract(h.x*3.+floor(h.z*1.2)*.5)));
  else{c=wc;float u=t==q.z?h.x/m.x:h.z/m.z,f=rh(s+7.);vec2 a=vec2(u,h.y);
   if(a.y<.85+f*.35&&u>.12+f*.2&&u<.62+f*.25)c=mix(vec3(.24,.15,.09),vec3(.30,.33,.37),step(.5,rh(s+9.)))*(.8+.4*step(.08,fract(a.y*2.6)));
   else if(abs(u-.5)<.15&&abs(a.y-1.65)<.25)c=mix(vec3(.55,.35,.2),vec3(.2,.32,.42),rh(s+11.))*(abs(u-.5)<.13&&abs(a.y-1.65)<.21?1.:.3);
   else if(rh(s+13.)>.5&&u>.78&&u<.96&&a.y<2.02)c=vec3(.40,.27,.16);
   c*=.72+.28*smoothstep(0.,.35,min(h.y,m.y-h.y));}
  float on=step(.70,rh(s+5.));vec3 L=vec3(m.x*.5,m.y-.35,m.z*.55)-h;return clamp(c*(vec3(.46,.52,.58)*(.10+.75*exp(-h.z*.75))+vec3(1.5,1.02,.55)*on*(.25+1.3/(1.+dot(L,L)*.8))),0.,3.);}\n`;
// lustro w płaszczyźnie ulicy
export class Mirror{constructor(){this.c=new T.PerspectiveCamera;this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});RF.tR.value=this.rt.texture}
  size(w,h){this.rt.setSize(Math.max(4,w|0),Math.max(4,h|0))}
  render(ren,scene,cam){const v=this.c,m=cam.matrixWorld.elements,u=new T.Vector3(m[4],-m[5],m[6]),f=new T.Vector3(-m[8],m[9],-m[10]);v.position.set(m[12],-m[13],m[14]);v.up.copy(u);v.lookAt(f.add(v.position));v.near=cam.near;v.far=cam.far;v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);
    RF.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // skośna płaszczyzna odcięcia: nic spod ulicy nie trafia do odbicia
    const p=new T.Plane(new T.Vector3(0,1,0),-.004).applyMatrix4(v.matrixWorldInverse),k=new T.Vector4(p.normal.x,p.normal.y,p.normal.z,p.constant),P=v.projectionMatrix.elements,q=new T.Vector4((Math.sign(k.x)+P[8])/P[0],(Math.sign(k.y)+P[9])/P[5],-1,(1+P[10])/P[14]);k.multiplyScalar(2/k.dot(q));P[2]=k.x;P[6]=k.y;P[10]=k.z+1;P[14]=k.w;v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const o=ren.getRenderTarget();ren.setRenderTarget(this.rt);ren.clear();ren.render(scene,v);ren.setRenderTarget(o);RF.uRO.value=1}}
// smugi słońca: marsz po mapie cieni w połowie rozdzielczości, potem wygładzenie 4×4
export class Shafts extends Pass{constructor(cam,sun,ao,dir){super();this.needsSwap=false;this.cam=cam;this.sun=sun;this.ao=ao;const o={type:T.HalfFloatType,depthBuffer:false};this.a=new T.WebGLRenderTarget(4,4,o);this.b=new T.WebGLRenderTarget(4,4,o);const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.m=new T.ShaderMaterial({uniforms:{tD:{value:null},tS:{value:null},iP:{value:new T.Matrix4},iV:{value:new T.Matrix4},sM:{value:new T.Matrix4},cp:{value:new T.Vector3},L:{value:dir}},vertexShader:vs,fragmentShader:`#include <packing>
     varying vec2 u;uniform sampler2D tD,tS;uniform mat4 iP,iV,sM;uniform vec3 cp,L;
     float by(vec2 p){ivec2 i=ivec2(p)&3;int k=i.x+i.y*4;float[16] m=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[k]+.5)/16.;}
     void main(){float d=texture2D(tD,u).r;vec4 q=iP*vec4(u*2.-1.,d*2.-1.,1.);q/=q.w;vec3 w=(iV*vec4(q.xyz,1.)).xyz-cp;float D=min(length(w),70.);w=normalize(w);float c=dot(w,L),g=.70,ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.085+.026;
      float s=0.,pt=0.;for(int i=0;i<30;i++){float k=(float(i)+by(gl_FragCoord.xy))/30.,t=D*k*k;vec3 p=cp+w*t;vec4 h=sM*vec4(p,1.);vec3 z=h.xyz/h.w;float v=1.;if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.&&z.z<1.)v=step(z.z-.0006,unpackRGBAToDepth(texture2D(tS,z.xy)));s+=v*exp(-max(p.y,0.)*.10)*(t-pt);pt=t;}
      gl_FragColor=vec4(vec3(1.,.78,.50)*s*ph*.030,1.);}`});
    this.n=new T.ShaderMaterial({uniforms:{t:{value:this.a.texture},r:{value:new T.Vector2}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 r;void main(){vec3 c=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++)c+=texture2D(t,u+(vec2(x,y)-1.5)*r).rgb;gl_FragColor=vec4(c/16.,1.);}'});this.q=new FullScreenQuad(this.m);this.m.toneMapped=this.n.toneMapped=false}
  setSize(w,h){w=Math.max(2,w>>1);h=Math.max(2,h>>1);this.a.setSize(w,h);this.b.setSize(w,h);this.n.uniforms.r.value.set(1/w,1/h)}
  render(ren){const U=this.m.uniforms,s=this.sun.shadow;if(!s.map)return;U.tD.value=this.ao.beautyRenderTarget.depthTexture;U.tS.value=s.map.texture;U.iP.value.copy(this.cam.projectionMatrixInverse);U.iV.value.copy(this.cam.matrixWorld);U.sM.value.copy(s.matrix);U.cp.value.setFromMatrixPosition(this.cam.matrixWorld);this.q.material=this.m;ren.setRenderTarget(this.a);this.q.render(ren);this.q.material=this.n;ren.setRenderTarget(this.b);this.q.render(ren)}}
export function gpuName(){let g='';try{const c=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}),e=c&&c.getExtension('WEBGL_debug_renderer_info');g=e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):'';c?.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}return g}
