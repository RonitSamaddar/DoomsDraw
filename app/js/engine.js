// Game state machine. Pure: takes a save and returns nothing but changes to it. Tested in Node without a browser.
import {deck,upgradeDeck,rng,battle,two,pairsIn,foeOf,possible,PLAIN} from './rules.js';import * as Q from './missions.js';import * as M from './modes.js';import {VILLAINS} from './data.js';
const LAST=VILLAINS.length-1;
// which version of the villain this game faces, as a place in FOES. Games from before there were two keep the first.
const version=(g,vi)=>g.two&&rng(`version:${g.seed}:${vi}`)()<.5?vi+VILLAINS.length:vi;
// g.chem: started since chemistry. Older matches keep the rules they began with.
export const foe=(g,vi=g.vi)=>{const f=plain(g,vi);return g.tw?M.twistFoe(f,g.tw):g.mode==='snap'?{f,r:foeOf(f).r.map(n=>Math.max(0,Math.min(98,n+M.SNAP_ADD)))}:g.mode==='deal'?M.dealFoe(f,g.taken):g.mode==='loop'?M.loopFoe(f,g.guard):g.mode==='side'?M.sideFoe(f,g.wall.map(x=>x??0)):f};
const plain=(g,vi)=>g.mode==='double'?two(version(g,g.vi),version(g,g.vb)):version(g,vi)+(g.chem?PLAIN:0);
export const SAVE_V=1;
export const fresh=()=>({v:SAVE_V,rev:0,screen:'home',stats:{wins:0,battles:0,best:0,bestRun:0},daily:{},games:{}});
// The match from the player's side of the table. As the villain, everything is turned round.
export function outcome(g){const b=battle(g.picks,foe(g),g.wins);if(g.mode!=='side')return b;const won=b.lost,win=won>=4;return{...b,rows:b.rows.map(r=>({...r,value:r.villain,villain:r.value,winner:-r.winner||0,gap:-r.gap})),won,lost:b.won,win,grade:won>=6?'S':won===5?'A':won===4?'B':won===3?'C':'D',best:b.worst,worst:b.best,at:b.at}}
export const raw=g=>battle(g.picks,foe(g),g.wins);
export const done=g=>!!g&&g.phase==='result'&&(g.mode==='loop'?outcome(g).win:g.mode!=='gauntlet'||!outcome(g).win||g.vi===LAST);
export const unfinished=g=>!!g&&!done(g);
export function hand(g){
  if(g.phase==='gather')return M.snapHand(g);
  if(g.phase==='draft'&&g.mode==='snap')return g.gang.filter(h=>!g.gone.includes(h)&&!g.picks.includes(h));
  if(g.phase==='draft'){const c=deck(g.seed).slice(g.at,g.at+(g.short===count(g)?2:wide(g))),o=M.offer(g);return o?[...c,o.h]:c}
  if(g.phase==='upgrade')return upgradeDeck(g.seed,g.vi,g.base).slice(g.up*3,g.up*3+3);
  return[];
}
const count=g=>g.picks.filter(x=>x!==null).length,wide=g=>g.tw?.k==='four'?4:3;
export const token=g=>g?[g.id,g.phase,g.vi,g.at,g.up,g.gang?.length||0,g.used?.length||0,g.loop||0,g.picks.filter(x=>x!==null).length].join('/'):'';
// A time loop can always be broken: cards that can’t beat Kang by at least one trait to spare are passed over.
function fair(mode,seed){if(mode!=='loop')return seed;for(let k=0;k<40;k++){const x=seed+'~'+k,g=make(mode,x,{vi:M.KANG,guard:[]}),d=deck(x);if(possible(Array.from({length:7},(_,i)=>d.slice(i*3,i*3+3)),foe(g))>=5)return x}return seed}
const make=(mode,seed,extra)=>({id:mode+':'+seed,mode,seed,phase:'draft',vi:0,two:1,chem:1,wins:0,at:0,up:0,picks:Array(7).fill(null),sel:null,reroll:1,shown:0,...extra});

