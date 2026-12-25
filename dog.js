// Texas – szorstkowłosy Jack Russell. Anatomia: siatka psa z Microsoft Rocketbox (MIT), przebudowana na
// proporcje Texasa; umaszczenie i układ włosa ze zdjęć; ok. 90 tys. osobnych włosów z oświetleniem Kajiya-Kay.
import * as T from 'three';
import {b64,clamp,lerp,sstep,rng,col,Bag,M4} from './util.js';
const PAR={root:-1,pelvis:'root',spine:'pelvis',chest:'spine',neck:'chest',head:'neck',jaw:'head',earL:'head',earR:'head',t1:'pelvis',t2:'t1',t3:'t2',fl1:'chest',fl2:'fl1',fl3:'fl2',fr1:'chest',fr2:'fr1',fr3:'fr2',hl1:'pelvis',hl2:'hl1',hl3:'hl2',hr1:'pelvis',hr2:'hr1',hr3:'hr2'};
const NM=Object.keys(PAR),BI=Object.fromEntries(NM.map((n,i)=>[n,i]));let BN=[],BS=[],MESH=null,INM=null,PH=null,EW=null;
// rzeźba głowy według zdjęć: uszy osadzone wysoko w rogach płaskiej czaszki, broda cofnięta
function sculpt(){const M=MESH,p=M.p;INM=new Uint8Array(M.v);{const lst=[];for(let i=0;i<M.v;i++)if(p[i*3]>=-.0002){const k=i>=5700&&i<=5810||i>=1426&&i<=1452?2:i>=2641&&i<=2657||i>=452&&i<=456||i>=489&&i<=497||i>=2791&&i<=2798||i>=131&&i<=135||i==186||i==187?1:0;if(k&&!(k==1&&p[i*3+2]<-.344&&p[i*3+1]<.3845))lst.push([i,k])}
    for(const[i,k]of lst)for(let q=0;q<M.v;q++)if(Math.abs(p[q*3+1]-p[i*3+1])<2e-4&&Math.abs(p[q*3+2]-p[i*3+2])<2e-4&&Math.abs(Math.abs(p[q*3])-Math.abs(p[i*3]))<4e-4)INM[q]=Math.max(INM[q],k)}
  const wj=i=>{let w=0;for(let k=0;k<4;k++)if(M.j[i*4+k]==BI.jaw)w+=M.w[i*4+k];return w};EW=new Float32Array(M.v);for(let i=0;i<M.v;i++){let w=0;for(let k=0;k<4;k++)if(M.j[i*4+k]==BI.earL||M.j[i*4+k]==BI.earR)w+=M.w[i*4+k];EW[i]=w;let x=p[i*3],y=p[i*3+1],z=p[i*3+2];const s=Math.sign(x)||1;
    if(z<-.18&&y>.35&&w<.5){if(y<.427){const f=sstep(-.288,-.322,z),J=sstep(.24,.5,wj(i)),c=Math.exp(-((z+.305)**2+(y-.374)**2)/(2*.011**2))*sstep(.012,.024,Math.abs(x));y=lerp(.427-(.427-y)*lerp(1,.53,f),y+.017*f,J)+c*.007;z+=c*.012}x*=1+.13*sstep(.43,.48,y)*sstep(-.31,-.27,z)*sstep(.015,.05,Math.abs(x));if(y>.472)y-=(y-.472)*.25*(1-sstep(.02,.055,Math.abs(x)))}
    if(w>.02){const e=sstep(.05,.6,w),t=clamp((.456-y)/.054),bx=.063,X=bx+(Math.abs(x)-.0667)*.52+t*.010,Y=.489+(y-.4535)*1.12,Z=-.236+(z+.241)*(1.02-.42*t)-t*.010;x=lerp(x,s*X,e);y=lerp(y,Y,e);z=lerp(z,Z,e)}
    p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z}
  for(const n of['earL','earR']){const b=BN[BI[n]];b[2]=Math.sign(b[2])*.061;b[3]=.488;b[4]=-.236}}
// kolor sierści głowy odczytany ze zdjęć Texasa: profil (z,y) i widok od przodu (x, droga od nosa do czubka)
const tmpP=[0,0,0];
function photo(x,y,z,nx,ear,r){if(!PH)return null;const W=512,N=256,ax=Math.abs(x);let u,v;const side=ear||y<.412||r<sstep(.42,.78,Math.abs(nx));
  if(side){u=(z+.385)/.22*N;v=(.525-y)/.18*N;if(!ear&&y>.485)return null}else{const s=clamp((z+.374)+(y-.427),.004,.208);u=N+(clamp(x,-.06,.056)+.08)/.16*N;v=(1-s/.30)*N}
  u=clamp(u|0,side?0:N,side?N-1:W-1);v=clamp(v|0,0,N-1);const i=(v*W+u)*4,R=PH[i]/255,G=PH[i+1]/255,B=PH[i+2]/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(mx>.12&&(G>R*1.01||(mx-mn)/mx>(y<.392?.40:.56)))return null;if(!ear&&z>-.222&&y<.48)return null;tmpP[0]=R;tmpP[1]=G;tmpP[2]=B;return tmpP}
