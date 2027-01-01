import {TRAITS,TRAIT_TYPE,MEANING,HEROES,VILLAINS,FOES} from './data.js';
import {battle,possible} from './rules.js';import {tell} from './story.js';import {strip,reveal as unroll} from './strip.js';
import * as E from './engine.js';
import * as store from './store.js';
import {figure,heroPic,villainPic,burst,PART_AT} from './art.js';
import {mount,shock,ACCENT} from './scene.js';
import * as show from './show.js';
import * as more from './more.js';
import * as drama from './drama.js';
import * as feel from './live.js';
import {guide} from './journey.js';
import * as aura from './effects.js';
const app=document.getElementById('app'),live=document.getElementById('live'),$=(s,e=app)=>e.querySelector(s);
const phoneShare=()=>!!navigator.share&&matchMedia('(pointer:coarse)').matches,COPY=()=>phoneShare()?'Share result':'Copy result';
const MODE={solo:'Solo',gauntlet:'Gauntlet'};
const seed=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const dark=()=>matchMedia('(prefers-color-scheme: dark)').matches;
let timer=0,hello=false,shownKey='',arm='',freshPart=null,sheet='';
const say=t=>{live.textContent='';requestAnimationFrame(()=>live.textContent=t)};

const TRAIT_LIST=`<dl class="traits">${TRAITS.map((t,i)=>`<div><dt>${t}</dt><dd>${MEANING[i]}</dd></div>`).join('')}</dl>`;
const HELP=()=>`${guide()}${TRAIT_LIST}`;
const SCORING=`<p>All 7 traits are compared with the villain’s ratings. You need to win at least 4 out of 7 traits. A tie counts for neither side.</p><p>Winning 6 or 7 traits is an S, 5 is an A and 4 is a B. If you lose, 3 is a C and fewer is a D.</p><p>Each villain is weak to one kind of hero and strong against another. The clue hints at both, and the result shows you what they were. A villain’s weakness can change from game to game, and so does the clue.</p><p>Your Solo streak grows with every win in a row. Losing, or dropping a Solo draft, ends it.</p><p>In the gauntlet your fighter carries over. After each win you see the next clue, then two new draws of 3. Pick 1 from each to replace a trait of your choice, or keep your fighter as is.</p>`;

