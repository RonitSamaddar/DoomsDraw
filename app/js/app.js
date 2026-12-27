import {TRAITS,TRAIT_TYPE,MEANING,HEROES,VILLAINS} from './data.js';
import {battle,story,possible,grade} from './rules.js';
import * as E from './engine.js';
import * as store from './store.js';
import {figure,heroPic,villainPic,burst,PART_AT} from './art.js';
import {mount,shock,ACCENT} from './scene.js';
const app=document.getElementById('app'),live=document.getElementById('live'),$=(s,e=app)=>e.querySelector(s);
const MODE={solo:'Solo',gauntlet:'Gauntlet',daily:'Daily'};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const seed=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const dark=()=>matchMedia('(prefers-color-scheme: dark)').matches;
let timer=0,shownKey='',arm='',freshPart=null,sheet='';
const say=t=>{live.textContent='';requestAnimationFrame(()=>live.textContent=t)};

const TRAIT_LIST=`<dl class="traits">${TRAITS.map((t,i)=>`<div><dt>${t}</dt><dd>${MEANING[i]}</dd></div>`).join('')}</dl>`;
const HELP=`<p>You’re building one fighter out of seven Marvel characters. Read the villain’s clue, then each round pick 1 of 3 characters and choose the one trait your fighter takes from them, such as Strength from Hulk.</p><p>Every character has a hidden rating from 0 to 100 in all 7 traits. You get 1 reroll per draft.</p>${TRAIT_LIST}`;
const SCORING=`<p>All 7 traits are compared with the villain’s ratings. You need to win at least 4 out of 7 traits. A tie counts for neither side.</p><p>Winning 6 or 7 traits is an S, 5 is an A and 4 is a B. If you lose, 3 is a C and fewer is a D.</p><p>Each villain is weak to one kind of hero and strong against another. The clue hints at both, and the result shows you what they were.</p><p>Your Solo streak grows with every win in a row. Losing, or dropping a Solo draft, ends it.</p><p>In the gauntlet your fighter carries over. After each win you see the next clue, then two new draws of 3. Pick 1 from each to replace a trait of your choice, or keep your fighter as is.</p>`;

