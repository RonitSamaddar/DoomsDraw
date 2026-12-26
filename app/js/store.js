// One storage key, one atomic write per action. Every action starts from what is on disk,
// so a second tab can never replay a reroll or a Daily.
import * as E from './engine.js';
const KEY='doomsdraw.save';
let mem=E.fresh();export let blocked=false,notice='';
function read(){
  if(blocked)return mem;
  let raw;try{raw=localStorage.getItem(KEY)}catch{blocked=true;return mem}
  if(!raw)return E.fresh();
  try{const s=JSON.parse(raw);if(E.valid(s))return s}catch{}
  notice='Your saved game came from another version and couldn’t be opened, so it was cleared.';
  try{localStorage.removeItem(KEY)}catch{}
  return E.fresh();
}
function write(s){s.rev++;mem=s;if(!blocked)try{localStorage.setItem(KEY,JSON.stringify(s))}catch{blocked=true}}
export function load(){try{localStorage.setItem(KEY+'.t','1');localStorage.removeItem(KEY+'.t')}catch{blocked=true}mem=read();return mem}
export const state=()=>mem;
export const game=()=>mem.games[mem.screen];
export function act(fn){const s=read();fn(s);write(s);return s}
// For moves inside a game: ignored if another tab has already moved on.
export function move(fn,...a){
  const mine=E.token(game()),scr=mem.screen,s=read();s.screen=scr;const g=s.games[scr];
  if(!g||E.token(g)!==mine){mem=s;if(!g)mem.screen='home';return false}
  fn(s,g,...a);write(s);return true;
}
export function clearNotice(){notice=''}
