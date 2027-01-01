// Builds the comic strip under a result: a headline and up to six panels, from the match alone.
// The same match always gives the same strip. A line is only used when the result supports it.
import {HEROES,VILLAINS,FOES,TRAITS,TRAIT_TYPE} from './data.js';
import {rng,finalValue} from './rules.js';
import {H,V,PAIR,VERSUS,MASTERY,G} from './lines.js';
const NUM=['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen'],cap=s=>s[0].toUpperCase()+s.slice(1);
const key=(a,b)=>a<b?a+'+'+b:b+'+'+a;
// Things a villain does not have, so no line gives Dormammu a belt.
const own=w=>new RegExp(`(\\{v\\}[’']s|\\{his\\}) (own |best |other |left |loose )?(${w})\\b`),CLOTHES='belt|boots?|shoes?|pocket|sleeve|collar|teeth|throat|heart|outfit|keyhole|neck|ankles?|knee|toes';
const LACKS={cape:[own('cape'),n=>!/Mysterio|High|Hela|Doom/.test(n)],blade:[own('blade|sword|sword arm'),n=>!/Killmonger|Gorr|Hela|Kang|Thanos/.test(n)],armor:[/\{v\}[’']s armor|\{his\} armor|the armor|the plates/,n=>/Gorr|Dormammu|Red Skull|Mysterio/.test(n)],spell:[/finish the spell|\{v\}[’']s (next )?spell|rune/,n=>!/Ronan|High|Gorr|Hela|Dormammu|Doom/.test(n)],clothes:[own(CLOTHES),n=>/Ultron|Dormammu/.test(n)],
  body:[new RegExp(own('wrist|hands?|fist|face|eyes?|ears?|arms?|legs?|feet|foot|heels|shoulders?|chin|chest|back|hand|head|eye level|forehead|jaw|grip|swing|weapon|defenses').source+'|knife|stance|bush|collar|asleep|drowsy|sleep|sleepy|by the|takes? \\{v\\}|lands? first|Russian|off \\{his\\}|lift'),n=>/Dormammu/.test(n)],russian:[/Russian/,n=>n!=='Red Skull'],feeling:[/soul|sleep|drowsy|asleep|\bsad\b|tired|blood|bleed/,n=>/Ultron/.test(n)]};
