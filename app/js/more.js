// The finish, the cover picture and the closer look at a card. For show only.
import {HEROES,VILLAINS} from './data.js';
import {heroPic} from './art.js';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// The deciding blow: the villain breaks into pieces, or the fighter comes apart.
export function finish(stage,win){
  if(calm())return;stage.classList.add('over');
  if(!win){stage.querySelectorAll('.fighter .part').forEach((p,i)=>p.animate([{transform:'none',opacity:1},{transform:`translate(${[-60,40,70,-90,80,-20,10][i%7]}px,${230+i*18}px) rotate(${(i%2?1:-1)*(40+i*13)}deg)`,opacity:.9}],{duration:900,delay:760+i*70,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}));return}
  const v=stage.querySelector('.vpic'),box=v.parentElement;const P=[[0,0],[38,0],[100,0],[100,46],[100,100],[55,100],[0,100],[0,55]],C=[47,44];
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],s=v.cloneNode();s.classList.add('shard');s.style.visibility='hidden';setTimeout(()=>s.style.visibility='',1070);s.style.clipPath=`polygon(${C[0]}% ${C[1]}%,${a[0]}% ${a[1]}%,${b[0]}% ${b[1]}%)`;v.after(s);const mx=(a[0]+b[0])/2-C[0],my=(a[1]+b[1])/2-C[1];
    s.animate([{transform:'none'},{transform:`translate(${mx*.05}px,${my*.05}px)`,offset:.2},{transform:`translate(${mx*2.6}px,${my*2+190}px) rotate(${(i%2?1:-1)*(24+i*9)}deg)`,opacity:0}],{duration:1050,delay:1080,easing:'cubic-bezier(.4,0,.8,.7)',fill:'both'})});
  v.animate([{opacity:1},{opacity:0}],{duration:1,delay:1080,fill:'forwards'});
  const cr=document.createElement('div');cr.className='crack';cr.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M47 44L0 0M47 44L38 0M47 44L100 0M47 44L100 46M47 44L100 100M47 44L55 100M47 44L0 100M47 44L0 55"/></svg>`;cr.style.cssText=`left:${v.offsetLeft}px;top:${v.offsetTop}px;width:${v.offsetWidth}px;height:${v.offsetHeight}px`;box.append(cr)
}
// Hold a card, or press Look closer on a picked one, to see the whole drawing.
let big=null;export const closeLook=()=>{if(!big)return false;big.remove();big=null;return true};
export function look(id){closeLook();big=document.createElement('div');big.className='look';big.setAttribute('role','dialog');big.setAttribute('aria-label',HEROES[id].name);big.innerHTML=`<div>${heroPic(id)}<b>${HEROES[id].name}</b><span>${HEROES[id].hint}</span></div>`;big.addEventListener('click',closeLook);document.body.append(big)}
export function watch(app){let t=0,x=0,y=0,held=false;const stop=()=>{clearTimeout(t);t=0};
  app.addEventListener('pointerdown',e=>{held=false;const c=e.target.closest('.card');if(!c||e.button||c.dataset.v===undefined||c.closest('.masks'))return;x=e.clientX;y=e.clientY;stop();t=setTimeout(()=>{held=true;look(+c.dataset.v)},380)});
  addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-x,e.clientY-y)>10)stop()});
  for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{stop();if(held)setTimeout(()=>{closeLook();held=false},60)});
  addEventListener('click',e=>{if(held){e.stopPropagation();e.preventDefault()}},true);addEventListener('keydown',e=>{if(e.key==='Escape')closeLook()});
  app.addEventListener('contextmenu',e=>{if(e.target.closest('.card'))e.preventDefault()})}
