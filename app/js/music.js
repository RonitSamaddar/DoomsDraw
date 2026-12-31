// The villains' music, about 6 seconds each, made in code: slow, low and full of gaps. It says who the villain is and what they are good at:
// machines grind and scan, brutes land single huge blows, fighters have war drums, the fast one is already past you, magic is voices.
// It must never sound like their weakness, and it is given only the villain (0-12), so both versions sound the same.
// How each is levelled so that all sound about equally loud on a phone.
const LEVEL=[1.4,.75,.72,1.2,.68,1.8,1.05,.95,.8,.6,.7,.82,.75];
export function studio(ac,out,level){let t=0;
  const at=x=>t+Math.max(0,x),P=(p,v,x)=>p.setValueAtTime(v,at(x)),N=(b,k)=>b*2**(k/12);
  // everything rings in a big dark hall, then a limiter
  const M=ac.createGain(),lim=ac.createDynamicsCompressor(),wet=ac.createGain(),even=ac.createGain(),hall=ac.createBiquadFilter();hall.type='highpass';hall.frequency.value=120;lim.threshold.value=-14;lim.ratio.value=8;wet.gain.value=.75;even.gain.value=level;M.connect(lim);wet.connect(lim);
  // four echoes of different lengths feeding themselves, smeared twice: light enough for an old phone
  let sm=M;for(const x of[.031,.047]){const i=ac.createGain(),d=ac.createDelay(.1),o=ac.createGain(),f=ac.createGain(),b=ac.createGain();d.delayTime.value=x;f.gain.value=.6;b.gain.value=-.6;sm.connect(i);i.connect(d);d.connect(f).connect(i);i.connect(b).connect(o);d.connect(o);sm=o}sm.connect(hall);
  for(const x of[.0613,.0829,.0971,.1127]){const d=ac.createDelay(.2),q=ac.createBiquadFilter(),f=ac.createGain(),v=ac.createGain();d.delayTime.value=x;q.frequency.value=1700;q.Q.value=-3;f.gain.value=.8;v.gain.value=.2;hall.connect(d);d.connect(q).connect(f).connect(d);q.connect(v).connect(wet)}
  lim.connect(even).connect(out);
  const env=(a,len,vol,rise)=>{const g=ac.createGain();P(g.gain,.0001,0);P(g.gain,.0001,a);g.gain.linearRampToValueAtTime(vol,at(a+rise));g.gain.exponentialRampToValueAtTime(.0004,at(a+len));return g};
  const filt=(type,f,Q=1)=>{const q=ac.createBiquadFilter();q.type=type;q.frequency.value=f;q.Q.value=Q;return q};
  const osc=(type,f,a,len,vol,{to=f,rise=.01,via=M}={})=>{const o=ac.createOscillator(),g=env(a,len,vol,rise);o.type=type;P(o.frequency,f,a);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,at(a+len));o.connect(g).connect(via);o.start(at(a));o.stop(at(a+len+.02));return o};
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const air=(a,len,f0,f1,vol,{Q=1,rise=.005,type='bandpass'}={})=>{const s=ac.createBufferSource(),q=filt(type,f0,Q),g=env(a,len,vol,rise);s.buffer=nb;s.loop=true;P(q.frequency,f0,a);q.frequency.exponentialRampToValueAtTime(f1,at(a+len));s.connect(q).connect(g).connect(M);s.start(at(a),a*.37%1);s.stop(at(a+len+.02))};
  // drums carry a knock above 180 Hz, or a phone speaker would lose them
  const drum=(a,f,vol,len=.35)=>{osc('sine',f*2.4,a,len,vol,{to:f});osc('triangle',f*5,a,len*.4,vol*.45,{to:f*2.6});air(a,.05,1800,500,vol*.7)};
  const blow=(a,vol=.8)=>{osc('sine',140,a,1.1,vol,{to:32});osc('sawtooth',98,a,.8,vol*.22,{to:41});air(a,.9,900,110,vol*.9,{type:'lowpass'})};
  const bell=(f,a,len,vol,R=[1,2.76,5.4,8.9])=>R.forEach((r,i)=>osc('sine',f*r,a,len/(1+i*.55),vol/(1+i*1.1),{rise:.004}));
  const voices=(fs,a,len,vol,F=[480,860])=>{const g=ac.createGain();g.gain.value=1;for(const f of F){const q=filt('bandpass',f,5);g.connect(q).connect(M)}fs.forEach((f,i)=>{for(const w of[.998,1.003]){const o=osc('sawtooth',f*w,a,len,vol,{rise:len*.45,via:g}),l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=2.6+i*.4;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);l.start(at(a));l.stop(at(a+len))}})};
  const horn=(f,a,len,vol)=>{const q=filt('lowpass',250,2);P(q.frequency,250,a);q.frequency.linearRampToValueAtTime(1500,at(a+len*.4));q.frequency.linearRampToValueAtTime(400,at(a+len));q.connect(M);for(const w of[.5,1,1.006])osc('sawtooth',f*w,a,len,vol,{rise:len*.18,via:q})};
  const organ=(f,a,len,vol)=>[1,2,3,4,6,8].forEach((r,i)=>osc('sine',f*r,a,len,vol/(1+i*.45),{rise:.03}));
  const blade=(a,f,vol)=>{air(a,.3,2500,7500,vol*.9,{Q:3,rise:.12});bell(f,a+.1,1.1,vol,[1,1.52,2.41,3.17])};
  const clank=(a,f,vol,len=1.4)=>{bell(f,a,len,vol,[1,1.41,2.23,3.7]);air(a,.05,3200,1500,vol)};
  // the dread under every theme: two low notes grinding against each other, and a high one that slowly sinks
  const dread=(f,vol=.09,hi=0)=>{for(const k of[1,1.007,1.414])osc('sawtooth',f*k,0,6.4,k>1.1?vol*.5:vol,{to:f*k*.94,rise:2.2,via:dark});if(hi)for(const k of[1,1.059,1.13])osc('triangle',hi*k,.5,5.6,.016,{to:hi*k*.88,rise:2.4})};
  const dark=filt('lowpass',420,2);dark.connect(M);
  const breath=(a,len,f,vol)=>{air(a,len*.5,f,f*1.7,vol,{Q:2.5,rise:len*.4});air(a+len*.5,len*.6,f*1.5,f*.6,vol*.8,{Q:2.5,rise:len*.12})};
  const groan=(f,a,len,vol)=>{const q=filt('bandpass',f*4,3);q.connect(M);for(const k of[1,1.009,1.5])osc('sawtooth',f*k,a,len,vol,{to:f*k*.62,rise:len*.35,via:q})};
  // a throat: a rough note through the shape of a mouth that slowly closes
  const throat=(pts,a,l,vol,F,G)=>F.forEach((f,i)=>{const q=filt('bandpass',f,8),g=env(a,l,vol/(1+i*.5),l*.3);P(q.frequency,f,a);q.frequency.linearRampToValueAtTime(G[i],at(a+l));q.connect(g).connect(M);for(const w of[1,1.012]){const o=ac.createOscillator(),v=ac.createOscillator(),d=ac.createGain();o.type='sawtooth';P(o.frequency,pts[0]*w,a);pts.slice(1).forEach((p,k)=>o.frequency.exponentialRampToValueAtTime(p*w,at(a+l*(k+1)/(pts.length-1))));v.frequency.value=3.1;d.gain.value=pts[0]*.014;v.connect(d).connect(o.frequency);o.connect(q);for(const x of[o,v]){x.start(at(a));x.stop(at(a+l+.02))}}});
  return{ac,set(x){t=x},at,P,N,M,env,filt,osc,air,drum,blow,bell,voices,horn,organ,blade,clank,dread,dark,breath,groan,throat}}
