import {TRAITS,TRAIT_TYPE,MEANING,HEROES,VILLAINS,FOES} from './data.js';
import {battle,possible,foeOf,partners,BOOST} from './rules.js';import * as Q from './missions.js';import {album,missions,after,TOTAL} from './album.js';import * as M from './modes.js';import * as X from './extra.js';import * as ash from './dust.js';import {home as hq} from './home.js';import * as book from './reader.js';import {tell} from './story.js';import {strip} from './strip.js';
import * as E from './engine.js';
import * as store from './store.js';
import {figure,heroPic,villainPic,burst,PART_AT,LIGHT} from './art.js';
import {mount,shock,ACCENT} from './scene.js';
import * as show from './show.js';
import * as more from './more.js';
import * as drama from './drama.js';
import * as feel from './live.js';
import {guide,opening} from './journey.js';
import * as aura from './effects.js';
const app=document.getElementById('app'),live=document.getElementById('live'),$=(s,e=app)=>e.querySelector(s);
const phoneShare=()=>!!navigator.share&&matchMedia('(pointer:coarse)').matches,COPY=()=>phoneShare()?'Share result':'Copy result';
const MODE={solo:'Fight',gauntlet:'Gauntlet',double:'Double trouble',...X.NAMES};
const duel=g=>g.mode==='double',foeName=g=>foeOf(E.foe(g)).name;
const seed=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const dark=()=>matchMedia('(prefers-color-scheme: dark)').matches;
let timer=0,hello=false,shownKey='',arm='',freshPart=null,sheet='';
const say=t=>{live.textContent='';requestAnimationFrame(()=>live.textContent=t)};

const TRAIT_LIST=`<dl class="traits">${TRAITS.map((t,i)=>`<div><dt>${t}</dt><dd>${MEANING[i]}</dd></div>`).join('')}</dl>`;
const HELP=()=>`${guide()}${TRAIT_LIST}`;
const SCORING=`<p>All 7 traits are compared with the villain’s ratings. You need to win at least 4 out of 7 traits. A tie counts for neither side.</p><p>Winning 6 or 7 traits is an S, 5 is an A and 4 is a B. If you lose, 3 is a C and fewer is a D.</p><p>Each villain is weak to one kind of hero and strong against another. The clue hints at both, and the result shows you what they were. A villain’s weakness can change from game to game, and so does the clue.</p><p>Some heroes have history with each other. When both are in your fighter, each gets +${BOOST} in the trait you took from them. Having more than one partner doesn’t add more. A linked face on a card means they know someone you already picked. Once a pair has shared a fighter, it’s in your chemistry album.</p><p>In Double trouble two villains split the seven traits between them. The small face on each trait shows who guards it, and only that villain’s weakness counts there. You still need 4 of 7.</p><p>Some Fight matches come with a twist, one changed rule shown under the clue.</p><p><b>The Snap:</b> take two heroes from every four until you have 14, hide one, and build from the seven left. <b>Doom’s bargain:</b> twice in a match he offers a card with its rating showing, for a price. <b>Time loop:</b> you get the same cards until you win, but Kang guards the two traits you won by most. <b>Villain’s side:</b> heroes come one at a time, and you choose which of your seven numbers meets each one.</p><p>Missions earn stars, and stars raise your rank. Swap any you don’t like.</p><p>Your Fight streak grows with every win in a row. Losing, or dropping a Fight draft, ends it.</p><p>In the gauntlet your fighter carries over. After each win you see the next clue, then two new draws of 3. Pick 1 from each to replace a trait of your choice, or keep your fighter as is.</p>`;

