// Pure rules. No DOM, no storage, no clock. The simulator imports this same file.
import {TRAITS,TRAIT_TYPE,HEROES,FOES} from './data.js';
import {PAIR} from './lines.js';
export const POWER=6, ROUNDS=7, GROWTH=0.35, BOOST=5, RAISE=4, RAISE2=1, GROWTH2=0.75;
// Chemistry: the hero pairs with a story written for them. links[h] = everyone h has history with.
const nameKey=(a,b)=>a<b?a+'+'+b:b+'+'+a;
export const links=HEROES.map((a,i)=>HEROES.flatMap((b,j)=>i!==j&&PAIR[nameKey(a.name,b.name)]?[j]:[]));
export const partners=(h,picks)=>picks.filter(x=>x!==null&&links[h].includes(x));
export const pairsIn=picks=>picks.flatMap((a,i)=>a===null?[]:picks.slice(i+1).filter(b=>b!==null&&links[a].includes(b)).map(b=>a<b?[a,b]:[b,a]));
// What a match faces, as one number. 0-25: a place in FOES, from before chemistry. 26-51: the same villains with chemistry on.
// 1000 and up: two villains at once, 1000 + 26a + b. Each guards the traits they are better at than the other, 4 and 3.
export const PLAIN=FOES.length,DOUBLE=1000;
export const two=(a,b)=>DOUBLE+a*PLAIN+b;
export const isTwo=f=>typeof f==='number'&&f>=DOUBLE;
// An odd match is {f, r, ...}: the same villain with its own ratings, and maybe a changed rule (see modes.js).
const memo=new Map();
export function foeOf(f){if(typeof f==='object'){const b=foeOf(f.f);return{...b,...f,chem:b.chem&&!f.plain}}let m=memo.get(f);if(m)return m;
  if(f<PLAIN){const v=FOES[f];m={name:v.name,r:v.r,guard:Array(7).fill(f),chem:false}}
  else if(f<DOUBLE){const v=FOES[f-PLAIN];m={name:v.name,r:v.r.map(n=>Math.min(98,n+RAISE)),guard:Array(7).fill(f-PLAIN),chem:true}}
  else{const a=Math.floor((f-DOUBLE)/PLAIN),b=(f-DOUBLE)%PLAIN,A=FOES[a],B=FOES[b],o=TRAITS.map((_,t)=>t).sort((x,y)=>(A.r[y]-B.r[y])-(A.r[x]-B.r[x])||x-y),guard=Array(7);o.forEach((t,i)=>guard[t]=i<4?a:b);
    m={name:A.name+' and '+B.name,r:guard.map((g,t)=>Math.min(98,FOES[g].r[t]+RAISE2)),guard,chem:true,a,b}}
  memo.set(f,m);return m}
export const guardOf=(f,t)=>foeOf(f).guard[t];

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
// With chemistry the fighter gains more from each upgrade, so villains grow faster.
export function villainRatings(villain,wins=0){const up=Math.round((villain.chem?GROWTH2:GROWTH)*wins);
  return villain.r.map((n,i)=>i===POWER?n:Math.min(98,n+up))}
export const grade=won=>won>=6?'S':won===5?'A':won===4?'B':won===3?'C':'D';

// One hero in one trait: base, after type (mid), and after chemistry (value).
export function worth(h,t,m,linked){const f=finalValue(HEROES[h],t,FOES[m.guard[t]]);if(m.twice&&f.effect>0)f.value=Math.min(100,f.value*2-f.base);f.mid=f.value;if(linked)f.value=Math.min(100,f.value+(m.boost||BOOST));return f}
const beats=(x,v,t,m)=>(x>v?1:x<v?-1:0)*(t===m.upside?-1:1)||0;
// Four traits win. With a heavy trait, whoever takes it needs three and the other side five.
export function count(rows,heavy){const won=rows.filter(r=>r.winner>0).length,lost=rows.filter(r=>r.winner<0).length,h=heavy===undefined?0:rows.find(r=>r.trait===heavy).winner,need=4-h;return{won,lost,need,win:won>=need}}
// How many traits are shown when nothing left can change who wins.
function settled(rows,order,heavy){let w=0,h=heavy===undefined?0:null;for(let k=1;k<7;k++){const r=rows[order[k-1]];if(r.winner>0)w++;if(r.trait===heavy)h=r.winner;if((w+7-k>=4-(h??1))===(w>=4-(h??-1)))return k}return 7}
// vi: see foeOf. picks: array of 7 hero ids, indexed by trait
export function battle(picks,vi,wins=0){
  const villain=foeOf(vi),vr=villainRatings(villain,wins),links2=villain.chem;
  const rows=picks.map((h,t)=>{const w=links2?partners(h,picks):[],f={...worth(h,t,villain,w.length>0),with:w};
    return{trait:t,hero:h,...f,villain:vr[t],gap:(f.value-vr[t])*(t===villain.upside?-1:1),winner:beats(f.value,vr[t],t,villain)}});
  const{won,lost,need,win}=count(rows,villain.heavy);
  const score=Math.round(rows.reduce((s,r)=>s+r.value,0)/7);
  const byGap=rows.slice().sort((a,b)=>b.gap-a.gap||a.trait-b.trait);
  const order=rows.slice().sort((a,b)=>Math.abs(b.gap)-Math.abs(a.gap)||a.trait-b.trait).map(r=>r.trait);
  return{rows,won,lost,win,need,heavy:villain.heavy,at:settled(rows,order,villain.heavy),score,grade:win?grade(Math.max(4,won)):won>=3?'C':'D',best:byGap[0].trait,worst:byGap[6].trait,
    order};
}

// The most traits any fighter built from these hands could have won. hands: 7 lists of 3 hero ids, one pick from each.
export function possible(hands,vi){const v=foeOf(vi);if(v.chem)return possibleChem(hands,v);const V=FOES[v.guard[0]];let D=new Map([[0,0]]);
  for(const h of hands){const N=new Map();for(const[m,n]of D)for(let t=0;t<7;t++)if(!(m>>t&1)){const k=m|1<<t,x=n+(h.some(i=>finalValue(HEROES[i],t,V).value>v.r[t])?1:0);if((N.get(k)??-1)<x)N.set(k,x)}D=N}
  return D.get(127)}
export const deck=(seed)=>shuffle(HEROES.map((_,i)=>i),'deck:'+seed);
export const upgradeDeck=(seed,fight,fighter)=>shuffle(HEROES.map((_,i)=>i).filter(i=>!fighter.includes(i)),`up:${seed}:${fight}`);
// With chemistry it matters who is in the fighter together, so every choice of seven is tried: 3^7 of them, each placed the best way.
function possibleChem(hands,v){const all=hands.flat(),win=new Map();for(const h of all){const m=[0,0];for(let t=0;t<7;t++){for(const k of[0,1])if(beats(worth(h,t,v,k).value,v.r[t],t,v)>0)m[k]|=1<<t}win.set(h,m)}
  let top=0;const pick=Array(7);(function go(i){if(top===7)return;if(i<7){for(const h of hands[i]){pick[i]=h;go(i+1)}return}
    const own=Array(7).fill(-1);let n=0;const M=pick.map(h=>win.get(h)[pick.some(x=>links[h].includes(x))?1:0]);
    const seat=(k,seen)=>{for(let t=0;t<7;t++)if(M[k]>>t&1&&!seen[t]){seen[t]=1;if(own[t]<0||seat(own[t],seen)){own[t]=k;return true}}return false};
    for(let k=0;k<7;k++)if(seat(k,[]))n++;if(n>top)top=n})(0);return top}
