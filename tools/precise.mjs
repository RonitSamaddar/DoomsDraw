// 40,000 games per villain for the skilled and casual players, to separate real gaps from noise.
import {Worker} from 'node:worker_threads';import {VILLAINS} from '../app/js/data.js';import {TARGET} from './sim.mjs';
const go=(pn,seed)=>new Promise((ok,no)=>new Worker(new URL('./sim.mjs',import.meta.url),{workerData:{sim:1,pn,n:8000,seed}}).on('message',m=>ok(m.o)).on('error',no));
const seeds=['p1','p2','p3','p4','p5'],mean=a=>a.reduce((x,y)=>x+y)/a.length;
for(const pn of['skilled','casual']){const r=await Promise.all(seeds.map(s=>go(pn,s))),T=pn==='skilled'?TARGET.sk:TARGET.ca;
 console.log(pn,'average',mean(r.map(x=>x.avg)).toFixed(2),'target',TARGET[pn]);console.log(VILLAINS.map((v,i)=>{const m=mean(r.map(x=>x.by[i]));return`  ${v.name} ${m.toFixed(1)}/${T[i]} (${(m-T[i]).toFixed(1)})`}).join('\n'))}
