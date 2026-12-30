import assert from 'node:assert/strict';import fs from 'node:fs';
import {HEROES,VILLAINS,FOES,TRAITS} from '../app/js/data.js';import * as R from '../app/js/rules.js';import * as E from '../app/js/engine.js';
import {parallel,report,TARGET} from '../tools/sim.mjs';
const ok=(n,m)=>console.log(`PASS ${n} ${m}`),H=n=>{const i=HEROES.findIndex(h=>h.name===n);assert(i>=0,n);return i},V=n=>VILLAINS.findIndex(v=>v.name===n);
const u=R.battle(['Hulk','Quicksilver','Mantis','Okoye','Iron Man','Shuri','Sersi'].map(H),V('Ultron'));
assert.deepEqual(u.rows.map(r=>r.value),[99,98,55,93,84,85,100]);assert.deepEqual(u.rows.map(r=>r.villain),[90,88,72,84,96,94,76]);assert.deepEqual([u.won,u.lost,u.score,u.grade],[4,3,88,'B']);
const t=R.battle(['She-Hulk','Hawkeye','The Ancient One','Winter Soldier','Nebula','Black Widow','Scarlet Witch'].map(H),V('Thanos'));
assert.deepEqual(t.rows.map(r=>r.value),[100,38,96,76,68,70,100]);assert.deepEqual([t.won,t.lost,t.score,t.grade],[3,4,78,'C']);ok(1,'both worked examples exact');
// independent reading of the doc: look each row up by literal text
const md=fs.readFileSync(new URL('../docs/DoomsDraw full game spec.md',import.meta.url),'utf8');
for(const h of HEROES)assert(md.includes(`| ${h.name} | ${h.r.join(' | ')} | ${h.hint} |`),h.name);
for(const v of VILLAINS){assert(md.includes(`| ${v.name} | ${v.weak} | ${v.strong} | ${v.r.join(' | ')} |`),v.name);assert(md.includes(`| ${v.name} | ${v.clue} |`))}
for(const v of FOES.slice(13)){assert(md.includes(`| ${v.name} | ${v.weak} | ${v.strong} | ${v.r.join(' | ')} |`),v.name+' 2');assert(md.includes(`| ${v.name} | ${v.clue} |`),v.name+' 2')}
let type='';for(const l of md.split(/\r?\n/)){if(/^### /.test(l))type=l.slice(4);const h=HEROES.find(h=>l.startsWith(`| ${h.name} | ${h.r[0]} | ${h.r[1]}`));if(h)assert.equal(h.type,type,h.name)}
let n=0;for(const h of HEROES)for(const v of FOES)for(let k=0;k<7;k++){const x=R.finalValue(h,k,v).value;assert(Number.isInteger(x)&&x>=0&&x<=100);n++}
for(const v of FOES)for(let w=0;w<13;w++)assert(R.villainRatings(v,w).every(x=>x<=98));ok(2,`60 heroes and both versions of 13 villains match the doc; ${n} results all within 0-100; villains never above 98`);
{const sw=fs.readFileSync(new URL('../app/sw.js',import.meta.url),'utf8'),dir=fs.readdirSync(new URL('../app/cards/',import.meta.url)).sort(),{heroPic,villainPic}=await import('../app/js/art.js'),want=[...HEROES.map((_,i)=>heroPic(i)),...VILLAINS.map((_,i)=>villainPic(i))].map(x=>x.match(/cards\/([a-z0-9-]+\.svg)/)[1]).sort();
assert.deepEqual(dir,want);assert.equal(new Set(want).size,73);for(const f of want){assert(sw.includes(`'cards/${f}'`),f);const x=fs.readFileSync(new URL('../app/cards/'+f,import.meta.url),'utf8');assert(x.startsWith('<svg'));assert(!/<script|https?:\/\/(?!www\.w3\.org)|Brute|Speedster|Mystic/i.test(x),f)}ok('2b','all 73 characters have one picture each, stored for offline play, with nothing hidden inside')}
for(let i=0;i<20000;i++){const p=R.shuffle([...Array(60).keys()],'d'+i).slice(0,7),v=i%26,a=R.battle(p,v),b=R.battle(p.slice(),v);assert.equal(JSON.stringify([a,R.story(a,v)]),JSON.stringify([b,R.story(b,v)]));
  assert.equal(a.win,a.won>=4);const s=R.story(a,v);assert(s.length===4||s.length===5);assert(!/[{}]|undefined/.test(s.join()))}ok(3,'20,000 battles repeated: same result and story');
// engine: whole gauntlets, no repeats, counting
for(let i=0;i<400;i++){const s=E.fresh();E.open(s,'gauntlet','x','g'+i);let g=s.games.gauntlet,seen=new Set(),b=0;assert.equal(g.vi,0);
  while(g.phase==='draft'){for(const h of E.hand(g)){assert(!seen.has(h));seen.add(h)}if(i%2&&g.reroll){E.reroll(s,g);E.reroll(s,g);assert.equal(g.reroll,0);continue}E.select(s,g,E.hand(g)[0]);E.place(s,g,g.picks.indexOf(null))}
  while(true){b++;assert.equal(s.stats.battles,b);assert.equal(g.log.length,b);assert.deepEqual(g.log.at(-1),{vi:g.vi,picks:g.picks});E.finish(s,g);if(E.done(g))break;E.next(s,g);const base=g.base.slice(),a=E.hand(g);assert(a.every(h=>!base.includes(h)));E.keep(s,g);const c=E.hand(g);assert(c.every(h=>!base.includes(h)&&!a.includes(h)));E.select(s,g,c[0]);E.place(s,g,i%7)}}
ok('3b','400 gauntlet runs through the engine: no repeated draws, one reroll, battles counted once');
{const first=new Set(),later=new Set();for(let i=0;i<600;i++)for(const w of[0,1]){const s=E.fresh();s.stats.wins=w;E.open(s,'solo','x','w'+i);(w?later:first).add(s.games.solo.vi);E.startNew(s,'solo','n'+i);(w?later:first).add(s.games.solo.vi)}
assert.deepEqual([...first].sort(),[0,1,2,3]);assert.equal(later.size,13);ok('3c','Solo uses the first four villains until the first win, then all 13')}
// a run that had beaten all 12 before Doctor Doom was added carries on to him
{const s=E.fresh(),A=['Hulk','Silver Surfer','Scarlet Witch','Captain America','Iron Man','Mister Fantastic','Vision'].map(H),all=HEROES.keys().toArray();let won=null;for(const a of all)for(const b of all){const p=[H('Thor'),a,b,...A.slice(3)];if(new Set(p).size===7&&R.battle(p,11,11).win){won=p;break}}
 s.stats.bestRun=12;s.screen='gauntlet';s.games.gauntlet={id:'o',mode:'gauntlet',seed:'o',phase:'result',vi:11,wins:11,at:21,up:0,picks:won??A,sel:null,reroll:1,shown:7,log:[]};assert(won);assert(E.valid(s));const g=s.games.gauntlet;assert(!E.done(g));E.next(s,g);assert.deepEqual([g.vi,g.wins,g.phase],[12,12,'upgrade']);E.keep(s,g);E.keep(s,g);assert.equal(g.phase,'battle');E.finish(s,g);assert(E.done(g));assert(E.valid(s));ok('3d','an old finished run of 12 opens and carries on to Doctor Doom, who is last')}
{ // two versions: both turn up about evenly, stay put for the whole game, old games keep the first, and only clue, weak type and numbers differ
 let two=0;for(let i=0;i<13000;i++)two+=E.foe({two:1,seed:'s'+i,vi:i%13})>12;assert(two>6200&&two<6800,two);for(let i=0;i<13;i++){assert.equal(E.foe({seed:'x'+i,vi:i}),i);const a=FOES[i],b=FOES[i+13];assert.equal(a.name,b.name);if(a.name!=='Doctor Doom')assert.equal(a.strong,b.strong);assert.notEqual(a.weak,b.weak);assert.notEqual(b.weak,b.strong);assert.notEqual(a.clue,b.clue);assert(!/brute|speedster|mystic|fighter|\btech/i.test(a.clue+b.clue),a.clue+b.clue)}
 ok('3e','two versions of every villain, about even ('+two+' of 13,000), and old games keep the first')}
{ // Solo never repeats any of the last three, also when drafts are dropped, and an old save's villain counts
 const n=Array(13).fill(0);for(let k=0;k<300;k++){const s=E.fresh();if(k%2)s.stats.wins=1;else if(k%4===0){s.games.solo={vi:2,phase:'result'}}const L=s.games.solo?[2]:[];for(let i=0;i<40;i++){if(i===8)s.stats.wins=1;E.startNew(s,'solo',k+':'+i);const v=s.games.solo.vi;assert(!L.slice(-3).includes(v));L.push(v);if(i>12)n[v]++;if(i===20){E.startNew(s,'gauntlet','g'+k);assert.equal(s.recent.at(-1),v)}assert(E.valid({...s,screen:'home'}))}}
 assert(Math.max(...n)/Math.min(...n)<1.25,n.join());ok('3f','12,000 Solo games: never one of the last three villains; each villain comes up '+Math.min(...n)+' to '+Math.max(...n)+' times')}
const N=+(process.env.N||12000),res=await parallel(N,'v1');const o=res.o;fs.writeFileSync(new URL('../tests/balance-latest.txt',import.meta.url),report(res,N,'v1'));
let worst=0,who='';const chk=(a,b,w)=>{const d=Math.abs(a-b);if(d>worst){worst=d;who=w}};for(const k of['random','casual','skilled','all'])chk(o[k].avg,TARGET[k],k);FOES.forEach((v,i)=>{chk(o.skilled.by[i],TARGET.sk[i%13],v.name+(i>12?" 2":"")+' skilled');chk(o.casual.by[i],TARGET.ca[i%13],v.name+(i>12?' 2':'')+' casual')});
assert(worst<=3,`${who} off by ${worst}`);ok(8,`${N*4*FOES.length} battles; furthest from target is ${who}, ${worst.toFixed(1)} points`);
