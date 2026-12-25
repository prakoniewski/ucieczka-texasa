// Mieszkańcy Orzesza: postacie i animacje ruchu z Microsoft Rocketbox (licencja MIT)
import * as T from 'three';
import {b64,clamp,lerp,sstep,rng,col,Bag,M4} from './util.js';
const CAST={hycel:['Security_Male_01','Security_Female_01'],dres:['Male_Adult_10','Male_Adult_20'],miotla:['Gardener_Male_01','Female_Adult_09'],babcia:['Male_Adult_03','Male_Adult_05'],pani:['Female_Adult_04','Female_Adult_14','Female_Adult_05','Female_Adult_07'],pan:['Male_Adult_02','Male_Adult_07','Male_Adult_13'],dziecko:['Female_Child_01','Male_Child_01'],listonosz:['Delivery_Male_01']};
let H,B,CL={},AV={};const V=T.Vector3,Q=T.Quaternion;
const arr=(C,[o,n])=>new C(B,o,n);
export async function loadPeople(prog){[H,B]=await Promise.all([fetch('people.json').then(r=>r.json()),b64('people.b64.json')]);
  for(const k in H.clips){const c=H.clips[k],q=arr(Int16Array,c.q),t=Float32Array.from({length:c.n},(_,i)=>i/(c.n-1)*c.d);CL[k]={v:c.v,y:c.y,d:c.d,clip:new T.AnimationClip(k,c.d,c.b.map((b,i)=>{const f=new Float32Array(c.n*4),o=i*c.n*4;for(let j=0;j<f.length;j++)f[j]=q[o+j]/32767;return new T.QuaternionKeyframeTrack(b.replace(/ /g,'_')+'.quaternion',t,f)}))}}
  const names=[...new Set(Object.values(CAST).flat())];let n=0;const L=new T.TextureLoader;const tx=(u,s)=>L.loadAsync('p/'+u).then(t=>{t.flipY=false;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t});
  await Promise.all(names.map(async nm=>{const a=H.av[nm],prim=await Promise.all(a.pr.map(async p=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(arr(Float32Array,p.p),3));g.setAttribute('normal',new T.BufferAttribute(arr(Int8Array,p.n),3,true));g.setAttribute('uv',new T.BufferAttribute(arr(Float32Array,p.u),2));g.setAttribute('skinIndex',new T.BufferAttribute(arr(Uint8Array,p.j),4));g.setAttribute('skinWeight',new T.BufferAttribute(arr(Uint8Array,p.w),4,true));g.setIndex(new T.BufferAttribute(arr(Uint16Array,p.i),1));const op=p.m.includes('opacity'),hd=p.m.includes('head');
      const m=new T.MeshStandardMaterial({map:await tx(p.m+'_c.webp',1),normalMap:p.tn?await tx(p.m+'_n.webp',0):null,roughness:hd?.58:op?.62:.82,metalness:0});if(op){m.alphaTest=.35;m.side=T.DoubleSide;m.alphaToCoverage=true}m.envMapIntensity=.9;return{g,m,op}}));AV[nm]={b:a.b,ib:arr(Float32Array,a.ib),prim};prog?.(++n/names.length)}))}