// końcowe proporcje: smukły tułów, dłuższe łapy, węższa głowa
export const shape=(x,y,z)=>{const h=sstep(-.165,-.235,z)*sstep(.32,.38,y),k=lerp(lerp(.70,.80,sstep(.16,.05,y)),lerp(.94,1.04,sstep(.03,.06,Math.abs(x))),h);return[x*k,(y<.2?y*1.2:y+.04)+h*(y-.38)*.12,lerp(z,-.19+(z+.19)*1.10,h)]};
const reshape=g=>{const P=g.attributes.position.array;g.userData.o=P.slice();for(let i=0;i<P.length;i+=3){const q=shape(P[i],P[i+1],P[i+2]);P[i]=q[0];P[i+1]=q[1];P[i+2]=q[2]}return g};
export async function loadDog(){const[h,b]=await Promise.all([fetch('dog.json').then(r=>r.json()),b64('dog.b64.json'),new Promise(ok=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);PH=g.getImageData(0,0,i.width,i.height).data;ok()};i.onerror=()=>ok();i.src='dogtex.webp'})]);let o=0;const v=h.nv,t=h.nt,F=n=>{const a=new Float32Array(b,o,n);o+=n*4;return a};MESH={v,t,p:F(v*3),n:F(v*3),w:F(v*4)};MESH.j=new Uint8Array(b,o,v*4);o+=v*4;MESH.i=new Uint16Array(b,o,t*3);BN=NM.map(n=>[n,PAR[n]==-1?-1:BI[PAR[n]],...h.J[n]]);sculpt();BS=BN.map(b=>[b[0],b[1],...shape(b[2],b[3],b[4])])}
// umaszczenie z fotografii (przód psa = -Z, prawa strona = +X)
const el=(x,y,z,cx,cy,cz,rx,ry,rz)=>Math.hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz);
const WHITE=col('#fbf8f2'),RUST=col('#86674e'),RUST2=col('#98795d'),TAN=col('#a3917a'),SAB=col('#73644f'),CHAR=col('#3b3530'),CREAM=col('#ddd3c0'),PINK=col('#d9a897'),LIP=col('#2a211d'),DRK=col('#5d4432'),LGT=col('#bfa27e'),CROWN=col('#a5835f'),GREY=col('#dcd6ca');
const noise=(x,y,z)=>Math.sin(x*91+y*53)*Math.sin(y*77+z*61)*Math.sin(z*83+x*47);
export function coat(x,y,z,o=new T.Color,ear=0){const n=noise(x,y,z)*.14;o.copy(WHITE);const ax=Math.abs(x);
  if(z>-.185||y<.345){
    let d=Math.min(el(x,y,z,.018,.35,-.10,.075,.075,.045),el(x,y,z,.085,.27,-.125,.055,.115,.045))+n;if(z<.05)o.lerp(RUST,1-sstep(.90,1.04,d));
    d=el(x,y,z,.035,.335,.085,.092,.095,.058)+n;o.lerp(RUST,1-sstep(.90,1.04,d));
    d=el(x,y,z,0,.29,.2,.085,.115,.05)+n;o.lerp(RUST2,1-sstep(.86,1.06,d));
    if(z>.165&&y>.335)o.copy(RUST2).lerp(LGT,.25+.2*n).lerp(WHITE,sstep(.450,.485,y+n*.12));return o}
  const back=sstep(-.175,-.2,z+n*.06-(y-.42)*.25);if(y>.35)o.lerp(TAN,back*sstep(.355,.39,y+n*.06));
  // czubek głowy rudawy, policzki szaropłowe
  if(y>.455)o.lerp(CROWN,back*.8*sstep(.455,.49,y)*sstep(-.31,-.26,z));
  let e=el(ax,y,z,.036,.446,-.295,.026,.022,.034)+n;o.lerp(CHAR,(1-sstep(.55,1.35,e))*.95);
  e=el(ax,y,z,.036,.418,-.312,.022,.03,.04)+n;o.lerp(CHAR,(1-sstep(.4,1.15,e))*.55);
  if(z<-.27&&y>.42)o.lerp(GREY,(1-sstep(.010,.030,ax+n*.05))*.85);
  if(z<-.315)o.lerp(WHITE,sstep(-.315,-.342,z)*(1-.25*sstep(.012,.024,ax)));
  if(y<.405&&z<-.255)o.lerp(WHITE,.7*sstep(.412,.392,y)*sstep(-.262,-.3,z));
  if(ear)o.copy(CHAR).lerp(TAN,.35*sstep(.47,.5,y)+.25*(1-sstep(.062,.074,ax)));
  return o}