const where=g=>g.phase==='draft'?`round ${g.picks.filter(x=>x!==null).length+1} of 7`:g.mode==='gauntlet'?`fight ${g.vi+1} of ${VILLAINS.length}`:'the fight';
function modeButton(m,s){
  const g=s.games[m],go=E.unfinished(g)?g:null;
  let sub={solo:'One draft against a random villain',gauntlet:'Thirteen villains. Lose once and it’s over'}[m],verb='';
  if(go){verb='Continue';sub=m==='gauntlet'&&g.phase!=='draft'?`Fight ${g.vi+1} of ${VILLAINS.length}`:where(g)[0].toUpperCase()+where(g).slice(1)}
  const run=m==='solo'?s.stats.streak||0:0;
  if(run>1)sub+=`<em class="run-on">${run} wins in a row</em>`;
  const n=m==='gauntlet'?`<span class="pips" aria-hidden="true">${VILLAINS.map((_,i)=>`<i class="${go&&i<g.wins?'on':i<s.stats.bestRun?'was':''}"></i>`).join('')}</span>`:'';
  return`<div class="mode m-${m}"><button data-do="open" data-v="${m}" data-k="open-${m}"><b>${verb?`<em>${verb}</em> `:''}${MODE[m]}</b><span>${sub}</span>${n}</button>${go?`<button class="again" data-do="new" data-v="${m}" data-k="new-${m}">${arm===m?(m==='solo'&&s.stats.streak&&g.phase==='draft'?'Tap again to drop it and end your streak':'Tap again to drop this one'):'Start new'}</button>`:''}</div>`;
}
let poster=[];const rollPoster=()=>{const u=new Set();while(u.size<7)u.add(Math.floor(Math.random()*60));poster=[...u]};rollPoster();
function home(s){
  const t=s.stats,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
  return`<section class="screen home">
  <header class="poster"><h1><span>Dooms</span><span>Draw</span></h1><div class="pf" aria-hidden="true">${figure(poster)}</div><p class="tag">One clue. Seven heroes. One fighter.<span>An unofficial fan game with 60 Marvel characters</span></p></header>
  <div class="desk">
  ${store.notice?`<p class="note" role="status">${store.notice}</p>`:''}${store.blocked?`<p class="note" role="status">Your browser is blocking storage. You can still play, but progress can’t be saved.</p>`:''}
  <nav class="modes" aria-label="Game modes">${['solo','gauntlet'].map(m=>modeButton(m,s)).join('')}</nav>
  <dl class="stats"><div><dd>${t.wins}</dd><dt>${t.wins===1?'win':'wins'}</dt></div><div><dd>${t.battles}</dd><dt>${t.battles===1?'battle':'battles'}</dt></div><div><dd>${t.bestStreak||0}</dd><dt>best streak</dt></div><div><dd>${t.bestRun}<small>/${VILLAINS.length}</small></dd><dt>best gauntlet</dt></div></dl>
  <details ${t.battles||sheet==='help'?'':'open'}><summary>How to play</summary><div>${HELP()}</div></details>
  <details><summary>Scoring and gauntlet rules</summary><div>${SCORING}</div></details>
  ${ios?'<p class="tip"><b>Keep it on your iPhone.</b> In Safari, tap Share, then Add to Home Screen. Progress is saved separately there, so add it before you start.</p>':''}
  <p class="fan">An unofficial fan-made game based on Marvel characters. Not connected to, endorsed by or sponsored by Marvel.</p></div></section>`;
}
const FOOT='<p class="based">Unofficial fan game based on Marvel characters</p>';
const top=g=>`<header class="bar"><span>${MODE[g.mode]}${g.mode==='gauntlet'?` <i>fight ${g.vi+1} of ${VILLAINS.length}</i>`:''}</span><button data-do="exit" data-k="exit">Save and exit</button></header>`;
const sizeOf=n=>`--len:${Math.max(...n.split(' ').map(w=>w.length))}`;
const near=(g,back)=>g.phase==='draft'?(1+.05*Math.max(0,g.picks.filter(x=>x!==null).length-back)).toFixed(2):1;
const villain=g=>`<div class="villain" data-scene="${g.vi}" style="--near:${near(g,0)}">${villainPic(g.vi)}<h1 style="${sizeOf(VILLAINS[g.vi].name)}">${VILLAINS[g.vi].name}</h1><p class="clue">${FOES[E.foe(g)].clue}</p></div>`;
const promptText=g=>g.sel!==null?`What do you take from ${HEROES[g.sel].name}?`:g.phase==='upgrade'?`Draw ${g.up+1} of 2: pick one or keep`:`Round ${g.picks.filter(x=>x!==null).length+1} of 7: pick one`;
function slot(g,t){
  const h=g.picks[t],up=g.phase==='upgrade',can=g.sel!==null&&(up||h===null);
  return`<button class="slot s${t} ${h!==null?'has':''} ${can?'lit':''}" data-do="place" data-v="${t}" data-k="slot-${t}" ${can?'':'disabled'} aria-label="${TRAITS[t]}, ${MEANING[t].toLowerCase()}. ${h!==null?`${up&&can?'Replace ':'Taken from '}${HEROES[h].name}`:'Empty'}"><b>${TRAITS[t]}</b><span>${h!==null?(up&&can?'Replace ':'')+HEROES[h].name:MEANING[t]}</span>${h!==null?`<i class="mug" aria-hidden="true">${heroPic(h)}</i>`:''}</button>`;
}
const tip=g=>g.phase==='draft'&&g.picks.every(x=>x===null)&&store.state().stats.battles<3;
function table(g){
  const up=g.phase==='upgrade',hand=E.hand(g);
  return`<section class="screen table ${g.sel!==null?'choosing':''}">${top(g)}<div class="vwrap">${villain(g)}</div>
  <div class="play"><div class="ask"><h2 id="ask">${promptText(g)}</h2>${up?'<button class="side" data-do="keep" data-k="keep">Keep fighter</button>':`<button class="side" data-do="reroll" data-k="reroll" ${g.reroll?'':'disabled'}>${g.reroll?'Reroll':'Reroll used'}</button>`}</div>
  <div class="hand">${hand.map((h,i)=>`<button class="card c${i} ${g.sel===h?'on':''}" data-do="select" data-v="${h}" data-k="card-${i}" aria-pressed="${g.sel===h}"><span class="pic">${heroPic(h)}</span><b>${HEROES[h].name}</b><span class="hint">${HEROES[h].hint}</span></button>`).join('')}</div>${tip(g)?'<p class="held">Drag or tap a card. Hold it to look closer.</p>':''}
  <div class="bench"><div class="col">${[5,3,0,1].map(t=>slot(g,t)).join('')}</div><div class="fig">${figure(g.picks,{fresh:freshPart})}</div><div class="col">${[6,2,4].map(t=>slot(g,t)).join('')}</div></div>${FOOT}</div></section>`;
}
const stateOf=r=>r.winner>0?'won':r.winner<0?'lost':'tied';
const whyRow=(r,v)=>!r.effect||!v||r.base===r.value?'':`<span class="why">${r.effect>0?`${HEROES[r.hero].type} bonus`:`${v.name} resists ${r.trait!==6&&TRAIT_TYPE[r.trait]===v.strong?TRAITS[r.trait]:PL[HEROES[r.hero].type]}`}: <span class="nb">${r.base} → ${r.value}</span></span>`;
function rowsHTML(b,open,v){return`<ol class="rows">${b.rows.map((r,t)=>{const on=open.includes(t);
  return`<li class="row ${on?stateOf(r):'wait'}" data-row="${t}"><span class="face">${heroPic(r.hero)}</span><span class="who"><b>${TRAITS[t]}</b><span>${HEROES[r.hero].name}</span>${on?whyRow(r,v):''}</span><span class="num you">${on?`<span class="sr">You </span>${r.value}`:''}</span><span class="duel" aria-hidden="true">${on?`<i style="--a:${r.value};--b:${r.villain}"></i>`:''}</span><span class="num them">${on?`<span class="sr">Villain </span>${r.villain}`:''}</span><span class="sr">${on?(r.winner>0?'You win':r.winner<0?'Villain wins':'Tie'):'Not shown yet'}</span></li>`}).join('')}</ol>`}
