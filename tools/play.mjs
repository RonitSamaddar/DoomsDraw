// Plays one full game per mode at phone and desktop size, motion on, and logs each game.
import {launch} from './lib.mjs';import {serve} from './serve.mjs';import {HEROES,TRAITS} from '../app/js/data.js';import {P80} from './sim.mjs';import fs from 'node:fs';
fs.mkdirSync('docs',{recursive:true});const out=process.argv[2],s=await serve('app',4210),b=await launch(),log=[];
await Promise.all([['phone',390,844],['desktop',1280,800]].flatMap(([n,w,h])=>['solo','gauntlet','daily'].map(async m=>{
  const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',x=>x.type()==='error'&&err.push(x.text()));
  await p.goto('http://localhost:4210/');await p.click(`[data-v=${m}]`);const L=[`## ${m}, ${n}`];let fights=0,upShot=0;
  const choose=async()=>{const names=await p.locator('.card>b').allTextContents(),ups=await p.locator('[data-do=keep]').count(),slots=await p.$$eval('.slot',e=>e.map(x=>[+x.dataset.v,x.classList.contains('has'),x.querySelector('span').textContent]));let B=[-99];
    for(const[i,x]of names.entries()){const r=HEROES.find(q=>q.name===x).r;for(const[t,has,cur]of slots){if(has&&!ups)continue;const v=ups?r[t]-HEROES.find(q=>q.name===cur).r[t]:r[t]-P80[t];if(v>B[0])B=[v,i,t]}}
    if(ups&&B[0]<=0){await p.click('[data-do=keep]');L.push(`offered ${names.join(', ')}; kept fighter`);return}
    await p.locator('.card').nth(B[1]).click();await p.click(`.slot[data-v="${B[2]}"]`);L.push(`offered ${names.join(', ')}; took ${TRAITS[B[2]]} from ${names[B[1]]}`)};
  while(true){L.push(`vs ${await p.locator('.villain h1').textContent()}: ${await p.locator('.clue').textContent()}`);
    while(await p.locator('.table').count()){if(!upShot&&await p.locator('[data-do=keep]').count()){upShot=1;await p.locator('.card').nth(1).click();await p.waitForTimeout(500);await p.screenshot({path:`${out}/play-${n}-upgrade.png`});await p.locator('.card').nth(1).click()}await choose()}
    if(fights++)await p.click('[data-do=skip]');await p.waitForSelector('.result',{timeout:30000});L.push(await p.locator('.head').innerText().then(x=>x.replace(/\n/g,', ')),await p.locator('.story').innerText().then(x=>x.replace(/\s*\n\s*/g,' ')));
    if(!await p.locator('[data-do=next]').count())break;await p.click('[data-do=next]')}
  await p.waitForTimeout(900);await p.screenshot({path:`${out}/play-${n}-${m}.png`});L.push(`fights ${fights}, errors ${err.length} ${err}`);log.push(L.join('\n'));console.log(m,n,L.at(-3),'|',L.at(-1));await c.close()})));
fs.writeFileSync('docs/play-log.md',log.sort().join('\n\n'));await b.close();s.close();
