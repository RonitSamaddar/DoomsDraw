// Takes the README pictures from the real game: node tools/readme-shots.mjs
import {launch} from './lib.mjs';import {serve} from './serve.mjs';import {HEROES,VILLAINS} from '../app/js/data.js';import fs from 'node:fs';
const H=n=>HEROES.findIndex(h=>h.name===n),V=n=>VILLAINS.findIndex(v=>v.name===n);
const team=['Thor','Quicksilver','Wong','Okoye','Rocket Raccoon','Shuri','Invisible Woman'].map(H),part=team.map((h,i)=>[1,3,5].includes(i)?h:null);
const save=(phase,x)=>({v:1,rev:1,screen:'solo',stats:{wins:3,battles:5,best:88,bestRun:4},daily:{},games:{solo:{id:'r',mode:'solo',seed:'readme',phase,vi:V('Hela'),wins:0,at:9,up:0,picks:team,sel:null,reroll:1,shown:7,streak:3,...x}}});
const s=await serve('app',4280),b=await launch(),o=[];
const shot=async(i,st,go)=>{const c=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:1.5,serviceWorkers:'block'}),p=await c.newPage();await p.addInitScript(()=>{sessionStorage['doomsdraw.guide']=1});await p.goto('http://localhost:4280/');if(st){await p.evaluate(s=>localStorage['doomsdraw.save']=JSON.stringify(s),st);await p.reload()}if(go)await go(p);await p.waitForTimeout(i===2?0:2600);o[i]=(await p.screenshot()).toString('base64');await c.close()};
await Promise.all([shot(0),shot(1,save('draft',{picks:part}),p=>p.locator('.card').nth(1).click()),
 shot(2,save('battle',{shown:3}),async p=>{await p.waitForSelector('.sfx');await p.waitForTimeout(260)}),shot(3,save('result'))]);
const p=await b.newPage({viewport:{width:1700,height:800}});await p.setContent(`<body style="margin:0"><div style="display:flex;gap:16px;width:max-content">${o.map(x=>`<img height=780 src="data:image/png;base64,${x}">`).join('')}</div>`);
fs.mkdirSync('screenshots',{recursive:true});await(await p.$('div')).screenshot({path:'screenshots/game.jpg',type:'jpeg',quality:86});await b.close();s.close();