const tally=(b,open)=>{const w=b.rows.filter(r=>open.includes(r.trait)&&r.winner>0).length,l=b.rows.filter(r=>open.includes(r.trait)&&r.winner<0).length;return`<div class="tally" role="status" aria-label="You ${w}, villain ${l}"><b class="tw">${w}</b><span>4 to win</span><b class="tl">${l}</b></div>`};
const statesFor=(b,open)=>Object.fromEntries(b.rows.map((r,t)=>[t,open.includes(t)?stateOf(r):'']));
function fight(g){
  const b=battle(g.picks,E.foe(g),g.wins),open=b.order.slice(0,g.shown);
  return`<section class="screen fight">${top(g)}<div class="stage" style="--lead:${drama.lead(b,g.shown)}">${villain(g)}<div class="hero">${figure(g.picks,{states:statesFor(b,open),label:'Your fighter'})}<div class="fx" aria-hidden="true"></div></div></div>
  <div class="play">${tally(b,open)}${rowsHTML(b,open)}<button class="big" data-do="skip" data-k="skip">Skip</button>${FOOT}</div></section>`;
}
const chips=(b)=>b.rows.map(r=>`<i class="${stateOf(r)}" title="${TRAITS[r.trait]}" style="animation-delay:${.35+r.trait*.06}s">${heroPic(r.hero)}</i>`).join('');
const PL={Brute:'Brutes',Speedster:'Speedsters',Mystic:'Mystics',Fighter:'Fighters',Tech:'Tech heroes'};
const used=(g,v)=>{const a=g.picks.filter(h=>HEROES[h].type===v.weak).map(h=>HEROES[h].name);return a.length?`You had ${a.length===1?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1)}.`:'You had none.'};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function recap(g){const L=(g.log||[]).map(f=>{const b=battle(f.picks,E.foe(g,f.vi),f.vi),of=w=>b.rows.filter(r=>r.winner===w).map(r=>TRAITS[r.trait]),l=of(-1),t=of(0);return`<li value="${f.vi+1}">${b.win?'Beat':'Fell to'} <b>${VILLAINS[f.vi].name}</b> ${b.won}–${b.lost}${l.length===7?', losing every trait':l.length?`, losing ${list(l)}`:''}${t.length?`, tying ${list(t)}`:''}.</li>`});return L.length?`<section class="recap"><h2>Your run</h2><ol>${L.join('')}</ol></section>`:''}
function side(g){ // the number beside the grade: something to chase
  if(g.mode==='gauntlet'){const n=g.log?.filter(f=>battle(f.picks,E.foe(g,f.vi),f.vi).win).length??g.wins;return[Math.max(n,g.wins),'beaten in this run']}
  if(g.streak===undefined)return null; // finished before streaks were recorded
  if(g.streak)return[g.streak,g.streak===1?'win in a row':'wins in a row'];
  return g.was?[g.was,'streak ended']:[store.state().stats.bestStreak||0,'best streak'];
}
function best(g,b){const h=g.mode!=='gauntlet'&&E.hands(g);if(!h)return'';const n=possible(h,E.foe(g));
  return`<p class="could">${n<=b.won?`<b>${b.won} of 7</b> was the most your cards could win. You found it.`:`Your cards could have won <b>${n} of 7</b>.`}</p>`}