const where=g=>g.phase==='draft'?`round ${g.picks.filter(x=>x!==null).length+1} of 7`:g.mode==='gauntlet'?`fight ${g.vi+1} of ${VILLAINS.length}`:'the fight';
function modeButton(m,s){
  const g=s.games[m],go=m==='daily'?(g&&g.date===today()?g:null):E.unfinished(g)?g:null,d=s.daily[today()];
  let sub={solo:'One draft against a random villain',gauntlet:'Thirteen villains. Lose once and it’s over',daily:'Same villain for everyone. One try'}[m],verb='';
  if(m==='daily'&&d&&d.grade){verb='See result';sub=`${d.win?'Won':'Lost'} against ${VILLAINS[d.vi].name}, grade ${grade(d.won)}`}
  else if(go){verb='Continue';sub=m==='gauntlet'&&g.phase!=='draft'?`Fight ${g.vi+1} of ${VILLAINS.length}`:where(g)[0].toUpperCase()+where(g).slice(1)}
  const run=m==='solo'?s.stats.streak||0:m==='daily'?E.dailyStreak(s,today()):0;
  if(run>1)sub+=`<em class="run-on">${m==='solo'?`${run} wins in a row`:`${run} days in a row`}</em>`;
  const n=m==='gauntlet'?`<span class="pips" aria-hidden="true">${VILLAINS.map((_,i)=>`<i class="${go&&i<g.wins?'on':i<s.stats.bestRun?'was':''}"></i>`).join('')}</span>`:'';
  return`<div class="mode m-${m}"><button data-do="open" data-v="${m}" data-k="open-${m}"><b>${verb?`<em>${verb}</em> `:''}${MODE[m]}</b><span>${sub}</span>${n}</button>${go&&m!=='daily'?`<button class="again" data-do="new" data-v="${m}" data-k="new-${m}">${arm===m?(m==='solo'&&s.stats.streak&&g.phase==='draft'?'Tap again to drop it and end your streak':'Tap again to drop this one'):'Start new'}</button>`:''}</div>`;
}
let poster=[];const rollPoster=()=>{const u=new Set();while(u.size<7)u.add(Math.floor(Math.random()*60));poster=[...u]};rollPoster();
function home(s){
  const t=s.stats,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
  return`<section class="screen home">
  <header class="poster"><h1><span>Dooms</span><span>Draw</span></h1><div class="pf" aria-hidden="true">${figure(poster)}</div><p class="tag">One clue. Seven heroes. One fighter.<span>An unofficial fan game with 60 Marvel characters</span></p></header>
  <div class="desk">
  ${store.notice?`<p class="note" role="status">${store.notice}</p>`:''}${store.blocked?`<p class="note" role="status">Your browser is blocking storage. You can still play, but progress can’t be saved.</p>`:''}
  <nav class="modes" aria-label="Game modes">${['solo','gauntlet','daily'].map(m=>modeButton(m,s)).join('')}</nav>
  <dl class="stats"><div><dd>${t.wins}</dd><dt>${t.wins===1?'win':'wins'}</dt></div><div><dd>${t.battles}</dd><dt>${t.battles===1?'battle':'battles'}</dt></div><div><dd>${t.bestStreak||0}</dd><dt>best streak</dt></div><div><dd>${t.bestRun}<small>/${VILLAINS.length}</small></dd><dt>best gauntlet</dt></div></dl>
  <details ${t.battles||sheet==='help'?'':'open'}><summary>How to play</summary><div>${HELP}</div></details>
  <details><summary>Scoring and gauntlet rules</summary><div>${SCORING}</div></details>
  ${ios?'<p class="tip"><b>Keep it on your iPhone.</b> In Safari, tap Share, then Add to Home Screen. Progress is saved separately there, so add it before you start.</p>':''}
  <p class="fan">An unofficial fan-made game based on Marvel characters. Not connected to, endorsed by or sponsored by Marvel.</p></div></section>`;
}
const FOOT='<p class="based">Unofficial fan game based on Marvel characters</p>';
const top=g=>`<header class="bar"><span>${MODE[g.mode]}${g.mode==='gauntlet'?` <i>fight ${g.vi+1} of ${VILLAINS.length}</i>`:''}</span><button data-do="exit" data-k="exit">Save and exit</button></header>`;
const sizeOf=n=>`--len:${Math.max(...n.split(' ').map(w=>w.length))}`;
const villain=g=>`<div class="villain" data-scene="${g.vi}">${villainPic(g.vi)}<h1 style="${sizeOf(VILLAINS[g.vi].name)}">${VILLAINS[g.vi].name}</h1><p class="clue">${VILLAINS[g.vi].clue}</p></div>`;
const promptText=g=>g.sel!==null?`What do you take from ${HEROES[g.sel].name}?`:g.phase==='upgrade'?`Draw ${g.up+1} of 2: pick one or keep`:`Round ${g.picks.filter(x=>x!==null).length+1} of 7: pick one`;
function slot(g,t){
  const h=g.picks[t],up=g.phase==='upgrade',can=g.sel!==null&&(up||h===null);
  return`<button class="slot s${t} ${h!==null?'has':''} ${can?'lit':''}" data-do="place" data-v="${t}" data-k="slot-${t}" ${can?'':'disabled'} aria-label="${TRAITS[t]}, ${MEANING[t].toLowerCase()}. ${h!==null?`${up&&can?'Replace ':'Taken from '}${HEROES[h].name}`:'Empty'}"><b>${TRAITS[t]}</b><span>${h!==null?(up&&can?'Replace ':'')+HEROES[h].name:MEANING[t]}</span></button>`;
}
function table(g){
  const up=g.phase==='upgrade',hand=E.hand(g);
  return`<section class="screen table ${g.sel!==null?'choosing':''}">${top(g)}<div class="vwrap">${villain(g)}</div>
  <div class="play"><div class="ask"><h2 id="ask">${promptText(g)}</h2>${up?'<button class="side" data-do="keep" data-k="keep">Keep fighter</button>':`<button class="side" data-do="reroll" data-k="reroll" ${g.reroll?'':'disabled'}>${g.reroll?'Reroll':'Reroll used'}</button>`}</div>
  <div class="hand">${hand.map((h,i)=>`<button class="card c${i} ${g.sel===h?'on':''}" data-do="select" data-v="${h}" data-k="card-${i}" aria-pressed="${g.sel===h}"><span class="pic">${heroPic(h)}</span><b>${HEROES[h].name}</b><span class="hint">${HEROES[h].hint}</span></button>`).join('')}</div>
  <div class="bench"><div class="col">${[5,3,0,1].map(t=>slot(g,t)).join('')}</div><div class="fig">${figure(g.picks,{fresh:freshPart})}</div><div class="col">${[6,2,4].map(t=>slot(g,t)).join('')}</div></div>${FOOT}</div></section>`;
}
const stateOf=r=>r.winner>0?'won':r.winner<0?'lost':'tied';
const whyRow=(r,v)=>!r.effect||!v||r.base===r.value?'':`<span class="why">${r.effect>0?`${HEROES[r.hero].type} bonus`:`${v.name} resists ${r.trait!==6&&TRAIT_TYPE[r.trait]===v.strong?TRAITS[r.trait]:PL[HEROES[r.hero].type]}`}: <span class="nb">${r.base} → ${r.value}</span></span>`;
function rowsHTML(b,open,v){return`<ol class="rows">${b.rows.map((r,t)=>{const on=open.includes(t);
  return`<li class="row ${on?stateOf(r):'wait'}" data-row="${t}"><span class="face">${heroPic(r.hero)}</span><span class="who"><b>${TRAITS[t]}</b><span>${HEROES[r.hero].name}</span>${on?whyRow(r,v):''}</span><span class="num you">${on?r.value:''}</span><span class="duel" aria-hidden="true">${on?`<i style="--a:${r.value};--b:${r.villain}"></i>`:''}</span><span class="num them">${on?r.villain:''}</span><span class="sr">${on?(r.winner>0?'You win':r.winner<0?'Villain wins':'Tie'):'Not shown yet'}</span></li>`}).join('')}</ol>`}
