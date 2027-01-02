// Entrance, strikes, thrown cards, confetti and sound. For show only: game state never depends on anything here.
import {HEROES,VILLAINS,TRAITS} from './data.js';
import {heroPic,villainPic} from './art.js';
import {score} from './music.js';
import {ambience} from './ambience.js';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const road=(vi,wins)=>`<div class="road">${VILLAINS.map((v,i)=>`<i class="${i<wins?'down':i===vi?'now':'next'}${i===wins-1?' last':''}">${villainPic(i)}</i>`).join('')}</div>`;
let cur=null;const drop=skip=>{if(!cur)return;const c=cur;cur=null;if(skip!==false){hush();rise(1.2)}document.documentElement.classList.remove('intro-on');c.classList.add('go');setTimeout(()=>c.remove(),320)};
export function entrance(g,note='',kick=''){
  if(calm())return;cur?.remove();const v=VILLAINS[g.vi],d=document.createElement('div'),run=g.mode==='gauntlet';d.className='intro';d.setAttribute('aria-hidden','true');
  const dt=g.mode==='double';d.classList.toggle('both',dt);d.innerHTML=`${villainPic(g.vi)}${dt?villainPic(g.vb):''}<div class="slab"><span>${run?`Villain ${g.vi+1} of ${VILLAINS.length}`:kick||(dt?'Your villains':'Your villain')}</span><b style="--all:${Math.max(v.name.length,g.mode==='double'?VILLAINS[g.vb].name.length:0)};--len:${Math.max(...v.name.split(' ').map(w=>w.length))}">${v.name}${dt?`<br>${VILLAINS[g.vb].name}`:''}</b>${note?`<em>${note}</em>`:''}</div>${run?road(g.vi,g.vi):''}`;
  d.addEventListener('pointerdown',drop);document.body.append(d);document.documentElement.classList.add('intro-on');cur=d;theme(g.vi);play('slam',.95);setTimeout(()=>cur===d&&drop(false),3000);
}
export const endEntrance=()=>{drop();hush(1.6)};addEventListener('keydown',drop);
export function strike(stage,r,decides){
  play('t'+r.trait);play(r.winner>0?'hit':r.winner<0?'miss':'even',.12);if(calm())return;stage.querySelector('.ring')?.remove();
  const d=document.createElement('div');d.className=`strike ${r.winner>0?'won':r.winner<0?'lost':'tied'}`;d.setAttribute('aria-hidden','true');d.innerHTML=`${heroPic(r.hero)}<b>${TRAITS[r.trait]}</b>`;const ring=document.createElement('div');ring.className='ring';ring.append(d);stage.append(ring);setTimeout(()=>ring.remove(),820);
  if(r.winner>0)stage.querySelector('.vpic').animate([{transform:'none',filter:'none'},{transform:'translate(-16px,4px) rotate(-3.5deg)',filter:'brightness(1.35)',offset:.3},{transform:'none',filter:'none'}],{duration:420,delay:150});
  if(decides){stage.classList.add('decide');setTimeout(()=>stage.classList.remove('decide'),700)}
}
export function toss(cards){if(calm())return;play('deal');cards.forEach((c,i)=>{const a=c.getBoundingClientRect(),n=c.cloneNode(true);n.className='flyer tossed';n.removeAttribute('data-do');n.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(n);
  n.animate([{transform:'none',opacity:1},{transform:`translate(${(i-1)*70-30}px,-46px) rotate(${(i-1)*16-8}deg)`,offset:.35},{transform:`translate(${(i-1)*150-60}px,${innerHeight*.7}px) rotate(${(i-1)*70-40}deg)`,opacity:.2}],{duration:460,delay:i*35,easing:'cubic-bezier(.4,0,.9,.6)',fill:'both'}).onfinish=()=>n.remove();setTimeout(()=>n.remove(),900)})}