function result(g){
  const b=battle(g.picks,E.foe(g),g.wins),v=FOES[E.foe(g)],s=tell(b,E.foe(g),g.mode==='gauntlet'?{run:{vi:g.vi,wins:g.wins,prev:g.log?.find(f=>f.vi===g.vi-1)?.picks}}:{hands:E.hands(g)}),all=[0,1,2,3,4,5,6];
  const more=g.mode==='gauntlet'&&b.win&&g.vi<VILLAINS.length-1,clear=g.mode==='gauntlet'&&b.win&&g.vi===VILLAINS.length-1;
  const head=clear?'All thirteen down':b.win?'You win':'You lose';
  const act=more?'<button class="big" data-do="next" data-k="next">Next villain</button>':`<button class="big" data-do="new" data-v="${g.mode}" data-k="again">Play again</button>`;
  return`<section class="screen result ${b.win?'win':'loss'}"><div class="cover"><div class="villain" data-scene="${g.vi}">${villainPic(g.vi)}</div><div class="mast"><span aria-hidden="true">DoomsDraw</span><small>${MODE[g.mode]}${g.mode==='gauntlet'?`, fight ${g.vi+1} of ${VILLAINS.length}`:''}</small></div>
   <div class="hero">${figure(g.picks,{states:statesFor(b,all),label:'Your finished fighter'})}</div>
   <div class="stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${burst()}"/></svg><b>${b.grade}</b></div>
   <div class="head"><h1>${head}</h1><p>${b.won}–${b.lost} against ${v.name}</p></div></div>
  <div class="play"><div class="sum"><div><b>${b.grade}</b><span>grade</span></div>${side(g)?`<div><b>${side(g)[0]}</b><span>${side(g)[1]}</span></div>`:''}<div class="sq"><span class="chips" aria-hidden="true">${chips(b)}</span><span>${b.won} of 7 traits won</span></div></div>
  ${best(g,b)}<p class="lesson"><b>${v.name}</b> was weak to <b>${PL[v.weak]}</b> this time, and strong against <b>${PL[v.strong]}</b>. ${used(g,v)}</p>
  <div class="acts three">${act}<button data-do="cover" data-k="cover">Picture</button><button data-do="copy" data-k="copy">${phoneShare()?'Share':'Copy'}</button><button data-do="exit" data-k="exit">Home</button></div>
  ${g.mode==='gauntlet'&&!more?`<p class="run">${clear?'You beat the whole gauntlet.':`Your run ends with ${g.wins} ${g.wins===1?'win':'wins'}.`}</p><div aria-hidden="true">${show.road(g.vi,g.vi+(b.win?1:0))}</div>${recap(g)}`:''}
  ${strip(s,g.vi)}
  ${rowsHTML(b,all,v)}
  <dl class="facts"><div><dt>Best trait</dt><dd>${TRAITS[b.best]}, ${HEROES[g.picks[b.best]].name}</dd></div><div><dt>Weakest trait</dt><dd>${TRAITS[b.worst]}, ${HEROES[g.picks[b.worst]].name}</dd></div></dl>
  ${FOOT}</div></section>`;
}
function shareText(g){const b=battle(g.picks,E.foe(g),g.wins);return`DoomsDraw ${MODE[g.mode]}${g.mode==='gauntlet'?` fight ${g.vi+1}/${VILLAINS.length}`:''}\n${VILLAINS[g.vi].name}: ${b.win?'won':'lost'} ${b.won}–${b.lost}\nGrade ${b.grade}${g.mode!=='gauntlet'&&side(g)?.[0]>1&&b.win?` · ${side(g).join(' ')}`:''}\n${b.rows.map(r=>r.winner>0?'🟨':r.winner<0?'🟪':'⬜').join('')}`}