// Solo never repeats the last three villains. Until the first win it draws from the four easiest.
function solo(s,mode,seed){if(mode==='double'){const r=rng('double:'+seed),vi=Math.floor(r()*VILLAINS.length);return{vi,vb:(vi+1+Math.floor(r()*(VILLAINS.length-1)))%VILLAINS.length}}if(M.HOST[mode]!==undefined)return{vi:M.HOST[mode],...{snap:{phase:'gather',gang:[],gone:[],reroll:0},deal:{taken:[]},loop:{loop:1,guard:[],mem:{},reroll:0}}[mode]};if(mode==='side'){const vi=Math.floor(rng('side:'+seed)()*VILLAINS.length),x=M.raiders(seed,version({two:1,seed},vi));return{vi,chem:0,phase:'guard',team:x.team,order:x.order,wall:Array(7).fill(null),used:[],reroll:0}}if(mode!=='solo')return{};const old=s.recent||(s.games.solo?[s.games.solo.vi]:[]),pool=VILLAINS.map((_,i)=>i).slice(0,s.stats.wins?undefined:4).filter(i=>!old.includes(i)),vi=pool[Math.floor(rng('villain:'+seed)()*pool.length)];s.recent=[...old,vi].slice(-3);const tw=M.twist(seed,s.stats.battles);return{vi,...tw&&{tw},...tw?.k==='four'&&{reroll:0}}}
export function open(s,mode,seed){            // continue if possible, otherwise start
  if(!unfinished(s.games[mode]))seed=fair(mode,seed);
  const g=s.games[mode];
  if(!unfinished(g))s.games[mode]=make(mode,seed,solo(s,mode,seed));
  s.screen=mode;
}
export function startNew(s,mode,seed){seed=fair(mode,seed);if(mode==='solo'&&s.games.solo&&s.games.solo.phase==='draft')s.stats.streak=0;s.games[mode]=make(mode,seed,solo(s,mode,seed));s.screen=mode}
// hands the player picked from, for the best possible result
export const hands=g=>g.seen?.length===7?g.seen.map(a=>deck(g.seed).slice(a,a+wide(g))):null;
// Saves from when the game had a Daily: put its game away and keep the results in s.daily, in case the mode returns.
export function retire(s){delete s.games.daily;if(s.screen==='daily')s.screen='home';return s}
export function exit(s){const g=s.games[s.screen];if(g&&done(g))delete s.games[s.screen];s.screen='home'}
export function select(s,g,h){if(!hand(g).includes(h))return;g.sel=g.sel===h?null:h}
export function reroll(s,g){if(g.phase!=='draft'||!g.reroll)return;g.reroll=0;g.at+=wide(g);g.sel=null}
function begin(s,g){                                 // counted here, in the same write that ends the draft
  g.phase='battle';g.shown=0;g.sel=null;
  const b=outcome(g),t=s.stats;
  if(g.mode==='gauntlet')(g.log??=[]).push({vi:g.vi,picks:g.picks.slice()});
  if(!(g.loop>1))t.battles++;if(b.win)t.wins++;t.best=Math.max(t.best,b.score);
  if(g.mode==='solo'){g.was=t.streak||0;t.streak=b.win?g.was+1:0;t.bestStreak=Math.max(t.bestStreak||0,t.streak);g.streak=t.streak}
  if(g.mode==='gauntlet'&&b.win)t.bestRun=Math.max(t.bestRun,g.wins+1);
  if(g.mode==='double'&&b.win)t.doubles=(t.doubles||0)+1;
  if(M.HOST[g.mode]!==undefined||g.mode==='side'){t.modes??={};if(b.win)t.modes[g.mode]=(t.modes[g.mode]||0)+1;if(g.mode==='loop'){if(b.win)t.bestLoop=Math.min(t.bestLoop||99,g.loop);b.rows.forEach(r=>(g.mem[r.hero]??={})[r.trait]=r.value)}}
  if(g.mode==='side'){g.found=[];Q.score(s,{mode:'side',b,g,picks:[],pairs:[],f:foe(g)});return}
  const pairs=pairsIn(g.picks),have=new Set(s.album??=[]);g.found=pairs.map(([a,c])=>a*60+c).filter(x=>!have.has(x));s.album.push(...g.found);
  Q.score(s,{mode:g.mode,b,g,picks:g.picks,pairs,f:foe(g)});
}
export function place(s,g,t){
  if(g.sel===null)return;
  if(g.phase==='draft'){if(g.picks[t]!==null)return;const n=count(g);if(g.tw?.k==='called'&&M.callOrder(g.seed)[n]!==t)return;
    const o=M.offer(g);if(o&&o.h===g.sel){const{h,n,k,p}=o;g.taken.push({h,n,k,p});if(k==='short')g.short=n+1;if(k==='reroll')g.reroll=0}
    if(g.mode!=='snap')(g.seen??=[]).push(g.at);g.picks[t]=g.sel;g.sel=null;
    if(g.picks.every(x=>x!==null))begin(s,g);else if(g.mode!=='snap')g.at+=wide(g)}
  else if(g.phase==='upgrade'){g.picks[t]=g.sel;g.sel=null;stepUp(s,g)}
}
function stepUp(s,g){if(++g.up>=2)begin(s,g)}
export function keep(s,g){if(g.phase==='upgrade'){g.sel=null;stepUp(s,g)}}
// The Snap: gather 14, hide one, lose seven, place the rest
export function take(s,g,h){if(g.phase!=='gather'||!hand(g).includes(h))return;g.gang.push(h);if(g.gang.length===14)g.phase='hide'}
export function shield(s,g,h){if(g.phase!=='hide'||!g.gang.includes(h))return;g.safe=h;g.gone=M.dust(g.seed,g.gang,h);g.phase='dust'}
export function settle(s,g){if(g.phase==='dust')g.phase='draft'}
// Villain's side: spend one of your seven strengths on the hero in front of you
export function spend(s,g,i){if(g.phase!=='guard'||!(i>=0&&i<7)||g.used.includes(i))return;g.wall[g.order[g.used.length]]=M.SIDE[i];g.used.push(i);if(g.used.length===7){g.picks=g.team.slice();begin(s,g)}}
// Time loop: the same cards again, and Kang remembers
export function again(s,g){if(g.mode!=='loop'||g.phase!=='result'||done(g))return;g.guard=M.learns(outcome(g));g.loop++;g.phase='draft';g.at=0;g.picks=Array(7).fill(null);g.seen=[];g.sel=null;g.shown=0}
export function tick(s,g){if(g.phase==='battle'&&g.shown<7)g.shown++}
export function finish(s,g){if(g.phase==='battle'){g.shown=7;g.phase='result';g.tell=1}}
// the comic is read between the Clash and the Result; old saves go straight to the Result
export function told(s,g){delete g.tell}
export function next(s,g){                           // gauntlet only
  if(g.mode!=='gauntlet'||g.phase!=='result'||done(g))return;
  g.vi++;g.wins++;g.phase='upgrade';g.up=0;g.base=g.picks.slice();g.sel=null;g.shown=0;
}
export function valid(s){
  const H=a=>Array.isArray(a)&&a.every(p=>p>=0&&p<60),T=a=>Array.isArray(a)&&a.every(t=>t>=0&&t<7),okM=g=>(!g.tw||!!M.TWISTS[g.tw.k])&&(g.mode!=='snap'||H(g.gang)&&H(g.gone))&&(g.mode!=='deal'||Array.isArray(g.taken))&&(g.mode!=='loop'||T(g.guard)&&!!g.mem&&g.loop>0)&&(g.mode!=='side'||H(g.team)&&T(g.order)&&T(g.used)&&Array.isArray(g.wall)&&g.wall.length===7);
  const okG=g=>g&&typeof g.seed==='string'&&['draft','upgrade','battle','result','gather','hide','dust','guard'].includes(g.phase)&&okM(g)&&g.vi>=0&&g.vi<=LAST&&(g.mode!=='double'||g.vb>=0&&g.vb<=LAST&&g.vb!==g.vi)&&Array.isArray(g.picks)&&g.picks.length===7&&g.picks.every(p=>p===null||(p>=0&&p<60))&&(g.log===undefined||(Array.isArray(g.log)&&g.log.every(f=>f&&f.vi>=0&&f.vi<=LAST&&Array.isArray(f.picks)&&f.picks.length===7&&f.picks.every(p=>p>=0&&p<60))));
  return!!s&&s.v===SAVE_V&&s.stats&&s.games&&s.daily&&Q.valid(s.quests)&&(s.album===undefined||Array.isArray(s.album)&&s.album.every(x=>x>=0&&x<3600))&&(s.recent===undefined||(Array.isArray(s.recent)&&s.recent.every(i=>i>=0&&i<=LAST)))&&typeof s.screen==='string'&&Object.values(s.games).every(okG)&&(s.screen==='home'||!!s.games[s.screen]);
}