const fits=(s,name)=>!Object.values(LACKS).some(([re,no])=>no(name)&&re.test(s));
const plainHe=/(?<![{’'\w])([Hh]e|[Hh]im|[Hh]is|[Hh]imself)\b(?!\})/;

// What happened, blow by blow, in the order the player watched it.
export function shape(b){let w=0,l=0,lo=0,hi=0,at=0,first=0,ahead=true;b.order.forEach((t,k)=>{const x=b.rows[t].winner;if(!at){if(x>0)w++;if(x<0)l++;lo=Math.min(lo,w-l);hi=Math.max(hi,w-l);if(w-l<=0)ahead=false;if(w===4||w+6-k<4){at=k+1;first=[w,l]}}});
  const rest=b.order.slice(at).map(t=>b.rows[t].winner);return{at,lo,hi,ahead,before:[first[0]-(b.rows[b.order[at-1]].winner>0),first[1]-(b.rows[b.order[at-1]].winner<0)],rest}}
// The one card that would have turned a loss into a win: the same trait, another hero from the same three.
export function missed(b,f,hands){if(!hands||b.won!==3)return null;const v=FOES[f];for(const r of b.rows){if(r.winner>0)continue;const hand=hands.find(h=>h.includes(r.hero));const o=hand?.find(h=>h!==r.hero&&!b.rows.some(x=>x.hero===h)&&finalValue(HEROES[h],r.trait,v).value>r.villain);if(o!==undefined)return{n:r.hero,o}}return null}

// f: place in FOES. run: {vi, wins, prev} in a gauntlet. hands: the seven hands of a Solo draft.
export function tell(b,f,{run=null,hands=null}={}){
  const foe=FOES[f],name=foe.name,vi=f%VILLAINS.length,L=V[name],r=rng('story:'+f+':'+b.rows.map(x=>x.hero).join()+':'+(run?run.vi:'')),used=new Set();
  const she=name==='Hela',P=she?{he:'she',him:'her',his:'her',He:'She',Him:'Her',His:'Her'}:null;
  const pick=a=>{const c=a.filter(x=>!used.has(x)),x=(c.length?c:a)[Math.floor(r()*(c.length||a.length))];used.add(x);return x},roll=p=>r()<p;
  const put=(s,o={})=>s.replace(/\{(he|him|his|He|Him|His)\}/g,(_,w)=>P?P[w]:w).replace(/\{(\w+)\}/g,(m,k)=>k==='v'?name:k in o?o[k]:m);
  const who=x=>HEROES[x.hero].name,ok=a=>(a||[]).filter(s=>fits(s,name)),S=shape(b),rows=b.order.map((t,k)=>({...b.rows[t],k}));
  // "him" needs a name in front of it when the sentence has not said who yet
  const named=(s,said)=>said?s:s.replace(/\{(him|his)\}/,(_,w)=>w==='his'?'{v}’s':'{v}');
  let weak=0,mixed=0;
  const single=x=>{const n=who(x),h=H[n],o={n},vs=VERSUS[n+'>'+name];
    // a line written for this hero and this villain always comes first
    if(vs&&x.winner)return put(vs[x.winner>0?0:1],o);
    if(!x.winner)return put(pick(G.X),o);
    const g=G[TRAITS[x.trait]],win=x.winner>0;
    if(win){
      if(x.gap<=3)return put(pick(g.N),o);if(x.value<50&&roll(.4))return put(pick(G.U),o);
      if(x.effect>0&&HEROES[x.hero].type===foe.weak&&!weak&&roll(.45)){weak=1;return put(L[f<VILLAINS.length?1:2][0],o)}
      const own=x.value<50?[]:ok(h[TRAITS[x.trait]]),mine=own.length&&roll(.8)?own:[h.W],q=r();if(q<.72)return put(pick(mine),o);
      const e=ok(h.b);if(e.length&&mixed<2&&q<.92){mixed++;return put(named(pick(e),false)+', and '+pick(L.r)+'.',o)}
      return put(pick(g.W),o)}
    if(x.gap>=-3)return put(pick(g.K),o);
    const q=r(),a=ok(h.a),lose=ok(h.L);
    if(x.value<80&&lose.length&&q<.42)return put(pick(lose),o);
    if(a.length&&mixed<2&&q>.78){mixed++;return put(pick(a)+', but '+pick(L.c)+'.',o)}
    const L2=g.L.filter(s=>!/wizard/.test(s)||HEROES[x.hero].type!=='Mystic');return x.value>=80||q<.72?put(pick(L[TRAITS[x.trait]]),o):put(pick(L2),o)};
  // Order of pair lines: written for these two heroes, then Type Mastery, then put together from both.
  const chem=(x,y)=>{const p=PAIR[key(who(x),who(y))];return p&&!(she&&plainHe.test(p))&&fits(p,name)?p:null};
  // Type Mastery: two heroes of different types who each win the trait of their own type
  const type=x=>HEROES[x.hero].type,master=x=>TRAIT_TYPE[x.trait]===type(x),mastery=(x,y)=>master(x)&&master(y)&&x!==y;
  const rank=(x,y)=>chem(x,y)?2:mastery(x,y)?1:0;
  const both=(x,y)=>{const a=who(x),c=who(y),k=chem(x,y);if(k)return put(k);
    if(mastery(x,y)){const[p,q]=type(x)<type(y)?[x,y]:[y,x],L=MASTERY[type(p)+'+'+type(q)].filter(s=>fits(s,name));if(L.length)return put(pick(L),{a:who(p),b:who(q)})}
    for(const[p,q]of roll(.5)?[[a,c],[c,a]]:[[c,a],[a,c]]){const s=ok(H[p].a),e=ok(H[q].b);if(s.length&&e.length){const u=pick(s);return put(u+', and '+named(pick(e),u.includes('{v}'))+'.')}}return null};

  // choose the blows to show: the first, the one that settled it, and the best of what came between
  const D=rows[S.at-1],early=rows.slice(0,S.at),wins=early.filter(x=>x.winner>0),beats=[];
  let pair=null,bestS=-1;for(let i=0;i<wins.length;i++)for(let j=i+1;j<wins.length;j++){const s=rank(wins[i],wins[j])*6+(wins[i].k>0)+(wins[j]!==D)*1.5+r();if(s>bestS){bestS=s;pair=[wins[i],wins[j]]}}
  const show=(x,o={})=>({k:x.k,heroes:[x.hero],trait:x.trait,won:x.winner,score:[x.value,x.villain],text:o.text||single(x),...o});
  const first=rows[0],inPair=x=>pair?.includes(x);
  if(pair){const[x,y]=pair,text=both(x,y);if(text)beats.push({k:y.k,heroes:[x.hero,y.hero],won:1,pair:true,mastery:rank(x,y)===1,settles:y===D,text});else pair=null}
  const twice=(pair&&wins.filter(x=>!inPair(x)).flatMap((x,i,A)=>A.slice(i+1).map(y=>[x,y])).filter(([x,y])=>rank(x,y)).sort((p,q)=>rank(...q)-rank(...p))[0])||null;
  if(twice)beats.push({k:twice[1].k,heroes:twice.map(x=>x.hero),won:1,pair:true,mastery:rank(...twice)===1,settles:twice[1]===D,text:both(...twice)});
  const taken=x=>beats.some(q=>q.k===x.k);
  if(!inPair(first)&&!twice?.includes(first))beats.push(show(first));
  if(!taken(D))beats.push(show(D,{settles:true}));
  const written=x=>x.winner&&!!VERSUS[who(x)+'>'+name];
  const left=early.filter(x=>!beats.some(q=>q.heroes.includes(x.hero))).sort((x,y)=>written(y)-written(x)||(y.winner<0)-(x.winner<0)||Math.abs(y.gap)-Math.abs(x.gap));
  // every strip shows both sides landing something, when both did
  const need=x=>!beats.some(q=>q.won===x);while(beats.length<4&&left.length){const w=need(-1)?-1:need(1)?1:0,i=Math.max(0,left.findIndex(x=>!w||x.winner===w));beats.push(show(left.splice(i,1)[0]))}
  beats.sort((x,y)=>x.k-y.k);

  // opening
  const prev=run?.prev,fresh=x=>prev&&!prev.includes(x);let open=put(pick(L.o));
  if(run){const i=run.vi,o={i:NUM[i+1],a:cap(NUM[run.wins]??String(run.wins)),n:''},N=beats.flatMap(x=>x.heroes).find(fresh),k=i===0?'first':i===VILLAINS.length-1?'last':N!==undefined&&roll(.5)?'new':i>6?'deep':'mid';if(k==='new')o.n=HEROES[N].name;const t=put(pick(G.open[k]),o).replace(/^Fight (\w)/,'Fight $1');open=k==='new'?open+' '+t:t+' '+open}
  // how it went
  const miss=missed(b,f,hands),o={n:who(D),d:NUM[b.win?-S.lo:S.hi],l:NUM[b.lost],x:NUM[S.rest.length],w:NUM[b.won],s:b.won===1?'':'s'},even=S.before[0]===3&&S.before[1]===3;let k;
  if(b.win){const late=S.rest.length>1&&S.rest.every(x=>x<0),c=['won'];if(late)c.push('late','late');if(S.ahead)c.push('led');k=b.won===7?'clean':b.won===6&&b.lost===1?'rout':S.at===7&&even?'last':S.lo<=-2?'back':pick(c)}
  else k=!b.won?'zero':miss?'near':S.hi>=2?'blown':S.at===7&&even&&D.winner<0?'lastlost':b.won===3&&b.lost<=3?'tied':b.won===3?'lost':'flat';
    let how=put(pick(G.how[k].filter(s=>!/from early on/.test(s)||S.hi<=0)),o),end=put(pick(b.won>=5?L.F:b.win?L.f:b.won===3?L.w:L.W));
  const clear=run&&b.win&&run.vi===VILLAINS.length-1;let after='';
  if(run){const left=VILLAINS.length-1-run.vi,q={g:cap(NUM[left]),a:run.wins===1?'one win':NUM[run.wins]+' wins'};const t=b.win?clear?'clear':left===1?'one':'next':run.wins?'end':'end0';after=put(pick(G.after[t]),q);if(/^\w/.test(after))after=cap(after);if(!b.win||!/^(back|last|clean)$/.test(k))how=k==='near'?how:b.win?'':how}
  const text=[how,end,after].filter(Boolean).join(' ');
  // headline
  const sh=clear?'clear':k,heads=G.head[sh],q=r();const title=put(b.win?clear||heads&&q<.34?pick(heads):q<.68?pick(L.H):H[who(D)].h:heads&&q<.4?pick(heads):pick(L.D));
  return{title,panels:[{open:true,text:open},...beats,{end:true,won:b.win?1:-1,text}]};
}