const tally=(b,open)=>{const w=b.rows.filter(r=>open.includes(r.trait)&&r.winner>0).length,l=b.rows.filter(r=>open.includes(r.trait)&&r.winner<0).length;return`<div class="tally" role="status" aria-label="You ${w}, villain ${l}"><b class="tw">${w}</b><span>4 to win</span><b class="tl">${l}</b></div>`};
const statesFor=(b,open)=>Object.fromEntries(b.rows.map((r,t)=>[t,open.includes(t)?stateOf(r):'']));
function fight(g){
  const b=battle(g.picks,g.vi,g.wins),open=b.order.slice(0,g.shown);
  return`<section class="screen fight">${top(g)}<div class="stage">${villain(g)}<div class="hero">${figure(g.picks,{states:statesFor(b,open),label:'Your fighter'})}<div class="fx" aria-hidden="true"></div></div></div>
  <div class="play">${tally(b,open)}${rowsHTML(b,open)}<button class="big" data-do="skip" data-k="skip">Skip</button>${FOOT}</div></section>`;
}
const chips=(b)=>b.rows.map(r=>`<i class="${stateOf(r)}" title="${TRAITS[r.trait]}"></i>`).join('');
const PL={Brute:'Brutes',Speedster:'Speedsters',Mystic:'Mystics',Fighter:'Fighters',Tech:'Tech heroes'};
const used=(g,v)=>{const a=g.picks.filter(h=>HEROES[h].type===v.weak).map(h=>HEROES[h].name);return a.length?`You had ${a.length===1?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1)}.`:'You had none.'};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function recap(g){const L=(g.log||[]).map(f=>{const b=battle(f.picks,f.vi,f.vi),of=w=>b.rows.filter(r=>r.winner===w).map(r=>TRAITS[r.trait]),l=of(-1),t=of(0);return`<li value="${f.vi+1}">${b.win?'Beat':'Fell to'} <b>${VILLAINS[f.vi].name}</b> ${b.won}–${b.lost}${l.length===7?', losing every trait':l.length?`, losing ${list(l)}`:''}${t.length?`, tying ${list(t)}`:''}.</li>`});return L.length?`<section class="recap"><h2>Your run</h2><ol>${L.join('')}</ol></section>`:''}
function side(g){ // the number beside the grade: something to chase
  if(g.mode==='gauntlet'){const n=g.log?.filter(f=>battle(f.picks,f.vi,f.vi).win).length??g.wins;return[Math.max(n,g.wins),'beaten in this run']}
  if(g.mode==='daily'){const n=E.dailyStreak(store.state(),g.date);return[n,n===1?'day in a row':'days in a row']}
  if(g.streak===undefined)return null; // finished before streaks were recorded
  if(g.streak)return[g.streak,g.streak===1?'win in a row':'wins in a row'];
  return g.was?[g.was,'streak ended']:[store.state().stats.bestStreak||0,'best streak'];
}
function best(g,b){const h=g.mode!=='gauntlet'&&E.hands(g);if(!h)return'';const n=possible(h,g.vi);
  return`<p class="could">${n<=b.won?`<b>${b.won} of 7</b> was the most your cards could win. You found it.`:`Your cards could have won <b>${n} of 7</b>.`}</p>`}
