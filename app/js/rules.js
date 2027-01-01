// Pure rules. No DOM, no storage, no clock. The simulator imports this same file.
import {TRAITS,TRAIT_TYPE,HEROES,FOES} from './data.js';
export const POWER=6, ROUNDS=7, GROWTH=0.35;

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
  else if(hero.type===villain.weak){v=base+(TRAIT_TYPE[trait]===villain.weak?15:12);effect=1}
  else if(hero.type===villain.strong){v=base-12;effect=-1}
  return{base,value:clamp(Math.round(v)),effect};
}
// Gauntlet growth: +GROWTH per earlier win on every trait but Power, never above 98.
export function villainRatings(villain,wins=0){const up=Math.round(GROWTH*wins);
  return villain.r.map((n,i)=>i===POWER?n:Math.min(98,n+up))}
export const grade=won=>won>=6?'S':won===5?'A':won===4?'B':won===3?'C':'D';

// vi: a place in FOES. picks: array of 7 hero ids, indexed by trait
export function battle(picks,vi,wins=0){
  const villain=FOES[vi],vr=villainRatings(villain,wins);
  const rows=picks.map((h,t)=>{const f=finalValue(HEROES[h],t,villain);
    return{trait:t,hero:h,...f,villain:vr[t],gap:f.value-vr[t],winner:f.value>vr[t]?1:f.value<vr[t]?-1:0}});
  const won=rows.filter(r=>r.winner>0).length,lost=rows.filter(r=>r.winner<0).length;
  const score=Math.round(rows.reduce((s,r)=>s+r.value,0)/7),win=won>=4;
  const byGap=rows.slice().sort((a,b)=>b.gap-a.gap||a.trait-b.trait);
  return{rows,won,lost,win,score,grade:grade(won),best:byGap[0].trait,worst:byGap[6].trait,
    order:rows.slice().sort((a,b)=>Math.abs(b.gap)-Math.abs(a.gap)||a.trait-b.trait).map(r=>r.trait)};
}

// The most traits any fighter built from these hands could have won. hands: 7 lists of 3 hero ids, one pick from each.
export function possible(hands,vi){const v=FOES[vi];let D=new Map([[0,0]]);
  for(const h of hands){const N=new Map();for(const[m,n]of D)for(let t=0;t<7;t++)if(!(m>>t&1)){const k=m|1<<t,x=n+(h.some(i=>finalValue(HEROES[i],t,v).value>v.r[t])?1:0);if((N.get(k)??-1)<x)N.set(k,x)}D=N}
  return D.get(127)}
export const deck=(seed)=>shuffle(HEROES.map((_,i)=>i),'deck:'+seed);
export const upgradeDeck=(seed,fight,fighter)=>shuffle(HEROES.map((_,i)=>i).filter(i=>!fighter.includes(i)),`up:${seed}:${fight}`);