const where=g=>X.spot(g)?X.spot(g):g.phase==='draft'?`round ${g.picks.filter(x=>x!==null).length+1} of 7`:g.mode==='gauntlet'?`villain ${g.vi+1} of ${VILLAINS.length}`:'the Clash';
let poster=[];const rollPoster=()=>{const u=new Set();while(u.size<7)u.add(Math.floor(Math.random()*60));poster=[...u]};rollPoster();
let tab='play',modes=false;
function home(s){
  if(!s.quests)Q.ready(s,seed());const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
  return hq(s,{tab,arm,poster,MODE,where,modes,help:HELP(),scoring:SCORING,
    notes:`${store.notice?`<p class="note" role="status">${store.notice}</p>`:''}${store.blocked?`<p class="note" role="status">Your browser is blocking storage. You can still play, but progress can’t be saved.</p>`:''}`,
    ios:ios?'<p class="tip"><b>Keep it on your iPhone.</b> In Safari, tap Share, then Add to Home Screen. Progress is saved separately there, so add it before you start.</p>':''});
}
const FOOT='<p class="based">Unofficial fan game based on Marvel characters</p>';
const top=g=>`<header class="bar"><span>${MODE[g.mode]}${g.mode==='gauntlet'?` <i>villain ${g.vi+1} of ${VILLAINS.length}</i>`:''}</span><button data-do="exit" data-k="exit">Save and exit</button></header>`;
const sizeOf=n=>`--len:${Math.max(...n.split(' ').map(w=>w.length))}`;
const near=(g,back)=>g.phase==='draft'?(1+.05*Math.max(0,g.picks.filter(x=>x!==null).length-back)).toFixed(2):1;
const pair2=g=>`<div class="villain both" data-scene="${g.vi}">${[g.vi,g.vb].map((v,i)=>`<div class="half">${villainPic(v)}<h1 style="${sizeOf(VILLAINS[v].name)}">${VILLAINS[v].name}</h1><p class="clue">${FOES[foeOf(E.foe(g))[i?'b':'a']].clue}</p></div>`).join('')}</div>`;
const villain=g=>duel(g)?pair2(g):`<div class="villain" data-scene="${g.vi}" style="--near:${near(g,0)}">${villainPic(g.vi)}<h1 style="${sizeOf(VILLAINS[g.vi].name)}">${VILLAINS[g.vi].name}</h1><p class="clue">${g.mode==='side'?X.sideClue(g):FOES[foeOf(E.foe(g)).guard[0]].clue}</p>${X.note(g)}</div>`;
const promptText=g=>g.phase==='gather'?`Hero ${g.gang.length+1} of 14`:g.phase==='hide'?'Hide one hero from the Snap':g.phase==='dust'?'Seven are gone':g.phase==='guard'?`${HEROES[g.team[g.order[g.used.length]]].name} comes at you with ${TRAITS[g.order[g.used.length]]}`:g.tw?.k==='called'&&g.phase==='draft'?`Round ${g.picks.filter(x=>x!==null).length+1} of 7: who for ${TRAITS[called(g)]}?`:g.sel!==null?(g.tw?.k==='masks'?'What do you take from them?':`What do you take from ${HEROES[g.sel].name}?`):g.mode==='snap'?`${7-g.picks.filter(x=>x!==null).length} left to place`:g.phase==='upgrade'?`Draw ${g.up+1} of 2: pick one or keep`:`Round ${g.picks.filter(x=>x!==null).length+1} of 7: pick one`;
function slot(g,t){
  const h=g.picks[t],up=g.phase==='upgrade',can=g.sel!==null&&(up||h===null)&&(g.tw?.k!=='called'||called(g)===t);
  return`<button class="slot s${t} ${h!==null?'has':''} ${g.chem&&h!==null&&partners(h,g.picks).length?'linked':''} ${can?'lit':''}" data-do="place" data-v="${t}" data-k="slot-${t}" ${can?'':'disabled'} aria-label="${TRAITS[t]}, ${MEANING[t].toLowerCase()}. ${h!==null?`${up&&can?'Replace ':'Taken from '}${HEROES[h].name}`:'Empty'}${duel(g)?`. Guarded by ${VILLAINS[foeOf(E.foe(g)).guard[t]%13].name}`:''}">${duel(g)?`<i class="guard" aria-hidden="true">${villainPic(foeOf(E.foe(g)).guard[t]%13)}</i>`:''}<b>${TRAITS[t]}</b><span>${h!==null?(up&&can?'Replace ':'')+HEROES[h].name:MEANING[t]}</span>${h!==null?`<i class="mug" aria-hidden="true">${heroPic(h)}</i>`:''}</button>`;
}
// Chemistry is public, so it may show while picking. Types and ratings never do.
const knows=(g,h)=>{const p=g.chem?partners(h,g.picks):[];return p.length?`<span class="knows"><i aria-hidden="true">${heroPic(p[0])}</i>${p.length>1?`<em aria-hidden="true">+${p.length-1}</em>`:''}<span class="sr">Has history with ${list(p.map(x=>HEROES[x].name))}</span></span>`:''};
const called=g=>M.callOrder(g.seed)[g.picks.filter(x=>x!==null).length];
const tip=g=>g.phase==='draft'&&g.picks.every(x=>x===null)&&store.state().stats.battles<3;
function table(g){
  const up=g.phase==='upgrade',hand=E.hand(g),deal=M.offer(g),mask=g.tw?.k==='masks',kept=g.mode==='snap'&&!up?g.gang.filter(h=>!g.gone.includes(h)):null,noRoll=g.mode==='snap'||g.mode==='loop'||g.tw?.k==='four';
  return`<section class="screen table ${g.sel!==null?'choosing':''}">${top(g)}<div class="vwrap">${villain(g)}</div>
  <div class="play"><div class="ask"><h2 id="ask">${promptText(g)}</h2>${up?'<button class="side" data-do="keep" data-k="keep">Keep fighter</button>':noRoll?'':`<button class="side" data-do="reroll" data-k="reroll" ${g.reroll?'':'disabled'}>${g.reroll?'Reroll':'Reroll used'}</button>`}</div>
  <div class="hand n${kept?7:hand.length} ${kept?'kept':''} ${mask?'masks':''}">${(kept||hand).map((h,i)=>kept&&!hand.includes(h)?'<span class="gap" aria-hidden="true"></span>':`<button class="card c${i} ${g.sel===h?'on':''} ${deal?.h===h?'offer':''}" data-do="select" data-v="${h}" data-k="card-${i}" aria-pressed="${g.sel===h}">${mask?'<span class="pic mask" aria-hidden="true">?</span>':`<span class="pic">${heroPic(h)}</span>${knows(g,h)}<b>${HEROES[h].name}</b>`}${deal?.h===h?`<strong>${TRAITS[deal.t]} ${deal.v}</strong>`:''}${g.mem?.[h]?`<strong class="mem">${Object.entries(g.mem[h]).map(([t,n])=>`${TRAITS[t]} ${n}`).join(', ')}</strong>`:''}<span class="hint">${HEROES[h].hint}</span></button>`).join('')}</div>${deal?`<p class="price"><i aria-hidden="true">${villainPic(M.DOOM)}</i><span><b>Doom offers ${HEROES[deal.h].name}.</b> ${M.priceText(deal)}</span></p>`:''}${tip(g)?'<p class="held">Drag or tap a card. Hold it to look closer.</p>':''}
  <div class="bench"><div class="col">${[5,3,0,1].map(t=>slot(g,t)).join('')}</div><div class="fig">${figure(g.picks,{fresh:freshPart,lit:LIGHT[g.vi],ray:1})}</div><div class="col">${[6,2,4].map(t=>slot(g,t)).join('')}</div></div>${FOOT}</div></section>`;
}
const stateOf=r=>r.winner>0?'won':r.winner<0?'lost':'tied';
const whyRow=(r,v)=>!v?'':whyType(r,v)+(r.with?.length&&r.value>r.mid?`<span class="why ch">+${r.value-r.mid} with ${HEROES[r.with[0]].name}</span>`:'');
const whyType=(r,v)=>!r.effect||r.base===r.mid?'':`<span class="why">${r.effect>0?`${HEROES[r.hero].type} bonus`:`${v.name} resists ${r.trait!==6&&TRAIT_TYPE[r.trait]===v.strong?TRAITS[r.trait]:PL[HEROES[r.hero].type]}`}: <span class="nb">${r.base} → ${r.mid}</span></span>`;
function rowsHTML(b,open,v){return`<ol class="rows">${b.rows.map((r,t)=>{const on=open.includes(t);
  return`<li class="row ${on?stateOf(r):'wait'}" data-row="${t}"><span class="face">${heroPic(r.hero)}</span><span class="who"><b>${TRAITS[t]}</b><span>${HEROES[r.hero].name}</span>${on?whyRow(r,typeof v==='function'?v(t):v):''}</span><span class="num you">${on?`<span class="sr">You </span>${r.value}`:''}</span><span class="duel" aria-hidden="true">${on?`<i style="--a:${r.value};--b:${r.villain}"></i>`:''}</span><span class="num them">${on?`<span class="sr">Villain </span>${r.villain}`:''}</span><span class="sr">${on?(r.winner>0?'You win':r.winner<0?'Villain wins':'Tie'):'Not shown yet'}</span></li>`}).join('')}</ol>`}