function result(g){
  const b=battle(g.picks,g.vi,g.wins),v=VILLAINS[g.vi],s=story(b,g.vi),all=[0,1,2,3,4,5,6];
  const more=g.mode==='gauntlet'&&b.win&&g.vi<VILLAINS.length-1,clear=g.mode==='gauntlet'&&b.win&&g.vi===VILLAINS.length-1;
  const head=clear?'All thirteen down':b.win?'You win':'You lose';
  const act=more?'<button class="big" data-do="next" data-k="next">Next villain</button>':g.mode==='daily'?'<p class="wait-day">A new Daily arrives at midnight.</p>':`<button class="big" data-do="new" data-v="${g.mode}" data-k="again">Play again</button>`;
  return`<section class="screen result ${b.win?'win':'loss'}"><div class="cover"><div class="villain" data-scene="${g.vi}">${villainPic(g.vi)}</div><div class="mast"><span aria-hidden="true">DoomsDraw</span><small>${MODE[g.mode]}${g.mode==='gauntlet'?`, fight ${g.vi+1} of ${VILLAINS.length}`:g.mode==='daily'?`, ${g.date}`:''}</small></div>
   <div class="hero">${figure(g.picks,{states:statesFor(b,all),label:'Your finished fighter'})}</div>
   <div class="stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${burst()}"/></svg><b>${b.grade}</b></div>
   <div class="head"><h1>${head}</h1><p>${b.won}–${b.lost} against ${v.name}</p></div></div>
  <div class="play"><div class="sum"><div><b>${b.grade}</b><span>grade</span></div>${side(g)?`<div><b>${side(g)[0]}</b><span>${side(g)[1]}</span></div>`:''}<div class="sq"><span class="chips" aria-hidden="true">${chips(b)}</span><span>${b.won} of 7 traits won</span></div></div>
  ${best(g,b)}<p class="lesson"><b>${v.name}</b> is weak to <b>${PL[v.weak]}</b> and strong against <b>${PL[v.strong]}</b>. ${used(g,v)}</p>
  <div class="acts">${act}<button data-do="copy" data-k="copy">Copy result</button><button data-do="exit" data-k="exit">Home</button></div>
  ${g.mode==='gauntlet'&&!more?`<p class="run">${clear?'You beat the whole gauntlet.':`Your run ends with ${g.wins} ${g.wins===1?'win':'wins'}.`}</p>${recap(g)}`:''}
  ${rowsHTML(b,all,v)}
  <div class="story">${s.map(x=>`<p>${x}</p>`).join('')}</div>
  <dl class="facts"><div><dt>Best trait</dt><dd>${TRAITS[b.best]}, ${HEROES[g.picks[b.best]].name}</dd></div><div><dt>Weakest trait</dt><dd>${TRAITS[b.worst]}, ${HEROES[g.picks[b.worst]].name}</dd></div></dl>
  ${FOOT}</div></section>`;
}
function shareText(g){const b=battle(g.picks,g.vi,g.wins);return`DoomsDraw ${MODE[g.mode]}${g.mode==='daily'?' '+g.date:g.mode==='gauntlet'?` fight ${g.vi+1}/${VILLAINS.length}`:''}\n${VILLAINS[g.vi].name}: ${b.win?'won':'lost'} ${b.won}–${b.lost}\nGrade ${b.grade}${g.mode!=='gauntlet'&&side(g)?.[0]>1&&(g.mode==='daily'||b.win)?` · ${side(g).join(' ')}`:''}\n${b.rows.map(r=>r.winner>0?'🟨':r.winner<0?'🟪':'⬜').join('')}`}

