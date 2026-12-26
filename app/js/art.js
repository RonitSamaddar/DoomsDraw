// All artwork is original, abstract and generated. A hero's print depends on a hash of the name and nothing else.
import {HEROES,TRAITS} from './data.js';
import {rng,hash} from './rules.js';
const INKS=[['#FFF1D0','#F0402E','#170C1B'],['#FFF1D0','#5B2166','#FFC629'],['#FFC629','#F0402E','#5B2166'],['#A9DDCB','#5B2166','#170C1B'],['#FFF1D0','#12857F','#F0402E'],['#FFB3A1','#5B2166','#FFF1D0'],['#12857F','#FFC629','#170C1B'],['#F0402E','#FFF1D0','#170C1B']];
const f=n=>n.toFixed(1),pt=(cx,cy,r,a)=>f(cx+Math.cos(a)*r)+' '+f(cy+Math.sin(a)*r);
const TAU=Math.PI*2,cache={};
export function initials(n){const w=n.replace(/^The /,'').replace(/[’'.]/g,'').split(/[\s-]+/);
  if(n==='M’Baku')return'MB';return(w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase()}
export function print(id){
  if(cache[id])return cache[id];
  const name=HEROES[id].name,r=rng('ink:'+name),[p,a,b]=INKS[hash('pal:'+name)%INKS.length],fam=hash('fam:'+name)%10;
  const cx=30+r()*40,cy=30+r()*40,off=r()*TAU;let o=`<rect width="100" height="100" fill="${p}"/>`,d='';
  const n=9+Math.floor(r()*9);
  for(let i=0;i<n;i++){const x=off+i/n*TAU,w=TAU/n*(.3+r()*.35);d+=`M${f(cx)} ${f(cy)}L${pt(cx,cy,150,x)} ${pt(cx,cy,150,x+w)}Z`}
  o+=`<path d="${d}" fill="${a}"/>`;d='';
  const B=(d,fill=b)=>`<path d="${d}" fill="${fill}"/>`,S=(d,w,c=b)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}"/>`;
  if(fam===0){for(let k=5;k<13;k++)for(let j=0;j<k*3;j++){const R=k*7,x=j/(k*3)*TAU+k*.3,s=(k-4)*.42;d+=`M${pt(cx,cy,R,x)}m${f(-s)} 0a${f(s)} ${f(s)} 0 1 0 ${f(2*s)} 0a${f(s)} ${f(s)} 0 1 0 ${f(-2*s)} 0`}o+=B(d)}
  if(fam===1)for(let k=0;k<4;k++){d='';for(let i=0;i<=26;i++){const R=8+i*3.6,x=off+k*TAU/4+i*.15;d+=(i?'L':'M')+pt(cx,cy,R,x)}for(let i=26;i>=0;i--){const R=8+i*3.6,x=off+k*TAU/4+i*.15+.1+i*.012;d+='L'+pt(cx,cy,R,x)}o+=B(d+'Z')}
  if(fam===2)for(let k=0;k<6;k++){const R=16+k*14;o+=`<circle cx="${f(cx+k*3)}" cy="${f(cy-k*2)}" r="${R}" fill="none" stroke="${b}" stroke-width="${f(1.5+k*1.1)}"/>`}
  if(fam===3){for(let i=0;i<13;i++){const x=off+i/13*TAU+r()*.2,R=30+r()*26;d+=`M${pt(cx,cy,R,x)}L${pt(cx,cy,130,x-.09-r()*.1)} ${pt(cx,cy,130,x+.09+r()*.1)}Z`}o+=B(d)}
  if(fam===4)for(let k=-1;k<6;k++){d='';for(let i=0;i<9;i++)d+=(i?'L':'M')+(i*14-4)+' '+f(k*20+(i%2?9:0)+cy*.2);o+=S(d,2+k*.9)}
  if(fam===5)for(let k=0;k<7;k++){const y=6+k*15;d=`M-5 ${y}`;for(let i=0;i<5;i++)d+=`q6.5 ${k%2?-10:10} 13 0t13 0`;o+=S(d,1.4+k*.7)}
  if(fam===6){for(let y=0;y<9;y++)for(let x=0;x<9;x++){const s=Math.max(.3,Math.min(5.4,Math.hypot(x*12.5-cx,y*12.5-cy)/12));const X=x*12.5+(y%2)*6.2,Y=y*12.5;d+=`M${f(X)} ${f(Y-s)}L${f(X+s)} ${f(Y)} ${f(X)} ${f(Y+s)} ${f(X-s)} ${f(Y)}Z`}o+=B(d)}
  if(fam===7){for(let k=2;k<8;k++)for(let j=0;j<12;j++)if((j+k)%2){const x=off+j/12*TAU,R=k*14,Q=R+14;d+=`M${pt(cx,cy,R,x)}L${pt(cx,cy,Q,x)} ${pt(cx,cy,Q,x+TAU/12)} ${pt(cx,cy,R,x+TAU/12)}Z`}o+=B(d)}
  if(fam===8){for(let i=0;i<34;i++){const x=r()*110-5,y=r()*110-5,l=10+r()*24,w=.7+r()*2.6,q=off;const dx=Math.cos(q)*l,dy=Math.sin(q)*l,nx=-Math.sin(q)*w,ny=Math.cos(q)*w;d+=`M${f(x-dx)} ${f(y-dy)}L${f(x+nx)} ${f(y+ny)} ${f(x+dx)} ${f(y+dy)} ${f(x-nx)} ${f(y-ny)}Z`}o+=B(d)}
  if(fam===9)for(let i=0;i<9;i++){const R=3+r()*11,q=off+i*.7,D=26+i*7;o+=`<circle cx="${f(cx+Math.cos(q)*D)}" cy="${f(cy+Math.sin(q)*D)}" r="${f(R)}" fill="${i%3?b:p}" stroke="${b}" stroke-width="1.6"/>`}
  return cache[id]={svg:o,paper:p,a,b};
}
export const cardArt=id=>`<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${print(id).svg}</svg>`;

// The fighter: seven cut-paper pieces, one per trait. [outline, bounding box x,y,size, shadow, pivot]
const star=(()=>{let d='';for(let i=0;i<30;i++){const R=i%2?86+(i*37%17):124+(i*53%26);d+=(i?'L':'M')+pt(120,138,R,i/30*TAU-.2)}return d+'Z'})();
const PART={
  6:[star,-34,-16,310,'','120 138'],
  2:['M84 90L166 88 204 142 236 214 214 212 226 268 190 244 178 286 148 248 120 262 96 244 64 284 56 240 18 262 34 208 10 206 52 146Z',8,86,230,'M166 88L204 142 236 214 214 212 226 268 190 244 180 170Z','120 92'],
  1:['M86 184L154 184 170 226 176 256 204 306 206 318 156 318 142 266 122 220 108 262 92 318 38 318 42 304 68 256 74 220Z',36,180,172,'M154 184L170 226 176 256 204 306 206 318 178 318 158 262 142 212Z M108 262L92 318 74 318 92 256 104 214 116 220Z','120 190'],
  0:['M64 88L98 74 144 74 180 88 184 116 164 138 154 162 158 192 122 204 82 192 88 162 76 138 58 116Z',56,72,134,'M144 74L180 88 184 116 164 138 154 162 158 192 134 200 138 160 150 128Z','120 140'],
  4:['M172 86L196 92 208 122 212 146 236 152 240 214 226 226 192 226 180 214 178 154 184 142 170 120Z',164,84,146,'M208 122L212 146 236 152 240 214 226 226 214 226 220 164 200 152Z','184 96'],
  3:['M70 86L76 118 46 140 18 134 8 114 16 72 6 58 4 30 20 14 46 16 56 34 52 60 42 72 42 98Z',2,12,130,'M76 118L46 140 18 134 12 122 40 118 70 100Z M46 16L56 34 52 60 44 68 40 40Z','68 98'],
  5:['M98 26L118 12 140 24 148 50 138 76 120 88 102 76 92 50Z',88,10,80,'M118 12L140 24 148 50 138 76 120 88 126 52Z','120 80']};
const LINE={0:'M88 116Q104 126 119 116M121 116Q136 126 154 114M121 118L122 190M96 148L120 152 146 148',3:'M8 40L30 44M10 52L32 56M20 14L24 34',4:'M182 164L238 164M182 178L238 178M194 194h32M194 206h32',1:'M74 240L98 246M146 244L174 240',2:'',6:'',5:''};
const ORDER=[6,2,1,0,4,3,5];let uid=0;
export function figure(picks,o={}){
  const u='f'+(++uid),st=o.states||{};let s='';
  for(const t of ORDER){const[d,x,y,z,sh,pv]=PART[t],h=picks[t],full=h!==null&&h!==undefined,cls=['part',full?'full':'gap',st[t]||'',o.fresh===t?'fresh':''].join(' ');
    s+=`<g class="${cls}" data-part="${t}" style="--d:${[2,-1,-5,6,5,4,-9][t]};transform-origin:${pv.split(' ').map(n=>n+'px').join(' ')}">`;
    if(full)s+=`<clipPath id="${u}${t}"><path d="${d}"/></clipPath><path class="mis" d="${d}"/><g clip-path="url(#${u}${t})"><g transform="translate(${x} ${y}) scale(${z/100})">${print(h).svg}</g>${sh?`<path class="shade" d="${sh}"/>`:''}</g><path class="cut" d="${d}"/>${LINE[t]?`<path class="line" d="${LINE[t]}"/>`:''}${t===5?'<path class="eyes" d="M98 48L117 54 116 60 101 57ZM142 48L123 54 124 60 139 57Z"/>':''}`;
    else s+=`<path class="blank" d="${d}"/>`;
    s+='</g>'}
  return`<svg class="fighter ${o.cls||''}" viewBox="-10 -14 262 340" role="img" aria-label="${o.label||'Your fighter so far'}">${s}</svg>`;
}
export const PART_AT={0:[46,40],1:[50,82],2:[82,74],3:[12,22],4:[82,56],5:[50,18],6:[78,14]};
export const burst=(n=16,a=50,b=36,j=5)=>{let d='';for(let i=0;i<n*2;i++){const R=(i%2?b:a)+(i*31%7-3)*j/5;d+=(i?'L':'M')+pt(50,50,R,i/n*Math.PI)}return d+'Z'};