export function scraps(cover){if(calm())return;const C=['#A9CDE8','#F4B73F','#F6EBDD','#70343C'],d=document.createElement('div');d.className='scraps';d.setAttribute('aria-hidden','true');cover.append(d);
  for(let i=0;i<34;i++){const s=document.createElement('i'),x=(i*61%100),w=8+i*7%13;s.style.cssText=`left:${x}%;width:${w}px;height:${w*(i%3?.55:1.2)}px;background:${C[i%4]}`;d.append(s);const dx=(i*37%60)-30,h=cover.clientHeight+60;
    s.animate([{transform:`translate(0,-40px) rotate(${i*40}deg)`},{transform:`translate(${dx}px,${h}px) rotate(${i*40+(i%2?540:-420)}deg)`}],{duration:1500+i*53%1100,delay:500+i*29%600,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'})}
  setTimeout(()=>d.remove(),4200)}
// Sound is made on the spot, so there are no files to load. Off until the player turns it on.
const KEY='doomsdraw.sound';let on=false,ac=null;try{on=localStorage.getItem(KEY)==='1'}catch{}
export const soundOn=()=>on;
// Turned on beside a villain, it plays that villain's music; anywhere else, one hit to show it works.
export function toggleSound(vi=null){on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch{}if(!on){hush();quiet(.4)}else if(vi===null)play('hit');else theme(vi)}
function noise(t,len,f0,f1,vol){const b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='lowpass';q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.value=vol;s.connect(q).connect(g).connect(ac.destination);s.start(t)}
function tone(t,len,f0,f1,vol,type='triangle'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
// Each villain's own music (music.js). It is told the villain only, never the version drawn.
let bus=null;
export function hush(s=.45){if(!bus)return;const b=bus,t=ac.currentTime;bus=null;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+s);setTimeout(()=>b.disconnect(),s*1000+250)}
export function theme(vi,force){if(!on&&!force)return;try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();hush();bus=ac.createGain();bus.gain.value=.9;bus.connect(ac.destination);score(ac,bus,vi,ac.currentTime+.03)}catch{}}
// The villain's background music. It waits under the entrance, dips under other sounds and stops when the page is hidden.
let room=null,wish=null,touched=false;const FULL=.5;
const rise=s=>{if(!room)return;const g=room.fade.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(1,t+s)};
function quiet(s=1.4){if(!room)return;const r=room,t=ac.currentTime;room=null;r.stop();r.fade.gain.cancelScheduledValues(t);r.fade.gain.setValueAtTime(r.fade.gain.value,t);r.fade.gain.linearRampToValueAtTime(0,t+s);setTimeout(()=>r.fade.disconnect(),s*1000+200)}
export function ambient(vi,layer=0){wish=vi===null?null:[vi,layer];if(vi===null||!on)return quiet();if(room?.vi===vi)return room.layer(layer);quiet(.8);if(!touched)return;
  try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended'&&!document.hidden)ac.resume();const fade=ac.createGain(),dip=ac.createGain(),t=ac.currentTime;dip.gain.value=FULL;fade.connect(dip).connect(ac.destination);fade.gain.setValueAtTime(0,t);const wait=cur?3.5:.2;fade.gain.setValueAtTime(0,t+wait);fade.gain.linearRampToValueAtTime(1,t+wait+(cur?3.5:2));room=ambience(ac,fade,vi,layer);room.fade=fade;room.dip=dip}catch{}}
const dip=()=>{if(!room)return;const g=room.dip.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(FULL*.35,t,.04);g.setTargetAtTime(FULL,t+.55,.35)};
for(const k of['click','keydown'])addEventListener(k,()=>{if(touched)return;touched=true;if(wish)ambient(...wish)},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
const FX={t0:t=>{tone(t,.5,110,30,.5,'sine');noise(t,.4,500,80,.45)},t1:t=>{noise(t,.13,600,8000,.3);noise(t+.1,.2,8000,400,.3)},t2:t=>[523,554,784,831,1175].forEach((f,i)=>tone(t+i*.05,.7,f,f*1.06,.06,'sine')),t3:t=>{noise(t,.07,3800,600,.45);noise(t+.13,.09,3000,400,.5);tone(t+.13,.14,170,70,.35,'sine')},t4:t=>{tone(t,.22,180,1500,.06,'sawtooth');tone(t+.2,.16,1500,240,.07,'square');noise(t+.2,.06,7000,3000,.2)},t5:t=>{for(const[a,f]of[[0,988],[.14,1319]]){tone(t+a,.55,f,f,.12,'sine');tone(t+a,.3,f*2.76,f*2.76,.04,'sine')}},t6:t=>{for(const f of[65,98,131,196])tone(t,.8,f,f*1.5,.13,'sawtooth');noise(t,.5,300,3500,.25)},beat:t=>{tone(t,.3,150,44,.6,'sine');tone(t+.2,.26,130,40,.4,'sine');tone(t,.1,320,150,.12);tone(t+.2,.09,290,140,.08)},slam:t=>{tone(t,.45,130,38,.5,'sine');noise(t,.25,1800,200,.35)},hit:t=>{tone(t,.18,210,60,.45,'sine');noise(t,.14,5200,700,.4)},miss:t=>{tone(t,.34,95,34,.5,'sine');noise(t,.2,700,120,.4)},even:t=>tone(t,.16,320,300,.16),
  deal:t=>{for(let i=0;i<3;i++)noise(t+i*.06,.06,7000,2500,.16)},place:t=>{noise(t,.07,6000,1500,.3);tone(t+.01,.1,260,180,.16)},win:t=>[[0,[65,98,131]],[.55,[78,117,156]],[1.1,[87,131,175]],[1.75,[98,147,196,294]]].forEach(([a,c],i)=>{for(const f of c){tone(t+a,i>2?2.4:.8,f,f,.09,'sawtooth');tone(t+a,i>2?2.4:.8,f*1.004,f*1.004,.09,'triangle')}tone(t+a,.4,120,40,.4,'sine')}),lose:t=>[196,165,131].forEach((f,i)=>tone(t+i*.15,.5,f,f*.97,.16))};
export function play(k,wait=0){if(!on)return;if(k!=='deal'&&k!=='place')dip();try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();FX[k](ac.currentTime+.01+wait)}catch{}}