let cache;
export function dogGeometry(q=1){
  if(cache)return cache;const R=rng(42),M=MESH,p=M.p,N3=M.n;const c=new T.Color;
  // skóra pod włosem
  const kc=new Float32Array(M.v*3);for(let i=0;i<M.v;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];coat(x,y,z,c,EW[i]>.45);if(c.r>.7)c.lerp(PINK,.12);c.multiplyScalar(.78);if(z<-.352&&Math.abs(x)<.0135&&y>.416||Math.hypot(Math.abs(x)-.033,y-.449,z+.297)<.0155)c.copy(LIP);if(INM[i])c.set(INM[i]==2?'#4a1c1e':'#1c1513');kc.set([c.r,c.g,c.b],i*3)}
  const skin=new T.BufferGeometry;skin.setAttribute('position',new T.BufferAttribute(p.slice(),3));skin.setAttribute('normal',new T.BufferAttribute(N3,3));skin.setAttribute('color',new T.BufferAttribute(kc,3));skin.setAttribute('skinIndex',new T.Uint16BufferAttribute(M.j,4));skin.setAttribute('skinWeight',new T.BufferAttribute(M.w,4));skin.setIndex(new T.BufferAttribute(M.i,1));
  // włosy
  const cum=new Float64Array(M.t);let A=0;for(let f=0;f<M.t;f++){const[a,b,d]=[M.i[f*3]*3,M.i[f*3+1]*3,M.i[f*3+2]*3];const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2];let w=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);const y=p[a+1],z=p[a+2];if(z<-.2&&y>.36)w*=5.2;if(z>.175&&y>.33)w*=3.4;if(y<.1)w*=1.4;cum[f]=(A+=w)}
  const N=Math.round(140000*q),SMX=5,VN=8.4,pos=new Float32Array(((N*VN|0)+90000)*3),nor=new Float32Array(((N*VN|0)+90000)*3),clr=new Float32Array(((N*VN|0)+90000)*3),tan=new Float32Array(((N*VN|0)+90000)*3),dat=new Float32Array(((N*VN|0)+90000)*2),si=new Uint16Array(((N*VN|0)+90000)*4),sw=new Float32Array(((N*VN|0)+90000)*4),idx=new Uint32Array((N*6.4*3|0)+240000),root=new Float32Array(((N*VN|0)+90000)*3);let vi=0,ii=0,nh=0;
  const h1=(a,b,d,s)=>{const v=Math.sin(a*127.1+b*311.7+d*74.7+s*53.3)*43758.5453;return v-Math.floor(v)};
  const emit=(x,y,z,n,d,L,cu,wd,SEG,cr,cg,cb2,wl,ws,wv,wx,s0,s1)=>{const b0=vi;for(let t=0;t<=SEG;t++){const g=t/SEG,Q=L*g,dr=cu*Q*Q/L,wz=wv*Math.sin(g*5);const px=x+d[0]*Q+wx[0]*wz,py=y+d[1]*Q-dr+wx[1]*wz,pz=z+d[2]*Q+wx[2]*wz;let tx=d[0],ty=d[1]-2*cu*g,tz=d[2];const tl=Math.hypot(tx,ty,tz);const sh=lerp(s0,s1,Math.pow(g,.6)),ww=wd*(1-g*.8);
      for(const sd of t<SEG?[-1,1]:[0]){pos.set([px,py,pz],vi*3);nor.set([n[0]*.8+d[0]*.25,n[1]*.8+d[1]*.25+.1,n[2]*.8+d[2]*.25],vi*3);clr.set([cr*sh,cg*sh,cb2*sh],vi*3);tan.set([tx/tl,ty/tl,tz/tl],vi*3);dat.set([sd*ww,g],vi*2);root.set([x,y,z],vi*3);wl.forEach((w,k)=>{si[vi*4+k]=w[0];sw[vi*4+k]=w[1]/ws});vi++}}
    for(let t=0;t<SEG-1;t++){const b=b0+t*2;idx.set([b,b+1,b+3,b,b+3,b+2],ii);ii+=6}idx.set([b0+SEG*2-2,b0+SEG*2-1,b0+SEG*2],ii);ii+=3;nh++};
  // kosmyki ułożone ręcznie według zdjęć: grzywka nad oczami, nastroszony czubek, frędzle uszu
  const topY=(x,z)=>{let b=1e9,y=.48;for(let i=0;i<M.v;i++){if(EW[i]>.3||p[i*3+1]<.42)continue;const q=Math.hypot(p[i*3]-x,p[i*3+2]-z);if(q<b){b=q;y=p[i*3+1]}}return y};
  const locks=()=>{const HW=[[BI.head,1]],lock=(x,z,d,L,cu,cnt,sp,K,wd=.00036,y0)=>{const y=y0??topY(x,z),bend=(R()-.5)*.35;for(let i=0;i<cnt;i++){const ox=(R()-.5)*sp*2,oz=(R()-.5)*sp*2,q=[d[0]+(R()-.5)*.55,d[1]+(R()-.5)*.35,d[2]+(R()-.5)*.55],l=Math.hypot(...q),e=q.map(v=>v/l);const c1=K[R()*K.length|0],b=.86+R()*.24,LL=L*.62*(.72+.32*R());emit(x+ox,y-.002,z+oz,[e[0]*.4,.8,e[2]*.4],e,LL,cu*(.85+.3*R()),wd,5,c1.r*b,c1.g*b,c1.b*b,HW,1,bend*LL*.3+(R()-.5)*LL*.06,[.7,.2,.6],.70,1.14)}};
    const pale=[CREAM,CREAM,GREY,LGT,TAN],mid=[TAN,LGT,CREAM,SAB,SAB,CHAR],rust=[CROWN,LGT,CROWN,SAB,TAN,CREAM];
    // grzywka
    for(let i=0;i<24;i++){const u=(i+.5)/24*2-1,au=Math.abs(u),eye=au>.42,x=u*.041+(R()-.5)*.006,z=-.276+au*.016+R()*.010;lock(x,z,eye?[Math.sign(u)*(.75+R()*.4),.75+R()*.3,.05+R()*.35]:[u*.9+(R()-.5)*.35,.70+R()*.35,-.45-R()*.3],eye?.024+R()*.014:.028+R()*.018,eye?.7+R()*.3:.95+R()*.4,22,.0055,R()<.7?pale:mid)}
    // kilka wyraźnych, długich pasm opadających na oczy i nasadę nosa
    for(let i=0;i<5;i++){const u=i/4*2-1;lock(u*.015+(R()-.5)*.005,-.272+Math.abs(u)*.012,[u*.50+(R()-.5)*.3,.74,-.92],.058+R()*.018,.88+R()*.18,34,.0036,i%3?pale:[GREY,CREAM],.0004)}
    // brwi: jasne włosy odchylone na boki
    for(const s of[-1,1])for(let i=0;i<9;i++)lock(s*(.018+i*.0045),-.283+i*.0035,[s*(.55+R()*.4),.75,-.15+R()*.2],.026+R()*.012,.85,20,.005,pale);
    // czubek
    for(let i=0;i<70;i++){const x=(R()*2-1)*.052,z=-.262+R()*.062;lock(x,z,[x*9+(R()-.5)*.7,.75+R()*.4,.05+R()*.75],.024+R()*.026,.25+R()*.35,20,.007,R()<.55?rust:mid)}
    // nasada uszu
    for(const s of[-1,1])for(let i=0;i<16;i++)lock(s*(.050+R()*.014),-.262+R()*.05,[s*(.45+R()*.5),.35+R()*.5,(R()-.35)*.8],.024+R()*.018,.95,22,.007,R()<.6?rust:mid)};
  for(let s=0;s<N;s++){if(vi>(N*VN|0)-12)break;const r=R()*A;let a=0,b=M.t-1;while(a<b){const m=a+b>>1;cum[m]<r?a=m+1:b=m}let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const I=[M.i[a*3],M.i[a*3+1],M.i[a*3+2]],B=[1-u-v,u,v];const at=(X,k)=>B[0]*X[I[0]*3+k]+B[1]*X[I[1]*3+k]+B[2]*X[I[2]*3+k];
    const at1=X=>B[0]*X[I[0]]+B[1]*X[I[1]]+B[2]*X[I[2]],wisp=s>N*.976;const x=at(p,0),y=at(p,1),z=at(p,2),ax=Math.abs(x),sx=Math.sign(x)||1;let nx=at(N3,0),ny=at(N3,1),nz=at(N3,2),l=Math.hypot(nx,ny,nz)||1;const n=[nx/l,ny/l,nz/l];
    const tail=z>.172&&y>.33,head=!tail&&z<-.185&&y>.365,ear=head&&at1(EW)>.45,leg=!head&&!tail&&y<.155;const ed=Math.hypot(ax-.033,y-.449,z+.3);
    if(ed<.0125||Math.hypot(x*.8,y-.427,z+.370)<.0098||at1(INM)>.35)continue;
    let L=.024,d,cu=.3,wd=.00052,jt=.34,SEG=head?4:3;
    const q=R();
    if(tail){const t=sstep(.35,.50,y),bk=clamp(n[2]);L=lerp(.016,.072,t*t)+bk*lerp(.02,.03,t)*(.5+.5*q);d=[n[0]*.7,.5+n[1]*.35-bk*.5*(1-t),n[2]*.75+(.10-.35*t)];cu=.25;wd=.00055;jt=.32}
    else if(ear){const top=sstep(.468,.492,y);L=lerp(.009,.024,top)+.010*q*q;d=[sx*(.10+.25*top),lerp(-.97,-.45,top),lerp(-.05,.22,top)];cu=.45;jt=.22;wd=.00036}
    else if(head){wd=.00035;jt=.34;
      if(ed<.0195){L=.004;d=[sx*.5+n[0]*.4,(y-.449)*26,.35];cu=.1}
      else if(z<-.335){L=.009+q*.009;d=[sx*.75,.12,.68];cu=.3;if(y<.424){L=.015+q*.016;d=[sx*.95,-.18,.50];cu=.4;jt=.5}if(y<.405){L=.006+q*.008;d=[sx*.25,-.12,.98]}}
      else if(z<-.252&&y>.46){if(ax<.010){L=.014+.012*q;d=[sx*.6,.5,.45];cu=.5}else{L=.018+.022*q;d=[sx*(.45+.5*q),.55,.55];L*=ax>.018?.8:1;cu=.6;jt=.6}}
      else if(z<-.272){if(y>.44){L=.012+.007*q;d=[sx*.65,.14,.7];cu=.35}else if(y>.42){L=.020+q*.016;d=[sx*.85,-.22,.62];cu=.45;jt=.5}else{L=.020+q*.018;d=[sx*.34,-.45,.85];cu=.4;jt=.35}}
      else if(y>.462){L=.018+.030*q*q;d=[sx*(.25+.6*sstep(.02,.055,ax)),.55+.5*(q>.62),.55];cu=.55;jt=.75}
      else{L=.026+q*.022;d=[sx*.30,-.62,.72];cu=.3;jt=.36}}
    else if(leg){const f=clamp(n[2]);L=y<.03?.015:lerp(.020,.042,sstep(.03,.14,y))+f*.018*q;d=y<.03?[n[0]*.5,-.55,-.35+n[2]*.4]:[n[0]*.4,-.92,.25+n[2]*.35];cu=.3;jt=.62}
    else{L=.034+q*.022;const un=y<.21;d=[n[0]*.22,-.5-.5*(un?1:sstep(.32,.24,y)),.62];if(un)L=.040+q*.022;if(z<-.12){L=.034+q*.016;d=[n[0]*.3,-.9,.12]}if(z>.12&&y<.30){L=.036+q*.018;d=[n[0]*.35,-.95,.18]}if(y>.325){L=.026+q*.010;d=[n[0]*.4,-.14,.9]}cu=.38;jt=.72;wd=.0005}
    // pojedyncze długie, jasne włosy nad oczami, na czubku i przy uszach
    if(wisp){const w=R();if(head&&!ear&&y>.455&&z>-.305){if(z<-.262&&ax>.008){L=.030+.020*w;d=[sx*(.5+.5*R()),.85,-.25+.4*R()];cu=.9}else{L=.034+.026*w;d=[sx*(R()-.25)*.9,.95,.35*(R()-.2)];cu=.45}wd=.00042;jt=.5}}
    // włosy zbierają się w kosmyki: wspólny kierunek dla komórki + drobne odchylenie
    const cs=head?.0075:.0165,ca=Math.floor(x/cs+.5),cb=Math.floor(y/cs+.5),cc=Math.floor(z/cs+.5);for(let k=0;k<3;k++)d[k]=d[k]*.9+n[k]*(tail?.35:ear?.25:head?.75:.80)+(h1(ca,cb,cc,k)-.5)*jt*.55+(R()-.5)*jt*1.5;l=Math.hypot(...d);d=d.map(q=>q/l);const dn=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(dn<(ear?.1:.38)){d=d.map((q,i)=>q+n[i]*((ear?.12:.42)-dn));l=Math.hypot(...d);d=d.map(q=>q/l)}
    cu*=ear?1:.6;if(!head&&!tail&&(Math.abs((y-.285)*.648-(z+.150)*.762)<.019&&y>.17||Math.abs((y-.255)*.05-(z+.03))<.019&&y>.15||Math.abs((y-.36)*.751-(z+.178)*.661)<.010))L*=.32;L*=(.80+.10*h1(ca,cb,cc,7)+R()*.34)*(tail?.74:ear?.72:head?(y<.458?lerp(.44,z<-.332?.34:.20,sstep(-.222,-.268,z)):.60):leg?(y<.03?.76:.64):.72);coat(x,y,z,c,ear);if(!head&&!tail&&c.r<.62){const m=R();c.lerp(m<.35?DRK:m<.6?LGT:c,.45)}const ph=head&&!wisp?photo(x+d[0]*L*.35,y+d[1]*L*.35,z+d[2]*L*.35,n[0],ear,R()):null;if(ph){const k0=c.clone();c.setRGB(ph[0],ph[1],ph[2],T.SRGBColorSpace);const wh=Math.max(sstep(-.322,-.345,z+n[0]*n[0]*.014)*sstep(.440,.428,y),sstep(.392,.378,y)*sstep(-.262,-.285,z)*.55);if(wh>0)c.lerp(WHITE,wh*(.72+.25*R()));if(ear){const e=sstep(.492,.468,y);c.lerp(R()<.72?CHAR:SAB,e*(.50+.35*R()));if(R()<.10)c.lerp(CREAM,.6)}else if(z<-.262&&y<.462&&y>.385&&ed<.043&&R()<.75)c.lerp(CHAR,.62*(1-sstep(.022,.043,ed)));if(!ear&&z<-.255&&z>-.335&&y<.437&&R()<.55)c.lerp(R()<.5?CREAM:LGT,.55);if(!ear&&y<.45&&Math.abs(x)>.040&&z>-.30&&R()<.4)c.lerp(LGT,.55);const cw=ear?0:sstep(.13,.19,(z+.374)+(y-.427));if(cw>0)c.lerp(R()<.55?CROWN:R()<.6?TAN:CREAM,cw*.75)}if(wisp&&head)c.copy(CREAM).lerp(TAN,R()*.5);let cr=c.r,cg=c.g,cb2=c.b;const mix=(K,t)=>{cr=lerp(cr,K.r,t);cg=lerp(cg,K.g,t);cb2=lerp(cb2,K.b,t)};if(ph||wisp){}else if(head&&c.r<.72){const r3=R();if(r3<(ear?.2:.30))mix(CREAM,.45+.5*R());else if(r3<.52)mix(CHAR,.45+.5*R());else if(r3<.64)mix(CROWN,.6)}else if(head&&z<-.27&&R()<.3)mix(R()<.5?CHAR:TAN,.25+.35*R());const br=.84+R()*.26+(h1(ca,cb,cc,5)-.5)*.05;cr*=br;cg*=br;cb2*=br;
    if(head&&!ear&&y<.458&&z<-.24)wd=.00046;const wv=(R()-.5)*L*(head?.42:.40),wx=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]];
    // wagi szkieletu z trzech wierzchołków trójkąta
    const W=new Map;for(let k=0;k<3;k++)for(let m=0;m<4;m++){const w=M.w[I[k]*4+m]*B[k];if(w>.004)W.set(M.j[I[k]*4+m],(W.get(M.j[I[k]*4+m])||0)+w)}const wl=[...W].sort((a,b)=>b[1]-a[1]).slice(0,4),ws=wl.reduce((a,b)=>a+b[1],0);
