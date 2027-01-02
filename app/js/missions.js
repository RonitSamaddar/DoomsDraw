// Three missions at a time. Pure, like the rules. None of them says or hints at a hidden type or rating.
import {HEROES,TRAITS,VILLAINS} from './data.js';
import {rng,links,guardOf} from './rules.js';
const id=n=>HEROES.findIndex(h=>h.name===n),team=a=>a.map(id);
export const TEAMS={
  Avengers:team(['Captain America','Iron Man','Thor','Hulk','Black Widow','Hawkeye','Vision','Scarlet Witch','Quicksilver','War Machine','Sam Wilson','Ant-Man','The Wasp','Captain Marvel','Spider-Man','Black Panther','Hank Pym']),
  Guardians:team(['Star-Lord','Gamora','Drax','Groot','Rocket Raccoon','Mantis','Nebula','Adam Warlock']),
  'Fantastic Four':team(['Mister Fantastic','Invisible Woman','Human Torch','The Thing']),
  'Wakandans':team(['Black Panther','Shuri','Okoye','M’Baku']),
  'spellcasters':team(['Doctor Strange','Wong','Mordo','The Ancient One','Scarlet Witch','Agatha Harkness','Wiccan','Loki','Sylvie']),
  'Asgardians':team(['Thor','Loki','Valkyrie','Sylvie'])};
const has=(p,t)=>p.filter(h=>TEAMS[t].includes(h)).length,won=(b,...t)=>t.every(n=>b.rows[TRAITS.indexOf(n)].winner>0);
// n: how many times it must happen. ok: did this match count? x is {mode,b,g,picks,pairs}
export const POOL=[
  {k:'solo3',t:'Win 3 matches in Fight',n:3,s:1,ok:x=>x.mode==='solo'&&x.b.win},
  {k:'row2',t:'Win 2 matches in a row in Fight',n:1,s:1,ok:x=>x.mode==='solo'&&x.b.win&&x.g.streak>=2},
  {k:'row4',t:'Win 4 matches in a row in Fight',n:1,s:3,ok:x=>x.mode==='solo'&&x.b.win&&x.g.streak>=4},
  {k:'noroll',t:'Win without using your reroll',n:1,s:1,ok:x=>/solo|double|deal/.test(x.mode)&&x.b.win&&!!x.g.reroll},
  {k:'av3',t:'Win with 3 Avengers in your fighter',n:1,s:1,ok:x=>x.b.win&&has(x.picks,'Avengers')>=3},
  {k:'gu2',t:'Win with 2 Guardians of the Galaxy',n:1,s:2,ok:x=>x.b.win&&has(x.picks,'Guardians')>=2},
  {k:'ff',t:'Win with one of the Fantastic Four',n:1,s:1,ok:x=>x.b.win&&has(x.picks,'Fantastic Four')>=1},
  {k:'wk',t:'Win with someone from Wakanda',n:1,s:1,ok:x=>x.b.win&&has(x.picks,'Wakandans')>=1},
  {k:'sp2',t:'Win with 2 spellcasters',n:1,s:2,ok:x=>x.b.win&&has(x.picks,'spellcasters')>=2},
  {k:'as',t:'Win with someone from Asgard',n:1,s:1,ok:x=>x.b.win&&has(x.picks,'Asgardians')>=1},
  {k:'a5',t:'Earn an A or better twice',n:2,s:2,ok:x=>x.b.won>=5},
  {k:'s6',t:'Earn an S',n:1,s:3,ok:x=>x.b.won>=6},
  {k:'str',t:'Win both Strength and Speed in one match',n:1,s:1,ok:x=>won(x.b,'Strength','Speed')},
  {k:'mag',t:'Win both Magic and Tech in one match',n:1,s:1,ok:x=>won(x.b,'Magic','Tech')},
  {k:'int',t:'Win Intelligence, Combat and Power in one match',n:1,s:2,ok:x=>won(x.b,'Intelligence','Combat','Power')},
  {k:'ch3',t:'Put 3 chemistry pairs in one fighter',n:1,s:1,ok:x=>x.pairs.length>=3},
  {k:'ch6',t:'Put 6 chemistry pairs in one fighter',n:1,s:3,ok:x=>x.pairs.length>=6},
  {k:'new5',t:'Add 5 new pairs to your album',n:5,s:1,ok:x=>x.g.found?.length||0},
  {k:'g3',t:'Beat 3 villains in one gauntlet',n:1,s:2,ok:x=>x.mode==='gauntlet'&&x.b.win&&x.g.wins>=2},
  {k:'g6',t:'Beat 6 villains in one gauntlet',n:1,s:3,ok:x=>x.mode==='gauntlet'&&x.b.win&&x.g.wins>=5},
  {k:'dt',t:'Win a Double trouble match',n:1,s:2,ok:x=>x.mode==='double'&&x.b.win},
  {k:'dt4',t:'In Double trouble, win a trait from each villain',n:1,s:1,ok:x=>x.mode==='double'&&new Set(x.b.rows.filter(r=>r.winner>0).map(r=>guardOf(x.f,r.trait)%VILLAINS.length)).size===2},
  {k:'close',t:'Win by a single trait, 4 to 3',n:1,s:1,ok:x=>x.b.won===4&&x.b.lost===3},
  {k:'snap',t:'Win a match after the Snap',n:1,s:2,ok:x=>x.mode==='snap'&&x.b.win},
  {k:'deal',t:'Take one of Doom’s offers and still beat him',n:1,s:2,ok:x=>x.mode==='deal'&&x.b.win&&x.g.taken.length>0},
  {k:'nodeal',t:'Beat Doom without taking his offers',n:1,s:3,ok:x=>x.mode==='deal'&&x.b.win&&!x.g.taken.length},
  {k:'loop',t:'Break the time loop within 4 tries',n:1,s:2,ok:x=>x.mode==='loop'&&x.b.win&&x.g.loop<5},
  {k:'side',t:'Win as the villain',n:1,s:1,ok:x=>x.mode==='side'&&x.b.win},
  {k:'twist',t:'Win 2 matches with a twist in Fight',n:2,s:1,ok:x=>x.mode==='solo'&&!!x.g.tw&&x.b.win}];
