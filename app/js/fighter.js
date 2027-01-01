// The fighter. Each part is stored as light, depth and ink without colour (fighter/*.webp); here it is coloured, lit and stacked.
// A hero's name alone picks the shape, colour and material of the part they give, so nothing hidden shows.
import {HEROES} from './data.js';import {hash,rng} from './rules.js';import {BOX} from '../fighter/boxes.js';
const W=540,H=720,ORDER=[6,2,1,0,4,3,5],hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),INK=[18,19,31],CREAM=[246,235,221];
const PAINT=[['#CDBFA6','#70343C'],['#3E5380','#C9A15A'],['#8A2A38','#D8CFC0'],['#C98F3E','#3A2A2A'],['#71819A','#2C3752'],['#4A6B62','#D1B06B'],['#A85A2C','#E3D6BE'],['#55496F','#B9C4D8'],['#8DA9C0','#3B4A66'],['#6B4A3C','#C9A15A'],['#B7BCC6','#8A2A38'],['#7C8A54','#2B2F2A'],['#B9727A','#3D2230'],['#D2A94A','#5A2A30']].map(p=>p.map(hex));
const GLOW=['#F4B73F','#A9DDF5','#FF8A5C','#C7B2FF','#9BEBC4','#FFD98A','#FF9FB0'].map(hex);
// the light each villain throws; the same for both versions of a villain
export const LIGHT=['#9AD98C','#7DE0D0','#FFC24D','#FF5147','#B68CFF','#FF4B3A','#C58BFF','#CFDcFF','#7CF29A','#FF7AD9','#79A8FF','#C79BFF','#9BEA6E'];
const look=(id,t)=>{const n=HEROES[id].name;return{s:hash('shape:'+t+n)%3,p:PAINT[hash('paint:'+n)%PAINT.length],g:GLOW[hash('glow:'+n)%GLOW.length],m:hash('finish:'+n)%6}};
const tiles=new Map();
// Only the pictures used lately stay in memory; the rest load again from the stored copy when needed.
const recent=(m,k,v,max)=>{m.delete(k);m.set(k,v);if(m.size>max)m.delete(m.keys().next().value);return v};
function tile(k){let e=tiles.get(k);if(e)recent(tiles,k,e,20);else{e={};recent(tiles,k,e,20);const im=new Image();e.wait=new Promise(ok=>{im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);e.d=x.getImageData(0,0,im.width,im.height).data;e.b=BOX[k]}catch{tiles.delete(k)}ok()};let tries=0;const src=`fighter/${k}.webp`;im.onerror=()=>{if(++tries<4)setTimeout(()=>{im.src=src+'?r='+tries},150*tries);else{tiles.delete(k);ok()}};im.src=src})}return e}
// dots of the print: how far each pixel is from the middle of its dot
const DOT=(()=>{const a=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+y)*.7071/4.6,v=(y-x)*.7071/4.6+99;a[y*W+x]=Math.hypot(u%1-.5,v%1-.5)}return a})();
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const rough=(()=>{const r=rng('hammer'),g=Array.from({length:4096},()=>r()-.5);return(x,y)=>{const X=x/9,Y=y/9,i=X|0,j=Y|0,f=X-i,h=Y-j,G=(a,b)=>g[(a&63)+(b&63)*64];return(G(i,j)*(1-f)+G(i+1,j)*f)*(1-h)+(G(i,j+1)*(1-f)+G(i+1,j+1)*f)*h}})();
const done=new Map();
function colour(T,t,id,state,lit,key){let o=done.get(key);if(o)return recent(done,key,o,16);const[bx,by,w,h]=T.b,d=T.d,n=w*h*4,out=new Uint8ClampedArray(n);
  if(id===null){ // not picked yet: hollow glass
    for(let i=0;i<n;i+=4){const a=d[n+i+2];if(!a)continue;const f=d[i+2]/255,ink=d[n+i+1]/255,seam=d[2*n+i+1]/255,e=Math.min(1,.05+.75*f*f+.34*ink+.22*seam);out[i]=196+50*f;out[i+1]=216+30*f;out[i+2]=240;out[i+3]=a*Math.min(1,e*1.15)}
  }else{const L=look(id,t),won=state==='won',lost=state==='lost',glow=t===6?L.g:CREAM,ray=mix(lit,[255,255,255],.18),pal=base=>{let b=base;if(won)b=mix(b,[255,250,240],.10);const s=.299*b[0]+.587*b[1]+.114*b[2];if(lost)b=mix([s,s,s],[92,96,128],.55).map(x=>x*.92);return[mix(b.map(x=>x*.2),[18,18,36],.55),mix(b.map(x=>x*.42),[33,28,61],.45),b,mix(b,[255,247,230],lost?.22:.62)]},P=pal(L.p[0]),Q=pal(L.p[1]),B=pal(mix(L.p[0],L.p[1],.22).map(x=>x*.9)),U=pal(mix([40,43,60],L.p[0],.12)),cloak=t===2,m=cloak?(L.m===4?4:L.m===2?2:0):L.m;
    for(let i=0,px=0;i<n;i+=4,px++){const a=d[n+i+2];if(!a)continue;const x=px%w+bx,y=(px/w|0)+by,dot=DOT[y*W+x],kind=d[2*n+i],ink=d[n+i+1]/255,seam=d[2*n+i+1]/255,vein=d[2*n+i+2]/255;let k=d[i]/255,r,g,b;
      if(kind>190){if(lost){r=46;g=46;b=64}else{const q=k>.3?.72:.18;r=glow[0]+(255-glow[0])*q;g=glow[1]+(255-glow[1])*q;b=glow[2]+(255-glow[2])*q}}
      else{const under=kind>64;if(m===5&&!under)k+=rough(x,y)*.34;const C=under?U:m===4&&d[3*n+i+1]>127?B:P;let c=C[0];if(dot<ss(.14,.30,k)*.78)c=C[1];if(dot<ss(.40,.56,k)*.78)c=C[2];if(!under&&!cloak&&dot<ss(m===1?.66:.80,m===1?.74:.93,k)*.78)c=C[3];if(m===1&&!under&&!cloak&&k>.44&&k<.49)c=C[3];[r,g,b]=c;
        if(!under&&!lost){if(m===2&&d[3*n+i]>140){r*=.66;g*=.66;b*=.7}if(m===3&&vein>.5){r=Q[2][0];g=Q[2][1];b=Q[2][2]}}
        const f=d[i+1]/255*Math.min(1,.12+2.1*d[i+2]/255);if(dot<ss(.27,.52,f)*.80){const q=lost?.55:under?.42:cloak?.5:.74;r+=(ray[0]-r)*q;g+=(ray[1]-g)*q;b+=(ray[2]-b)*q}}
      let q=ink;if(seam>.5){if(won){r=255;g=244;b=214;q=0}else q=Math.max(q,seam)}if(lost&&vein>.3)q=Math.max(q,vein);
      r+=(INK[0]-r)*q;g+=(INK[1]-g)*q;b+=(INK[2]-b)*q;out[i]=r;out[i+1]=g;out[i+2]=b;out[i+3]=a}}
  o=new ImageData(out,w,h);return recent(done,key,o,16)}
