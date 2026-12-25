// Małe narzędzia wspólne: losowość, sklejanie geometrii z kolorami, płótna na tekstury
import * as T from 'three';
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export function rng(s){return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const col=h=>new T.Color(h);
export const angDiff=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
export function tex(c,o={}){const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;if(!o.clamp)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
// Zbiera trójkąty z wielu brył w jedną geometrię (pozycja, normalna, kolor, uv, kość)
export class Bag{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.b=[]}
  tri(a,b,c,k,uv,bone=0){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    const P=[a,b,c];for(let i=0;i<3;i++){this.p.push(P[i][0],P[i][1],P[i][2]);this.n.push(x,y,z);const q=k.isColor?k:k[i];this.c.push(q.r,q.g,q.b);this.u.push(uv?uv[i][0]:0,uv?uv[i][1]:0);this.b.push(bone)}}
  quad(a,b,c,d,k,uv,bone=0){const K=k.isColor?[k,k,k,k]:k;uv=uv||[[0,0],[1,0],[1,1],[0,1]];this.tri(a,b,c,[K[0],K[1],K[2]],[uv[0],uv[1],uv[2]],bone);this.tri(a,c,d,[K[0],K[2],K[3]],[uv[0],uv[2],uv[3]],bone)}
  add(g,k,m,bone=0,fn){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
    for(let i=0;i<p.count;i++){this.p.push(p.getX(i),p.getY(i),p.getZ(i));this.n.push(n.getX(i),n.getY(i),n.getZ(i));const q=fn?fn(p.getX(i),p.getY(i),p.getZ(i)):k;this.c.push(q.r,q.g,q.b);this.u.push(u?u.getX(i):0,u?u.getY(i):0);this.b.push(bone)}return this}
  box(w,h,d,x,y,z,k,ry=0,bone=0){return this.add(new T.BoxGeometry(w,h,d),col(k),new T.Matrix4().makeRotationY(ry).setPosition(x,y,z),bone)}
  geo(skin){const g=new T.BufferGeometry();const f=(a,s)=>new T.Float32BufferAttribute(a,s);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('uv',f(this.u,2));
    if(skin){const I=new Uint16Array(this.b.length*4),W=new Float32Array(this.b.length*4);this.b.forEach((b,i)=>{I[i*4]=b;W[i*4]=1});g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4))}return g}
}
export const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));

// dane binarne zapisane jako base64 w JSON
export const b64=async u=>{const s=atob((await(await fetch(u)).json()).b),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer};
