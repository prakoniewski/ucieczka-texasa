// Atlas elewacji i ogrodzeń rysowany w kodzie; nawierzchnie są w tex/ (fotografie)
import * as T from 'three';
import {canvas,tex,rng} from './util.js';
const R=rng(11);
const wrap=(g,s,x,y,r,f)=>{for(const dx of[0,-s,s])for(const dy of[0,-s,s])if(x+dx>-r&&x+dx<s+r&&y+dy>-r&&y+dy<s+r){g.save();g.translate(x+dx,y+dy);f(g);g.restore()}};
const pick=a=>a[R()*a.length|0];
// Atlas elewacji 8×8 kafli; druga tekstura mówi, które piksele barwić kolorem budynku
export const TL={plain:0,win:1,win2:2,win3:3,door:4,winG:5,plainG:6,block:7,blockB:8,blockG:9,garage:10,garageP:11,shop0:12,brick:24,brickW:25,brickG:26,gothic:27,office:28,officeG:29,indus:30,indusW:31,ospD:32,dark:33,shopP:34,churchW:35,balc:36};
export const SHOPS=['SKLEP','APTEKA','PIEKARNIA','KEBAB','FRYZJER','KWIATY','BANK','ZOOLOGICZNY','OPTYK','LODY','KSIĘGARNIA','OBUWIE'];
export function facadeAtlas(photo,quality){
  // c: kolor, m: co barwić, e: wysokość (R) i szorstkość (G), z których powstaje mapa normalnych
  const Z=256,SZ=quality?4096:2048,K=SZ/2048,[c,g]=canvas(SZ),[m,q]=canvas(2048),[ec,e]=canvas(2048),WIN={};let cur=0;q.fillStyle='#fff';q.fillRect(0,0,2048,2048);e.fillStyle='rgb(128,235,0)';e.fillRect(0,0,2048,2048);g.scale(K,K);const HR=(x,y,w,h,he,ro)=>{e.fillStyle=`rgb(${he},${ro*255|0},0)`;e.fillRect(x,y,w,h)};
  const tile=(i,f)=>{cur=i;const x=(i%8)*Z,y=(i>>3)*Z;for(const k of[g,q,e]){k.save();k.beginPath();k.rect(x,y,Z,Z);k.clip();k.translate(x,y)}f();g.restore();q.restore();e.restore()};
  const nt=(x,y,w,h)=>{q.fillStyle='#000';q.fillRect(x,y,w,h)};
  const rect=(x,y,w,h,k,raw=1)=>{g.fillStyle=k;g.fillRect(x,y,w,h);if(raw){nt(x,y,w,h);HR(x,y,w,h,158,.6)}};
  const plaster=(b=236)=>{g.fillStyle=`rgb(${b},${b},${b})`;g.fillRect(0,0,Z,Z);for(let i=0;i<2600;i++){const v=R()*255|0;g.fillStyle=`rgba(${v},${v},${v},.05)`;g.fillRect(R()*Z,R()*Z,3,3)}for(let i=0;i<7;i++){const x=R()*Z;const k=g.createLinearGradient(0,0,0,Z);k.addColorStop(0,'rgba(60,50,40,.10)');k.addColorStop(1,'rgba(60,50,40,0)');g.fillStyle=k;g.fillRect(x,0,3+R()*14,Z)}};
  const plinth=(h=42,k='#77726b')=>{rect(0,Z-h,Z,h,k);for(let i=0;i<500;i++){g.fillStyle=`rgba(${R()*90|0},${R()*80|0},${R()*70|0},.2)`;g.fillRect(R()*Z,Z-h+R()*h,4,3)}g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,Z-h,Z,3)};
  const glass=(x,y,w,h,cur=1)=>{HR(x,y,w,h,70,.07);const k=g.createLinearGradient(x,y,x,y+h);k.addColorStop(0,'#1a2329');k.addColorStop(.5,'#11181d');k.addColorStop(1,'#1d2529');g.fillStyle=k;g.fillRect(x,y,w,h);nt(x,y,w,h);if(cur){g.fillStyle='rgba(200,196,184,.42)';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.3,y);g.quadraticCurveTo(x+w*.26,y+h*.6,x,y+h);g.fill();g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w*.7,y);g.quadraticCurveTo(x+w*.74,y+h*.6,x+w,y+h);g.fill()}};
  const win=(x,y,w,h,fr='#f1efe9',n=2,o={})=>{WIN[cur]=[x,y,w,h,n,fr=='#6b4427'?fr:0];if(o.trim)rect(x-13,y-13,w+26,h+24,o.trim);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-5,y-3,w+12,h+12);rect(x-6,y-6,w+12,h+12,fr);const s=(w-(n-1)*7)/n;for(let i=0;i<n;i++)glass(x+i*(s+7),y,s,h,o.cur??1);if(o.cross){rect(x,y+h*.32,w,6,fr)}rect(x-12,y+h+6,w+24,8,'#c9c4ba');g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-12,y+h+14,w+24,5);if(o.fl){for(let i=0;i<34;i++){g.fillStyle=pick(['#d8324a','#f06a8a','#3e6b2a','#4f8236','#f3e2e6']);g.beginPath();g.arc(x+R()*w,y+h-4-R()*16,5+R()*4,0,7);g.fill()}rect(x-2,y+h-2,w+4,10,'#7a4a2c')}};
  const brick=()=>{g.drawImage(photo,0,9*1024,1024,1024,0,0,Z,Z);nt(0,0,Z,Z);e.fillStyle='rgb(150,225,0)';e.fillRect(0,0,Z,Z);for(let r=0;r<32;r++)HR(0,r*8,Z,1,110,.95)};
  tile(TL.plain,()=>plaster());
  tile(TL.win,()=>{plaster();win(68,62,120,128)});
  tile(TL.win2,()=>{plaster();win(80,58,96,134,'#6b4427',2,{cross:1,trim:'#efe8d8'})});
  tile(TL.win3,()=>{plaster();win(50,70,156,112,'#f4f2ec',3,{fl:1})});
  tile(TL.door,()=>{plaster();plinth();rect(80,52,96,204,'#e9e2d2');rect(88,60,80,196,'#6a3b22');rect(98,72,26,66,'#8fb0c2');rect(132,72,26,66,'#8fb0c2');rect(98,152,60,84,'#57301b');rect(150,150,8,16,'#d8c06a');rect(58,34,140,14,'#8f3b28')});
  tile(TL.winG,()=>{plaster();plinth();win(68,54,120,122,'#f4f2ec',2,{fl:0})});
  tile(TL.plainG,()=>{plaster();plinth()});
  const panel=()=>{plaster(206);g.strokeStyle='rgba(40,40,40,.4)';g.lineWidth=4;g.strokeRect(0,0,Z,Z)};
  tile(TL.block,()=>{panel();win(60,70,136,116)});
  tile(TL.blockB,()=>{panel();win(28,46,90,190,'#f4f2ec',1);rect(18,150,220,96,'#c7cbc4');g.strokeStyle='#7d847c';g.lineWidth=4;for(let i=0;i<12;i++)g.strokeRect(20+i*18.5,152,16,90);rect(132,64,82,80,'#33414a')});
  tile(TL.blockG,()=>{panel();plinth(56);win(60,60,136,96)});
  const gate=(k,l)=>{rect(26,46,204,210,k);for(let i=0;i<6;i++){g.fillStyle=l;g.fillRect(26,46+i*35,204,3)}rect(120,170,18,6,'#222')};
  tile(TL.garage,()=>{plaster(222);gate('#e6e2d8','rgba(0,0,0,.25)')});tile(TL.garageP,()=>{plaster(222);gate('#7a4b2c','rgba(0,0,0,.35)')});
  const SC=['#c2342b','#2f7d3b','#b87a22','#a8301f','#5b3f8c','#3a8a4e','#1f4f8f','#d07a1b','#23828a','#d65b8a','#6a3b22','#2d3a4a'];
  SHOPS.forEach((t,i)=>tile(TL.shop0+i,()=>{plaster();plinth(26,'#5b5650');rect(10,70,236,164,'#e9e9e6');glass(18,78,140,148,0);glass(168,78,68,156,0);for(let k=0;k<16;k++){g.fillStyle=pick(['#e2b13c','#c94f3a','#4d8a55','#e8e0d0','#7aa7c7']);g.fillRect(26+(k%8)*16,(k<8?190:150)+R()*8,11,22)}rect(4,14,248,50,SC[i]);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let f=40;do g.font=`800 ${f--}px "Nunito Sans",Arial,sans-serif`;while(g.measureText(t).width>226);g.fillText(t,128,41);rect(228,150,6,30,'#444')}));
  tile(TL.shopP,()=>{plaster();plinth(26,'#5b5650');rect(14,44,228,186,'#dcdcd8');glass(22,52,100,170,0);glass(132,52,100,170,0)});
  tile(TL.brick,()=>brick());tile(TL.brickG,()=>{brick();plinth(46,'#5f5a55')});
  tile(TL.brickW,()=>{brick();win(70,60,116,130,'#f0ece2',2,{trim:'#c8b9a4'})});
  const goth=(tr)=>{const p=(x,w,t)=>{g.beginPath();g.moveTo(x,256);g.lineTo(x,t+w*.7);g.quadraticCurveTo(x,t+w*.2,x+w/2,t);g.quadraticCurveTo(x+w,t+w*.2,x+w,t+w*.7);g.lineTo(x+w,256);g.closePath()};g.fillStyle=tr;p(74,108,10);g.fill();g.fillStyle='#1d2430';p(88,80,30);g.fill();g.save();p(88,80,30);g.clip();for(let i=0;i<60;i++){g.fillStyle=pick(['rgba(190,60,50,.55)','rgba(50,90,170,.55)','rgba(220,170,60,.5)','rgba(60,130,90,.5)','rgba(20,24,34,.7)']);g.beginPath();g.moveTo(88+R()*80,30+R()*226);g.lineTo(88+R()*80,30+R()*226);g.lineTo(88+R()*80,30+R()*226);g.fill()}g.strokeStyle='#15181e';g.lineWidth=5;g.beginPath();g.moveTo(128,30);g.lineTo(128,256);for(let y=90;y<256;y+=46){g.moveTo(88,y);g.lineTo(168,y)}g.stroke();g.restore();nt(66,0,124,256)};
  tile(TL.gothic,()=>{brick();goth('#d9cdb8')});tile(TL.churchW,()=>{plaster(240);goth('#c8bfae')});
  tile(TL.office,()=>{plaster(232);win(26,64,204,118,'#f4f2ec',3)});tile(TL.officeG,()=>{plaster(226);plinth(36);win(26,60,204,118,'#f4f2ec',3)});
  const ind=()=>{g.fillStyle='#cfd2d2';g.fillRect(0,0,Z,Z);for(let x=0;x<Z;x+=16){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,0,5,Z);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+6,0,3,Z)}};
  tile(TL.indus,ind);tile(TL.indusW,()=>{ind();win(20,30,216,70,'#6d7274',5,{cur:0})});
  tile(TL.ospD,()=>{plaster(236);rect(22,20,212,236,'#b9231d');for(let i=0;i<5;i++)rect(34,34+i*42,188,28,i==1?'#cfe0ea':'#a11d18')});
  tile(TL.dark,()=>{rect(0,0,Z,Z,'#2c2a28')});
  tile(TL.balc,()=>{plaster();win(70,40,116,196,'#f4f2ec',2);g.strokeStyle='#2b2b2b';g.lineWidth=5;rect(40,236,176,10,'#999');for(let x=44;x<216;x+=14){g.beginPath();g.moveTo(x,150);g.lineTo(x,238);g.stroke()}g.beginPath();g.moveTo(40,150);g.lineTo(216,150);g.stroke()});
  const N=2048,src=e.getImageData(0,0,N,N).data,o=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,a=src[(y*N+Math.min(N-1,x+1))*4]-src[(y*N+Math.max(0,x-1))*4],b=src[(Math.min(N-1,y+1)*N+x)*4]-src[(Math.max(0,y-1)*N+x)*4],j=((N-1-y)*N+x)*4;o[j]=128-Math.max(-110,Math.min(110,a*1.5));o[j+1]=128+Math.max(-110,Math.min(110,b*1.5));o[j+2]=src[i*4+1];o[j+3]=255}
  const nt2=new T.DataTexture(o,N,N);nt2.minFilter=T.LinearMipmapLinearFilter;nt2.magFilter=T.LinearFilter;nt2.generateMipmaps=true;nt2.anisotropy=4;nt2.needsUpdate=true;return[tex(c,{clamp:1}),tex(m,{clamp:1,data:1}),nt2,WIN]}
