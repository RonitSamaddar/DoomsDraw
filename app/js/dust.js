// The Snap: each lost hero's own picture breaks into its own colours, from one side to the other, and blows away.
import {rng} from './rules.js';
let me=null;export function stop(){if(!me)return;cancelAnimationFrame(me.raf);me.cv.remove();me=null}
const STEP=430,SWEEP=1150;
function paint(tile,w,h,D){const c=document.createElement('canvas');c.width=w*D;c.height=h*D;const x=c.getContext('2d',{willReadFrequently:true});x.scale(D,D);x.fillStyle='#12131F';x.fillRect(0,0,w,h);x.fillStyle='#F6EBDD';x.fillRect(2,2,w-4,h-4);
  const img=tile.querySelector('img'),box=img.parentElement.getBoundingClientRect(),t=tile.getBoundingClientRect(),bw=box.width,bh=box.height,iw=img.naturalWidth||1254,ih=img.naturalHeight||950,k=Math.max(bw/iw,bh/ih);x.save();x.beginPath();x.rect(box.left-t.left,box.top-t.top,bw,bh);x.clip();x.drawImage(img,box.left-t.left+(bw-iw*k)*.6,box.top-t.top+(bh-ih*k)*.15,iw*k,ih*k);x.restore();
  const b=tile.querySelector('b'),r=b.getBoundingClientRect(),s=parseFloat(getComputedStyle(b).fontSize);x.fillStyle='#12131F';x.font=`700 ${s}px BarlowC,sans-serif`;x.textAlign='center';x.textBaseline='top';const L=[];for(const q of b.textContent.split(' ')){const u=L.length?L.at(-1)+' '+q:q;if(L.length&&x.measureText(u).width<w-6)L[L.length-1]=u;else L.push(q)}L.forEach((l,i)=>x.fillText(l,w/2,r.top-t.top+5+i*s*1.02));return{c,x}}
export async function blow(root,done){stop();const tiles=[...root.querySelectorAll('.tile.gone')];if(!tiles.length)return;
  await Promise.all(tiles.map(t=>t.querySelector('img').decode?.().catch(()=>{})));if(!root.isConnected)return;
  const cv=document.createElement('canvas');cv.className='ashes';cv.setAttribute('aria-hidden','true');const D=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*D;cv.height=H*D;const g=cv.getContext('2d');document.body.append(cv);
  const cell=3,r=rng('ash'),jobs=[];try{tiles.forEach((t,i)=>{const b=t.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height),p=paint(t,w,h,D),d=p.x.getImageData(0,0,p.c.width,p.c.height).data,P=[];
    for(let y=0;y<h;y+=cell)for(let x=0;x<w;x+=cell){const o=4*(Math.min(p.c.height-1,Math.round((y+1)*D))*p.c.width+Math.min(p.c.width-1,Math.round((x+1)*D)));
      // the edge that breaks up is ragged, and runs up and across
      const edge=(x/w*.68+(1-y/h)*.2+.12*Math.sin(x*.21+y*.13))*SWEEP+r()*210;P.push({x,y,at:Math.max(0,edge),c:[d[o],d[o+1],d[o+2]],vx:46+r()*92,vy:-20-r()*74,w:r()*6.3,s:cell*(.55+r()*.75),life:900+r()*1100})}
    P.sort((a,b)=>a.at-b.at);jobs.push({b,p,P,n:0,from:350+i*STEP})});}catch{cv.remove();root.classList.add('plain');return}
  tiles.forEach(t=>t.classList.add('ash'));const t0=performance.now();me={cv,raf:0};
  const frame=now=>{if(!me||me.cv!==cv)return;const t=now-t0;let busy=false;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
    for(const j of jobs){const e=t-j.from,sy=0;while(j.n<j.P.length&&j.P[j.n].at<=e){const q=j.P[j.n++];j.p.x.clearRect(q.x,q.y,cell,cell)}if(j.n<j.P.length){busy=true;g.globalAlpha=1;g.drawImage(j.p.c,j.b.left,j.b.top,j.b.width,j.b.height)}
      for(let i=j.first||0;i<j.n;i++){const q=j.P[i],a=(e-q.at)/q.life;if(a>=1)continue;busy=true;const s=a*q.life/1000,k=Math.min(1,a*1.5),gust=1+s*1.5;
        // from its own colour to ash
        const x=j.b.left+q.x+q.vx*s*gust+Math.sin(q.w+s*4.2)*9*s,y=j.b.top+q.y+q.vy*s*gust+Math.cos(q.w+s*3.1)*11*s;g.globalAlpha=Math.min(1,(1-a)*1.6);g.fillStyle=`rgb(${q.c[0]+(104-q.c[0])*k|0},${q.c[1]+(84-q.c[1])*k|0},${q.c[2]+(92-q.c[2])*k|0})`;const z=q.s*(1-a*.55);g.fillRect(x,y,z,z)}}
    if(busy)me.raf=requestAnimationFrame(frame);else{stop();done?.()}};me.raf=requestAnimationFrame(frame)}