// rekwizyty
const PM=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});let PROP;
function props(){if(PROP)return PROP;const net=new Bag;net.add(new T.CylinderGeometry(.0125,.0145,1.55,10),0,M4(0,.45,0),0,(x,y)=>col('#8c6a3f').multiplyScalar(.85+.2*Math.sin(y*55+x*200)));net.add(new T.CylinderGeometry(.017,.017,.16,10),col('#2a2a2c'),M4(0,1.2,0));net.add(new T.TorusGeometry(.235,.008,8,40),col('#a9afb4'),M4(0,1.48,0));
  {const n=18,rows=7,pt=(i,k)=>{const a=i/n*6.283,t=k/rows,r=.235*Math.cos(t*1.35);return new V(Math.cos(a)*r,1.48+Math.sin(a)*r,.05*t+.44*Math.sin(t*1.5))};const ln=(A,C)=>{const L=A.distanceTo(C);net.add(new T.CylinderGeometry(.0022,.0022,L,3),col('#d9dbd2'),new T.Matrix4().compose(A.clone().add(C).multiplyScalar(.5),new Q().setFromUnitVectors(new V(0,1,0),C.clone().sub(A).normalize()),new V(1,1,1)))};for(let i=0;i<n;i++)for(let k=0;k<rows;k++){ln(pt(i,k),pt(i+(k&1?0:1),k+1));ln(pt(i,k),pt(i+(k&1?-1:0),k+1))}}
  const br=new Bag;br.add(new T.CylinderGeometry(.0125,.0125,1.4,10),0,M4(0,.4,0),0,(x,y)=>col('#b08a56').multiplyScalar(.85+.2*Math.sin(y*70)));for(let i=0;i<90;i++){const a=i*2.4,r=.035*Math.sqrt(i/90);br.add(new T.CylinderGeometry(.0018,.0026,.42,3),col('#9c7b3e').multiplyScalar(.7+.5*((i*37%90)/90)),M4(Math.cos(a)*r*2.2,1.27,Math.sin(a)*r*1.4,Math.sin(a)*r*4.5,0,-Math.cos(a)*r*6))}br.add(new T.TorusGeometry(.034,.006,6,16),col('#7a2f24'),M4(0,1.13,0,Math.PI/2,0,0,1,.75,1));
  const bag=new Bag;bag.box(.34,.25,.1,0,-.36,0,'#6e452a');bag.box(.35,.13,.012,0,-.29,.056,'#5b3720');bag.box(.03,.04,.016,0,-.35,.062,'#c9a24a');for(const x of[-.14,.14])bag.box(.018,.3,.012,x,-.12,0,'#4a2c19');
  return PROP={net:net.geo(),broom:br.geo(),post:bag.geo()}}
