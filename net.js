// Połączenie bezpośrednie dwóch przeglądarek w jednej sieci (WebRTC), bez żadnego serwera.
// Zaproszenie i odpowiedź to krótkie kody (QR albo tekst) z adresem i kluczem urządzenia.
const te=new TextEncoder,td=new TextDecoder;
const b64u=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const VER=1;
// kod = [wersja|rola][ufrag][pwd][odcisk 32 B][adresy: 4=IPv4, 6=IPv6, 1=nazwa .local]
export function pack(sdp,role){const m=r=>sdp.match(r)?.[1]?.trim(),u=te.encode(m(/a=ice-ufrag:(.+)/)),p=te.encode(m(/a=ice-pwd:(.+)/)),f=m(/a=fingerprint:sha-256 (.+)/i).split(':').map(h=>parseInt(h,16)),o=[VER<<1|role,u.length,...u,p.length,...p,...f];let n=0;
  const seen=new Set;for(const c of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)){const h=c[1],P=+c[2];if(seen.has(h+P)||n>=5||/^(127\.|169\.254|::1|fe80)/i.test(h))continue;seen.add(h+P);if(/^\d+\.\d+\.\d+\.\d+$/.test(h))o.push(4,...h.split('.').map(Number));else if(/^[0-9a-f-]{36}\.local$/i.test(h))o.push(1,...h.slice(0,36).replace(/-/g,'').match(/../g).map(x=>parseInt(x,16)));else if(h.includes(':')){const[a,b]=h.split('::'),A=a?a.split(':'):[],B=b!=null?(b?b.split(':'):[]):[],w=b!=null?[...A,...Array(8-A.length-B.length).fill('0'),...B]:A;o.push(6,...w.flatMap(x=>{const v=parseInt(x,16);return[v>>8,v&255]}))}else continue;o.push(P>>8,P&255);n++}
  let s=0;for(const x of o)s=s*31+x&0xffff;o.push(s>>8,s&255);return b64u(o)}
export function unpack(code){const a=un(code),e=a.length-2;let s=0,i=0;for(let k=0;k<e;k++)s=s*31+a[k]&0xffff;if(e<40||(a[e]<<8|a[e+1])!=s)throw Error('kod');const t=a[i++];if(t>>1!=VER)throw Error('wersja');const str=()=>{const n=a[i++],r=td.decode(a.slice(i,i+n));i+=n;return r},hx=v=>v.toString(16).padStart(2,'0'),u=str(),p=str();if(!/^[\w+/]+$/.test(u+p))throw Error('kod');const f=[...a.slice(i,i+=32)].map(v=>hx(v).toUpperCase()).join(':'),c=[];
  while(i<e){const k=a[i++],n=k==4?4:16,b=[...a.slice(i,i+=n)],P=a[i++]<<8|a[i++];const h=k==4?b.join('.'):k==1?b.map(hx).join('').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5')+'.local':b.map(hx).join('').match(/.{4}/g).join(':');c.push(`candidate:${c.length+1} 1 udp ${2122260223-c.length*256} ${h} ${P} typ host generation 0`)}
  const role=t&1;return{role,c,sdp:`v=0\r\no=- ${1e9+(s<<4)} 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\na=msid-semantic: WMS\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\na=ice-ufrag:${u}\r\na=ice-pwd:${p}\r\na=ice-options:trickle\r\na=fingerprint:sha-256 ${f}\r\na=setup:${role?'active':'actpass'}\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n`}}
export class Link{
  constructor(on){this.on=on;this.up=false;const p=this.pc=new RTCPeerConnection({iceServers:[]});this.r=p.createDataChannel('r',{negotiated:true,id:1});this.u=p.createDataChannel('u',{negotiated:true,id:2,ordered:false,maxRetransmits:0});this.u.binaryType='arraybuffer';let n=0;
    for(const c of[this.r,this.u]){c.onopen=()=>{if(++n==2){this.up=true;this.seen=performance.now();on.open?.()}};c.onclose=()=>this.end()}
    this.r.onmessage=e=>{this.seen=performance.now();let m;try{m=JSON.parse(e.data)}catch(x){return}on.msg?.(m)};this.u.onmessage=e=>{this.seen=performance.now();on.snap?.(e.data)};
    p.onconnectionstatechange=()=>{on.state?.(p.connectionState);if(p.connectionState=='closed'||p.connectionState=='failed'&&this.up)this.end()}}
  gather(){const p=this.pc;return new Promise(r=>{const t=setTimeout(r,2500);if(p.iceGatheringState=='complete')r();p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState=='complete'){clearTimeout(t);r()}})})}
  async invite(){await this.pc.setLocalDescription(await this.pc.createOffer());await this.gather();return pack(this.pc.localDescription.sdp,0)}
  // gość: nie zaczyna szukać gospodarza od razu, bo ten potrzebuje chwili na odczytanie odpowiedzi
  async join(code){const d=unpack(code);if(d.role!=0)throw Error('rola');await this.pc.setRemoteDescription({type:'offer',sdp:d.sdp});await this.pc.setLocalDescription(await this.pc.createAnswer());await this.gather();const add=()=>{if(this.up||this.dead)return clearInterval(this.iv);for(const c of d.c)this.pc.addIceCandidate({candidate:c,sdpMid:'0',sdpMLineIndex:0}).catch(()=>{})};this.iv=setTimeout(add,4000);return pack(this.pc.localDescription.sdp,1)}
  async accept(code){const d=unpack(code);if(d.role!=1)throw Error('rola');await this.pc.setRemoteDescription({type:'answer',sdp:d.sdp});for(const c of d.c)await this.pc.addIceCandidate({candidate:c,sdpMid:'0',sdpMLineIndex:0}).catch(()=>{})}
  send(m){if(this.r.readyState=='open')this.r.send(JSON.stringify(m))}
  snap(b){if(this.u.readyState=='open'&&this.u.bufferedAmount<65536)this.u.send(b)}
  end(){if(this.dead)return;this.dead=true;const w=this.up;this.up=false;clearTimeout(this.iv);try{this.pc.close()}catch(e){}this.on.end?.(w)}
}
