// The comic-strip guide on the home screen. For show only.
import {heroPic,villainPic,figure} from './art.js';
import {HEROES} from './data.js';
const id=n=>HEROES.findIndex(h=>h.name===n),card=(n,c='')=>`<i class="g-card ${c}">${heroPic(id(n))}</i>`;
const TEAM=['Hulk','Quicksilver','Scarlet Witch','Shang-Chi','Iron Man','Shuri','Thor'].map(id);
export const guide=()=>`<ol class="guide">
<li><div class="g1" aria-hidden="true">${villainPic(1)}<b>?</b></div><p><b>Read the clue.</b> It hints at what the villain is good at and what beats them.</p></li>
<li><div class="g2" aria-hidden="true">${card('Black Widow')}${card('Hulk','up')}${card('Vision')}</div><p><b>Pick 1 of 3 characters.</b> You get seven rounds and 1 reroll per draft.</p></li>
<li><div class="g3" aria-hidden="true">${card('Hulk')}<span>Strength</span></div><p><b>Take one trait from them,</b> such as Strength from Hulk. Every character has a hidden rating from 0 to 100 in all 7 traits.</p></li>
<li><div class="g4" aria-hidden="true">${figure(TEAM)}<b>4<small> of 7</small></b></div><p><b>Your fighter takes on the villain.</b> Win at least 4 of the 7 traits.</p></li></ol>`;

// The same guide as a comic that opens with the game, one panel at a time.
const big=(n,c='')=>`<span class="o-card ${c}">${heroPic(id(n))}<b>${n}</b></span>`,panel=(k,art,t)=>`<li><div class="pic op ${k}" aria-hidden="true">${art}</div><p><span><b>${t[0]}</b> ${t[1]}</span></p></li>`;
export const opening=()=>`<section><h2>How to play</h2><ol>${[
panel('o1',`${villainPic(1)}<em>?</em>`,['Read the clue.','Every villain comes with one. It hints at what they are good at and what beats them.']),
panel('o2',big('Black Widow')+big('Vision')+big('Hulk','up'),['Pick 1 of 3 characters.','You do this seven times. If you don’t like the three on offer, you can reroll once.']),
panel('o3',`${big('Hulk','up')}<div class="o-t"><span class="on">Strength</span><span>Speed</span><span>Magic</span><span>Combat</span></div>`,['Take one trait from them.','Hulk for Strength, perhaps. Every choice is final, and the ratings stay hidden until the battle.']),
panel('o4',`${villainPic(1)}${figure(TEAM)}<em>4<small>of 7</small></em>`,['Win 4 of the 7 traits.','Your fighter meets the villain trait by trait. The higher rating takes each one.']),
panel('o5',[0,2,4,7,9].map(v=>`<span class="o-slice">${villainPic(v)}</span>`).join(''),['Start with Fight.','When you want more, Game modes has the Gauntlet and five special modes.'])].join('')}</ol></section>`;
