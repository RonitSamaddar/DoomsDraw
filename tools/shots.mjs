import {launch} from './lib.mjs';import {serve} from './serve.mjs';
const out=process.argv[2],only=process.argv[3],s=await serve('app',+(process.env.P||4191)),b=await launch();
const jobs=[['p',390,844,'light'],['s',320,568,'dark'],['d',1280,800,'light'],['t',768,1024,'dark']].filter(j=>!only||only.includes(j[0]));
await Promise.all(jobs.map(async([n,w,h,c])=>{const x=await b.newContext({viewport:{width:w,height:h},colorScheme:c,deviceScaleFactor:n==='p'?2:1,hasTouch:w<700}),p=await x.newPage();p.on('console',m=>['error','warning'].includes(m.type())&&console.log(n,m.text()));p.on('pageerror',e=>console.log(n,'ERR',e.message));
 const shot=async k=>{await p.waitForTimeout(700);await p.screenshot({path:`${out}/${n}-${k}.png`})};
 await p.goto('http://localhost:'+(process.env.P||4191)+'/');await shot('1home');await p.click('[data-v=solo]');await shot('2draft');
 for(let i=0;i<7;i++){await p.click('.card >> nth=1');if(i===4)await shot('3pick');await p.click('.slot.lit >> nth=0');if(i<6)await p.waitForTimeout(250)}
 await p.waitForFunction(()=>document.querySelectorAll('.row.hit,.row.won,.row.lost').length>=4,null,{timeout:20000});await p.waitForTimeout(120);await p.screenshot({path:`${out}/${n}-4fight.png`});
 await p.click('[data-do=skip]');await p.waitForTimeout(400);await shot('5result');await p.screenshot({path:`${out}/${n}-6full.png`,fullPage:true});await x.close()}));
await b.close();s.close();