function render(){
  clearTimeout(timer);const s=store.state();let g=s.games[s.screen];
  const key=s.screen+(g?g.phase+g.vi:''),focus=document.activeElement?.dataset?.k,first=key!==shownKey;
  const hk=g?E.token(g)+E.hand(g):'';const deal=hk!==app.dataset.h;app.dataset.h=hk;
  app.innerHTML=s.screen==='home'||!g?home(s):g.phase==='battle'?fight(g):g.phase==='result'?result(g):table(g);
  app.firstElementChild.classList.toggle('enter',first);app.firstElementChild.classList.toggle('deal',deal);
  shownKey=key;freshPart=null;
  const slotEl=$('.villain')||$('.poster');
  if(slotEl.dataset.scene===undefined)mount(slotEl,13,dark()?['#5E1B26','#0D0D16','#A9CDE8']:['#895559','#161B30','#A9CDE8']);
  else{const n=+slotEl.dataset.scene;mount(slotEl,n,['#64232D','#0E0E17',ACCENT[n]])}
  if(first){scrollTo(0,0);if(focus)app.focus({preventScroll:true})}
  else if(focus){const el=app.querySelector(`[data-k="${focus}"]:not(:disabled)`)||(focus.startsWith('slot')?$('.card'):null);el?.focus({preventScroll:true})}
  if(g&&s.screen!=='home'){if(g.phase==='battle')schedule(g);if(g.phase==='draft'||g.phase==='upgrade'){if(first||deal||g.sel!==null)say(promptText(g))}}
}
function schedule(g){
  if(g.shown>=7){timer=setTimeout(()=>{store.move(E.finish);render()},calm()?900:1500);return}
  timer=setTimeout(()=>{if(!store.move(E.tick)){render();return}reveal(store.game())},g.shown===0?900:g.shown===6?1500:560);
}
const HIT=['KRAK','THOOM','WHAM','SKRASH','ZAKK','BOOM','FWOOSH'],MISS=['CRUNCH','THUD','KLANG','SPLAT','OOF','CRACK','FZZT'];
function reveal(g){                                   // updates in place so nothing flickers
  if(!g||g.phase!=='battle'){render();return}
  const b=battle(g.picks,g.vi,g.wins),open=b.order.slice(0,g.shown),t=open.at(-1),r=b.rows[t];
  const tmp=document.createElement('div');tmp.innerHTML=rowsHTML(b,open);
  $(`[data-row="${t}"]`).replaceWith(tmp.querySelector(`[data-row="${t}"]`));$(`[data-row="${t}"]`).classList.add('hit');
  tmp.innerHTML=tally(b,open);$('.tally').replaceWith(tmp.firstChild);
  const p=$(`.fighter [data-part="${t}"]`);p?.classList.add(stateOf(r),'struck');
  const fx=$('.fx'),[x,y]=PART_AT[t],w=r.winner>=0?HIT[t]:MISS[t];
  fx.innerHTML=`<div class="sfx ${stateOf(r)}" style="left:${x}%;top:${y}%;--r:${(t*37%24)-12}deg"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${burst(13,50,33,7)}"/></svg><b>${r.winner?w:'EVEN'}</b></div>`;
  if(r.winner<0||g.shown===7)shock();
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
async function copy(btn){
  const txt=shareText(store.game());let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch{const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();btn.focus()}
  btn.textContent=ok?'Copied':'Couldn’t copy';say(ok?'Result copied':'Couldn’t copy the result');setTimeout(()=>{if(btn.isConnected)btn.textContent='Copy result'},1800);
}
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const v=b.dataset.v,d=b.dataset.do;
  if(d==='copy')return copy(b);
  if(d!=='new')arm='';
  if(d==='open'){store.clearNotice();store.act(s=>E.open(s,v,today(),seed()))}
  if(d==='new'){const s=store.state();if(s.screen==='home'&&E.unfinished(s.games[v])&&arm!==v){arm=v;render();return}arm='';store.act(s=>E.startNew(s,v,seed()))}
  if(d==='exit')store.act(s=>{const c=store.state().screen;if(s.games[c])s.screen=c;E.exit(s)});
  if(d==='select')store.move(E.select,+v);
  if(d==='place'){const c=$('.card.on');if(store.move(E.place,+v)){freshPart=+v;const g=store.game();render();if(g.phase!=='battle')fly(c,+v);return}}
  if(d==='reroll')store.move(E.reroll);
  if(d==='keep')store.move(E.keep);
  if(d==='skip')store.move(E.finish);
  if(d==='next')store.move(E.next);
  render();
});
addEventListener('storage',()=>{});                   // moves always re-read storage, so tabs need no live sync
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&store.state().screen==='home')render()});
setInterval(()=>{const f=$('.home .pf');if(!f||document.hidden||calm())return;const t=Math.floor(Math.random()*7);let h;do h=Math.floor(Math.random()*60);while(poster.includes(h));poster[t]=h;f.innerHTML=figure(poster,{fresh:t})},1500);
store.load();render();
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