const goal=b=>b.heavy!==undefined?`${TRAITS[b.heavy]} decides`:'4 to win';
const tally=(b,open)=>{const w=b.rows.filter(r=>open.includes(r.trait)&&r.winner>0).length,l=b.rows.filter(r=>open.includes(r.trait)&&r.winner<0).length;return`<div class="tally" role="status" aria-label="You ${w}, villain ${l}"><b class="tw">${w}</b><span>${goal(b)}</span><b class="tl">${l}</b></div>`};
const statesFor=(b,open)=>Object.fromEntries(b.rows.map((r,t)=>[t,open.includes(t)?stateOf(r):'']));
function fight(g){
  const b=E.outcome(g),open=b.order.slice(0,g.shown);
  return`<section class="screen fight">${top(g)}<div class="stage" style="--lead:${drama.lead(b,g.shown)*(g.mode==='side'?-1:1)}">${villain(g)}<div class="hero">${figure(g.picks,{states:theirs(g,statesFor(b,open)),lit:LIGHT[g.vi],ray:1,label:g.mode==='side'?'Their team':'Your fighter'})}<div class="fx" aria-hidden="true"></div></div></div>
  <div class="play">${tally(b,open)}${rowsHTML(b,open)}<button class="big" data-do="skip" data-k="skip">Skip</button>${FOOT}</div></section>`;
}
const chips=(b)=>b.rows.map(r=>`<i class="${stateOf(r)}" title="${TRAITS[r.trait]}" style="animation-delay:${.35+r.trait*.06}s">${heroPic(r.hero)}</i>`).join('');
const PL={Brute:'Brutes',Speedster:'Speedsters',Mystic:'Mystics',Fighter:'Fighters',Tech:'Tech heroes'};
const lesson=(g,v,picks)=>`<p class="lesson"><b>${v.name}</b> was weak to <b>${PL[v.weak]}</b> this time, and strong against <b>${PL[v.strong]}</b>. ${duel(g)?picks.some(h=>HEROES[h].type===v.weak)?used({picks},v).replace('.',' against them.'):'You had none against them.':used(g,v)}</p>`;
const used=(g,v)=>{const a=g.picks.filter(h=>HEROES[h].type===v.weak).map(h=>HEROES[h].name);return a.length?`You had ${a.length===1?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1)}.`:'You had none.'};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function recap(g){const L=(g.log||[]).map(f=>{const b=battle(f.picks,E.foe(g,f.vi),f.vi),of=w=>b.rows.filter(r=>r.winner===w).map(r=>TRAITS[r.trait]),l=of(-1),t=of(0);return`<li value="${f.vi+1}">${b.win?'Beat':'Fell to'} <b>${VILLAINS[f.vi].name}</b> ${b.won}–${b.lost}${l.length===7?', losing every trait':l.length?`, losing ${list(l)}`:''}${t.length?`, tying ${list(t)}`:''}.</li>`});return L.length?`<section class="recap"><h2>Your run</h2><ol>${L.join('')}</ol></section>`:''}
function side(g){ // the number beside the grade: something to chase
  if(g.mode==='gauntlet'){const n=g.log?.filter(f=>battle(f.picks,E.foe(g,f.vi),f.vi).win).length??g.wins;return[Math.max(n,g.wins),'beaten in this run']}
  if(g.streak===undefined)return null; // finished before streaks were recorded
  if(g.streak)return[g.streak,g.streak===1?'win in a row':'wins in a row'];
  return g.was?[g.was,'streak ended']:[store.state().stats.bestStreak||0,'best streak'];
}
function best(g,b){const h=!/gauntlet|deal|side|loop/.test(g.mode)&&g.tw?.k!=='called'&&E.hands(g);if(!h)return'';const n=possible(h,E.foe(g));
  return`<p class="could">${n<=b.won?`<b>${b.won} of 7</b> was the most your cards could win. You found it.`:`Your cards could have won <b>${n} of 7</b>.`}</p>`}
