// Pure rules. No DOM, no storage, no clock. The simulator imports this same file.
import {TRAITS,TRAIT_TYPE,HEROES,VILLAINS,LINES} from './data.js';
export const POWER=6, ROUNDS=7;

export function hash(s){let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}
  h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0}
export function rng(seed){let a=typeof seed==='number'?seed>>>0:hash(seed);
  return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function shuffle(list,seed){const r=rng(seed),a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

const clamp=n=>Math.max(0,Math.min(100,n));
export function finalValue(hero,trait,villain){
  const base=hero.r[trait];let v=base,effect=0;
  if(trait===POWER){
    if(hero.type===villain.weak){v=base*1.25;effect=1}
    else if(hero.type===villain.strong){v=base-25;effect=-1}
  }else if(TRAIT_TYPE[trait]===villain.strong){v=base-15;effect=-1}
  else if(TRAIT_TYPE[trait]===villain.weak&&hero.type===villain.weak){v=base+15;effect=1}
  return{base,value:clamp(Math.round(v)),effect};
}
// Gauntlet growth: +0.7 per earlier win on every trait but Power, never above 96.
export function villainRatings(villain,wins=0){const up=Math.round(0.7*wins);
  return villain.r.map((n,i)=>i===POWER?n:Math.min(96,n+up))}
export function grade(win,score){return win?(score>=90?'S':score>=82?'A':'B'):(score>=35?'C':'D')}

// picks: array of 7 hero ids, indexed by trait
export function battle(picks,vi,wins=0){
  const villain=VILLAINS[vi],vr=villainRatings(villain,wins);
  const rows=picks.map((h,t)=>{const f=finalValue(HEROES[h],t,villain);
    return{trait:t,hero:h,...f,villain:vr[t],gap:f.value-vr[t],winner:f.value>vr[t]?1:f.value<vr[t]?-1:0}});
  const won=rows.filter(r=>r.winner>0).length,lost=rows.filter(r=>r.winner<0).length;
  const score=Math.round(rows.reduce((s,r)=>s+r.value,0)/7),win=won>=4;
  const byGap=rows.slice().sort((a,b)=>b.gap-a.gap||a.trait-b.trait);
  return{rows,won,lost,win,score,grade:grade(win,score),best:byGap[0].trait,worst:byGap[6].trait,
    order:rows.slice().sort((a,b)=>Math.abs(b.gap)-Math.abs(a.gap)||a.trait-b.trait).map(r=>r.trait)};
}

export function story(b,vi){
  const v=VILLAINS[vi].name,nm=t=>HEROES[b.rows[t].hero].name,tr=t=>TRAITS[t].toLowerCase();
  const fill=(s,t)=>s.replaceAll('{v}',v).replaceAll('{n}',nm(t)),out=[];
  out.push(b.won>=6?`${v} expects an easy day and doesn’t get one.`:b.won>=3?`${v} strikes first, and neither side gives an inch.`:`${v} barely slows down.`);
  out.push(b.rows[b.best].gap>0?fill(LINES[TRAITS[b.best]].good,b.best):`Your fighter holds out longest on ${tr(b.best)} from ${nm(b.best)}, but never gets ahead.`);
  out.push(b.rows[b.worst].gap<0?fill(LINES[TRAITS[b.worst]].bad,b.worst):`There’s no weak spot to find: even ${tr(b.worst)} from ${nm(b.worst)} holds up.`);
  const up=b.rows.filter(r=>r.effect>0),down=b.rows.filter(r=>r.effect<0),say=r=>`${tr(r.trait)} from ${nm(r.trait)}`;
  if(up.length)out.push(`${v} has no answer for ${up.slice(0,2).map(say).join(' or ')}.`);
  else if(down.length)out.push(`${v} shrugs off ${say(down[0])}.`);
  out.push(b.won>=5?`When the dust settles, ${v} is the one on the ground.`:b.won===4?'It comes down to the last blow, and it’s yours.':b.won===3?'One better pick might have changed everything.':`${v} walks away, and the city goes dark.`);
  return out;
}

export const deck=(seed)=>shuffle(HEROES.map((_,i)=>i),'deck:'+seed);
export const upgradeDeck=(seed,fight,fighter)=>shuffle(HEROES.map((_,i)=>i).filter(i=>!fighter.includes(i)),`up:${seed}:${fight}`);
export const pickVillain=seed=>Math.floor(rng('villain:'+seed)()*VILLAINS.length);
