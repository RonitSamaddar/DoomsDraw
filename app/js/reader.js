// Two pop-ups over the result: the comic, one panel at a time, and everything else there is to know.
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function open(cls,label,html){const d=document.createElement('dialog');d.className=cls;d.setAttribute('aria-label',label);d.innerHTML=html;const was=document.activeElement?.dataset?.k;d.addEventListener('close',()=>{d.remove();document.querySelector(`[data-k="${was}"]`)?.focus()});document.body.append(d);d.showModal();return d}
export const closeAll=()=>document.querySelectorAll('dialog.reader,dialog.full').forEach(d=>d.close());
export function details(title,html){const d=open('pop full',title,`<header><div><h2>${title}</h2></div><button type="button" data-x>Close</button></header><div class="pop-in">${html}</div>`);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});return d}
export function read(stripHTML,o={}){const t=document.createElement('div');t.innerHTML=stripHTML;const L=[...t.querySelectorAll('li')],title=t.querySelector('h2').textContent;let i=0,busy=null;
  const d=open('reader'+(o.done?' stage':'')+(o.cls?' '+o.cls:''),o.label||'The story',`<header><h2>${title}</h2><button type="button" data-x>${o.done?'Skip to result':'Close'}</button></header><div class="strip book"><ol class="page"></ol></div>${o.extra||''}<footer><button type="button" data-b>Back</button><span class="dots" role="status"></span><button type="button" class="big" data-n>Next</button></footer>`),page=d.querySelector('.page'),$=q=>d.querySelector(q);
  L.forEach(l=>l.classList.add('wide'));
  const put=()=>{page.replaceChildren(L[i].cloneNode(true));$('[data-b]').disabled=!i;$('[data-n]').textContent=i===L.length-1?(o.last||(o.done?'See the result':'Done')):'Next';$('.dots').innerHTML=L.map((_,k)=>`<i class="${k===i?'on':k<i?'was':''}"></i>`).join('')+`<span class="sr">Panel ${i+1} of ${L.length}</span>`};
  // the leaf lifts from its right edge and turns over its left; going back, it comes down again
  const turn=n=>{if(n<0)return;if(n>=L.length)return d.close();o.sound?.();busy?.finish();const on=n>i,old=page.cloneNode(true);if(calm()){i=n;return put()}i=n;let leaf;
    if(on){put();leaf=old}else{leaf=document.createElement('ol');leaf.className='page';leaf.append(L[n].cloneNode(true))}
    leaf.classList.add('leaf');leaf.setAttribute('aria-hidden','true');$('.book').append(leaf);const K=[{transform:'rotateY(0) skewY(0)',filter:'brightness(1)'},{transform:'rotateY(-62deg) skewY(-2.500deg)',filter:'brightness(.72)',offset:.55},{transform:'rotateY(-104deg) skewY(0)',filter:'brightness(.35)'}];
    const a=busy=leaf.animate(on?K:K.slice().reverse().map(k=>k.offset?{...k,offset:.45}:k),{duration:520,easing:'cubic-bezier(.45,.05,.3,1)'});a.onfinish=()=>{leaf.remove();if(!on)put();if(busy===a)busy=null}};
  if(o.done)d.addEventListener('close',o.done);
  put();$('[data-n]').focus();let x0=null;
  d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))return d.close();if(e.target.closest('[data-n]'))return turn(i+1);if(e.target.closest('[data-b]'))return turn(i-1);if(e.target.closest('.book')&&!d.moved){const b=$('.book').getBoundingClientRect();turn(i+(e.clientX<b.left+b.width*.3?-1:1))}});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')turn(Math.min(i+1,L.length-1));if(e.key==='ArrowLeft')turn(i-1)});
  d.addEventListener('pointerdown',e=>{x0=e.clientX;d.moved=false});d.addEventListener('pointerup',e=>{if(x0===null)return;const m=e.clientX-x0;x0=null;if(Math.abs(m)>45){d.moved=true;turn(m<0?i+1:i-1);setTimeout(()=>d.moved=false,80)}});return d}
