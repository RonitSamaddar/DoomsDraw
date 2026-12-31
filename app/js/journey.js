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