export function score(ac,out,vi,t){const S=studio(ac,out,LEVEL[vi]),{at,P,N,M,filt,osc,air,drum,blow,bell,voices,horn,organ,blade,clank,dread,breath,groan,throat}=S;S.set(t);
  [
  ()=>{ // Vulture: huge metal wings, slow, coming closer; hinges creak; a cry far off
    dread(49,.09,620);[.25,1.75,3.25].forEach((a,i)=>{air(a,.95,170,620,.42+i*.12,{rise:.5});clank(a+.8,[196,185,174][i],.1+i*.02,1.8)});osc('sawtooth',900,1.2,1.5,.022,{to:390,rise:.3});osc('sawtooth',690,3.1,2,.022,{to:260,rise:.4});groan(82,2.2,2.4,.16)},
  ()=>{ // Mysterio: a music box running down and going out of tune, then one blow far too big for the room
    air(0,6,2600,500,.05,{rise:2,Q:.6});dread(46,.06);[[0,.2],[7,.75],[8,1.35],[3,2.02],[1,3.5],[0,4.5]].forEach(([k,a],i)=>bell(N(262,k)*(1-i*.013),a,2.2,.13,[1,2.01,4.1]));blow(2.75,.9);groan(65,2.8,3,.16)},
  ()=>{ // Killmonger: two slow war drums, answered; a big cat breathing close by; a blade, slowly
    dread(46,.08);[[.15,60,.7],[1.05,60,.75],[1.4,82,.4],[2.7,60,.75],[3.05,82,.42],[4.4,56,.7]].forEach(([a,f,v])=>drum(a,f,v,.8));groan(52,.3,2.2,.24);groan(47,2.9,2.6,.28);breath(1.7,1.4,420,.2);air(3.6,1.3,1800,5200,.07,{Q:4,rise:.9});bell(988,4.7,1.8,.05,[1,1.52,2.41])},
  ()=>{ // Red Skull: one great press falling again and again, a siren winding up over an empty city
    dread(41,.08);[.2,1.7,3.2,4.7].forEach((a,i)=>{air(a,.5,210,80,.9,{type:'lowpass'});drum(a,48,.4,.6);clank(a+.04,[147,139,131,123][i],.13,1.9);air(a+.75,.6,900,2400,.07,{rise:.4})});const w=(f,a,l,to,v)=>{osc('sawtooth',f,a,l,v,{to,rise:l*.5,via:mid});osc('sawtooth',f*1.02,a,l,v,{to:to*1.05,rise:l*.5,via:mid})},mid=filt('lowpass',900,3);mid.connect(M);w(110,.3,3,330,.07);w(330,2.8,3.4,98,.07)},
  ()=>{ // Ronan: a hammer on stone, a judge's bell, and the wait for the next one
    dread(39,.08,520);[.35,2.5,4.6].forEach((a,i)=>{blow(a,.8);bell(N(110,-i),a+.05,3,.17,[1,2,2.4,3,4.2])});groan(55,1.2,1.6,.12)},
  ()=>{ // Ultron: one flat machine tone, a slow scan passing over you, a dead voice that tries a word
    dread(55,.07);osc('square',110,0,6,.022,{rise:1.5});osc('square',116.5,0,6,.022,{rise:1.5});[.4,2,3.6].forEach((a,i)=>{osc('sine',1244,a,.9,.05,{rise:.01});osc('sine',1318,a+.02,.9,.035);osc('sawtooth',180,a+.3,1.2,.03,{to:640,rise:.6})});const v=(a,l,f,F)=>{const q=filt('bandpass',F,7);q.connect(M);for(const k of[1,1.06])osc('sawtooth',f,a,l,.42,{to:f*k*.9,rise:.05,via:q})};v(1.25,.42,82,620);v(1.72,.7,73,380);v(4.1,.5,73,560);v(4.65,1.2,58,300);clank(2.9,233,.08,2)},
  ()=>{ // High Evolutionary: a heartbeat that is not yours, and low voices sliding towards a chord that never settles
    dread(44,.06);[.2,1.5,2.8,4.1].forEach(a=>{osc('sine',105,a,.35,.6,{to:46});osc('triangle',210,a,.14,.13,{to:120});osc('sine',92,a+.32,.4,.4,{to:42})});voices([110,116.5,155.6],.3,2.7,.17);voices([123.5,130.8,185],2.3,3.4,.2);bell(932,2.4,2.6,.025,[1,2.02,3]);bell(880,4,2.2,.025,[1,2.02,3])},
  ()=>{ // Gorr: a cracked temple bell, far down; something drags past you in the dark, whispers, stops, and breathes in behind you
    dread(31,.13,415);for(const[f,a,v]of[[65.4,.15,.3],[61.7,3.5,.34]])bell(f,a,3.4,v,[1,1.19,2.03,2.74,4.31]);
    const pass=(a,l,f,g,v)=>{air(a,l,f,g,v,{Q:1.8,rise:l*.65});air(a+.2,l,f*.5,g*.55,v*.8,{Q:3,rise:l*.6})};pass(.5,2.3,240,1300,.34);pass(2.3,1.3,1100,170,.3);
    // whispered words: breath shaped by a mouth, no voice in it
    [[1.5,.34,1500],[1.95,.5,900],[4.2,.4,1250],[4.7,.9,700]].forEach(([a,l,f])=>{air(a,l,f,f*.7,.26,{Q:9,rise:l*.35});air(a,l,f*2.3,f*1.9,.13,{Q:10,rise:l*.3})});
    groan(41,1.8,2.2,.34);groan(36,3.6,2.8,.44);drum(3.5,38,.75,1.3)},
  ()=>{ // Hela: a witch keening over a grave, a croak in her throat, a muttered curse; a funeral drum and one sword drawn slowly
    dread(36,.1,466);[.95,3.45].forEach(a=>drum(a,44,.8,1.3));
    throat([294,415,392,277],.3,2.6,.34,[820,1250,2700],[420,900,2300]);throat([277,392,311,196],3,3.2,.4,[850,1300,2800],[380,760,2200]);throat([208,294,277,185],3.2,3.1,.2,[700,1150],[360,700]);
    throat([31,24,17],1.9,1.5,.5,[520,1080,2400],[340,800,2100]);throat([27,20,13],4.9,1.5,.5,[480,1000,2300],[300,720,2000]);
    [[2.5,1700],[2.95,1050],[3.4,1500],[3.95,800]].forEach(([a,f])=>{air(a,.42,f,f*.65,.17,{Q:8,rise:.17});air(a,.42,f*2.2,f*1.7,.08,{Q:9,rise:.15})});
    air(1.3,1.3,1100,5200,.09,{Q:5,rise:1.05});bell(698,2.5,2.8,.05,[1,1.52,2.41,3.17])},
  ()=>{ // Dormammu: the dark itself breathing, and two blows like the sky giving way
    dread(36,.13);air(0,3,110,340,.6,{type:'lowpass',rise:2.1,Q:4});air(3,3.3,300,80,.6,{type:'lowpass',rise:.6,Q:4});blow(.95,.85);blow(3.3,1);groan(58,.2,2.9,.34);groan(49,3.1,3.2,.4);air(3.35,2.4,1600,130,.3,{rise:.1})},
  ()=>{ // Kang: a great clock slowing down, each tick lower, sounds sucked backwards, and then it stops
    dread(44,.06);[.15,.85,1.65,2.6,3.75].forEach((a,i)=>{clank(a,N(392,-i*2),.15,1.3);osc('square',N(131,-i*2),a,.05,.12)});[[.3,1.3,147],[1.75,1.95,139]].forEach(([a,l,f])=>{for(const r of[1,2.76,5.4]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*r;P(e.gain,.0004,0);P(e.gain,.0004,a);e.gain.exponentialRampToValueAtTime(.2/r,at(a+l));e.gain.linearRampToValueAtTime(.0001,at(a+l+.02));o.connect(e).connect(M);o.start(at(a));o.stop(at(a+l+.04))}});bell(65.4,3.77,2.7,.42,[1,2,2.76,5.4]);drum(3.77,44,.5,1)},
  ()=>{ // Thanos: an army far away, one drum for every thousand of them, and low horns that already know how it ends
    dread(39,.08);[.2,1.5,2.8,4.1].forEach((a,i)=>{drum(a,50,.75,.9);drum(a+.65,72,.26,.5);});[[0,.3,2.1],[1,2.2,1.9],[-4,3.9,2.5]].forEach(([k,a,l])=>{horn(N(82,k),a,l,.15);horn(N(123,k),a+.05,l,.06)});breath(1.3,1.6,300,.14)},
  ()=>{ // Doctor Doom: a slow castle organ over everything. The machine: iron breath, a reactor waking, sparks, a great gear. The magic: a low chant and a spell drawn in backwards
    dread(33,.09,392);[[[-12,0,3],.1,2],[[-11,1,4],1.8,1.9],[[-13,-1,5],3.4,3]].forEach(([c,a,l])=>c.forEach(k=>organ(N(110,k),a,l,.085)));organ(32.7,3.4,3,.12);
    // machine
    [.95,3.4].forEach((a,i)=>{clank(a,[139,117][i],.15,2.2);drum(a,46,.5,1);air(a+.1,.5,300,80,.5,{type:'lowpass'})});
    {const q=filt('lowpass',180,9);P(q.frequency,180,.4);q.frequency.exponentialRampToValueAtTime(1500,at(3.3));q.frequency.exponentialRampToValueAtTime(140,at(5.8));q.connect(M);for(const k of[1,1.005])osc('square',55*k,.4,5.4,.075,{to:82*k,rise:2.4,via:q})}
    for(const[a,f,g]of[[.3,900,2100],[1.7,1900,650],[4.1,850,1900],[5.1,1700,500]])air(a,1,f,g,.13,{Q:12,rise:.45});
    [2.25,2.31,2.43,4.6,4.72].forEach(a=>air(a,.05,5200,2600,.15,{Q:2}));osc('sawtooth',210,2.5,.8,.035,{to:98,rise:.2});
    // magic
    voices([98,146.8],.5,1.9,.17,[400,750]);voices([92.5,138.6],2.1,1.7,.19,[520,900]);voices([82.4,123.5,174.6],3.5,2.9,.24,[380,700]);
    for(const r of[1,1.5,2.12,3.4]){const o=ac.createOscillator(),e=ac.createGain();P(o.frequency,311*r,1.5);o.frequency.exponentialRampToValueAtTime(277*r,at(3.4));P(e.gain,.0004,0);P(e.gain,.0004,1.5);e.gain.exponentialRampToValueAtTime(.11/r,at(3.36));e.gain.linearRampToValueAtTime(.0001,at(3.4));o.connect(e).connect(M);o.start(at(1.5));o.stop(at(3.45))}
    [[3.75,1400],[4.25,850],[4.8,1150]].forEach(([a,f])=>{air(a,.45,f,f*.65,.13,{Q:8,rise:.18});air(a,.45,f*2.2,f*1.7,.06,{Q:9,rise:.15})})}
  ][vi]()}
// What to listen for, in plain words.
export const HEAR=['Huge metal wings beating slowly closer, creaking hinges and a cry far off','A music box running down and out of tune, then one enormous blow','Slow war drums, a big cat breathing close by and a blade','A great press falling again and again under a rising siren','A hammer on stone, a judge’s bell, and the wait for the next one','A scan passing over you, and a dead machine voice trying to speak','A heartbeat that isn’t yours, under low voices that never settle','A cracked temple bell, something dragging past you in the dark, and whispers right behind you','A witch wailing over a grave, a croak in her throat, a muttered curse and a funeral drum','The dark itself breathing, and two blows like the sky giving way','A great clock slowing down, tick by tick, until it stops','Far-off army drums under low, heavy horns','A slow castle organ, a machine waking and breathing behind a mask, a dark chant and a spell'];
