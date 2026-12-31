// Moving parts for the villains' effects: pieces of a villain's own picture, and real damage to cards and traits.
import {INK,mix,poly} from './brush.js';
// Splits a villain's picture into layers. choose(children, doc) gives {name:{nodes, box}}; box is in picture units (528 x 400).
export async function layers(file,choose){const d=new DOMParser().parseFromString(await(await fetch(`cards/${file}.svg`)).text(),'image/svg+xml'),X=new XMLSerializer(),out={};
  await Promise.all(Object.entries(choose([...d.documentElement.children],d)).map(async([k,{nodes,box=[0,0,528,400]}])=>{const i=new Image(),w=box[2]*2,h=box[3]*2;i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box.join(' ')}">${nodes.map(n=>X.serializeToString(n)).join('')}</svg>`);await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);c.box=box;out[k]=c}));return out}
export const lay=(x,c)=>x.drawImage(c,...c.box);
// A canvas that stands in for the villain's picture, so that parts of it can move. It takes the same styles as the picture.
export const puppet=()=>{const cv=document.createElement('canvas'),x=cv.getContext('2d');cv.className='vpic puppet';cv.width=1056;cv.height=800;let img=null;return{x,cv,mount(sec){const i=sec?.querySelector('.villain img.vpic');if(!i||cv.isConnected&&img===i)return;img=i;i.after(cv);i.style.visibility='hidden'},off(){cv.remove();if(img)img.style.visibility='';img=null}}};
// Where a point of the picture is on screen, and how large one picture unit is.
export const onScreen=e=>{const r=e.getBoundingClientRect(),k=Math.max(r.width/528,r.height/400),[a,b]=getComputedStyle(e).objectPosition.split(' ').map(v=>parseFloat(v)/100);return{k,at:(u,v)=>[r.left+(r.width-528*k)*a+u*k,r.top+(r.height-400*k)*b+v*k]}};
// A point on a card or trait (its own pixels, before any tilt) to the screen, and drawing in its own pixels.
export const to=(c,u,v)=>{const a=u-c.lw/2,b=v-c.lh/2;return[c.x+c.w/2+c.m[0]*a+c.m[2]*b,c.y+c.h/2+c.m[1]*a+c.m[3]*b]};
export const inside=(x,c,f)=>{x.save();x.translate(c.x+c.w/2,c.y+c.h/2);x.transform(...c.m,0,0);x.translate(-c.lw/2,-c.lh/2);x.beginPath();x.rect(0,0,c.lw,c.lh);x.clip();f();x.restore()};
// Forget what happened to cards that are gone. Traits stay all match.
export const prune=(M,E)=>{for(const k of M.keys())if(k[0]==='c'&&!E.keys.has(k))M.delete(k)};
const STEP=3,OUT=16;
// Bites along the four edges. depth: how far in the edge is gone at each step.
export const edges=c=>{const n=v=>new Float32Array(Math.max(1,Math.floor(v/STEP)-1));return{t:n(c.lw),b:n(c.lw),l:n(c.lh),r:n(c.lh),dirty:true}};
export const spot=(c,s,i,d)=>s==='t'?[(i+1)*STEP,d]:s==='b'?[(i+1)*STEP,c.lh-d]:s==='l'?[d,(i+1)*STEP]:[c.lw-d,(i+1)*STEP];
export const wear=(E,c,path)=>{if(c.e.style.clipPath!==path)c.e.style.clipPath=path;E.touched.add(c.e)};
const px=P=>'polygon('+P.map(([a,b])=>a.toFixed(1)+'px '+b.toFixed(1)+'px').join(',')+')';
export function bitten(E,c,D){if(D.dirty||D.w!==c.lw||D.h!==c.lh){if(D.w&&(D.w!==c.lw||D.h!==c.lh)){const N=edges(c);for(const s of'tblr')N[s].forEach((_,i)=>N[s][i]=D[s][Math.floor(i/N[s].length*D[s].length)]);Object.assign(D,N)}D.w=c.lw;D.h=c.lh;D.dirty=false;const P=[[-OUT,-OUT]],side=(s,rev)=>{const A=[...D[s]].map((d,i)=>spot(c,s,i,d>.4?d:-OUT));P.push(...(rev?A.reverse():A))};side('t');P.push([c.lw+OUT,-OUT]);side('r');P.push([c.lw+OUT,c.lh+OUT]);side('b',1);P.push([-OUT,c.lh+OUT]);side('l',1);D.path=px(P)}wear(E,c,D.path)}
// The torn edge itself, in ink with a coloured rim.
export function torn(x,c,D,rim){for(const s of'tblr'){let L=null;const end=()=>{if(L&&L.length>2){poly(x,L,null,rim,6);poly(x,L,null,INK,3)}L=null},A=D[s];for(let i=0;i<=A.length;i++){if(i<A.length&&A[i]>.4){L||=[to(c,...spot(c,s,Math.max(0,i-1),0))];L.push(to(c,...spot(c,s,i,A[i])))}else if(L){L.push(to(c,...spot(c,s,Math.min(A.length-1,i),0)));end()}}}}
// Rows worn away from the right-hand edge in square grains.
export const grains=(E,c,G)=>{if(G.dirty||G.w!==c.lw){G.dirty=false;G.w=c.lw;const P=[[-OUT,-OUT]];G.r.forEach((n,j)=>{const u=n?c.lw-n*G.s:c.lw+OUT;P.push([u,j?j*G.s:-OUT],[u,(j+1)*G.s])});P.push([c.lw+OUT,G.r.length*G.s],[c.lw+OUT,c.lh+OUT],[-OUT,c.lh+OUT]);G.path=px(P)}wear(E,c,G.path)};
// Pushes a card or trait a little out of place.
export const shove=(E,c,u,v,q=0)=>{const s=c.e.style;s.translate=`${u.toFixed(2)}px ${v.toFixed(2)}px`;s.rotate=q.toFixed(2)+'deg';E.shift.set(c.e,[u,v]);E.touched.add(c.e)};