emit(x,y,z,n,d,L,cu,wd,SEG,cr,cg,cb2,wl,ws,wv,wx,ph?.80:head?.66:.84,ph?1.16:1.10)}
  locks();
  const g=new T.BufferGeometry;const S=(k,a,n)=>g.setAttribute(k,new T.BufferAttribute(a.slice(0,vi*n),n));S('position',pos,3);S('normal',nor,3);S('color',clr,3);S('aT',tan,3);S('aD',dat,2);S('skinIndex',si,4);S('skinWeight',sw,4);g.setIndex(new T.BufferAttribute(idx.slice(0,ii),1));
  // szelki i obroża: opaska dopasowana do obwodu ciała
  const band=(b,c0,nrm,w,off,k,bone)=>{const nv=new T.Vector3(...nrm).normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3().crossVectors(nv,u).normalize(),n=56,rad=new Float32Array(n);for(let i=0;i<M.v;i++){const a=p[i*3]-c0[0],e=p[i*3+1]-c0[1],f=p[i*3+2]-c0[2];if(Math.abs(a*nv.x+e*nv.y+f*nv.z)>.014)continue;const U=a*u.x+e*u.y+f*u.z,V=a*v.x+e*v.y+f*v.z,r=Math.hypot(U,V);if(r>.15)continue;const k=Math.round((Math.atan2(V,U)/6.2832+1)*n)%n;for(let j=-3;j<=3;j++){const q=(k+j+n)%n;rad[q]=Math.max(rad[q],r-Math.abs(j)*.0006)}}
    for(let it=0;it<3;it++){const o=rad.slice();for(let i=0;i<n;i++)rad[i]=(o[(i+n-1)%n]+2*o[i]+o[(i+1)%n])/4}
    const pt=(i,s,o)=>{i=(i+n)%n;const a=i/n*6.2832,r=rad[i]+off+o;return[c0[0]+(u.x*Math.cos(a)+v.x*Math.sin(a))*r+nv.x*w*s,c0[1]+(u.y*Math.cos(a)+v.y*Math.sin(a))*r+nv.y*w*s,c0[2]+(u.z*Math.cos(a)+v.z*Math.sin(a))*r+nv.z*w*s]};
    const K=col(k),K2=col(k).multiplyScalar(.72);for(let i=0;i<n;i++){b.quad(pt(i,-.5,.002),pt(i+1,-.5,.002),pt(i+1,-.36,.0026),pt(i,-.36,.0026),K2,0,bone);b.quad(pt(i,-.36,.0026),pt(i+1,-.36,.0026),pt(i+1,.36,.0026),pt(i,.36,.0026),K,0,bone);b.quad(pt(i,.36,.0026),pt(i+1,.36,.0026),pt(i+1,.5,.002),pt(i,.5,.002),K2,0,bone);b.quad(pt(i,.5,.002),pt(i+1,.5,.002),pt(i+1,.5,-.008),pt(i,.5,-.008),K2,0,bone);b.quad(pt(i+1,-.5,.002),pt(i,-.5,.002),pt(i,-.5,-.008),pt(i+1,-.5,-.008),K2,0,bone)}return pt};
  const gear=new Bag,BL='#1a63c4',ch=BI.chest;const f1=band(gear,[0,.285,-.150],[0,.85,-1],.027,.0085,BL,ch),f2=band(gear,[0,.255,-.03],[0,.05,-1],.027,.0085,BL,ch);
  const top=f=>{let b=null;for(let i=0;i<56;i++){const q=f(i,0,.003);if(!b||q[1]>b[1])b=q}return b},A1=top(f1),A2=top(f2);for(let i=0;i<4;i++){const e=(t)=>[lerp(A1[1],A2[1],t)-Math.sin(t*3.14)*.004,lerp(A1[2],A2[2],t)],[y0,z0]=e(i/4),[y1,z1]=e((i+1)/4);gear.quad([-.01,y0,z0],[-.01,y1,z1],[.01,y1,z1],[.01,y0,z0],col(BL),0,ch);gear.quad([.01,y0,z0],[.01,y1,z1],[-.01,y1,z1],[-.01,y0,z0],col(BL),0,ch)}
  gear.add(new T.TorusGeometry(.0105,.0019,8,18),col('#c9ccd0'),M4(0,A2[1]+.006,A2[2]+.012,1.1),ch);gear.box(.012,.0018,.028,.004,lerp(A1[1],A2[1],.4)+.0016,lerp(A1[2],A2[2],.4),'#c4232c',.1,ch);gear.box(.005,.02,.023,-.097,.27,-.03,'#15171a',0,ch);
  band(gear,[0,.36,-.178],[0,.75,-.66],.012,.007,'#38302c',BI.neck);
  for(const n of['fl3','fr3','hl3','hr3']){let zz=1,X=0,k=0;for(let i=0;i<M.v;i++)if(M.j[i*4]==BI[n]&&p[i*3+1]<.02){zz=Math.min(zz,p[i*3+2]);X+=p[i*3];k++}X/=k||1;for(let i=-1;i<3;i++)gear.add(new T.ConeGeometry(.0018,.007,6),col('#3a3532'),M4(X-.007+i*.0125,.009,zz+.001,-1.95),BI[n])}
  // język z rowkiem i dolne zęby
  {const NT=14,NA=10,P=(t,a)=>{const z=lerp(-.300,-.3475,t),w=.0125*Math.sqrt(Math.max(0,1-Math.pow(t,5)))*lerp(1.08,.98,t),y=lerp(.392,.4060,t)+.0025*Math.sin(t*3.1);return[a*w,y+.0022*(1-a*a)-.0020*Math.exp(-a*a*40),z]};for(let i=0;i<NT;i++)for(let k=0;k<NA;k++){const q=(i,k)=>P(i/NT,k/NA*2-1),c=k==4||k==5?col('#c9606c'):col('#e07f8a');gear.quad(q(i,k),q(i,k+1),q(i+1,k+1),q(i+1,k),c,0,BI.jaw);gear.quad(q(i,k+1),q(i,k),q(i+1,k),q(i+1,k+1),c,0,BI.jaw)}
   for(let k=-4;k<=4;k++){const a=k/4,big=Math.abs(k)==4,X=Math.sin(a*1.15)*.0120,Z=-.3480+(1-Math.cos(a*1.15))*.016;gear.add(big?new T.ConeGeometry(.0018,.0060,8):new T.SphereGeometry(1,8,6),col('#efe8d6'),big?M4(X,.4058,Z):M4(X,.4040,Z,0,0,0,.0014,.0020,.0010),BI.jaw)}}
  const gloss=new Bag;gear.add(new T.SphereGeometry(1,28,22),0,M4(0,.4265,-.3662,.25,0,0,.0146,.0108,.0096),BI.head,(x,y,z)=>Math.hypot((Math.abs(x)-.0078)*.75,y-.4240)<.0036?col('#010101'):col('#2a2624').multiplyScalar(.8+.5*Math.abs(Math.sin(x*1900)*Math.sin(y*1900))));
  // oczy: głębokość odczytana z siatki w miejscu powieki
  for(const s of[-1,1]){let zb=1;for(let i=0;i<M.v;i++)if(Math.hypot(p[i*3]-s*.0335,p[i*3+1]-.449)<.009&&p[i*3+2]<-.24)zb=Math.min(zb,p[i*3+2]);const ex=s*.0325,ey=.449,ez=zb+.0085;const ax=new T.Vector3(s*.36,.02,-.93).normalize();
    gloss.add(new T.SphereGeometry(.0104,30,22),0,M4(ex,ey,ez),BI.head,(x,y,z)=>{const q=Math.acos(clamp(((x-ex)*ax.x+(y-ey)*ax.y+(z-ez)*ax.z)/.0104,-1,1));return q<.42?col('#030202'):q<.86?col('#3a1c0a').lerp(col('#8a4e1e'),sstep(.42,.8,q)).multiplyScalar(y<ey?1.15:.7):q<.95?col('#120a06'):col('#4a3c34')});
    gloss.add(new T.SphereGeometry(.00165,10,8),col('#ffffff').multiplyScalar(1.6),M4(ex+ax.x*.0098-.0028,ey+.0040,ez-.0090),BI.head);const lid=new T.SphereGeometry(.0114,24,10,0,6.2832,0,1.12);gloss.add(lid,col('#0c0a09'),new T.Matrix4().makeTranslation(ex,ey,ez).multiply(new T.Matrix4().makeRotationX(-.12)),BI.head);const lo=new T.SphereGeometry(.0111,24,8,0,6.2832,2.2,.95);gloss.add(lo,col('#0c0a09'),M4(ex,ey,ez,.12),BI.head)}
  return cache={skin:reshape(skin),fur:reshape(g),gear:reshape(gear.geo(true)),gloss:reshape(gloss.geo(true)),root:root.subarray(0,vi*3),n:nh}}
