// Auta: modele Daniela Zhabotinsky'ego (CC BY 4.0), zmienione: bez wnętrz i znaczków, wspólny atlas, uproszczone wersje dalekie
import * as T from 'three';
import {b64} from './util.js';
export const CAR={};let MAT;
// materiał wg grupy: lakier, szyba, klosz, światła, podwozie, koło, tablica
const RG=[[.34,.15,.75],[.05,.4,.6],[.12,0,.8],[.12,.1,.6],[.62,.15,0],[.55,.35,0],[.4,0,0]];
export async function loadCars(aniso=8){
  const[H,B,im]=await Promise.all([fetch('cars.json').then(r=>r.json()),b64('cars.b64.json'),new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='cars.webp'})]);
  const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=aniso;t.needsUpdate=true;
  MAT=carMat(t);
  for(const k in H){const h=H[k],c=CAR[k]={...h,lod:h.l.map(l=>{const P=new Int16Array(B,...l.p),N4=new Int8Array(B,...l.n),U=new Uint16Array(B,...l.u),I=l.w?new Uint32Array(B,...l.i):new Uint16Array(B,...l.i),n=P.length/3;
      const p=new Float32Array(n*3),N=new Float32Array(n*3),m=new Float32Array(n*3),id=new Uint8Array(n);for(let i=0;i<n;i++){for(let q=0;q<3;q++){p[i*3+q]=P[i*3+q]/5000;N[i*3+q]=N4[i*4+q]/127}id[i]=N4[i*4+3];m.set(RG[id[i]],i*3)}
      return{p,N,m,id,U,I}})};
    const mk=(l,I)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(l.p,3));g.setAttribute('normal',new T.BufferAttribute(l.N,3));g.setAttribute('uv',new T.BufferAttribute(l.U,2,true));g.setAttribute('aM',new T.BufferAttribute(l.m,3));const a=new Float32Array(l.id.length);l.id.forEach((v,i)=>a[i]=v==0?1:v==1?2:v==2?3:0);g.setAttribute('aP',new T.BufferAttribute(a,1));g.setIndex(new T.BufferAttribute(I,1));return g};
    c.geo=c.lod.map(l=>mk(l,l.I));
    // do jazdy: nadwozie osobno i cztery koła, które się kręcą
    const l=c.lod[0],b=[],w=[[],[],[],[]];for(let i=0;i<l.I.length;i+=3){const a=l.I[i];if(l.id[a]==5){const x=l.p[a*3],z=l.p[a*3+2];w[(x>0?0:2)+(z>0?0:1)].push(l.I[i],l.I[i+1],l.I[i+2])}else b.push(l.I[i],l.I[i+1],l.I[i+2])}
    c.body=mk(l,new Uint32Array(b));c.wheel=w.map((q,i)=>{const g=mk(l,new Uint32Array(q)).toNonIndexed();const x=c.wx[i<2?0:1];g.translate(-x,-c.wr,0);return g})}
  return CAR}
export const carMat=t=>{const m=new T.MeshPhysicalMaterial({map:t,roughness:.4,metalness:.2,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.9,side:T.DoubleSide});m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 aM;attribute float aP;varying vec3 vM;varying float vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vM=aM;vP=aP;');
   s.fragmentShader='varying vec3 vM;varying float vP;\n'+s.fragmentShader.replace('#include <color_fragment>','')
    .replace('#include <map_fragment>',`vec3 tx=texture2D(map,vMapUv).rgb;
     #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)||defined(USE_COLOR_ALPHA)
      vec3 pc=vColor.rgb;
     #else
      vec3 pc=diffuse;
     #endif
     diffuseColor.rgb=vP<.5?tx*1.15:vP<1.5?pc:vP<2.5?vec3(.012,.015,.017):vec3(.32,.015,.012);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.clearcoat*=vM.z;')};m.customProgramCacheKey=()=>'car';return m};
export const carMaterial=()=>MAT;
// auto w ruchu: osobne nadwozie i koła
export function carMesh(k,color){const c=CAR[k],g=new T.Group,m=MAT.clone();m.onBeforeCompile=MAT.onBeforeCompile;m.customProgramCacheKey=MAT.customProgramCacheKey;m.color.set(color);const add=(q,x=0,y=0)=>{const e=new T.Mesh(q,m);e.position.set(x,y,0);e.castShadow=e.receiveShadow=true;g.add(e);return e};add(c.body);g.userData.w=c.wheel.map((q,i)=>add(q,c.wx[i<2?0:1],c.wr));g.userData.c=c;return g}