// The result as a picture: 1080 x 1350, drawn here, never uploaded. It names no picks.
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
export async function cover({root,vi,name,win,grade,won,lost,label}){
  await document.fonts.ready;const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),ink='#12131F',paper='#F6EBDD';
  const text=(t,px,py,size,fill,o={})=>{x.save();x.translate(px,py);x.rotate((o.r||0)*Math.PI/180);x.font=`${size}px ${o.f||'Anton'}`;x.textAlign=o.a||'left';x.lineJoin='round';if(o.w!==0){x.lineWidth=o.w||size*.13;x.strokeStyle=ink;x.strokeText(t,0,0)}x.fillStyle=fill;x.fillText(t,0,0);const w=x.measureText(t).width;x.restore();return w};
  x.fillStyle=win?'#5E1B26':'#161B30';x.fillRect(0,0,W,H);
  const pic=await load(root.querySelector('.vpic').src);const o=document.createElement('canvas');o.width=1254;o.height=950;const y=o.getContext('2d');y.drawImage(pic,0,0,1254,950);
  if(win){y.globalCompositeOperation='saturation';y.fillStyle='#808080';y.fillRect(0,0,1254,950);y.globalCompositeOperation='multiply';y.fillStyle='#9a9a9a';y.fillRect(0,0,1254,950)}y.globalCompositeOperation='destination-out';const e=y.createLinearGradient(900,0,1254,0);e.addColorStop(0,'#0000');e.addColorStop(1,'#000');y.fillStyle=e;y.fillRect(0,0,1254,950);x.drawImage(o,-430,190);
  const g=x.createLinearGradient(0,700,0,1200);g.addColorStop(0,'#12131F00');g.addColorStop(1,win?'#5E1B26':'#161B30');x.fillStyle=g;x.fillRect(0,650,W,H-650);
  x.fillStyle='#A9CDE8';for(let r=0;r<34;r++)for(let k=0;k<44;k++){const px=k*26+(r%2)*13,py=1350-r*22,s=Math.max(0,9-r*.27)*(px/W*.8+.2);x.globalAlpha=.32;x.beginPath();x.arc(px,py,s,0,7);x.fill()}x.globalAlpha=1;
  const f=root.querySelector('.fighter').cloneNode(true);f.setAttribute('xmlns','http://www.w3.org/2000/svg');f.setAttribute('width',786);f.setAttribute('height',1020);
  const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent='.cut{fill:none;stroke:#12131F;stroke-width:4.5;stroke-linejoin:round}.mis{fill:#A9CDE8;transform:translate(3.5px,3px)}.shade{fill:#12131F;opacity:.62}.line{fill:none;stroke:#12131F;stroke-width:3.4;stroke-linecap:square}.eyes{fill:#F6EBDD;stroke:#12131F;stroke-width:3.5;paint-order:stroke}.part.lost{filter:sepia(.35) saturate(.6) brightness(.5)}';f.prepend(st);
  const fi=await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(f)));x.save();x.translate(735,820);if(!win)x.rotate(-.12);x.drawImage(fi,-300,-470,786,1020);x.restore();
  x.font='200px Anton';text('DoomsDraw',34,214,Math.floor(200*1010/x.measureText('DoomsDraw').width),win?'#A9CDE8':'#C1A29D');
  x.save();x.translate(930,400);x.rotate(.15);x.beginPath();for(let i=0;i<32;i++){const R=(i%2?96:134)+(i*31%7-3)*2,a=i/16*Math.PI;x[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}x.closePath();x.fillStyle=win?'#F4B73F':'#70343C';x.fill();x.lineWidth=9;x.strokeStyle=ink;x.stroke();x.restore();text(grade,930,458,160,paper,{a:'center',r:8});
  text(win?'You win':'You lose',44,1092,190,paper,{r:-3});
  const tag=(t,px,py,size)=>{x.font=`700 ${size}px Barlow`;const w=x.measureText(t).width+44;x.fillStyle=paper;x.fillRect(px,py,w,size+30);x.lineWidth=6;x.strokeStyle=ink;x.strokeRect(px,py,w,size+30);x.fillStyle=ink;x.fillText(t,px+22,py+size+6)};
  tag(`${won}–${lost} against ${name||VILLAINS[vi].name}`,44,1130,46);tag(label,44,262,32);
  x.fillStyle=ink;x.fillRect(0,1268,W,82);x.fillStyle=paper;x.font='700 32px Barlow';x.fillText(location.host,44,1320);x.textAlign='right';x.font='500 26px Barlow';x.fillText('Unofficial fan game based on Marvel characters',W-44,1318);
  return new Promise(r=>c.toBlob(r,'image/png'))}