export const byKey=k=>POOL.find(m=>m.k===k);
export const RANKS=[[0,'Recruit'],[5,'Scout'],[12,'Agent'],[22,'Defender'],[35,'Champion'],[55,'Legend']];
export const rankOf=s=>{const i=RANKS.findLastIndex(r=>s>=r[0]);return{name:RANKS[i][1],next:RANKS[i+1]?.[0]??null,nextName:RANKS[i+1]?.[1]}};
const draw=(s,n)=>{const q=s.quests,busy=new Set([...q.now.map(m=>m.k),...q.last]),c=POOL.filter(m=>!busy.has(m.k)&&(q.stars>4||m.s<3));return{k:c[Math.floor(rng('mission:'+q.seed+':'+q.n++)()*c.length)].k,n:0}};
export function ready(s,seed){if(s.quests)return;s.quests={seed:String(seed),n:0,stars:0,done:0,last:[],now:[]};while(s.quests.now.length<3)s.quests.now.push(draw(s))}
function renew(s,i){const q=s.quests;q.last=[...q.last,q.now[i].k].slice(-6);q.now[i]=draw(s)}
export function swap(s,k){const i=s.quests?.now.findIndex(m=>m.k===k);if(i>=0)renew(s,i)}
// Called once per match, in the same write that ends the picking. Leaves on the match what to show later.
export function score(s,x){if(!s.quests)return;const out=[];s.quests.now.forEach((m,i)=>{const M=byKey(m.k),d=x.mode==='side'&&m.k!=='side'?0:Number(M.ok(x))||0;if(!d)return;m.n=Math.min(M.n,m.n+d);out.push({k:m.k,n:m.n,done:m.n>=M.n});if(m.n>=M.n){s.quests.stars+=M.s;s.quests.done++;renew(s,i)}});x.g.quests=out}
export const valid=q=>q===undefined||!!q&&Array.isArray(q.now)&&q.now.length===3&&q.now.every(m=>byKey(m.k)&&m.n>=0)&&Array.isArray(q.last)&&q.stars>=0&&typeof q.seed==='string';