// materiał włosa: wstążka zawsze zwrócona do kamery + połysk wzdłuż włosa
export function furMat(thin=1){const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aT;attribute vec2 aD;varying vec3 vT;varying float vG;\n'+s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
   vec3 tg=aT;
   #ifdef USE_SKINNING
   tg=(skinMatrix*vec4(aT,0.)).xyz; // skinMatrix jest tu już sprowadzona do układu psa
   #endif
   vec3 cv=(vec4(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz,0.)*modelMatrix).xyz; float cd=length(cv);
   transformed+=normalize(cross(tg,cv)+1e-6)*sign(aD.x)*max(abs(aD.x)*${thin.toFixed(2)},cd*.00026); vT=normalize((modelViewMatrix*vec4(tg,0.)).xyz); vG=aD.y;`);
   s.fragmentShader='varying vec3 vT;varying float vG;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   {vec3 Tn=normalize(vT),V=normalize(vViewPosition),L=directionalLights[0].direction,H=normalize(L+V);float th=dot(Tn,H),tl=dot(Tn,L);float lit=clamp(length(reflectedLight.directDiffuse)*1.6/(length(diffuseColor.rgb)+.05),0.,1.);
    reflectedLight.directSpecular+=directionalLights[0].color*(pow(sqrt(max(0.,1.-th*th)),90.)*.006+pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),24.)*.022*diffuseColor.rgb)*vG*(.25+lit);
    reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*pow(clamp(dot(-V,L),0.,1.),3.)*.34*vG;}
   #endif`)};m.customProgramCacheKey=()=>'fur'+thin;return m}
