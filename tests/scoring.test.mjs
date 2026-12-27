// Type effects, grades, best possible and streaks, checked against separate, plain readings of each rule.
import assert from 'node:assert/strict';import {HEROES as H,VILLAINS as V,TRAIT_TYPE as TT} from '../app/js/data.js';import * as R from '../app/js/rules.js';import * as E from '../app/js/engine.js';
const ok=(n,m)=>console.log('PASS',n,m),clamp=x=>Math.max(0,Math.min(100,x));let n=0,oddities=new Set();
for(const h of H)for(const v of V)for(let t=0;t<7;t++){const b=h.r[t],w=h.type===v.weak,s=h.type===v.strong;let want;
  if(t===6)want=w?Math.round(b*1.25):s?b-25:b;
  else if(TT[t]===v.strong)want=b-15;
  else if(w)want=b+(TT[t]===v.weak?15:12);else if(s)want=b-12;else want=b;
  const got=R.finalValue(h,t,v).value;if(got!==clamp(want)){oddities.add(`${h.name} ${t} ${v.name}: got ${got}, plain reading ${clamp(want)}`)}n++}
assert.equal(oddities.size,0,[...oddities].slice(0,5).join());ok('T1',n+' type effects match a plain reading of the rule');
for(let w=0;w<8;w++)assert.equal(R.grade(w),['D','D','D','C','B','A','S','S'][w]);ok('T2','grades by traits won');
const perms=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p])),P=perms([0,1,2,3,4,5,6]);
for(let g=0;g<120;g++){const s=E.fresh();E.open(s,'solo','x','b'+g);const q=s.games.solo;let k=0;while(q.phase==='draft'){if(g%2&&k===3&&q.reroll)E.reroll(s,q);E.select(s,q,E.hand(q)[(g+k)%3]);E.place(s,q,q.picks.indexOf(null));k++}
  const hs=E.hands(q),v=V[q.vi];assert.equal(hs.length,7);q.picks.forEach((p,i)=>assert(hs[i].includes(p)));
  const win=hs.map(h=>[0,1,2,3,4,5,6].map(t=>h.some(i=>R.finalValue(H[i],t,v).value>v.r[t])));let best=0;for(const p of P){let c=0;for(let i=0;i<7;i++)c+=win[i][p[i]];if(c>best)best=c}
  assert.equal(R.possible(hs,q.vi),best);assert(best>=R.battle(q.picks,q.vi).won)}
ok('T3','best possible equals trying all 5,040 orders, 120 games, with and without a reroll');
{const s=E.fresh();let cur=0,top=0;for(let g=0;g<400;g++){E.startNew(s,'solo','s'+g);const q=s.games.solo;while(q.phase==='draft'){const h=E.hand(q)[0];E.select(s,q,h);let t=q.picks.indexOf(null);q.picks.forEach((p,i)=>{if(p===null&&H[h].r[i]>H[h].r[t])t=i});E.place(s,q,t)}
  const w=R.battle(q.picks,q.vi).win;cur=w?cur+1:0;top=Math.max(top,cur);assert.equal(s.stats.streak,cur);assert.equal(s.stats.bestStreak,top);E.finish(s,q)}
 s.stats.streak=3;E.startNew(s,'solo','d1');assert.equal(s.stats.streak,3);E.startNew(s,'solo','d2');assert.equal(s.stats.streak,0);
 s.stats.streak=3;E.startNew(s,'gauntlet','d3');assert.equal(s.stats.streak,3);ok('T4','Solo streaks over 400 games (best '+top+'); dropping a draft ends one, other modes do not')}
{const d=(...k)=>({daily:Object.fromEntries(k.map(x=>[x,{grade:'B'}]))}),q=E.dailyStreak;assert.equal(q(d('2026-12-30','2026-12-31','2027-01-01'),'2027-01-01'),3);assert.equal(q(d('2026-12-30','2026-12-31'),'2027-01-01'),2);assert.equal(q(d('2026-12-30'),'2027-01-01'),0);assert.equal(q(d('2028-02-28','2028-02-29','2028-03-01'),'2028-03-01'),3);assert.equal(q({daily:{'2027-01-01':{opened:true}}},'2027-01-01'),0);ok('T5','daily streaks across new year, leap day, gaps and unfinished days')}
