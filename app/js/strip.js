// The comic strip on the result: each panel is cut from the characters' own pictures, with its line inside.
import {TRAITS,HEROES} from './data.js';
import {heroPic,villainPic} from './art.js';
const face=id=>heroPic(id).replace('class="art"','class="ph"'),foe=vi=>villainPic(vi).replace('class="vpic"','class="pv"');
export function strip(s,vi){
  const at=(p,h)=>{const n=HEROES[h].name,i=p.text.indexOf(n==='Hulk'&&/^Bruce/.test(p.text)?'Bruce':n);return i<0?999:i};
  const one=p=>{if(p.pair)p.heroes.sort((a,b)=>at(p,a)-at(p,b));const kind=p.open?'open':p.end?p.won>0?'end won':'end lost':p.pair?'duo':p.won>0?'hit won':p.won<0?'hit lost':'hit even';
    const at2=p.vi??vi;const art=p.two?`<i class="a">${foe(p.two[0])}</i><i class="b">${foe(p.two[1])}</i>`:p.open||p.end?`<i class="a">${foe(vi)}</i>`:p.pair?`<i class="a">${face(p.heroes[0])}</i><i class="b">${face(p.heroes[1])}</i>`:`<i class="a">${p.won<0?foe(at2):face(p.heroes[0])}</i><i class="b">${p.won<0?face(p.heroes[0]):foe(at2)}</i>`;
    const tag=p.score?`<b class="blow">${TRAITS[p.trait]} ${p.score.join('–')}</b>`:p.mastery?'<b class="blow">Type mastery</b>':'';
    return`<li class="${kind}${p.two?' both':''}"><div class="pic" aria-hidden="true">${art}</div>${tag}<p>${p.text}</p></li>`};
  // two short panels side by side, everything else full width
  const P=s.panels.map(p=>({p,wide:p.open||p.end||p.pair||p.text.length>92}));for(let i=0;i<P.length;i++)if(!P[i].wide){if(P[i+1]&&!P[i+1].wide)i++;else P[i].wide=true}
  return`<section class="strip" aria-labelledby="tale"><h2 id="tale">${s.title}</h2><ol>${P.map(x=>one(x.p).replace('<li class="',`<li class="${x.wide?'wide ':''}`)).join('')}</ol></section>`;
}
// Panels come in one by one as they are scrolled to.
export function reveal(root){const L=[...root.querySelectorAll('.strip li')];if(!L.length||matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window))return;
  const o=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){o.unobserve(e.target);e.target.animate([{transform:'translateY(22px) rotate(-1.4deg)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'})}},{threshold:.15});L.forEach(l=>o.observe(l))}