// returns a picture per part, each without what a nearer part behind it in the stack would hide
function build(picks,st,pose,lit){const z=new Uint8Array(W*H).fill(255),R=[];for(const t of ORDER){const id=picks[t],s=id===null?0:look(id,t).s,k=`${pose}${s}${t}`,T=tile(k);if(!T.d)return null;const im=colour(T,t,id,st[t],lit,[k,id,st[t],id===null?'':lit].join()),[bx,by,w,h]=T.b,n=w*h*4,c=document.createElement('canvas');c.width=W;c.height=H;const o=new Uint8ClampedArray(im.data);
  for(let y=0,i=0;y<h;y++)for(let x=0,j=(y+by)*W+bx;x<w;x++,i+=4,j++){if(!o[i+3])continue;const dz=T.d[n+i];if(z[j]<dz)o[i+3]=0;else if(id!==null&&T.d[n+i+2]>127)z[j]=dz}
  c.getContext('2d').putImageData(new ImageData(o,w,h),bx,by);R[t]=c}return R}
const kept=new Map();
const Base=globalThis.HTMLElement||class{};
class Fighter extends Base{
  connectedCallback(){this.paint()}
  get picks(){return this.dataset.p.split(',').map(x=>x===''?null:+x)}get st(){return this.dataset.st.split(',')}
  paint(n=0){const key=[this.dataset.p,this.dataset.st,this.dataset.pose,this.dataset.lit].join('|'),put=()=>{let R=kept.get(key);if(!R){R=build(this.picks,this.st,+this.dataset.pose,hex(this.dataset.lit));if(!R)return false;recent(kept,key,R,2)}
      R.forEach((c,t)=>{const p=this.querySelector(`[data-part="${t}"]`);if(!p)return;if(c.isConnected&&c.parentNode!==p){const q=document.createElement('canvas');q.width=W;q.height=H;q.getContext('2d').drawImage(c,0,0);c=q}p.replaceChildren(c)});return true};
    if(put())return this.ready=Promise.resolve();
    return this.ready=Promise.all(ORDER.map(t=>{const id=this.picks[t];return tile(`${this.dataset.pose}${id===null?0:look(id,t).s}${t}`).wait})).then(()=>{if(!put()&&n<3)return this.paint(n+1)})}
  // gets the last pose ready before it is needed: pictures first, then the drawing in small steps
  async warm(n,st=this.st){const P=this.picks,lit=hex(this.dataset.lit);for(const t of ORDER){const id=P[t],s=id===null?0:look(id,t).s,k=`${n}${s}${t}`,T=tile(k);await T.wait;if(!T.d)return;colour(T,t,id,st[t],lit,[k,id,st[t],id===null?'':lit].join());await new Promise(r=>setTimeout(r,16))}}
  mark(t,state){const s=this.st;s[t]=state;this.dataset.st=s.join();this.paint()}
  pose(n){this.dataset.pose=n;this.paint()}
  async draw(x,left,top,w,h){await this.ready;for(const t of ORDER){const c=this.querySelector(`[data-part="${t}"] canvas`);if(c)x.drawImage(c,left,top,w,h)}}
}
if(globalThis.customElements&&!customElements.get('x-fighter'))customElements.define('x-fighter',Fighter);
export function figure(picks,o={}){const st=o.states||{},P=Array.from({length:7},(_,t)=>picks[t]??null);
  return`<x-fighter class="fighter ${o.cls||''}" role="img" aria-label="${o.label||'Your fighter so far'}" data-p="${P.map(x=>x??'').join()}" data-st="${P.map((_,t)=>st[t]||'').join()}" data-pose="${o.pose||0}" data-lit="${o.lit||'#A9CDE8'}">${o.ray?`<i class="ray" style="--l:${o.lit}"></i>`:''}${ORDER.map(t=>`<i class="part ${P[t]!==null?'full':'gap'} ${st[t]||''} ${o.fresh===t?'fresh':''}" data-part="${t}" style="--d:${[2,-1,-5,6,5,4,-9][t]}"></i>`).join('')}</x-fighter>`}
// middle of each part, in hundredths of the picture
export const PART_AT={0:[49,40],1:[49,72],2:[76,66],3:[28,30],4:[67,42],5:[48,18],6:[76,14]};
