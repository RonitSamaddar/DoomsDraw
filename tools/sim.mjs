// Balance simulator. Uses the game's own rules.js.
import {HEROES,VILLAINS,FOES,TRAIT_TYPE,TRAITS} from '../app/js/data.js';
import {battle,finalValue,deck,rng,upgradeDeck,POWER} from '../app/js/rules.js';
import {pathToFileURL} from 'node:url';import {CONFIG} from './parallel.mjs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
const TYPES=['Brute','Speedster','Mystic','Fighter','Tech'];
export const P80=TRAITS.map((_,t)=>{const a=HEROES.map(h=>h.r[t]).sort((x,y)=>x-y),k=.8*59,f=Math.floor(k);return a[f]+(a[f+1]-a[f])*(k-f)});
export const PLAYERS={random:{},casual:{sd:22,clue:.5},skilled:{sd:8,clue:.5},all:{sd:0,know:true}};
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
export function brain(p,vi,r){
  if(p.random||!('sd'in p))return null;
  const seen=HEROES.map(h=>h.r.map(x=>x+gauss(r)*p.sd)),v=FOES[vi];
  const o=TYPES.filter(t=>t!==v.weak),guess=[v.weak,o[Math.floor(r()*4)]],q=TYPES.filter(t=>t!==v.strong),avoid=[v.strong,q[Math.floor(r()*4)]];
  return (h,t)=>{const H=HEROES[h];if(p.know)return finalValue(H,t,v).value-P80[t];
    let x=seen[h][t];if(p.clue&&guess.includes(H.type)){if(t===POWER)x*=1+.25*p.clue;else x+=(TRAIT_TYPE[t]===H.type?15:12)*p.clue}
    if(p.clue&&avoid.includes(H.type))x-=(t===POWER?25:12)*p.clue;
    return x-P80[t]}}
export function draft(pn,vi,seed,opt={}){
  const p=PLAYERS[pn],r=rng('p:'+seed),val=brain(p,vi,r),d=deck(seed),picks=Array(7).fill(null);let at=0,re=opt.noReroll?0:1;const log=opt.log;
  for(let k=0;k<7;k++){
    let hand=d.slice(at,at+3);at+=3;const open=picks.map((x,i)=>x===null?i:-1).filter(i=>i>=0);
    const best=h=>{if(!val)return{h:h[Math.floor(r()*3)],t:open[Math.floor(r()*open.length)],s:99};let b={s:-1e9};for(const x of h)for(const t of open){const s=val(x,t);if(s>b.s)b={h:x,t,s}}return b};
    let b=best(hand);if(log)hand.forEach(h=>log.off[h]++);
    if(val&&re&&b.s<3){re=0;hand=d.slice(at,at+3);at+=3;b=best(hand);if(log)hand.forEach(h=>log.off[h]++)}
    picks[b.t]=b.h;if(log){log.take[b.h]++;log.slot[b.h][b.t]++}
  }return{picks,val}}
export const newLog=()=>({off:Array(60).fill(0),take:Array(60).fill(0),slot:HEROES.map(()=>Array(7).fill(0))});
export function run(n,seed0,log,only=Object.keys(PLAYERS)){
  const out={};for(const pn of only){const by=[],g={S:0,A:0,B:0,C:0,D:0},won=Array(8).fill(0);
    for(let vi=0;vi<FOES.length;vi++){let w=0;for(let i=0;i<n;i++){const{picks}=draft(pn,vi,`${seed0}:${pn}:${vi}:${i}`,{log:pn==='skilled'?log:null});const b=battle(picks,vi);if(b.win)w++;g[b.grade]++;won[b.won]++}by.push(w/n*100)}
    out[pn]={avg:by.reduce((a,b)=>a+b)/FOES.length,by,g:Object.fromEntries(Object.entries(g).map(([k,x])=>[k,x/n/FOES.length*100])),won:won.map(x=>x/n/FOES.length*100)}}
  return out}
