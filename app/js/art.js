// Characters have a drawn picture each, in cards/. The fighter has its own file, fighter.js.
import {HEROES,VILLAINS} from './data.js';
const f=n=>n.toFixed(1),pt=(cx,cy,r,a)=>f(cx+Math.cos(a)*r)+' '+f(cy+Math.sin(a)*r);
const pic=(n,c)=>`<img class="${c}" src="cards/${n.toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,'-')}.svg" alt="" draggable="false">`;
export const heroPic=id=>pic(HEROES[id].name,'art'),villainPic=vi=>pic(VILLAINS[vi].name,'vpic');
export {figure,PART_AT,LIGHT} from './fighter.js';
export const burst=(n=16,a=50,b=36,j=5)=>{let d='';for(let i=0;i<n*2;i++){const R=(i%2?b:a)+(i*31%7-3)*j/5;d+=(i?'L':'M')+pt(50,50,R,i/n*Math.PI)}return d+'Z'};
