// Game state machine. Pure: takes a save and returns nothing but changes to it. Tested in Node without a browser.
import {deck,upgradeDeck,pickVillain,battle} from './rules.js';import {VILLAINS} from './data.js';
const LAST=VILLAINS.length-1;
export const SAVE_V=1;
export const fresh=()=>({v:SAVE_V,rev:0,screen:'home',stats:{wins:0,battles:0,best:0,bestRun:0},daily:{},games:{}});
export const done=g=>!!g&&g.phase==='result'&&(g.mode!=='gauntlet'||!battle(g.picks,g.vi,g.wins).win||g.vi===LAST);
export const unfinished=g=>!!g&&!done(g);
export function hand(g){
  if(g.phase==='draft')return deck(g.seed).slice(g.at,g.at+3);
  if(g.phase==='upgrade')return upgradeDeck(g.seed,g.vi,g.base).slice(g.up*3,g.up*3+3);
  return[];
}
export const token=g=>g?[g.id,g.phase,g.vi,g.at,g.up,g.picks.filter(x=>x!==null).length].join('/'):'';
const make=(mode,seed,extra)=>({id:mode+':'+seed,mode,seed,phase:'draft',vi:mode==='gauntlet'?0:pickVillain(seed),wins:0,at:0,up:0,picks:Array(7).fill(null),sel:null,reroll:1,shown:0,...extra});

// until the first win, Solo draws from the four easiest villains
const gentle=(s,mode,seed)=>mode==='solo'&&!s.stats.wins?{vi:pickVillain(seed)%4}:{};
export function open(s,mode,today,seed){            // continue if possible, otherwise start
  const g=s.games[mode];
  if(mode==='daily'){if(!g||g.date!==today){s.games.daily=make('daily','daily:'+today,{date:today});s.daily[today]={opened:true}}}
  else if(!unfinished(g))s.games[mode]=make(mode,seed,gentle(s,mode,seed));
  s.screen=mode;
}
export function startNew(s,mode,seed){if(mode==='daily')return;if(mode==='solo'&&s.games.solo&&s.games.solo.phase==='draft')s.stats.streak=0;s.games[mode]=make(mode,seed,gentle(s,mode,seed));s.screen=mode}
// hands the player picked from, for the best possible result
export const hands=g=>g.seen?.length===7?g.seen.map(a=>deck(g.seed).slice(a,a+3)):null;
// Dailies finished on days in a row, ending today or yesterday
export function dailyStreak(s,today){const day=(k,d)=>{const[y,m,a]=k.split('-').map(Number),x=new Date(Date.UTC(y,m-1,a+d));return x.toISOString().slice(0,10)};let k=s.daily[today]?.grade?today:day(today,-1),n=0;while(s.daily[k]?.grade){n++;k=day(k,-1)}return n}
export function exit(s){const g=s.games[s.screen];if(g&&g.mode!=='daily'&&done(g))delete s.games[s.screen];s.screen='home'}
export function select(s,g,h){if(!hand(g).includes(h))return;g.sel=g.sel===h?null:h}
export function reroll(s,g){if(g.phase!=='draft'||!g.reroll)return;g.reroll=0;g.at+=3;g.sel=null}
function begin(s,g){                                 // counted here, in the same write that ends the draft
  g.phase='battle';g.shown=0;g.sel=null;
  const b=battle(g.picks,g.vi,g.wins),t=s.stats;
  if(g.mode==='gauntlet')(g.log??=[]).push({vi:g.vi,picks:g.picks.slice()});
  t.battles++;if(b.win)t.wins++;t.best=Math.max(t.best,b.score);
  if(g.mode==='solo'){g.was=t.streak||0;t.streak=b.win?g.was+1:0;t.bestStreak=Math.max(t.bestStreak||0,t.streak);g.streak=t.streak}
  if(g.mode==='gauntlet'&&b.win)t.bestRun=Math.max(t.bestRun,g.wins+1);
  if(g.mode==='daily')s.daily[g.date]={vi:g.vi,won:b.won,win:b.win,score:b.score,grade:b.grade};
}
export function place(s,g,t){
  if(g.sel===null)return;
  if(g.phase==='draft'){if(g.picks[t]!==null)return;(g.seen??=[]).push(g.at);g.picks[t]=g.sel;g.sel=null;
    if(g.picks.every(x=>x!==null))begin(s,g);else g.at+=3}
  else if(g.phase==='upgrade'){g.picks[t]=g.sel;g.sel=null;stepUp(s,g)}
}
function stepUp(s,g){if(++g.up>=2)begin(s,g)}
export function keep(s,g){if(g.phase==='upgrade'){g.sel=null;stepUp(s,g)}}
export function tick(s,g){if(g.phase==='battle'&&g.shown<7)g.shown++}
export function finish(s,g){if(g.phase==='battle'){g.shown=7;g.phase='result'}}
export function next(s,g){                           // gauntlet only
  if(g.mode!=='gauntlet'||g.phase!=='result'||done(g))return;
  g.vi++;g.wins++;g.phase='upgrade';g.up=0;g.base=g.picks.slice();g.sel=null;g.shown=0;
}
export function valid(s){
  const okG=g=>g&&typeof g.seed==='string'&&['draft','upgrade','battle','result'].includes(g.phase)&&g.vi>=0&&g.vi<=LAST&&Array.isArray(g.picks)&&g.picks.length===7&&g.picks.every(p=>p===null||(p>=0&&p<60))&&(g.log===undefined||(Array.isArray(g.log)&&g.log.every(f=>f&&f.vi>=0&&f.vi<=LAST&&Array.isArray(f.picks)&&f.picks.length===7&&f.picks.every(p=>p>=0&&p<60))));
  return!!s&&s.v===SAVE_V&&s.stats&&s.games&&s.daily&&typeof s.screen==='string'&&Object.values(s.games).every(okG)&&(s.screen==='home'||!!s.games[s.screen]);
}
