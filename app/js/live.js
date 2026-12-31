// Dragging a card onto a trait, and numbers that climb before a trait is settled.
import {closeLook} from './more.js';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tapping still works; dragging is a second way. The page is not redrawn while a card is held, so a finger never loses it.
export function drag(app,drop){let d=null,quiet=false;
  const slotAt=(x,y)=>{const on=document.elementFromPoint(x,y)?.closest('.slot');if(on)return on.classList.contains('open')?on:null; // a filled trait never passes the card to its neighbour
    let best=null,far=18;for(const s of app.querySelectorAll('.slot.open')){const r=s.getBoundingClientRect(),q=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(q<far){far=q;best=s}}return best};
  const end=take=>{if(!d)return;const{ghost,card,over,id}=d;d=null;app.querySelectorAll('.slot.open').forEach(s=>s.classList.remove('open','over'));card.classList.remove('lifted');app.querySelector('.table')?.classList.remove('dragging');if(!ghost)return;quiet=true;setTimeout(()=>quiet=false,60);
    if(take&&over){ghost.remove();drop(id,+over.dataset.v,ghost.style.transform)}else if(calm())ghost.remove();else ghost.animate([{transform:ghost.style.transform},{transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>ghost.remove()};
  app.addEventListener('pointerdown',e=>{const c=e.target.closest('.card');if(!c||e.button||!e.isPrimary)return;end();d={card:c,id:+c.dataset.v,x:e.clientX,y:e.clientY,ghost:null,over:null}});
  addEventListener('pointermove',e=>{if(!d||!e.isPrimary)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.ghost){if(Math.hypot(dx,dy)<10)return;if(!d.card.isConnected){d=null;return}if(document.querySelector('.look')){if(Math.hypot(dx,dy)<40)return;closeLook()} // looking closer, then moving off, becomes a drag
      const r=d.card.getBoundingClientRect(),g=d.ghost=d.card.cloneNode(true);g.className='flyer held-card';g.removeAttribute('data-do');g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(g);d.card.classList.add('lifted');const up=!!app.querySelector('[data-do=keep]');app.querySelector('.table').classList.add('dragging');app.querySelectorAll('.slot').forEach(s=>(up||!s.classList.contains('has'))&&s.classList.add('open'))}
    d.ghost.style.transform=`translate(${dx}px,${dy-66}px) rotate(${Math.max(-9,Math.min(9,dx*.06))}deg) scale(.62)`;const o=slotAt(e.clientX,e.clientY);if(o!==d.over){d.over?.classList.remove('over');o?.classList.add('over');d.over=o}});
  addEventListener('pointerup',e=>e.isPrimary&&end(true));addEventListener('pointercancel',()=>end(false));addEventListener('blur',()=>end(false));
  addEventListener('click',e=>{if(quiet&&e.detail){e.stopPropagation();e.preventDefault()}},true)}
// Both numbers climb together; the smaller one stops first. Nothing is saved until the trait is settled.
export function race(row,a,b,ms,done){const y=row.querySelector('.you'),t=row.querySelector('.them'),d=row.querySelector('.duel');row.classList.add('racing');d.innerHTML='<i></i>';const i=d.firstChild,t0=performance.now(),top=Math.max(a,b,1);
  const f=now=>{if(!row.isConnected)return;const k=Math.min(1,(now-t0)/ms),n=Math.round(top*k**1.25),p=Math.min(a,n),q=Math.min(b,n);y.textContent=p;t.textContent=q;i.style.cssText=`--a:${p};--b:${q}`;if(k<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)}