// On Villain's side you are the villain, so the fighter on screen wins what you lose.
const theirs=(g,st)=>g.mode!=='side'?st:Object.fromEntries(Object.entries(st).map(([t,s])=>[t,s==='won'?'lost':s==='lost'?'won':s]));
const sided=s=>({...s,panels:s.panels.map(p=>({...p,text:p.text.replace(/\byour fighter\b/g,'their team').replace(/\bYour fighter\b/g,'Their team')}))});
function result(g){
  const b=E.outcome(g),F=foeOf(E.foe(g)),v=FOES[F.guard[0]],all=[0,1,2,3,4,5,6];
  const more=g.mode==='gauntlet'&&b.win&&g.vi<VILLAINS.length-1,clear=g.mode==='gauntlet'&&b.win&&g.vi===VILLAINS.length-1;
  const head=clear?'All thirteen down':g.mode==='loop'?(b.win?'Loop broken':'Back again'):b.win?'You win':'You lose';
  const act=g.mode==='loop'&&!b.win?'<button class="big" data-do="loop" data-k="next">Go round again</button>':more?'<button class="big" data-do="next" data-k="next">Next villain</button>':`<button class="big" data-do="new" data-v="${g.mode}" data-k="again">Play again</button>`;
  const news=[...(g.quests||[]).filter(q=>q.done).map(q=>`<b>Mission complete:</b> ${Q.byKey(q.k).t}`),...(g.mode==='gauntlet'&&!more?[clear?'You beat the whole gauntlet.':`Your run ends with ${g.wins} ${g.wins===1?'win':'wins'}.`]:[]),...(g.mode==='loop'?[b.win?`You broke the loop on try ${g.loop}.`:M.learns(b).length?`Kang will guard ${list(M.learns(b).map(t=>TRAITS[t]))} next time.`:'Kang learned nothing from that one.']:[]),...(g.found?.length?[`<b>${g.found.length} new ${g.found.length===1?'pair':'pairs'}</b> in your album`]:[]),...(duel(g)||g.mode==='side'?[]:[`<b>${v.name}</b> was weak to <b>${PL[v.weak]}</b> this time.`])];
  const sd=side(g);
  return`<section class="screen result rs ${b.win?'win':'loss'}"><div class="cover"><div class="villain ${duel(g)?'both':''}" data-scene="${g.vi}">${villainPic(g.vi)}${duel(g)?villainPic(g.vb):''}</div><div class="mast"><span aria-hidden="true">DoomsDraw</span><small>${MODE[g.mode]}${g.mode==='gauntlet'?`, villain ${g.vi+1} of ${VILLAINS.length}`:''}</small></div>
   <div class="hero">${figure(g.picks,{states:theirs(g,statesFor(b,all)),lit:LIGHT[g.vi],pose:b.win!==(g.mode==='side')?1:2,label:'Your finished fighter'})}</div>
   <div class="stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${burst()}"/></svg><b>${b.grade}</b></div>
   <div class="head"><h1>${head}</h1><p>${g.mode==='side'?`${b.won}–${b.lost} as ${F.name}`:`${b.won}–${b.lost} against ${F.name}`}</p></div></div>
  <div class="play"><div class="faces" role="list" aria-label="${b.won} of 7 traits won">${b.rows.map(r=>`<div role="listitem" class="${stateOf(r)}"><i aria-hidden="true">${heroPic(r.hero)}</i><b>${SHORT[r.trait]}</b><span class="sr">${TRAITS[r.trait]}, ${HEROES[r.hero].name}: ${r.winner>0?'won':r.winner<0?'lost':'tied'}</span></div>`).join('')}</div>
   <div class="news">${sd&&sd[0]?`<p class="tot"><b>${sd[0]}</b> ${sd[1]}</p>`:''}${news.slice(0,sd&&sd[0]?1:2).map(n=>`<p>${n}</p>`).join('')}</div>
   <div class="acts rs-acts">${act}<button class="st-b" data-do="story" data-k="story">Read the story</button><button class="st-b" data-do="full" data-k="full">Full result</button><button data-do="cover" data-k="cover">Picture</button><button data-do="copy" data-k="copy">${phoneShare()?'Share':'Copy'}</button><button data-do="exit" data-k="exit">Home</button></div>${FOOT}</div></section>`;
}
const SHORT=['Strength','Speed','Magic','Combat','Tech','Smarts','Power'];
const storyOf=g=>{const s=tell(E.raw(g),E.foe(g),g.mode==='gauntlet'?{run:{vi:g.vi,wins:g.wins,prev:g.log?.find(f=>f.vi===g.vi-1)?.picks}}:{hands:g.mode==='deal'||g.mode==='snap'?null:E.hands(g)});return strip(g.mode==='side'?sided(s):s,g.vi)};
function fullResult(g){const b=E.outcome(g),F=foeOf(E.foe(g)),v=FOES[F.guard[0]],all=[0,1,2,3,4,5,6],more=g.mode==='gauntlet'&&b.win&&g.vi<VILLAINS.length-1,clear=g.mode==='gauntlet'&&b.win&&g.vi===VILLAINS.length-1;
  return`${best(g,b)}${duel(g)?[F.a,F.b].map(i=>lesson(g,FOES[i],g.picks.filter((_,t)=>F.guard[t]===i))).join(''):(g.mode==='side'?'':lesson(g,v,g.picks))}${X.aftermath(g,b)}
  ${g.mode==='gauntlet'&&!more?`<p class="run">${clear?'You beat the whole gauntlet.':`Your run ends with ${g.wins} ${g.wins===1?'win':'wins'}.`}</p><div aria-hidden="true">${show.road(g.vi,g.vi+(b.win?1:0))}</div>${recap(g)}`:''}
  ${rowsHTML(b,all,duel(g)?t=>FOES[F.guard[t]]:v)}
  <dl class="facts"><div><dt>Best trait</dt><dd>${TRAITS[b.best]}, ${HEROES[g.picks[b.best]].name}</dd></div><div><dt>Weakest trait</dt><dd>${TRAITS[b.worst]}, ${HEROES[g.picks[b.worst]].name}</dd></div></dl>`}
