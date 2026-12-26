import assert from 'node:assert/strict';import fs from 'node:fs';
import {HEROES,VILLAINS,TRAITS} from '../app/js/data.js';import * as R from '../app/js/rules.js';import * as E from '../app/js/engine.js';
import {parallel,report,TARGET} from '../tools/sim.mjs';
const ok=(n,m)=>console.log(`PASS ${n} ${m}`),H=n=>{const i=HEROES.findIndex(h=>h.name===n);assert(i>=0,n);return i},V=n=>VILLAINS.findIndex(v=>v.name===n);
const u=R.battle(['Hulk','Quicksilver','Mantis','Okoye','Iron Man','Shuri','Sersi'].map(H),V('Ultron'));
assert.deepEqual(u.rows.map(r=>r.value),[99,98,55,93,84,97,100]);assert.deepEqual(u.rows.map(r=>r.villain),[90,88,72,84,96,94,76]);assert.deepEqual([u.won,u.lost,u.score,u.grade],[5,2,89,'A']);
const t=R.battle(['She-Hulk','Hawkeye','The Ancient One','Winter Soldier','Nebula','Black Widow','Scarlet Witch'].map(H),V('Thanos'));
assert.deepEqual(t.rows.map(r=>r.value),[100,50,96,76,80,82,100]);assert.deepEqual([t.won,t.lost,t.score,t.grade],[3,4,83,'C']);ok(1,'both worked examples exact');
// independent reading of the doc: look each row up by literal text
const md=fs.readFileSync(new URL('../docs/DoomsDraw full game spec.md',import.meta.url),'utf8');
for(const h of HEROES)assert(md.includes(`| ${h.name} | ${h.r.join(' | ')} | ${h.hint} |`),h.name);
for(const v of VILLAINS){assert(md.includes(`| ${v.name} | ${v.weak} | ${v.strong} | ${v.r.join(' | ')} |`),v.name);assert(md.includes(`| ${v.name} | ${v.clue} |`))}
let type='';for(const l of md.split(/\r?\n/)){if(/^### /.test(l))type=l.slice(4);const h=HEROES.find(h=>l.startsWith(`| ${h.name} | ${h.r[0]} | ${h.r[1]}`));if(h)assert.equal(h.type,type,h.name)}
let n=0;for(const h of HEROES)for(const v of VILLAINS)for(let k=0;k<7;k++){const x=R.finalValue(h,k,v).value;assert(Number.isInteger(x)&&x>=0&&x<=100);n++}
for(const v of VILLAINS)for(let w=0;w<12;w++)assert(R.villainRatings(v,w).every(x=>x<=96));ok(2,`60 heroes and 12 villains match the doc; ${n} results all within 0-100; villains never above 96`);
for(let i=0;i<20000;i++){const p=R.shuffle([...Array(60).keys()],'d'+i).slice(0,7),v=i%12,a=R.battle(p,v),b=R.battle(p.slice(),v);assert.equal(JSON.stringify([a,R.story(a,v)]),JSON.stringify([b,R.story(b,v)]));
  assert.equal(a.win,a.won>=4);const s=R.story(a,v);assert(s.length===4||s.length===5);assert(!/[{}]|undefined/.test(s.join()))}ok(3,'20,000 battles repeated: same result and story');
// engine: whole gauntlets, no repeats, counting
for(let i=0;i<400;i++){const s=E.fresh();E.open(s,'gauntlet','x','g'+i);let g=s.games.gauntlet,seen=new Set(),b=0;assert.equal(g.vi,0);
  while(g.phase==='draft'){for(const h of E.hand(g)){assert(!seen.has(h));seen.add(h)}if(i%2&&g.reroll){E.reroll(s,g);E.reroll(s,g);assert.equal(g.reroll,0);continue}E.select(s,g,E.hand(g)[0]);E.place(s,g,g.picks.indexOf(null))}
  while(true){b++;assert.equal(s.stats.battles,b);E.finish(s,g);if(E.done(g))break;E.next(s,g);const base=g.base.slice(),a=E.hand(g);assert(a.every(h=>!base.includes(h)));E.keep(s,g);const c=E.hand(g);assert(c.every(h=>!base.includes(h)&&!a.includes(h)));E.select(s,g,c[0]);E.place(s,g,i%7)}}
ok('3b','400 gauntlet runs through the engine: no repeated draws, one reroll, battles counted once');
const N=+(process.env.N||24000),res=await parallel(N,'v1');const o=res.o;fs.writeFileSync(new URL('../tests/balance-latest.txt',import.meta.url),report(res,N,'v1'));
let worst=0,who='';const chk=(a,b,w)=>{const d=Math.abs(a-b);if(d>worst){worst=d;who=w}};for(const k of['random','casual','skilled','all'])chk(o[k].avg,TARGET[k],k);VILLAINS.forEach((v,i)=>{chk(o.skilled.by[i],TARGET.sk[i],v.name+' skilled');chk(o.casual.by[i],TARGET.ca[i],v.name+' casual')});
assert(worst<=3,`${who} off by ${worst}`);ok(8,`${N*48} battles; furthest from target is ${who}, ${worst.toFixed(1)} points`);