export function gauntlet(pn,seed){
  const at=w=>w+(rng(`version:${seed}:${w}`)()<.5?VILLAINS.length:0);let{picks,val}=draft(pn,at(0),seed),wins=0;const p=PLAYERS[pn];
  while(true){if(!battle(picks,at(wins),wins).win)return wins;wins++;if(wins===VILLAINS.length)return wins;
    const v=brain(p,at(wins),rng(`g:${seed}:${wins}`)),d=upgradeDeck(seed,wins,picks);
    for(let k=0;k<2;k++){if(!v)continue;let b={s:0};for(const h of d.slice(k*3,k*3+3))for(let t=0;t<7;t++){const s=v(h,t)-v(picks[t],t);if(s>b.s)b={h,t,s}}if(b.h!==undefined)picks[b.t]=b.h}}}
export const TARGET={random:2,casual:47,skilled:78,all:91,
 sk:[100,99,98,92,88,83,78,73,67,61,62,58,53],ca:[89,83,79,55,54,45,40,37,32,26,27,24,20]};
// Runs each player type on its own core.
const gaunt=(pn,seed,n)=>{const c=Array(VILLAINS.length+1).fill(0);for(let i=0;i<n;i++)c[gauntlet(pn,seed+i)]++;return c.map(x=>x/n*100)};
if(!isMainThread&&workerData?.sim){const{pn,n,seed,g}=workerData,log=newLog();parentPort.postMessage(g?{g:gaunt(pn,seed,g)}:{o:run(n,seed,log,[pn])[pn],log})}
let free=+(process.env.SIM_WORKERS||CONFIG.normal.simWorkers);const queue=[];
const work=async d=>{if(free>0)free--;else await new Promise(r=>queue.push(r));try{return await new Promise((ok,no)=>new Worker(new URL(import.meta.url),{workerData:{sim:1,...d}}).on('message',ok).on('error',no))}finally{const n=queue.shift();n?n():free++}};
export async function parallel(n,seed,g=4000){const ps=Object.keys(PLAYERS),r=await Promise.all([...ps.map(pn=>work({pn,n,seed})),...['casual','skilled','all'].map(pn=>work({pn,seed,g}))]);
  return{o:Object.fromEntries(ps.map((p,i)=>[p,r[i].o])),log:r[2].log,g:{casual:r[4].g,skilled:r[5].g,all:r[6].g}}}
export function report({o,log,g},n,seed){const L=[`${n} games per villain per player (${n*4*FOES.length} battles), seed ${seed}`];
  for(const k of Object.keys(PLAYERS))L.push(`${k.padEnd(9)}${o[k].avg.toFixed(1)} target ${TARGET[k]}  grades ${Object.entries(o[k].g).map(([a,b])=>a+' '+b.toFixed(1)).join(' ')}  traits won 0-7: ${o[k].won.map(x=>x.toFixed(0)).join(' ')}`);
  FOES.forEach((v,i)=>L.push(`${(v.name+(i>12?" 2":"")).padEnd(20)} skilled ${o.skilled.by[i].toFixed(1)}/${TARGET.sk[i%13]}  casual ${o.casual.by[i].toFixed(1)}/${TARGET.ca[i%13]}  all ${o.all.by[i].toFixed(1)}`));
  for(const k in g)L.push(`gauntlet ${k} clears ${g[k].at(-1).toFixed(1)}%  ends after n wins: ${g[k].map(x=>x.toFixed(0)).join(' ')}`);
  const r=HEROES.map((h,i)=>[h.name,log.take[i]/log.off[i]*100]).sort((a,b)=>a[1]-b[1]);L.push('pick rate (skilled): '+r.map(x=>x[0]+' '+x[1].toFixed(0)).join(', '));return L.join('\n')}
if(isMainThread&&import.meta.url===pathToFileURL(process.argv[1]).href){const n=+(process.argv[2]||8000),seed=process.argv[3]||'base';console.log(report(await parallel(n,seed),n,seed))}