export function fenceTex(k){const[c,g]=canvas(256,128);
  if(k==0){g.strokeStyle='#2f5a3a';g.lineWidth=3;for(let x=2;x<256;x+=12){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke()}g.lineWidth=4;for(const y of[6,46,86,122]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}}
  if(k==1){for(let x=0;x<256;x+=22){const v=.8+R()*.35;g.fillStyle=`rgb(${142*v|0},${92*v|0},${54*v|0})`;g.beginPath();g.moveTo(x+1,14);g.lineTo(x+9,2);g.lineTo(x+17,14);g.lineTo(x+17,128);g.lineTo(x+1,128);g.fill();g.fillStyle='rgba(50,25,8,.35)';g.fillRect(x+6,20,2,100)}g.fillStyle='#6b4226';g.fillRect(0,34,256,9);g.fillRect(0,94,256,9)}
  if(k==2){g.fillStyle='#8d8378';g.fillRect(0,88,256,40);for(let i=0;i<30;i++){const v=R();g.fillStyle=`rgba(${128+v*46|0},${116+v*44|0},${100+v*42|0},.9)`;g.fillRect((i%10)*26+(i>9&&i<20?12:0),90+(i/10|0)*13,23,11)}g.fillStyle='#24262a';for(let x=3;x<256;x+=16){g.fillRect(x,6,5,84);g.beginPath();g.moveTo(x-2,10);g.lineTo(x+2.5,0);g.lineTo(x+7,10);g.fill()}g.fillRect(0,20,256,5);g.fillRect(0,76,256,5)}
  if(k==3){g.fillStyle='#2c4a20';g.fillRect(0,0,256,128);for(let i=0;i<1500;i++){const v=R();g.fillStyle=`rgb(${40+v*70|0},${74+v*76|0},${30+v*36|0})`;g.beginPath();g.ellipse(R()*256,R()*128,5,3,R()*3,0,7);g.fill()}}
  return tex(c)}
