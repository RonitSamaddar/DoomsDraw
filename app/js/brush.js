// Drawing tools shared by the villains' effects.
import {rng} from './rules.js';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,INK='#12131F',R=(r=>Array.from({length:400},r))(rng('effects')),fr=x=>x-Math.floor(x),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const poly=(x,P,fill,stroke,w=2)=>{x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(fill){x.closePath();x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=w;x.stroke()}};
const disc=(x,a,b,r,fill,stroke,w=2)=>{x.beginPath();x.arc(a,b,Math.max(0,r),0,TAU);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=w;x.stroke()}};
const at=(x,a,b,rot,f)=>{x.save();x.translate(a,b);x.rotate(rot);f();x.restore()};
const gear=(x,r,n,fill,rim)=>{x.beginPath();for(let i=0;i<n*4;i++){const q=i/(n*4)*TAU,k=i%4<2?r:r*.8;x[i?'lineTo':'moveTo'](Math.cos(q)*k,Math.sin(q)*k)}x.closePath();x.moveTo(r*.34,0);x.arc(0,0,r*.34,0,TAU,true);x.fillStyle=fill;x.fill('evenodd');x.strokeStyle=rim;x.lineWidth=2.5;x.stroke()};
// jagged line from one point to another; the same seed gives the same line
const jag=(ax,ay,bx,by,n,amp,s)=>Array.from({length:n+1},(_,i)=>{const k=i/n,o=i&&i<n?(R[(s+i*7)%400]-.5)*2*amp:0,l=Math.hypot(bx-ax,by-ay)||1;return[mix(ax,bx,k)-(by-ay)/l*o,mix(ay,by,k)+(bx-ax)/l*o]});
const glow=(x,r,c)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2)};
const rock=(x,s,i)=>{const P=Array.from({length:7},(_,j)=>{const a=j/7*TAU,r=s*(.68+R[(i*9+j)%400]*.4);return[Math.cos(a)*r,Math.sin(a)*r]});poly(x,P,i%2?'#6E6A80':'#8C87A3',INK,2.8);poly(x,[P[1],[0,0],P[4]],null,INK,1.8);poly(x,[P[5],[0,0]],null,'#CFC7E0',1.8)};
const blade=(x,s)=>{poly(x,[[0,-s*1.35],[s*.2,-s*1.05],[s*.16,s*.5],[-s*.16,s*.5],[-s*.2,-s*1.05]],'#0E0D18','#57E0A6',2.2);poly(x,[[-s*.42,s*.5],[s*.42,s*.5]],null,'#57E0A6',4);poly(x,[[0,s*.5],[0,s]],null,'#0E0D18',6)};
const rune=(x,s,i)=>{glow(x,s*1.7,'#3FE08099');const P=[[[-.5,.7],[0,-.8],[.5,.7],[-.25,.1]],[[-.5,-.7],[.5,-.7],[-.4,.7],[.5,.7]],[[0,-.8],[0,.8],[.55,.1],[0,-.1]]][i%3].map(([a,b])=>[a*s,b*s]);poly(x,P,null,'#0F3B26',7);poly(x,P,null,'#A8FFCB',3)};
export {TAU,INK,R,fr,cl,mix,poly,disc,at,gear,jag,calm,glow,rock,blade,rune};
