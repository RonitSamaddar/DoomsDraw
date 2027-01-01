// The face-off, the last trait, momentum and ink wipes. For show only: nothing here touches the game's state.
import {VILLAINS,TRAITS} from './data.js';
import {villainPic,figure,burst,LIGHT} from './art.js';
import {play} from './show.js';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Face-off: the fight waits until it leaves. Any tap or key ends it early.
let off=null;export const facing=()=>!!off;
export function faceoff(g,done){
  if(calm())return false;off?.end(true);const v=VILLAINS[g.vi],d=document.createElement('div');d.className='vs';d.setAttribute('aria-hidden','true');
  d.innerHTML=`<div class="vs-them ${g.mode==='double'?'both':''}"><div>${villainPic(g.vi)}${g.mode==='double'?villainPic(g.vb):''}</div><b style="--all:${Math.max(v.name.length,g.mode==='double'?VILLAINS[g.vb].name.length:0)};--len:${Math.max(...v.name.split(' ').map(w=>w.length))}">${v.name}${g.mode==='double'?`<br>${VILLAINS[g.vb].name}`:''}</b></div><div class="vs-you"><div>${figure(g.picks,{lit:LIGHT[g.vi],ray:1})}</div><b>${g.mode==='side'?'Their team':'Your fighter'}</b></div><div class="vs-mark"><svg viewBox="0 0 100 100"><path d="${burst()}"/></svg><b>VS</b></div>`;
  const me={end(quiet){if(off!==me)return;off=null;clearTimeout(t);removeEventListener('keydown',me.key);d.classList.add('go');setTimeout(()=>d.remove(),300);if(!quiet)done()},key:()=>me.end()};
  off=me;document.body.append(d);d.addEventListener('pointerdown',()=>me.end());addEventListener('keydown',me.key);play('slam',.42);const t=setTimeout(()=>me.end(),2100);return true}
export const dropFace=()=>off?.end(true);
// Three traits won, one left: that trait decides everything.
export const deciding=(b,shown)=>shown===6&&b.at===7&&(b.heavy!==undefined||b.order.slice(0,6).filter(t=>b.rows[t].winner>0).length===3);
export function lastTrait(stage,t){if(calm())return;stage.classList.add('last');stage.querySelector('.last-word')?.remove();const d=document.createElement('div');d.className='last-word';d.setAttribute('aria-hidden','true');d.innerHTML=`<span>Everything on</span><b>${TRAITS[t]}</b>`;stage.append(d);for(const a of[.15,.95,1.75])play('beat',a)}
export const lastOver=stage=>{stage.classList.remove('last');stage.querySelector('.last-word')?.remove()};
// Momentum: whoever is ahead takes over the picture.
export const lead=(b,shown)=>b.order.slice(0,shown).reduce((n,t)=>n+b.rows[t].winner,0);
export const momentum=(stage,n)=>stage.style.setProperty('--lead',Math.max(-4,Math.min(4,n)));
// Ink sweeps off the new page.
export function wipe(){if(calm()||document.querySelector('.intro,.vs'))return;document.querySelector('.ink')?.remove();const d=document.createElement('div');d.className='ink';d.setAttribute('aria-hidden','true');document.body.append(d);setTimeout(()=>d.remove(),620)}
