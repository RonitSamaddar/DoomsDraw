// Type effects, grades, best possible and streaks, checked against separate, plain readings of each rule.
import assert from 'node:assert/strict';import {HEROES as H,FOES as V,TRAIT_TYPE as TT} from '../app/js/data.js';import * as R from '../app/js/rules.js';import * as E from '../app/js/engine.js';import * as M from '../app/js/modes.js';
const ok=(n,m)=>console.log('PASS',n,m),clamp=x=>Math.max(0,Math.min(100,x));let n=0,oddities=new Set();
for(const h of H)for(const v of V)for(let t=0;t<7;t++){const b=h.r[t],w=h.type===v.weak,s=h.type===v.strong;let want;
  if(t===6)want=w?Math.round(b*1.25):s?b-25:b;
  else if(TT[t]===v.strong)want=b-15;
  else if(w)want=b+(TT[t]===v.weak?15:12);else if(s)want=b-12;else want=b;
  const got=R.finalValue(h,t,v).value;if(got!==clamp(want)){oddities.add(`${h.name} ${t} ${v.name}: got ${got}, plain reading ${clamp(want)}`)}n++}
assert.equal(oddities.size,0,[...oddities].slice(0,5).join());ok('T1',n+' type effects match a plain reading of the rule');
for(let w=0;w<8;w++)assert.equal(R.grade(w),['D','D','D','C','B','A','S','S'][w]);ok('T2','grades by traits won');
// Best possible, the long way: every one of the 2,187 ways to choose a hero from each hand, and every way to share out the traits.
const seen={};for(let g=0;g<90;g++){const s=E.fresh();s.stats.battles=g%3?9:0;E.startNew(s,'solo','b'+g);const q=s.games.solo;if(q.tw?.k==='called')continue;seen[q.tw?.k||'plain']=(seen[q.tw?.k||'plain']||0)+1;
  let k=0;while(q.phase==='draft'){if(g%2&&k===3&&q.reroll&&q.tw?.k!=='four')E.reroll(s,q);const h=E.hand(q);E.select(s,q,h[(g+k)%h.length]);E.place(s,q,q.picks.indexOf(null));k++}
  const hs=E.hands(q),v=R.foeOf(E.foe(q));assert.equal(hs.length,7);q.picks.forEach((p,i)=>assert(hs[i].includes(p)));
  const plus=q.tw?.k==='friends'?10:5,wins=(h,link)=>{let m=0;for(let t=0;t<7;t++){let x=R.worth(h,t,v,false).value;if(link)x=Math.min(100,x+plus);if(v.upside===t?x<v.r[t]:x>v.r[t])m|=1<<t}return m},W=new Map(hs.flat().map(h=>[h,[wins(h,false),wins(h,true)]]));
  let best=0;const set=[];const choose=i=>{if(i===7){const M=set.map(h=>W.get(h)[R.partners(h,set.filter(x=>x!==h)).length?1:0]);let at=new Int8Array(128).fill(-1);at[0]=0;for(const m of M){const to=new Int8Array(128).fill(-1);for(let b=0;b<128;b++)if(at[b]>=0)for(let t=0;t<7;t++)if(!(b>>t&1)){const c=at[b]+(m>>t&1);if(c>to[b|1<<t])to[b|1<<t]=c}at=to}if(at[127]>best)best=at[127];return}for(const h of hs[i]){set.push(h);choose(i+1);set.pop()}};choose(0);
  assert.equal(R.possible(hs,E.foe(q)),best,`game ${g} ${q.tw?.k||''}`);assert(best>=E.raw(q).won)}
ok('T3','best possible equals trying every choice and every order, with chemistry: '+Object.entries(seen).map(([k,n])=>k+' '+n).join(', '));
{const s=E.fresh();let cur=0,top=0;for(let g=0;g<400;g++){E.startNew(s,'solo','s'+g);const q=s.games.solo;while(q.phase==='draft'){const h=E.hand(q)[0];E.select(s,q,h);let t=q.picks.indexOf(null);q.picks.forEach((p,i)=>{if(p===null&&H[h].r[i]>H[h].r[t])t=i});if(q.tw?.k==='called')t=M.callOrder(q.seed)[q.picks.filter(p=>p!==null).length];assert(E.place(s,q,t)!==false);assert(q.phase!=='draft'||q.sel===null,'not placed')}
  const w=E.raw(q).win;cur=w?cur+1:0;top=Math.max(top,cur);assert.equal(s.stats.streak,cur);assert.equal(s.stats.bestStreak,top);E.finish(s,q)}
 s.stats.streak=3;E.startNew(s,'solo','d1');assert.equal(s.stats.streak,3);E.startNew(s,'solo','d2');assert.equal(s.stats.streak,0);
 s.stats.streak=3;E.startNew(s,'gauntlet','d3');assert.equal(s.stats.streak,3);ok('T4','Solo streaks over 400 games (best '+top+'); dropping a draft ends one, other modes do not')}
{const g={},s=E.retire({screen:'daily',daily:{a:1},games:{daily:{},solo:g}});assert.equal(s.screen,'home');assert.deepEqual(Object.keys(s.games),['solo']);assert.deepEqual(s.daily,{a:1});assert.equal(E.retire({screen:'solo',games:{}}).screen,'solo');ok('T5','an old Daily game is put away, its results and other games kept')}