const EAR=0;
export class Dog{
  constructor(q){const{skin,fur,gear,gloss}=dogGeometry(q);this.b=[];BS.forEach(([n,p,x,y,z],i)=>{const b=new T.Bone;b.name=n;const q=p<0?[0,0,0]:BS[p].slice(2);b.position.set(x-q[0],y-q[1],z-q[2]);b.userData.p=b.position.clone();if(p>=0)this.b[p].add(b);this.b[i]=b;this[n]=b});
    this.g=new T.Group;this.g.add(this.b[0]);this.g.updateMatrixWorld(true);const sk=new T.Skeleton(this.b);const mk=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.bind(sk,new T.Matrix4);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;this.g.add(s);return s};
    this.skin=mk(skin,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,shadowSide:T.DoubleSide}));this.fur=mk(fur,furMat());this.fur.castShadow=false;this.gear=mk(gear,new T.MeshStandardMaterial({vertexColors:true,roughness:.55}));this.gloss=mk(gloss,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:.6,clearcoatRoughness:.03,envMapIntensity:.45}));this.ph=0;this.t=0}
  // w pierwszej osobie ciało tylko rzuca cień
  ghost(on){this.fur.visible=this.gear.visible=this.gloss.visible=!on;this.skin.material.colorWrite=this.skin.material.depthWrite=!on}
  // speed m/s, stan: crouch, air, mood
  pose(dt,o={}){this.t+=dt;const t=this.t,v=o.speed||0,run=sstep(3.6,6.5,v),mv=clamp(v/1.2);this.ph+=dt*(v>.1?lerp(5+v*2.6,15.5,run):0);const ph=this.ph,cr=o.crouch||0,pant=o.pant??.3;
    for(const b of this.b)b.rotation.set(0,0,0),b.position.copy(b.userData.p);
    const A=lerp(.42,.95,run)*mv;const leg=(n,p,front)=>{const s=Math.sin(ph+p),c=Math.cos(ph+p);const air=o.air?1:0;this[n+'1'].rotation.x=(s*A)*(1-air)+air*(front?.95:-.95)+(front?-.05:0)-cr*(front?.75:-.6);const bend=Math.max(0,c)*lerp(.75,1.25,run)*mv;this[n+'2'].rotation.x=front?-bend*(1-air)-air*.35+cr*1.25:bend*.75*(1-air)-cr*1.1;this[n+'3'].rotation.x=front?-bend*.5-cr*.5:-bend*.7*(1-air)+cr*.55};
    // chód: ukos; galop: przód razem, tył razem
    const L=(a,b)=>lerp(a,b,run);leg('fl',L(0,.35),1);leg('fr',L(Math.PI,0),1);leg('hr',L(0,Math.PI*.95),0);leg('hl',L(Math.PI,Math.PI*1.15),0);
    const bob=run*Math.sin(ph*1+.6)*.028+(1-run)*mv*Math.abs(Math.sin(ph))*.006;this.root.position.y=bob-cr*.075;this.root.rotation.x=run*Math.sin(ph)*.10+(o.pitch||0);this.spine.rotation.x=run*Math.cos(ph)*.16;this.pelvis.rotation.x=-run*Math.cos(ph)*.12;this.chest.rotation.x=0;
    this.bp=(this.bp||0)+dt*lerp(1.8,6.5,pant);const br=Math.sin(this.bp)*.005;this.chest.scale.set(1+br,1+br,1);
    this.neck.rotation.x=(o.nod||0)*.5+run*.12-Math.sin(ph)*run*.06+(1-mv)*Math.sin(t*1.3)*.02;this.head.rotation.set((o.nod||0)*.5+Math.sin(t*1.3+1)*.02,(o.look||0),(o.tilt||0));this.neck.rotation.y=(o.look||0)*.4;
    this.jaw.rotation.x=-(o.jaw??(lerp(.17,.02,clamp(o.fear||0))+pant*.06*(1+Math.sin(this.bp))));const w=o.wag??1;for(const[n,k]of[['t1',.28],['t2',.3],['t3',.22]]){this[n].rotation.z=Math.sin(t*11-(n=='t2'?.6:n=='t3'?1.2:0))*k*w;this[n].rotation.x=(n=='t1'?.1:n=='t2'?-.38:-.5)-run*.2+(o.fear||0)*1.1}
    const f=run*Math.sin(ph*1+2)*.35;const hp=(1-(o.fear||0))*.16;this.earL.rotation.z=EAR-f-hp+(o.fear||0)*.3;this.earR.rotation.z=-EAR+f+hp-(o.fear||0)*.3}
}
// Pierwsza osoba: prawdziwa kufa i przednie łapy wycięte z tego samego modelu
// kufa widziana oczami Texasa: biały przód, jasna strzałka, szaropłowe boki
function snout(sm,fm){const R=rng(9),W=(t,a)=>{const w=lerp(.0165,.050,Math.pow(t,.8)),h=lerp(.016,.040,t),z=lerp(-.181,-.045,t),y=lerp(-.1205,-.098,sstep(0,1,t));return[Math.sin(a)*w,y-(1-Math.cos(a))*h,z]};
  const tone=(t,a,k)=>{const x=Math.abs(a);k.copy(WHITE).lerp(GREY,.35*sstep(.1,.4,t));const m=sstep(.14,.42,t+x*.12)*sstep(.12,.45,x);if(m>0)k.lerp(R()<.38?CHAR:R()<.6?TAN:R()<.5?LGT:CREAM,m*.85);return k};
  const g=new Bag,k=new T.Color,NT=24,NA=20,C=(i,j)=>{const x=Math.abs(-1.5+3*j/NA),t=i/16;return new T.Color().copy(WHITE).lerp(TAN,sstep(.25,.6,t)*sstep(.2,.6,x)).multiplyScalar(.5)};for(let i=0;i<NT;i++)for(let j=0;j<NA;j++){const A=j=>-1.5+3*j/NA,q=(i,j)=>W(i/16,A(j));g.quad(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j),[C(i,j),C(i,j+1),C(i+1,j+1),C(i+1,j)]);g.quad(q(i,j+1),q(i,j),q(i+1,j),q(i+1,j+1),[C(i,j+1),C(i,j),C(i+1,j),C(i+1,j+1)])}
  const N=20000,S=3,P=[],Nn=[],Cc=[],Ta=[],D=[],I=[];let v=0;for(let n=0;n<N;n++){const t=Math.pow(R(),.8)*1.47+.005,a=(R()*2-1)*1.4,p=W(t,a),sx=Math.sign(a),x=Math.abs(a),nr=[Math.sin(a)*.9,Math.cos(a),0];if(t<.05&&x<.9&&R()<.7)continue;const L=lerp(.004,.0065,sstep(0,.45,t))*(.6+.8*R()*R())*(1+.7*sstep(.5,1.2,x));let d=[sx*(.15+.55*sstep(.02,.5,x))+(R()-.5)*.6+nr[0]*.35,.22+nr[1]*.14+(R()-.5)*.4,.80+(R()-.5)*.2];const l=Math.hypot(...d);d=d.map(q=>q/l);tone(t,a,k);const br=.86+R()*.24,b0=v;
    for(let i=0;i<=S;i++){const e=i/S,Q=L*e,sh=lerp(.55,1.08,Math.pow(e,.6))*br;for(const sd of i<S?[-1,1]:[0]){P.push(p[0]+d[0]*Q,p[1]+d[1]*Q-.45*Q*Q/L,p[2]+d[2]*Q);Nn.push(nr[0]*.8+d[0]*.2,nr[1]*.9+.1,d[2]*.25);Cc.push(k.r*sh,k.g*sh,k.b*sh);Ta.push(d[0],d[1]-.9*e,d[2]);D.push(sd*.00042*(1-e*.8),e);v++}}
    for(let i=0;i<S-1;i++){const b=b0+i*2;I.push(b,b+1,b+3,b,b+3,b+2)}I.push(b0+S*2-2,b0+S*2-1,b0+S*2)}
  const f=new T.BufferGeometry,F=(n,a,c)=>f.setAttribute(n,new T.Float32BufferAttribute(a,c));F('position',P,3);F('normal',Nn,3);F('color',Cc,3);F('aT',Ta,3);F('aD',D,2);f.setIndex(I);return[new T.Mesh(g.geo(),sm),new T.Mesh(f,fm)]}