const tA=new Q,tB=new Q,tC=new Q,tv=new V,tw=new V,UP=new V(0,1,0);
export class Person{
  constructor(type,forced){const nm=forced||CAST[type][Math.random()*CAST[type].length|0],a=AV[nm];this.type=type;this.name=nm;this.g=new T.Group;this.s=1;this.k=0;this.fem=/Female/.test(nm);this.h=/Child/.test(nm)?1.42:1.75;
    this.b=a.b.map(([n,p,t,r])=>{const b=new T.Bone;b.name=n.replace(/ /g,'_');b.position.set(...t);b.quaternion.set(...r);return b});a.b.forEach(([,p],i)=>p<0?this.g.add(this.b[i]):this.b[p].add(this.b[i]));this.bn=Object.fromEntries(this.b.map(b=>[b.name,b]));this.y0=a.b[0][2][1];
    const inv=this.b.map((_,i)=>new T.Matrix4().fromArray(a.ib,i*16)),sk=new T.Skeleton(this.b,inv);this.m=a.prim.map(p=>{const m=new T.SkinnedMesh(p.g,p.m);m.bind(sk,new T.Matrix4);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.g.add(m);return m});
    this.mx=new T.AnimationMixer(this.g);this.ac={};this.cur=null;const pk={hycel:'net',miotla:'broom',listonosz:'post'}[type];if(pk){this.pk=pk;this.pr=new T.Mesh(props()[pk],PM);this.pr.castShadow=true;this.pr.frustumCulled=false;this.g.add(this.pr)}this.half=0;this.tn=Math.random()*9}
  act(k){let a=this.ac[k];if(!a){a=this.ac[k]=this.mx.clipAction(CL[(this.fem?'f':'m')+k].clip);a.time=Math.random()*a.getClip().duration;a._k=(this.fem?'f':'m')+k}return a}
  play(k,ts=1,fade=.25){const a=this.act(k);a.timeScale=ts;if(this.cur!==a){a.reset();a.enabled=true;a.setEffectiveWeight(1);a.play();if(this.cur)a.crossFadeFrom(this.cur,fade,false);this.cur=a}}
  // obrót kości w układzie świata postaci
  turn(n,ax,ang){const b=this.bn[n];if(!b)return;let p=b.parent;tA.identity();const ch=[];while(p&&p!==this.g){ch.push(p);p=p.parent}for(let i=ch.length;i--;)tA.multiply(ch[i].quaternion);tB.copy(tA).invert();tC.setFromAxisAngle(ax,ang);b.quaternion.premultiply(tA).premultiply(tC).premultiply(tB)}
  pose(dt,o){const v=o.speed||0,C=CL,p=this.fem?'f':'m';this.tn+=dt;this.k=lerp(this.k,o.kneel||0,1-Math.exp(-dt*6));
    if(o.stun)this.play('drunk',.55);else if((o.kneel||0)>.8)this.play('pet',1.15,.55);else if(o.swing!=null)this.play('angry',1,.12);
    else if(v>4.1)this.play('sprint',clamp(v/C[p+'sprint'].v,.75,1.35),.18);else if(v>2.15)this.play('run',clamp(v/C[p+'run'].v,.7,1.5),.2);else if(v>.25){const f=v>1.62?'fast':v<1.1?'stroll':'walk';this.play(f,clamp(v/C[p+f].v,.6,1.5),.28)}
    else this.play(o.arms=='reach'||o.mad?'angry':o.wave?'wave':'idle',1,.35);
    this.mx.update(dt);let y=0,ws=0;for(const k in this.ac){const a=this.ac[k],w=a.isRunning()?a.getEffectiveWeight():0;if(w>.001){const c=C[a._k];y+=w*c.y[Math.min(c.y.length-1,Math.round(a.time/c.d*(c.y.length-1)))];ws+=w}}if(ws)this.b[0].position.y=y/ws*this.y0/.9;
    const X=tv.set(1,0,0);if(o.headY)this.turn('Neck',UP,o.headY*.45),this.turn('Head',UP,o.headY*.5);if(o.headX)this.turn('Neck',X,o.headX*.35),this.turn('Head',X,o.headX*.55);
    if(o.arms=='fear'){this.turn('L_UpperArm',X,-1.5);this.turn('R_UpperArm',X,-1.5)}if(o.arms=='reach'&&!this.pk){this.turn('L_UpperArm',X,-.9);this.turn('R_UpperArm',X,-.9)}
    if(this.pr){if(this.pk=='post'){const b=this.bn.L_Hand;this.loc(b,tw);this.pr.position.copy(tw);this.pr.rotation.set(0,1.57,0)}
      else{let tilt=.24;if(o.swing!=null){const t=o.swing,u=t<.55?sstep(0,.55,t):1-sstep(.55,.78,t),w=t<.55?0:sstep(.55,.78,t);this.turn('R_UpperArm',X,-2.35*u-1.05*w);this.turn('R_Forearm',X,-.25*u);this.turn('L_UpperArm',X,-1.9*u-.8*w);this.turn('Spine1',X,-.18*u+.38*w);tilt=lerp(.24,-.65,u)*(1-w)+w*2.05}else if(v>2.1){this.turn('R_UpperArm',X,-.55);tilt=.75}else if(this.k<.4){this.turn('R_UpperArm',X,-.42);this.turn('R_Forearm',X,-.75);tilt=.2}
        this.loc(this.bn.R_Hand,tw);this.pr.position.copy(tw);this.pr.rotation.set(tilt,0,0);if(this.k>.5)this.pr.rotation.set(1.45,.4,0),this.pr.position.y=.03}}}
  loc(b,out){out.set(.07,0,0);let p=b;while(p&&p!==this.g){out.applyQuaternion(p.quaternion).add(p.position);p=p.parent}return out}
}
// ikony nad głowami
export function icon(kind){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.lineWidth=9;g.lineJoin='round';g.strokeStyle='#fff';const txt=(t,k)=>{g.fillStyle=k;g.beginPath();g.arc(0,0,50,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='900 76px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,6)};
  if(kind=='heart'){g.fillStyle='#2f9e5b';g.beginPath();g.moveTo(0,42);g.bezierCurveTo(-70,-8,-42,-56,0,-22);g.bezierCurveTo(42,-56,70,-8,0,42);g.fill();g.stroke()}
  if(kind=='bad'){g.fillStyle='#c8202c';g.beginPath();g.moveTo(0,-50);g.lineTo(52,40);g.lineTo(-52,40);g.closePath();g.fill();g.stroke()}
  if(kind=='q')txt('?','#e39a12');if(kind=='ex')txt('!','#c8202c');if(kind=='zz')txt('*','#5a6b8a');const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:t,depthTest:true,transparent:true,fog:false})}