function shareText(g){const b=E.outcome(g);return`DoomsDraw ${MODE[g.mode]}${g.mode==='gauntlet'?` villain ${g.vi+1}/${VILLAINS.length}`:''}\n${foeName(g)}: ${b.win?'won':'lost'} ${b.won}–${b.lost}\nGrade ${b.grade}${g.mode!=='gauntlet'&&side(g)?.[0]>1&&b.win?` · ${side(g).join(' ')}`:''}\n${b.rows.map(r=>r.winner>0?'🟨':r.winner<0?'🟪':'⬜').join('')}`}

function render(){
  clearTimeout(timer);const s=store.state();let g=s.games[s.screen];
  const telling=g?.phase==='result'&&!!g.tell&&s.screen!=='home',key=s.screen+(telling?'tell':'')+(g?g.phase+g.vi+(g.loop||''):''),focus=document.activeElement?.dataset?.k,first=key!==shownKey;
  const hk=!g?'':g.phase==='gather'?g.id+Math.floor(g.gang.length/2):E.token(g)+E.hand(g);const fresh=hk!==app.dataset.h,still=g?.mode==='snap'&&g.phase==='draft'&&s.screen!=='home',deal=fresh&&!still,pics=still?new Map([...app.querySelectorAll('.kept .card')].map(c=>[c.dataset.v,c.querySelector('.pic')])):null;if(hello&&g&&starting(g)&&!s.quick)show.entrance(g,...X.entry(g));else show.endEntrance();hello=false;app.dataset.h=hk;
  app.innerHTML=s.screen==='home'||!g?home(s):g.phase==='battle'?fight(g):telling?'<section class="screen telling"></section>':g.phase==='result'?result(g):g.phase==='gather'?X.gather(g,top,villain,FOOT):g.phase==='hide'||g.phase==='dust'?X.snapScreen(g,top,villain,FOOT):g.phase==='guard'?X.guardScreen(g,top,villain,FOOT):table(g);
  if(pics)for(const c of app.querySelectorAll('.kept .card')){const o=pics.get(c.dataset.v);if(o)c.querySelector('.pic').replaceWith(o)}
  app.firstElementChild.classList.toggle('enter',first);app.firstElementChild.classList.toggle('deal',deal);
  const was=shownKey;shownKey=key;if(!first||g?.phase!=='battle')drama.dropFace();const facing=first&&g?.phase==='battle'&&s.screen!=='home'&&!g.shown&&!s.quick&&drama.faceoff(g,()=>{const n=store.game();if(n?.phase==='battle'&&n.id===g.id&&n.vi===g.vi){clearTimeout(timer);schedule(n)}});if(first&&was)drama.wipe();if(freshPart!==null&&g?.phase==='draft'&&!calm())$('.table .vpic')?.animate([{transform:`scale(${near(g,1)})`},{transform:`scale(${near(g,0)})`}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'});freshPart=null;
  const open=document.querySelector('dialog.stage');if(!telling)open?.close();else if(!open)book.read(storyOf(g),{sound:()=>show.play('deal'),done:()=>{if(store.game()?.tell){store.move(E.told);render()}}});
  ash.stop();if(g?.phase==='dust'&&s.screen!=='home'&&!calm())ash.blow($('.dusted'));
  app.style.setProperty('--dusk',g?.mode==='gauntlet'&&s.screen!=='home'?(g.vi/(VILLAINS.length-1)*.92).toFixed(2):0);const lb=g?.phase==='battle'&&s.screen!=='home'?E.outcome(g):null,ld=lb?drama.lead(lb,g.shown):0;show.ambient(g&&s.screen!=='home'&&g.phase!=='result'?g.vi:null,layerOf(g,ld));lb?aura.enter($('.fight'),g.vi,ld):g&&s.screen!=='home'&&(g.phase==='draft'||g.phase==='upgrade')?aura.pick($('.table'),g.vi,g.phase==='upgrade'?7:g.picks.filter(x=>x!==null).length):aura.leave();const slotEl=$('.villain')||$('.hq-art');
  if(!slotEl);else if(slotEl.dataset.scene===undefined)mount(slotEl,13,dark()?['#35131B','#080910','#50677C']:['#4E222A','#0E1120','#587186']);
  else{const n=+slotEl.dataset.scene;mount(slotEl,n,['#64232D','#0E0E17',ACCENT[n]])}
  if(first&&g?.phase==='result'&&!telling&&s.screen!=='home'){setTimeout(()=>{if(store.game()===g&&$('.cover'))makeCover(g)},900);const b=E.outcome(g);b.win?show.play('win',.3):show.theme(g.vi);if(b.grade==='S'||b.win&&g.mode==='gauntlet'&&g.vi===VILLAINS.length-1)show.scraps($('.cover'))}
  if(first){scrollTo(0,0);if(focus)app.focus({preventScroll:true})}
  else if(focus){const el=app.querySelector(`[data-k="${focus}"]:not(:disabled)`)||(focus.startsWith('slot')?$('.card'):null);el?.focus({preventScroll:true})}
  if(g&&s.screen!=='home'){if(g.phase==='battle'&&!facing)schedule(g);if(g.phase==='draft'||g.phase==='upgrade'){if(first||fresh||g.sel!==null)say(promptText(g))}}
}
const starting=g=>g.phase==='gather'?!g.gang.length:g.phase==='guard'?!g.used.length:g.mode==='snap'?false:g.sel===null&&(g.phase==='draft'?g.picks.every(x=>x===null)&&!(g.at>0&&!g.reroll):g.phase==='upgrade'&&!g.up);
const layerOf=(g,lead)=>!g?0:g.phase==='battle'?(lead<0?5:4):g.phase==='upgrade'?2:Math.floor(g.picks.filter(x=>x!==null).length/2);
function schedule(g){
  if(g.shown>=7){timer=setTimeout(()=>{store.move(E.finish);render()},calm()?900:pace(g)>2000?2400:1500);return}
  const lb=E.outcome(g),last=!calm()&&drama.deciding(lb,g.shown);if(last)timer=setTimeout(()=>{drama.lastTrait($('.stage'),lb.order[6]);timer=setTimeout(climb,1500)},900);else timer=setTimeout(climb,Math.max(120,pace(g)-(calm()?0:520)));
  function climb(){const r=lb.rows[lb.order[g.shown]],row=$(`[data-row="${r?.trait}"]`);if(calm()||!row||pace(g)<700)return next();const mine=timer=setTimeout(()=>{},9e8);feel.race(row,r.value,r.villain,last?1000:520,()=>{if(timer===mine){clearTimeout(timer);next()}})}
  function next(){if(!store.move(E.tick)){render();return}reveal(store.game())}
}
// Slower when the next trait can decide it, quicker once it is decided.
function pace(g){if(!g.shown)return 900;const b=E.outcome(g),o=b.order.slice(0,g.shown).map(t=>b.rows[t].winner),m=Math.max(o.filter(x=>x>0).length,o.filter(x=>x<0).length);return calm()?(g.shown===6?1500:560):m>3?(o.filter(x=>x===o.at(-1)).length===4&&o.at(-1)?2300:680):m===3?1350:900}
const HIT=['KRAK','THOOM','WHAM','SKRASH','ZAKK','BOOM','FWOOSH'],MISS=['CRUNCH','THUD','KLANG','SPLAT','OOF','CRACK','FZZT'];
function reveal(g){                                   // updates in place so nothing flickers
  if(!g||g.phase!=='battle'){render();return}
  const b=E.outcome(g),open=b.order.slice(0,g.shown),t=open.at(-1),r=b.rows[t];
  const tmp=document.createElement('div');tmp.innerHTML=rowsHTML(b,open);
  drama.lastOver($('.stage'));{const n=drama.lead(b,g.shown),won=open.filter(k=>b.rows[k].winner===r.winner).length;drama.momentum($('.stage'),g.mode==='side'?-n:n);show.ambient(g.vi,layerOf(g,n));aura.answer(r.winner,n,r.winner&&won===4)}$(`[data-row="${t}"]`).replaceWith(tmp.querySelector(`[data-row="${t}"]`));$(`[data-row="${t}"]`).classList.add('hit');
  tmp.innerHTML=tally(b,open);$('.tally').replaceWith(tmp.firstChild);
  const p=$(`.fighter [data-part="${t}"]`);if(p){const s=theirs(g,{[t]:stateOf(r)})[t];p.classList.add(s,'struck');p.parentNode.mark(t,s)}
  const fx=$('.fx'),[x,y]=PART_AT[t],w=r.winner>=0?HIT[t]:MISS[t];
  fx.innerHTML=`<div class="sfx ${stateOf(r)}" style="left:${x}%;top:${y}%;--r:${(t*37%24)-12}deg"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${burst(13,50,33,7)}"/></svg><b>${r.winner?w:'EVEN'}</b></div>`;
  const side4=open.length===b.at&&r.winner!==0;show.strike($('.stage'),g.mode==='side'?{...r,winner:-r.winner}:r,side4);if(!calm()&&r.winner){const h=$('.stage .hero');h.classList.remove('lunge','reel');h.offsetWidth;h.classList.add(r.winner>0!==(g.mode==='side')?'lunge':'reel')}if(side4)more.finish($('.stage'),b.win!==(g.mode==='side'));if(r.winner<0||side4)shock();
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
const makeCover=g=>{const b=E.outcome(g),k=g.id+g.vi;if(made?.k===k)return made.p;made={k,p:more.cover({root:$('.cover'),vi:g.vi,name:foeName(g),win:b.win,grade:b.grade,won:b.won,lost:b.lost,label:MODE[g.mode]+(g.mode==='gauntlet'?`, villain ${g.vi+1} of ${VILLAINS.length}`:'')})};made.p.catch(()=>{made=null});return made.p};
async function picture(btn){const done=t=>{btn.textContent=t;say(t);setTimeout(()=>{if(btn.isConnected)btn.textContent='Picture'},1800)};
  try{const blob=await makeCover(store.game()),file=new File([blob],'doomsdraw.png',{type:'image/png'});if(phoneShare()&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')throw e}return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='doomsdraw.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);done('Saved')}catch{done('Couldn’t save')}}
async function copy(btn){
  const txt=shareText(store.game())+'\n'+location.origin;let ok=false;if(phoneShare())try{return await navigator.share({text:txt})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(txt);ok=true}catch{const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();btn.focus()}
  btn.textContent=ok?'Copied':'Couldn’t copy';say(ok?'Result copied':'Couldn’t copy the result');setTimeout(()=>{if(btn.isConnected)btn.textContent=phoneShare()?'Share':'Copy'},1800);
}
// The two buttons slide to their new place and the pictures open out below them.
function unfold(was){if(calm())return;const g=$('.hq-go'),d=was-$('[data-k=modes]').getBoundingClientRect().top;g.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});[...app.querySelectorAll('.gm')].forEach((t,i)=>t.animate([{opacity:0,transform:'translateY(-22px) scaleY(.8)'},{opacity:1,transform:'none'}],{duration:240,delay:60+i*35,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}))}
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const v=b.dataset.v,d=b.dataset.do;
  if(d==='copy')return copy(b);if(d==='cover')return picture(b);
  if(d==='story'){show.play('deal');return book.read(storyOf(store.game()),{sound:()=>show.play('deal')})}
  if(d==='full')return book.details('Full result',fullResult(store.game()));
  if(d==='tab'){tab=v;arm='';render();$('.hq-body').scrollTop=0;return}
  if(d==='modes'){const at=b.getBoundingClientRect().top;modes=!modes;arm='';show.play('deal');render();unfold(at);return}
  if(d==='sound'){snd.click();render();return}
  if(d==='quick'){store.act(s=>{s.quick=s.quick?0:1});render();return}
  if(d==='guide'){store.act(s=>{s.noguide=s.noguide?0:1});render();return}
  if(d==='erase'){if(arm!=='erase'){arm='erase';render();return}arm='';store.act(s=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,E.fresh());Q.ready(s,seed())});render();return}
  if(d==='album')return album(store.state(),store.game()?.found||[]);
  if(d==='swap')store.act(s=>Q.swap(s,v));
  if(d!=='new')arm='';
  if(d==='exit'){tab='play';modes=(store.game()?.mode||'solo')!=='solo'}
  hello=d==='open'||d==='new'||d==='next'||d==='loop';
  if(d==='open'){store.clearNotice();store.act(s=>E.open(s,v,seed()))}
  if(d==='new'){const s=store.state();if(s.screen==='home'&&E.unfinished(s.games[v])&&arm!==v){arm=v;render();return}arm='';store.act(s=>E.startNew(s,v,seed()))}
  if(d==='exit')store.act(s=>{const c=store.state().screen;if(s.games[c])s.screen=c;E.exit(s)});
  if(d==='select')store.move(E.select,+v);
  if(d==='place'){const c=$('.card.on');if(store.move(E.place,+v)){show.play('place');freshPart=+v;const g=store.game();render();if(g.phase!=='battle')fly(c,+v);return}}
  if(d==='reroll'){const old=[...app.querySelectorAll('.card')];if(store.move(E.reroll))show.toss(old)}
  if(d==='take'){if(store.move(E.take,+v))show.play('place')}
  if(d==='shield'){if(store.move(E.shield,+v))show.play('slam',.5)}
  if(d==='settle')store.move(E.settle);
  if(d==='spend'){if(store.move(E.spend,+v))show.play('place')}
  if(d==='loop')store.move(E.again);
  if(d==='keep')store.move(E.keep);
  if(d==='skip')store.move(E.finish);
  if(d==='next')store.move(E.next);
  render();
});
addEventListener('storage',()=>{});                   // moves always re-read storage, so tabs need no live sync
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&store.state().screen==='home')render()});
setInterval(()=>{const f=$('.hq .pf');if(!f||document.hidden||calm())return;const t=Math.floor(Math.random()*7);let h;do h=Math.floor(Math.random()*60);while(poster.includes(h));poster[t]=h;f.innerHTML=figure(poster,{fresh:t})},1500);
// The sound button sits outside the screens, so it is always in the same corner, even over an entrance.
const snd=document.getElementById('sound'),mark=()=>snd.setAttribute('aria-pressed',show.soundOn());mark();
snd.addEventListener('click',()=>{const s=store.state(),g=s.screen==='home'?null:s.games[s.screen];show.toggleSound(g&&!E.done(g)&&(g.phase==='draft'||g.phase==='upgrade')?g.vi:null);if(g&&g.phase!=='result')show.ambient(g.vi,layerOf(g,0));mark()});
const dropOn=(h,t)=>{const g=store.game();if(!g||(g.sel!==h&&!store.move(E.select,h))){render();return}if(store.move(E.place,t)){show.play('place');freshPart=t}render()};
store.load();if(!store.state().quests)store.act(s=>Q.ready(s,seed()));more.watch(app);feel.drag(app,dropOn);render();
// How to play opens with the game: once per opening, only on Home, until it is turned off.
let stale=false;const seen=()=>{try{if(sessionStorage['doomsdraw.guide'])return true;sessionStorage['doomsdraw.guide']=1}catch{}return false};
if(store.state().screen==='home'&&!store.state().noguide&&!seen()){const d=book.read(opening(),{label:'How to play',cls:'opening',last:'Start playing',sound:()=>show.play('deal'),extra:'<label class="keep"><input type="checkbox" checked> Show this each time I open the game</label>'});
  d.querySelector('.keep input').addEventListener('change',e=>store.act(s=>{s.noguide=e.target.checked?0:1}));d.addEventListener('close',()=>{if(stale)location.reload();else{if(store.state().screen==='home')render();$('[data-k=open-solo]')?.focus({preventScroll:true})}})}
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='new'&&store.state().screen==='home'){if(document.querySelector('.opening'))stale=true;else location.reload()}})}