export function firstPerson(){const nm=new T.MeshStandardMaterial({vertexColors:true,roughness:.42});const O=[0,.60,-.2],sq=y=>Math.max(0,y-.452)*.9;const{skin,fur,gear,root}=dogGeometry();const cut=(g,ok,off,rt)=>{const ix=g.index?g.index.array:null,n=ix?ix.length:g.attributes.position.count,map=new Map,id=[],P=new T.BufferAttribute(g.userData.o,3),keep=['position','normal','color','aT','aD'].filter(k=>g.attributes[k]),out=Object.fromEntries(keep.map(k=>[k,[]]));for(let i=0;i<n;i+=3){const t=[0,1,2].map(j=>ix?ix[i+j]:i+j);if(!t.every(v=>rt?ok(rt[v*3],rt[v*3+1],rt[v*3+2]):ok(P.getX(v),P.getY(v),P.getZ(v))))continue;for(const v of t){if(!map.has(v)){map.set(v,map.size);for(const k of keep){const a=g.attributes[k],e=a.itemSize;for(let c=0;c<e;c++)out[k].push(a.array[v*e+c]-(k=='position'?off[c]+(c==1&&off===O?sq(rt?rt[v*3+1]:P.getY(v)):0):0))}}id.push(map.get(v))}}const o=new T.BufferGeometry;for(const k of keep)o.setAttribute(k,new T.Float32BufferAttribute(out[k],g.attributes[k].itemSize));o.setIndex(id);return o};
  const fm=furMat(.6),sm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),gm=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.2,clearcoat:1,clearcoatRoughness:.05});const grp=new T.Group,muz=new T.Group,up=new T.Group,jaw=new T.Group;
  const low=()=>(x,y,z)=>z<-.285&&y>.36&&y<=.402&&Math.abs(x)<.036;const both=(h,ok)=>h.add(new T.Mesh(cut(skin,(x,y,z)=>z<-.300&&Math.abs(x)<.040&&Math.abs(x)<.06&&y<=.402&&z<-.285,O),sm),new T.Mesh(cut(fur,ok(),O,root),fm));up.add(...snout(sm,fm));up.add(new T.Mesh(cut(gear,(x,y,z)=>z<-.352&&y>.41,O),nm));both(jaw,low);
  // zęby
  const tb=new Bag;for(let i=-3;i<=3;i++){const big=Math.abs(i)==3;tb.add(new T.ConeGeometry(big?.0032:.0019,big?.012:.005,5),col('#f6f1e2'),M4(i*.0044,-.158-(big?.004:0),-.163+Math.abs(i)*.0045,Math.PI))}const teeth=new T.Mesh(tb.geo(),gm);teeth.visible=false;up.add(teeth);muz.add(up,jaw);
  const paw=s=>{const g=new T.Group,ok=(x,y,z)=>x*s>.03&&z<-.1&&y<.19,of=[s*.06,.228,-.158];g.add(new T.Mesh(cut(skin,ok,of),sm),new T.Mesh(cut(fur,ok,of,root),fm));return g};const pl=paw(-1),pr=paw(1);grp.add(muz,pl,pr);grp.traverse(o=>{o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false});return{grp,muz,up,jaw,teeth,pl,pr}}