function render(){
  clearTimeout(timer);const s=store.state();let g=s.games[s.screen];
  const key=s.screen+(g?g.phase+g.vi:''),focus=document.activeElement?.dataset?.k,first=key!==shownKey;
  const hk=g?E.token(g)+E.hand(g):'';const deal=hk!==app.dataset.h;if(hello&&g&&E.hand(g).length&&g.sel===null&&(g.phase==='draft'?g.picks.every(x=>x===null)&&g.reroll:g.phase==='upgrade'&&!g.up))show.entrance(g);else show.endEntrance();hello=false;app.dataset.h=hk;
  app.innerHTML=s.screen==='home'||!g?home(s):g.phase==='battle'?fight(g):g.phase==='result'?result(g):table(g);
  app.firstElementChild.classList.toggle('enter',first);app.firstElementChild.classList.toggle('deal',deal);
  const was=shownKey;shownKey=key;if(!first||g?.phase!=='battle')drama.dropFace();const facing=first&&g?.phase==='battle'&&s.screen!=='home'&&!g.shown&&drama.faceoff(g,()=>{const n=store.game();if(n?.phase==='battle'&&n.id===g.id&&n.vi===g.vi){clearTimeout(timer);schedule(n)}});if(first&&was)drama.wipe();if(freshPart!==null&&g?.phase==='draft'&&!calm())$('.table .vpic')?.animate([{transform:`scale(${near(g,1)})`},{transform:`scale(${near(g,0)})`}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'});freshPart=null;
  app.style.setProperty('--dusk',g?.mode==='gauntlet'&&s.screen!=='home'?(g.vi/(VILLAINS.length-1)*.92).toFixed(2):0);const lb=g?.phase==='battle'&&s.screen!=='home'?battle(g.picks,E.foe(g),g.wins):null,ld=lb?drama.lead(lb,g.shown):0;show.ambient(g&&s.screen!=='home'&&g.phase!=='result'?g.vi:null,layerOf(g,ld));lb?aura.enter($('.fight'),g.vi,ld):g&&s.screen!=='home'&&(g.phase==='draft'||g.phase==='upgrade')?aura.pick($('.table'),g.vi,g.phase==='upgrade'?7:g.picks.filter(x=>x!==null).length):aura.leave();const slotEl=$('.villain')||$('.poster');
  if(slotEl.dataset.scene===undefined)mount(slotEl,13,dark()?['#5E1B26','#0D0D16','#A9CDE8']:['#895559','#161B30','#A9CDE8']);
  else{const n=+slotEl.dataset.scene;mount(slotEl,n,['#64232D','#0E0E17',ACCENT[n]])}
  if(first&&g?.phase==='result'&&s.screen!=='home'){unroll(app);setTimeout(()=>{if(store.game()===g&&$('.cover'))makeCover(g)},900);const b=battle(g.picks,E.foe(g),g.wins);b.win?show.play('win',.3):show.theme(g.vi);if(b.grade==='S'||b.win&&g.mode==='gauntlet'&&g.vi===VILLAINS.length-1)show.scraps($('.cover'))}
  if(first){scrollTo(0,0);if(focus)app.focus({preventScroll:true})}
  else if(focus){const el=app.querySelector(`[data-k="${focus}"]:not(:disabled)`)||(focus.startsWith('slot')?$('.card'):null);el?.focus({preventScroll:true})}
  if(g&&s.screen!=='home'){if(g.phase==='battle'&&!facing)schedule(g);if(g.phase==='draft'||g.phase==='upgrade'){if(first||deal||g.sel!==null)say(promptText(g))}}
}
const layerOf=(g,lead)=>!g?0:g.phase==='battle'?(lead<0?5:4):g.phase==='upgrade'?2:Math.floor(g.picks.filter(x=>x!==null).length/2);
function schedule(g){
  if(g.shown>=7){timer=setTimeout(()=>{store.move(E.finish);render()},calm()?900:pace(g)>2000?2400:1500);return}
  const lb=battle(g.picks,E.foe(g),g.wins),last=!calm()&&drama.deciding(lb,g.shown);if(last)timer=setTimeout(()=>{drama.lastTrait($('.stage'),lb.order[6]);timer=setTimeout(climb,1500)},900);else timer=setTimeout(climb,Math.max(120,pace(g)-(calm()?0:520)));
  function climb(){const r=lb.rows[lb.order[g.shown]],row=$(`[data-row="${r?.trait}"]`);if(calm()||!row||pace(g)<700)return next();const mine=timer=setTimeout(()=>{},9e8);feel.race(row,r.value,r.villain,last?1000:520,()=>{if(timer===mine){clearTimeout(timer);next()}})}
  function next(){if(!store.move(E.tick)){render();return}reveal(store.game())}
}
// Slower when the next trait can decide it, quicker once it is decided.
function pace(g){if(!g.shown)return 900;const b=battle(g.picks,E.foe(g),g.wins),o=b.order.slice(0,g.shown).map(t=>b.rows[t].winner),m=Math.max(o.filter(x=>x>0).length,o.filter(x=>x<0).length);return calm()?(g.shown===6?1500:560):m>3?(o.filter(x=>x===o.at(-1)).length===4&&o.at(-1)?2300:680):m===3?1350:900}
const HIT=['KRAK','THOOM','WHAM','SKRASH','ZAKK','BOOM','FWOOSH'],MISS=['CRUNCH','THUD','KLANG','SPLAT','OOF','CRACK','FZZT'];
function reveal(g){                                   // updates in place so nothing flickers
  if(!g||g.phase!=='battle'){render();return}
  const b=battle(g.picks,E.foe(g),g.wins),open=b.order.slice(0,g.shown),t=open.at(-1),r=b.rows[t];
  const tmp=document.createElement('div');tmp.innerHTML=rowsHTML(b,open);
  drama.lastOver($('.stage'));{const n=drama.lead(b,g.shown),won=open.filter(k=>b.rows[k].winner===r.winner).length;drama.momentum($('.stage'),n);show.ambient(g.vi,layerOf(g,n));aura.answer(r.winner,n,r.winner&&won===4)}$(`[data-row="${t}"]`).replaceWith(tmp.querySelector(`[data-row="${t}"]`));$(`[data-row="${t}"]`).classList.add('hit');
  tmp.innerHTML=tally(b,open);$('.tally').replaceWith(tmp.firstChild);
  const p=$(`.fighter [data-part="${t}"]`);p?.classList.add(stateOf(r),'struck');
  const fx=$('.fx'),[x,y]=PART_AT[t],w=r.winner>=0?HIT[t]:MISS[t];
  fx.innerHTML=`<div class="sfx ${stateOf(r)}" style="left:${x}%;top:${y}%;--r:${(t*37%24)-12}deg"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${burst(13,50,33,7)}"/></svg><b>${r.winner?w:'EVEN'}</b></div>`;
  const side4=open.filter(k=>b.rows[k].winner===r.winner).length===4&&r.winner!==0;show.strike($('.stage'),r,side4);if(!calm()&&r.winner){const h=$('.stage .hero');h.classList.remove('lunge','reel');h.offsetWidth;h.classList.add(r.winner>0?'lunge':'reel')}if(side4)more.finish($('.stage'),r.winner>0);if(r.winner<0||side4)shock();
  if(!calm())$('.stage').animate(r.winner<0?[{transform:'translate(-7px,3px)'},{transform:'translate(6px,-3px)'},{transform:'translate(-3px,1px)'},{transform:'none'}]:[{transform:'scale(1.018)'},{transform:'none'}],{duration:220});
  say(`${TRAITS[t]}: ${r.value} against ${r.villain}. ${r.winner>0?'You win it':r.winner<0?'Villain wins it':'Tie'}.`);
  schedule(g);
}
function fly(card,t){                                 // state is already saved; this is only for show
  if(!card||calm())return;const a=card.getBoundingClientRect(),f=$('.fighter');if(!f)return;const p=f.getBoundingClientRect(),[x,y]=PART_AT[t],c=card.cloneNode(true);
  c.className='flyer';c.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(c);
  const dx=p.left+p.width*x/100-a.left-a.width/2,dy=p.top+p.height*y/100-a.top-a.height/2;
  c.animate([{transform:'none'},{transform:`translate(${dx*.4}px,${dy*.4-34}px) rotate(${dx>0?14:-14}deg) scale(.8)`,offset:.45},{transform:`translate(${dx}px,${dy}px) rotate(${dx>0?40:-40}deg) scale(.16)`,opacity:.9}],{duration:360,easing:'cubic-bezier(.5,0,.8,.6)'}).onfinish=()=>c.remove();
  setTimeout(()=>c.remove(),600);
}
let made=null; // drawn as soon as the result shows, so the phone's share menu can open straight from the tap
const makeCover=g=>{const b=battle(g.picks,E.foe(g),g.wins),k=g.id+g.vi;if(made?.k===k)return made.p;made={k,p:more.cover({root:$('.cover'),vi:g.vi,win:b.win,grade:b.grade,won:b.won,lost:b.lost,label:MODE[g.mode]+(g.mode==='gauntlet'?`, fight ${g.vi+1} of ${VILLAINS.length}`:'')})};made.p.catch(()=>{made=null});return made.p};
async function picture(btn){const done=t=>{btn.textContent=t;say(t);setTimeout(()=>{if(btn.isConnected)btn.textContent='Picture'},1800)};
  try{const blob=await makeCover(store.game()),file=new File([blob],'doomsdraw.png',{type:'image/png'});if(phoneShare()&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')throw e}return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='doomsdraw.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);done('Saved')}catch{done('Couldn’t save')}}
async function copy(btn){
  const txt=shareText(store.game())+'\n'+location.origin;let ok=false;if(phoneShare())try{return await navigator.share({text:txt})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(txt);ok=true}catch{const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();btn.focus()}
  btn.textContent=ok?'Copied':'Couldn’t copy';say(ok?'Result copied':'Couldn’t copy the result');setTimeout(()=>{if(btn.isConnected)btn.textContent=phoneShare()?'Share':'Copy'},1800);
}
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const v=b.dataset.v,d=b.dataset.do;
  if(d==='copy')return copy(b);if(d==='cover')return picture(b);
  if(d!=='new')arm='';
  hello=d==='open'||d==='new'||d==='next';
  if(d==='open'){store.clearNotice();store.act(s=>E.open(s,v,seed()))}
  if(d==='new'){const s=store.state();if(s.screen==='home'&&E.unfinished(s.games[v])&&arm!==v){arm=v;render();return}arm='';store.act(s=>E.startNew(s,v,seed()))}
  if(d==='exit')store.act(s=>{const c=store.state().screen;if(s.games[c])s.screen=c;E.exit(s)});
  if(d==='select')store.move(E.select,+v);
  if(d==='place'){const c=$('.card.on');if(store.move(E.place,+v)){show.play('place');freshPart=+v;const g=store.game();render();if(g.phase!=='battle')fly(c,+v);return}}
  if(d==='reroll'){const old=[...app.querySelectorAll('.card')];if(store.move(E.reroll))show.toss(old)}
  if(d==='keep')store.move(E.keep);
  if(d==='skip')store.move(E.finish);
  if(d==='next')store.move(E.next);
  render();
});
addEventListener('storage',()=>{});                   // moves always re-read storage, so tabs need no live sync
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&store.state().screen==='home')render()});
setInterval(()=>{const f=$('.home .pf');if(!f||document.hidden||calm())return;const t=Math.floor(Math.random()*7);let h;do h=Math.floor(Math.random()*60);while(poster.includes(h));poster[t]=h;f.innerHTML=figure(poster,{fresh:t})},1500);
// The sound button sits outside the screens, so it is always in the same corner, even over an entrance.
const snd=document.getElementById('sound'),mark=()=>snd.setAttribute('aria-pressed',show.soundOn());mark();
snd.addEventListener('click',()=>{const s=store.state(),g=s.screen==='home'?null:s.games[s.screen];show.toggleSound(g&&!E.done(g)&&(g.phase==='draft'||g.phase==='upgrade')?g.vi:null);if(g&&g.phase!=='result')show.ambient(g.vi,layerOf(g,0));mark()});
const dropOn=(h,t)=>{const g=store.game();if(!g||(g.sel!==h&&!store.move(E.select,h))){render();return}if(store.move(E.place,t)){show.play('place');freshPart=t}render()};
store.load();more.watch(app);feel.drag(app,dropOn);render();
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='new'&&store.state().screen==='home')location.reload()})}
