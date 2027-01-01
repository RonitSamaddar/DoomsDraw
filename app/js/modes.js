// Rules for the special modes and the Solo twists. Pure, like rules.js.
import {HEROES,TRAITS,VILLAINS} from './data.js';
import {rng,deck,shuffle,foeOf,battle,finalValue,PLAIN} from './rules.js';
import {FOES} from './data.js';
const at=n=>VILLAINS.findIndex(v=>v.name===n);
export const THANOS=at('Thanos'),DOOM=at('Doctor Doom'),KANG=at('Kang');
export const HOST={snap:THANOS,deal:DOOM,loop:KANG};

/* ---- Twists: one odd rule in some Solo matches ---- */
// add: how much every villain trait changes, so a twist is a change of rules and not of difficulty.
export const TWISTS={
  heavy:{name:'Heavyweight',say:T=>`${T} decides it. Whoever wins ${T} needs only 3 traits.`,trait:1,add:-1},
  four:{name:'Full table',say:()=>'Four cards every round, but no reroll.',add:1},
  called:{name:'Called shots',say:()=>'You don’t choose the trait. Each round names the one to fill.',add:-9},
  wounded:{name:'Old injury',say:T=>`The villain comes in hurt. ${T} is down to half.`,trait:1,add:5},
  friends:{name:'Old friends',say:()=>'Chemistry is worth double today.',add:5},
  masks:{name:'Masks on',say:()=>'No names and no faces. All you get is the description.',add:0},
  weak:{name:'Open wound',say:()=>'Whatever beats this villain works twice as well.',add:1},
  upside:{name:'Upside down',say:T=>`In ${T} the lower number wins.`,trait:1,add:7}};
// Never in the first three matches. Later, about two Solo matches in five.
export function twist(seed,played){const r=rng('twist:'+seed);if(played<3||r()>=.4)return undefined;const k=Object.keys(TWISTS)[Math.floor(r()*8)];return TWISTS[k].trait?{k,t:Math.floor(r()*6)}:{k}}
export const twistText=tw=>TWISTS[tw.k].say(tw.t===undefined?'':TRAITS[tw.t]);
export function twistFoe(f,tw){const r=foeOf(f).r,a=TWISTS[tw.k].add,o={f,r:r.map((n,t)=>tw.k==='wounded'&&t===tw.t?Math.round(n/2):Math.max(0,Math.min(98,n+a)))};
  if(tw.k==='heavy')o.heavy=tw.t;if(tw.k==='upside')o.upside=tw.t;if(tw.k==='friends')o.boost=10;if(tw.k==='weak')o.twice=1;return o}
export const callOrder=seed=>shuffle([0,1,2,3,4,5,6],'call:'+seed);

/* ---- The Snap: 14 heroes, one hidden away, seven turned to dust ---- */
export const SNAP_ADD=-3;
export const snapHand=g=>deck(g.seed).slice(Math.floor(g.gang.length/2)*4,Math.floor(g.gang.length/2)*4+4).filter(h=>!g.gang.includes(h));
export const dust=(seed,gang,safe)=>shuffle(gang.filter(h=>h!==safe),'snap:'+seed).slice(0,7);

/* ---- Doom's bargain: two offers a match, each with its rating showing and a price ---- */
export const DEAL_ADD=0;
const PRICES=['guard','guard','short','reroll','secret'];
// The offer on the table now, or null. It depends only on the seed, the round and the traits still open.
export function offer(g){if(g.mode!=='deal'||g.phase!=='draft')return null;const n=g.picks.filter(x=>x!==null).length,r=rng('deal:'+g.seed),a=1+Math.floor(r()*2),b=a+2+Math.floor(r()*2);if(n!==a&&n!==b)return null;if(g.taken?.some(d=>d.n===n))return null;
  const second=n===b,open=g.picks.map((x,t)=>x===null?t:-1).filter(t=>t>=0),q=rng(`deal:${g.seed}:${n}`),pool=deck(g.seed).slice(27).filter(h=>!g.picks.includes(h)),best=pool.flatMap(h=>open.map(t=>({h,t,v:HEROES[h].r[t]}))).filter(o=>o.v>=86&&o.t!==6).sort((x,y)=>y.v-x.v).slice(0,8);
  if(!best.length)return null;const o=best[Math.floor(q()*best.length)];let k=PRICES[Math.floor(q()*PRICES.length)];if(k==='reroll'&&!g.reroll)k='guard';if(k==='short'&&n>=6)k='guard';
  const others=[0,1,2,3,4,5].filter(t=>t!==o.t),t=others[Math.floor(q()*others.length)];return{...o,n,k,p:t,second}}
export const priceText=o=>({guard:`Doom gets 15 stronger in ${TRAITS[o.p]}.`,short:'Your next round has only two cards.',reroll:'You give up your reroll.',secret:'He’ll tell you the price when it’s over.'})[o.k];
// what a secret price turned out to be
export const secretText=o=>`Doom took 15 more in ${TRAITS[o.p]}.`;
export const dealFoe=(f,taken=[])=>{const r=foeOf(f).r.map(n=>Math.max(0,Math.min(98,n+DEAL_ADD)));for(const d of taken)if(d.k==='guard'||d.k==='secret')r[d.p]=Math.min(100,r[d.p]+15);return{f,r}};

/* ---- Time loop: the same cards again, but Kang guards what beat him ---- */
export const LOOP_ADD=6,LOOP_GUARD=10;
export const loopFoe=(f,guard=[])=>({f,r:foeOf(f).r.map((n,t)=>Math.min(99,Math.max(0,n+LOOP_ADD+(guard.includes(t)?LOOP_GUARD:0))))});
// The two traits you won by most. He lets go of the ones he guarded before.
export const learns=b=>b.rows.filter(r=>r.winner>0&&r.trait!==6).sort((x,y)=>y.gap-x.gap||x.trait-y.trait).slice(0,2).map(r=>r.trait);

/* ---- Villain's side: seven heroes come one at a time, and you spend your strength to meet them ---- */
export const SIDE=[98,95,92,88,82,70,50];
// A team a good fan would pick, one hero to each trait, and the order they arrive in.
export function raiders(seed,f){const r=rng('raid:'+seed),d=deck('raid:'+seed),P=Array(7).fill(null),v=FOES[f];let at=0;for(let k=0;k<7;k++){let b={s:-1e9};for(const h of d.slice(at,at+3))for(let t=0;t<7;t++)if(P[t]===null){const s=HEROES[h].r[t]-(t===6?30:0)+(r()+r()-1)*34;if(s>b.s)b={h,t,s}}at+=3;P[b.t]=b.h}return{team:P,order:shuffle([0,1,2,3,4,5,6],'march:'+seed)}}
export const sideFoe=(f,wall)=>({f,r:wall.slice(),plain:1});
